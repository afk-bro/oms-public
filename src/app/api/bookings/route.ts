/**
 * Bookings API Route
 * GET /api/bookings - List all bookings for the current organization
 * GET /api/bookings?id=<id> - Get a specific booking by ID (with org validation)
 * POST /api/bookings - Create a new booking
 *
 * Rate Limited: 10 requests per minute for public access
 *
 * Multi-Tenancy: All operations are scoped to the current organization.
 * Attempting to access another org's data returns 404 (RLS simulation).
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  getAllAuditLogs,
  VALID_TRANSITIONS,
  STATUS_DESCRIPTIONS,
  STATE_MACHINE_DIAGRAM,
} from '@/lib/engines/booking';
import {
  validationError,
  serverError,
  validateDateFormat,
  validateDateRange,
  validateEmail,
} from '@/lib/api/errors';
import { checkRateLimit, addRateLimitHeaders, createRateLimitedResponse } from '@/lib/api/rate-limit';
import { getOrganizationFromRequest, notFoundDueToIsolation } from '@/lib/api/auth';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import {
  getBookingsByOrganization,
  getBookingById,
} from '@/lib/data/bookings';
import {
  mockBookings,
  ORG_PINE_VALLEY,
  type MockBooking,
} from '@/lib/data/mock-data';
import { getOrgIdFromSlug } from '@/lib/data/organizations';

// Helper to get client ID
function getClientId(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0]?.trim() ?? 'unknown-client';
  const realIp = request.headers.get('x-real-ip');
  if (realIp) return realIp;
  return 'unknown-client';
}

export async function GET(request: NextRequest) {
  // Check rate limit first
  const clientId = getClientId(request);
  const rateLimitResult = checkRateLimit(clientId, 'PUBLIC_BOOKINGS');

  if (!rateLimitResult.allowed) {
    return createRateLimitedResponse(rateLimitResult.retryAfterSeconds!, 'PUBLIC_BOOKINGS');
  }

  try {
    // Get organization context - resolve slug to UUID when Supabase is configured
    const orgSlug = getOrganizationFromRequest(request) || ORG_PINE_VALLEY;
    const orgId = await getOrgIdFromSlug(orgSlug) || orgSlug;

    const searchParams = request.nextUrl.searchParams;
    const bookingId = searchParams.get('id');

    // If ID is provided, return specific booking with org validation
    if (bookingId) {
      const booking = await getBookingById(bookingId, orgId);
      if (!booking) {
        // RLS simulation: if booking exists but belongs to different org,
        // we still return 404 (not 403) to avoid leaking information
        return notFoundDueToIsolation('Booking', bookingId);
      }
      return NextResponse.json({ data: booking });
    }

    // Return all bookings for this organization
    const bookings = await getBookingsByOrganization(orgId);
    const auditLogs = getAllAuditLogs();

    const response = NextResponse.json({
      data: {
        bookings,
        audit_logs: auditLogs,
        state_machine: {
          transitions: VALID_TRANSITIONS,
          descriptions: STATUS_DESCRIPTIONS,
          diagram: STATE_MACHINE_DIAGRAM,
        },
        // Include organization context in response
        organization: {
          id: orgId,
        },
      },
    });
    return addRateLimitHeaders(response, rateLimitResult, 'PUBLIC_BOOKINGS');
  } catch (error) {
    console.error('Error fetching bookings:', error);
    return serverError();
  }
}

interface CreateBookingInput {
  guest_name?: string;
  guest_first_name?: string;
  guest_last_name?: string;
  guest_email?: string;
  start_at?: string;
  end_at?: string;
  resource_id?: string;
}

export async function POST(request: NextRequest) {
  // Check rate limit first
  const clientId = getClientId(request);
  const rateLimitResult = checkRateLimit(clientId, 'PUBLIC_BOOKINGS');

  if (!rateLimitResult.allowed) {
    return createRateLimitedResponse(rateLimitResult.retryAfterSeconds!, 'PUBLIC_BOOKINGS');
  }

  try {
    // Get organization context - resolve slug to UUID when Supabase is configured
    const orgSlug = getOrganizationFromRequest(request) || ORG_PINE_VALLEY;
    const orgId = await getOrgIdFromSlug(orgSlug) || orgSlug;

    const body = await request.json() as CreateBookingInput;

    const { guest_name, guest_first_name, guest_last_name, guest_email, start_at, end_at, resource_id } = body;

    // Resolve first/last name from either new fields or legacy guest_name
    const firstName = guest_first_name || guest_name?.split(' ')[0] || '';
    const lastName = guest_last_name || guest_name?.split(' ').slice(1).join(' ') || '';
    const fullName = `${firstName} ${lastName}`.trim();

    // Validate required fields with specific messages
    const missingFields: { field: string; message: string }[] = [];

    if (!fullName) {
      missingFields.push({ field: 'guest_name', message: 'Guest name is required' });
    }

    if (missingFields.length > 0) {
      return validationError('Missing required fields', missingFields);
    }

    // Validate email format if provided
    if (guest_email) {
      const emailError = validateEmail(guest_email, 'guest_email');
      if (emailError) return emailError;
    }

    // Validate date formats if provided
    if (start_at) {
      const startError = validateDateFormat(start_at, 'start_at');
      if (startError) return startError;
    }

    if (end_at) {
      const endError = validateDateFormat(end_at, 'end_at');
      if (endError) return endError;
    }

    // Validate date range if both dates provided
    if (start_at && end_at) {
      const rangeError = validateDateRange(start_at, end_at);
      if (rangeError) return rangeError;
    }

    // Supabase write path
    if (isSupabaseConfigured() && resource_id) {
      const { createAdminClient } = await import('@/lib/supabase/server');
      const supabase = createAdminClient();

      // Look up resource to get base_price
      const { data: resource } = await supabase
        .from('resources')
        .select('base_price')
        .eq('id', resource_id)
        .eq('organization_id', orgId)
        .single();

      const basePrice = resource ? Number(resource.base_price) : 0;

      // Compute total amount
      const startDate = start_at ? new Date(start_at) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      const endDate = end_at ? new Date(end_at) : new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);
      const nights = Math.max(1, Math.ceil((endDate.getTime() - startDate.getTime()) / 86400000));
      const totalAmount = basePrice * nights;

      const confirmationNumber = `PV-${Date.now().toString(36).toUpperCase()}`;

      // Insert booking
      const { data: booking, error: bookingError } = await supabase
        .from('bookings')
        .insert({
          organization_id: orgId,
          guest_first_name: firstName,
          guest_last_name: lastName,
          guest_email: guest_email || '',
          start_at: startDate.toISOString(),
          end_at: endDate.toISOString(),
          status: 'pending',
          confirmation_number: confirmationNumber,
          total_amount: totalAmount,
        })
        .select('id')
        .single();

      if (bookingError || !booking) {
        console.error('[bookings] Supabase insert failed:', bookingError?.message);
        return serverError();
      }

      // Insert into booking_resources junction table
      await supabase.from('booking_resources').insert({
        booking_id: booking.id,
        resource_id,
      });

      const response = NextResponse.json({
        data: {
          id: booking.id,
          organizationId: orgId,
          resourceId: resource_id,
          guestName: fullName,
          guestEmail: guest_email || '',
          startDate,
          endDate,
          status: 'pending',
          confirmationNumber,
          totalAmount,
        },
      }, { status: 201 });
      return addRateLimitHeaders(response, rateLimitResult, 'PUBLIC_BOOKINGS');
    }

    // Mock fallback path
    const newBooking: MockBooking = {
      id: `booking-${Date.now()}`,
      organizationId: orgId,
      resourceId: resource_id || '1',
      guestName: fullName,
      guestEmail: guest_email || '',
      startDate: start_at ? new Date(start_at) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      endDate: end_at ? new Date(end_at) : new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      status: 'pending',
      confirmationNumber: `BK-${Date.now()}`,
      totalAmount: 0,
    };

    // Add to mock data
    mockBookings.push(newBooking);

    const response = NextResponse.json({ data: newBooking }, { status: 201 });
    return addRateLimitHeaders(response, rateLimitResult, 'PUBLIC_BOOKINGS');
  } catch (error) {
    console.error('Error creating booking:', error);
    return serverError();
  }
}
