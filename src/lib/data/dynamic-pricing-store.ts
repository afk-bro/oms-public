/**
 * Dynamic Pricing Store
 * Manages automatic price adjustments based on occupancy, lead time, and demand signals
 */

export interface OccupancyThreshold {
  id: string;
  minOccupancy: number; // 0-100 percentage
  maxOccupancy: number;
  adjustmentType: 'percentage' | 'fixed';
  adjustmentValue: number; // positive = increase, negative = decrease
  isActive: boolean;
}

export interface LeadTimeAdjustment {
  id: string;
  minDays: number; // days before check-in
  maxDays: number;
  adjustmentType: 'percentage' | 'fixed';
  adjustmentValue: number;
  isActive: boolean;
}

export interface DemandSignal {
  id: string;
  type: 'holiday' | 'event' | 'weekend' | 'season';
  name: string;
  startDate?: string; // ISO date for specific events
  endDate?: string;
  daysOfWeek?: number[]; // 0=Sunday, 6=Saturday for recurring
  adjustmentType: 'percentage' | 'fixed';
  adjustmentValue: number;
  isActive: boolean;
}

export interface DynamicPricingConfig {
  organizationId: string;
  isEnabled: boolean;
  minPriceMultiplier: number; // 0.5 = never go below 50% of base price
  maxPriceMultiplier: number; // 2.0 = never exceed 200% of base price
  occupancyThresholds: OccupancyThreshold[];
  leadTimeAdjustments: LeadTimeAdjustment[];
  demandSignals: DemandSignal[];
  lastUpdated: string;
}

// Default configuration
const defaultConfig: Omit<DynamicPricingConfig, 'organizationId'> = {
  isEnabled: false,
  minPriceMultiplier: 0.7, // Never below 70% of base
  maxPriceMultiplier: 1.5, // Never above 150% of base
  occupancyThresholds: [
    {
      id: 'occ-1',
      minOccupancy: 80,
      maxOccupancy: 90,
      adjustmentType: 'percentage',
      adjustmentValue: 10, // +10%
      isActive: true,
    },
    {
      id: 'occ-2',
      minOccupancy: 90,
      maxOccupancy: 100,
      adjustmentType: 'percentage',
      adjustmentValue: 20, // +20%
      isActive: true,
    },
    {
      id: 'occ-3',
      minOccupancy: 0,
      maxOccupancy: 30,
      adjustmentType: 'percentage',
      adjustmentValue: -15, // -15% when low occupancy
      isActive: true,
    },
  ],
  leadTimeAdjustments: [
    {
      id: 'lead-1',
      minDays: 0,
      maxDays: 3,
      adjustmentType: 'percentage',
      adjustmentValue: 15, // +15% for last-minute bookings
      isActive: true,
    },
    {
      id: 'lead-2',
      minDays: 30,
      maxDays: 90,
      adjustmentType: 'percentage',
      adjustmentValue: -10, // -10% for early birds
      isActive: true,
    },
  ],
  demandSignals: [
    {
      id: 'demand-1',
      type: 'weekend',
      name: 'Weekend Premium',
      daysOfWeek: [5, 6], // Friday and Saturday
      adjustmentType: 'percentage',
      adjustmentValue: 15,
      isActive: true,
    },
    {
      id: 'demand-2',
      type: 'holiday',
      name: 'Independence Day',
      startDate: '2026-07-03',
      endDate: '2026-07-05',
      adjustmentType: 'percentage',
      adjustmentValue: 25,
      isActive: true,
    },
    {
      id: 'demand-3',
      type: 'season',
      name: 'Summer Peak',
      startDate: '2026-06-15',
      endDate: '2026-08-15',
      adjustmentType: 'percentage',
      adjustmentValue: 20,
      isActive: true,
    },
  ],
  lastUpdated: new Date().toISOString(),
};

// In-memory store for demo
const configStore: Map<string, DynamicPricingConfig> = new Map();

/**
 * Get dynamic pricing configuration for an organization
 */
export function getDynamicPricingConfig(organizationId: string): DynamicPricingConfig {
  let config = configStore.get(organizationId);
  if (!config) {
    config = {
      ...defaultConfig,
      organizationId,
      occupancyThresholds: [...defaultConfig.occupancyThresholds],
      leadTimeAdjustments: [...defaultConfig.leadTimeAdjustments],
      demandSignals: [...defaultConfig.demandSignals],
    };
    configStore.set(organizationId, config);
  }
  return config;
}

/**
 * Update dynamic pricing configuration
 */
export function updateDynamicPricingConfig(
  organizationId: string,
  updates: Partial<Omit<DynamicPricingConfig, 'organizationId'>>
): DynamicPricingConfig {
  const current = getDynamicPricingConfig(organizationId);
  const updated: DynamicPricingConfig = {
    ...current,
    ...updates,
    lastUpdated: new Date().toISOString(),
  };
  configStore.set(organizationId, updated);
  return updated;
}

