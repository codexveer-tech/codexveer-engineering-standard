import { z } from 'zod';

export const TaskSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(2).max(120),
  completed: z.boolean(),
  createdAt: z.string().min(1),
});

export const TaskInputSchema = z.object({
  title: z.string().trim().min(2, 'Enter at least two characters.').max(120, 'Keep the title under 120 characters.'),
});

export type Task = z.infer<typeof TaskSchema>;
export type TaskInput = z.infer<typeof TaskInputSchema>;
