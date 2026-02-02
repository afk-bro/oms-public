/**
 * Organization data access layer
 * Supabase-first with mock-data fallback when not configured
 */

import { isSupabaseConfigured } from '@/lib/supabase/config';
import {
  getOrganizationBySlug as mockGetOrganizationBySlug,
  getAllOrganizations as mockGetAllOrganizations,
  type Organization,
  type OrganizationConfig,
} from '@/lib/data/mock-organizations';

export type { Organization, OrganizationConfig };

interface DbOrganization {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
  config: Record<string, unknown>;
  email?: string;
  phone?: string;
  address?: string;
  website?: string;
  logo_url?: string;
  created_at: string;
  updated_at: string;
}

function mapDbOrgToOrganization(row: DbOrganization): Organization {
  const cfg = row.config || {};
  const theme = (cfg.theme as Record<string, string>) || {};
  const labels = (cfg.labels as Record<string, string>) || {};

  const bookingSingular = (labels.booking as string) || 'Reservation';
  const guestSingular = (labels.guest as string) || 'Guest';

  const orgConfig: OrganizationConfig = {
    name: row.name,
    slug: row.slug,
    logoUrl: row.logo_url || undefined,
    timezone: (cfg.timezone as string) || 'America/New_York',
    currency: (cfg.currency as string) || 'USD',
    locale: 'en-US',

    email: row.email || undefined,
    phone: row.phone || undefined,
    address: row.address || undefined,
    website: row.website || undefined,

    checkInTime: (cfg.check_in_time as string) || '14:00',
    checkOutTime: (cfg.check_out_time as string) || '11:00',
    sameDayAllowed: (cfg.same_day_bookings as boolean) ?? false,
    maxAdvanceDays: (cfg.max_advance_days as number) ?? 365,

    primaryColor: (theme.primary as string) || '#06251c',
    accentColor: (theme.accent as string) || '#c8a75a',

    labels: {
      resourceSingular: (labels.resource as string) || 'Site',
      resourcePlural: (labels.resource_plural as string) || 'Sites',
      bookingSingular,
      bookingPlural: bookingSingular + 's',
      guestSingular,
      guestPlural: guestSingular + 's',
      checkInLabel: 'Check-in',
      checkOutLabel: 'Check-out',
    },

    extrasEnabled: true,
    blocksEnabled: true,
    reportsEnabled: true,
  };

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    config: orgConfig,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getOrganizationBySlug(slug: string): Promise<Organization | null> {
  if (!isSupabaseConfigured()) {
    return mockGetOrganizationBySlug(slug);
  }

  try {
    const { createAdminClient } = await import('@/lib/supabase/server');
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('organizations')
      .select('*')
      .eq('slug', slug)
      .single();

    if (error || !data) {
      console.warn(`[organizations] Supabase lookup failed for slug "${slug}":`, error?.message);
      return mockGetOrganizationBySlug(slug);
    }

    return mapDbOrgToOrganization(data as DbOrganization);
  } catch (err) {
    console.warn('[organizations] Supabase error, falling back to mock:', err);
    return mockGetOrganizationBySlug(slug);
  }
}

export async function getAllOrganizations(): Promise<Organization[]> {
  if (!isSupabaseConfigured()) {
    return mockGetAllOrganizations();
  }

  try {
    const { createAdminClient } = await import('@/lib/supabase/server');
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('organizations')
      .select('*')
      .eq('is_active', true);

    if (error || !data) {
      console.warn('[organizations] Supabase query failed:', error?.message);
      return mockGetAllOrganizations();
    }

    return (data as DbOrganization[]).map(mapDbOrgToOrganization);
  } catch (err) {
    console.warn('[organizations] Supabase error, falling back to mock:', err);
    return mockGetAllOrganizations();
  }
}

export async function getOrgIdFromSlug(slug: string): Promise<string | null> {
  const org = await getOrganizationBySlug(slug);
  return org?.id ?? null;
}
