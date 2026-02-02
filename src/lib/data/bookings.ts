/**
 * Booking data access layer
 * Supabase-first with mock-data fallback when not configured
 */

import { isSupabaseConfigured } from '@/lib/supabase/config';
import {
  getBookingsByOrganization as mockGetBookings,
  getBookingById as mockGetBookingById,
  type MockBooking,
} from '@/lib/data/mock-data';

export type { MockBooking };

interface DbBooking {
  id: string;
  organization_id: string;
  guest_first_name: string;
  guest_last_name: string;
  guest_email: string;
  start_at: string;
  end_at: string;
  status: string;
  confirmation_number: string;
  total_amount: string | number;
  payment_status: string | null;
  amount_paid: string | number | null;
  stripe_payment_intent_id: string | null;
  group_id: string | null;
  created_at: string;
  updated_at: string;
  booking_resources: Array<{ resource_id: string }>;
}

function mapDbBookingToMock(row: DbBooking): MockBooking {
  return {
    id: row.id,
    organizationId: row.organization_id,
    resourceId: row.booking_resources?.[0]?.resource_id || '',
    guestName: `${row.guest_first_name} ${row.guest_last_name}`.trim(),
    guestEmail: row.guest_email || '',
    startDate: new Date(row.start_at),
    endDate: new Date(row.end_at),
    status: row.status as MockBooking['status'],
    confirmationNumber: row.confirmation_number || '',
    totalAmount: Number(row.total_amount) || 0,
    paymentStatus: row.payment_status as MockBooking['paymentStatus'],
    amountPaid: row.amount_paid != null ? Number(row.amount_paid) : undefined,
    stripePaymentIntentId: row.stripe_payment_intent_id || undefined,
    groupId: row.group_id || undefined,
    isGroupBooking: !!row.group_id,
  };
}

export async function getBookingsByOrganization(orgId: string): Promise<MockBooking[]> {
  if (!isSupabaseConfigured()) {
    return mockGetBookings(orgId);
  }

  try {
    const { createAdminClient } = await import('@/lib/supabase/server');
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('bookings')
      .select('*, booking_resources(resource_id)')
      .eq('organization_id', orgId)
      .order('created_at', { ascending: false });

    if (error || !data) {
      console.warn('[bookings] Supabase query failed:', error?.message);
      return mockGetBookings(orgId);
    }

    return (data as unknown as DbBooking[]).map(mapDbBookingToMock);
  } catch (err) {
    console.warn('[bookings] Supabase error, falling back to mock:', err);
    return mockGetBookings(orgId);
  }
}

export async function getBookingById(bookingId: string, orgId: string): Promise<MockBooking | null> {
  if (!isSupabaseConfigured()) {
    return mockGetBookingById(bookingId, orgId);
  }

  try {
    const { createAdminClient } = await import('@/lib/supabase/server');
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('bookings')
      .select('*, booking_resources(resource_id)')
      .eq('id', bookingId)
      .eq('organization_id', orgId)
      .single();

    if (error || !data) {
      console.warn(`[bookings] Supabase lookup failed for booking "${bookingId}":`, error?.message);
      return mockGetBookingById(bookingId, orgId);
    }

    return mapDbBookingToMock(data as unknown as DbBooking);
  } catch (err) {
    console.warn('[bookings] Supabase error, falling back to mock:', err);
    return mockGetBookingById(bookingId, orgId);
  }
}
