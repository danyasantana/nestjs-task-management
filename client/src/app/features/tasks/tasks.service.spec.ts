import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TasksService } from './tasks.service';

describe('TasksService', () => {
  let service: TasksService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TasksService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('getTasks calls API with filters', () => {
    service.getTasks({ status: 'OPEN', search: 'abc' }).subscribe();
    const req = http.expectOne((r) => r.url === 'http://localhost:3000/tasks');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('status')).toBe('OPEN');
    expect(req.request.params.get('search')).toBe('abc');
    req.flush([]);
  });

  it('createTask posts payload', () => {
    service.createTask('Title', 'Desc').subscribe();
    const req = http.expectOne('http://localhost:3000/tasks');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ title: 'Title', description: 'Desc' });
    req.flush({ id: '1', title: 'Title', description: 'Desc', status: 'OPEN' });
  });

  it('updateStatus patches status endpoint', () => {
    service.updateStatus('1', 'DONE').subscribe();
    const req = http.expectOne('http://localhost:3000/tasks/1/status');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'DONE' });
    req.flush({ id: '1', title: 'Title', description: 'Desc', status: 'DONE' });
  });

  it('deleteTask calls delete endpoint', () => {
    service.deleteTask('1').subscribe();
    const req = http.expectOne('http://localhost:3000/tasks/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
