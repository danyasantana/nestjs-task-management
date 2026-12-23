import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;
  let router: { navigate: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    localStorage.clear();
    router = { navigate: vi.fn().mockResolvedValue(true) };
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: Router, useValue: router }],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('signIn stores token and exposes it', () => {
    let token = '';
    service.signIn({ username: 'alice1', password: 'Teste1234' }).subscribe((t) => (token = t));

    const req = http.expectOne('http://localhost:3000/auth/signin');
    expect(req.request.method).toBe('POST');
    expect(req.request.responseType).toBe('text');
    req.flush('jwt-token');

    expect(token).toBe('jwt-token');
    expect(service.token()).toBe('jwt-token');
    expect(localStorage.getItem('task_manager_token')).toBe('jwt-token');
  });

  it('logout clears token and navigates to login', () => {
    localStorage.setItem('task_manager_token', 'jwt-token');
    service.token.set('jwt-token');

    service.logout();

    expect(service.token()).toBeNull();
    expect(localStorage.getItem('task_manager_token')).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('loadMe stores current user', () => {
    service.loadMe().subscribe();
    const req = http.expectOne('http://localhost:3000/auth/me');
    expect(req.request.method).toBe('GET');
    req.flush({ id: 'u1', username: 'alice1' });

    expect(service.currentUser()).toEqual({ id: 'u1', username: 'alice1' });
  });

  it('loadMe clears session on 401', () => {
    service.token.set('jwt-token');
    localStorage.setItem('task_manager_token', 'jwt-token');

    service.loadMe().subscribe({ error: () => {} });
    const req = http.expectOne('http://localhost:3000/auth/me');
    req.flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });

    expect(service.token()).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });
});
