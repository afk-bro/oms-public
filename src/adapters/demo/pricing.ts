// Demo implementation — production engine available under commercial license
/**
 * Demo Pricing Adapter
 *
 * Simplified flat-rate pricing: nights × base_rate, weekend multiplier (1.5×), flat 8% tax.
 * Production engine adds seasonal rule priority matching, length-of-stay discounts,
 * and extra guest fees.
 */

import type { PricingRule, Resource, Extra, LineItem, TaxLineItem, FeeLineItem } from '@/types/database';
import type { PricingCalculationInput, PricingCalculationResult, PricingWarning } from '@/types/engines';

// Mock pricing rules for demo
const MOCK_PRICING_RULES: PricingRule[] = [
  {
    id: 'rule-default',
    organization_id: 'org-1',
    name: 'Standard Rate',
    rate_type: 'per_night',
    base_rate: 100,
    weekend_multiplier: 1.5,
    min_nights_for_discount: 7,
    discount_percent: 10,
    extra_guest_fee: 15,
    priority: 1,
    is_active: true,
    created_at: '2025-01-01',
    updated_at: '2025-01-01',
  },
  {
    id: 'rule-summer',
    organization_id: 'org-1',
    name: 'Summer Season',
    rate_type: 'per_night',
    base_rate: 120,
    start_month: 6,
    end_month: 8,
    weekend_multiplier: 1.5,
    min_nights_for_discount: 7,
    discount_percent: 10,
    extra_guest_fee: 20,
    priority: 2,
    is_active: true,
    created_at: '2025-01-01',
    updated_at: '2025-01-01',
  },
  {
    id: 'rule-holiday',
    organization_id: 'org-1',
    name: 'Holiday Peak',
    rate_type: 'per_night',
    base_rate: 150,
    start_month: 12,
    end_month: 12,
    weekend_multiplier: 1.25,
    priority: 3,
    is_active: true,
    created_at: '2025-01-01',
    updated_at: '2025-01-01',
  },
];

// Mock resources for demo
const MOCK_RESOURCES: Resource[] = [
  {
    id: 'res-premium',
    organization_id: 'org-1',
    resource_type_id: 'type-cabin',
    name: 'Premium Cabin',
    code: 'PC1',
    capacity: 4,
    base_price: 100,
    attributes: {},
    is_active: true,
    sort_order: 1,
    created_at: '2025-01-01',
    updated_at: '2025-01-01',
  },
];

// Mock extras for demo
const MOCK_EXTRAS: Extra[] = [
  {
    id: 'extra-firewood',
    organization_id: 'org-1',
    name: 'Firewood Bundle',
    price: 8,
    category: 'Supplies',
    is_active: true,
    sort_order: 1,
    created_at: '2025-01-01',
    updated_at: '2025-01-01',
  },
  {
    id: 'extra-kayak',
    organization_id: 'org-1',
    name: 'Kayak Rental',
    description: 'Per day',
    price: 45,
    category: 'Recreation',
    is_active: true,
    sort_order: 2,
    created_at: '2025-01-01',
    updated_at: '2025-01-01',
  },
  {
    id: 'extra-late-checkout',
    organization_id: 'org-1',
    name: 'Late Checkout (2pm)',
    price: 30,
    category: 'Services',
    is_active: true,
    sort_order: 3,
    created_at: '2025-01-01',
    updated_at: '2025-01-01',
  },
];

const DEFAULT_TAX_RATE = 0.08;

/**
 * Check if a date is a weekend night (Friday or Saturday)
 */
function isWeekendNight(date: Date): boolean {
  const dayOfWeek = date.getDay();
  return dayOfWeek === 5 || dayOfWeek === 6;
}

/**
 * Get all nights between two dates
 */
function getNights(startAt: string, endAt: string): Date[] {
  const nights: Date[] = [];
  const start = new Date(startAt);
  const end = new Date(endAt);
  const current = new Date(start);
  while (current < end) {
    nights.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }
  return nights;
}

/**
 * Calculate pricing for a booking
 *
 * Demo: flat nights × base_rate with weekend multiplier. No seasonal rule matching,
 * no length-of-stay discounts, no extra guest fees.
 */
