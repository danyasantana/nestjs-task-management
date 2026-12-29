import {
  CdkDrag,
  CdkDragDrop,
  CdkDropList,
  CdkDropListGroup,
  moveItemInArray,
  transferArrayItem,
} from '@angular/cdk/drag-drop';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../core/auth.service';
import { Task, TaskStatus } from '../../shared/models';
import { TasksService } from './tasks.service';
import { TaskCardComponent } from './task-card.component';
import { TaskFormComponent } from './task-form.component';

interface Column {
  status: TaskStatus;
  title: string;
}

@Component({
  selector: 'app-board',
  imports: [
    ReactiveFormsModule,
    CdkDropListGroup,
    CdkDropList,
    CdkDrag,
    TaskCardComponent,
    TaskFormComponent,
  ],
  template: `
    <div class="board-page">
      <header class="topbar">
        <div>
          <h1>Minhas tarefas</h1>
          <p class="muted">Olá, {{ auth.currentUser()?.username || 'usuário' }}.</p>
        </div>
        <div class="topbar-actions">
          <label class="sr-only" for="search">Buscar tarefas</label>
          <input id="search" class="search" [formControl]="searchControl" placeholder="Buscar tarefas..." (keyup.enter)="load()" />
          <button type="button" class="secondary" (click)="load()">Buscar</button>
          <button type="button" class="secondary" (click)="logout()">Sair</button>
        </div>
      </header>

      @if (error()) {
        <div class="alert error">
          <span>{{ error() }}</span>
          <button type="button" class="link-btn" (click)="load()">Tentar de novo</button>
        </div>
      }

      <nav class="mobile-tabs" aria-label="Colunas">
        @for (col of columns; track col.status) {
          <button
            type="button"
            class="mobile-tab"
            [class.active]="activeTab() === col.status"
            (click)="activeTab.set(col.status)"
          >
            {{ col.title }} ({{ tasksByStatus(col.status).length }})
          </button>
        }
      </nav>

      <div class="board" cdkDropListGroup>
        @for (col of columns; track col.status) {
          <section class="column" [class.is-hidden-mobile]="activeTab() !== col.status">
            <div class="column-header">
              <h2>{{ col.title }}</h2>
              <span class="count" [attr.aria-label]="tasksByStatus(col.status).length + ' tarefas'">{{ tasksByStatus(col.status).length }}</span>
            </div>

            @if (col.status === 'OPEN') {
              <button type="button" class="new-task-btn" (click)="openCreate()">+ Nova tarefa</button>
            }

            <div
              class="column-list"
              cdkDropList
              [id]="col.status"
              [cdkDropListData]="tasksByStatus(col.status)"
              [cdkDropListConnectedTo]="connectedTo"
              (cdkDropListDropped)="drop($event, col.status)"
            >
              @if (loading()) {
                <div class="skeleton-list" aria-hidden="true">
                  <div class="skeleton-card"><div class="skeleton-line title"></div><div class="skeleton-line"></div><div class="skeleton-line short"></div></div>
                  <div class="skeleton-card"><div class="skeleton-line title"></div><div class="skeleton-line"></div><div class="skeleton-line short"></div></div>
                </div>
              } @else {
                @for (task of tasksByStatus(col.status); track task.id) {
                  <div cdkDrag [cdkDragData]="task">
                    <app-task-card
                      [task]="task"
                      (select)="openDetail($event)"
                      (edit)="openEdit($event)"
                      (remove)="confirmDelete($event)"
                      (move)="moveTask(task, $event)"
                    />
                  </div>
                }
                @if (tasksByStatus(col.status).length === 0) {
                  <div class="empty-col">
                    <p>Nenhuma tarefa aqui.</p>
                    @if (col.status === 'OPEN') {
                      <button type="button" class="link-btn" (click)="openCreate()">Criar tarefa</button>
                    }
                  </div>
                }
              }
            </div>
          </section>
        }
      </div>
    </div>

    @if (panelOpen()) {
      <div class="drawer-backdrop" (click)="closePanel()"></div>
      <aside class="drawer" aria-label="Painel da tarefa">
        <div class="drawer-header">
          <h2>{{ panelTitle() }}</h2>
          <button type="button" class="secondary" (click)="closePanel()">Fechar</button>
        </div>

        @if (panelError()) {
          <div class="alert error" role="alert">
            <span>{{ panelError() }}</span>
          </div>
        }

        @if (panelMode() === 'detail' && selectedTask(); as task) {
          <div class="detail">
            <p class="muted">Status</p>
            <p><span class="status-pill" [class]="'status-pill status-' + task.status.toLowerCase()">{{ statusLabel(task.status) }}</span></p>
            <p class="muted">Título</p>
            <p class="detail-title">{{ task.title }}</p>
            <p class="muted">Descrição</p>
            <p class="detail-desc">{{ task.description }}</p>
            <div class="form-actions">
              <button type="button" (click)="openEdit(task)">Editar</button>
              <button type="button" class="link-btn danger" (click)="confirmDelete(task)">Excluir tarefa</button>
            </div>
          </div>
        } @else {
          <app-task-form
            [task]="panelMode() === 'edit' ? selectedTask() : null"
            [saving]="saving()"
            (saved)="saveTask($event)"
            (cancelled)="closePanel()"
          />
        }
      </aside>
    }
  `,
  styles: `
    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(1px, 1px, 1px, 1px);
      white-space: nowrap;
      border: 0;
    }
  `,
})
export class BoardPage implements OnInit {
  readonly auth = inject(AuthService);
  private readonly tasksService = inject(TasksService);

