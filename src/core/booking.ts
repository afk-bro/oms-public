/**
 * Booking Engine Interface
 *
 * Defines the contract for booking lifecycle management implementations.
 * Production and demo adapters both implement this interface.
 */

import type { BookingStatus, PaymentStatus } from '@/types/database';

export interface StatusChangeLog {
  id: string;
  booking_id: string;
  from_status: BookingStatus | null;
  to_status: BookingStatus;
  changed_at: string;
  changed_by: string;
  reason?: string;
}

export interface TransitionResult {
  success: boolean;
  new_status?: BookingStatus;
  error?: string;
  audit_log?: StatusChangeLog;
}

export interface BookingForStatus {
  id: string;
  status: BookingStatus;
  payment_status: PaymentStatus;
  start_at: string;
  end_at: string;
  guest_name: string;
  confirmation_number: string;
}

export interface IBookingEngine {
  isValidTransition(fromStatus: BookingStatus, toStatus: BookingStatus): boolean;
  getValidNextStatuses(currentStatus: BookingStatus): BookingStatus[];
  canConfirm(booking: BookingForStatus): { allowed: boolean; reason?: string };
  canCheckIn(booking: BookingForStatus): { allowed: boolean; reason?: string };
  canCheckOut(booking: BookingForStatus): { allowed: boolean; reason?: string };
  canCancel(booking: BookingForStatus): { allowed: boolean; reason?: string };
  canMarkNoShow(booking: BookingForStatus): { allowed: boolean; reason?: string };
  transitionStatus(booking: BookingForStatus, newStatus: BookingStatus, userId: string, reason?: string): TransitionResult;
  processPayment(booking: BookingForStatus, paymentStatus: PaymentStatus, userId: string): TransitionResult;
  getAuditLog(bookingId: string): StatusChangeLog[];
  getAllAuditLogs(): StatusChangeLog[];
  clearAuditLog(): void;
  getBooking(bookingId: string): BookingForStatus | undefined;
  getAllBookings(): BookingForStatus[];
  createBooking(data: Partial<BookingForStatus>): BookingForStatus;
  updateBookingStatus(bookingId: string, newStatus: BookingStatus): void;
}
