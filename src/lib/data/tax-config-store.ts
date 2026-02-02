/**
 * Tax Configuration Store
 *
 * Manages tax jurisdictions, rates, and rules for applying taxes to bookings
 */

export type TaxType = 'sales' | 'occupancy' | 'local' | 'state' | 'county' | 'tourism' | 'custom';

export type TaxableItem =
  | 'accommodation'
  | 'extras'
  | 'fees'
  | 'pet_fees'
  | 'cleaning_fees'
  | 'service_fees'
  | 'packages';

export interface TaxJurisdiction {
  id: string;
  organizationSlug: string;
  name: string;
  description?: string;
  taxType: TaxType;
  rate: number; // Percentage (e.g., 8.25 for 8.25%)
  isCompound: boolean; // If true, this tax is applied on top of other taxes
  priority: number; // Order in which taxes are applied (lower = first)
  taxableItems: TaxableItem[];
  minimumBookingAmount?: number; // Only apply tax if booking subtotal >= this
  maximumTaxAmount?: number; // Cap the tax at this amount
  effectiveFrom: string; // ISO date string
  effectiveTo?: string; // ISO date string, null = no end date
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TaxSettings {
  organizationSlug: string;
  taxEnabled: boolean;
  showTaxBreakdown: boolean; // Show individual taxes or combined total
  includeTaxInDisplayedPrices: boolean; // For public-facing prices
  taxRoundingMode: 'nearest' | 'up' | 'down';
  taxIdLabel: string; // Label for tax ID (e.g., "Tax ID", "VAT Number", "EIN")
  organizationTaxId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaxCalculationResult {
  subtotal: number;
  taxes: TaxLineItem[];
  totalTax: number;
  grandTotal: number;
}

export interface TaxLineItem {
  jurisdictionId: string;
  jurisdictionName: string;
  taxType: TaxType;
  rate: number;
  taxableAmount: number;
  taxAmount: number;
}

export interface TaxCollectedRecord {
  id: string;
  organizationSlug: string;
  bookingId: string;
  confirmationNumber: string;
  bookingDate: string;
  guestName: string;
  subtotal: number;
  taxes: TaxLineItem[];
  totalTax: number;
  grandTotal: number;
  createdAt: string;
}

const TAX_SETTINGS_KEY = 'oms_tax_settings';
const TAX_JURISDICTIONS_KEY = 'oms_tax_jurisdictions';
const TAX_COLLECTED_KEY = 'oms_tax_collected';

// Default tax settings
const DEFAULT_SETTINGS: Record<string, TaxSettings> = {
  'pine-valley-resort': {
    organizationSlug: 'pine-valley-resort',
    taxEnabled: true,
    showTaxBreakdown: true,
    includeTaxInDisplayedPrices: false,
    taxRoundingMode: 'nearest',
    taxIdLabel: 'Tax ID',
    organizationTaxId: '12-3456789',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
};

// Default tax jurisdictions with sample data
const DEFAULT_JURISDICTIONS: TaxJurisdiction[] = [
  {
    id: 'tax-1',
    organizationSlug: 'pine-valley-resort',
    name: 'California State Sales Tax',
    description: 'California state sales tax on accommodations',
    taxType: 'state',
    rate: 7.25,
    isCompound: false,
    priority: 1,
    taxableItems: ['accommodation', 'extras', 'packages'],
    effectiveFrom: '2024-01-01',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'tax-2',
    organizationSlug: 'pine-valley-resort',
    name: 'County Occupancy Tax',
    description: 'Local county transient occupancy tax',
    taxType: 'occupancy',
    rate: 10.0,
    isCompound: false,
    priority: 2,
    taxableItems: ['accommodation'],
    effectiveFrom: '2024-01-01',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'tax-3',
    organizationSlug: 'pine-valley-resort',
    name: 'Tourism Improvement District',
    description: 'Local tourism assessment',
    taxType: 'tourism',
    rate: 2.0,
    isCompound: false,
    priority: 3,
    taxableItems: ['accommodation'],
    effectiveFrom: '2024-01-01',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'tax-4',
    organizationSlug: 'pine-valley-resort',
    name: 'Local District Tax',
    description: 'City/district additional sales tax',
    taxType: 'local',
    rate: 1.5,
    isCompound: false,
    priority: 4,
    taxableItems: ['accommodation', 'extras', 'fees', 'packages'],
    effectiveFrom: '2024-01-01',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// Sample tax collected records
const DEFAULT_TAX_COLLECTED: TaxCollectedRecord[] = [
  {
    id: 'tc-1',
    organizationSlug: 'pine-valley-resort',
    bookingId: 'booking-1',
    confirmationNumber: 'PVR-2025-001',
    bookingDate: '2025-12-20',
    guestName: 'John Smith',
    subtotal: 450.00,
    taxes: [
      { jurisdictionId: 'tax-1', jurisdictionName: 'California State Sales Tax', taxType: 'state', rate: 7.25, taxableAmount: 450.00, taxAmount: 32.63 },
      { jurisdictionId: 'tax-2', jurisdictionName: 'County Occupancy Tax', taxType: 'occupancy', rate: 10.0, taxableAmount: 350.00, taxAmount: 35.00 },
      { jurisdictionId: 'tax-3', jurisdictionName: 'Tourism Improvement District', taxType: 'tourism', rate: 2.0, taxableAmount: 350.00, taxAmount: 7.00 },
      { jurisdictionId: 'tax-4', jurisdictionName: 'Local District Tax', taxType: 'local', rate: 1.5, taxableAmount: 450.00, taxAmount: 6.75 },
    ],
    totalTax: 81.38,
    grandTotal: 531.38,
    createdAt: '2025-12-20T10:30:00Z',
  },
  {
    id: 'tc-2',
    organizationSlug: 'pine-valley-resort',
    bookingId: 'booking-2',
    confirmationNumber: 'PVR-2025-002',
    bookingDate: '2025-12-21',
    guestName: 'Sarah Johnson',
    subtotal: 850.00,
    taxes: [
      { jurisdictionId: 'tax-1', jurisdictionName: 'California State Sales Tax', taxType: 'state', rate: 7.25, taxableAmount: 850.00, taxAmount: 61.63 },
      { jurisdictionId: 'tax-2', jurisdictionName: 'County Occupancy Tax', taxType: 'occupancy', rate: 10.0, taxableAmount: 700.00, taxAmount: 70.00 },
      { jurisdictionId: 'tax-3', jurisdictionName: 'Tourism Improvement District', taxType: 'tourism', rate: 2.0, taxableAmount: 700.00, taxAmount: 14.00 },
      { jurisdictionId: 'tax-4', jurisdictionName: 'Local District Tax', taxType: 'local', rate: 1.5, taxableAmount: 850.00, taxAmount: 12.75 },
    ],
    totalTax: 158.38,
    grandTotal: 1008.38,
    createdAt: '2025-12-21T14:15:00Z',
  },
  {
    id: 'tc-3',
    organizationSlug: 'pine-valley-resort',
    bookingId: 'booking-3',
    confirmationNumber: 'PVR-2025-003',
    bookingDate: '2025-12-22',
    guestName: 'Michael Chen',
    subtotal: 275.00,
    taxes: [
      { jurisdictionId: 'tax-1', jurisdictionName: 'California State Sales Tax', taxType: 'state', rate: 7.25, taxableAmount: 275.00, taxAmount: 19.94 },
      { jurisdictionId: 'tax-2', jurisdictionName: 'County Occupancy Tax', taxType: 'occupancy', rate: 10.0, taxableAmount: 200.00, taxAmount: 20.00 },
      { jurisdictionId: 'tax-3', jurisdictionName: 'Tourism Improvement District', taxType: 'tourism', rate: 2.0, taxableAmount: 200.00, taxAmount: 4.00 },
      { jurisdictionId: 'tax-4', jurisdictionName: 'Local District Tax', taxType: 'local', rate: 1.5, taxableAmount: 275.00, taxAmount: 4.13 },
    ],
    totalTax: 48.07,
    grandTotal: 323.07,
    createdAt: '2025-12-22T09:45:00Z',
  },
];

// Storage helpers
function getFromStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable
  }
}

// Tax Settings functions
export function getTaxSettings(organizationSlug: string): TaxSettings {
  const allSettings = getFromStorage<Record<string, TaxSettings>>(TAX_SETTINGS_KEY, DEFAULT_SETTINGS);
  return allSettings[organizationSlug] || {
    organizationSlug,
    taxEnabled: false,
    showTaxBreakdown: true,
    includeTaxInDisplayedPrices: false,
    taxRoundingMode: 'nearest',
    taxIdLabel: 'Tax ID',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function updateTaxSettings(organizationSlug: string, updates: Partial<TaxSettings>): TaxSettings {
  const allSettings = getFromStorage<Record<string, TaxSettings>>(TAX_SETTINGS_KEY, DEFAULT_SETTINGS);
  const current = allSettings[organizationSlug] || getTaxSettings(organizationSlug);

  const updated: TaxSettings = {
    organizationSlug: current.organizationSlug,
    taxEnabled: updates.taxEnabled ?? current.taxEnabled,
    showTaxBreakdown: updates.showTaxBreakdown ?? current.showTaxBreakdown,
    includeTaxInDisplayedPrices: updates.includeTaxInDisplayedPrices ?? current.includeTaxInDisplayedPrices,
    taxRoundingMode: updates.taxRoundingMode ?? current.taxRoundingMode,
    taxIdLabel: updates.taxIdLabel ?? current.taxIdLabel,
    organizationTaxId: updates.organizationTaxId ?? current.organizationTaxId,
    createdAt: current.createdAt,
    updatedAt: new Date().toISOString(),
  };

  allSettings[organizationSlug] = updated;
  saveToStorage(TAX_SETTINGS_KEY, allSettings);
  return updated;
}

// Tax Jurisdiction functions
export function getTaxJurisdictions(organizationSlug: string): TaxJurisdiction[] {
  const allJurisdictions = getFromStorage<TaxJurisdiction[]>(TAX_JURISDICTIONS_KEY, DEFAULT_JURISDICTIONS);
  return allJurisdictions
    .filter(j => j.organizationSlug === organizationSlug)
    .sort((a, b) => a.priority - b.priority);
}

export function getTaxJurisdiction(id: string): TaxJurisdiction | undefined {
  const allJurisdictions = getFromStorage<TaxJurisdiction[]>(TAX_JURISDICTIONS_KEY, DEFAULT_JURISDICTIONS);
  return allJurisdictions.find(j => j.id === id);
}

export function createTaxJurisdiction(jurisdiction: Omit<TaxJurisdiction, 'id' | 'createdAt' | 'updatedAt'>): TaxJurisdiction {
  const allJurisdictions = getFromStorage<TaxJurisdiction[]>(TAX_JURISDICTIONS_KEY, DEFAULT_JURISDICTIONS);

  const newJurisdiction: TaxJurisdiction = {
    ...jurisdiction,
    id: `tax-${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  allJurisdictions.push(newJurisdiction);
  saveToStorage(TAX_JURISDICTIONS_KEY, allJurisdictions);
  return newJurisdiction;
}

export function updateTaxJurisdiction(id: string, updates: Partial<TaxJurisdiction>): TaxJurisdiction | undefined {
  const allJurisdictions = getFromStorage<TaxJurisdiction[]>(TAX_JURISDICTIONS_KEY, DEFAULT_JURISDICTIONS);
  const index = allJurisdictions.findIndex(j => j.id === id);

  if (index === -1) return undefined;

  const current = allJurisdictions[index]!;
  const updated: TaxJurisdiction = {
    id: current.id,
    organizationSlug: current.organizationSlug,
    name: updates.name ?? current.name,
    description: updates.description ?? current.description,
    taxType: updates.taxType ?? current.taxType,
    rate: updates.rate ?? current.rate,
    isCompound: updates.isCompound ?? current.isCompound,
    priority: updates.priority ?? current.priority,
    taxableItems: updates.taxableItems ?? current.taxableItems,
    minimumBookingAmount: updates.minimumBookingAmount ?? current.minimumBookingAmount,
    maximumTaxAmount: updates.maximumTaxAmount ?? current.maximumTaxAmount,
    effectiveFrom: updates.effectiveFrom ?? current.effectiveFrom,
    effectiveTo: updates.effectiveTo ?? current.effectiveTo,
    isActive: updates.isActive ?? current.isActive,
    createdAt: current.createdAt,
    updatedAt: new Date().toISOString(),
  };

  allJurisdictions[index] = updated;
  saveToStorage(TAX_JURISDICTIONS_KEY, allJurisdictions);
  return updated;
}

export function deleteTaxJurisdiction(id: string): boolean {
  const allJurisdictions = getFromStorage<TaxJurisdiction[]>(TAX_JURISDICTIONS_KEY, DEFAULT_JURISDICTIONS);
  const index = allJurisdictions.findIndex(j => j.id === id);

  if (index === -1) return false;

  allJurisdictions.splice(index, 1);
  saveToStorage(TAX_JURISDICTIONS_KEY, allJurisdictions);
  return true;
}

// Tax Calculation functions
export function roundTax(amount: number, mode: 'nearest' | 'up' | 'down'): number {
  const cents = amount * 100;
  let rounded: number;

  switch (mode) {
    case 'up':
      rounded = Math.ceil(cents);
      break;
    case 'down':
      rounded = Math.floor(cents);
      break;
    case 'nearest':
    default:
      rounded = Math.round(cents);
      break;
  }

  return rounded / 100;
}

export interface BookingItemsForTax {
  accommodationTotal: number;
  extrasTotal: number;
  feesTotal: number;
  petFeesTotal: number;
  cleaningFeesTotal: number;
  serviceFeesTotal: number;
  packagesTotal: number;
}

export function calculateTaxes(
  organizationSlug: string,
  items: BookingItemsForTax
): TaxCalculationResult {
  const settings = getTaxSettings(organizationSlug);
  const jurisdictions = getTaxJurisdictions(organizationSlug).filter(j => j.isActive);

  const subtotal =
    items.accommodationTotal +
    items.extrasTotal +
    items.feesTotal +
    items.petFeesTotal +
    items.cleaningFeesTotal +
    items.serviceFeesTotal +
    items.packagesTotal;

  if (!settings.taxEnabled || jurisdictions.length === 0) {
    return {
      subtotal,
      taxes: [],
      totalTax: 0,
      grandTotal: subtotal,
    };
  }

  const now = new Date();
  const taxes: TaxLineItem[] = [];
  let runningTotal = subtotal;

  for (const jurisdiction of jurisdictions) {
    // Check if jurisdiction is currently effective
    const effectiveFrom = new Date(jurisdiction.effectiveFrom);
    if (effectiveFrom > now) continue;
    if (jurisdiction.effectiveTo) {
      const effectiveTo = new Date(jurisdiction.effectiveTo);
      if (effectiveTo < now) continue;
    }

    // Check minimum booking amount
    if (jurisdiction.minimumBookingAmount && subtotal < jurisdiction.minimumBookingAmount) {
      continue;
    }

    // Calculate taxable amount based on taxable items
    let taxableAmount = 0;
    for (const item of jurisdiction.taxableItems) {
      switch (item) {
        case 'accommodation':
          taxableAmount += items.accommodationTotal;
          break;
        case 'extras':
          taxableAmount += items.extrasTotal;
          break;
        case 'fees':
          taxableAmount += items.feesTotal;
          break;
        case 'pet_fees':
          taxableAmount += items.petFeesTotal;
          break;
        case 'cleaning_fees':
          taxableAmount += items.cleaningFeesTotal;
          break;
        case 'service_fees':
          taxableAmount += items.serviceFeesTotal;
          break;
        case 'packages':
          taxableAmount += items.packagesTotal;
          break;
      }
    }

    if (taxableAmount <= 0) continue;

    // For compound taxes, apply on running total
    if (jurisdiction.isCompound) {
      taxableAmount = runningTotal;
    }

    // Calculate tax
    let taxAmount = (taxableAmount * jurisdiction.rate) / 100;

    // Apply maximum tax cap if set
    if (jurisdiction.maximumTaxAmount && taxAmount > jurisdiction.maximumTaxAmount) {
      taxAmount = jurisdiction.maximumTaxAmount;
    }

    // Round the tax
    taxAmount = roundTax(taxAmount, settings.taxRoundingMode);

    taxes.push({
      jurisdictionId: jurisdiction.id,
      jurisdictionName: jurisdiction.name,
      taxType: jurisdiction.taxType,
      rate: jurisdiction.rate,
      taxableAmount,
      taxAmount,
    });

    runningTotal += taxAmount;
  }

  const totalTax = taxes.reduce((sum, t) => sum + t.taxAmount, 0);

  return {
    subtotal,
    taxes,
    totalTax,
    grandTotal: subtotal + totalTax,
  };
}

// Tax Collected Records functions
export function getTaxCollectedRecords(organizationSlug: string, options?: {
  startDate?: string;
  endDate?: string;
  taxType?: TaxType;
}): TaxCollectedRecord[] {
  const allRecords = getFromStorage<TaxCollectedRecord[]>(TAX_COLLECTED_KEY, DEFAULT_TAX_COLLECTED);
  let records = allRecords.filter(r => r.organizationSlug === organizationSlug);

  if (options?.startDate) {
    records = records.filter(r => r.bookingDate >= options.startDate!);
  }

  if (options?.endDate) {
    records = records.filter(r => r.bookingDate <= options.endDate!);
  }

  if (options?.taxType) {
    records = records.filter(r => r.taxes.some(t => t.taxType === options.taxType));
  }

  return records.sort((a, b) => new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime());
}

export function recordTaxCollected(
  organizationSlug: string,
  bookingId: string,
  confirmationNumber: string,
  guestName: string,
  taxResult: TaxCalculationResult
): TaxCollectedRecord {
  const allRecords = getFromStorage<TaxCollectedRecord[]>(TAX_COLLECTED_KEY, DEFAULT_TAX_COLLECTED);

  const record: TaxCollectedRecord = {
    id: `tc-${Date.now()}`,
    organizationSlug,
    bookingId,
    confirmationNumber,
    bookingDate: new Date().toISOString().split('T')[0] || new Date().toISOString(),
    guestName,
    subtotal: taxResult.subtotal,
    taxes: taxResult.taxes,
    totalTax: taxResult.totalTax,
    grandTotal: taxResult.grandTotal,
    createdAt: new Date().toISOString(),
  };

  allRecords.push(record);
  saveToStorage(TAX_COLLECTED_KEY, allRecords);
  return record;
}

// Tax Report Statistics
export interface TaxReportStatistics {
  totalTaxCollected: number;
  taxByType: Record<TaxType, number>;
  taxByJurisdiction: Record<string, { name: string; amount: number; count: number }>;
  recordCount: number;
  averageTaxPerBooking: number;
  effectiveTaxRate: number;
}

export function getTaxReportStatistics(
  organizationSlug: string,
  options?: { startDate?: string; endDate?: string }
): TaxReportStatistics {
  const records = getTaxCollectedRecords(organizationSlug, options);

  const taxByType: Record<TaxType, number> = {
    sales: 0,
    occupancy: 0,
    local: 0,
    state: 0,
    county: 0,
    tourism: 0,
    custom: 0,
  };

  const taxByJurisdiction: Record<string, { name: string; amount: number; count: number }> = {};

  let totalTaxCollected = 0;
  let totalSubtotal = 0;

  for (const record of records) {
    totalTaxCollected += record.totalTax;
    totalSubtotal += record.subtotal;

    for (const tax of record.taxes) {
      taxByType[tax.taxType] = (taxByType[tax.taxType] || 0) + tax.taxAmount;

      if (!taxByJurisdiction[tax.jurisdictionId]) {
        taxByJurisdiction[tax.jurisdictionId] = { name: tax.jurisdictionName, amount: 0, count: 0 };
      }
      taxByJurisdiction[tax.jurisdictionId]!.amount += tax.taxAmount;
      taxByJurisdiction[tax.jurisdictionId]!.count += 1;
    }
  }

  return {
    totalTaxCollected,
    taxByType,
    taxByJurisdiction,
    recordCount: records.length,
    averageTaxPerBooking: records.length > 0 ? totalTaxCollected / records.length : 0,
    effectiveTaxRate: totalSubtotal > 0 ? (totalTaxCollected / totalSubtotal) * 100 : 0,
  };
}

// Helper functions for display
export function formatTaxType(type: TaxType): string {
  const labels: Record<TaxType, string> = {
    sales: 'Sales Tax',
    occupancy: 'Occupancy Tax',
    local: 'Local Tax',
    state: 'State Tax',
    county: 'County Tax',
    tourism: 'Tourism Tax',
    custom: 'Custom Tax',
  };
  return labels[type];
}

export function formatTaxableItem(item: TaxableItem): string {
  const labels: Record<TaxableItem, string> = {
    accommodation: 'Accommodation',
    extras: 'Extras & Add-ons',
    fees: 'Fees',
    pet_fees: 'Pet Fees',
    cleaning_fees: 'Cleaning Fees',
    service_fees: 'Service Fees',
    packages: 'Packages',
  };
  return labels[item];
}

export const ALL_TAX_TYPES: TaxType[] = ['sales', 'occupancy', 'local', 'state', 'county', 'tourism', 'custom'];
export const ALL_TAXABLE_ITEMS: TaxableItem[] = ['accommodation', 'extras', 'fees', 'pet_fees', 'cleaning_fees', 'service_fees', 'packages'];
