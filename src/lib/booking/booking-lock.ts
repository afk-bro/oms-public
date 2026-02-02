/**
 * Booking Lock Service
 *
 * Implements optimistic locking and resource reservation to prevent
 * race conditions during concurrent booking attempts.
 *
 * Strategies:
 * 1. Reservation Hold: Temporarily holds resources during checkout
 * 2. Optimistic Locking: Checks availability just before confirming
 * 3. Double-Booking Prevention: Final check before committing
 *
 * In production, this would use database-level locks (SELECT FOR UPDATE)
 * or distributed locks (Redis). For demo, uses in-memory locks.
 */

export interface ResourceLock {
  id: string;
  resourceId: string;
  organizationId: string;
  startDate: string;
  endDate: string;
  sessionId: string;
  lockedAt: Date;
  expiresAt: Date;
  status: 'active' | 'released' | 'expired' | 'converted';
}

export interface LockResult {
  success: boolean;
  lock?: ResourceLock;
  error?: string;
  conflictingBookingId?: string;
}

export interface BookingAttempt {
  id: string;
  resourceId: string;
  organizationId: string;
  startDate: string;
  endDate: string;
  sessionId: string;
  attemptedAt: Date;
  status: 'pending' | 'succeeded' | 'failed_conflict' | 'failed_expired';
  bookingId?: string;
  errorMessage?: string;
}

// Lock storage
const activeLocks: Map<string, ResourceLock> = new Map();
const bookingAttempts: BookingAttempt[] = [];

// Lock expiration in milliseconds (5 minutes - checkout timeout)
const LOCK_EXPIRATION_MS = 5 * 60 * 1000;

/**
 * Generate a unique lock key for a resource and date range
 */
function generateLockKey(resourceId: string, startDate: string, endDate: string): string {
  return `${resourceId}:${startDate}:${endDate}`;
}

/**
 * Check if a date range overlaps with another
 */
function datesOverlap(
  start1: string,
  end1: string,
  start2: string,
  end2: string
): boolean {
  const s1 = new Date(start1).getTime();
  const e1 = new Date(end1).getTime();
  const s2 = new Date(start2).getTime();
  const e2 = new Date(end2).getTime();

  return s1 < e2 && s2 < e1;
}

/**
 * Clean up expired locks
 */
function cleanupExpiredLocks(): void {
  const now = new Date();
  for (const [key, lock] of activeLocks.entries()) {
    if (lock.expiresAt <= now && lock.status === 'active') {
      lock.status = 'expired';
      activeLocks.delete(key);
      console.log(`[Lock] Expired lock for resource ${lock.resourceId}`);
    }
  }
}

/**
 * Attempt to acquire a lock on a resource for a date range
 * Returns success if lock is acquired, or error if resource is already locked
 */
export function acquireLock(
  resourceId: string,
  organizationId: string,
  startDate: string,
  endDate: string,
  sessionId: string
): LockResult {
  // Clean up expired locks first
  cleanupExpiredLocks();

  // Check for existing locks on this resource that overlap
  for (const [, lock] of activeLocks.entries()) {
    if (
      lock.resourceId === resourceId &&
      lock.organizationId === organizationId &&
      lock.status === 'active' &&
      datesOverlap(startDate, endDate, lock.startDate, lock.endDate)
    ) {
      // Found conflicting lock
      if (lock.sessionId === sessionId) {
        // Same session - return existing lock
        return {
          success: true,
          lock,
        };
      }

      // Different session - conflict
      console.log(`[Lock] Conflict: resource ${resourceId} already locked by session ${lock.sessionId}`);
      return {
        success: false,
        error: 'Resource is currently being booked by another user',
        conflictingBookingId: lock.id,
      };
    }
  }

  // No conflict - create new lock
  const now = new Date();
  const lockKey = generateLockKey(resourceId, startDate, endDate);
  const newLock: ResourceLock = {
    id: `lock-${Date.now()}-${Math.random().toString(36).substring(7)}`,
    resourceId,
    organizationId,
    startDate,
    endDate,
    sessionId,
    lockedAt: now,
    expiresAt: new Date(now.getTime() + LOCK_EXPIRATION_MS),
    status: 'active',
  };

  activeLocks.set(lockKey, newLock);
  console.log(`[Lock] Acquired lock for resource ${resourceId} from ${startDate} to ${endDate}`);

  return {
    success: true,
    lock: newLock,
  };
}

/**
 * Release a lock (called when user abandons checkout or booking fails)
 */
export function releaseLock(lockId: string, sessionId: string): boolean {
  for (const [key, lock] of activeLocks.entries()) {
    if (lock.id === lockId && lock.sessionId === sessionId && lock.status === 'active') {
      lock.status = 'released';
      activeLocks.delete(key);
      console.log(`[Lock] Released lock ${lockId}`);
      return true;
    }
  }
  return false;
}

/**
 * Convert lock to booking (called when payment succeeds)
 * This is the final step - marks lock as converted to prevent reuse
 */
