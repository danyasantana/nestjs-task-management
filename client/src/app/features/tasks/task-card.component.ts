import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Task, TaskStatus } from '../../shared/models';

@Component({
  selector: 'app-task-card',
  template: `
    <article
      class="task-card"
      tabindex="0"
      role="button"
      (click)="select.emit(task)"
      (keydown)="onCardKeydown($event)"
    >
      <div class="task-card-top">
        <h3>{{ task.title }}</h3>
      </div>
      <p class="task-desc">{{ task.description }}</p>
      <div class="task-card-actions">
        <button type="button" class="link-btn" (click)="edit.emit(task); $event.stopPropagation()">Editar</button>
        <button type="button" class="link-btn danger" (click)="remove.emit(task); $event.stopPropagation()">Excluir</button>
        <label class="sr-only" [attr.for]="'move-' + task.id">Mover para</label>
        <select
          class="move-select"
          [id]="'move-' + task.id"
          [value]="task.status"
          (click)="$event.stopPropagation()"
          (keydown)="$event.stopPropagation()"
          (change)="onMove($event)"
          aria-label="Mover para"
        >
          @for (s of statuses; track s.value) {
            <option [value]="s.value" [selected]="s.value === task.status">{{ s.label }}</option>
          }
        </select>
      </div>
    </article>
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
export class TaskCardComponent {
  @Input({ required: true }) task!: Task;
  @Output() select = new EventEmitter<Task>();
  @Output() edit = new EventEmitter<Task>();
  @Output() remove = new EventEmitter<Task>();
  @Output() move = new EventEmitter<TaskStatus>();

  readonly statuses: { value: TaskStatus; label: string }[] = [
    { value: 'OPEN', label: 'A fazer' },
    { value: 'IN_PROGRESS', label: 'Em progresso' },
    { value: 'DONE', label: 'Concluída' },
  ];

  onMove(event: Event): void {
    const value = (event.target as HTMLSelectElement).value as TaskStatus;
    if (value !== this.task.status) {
      this.move.emit(value);
    }
  }

  onCardKeydown(event: KeyboardEvent): void {
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.select.emit(this.task);
    }
  }
}