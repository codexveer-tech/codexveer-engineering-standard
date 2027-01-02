import { asc, eq } from 'drizzle-orm';
import type { Database } from '../../../db/client.js';
import { tasks } from '../../../db/schema/tasks.schema.js';
import type { TaskRepository } from '../domain/task-repository.js';
import type { Task } from '../domain/task.js';

function toTask(row: typeof tasks.$inferSelect): Task {
  return {
    id: row.id,
    title: row.title,
    completed: row.completed,
    createdAt: row.createdAt.toISOString(),
  };
}

export class DrizzleTaskRepository implements TaskRepository {
  constructor(private readonly db: Database) {}

  async list(): Promise<Task[]> {
    const rows = await this.db.select().from(tasks).orderBy(asc(tasks.createdAt));
    return rows.map(toTask);
  }

  async findById(id: string): Promise<Task | undefined> {
    const rows = await this.db.select().from(tasks).where(eq(tasks.id, id)).limit(1);
    return rows[0] ? toTask(rows[0]) : undefined;
  }

  async save(task: Task): Promise<void> {
    await this.db
      .insert(tasks)
      .values({
        id: task.id,
        title: task.title,
        completed: task.completed,
        createdAt: new Date(task.createdAt),
      })
      .onConflictDoUpdate({
        target: tasks.id,
        set: { title: task.title, completed: task.completed },
      });
  }
}
