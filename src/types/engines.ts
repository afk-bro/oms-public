/**
 * Engine interfaces for the Outdoor Management System
 * These types define the input/output contracts for the core business logic engines
 */

import type {
  BookingStatus,
  PriceBreakdown,
  Block,
  Booking,
  AvailabilityRule,
  PricingRule,
  BookingPolicy,
} from './database';

// ============================================================================
// Availability Engine
// ============================================================================

export interface AvailabilitySearchInput {
  organization_id: string;
  start_at: string; // ISO date string
  end_at: string; // ISO date string
  resource_type_id?: string;
  resource_id?: string;
  guest_count?: number;
  attributes?: Record<string, unknown>;
}

export interface AvailabilitySearchResult {
  available: boolean;
  available_resources: AvailableResource[];
  recommended_resource_id?: string;
  blocked_by?: BlockedByInfo[];
  rules_applied: AppliedRule[];
}

export interface AvailableResource {
  resource_id: string;
  resource_name: string;
  resource_code: string;
  resource_type_id: string;
  capacity: number;
  base_price: number;
  attributes: Record<string, unknown>;
  availability_score: number; // For ranking recommendations
}

export interface BlockedByInfo {
  type: 'booking' | 'block' | 'rule';
  entity_id: string;
  reason: string;
  start_at: string;
  end_at: string;
}

export interface AppliedRule {
  rule_id: string;
  rule_name: string;
  rule_type: 'availability' | 'pricing' | 'policy';
  scope: 'resource' | 'resource_type' | 'organization';
}

export interface AvailabilityCalendarInput {
  organization_id: string;
  resource_type_id?: string;
  month: number; // 1-12
  year: number;
}

export interface AvailabilityCalendarResult {
  days: DayAvailability[];
}

export interface DayAvailability {
  date: string; // YYYY-MM-DD
  available_count: number;
  total_count: number;
  availability_percent: number;
  is_blocked: boolean;
  min_price?: number;
}

// ============================================================================
// Pricing Engine
// ============================================================================

export interface PricingCalculationInput {
  organization_id: string;
  resource_id: string;
  start_at: string;
  end_at: string;
  guest_count_adults: number;
  guest_count_children?: number;
  extras?: ExtraSelection[];
}

export interface ExtraSelection {
  extra_id: string;
  quantity: number;
}

export interface PricingCalculationResult {
  price_breakdown: PriceBreakdown;
  pricing_rule_applied?: PricingRule;
  warnings?: PricingWarning[];
}

export interface PricingWarning {
  code: string;
  message: string;
}

export interface RateCalculationDetails {
  base_rate: number;
  nights: number;
  weekend_nights: number;
  weekend_multiplier: number;
  seasonal_adjustment: number;
  length_discount_percent: number;
  extra_guest_fees: number;
}

// ============================================================================
// Booking Engine
// ============================================================================

export interface BookingCreateInput {
  organization_id: string;
  resource_id?: string; // Optional for "any available" bookings
  resource_type_id: string;
  start_at: string;
  end_at: string;
  guest_first_name: string;
  guest_last_name: string;
  guest_email: string;
  guest_phone?: string;
  guest_address?: {
    street?: string;
    city?: string;
    state?: string;
    postal_code?: string;
    country?: string;
  };
  guest_count_adults: number;
  guest_count_children?: number;
  attributes?: Record<string, unknown>;
  notes?: string;
  extras?: ExtraSelection[];
  payment_intent_id?: string;
  session_id?: string;
  admin_bypass_payment?: boolean;
}

export interface BookingCreateResult {
  booking: Booking;
  confirmation_number: string;
  payment_required: boolean;
  payment_amount?: number;
}

export interface BookingUpdateInput {
  booking_id: string;
  organization_id: string;
  updates: Partial<{
    resource_id: string;
    start_at: string;
    end_at: string;
    guest_first_name: string;
    guest_last_name: string;
    guest_email: string;
    guest_phone: string;
    guest_address: {
      street?: string;
      city?: string;
      state?: string;
      postal_code?: string;
      country?: string;
    };
    guest_count_adults: number;
    guest_count_children: number;
    attributes: Record<string, unknown>;
    notes: string;
    admin_notes: string;
  }>;
}

