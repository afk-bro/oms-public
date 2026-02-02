/**
 * Lost and Found Tracking Store
 *
 * Manages lost items reported by staff and tracks their return to guests
 */

export type ItemStatus = 'logged' | 'matched' | 'notified' | 'claimed' | 'disposed' | 'donated';
export type ItemCategory = 'clothing' | 'electronics' | 'jewelry' | 'documents' | 'keys' | 'bags' | 'sporting' | 'toys' | 'other';

export interface LostFoundItem {
  id: string;
  organizationSlug: string;
  // Item details
  description: string;
  category: ItemCategory;
  color?: string;
  brand?: string;
  serialNumber?: string;
  estimatedValue?: number;
  photoUrl?: string;
  // Location details
  resourceId?: string;
  resourceName?: string;
  locationDetails: string; // e.g., "Under bed", "Bathroom counter"
  foundDate: string;
  foundBy: string;
  // Storage
  storageLocation: string;
  // Guest matching
  matchedBookingId?: string;
  matchedConfirmationNumber?: string;
  matchedGuestId?: string;
  matchedGuestName?: string;
  matchedGuestEmail?: string;
  matchedGuestPhone?: string;
  matchConfidence?: 'high' | 'medium' | 'low';
  // Status tracking
  status: ItemStatus;
  notificationSentDate?: string;
  claimedDate?: string;
  claimedBy?: string;
  claimVerificationNotes?: string;
  disposalDate?: string; // Scheduled disposal date
  actualDisposalDate?: string;
  disposalMethod?: 'disposed' | 'donated' | 'auctioned';
  disposalNotes?: string;
  // Metadata
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LostFoundSettings {
  organizationSlug: string;
  enabled: boolean;
  retentionDays: number; // Days to keep items before disposal
  autoMatchEnabled: boolean; // Auto-match to recent bookings
  autoNotifyEnabled: boolean; // Auto-send notification when matched
  matchLookbackDays: number; // Days to look back for matching bookings
  requirePhotoOnLog: boolean;
  storageLocations: string[]; // List of storage locations
  disposalReminderDays: number; // Days before disposal to remind staff
  createdAt: string;
  updatedAt: string;
}

const LOST_FOUND_ITEMS_KEY = 'oms_lost_found_items';
const LOST_FOUND_SETTINGS_KEY = 'oms_lost_found_settings';

// Default settings
const DEFAULT_SETTINGS: Record<string, LostFoundSettings> = {
  'pine-valley-resort': {
    organizationSlug: 'pine-valley-resort',
    enabled: true,
    retentionDays: 90,
    autoMatchEnabled: true,
    autoNotifyEnabled: true,
    matchLookbackDays: 14,
    requirePhotoOnLog: false,
    storageLocations: ['Main Office - Cabinet A', 'Main Office - Cabinet B', 'Maintenance Shed', 'Front Desk Safe'],
    disposalReminderDays: 7,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
};

// Sample lost items for demo
const DEFAULT_ITEMS: LostFoundItem[] = [
  {
    id: 'lf-1',
    organizationSlug: 'pine-valley-resort',
    description: 'Blue North Face jacket, size M',
    category: 'clothing',
    color: 'Blue',
    brand: 'North Face',
    estimatedValue: 150,
    resourceId: 'rv-1',
    resourceName: 'RV Site #1',
    locationDetails: 'Picnic table',
    foundDate: '2026-01-01',
    foundBy: 'John (Maintenance)',
    storageLocation: 'Main Office - Cabinet A',
    matchedBookingId: 'bk-105',
    matchedConfirmationNumber: 'BK-2026-105',
    matchedGuestId: 'guest-smith',
    matchedGuestName: 'Robert Smith',
    matchedGuestEmail: 'rsmith@email.com',
    matchedGuestPhone: '(555) 234-5678',
    matchConfidence: 'high',
    status: 'notified',
    notificationSentDate: '2026-01-02T10:00:00Z',
    disposalDate: '2026-04-01',
    notes: 'High quality jacket, likely valuable to owner',
    createdAt: '2026-01-01T15:30:00Z',
    updatedAt: '2026-01-02T10:00:00Z',
  },
  {
    id: 'lf-2',
    organizationSlug: 'pine-valley-resort',
    description: 'iPhone charger and cable',
    category: 'electronics',
    color: 'White',
    brand: 'Apple',
    estimatedValue: 30,
    resourceId: 'cabin-1',
    resourceName: 'Cabin A',
    locationDetails: 'Bedroom outlet',
    foundDate: '2025-12-28',
    foundBy: 'Maria (Housekeeping)',
    storageLocation: 'Main Office - Cabinet B',
    matchedBookingId: 'bk-102',
    matchedConfirmationNumber: 'BK-2025-102',
    matchedGuestId: 'guest-johnson',
    matchedGuestName: 'Emily Johnson',
    matchedGuestEmail: 'emily.j@email.com',
    matchConfidence: 'medium',
    status: 'claimed',
    notificationSentDate: '2025-12-29T09:00:00Z',
    claimedDate: '2025-12-30T14:00:00Z',
    claimedBy: 'Emily Johnson',
    claimVerificationNotes: 'Guest confirmed charger brand and described cable length correctly',
    createdAt: '2025-12-28T11:00:00Z',
    updatedAt: '2025-12-30T14:00:00Z',
  },
  {
    id: 'lf-3',
    organizationSlug: 'pine-valley-resort',
    description: 'Sunglasses - Ray-Ban Wayfarer',
    category: 'other',
    color: 'Black',
    brand: 'Ray-Ban',
    estimatedValue: 175,
    resourceId: 'rv-2',
    resourceName: 'RV Site #2',
    locationDetails: 'Fire pit area',
    foundDate: '2025-12-20',
    foundBy: 'Tom (Staff)',
    storageLocation: 'Front Desk Safe',
    status: 'logged',
    disposalDate: '2026-03-20',
    notes: 'No recent booking match found',
    createdAt: '2025-12-20T16:45:00Z',
    updatedAt: '2025-12-20T16:45:00Z',
  },
  {
    id: 'lf-4',
    organizationSlug: 'pine-valley-resort',
    description: 'Set of car keys with Toyota fob',
    category: 'keys',
    brand: 'Toyota',
    resourceId: 'tent-3',
    resourceName: 'Tent Site #3',
    locationDetails: 'Shower building bench',
    foundDate: '2025-10-15',
    foundBy: 'Lisa (Staff)',
    storageLocation: 'Front Desk Safe',
    status: 'disposed',
    disposalDate: '2026-01-13',
    actualDisposalDate: '2026-01-02',
    disposalMethod: 'disposed',
    disposalNotes: 'After 90 days, no claims received. Keys disposed securely.',
    createdAt: '2025-10-15T08:30:00Z',
    updatedAt: '2026-01-02T09:00:00Z',
  },
  {
    id: 'lf-5',
    organizationSlug: 'pine-valley-resort',
    description: 'Children\'s stuffed bear - brown teddy',
    category: 'toys',
    color: 'Brown',
    resourceId: 'cabin-2',
    resourceName: 'Cabin B',
    locationDetails: 'Under sofa cushion',
    foundDate: '2026-01-02',
    foundBy: 'Maria (Housekeeping)',
    storageLocation: 'Main Office - Cabinet A',
    matchedBookingId: 'bk-108',
    matchedConfirmationNumber: 'BK-2026-108',
    matchedGuestId: 'guest-wilson',
    matchedGuestName: 'Jennifer Wilson',
    matchedGuestEmail: 'jwilson@email.com',
    matchedGuestPhone: '(555) 876-5432',
    matchConfidence: 'high',
    status: 'matched',
    disposalDate: '2026-04-02',
    notes: 'Kids toy - likely important to young guest',
    createdAt: '2026-01-02T13:00:00Z',
    updatedAt: '2026-01-02T13:00:00Z',
  },
];

// ============================================================================
// Settings Functions
// ============================================================================

export function getLostFoundSettings(orgSlug: string): LostFoundSettings {
  if (typeof window === 'undefined') {
    return DEFAULT_SETTINGS[orgSlug] || createDefaultSettings(orgSlug);
  }

  const stored = localStorage.getItem(LOST_FOUND_SETTINGS_KEY);
  if (stored) {
    const all = JSON.parse(stored) as Record<string, LostFoundSettings>;
    return all[orgSlug] || DEFAULT_SETTINGS[orgSlug] || createDefaultSettings(orgSlug);
  }

  return DEFAULT_SETTINGS[orgSlug] || createDefaultSettings(orgSlug);
}

function createDefaultSettings(orgSlug: string): LostFoundSettings {
  return {
    organizationSlug: orgSlug,
    enabled: true,
    retentionDays: 90,
    autoMatchEnabled: true,
    autoNotifyEnabled: true,
    matchLookbackDays: 14,
    requirePhotoOnLog: false,
    storageLocations: ['Main Office', 'Front Desk'],
    disposalReminderDays: 7,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function saveLostFoundSettings(settings: LostFoundSettings): void {
  if (typeof window === 'undefined') return;

  const stored = localStorage.getItem(LOST_FOUND_SETTINGS_KEY);
  const all = stored ? JSON.parse(stored) : {};
  all[settings.organizationSlug] = {
    ...settings,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(LOST_FOUND_SETTINGS_KEY, JSON.stringify(all));
}

// ============================================================================
// Item Functions
// ============================================================================

export function getLostFoundItems(orgSlug: string): LostFoundItem[] {
  if (typeof window === 'undefined') {
    return DEFAULT_ITEMS.filter(i => i.organizationSlug === orgSlug);
  }

  const stored = localStorage.getItem(LOST_FOUND_ITEMS_KEY);
  if (stored) {
    const all = JSON.parse(stored) as LostFoundItem[];
    const orgItems = all.filter(i => i.organizationSlug === orgSlug);
    if (orgItems.length > 0) return orgItems;
  }

  return DEFAULT_ITEMS.filter(i => i.organizationSlug === orgSlug);
}

export function getLostFoundItem(id: string): LostFoundItem | undefined {
  if (typeof window === 'undefined') {
    return DEFAULT_ITEMS.find(i => i.id === id);
  }

  const stored = localStorage.getItem(LOST_FOUND_ITEMS_KEY);
  if (stored) {
    const all = JSON.parse(stored) as LostFoundItem[];
    const found = all.find(i => i.id === id);
    if (found) return found;
  }

  return DEFAULT_ITEMS.find(i => i.id === id);
}

export function saveLostFoundItem(item: LostFoundItem): LostFoundItem {
  if (typeof window === 'undefined') return item;

  const stored = localStorage.getItem(LOST_FOUND_ITEMS_KEY);
  let all = stored ? JSON.parse(stored) as LostFoundItem[] : [...DEFAULT_ITEMS];

  const savedItem = {
    ...item,
    updatedAt: new Date().toISOString(),
  };

  const index = all.findIndex(i => i.id === item.id);
  if (index >= 0) {
    all[index] = savedItem;
  } else {
    savedItem.createdAt = savedItem.createdAt || new Date().toISOString();
    all.push(savedItem);
  }

  localStorage.setItem(LOST_FOUND_ITEMS_KEY, JSON.stringify(all));
  return savedItem;
}

export function deleteLostFoundItem(id: string): void {
  if (typeof window === 'undefined') return;

  const stored = localStorage.getItem(LOST_FOUND_ITEMS_KEY);
  let all = stored ? JSON.parse(stored) as LostFoundItem[] : [...DEFAULT_ITEMS];
  all = all.filter(i => i.id !== id);
  localStorage.setItem(LOST_FOUND_ITEMS_KEY, JSON.stringify(all));
}

// ============================================================================
// Status Update Functions
// ============================================================================

export function markItemAsNotified(id: string): LostFoundItem | null {
  const item = getLostFoundItem(id);
  if (!item) return null;

  return saveLostFoundItem({
    ...item,
    status: 'notified',
    notificationSentDate: new Date().toISOString(),
  });
}

export function markItemAsClaimed(id: string, claimedBy: string, verificationNotes?: string): LostFoundItem | null {
  const item = getLostFoundItem(id);
  if (!item) return null;

  return saveLostFoundItem({
    ...item,
    status: 'claimed',
    claimedDate: new Date().toISOString(),
    claimedBy,
    claimVerificationNotes: verificationNotes,
  });
}

export function markItemAsDisposed(id: string, method: 'disposed' | 'donated' | 'auctioned', notes?: string): LostFoundItem | null {
  const item = getLostFoundItem(id);
  if (!item) return null;

  return saveLostFoundItem({
    ...item,
    status: method === 'donated' ? 'donated' : 'disposed',
    actualDisposalDate: new Date().toISOString(),
    disposalMethod: method,
    disposalNotes: notes,
  });
}

// ============================================================================
// Statistics Functions
// ============================================================================

export interface LostFoundStats {
  totalItems: number;
  byStatus: Record<ItemStatus, number>;
  byCategory: Record<ItemCategory, number>;
  claimedCount: number;
  claimRate: number;
  avgDaysToClaimm: number;
  pendingDisposal: number;
  recentItems: LostFoundItem[];
}

export function getLostFoundStats(orgSlug: string): LostFoundStats {
  const items = getLostFoundItems(orgSlug);
  const now = new Date();

  const stats: LostFoundStats = {
    totalItems: items.length,
    byStatus: {
      logged: 0,
      matched: 0,
      notified: 0,
      claimed: 0,
      disposed: 0,
      donated: 0,
    },
    byCategory: {
      clothing: 0,
      electronics: 0,
      jewelry: 0,
      documents: 0,
      keys: 0,
      bags: 0,
      sporting: 0,
      toys: 0,
      other: 0,
    },
    claimedCount: 0,
    claimRate: 0,
    avgDaysToClaimm: 0,
    pendingDisposal: 0,
    recentItems: [],
  };

  let totalClaimDays = 0;
  let claimCount = 0;

  for (const item of items) {
    stats.byStatus[item.status]++;
    stats.byCategory[item.category]++;

    if (item.status === 'claimed') {
      stats.claimedCount++;
      if (item.claimedDate && item.foundDate) {
        const claimDays = Math.floor(
          (new Date(item.claimedDate).getTime() - new Date(item.foundDate).getTime()) / (1000 * 60 * 60 * 24)
        );
        totalClaimDays += claimDays;
        claimCount++;
      }
    }

    // Check pending disposal
    if (item.disposalDate && !item.actualDisposalDate) {
      const disposalDate = new Date(item.disposalDate);
      if (disposalDate <= now) {
        stats.pendingDisposal++;
      }
    }
  }

  // Calculate averages
  const resolvedItems = stats.claimedCount + stats.byStatus.disposed + stats.byStatus.donated;
  stats.claimRate = resolvedItems > 0 ? (stats.claimedCount / resolvedItems) * 100 : 0;
  stats.avgDaysToClaimm = claimCount > 0 ? totalClaimDays / claimCount : 0;

  // Recent items (last 10)
  stats.recentItems = [...items]
    .sort((a, b) => new Date(b.foundDate).getTime() - new Date(a.foundDate).getTime())
    .slice(0, 10);

  return stats;
}

export function getItemsForDisposal(orgSlug: string): LostFoundItem[] {
  const items = getLostFoundItems(orgSlug);
  const now = new Date();

  return items.filter(item => {
    if (item.status === 'claimed' || item.status === 'disposed' || item.status === 'donated') {
      return false;
    }
    if (item.disposalDate) {
      const disposalDate = new Date(item.disposalDate);
      return disposalDate <= now;
    }
    return false;
  });
}

// ============================================================================
// Helper Functions
// ============================================================================

export function getCategoryLabel(category: ItemCategory): string {
  const labels: Record<ItemCategory, string> = {
    clothing: 'Clothing',
    electronics: 'Electronics',
    jewelry: 'Jewelry',
    documents: 'Documents',
    keys: 'Keys',
    bags: 'Bags/Luggage',
    sporting: 'Sporting Goods',
    toys: 'Toys',
    other: 'Other',
  };
  return labels[category] || category;
}

export function getCategoryIcon(category: ItemCategory): string {
  const icons: Record<ItemCategory, string> = {
    clothing: 'Shirt',
    electronics: 'Smartphone',
    jewelry: 'Gem',
    documents: 'FileText',
    keys: 'Key',
    bags: 'Briefcase',
    sporting: 'Trophy',
    toys: 'Puzzle',
    other: 'Package',
  };
  return icons[category] || 'Package';
}

export function getStatusColor(status: ItemStatus): { bg: string; text: string } {
  const colors: Record<ItemStatus, { bg: string; text: string }> = {
    logged: { bg: 'bg-gray-100', text: 'text-gray-700' },
    matched: { bg: 'bg-blue-100', text: 'text-blue-700' },
    notified: { bg: 'bg-amber-100', text: 'text-amber-700' },
    claimed: { bg: 'bg-green-100', text: 'text-green-700' },
    disposed: { bg: 'bg-red-100', text: 'text-red-700' },
    donated: { bg: 'bg-purple-100', text: 'text-purple-700' },
  };
  return colors[status] || { bg: 'bg-gray-100', text: 'text-gray-700' };
}

export function getStatusLabel(status: ItemStatus): string {
  const labels: Record<ItemStatus, string> = {
    logged: 'Logged',
    matched: 'Matched to Guest',
    notified: 'Guest Notified',
    claimed: 'Claimed',
    disposed: 'Disposed',
    donated: 'Donated',
  };
  return labels[status] || status;
}

export function generateItemId(): string {
  return `lf-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
