import { describe, expect, it } from 'vitest';
import { ProjectSchema, ProjectsSchema } from './project-schema';

const validProject = {
  id: 'project-1',
  name: 'Operations workspace',
  status: 'active',
  updatedAt: '2026-12-31T10:00:00.000Z',
};

describe('project schemas', () => {
  it('accepts a valid project', () => {
    expect(ProjectSchema.parse(validProject)).toEqual(validProject);
  });
  it('rejects an unknown status', () => {
    expect(ProjectSchema.safeParse({ ...validProject, status: 'maybe' }).success).toBe(false);
  });
  it('validates the full collection', () => {
    expect(ProjectsSchema.parse([validProject])).toHaveLength(1);
    expect(ProjectsSchema.safeParse([{ ...validProject, id: '' }]).success).toBe(false);
  });
});
