/**
 * Database types for the Outdoor Management System
 * These types mirror the Supabase database schema
 */

// Enums
export type BookingStatus =
  | 'draft'
  | 'pending'
  | 'confirmed'
  | 'active'
  | 'completed'
  | 'cancelled'
  | 'no_show';

export type PaymentStatus =
  | 'pending'
  | 'deposit_paid'
  | 'paid'
  | 'refunded'
  | 'pay_on_arrival';

export type BlockType =
  | 'maintenance'
  | 'closure'
  | 'private_hold'
  | 'buffer'
  | 'overbooking_prevention';

export type RateType = 'per_night' | 'per_hour' | 'per_person' | 'flat';

export type DepositType = 'full' | 'percent' | 'fixed';

export type UserRole = 'owner' | 'admin' | 'member';

export type TransactionType = 'charge' | 'refund' | 'adjustment';

export type TransactionStatus = 'pending' | 'succeeded' | 'failed';

// Base types
export interface Timestamps {
  created_at: string;
  updated_at: string;
}

// Organization
export interface Organization extends Timestamps {
  id: string;
  name: string;
  slug: string;
  config: OrganizationConfig;
  is_active: boolean;
}

export interface OrganizationConfig {
  // Identity
  logo_url?: string;
  timezone: string;
  currency: string;
  locale: string;

  // Contact
  email?: string;
  phone?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    postal_code?: string;
    country?: string;
  };
  website?: string;

  // Booking settings
  check_in_time: string; // HH:mm format
  check_out_time: string;
  same_day_booking_allowed: boolean;
  max_advance_days: number;

  // Payment settings
  stripe_enabled: boolean;
  pay_on_arrival_enabled: boolean;
  tax_rates: TaxRate[];
  fees: Fee[];

  // Notification settings
  email_templates: {
    confirmation?: EmailTemplate;
    reminder?: EmailTemplate;
    cancellation?: EmailTemplate;
  };
  reminder_days_before: number;

  // UI Labels (domain-neutral)
  labels: {
    resource_singular: string;
    resource_plural: string;
    booking_singular: string;
    booking_plural: string;
    guest_singular: string;
    guest_plural: string;
    check_in_label: string;
    check_out_label: string;
  };

  // Theme
  theme: {
    primary_color: string;
    accent_color: string;
    logo_position: 'left' | 'center';
  };

  // Feature flags
  features: {
    extras_enabled: boolean;
    blocks_enabled: boolean;
    reports_enabled: boolean;
  };
}

export interface TaxRate {
  name: string;
  rate: number; // Percentage as decimal (e.g., 0.08 for 8%)
  applies_to: 'all' | 'accommodation' | 'extras';
}

export interface Fee {
  name: string;
  amount: number;
  type: 'fixed' | 'percent';
  applies_to: 'all' | 'accommodation' | 'extras';
}

export interface EmailTemplate {
  subject: string;
  body: string;
}

// User Organizations
export interface UserOrganization {
  user_id: string;
  organization_id: string;
  role: UserRole;
  created_at: string;
}

// Resource Types
export interface ResourceType extends Timestamps {
  id: string;
  organization_id: string;
  name: string;
  code: string;
  description?: string;
  icon?: string;
  color: string;
  field_schema: FieldSchema[];
  booking_field_schema: FieldSchema[];
  constraints: ResourceConstraints;
  booking_constraints: BookingConstraints;
  ui_config: ResourceTypeUIConfig;
  is_active: boolean;
  sort_order: number;
}

export interface FieldSchema {
  name: string;
  label: string;
  type: 'text' | 'number' | 'boolean' | 'select' | 'multiselect' | 'date';
  required: boolean;
  options?: { value: string; label: string }[];
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
    message?: string;
  };
  default_value?: string | number | boolean;
  help_text?: string;
}

export interface ResourceConstraints {
  min_capacity?: number;
  max_capacity?: number;
}

export interface BookingConstraints {
  min_duration?: number;
  max_duration?: number;
  min_guests?: number;
  max_guests?: number;
}

export interface ResourceTypeUIConfig {
  duration_unit: 'night' | 'hour' | 'day';
  calendar_display: 'bar' | 'block';
  show_capacity: boolean;
}

// Resources
export interface Resource extends Timestamps {
  id: string;
  organization_id: string;
  resource_type_id: string;
  name: string;
  code: string;
  capacity: number;
  base_price: number;
  attributes: Record<string, unknown>;
  policy_overrides?: PolicyOverrides;
  external_ref?: string;
  image_url?: string;
  notes?: string;
  is_active: boolean;
  sort_order: number;
}

export interface PolicyOverrides {
  pricing_rule_id?: string;
  booking_policy_id?: string;
  availability_rule_id?: string;
}

