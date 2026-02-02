/**
 * Booking Engine
 *
 * Manages booking lifecycle, status transitions, and validation.
 * Status state machine: draft -> pending -> confirmed -> active -> completed
 * Alternative paths: pending -> cancelled, confirmed -> cancelled, confirmed -> no_show
 */

import type { BookingStatus, PaymentStatus } from '@/types/database';

/**
 * Valid status transitions - defines the booking state machine
 * Key: current status, Value: array of allowed next statuses
 */
export const VALID_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  draft: ['pending', 'cancelled'],
  pending: ['confirmed', 'cancelled'],
  confirmed: ['active', 'cancelled', 'no_show'],
  active: ['completed'],
  completed: [], // Terminal state - no transitions allowed
  cancelled: [], // Terminal state - no transitions allowed
  no_show: [], // Terminal state - no transitions allowed
};

/**
 * Status descriptions for UI
 */
export const STATUS_DESCRIPTIONS: Record<BookingStatus, string> = {
  draft: 'Booking is being created',
  pending: 'Awaiting payment or confirmation',
  confirmed: 'Payment received, awaiting check-in',
  active: 'Guest has checked in',
  completed: 'Guest has checked out',
  cancelled: 'Booking was cancelled',
  no_show: 'Guest did not arrive',
};

/**
 * Status colors for UI (Tailwind classes)
 */