export function calculatePricing(
  input: PricingCalculationInput,
  options?: {
    pricingRules?: PricingRule[];
    resources?: Resource[];
    extras?: Extra[];
    taxRate?: number;
  }
): PricingCalculationResult {
  const resources = options?.resources || MOCK_RESOURCES;
  const extras = options?.extras || MOCK_EXTRAS;
  const taxRate = options?.taxRate ?? DEFAULT_TAX_RATE;

  const { resource_id, start_at, end_at, extras: selectedExtras = [] } = input;

  const resource = resources.find(r => r.id === resource_id);
  const baseRate = resource?.base_price || 100;

  const nights = getNights(start_at, end_at);
  const totalNights = nights.length;

  if (totalNights === 0) {
    return {
      price_breakdown: {
        line_items: [],
        subtotal: 0,
        taxes: [],
        fees: [],
        total: 0,
        due_now: 0,
        due_later: 0,
      },
      warnings: [{ code: 'INVALID_DATES', message: 'Check-out must be after check-in' }],
    };
  }

  // Count weekday vs weekend nights
  let regularNights = 0;
  let weekendNights = 0;
  for (const night of nights) {
    if (isWeekendNight(night)) {
      weekendNights++;
    } else {
      regularNights++;
    }
  }

  const weekendMultiplier = 1.5;
  const regularCost = regularNights * baseRate;
  const weekendCost = weekendNights * baseRate * weekendMultiplier;
  let accommodationSubtotal = regularCost + weekendCost;

  const lineItems: LineItem[] = [];

  if (regularNights > 0) {
    lineItems.push({
      description: `${regularNights} weeknight${regularNights > 1 ? 's' : ''} @ $${baseRate.toFixed(2)}/night`,
      quantity: regularNights,
      unit_price: baseRate,
      total: regularCost,
    });
  }

  if (weekendNights > 0) {
    const weekendRate = baseRate * weekendMultiplier;
    lineItems.push({
      description: `${weekendNights} weekend night${weekendNights > 1 ? 's' : ''} @ $${weekendRate.toFixed(2)}/night`,
      quantity: weekendNights,
      unit_price: weekendRate,
      total: weekendCost,
    });
  }

  // Calculate extras
  let extrasTotal = 0;
  for (const selection of selectedExtras) {
    const extra = extras.find(e => e.id === selection.extra_id);
    if (extra) {
      const extraCost = extra.price * selection.quantity;
      extrasTotal += extraCost;
      lineItems.push({
        description: extra.name,
        quantity: selection.quantity,
        unit_price: extra.price,
        total: extraCost,
      });
    }
  }

  const subtotal = accommodationSubtotal + extrasTotal;

  // Flat 8% tax
  const taxAmount = subtotal * taxRate;
  const taxes: TaxLineItem[] = [{ name: 'Sales Tax', rate: taxRate, amount: taxAmount }];
  const fees: FeeLineItem[] = [];

  const total = subtotal + taxAmount;

  const warnings: PricingWarning[] = [];

  return {
    price_breakdown: {
      line_items: lineItems,
      subtotal: Math.round(subtotal * 100) / 100,
      taxes,
      fees,
      total: Math.round(total * 100) / 100,
      due_now: Math.round(total * 100) / 100,
      due_later: 0,
    },
    warnings: warnings.length > 0 ? warnings : undefined,
  };
}

/**
 * Get nightly rate for a single night (demo: base_rate with weekend multiplier)
 */
export function getNightlyRate(
  _organizationId: string,
  resourceId: string,
  date: string,
  options?: {
    pricingRules?: PricingRule[];
    resources?: Resource[];
  }
): {
  baseRate: number;
  adjustedRate: number;
  isWeekend: boolean;
  seasonalRule?: string;
  multiplierApplied: number;
} {
  const resources = options?.resources || MOCK_RESOURCES;
  const resource = resources.find(r => r.id === resourceId);
  const baseRate = resource?.base_price || 100;
  const nightDate = new Date(date);
  const isWeekend = isWeekendNight(nightDate);
  const multiplier = isWeekend ? 1.5 : 1.0;

  return {
    baseRate,
    adjustedRate: baseRate * multiplier,
    isWeekend,
    multiplierApplied: multiplier,
  };
}

/**
 * Calculate price for a simple stay (without extras)
 */
export function calculateSimplePrice(
  organizationId: string,
  resourceId: string,
  startAt: string,
  endAt: string,
  guestCountAdults: number,
  options?: {
    pricingRules?: PricingRule[];
    resources?: Resource[];
    taxRate?: number;
  }
): number {
  const result = calculatePricing(
    {
      organization_id: organizationId,
      resource_id: resourceId,
      start_at: startAt,
      end_at: endAt,
      guest_count_adults: guestCountAdults,
    },
    options
  );
  return result.price_breakdown.total;
}

// Export mock data for testing
export const pricingMockData = {
  pricingRules: MOCK_PRICING_RULES,
  resources: MOCK_RESOURCES,
  extras: MOCK_EXTRAS,
  defaultTaxRate: DEFAULT_TAX_RATE,
};
