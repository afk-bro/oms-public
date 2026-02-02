/**
 * Resource data access layer
 * Supabase-first with mock-data fallback when not configured
 */

import { isSupabaseConfigured } from '@/lib/supabase/config';
import {
  getResourceTypesByOrganization as mockGetResourceTypes,
  getResourcesByOrganization as mockGetResources,
  type MockResourceType,
  type MockResource,
} from '@/lib/data/mock-data';

export type { MockResourceType, MockResource };

export interface ResourceType {
  id: string;
  organizationId: string;
  name: string;
  code: string;
  color: string;
  sortOrder: number;
  uiConfig?: Record<string, unknown>;
}

export interface Resource {
  id: string;
  organizationId: string;
  resourceTypeId: string;
  name: string;
  code: string;
  capacity: number;
  basePrice: number;
  sortOrder: number;
  resourceTypeName?: string;
  resourceTypeColor?: string;
}

export async function getResourceTypesByOrganization(orgId: string): Promise<ResourceType[]> {
  if (!isSupabaseConfigured()) {
    return mockGetResourceTypes(orgId).map((rt) => ({
      id: rt.id,
      organizationId: rt.organizationId,
      name: rt.name,
      code: rt.id,
      color: rt.color,
      sortOrder: 0,
    }));
  }

  try {
    const { createAdminClient } = await import('@/lib/supabase/server');
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('resource_types')
      .select('id, organization_id, name, code, color, sort_order, ui_config')
      .eq('organization_id', orgId)
      .eq('is_active', true)
      .order('sort_order');

    if (error || !data) {
      console.warn('[resources] Supabase resource_types query failed:', error?.message);
      return mockGetResourceTypes(orgId).map((rt) => ({
        id: rt.id,
        organizationId: rt.organizationId,
        name: rt.name,
        code: rt.id,
        color: rt.color,
        sortOrder: 0,
      }));
    }

    return data.map((row) => ({
      id: row.id,
      organizationId: row.organization_id,
      name: row.name,
      code: row.code,
      color: row.color,
      sortOrder: row.sort_order,
      uiConfig: row.ui_config as Record<string, unknown> | undefined,
    }));
  } catch (err) {
    console.warn('[resources] Supabase error, falling back to mock:', err);
    return mockGetResourceTypes(orgId).map((rt) => ({
      id: rt.id,
      organizationId: rt.organizationId,
      name: rt.name,
      code: rt.id,
      color: rt.color,
      sortOrder: 0,
    }));
  }
}

export async function getResourcesByOrganization(orgId: string): Promise<Resource[]> {
  if (!isSupabaseConfigured()) {
    return mockGetResources(orgId).map((r) => ({
      id: r.id,
      organizationId: r.organizationId,
      resourceTypeId: r.typeId,
      name: r.name,
      code: r.id,
      capacity: r.capacity || 0,
      basePrice: r.basePrice || 0,
      sortOrder: 0,
      resourceTypeName: r.typeName,
      resourceTypeColor: r.color,
    }));
  }

  try {
    const { createAdminClient } = await import('@/lib/supabase/server');
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('resources')
      .select('id, organization_id, resource_type_id, name, code, capacity, base_price, sort_order, resource_types(name, color)')
      .eq('organization_id', orgId)
      .eq('is_active', true)
      .order('sort_order');

    if (error || !data) {
      console.warn('[resources] Supabase resources query failed:', error?.message);
      return mockGetResources(orgId).map((r) => ({
        id: r.id,
        organizationId: r.organizationId,
        resourceTypeId: r.typeId,
        name: r.name,
        code: r.id,
        capacity: r.capacity || 0,
        basePrice: r.basePrice || 0,
        sortOrder: 0,
        resourceTypeName: r.typeName,
        resourceTypeColor: r.color,
      }));
    }

    return data.map((row) => {
      const rt = row.resource_types as unknown as { name: string; color: string } | null;
      return {
        id: row.id,
        organizationId: row.organization_id,
        resourceTypeId: row.resource_type_id,
        name: row.name,
        code: row.code,
        capacity: row.capacity,
        basePrice: Number(row.base_price),
        sortOrder: row.sort_order,
        resourceTypeName: rt?.name,
        resourceTypeColor: rt?.color,
      };
    });
  } catch (err) {
    console.warn('[resources] Supabase error, falling back to mock:', err);
    return mockGetResources(orgId).map((r) => ({
      id: r.id,
      organizationId: r.organizationId,
      resourceTypeId: r.typeId,
      name: r.name,
      code: r.id,
      capacity: r.capacity || 0,
      basePrice: r.basePrice || 0,
      sortOrder: 0,
      resourceTypeName: r.typeName,
      resourceTypeColor: r.color,
    }));
  }
}
