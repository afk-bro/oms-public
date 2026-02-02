/**
 * Hook to get the current organization from the session
 * This is used for multi-tenancy data isolation
 */
'use client';

import { useState, useEffect } from 'react';

export interface CurrentOrganization {
  id: string;
  slug: string;
  name: string;
}

export interface UseCurrentOrganizationReturn {
  org: CurrentOrganization;
  isLoading: boolean;
}

interface SessionData {
  organizationId: string;
  organizationSlug?: string;
  organizationName: string;
}

const DEFAULT_ORG: CurrentOrganization = {
  id: 'demo-campground',
  slug: 'demo-campground',
  name: 'Pine Valley Campground',
};

/**
 * Helper to get organization from localStorage synchronously
 * Used for initial state to avoid hydration mismatch
 */
function getOrgFromStorage(): CurrentOrganization {
  if (typeof window === 'undefined') {
    return DEFAULT_ORG;
  }

  try {
    const sessionStr = localStorage.getItem('oms-demo-session');
    if (sessionStr) {
      const session: SessionData = JSON.parse(sessionStr);
      return {
        id: session.organizationId,
        slug: session.organizationSlug || session.organizationId,
        name: session.organizationName,
      };
    }
  } catch (e) {
    console.error('Error parsing session:', e);
  }
  return DEFAULT_ORG;
}

export function useCurrentOrganization(): CurrentOrganization {
  // Initialize with value from localStorage to avoid flash of default data
  const [org, setOrg] = useState<CurrentOrganization>(() => getOrgFromStorage());

  useEffect(() => {
    // Re-read from storage on mount to handle any SSR/hydration issues
    const currentOrg = getOrgFromStorage();
    setOrg(currentOrg);

    // Listen for storage changes (e.g., login in another tab)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'oms-demo-session') {
        setOrg(getOrgFromStorage());
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return org;
}

/**
 * Extended hook that also returns loading state
 */
export function useCurrentOrganizationWithLoading(): UseCurrentOrganizationReturn {
  const [org, setOrg] = useState<CurrentOrganization>(DEFAULT_ORG);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const currentOrg = getOrgFromStorage();
    setOrg(currentOrg);
    setIsLoading(false);

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'oms-demo-session') {
        setOrg(getOrgFromStorage());
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return { org, isLoading };
}

/**
 * Get organization ID from session (non-hook version for use in non-component code)
 * Returns the organization ID or default if not found
 */
export function getCurrentOrganizationId(): string {
  if (typeof window === 'undefined') {
    return DEFAULT_ORG.id;
  }

  const sessionStr = localStorage.getItem('oms-demo-session');
  if (sessionStr) {
    try {
      const session: SessionData = JSON.parse(sessionStr);
      return session.organizationId;
    } catch {
      return DEFAULT_ORG.id;
    }
  }
  return DEFAULT_ORG.id;
}