/**
 * Add an occupancy threshold
 */
export function addOccupancyThreshold(
  organizationId: string,
  threshold: Omit<OccupancyThreshold, 'id'>
): OccupancyThreshold {
  const config = getDynamicPricingConfig(organizationId);
  const newThreshold: OccupancyThreshold = {
    ...threshold,
    id: `occ-${Date.now()}`,
  };
  config.occupancyThresholds.push(newThreshold);
  config.lastUpdated = new Date().toISOString();
  configStore.set(organizationId, config);
  return newThreshold;
}

/**
 * Update an occupancy threshold
 */
export function updateOccupancyThreshold(
  organizationId: string,
  thresholdId: string,
  updates: Partial<Omit<OccupancyThreshold, 'id'>>
): OccupancyThreshold | null {
  const config = getDynamicPricingConfig(organizationId);
  const index = config.occupancyThresholds.findIndex((t) => t.id === thresholdId);
  if (index === -1) return null;

  const existing = config.occupancyThresholds[index];
  if (!existing) return null;

  const updated: OccupancyThreshold = {
    ...existing,
    ...updates,
  };
  config.occupancyThresholds[index] = updated;
  config.lastUpdated = new Date().toISOString();
  configStore.set(organizationId, config);
  return updated;
}

/**
 * Delete an occupancy threshold
 */
export function deleteOccupancyThreshold(organizationId: string, thresholdId: string): boolean {
  const config = getDynamicPricingConfig(organizationId);
  const index = config.occupancyThresholds.findIndex((t) => t.id === thresholdId);
  if (index === -1) return false;

  config.occupancyThresholds.splice(index, 1);
  config.lastUpdated = new Date().toISOString();
  configStore.set(organizationId, config);
  return true;
}

/**
 * Add a lead time adjustment
 */
export function addLeadTimeAdjustment(
  organizationId: string,
  adjustment: Omit<LeadTimeAdjustment, 'id'>
): LeadTimeAdjustment {
  const config = getDynamicPricingConfig(organizationId);
  const newAdjustment: LeadTimeAdjustment = {
    ...adjustment,
    id: `lead-${Date.now()}`,
  };
  config.leadTimeAdjustments.push(newAdjustment);
  config.lastUpdated = new Date().toISOString();
  configStore.set(organizationId, config);
  return newAdjustment;
}

/**
 * Update a lead time adjustment
 */
export function updateLeadTimeAdjustment(
  organizationId: string,
  adjustmentId: string,
  updates: Partial<Omit<LeadTimeAdjustment, 'id'>>
): LeadTimeAdjustment | null {
  const config = getDynamicPricingConfig(organizationId);
  const index = config.leadTimeAdjustments.findIndex((a) => a.id === adjustmentId);
  if (index === -1) return null;

  const existing = config.leadTimeAdjustments[index];
  if (!existing) return null;

  const updated: LeadTimeAdjustment = {
    ...existing,
    ...updates,
  };
  config.leadTimeAdjustments[index] = updated;
  config.lastUpdated = new Date().toISOString();
  configStore.set(organizationId, config);
  return updated;
}

/**
 * Delete a lead time adjustment
 */
export function deleteLeadTimeAdjustment(organizationId: string, adjustmentId: string): boolean {
  const config = getDynamicPricingConfig(organizationId);
  const index = config.leadTimeAdjustments.findIndex((a) => a.id === adjustmentId);
  if (index === -1) return false;

  config.leadTimeAdjustments.splice(index, 1);
  config.lastUpdated = new Date().toISOString();
  configStore.set(organizationId, config);
  return true;
}

/**
 * Add a demand signal
 */
export function addDemandSignal(
  organizationId: string,
  signal: Omit<DemandSignal, 'id'>
): DemandSignal {
  const config = getDynamicPricingConfig(organizationId);
  const newSignal: DemandSignal = {
    ...signal,
    id: `demand-${Date.now()}`,
  };
  config.demandSignals.push(newSignal);
  config.lastUpdated = new Date().toISOString();
  configStore.set(organizationId, config);
  return newSignal;
}

/**
 * Update a demand signal
 */
export function updateDemandSignal(
  organizationId: string,
  signalId: string,
  updates: Partial<Omit<DemandSignal, 'id'>>
): DemandSignal | null {
  const config = getDynamicPricingConfig(organizationId);
  const index = config.demandSignals.findIndex((s) => s.id === signalId);
  if (index === -1) return null;

  const existing = config.demandSignals[index];
  if (!existing) return null;

  const updated: DemandSignal = {
    ...existing,
    ...updates,
  };
  config.demandSignals[index] = updated;
  config.lastUpdated = new Date().toISOString();
  configStore.set(organizationId, config);
  return updated;
}

/**
 * Delete a demand signal
 */
