import { TaskInputSchema, TaskSchema, type Task, type TaskInput } from '../model/task-schema';

// Deliberately in-memory: the starter does not choose a backend or database.
// Replace this adapter with a feature-owned fetch client when the project API is approved.
let demoTasks: Task[] = [
  { id: 'task-1', title: 'Review the approved frontend standard', completed: true, createdAt: '2026-12-30' },
  { id: 'task-2', title: 'Build one vertical product slice', completed: false, createdAt: '2026-12-30' },
  { id: 'task-3', title: 'Add tests and accessibility checks', completed: false, createdAt: '2026-12-30' },
];

export async function listTasks(search: string, signal?: AbortSignal): Promise<Task[]> {
  if (signal?.aborted) throw new DOMException('Request cancelled', 'AbortError');
  const result = demoTasks.filter((task) => task.title.toLowerCase().includes(search.trim().toLowerCase()));
  return TaskSchema.array().parse(result);
}

export async function createTask(input: TaskInput): Promise<Task> {
  const validInput = TaskInputSchema.parse(input);
  const task = TaskSchema.parse({
    id: crypto.randomUUID(),
    title: validInput.title,
    completed: false,
    createdAt: new Date().toISOString(),
  });
  demoTasks = [task, ...demoTasks];
  return task;
}

export async function toggleTask(id: string): Promise<void> {
  demoTasks = demoTasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task,
  );
}
