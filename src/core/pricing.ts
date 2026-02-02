/**
 * Pricing Engine Interface
 *
 * Defines the contract for pricing calculation implementations.
 * Production and demo adapters both implement this interface.
 */

import type {
  PricingCalculationInput,
  PricingCalculationResult,
} from '@/types/engines';
import type { PricingRule, Resource, Extra } from '@/types/database';

export interface IPricingEngine {
  calculatePricing(
    input: PricingCalculationInput,
    options?: {
      pricingRules?: PricingRule[];
      resources?: Resource[];
      extras?: Extra[];
      taxRate?: number;
    }
  ): PricingCalculationResult;

  getNightlyRate(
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
  };

  calculateSimplePrice(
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
  ): number;
}
