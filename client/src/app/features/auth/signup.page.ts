import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-signup',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="card auth-card">
        <h1>Criar conta</h1>
        <p class="muted">Cadastre-se para gerenciar suas tarefas.</p>

        @if (error()) {
          <div class="alert error" role="alert">{{ error() }}</div>
        }
        @if (success()) {
          <div class="alert success" role="status">{{ success() }}</div>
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
            <input type="password" formControlName="password" autocomplete="new-password" />
          </label>
          @if (form.controls.password.touched && form.controls.password.invalid) {
            <small class="field-error">Senha: 8-32 caracteres, com maiúscula, minúscula e número/símbolo.</small>
          }

          <button type="submit" [disabled]="busy()">{{ busy() ? 'Cadastrando...' : 'Cadastrar' }}</button>
        </form>

        <p class="muted">Já tem conta? <a routerLink="/login">Entrar</a></p>
      </div>
    </div>
  `,
})
export class SignupPage {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly busy = signal(false);
  readonly error = signal('');
  readonly success = signal('');

  readonly form = this.fb.nonNullable.group({
    username: ['', [Validators.required, Validators.minLength(4), Validators.maxLength(20)]],
    password: [
      '',
      [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(32),
        Validators.pattern(/((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/),
      ],
    ],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.busy.set(true);
    this.error.set('');
    this.success.set('');
    this.auth.signUp(this.form.getRawValue()).subscribe({
      next: () => {
        this.busy.set(false);
        this.success.set('Conta criada. Redirecionando para login...');
        setTimeout(() => void this.router.navigate(['/login']), 800);
      },
      error: (err) => {
        this.busy.set(false);
        this.error.set(this.message(err));
      },
    });
  }

  private message(err: unknown): string {
    const e = err as { status?: number; error?: { message?: string | string[] } | string };
    if (e?.status === 409) return 'Esse nome de usuário já existe.';
    if (typeof e?.error === 'string') return e.error;
    const msg = (e?.error as { message?: string | string[] })?.message;
    if (Array.isArray(msg)) return msg.join(', ');
    return msg || 'Não foi possível cadastrar.';
  }
}