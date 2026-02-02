/**
 * Overbooking Store
 * Manages overbooking settings, overflow resources, and overbooked booking tracking
 */

export interface OverbookingSettings {
  organizationId: string;
  isEnabled: boolean;
  lastUpdated: string;
}

export interface ResourceTypeOverbookingConfig {
  id: string;
  organizationId: string;
  resourceTypeId: string;
  resourceTypeName: string;
  isEnabled: boolean;
  overbookingLimitPercent: number; // e.g., 5 = 5% overbooking allowed
  overflowResourceTypeId: string | null; // Resource type to use for overflow
  overflowResourceTypeName: string | null;
  autoAssignOverflow: boolean; // Automatically assign overflow resource when available
  notifyGuestOnAssignment: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OverbookedBooking {
  id: string;
  organizationId: string;
  bookingId: string;
  confirmationNumber: string;
  guestName: string;
  guestEmail: string;
  resourceTypeId: string;
  resourceTypeName: string;
  requestedResourceId: string | null;
  requestedResourceName: string | null;
  assignedResourceId: string | null;
  assignedResourceName: string | null;
  checkInDate: string;
  checkOutDate: string;
  status: 'pending_assignment' | 'assigned' | 'walked' | 'resolved';
  resolvedBy: string | null;
  resolvedAt: string | null;
  notes: string;
  walkCompensation: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface OverbookingReport {
  organizationId: string;
  period: string;
  totalOverbookings: number;
  resolvedOverbookings: number;
  walkedGuests: number;
  walkRate: number;
  totalCompensation: number;
  byResourceType: {
    resourceTypeId: string;
    resourceTypeName: string;
    overbookings: number;
    walked: number;
  }[];
}

// Default settings per organization
const defaultSettings: Omit<OverbookingSettings, 'organizationId'> = {
  isEnabled: false,
  lastUpdated: new Date().toISOString(),
};

// Demo resource types (should match the existing resource types in the system)
const demoResourceTypes = [
  { id: 'tent', name: 'Tent Campsite' },
  { id: 'rv', name: 'RV Site' },
  { id: 'cabin', name: 'Rustic Cabin' },
];

// Demo overbooked bookings for demo purposes
const demoOverbookedBookings: OverbookedBooking[] = [
  {
    id: 'ob-1',
    organizationId: 'demo-campground',
    bookingId: 'bk-ob-1',
    confirmationNumber: 'BK-2026-501',
    guestName: 'Michael Roberts',
    guestEmail: 'michael.roberts@email.com',
    resourceTypeId: 'tent',
    resourceTypeName: 'Tent Campsite',
    requestedResourceId: null,
    requestedResourceName: null,
    assignedResourceId: null,
    assignedResourceName: null,
    checkInDate: '2026-01-15',
    checkOutDate: '2026-01-18',
    status: 'pending_assignment',
    resolvedBy: null,
    resolvedAt: null,
    notes: 'Guest requested waterfront site if possible',
    walkCompensation: null,
    createdAt: '2026-01-09T10:00:00Z',
    updatedAt: '2026-01-09T10:00:00Z',
  },
  {
    id: 'ob-2',
    organizationId: 'demo-campground',
    bookingId: 'bk-ob-2',
    confirmationNumber: 'BK-2026-502',
    guestName: 'Sarah Thompson',
    guestEmail: 'sarah.t@email.com',
    resourceTypeId: 'rv',
    resourceTypeName: 'RV Site',
    requestedResourceId: null,
    requestedResourceName: null,
    assignedResourceId: 'rv-05',
    assignedResourceName: 'RV Site 05 (Overflow)',
    checkInDate: '2026-01-12',
    checkOutDate: '2026-01-14',
    status: 'assigned',
    resolvedBy: 'admin@example.com',
    resolvedAt: '2026-01-10T14:30:00Z',
    notes: 'Assigned overflow site - guest notified',
    walkCompensation: null,
    createdAt: '2026-01-08T09:00:00Z',
    updatedAt: '2026-01-10T14:30:00Z',
  },
];

// In-memory stores
const settingsStore: Map<string, OverbookingSettings> = new Map();
const configStore: Map<string, ResourceTypeOverbookingConfig[]> = new Map();
const overbookedBookingsStore: Map<string, OverbookedBooking[]> = new Map();

// Initialize demo data
function initializeDemoData(organizationId: string) {
  if (!settingsStore.has(organizationId)) {
    settingsStore.set(organizationId, {
      ...defaultSettings,
      organizationId,
      isEnabled: true, // Enable by default for demo
    });
  }

  if (!configStore.has(organizationId)) {
    const configs: ResourceTypeOverbookingConfig[] = demoResourceTypes.map((rt, index) => ({
      id: `config-${rt.id}`,
      organizationId,
      resourceTypeId: rt.id,
      resourceTypeName: rt.name,
      isEnabled: index < 2, // Enable for first two types
      overbookingLimitPercent: 5,
      overflowResourceTypeId: index === 0 ? 'cabin' : null, // Tent overflow to cabin
      overflowResourceTypeName: index === 0 ? 'Rustic Cabin' : null,
      autoAssignOverflow: false,
      notifyGuestOnAssignment: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));
    configStore.set(organizationId, configs);
  }

  if (!overbookedBookingsStore.has(organizationId)) {
    overbookedBookingsStore.set(
      organizationId,
      demoOverbookedBookings.filter(b => b.organizationId === organizationId)
    );
  }
}

/**
 * Get overbooking settings for an organization
 */
export function getOverbookingSettings(organizationId: string): OverbookingSettings {
  initializeDemoData(organizationId);
  return settingsStore.get(organizationId)!;
}

/**
 * Update overbooking settings
 */
export function updateOverbookingSettings(
  organizationId: string,
  updates: Partial<OverbookingSettings>
): OverbookingSettings {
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
 * Get resource type overbooking configurations
 */
export function getResourceTypeConfigs(organizationId: string): ResourceTypeOverbookingConfig[] {
  initializeDemoData(organizationId);
  return configStore.get(organizationId) || [];
}

/**
 * Update a resource type overbooking config
 */
export function updateResourceTypeConfig(
  organizationId: string,
  configId: string,
  updates: Partial<ResourceTypeOverbookingConfig>
): ResourceTypeOverbookingConfig | null {
  initializeDemoData(organizationId);
  const configs = configStore.get(organizationId) || [];
  const index = configs.findIndex(c => c.id === configId);
  if (index === -1) return null;

  const current = configs[index];
  if (!current) return null;

  const updated = {
    ...current,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  configs[index] = updated;
  configStore.set(organizationId, configs);
  return updated;
}

/**
 * Get overbooked bookings
 */
export function getOverbookedBookings(
  organizationId: string,
  status?: OverbookedBooking['status']
): OverbookedBooking[] {
  initializeDemoData(organizationId);
  let bookings = overbookedBookingsStore.get(organizationId) || [];
  if (status) {
    bookings = bookings.filter(b => b.status === status);
  }
  return bookings.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

/**
 * Get count of pending overbooked bookings
 */
export function getPendingOverbookingCount(organizationId: string): number {
  initializeDemoData(organizationId);
  const bookings = overbookedBookingsStore.get(organizationId) || [];
  return bookings.filter(b => b.status === 'pending_assignment').length;
}

/**
 * Add an overbooked booking
 */
export function addOverbookedBooking(
  booking: Omit<OverbookedBooking, 'id' | 'createdAt' | 'updatedAt'>
): OverbookedBooking {
  const id = `ob-${Date.now()}`;
  const now = new Date().toISOString();
  const newBooking: OverbookedBooking = {
    ...booking,
    id,
    createdAt: now,
    updatedAt: now,
  };

  const bookings = overbookedBookingsStore.get(booking.organizationId) || [];
  bookings.push(newBooking);
  overbookedBookingsStore.set(booking.organizationId, bookings);
  return newBooking;
}

/**
 * Assign a resource to an overbooked booking
 */
export function assignOverbookedBooking(
  organizationId: string,
  overbookingId: string,
  resourceId: string,
  resourceName: string,
  resolvedBy: string
): OverbookedBooking | null {
  const bookings = overbookedBookingsStore.get(organizationId) || [];
  const index = bookings.findIndex(b => b.id === overbookingId);
  if (index === -1) return null;

  const current = bookings[index];
  if (!current) return null;

  const updated = {
    ...current,
    assignedResourceId: resourceId,
    assignedResourceName: resourceName,
    status: 'assigned' as const,
    resolvedBy,
    resolvedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  bookings[index] = updated;
  overbookedBookingsStore.set(organizationId, bookings);
  return updated;
}

/**
 * Mark a booking as walked (guest couldn't be accommodated)
 */
export function markBookingAsWalked(
  organizationId: string,
  overbookingId: string,
  compensation: number,
  resolvedBy: string,
  notes?: string
): OverbookedBooking | null {
  const bookings = overbookedBookingsStore.get(organizationId) || [];
  const index = bookings.findIndex(b => b.id === overbookingId);
  if (index === -1) return null;

  const current = bookings[index];
  if (!current) return null;

  const updated = {
    ...current,
    status: 'walked' as const,
    walkCompensation: compensation,
    resolvedBy,
    resolvedAt: new Date().toISOString(),
    notes: notes ?? current.notes ?? '',
    updatedAt: new Date().toISOString(),
  };
  bookings[index] = updated;
  overbookedBookingsStore.set(organizationId, bookings);
  return updated;
}

/**
 * Get overbooking report/statistics
 */
export function getOverbookingReport(
  organizationId: string,
  startDate?: string,
  endDate?: string
): OverbookingReport {
  initializeDemoData(organizationId);
  const bookings = overbookedBookingsStore.get(organizationId) || [];

  let filteredBookings = bookings;
  if (startDate) {
    filteredBookings = filteredBookings.filter(b => b.checkInDate >= startDate);
  }
  if (endDate) {
    filteredBookings = filteredBookings.filter(b => b.checkInDate <= endDate);
  }

  const totalOverbookings = filteredBookings.length;
  const resolvedOverbookings = filteredBookings.filter(
    b => b.status === 'assigned' || b.status === 'resolved'
  ).length;
  const walkedGuests = filteredBookings.filter(b => b.status === 'walked').length;
  const totalCompensation = filteredBookings
    .filter(b => b.status === 'walked')
    .reduce((sum, b) => sum + (b.walkCompensation || 0), 0);

  // Group by resource type
  const byResourceType: OverbookingReport['byResourceType'] = [];
  const typeMap = new Map<string, { overbookings: number; walked: number; name: string }>();

  filteredBookings.forEach(b => {
    const current = typeMap.get(b.resourceTypeId) || {
      overbookings: 0,
      walked: 0,
      name: b.resourceTypeName,
    };
    current.overbookings++;
    if (b.status === 'walked') current.walked++;
    typeMap.set(b.resourceTypeId, current);
  });

  typeMap.forEach((value, key) => {
    byResourceType.push({
      resourceTypeId: key,
      resourceTypeName: value.name,
      overbookings: value.overbookings,
      walked: value.walked,
    });
  });

  return {
    organizationId,
    period: startDate && endDate ? `${startDate} to ${endDate}` : 'All Time',
    totalOverbookings,
    resolvedOverbookings,
    walkedGuests,
    walkRate: totalOverbookings > 0 ? (walkedGuests / totalOverbookings) * 100 : 0,
    totalCompensation,
    byResourceType,
  };
}

/**
 * Get available overflow resources for a resource type and date range
 */
export function getAvailableOverflowResources(
  organizationId: string,
  resourceTypeId: string,
  _checkInDate: string,
  _checkOutDate: string
): { id: string; name: string; type: string }[] {
  initializeDemoData(organizationId);

  // Demo available overflow resources
  const configs = getResourceTypeConfigs(organizationId);
  const config = configs.find(c => c.resourceTypeId === resourceTypeId);

  if (!config || !config.overflowResourceTypeId) {
    return [];
  }

  // Return demo overflow resources
  return [
    { id: 'overflow-1', name: `${config.overflowResourceTypeName} - Overflow 1`, type: config.overflowResourceTypeName || '' },
    { id: 'overflow-2', name: `${config.overflowResourceTypeName} - Overflow 2`, type: config.overflowResourceTypeName || '' },
  ];
}
