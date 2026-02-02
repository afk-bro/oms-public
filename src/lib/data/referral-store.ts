/**
 * Referral Program Store
 *
 * Manages referral tracking, rewards, and program configuration
 */

// Referral program configuration
export interface ReferralProgramSettings {
  enabled: boolean;
  referrerReward: ReferralReward; // Reward for the person who refers
  refereeReward: ReferralReward; // Welcome discount for the new guest
  minimumBookingAmount: number; // Min booking amount for referral to count
  requireCompletedStay: boolean; // Must stay complete before reward given
  expirationDays: number | null; // Referral code expiration (null = never)
  maxReferralsPerGuest: number | null; // null = unlimited
  showLeaderboard: boolean; // Show top referrers in guest portal
}

export interface ReferralReward {
  type: 'fixed' | 'percent' | 'points';
  value: number; // $ for fixed, % for percent, points for points
  maxValue: number | null; // Cap for percentage rewards
}

// Referral code assigned to a guest
export interface ReferralCode {
  id: string;
  code: string; // e.g., "JOHN25"
  guestEmail: string;
  organizationId: string;
  timesUsed: number;
  totalRewardsEarned: number;
  isActive: boolean;
  expiresAt: string | null;
  createdAt: string;
}

// Referral tracking record
export interface Referral {
  id: string;
  organizationId: string;
  referrerEmail: string; // The person who referred
  refereeEmail: string; // The new guest
  referralCodeUsed: string;
  bookingId: string;
  bookingAmount: number;
  status: 'pending' | 'qualified' | 'rewarded' | 'expired' | 'cancelled';
  referrerRewardAmount: number;
  refereeRewardAmount: number;
  referrerRewardApplied: boolean;
  refereeRewardApplied: boolean;
  qualifiedAt: string | null; // When the stay completed
  createdAt: string;
  updatedAt: string;
}

// Referral credit available for a guest
export interface ReferralCredit {
  id: string;
  guestEmail: string;
  organizationId: string;
  amount: number;
  source: 'referrer_reward' | 'referee_welcome';
  referralId: string;
  status: 'available' | 'applied' | 'expired';
  expiresAt: string | null;
  appliedToBookingId: string | null;
  createdAt: string;
  updatedAt: string;
}

const SETTINGS_KEY = 'oms_referral_settings';
const CODES_KEY = 'oms_referral_codes';
const REFERRALS_KEY = 'oms_referrals';
const CREDITS_KEY = 'oms_referral_credits';

// Default settings
function getDefaultSettings(): Record<string, ReferralProgramSettings> {
  return {
    'demo-campground': {
      enabled: true,
      referrerReward: {
        type: 'fixed',
        value: 25, // $25 credit
        maxValue: null,
      },
      refereeReward: {
        type: 'percent',
        value: 10, // 10% off first booking
        maxValue: 50, // max $50 discount
      },
      minimumBookingAmount: 100,
      requireCompletedStay: true,
      expirationDays: 365, // Codes expire after 1 year
      maxReferralsPerGuest: null, // Unlimited
      showLeaderboard: true,
    },
  };
}

// Default referral codes
function getDefaultCodes(): ReferralCode[] {
  return [
    {
      id: 'code-1',
      code: 'JOHN25',
      guestEmail: 'returning@example.com',
      organizationId: 'demo-campground',
      timesUsed: 3,
      totalRewardsEarned: 75,
      isActive: true,
      expiresAt: '2027-01-01T00:00:00Z',
      createdAt: '2025-06-15T10:00:00Z',
    },
    {
      id: 'code-2',
      code: 'VIPGUEST',
      guestEmail: 'vip@example.com',
      organizationId: 'demo-campground',
      timesUsed: 8,
      totalRewardsEarned: 200,
      isActive: true,
      expiresAt: null,
      createdAt: '2024-03-01T10:00:00Z',
    },
  ];
}

