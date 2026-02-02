// Waitlist data store using localStorage for demo purposes
// In production, this would be stored in the database

export interface WaitlistEntry {
  id: string;
  organizationSlug: string;
  checkInDate: string;
  checkOutDate: string;
  resourceTypeId: string;
  resourceTypeName: string;
  adults: number;
  children: number;
  guestFirstName: string;
  guestLastName: string;
  guestEmail: string;
  guestPhone: string;
  notes: string;
  position: number;
  status: 'waiting' | 'notified' | 'promoted' | 'expired' | 'cancelled';
  notifiedAt?: string;
  promotedAt?: string;
  createdAt: string;
  updatedAt: string;
}

const WAITLIST_STORAGE_KEY = 'oms_waitlist';

// Get all waitlist entries
export function getWaitlistEntries(): WaitlistEntry[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(WAITLIST_STORAGE_KEY);
  if (!stored) return [];
  try {
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

// Get waitlist entries for a specific organization
export function getWaitlistByOrg(organizationSlug: string): WaitlistEntry[] {
  return getWaitlistEntries().filter(entry => entry.organizationSlug === organizationSlug);
}

// Get waitlist entries for specific dates and resource type
export function getWaitlistForDates(
  organizationSlug: string,
  checkInDate: string,
  checkOutDate: string,
  resourceTypeId?: string
): WaitlistEntry[] {
  return getWaitlistEntries().filter(entry => {
    if (entry.organizationSlug !== organizationSlug) return false;
    if (entry.status !== 'waiting' && entry.status !== 'notified') return false;

    // Check for overlapping dates
    const entryStart = new Date(entry.checkInDate);
    const entryEnd = new Date(entry.checkOutDate);
    const searchStart = new Date(checkInDate);
    const searchEnd = new Date(checkOutDate);

    const overlaps = entryStart < searchEnd && entryEnd > searchStart;

    if (resourceTypeId && entry.resourceTypeId !== resourceTypeId) return false;

    return overlaps;
  });
}

// Get the next position number for waitlist
export function getNextWaitlistPosition(
  organizationSlug: string,
  checkInDate: string,
  checkOutDate: string,
  resourceTypeId: string
): number {
  const entries = getWaitlistForDates(organizationSlug, checkInDate, checkOutDate, resourceTypeId);
  if (entries.length === 0) return 1;
  return Math.max(...entries.map(e => e.position)) + 1;
}

// Add a new waitlist entry
export function addWaitlistEntry(entry: Omit<WaitlistEntry, 'id' | 'position' | 'createdAt' | 'updatedAt'>): WaitlistEntry {
  const entries = getWaitlistEntries();
  const position = getNextWaitlistPosition(
    entry.organizationSlug,
    entry.checkInDate,
    entry.checkOutDate,
    entry.resourceTypeId
  );

  const newEntry: WaitlistEntry = {
    ...entry,
    id: `wl-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    position,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  entries.push(newEntry);
  localStorage.setItem(WAITLIST_STORAGE_KEY, JSON.stringify(entries));

  return newEntry;
}

// Update a waitlist entry
export function updateWaitlistEntry(id: string, updates: Partial<WaitlistEntry>): WaitlistEntry | null {
  const entries = getWaitlistEntries();
  const index = entries.findIndex(e => e.id === id);
  if (index === -1) return null;

  const existingEntry = entries[index];
  if (!existingEntry) return null;

  entries[index] = {
    ...existingEntry,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  localStorage.setItem(WAITLIST_STORAGE_KEY, JSON.stringify(entries));
  return entries[index] ?? null;
}

// Mark entry as notified (availability opened up)
export function notifyWaitlistEntry(id: string): WaitlistEntry | null {
  return updateWaitlistEntry(id, {
    status: 'notified',
    notifiedAt: new Date().toISOString(),
  });
}

// Promote entry to booking (when admin converts waitlist to booking)
export function promoteWaitlistEntry(id: string): WaitlistEntry | null {
  return updateWaitlistEntry(id, {
    status: 'promoted',
    promotedAt: new Date().toISOString(),
  });
}

// Cancel a waitlist entry
export function cancelWaitlistEntry(id: string): WaitlistEntry | null {
  return updateWaitlistEntry(id, {
    status: 'cancelled',
  });
}

// Delete a waitlist entry
export function deleteWaitlistEntry(id: string): boolean {
  const entries = getWaitlistEntries();
  const filtered = entries.filter(e => e.id !== id);
  if (filtered.length === entries.length) return false;
  localStorage.setItem(WAITLIST_STORAGE_KEY, JSON.stringify(filtered));
  return true;
}

// Get waitlist count for a date range (useful for displaying to guests)
export function getWaitlistCount(
  organizationSlug: string,
  checkInDate: string,
  checkOutDate: string,
  resourceTypeId: string
): number {
  return getWaitlistForDates(organizationSlug, checkInDate, checkOutDate, resourceTypeId).length;
}

// Get entry by ID
export function getWaitlistEntryById(id: string): WaitlistEntry | null {
  const entries = getWaitlistEntries();
  return entries.find(e => e.id === id) || null;
}

// Get active waitlist entries (waiting or notified) for an organization
export function getActiveWaitlistByOrg(organizationSlug: string): WaitlistEntry[] {
  return getWaitlistEntries().filter(
    entry => entry.organizationSlug === organizationSlug &&
    (entry.status === 'waiting' || entry.status === 'notified')
  ).sort((a, b) => a.position - b.position);
}

// Get waitlist entries for a specific guest by email
export function getWaitlistByGuestEmail(email: string, organizationSlug?: string): WaitlistEntry[] {
  const normalizedEmail = email.toLowerCase();
  return getWaitlistEntries()
    .filter(entry => {
      const matches = entry.guestEmail.toLowerCase() === normalizedEmail;
      if (organizationSlug) {
        return matches && entry.organizationSlug === organizationSlug;
      }
      return matches;
    })
    .sort((a, b) => {
      // Sort by active status first, then by check-in date
      const aActive = a.status === 'waiting' || a.status === 'notified';
      const bActive = b.status === 'waiting' || b.status === 'notified';
      if (aActive && !bActive) return -1;
      if (!aActive && bActive) return 1;
      return new Date(a.checkInDate).getTime() - new Date(b.checkInDate).getTime();
    });
}

// Reorder waitlist positions after a change
export function reorderWaitlistPositions(
  organizationSlug: string,
  checkInDate: string,
  checkOutDate: string,
  resourceTypeId: string
): void {
  const entries = getWaitlistEntries();
  const relevantEntries = entries.filter(e =>
    e.organizationSlug === organizationSlug &&
    e.checkInDate === checkInDate &&
    e.checkOutDate === checkOutDate &&
    e.resourceTypeId === resourceTypeId &&
    (e.status === 'waiting' || e.status === 'notified')
  );

  // Sort by original position and reassign
  relevantEntries.sort((a, b) => a.position - b.position);
  relevantEntries.forEach((entry, index) => {
    const fullIndex = entries.findIndex(e => e.id === entry.id);
    const existingEntry = entries[fullIndex];
    if (fullIndex !== -1 && existingEntry) {
      existingEntry.position = index + 1;
    }
  });

  localStorage.setItem(WAITLIST_STORAGE_KEY, JSON.stringify(entries));
}
