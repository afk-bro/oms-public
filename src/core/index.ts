/**
 * Core Engine Interfaces
 *
 * These interfaces define the contracts that engine adapters must implement.
 * The demo adapters (src/adapters/demo/) provide a simplified reference implementation.
 * Production adapters are available under commercial license.
 */

export type { IAvailabilityEngine } from './availability';
export type { IPricingEngine } from './pricing';
export type { IBookingEngine, StatusChangeLog, TransitionResult, BookingForStatus } from './booking';
