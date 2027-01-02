import { AppError } from '../../../shared/errors/app-error.js';
import { createUuidV7 } from '../../../lib/uuidv7.js';
import type { TaskRepository } from '../domain/task-repository.js';
import type { Task } from '../domain/task.js';

export class TaskService {
  constructor(private readonly repository: TaskRepository) {}

  list(): Promise<Task[]> {
    return this.repository.list();
  }

  async get(id: string): Promise<Task> {
    const task = await this.repository.findById(id);
    if (!task) throw new AppError(404, 'TASK_NOT_FOUND', 'The requested task was not found.');
    return task;
  }

  async create(title: string): Promise<Task> {
    const normalisedTitle = title.trim();
    if (normalisedTitle.length < 2) {
      throw new AppError(
        400,
        'TASK_TITLE_INVALID',
        'Task title must contain at least two characters.',
      );
    }

    const task: Task = {
      id: createUuidV7(),
      title: normalisedTitle,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    await this.repository.save(task);
    return task;
  }
}
