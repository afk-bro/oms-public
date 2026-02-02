/**
 * Availability Engine Interface
 *
 * Defines the contract for availability checking implementations.
 * Production and demo adapters both implement this interface.
 */

import type {
  AvailabilitySearchInput,
  AvailabilitySearchResult,
  AvailabilityCalendarInput,
  AvailabilityCalendarResult,
  BlockedByInfo,
} from '@/types/engines';
import type { Resource, Block, AvailabilityRule } from '@/types/database';

export interface IAvailabilityEngine {
  checkAvailability(
    input: AvailabilitySearchInput,
    options?: {
      resources?: Resource[];
      bookings?: { id: string; organization_id: string; start_at: string; end_at: string; status: string; confirmation_number: string }[];
      bookingResources?: { booking_id: string; resource_id: string }[];
      blocks?: Block[];
      availabilityRules?: AvailabilityRule[];
    }
  ): AvailabilitySearchResult;

  getAvailabilityCalendar(
    input: AvailabilityCalendarInput,
    options?: {
      resources?: Resource[];
      bookings?: { id: string; organization_id: string; start_at: string; end_at: string; status: string; confirmation_number: string }[];
      bookingResources?: { booking_id: string; resource_id: string }[];
      blocks?: Block[];
    }
  ): AvailabilityCalendarResult;

  isResourceAvailable(
    resourceId: string,
    organizationId: string,
    startAt: string,
    endAt: string,
    options?: {
      resources?: Resource[];
      bookings?: { id: string; organization_id: string; start_at: string; end_at: string; status: string; confirmation_number: string }[];
      bookingResources?: { booking_id: string; resource_id: string }[];
      blocks?: Block[];
      availabilityRules?: AvailabilityRule[];
    }
  ): { available: boolean; blockedBy?: BlockedByInfo[] };
}