export function convertLockToBooking(
  lockId: string,
  sessionId: string,
  bookingId: string
): LockResult {
  // Clean up expired locks first
  cleanupExpiredLocks();

  for (const [key, lock] of activeLocks.entries()) {
    if (lock.id === lockId) {
      // Verify session
      if (lock.sessionId !== sessionId) {
        return {
          success: false,
          error: 'Session mismatch - lock belongs to different session',
        };
      }

      // Verify lock is still active
      if (lock.status !== 'active') {
        return {
          success: false,
          error: `Lock is no longer active (status: ${lock.status})`,
        };
      }

      // Verify not expired
      if (lock.expiresAt <= new Date()) {
        lock.status = 'expired';
        activeLocks.delete(key);
        return {
          success: false,
          error: 'Lock has expired - please try again',
        };
      }

      // Success - convert lock
      lock.status = 'converted';
      activeLocks.delete(key);

      // Record successful attempt
      bookingAttempts.push({
        id: `attempt-${Date.now()}`,
        resourceId: lock.resourceId,
        organizationId: lock.organizationId,
        startDate: lock.startDate,
        endDate: lock.endDate,
        sessionId,
        attemptedAt: new Date(),
        status: 'succeeded',
        bookingId,
      });

      console.log(`[Lock] Converted lock ${lockId} to booking ${bookingId}`);
      return {
        success: true,
        lock,
      };
    }
  }

  return {
    success: false,
    error: 'Lock not found',
  };
}

/**
 * Attempt booking with automatic lock handling
 * This is the main entry point for concurrent booking prevention
 */
export async function attemptBooking(
  resourceId: string,
  organizationId: string,
  startDate: string,
  endDate: string,
  sessionId: string,
  createBookingFn: () => Promise<{ success: boolean; bookingId?: string; error?: string }>
): Promise<{ success: boolean; bookingId?: string; error?: string; refundRequired?: boolean }> {
  // Step 1: Try to acquire lock
  const lockResult = acquireLock(resourceId, organizationId, startDate, endDate, sessionId);

  if (!lockResult.success) {
    // Record failed attempt
    bookingAttempts.push({
      id: `attempt-${Date.now()}`,
      resourceId,
      organizationId,
      startDate,
      endDate,
      sessionId,
      attemptedAt: new Date(),
      status: 'failed_conflict',
      errorMessage: lockResult.error,
    });

    return {
      success: false,
      error: lockResult.error || 'Resource not available',
      refundRequired: true, // Payment may have been taken, need refund
    };
  }

  try {
    // Step 2: Create the booking
    const bookingResult = await createBookingFn();

    if (!bookingResult.success) {
      // Release the lock on failure
      releaseLock(lockResult.lock!.id, sessionId);

      bookingAttempts.push({
        id: `attempt-${Date.now()}`,
        resourceId,
        organizationId,
        startDate,
        endDate,
        sessionId,
        attemptedAt: new Date(),
        status: 'failed_conflict',
        errorMessage: bookingResult.error,
      });

      return {
        success: false,
        error: bookingResult.error || 'Booking failed',
        refundRequired: true,
      };
    }

    // Step 3: Convert lock to booking
    const convertResult = convertLockToBooking(
      lockResult.lock!.id,
      sessionId,
      bookingResult.bookingId!
    );

    if (!convertResult.success) {
      // This shouldn't happen normally, but handle it
      return {
        success: false,
        error: convertResult.error || 'Failed to finalize booking',
        refundRequired: true,
      };
    }

    return {
      success: true,
      bookingId: bookingResult.bookingId,
    };
  } catch (error) {
    // Release lock on any error
    releaseLock(lockResult.lock!.id, sessionId);
    throw error;
  }
}

/**
 * Get active locks (for debugging/admin)
 */
export function getActiveLocks(): ResourceLock[] {
  cleanupExpiredLocks();
  return Array.from(activeLocks.values()).filter(l => l.status === 'active');
}

/**
 * Get booking attempts (for debugging/admin)
 */
export function getBookingAttempts(): BookingAttempt[] {
  return [...bookingAttempts];
}

/**
 * Clear all locks (for testing)
 */
export function clearAllLocks(): void {
  activeLocks.clear();
  bookingAttempts.length = 0;
}

/**
 * Extend a lock's expiration (when user is still active in checkout)
 */
export function extendLock(lockId: string, sessionId: string): LockResult {
  for (const [, lock] of activeLocks.entries()) {
    if (lock.id === lockId && lock.sessionId === sessionId && lock.status === 'active') {
      lock.expiresAt = new Date(Date.now() + LOCK_EXPIRATION_MS);
      console.log(`[Lock] Extended lock ${lockId} to ${lock.expiresAt.toISOString()}`);
      return {
        success: true,
        lock,
      };
    }
  }
  return {
    success: false,
    error: 'Lock not found or not active',
  };
}
