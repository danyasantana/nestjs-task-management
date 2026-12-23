export type TaskStatus = 'OPEN' | 'IN_PROGRESS' | 'DONE';

export interface User {
  id: string;
  username: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
}

export interface Credentials {
  username: string;
  password: string;
}