  readonly columns: Column[] = [
    { status: 'OPEN', title: 'A fazer' },
    { status: 'IN_PROGRESS', title: 'Em progresso' },
    { status: 'DONE', title: 'Concluída' },
  ];
  readonly connectedTo = this.columns.map((c) => c.status);

  readonly tasks = signal<Task[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly panelError = signal('');
  readonly panelOpen = signal(false);
  readonly panelMode = signal<'create' | 'edit' | 'detail'>('create');
  readonly selectedTask = signal<Task | null>(null);
  readonly activeTab = signal<TaskStatus>('OPEN');
  readonly searchControl = new FormControl('', { nonNullable: true });

  readonly panelTitle = computed(() => {
    const mode = this.panelMode();
    if (mode === 'create') return 'Nova tarefa';
    if (mode === 'edit') return 'Editar tarefa';
    return 'Detalhes da tarefa';
  });

  ngOnInit(): void {
    if (!this.auth.currentUser()) {
      this.auth.loadMe().subscribe({ error: () => {} });
    }
    this.load();
  }

  tasksByStatus(status: TaskStatus): Task[] {
    return this.tasks().filter((t) => t.status === status);
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.tasksService.getTasks({ search: this.searchControl.value.trim() }).subscribe({
      next: (tasks) => {
        this.tasks.set(tasks);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Não foi possível carregar as tarefas.');
        this.loading.set(false);
      },
    });
  }

  openCreate(): void {
    this.selectedTask.set(null);
    this.panelMode.set('create');
    this.panelError.set('');
    this.panelOpen.set(true);
  }

  openEdit(task: Task): void {
    this.selectedTask.set(task);
    this.panelMode.set('edit');
    this.panelError.set('');
    this.panelOpen.set(true);
  }

  openDetail(task: Task): void {
    this.selectedTask.set(task);
    this.panelMode.set('detail');
    this.panelError.set('');
    this.panelOpen.set(true);
  }

  closePanel(): void {
    this.panelOpen.set(false);
    this.selectedTask.set(null);
    this.panelError.set('');
  }

  saveTask(value: { title: string; description: string }): void {
    this.saving.set(true);
    this.panelError.set('');
    const selected = this.selectedTask();
    const request = selected
      ? this.tasksService.updateTask(selected.id, value)
      : this.tasksService.createTask(value.title, value.description);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.closePanel();
        this.load();
      },
      error: (err) => {
        this.saving.set(false);
        this.panelError.set(this.message(err));
      },
    });
  }

  confirmDelete(task: Task): void {
    if (!confirm(`Excluir a tarefa "${task.title}"?`)) return;
    const previous = this.tasks();
    this.tasks.set(previous.filter((t) => t.id !== task.id));
    this.closePanel();
    this.tasksService.deleteTask(task.id).subscribe({
      error: () => {
        this.tasks.set(previous);
        this.error.set('Não foi possível excluir a tarefa.');
      },
    });
  }

  moveTask(task: Task, targetStatus: TaskStatus): void {
    if (task.status === targetStatus) return;
    const previous = this.tasks().map((t) => ({ ...t }));
    this.tasks.set(this.tasks().map((t) => (t.id === task.id ? { ...t, status: targetStatus } : t)));
    this.tasksService.updateStatus(task.id, targetStatus).subscribe({
      error: () => {
        this.tasks.set(previous);
        this.error.set('Não foi possível mover a tarefa. Alteração desfeita.');
      },
    });
  }

  drop(event: CdkDragDrop<Task[]>, targetStatus: TaskStatus): void {
    if (event.previousContainer === event.container) {
      const list = [...this.tasksByStatus(targetStatus)];
      moveItemInArray(list, event.previousIndex, event.currentIndex);
      this.mergeStatusList(targetStatus, list);
      return;
    }

    const task = event.item.data as Task;
    if (!task || task.status === targetStatus) return;

    const previous = this.tasks().map((t) => ({ ...t }));
    const sourceStatus = task.status;
    const source = [...this.tasksByStatus(sourceStatus)];
    const target = [...this.tasksByStatus(targetStatus)];
    transferArrayItem(source, target, event.previousIndex, event.currentIndex);
    target[event.currentIndex] = { ...task, status: targetStatus };
    this.mergeStatusLists(sourceStatus, source, targetStatus, target);

    this.tasksService.updateStatus(task.id, targetStatus).subscribe({
      error: () => {
        this.tasks.set(previous);
        this.error.set('Não foi possível mover a tarefa. Alteração desfeita.');
      },
    });
  }

  logout(): void {
    this.auth.logout();
  }

  statusLabel(status: TaskStatus): string {
    const labels: Record<TaskStatus, string> = {
      OPEN: 'A fazer',
      IN_PROGRESS: 'Em progresso',
      DONE: 'Concluída',
    };
    return labels[status];
  }

  private mergeStatusList(status: TaskStatus, list: Task[]): void {
    this.tasks.set([...this.tasks().filter((t) => t.status !== status), ...list]);
  }

  private mergeStatusLists(a: TaskStatus, aList: Task[], b: TaskStatus, bList: Task[]): void {
    this.tasks.set([
      ...this.tasks().filter((t) => t.status !== a && t.status !== b),
      ...aList,
      ...bList,
    ]);
  }

  private message(err: unknown): string {
    const e = err as { error?: { message?: string | string[] } | string };
    if (typeof e?.error === 'string') return e.error;
    const msg = (e?.error as { message?: string | string[] })?.message;
    if (Array.isArray(msg)) return msg.join(', ');
    return msg || 'Ocorreu um erro.';
  }
}