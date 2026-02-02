// Demo implementation — production engine available under commercial license
/**
 * Step3 Pricing Logic
 *
 * Seasonal pricing and group discount calculations used by the booking wizard's
 * resource selection step. Extracted from Step3ResourceSelect for modularity.
 */

/** Group discount percentage for booking 3+ resources */
export const GROUP_DISCOUNT_PERCENT = 10;

/** Season configuration */
export interface Season {
  id: string;
  name: string;
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
  priceMultiplier: number;
  enabled: boolean;
  color: string;
}

/** Default season definitions — in production, this comes from org settings */
export const defaultSeasons: Season[] = [
  { id: '1', name: 'Peak Season', startMonth: 6, startDay: 1, endMonth: 8, endDay: 31, priceMultiplier: 1.5, enabled: true, color: '#ef4444' },
  { id: '2', name: 'Off Season', startMonth: 11, startDay: 1, endMonth: 3, endDay: 31, priceMultiplier: 0.8, enabled: true, color: '#3b82f6' },
  { id: '3', name: 'Shoulder Season', startMonth: 4, startDay: 1, endMonth: 5, endDay: 31, priceMultiplier: 1.0, enabled: true, color: '#f59e0b' },
  { id: '4', name: 'Fall Season', startMonth: 9, startDay: 1, endMonth: 10, endDay: 31, priceMultiplier: 1.1, enabled: true, color: '#d97706' },
];

/**
 * Get the season for a given date
 */
export function getSeasonForDate(date: Date): Season | null {
  const month = date.getMonth() + 1;
  const day = date.getDate();

  for (const season of defaultSeasons) {
    if (!season.enabled) continue;

    if (season.startMonth <= season.endMonth) {
      // Normal range (e.g., Jun-Aug)
      if (
        (month > season.startMonth || (month === season.startMonth && day >= season.startDay)) &&
        (month < season.endMonth || (month === season.endMonth && day <= season.endDay))
      ) {
        return season;
      }
    } else {
      // Wrap-around range (e.g., Nov-Mar)
      if (
        (month > season.startMonth || (month === season.startMonth && day >= season.startDay)) ||
        (month < season.endMonth || (month === season.endMonth && day <= season.endDay))
      ) {
        return season;
      }
    }
  }

  return null;
}

/**
 * Calculate seasonal price adjustment for a date range.
 * Uses the check-in date to determine the season.
 */
export function calculateSeasonalPrice(
  basePrice: number,
  checkIn: Date,
  _checkOut: Date
): { adjustedPrice: number; season: Season | null; appliedMultiplier: number } {
  const season = getSeasonForDate(checkIn);
  const multiplier = season?.priceMultiplier || 1.0;
  const adjustedPrice = basePrice * multiplier;

  return { adjustedPrice, season, appliedMultiplier: multiplier };
}
