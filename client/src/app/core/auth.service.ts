import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, tap, throwError } from 'rxjs';
import { Credentials, User } from '../shared/models';

const API = 'http://localhost:3000';
const TOKEN_KEY = 'task_manager_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  readonly token = signal<string | null>(localStorage.getItem(TOKEN_KEY));
  readonly currentUser = signal<User | null>(null);

  signUp(body: Credentials): Observable<void> {
    return this.http.post<void>(`${API}/auth/signup`, body);
  }

  signIn(body: Credentials): Observable<string> {
    return this.http
      .post(`${API}/auth/signin`, body, { responseType: 'text' })
      .pipe(tap((token) => this.setToken(token)));
  }

  loadMe(): Observable<User> {
    return this.http.get<User>(`${API}/auth/me`).pipe(
      tap((user) => this.currentUser.set(user)),
      catchError((err: HttpErrorResponse) => {
        if (err.status === 401) this.logout();
        return throwError(() => err);
      }),
    );
  }

  logout(): void {
    this.setToken(null);
    this.currentUser.set(null);
    void this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    return !!this.token();
  }

  handleUnauthorized(): void {
    this.setToken(null);
    this.currentUser.set(null);
    void this.router.navigate(['/login']);
  }

  private setToken(token: string | null): void {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
    this.token.set(token);
  }
}