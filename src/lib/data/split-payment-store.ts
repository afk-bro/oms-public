'use client';

// Split Payment Store - manages split payments across multiple cards for bookings

export interface SplitPaymentCard {
  id: string;
  cardName: string;
  cardLast4: string;
  cardBrand: string; // visa, mastercard, amex, etc.
  amount: number;
  status: 'pending' | 'processing' | 'succeeded' | 'failed';
  stripePaymentIntentId?: string;
  processedAt?: string;
  errorMessage?: string;
}

export interface SplitPayment {
  id: string;
  bookingId: string;
  confirmationNumber: string;
  organizationSlug: string;
  totalAmount: number;
  currency: string;
  payments: SplitPaymentCard[];
  isComplete: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SplitPaymentSettings {
  organizationSlug: string;
  splitPaymentsEnabled: boolean;
  maxPaymentMethods: number; // Max cards to split between (default: 4)
  minAmountPerCard: number; // Minimum amount per card (default: $10)
  allowCustomAmounts: boolean; // Allow guests to set custom split amounts
  showSuggestedSplits: boolean; // Show 50/50, equal split suggestions
  requireAllPaymentsUpfront: boolean; // All cards must process during checkout
  createdAt: string;
  updatedAt: string;
}

const SPLIT_PAYMENT_SETTINGS_KEY = 'oms_split_payment_settings';
const SPLIT_PAYMENTS_KEY = 'oms_split_payments';

// Default settings
function getDefaultSplitPaymentSettings(): SplitPaymentSettings[] {
  return [
    {
      organizationSlug: 'demo-campground',
      splitPaymentsEnabled: true,
      maxPaymentMethods: 4,
      minAmountPerCard: 10,
      allowCustomAmounts: true,
      showSuggestedSplits: true,
      requireAllPaymentsUpfront: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      organizationSlug: 'demo',
      splitPaymentsEnabled: true,
      maxPaymentMethods: 3,
      minAmountPerCard: 20,
      allowCustomAmounts: true,
      showSuggestedSplits: true,
      requireAllPaymentsUpfront: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];
}

// Get settings for an organization
export function getSplitPaymentSettings(organizationSlug: string): SplitPaymentSettings | null {
  if (typeof window === 'undefined') return null;

  try {
    const stored = localStorage.getItem(SPLIT_PAYMENT_SETTINGS_KEY);
    if (stored) {
      const allSettings: SplitPaymentSettings[] = JSON.parse(stored);
      return allSettings.find((s) => s.organizationSlug === organizationSlug) || null;
    }
  } catch {
    // Ignore errors
  }

  // Return default settings
  const defaults = getDefaultSplitPaymentSettings();
  const defaultSettings = defaults.find((s) => s.organizationSlug === organizationSlug);

  // Initialize with defaults if not found
  if (defaultSettings) {
    localStorage.setItem(SPLIT_PAYMENT_SETTINGS_KEY, JSON.stringify(defaults));
    return defaultSettings;
  }

  return null;
}

// Check if split payments are enabled for an organization
export function isSplitPaymentsEnabled(organizationSlug: string): boolean {
  const settings = getSplitPaymentSettings(organizationSlug);
  return settings?.splitPaymentsEnabled ?? false;
}

// Update settings for an organization
export function updateSplitPaymentSettings(
  organizationSlug: string,
  updates: Partial<SplitPaymentSettings>
): SplitPaymentSettings {
  if (typeof window === 'undefined') {
    throw new Error('Cannot update settings on server');
  }

  let allSettings: SplitPaymentSettings[] = [];

  try {
    const stored = localStorage.getItem(SPLIT_PAYMENT_SETTINGS_KEY);
    if (stored) {
      allSettings = JSON.parse(stored);
    } else {
      allSettings = getDefaultSplitPaymentSettings();
    }
  } catch {
    allSettings = getDefaultSplitPaymentSettings();
  }

  const existingIndex = allSettings.findIndex((s) => s.organizationSlug === organizationSlug);

  if (existingIndex >= 0) {
    const existing = allSettings[existingIndex];
    if (existing) {
      allSettings[existingIndex] = {
        ...existing,
        ...updates,
        organizationSlug: existing.organizationSlug,
        updatedAt: new Date().toISOString(),
      };
    }
  } else {
    allSettings.push({
      organizationSlug,
      splitPaymentsEnabled: updates.splitPaymentsEnabled ?? false,
      maxPaymentMethods: updates.maxPaymentMethods ?? 4,
      minAmountPerCard: updates.minAmountPerCard ?? 10,
      allowCustomAmounts: updates.allowCustomAmounts ?? true,
      showSuggestedSplits: updates.showSuggestedSplits ?? true,
      requireAllPaymentsUpfront: updates.requireAllPaymentsUpfront ?? true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }

  localStorage.setItem(SPLIT_PAYMENT_SETTINGS_KEY, JSON.stringify(allSettings));
  return allSettings.find((s) => s.organizationSlug === organizationSlug)!;
}

// Get all split payments
function getAllSplitPayments(): SplitPayment[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(SPLIT_PAYMENTS_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {
    // Ignore errors
  }
  return [];
}

// Save all split payments
function saveSplitPayments(payments: SplitPayment[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SPLIT_PAYMENTS_KEY, JSON.stringify(payments));
}

// Get split payment for a booking
export function getSplitPaymentByBookingId(bookingId: string): SplitPayment | null {
  const allPayments = getAllSplitPayments();
  return allPayments.find((p) => p.bookingId === bookingId) || null;
}

// Get split payment by confirmation number
export function getSplitPaymentByConfirmation(confirmationNumber: string): SplitPayment | null {
  const allPayments = getAllSplitPayments();
  return allPayments.find((p) => p.confirmationNumber === confirmationNumber) || null;
}

// Create a new split payment record
export function createSplitPayment(
  bookingId: string,
  confirmationNumber: string,
  organizationSlug: string,
  totalAmount: number,
  payments: Omit<SplitPaymentCard, 'id' | 'status' | 'processedAt'>[]
): SplitPayment {
  const allPayments = getAllSplitPayments();

  const newPayment: SplitPayment = {
    id: `sp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    bookingId,
    confirmationNumber,
    organizationSlug,
    totalAmount,
    currency: 'USD',
    payments: payments.map((p) => ({
      ...p,
      id: `spc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      status: 'pending' as const,
    })),
    isComplete: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  allPayments.push(newPayment);
  saveSplitPayments(allPayments);

  return newPayment;
}

// Update a payment card status
export function updatePaymentCardStatus(
  splitPaymentId: string,
  cardId: string,
  status: SplitPaymentCard['status'],
  stripePaymentIntentId?: string,
  errorMessage?: string
): SplitPayment | null {
  const allPayments = getAllSplitPayments();
  const paymentIndex = allPayments.findIndex((p) => p.id === splitPaymentId);

  if (paymentIndex < 0) return null;

  const payment = allPayments[paymentIndex];
  if (!payment) return null;

  const cardIndex = payment.payments.findIndex((c) => c.id === cardId);

  if (cardIndex < 0) return null;

  const existingCard = payment.payments[cardIndex];
  if (!existingCard) return null;

  payment.payments[cardIndex] = {
    ...existingCard,
    status,
    stripePaymentIntentId,
    processedAt: status === 'succeeded' || status === 'failed' ? new Date().toISOString() : undefined,
    errorMessage,
  };

  // Check if all payments are complete
  payment.isComplete = payment.payments.every((p) => p.status === 'succeeded');
  payment.updatedAt = new Date().toISOString();

  allPayments[paymentIndex] = payment;
  saveSplitPayments(allPayments);

  return payment;
}

// Process all payments in a split payment (simulated)
export async function processSplitPayments(splitPaymentId: string): Promise<{
  success: boolean;
  payment: SplitPayment | null;
  failedCards: string[];
}> {
  const allPayments = getAllSplitPayments();
  const paymentIndex = allPayments.findIndex((p) => p.id === splitPaymentId);

  if (paymentIndex < 0) {
    return { success: false, payment: null, failedCards: [] };
  }

  const payment = allPayments[paymentIndex];
  if (!payment) {
    return { success: false, payment: null, failedCards: [] };
  }

  const failedCards: string[] = [];

  // Simulate processing each card
  for (const card of payment.payments) {
    // Mark as processing
    card.status = 'processing';
    allPayments[paymentIndex] = payment;
    saveSplitPayments(allPayments);

    // Simulate processing delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Simulate success (in real implementation, this would call Stripe API)
    // For demo, simulate 95% success rate
    const isSuccess = Math.random() > 0.05;

    if (isSuccess) {
      card.status = 'succeeded';
      card.processedAt = new Date().toISOString();
      card.stripePaymentIntentId = `pi_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    } else {
      card.status = 'failed';
      card.errorMessage = 'Card declined';
      failedCards.push(card.id);
    }
  }

  payment.isComplete = payment.payments.every((p) => p.status === 'succeeded');
  payment.updatedAt = new Date().toISOString();
  allPayments[paymentIndex] = payment;
  saveSplitPayments(allPayments);

  return {
    success: failedCards.length === 0,
    payment,
    failedCards,
  };
}

// Calculate refund amounts proportionally
export function calculateProportionalRefunds(
  splitPayment: SplitPayment,
  refundAmount: number
): { cardId: string; refundAmount: number }[] {
  const succeededPayments = splitPayment.payments.filter((p) => p.status === 'succeeded');
  const totalPaid = succeededPayments.reduce((sum, p) => sum + p.amount, 0);

  if (totalPaid === 0) return [];

  return succeededPayments.map((card) => ({
    cardId: card.id,
    refundAmount: Math.round((card.amount / totalPaid) * refundAmount * 100) / 100,
  }));
}

// Process a proportional refund
export function processProportionalRefund(
  splitPaymentId: string,
  refundAmount: number
): { success: boolean; refunds: { cardId: string; cardLast4: string; refundAmount: number }[] } {
  const payment = getAllSplitPayments().find((p) => p.id === splitPaymentId);

  if (!payment) {
    return { success: false, refunds: [] };
  }

  const refundAllocations = calculateProportionalRefunds(payment, refundAmount);

  const refunds = refundAllocations.map((r) => {
    const card = payment.payments.find((c) => c.id === r.cardId);
    return {
      cardId: r.cardId,
      cardLast4: card?.cardLast4 || '****',
      refundAmount: r.refundAmount,
    };
  });

  return { success: true, refunds };
}

// Get all split payments for an organization
export function getSplitPaymentsForOrganization(organizationSlug: string): SplitPayment[] {
  const allPayments = getAllSplitPayments();
  return allPayments.filter((p) => p.organizationSlug === organizationSlug);
}

// Get card brand display name
export function getCardBrandDisplayName(brand: string): string {
  const brands: Record<string, string> = {
    visa: 'Visa',
    mastercard: 'Mastercard',
    amex: 'American Express',
    discover: 'Discover',
    diners: 'Diners Club',
    jcb: 'JCB',
    unionpay: 'UnionPay',
  };
  return brands[brand.toLowerCase()] || brand;
}

// Detect card brand from number
export function detectCardBrand(cardNumber: string): string {
  const number = cardNumber.replace(/\s/g, '');

  if (/^4/.test(number)) return 'visa';
  if (/^5[1-5]/.test(number) || /^2[2-7]/.test(number)) return 'mastercard';
  if (/^3[47]/.test(number)) return 'amex';
  if (/^6(?:011|5)/.test(number)) return 'discover';
  if (/^3(?:0[0-5]|[68])/.test(number)) return 'diners';
  if (/^35(?:2[89]|[3-8])/.test(number)) return 'jcb';
  if (/^62/.test(number)) return 'unionpay';

  return 'unknown';
}

// Format currency
export function formatCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

// Generate suggested splits
export function generateSuggestedSplits(
  totalAmount: number,
  numCards: number
): { amounts: number[]; label: string }[] {
  const suggestions: { amounts: number[]; label: string }[] = [];

  if (numCards === 2) {
    // 50/50 split
    const halfAmount = Math.round((totalAmount / 2) * 100) / 100;
    const remainder = Math.round((totalAmount - halfAmount) * 100) / 100;
    suggestions.push({
      amounts: [halfAmount, remainder],
      label: 'Split evenly (50/50)',
    });

    // 60/40 split
    const sixtyPercent = Math.round((totalAmount * 0.6) * 100) / 100;
    const fortyPercent = Math.round((totalAmount - sixtyPercent) * 100) / 100;
    suggestions.push({
      amounts: [sixtyPercent, fortyPercent],
      label: 'Split 60/40',
    });

    // 75/25 split
    const seventyFivePercent = Math.round((totalAmount * 0.75) * 100) / 100;
    const twentyFivePercent = Math.round((totalAmount - seventyFivePercent) * 100) / 100;
    suggestions.push({
      amounts: [seventyFivePercent, twentyFivePercent],
      label: 'Split 75/25',
    });
  } else if (numCards > 2) {
    // Equal split
    const equalAmount = Math.floor((totalAmount / numCards) * 100) / 100;
    const amounts = Array(numCards).fill(equalAmount);
    // Add remainder to first card
    const remainder = Math.round((totalAmount - equalAmount * numCards) * 100) / 100;
    amounts[0] = Math.round((amounts[0] + remainder) * 100) / 100;
    suggestions.push({
      amounts,
      label: `Split evenly (${numCards} ways)`,
    });
  }

  return suggestions;
}