export function deleteDemandSignal(organizationId: string, signalId: string): boolean {
  const config = getDynamicPricingConfig(organizationId);
  const index = config.demandSignals.findIndex((s) => s.id === signalId);
  if (index === -1) return false;

  config.demandSignals.splice(index, 1);
  config.lastUpdated = new Date().toISOString();
  configStore.set(organizationId, config);
  return true;
}

/**
 * Calculate dynamic price adjustment for a given date and context
 */
export function calculateDynamicPriceAdjustment(
  organizationId: string,
  basePrice: number,
  checkInDate: Date,
  occupancyPercent: number
): {
  finalPrice: number;
  adjustments: { name: string; type: string; value: number; amount: number }[];
  totalAdjustmentPercent: number;
} {
  const config = getDynamicPricingConfig(organizationId);

  if (!config.isEnabled) {
    return {
      finalPrice: basePrice,
      adjustments: [],
      totalAdjustmentPercent: 0,
    };
  }

  const adjustments: { name: string; type: string; value: number; amount: number }[] = [];
  let totalMultiplier = 1;

  // Calculate days until check-in
  const now = new Date();
  const daysUntilCheckIn = Math.floor(
    (checkInDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  );

  // Apply occupancy thresholds
  for (const threshold of config.occupancyThresholds) {
    if (
      threshold.isActive &&
      occupancyPercent >= threshold.minOccupancy &&
      occupancyPercent < threshold.maxOccupancy
    ) {
      if (threshold.adjustmentType === 'percentage') {
        const multiplier = 1 + threshold.adjustmentValue / 100;
        totalMultiplier *= multiplier;
        adjustments.push({
          name: `Occupancy ${threshold.minOccupancy}-${threshold.maxOccupancy}%`,
          type: 'occupancy',
          value: threshold.adjustmentValue,
          amount: basePrice * (threshold.adjustmentValue / 100),
        });
      }
    }
  }

  // Apply lead time adjustments
  for (const adjustment of config.leadTimeAdjustments) {
    if (
      adjustment.isActive &&
      daysUntilCheckIn >= adjustment.minDays &&
      daysUntilCheckIn <= adjustment.maxDays
    ) {
      if (adjustment.adjustmentType === 'percentage') {
        const multiplier = 1 + adjustment.adjustmentValue / 100;
        totalMultiplier *= multiplier;
        adjustments.push({
          name: `Lead time ${adjustment.minDays}-${adjustment.maxDays} days`,
          type: 'lead_time',
          value: adjustment.adjustmentValue,
          amount: basePrice * (adjustment.adjustmentValue / 100),
        });
      }
    }
  }

  // Apply demand signals
  const checkInDay = checkInDate.getDay();
  const isoStr = checkInDate.toISOString();
  const checkInDateStr = isoStr.split('T')[0] ?? isoStr.substring(0, 10);

  for (const signal of config.demandSignals) {
    if (!signal.isActive) continue;

    let applies = false;

    if (signal.type === 'weekend' && signal.daysOfWeek) {
      applies = signal.daysOfWeek.includes(checkInDay);
    } else if (signal.startDate && signal.endDate && checkInDateStr) {
      applies = checkInDateStr >= signal.startDate && checkInDateStr <= signal.endDate;
    }

    if (applies) {
      if (signal.adjustmentType === 'percentage') {
        const multiplier = 1 + signal.adjustmentValue / 100;
        totalMultiplier *= multiplier;
        adjustments.push({
          name: signal.name,
          type: signal.type,
          value: signal.adjustmentValue,
          amount: basePrice * (signal.adjustmentValue / 100),
        });
      }
    }
  }

  // Apply min/max bounds
  totalMultiplier = Math.max(config.minPriceMultiplier, Math.min(config.maxPriceMultiplier, totalMultiplier));

  const finalPrice = Math.round(basePrice * totalMultiplier * 100) / 100;
  const totalAdjustmentPercent = Math.round((totalMultiplier - 1) * 100);

  return {
    finalPrice,
    adjustments,
    totalAdjustmentPercent,
  };
}

/**
 * Get dynamic pricing statistics for reports
 */
export function getDynamicPricingStats(organizationId: string): {
  isEnabled: boolean;
  activeThresholds: number;
  activeLeadTimeRules: number;
  activeDemandSignals: number;
  minBound: number;
  maxBound: number;
} {
  const config = getDynamicPricingConfig(organizationId);

  return {
    isEnabled: config.isEnabled,
    activeThresholds: config.occupancyThresholds.filter((t) => t.isActive).length,
    activeLeadTimeRules: config.leadTimeAdjustments.filter((a) => a.isActive).length,
    activeDemandSignals: config.demandSignals.filter((s) => s.isActive).length,
    minBound: config.minPriceMultiplier * 100,
    maxBound: config.maxPriceMultiplier * 100,
  };
}
