import { z } from 'zod';

export const TAB_CHANNEL_NAME = 'codexveer-workbench-events-v1';
export const TabMessageSchema = z.object({
  version: z.literal(1),
  id: z.string().uuid(),
  sourceId: z.string().uuid(),
  occurredAt: z.number().int().nonnegative(),
  type: z.literal('PROJECTS_INVALIDATED'),
});
export type TabMessage = z.infer<typeof TabMessageSchema>;
