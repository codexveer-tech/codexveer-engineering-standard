import { z } from 'zod';

export const ProjectSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  status: z.enum(['active', 'paused', 'archived']),
  updatedAt: z.string().datetime(),
});
export const ProjectsSchema = z.array(ProjectSchema);
export type Project = z.infer<typeof ProjectSchema>;