export interface BookingStatusChangeInput {
  booking_id: string;
  organization_id: string;
  new_status: BookingStatus;
  reason?: string;
  changed_by?: string;
}

export interface BookingStatusChangeResult {
  booking: Booking;
  previous_status: BookingStatus;
  transition_valid: boolean;
  refund_amount?: number;
  audit_log_id: string;
}

export interface BookingCancellationInput {
  booking_id: string;
  organization_id: string;
  reason?: string;
  cancelled_by?: string;
  force_refund_amount?: number; // Admin override
}

export interface BookingCancellationResult {
  booking: Booking;
  refund_amount: number;
  refund_processed: boolean;
  cancellation_fee: number;
  policy_applied: BookingPolicy | null;
}

export interface BookingValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

export interface ValidationError {
  field?: string;
  code: string;
  message: string;
}

export interface ValidationWarning {
  code: string;
  message: string;
}

// Booking status transition rules
export const VALID_STATUS_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  draft: ['pending', 'cancelled'],
  pending: ['confirmed', 'cancelled'],
  confirmed: ['active', 'cancelled', 'no_show'],
  active: ['completed', 'cancelled', 'no_show'],
  completed: [], // Terminal state
  cancelled: [], // Terminal state
  no_show: [], // Terminal state
};

// ============================================================================
// Block Engine
// ============================================================================

export interface BlockCreateInput {
  organization_id: string;
  resource_id?: string;
  resource_type_id?: string;
  start_at: string;
  end_at: string;
  type: Block['type'];
  reason_code?: string;
  notes?: string;
  created_by?: string;
}

export interface BlockCreateResult {
  block: Block;
  affected_resources: string[];
}

export interface BlockUpdateInput {
  block_id: string;
  organization_id: string;
  updates: Partial<{
    start_at: string;
    end_at: string;
    type: Block['type'];
    reason_code: string;
    notes: string;
  }>;
}

export interface BlockConflictCheckInput {
  organization_id: string;
  resource_id?: string;
  resource_type_id?: string;
  start_at: string;
  end_at: string;
  exclude_block_id?: string;
}

export interface BlockConflictCheckResult {
  has_conflicts: boolean;
  conflicting_bookings: ConflictingBooking[];
  conflicting_blocks: Block[];
}

export interface ConflictingBooking {
  booking_id: string;
  confirmation_number: string;
  guest_name: string;
  start_at: string;
  end_at: string;
  status: BookingStatus;
}

// ============================================================================
// Rule Resolution Engine
// ============================================================================

export interface RuleResolutionContext {
  organization_id: string;
  resource_id?: string;
  resource_type_id?: string;
  date?: string;
}

export interface ResolvedRules {
  availability_rule?: AvailabilityRule;
  pricing_rule?: PricingRule;
  booking_policy?: BookingPolicy;
  resolution_path: RuleResolutionStep[];
}

export interface RuleResolutionStep {
  scope: 'resource' | 'resource_type' | 'organization';
  rule_type: 'availability' | 'pricing' | 'policy';
  rule_id?: string;
  matched: boolean;
}

// ============================================================================
// Engine Error Types
// ============================================================================

export class EngineError extends Error {
  constructor(
    public code: string,
    message: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'EngineError';
  }
}

export class AvailabilityError extends EngineError {
  constructor(message: string, details?: Record<string, unknown>) {
    super('AVAILABILITY_ERROR', message, details);
    this.name = 'AvailabilityError';
  }
}

export class PricingError extends EngineError {
  constructor(message: string, details?: Record<string, unknown>) {
    super('PRICING_ERROR', message, details);
    this.name = 'PricingError';
  }
}

export class BookingError extends EngineError {
  constructor(message: string, details?: Record<string, unknown>) {
    super('BOOKING_ERROR', message, details);
    this.name = 'BookingError';
  }
}

export class BlockError extends EngineError {
  constructor(message: string, details?: Record<string, unknown>) {
    super('BLOCK_ERROR', message, details);
    this.name = 'BlockError';
  }
}
