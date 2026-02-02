/**
 * Booking Modification Request Store
 * Allows guests to request changes to their bookings for admin approval
 */

export type ModificationType = 'dates' | 'resource' | 'guests' | 'extras';

export interface ModificationRequest {
  id: string;
  bookingId: string;
  confirmationNumber: string;
  organizationSlug: string;
  guestName: string;
  guestEmail: string;
  type: ModificationType;
  currentValue: string;
  requestedValue: string;
  reason: string;
  status: 'pending' | 'approved' | 'denied';
  pricingImpact?: {
    originalAmount: number;
    newAmount: number;
    difference: number;
  };
  adminNotes?: string;
  processedBy?: string;
  processedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ModificationSettings {
  enabled: boolean;
  allowDateChanges: boolean;
  allowResourceChanges: boolean;
  allowGuestCountChanges: boolean;
  allowExtrasChanges: boolean;
  requireReason: boolean;
  autoApproveMinorChanges: boolean;
  minorChangeDaysThreshold: number; // Auto-approve date changes within X days
  notifyAdminOnRequest: boolean;
  notifyGuestOnDecision: boolean;
  maxPendingRequestsPerBooking: number;
}

const MODIFICATION_REQUESTS_KEY = 'oms-modification-requests';
const MODIFICATION_SETTINGS_KEY = 'oms-modification-settings';

// Default settings
const defaultSettings: ModificationSettings = {
  enabled: true,
  allowDateChanges: true,
  allowResourceChanges: true,
  allowGuestCountChanges: true,
  allowExtrasChanges: true,
  requireReason: true,
  autoApproveMinorChanges: false,
  minorChangeDaysThreshold: 2,
  notifyAdminOnRequest: true,
  notifyGuestOnDecision: true,
  maxPendingRequestsPerBooking: 3,
};

// Sample modification requests for demo
const sampleRequests: ModificationRequest[] = [
  {
    id: 'mod-001',
    bookingId: 'BK-2025-001234',
    confirmationNumber: 'BK-2025-001234',
    organizationSlug: 'demo-campground',
    guestName: 'John Smith',
    guestEmail: 'john.smith@example.com',
    type: 'dates',
    currentValue: 'Jan 15-18, 2025',
    requestedValue: 'Jan 16-19, 2025',
    reason: 'Work schedule changed, need to arrive a day later.',
    status: 'pending',
    pricingImpact: {
      originalAmount: 162.00,
      newAmount: 162.00,
      difference: 0,
    },
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'mod-002',
    bookingId: 'BK-2025-001235',
    confirmationNumber: 'BK-2025-001235',
    organizationSlug: 'demo-campground',
    guestName: 'Sarah Johnson',
    guestEmail: 'sarah.j@example.com',
    type: 'guests',
    currentValue: '4 adults, 0 children',
    requestedValue: '4 adults, 2 children',
    reason: 'Our kids can now join us for the trip!',
    status: 'approved',
    pricingImpact: {
      originalAmount: 280.00,
      newAmount: 310.00,
      difference: 30.00,
    },
    adminNotes: 'Site can accommodate additional guests. Additional fee applied.',
    processedBy: 'admin@example.com',
    processedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'mod-003',
    bookingId: 'BK-2025-001236',
    confirmationNumber: 'BK-2025-001236',
    organizationSlug: 'demo-campground',
    guestName: 'Michael Chen',
    guestEmail: 'michael.c@example.com',
    type: 'resource',
    currentValue: 'Site A2 - Forest',
    requestedValue: 'Site A1 - Lakefront',
    reason: 'Would prefer a lakefront site for fishing.',
    status: 'denied',
    adminNotes: 'Site A1 is not available for the requested dates.',
    processedBy: 'admin@example.com',
    processedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
  },
];

// Settings management
export function getModificationSettings(orgSlug: string): ModificationSettings {
  if (typeof window === 'undefined') return defaultSettings;

  try {
    const stored = localStorage.getItem(`${MODIFICATION_SETTINGS_KEY}-${orgSlug}`);
    if (stored) {
      return { ...defaultSettings, ...JSON.parse(stored) };
    }
  } catch {
    // Ignore
  }
  return defaultSettings;
}

export function saveModificationSettings(orgSlug: string, settings: Partial<ModificationSettings>): void {
  if (typeof window === 'undefined') return;

  const current = getModificationSettings(orgSlug);
  const updated = { ...current, ...settings };
  localStorage.setItem(`${MODIFICATION_SETTINGS_KEY}-${orgSlug}`, JSON.stringify(updated));
}

// Request management
export function getAllModificationRequests(orgSlug?: string): ModificationRequest[] {
  if (typeof window === 'undefined') return sampleRequests;

  try {
    const stored = localStorage.getItem(MODIFICATION_REQUESTS_KEY);
    if (stored) {
      const requests = JSON.parse(stored) as ModificationRequest[];
      if (orgSlug) {
        return requests.filter(r => r.organizationSlug === orgSlug);
      }
      return requests;
    }
  } catch {
    // Ignore
  }
  return sampleRequests;
}

export function getModificationRequestsByBooking(confirmationNumber: string): ModificationRequest[] {
  const all = getAllModificationRequests();
  return all.filter(r => r.confirmationNumber === confirmationNumber);
}

export function getPendingModificationRequests(orgSlug?: string): ModificationRequest[] {
  const all = getAllModificationRequests(orgSlug);
  return all.filter(r => r.status === 'pending');
}

export function getModificationRequestById(id: string): ModificationRequest | null {
  const all = getAllModificationRequests();
  return all.find(r => r.id === id) || null;
}

export function createModificationRequest(
  request: Omit<ModificationRequest, 'id' | 'status' | 'createdAt' | 'updatedAt'>
): ModificationRequest {
  const newRequest: ModificationRequest = {
    ...request,
    id: `mod-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    status: 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    const all = getAllModificationRequests();
    all.push(newRequest);
    localStorage.setItem(MODIFICATION_REQUESTS_KEY, JSON.stringify(all));
  }

  return newRequest;
}

export function updateModificationRequest(
  id: string,
  updates: Partial<ModificationRequest>
): ModificationRequest | null {
  if (typeof window === 'undefined') return null;

  const all = getAllModificationRequests();
  const index = all.findIndex(r => r.id === id);

  if (index === -1) return null;

  const current = all[index];
  if (!current) return null;

  const updated = {
    ...current,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  all[index] = updated;

  localStorage.setItem(MODIFICATION_REQUESTS_KEY, JSON.stringify(all));
  return updated;
}

export function approveModificationRequest(
  id: string,
  adminEmail: string,
  notes?: string
): ModificationRequest | null {
  return updateModificationRequest(id, {
    status: 'approved',
    processedBy: adminEmail,
    processedAt: new Date().toISOString(),
    adminNotes: notes,
  });
}

export function denyModificationRequest(
  id: string,
  adminEmail: string,
  notes?: string
): ModificationRequest | null {
  return updateModificationRequest(id, {
    status: 'denied',
    processedBy: adminEmail,
    processedAt: new Date().toISOString(),
    adminNotes: notes,
  });
}

export function deleteModificationRequest(id: string): boolean {
  if (typeof window === 'undefined') return false;

  const all = getAllModificationRequests();
  const filtered = all.filter(r => r.id !== id);

  if (filtered.length === all.length) return false;

  localStorage.setItem(MODIFICATION_REQUESTS_KEY, JSON.stringify(filtered));
  return true;
}

// Stats
export function getModificationRequestStats(orgSlug?: string) {
  const all = getAllModificationRequests(orgSlug);

  const pending = all.filter(r => r.status === 'pending').length;
  const approved = all.filter(r => r.status === 'approved').length;
  const denied = all.filter(r => r.status === 'denied').length;

  const byType = {
    dates: all.filter(r => r.type === 'dates').length,
    resource: all.filter(r => r.type === 'resource').length,
    guests: all.filter(r => r.type === 'guests').length,
    extras: all.filter(r => r.type === 'extras').length,
  };

  const approvalRate = (approved + denied) > 0
    ? Math.round((approved / (approved + denied)) * 100)
    : 0;

  return {
    total: all.length,
    pending,
    approved,
    denied,
    byType,
    approvalRate,
  };
}

// Helper to format modification type for display
export function formatModificationType(type: ModificationType): string {
  const labels: Record<ModificationType, string> = {
    dates: 'Date Change',
    resource: 'Resource Change',
    guests: 'Guest Count Change',
    extras: 'Extras Change',
  };
  return labels[type] || type;
}

// Check if a booking can have more modification requests
export function canRequestModification(confirmationNumber: string, orgSlug: string): boolean {
  const settings = getModificationSettings(orgSlug);
  if (!settings.enabled) return false;

  const existing = getModificationRequestsByBooking(confirmationNumber);
  const pendingCount = existing.filter(r => r.status === 'pending').length;

  return pendingCount < settings.maxPendingRequestsPerBooking;
}
