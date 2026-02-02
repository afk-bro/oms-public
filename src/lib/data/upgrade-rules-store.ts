/**
 * Upgrade Rules Store
 * Manages resource upgrade rules, pricing, and upgrade tracking
 */

export interface UpgradeSettings {
  organizationId: string;
  isEnabled: boolean;
  autoOfferAtCheckIn: boolean;
  notifyGuestOfAvailability: boolean;
  lastUpdated: string;
}

export interface UpgradeRule {
  id: string;
  organizationId: string;
  name: string;
  fromResourceTypeId: string;
  fromResourceTypeName: string;
  toResourceTypeId: string;
  toResourceTypeName: string;
  upgradeType: 'complimentary' | 'paid' | 'dynamic';
  fixedPrice: number | null; // For paid upgrades
  percentOfDifference: number | null; // For dynamic pricing (e.g., 50% of price difference)
  priority: number; // Lower = higher priority
  isActive: boolean;
  conditions: {
    minNights: number | null;
    maxNights: number | null;
    daysBefore: number | null; // Offer upgrade if check-in within X days
    loyaltyTierRequired: string | null;
    onlyIfPremiumEmpty: boolean; // Only offer if premium resource would otherwise be empty
  };
  createdAt: string;
  updatedAt: string;
}

export interface UpgradeOffer {
  id: string;
  organizationId: string;
  bookingId: string;
  confirmationNumber: string;
  guestName: string;
  guestEmail: string;
  fromResourceTypeId: string;
  fromResourceTypeName: string;
  fromResourceId: string | null;
  fromResourceName: string | null;
  toResourceTypeId: string;
  toResourceTypeName: string;
  toResourceId: string | null;
  toResourceName: string | null;
  upgradePrice: number;
  originalBookingTotal: number;
  checkInDate: string;
  checkOutDate: string;
  status: 'pending' | 'offered' | 'accepted' | 'declined' | 'expired';
  offeredAt: string | null;
  respondedAt: string | null;
  offeredBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpgradeReport {
  organizationId: string;
  period: string;
  totalOffered: number;
  totalAccepted: number;
  totalDeclined: number;
  acceptanceRate: number;
  totalRevenue: number;
  complimentaryCount: number;
  byResourceType: {
    fromType: string;
    toType: string;
    offered: number;
    accepted: number;
    revenue: number;
  }[];
}

// Demo resource types
const demoResourceTypes = [
  { id: 'tent', name: 'Tent Campsite', basePricePerNight: 35 },
  { id: 'rv', name: 'RV Site', basePricePerNight: 55 },
  { id: 'cabin', name: 'Rustic Cabin', basePricePerNight: 95 },
  { id: 'glamping', name: 'Glamping Tent', basePricePerNight: 150 },
  { id: 'treehouse', name: 'Treehouse', basePricePerNight: 175 },
];

// Demo upgrade rules
const demoUpgradeRules: UpgradeRule[] = [
  {
    id: 'rule-1',
    organizationId: 'demo-campground',
    name: 'Tent to Cabin Upgrade',
    fromResourceTypeId: 'tent',
    fromResourceTypeName: 'Tent Campsite',
    toResourceTypeId: 'cabin',
    toResourceTypeName: 'Rustic Cabin',
    upgradeType: 'paid',
    fixedPrice: 45,
    percentOfDifference: null,
    priority: 1,
    isActive: true,
    conditions: {
      minNights: null,
      maxNights: null,
      daysBefore: 7,
      loyaltyTierRequired: null,
      onlyIfPremiumEmpty: true,
    },
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'rule-2',
    organizationId: 'demo-campground',
    name: 'RV to Glamping Complimentary',
    fromResourceTypeId: 'rv',
    fromResourceTypeName: 'RV Site',
    toResourceTypeId: 'glamping',
    toResourceTypeName: 'Glamping Tent',
    upgradeType: 'complimentary',
    fixedPrice: null,
    percentOfDifference: null,
    priority: 2,
    isActive: true,
    conditions: {
      minNights: 3,
      maxNights: null,
      daysBefore: null,
      loyaltyTierRequired: 'gold',
      onlyIfPremiumEmpty: true,
    },
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'rule-3',
    organizationId: 'demo-campground',
    name: 'Cabin to Treehouse Dynamic',
    fromResourceTypeId: 'cabin',
    fromResourceTypeName: 'Rustic Cabin',
    toResourceTypeId: 'treehouse',
    toResourceTypeName: 'Treehouse',
    upgradeType: 'dynamic',
    fixedPrice: null,
    percentOfDifference: 50,
    priority: 3,
    isActive: true,
    conditions: {
      minNights: null,
      maxNights: null,
      daysBefore: 3,
      loyaltyTierRequired: null,
      onlyIfPremiumEmpty: false,
    },
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
];

// Demo upgrade offers for pending/history tracking
const demoUpgradeOffers: UpgradeOffer[] = [
  {
    id: 'offer-1',
    organizationId: 'demo-campground',
    bookingId: 'bk-upgrade-1',
    confirmationNumber: 'BK-2026-601',
    guestName: 'Emily Davis',
    guestEmail: 'emily.d@email.com',
    fromResourceTypeId: 'tent',
    fromResourceTypeName: 'Tent Campsite',
    fromResourceId: 'tent-a1',
    fromResourceName: 'Site A1',
    toResourceTypeId: 'cabin',
    toResourceTypeName: 'Rustic Cabin',
    toResourceId: 'cabin-1',
    toResourceName: 'Cabin 1',
    upgradePrice: 45,
    originalBookingTotal: 105,
    checkInDate: '2026-01-10',
    checkOutDate: '2026-01-13',
    status: 'pending',
    offeredAt: null,
    respondedAt: null,
    offeredBy: null,
    createdAt: '2026-01-09T08:00:00Z',
    updatedAt: '2026-01-09T08:00:00Z',
  },
  {
    id: 'offer-2',
    organizationId: 'demo-campground',
    bookingId: 'bk-upgrade-2',
    confirmationNumber: 'BK-2026-602',
    guestName: 'Robert Chen',
    guestEmail: 'robert.c@email.com',
    fromResourceTypeId: 'cabin',
    fromResourceTypeName: 'Rustic Cabin',
    fromResourceId: 'cabin-2',
    fromResourceName: 'Cabin 2',
    toResourceTypeId: 'treehouse',
    toResourceTypeName: 'Treehouse',
    toResourceId: 'treehouse-1',
    toResourceName: 'Oak Treehouse',
    upgradePrice: 40,
    originalBookingTotal: 190,
    checkInDate: '2026-01-08',
    checkOutDate: '2026-01-10',
    status: 'accepted',
    offeredAt: '2026-01-07T14:00:00Z',
    respondedAt: '2026-01-07T15:30:00Z',
    offeredBy: 'admin@example.com',
    createdAt: '2026-01-07T14:00:00Z',
    updatedAt: '2026-01-07T15:30:00Z',
  },
  {
    id: 'offer-3',
    organizationId: 'demo-campground',
    bookingId: 'bk-upgrade-3',
    confirmationNumber: 'BK-2026-603',
    guestName: 'Lisa Park',
    guestEmail: 'lisa.p@email.com',
    fromResourceTypeId: 'rv',
    fromResourceTypeName: 'RV Site',
    fromResourceId: 'rv-3',
    fromResourceName: 'RV Site 3',
    toResourceTypeId: 'glamping',
    toResourceTypeName: 'Glamping Tent',
    toResourceId: null,
    toResourceName: null,
    upgradePrice: 0,
    originalBookingTotal: 165,
    checkInDate: '2026-01-05',
    checkOutDate: '2026-01-08',
    status: 'declined',
    offeredAt: '2026-01-04T10:00:00Z',
    respondedAt: '2026-01-04T12:00:00Z',
    offeredBy: 'admin@example.com',
    createdAt: '2026-01-04T10:00:00Z',
    updatedAt: '2026-01-04T12:00:00Z',
  },
];

// In-memory stores
const settingsStore: Map<string, UpgradeSettings> = new Map();
const rulesStore: Map<string, UpgradeRule[]> = new Map();
const offersStore: Map<string, UpgradeOffer[]> = new Map();

// Initialize demo data
function initializeDemoData(organizationId: string) {
  if (!settingsStore.has(organizationId)) {
    settingsStore.set(organizationId, {
      organizationId,
      isEnabled: true,
      autoOfferAtCheckIn: true,
      notifyGuestOfAvailability: true,
      lastUpdated: new Date().toISOString(),
    });
  }

  if (!rulesStore.has(organizationId)) {
    rulesStore.set(
      organizationId,
      demoUpgradeRules.filter(r => r.organizationId === organizationId)
    );
  }

  if (!offersStore.has(organizationId)) {
    offersStore.set(
      organizationId,
      demoUpgradeOffers.filter(o => o.organizationId === organizationId)
    );
  }
}

/**
 * Get upgrade settings
 */
export function getUpgradeSettings(organizationId: string): UpgradeSettings {
  initializeDemoData(organizationId);
  return settingsStore.get(organizationId)!;
}

/**
 * Update upgrade settings
 */
export function updateUpgradeSettings(
  organizationId: string,
  updates: Partial<UpgradeSettings>
): UpgradeSettings {
  initializeDemoData(organizationId);
  const current = settingsStore.get(organizationId)!;
  const updated = {
    ...current,
    ...updates,
    lastUpdated: new Date().toISOString(),
  };
  settingsStore.set(organizationId, updated);
  return updated;
}

/**
 * Get all upgrade rules
 */
export function getUpgradeRules(organizationId: string): UpgradeRule[] {
  initializeDemoData(organizationId);
  return rulesStore.get(organizationId) || [];
}

/**
 * Get a specific upgrade rule
 */
export function getUpgradeRule(organizationId: string, ruleId: string): UpgradeRule | null {
  initializeDemoData(organizationId);
  const rules = rulesStore.get(organizationId) || [];
  return rules.find(r => r.id === ruleId) || null;
}

/**
 * Create an upgrade rule
 */
export function createUpgradeRule(
  rule: Omit<UpgradeRule, 'id' | 'createdAt' | 'updatedAt'>
): UpgradeRule {
  initializeDemoData(rule.organizationId);
  const id = `rule-${Date.now()}`;
  const now = new Date().toISOString();
  const newRule: UpgradeRule = {
    ...rule,
    id,
    createdAt: now,
    updatedAt: now,
  };
  const rules = rulesStore.get(rule.organizationId) || [];
  rules.push(newRule);
  rulesStore.set(rule.organizationId, rules);
  return newRule;
}

/**
 * Update an upgrade rule
 */
export function updateUpgradeRule(
  organizationId: string,
  ruleId: string,
  updates: Partial<UpgradeRule>
): UpgradeRule | null {
  initializeDemoData(organizationId);
  const rules = rulesStore.get(organizationId) || [];
  const index = rules.findIndex(r => r.id === ruleId);
  if (index === -1) return null;

  const current = rules[index];
  if (!current) return null;

  const updated = {
    ...current,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  rules[index] = updated;
  rulesStore.set(organizationId, rules);
  return updated;
}

/**
 * Delete an upgrade rule
 */
export function deleteUpgradeRule(organizationId: string, ruleId: string): boolean {
  initializeDemoData(organizationId);
  const rules = rulesStore.get(organizationId) || [];
  const index = rules.findIndex(r => r.id === ruleId);
  if (index === -1) return false;
  rules.splice(index, 1);
  rulesStore.set(organizationId, rules);
  return true;
}

/**
 * Get upgrade offers
 */
export function getUpgradeOffers(
  organizationId: string,
  status?: UpgradeOffer['status']
): UpgradeOffer[] {
  initializeDemoData(organizationId);
  let offers = offersStore.get(organizationId) || [];
  if (status) {
    offers = offers.filter(o => o.status === status);
  }
  return offers.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

/**
 * Get pending upgrade offers count
 */
export function getPendingUpgradeCount(organizationId: string): number {
  initializeDemoData(organizationId);
  const offers = offersStore.get(organizationId) || [];
  return offers.filter(o => o.status === 'pending').length;
}

/**
 * Create an upgrade offer
 */
export function createUpgradeOffer(
  offer: Omit<UpgradeOffer, 'id' | 'createdAt' | 'updatedAt'>
): UpgradeOffer {
  initializeDemoData(offer.organizationId);
  const id = `offer-${Date.now()}`;
  const now = new Date().toISOString();
  const newOffer: UpgradeOffer = {
    ...offer,
    id,
    createdAt: now,
    updatedAt: now,
  };
  const offers = offersStore.get(offer.organizationId) || [];
  offers.push(newOffer);
  offersStore.set(offer.organizationId, offers);
  return newOffer;
}

/**
 * Offer an upgrade to a guest
 */
export function offerUpgrade(
  organizationId: string,
  offerId: string,
  offeredBy: string,
  toResourceId: string,
  toResourceName: string
): UpgradeOffer | null {
  initializeDemoData(organizationId);
  const offers = offersStore.get(organizationId) || [];
  const index = offers.findIndex(o => o.id === offerId);
  if (index === -1) return null;

  const current = offers[index];
  if (!current) return null;

  const updated = {
    ...current,
    status: 'offered' as const,
    offeredAt: new Date().toISOString(),
    offeredBy,
    toResourceId,
    toResourceName,
    updatedAt: new Date().toISOString(),
  };
  offers[index] = updated;
  offersStore.set(organizationId, offers);
  return updated;
}

/**
 * Accept an upgrade offer
 */
export function acceptUpgrade(organizationId: string, offerId: string): UpgradeOffer | null {
  initializeDemoData(organizationId);
  const offers = offersStore.get(organizationId) || [];
  const index = offers.findIndex(o => o.id === offerId);
  if (index === -1) return null;

  const current = offers[index];
  if (!current) return null;

  const updated = {
    ...current,
    status: 'accepted' as const,
    respondedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  offers[index] = updated;
  offersStore.set(organizationId, offers);
  return updated;
}

/**
 * Decline an upgrade offer
 */
export function declineUpgrade(organizationId: string, offerId: string): UpgradeOffer | null {
  initializeDemoData(organizationId);
  const offers = offersStore.get(organizationId) || [];
  const index = offers.findIndex(o => o.id === offerId);
  if (index === -1) return null;

  const current = offers[index];
  if (!current) return null;

  const updated = {
    ...current,
    status: 'declined' as const,
    respondedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  offers[index] = updated;
  offersStore.set(organizationId, offers);
  return updated;
}

/**
 * Get upgrade report/statistics
 */
export function getUpgradeReport(organizationId: string): UpgradeReport {
  initializeDemoData(organizationId);
  const offers = offersStore.get(organizationId) || [];

  const totalOffered = offers.filter(o => o.status !== 'pending').length;
  const totalAccepted = offers.filter(o => o.status === 'accepted').length;
  const totalDeclined = offers.filter(o => o.status === 'declined').length;
  const totalRevenue = offers
    .filter(o => o.status === 'accepted')
    .reduce((sum, o) => sum + o.upgradePrice, 0);
  const complimentaryCount = offers.filter(
    o => o.status === 'accepted' && o.upgradePrice === 0
  ).length;

  // Group by resource type pairs
  const typeMap = new Map<string, { offered: number; accepted: number; revenue: number }>();
  offers.forEach(o => {
    const key = `${o.fromResourceTypeName} -> ${o.toResourceTypeName}`;
    const current = typeMap.get(key) || { offered: 0, accepted: 0, revenue: 0 };
    if (o.status !== 'pending') current.offered++;
    if (o.status === 'accepted') {
      current.accepted++;
      current.revenue += o.upgradePrice;
    }
    typeMap.set(key, current);
  });

  const byResourceType: UpgradeReport['byResourceType'] = [];
  typeMap.forEach((value, key) => {
    const [fromType = '', toType = ''] = key.split(' -> ');
    byResourceType.push({
      fromType,
      toType,
      ...value,
    });
  });

  return {
    organizationId,
    period: 'All Time',
    totalOffered,
    totalAccepted,
    totalDeclined,
    acceptanceRate: totalOffered > 0 ? (totalAccepted / totalOffered) * 100 : 0,
    totalRevenue,
    complimentaryCount,
    byResourceType,
  };
}

/**
 * Get available premium resources for upgrade
 */
export function getAvailablePremiumResources(
  organizationId: string,
  toResourceTypeId: string,
  _checkInDate: string,
  _checkOutDate: string
): { id: string; name: string; type: string }[] {
  initializeDemoData(organizationId);

  const resourceType = demoResourceTypes.find(rt => rt.id === toResourceTypeId);
  if (!resourceType) return [];

  // Return demo available resources for upgrade
  return [
    { id: `${toResourceTypeId}-1`, name: `${resourceType.name} 1`, type: resourceType.name },
    { id: `${toResourceTypeId}-2`, name: `${resourceType.name} 2`, type: resourceType.name },
  ];
}

/**
 * Get available resource types for creating rules
 */
export function getResourceTypes(): { id: string; name: string; basePricePerNight: number }[] {
  return demoResourceTypes;
}
