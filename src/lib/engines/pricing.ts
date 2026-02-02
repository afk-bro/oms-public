/**
 * Pricing Engine — re-exports from demo adapter
 *
 * Production engine with seasonal rule priority matching, length-of-stay discounts,
 * and extra guest fees is available under commercial license.
 */

export {
  calculatePricing,
  getNightlyRate,
  calculateSimplePrice,
  pricingMockData,
} from '@/adapters/demo/pricing';
