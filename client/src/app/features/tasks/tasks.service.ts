import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Task, TaskStatus } from '../../shared/models';

const API = 'http://localhost:3000';

export interface TaskFilter {
  status?: TaskStatus | '';
  search?: string;
}

@Injectable({ providedIn: 'root' })
export class TasksService {
  private readonly http = inject(HttpClient);

  getTasks(filter: TaskFilter = {}): Observable<Task[]> {
    let params = new HttpParams();
    if (filter.status) params = params.set('status', filter.status);
    if (filter.search) params = params.set('search', filter.search);
    return this.http.get<Task[]>(`${API}/tasks`, { params });
  }

  createTask(title: string, description: string): Observable<Task> {
    return this.http.post<Task>(`${API}/tasks`, { title, description });
  }

  updateTask(
    id: string,
    changes: { title?: string; description?: string },
  ): Observable<Task> {
    return this.http.patch<Task>(`${API}/tasks/${id}`, changes);
  }

  updateStatus(id: string, status: TaskStatus): Observable<Task> {
    return this.http.patch<Task>(`${API}/tasks/${id}/status`, { status });
  }

  deleteTask(id: string): Observable<void> {
    return this.http.delete<void>(`${API}/tasks/${id}`);
  }
}
