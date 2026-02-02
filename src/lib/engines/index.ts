/**
 * Engines module exports
 */

export {
  checkAvailability,
  getAvailabilityCalendar,
  isResourceAvailable,
  mockData as availabilityMockData,
} from './availability';

export {
  calculatePricing,
  getNightlyRate,
  calculateSimplePrice,
  pricingMockData,
} from './pricing';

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
} from './booking';
