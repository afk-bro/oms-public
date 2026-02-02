/**
 * Promo Codes Store
 *
 * Manages promo codes for discounts on bookings
 */

export interface PromoCode {
  id: string;
  organizationId: string;
  code: string;
  name: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number; // Percentage (0-100) or fixed dollar amount
  usageLimit: number | null; // null = unlimited
  usageCount: number;
  validFrom: Date;
  validTo: Date;
  minBookingAmount: number | null;
  maxDiscount: number | null; // For percentage discounts, cap the discount amount
  applicableResourceTypes: string[] | null; // null = all types
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const STORAGE_KEY = 'oms_promo_codes';

// Default promo codes for demo
const DEFAULT_PROMO_CODES: PromoCode[] = [
  {
    id: 'promo-1',
    organizationId: 'demo-campground',
    code: 'WELCOME10',
    name: 'Welcome Discount',
    discountType: 'percentage',
    discountValue: 10,
    usageLimit: null,
    usageCount: 15,
    validFrom: new Date(2025, 0, 1),
    validTo: new Date(2026, 11, 31),
    minBookingAmount: null,
    maxDiscount: null,
    applicableResourceTypes: null,
    isActive: true,
    createdAt: new Date(2025, 0, 1),
    updatedAt: new Date(2025, 0, 1),
  },
  {
    id: 'promo-2',
    organizationId: 'demo-campground',
    code: 'SUMMER20',
    name: 'Summer Special',
    discountType: 'percentage',
    discountValue: 20,
    usageLimit: 100,
    usageCount: 45,
    validFrom: new Date(2026, 5, 1), // June 2026
    validTo: new Date(2026, 8, 30), // September 2026
    minBookingAmount: 200,
    maxDiscount: 100,
    applicableResourceTypes: null,
    isActive: true,
    createdAt: new Date(2025, 11, 1),
    updatedAt: new Date(2025, 11, 1),
  },
  {
    id: 'promo-3',
    organizationId: 'demo-campground',
    code: 'CABIN50',
    name: '$50 Off Cabins',
    discountType: 'fixed',
    discountValue: 50,
    usageLimit: 50,
    usageCount: 12,
    validFrom: new Date(2025, 0, 1),
    validTo: new Date(2026, 5, 30),
    minBookingAmount: 300,
    maxDiscount: null,
    applicableResourceTypes: ['cabin'],
    isActive: true,
    createdAt: new Date(2025, 0, 15),
    updatedAt: new Date(2025, 0, 15),
  },
  {
    id: 'promo-4',
    organizationId: 'demo-campground',
    code: 'EXPIRED',
    name: 'Expired Holiday Code',
    discountType: 'percentage',
    discountValue: 25,
    usageLimit: 200,
    usageCount: 198,
    validFrom: new Date(2025, 11, 1),
    validTo: new Date(2025, 11, 31),
    minBookingAmount: null,
    maxDiscount: null,
    applicableResourceTypes: null,
    isActive: false,
    createdAt: new Date(2025, 11, 1),
    updatedAt: new Date(2025, 11, 31),
  },
];

// Initialize from localStorage or use defaults
function getInitialPromoCodes(): PromoCode[] {
  if (typeof window === 'undefined') {
    return DEFAULT_PROMO_CODES;
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.map((code: PromoCode) => ({
        ...code,
        validFrom: new Date(code.validFrom),
        validTo: new Date(code.validTo),
        createdAt: new Date(code.createdAt),
        updatedAt: new Date(code.updatedAt),
      }));
    }
  } catch {
    // Ignore errors
  }

  // Save defaults to localStorage
  savePromoCodes(DEFAULT_PROMO_CODES);
  return DEFAULT_PROMO_CODES;
}

// Save to localStorage
function savePromoCodes(codes: PromoCode[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(codes));
  } catch {
    // Ignore errors
  }
}

// Get all promo codes for an organization
export function getPromoCodes(organizationId: string): PromoCode[] {
  const codes = getInitialPromoCodes();
  return codes.filter(code => code.organizationId === organizationId);
}

// Get a specific promo code by ID
export function getPromoCodeById(id: string): PromoCode | null {
  const codes = getInitialPromoCodes();
  return codes.find(code => code.id === id) || null;
}

