/**
 * Loyalty Program Store
 *
 * Manages loyalty points, redemptions, and program configuration
 */

// Loyalty program configuration
export interface LoyaltyProgramSettings {
  enabled: boolean;
  pointsPerDollar: number; // How many points earned per $1 spent
  redemptionRate: number; // How many points = $1 discount (e.g., 100 points = $1)
  minimumRedemption: number; // Minimum points to redeem
  maximumRedemption: number | null; // Maximum points per transaction (null = no limit)
  pointsExpirationMonths: number | null; // null = never expire
  bonusPromotions: BonusPromotion[];
  tierSystem: LoyaltyTier[];
  welcomeBonus: number; // Points for new signups
  birthdayBonus: number; // Bonus points on birthday
  reviewBonus: number; // Points for leaving a review
}

export interface BonusPromotion {
  id: string;
  name: string;
  multiplier: number; // 2 = double points, 3 = triple points
  daysOfWeek: number[] | null; // 0=Sunday, 1=Monday, etc. null = all days
  startDate: string | null; // ISO date or null
  endDate: string | null;
  applicableResourceTypes: string[] | null; // null = all types
  isActive: boolean;
}

export interface LoyaltyTier {
  id: string;
  name: string;
  minPoints: number; // Lifetime points to reach this tier
  pointsMultiplier: number; // e.g., 1.5 = 50% more points
  perks: string[];
  color: string;
  icon: string;
}

// Guest loyalty account
export interface LoyaltyAccount {
  id: string;
  guestEmail: string;
  organizationId: string;
  currentPoints: number;
  lifetimePoints: number;
  currentTierId: string;
  pointsHistory: PointsTransaction[];
  createdAt: string;
  updatedAt: string;
}

export interface PointsTransaction {
  id: string;
  type: 'earned' | 'redeemed' | 'expired' | 'bonus' | 'adjustment';
  points: number; // positive for earned, negative for redeemed/expired
  description: string;
  bookingId: string | null;
  createdAt: string;
}

// Redemption record
export interface PointsRedemption {
  id: string;
  loyaltyAccountId: string;
  guestEmail: string;
  organizationId: string;
  pointsRedeemed: number;
  dollarValue: number;
  bookingId: string;
  status: 'pending' | 'applied' | 'refunded';
  createdAt: string;
}

const SETTINGS_KEY = 'oms_loyalty_settings';
const ACCOUNTS_KEY = 'oms_loyalty_accounts';
const REDEMPTIONS_KEY = 'oms_loyalty_redemptions';

// Default settings
function getDefaultSettings(): Record<string, LoyaltyProgramSettings> {
  return {
    'demo-campground': {
      enabled: true,
      pointsPerDollar: 10, // 10 points per $1 spent
      redemptionRate: 100, // 100 points = $1
      minimumRedemption: 500, // Min 500 points ($5)
      maximumRedemption: null,
      pointsExpirationMonths: 24, // Points expire after 2 years
      welcomeBonus: 500, // 500 points for new members
      birthdayBonus: 200, // 200 points on birthday
      reviewBonus: 100, // 100 points per review
      bonusPromotions: [
        {
          id: 'bonus-1',
          name: 'Weekday Double Points',
          multiplier: 2,
          daysOfWeek: [1, 2, 3, 4], // Mon-Thu
          startDate: null,
          endDate: null,
          applicableResourceTypes: null,
          isActive: true,
        },
        {
          id: 'bonus-2',
          name: 'Summer Triple Points',
          multiplier: 3,
          daysOfWeek: null,
          startDate: '2026-06-01',
          endDate: '2026-08-31',
          applicableResourceTypes: null,
          isActive: true,
        },
      ],
      tierSystem: [
        {
          id: 'tier-bronze',
          name: 'Explorer',
          minPoints: 0,
          pointsMultiplier: 1,
          perks: ['Standard points earning', 'Member-only offers'],
          color: '#CD7F32',
          icon: 'Compass',
        },
        {
          id: 'tier-silver',
          name: 'Adventurer',
          minPoints: 5000,
          pointsMultiplier: 1.25,
          perks: ['25% bonus points', 'Early booking access', 'Free early check-in (when available)'],
          color: '#C0C0C0',
          icon: 'Mountain',
        },
        {
          id: 'tier-gold',
          name: 'Trailblazer',
          minPoints: 15000,
          pointsMultiplier: 1.5,
          perks: ['50% bonus points', 'Priority resource selection', 'Free late checkout', 'Complimentary firewood'],
          color: '#FFD700',
          icon: 'Award',
        },
        {
          id: 'tier-platinum',
          name: 'Ranger Elite',
          minPoints: 50000,
          pointsMultiplier: 2,
          perks: ['Double points', 'Best site guarantee', 'Exclusive upgrades', 'Personal concierge', 'Annual gift'],
          color: '#E5E4E2',
          icon: 'Crown',
        },
      ],
    },
  };
}

