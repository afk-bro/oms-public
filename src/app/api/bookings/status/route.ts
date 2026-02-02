/**
 * Booking Status Transition API Route
 * POST /api/bookings/status - Transition a booking to a new status
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  getBooking,
  transitionStatus,
  processPayment,
  isValidTransition,
  getValidNextStatuses,
  getAuditLog,
  updateBookingStatus,
} from '@/lib/engines/booking';
import type { BookingStatus, PaymentStatus } from '@/types/database';

interface StatusTransitionRequest {
  booking_id: string;
  new_status: BookingStatus;
  user_id?: string;
  reason?: string;
  payment_status?: PaymentStatus;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as StatusTransitionRequest;

    const { booking_id, new_status, user_id = 'admin', reason, payment_status } = body;

    // Validate required fields
    if (!booking_id || !new_status) {
      return NextResponse.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Missing required fields: booking_id, new_status',
          },
        },
        { status: 400 }
      );
    }

    // Get booking
    const booking = getBooking(booking_id);
    if (!booking) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: `Booking not found: ${booking_id}` } },
        { status: 404 }
      );
    }

    // If processing payment, use processPayment function
    if (payment_status && booking.status === 'pending') {
      const paymentResult = processPayment(booking, payment_status, user_id);

      if (paymentResult.success) {
        // Update the booking's status
        updateBookingStatus(booking_id, paymentResult.new_status!);

        return NextResponse.json({
          data: {
            success: true,
            booking_id,
            previous_status: 'pending',
            new_status: paymentResult.new_status,
            payment_status,
            audit_log: paymentResult.audit_log,
            message: `Payment processed. Booking status changed to ${paymentResult.new_status}`,
          },
        });
      } else {
        return NextResponse.json(
          {
            error: {
              code: 'TRANSITION_ERROR',
              message: paymentResult.error,
            },
          },
          { status: 400 }
        );
      }
    }

    // Check if transition is valid
    if (!isValidTransition(booking.status, new_status)) {
      const validNext = getValidNextStatuses(booking.status);
      return NextResponse.json(
        {
          error: {
            code: 'INVALID_TRANSITION',
            message: `Cannot transition from '${booking.status}' to '${new_status}'`,
            current_status: booking.status,
            valid_transitions: validNext,
          },
        },
        { status: 400 }
      );
    }

    // Attempt transition
    const result = transitionStatus(booking, new_status, user_id, reason);

    if (!result.success) {
      return NextResponse.json(
        {
          error: {
            code: 'TRANSITION_ERROR',
            message: result.error,
            current_status: booking.status,
            attempted_status: new_status,
          },
        },
        { status: 400 }
      );
    }

    // Update the booking's status in mock data
    updateBookingStatus(booking_id, new_status);

    // Get audit log for this booking
    const auditHistory = getAuditLog(booking_id);

    return NextResponse.json({
      data: {
        success: true,
        booking_id,
        previous_status: booking.status,
        new_status: result.new_status,
        audit_log: result.audit_log,
        audit_history: auditHistory,
        message: `Status successfully changed from '${booking.status}' to '${result.new_status}'`,
      },
    });
  } catch (error) {
    console.error('Status transition error:', error);
    return NextResponse.json(
      { error: { code: 'SERVER_ERROR', message: 'Internal server error' } },
      { status: 500 }
    );
  }
}