export const STATUS_COLORS: Record<BookingStatus, { bg: string; text: string; border: string }> = {
  draft: { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-300' },
  pending: { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-300' },
  confirmed: { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-300' },
  active: { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-300' },
  completed: { bg: 'bg-gray-100', text: 'text-gray-600', border: 'border-gray-300' },
  cancelled: { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-300' },
  no_show: { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-300' },
};

/**
 * Audit log entry for status changes
 */
export interface StatusChangeLog {
  id: string;
  booking_id: string;
  from_status: BookingStatus | null;
  to_status: BookingStatus;
  changed_at: string;
  changed_by: string;
  reason?: string;
}

/**
 * Result of a status transition attempt
 */
export interface TransitionResult {
  success: boolean;
  new_status?: BookingStatus;
  error?: string;
  audit_log?: StatusChangeLog;
}

/**
 * Booking data for status operations
 */
export interface BookingForStatus {
  id: string;
  status: BookingStatus;
  payment_status: PaymentStatus;
  start_at: string;
  end_at: string;
  guest_name: string;
  confirmation_number: string;
}

/**
 * In-memory audit log for demo purposes
 * In production, this would be stored in the database
 */
const auditLog: StatusChangeLog[] = [];

/**
 * Mock bookings for demo
 */
const mockBookings: BookingForStatus[] = [
  {
    id: 'booking-demo-1',
    status: 'pending',
    payment_status: 'pending',
    start_at: '2026-01-15T14:00:00Z',
    end_at: '2026-01-18T11:00:00Z',
    guest_name: 'John Smith',
    confirmation_number: 'BK-2026-001',
  },
  {
    id: 'booking-demo-2',
    status: 'confirmed',
    payment_status: 'paid',
    start_at: '2026-01-20T14:00:00Z',
    end_at: '2026-01-22T11:00:00Z',
    guest_name: 'Jane Doe',
    confirmation_number: 'BK-2026-002',
  },
  {
    id: 'booking-demo-3',
    status: 'active',
    payment_status: 'paid',
    start_at: '2026-01-01T14:00:00Z',
    end_at: '2026-01-03T11:00:00Z',
    guest_name: 'Bob Wilson',
    confirmation_number: 'BK-2026-003',
  },
];

/**
 * Check if a status transition is valid
 */
export function isValidTransition(
  fromStatus: BookingStatus,
  toStatus: BookingStatus
): boolean {
  const allowedTransitions = VALID_TRANSITIONS[fromStatus];
  return allowedTransitions.includes(toStatus);
}

/**
 * Get all valid next statuses for a booking
 */
export function getValidNextStatuses(currentStatus: BookingStatus): BookingStatus[] {
  return VALID_TRANSITIONS[currentStatus];
}

/**
 * Check if a booking can be confirmed (requires payment or pay-on-arrival)
 */
export function canConfirm(booking: BookingForStatus): { allowed: boolean; reason?: string } {
  if (booking.status !== 'pending') {
    return { allowed: false, reason: 'Booking must be in pending status to confirm' };
  }

  if (booking.payment_status === 'pending') {
    return { allowed: false, reason: 'Payment required before confirmation' };
  }

  return { allowed: true };
}

/**
 * Check if a booking can be marked as active (check-in)
 */
export function canCheckIn(booking: BookingForStatus): { allowed: boolean; reason?: string } {
  if (booking.status !== 'confirmed') {
    return { allowed: false, reason: 'Booking must be confirmed before check-in' };
  }

  // Check if check-in date has arrived (allowing same-day check-in)
  const today = new Date().toISOString().split('T')[0] || '';
  const startDate = booking.start_at.split('T')[0] || '';

  if (startDate > today) {
    return { allowed: false, reason: 'Check-in date has not arrived yet' };
  }

  return { allowed: true };
}

/**
 * Check if a booking can be marked as completed (check-out)
 */
export function canCheckOut(booking: BookingForStatus): { allowed: boolean; reason?: string } {
  if (booking.status !== 'active') {
    return { allowed: false, reason: 'Booking must be active (checked in) before check-out' };
  }

  return { allowed: true };
}

/**
 * Check if a booking can be cancelled
 */
export function canCancel(booking: BookingForStatus): { allowed: boolean; reason?: string } {
  const cancellableStatuses: BookingStatus[] = ['draft', 'pending', 'confirmed'];

  if (!cancellableStatuses.includes(booking.status)) {
    return { allowed: false, reason: `Cannot cancel booking in ${booking.status} status` };
  }

  return { allowed: true };
}

/**
 * Check if a booking can be marked as no-show
 */
export function canMarkNoShow(booking: BookingForStatus): { allowed: boolean; reason?: string } {
  if (booking.status !== 'confirmed') {
    return { allowed: false, reason: 'Only confirmed bookings can be marked as no-show' };
  }

  // Check if check-in window has passed
  const today = new Date().toISOString().split('T')[0] || '';
  const startDate = booking.start_at.split('T')[0] || '';

  if (startDate > today) {
    return { allowed: false, reason: 'Cannot mark as no-show before check-in date' };
  }

  return { allowed: true };
}

/**
 * Transition a booking to a new status
 */
export function transitionStatus(
  booking: BookingForStatus,
  newStatus: BookingStatus,
  userId: string,
  reason?: string
): TransitionResult {
  // Check if transition is valid in state machine
  if (!isValidTransition(booking.status, newStatus)) {
    return {
      success: false,
      error: `Invalid transition: ${booking.status} -> ${newStatus}. Allowed: ${VALID_TRANSITIONS[booking.status].join(', ') || 'none'}`,
    };
  }

  // Additional validation based on transition type
  let validationResult: { allowed: boolean; reason?: string } = { allowed: true };

  switch (newStatus) {
    case 'confirmed':
      validationResult = canConfirm(booking);
      break;
    case 'active':
      validationResult = canCheckIn(booking);
      break;
    case 'completed':
      validationResult = canCheckOut(booking);
      break;
    case 'cancelled':
      validationResult = canCancel(booking);
      break;
    case 'no_show':
      validationResult = canMarkNoShow(booking);
      break;
  }

  if (!validationResult.allowed) {
    return {
      success: false,
      error: validationResult.reason,
    };
  }

  // Create audit log entry
  const logEntry: StatusChangeLog = {
    id: `log-${Date.now()}`,
    booking_id: booking.id,
    from_status: booking.status,
    to_status: newStatus,
    changed_at: new Date().toISOString(),
    changed_by: userId,
    reason,
  };

  // Add to audit log
  auditLog.push(logEntry);

  return {
    success: true,
    new_status: newStatus,
    audit_log: logEntry,
  };
}

/**
 * Process payment and optionally confirm booking
 */
export function processPayment(
  booking: BookingForStatus,
  paymentStatus: PaymentStatus,
  userId: string
): TransitionResult {
  if (booking.status !== 'pending') {
    return {
      success: false,
      error: 'Can only process payment for pending bookings',
    };
  }

  // Update payment status (in real implementation, this would update the database)
  booking.payment_status = paymentStatus;

  // If payment is complete, automatically confirm
  if (paymentStatus === 'paid' || paymentStatus === 'deposit_paid' || paymentStatus === 'pay_on_arrival') {
    return transitionStatus(booking, 'confirmed', userId, `Payment status: ${paymentStatus}`);
  }

  return {
    success: true,
    new_status: booking.status,
  };
}

/**
 * Get audit log for a booking
 */
export function getAuditLog(bookingId: string): StatusChangeLog[] {
  return auditLog.filter((entry) => entry.booking_id === bookingId);
}

/**
 * Get all audit log entries (for admin view)
 */
export function getAllAuditLogs(): StatusChangeLog[] {
  return [...auditLog].sort(
    (a, b) => new Date(b.changed_at).getTime() - new Date(a.changed_at).getTime()
  );
}

/**
 * Clear audit log (for testing)
 */
export function clearAuditLog(): void {
  auditLog.length = 0;
}

/**
 * Get mock booking by ID
 */
export function getBooking(bookingId: string): BookingForStatus | undefined {
  return mockBookings.find((b) => b.id === bookingId);
}

/**
 * Get all mock bookings
 */
export function getAllBookings(): BookingForStatus[] {
  return [...mockBookings];
}

/**
 * Create a new mock booking (for testing)
 */
export function createBooking(data: Partial<BookingForStatus>): BookingForStatus {
  const newBooking: BookingForStatus = {
    id: data.id || `booking-${Date.now()}`,
    status: 'pending',
    payment_status: 'pending',
    start_at: data.start_at || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    end_at: data.end_at || new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    guest_name: data.guest_name || 'Test Guest',
    confirmation_number: data.confirmation_number || `BK-${Date.now()}`,
  };

  mockBookings.push(newBooking);

  // Log initial creation
  auditLog.push({
    id: `log-${Date.now()}`,
    booking_id: newBooking.id,
    from_status: null,
    to_status: 'pending',
    changed_at: new Date().toISOString(),
    changed_by: 'system',
    reason: 'Booking created',
  });

  return newBooking;
}

/**
 * Update a mock booking status (for testing)
 */
export function updateBookingStatus(bookingId: string, newStatus: BookingStatus): void {
  const booking = mockBookings.find((b) => b.id === bookingId);
  if (booking) {
    booking.status = newStatus;
  }
}

// Export state machine diagram as text
export const STATE_MACHINE_DIAGRAM = `
Booking Status State Machine:

  ┌─────────┐
  │  draft  │──────────────────────────┐
  └────┬────┘                          │
       │                               │
       ▼                               ▼
  ┌─────────┐                    ┌───────────┐
  │ pending │────────────────────│ cancelled │
  └────┬────┘                    └───────────┘
       │                               ▲
       ▼                               │
  ┌───────────┐                        │
  │ confirmed │────────────────────────┤
  └─────┬─────┘                        │
        │                              │
        ├─────────────────┐            │
        │                 │            │
        ▼                 ▼            │
  ┌──────────┐     ┌─────────┐         │
  │  active  │     │ no_show │         │
  └────┬─────┘     └─────────┘         │
       │                               │
       ▼                               │
  ┌───────────┐                        │
  │ completed │                        │
  └───────────┘                        │

Legend:
  → Valid transition
  draft: Initial state during booking creation
  pending: Awaiting payment/confirmation
  confirmed: Payment received, awaiting check-in
  active: Guest checked in
  completed: Guest checked out (terminal)
  cancelled: Booking cancelled (terminal)
  no_show: Guest didn't arrive (terminal)
`;