// Default loyalty accounts
function getDefaultAccounts(): LoyaltyAccount[] {
  return [
    {
      id: 'loyalty-1',
      guestEmail: 'returning@example.com',
      organizationId: 'demo-campground',
      currentPoints: 3250,
      lifetimePoints: 7500,
      currentTierId: 'tier-silver',
      pointsHistory: [
        {
          id: 'pt-1',
          type: 'bonus',
          points: 500,
          description: 'Welcome bonus for joining loyalty program',
          bookingId: null,
          createdAt: '2025-06-15T10:00:00Z',
        },
        {
          id: 'pt-2',
          type: 'earned',
          points: 1500,
          description: 'Booking BK-2025-100001 ($150 x 10 pts)',
          bookingId: 'booking-guest-1',
          createdAt: '2025-07-04T11:00:00Z',
        },
        {
          id: 'pt-3',
          type: 'earned',
          points: 4500,
          description: 'Booking BK-2025-100002 ($450 x 10 pts)',
          bookingId: 'booking-guest-2',
          createdAt: '2025-09-18T11:00:00Z',
        },
        {
          id: 'pt-4',
          type: 'bonus',
          points: 100,
          description: 'Review bonus for leaving 5-star review',
          bookingId: null,
          createdAt: '2025-09-20T15:00:00Z',
        },
        {
          id: 'pt-5',
          type: 'redeemed',
          points: -2500,
          description: 'Redeemed for $25 discount on booking',
          bookingId: 'booking-guest-3',
          createdAt: '2025-11-15T09:00:00Z',
        },
        {
          id: 'pt-6',
          type: 'earned',
          points: 1150,
          description: 'Booking discount order ($115 x 10 pts)',
          bookingId: 'booking-guest-3',
          createdAt: '2025-11-18T11:00:00Z',
        },
      ],
      createdAt: '2025-06-15T10:00:00Z',
      updatedAt: '2025-11-18T11:00:00Z',
    },
    {
      id: 'loyalty-2',
      guestEmail: 'vip@example.com',
      organizationId: 'demo-campground',
      currentPoints: 52000,
      lifetimePoints: 75000,
      currentTierId: 'tier-platinum',
      pointsHistory: [
        {
          id: 'pt-v1',
          type: 'bonus',
          points: 500,
          description: 'Welcome bonus',
          bookingId: null,
          createdAt: '2024-01-10T10:00:00Z',
        },
        {
          id: 'pt-v2',
          type: 'earned',
          points: 74500,
          description: 'Multiple bookings over 2 years',
          bookingId: null,
          createdAt: '2025-12-01T10:00:00Z',
        },
        {
          id: 'pt-v3',
          type: 'redeemed',
          points: -23000,
          description: 'Various redemptions',
          bookingId: null,
          createdAt: '2025-12-15T10:00:00Z',
        },
      ],
      createdAt: '2024-01-10T10:00:00Z',
      updatedAt: '2025-12-15T10:00:00Z',
    },
  ];
}

// Default redemptions
function getDefaultRedemptions(): PointsRedemption[] {
  return [
    {
      id: 'redemption-1',
      loyaltyAccountId: 'loyalty-1',
      guestEmail: 'returning@example.com',
      organizationId: 'demo-campground',
      pointsRedeemed: 2500,
      dollarValue: 25,
      bookingId: 'booking-guest-3',
      status: 'applied',
      createdAt: '2025-11-15T09:00:00Z',
    },
  ];
}

