/**
 * Booking Engine — re-exports from demo adapter
 *
 * Production engine with advanced lifecycle hooks is available under commercial license.
 */

export {
  // State machine constants
  VALID_TRANSITIONS,
  STATUS_DESCRIPTIONS,
  STATUS_COLORS,
  STATE_MACHINE_DIAGRAM,
  // Validation functions
  isValidTransition,
  getValidNextStatuses,
  canConfirm,
  canCheckIn,
  canCheckOut,
  canCancel,
  canMarkNoShow,
  // Status operations
  transitionStatus,
  processPayment,
  // Audit log
  getAuditLog,
  getAllAuditLogs,
  clearAuditLog,
  // Booking data
  getBooking,
  getAllBookings,
  createBooking,
  updateBookingStatus,
} from '@/adapters/demo/booking';

export type {
  StatusChangeLog,
  TransitionResult,
  BookingForStatus,
} from '@/adapters/demo/booking';
