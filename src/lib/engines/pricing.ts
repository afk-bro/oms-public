/**
 * Pricing Engine
 *
 * Calculates accurate pricing for bookings with support for:
 * - Base rates per night
 * - Weekend multipliers
 * - Seasonal adjustments
 * - Length-of-stay discounts
 * - Extra guest fees
 * - Extras/add-ons
 * - Taxes and fees
 */

import type { PricingRule, Resource, Extra, LineItem, TaxLineItem, FeeLineItem, DiscountLineItem } from '@/types/database';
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
    start_month: 6, // June
    end_month: 8,   // August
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
    start_month: 12, // December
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
    capacity: 4, // base capacity
    base_price: 100, // This is overridden by pricing rules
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

// Tax rates (8% default)
const DEFAULT_TAX_RATE = 0.08;

/**
 * Check if a date is a weekend (Friday or Saturday night)
 */
function isWeekendNight(date: Date): boolean {
  const dayOfWeek = date.getDay();
  // Friday (5) and Saturday (6) are weekend nights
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
 * Find applicable pricing rule based on dates and resource
 */
function findPricingRule(
  organizationId: string,
  resourceId: string | undefined,
  resourceTypeId: string | undefined,
  startAt: string,
  rules: PricingRule[]
): PricingRule | null {
  const startDate = new Date(startAt);
  const month = startDate.getMonth() + 1; // 1-12

  // Filter active rules for this organization
  const orgRules = rules.filter(r => r.organization_id === organizationId && r.is_active);

  // Sort by priority (higher priority first) and specificity
  const sortedRules = orgRules.sort((a, b) => {
    // Resource-specific rules take precedence
    if (a.resource_id && !b.resource_id) return -1;
    if (!a.resource_id && b.resource_id) return 1;

    // Then resource-type rules
    if (a.resource_type_id && !b.resource_type_id) return -1;
    if (!a.resource_type_id && b.resource_type_id) return 1;

    // Then by priority
    return b.priority - a.priority;
  });

  // Find matching rule
  for (const rule of sortedRules) {
    // Check resource match
    const matchesResource = resourceId && rule.resource_id === resourceId;
    const matchesType = resourceTypeId && rule.resource_type_id === resourceTypeId;
    const isGeneral = !rule.resource_id && !rule.resource_type_id;

    // Check seasonal match
    let matchesSeason = true;
    if (rule.start_month && rule.end_month) {
      if (rule.start_month <= rule.end_month) {
        matchesSeason = month >= rule.start_month && month <= rule.end_month;
      } else {
        // Handles wrap-around (e.g., Nov-Feb)
        matchesSeason = month >= rule.start_month || month <= rule.end_month;
      }
    }

    if ((matchesResource || matchesType || isGeneral) && matchesSeason) {
      return rule;
    }
  }

  return null;
}

/**
 * Calculate pricing for a booking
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
  const pricingRules = options?.pricingRules || MOCK_PRICING_RULES;
  const resources = options?.resources || MOCK_RESOURCES;
  const extras = options?.extras || MOCK_EXTRAS;
  const taxRate = options?.taxRate ?? DEFAULT_TAX_RATE;

  const { organization_id, resource_id, start_at, end_at, guest_count_adults, guest_count_children = 0, extras: selectedExtras = [] } = input;

  // Find resource
  const resource = resources.find(r => r.id === resource_id);

  // Find applicable pricing rule
  const pricingRule = findPricingRule(
    organization_id,
    resource_id,
    resource?.resource_type_id,
    start_at,
    pricingRules
  );

  // Calculate nights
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

  // Get base rate from rule or resource
  const baseRate = pricingRule?.base_rate || resource?.base_price || 100;
  const weekendMultiplier = pricingRule?.weekend_multiplier || 1.0;

  // Calculate nightly breakdown
  let regularNights = 0;
  let weekendNights = 0;

  for (const night of nights) {
    if (isWeekendNight(night)) {
      weekendNights++;
    } else {
      regularNights++;
    }
  }

  // Calculate base accommodation cost
  const regularCost = regularNights * baseRate;
  const weekendCost = weekendNights * baseRate * weekendMultiplier;
  let accommodationSubtotal = regularCost + weekendCost;

  // Create line items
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

  // Extra guest fees
  const totalGuests = guest_count_adults + (guest_count_children || 0);
  const baseCapacity = resource?.capacity || 2;
  const extraGuests = Math.max(0, totalGuests - baseCapacity);
  let extraGuestFees = 0;

  if (extraGuests > 0 && pricingRule?.extra_guest_fee) {
    extraGuestFees = extraGuests * pricingRule.extra_guest_fee * totalNights;
    lineItems.push({
      description: `Extra guest fee (${extraGuests} guest${extraGuests > 1 ? 's' : ''})`,
      quantity: totalNights,
      unit_price: extraGuests * pricingRule.extra_guest_fee,
      total: extraGuestFees,
    });
    accommodationSubtotal += extraGuestFees;
  }

  // Length-of-stay discount
  let discount: DiscountLineItem | undefined;
  if (pricingRule?.min_nights_for_discount && pricingRule?.discount_percent) {
    if (totalNights >= pricingRule.min_nights_for_discount) {
      const discountAmount = accommodationSubtotal * (pricingRule.discount_percent / 100);
      discount = {
        name: `${pricingRule.discount_percent}% discount for ${pricingRule.min_nights_for_discount}+ night stay`,
        amount: discountAmount,
        percent: pricingRule.discount_percent,
      };
      accommodationSubtotal -= discountAmount;
    }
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

  // Calculate subtotal
  const subtotal = accommodationSubtotal + extrasTotal;

  // Calculate taxes
  const taxAmount = subtotal * taxRate;
  const taxes: TaxLineItem[] = [
    {
      name: 'Sales Tax',
      rate: taxRate,
      amount: taxAmount,
    },
  ];

  // No additional fees in this example
  const fees: FeeLineItem[] = [];

  // Calculate total
  const total = subtotal + taxAmount;

  // For demo, full amount due now
  const dueNow = total;
  const dueLater = 0;

  // Warnings
  const warnings: PricingWarning[] = [];
  if (!pricingRule) {
    warnings.push({
      code: 'NO_PRICING_RULE',
      message: 'No specific pricing rule found, using resource base price',
    });
  }

  return {
    price_breakdown: {
      line_items: lineItems,
      subtotal: Math.round(subtotal * 100) / 100,
      taxes,
      fees,
      discount,
      total: Math.round(total * 100) / 100,
      due_now: Math.round(dueNow * 100) / 100,
      due_later: dueLater,
    },
    pricing_rule_applied: pricingRule || undefined,
    warnings: warnings.length > 0 ? warnings : undefined,
  };
}

/**
 * Get detailed rate calculation for a single night
 */
export function getNightlyRate(
  organizationId: string,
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
  const pricingRules = options?.pricingRules || MOCK_PRICING_RULES;
  const resources = options?.resources || MOCK_RESOURCES;

  const resource = resources.find(r => r.id === resourceId);
  const pricingRule = findPricingRule(
    organizationId,
    resourceId,
    resource?.resource_type_id,
    date,
    pricingRules
  );

  const baseRate = pricingRule?.base_rate || resource?.base_price || 100;
  const nightDate = new Date(date);
  const isWeekend = isWeekendNight(nightDate);
  const multiplier = isWeekend && pricingRule?.weekend_multiplier ? pricingRule.weekend_multiplier : 1.0;

  return {
    baseRate,
    adjustedRate: baseRate * multiplier,
    isWeekend,
    seasonalRule: pricingRule?.name,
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