// Get settings from localStorage or defaults
export function getLoyaltySettings(organizationId: string): LoyaltyProgramSettings {
  if (typeof window === 'undefined') {
    const defaults = getDefaultSettings();
    return defaults[organizationId] || {
      enabled: false,
      pointsPerDollar: 10,
      redemptionRate: 100,
      minimumRedemption: 500,
      maximumRedemption: null,
      pointsExpirationMonths: null,
      welcomeBonus: 0,
      birthdayBonus: 0,
      reviewBonus: 0,
      bonusPromotions: [],
      tierSystem: [],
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
  return defaults[organizationId] || defaults['demo-campground'] as LoyaltyProgramSettings;
}

// Save settings
export function saveLoyaltySettings(organizationId: string, settings: LoyaltyProgramSettings): void {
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

// Get all loyalty accounts
function getAccounts(): LoyaltyAccount[] {
  if (typeof window === 'undefined') return getDefaultAccounts();

  try {
    const stored = localStorage.getItem(ACCOUNTS_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {
    // Ignore
  }

  const defaults = getDefaultAccounts();
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(defaults));
  return defaults;
}

// Save accounts
function saveAccounts(accounts: LoyaltyAccount[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore
  }
}

// Get loyalty account for a guest
export function getLoyaltyAccount(guestEmail: string, organizationId: string): LoyaltyAccount | null {
  const accounts = getAccounts();
  return accounts.find(a =>
    a.guestEmail.toLowerCase() === guestEmail.toLowerCase() &&
    a.organizationId === organizationId
  ) || null;
}

// Create a new loyalty account
export function createLoyaltyAccount(guestEmail: string, organizationId: string): LoyaltyAccount {
  const accounts = getAccounts();
  const settings = getLoyaltySettings(organizationId);

  const existing = accounts.find(a =>
    a.guestEmail.toLowerCase() === guestEmail.toLowerCase() &&
    a.organizationId === organizationId
  );

  if (existing) {
    return existing;
  }

  const now = new Date().toISOString();
  const newAccount: LoyaltyAccount = {
    id: `loyalty-${Date.now()}`,
    guestEmail,
    organizationId,
    currentPoints: settings.welcomeBonus,
    lifetimePoints: settings.welcomeBonus,
    currentTierId: settings.tierSystem[0]?.id || 'tier-bronze',
    pointsHistory: settings.welcomeBonus > 0 ? [
      {
        id: `pt-${Date.now()}`,
        type: 'bonus',
        points: settings.welcomeBonus,
        description: 'Welcome bonus for joining loyalty program',
        bookingId: null,
        createdAt: now,
      },
    ] : [],
    createdAt: now,
    updatedAt: now,
  };

  accounts.push(newAccount);
  saveAccounts(accounts);
  return newAccount;
}

// Award points to a guest
export function awardPoints(
  guestEmail: string,
  organizationId: string,
  amount: number,
  type: 'earned' | 'bonus' | 'adjustment',
  description: string,
  bookingId: string | null = null
): LoyaltyAccount {
  let account = getLoyaltyAccount(guestEmail, organizationId);
  if (!account) {
    account = createLoyaltyAccount(guestEmail, organizationId);
  }

  const accounts = getAccounts();
  const accountIndex = accounts.findIndex(a => a.id === account!.id);

  const transaction: PointsTransaction = {
    id: `pt-${Date.now()}`,
    type,
    points: amount,
    description,
    bookingId,
    createdAt: new Date().toISOString(),
  };

  account.currentPoints += amount;
  account.lifetimePoints += amount;
  account.pointsHistory.push(transaction);
  account.updatedAt = new Date().toISOString();

  // Update tier based on lifetime points
  const settings = getLoyaltySettings(organizationId);
  const newTier = settings.tierSystem
    .filter(t => account!.lifetimePoints >= t.minPoints)
    .sort((a, b) => b.minPoints - a.minPoints)[0];
  if (newTier) {
    account.currentTierId = newTier.id;
  }

  accounts[accountIndex] = account;
  saveAccounts(accounts);
  return account;
}

// Redeem points
export function redeemPoints(
  guestEmail: string,
  organizationId: string,
  pointsToRedeem: number,
  bookingId: string
): { success: boolean; dollarValue: number; error?: string } {
  const account = getLoyaltyAccount(guestEmail, organizationId);
  if (!account) {
    return { success: false, dollarValue: 0, error: 'No loyalty account found' };
  }

  const settings = getLoyaltySettings(organizationId);

  if (!settings.enabled) {
    return { success: false, dollarValue: 0, error: 'Loyalty program is not enabled' };
  }

  if (pointsToRedeem < settings.minimumRedemption) {
    return { success: false, dollarValue: 0, error: `Minimum ${settings.minimumRedemption} points required` };
  }

  if (settings.maximumRedemption && pointsToRedeem > settings.maximumRedemption) {
    return { success: false, dollarValue: 0, error: `Maximum ${settings.maximumRedemption} points per redemption` };
  }

  if (account.currentPoints < pointsToRedeem) {
    return { success: false, dollarValue: 0, error: 'Insufficient points balance' };
  }

  const dollarValue = pointsToRedeem / settings.redemptionRate;

  // Update account
  const accounts = getAccounts();
  const accountIndex = accounts.findIndex(a => a.id === account.id);

  const transaction: PointsTransaction = {
    id: `pt-${Date.now()}`,
    type: 'redeemed',
    points: -pointsToRedeem,
    description: `Redeemed for $${dollarValue.toFixed(2)} discount on booking`,
    bookingId,
    createdAt: new Date().toISOString(),
  };

  account.currentPoints -= pointsToRedeem;
  account.pointsHistory.push(transaction);
  account.updatedAt = new Date().toISOString();

  accounts[accountIndex] = account;
  saveAccounts(accounts);

  // Record redemption
  const redemptions = getRedemptions();
  redemptions.push({
    id: `redemption-${Date.now()}`,
    loyaltyAccountId: account.id,
    guestEmail,
    organizationId,
    pointsRedeemed: pointsToRedeem,
    dollarValue,
    bookingId,
    status: 'applied',
    createdAt: new Date().toISOString(),
  });
  saveRedemptions(redemptions);

  return { success: true, dollarValue };
}

// Get redemptions
function getRedemptions(): PointsRedemption[] {
  if (typeof window === 'undefined') return getDefaultRedemptions();

  try {
    const stored = localStorage.getItem(REDEMPTIONS_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {
    // Ignore
  }

  const defaults = getDefaultRedemptions();
  localStorage.setItem(REDEMPTIONS_KEY, JSON.stringify(defaults));
  return defaults;
}

// Save redemptions
function saveRedemptions(redemptions: PointsRedemption[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(REDEMPTIONS_KEY, JSON.stringify(redemptions));
  } catch {
    // Ignore
  }
}

// Calculate points for a booking amount
export function calculatePointsEarned(
  amount: number,
  organizationId: string,
  bookingDate: Date = new Date(),
  resourceTypeId?: string,
  guestEmail?: string
): number {
  const settings = getLoyaltySettings(organizationId);
  if (!settings.enabled) return 0;

  let basePoints = Math.floor(amount * settings.pointsPerDollar);
  let multiplier = 1;

  // Check for active bonus promotions
  const dayOfWeek = bookingDate.getDay();
  const dateStr = bookingDate.toISOString().split('T')[0] || '';

  for (const promo of settings.bonusPromotions) {
    if (!promo.isActive) continue;

    // Check day of week
    if (promo.daysOfWeek && !promo.daysOfWeek.includes(dayOfWeek)) continue;

    // Check date range
    if (promo.startDate && dateStr < promo.startDate) continue;
    if (promo.endDate && dateStr > promo.endDate) continue;

    // Check resource type
    if (promo.applicableResourceTypes && resourceTypeId &&
        !promo.applicableResourceTypes.includes(resourceTypeId)) continue;

    // Apply multiplier (use highest)
    multiplier = Math.max(multiplier, promo.multiplier);
  }

  // Check tier multiplier for returning guest
  if (guestEmail) {
    const account = getLoyaltyAccount(guestEmail, organizationId);
    if (account) {
      const tier = settings.tierSystem.find(t => t.id === account.currentTierId);
      if (tier) {
        multiplier *= tier.pointsMultiplier;
      }
    }
  }

  return Math.floor(basePoints * multiplier);
}

// Get tier by ID
export function getTierById(organizationId: string, tierId: string): LoyaltyTier | null {
  const settings = getLoyaltySettings(organizationId);
  return settings.tierSystem.find(t => t.id === tierId) || null;
}

// Get all loyalty accounts for an organization (for reports)
export function getLoyaltyAccountsForOrg(organizationId: string): LoyaltyAccount[] {
  const accounts = getAccounts();
  return accounts.filter(a => a.organizationId === organizationId);
}

// Get all redemptions for an organization (for reports)
export function getRedemptionsForOrg(organizationId: string): PointsRedemption[] {
  const redemptions = getRedemptions();
  return redemptions.filter(r => r.organizationId === organizationId);
}

// Loyalty program statistics for reports
export interface LoyaltyStats {
  totalMembers: number;
  totalPointsAwarded: number;
  totalPointsRedeemed: number;
  totalPointsOutstanding: number;
  redemptionRate: number; // percentage of points redeemed vs awarded
  avgPointsPerMember: number;
  membersByTier: Record<string, number>;
  recentActivity: PointsTransaction[];
  topEarners: Array<{ email: string; points: number; tier: string }>;
}

export function getLoyaltyStats(organizationId: string): LoyaltyStats {
  const accounts = getLoyaltyAccountsForOrg(organizationId);
  const settings = getLoyaltySettings(organizationId);

  let totalAwarded = 0;
  let totalRedeemed = 0;
  const membersByTier: Record<string, number> = {};
  const allActivity: PointsTransaction[] = [];

  // Initialize tier counts
  for (const tier of settings.tierSystem) {
    membersByTier[tier.name] = 0;
  }

  for (const account of accounts) {
    for (const tx of account.pointsHistory) {
      allActivity.push(tx);
      if (tx.points > 0) {
        totalAwarded += tx.points;
      } else {
        totalRedeemed += Math.abs(tx.points);
      }
    }

    const tier = settings.tierSystem.find(t => t.id === account.currentTierId);
    if (tier) {
      membersByTier[tier.name] = (membersByTier[tier.name] || 0) + 1;
    }
  }

  // Sort activity by date descending
  allActivity.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Top earners
  const topEarners = accounts
    .sort((a, b) => b.lifetimePoints - a.lifetimePoints)
    .slice(0, 10)
    .map(a => {
      const tier = settings.tierSystem.find(t => t.id === a.currentTierId);
      return {
        email: a.guestEmail,
        points: a.lifetimePoints,
        tier: tier?.name || 'Unknown',
      };
    });

  return {
    totalMembers: accounts.length,
    totalPointsAwarded: totalAwarded,
    totalPointsRedeemed: totalRedeemed,
    totalPointsOutstanding: accounts.reduce((sum, a) => sum + a.currentPoints, 0),
    redemptionRate: totalAwarded > 0 ? (totalRedeemed / totalAwarded) * 100 : 0,
    avgPointsPerMember: accounts.length > 0 ? Math.floor(totalAwarded / accounts.length) : 0,
    membersByTier,
    recentActivity: allActivity.slice(0, 20),
    topEarners,
  };
}

// Format points for display
export function formatPoints(points: number): string {
  return points.toLocaleString();
}

// Calculate dollar value of points
export function pointsToDollars(points: number, organizationId: string): number {
  const settings = getLoyaltySettings(organizationId);
  return points / settings.redemptionRate;
}

// Check if guest can redeem points
export function canRedeemPoints(
  guestEmail: string,
  organizationId: string,
  pointsToRedeem: number
): { canRedeem: boolean; reason?: string } {
  const settings = getLoyaltySettings(organizationId);
  if (!settings.enabled) {
    return { canRedeem: false, reason: 'Loyalty program is not enabled' };
  }

  const account = getLoyaltyAccount(guestEmail, organizationId);
  if (!account) {
    return { canRedeem: false, reason: 'No loyalty account found' };
  }

  if (pointsToRedeem < settings.minimumRedemption) {
    return { canRedeem: false, reason: `Minimum ${settings.minimumRedemption} points required` };
  }

  if (settings.maximumRedemption && pointsToRedeem > settings.maximumRedemption) {
    return { canRedeem: false, reason: `Maximum ${settings.maximumRedemption} points per transaction` };
  }

  if (account.currentPoints < pointsToRedeem) {
    return { canRedeem: false, reason: 'Insufficient points balance' };
  }

  return { canRedeem: true };
}