// Bookings
export interface Booking extends Timestamps {
  id: string;
  organization_id: string;
  confirmation_number: string;
  start_at: string;
  end_at: string;
  status: BookingStatus;
  guest_first_name: string;
  guest_last_name: string;
  guest_email: string;
  guest_phone?: string;
  guest_address?: GuestAddress;
  guest_count_adults: number;
  guest_count_children: number;
  attributes: Record<string, unknown>;
  notes?: string;
  admin_notes?: string;
  total_amount: number;
  amount_paid: number;
  balance_due: number;
  payment_status: PaymentStatus;
  policy_snapshot?: BookingPolicySnapshot;
  price_breakdown: PriceBreakdown;
  stripe_payment_intent_id?: string;
  session_id?: string;
  public_edit_token_hash?: string;
  email_sent_at?: string;
  archived_at?: string;
  archived_by?: string;
}

export interface GuestAddress {
  street?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
}

export interface BookingPolicySnapshot {
  deposit_type: DepositType;
  deposit_value: number;
  cancellation_windows: CancellationWindow[];
}

export interface CancellationWindow {
  days_before: number;
  refund_percent: number;
}

export interface PriceBreakdown {
  line_items: LineItem[];
  subtotal: number;
  taxes: TaxLineItem[];
  fees: FeeLineItem[];
  discount?: DiscountLineItem;
  total: number;
  due_now: number;
  due_later: number;
}

export interface LineItem {
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface TaxLineItem {
  name: string;
  rate: number;
  amount: number;
}

export interface FeeLineItem {
  name: string;
  amount: number;
}

export interface DiscountLineItem {
  name: string;
  amount: number;
  percent?: number;
}

// Booking Resources
export interface BookingResource {
  id: string;
  organization_id: string;
  booking_id: string;
  resource_id: string;
  start_at?: string;
  end_at?: string;
  quantity: number;
}

// Blocks
export interface Block extends Timestamps {
  id: string;
  organization_id: string;
  resource_id?: string;
  resource_type_id?: string;
  start_at: string;
  end_at: string;
  type: BlockType;
  reason_code?: string;
  notes?: string;
  is_system_generated: boolean;
  created_by?: string;
}

// Extras
export interface Extra extends Timestamps {
  id: string;
  organization_id: string;
  name: string;
  description?: string;
  price: number;
  category?: string;
  resource_type_ids?: string[];
  image_url?: string;
  is_active: boolean;
  sort_order: number;
}

// Booking Extras
export interface BookingExtra {
  id: string;
  organization_id: string;
  booking_id: string;
  extra_id: string;
  quantity: number;
  price_at_booking: number;
  created_at: string;
}

// Pricing Rules
export interface PricingRule extends Timestamps {
  id: string;
  organization_id: string;
  name: string;
  resource_id?: string;
  resource_type_id?: string;
  rate_type: RateType;
  base_rate: number;
  start_month?: number;
  end_month?: number;
  weekend_multiplier?: number;
  min_nights_for_discount?: number;
  discount_percent?: number;
  extra_guest_fee?: number;
  priority: number;
  is_active: boolean;
}

// Booking Policies
export interface BookingPolicy extends Timestamps {
  id: string;
  organization_id: string;
  name: string;
  resource_id?: string;
  resource_type_id?: string;
  deposit_type: DepositType;
  deposit_value: number;
  due_days_before_start?: number;
  cancellation_windows: CancellationWindow[];
  modification_allowed: boolean;
  modification_fee?: number;
  priority: number;
  is_active: boolean;
}

// Availability Rules
export interface AvailabilityRule extends Timestamps {
  id: string;
  organization_id: string;
  name: string;
  resource_id?: string;
  resource_type_id?: string;
  min_duration?: number;
  max_duration?: number;
  lead_time_hours?: number;
  buffer_duration?: number;
  allowed_start_days?: number[];
  allowed_end_days?: number[];
  start_month?: number;
  end_month?: number;
  priority: number;
  is_active: boolean;
}

// Payment Transactions
export interface PaymentTransaction extends Timestamps {
  id: string;
  organization_id: string;
  booking_id: string;
  amount: number;
  currency: string;
  type: TransactionType;
  status: TransactionStatus;
  stripe_payment_intent_id?: string;
  stripe_charge_id?: string;
  error_message?: string;
  metadata?: Record<string, unknown>;
}

// Audit Logs
export interface AuditLog {
  id: string;
  organization_id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  old_data?: Record<string, unknown>;
  new_data?: Record<string, unknown>;
  changed_by?: string;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}

// API Response types
export interface ApiResponse<T> {
  data?: T;
  error?: ApiError;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  page_size: number;
  has_more: boolean;
}
