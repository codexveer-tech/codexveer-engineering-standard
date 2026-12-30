import { describe, expect, it } from 'vitest';
import { TaskInputSchema, TaskSchema } from './task-schema';

describe('Task schemas', () => {
  it('trims a valid task title', () => {
    expect(TaskInputSchema.parse({ title: '  Ship the feature  ' })).toEqual({ title: 'Ship the feature' });
  });

  it('rejects a too-short task title', () => {
    expect(TaskInputSchema.safeParse({ title: 'x' }).success).toBe(false);
  });

  it('rejects malformed task records', () => {
    expect(TaskSchema.safeParse({ id: '', title: 'Task', completed: false, createdAt: 'today' }).success).toBe(false);
  });
});