// Validate a promo code
export interface PromoCodeValidationResult {
  valid: boolean;
  error?: string;
  promoCode?: PromoCode;
  discountAmount?: number;
}

export function validatePromoCode(
  code: string,
  organizationId: string,
  bookingAmount: number,
  resourceTypeId?: string
): PromoCodeValidationResult {
  const codes = getInitialPromoCodes();
  const promoCode = codes.find(
    c => c.code.toUpperCase() === code.toUpperCase() && c.organizationId === organizationId
  );

  if (!promoCode) {
    return { valid: false, error: 'Invalid promo code' };
  }

  if (!promoCode.isActive) {
    return { valid: false, error: 'This promo code is no longer active' };
  }

  const now = new Date();
  if (now < promoCode.validFrom) {
    return { valid: false, error: 'This promo code is not yet valid' };
  }

  if (now > promoCode.validTo) {
    return { valid: false, error: 'This promo code has expired' };
  }

  if (promoCode.usageLimit !== null && promoCode.usageCount >= promoCode.usageLimit) {
    return { valid: false, error: 'This promo code has reached its usage limit' };
  }

  if (promoCode.minBookingAmount !== null && bookingAmount < promoCode.minBookingAmount) {
    return {
      valid: false,
      error: `Minimum booking amount of $${promoCode.minBookingAmount.toFixed(2)} required`
    };
  }

  if (
    promoCode.applicableResourceTypes !== null &&
    resourceTypeId &&
    !promoCode.applicableResourceTypes.includes(resourceTypeId)
  ) {
    return { valid: false, error: 'This promo code is not valid for this resource type' };
  }

  // Calculate discount
  let discountAmount: number;
  if (promoCode.discountType === 'percentage') {
    discountAmount = bookingAmount * (promoCode.discountValue / 100);
    if (promoCode.maxDiscount !== null) {
      discountAmount = Math.min(discountAmount, promoCode.maxDiscount);
    }
  } else {
    discountAmount = Math.min(promoCode.discountValue, bookingAmount);
  }

  return {
    valid: true,
    promoCode,
    discountAmount: Math.round(discountAmount * 100) / 100,
  };
}

// Apply a promo code (increment usage count)
export function applyPromoCode(promoCodeId: string): boolean {
  const codes = getInitialPromoCodes();
  const index = codes.findIndex(c => c.id === promoCodeId);

  if (index === -1) return false;

  const existingCode = codes[index];
  if (!existingCode) return false;

  codes[index] = {
    ...existingCode,
    usageCount: existingCode.usageCount + 1,
    updatedAt: new Date(),
  };

  savePromoCodes(codes);
  return true;
}

// Create a new promo code
export function createPromoCode(
  promoCode: Omit<PromoCode, 'id' | 'usageCount' | 'createdAt' | 'updatedAt'>
): PromoCode {
  const codes = getInitialPromoCodes();

  const newCode: PromoCode = {
    ...promoCode,
    id: `promo-${Date.now()}`,
    usageCount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  codes.push(newCode);
  savePromoCodes(codes);

  return newCode;
}

// Update a promo code
export function updatePromoCode(id: string, updates: Partial<PromoCode>): PromoCode | null {
  const codes = getInitialPromoCodes();
  const index = codes.findIndex(c => c.id === id);

  if (index === -1) return null;

  const existingCode = codes[index];
  if (!existingCode) return null;

  const updatedCode: PromoCode = {
    ...existingCode,
    ...updates,
    updatedAt: new Date(),
  };

  codes[index] = updatedCode;

  savePromoCodes(codes);
  return updatedCode;
}

// Delete a promo code
export function deletePromoCode(id: string): boolean {
  const codes = getInitialPromoCodes();
  const index = codes.findIndex(c => c.id === id);

  if (index === -1) return false;

  codes.splice(index, 1);
  savePromoCodes(codes);

  return true;
}

// Toggle promo code active status
export function togglePromoCodeActive(id: string): PromoCode | null {
  const codes = getInitialPromoCodes();
  const index = codes.findIndex(c => c.id === id);

  if (index === -1) return null;

  const existingCode = codes[index];
  if (!existingCode) return null;

  const updatedCode: PromoCode = {
    ...existingCode,
    isActive: !existingCode.isActive,
    updatedAt: new Date(),
  };

  codes[index] = updatedCode;

  savePromoCodes(codes);
  return updatedCode;
}
