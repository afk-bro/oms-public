import { describe, it, expect, vi } from 'vitest';

vi.mock('@/lib/supabase/config', () => ({
  isSupabaseConfigured: () => false,
}));

import { getOrganizationBySlug, getAllOrganizations } from '@/lib/data/organizations';

describe('organizations (mock fallback)', () => {
  it('returns org for known slug "demo-campground"', async () => {
    const org = await getOrganizationBySlug('demo-campground');
    expect(org).not.toBeNull();
    expect(org!.name).toBe('Pine Valley Campground');
    expect(org!.slug).toBe('demo-campground');
    expect(org!.config.labels.resourceSingular).toBe('Campsite');
  });

  it('returns null for nonexistent slug', async () => {
    const org = await getOrganizationBySlug('nonexistent');
    expect(org).toBeNull();
  });

  it('returns all active organizations', async () => {
    const orgs = await getAllOrganizations();
    expect(orgs.length).toBeGreaterThanOrEqual(2);
    expect(orgs.every((o) => o.isActive)).toBe(true);
  });
});
