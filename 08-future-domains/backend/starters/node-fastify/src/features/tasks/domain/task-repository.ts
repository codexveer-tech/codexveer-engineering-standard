import type { Task } from './task.js';

export interface TaskRepository {
  list(): Promise<Task[]>;
  findById(id: string): Promise<Task | undefined>;
  save(task: Task): Promise<void>;
}
