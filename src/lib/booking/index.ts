/**
 * Booking module exports
 */

export {
  // Types
  type ResourceLock,
  type LockResult,
  type BookingAttempt,
  // Functions
  acquireLock,
  releaseLock,
  convertLockToBooking,
  attemptBooking,
  extendLock,
  getActiveLocks,
  getBookingAttempts,
  clearAllLocks,
} from './booking-lock';
