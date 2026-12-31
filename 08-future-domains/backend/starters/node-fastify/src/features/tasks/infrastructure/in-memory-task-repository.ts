import type { TaskRepository } from '../domain/task-repository.js';
import type { Task } from '../domain/task.js';

export class InMemoryTaskRepository implements TaskRepository {
  private readonly tasks = new Map<string, Task>();

  constructor(seed: Task[] = []) {
    for (const task of seed) this.tasks.set(task.id, { ...task });
  }

  async list(): Promise<Task[]> {
    return [...this.tasks.values()].map((task) => ({ ...task }));
  }

  async findById(id: string): Promise<Task | undefined> {
    const task = this.tasks.get(id);
    return task ? { ...task } : undefined;
  }

  async save(task: Task): Promise<void> {
    this.tasks.set(task.id, { ...task });
  }
}
