/**
 * Admin Bookings API Route
 * GET /api/admin/bookings - List all bookings for current organization (requires auth)
 * GET /api/admin/bookings?id=<id> - Get a specific booking by ID
 * POST /api/admin/bookings - Create a new booking (admin can bypass payment)
 *
 * Rate Limited: 100 requests per minute for admin endpoints
 *
 * Multi-Tenancy: All operations are scoped to the current organization.
 * Attempting to access another org's data returns 404 (RLS simulation).
 *
 * This route demonstrates proper API error responses:
 * - 400 for validation errors with field-specific messages
 * - 401 for unauthorized requests
 * - 404 for non-existent resources
 * - 429 for rate limiting (with Retry-After header)
 * - 500 for server errors
 */

import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  validationError,
  unauthorizedError,
  serverError,
  validateRequiredFields,
  validateDateFormat,
  validateDateRange,
  validateEmail,
} from '@/lib/api/errors';
import {
  checkRateLimit as checkRateLimitCentral,
  addRateLimitHeaders,
  createRateLimitedResponse,
} from '@/lib/api/rate-limit';
import { getOrganizationFromRequest, notFoundDueToIsolation } from '@/lib/api/auth';
import {
  getBookingsByOrganization,
  getBookingById,
  mockBookings,
  ORG_PINE_VALLEY,
  type MockBooking,
} from '@/lib/data/mock-data';

/**
 * Check if the request is authenticated and get organization context
 * In demo mode, we check for the oms_auth cookie
 */
async function checkAuth(request: NextRequest): Promise<{
  authenticated: boolean;
  userId?: string;
  organizationId?: string;
}> {
  const cookieStore = await cookies();
  const authCookie = cookieStore.get('oms_auth');

  // Also check x-session header (set by client from localStorage)
  const sessionHeader = request.headers.get('x-session');

  // Also check Authorization header for API clients
  const authHeader = request.headers.get('Authorization');

  // Check session header first (preferred for demo mode)
  if (sessionHeader) {
    try {
      const session = JSON.parse(sessionHeader);
      if (session.email) {
        return {
          authenticated: true,
          userId: session.id || 'demo-user',
          organizationId: session.organizationId,
        };
      }
    } catch {
      // Invalid session format
    }
  }

  if (authCookie?.value) {
    try {
      const session = JSON.parse(authCookie.value);
      if (session.isLoggedIn && session.user) {
        return {
          authenticated: true,
          userId: session.user.id || 'demo-user',
          organizationId: session.organizationId,
        };
      }
    } catch {
      // Invalid cookie format
    }
  }

  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    // In production, validate the JWT token
    // For demo, accept any non-empty token
    if (token.length > 0) {
      return {
        authenticated: true,
        userId: 'api-user',
        organizationId: getOrganizationFromRequest(request) || ORG_PINE_VALLEY,
      };
    }
  }

  return { authenticated: false };
}

export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const auth = await checkAuth(request);
    if (!auth.authenticated) {
      return unauthorizedError('Authentication required. Please log in or provide a valid Bearer token.');
    }

    // Check rate limit using centralized utility
    const clientId = `admin:${auth.userId || request.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown'}`;
    const rateLimitResult = checkRateLimitCentral(clientId, 'ADMIN');
    if (!rateLimitResult.allowed) {
      return createRateLimitedResponse(rateLimitResult.retryAfterSeconds!, 'ADMIN');
    }

    // Get organization context - default to demo-campground for backwards compatibility
    const organizationId = auth.organizationId || getOrganizationFromRequest(request) || ORG_PINE_VALLEY;

    const searchParams = request.nextUrl.searchParams;
    const bookingId = searchParams.get('id');

    // If ID is provided, return specific booking with org validation
    if (bookingId) {
      const booking = getBookingById(bookingId, organizationId);
      if (!booking) {
        // RLS simulation: if booking exists but belongs to different org,
        // we still return 404 (not 403) to avoid leaking information
        return notFoundDueToIsolation('Booking', bookingId);
      }
      return NextResponse.json({ data: booking });
    }

    // Return all bookings for this organization
    const bookings = getBookingsByOrganization(organizationId);
    const response = NextResponse.json({
      data: {
        bookings,
        meta: {
          total: bookings.length,
          page: 1,
          per_page: bookings.length,
        },
        // Include organization context in response
        organization: {
          id: organizationId,
        },
      }
    });
    return addRateLimitHeaders(response, rateLimitResult, 'ADMIN');
  } catch (error) {
    console.error('Error fetching bookings:', error);
    return serverError();
  }
}