// Default referrals
function getDefaultReferrals(): Referral[] {
  return [
    {
      id: 'ref-1',
      organizationId: 'demo-campground',
      referrerEmail: 'returning@example.com',
      refereeEmail: 'newguest1@example.com',
      referralCodeUsed: 'JOHN25',
      bookingId: 'booking-ref-1',
      bookingAmount: 250,
      status: 'rewarded',
      referrerRewardAmount: 25,
      refereeRewardAmount: 25,
      referrerRewardApplied: true,
      refereeRewardApplied: true,
      qualifiedAt: '2025-08-10T14:00:00Z',
      createdAt: '2025-08-01T09:00:00Z',
      updatedAt: '2025-08-10T14:00:00Z',
    },
    {
      id: 'ref-2',
      organizationId: 'demo-campground',
      referrerEmail: 'returning@example.com',
      refereeEmail: 'newguest2@example.com',
      referralCodeUsed: 'JOHN25',
      bookingId: 'booking-ref-2',
      bookingAmount: 180,
      status: 'rewarded',
      referrerRewardAmount: 25,
      refereeRewardAmount: 18,
      referrerRewardApplied: true,
      refereeRewardApplied: true,
      qualifiedAt: '2025-09-20T14:00:00Z',
      createdAt: '2025-09-15T11:00:00Z',
      updatedAt: '2025-09-20T14:00:00Z',
    },
    {
      id: 'ref-3',
      organizationId: 'demo-campground',
      referrerEmail: 'vip@example.com',
      refereeEmail: 'friend@example.com',
      referralCodeUsed: 'VIPGUEST',
      bookingId: 'booking-ref-3',
      bookingAmount: 320,
      status: 'pending',
      referrerRewardAmount: 25,
      refereeRewardAmount: 32,
      referrerRewardApplied: false,
      refereeRewardApplied: true,
      qualifiedAt: null,
      createdAt: '2025-12-28T10:00:00Z',
      updatedAt: '2025-12-28T10:00:00Z',
    },
  ];
}

// Default credits
function getDefaultCredits(): ReferralCredit[] {
  return [
    {
      id: 'credit-1',
      guestEmail: 'returning@example.com',
      organizationId: 'demo-campground',
      amount: 25,
      source: 'referrer_reward',
      referralId: 'ref-1',
      status: 'applied',
      expiresAt: '2026-08-10T14:00:00Z',
      appliedToBookingId: 'booking-guest-3',
      createdAt: '2025-08-10T14:00:00Z',
      updatedAt: '2025-11-15T09:00:00Z',
    },
    {
      id: 'credit-2',
      guestEmail: 'returning@example.com',
      organizationId: 'demo-campground',
      amount: 25,
      source: 'referrer_reward',
      referralId: 'ref-2',
      status: 'available',
      expiresAt: '2026-09-20T14:00:00Z',
      appliedToBookingId: null,
      createdAt: '2025-09-20T14:00:00Z',
      updatedAt: '2025-09-20T14:00:00Z',
    },
  ];
}

// Get settings from localStorage or defaults
export function getReferralSettings(organizationId: string): ReferralProgramSettings {
  if (typeof window === 'undefined') {
    const defaults = getDefaultSettings();
    return defaults[organizationId] || {
      enabled: false,
      referrerReward: { type: 'fixed', value: 25, maxValue: null },
      refereeReward: { type: 'percent', value: 10, maxValue: 50 },
      minimumBookingAmount: 100,
      requireCompletedStay: true,
      expirationDays: 365,
      maxReferralsPerGuest: null,
      showLeaderboard: true,
    };
  }

  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed[organizationId] || getDefaultSettings()[organizationId];
    }
  } catch {
    // Ignore
  }

  const defaults = getDefaultSettings();
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(defaults));
  return defaults[organizationId] || defaults['demo-campground'] as ReferralProgramSettings;
}

// Save settings
export function saveReferralSettings(organizationId: string, settings: ReferralProgramSettings): void {
  if (typeof window === 'undefined') return;

  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    const allSettings = stored ? JSON.parse(stored) : getDefaultSettings();
    allSettings[organizationId] = settings;
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(allSettings));
  } catch {
    // Ignore
  }
}

