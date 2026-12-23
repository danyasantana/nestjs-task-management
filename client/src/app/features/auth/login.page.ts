import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="card auth-card">
        <h1>Task Manager</h1>
        <p class="muted">Entre para ver suas tarefas.</p>

        @if (error()) {
          <div class="alert error" role="alert">{{ error() }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="submit()">
          <label>
            Usuário
            <input formControlName="username" autocomplete="username" />
          </label>
          @if (form.controls.username.touched && form.controls.username.invalid) {
            <small class="field-error">Usuário deve ter entre 4 e 20 caracteres.</small>
          }

          <label>
            Senha
            <input type="password" formControlName="password" autocomplete="current-password" />
          </label>
          @if (form.controls.password.touched && form.controls.password.invalid) {
            <small class="field-error">Senha deve ter entre 8 e 32 caracteres.</small>
          }

          <button type="submit" [disabled]="busy()">{{ busy() ? 'Entrando...' : 'Entrar' }}</button>
        </form>

        <p class="muted">Não tem conta? <a routerLink="/signup">Cadastre-se</a></p>
      </div>
    </div>
  `,
})
export class LoginPage {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly busy = signal(false);
  readonly error = signal('');

  readonly form = this.fb.nonNullable.group({
    username: ['', [Validators.required, Validators.minLength(4), Validators.maxLength(20)]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(32)]],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.busy.set(true);
    this.error.set('');
    this.auth.signIn(this.form.getRawValue()).subscribe({
      next: () => {
        this.busy.set(false);
        void this.router.navigate(['/tasks']);
      },
      error: (err) => {
        this.busy.set(false);
        this.error.set(this.message(err));
      },
    });
  }

  private message(err: unknown): string {
    const e = err as { status?: number; error?: { message?: string | string[] } | string };
    if (e?.status === 401) return 'Usuário ou senha inválidos.';
    if (typeof e?.error === 'string') return e.error;
    const msg = (e?.error as { message?: string | string[] })?.message;
    if (Array.isArray(msg)) return msg.join(', ');
    return msg || 'Não foi possível entrar. Verifique se a API está rodando.';
  }
}