interface CreateBookingInput {
  guest_first_name?: string;
  guest_last_name?: string;
  guest_email?: string;
  guest_phone?: string;
  start_at?: string;
  end_at?: string;
  resource_id?: string;
  resource_type_id?: string;
  guest_count_adults?: number;
  guest_count_children?: number;
  payment_status?: string;
  admin_notes?: string;
}

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const auth = await checkAuth(request);
    if (!auth.authenticated) {
      return unauthorizedError('Authentication required. Please log in or provide a valid Bearer token.');
    }

    // Check rate limit using centralized utility
    const clientId = `admin:${auth.userId || request.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown'}`;
    const rateLimitResult = checkRateLimitCentral(clientId, 'ADMIN');
    if (!rateLimitResult.allowed) {
      return createRateLimitedResponse(rateLimitResult.retryAfterSeconds!, 'ADMIN');
    }

    // Get organization context
    const organizationId = auth.organizationId || getOrganizationFromRequest(request) || ORG_PINE_VALLEY;

    let body: CreateBookingInput;
    try {
      body = await request.json();
    } catch {
      return validationError('Invalid JSON in request body', [
        { field: 'body', message: 'Request body must be valid JSON' }
      ]);
    }

    // Validate required fields with specific error messages
    const requiredFieldsError = validateRequiredFields(body as Record<string, unknown>, [
      'guest_first_name',
      'guest_last_name',
      'start_at',
      'end_at',
    ]);
    if (requiredFieldsError) return requiredFieldsError;

    // Validate email format if provided
    if (body.guest_email) {
      const emailError = validateEmail(body.guest_email, 'guest_email');
      if (emailError) return emailError;
    }

    // Validate date formats
    if (body.start_at) {
      const startError = validateDateFormat(body.start_at, 'start_at');
      if (startError) return startError;
    }

    if (body.end_at) {
      const endError = validateDateFormat(body.end_at, 'end_at');
      if (endError) return endError;
    }

    // Validate date range
    if (body.start_at && body.end_at) {
      const rangeError = validateDateRange(body.start_at, body.end_at);
      if (rangeError) return rangeError;
    }

    // Validate guest counts
    if (body.guest_count_adults !== undefined) {
      if (typeof body.guest_count_adults !== 'number' || body.guest_count_adults < 1) {
        return validationError('Invalid guest count', [
          { field: 'guest_count_adults', message: 'Adult count must be at least 1' }
        ]);
      }
    }

    if (body.guest_count_children !== undefined) {
      if (typeof body.guest_count_children !== 'number' || body.guest_count_children < 0) {
        return validationError('Invalid guest count', [
          { field: 'guest_count_children', message: 'Children count cannot be negative' }
        ]);
      }
    }

    // Create booking for this organization
    const guestName = `${body.guest_first_name} ${body.guest_last_name}`.trim();
    const newBooking: MockBooking = {
      id: `booking-${Date.now()}`,
      organizationId,
      resourceId: body.resource_id || '1',
      guestName,
      guestEmail: body.guest_email || '',
      startDate: body.start_at ? new Date(body.start_at) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      endDate: body.end_at ? new Date(body.end_at) : new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      status: 'pending',
      confirmationNumber: `BK-${Date.now()}`,
      totalAmount: 0,
    };

    // Add to mock data
    mockBookings.push(newBooking);

    // Add extra fields for response
    const responseBooking = {
      ...newBooking,
      guest_first_name: body.guest_first_name,
      guest_last_name: body.guest_last_name,
      guest_email: body.guest_email,
      guest_phone: body.guest_phone,
      resource_id: body.resource_id,
      payment_status: body.payment_status || 'pending',
      admin_notes: body.admin_notes,
      created_by: auth.userId,
    };

    const response = NextResponse.json({ data: responseBooking }, { status: 201 });
    return addRateLimitHeaders(response, rateLimitResult, 'ADMIN');
  } catch (error) {
    console.error('Error creating booking:', error);
    return serverError();
  }
}
