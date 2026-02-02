'use client';

// Guest Account Store - manages guest accounts and login state

export interface GuestAccount {
  id: string;
  email: string;
  passwordHash: string; // In demo mode, just store the plain password
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
  organizationSlug: string;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface GuestBooking {
  id: string;
  confirmationNumber: string;
  resourceName: string;
  resourceType: string;
  checkInDate: string;
  checkOutDate: string;
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled';
  createdAt: string;
  guestEmail: string;
  organizationSlug: string;
  organizationName: string;
}

const GUEST_ACCOUNTS_KEY = 'oms_guest_accounts';
const GUEST_BOOKINGS_KEY = 'oms_guest_bookings';
const GUEST_SESSION_KEY = 'oms_guest_session';

// Initialize with demo data
function getDefaultGuestAccounts(): GuestAccount[] {
  return [
    {
      id: 'guest-1',
      email: 'returning@example.com',
      passwordHash: 'password123', // Demo mode - plain password
      firstName: 'Returning',
      lastName: 'Guest',
      phone: '(555) 123-4567',
      address: '123 Main St, Anytown, USA',
      organizationSlug: 'demo-campground',
      createdAt: '2025-06-15T10:00:00Z',
      lastLoginAt: '2025-12-28T14:30:00Z',
    },
  ];
}

function getDefaultGuestBookings(): GuestBooking[] {
  return [
    {
      id: 'booking-guest-1',
      confirmationNumber: 'BK-2025-100001',
      resourceName: 'Site A1',
      resourceType: 'Tent Campsite',
      checkInDate: '2025-07-01',
      checkOutDate: '2025-07-04',
      totalAmount: 150,
      status: 'completed',
      createdAt: '2025-06-15T10:00:00Z',
      guestEmail: 'returning@example.com',
      organizationSlug: 'demo-campground',
      organizationName: 'Pine Valley Campground',
    },
    {
      id: 'booking-guest-2',
      confirmationNumber: 'BK-2025-100002',
      resourceName: 'Cabin 1',
      resourceType: 'Rustic Cabin',
      checkInDate: '2025-09-15',
      checkOutDate: '2025-09-18',
      totalAmount: 450,
      status: 'completed',
      createdAt: '2025-08-20T09:00:00Z',
      guestEmail: 'returning@example.com',
      organizationSlug: 'demo-campground',
      organizationName: 'Pine Valley Campground',
    },
  ];
}

// Get all guest accounts
export function getGuestAccounts(): GuestAccount[] {
  if (typeof window === 'undefined') return getDefaultGuestAccounts();

  const stored = localStorage.getItem(GUEST_ACCOUNTS_KEY);
  if (!stored) {
    const defaults = getDefaultGuestAccounts();
    localStorage.setItem(GUEST_ACCOUNTS_KEY, JSON.stringify(defaults));
    return defaults;
  }

  try {
    return JSON.parse(stored);
  } catch {
    return getDefaultGuestAccounts();
  }
}

// Get guest bookings
export function getGuestBookings(): GuestBooking[] {
  if (typeof window === 'undefined') return getDefaultGuestBookings();

  const stored = localStorage.getItem(GUEST_BOOKINGS_KEY);
  if (!stored) {
    const defaults = getDefaultGuestBookings();
    localStorage.setItem(GUEST_BOOKINGS_KEY, JSON.stringify(defaults));
    return defaults;
  }

  try {
    return JSON.parse(stored);
  } catch {
    return getDefaultGuestBookings();
  }
}

// Get bookings for a specific guest
export function getBookingsForGuest(email: string, organizationSlug?: string): GuestBooking[] {
  const bookings = getGuestBookings();
  return bookings.filter(b =>
    b.guestEmail.toLowerCase() === email.toLowerCase() &&
    (!organizationSlug || b.organizationSlug === organizationSlug)
  );
}

// Create a new guest account
export function createGuestAccount(account: Omit<GuestAccount, 'id' | 'createdAt' | 'lastLoginAt'>): GuestAccount {
  const accounts = getGuestAccounts();

  // Check if email already exists for this org
  const existing = accounts.find(a =>
    a.email.toLowerCase() === account.email.toLowerCase() &&
    a.organizationSlug === account.organizationSlug
  );

  if (existing) {
    throw new Error('An account with this email already exists');
  }

  const newAccount: GuestAccount = {
    ...account,
    id: `guest-${Date.now()}`,
    createdAt: new Date().toISOString(),
    lastLoginAt: null,
  };

  accounts.push(newAccount);
  localStorage.setItem(GUEST_ACCOUNTS_KEY, JSON.stringify(accounts));

  return newAccount;
}

// Add a booking for a guest
export function addGuestBooking(booking: Omit<GuestBooking, 'id' | 'createdAt'>): GuestBooking {
  const bookings = getGuestBookings();

  const newBooking: GuestBooking = {
    ...booking,
    id: `booking-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };

  bookings.push(newBooking);
  localStorage.setItem(GUEST_BOOKINGS_KEY, JSON.stringify(bookings));

  return newBooking;
}

// Login guest
export function loginGuest(email: string, password: string, organizationSlug: string): GuestAccount | null {
  const accounts = getGuestAccounts();

  const account = accounts.find(a =>
    a.email.toLowerCase() === email.toLowerCase() &&
    a.organizationSlug === organizationSlug &&
    a.passwordHash === password // Demo mode - plain password comparison
  );

  if (account) {
    // Update last login
    account.lastLoginAt = new Date().toISOString();
    localStorage.setItem(GUEST_ACCOUNTS_KEY, JSON.stringify(accounts));

    // Set session
    setGuestSession(account, organizationSlug);

    return account;
  }

  return null;
}

// Get current guest session
export function getGuestSession(organizationSlug: string): GuestAccount | null {
  if (typeof window === 'undefined') return null;

  const stored = sessionStorage.getItem(`${GUEST_SESSION_KEY}_${organizationSlug}`);
  if (!stored) return null;

  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
}

// Set guest session
export function setGuestSession(account: GuestAccount, organizationSlug: string): void {
  sessionStorage.setItem(`${GUEST_SESSION_KEY}_${organizationSlug}`, JSON.stringify(account));
}

// Clear guest session
export function clearGuestSession(organizationSlug: string): void {
  sessionStorage.removeItem(`${GUEST_SESSION_KEY}_${organizationSlug}`);
}

// Get guest account by email for pre-filling
export function getGuestByEmail(email: string, organizationSlug: string): GuestAccount | null {
  const accounts = getGuestAccounts();
  return accounts.find(a =>
    a.email.toLowerCase() === email.toLowerCase() &&
    a.organizationSlug === organizationSlug
  ) || null;
}

// ============================================
// BLACKLIST MANAGEMENT
// ============================================

export interface BlacklistEntry {
  id: string;
  guestEmail: string;
  organizationSlug: string | null; // null = all organizations
  reason: string;
  createdAt: string;
  createdBy: string;
  isActive: boolean;
}

const BLACKLIST_KEY = 'oms_guest_blacklist';

function getDefaultBlacklist(): BlacklistEntry[] {
  return [
    {
      id: 'blacklist-1',
      guestEmail: 'banned@example.com',
      organizationSlug: null,
      reason: 'Property damage - broke cabin window and refused to pay for repairs',
      createdAt: '2025-05-10T08:00:00Z',
      createdBy: 'admin@pinevalley.com',
      isActive: true,
    },
  ];
}

export function getBlacklistEntries(organizationSlug?: string): BlacklistEntry[] {
  if (typeof window === 'undefined') return getDefaultBlacklist();

  const stored = localStorage.getItem(BLACKLIST_KEY);
  let entries: BlacklistEntry[];

  if (!stored) {
    entries = getDefaultBlacklist();
    localStorage.setItem(BLACKLIST_KEY, JSON.stringify(entries));
  } else {
    try {
      entries = JSON.parse(stored);
    } catch {
      entries = getDefaultBlacklist();
    }
  }

  if (organizationSlug) {
    return entries.filter(e => e.organizationSlug === null || e.organizationSlug === organizationSlug);
  }
  return entries;
}

export function isGuestBlacklisted(email: string, organizationSlug: string): BlacklistEntry | null {
  const entries = getBlacklistEntries(organizationSlug);
  return entries.find(e =>
    e.isActive &&
    e.guestEmail.toLowerCase() === email.toLowerCase() &&
    (e.organizationSlug === null || e.organizationSlug === organizationSlug)
  ) || null;
}

export function addToBlacklist(
  guestEmail: string,
  reason: string,
  createdBy: string,
  organizationSlug: string | null
): BlacklistEntry {
  const entries = getBlacklistEntries();

  const newEntry: BlacklistEntry = {
    id: `blacklist-${Date.now()}`,
    guestEmail: guestEmail.toLowerCase(),
    organizationSlug,
    reason,
    createdAt: new Date().toISOString(),
    createdBy,
    isActive: true,
  };

  entries.push(newEntry);
  localStorage.setItem(BLACKLIST_KEY, JSON.stringify(entries));
  return newEntry;
}

export function removeFromBlacklist(entryId: string): boolean {
  const entries = getBlacklistEntries();
  const index = entries.findIndex(e => e.id === entryId);

  if (index === -1) return false;

  entries[index] = { ...entries[index]!, isActive: false };
  localStorage.setItem(BLACKLIST_KEY, JSON.stringify(entries));
  return true;
}

export function reactivateBlacklist(entryId: string): boolean {
  const entries = getBlacklistEntries();
  const index = entries.findIndex(e => e.id === entryId);

  if (index === -1) return false;

  entries[index] = { ...entries[index]!, isActive: true };
  localStorage.setItem(BLACKLIST_KEY, JSON.stringify(entries));
  return true;
}

// ============================================
// VIP GUEST MANAGEMENT
// ============================================

export interface VIPGuest {
  id: string;
  guestEmail: string;
  organizationSlug: string;
  notes: string;
  preferences: string;
  totalBookings: number;
  totalSpent: number;
  createdAt: string;
  updatedAt: string;
}

const VIP_GUESTS_KEY = 'oms_vip_guests';

function getDefaultVIPGuests(): VIPGuest[] {
  return [
    {
      id: 'vip-1',
      guestEmail: 'returning@example.com',
      organizationSlug: 'demo-campground',
      notes: 'Loyal customer since 2020. Prefers cabin with lake view.',
      preferences: 'Quiet location, early check-in when available, extra towels',
      totalBookings: 12,
      totalSpent: 3500,
      createdAt: '2025-01-15T10:00:00Z',
      updatedAt: '2025-12-20T14:00:00Z',
    },
  ];
}

export function getVIPGuests(organizationSlug: string): VIPGuest[] {
  if (typeof window === 'undefined') return getDefaultVIPGuests().filter(v => v.organizationSlug === organizationSlug);

  const stored = localStorage.getItem(VIP_GUESTS_KEY);
  let vips: VIPGuest[];

  if (!stored) {
    vips = getDefaultVIPGuests();
    localStorage.setItem(VIP_GUESTS_KEY, JSON.stringify(vips));
  } else {
    try {
      vips = JSON.parse(stored);
    } catch {
      vips = getDefaultVIPGuests();
    }
  }

  return vips.filter(v => v.organizationSlug === organizationSlug);
}

export function isGuestVIP(email: string, organizationSlug: string): VIPGuest | null {
  const vips = getVIPGuests(organizationSlug);
  return vips.find(v => v.guestEmail.toLowerCase() === email.toLowerCase()) || null;
}

export function addVIPGuest(
  guestEmail: string,
  organizationSlug: string,
  notes: string,
  preferences: string
): VIPGuest {
  const stored = localStorage.getItem(VIP_GUESTS_KEY);
  let vips: VIPGuest[];

  try {
    vips = stored ? JSON.parse(stored) : getDefaultVIPGuests();
  } catch {
    vips = getDefaultVIPGuests();
  }

  // Check if already VIP
  const existing = vips.find(v =>
    v.guestEmail.toLowerCase() === guestEmail.toLowerCase() &&
    v.organizationSlug === organizationSlug
  );

  if (existing) {
    throw new Error('Guest is already a VIP');
  }

  // Get booking stats
  const bookings = getBookingsForGuest(guestEmail, organizationSlug);
  const totalBookings = bookings.length;
  const totalSpent = bookings.reduce((sum, b) => sum + b.totalAmount, 0);

  const newVIP: VIPGuest = {
    id: `vip-${Date.now()}`,
    guestEmail: guestEmail.toLowerCase(),
    organizationSlug,
    notes,
    preferences,
    totalBookings,
    totalSpent,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  vips.push(newVIP);
  localStorage.setItem(VIP_GUESTS_KEY, JSON.stringify(vips));
  return newVIP;
}

export function updateVIPGuest(
  vipId: string,
  updates: Partial<Pick<VIPGuest, 'notes' | 'preferences'>>
): VIPGuest | null {
  const stored = localStorage.getItem(VIP_GUESTS_KEY);
  let vips: VIPGuest[];

  try {
    vips = stored ? JSON.parse(stored) : getDefaultVIPGuests();
  } catch {
    vips = getDefaultVIPGuests();
  }

  const index = vips.findIndex(v => v.id === vipId);
  if (index === -1) return null;

  const existing = vips[index];
  if (!existing) return null;

  const updated: VIPGuest = {
    ...existing,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  vips[index] = updated;
  localStorage.setItem(VIP_GUESTS_KEY, JSON.stringify(vips));
  return updated;
}

export function removeVIPStatus(vipId: string): boolean {
  const stored = localStorage.getItem(VIP_GUESTS_KEY);
  let vips: VIPGuest[];

  try {
    vips = stored ? JSON.parse(stored) : getDefaultVIPGuests();
  } catch {
    vips = getDefaultVIPGuests();
  }

  const index = vips.findIndex(v => v.id === vipId);
  if (index === -1) return false;

  vips.splice(index, 1);
  localStorage.setItem(VIP_GUESTS_KEY, JSON.stringify(vips));
  return true;
}

// ============================================
// ADMIN GUEST MANAGEMENT
// ============================================

export interface AdminGuestView {
  account: GuestAccount;
  bookings: GuestBooking[];
  totalBookings: number;
  totalSpent: number;
  isVIP: boolean;
  vipInfo: VIPGuest | null;
  isBlacklisted: boolean;
  blacklistInfo: BlacklistEntry | null;
}

export function getAdminGuestList(organizationSlug: string): AdminGuestView[] {
  const accounts = getGuestAccounts().filter(a => a.organizationSlug === organizationSlug);

  return accounts.map(account => {
    const bookings = getBookingsForGuest(account.email, organizationSlug);
    const vipInfo = isGuestVIP(account.email, organizationSlug);
    const blacklistInfo = isGuestBlacklisted(account.email, organizationSlug);

    return {
      account,
      bookings,
      totalBookings: bookings.length,
      totalSpent: bookings.reduce((sum, b) => sum + b.totalAmount, 0),
      isVIP: vipInfo !== null,
      vipInfo,
      isBlacklisted: blacklistInfo !== null,
      blacklistInfo,
    };
  });
}

export function searchGuests(organizationSlug: string, query: string): AdminGuestView[] {
  const allGuests = getAdminGuestList(organizationSlug);
  const lowerQuery = query.toLowerCase();

  return allGuests.filter(g =>
    g.account.email.toLowerCase().includes(lowerQuery) ||
    g.account.firstName.toLowerCase().includes(lowerQuery) ||
    g.account.lastName.toLowerCase().includes(lowerQuery) ||
    g.account.phone.includes(query)
  );
}
