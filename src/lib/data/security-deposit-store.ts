'use client';

// Security Deposit Store - manages security deposits and holds for bookings

export type DepositStatus = 'pending' | 'held' | 'released' | 'captured' | 'partially_captured' | 'expired';

export interface SecurityDeposit {
  id: string;
  bookingId: string;
  confirmationNumber: string;
  organizationSlug: string;
  amount: number;
  currency: string;
  status: DepositStatus;

  // Hold details
  holdPlacedAt?: string;
  holdExpiresAt?: string;
  stripePaymentMethodId?: string;
  stripePaymentIntentId?: string;

  // Release/Capture details
  releasedAt?: string;
  releasedBy?: string;
  releaseNotes?: string;

  capturedAt?: string;
  capturedBy?: string;
  capturedAmount?: number;
  captureReason?: string;
  damageDescription?: string;
  damagePhotos?: string[];

  // Notifications
  guestNotifiedAt?: string;

  createdAt: string;
  updatedAt: string;
}

export interface SecurityDepositSettings {
  organizationSlug: string;
  securityDepositsEnabled: boolean;

  // Default deposit amount
  defaultDepositAmount: number;
  depositCurrency: string;

  // Per-resource type overrides
  depositsByResourceType: {
    resourceTypeId: string;
    resourceTypeName: string;
    amount: number;
  }[];

  // Hold settings
  holdDurationDays: number; // How long hold is valid
  autoReleaseAfterCheckoutDays: number; // Days after checkout to auto-release if no action
  autoReleaseEnabled: boolean;

  // Capture settings
  requireDamageDescription: boolean;
  requireDamagePhotos: boolean;

  // Notifications
  notifyGuestOnHold: boolean;
  notifyGuestOnRelease: boolean;
  notifyGuestOnCapture: boolean;
  notifyAdminOnCapture: boolean;

  // Policy text shown to guests
  depositPolicyText: string;

  // When deposit is required
  requireDepositForAllBookings: boolean;
  minimumStayNightsForDeposit: number; // Only require if stay is this long

  createdAt: string;
  updatedAt: string;
}

const DEPOSIT_SETTINGS_KEY = 'oms_security_deposit_settings';
const DEPOSITS_KEY = 'oms_security_deposits';

