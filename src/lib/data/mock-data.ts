/**
 * Centralized mock data for multi-tenancy demo
 * Each organization has isolated data
 */

// Types
export interface MockResource {
  id: string;
  organizationId: string;
  name: string;
  typeId: string;
  typeName: string;
  color: string;
  capacity?: number;
  basePrice?: number;
}

export interface MockBooking {
  id: string;
  organizationId: string;
  resourceId: string;
  guestName: string;
  guestEmail: string;
  startDate: Date;
  endDate: Date;
  status: 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled' | 'checked_in_online';
  confirmationNumber: string;
  totalAmount?: number;
  paymentStatus?: 'pending' | 'deposit_paid' | 'paid' | 'refunded' | 'pay_on_arrival';
  amountPaid?: number;
  stripePaymentIntentId?: string;
  // Group booking support - groupId links multiple resource bookings
  groupId?: string;
  isGroupBooking?: boolean;
}

export interface MockPaymentTransaction {
  id: string;
  organizationId: string;
  bookingId: string;
  amount: number;
  currency: string;
  type: 'charge' | 'refund' | 'adjustment';
  status: 'pending' | 'succeeded' | 'failed';
  stripePaymentIntentId?: string;
  stripeChargeId?: string;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MockBlock {
  id: string;
  organizationId: string;
  resourceId: string;
  startDate: Date;
  endDate: Date;
  type: 'maintenance' | 'closure' | 'private_hold';
  reason: string;
}

export interface MockResourceType {
  id: string;
  organizationId: string;
  name: string;
  color: string;
}

// Organization IDs
export const ORG_PINE_VALLEY = 'demo-campground';
export const ORG_SUNSET_MARINA = 'demo-marina';

// Resource Types by Organization
export const mockResourceTypes: MockResourceType[] = [
  // Pine Valley Campground
  { id: 'tent', organizationId: ORG_PINE_VALLEY, name: 'Tent Campsite', color: '#22c55e' },
  { id: 'rv', organizationId: ORG_PINE_VALLEY, name: 'RV Site', color: '#3b82f6' },
  { id: 'cabin', organizationId: ORG_PINE_VALLEY, name: 'Rustic Cabin', color: '#f59e0b' },
  // Sunset Marina
  { id: 'slip-small', organizationId: ORG_SUNSET_MARINA, name: 'Small Slip (under 30ft)', color: '#06b6d4' },
  { id: 'slip-medium', organizationId: ORG_SUNSET_MARINA, name: 'Medium Slip (30-50ft)', color: '#8b5cf6' },
  { id: 'slip-large', organizationId: ORG_SUNSET_MARINA, name: 'Large Slip (50ft+)', color: '#ec4899' },
];

// Resources by Organization
export const mockResources: MockResource[] = [
  // Pine Valley Campground Resources
  { id: '1', organizationId: ORG_PINE_VALLEY, name: 'Site A1', typeId: 'tent', typeName: 'Tent Campsite', color: '#22c55e', capacity: 6, basePrice: 35 },
  { id: '2', organizationId: ORG_PINE_VALLEY, name: 'Site A2', typeId: 'tent', typeName: 'Tent Campsite', color: '#22c55e', capacity: 6, basePrice: 35 },
  { id: '3', organizationId: ORG_PINE_VALLEY, name: 'Site A3', typeId: 'tent', typeName: 'Tent Campsite', color: '#22c55e', capacity: 6, basePrice: 35 },
  { id: '4', organizationId: ORG_PINE_VALLEY, name: 'RV Site 1', typeId: 'rv', typeName: 'RV Site', color: '#3b82f6', capacity: 4, basePrice: 55 },
  { id: '5', organizationId: ORG_PINE_VALLEY, name: 'RV Site 2', typeId: 'rv', typeName: 'RV Site', color: '#3b82f6', capacity: 4, basePrice: 55 },
  { id: '6', organizationId: ORG_PINE_VALLEY, name: 'Cabin 1', typeId: 'cabin', typeName: 'Rustic Cabin', color: '#f59e0b', capacity: 8, basePrice: 125 },
  { id: '7', organizationId: ORG_PINE_VALLEY, name: 'Cabin 2', typeId: 'cabin', typeName: 'Rustic Cabin', color: '#f59e0b', capacity: 8, basePrice: 125 },

  // Sunset Marina Resources
  { id: '101', organizationId: ORG_SUNSET_MARINA, name: 'Slip A1', typeId: 'slip-small', typeName: 'Small Slip (under 30ft)', color: '#06b6d4', basePrice: 45 },
  { id: '102', organizationId: ORG_SUNSET_MARINA, name: 'Slip A2', typeId: 'slip-small', typeName: 'Small Slip (under 30ft)', color: '#06b6d4', basePrice: 45 },
  { id: '103', organizationId: ORG_SUNSET_MARINA, name: 'Slip B1', typeId: 'slip-medium', typeName: 'Medium Slip (30-50ft)', color: '#8b5cf6', basePrice: 75 },
  { id: '104', organizationId: ORG_SUNSET_MARINA, name: 'Slip B2', typeId: 'slip-medium', typeName: 'Medium Slip (30-50ft)', color: '#8b5cf6', basePrice: 75 },
  { id: '105', organizationId: ORG_SUNSET_MARINA, name: 'Slip C1', typeId: 'slip-large', typeName: 'Large Slip (50ft+)', color: '#ec4899', basePrice: 120 },
];

// Bookings by Organization
export const mockBookings: MockBooking[] = [
  // Pine Valley Campground Bookings
  {
    id: 'b1',
    organizationId: ORG_PINE_VALLEY,
    resourceId: '1',
    guestName: 'John Smith',
    guestEmail: 'john.smith@example.com',
    startDate: new Date(2025, 11, 28),
    endDate: new Date(2026, 0, 2),
    status: 'confirmed',
    confirmationNumber: 'BK-2024-001',
    totalAmount: 175,
  },
  {
    id: 'b2',
    organizationId: ORG_PINE_VALLEY,
    resourceId: '2',
    guestName: 'Sarah Johnson',
    guestEmail: 'sarah.j@example.com',
    startDate: new Date(2025, 11, 30),
    endDate: new Date(2026, 0, 4),
    status: 'confirmed',
    confirmationNumber: 'BK-2024-002',
    totalAmount: 175,
  },
  {
    id: 'b3',
    organizationId: ORG_PINE_VALLEY,
    resourceId: '4',
    guestName: 'Mike Wilson',
    guestEmail: 'mike.w@example.com',
    startDate: new Date(2026, 0, 1),
    endDate: new Date(2026, 0, 5),
    status: 'pending',
    confirmationNumber: 'BK-2024-003',
    totalAmount: 220,
    paymentStatus: 'deposit_paid',
    amountPaid: 110,
  },
  {
    id: 'b4',
    organizationId: ORG_PINE_VALLEY,
    resourceId: '6',
    guestName: 'Emma Davis',
    guestEmail: 'emma.d@example.com',
    startDate: new Date(2025, 11, 25),
    endDate: new Date(2025, 11, 30),
    status: 'active',
    confirmationNumber: 'BK-2024-004',
    totalAmount: 625,
  },
  {
    id: 'b5',
    organizationId: ORG_PINE_VALLEY,
    resourceId: '3',
    guestName: 'David Brown',
    guestEmail: 'david.b@example.com',
    startDate: new Date(2026, 0, 10),
    endDate: new Date(2026, 0, 15),
    status: 'confirmed',
    confirmationNumber: 'BK-2024-005',
    totalAmount: 175,
  },
  {
    id: 'b6',
    organizationId: ORG_PINE_VALLEY,
    resourceId: '5',
    guestName: 'Lisa Anderson',
    guestEmail: 'lisa.a@example.com',
    startDate: new Date(2026, 0, 8),
    endDate: new Date(2026, 0, 12),
    status: 'confirmed',
    confirmationNumber: 'BK-2024-006',
    totalAmount: 220,
  },
  {
    id: 'b7',
    organizationId: ORG_PINE_VALLEY,
    resourceId: '7',
    guestName: 'Robert Taylor',
    guestEmail: 'robert.t@example.com',
    startDate: new Date(2026, 0, 3),
    endDate: new Date(2026, 0, 7),
    status: 'pending',
    confirmationNumber: 'BK-2024-007',
    totalAmount: 500,
    paymentStatus: 'deposit_paid',
    amountPaid: 250,
  },
  // Guest who completed online check-in
  {
    id: 'b-checkin-1',
    organizationId: ORG_PINE_VALLEY,
    resourceId: '1',
    guestName: 'Jennifer Martinez',
    guestEmail: 'jennifer.m@example.com',
    startDate: new Date(2026, 0, 3),
    endDate: new Date(2026, 0, 6),
    status: 'checked_in_online',
    confirmationNumber: 'BK-2024-CHECKIN',
    totalAmount: 175,
    paymentStatus: 'paid',
    amountPaid: 175,
  },
  // Group booking example - Family Reunion (3 resources under one confirmation)
  {
    id: 'b8',
    organizationId: ORG_PINE_VALLEY,
    resourceId: '1',
    guestName: 'Thompson Family',
    guestEmail: 'thompson.family@example.com',
    startDate: new Date(2026, 0, 15),
    endDate: new Date(2026, 0, 20),
    status: 'confirmed',
    confirmationNumber: 'BK-2024-GRP-001',
    totalAmount: 567,
    paymentStatus: 'paid',
    amountPaid: 567,
    groupId: 'grp-001',
    isGroupBooking: true,
  },
  {
    id: 'b9',
    organizationId: ORG_PINE_VALLEY,
    resourceId: '2',
    guestName: 'Thompson Family',
    guestEmail: 'thompson.family@example.com',
    startDate: new Date(2026, 0, 15),
    endDate: new Date(2026, 0, 20),
    status: 'confirmed',
    confirmationNumber: 'BK-2024-GRP-001',
    totalAmount: 567,
    paymentStatus: 'paid',
    amountPaid: 567,
    groupId: 'grp-001',
    isGroupBooking: true,
  },
  {
    id: 'b10',
    organizationId: ORG_PINE_VALLEY,
    resourceId: '3',
    guestName: 'Thompson Family',
    guestEmail: 'thompson.family@example.com',
    startDate: new Date(2026, 0, 15),
    endDate: new Date(2026, 0, 20),
    status: 'confirmed',
    confirmationNumber: 'BK-2024-GRP-001',
    totalAmount: 567,
    paymentStatus: 'paid',
    amountPaid: 567,
    groupId: 'grp-001',
    isGroupBooking: true,
  },

  // Sunset Marina Bookings
  {
    id: 'b101',
    organizationId: ORG_SUNSET_MARINA,
    resourceId: '101',
    guestName: 'Captain Jack',
    guestEmail: 'captain.jack@example.com',
    startDate: new Date(2025, 11, 28),
    endDate: new Date(2026, 0, 5),
    status: 'confirmed',
    confirmationNumber: 'MR-2024-001',
    totalAmount: 360,
  },
  {
    id: 'b102',
    organizationId: ORG_SUNSET_MARINA,
    resourceId: '103',
    guestName: 'Marina Waters',
    guestEmail: 'marina.w@example.com',
    startDate: new Date(2026, 0, 1),
    endDate: new Date(2026, 0, 8),
    status: 'pending',
    confirmationNumber: 'MR-2024-002',
    totalAmount: 525,
  },
  {
    id: 'b103',
    organizationId: ORG_SUNSET_MARINA,
    resourceId: '105',
    guestName: 'Yacht Master',
    guestEmail: 'yacht.master@example.com',
    startDate: new Date(2026, 0, 3),
    endDate: new Date(2026, 0, 10),
    status: 'confirmed',
    confirmationNumber: 'MR-2024-003',
    totalAmount: 840,
  },
];

// Blocks by Organization
export const mockBlocks: MockBlock[] = [
  // Pine Valley Campground Blocks
  {
    id: 'bl1',
    organizationId: ORG_PINE_VALLEY,
    resourceId: '1',
    startDate: new Date(2026, 0, 5),
    endDate: new Date(2026, 0, 8),
    type: 'maintenance',
    reason: 'Site repairs',
  },
  {
    id: 'bl2',
    organizationId: ORG_PINE_VALLEY,
    resourceId: '4',
    startDate: new Date(2026, 0, 15),
    endDate: new Date(2026, 0, 18),
    type: 'closure',
    reason: 'Weather damage',
  },

  // Sunset Marina Blocks
  {
    id: 'bl101',
    organizationId: ORG_SUNSET_MARINA,
    resourceId: '102',
    startDate: new Date(2026, 0, 10),
    endDate: new Date(2026, 0, 15),
    type: 'maintenance',
    reason: 'Dock repairs',
  },
  {
    id: 'bl102',
    organizationId: ORG_SUNSET_MARINA,
    resourceId: '104',
    startDate: new Date(2026, 0, 1),
    endDate: new Date(2026, 0, 3),
    type: 'private_hold',
    reason: 'VIP reservation',
  },
];

// Helper functions to get data by organization
export function getResourcesByOrganization(organizationId: string): MockResource[] {
  return mockResources.filter(r => r.organizationId === organizationId);
}

export function getResourceTypesByOrganization(organizationId: string): MockResourceType[] {
  return mockResourceTypes.filter(rt => rt.organizationId === organizationId);
}

export function getBookingsByOrganization(organizationId: string): MockBooking[] {
  return mockBookings.filter(b => b.organizationId === organizationId);
}

export function getBlocksByOrganization(organizationId: string): MockBlock[] {
  return mockBlocks.filter(bl => bl.organizationId === organizationId);
}

// Get resource by ID with organization validation
export function getResourceById(resourceId: string, organizationId: string): MockResource | null {
  const resource = mockResources.find(r => r.id === resourceId);
  if (!resource || resource.organizationId !== organizationId) {
    return null; // RLS simulation - resource doesn't exist for this org
  }
  return resource;
}

// Get booking by ID with organization validation
export function getBookingById(bookingId: string, organizationId: string): MockBooking | null {
  const booking = mockBookings.find(b => b.id === bookingId);
  if (!booking || booking.organizationId !== organizationId) {
    return null; // RLS simulation - booking doesn't exist for this org
  }
  return booking;
}

// Dashboard stats by organization
export function getDashboardStats(organizationId: string) {
  const bookings = getBookingsByOrganization(organizationId);
  const resources = getResourcesByOrganization(organizationId);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const checkIns = bookings.filter(b => {
    const start = new Date(b.startDate);
    start.setHours(0, 0, 0, 0);
    return start.getTime() === today.getTime();
  }).length;

  const checkOuts = bookings.filter(b => {
    const end = new Date(b.endDate);
    end.setHours(0, 0, 0, 0);
    return end.getTime() === today.getTime();
  }).length;

  const activeBookings = bookings.filter(b => b.status === 'active').length;
  const pendingBookings = bookings.filter(b => b.status === 'pending').length;
  const confirmedBookings = bookings.filter(b => b.status === 'confirmed').length;

  const totalRevenue = bookings
    .filter(b => b.status !== 'cancelled')
    .reduce((sum, b) => sum + (b.totalAmount || 0), 0);

  const occupiedResources = bookings.filter(b =>
    b.status === 'active' || b.status === 'confirmed'
  ).length;

  const occupancyPercent = resources.length > 0
    ? Math.round((occupiedResources / resources.length) * 100)
    : 0;

  return {
    checkIns,
    checkOuts,
    activeBookings,
    pendingBookings,
    confirmedBookings,
    totalResources: resources.length,
    occupancyPercent,
    totalRevenue,
    newBookingsToday: bookings.filter(_b => {
      const created = new Date();
      created.setHours(0, 0, 0, 0);
      return true; // Simplified for demo
    }).length,
  };
}

// Payment Transactions
export const mockPaymentTransactions: MockPaymentTransaction[] = [];

// Payment transaction helper functions
export function createPaymentTransaction(transaction: MockPaymentTransaction): MockPaymentTransaction {
  mockPaymentTransactions.push(transaction);
  return transaction;
}

export function getPaymentTransactionsByBooking(bookingId: string): MockPaymentTransaction[] {
  return mockPaymentTransactions.filter(t => t.bookingId === bookingId);
}

export function getPaymentTransactionsByOrganization(organizationId: string): MockPaymentTransaction[] {
  return mockPaymentTransactions.filter(t => t.organizationId === organizationId);
}

// Update booking payment status
export function updateBookingPayment(
  bookingId: string,
  updates: {
    paymentStatus?: MockBooking['paymentStatus'];
    amountPaid?: number;
    stripePaymentIntentId?: string;
  }
): MockBooking | null {
  const bookingIndex = mockBookings.findIndex(b => b.id === bookingId);
  if (bookingIndex === -1) return null;

  const booking = mockBookings[bookingIndex];
  if (!booking) return null;

  if (updates.paymentStatus !== undefined) {
    booking.paymentStatus = updates.paymentStatus;
  }
  if (updates.amountPaid !== undefined) {
    booking.amountPaid = updates.amountPaid;
  }
  if (updates.stripePaymentIntentId !== undefined) {
    booking.stripePaymentIntentId = updates.stripePaymentIntentId;
  }

  return booking;
}

// Get booking by payment intent ID
export function getBookingByPaymentIntent(paymentIntentId: string): MockBooking | null {
  return mockBookings.find(b => b.stripePaymentIntentId === paymentIntentId) || null;
}

// Set payment intent on booking (used when creating Stripe payment)
export function setBookingPaymentIntent(bookingId: string, paymentIntentId: string): MockBooking | null {
  const booking = mockBookings.find(b => b.id === bookingId);
  if (!booking) return null;
  booking.stripePaymentIntentId = paymentIntentId;
  return booking;
}

// Gap Night Types and Functions
export interface GapNight {
  id: string;
  organizationId: string;
  resourceId: string;
  resourceName: string;
  resourceType: string;
  gapStartDate: Date;
  gapEndDate: Date;
  gapNights: number; // Number of nights in the gap
  beforeBookingId?: string;
  afterBookingId?: string;
  basePrice: number;
  suggestedDiscount: number; // Suggested discount percentage
}

export interface PromotedGap {
  id: string;
  gapId: string;
  organizationId: string;
  resourceId: string;
  startDate: Date;
  endDate: Date;
  discountPercent: number;
  discountedPrice: number;
  originalPrice: number;
  createdAt: Date;
  isActive: boolean;
}

// Store for promoted gaps
let promotedGaps: PromotedGap[] = [];

// Detect gap nights between bookings for a resource
export function detectGapsForResource(
  resourceId: string,
  organizationId: string,
  lookAheadDays: number = 60
): GapNight[] {
  const resource = getResourceById(resourceId, organizationId);
  if (!resource) return [];

  const bookings = getBookingsByOrganization(organizationId)
    .filter(b => b.resourceId === resourceId && b.status !== 'cancelled')
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

  const blocks = getBlocksByOrganization(organizationId)
    .filter(bl => bl.resourceId === resourceId)
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

  const gaps: GapNight[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const lookAheadEnd = new Date(today);
  lookAheadEnd.setDate(lookAheadEnd.getDate() + lookAheadDays);

  // Combine bookings and blocks into "occupied" periods
  const occupiedPeriods = [
    ...bookings.map(b => ({ start: new Date(b.startDate), end: new Date(b.endDate), type: 'booking', id: b.id })),
    ...blocks.map(bl => ({ start: new Date(bl.startDate), end: new Date(bl.endDate), type: 'block', id: bl.id })),
  ].sort((a, b) => a.start.getTime() - b.start.getTime());

  // Filter periods to only those within look-ahead window
  const relevantPeriods = occupiedPeriods.filter(p =>
    p.end >= today && p.start <= lookAheadEnd
  );

  // Find gaps between consecutive periods
  for (let i = 0; i < relevantPeriods.length - 1; i++) {
    const currentPeriod = relevantPeriods[i];
    const nextPeriod = relevantPeriods[i + 1];
    if (!currentPeriod || !nextPeriod) continue;

    const gapStart = new Date(currentPeriod.end);
    const gapEnd = new Date(nextPeriod.start);

    // Calculate gap nights
    const gapNights = Math.floor((gapEnd.getTime() - gapStart.getTime()) / (1000 * 60 * 60 * 24));

    // Only consider gaps of 1-2 nights (fillable gaps)
    if (gapNights >= 1 && gapNights <= 2 && gapStart >= today) {
      // Suggest discount based on gap size (1 night = 20%, 2 nights = 15%)
      const suggestedDiscount = gapNights === 1 ? 20 : 15;

      gaps.push({
        id: `gap-${resourceId}-${gapStart.getTime()}`,
        organizationId,
        resourceId,
        resourceName: resource.name,
        resourceType: resource.typeName,
        gapStartDate: gapStart,
        gapEndDate: gapEnd,
        gapNights,
        beforeBookingId: currentPeriod.type === 'booking' ? currentPeriod.id : undefined,
        afterBookingId: nextPeriod.type === 'booking' ? nextPeriod.id : undefined,
        basePrice: resource.basePrice || 0,
        suggestedDiscount,
      });
    }
  }

  return gaps;
}

// Get all gaps for an organization
export function getGapsForOrganization(organizationId: string, lookAheadDays: number = 60): GapNight[] {
  const resources = getResourcesByOrganization(organizationId);
  const allGaps: GapNight[] = [];

  for (const resource of resources) {
    const resourceGaps = detectGapsForResource(resource.id, organizationId, lookAheadDays);
    allGaps.push(...resourceGaps);
  }

  // Sort by date
  return allGaps.sort((a, b) => new Date(a.gapStartDate).getTime() - new Date(b.gapStartDate).getTime());
}

// Promote a gap with a discount
export function promoteGap(gap: GapNight, discountPercent: number): PromotedGap {
  const originalPrice = gap.basePrice * gap.gapNights;
  const discountedPrice = originalPrice * (1 - discountPercent / 100);

  const promoted: PromotedGap = {
    id: `promo-${gap.id}`,
    gapId: gap.id,
    organizationId: gap.organizationId,
    resourceId: gap.resourceId,
    startDate: gap.gapStartDate,
    endDate: gap.gapEndDate,
    discountPercent,
    discountedPrice: Math.round(discountedPrice * 100) / 100,
    originalPrice,
    createdAt: new Date(),
    isActive: true,
  };

  promotedGaps.push(promoted);
  return promoted;
}

// Get promoted gaps for an organization
export function getPromotedGaps(organizationId: string): PromotedGap[] {
  return promotedGaps.filter(pg => pg.organizationId === organizationId && pg.isActive);
}

// Get promoted gaps for public display (only active, not yet booked)
export function getActivePromotedGaps(organizationId: string): PromotedGap[] {
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  return promotedGaps.filter(pg =>
    pg.organizationId === organizationId &&
    pg.isActive &&
    new Date(pg.startDate) >= now
  );
}

// Deactivate a promoted gap (when booked or manually removed)
export function deactivatePromotedGap(promotedGapId: string): boolean {
  const idx = promotedGaps.findIndex(pg => pg.id === promotedGapId);
  if (idx !== -1 && promotedGaps[idx]) {
    promotedGaps[idx].isActive = false;
    return true;
  }
  return false;
}

// Remove promoted gap by gap ID (when gap is filled by a booking)
export function removePromotedGapByGapId(gapId: string): boolean {
  const idx = promotedGaps.findIndex(pg => pg.gapId === gapId);
  if (idx !== -1 && promotedGaps[idx]) {
    promotedGaps[idx].isActive = false;
    return true;
  }
  return false;
}

// Get gap fill statistics
export interface GapFillStats {
  totalGaps: number;
  promotedGaps: number;
  filledGaps: number;
  fillRate: number;
  potentialRevenue: number;
  capturedRevenue: number;
}

export function getGapFillStats(organizationId: string): GapFillStats {
  const allGaps = getGapsForOrganization(organizationId);
  const promoted = getPromotedGaps(organizationId);
  const inactive = promotedGaps.filter(pg => pg.organizationId === organizationId && !pg.isActive);

  const potentialRevenue = allGaps.reduce((sum, g) => sum + (g.basePrice * g.gapNights), 0);
  const capturedRevenue = inactive.reduce((sum, g) => sum + g.discountedPrice, 0);

  return {
    totalGaps: allGaps.length,
    promotedGaps: promoted.length,
    filledGaps: inactive.length,
    fillRate: inactive.length > 0 && (promoted.length + inactive.length) > 0
      ? Math.round((inactive.length / (promoted.length + inactive.length)) * 100)
      : 0,
    potentialRevenue,
    capturedRevenue,
  };
}