// Get all referral codes
function getCodes(): ReferralCode[] {
  if (typeof window === 'undefined') return getDefaultCodes();

  try {
    const stored = localStorage.getItem(CODES_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {
    // Ignore
  }

  const defaults = getDefaultCodes();
  localStorage.setItem(CODES_KEY, JSON.stringify(defaults));
  return defaults;
}

// Save codes
function saveCodes(codes: ReferralCode[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CODES_KEY, JSON.stringify(codes));
  } catch {
    // Ignore
  }
}

// Get referral code for a guest
export function getReferralCode(guestEmail: string, organizationId: string): ReferralCode | null {
  const codes = getCodes();
  return codes.find(c =>
    c.guestEmail.toLowerCase() === guestEmail.toLowerCase() &&
    c.organizationId === organizationId &&
    c.isActive
  ) || null;
}

// Generate a unique referral code string
function generateCodeString(guestEmail: string): string {
  const prefix = guestEmail.split('@')[0]?.substring(0, 6).toUpperCase() || 'REF';
  const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}${suffix}`;
}

// Create a referral code for a guest
export function createReferralCode(guestEmail: string, organizationId: string): ReferralCode {
  const codes = getCodes();
  const settings = getReferralSettings(organizationId);

  // Check for existing code
  const existing = codes.find(c =>
    c.guestEmail.toLowerCase() === guestEmail.toLowerCase() &&
    c.organizationId === organizationId
  );

  if (existing && existing.isActive) {
    return existing;
  }

  // Generate unique code
  let codeString = generateCodeString(guestEmail);
  while (codes.some(c => c.code === codeString)) {
    codeString = generateCodeString(guestEmail);
  }

  const now = new Date();
  const expiresAt = settings.expirationDays
    ? new Date(now.getTime() + settings.expirationDays * 24 * 60 * 60 * 1000).toISOString()
    : null;

  const newCode: ReferralCode = {
    id: `code-${Date.now()}`,
    code: codeString,
    guestEmail,
    organizationId,
    timesUsed: 0,
    totalRewardsEarned: 0,
    isActive: true,
    expiresAt,
    createdAt: now.toISOString(),
  };

  codes.push(newCode);
  saveCodes(codes);
  return newCode;
}

// Validate a referral code
export function validateReferralCode(
  code: string,
  organizationId: string,
  refereeEmail: string
): { valid: boolean; referralCode?: ReferralCode; error?: string } {
  const codes = getCodes();
  const referralCode = codes.find(c =>
    c.code.toUpperCase() === code.toUpperCase() &&
    c.organizationId === organizationId
  );

  if (!referralCode) {
    return { valid: false, error: 'Invalid referral code' };
  }

  if (!referralCode.isActive) {
    return { valid: false, error: 'This referral code is no longer active' };
  }

  if (referralCode.expiresAt && new Date(referralCode.expiresAt) < new Date()) {
    return { valid: false, error: 'This referral code has expired' };
  }

  // Can't refer yourself
  if (referralCode.guestEmail.toLowerCase() === refereeEmail.toLowerCase()) {
    return { valid: false, error: 'You cannot use your own referral code' };
  }

  // Check if this email was already referred
  const referrals = getReferrals();
  const alreadyReferred = referrals.some(r =>
    r.refereeEmail.toLowerCase() === refereeEmail.toLowerCase() &&
    r.organizationId === organizationId
  );

  if (alreadyReferred) {
    return { valid: false, error: 'This email has already been referred' };
  }

  // Check max referrals
  const settings = getReferralSettings(organizationId);
  if (settings.maxReferralsPerGuest !== null) {
    if (referralCode.timesUsed >= settings.maxReferralsPerGuest) {
      return { valid: false, error: 'This referral code has reached its maximum uses' };
    }
  }

  return { valid: true, referralCode };
}

// Get all referrals
function getReferrals(): Referral[] {
  if (typeof window === 'undefined') return getDefaultReferrals();

  try {
    const stored = localStorage.getItem(REFERRALS_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {
    // Ignore
  }

  const defaults = getDefaultReferrals();
  localStorage.setItem(REFERRALS_KEY, JSON.stringify(defaults));
  return defaults;
}

// Save referrals
function saveReferrals(referrals: Referral[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(REFERRALS_KEY, JSON.stringify(referrals));
  } catch {
    // Ignore
  }
}

// Calculate referee discount
export function calculateRefereeDiscount(
  organizationId: string,
  bookingAmount: number
): number {
  const settings = getReferralSettings(organizationId);
  const reward = settings.refereeReward;

  let discount = 0;
  if (reward.type === 'fixed') {
    discount = reward.value;
  } else if (reward.type === 'percent') {
    discount = (bookingAmount * reward.value) / 100;
    if (reward.maxValue !== null) {
      discount = Math.min(discount, reward.maxValue);
    }
  }

  return Math.round(discount * 100) / 100;
}

// Create a referral when a new guest uses a code
export function createReferral(
  organizationId: string,
  referralCode: ReferralCode,
  refereeEmail: string,
  bookingId: string,
  bookingAmount: number
): Referral {
  const referrals = getReferrals();
  const codes = getCodes();
  const settings = getReferralSettings(organizationId);

  // Calculate rewards
  let referrerReward = 0;
  if (settings.referrerReward.type === 'fixed') {
    referrerReward = settings.referrerReward.value;
  } else if (settings.referrerReward.type === 'percent') {
    referrerReward = (bookingAmount * settings.referrerReward.value) / 100;
    if (settings.referrerReward.maxValue !== null) {
      referrerReward = Math.min(referrerReward, settings.referrerReward.maxValue);
    }
  }

  const refereeReward = calculateRefereeDiscount(organizationId, bookingAmount);

  const now = new Date().toISOString();
  const referral: Referral = {
    id: `ref-${Date.now()}`,
    organizationId,
    referrerEmail: referralCode.guestEmail,
    refereeEmail,
    referralCodeUsed: referralCode.code,
    bookingId,
    bookingAmount,
    status: settings.requireCompletedStay ? 'pending' : 'qualified',
    referrerRewardAmount: referrerReward,
    refereeRewardAmount: refereeReward,
    referrerRewardApplied: false,
    refereeRewardApplied: true, // Applied at checkout
    qualifiedAt: settings.requireCompletedStay ? null : now,
    createdAt: now,
    updatedAt: now,
  };

  referrals.push(referral);
  saveReferrals(referrals);

  // Update code usage
  const codeIndex = codes.findIndex(c => c.id === referralCode.id);
  if (codeIndex >= 0) {
    codes[codeIndex]!.timesUsed += 1;
    saveCodes(codes);
  }

  // If not requiring completed stay, create credit immediately
  if (!settings.requireCompletedStay) {
    createReferralCredit(
      referralCode.guestEmail,
      organizationId,
      referrerReward,
      'referrer_reward',
      referral.id
    );
  }

  return referral;
}

// Get all credits
function getCredits(): ReferralCredit[] {
  if (typeof window === 'undefined') return getDefaultCredits();

  try {
    const stored = localStorage.getItem(CREDITS_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {
    // Ignore
  }

  const defaults = getDefaultCredits();
  localStorage.setItem(CREDITS_KEY, JSON.stringify(defaults));
  return defaults;
}

// Save credits
function saveCredits(credits: ReferralCredit[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CREDITS_KEY, JSON.stringify(credits));
  } catch {
    // Ignore
  }
}

// Create a referral credit
export function createReferralCredit(
  guestEmail: string,
  organizationId: string,
  amount: number,
  source: 'referrer_reward' | 'referee_welcome',
  referralId: string
): ReferralCredit {
  const credits = getCredits();
  const now = new Date();

  // Credits expire in 1 year
  const expiresAt = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString();

  const credit: ReferralCredit = {
    id: `credit-${Date.now()}`,
    guestEmail,
    organizationId,
    amount,
    source,
    referralId,
    status: 'available',
    expiresAt,
    appliedToBookingId: null,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };

  credits.push(credit);
  saveCredits(credits);

  // Update code rewards earned
  const codes = getCodes();
  const referrals = getReferrals();
  const referral = referrals.find(r => r.id === referralId);
  if (referral && source === 'referrer_reward') {
    const code = codes.find(c => c.code === referral.referralCodeUsed);
    if (code) {
      const codeIndex = codes.findIndex(c => c.id === code.id);
      if (codeIndex >= 0) {
        codes[codeIndex]!.totalRewardsEarned += amount;
        saveCodes(codes);
      }
    }
  }

  return credit;
}

// Get available credits for a guest
export function getAvailableCredits(guestEmail: string, organizationId: string): ReferralCredit[] {
  const credits = getCredits();
  const now = new Date();

  return credits.filter(c =>
    c.guestEmail.toLowerCase() === guestEmail.toLowerCase() &&
    c.organizationId === organizationId &&
    c.status === 'available' &&
    (!c.expiresAt || new Date(c.expiresAt) > now)
  );
}

// Get total available credit amount
export function getTotalAvailableCredit(guestEmail: string, organizationId: string): number {
  const credits = getAvailableCredits(guestEmail, organizationId);
  return credits.reduce((sum, c) => sum + c.amount, 0);
}

// Apply credit to a booking
export function applyReferralCredit(
  guestEmail: string,
  organizationId: string,
  bookingId: string,
  amountToApply: number
): { success: boolean; appliedAmount: number; error?: string } {
  const availableCredits = getAvailableCredits(guestEmail, organizationId);
  const totalAvailable = availableCredits.reduce((sum, c) => sum + c.amount, 0);

  if (totalAvailable < amountToApply) {
    return { success: false, appliedAmount: 0, error: 'Insufficient referral credits' };
  }

  const credits = getCredits();
  let remaining = amountToApply;
  const now = new Date().toISOString();

  for (const credit of availableCredits) {
    if (remaining <= 0) break;

    const creditIndex = credits.findIndex(c => c.id === credit.id);
    if (creditIndex >= 0 && credits[creditIndex]) {
      if (credit.amount <= remaining) {
        // Use entire credit
        credits[creditIndex]!.status = 'applied';
        credits[creditIndex]!.appliedToBookingId = bookingId;
        credits[creditIndex]!.updatedAt = now;
        remaining -= credit.amount;
      } else {
        // Partial use - split credit
        const usedAmount = remaining;
        credits[creditIndex]!.amount -= usedAmount;
        credits[creditIndex]!.updatedAt = now;

        // Create new credit for the used portion
        credits.push({
          id: `credit-${Date.now()}-used`,
          guestEmail,
          organizationId,
          amount: usedAmount,
          source: credit.source,
          referralId: credit.referralId,
          status: 'applied',
          expiresAt: credit.expiresAt,
          appliedToBookingId: bookingId,
          createdAt: credit.createdAt,
          updatedAt: now,
        });

        remaining = 0;
      }
    }
  }

  saveCredits(credits);
  return { success: true, appliedAmount: amountToApply };
}

// Mark referral as qualified (after stay completed)
export function qualifyReferral(referralId: string): void {
  const referrals = getReferrals();
  const referralIndex = referrals.findIndex(r => r.id === referralId);

  if (referralIndex >= 0 && referrals[referralIndex]) {
    const referral = referrals[referralIndex]!;
    if (referral.status === 'pending') {
      referral.status = 'qualified';
      referral.qualifiedAt = new Date().toISOString();
      referral.updatedAt = new Date().toISOString();
      saveReferrals(referrals);

      // Create credit for referrer
      createReferralCredit(
        referral.referrerEmail,
        referral.organizationId,
        referral.referrerRewardAmount,
        'referrer_reward',
        referral.id
      );

      // Mark as rewarded
      referral.status = 'rewarded';
      referral.referrerRewardApplied = true;
      saveReferrals(referrals);
    }
  }
}

// Get referrals for a guest (as referrer)
export function getReferralsAsReferrer(guestEmail: string, organizationId: string): Referral[] {
  const referrals = getReferrals();
  return referrals.filter(r =>
    r.referrerEmail.toLowerCase() === guestEmail.toLowerCase() &&
    r.organizationId === organizationId
  );
}

// Get referrals for organization
export function getReferralsForOrg(organizationId: string): Referral[] {
  const referrals = getReferrals();
  return referrals.filter(r => r.organizationId === organizationId);
}

// Referral statistics for reports
export interface ReferralStats {
  totalReferrals: number;
  pendingReferrals: number;
  qualifiedReferrals: number;
  rewardedReferrals: number;
  completedReferrals: number; // qualified + rewarded
  totalReferrerRewards: number;
  totalRefereeDiscounts: number;
  totalBookingValue: number;
  averageBookingValue: number;
  totalCreditsAwarded: number; // total credits given to referrers
  pendingCredits: number; // credits for qualified but not yet rewarded
  revenueFromReferrals: number; // booking value from referral bookings
  topReferrers: Array<{ email: string; referrals: number; earned: number }>;
  recentReferrals: Referral[];
  conversionRate: number; // % of pending that become rewarded
}

export function getReferralStats(organizationId: string): ReferralStats {
  const referrals = getReferralsForOrg(organizationId);

  const pending = referrals.filter(r => r.status === 'pending');
  const qualified = referrals.filter(r => r.status === 'qualified');
  const rewarded = referrals.filter(r => r.status === 'rewarded');

  const totalReferrerRewards = rewarded.reduce((sum, r) => sum + r.referrerRewardAmount, 0);
  const totalRefereeDiscounts = referrals.reduce((sum, r) => sum + r.refereeRewardAmount, 0);
  const totalBookingValue = referrals.reduce((sum, r) => sum + r.bookingAmount, 0);

  // Top referrers
  const referrerMap = new Map<string, { referrals: number; earned: number }>();
  for (const ref of referrals) {
    const existing = referrerMap.get(ref.referrerEmail) || { referrals: 0, earned: 0 };
    existing.referrals += 1;
    if (ref.status === 'rewarded') {
      existing.earned += ref.referrerRewardAmount;
    }
    referrerMap.set(ref.referrerEmail, existing);
  }

  const topReferrers = Array.from(referrerMap.entries())
    .map(([email, data]) => ({ email, ...data }))
    .sort((a, b) => b.referrals - a.referrals)
    .slice(0, 10);

  // Recent referrals
  const recentReferrals = [...referrals]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 10);

  // Conversion rate
  const totalCompleted = qualified.length + rewarded.length;
  const totalWithPending = pending.length + totalCompleted;
  const conversionRate = totalWithPending > 0 ? (totalCompleted / totalWithPending) * 100 : 0;

  // Calculate pending credits (qualified referrers waiting for reward)
  const pendingCredits = qualified.reduce((sum, r) => sum + r.referrerRewardAmount, 0);

  // Revenue from completed referral bookings
  const completedBookings = [...qualified, ...rewarded];
  const revenueFromReferrals = completedBookings.reduce((sum, r) => sum + r.bookingAmount, 0);

  return {
    totalReferrals: referrals.length,
    pendingReferrals: pending.length,
    qualifiedReferrals: qualified.length,
    rewardedReferrals: rewarded.length,
    completedReferrals: totalCompleted,
    totalReferrerRewards,
    totalRefereeDiscounts,
    totalBookingValue,
    averageBookingValue: referrals.length > 0 ? totalBookingValue / referrals.length : 0,
    totalCreditsAwarded: totalReferrerRewards,
    pendingCredits,
    revenueFromReferrals,
    topReferrers,
    recentReferrals,
    conversionRate,
  };
}

// Get codes for organization (for admin)
export function getCodesForOrg(organizationId: string): ReferralCode[] {
  const codes = getCodes();
  return codes.filter(c => c.organizationId === organizationId);
}

// Format currency
export function formatReferralReward(reward: ReferralReward): string {
  if (reward.type === 'fixed') {
    return `$${reward.value}`;
  } else if (reward.type === 'percent') {
    return `${reward.value}%${reward.maxValue ? ` (max $${reward.maxValue})` : ''}`;
  } else if (reward.type === 'points') {
    return `${reward.value} points`;
  }
  return '';
}
