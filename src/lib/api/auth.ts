/**
 * Authentication and Multi-Tenancy API Helpers
 *
 * Provides utilities for API routes to:
 * - Validate user sessions
 * - Extract organization context
 * - Enforce multi-tenancy data isolation
 */

import { NextRequest, NextResponse } from 'next/server';

export interface SessionData {
  id: string;
  email: string;
  name: string;
  role: 'owner' | 'admin' | 'member';
  organizationId: string;
  organizationSlug: string;
  organizationName: string;
  expiresAt: number;
  lastActivity: number;
}

export interface AuthResult {
  authenticated: boolean;
  session?: SessionData;
  organizationId?: string;
  error?: string;
}

/**
 * Get session from request cookies or headers
 * For demo, we use a custom header since localStorage isn't available server-side
 */
export function getSessionFromRequest(request: NextRequest): AuthResult {
  try {
    // Try to get session from custom header (set by client)
    const sessionHeader = request.headers.get('x-session');
    if (sessionHeader) {
      const session = JSON.parse(sessionHeader) as SessionData;

      // Validate session expiry
      if (session.expiresAt && session.expiresAt < Date.now()) {
        return { authenticated: false, error: 'Session expired' };
      }

      return {
        authenticated: true,
        session,
        organizationId: session.organizationId,
      };
    }

    // Try to get organization from query parameter (for public endpoints)
    const orgSlug = request.nextUrl.searchParams.get('org');
    if (orgSlug) {
      return {
        authenticated: false,
        organizationId: orgSlug,
      };
    }

    return { authenticated: false, error: 'No session found' };
  } catch (error) {
    console.error('Error parsing session:', error);
    return { authenticated: false, error: 'Invalid session' };
  }
}

/**
 * Get organization ID from request, supporting multiple sources
 */
export function getOrganizationFromRequest(request: NextRequest): string | null {
  // 1. Try session header (authenticated requests)
  const sessionHeader = request.headers.get('x-session');
  if (sessionHeader) {
    try {
      const session = JSON.parse(sessionHeader) as SessionData;
      return session.organizationId;
    } catch {
      // Continue to other sources
    }
  }

  // 2. Try organization header (explicit org context)
  const orgHeader = request.headers.get('x-organization-id');
  if (orgHeader) {
    return orgHeader;
  }

  // 3. Try query parameter (public endpoints)
  const orgSlug = request.nextUrl.searchParams.get('org');
  if (orgSlug) {
    return orgSlug;
  }

  return null;
}

/**
 * Require authentication for an API route
 * Returns error response if not authenticated
 */
export function requireAuth(request: NextRequest): AuthResult | NextResponse {
  const authResult = getSessionFromRequest(request);

  if (!authResult.authenticated) {
    return NextResponse.json(
      { error: 'Unauthorized', message: authResult.error || 'Authentication required' },
      { status: 401 }
    );
  }

  return authResult;
}

/**
 * Require specific role for an API route
 */
export function requireRole(
  request: NextRequest,
  requiredRole: 'owner' | 'admin' | 'member'
): AuthResult | NextResponse {
  const authResult = requireAuth(request);

  // If requireAuth returned an error response, pass it through
  if (authResult instanceof NextResponse) {
    return authResult;
  }

  const roleHierarchy: Record<string, number> = {
    owner: 3,
    admin: 2,
    member: 1,
  };

  const userRoleLevel = roleHierarchy[authResult.session!.role] || 0;
  const requiredRoleLevel = roleHierarchy[requiredRole] || 0;

  if (userRoleLevel < requiredRoleLevel) {
    return NextResponse.json(
      { error: 'Forbidden', message: `Requires ${requiredRole} role or higher` },
      { status: 403 }
    );
  }

  return authResult;
}

/**
 * Create a response indicating resource not found due to organization isolation
 * This is used when RLS would block access (resource exists but belongs to different org)
 */
export function notFoundDueToIsolation(resourceType: string, _resourceId?: string): NextResponse {
  return NextResponse.json(
    {
      error: 'Not Found',
      message: `${resourceType} not found`,
      code: 'RESOURCE_NOT_FOUND',
    },
    { status: 404 }
  );
}

/**
 * Create an unauthorized response for accessing another org's data
 */
export function orgAccessDenied(): NextResponse {
  return NextResponse.json(
    {
      error: 'Forbidden',
      message: 'Access denied to this organization\'s data',
      code: 'ORG_ACCESS_DENIED',
    },
    { status: 403 }
  );
}
