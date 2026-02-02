'use client';

import { useState, useEffect, useCallback } from 'react';

// User role types following the spec: owner > admin > member
export type UserRole = 'owner' | 'admin' | 'member';

export interface UserSession {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  organizationId: string;
  organizationSlug: string;
  organizationName: string;
  expiresAt: number;
  lastActivity: number;
}

interface UseUserRoleReturn {
  role: UserRole | null;
  user: UserSession | null;
  isLoading: boolean;
  // Role check functions
  isOwner: boolean;
  isAdmin: boolean;
  isMember: boolean;
  // Permission checks - returns true if user has at least the required role
  canAccessSettings: boolean; // owner or admin
  canDeleteResourceTypes: boolean; // owner only
  canManageUsers: boolean; // owner only
  canEditSettings: boolean; // owner or admin
  canViewReports: boolean; // all roles
  canManageBookings: boolean; // all roles
  canManageResources: boolean; // admin or owner
  // Helper to check if user has at least a certain role level
  hasRoleLevel: (requiredRole: UserRole) => boolean;
}

// Role hierarchy: owner > admin > member
const roleHierarchy: Record<UserRole, number> = {
  owner: 3,
  admin: 2,
  member: 1,
};

export function useUserRole(): UseUserRoleReturn {
  const [user, setUser] = useState<UserSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load user from localStorage
  useEffect(() => {
    const loadUser = () => {
      try {
        const sessionStr = localStorage.getItem('oms-demo-session');
        if (sessionStr) {
          const session = JSON.parse(sessionStr) as UserSession;
          // Validate and normalize the role
          const validRoles: UserRole[] = ['owner', 'admin', 'member'];
          if (!validRoles.includes(session.role as UserRole)) {
            session.role = 'member'; // Default to member if invalid
          }
          setUser(session);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error('Error loading user session:', error);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadUser();

    // Listen for storage changes (e.g., if user logs in/out in another tab)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'oms-demo-session') {
        loadUser();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Check if user has at least the required role level
  const hasRoleLevel = useCallback((requiredRole: UserRole): boolean => {
    if (!user?.role) return false;
    return roleHierarchy[user.role] >= roleHierarchy[requiredRole];
  }, [user?.role]);

  const role = user?.role ?? null;
  const isOwner = role === 'owner';
  const isAdmin = role === 'admin' || role === 'owner';
  const isMember = role === 'member' || role === 'admin' || role === 'owner';

  return {
    role,
    user,
    isLoading,
    isOwner,
    isAdmin, // true for admin OR owner
    isMember, // true for any authenticated user
    // Permission checks
    canAccessSettings: isAdmin, // admin or owner
    canDeleteResourceTypes: isOwner, // owner only
    canManageUsers: isOwner, // owner only
    canEditSettings: isAdmin, // admin or owner
    canViewReports: isMember, // all authenticated users
    canManageBookings: isMember, // all authenticated users
    canManageResources: isAdmin, // admin or owner can create/edit, member can only view
    hasRoleLevel,
  };
}

// Export a helper function for checking roles in non-hook contexts
export function getUserRoleFromStorage(): UserRole | null {
  if (typeof window === 'undefined') return null;

  try {
    const sessionStr = localStorage.getItem('oms-demo-session');
    if (sessionStr) {
      const session = JSON.parse(sessionStr) as UserSession;
      const validRoles: UserRole[] = ['owner', 'admin', 'member'];
      if (validRoles.includes(session.role as UserRole)) {
        return session.role;
      }
    }
  } catch (error) {
    console.error('Error reading user role:', error);
  }
  return null;
}
