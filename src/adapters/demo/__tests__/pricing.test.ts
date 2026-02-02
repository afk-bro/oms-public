import { describe, it, expect } from 'vitest';
import { calculatePricing, getNightlyRate, calculateSimplePrice, pricingMockData } from '../pricing';

describe('Demo Pricing Adapter', () => {
  describe('calculatePricing', () => {
    it('calculates weeknight pricing correctly', () => {
      // Mon Jan 5 to Wed Jan 7 = 2 weeknights
      const result = calculatePricing({
        organization_id: 'org-1',
        resource_id: 'res-premium',
        start_at: '2026-01-05T00:00:00Z', // Monday
        end_at: '2026-01-07T00:00:00Z',   // Wednesday
        guest_count_adults: 2,
      });

      const breakdown = result.price_breakdown;
      expect(breakdown.line_items.length).toBeGreaterThan(0);
      // 2 weeknights × $100 = $200 subtotal
      expect(breakdown.subtotal).toBe(200);
      // 8% tax on $200 = $16
      expect(breakdown.taxes[0]!.amount).toBe(16);
      expect(breakdown.total).toBe(216);
    });

    it('applies weekend multiplier (1.5×)', () => {
      // Fri Jan 10 to Sun Jan 12 = 2 weekend nights (Fri + Sat)
      const result = calculatePricing({
        organization_id: 'org-1',
        resource_id: 'res-premium',
        start_at: '2026-01-10T00:00:00Z', // Friday
        end_at: '2026-01-12T00:00:00Z',   // Sunday
        guest_count_adults: 2,
      });

      // 2 weekend nights × $100 × 1.5 = $300
      expect(result.price_breakdown.subtotal).toBe(300);
    });

    it('handles mixed weekday/weekend stays', () => {
      // Thu Jan 9 to Sun Jan 12 = 1 weeknight (Thu) + 2 weekend nights (Fri, Sat)
      const result = calculatePricing({
        organization_id: 'org-1',
        resource_id: 'res-premium',
        start_at: '2026-01-09T00:00:00Z', // Thursday
        end_at: '2026-01-12T00:00:00Z',   // Sunday
        guest_count_adults: 2,
      });

      // 1 weeknight × $100 = $100, 2 weekend × $150 = $300, total = $400
      expect(result.price_breakdown.subtotal).toBe(400);
    });

    it('calculates extras correctly', () => {
      const result = calculatePricing({
        organization_id: 'org-1',
        resource_id: 'res-premium',
        start_at: '2026-01-05T00:00:00Z',
        end_at: '2026-01-06T00:00:00Z', // 1 weeknight
        guest_count_adults: 2,
        extras: [
          { extra_id: 'extra-firewood', quantity: 2 },  // 2 × $8 = $16
          { extra_id: 'extra-kayak', quantity: 1 },     // 1 × $45 = $45
        ],
      });

      // $100 accommodation + $16 firewood + $45 kayak = $161
      expect(result.price_breakdown.subtotal).toBe(161);
      // 3 line items: 1 weeknight + firewood + kayak
      expect(result.price_breakdown.line_items.length).toBe(3);
    });

    it('returns zero for invalid date range', () => {
      const result = calculatePricing({
        organization_id: 'org-1',
        resource_id: 'res-premium',
        start_at: '2026-01-10T00:00:00Z',
        end_at: '2026-01-10T00:00:00Z', // same day
        guest_count_adults: 1,
      });

      expect(result.price_breakdown.total).toBe(0);
      expect(result.warnings).toBeDefined();
      expect(result.warnings?.[0]?.code).toBe('INVALID_DATES');
    });

    it('applies flat 8% tax', () => {
      const result = calculatePricing({
        organization_id: 'org-1',
        resource_id: 'res-premium',
        start_at: '2026-01-05T00:00:00Z',
        end_at: '2026-01-06T00:00:00Z',
        guest_count_adults: 1,
      });

      expect(result.price_breakdown.taxes.length).toBe(1);
      expect(result.price_breakdown.taxes[0]!.rate).toBe(0.08);
      expect(result.price_breakdown.taxes[0]!.name).toBe('Sales Tax');
    });

    it('full amount due now', () => {
      const result = calculatePricing({
        organization_id: 'org-1',
        resource_id: 'res-premium',
        start_at: '2026-01-05T00:00:00Z',
        end_at: '2026-01-06T00:00:00Z',
        guest_count_adults: 1,
      });

      expect(result.price_breakdown.due_now).toBe(result.price_breakdown.total);
      expect(result.price_breakdown.due_later).toBe(0);
    });
  });

  describe('getNightlyRate', () => {
    it('returns base rate for weeknight', () => {
      const rate = getNightlyRate('org-1', 'res-premium', '2026-01-05T00:00:00Z');
      expect(rate.baseRate).toBe(100);
      expect(rate.isWeekend).toBe(false);
      expect(rate.multiplierApplied).toBe(1.0);
      expect(rate.adjustedRate).toBe(100);
    });

    it('returns multiplied rate for weekend', () => {
      const rate = getNightlyRate('org-1', 'res-premium', '2026-01-10T00:00:00Z'); // Friday
      expect(rate.isWeekend).toBe(true);
      expect(rate.multiplierApplied).toBe(1.5);
      expect(rate.adjustedRate).toBe(150);
    });
  });

  describe('calculateSimplePrice', () => {
    it('returns total price for a stay', () => {
      const total = calculateSimplePrice('org-1', 'res-premium', '2026-01-05T00:00:00Z', '2026-01-07T00:00:00Z', 2);
      // 2 weeknights × $100 = $200 + 8% tax = $216
      expect(total).toBe(216);
    });
  });

  describe('pricingMockData', () => {
    it('exports mock data', () => {
      expect(pricingMockData.pricingRules.length).toBeGreaterThan(0);
      expect(pricingMockData.resources.length).toBeGreaterThan(0);
      expect(pricingMockData.extras.length).toBeGreaterThan(0);
      expect(pricingMockData.defaultTaxRate).toBe(0.08);
    });
  });
});
