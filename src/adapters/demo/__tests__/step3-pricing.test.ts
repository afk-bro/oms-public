import { describe, it, expect } from 'vitest';
import {
  GROUP_DISCOUNT_PERCENT,
  defaultSeasons,
  getSeasonForDate,
  calculateSeasonalPrice,
} from '../step3-pricing';

describe('Step3 Pricing', () => {
  describe('constants', () => {
    it('GROUP_DISCOUNT_PERCENT is 10', () => {
      expect(GROUP_DISCOUNT_PERCENT).toBe(10);
    });

    it('has 4 default seasons', () => {
      expect(defaultSeasons.length).toBe(4);
    });
  });

  describe('getSeasonForDate', () => {
    it('returns Peak Season for July', () => {
      const season = getSeasonForDate(new Date('2026-07-15'));
      expect(season).not.toBeNull();
      expect(season!.name).toBe('Peak Season');
      expect(season!.priceMultiplier).toBe(1.5);
    });

    it('returns Off Season for January', () => {
      const season = getSeasonForDate(new Date('2026-01-15'));
      expect(season).not.toBeNull();
      expect(season!.name).toBe('Off Season');
      expect(season!.priceMultiplier).toBe(0.8);
    });

    it('returns Shoulder Season for April', () => {
      const season = getSeasonForDate(new Date('2026-04-15'));
      expect(season).not.toBeNull();
      expect(season!.name).toBe('Shoulder Season');
      expect(season!.priceMultiplier).toBe(1.0);
    });

    it('returns Fall Season for October', () => {
      const season = getSeasonForDate(new Date('2026-10-15'));
      expect(season).not.toBeNull();
      expect(season!.name).toBe('Fall Season');
      expect(season!.priceMultiplier).toBe(1.1);
    });

    it('handles wrap-around Off Season (November)', () => {
      const season = getSeasonForDate(new Date('2026-11-15'));
      expect(season).not.toBeNull();
      expect(season!.name).toBe('Off Season');
    });

    it('handles wrap-around Off Season (February)', () => {
      const season = getSeasonForDate(new Date('2026-02-15'));
      expect(season).not.toBeNull();
      expect(season!.name).toBe('Off Season');
    });
  });

  describe('calculateSeasonalPrice', () => {
    it('applies Peak Season multiplier (1.5×)', () => {
      const result = calculateSeasonalPrice(100, new Date('2026-07-15'), new Date('2026-07-18'));
      expect(result.adjustedPrice).toBe(150);
      expect(result.appliedMultiplier).toBe(1.5);
      expect(result.season!.name).toBe('Peak Season');
    });

    it('applies Off Season multiplier (0.8×)', () => {
      const result = calculateSeasonalPrice(100, new Date('2026-01-15'), new Date('2026-01-18'));
      expect(result.adjustedPrice).toBe(80);
      expect(result.appliedMultiplier).toBe(0.8);
    });

    it('applies Shoulder Season multiplier (1.0×)', () => {
      const result = calculateSeasonalPrice(100, new Date('2026-04-15'), new Date('2026-04-18'));
      expect(result.adjustedPrice).toBe(100);
      expect(result.appliedMultiplier).toBe(1.0);
    });

    it('applies Fall Season multiplier (1.1×)', () => {
      const result = calculateSeasonalPrice(100, new Date('2026-10-15'), new Date('2026-10-18'));
      expect(result.adjustedPrice).toBeCloseTo(110);
      expect(result.appliedMultiplier).toBe(1.1);
    });

    it('uses check-in date for season determination', () => {
      // Check-in in Peak, check-out in Fall — should use Peak
      const result = calculateSeasonalPrice(100, new Date('2026-08-30'), new Date('2026-09-05'));
      expect(result.season!.name).toBe('Peak Season');
    });
  });
});
