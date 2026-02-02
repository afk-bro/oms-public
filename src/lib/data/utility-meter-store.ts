/**
 * Utility Meter Reading and Billing Store
 *
 * Manages utility types, meter assignments, readings, and billing calculations
 * for resources that have metered utilities (electric, water, propane, etc.)
 */

export type UtilityType = 'electric' | 'water' | 'propane' | 'sewer' | 'gas' | 'other';

export interface UtilityTypeConfig {
  id: string;
  organizationSlug: string;
  type: UtilityType;
  name: string;
  description?: string;
  unit: string; // e.g., "kWh", "gallons", "cubic ft"
  unitLabel: string; // e.g., "Kilowatt Hours", "Gallons", "Cubic Feet"
  ratePerUnit: number; // Price per unit
  minimumCharge?: number; // Minimum charge regardless of usage
  includedUnits?: number; // Free units included in base rate
  tierRates?: TierRate[]; // Tiered pricing (optional)
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TierRate {
  minUnits: number;
  maxUnits: number | null; // null = no upper limit
  ratePerUnit: number;
}

export interface Meter {
  id: string;
  organizationSlug: string;
  resourceId: string;
  resourceName: string;
  resourceCode: string;
  utilityTypeId: string;
  utilityTypeName: string;
  meterNumber: string;
  meterLocation?: string;
  multiplier: number; // Meter reading multiplier (usually 1)
  installDate?: string;
  lastReadingDate?: string;
  lastReadingValue?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MeterReading {
  id: string;
  organizationSlug: string;
  meterId: string;
  bookingId?: string; // Associated booking (for check-in/out readings)
  confirmationNumber?: string;
  readingType: 'check-in' | 'check-out' | 'scheduled' | 'manual';
  readingValue: number;
  previousReading?: number;
  usage?: number; // Calculated usage (current - previous)
  readingDate: string;
  readBy: string;
  notes?: string;
  photoUrl?: string; // Optional photo of meter reading
  createdAt: string;
}

export interface UtilityCharge {
  id: string;
  organizationSlug: string;
  bookingId: string;
  confirmationNumber: string;
  meterId: string;
  utilityTypeId: string;
  utilityTypeName: string;
  checkInReadingId: string;
  checkOutReadingId: string;
  checkInReading: number;
  checkOutReading: number;
  usage: number;
  unit: string;
  ratePerUnit: number;
  subtotal: number;
  includedUnits?: number;
  billableUnits: number;
  totalCharge: number;
  status: 'pending' | 'added_to_booking' | 'paid' | 'waived';
  waivedBy?: string;
  waivedReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UtilitySettings {
  organizationSlug: string;
  utilityBillingEnabled: boolean;
  autoAddChargesToBooking: boolean; // Auto-add charges at checkout
  requireMeterPhotos: boolean;
  showUtilityEstimateInBooking: boolean;
  averageUsageDisplay: boolean; // Show average usage stats
  roundingMode: 'nearest' | 'up' | 'down';
  chargeDecimalPlaces: number;
  createdAt: string;
  updatedAt: string;
}

const UTILITY_SETTINGS_KEY = 'oms_utility_settings';
const UTILITY_TYPES_KEY = 'oms_utility_types';
const METERS_KEY = 'oms_meters';
const METER_READINGS_KEY = 'oms_meter_readings';
const UTILITY_CHARGES_KEY = 'oms_utility_charges';

// Default utility settings
const DEFAULT_SETTINGS: Record<string, UtilitySettings> = {
  'pine-valley-resort': {
    organizationSlug: 'pine-valley-resort',
    utilityBillingEnabled: true,
    autoAddChargesToBooking: true,
    requireMeterPhotos: false,
    showUtilityEstimateInBooking: true,
    averageUsageDisplay: true,
    roundingMode: 'nearest',
    chargeDecimalPlaces: 2,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
};

// Default utility types with sample data
const DEFAULT_UTILITY_TYPES: UtilityTypeConfig[] = [
  {
    id: 'util-type-1',
    organizationSlug: 'pine-valley-resort',
    type: 'electric',
    name: 'Electric',
    description: 'Metered electricity usage',
    unit: 'kWh',
    unitLabel: 'Kilowatt Hours',
    ratePerUnit: 0.15,
    minimumCharge: 5.00,
    includedUnits: 50, // 50 kWh included
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'util-type-2',
    organizationSlug: 'pine-valley-resort',
    type: 'water',
    name: 'Water',
    description: 'Metered water usage',
    unit: 'gal',
    unitLabel: 'Gallons',
    ratePerUnit: 0.008,
    includedUnits: 500, // 500 gallons included
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'util-type-3',
    organizationSlug: 'pine-valley-resort',
    type: 'propane',
    name: 'Propane',
    description: 'Metered propane gas usage',
    unit: 'gal',
    unitLabel: 'Gallons',
    ratePerUnit: 3.50,
    minimumCharge: 10.00,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'util-type-4',
    organizationSlug: 'pine-valley-resort',
    type: 'sewer',
    name: 'Sewer',
    description: 'Sewer service based on water usage',
    unit: 'gal',
    unitLabel: 'Gallons',
    ratePerUnit: 0.005,
    isActive: false, // Disabled by default
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// Default meters with sample data
const DEFAULT_METERS: Meter[] = [
  {
    id: 'meter-1',
    organizationSlug: 'pine-valley-resort',
    resourceId: 'rv-1',
    resourceName: 'RV Site #1',
    resourceCode: 'RV-01',
    utilityTypeId: 'util-type-1',
    utilityTypeName: 'Electric',
    meterNumber: 'EL-001',
    meterLocation: 'Pedestal A',
    multiplier: 1,
    installDate: '2024-01-15',
    lastReadingDate: '2026-01-02',
    lastReadingValue: 15420,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'meter-2',
    organizationSlug: 'pine-valley-resort',
    resourceId: 'rv-1',
    resourceName: 'RV Site #1',
    resourceCode: 'RV-01',
    utilityTypeId: 'util-type-2',
    utilityTypeName: 'Water',
    meterNumber: 'WA-001',
    meterLocation: 'Pedestal A',
    multiplier: 1,
    installDate: '2024-01-15',
    lastReadingDate: '2026-01-02',
    lastReadingValue: 8520,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'meter-3',
    organizationSlug: 'pine-valley-resort',
    resourceId: 'rv-2',
    resourceName: 'RV Site #2',
    resourceCode: 'RV-02',
    utilityTypeId: 'util-type-1',
    utilityTypeName: 'Electric',
    meterNumber: 'EL-002',
    meterLocation: 'Pedestal B',
    multiplier: 1,
    installDate: '2024-01-15',
    lastReadingDate: '2026-01-01',
    lastReadingValue: 12380,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'meter-4',
    organizationSlug: 'pine-valley-resort',
    resourceId: 'rv-2',
    resourceName: 'RV Site #2',
    resourceCode: 'RV-02',
    utilityTypeId: 'util-type-2',
    utilityTypeName: 'Water',
    meterNumber: 'WA-002',
    meterLocation: 'Pedestal B',
    multiplier: 1,
    installDate: '2024-01-15',
    lastReadingDate: '2026-01-01',
    lastReadingValue: 6240,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'meter-5',
    organizationSlug: 'pine-valley-resort',
    resourceId: 'cabin-1',
    resourceName: 'Cabin A',
    resourceCode: 'CAB-A',
    utilityTypeId: 'util-type-1',
    utilityTypeName: 'Electric',
    meterNumber: 'EL-CAB-001',
    meterLocation: 'Utility box',
    multiplier: 1,
    installDate: '2024-03-01',
    lastReadingDate: '2026-01-02',
    lastReadingValue: 4520,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'meter-6',
    organizationSlug: 'pine-valley-resort',
    resourceId: 'cabin-1',
    resourceName: 'Cabin A',
    resourceCode: 'CAB-A',
    utilityTypeId: 'util-type-3',
    utilityTypeName: 'Propane',
    meterNumber: 'PR-CAB-001',
    meterLocation: 'Tank gauge',
    multiplier: 1,
    installDate: '2024-03-01',
    lastReadingDate: '2026-01-02',
    lastReadingValue: 85.5,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// Sample meter readings
const DEFAULT_READINGS: MeterReading[] = [
  {
    id: 'reading-1',
    organizationSlug: 'pine-valley-resort',
    meterId: 'meter-1',
    bookingId: 'bk-101',
    confirmationNumber: 'BK-2024-101',
    readingType: 'check-in',
    readingValue: 15100,
    readingDate: '2025-12-28T14:00:00Z',
    readBy: 'Admin User',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'reading-2',
    organizationSlug: 'pine-valley-resort',
    meterId: 'meter-1',
    bookingId: 'bk-101',
    confirmationNumber: 'BK-2024-101',
    readingType: 'check-out',
    readingValue: 15420,
    previousReading: 15100,
    usage: 320,
    readingDate: '2026-01-02T11:00:00Z',
    readBy: 'Admin User',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'reading-3',
    organizationSlug: 'pine-valley-resort',
    meterId: 'meter-2',
    bookingId: 'bk-101',
    confirmationNumber: 'BK-2024-101',
    readingType: 'check-in',
    readingValue: 7800,
    readingDate: '2025-12-28T14:00:00Z',
    readBy: 'Admin User',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'reading-4',
    organizationSlug: 'pine-valley-resort',
    meterId: 'meter-2',
    bookingId: 'bk-101',
    confirmationNumber: 'BK-2024-101',
    readingType: 'check-out',
    readingValue: 8520,
    previousReading: 7800,
    usage: 720,
    readingDate: '2026-01-02T11:00:00Z',
    readBy: 'Admin User',
    createdAt: new Date().toISOString(),
  },
];

// Sample utility charges
const DEFAULT_CHARGES: UtilityCharge[] = [
  {
    id: 'charge-1',
    organizationSlug: 'pine-valley-resort',
    bookingId: 'bk-101',
    confirmationNumber: 'BK-2024-101',
    meterId: 'meter-1',
    utilityTypeId: 'util-type-1',
    utilityTypeName: 'Electric',
    checkInReadingId: 'reading-1',
    checkOutReadingId: 'reading-2',
    checkInReading: 15100,
    checkOutReading: 15420,
    usage: 320,
    unit: 'kWh',
    ratePerUnit: 0.15,
    subtotal: 48.00,
    includedUnits: 50,
    billableUnits: 270,
    totalCharge: 40.50,
    status: 'added_to_booking',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'charge-2',
    organizationSlug: 'pine-valley-resort',
    bookingId: 'bk-101',
    confirmationNumber: 'BK-2024-101',
    meterId: 'meter-2',
    utilityTypeId: 'util-type-2',
    utilityTypeName: 'Water',
    checkInReadingId: 'reading-3',
    checkOutReadingId: 'reading-4',
    checkInReading: 7800,
    checkOutReading: 8520,
    usage: 720,
    unit: 'gal',
    ratePerUnit: 0.008,
    subtotal: 5.76,
    includedUnits: 500,
    billableUnits: 220,
    totalCharge: 1.76,
    status: 'added_to_booking',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// ============================================================================
// Settings Functions
// ============================================================================

export function getUtilitySettings(orgSlug: string): UtilitySettings {
  if (typeof window === 'undefined') {
    return DEFAULT_SETTINGS[orgSlug] || {
      organizationSlug: orgSlug,
      utilityBillingEnabled: false,
      autoAddChargesToBooking: true,
      requireMeterPhotos: false,
      showUtilityEstimateInBooking: false,
      averageUsageDisplay: true,
      roundingMode: 'nearest',
      chargeDecimalPlaces: 2,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  const stored = localStorage.getItem(UTILITY_SETTINGS_KEY);
  if (stored) {
    const all = JSON.parse(stored) as Record<string, UtilitySettings>;
    return all[orgSlug] || DEFAULT_SETTINGS[orgSlug] || createDefaultSettings(orgSlug);
  }

  return DEFAULT_SETTINGS[orgSlug] || createDefaultSettings(orgSlug);
}

function createDefaultSettings(orgSlug: string): UtilitySettings {
  return {
    organizationSlug: orgSlug,
    utilityBillingEnabled: false,
    autoAddChargesToBooking: true,
    requireMeterPhotos: false,
    showUtilityEstimateInBooking: false,
    averageUsageDisplay: true,
    roundingMode: 'nearest',
    chargeDecimalPlaces: 2,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function saveUtilitySettings(settings: UtilitySettings): void {
  if (typeof window === 'undefined') return;

  const stored = localStorage.getItem(UTILITY_SETTINGS_KEY);
  const all = stored ? JSON.parse(stored) : {};
  all[settings.organizationSlug] = {
    ...settings,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(UTILITY_SETTINGS_KEY, JSON.stringify(all));
}

// ============================================================================
// Utility Type Functions
// ============================================================================

export function getUtilityTypes(orgSlug: string): UtilityTypeConfig[] {
  if (typeof window === 'undefined') {
    return DEFAULT_UTILITY_TYPES.filter(t => t.organizationSlug === orgSlug);
  }

  const stored = localStorage.getItem(UTILITY_TYPES_KEY);
  if (stored) {
    const all = JSON.parse(stored) as UtilityTypeConfig[];
    const orgTypes = all.filter(t => t.organizationSlug === orgSlug);
    if (orgTypes.length > 0) return orgTypes;
  }

  return DEFAULT_UTILITY_TYPES.filter(t => t.organizationSlug === orgSlug);
}

export function getUtilityType(id: string): UtilityTypeConfig | undefined {
  if (typeof window === 'undefined') {
    return DEFAULT_UTILITY_TYPES.find(t => t.id === id);
  }

  const stored = localStorage.getItem(UTILITY_TYPES_KEY);
  if (stored) {
    const all = JSON.parse(stored) as UtilityTypeConfig[];
    const found = all.find(t => t.id === id);
    if (found) return found;
  }

  return DEFAULT_UTILITY_TYPES.find(t => t.id === id);
}

export function saveUtilityType(utilityType: UtilityTypeConfig): void {
  if (typeof window === 'undefined') return;

  const stored = localStorage.getItem(UTILITY_TYPES_KEY);
  let all = stored ? JSON.parse(stored) as UtilityTypeConfig[] : [...DEFAULT_UTILITY_TYPES];

  const index = all.findIndex(t => t.id === utilityType.id);
  if (index >= 0) {
    all[index] = { ...utilityType, updatedAt: new Date().toISOString() };
  } else {
    all.push({ ...utilityType, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  }

  localStorage.setItem(UTILITY_TYPES_KEY, JSON.stringify(all));
}

export function deleteUtilityType(id: string): void {
  if (typeof window === 'undefined') return;

  const stored = localStorage.getItem(UTILITY_TYPES_KEY);
  let all = stored ? JSON.parse(stored) as UtilityTypeConfig[] : [...DEFAULT_UTILITY_TYPES];
  all = all.filter(t => t.id !== id);
  localStorage.setItem(UTILITY_TYPES_KEY, JSON.stringify(all));
}

// ============================================================================
// Meter Functions
// ============================================================================

export function getMeters(orgSlug: string): Meter[] {
  if (typeof window === 'undefined') {
    return DEFAULT_METERS.filter(m => m.organizationSlug === orgSlug);
  }

  const stored = localStorage.getItem(METERS_KEY);
  if (stored) {
    const all = JSON.parse(stored) as Meter[];
    const orgMeters = all.filter(m => m.organizationSlug === orgSlug);
    if (orgMeters.length > 0) return orgMeters;
  }

  return DEFAULT_METERS.filter(m => m.organizationSlug === orgSlug);
}

export function getMetersForResource(resourceId: string): Meter[] {
  if (typeof window === 'undefined') {
    return DEFAULT_METERS.filter(m => m.resourceId === resourceId && m.isActive);
  }

  const stored = localStorage.getItem(METERS_KEY);
  if (stored) {
    const all = JSON.parse(stored) as Meter[];
    return all.filter(m => m.resourceId === resourceId && m.isActive);
  }

  return DEFAULT_METERS.filter(m => m.resourceId === resourceId && m.isActive);
}

export function getMeter(id: string): Meter | undefined {
  if (typeof window === 'undefined') {
    return DEFAULT_METERS.find(m => m.id === id);
  }

  const stored = localStorage.getItem(METERS_KEY);
  if (stored) {
    const all = JSON.parse(stored) as Meter[];
    const found = all.find(m => m.id === id);
    if (found) return found;
  }

  return DEFAULT_METERS.find(m => m.id === id);
}

export function saveMeter(meter: Meter): void {
  if (typeof window === 'undefined') return;

  const stored = localStorage.getItem(METERS_KEY);
  let all = stored ? JSON.parse(stored) as Meter[] : [...DEFAULT_METERS];

  const index = all.findIndex(m => m.id === meter.id);
  if (index >= 0) {
    all[index] = { ...meter, updatedAt: new Date().toISOString() };
  } else {
    all.push({ ...meter, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  }

  localStorage.setItem(METERS_KEY, JSON.stringify(all));
}

export function deleteMeter(id: string): void {
  if (typeof window === 'undefined') return;

  const stored = localStorage.getItem(METERS_KEY);
  let all = stored ? JSON.parse(stored) as Meter[] : [...DEFAULT_METERS];
  all = all.filter(m => m.id !== id);
  localStorage.setItem(METERS_KEY, JSON.stringify(all));
}

// ============================================================================
// Meter Reading Functions
// ============================================================================

export function getMeterReadings(orgSlug: string): MeterReading[] {
  if (typeof window === 'undefined') {
    return DEFAULT_READINGS.filter(r => r.organizationSlug === orgSlug);
  }

  const stored = localStorage.getItem(METER_READINGS_KEY);
  if (stored) {
    const all = JSON.parse(stored) as MeterReading[];
    const orgReadings = all.filter(r => r.organizationSlug === orgSlug);
    if (orgReadings.length > 0) return orgReadings;
  }

  return DEFAULT_READINGS.filter(r => r.organizationSlug === orgSlug);
}

export function getReadingsForBooking(bookingId: string): MeterReading[] {
  if (typeof window === 'undefined') {
    return DEFAULT_READINGS.filter(r => r.bookingId === bookingId);
  }

  const stored = localStorage.getItem(METER_READINGS_KEY);
  if (stored) {
    const all = JSON.parse(stored) as MeterReading[];
    return all.filter(r => r.bookingId === bookingId);
  }

  return DEFAULT_READINGS.filter(r => r.bookingId === bookingId);
}

export function getReadingsForMeter(meterId: string): MeterReading[] {
  if (typeof window === 'undefined') {
    return DEFAULT_READINGS.filter(r => r.meterId === meterId);
  }

  const stored = localStorage.getItem(METER_READINGS_KEY);
  if (stored) {
    const all = JSON.parse(stored) as MeterReading[];
    return all.filter(r => r.meterId === meterId);
  }

  return DEFAULT_READINGS.filter(r => r.meterId === meterId);
}

export function saveMeterReading(reading: MeterReading): MeterReading {
  if (typeof window === 'undefined') return reading;

  const stored = localStorage.getItem(METER_READINGS_KEY);
  let all = stored ? JSON.parse(stored) as MeterReading[] : [...DEFAULT_READINGS];

  const savedReading = {
    ...reading,
    createdAt: reading.createdAt || new Date().toISOString(),
  };

  const index = all.findIndex(r => r.id === reading.id);
  if (index >= 0) {
    all[index] = savedReading;
  } else {
    all.push(savedReading);
  }

  localStorage.setItem(METER_READINGS_KEY, JSON.stringify(all));

  // Update the meter's last reading
  const meter = getMeter(reading.meterId);
  if (meter) {
    saveMeter({
      ...meter,
      lastReadingDate: reading.readingDate,
      lastReadingValue: reading.readingValue,
    });
  }

  return savedReading;
}

// ============================================================================
// Utility Charge Functions
// ============================================================================

export function getUtilityCharges(orgSlug: string): UtilityCharge[] {
  if (typeof window === 'undefined') {
    return DEFAULT_CHARGES.filter(c => c.organizationSlug === orgSlug);
  }

  const stored = localStorage.getItem(UTILITY_CHARGES_KEY);
  if (stored) {
    const all = JSON.parse(stored) as UtilityCharge[];
    const orgCharges = all.filter(c => c.organizationSlug === orgSlug);
    if (orgCharges.length > 0) return orgCharges;
  }

  return DEFAULT_CHARGES.filter(c => c.organizationSlug === orgSlug);
}

export function getChargesForBooking(bookingId: string): UtilityCharge[] {
  if (typeof window === 'undefined') {
    return DEFAULT_CHARGES.filter(c => c.bookingId === bookingId);
  }

  const stored = localStorage.getItem(UTILITY_CHARGES_KEY);
  if (stored) {
    const all = JSON.parse(stored) as UtilityCharge[];
    return all.filter(c => c.bookingId === bookingId);
  }

  return DEFAULT_CHARGES.filter(c => c.bookingId === bookingId);
}

export function saveUtilityCharge(charge: UtilityCharge): void {
  if (typeof window === 'undefined') return;

  const stored = localStorage.getItem(UTILITY_CHARGES_KEY);
  let all = stored ? JSON.parse(stored) as UtilityCharge[] : [...DEFAULT_CHARGES];

  const index = all.findIndex(c => c.id === charge.id);
  if (index >= 0) {
    all[index] = { ...charge, updatedAt: new Date().toISOString() };
  } else {
    all.push({ ...charge, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  }

  localStorage.setItem(UTILITY_CHARGES_KEY, JSON.stringify(all));
}

// ============================================================================
// Calculation Functions
// ============================================================================

export function calculateUtilityCharge(
  utilityType: UtilityTypeConfig,
  usage: number,
  roundingMode: 'nearest' | 'up' | 'down' = 'nearest',
  decimalPlaces: number = 2
): { billableUnits: number; subtotal: number; totalCharge: number } {
  // Subtract included units
  const includedUnits = utilityType.includedUnits || 0;
  const billableUnits = Math.max(0, usage - includedUnits);

  // Calculate based on tier rates if available, otherwise flat rate
  let subtotal = 0;
  if (utilityType.tierRates && utilityType.tierRates.length > 0) {
    let remainingUnits = billableUnits;
    for (const tier of utilityType.tierRates.sort((a, b) => a.minUnits - b.minUnits)) {
      if (remainingUnits <= 0) break;

      const tierMax = tier.maxUnits !== null ? tier.maxUnits - tier.minUnits : remainingUnits;
      const unitsInTier = Math.min(remainingUnits, tierMax);
      subtotal += unitsInTier * tier.ratePerUnit;
      remainingUnits -= unitsInTier;
    }
  } else {
    subtotal = billableUnits * utilityType.ratePerUnit;
  }

  // Apply minimum charge if applicable
  let totalCharge = subtotal;
  if (utilityType.minimumCharge && totalCharge < utilityType.minimumCharge && usage > 0) {
    totalCharge = utilityType.minimumCharge;
  }

  // Round according to settings
  const multiplier = Math.pow(10, decimalPlaces);
  switch (roundingMode) {
    case 'up':
      totalCharge = Math.ceil(totalCharge * multiplier) / multiplier;
      break;
    case 'down':
      totalCharge = Math.floor(totalCharge * multiplier) / multiplier;
      break;
    default:
      totalCharge = Math.round(totalCharge * multiplier) / multiplier;
  }

  return { billableUnits, subtotal, totalCharge };
}

export function createUtilityChargeFromReadings(
  orgSlug: string,
  bookingId: string,
  confirmationNumber: string,
  meter: Meter,
  checkInReading: MeterReading,
  checkOutReading: MeterReading,
  settings: UtilitySettings
): UtilityCharge | null {
  const utilityType = getUtilityType(meter.utilityTypeId);
  if (!utilityType) return null;

  const usage = (checkOutReading.readingValue - checkInReading.readingValue) * meter.multiplier;
  const { billableUnits, subtotal, totalCharge } = calculateUtilityCharge(
    utilityType,
    usage,
    settings.roundingMode,
    settings.chargeDecimalPlaces
  );

  const charge: UtilityCharge = {
    id: `charge-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    organizationSlug: orgSlug,
    bookingId,
    confirmationNumber,
    meterId: meter.id,
    utilityTypeId: utilityType.id,
    utilityTypeName: utilityType.name,
    checkInReadingId: checkInReading.id,
    checkOutReadingId: checkOutReading.id,
    checkInReading: checkInReading.readingValue,
    checkOutReading: checkOutReading.readingValue,
    usage,
    unit: utilityType.unit,
    ratePerUnit: utilityType.ratePerUnit,
    subtotal,
    includedUnits: utilityType.includedUnits,
    billableUnits,
    totalCharge,
    status: settings.autoAddChargesToBooking ? 'added_to_booking' : 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return charge;
}

// ============================================================================
// Statistics Functions
// ============================================================================

export interface UtilityStats {
  totalCharges: number;
  totalRevenue: number;
  averageUsageByType: Record<string, { avgUsage: number; avgCharge: number; count: number }>;
  chargesByStatus: Record<string, number>;
  topConsumingResources: Array<{ resourceName: string; totalUsage: number; totalCharges: number }>;
}

export function getUtilityStats(orgSlug: string): UtilityStats {
  const charges = getUtilityCharges(orgSlug);

  const stats: UtilityStats = {
    totalCharges: charges.length,
    totalRevenue: charges.reduce((sum, c) => sum + c.totalCharge, 0),
    averageUsageByType: {},
    chargesByStatus: {},
    topConsumingResources: [],
  };

  // Calculate by utility type
  const byType: Record<string, { totalUsage: number; totalCharge: number; count: number }> = {};
  const byResource: Record<string, { resourceName: string; totalUsage: number; totalCharges: number }> = {};

  for (const charge of charges) {
    // By type
    if (!byType[charge.utilityTypeName]) {
      byType[charge.utilityTypeName] = { totalUsage: 0, totalCharge: 0, count: 0 };
    }
    const typeData = byType[charge.utilityTypeName];
    if (typeData) {
      typeData.totalUsage += charge.usage;
      typeData.totalCharge += charge.totalCharge;
      typeData.count += 1;
    }

    // By status
    stats.chargesByStatus[charge.status] = (stats.chargesByStatus[charge.status] || 0) + 1;

    // By resource
    const meter = getMeter(charge.meterId);
    if (meter) {
      if (!byResource[meter.resourceId]) {
        byResource[meter.resourceId] = { resourceName: meter.resourceName, totalUsage: 0, totalCharges: 0 };
      }
      const resourceData = byResource[meter.resourceId];
      if (resourceData) {
        resourceData.totalUsage += charge.usage;
        resourceData.totalCharges += charge.totalCharge;
      }
    }
  }

  // Calculate averages
  for (const [typeName, data] of Object.entries(byType)) {
    stats.averageUsageByType[typeName] = {
      avgUsage: data.count > 0 ? data.totalUsage / data.count : 0,
      avgCharge: data.count > 0 ? data.totalCharge / data.count : 0,
      count: data.count,
    };
  }

  // Top consuming resources
  stats.topConsumingResources = Object.values(byResource)
    .sort((a, b) => b.totalCharges - a.totalCharges)
    .slice(0, 10);

  return stats;
}

// ============================================================================
// Helper Functions
// ============================================================================

export function formatUtilityType(type: UtilityType): string {
  const labels: Record<UtilityType, string> = {
    electric: 'Electric',
    water: 'Water',
    propane: 'Propane',
    sewer: 'Sewer',
    gas: 'Natural Gas',
    other: 'Other',
  };
  return labels[type] || type;
}

export function getUtilityTypeIcon(type: UtilityType): string {
  const icons: Record<UtilityType, string> = {
    electric: 'Zap',
    water: 'Droplets',
    propane: 'Flame',
    sewer: 'Waves',
    gas: 'Flame',
    other: 'Gauge',
  };
  return icons[type] || 'Gauge';
}

export function getUtilityTypeColor(type: UtilityType): string {
  const colors: Record<UtilityType, string> = {
    electric: '#f59e0b', // Amber
    water: '#3b82f6', // Blue
    propane: '#ef4444', // Red
    sewer: '#6b7280', // Gray
    gas: '#f97316', // Orange
    other: '#8b5cf6', // Purple
  };
  return colors[type] || '#6b7280';
}
