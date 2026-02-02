import { describe, it, expect, vi } from 'vitest';

vi.mock('@/lib/supabase/config', () => ({
  isSupabaseConfigured: () => false,
}));

import { getResourceTypesByOrganization, getResourcesByOrganization } from '@/lib/data/resources';

describe('resources (mock fallback)', () => {
  it('returns resource types for demo-campground including Tent, RV, Cabin', async () => {
    const types = await getResourceTypesByOrganization('demo-campground');
    expect(types.length).toBeGreaterThanOrEqual(3);
    const names = types.map((t) => t.name);
    expect(names).toContain('Tent Campsite');
    expect(names).toContain('RV Site');
    expect(names).toContain('Rustic Cabin');
  });

  it('returns resources for demo-campground', async () => {
    const resources = await getResourcesByOrganization('demo-campground');
    expect(resources.length).toBeGreaterThanOrEqual(6);
    // Verify mapping fields
    const first = resources[0]!;
    expect(first.id).toBeDefined();
    expect(first.organizationId).toBe('demo-campground');
    expect(first.resourceTypeId).toBeDefined();
    expect(typeof first.basePrice).toBe('number');
  });

  it('returns empty arrays for unknown org', async () => {
    const types = await getResourceTypesByOrganization('nonexistent');
    expect(types).toEqual([]);
    const resources = await getResourcesByOrganization('nonexistent');
    expect(resources).toEqual([]);
  });
});