function getDefaultSecurityDepositSettings(): SecurityDepositSettings[] {
  return [
    {
      organizationSlug: 'demo-campground',
      securityDepositsEnabled: true,
      defaultDepositAmount: 100,
      depositCurrency: 'USD',
      depositsByResourceType: [
        { resourceTypeId: 'cabin', resourceTypeName: 'Rustic Cabin', amount: 200 },
        { resourceTypeId: 'rv-site', resourceTypeName: 'RV Site', amount: 150 },
        { resourceTypeId: 'tent-site', resourceTypeName: 'Tent Campsite', amount: 75 },
      ],
      holdDurationDays: 7,
      autoReleaseAfterCheckoutDays: 3,
      autoReleaseEnabled: true,
      requireDamageDescription: true,
      requireDamagePhotos: false,
      notifyGuestOnHold: true,
      notifyGuestOnRelease: true,
      notifyGuestOnCapture: true,
      notifyAdminOnCapture: true,
      depositPolicyText: `Security Deposit Policy:

A refundable security deposit is required for all reservations. This deposit is authorized (not charged) on your card at booking.

- The hold will be released within 3 days after checkout if no damage is found
- If damage occurs, the deposit may be partially or fully captured
- You will receive email notifications about your deposit status

Please treat our facilities with care. We appreciate your cooperation!`,
      requireDepositForAllBookings: true,
      minimumStayNightsForDeposit: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];
}

function getDefaultSecurityDeposits(): SecurityDeposit[] {
  return [
    {
      id: 'dep-001',
      bookingId: 'booking-1',
      confirmationNumber: 'BK-2025-100003',
      organizationSlug: 'demo-campground',
      amount: 100,
      currency: 'USD',
      status: 'held',
      holdPlacedAt: '2025-12-28T10:00:00Z',
      holdExpiresAt: '2026-01-10T10:00:00Z',
      stripePaymentMethodId: 'pm_mock_123',
      createdAt: '2025-12-28T10:00:00Z',
      updatedAt: '2025-12-28T10:00:00Z',
    },
    {
      id: 'dep-002',
      bookingId: 'booking-2',
      confirmationNumber: 'BK-2025-100004',
      organizationSlug: 'demo-campground',
      amount: 200,
      currency: 'USD',
      status: 'released',
      holdPlacedAt: '2025-12-20T10:00:00Z',
      holdExpiresAt: '2025-12-30T10:00:00Z',
      releasedAt: '2025-12-28T14:00:00Z',
      releasedBy: 'admin@demo.com',
      releaseNotes: 'Site inspected, no damage found.',
      createdAt: '2025-12-20T10:00:00Z',
      updatedAt: '2025-12-28T14:00:00Z',
    },
    {
      id: 'dep-003',
      bookingId: 'booking-3',
      confirmationNumber: 'BK-2025-100005',
      organizationSlug: 'demo-campground',
      amount: 150,
      currency: 'USD',
      status: 'captured',
      holdPlacedAt: '2025-12-15T10:00:00Z',
      holdExpiresAt: '2025-12-25T10:00:00Z',
      capturedAt: '2025-12-23T09:00:00Z',
      capturedBy: 'admin@demo.com',
      capturedAmount: 75,
      captureReason: 'Damage to picnic table',
      damageDescription: 'Guest left deep scratches on the picnic table surface. Table needs refinishing.',
      guestNotifiedAt: '2025-12-23T09:15:00Z',
      createdAt: '2025-12-15T10:00:00Z',
      updatedAt: '2025-12-23T09:00:00Z',
    },
  ];
}

// ============================================
// SETTINGS MANAGEMENT
// ============================================

export function getSecurityDepositSettings(organizationSlug: string): SecurityDepositSettings | null {
  if (typeof window === 'undefined') {
    const defaults = getDefaultSecurityDepositSettings();
    return defaults.find(s => s.organizationSlug === organizationSlug) || null;
  }

  const stored = localStorage.getItem(DEPOSIT_SETTINGS_KEY);
  let settings: SecurityDepositSettings[];

  if (!stored) {
    settings = getDefaultSecurityDepositSettings();
    localStorage.setItem(DEPOSIT_SETTINGS_KEY, JSON.stringify(settings));
  } else {
    try {
      settings = JSON.parse(stored);
    } catch {
      settings = getDefaultSecurityDepositSettings();
    }
  }

  return settings.find(s => s.organizationSlug === organizationSlug) || null;
}

export function updateSecurityDepositSettings(
  organizationSlug: string,
  updates: Partial<SecurityDepositSettings>
): SecurityDepositSettings {
  const stored = localStorage.getItem(DEPOSIT_SETTINGS_KEY);
  let settings: SecurityDepositSettings[];

  try {
    settings = stored ? JSON.parse(stored) : getDefaultSecurityDepositSettings();
  } catch {
    settings = getDefaultSecurityDepositSettings();
  }

  const index = settings.findIndex(s => s.organizationSlug === organizationSlug);

  if (index >= 0) {
    const existing = settings[index];
    if (!existing) {
      throw new Error('Settings not found');
    }
    settings[index] = { ...existing, ...updates, updatedAt: new Date().toISOString() };
  } else {
    // Create new settings for this org
    settings.push({
      organizationSlug,
      securityDepositsEnabled: false,
      defaultDepositAmount: 100,
      depositCurrency: 'USD',
      depositsByResourceType: [],
      holdDurationDays: 7,
      autoReleaseAfterCheckoutDays: 3,
      autoReleaseEnabled: true,
      requireDamageDescription: true,
      requireDamagePhotos: false,
      notifyGuestOnHold: true,
      notifyGuestOnRelease: true,
      notifyGuestOnCapture: true,
      notifyAdminOnCapture: true,
      depositPolicyText: 'A refundable security deposit is required for all reservations.',
      requireDepositForAllBookings: true,
      minimumStayNightsForDeposit: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...updates,
    });
  }

  localStorage.setItem(DEPOSIT_SETTINGS_KEY, JSON.stringify(settings));
  return settings.find(s => s.organizationSlug === organizationSlug)!;
}

// ============================================
// DEPOSIT MANAGEMENT
// ============================================

export function getSecurityDeposit(confirmationNumber: string): SecurityDeposit | null {
  if (typeof window === 'undefined') {
    const defaults = getDefaultSecurityDeposits();
    return defaults.find(d => d.confirmationNumber === confirmationNumber) || null;
  }

  const stored = localStorage.getItem(DEPOSITS_KEY);
  let deposits: SecurityDeposit[];

  if (!stored) {
    deposits = getDefaultSecurityDeposits();
    localStorage.setItem(DEPOSITS_KEY, JSON.stringify(deposits));
  } else {
    try {
      deposits = JSON.parse(stored);
    } catch {
      deposits = getDefaultSecurityDeposits();
    }
  }

  return deposits.find(d => d.confirmationNumber === confirmationNumber) || null;
}

export function getAllSecurityDeposits(organizationSlug: string): SecurityDeposit[] {
  if (typeof window === 'undefined') {
    return getDefaultSecurityDeposits().filter(d => d.organizationSlug === organizationSlug);
  }

  const stored = localStorage.getItem(DEPOSITS_KEY);
  let deposits: SecurityDeposit[];

  if (!stored) {
    deposits = getDefaultSecurityDeposits();
    localStorage.setItem(DEPOSITS_KEY, JSON.stringify(deposits));
  } else {
    try {
      deposits = JSON.parse(stored);
    } catch {
      deposits = getDefaultSecurityDeposits();
    }
  }

  return deposits.filter(d => d.organizationSlug === organizationSlug);
}

export function createSecurityDeposit(
  bookingId: string,
  confirmationNumber: string,
  organizationSlug: string,
  amount: number,
  currency: string = 'USD',
  stripePaymentMethodId?: string
): SecurityDeposit {
  const stored = localStorage.getItem(DEPOSITS_KEY);
  let deposits: SecurityDeposit[];

  try {
    deposits = stored ? JSON.parse(stored) : getDefaultSecurityDeposits();
  } catch {
    deposits = getDefaultSecurityDeposits();
  }

  const holdExpiresAt = new Date();
  holdExpiresAt.setDate(holdExpiresAt.getDate() + 7); // Default 7 days

  const newDeposit: SecurityDeposit = {
    id: `dep-${Date.now()}`,
    bookingId,
    confirmationNumber,
    organizationSlug,
    amount,
    currency,
    status: 'held',
    holdPlacedAt: new Date().toISOString(),
    holdExpiresAt: holdExpiresAt.toISOString(),
    stripePaymentMethodId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // Check if deposit already exists for this booking
  const existingIndex = deposits.findIndex(d => d.confirmationNumber === confirmationNumber);
  if (existingIndex >= 0) {
    deposits[existingIndex] = newDeposit;
  } else {
    deposits.push(newDeposit);
  }

  localStorage.setItem(DEPOSITS_KEY, JSON.stringify(deposits));
  return newDeposit;
}

export function releaseSecurityDeposit(
  confirmationNumber: string,
  releasedBy: string,
  releaseNotes?: string
): SecurityDeposit | null {
  const stored = localStorage.getItem(DEPOSITS_KEY);
  let deposits: SecurityDeposit[];

  try {
    deposits = stored ? JSON.parse(stored) : getDefaultSecurityDeposits();
  } catch {
    deposits = getDefaultSecurityDeposits();
  }

  const index = deposits.findIndex(d => d.confirmationNumber === confirmationNumber);
  if (index < 0) return null;

  const deposit = deposits[index];
  if (!deposit) return null;

  deposits[index] = {
    ...deposit,
    status: 'released',
    releasedAt: new Date().toISOString(),
    releasedBy,
    releaseNotes,
    guestNotifiedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  localStorage.setItem(DEPOSITS_KEY, JSON.stringify(deposits));
  return deposits[index] || null;
}

export function captureSecurityDeposit(
  confirmationNumber: string,
  capturedBy: string,
  capturedAmount: number,
  captureReason: string,
  damageDescription?: string,
  damagePhotos?: string[]
): SecurityDeposit | null {
  const stored = localStorage.getItem(DEPOSITS_KEY);
  let deposits: SecurityDeposit[];

  try {
    deposits = stored ? JSON.parse(stored) : getDefaultSecurityDeposits();
  } catch {
    deposits = getDefaultSecurityDeposits();
  }

  const index = deposits.findIndex(d => d.confirmationNumber === confirmationNumber);
  if (index < 0) return null;

  const deposit = deposits[index];
  if (!deposit) return null;

  const isPartial = capturedAmount < deposit.amount;

  deposits[index] = {
    ...deposit,
    status: isPartial ? 'partially_captured' : 'captured',
    capturedAt: new Date().toISOString(),
    capturedBy,
    capturedAmount,
    captureReason,
    damageDescription,
    damagePhotos,
    guestNotifiedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  localStorage.setItem(DEPOSITS_KEY, JSON.stringify(deposits));
  return deposits[index] || null;
}

// ============================================
// REPORTING
// ============================================

export interface DepositReport {
  totalDeposits: number;
  totalHeld: number;
  totalReleased: number;
  totalCaptured: number;
  heldAmount: number;
  releasedAmount: number;
  capturedAmount: number;
  pendingReview: number;
  averageDepositAmount: number;
  captureRate: number; // percentage
}

export function generateDepositReport(organizationSlug: string): DepositReport {
  const deposits = getAllSecurityDeposits(organizationSlug);

  const totalDeposits = deposits.length;
  const totalHeld = deposits.filter(d => d.status === 'held' || d.status === 'pending').length;
  const totalReleased = deposits.filter(d => d.status === 'released').length;
  const totalCaptured = deposits.filter(d => d.status === 'captured' || d.status === 'partially_captured').length;

  const heldAmount = deposits
    .filter(d => d.status === 'held' || d.status === 'pending')
    .reduce((sum, d) => sum + d.amount, 0);

  const releasedAmount = deposits
    .filter(d => d.status === 'released')
    .reduce((sum, d) => sum + d.amount, 0);

  const capturedAmount = deposits
    .filter(d => d.status === 'captured' || d.status === 'partially_captured')
    .reduce((sum, d) => sum + (d.capturedAmount || 0), 0);

  // Pending review: held deposits that are past checkout (mock logic)
  const pendingReview = deposits.filter(d => d.status === 'held').length;

  const averageDepositAmount = totalDeposits > 0
    ? deposits.reduce((sum, d) => sum + d.amount, 0) / totalDeposits
    : 0;

  const completedDeposits = totalReleased + totalCaptured;
  const captureRate = completedDeposits > 0
    ? (totalCaptured / completedDeposits) * 100
    : 0;

  return {
    totalDeposits,
    totalHeld,
    totalReleased,
    totalCaptured,
    heldAmount,
    releasedAmount,
    capturedAmount,
    pendingReview,
    averageDepositAmount,
    captureRate,
  };
}

// Get deposits by status
export function getDepositsByStatus(organizationSlug: string, status: DepositStatus): SecurityDeposit[] {
  return getAllSecurityDeposits(organizationSlug).filter(d => d.status === status);
}

// Get deposits pending review (held deposits after checkout)
export function getDepositsPendingReview(organizationSlug: string): SecurityDeposit[] {
  return getAllSecurityDeposits(organizationSlug).filter(d => d.status === 'held');
}

// Calculate deposit amount for a resource type
export function calculateDepositAmount(
  organizationSlug: string,
  resourceTypeId?: string
): number {
  const settings = getSecurityDepositSettings(organizationSlug);
  if (!settings || !settings.securityDepositsEnabled) {
    return 0;
  }

  if (resourceTypeId) {
    const resourceTypeDeposit = settings.depositsByResourceType.find(
      r => r.resourceTypeId === resourceTypeId
    );
    if (resourceTypeDeposit) {
      return resourceTypeDeposit.amount;
    }
  }

  return settings.defaultDepositAmount;
}

// Format deposit status for display
export function formatDepositStatus(status: DepositStatus): string {
  const statusLabels: Record<DepositStatus, string> = {
    pending: 'Pending',
    held: 'On Hold',
    released: 'Released',
    captured: 'Captured',
    partially_captured: 'Partially Captured',
    expired: 'Expired',
  };
  return statusLabels[status] || status;
}

// Get status color for UI
export function getDepositStatusColor(status: DepositStatus): string {
  const colors: Record<DepositStatus, string> = {
    pending: 'yellow',
    held: 'blue',
    released: 'green',
    captured: 'red',
    partially_captured: 'orange',
    expired: 'gray',
  };
  return colors[status] || 'gray';
}
