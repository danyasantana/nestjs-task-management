import { Component, EventEmitter, Input, OnChanges, Output, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Task } from '../../shared/models';

@Component({
  selector: 'app-task-form',
  imports: [ReactiveFormsModule],
  template: `
    <form class="task-form" [formGroup]="form" (ngSubmit)="submit()">
      <label>
        Título
        <input formControlName="title" placeholder="Ex.: Limpar sala" />
      </label>
      @if (form.controls.title.touched && form.controls.title.invalid) {
        <small class="field-error">Título é obrigatório (máx. 100 caracteres).</small>
      }

      <label>
        Descrição
        <textarea formControlName="description" rows="4" placeholder="Detalhes da tarefa"></textarea>
      </label>
      @if (form.controls.description.touched && form.controls.description.invalid) {
        <small class="field-error">Descrição é obrigatória (máx. 1000 caracteres).</small>
      }

      <div class="form-actions">
        <button type="submit" [disabled]="saving">{{ saving ? 'Salvando...' : (task ? 'Salvar alterações' : 'Criar tarefa') }}</button>
        <button type="button" class="secondary" (click)="cancelled.emit()">Cancelar</button>
      </div>
    </form>
  `,
})
export class TaskFormComponent implements OnChanges {
  private readonly fb = inject(FormBuilder);

  @Input() task: Task | null = null;
  @Input() saving = false;
  @Output() saved = new EventEmitter<{ title: string; description: string }>();
  @Output() cancelled = new EventEmitter<void>();

  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(100)]],
    description: ['', [Validators.required, Validators.maxLength(1000)]],
  });

  ngOnChanges(): void {
    this.form.reset({
      title: this.task?.title ?? '',
      description: this.task?.description ?? '',
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saved.emit(this.form.getRawValue());
  }
}