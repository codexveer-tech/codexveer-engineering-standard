import { describe, expect, it } from 'vitest';
import { TabMessageSchema } from './tab-message';

describe('cross-tab message contract', () => {
  it('accepts a versioned invalidation hint', () => {
    expect(TabMessageSchema.safeParse({
      version: 1,
      id: 'c62e2fb4-4928-4f3d-8812-72e1f6351d37',
      sourceId: 'ce7659d5-e3a3-4fca-bc19-7c64467c36f8',
      occurredAt: 1,
      type: 'PROJECTS_INVALIDATED',
    }).success).toBe(true);
  });
  it('rejects malformed or unsupported messages', () => {
    expect(TabMessageSchema.safeParse({ type: 'CLEAR_ALL_SECRETS' }).success).toBe(false);
    expect(TabMessageSchema.safeParse({
      version: 2,
      id: 'c62e2fb4-4928-4f3d-8812-72e1f6351d37',
      sourceId: 'ce7659d5-e3a3-4fca-bc19-7c64467c36f8',
      occurredAt: 1,
      type: 'PROJECTS_INVALIDATED',
    }).success).toBe(false);
  });
});
