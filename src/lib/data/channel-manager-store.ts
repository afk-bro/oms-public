// OTA Channel Manager Store
// In-memory store for channel manager integration (Hipcamp, Airbnb, etc.)

export interface ChannelSettings {
  id: string;
  organizationId: string;
  channelName: string;
  channelType: 'hipcamp' | 'airbnb' | 'booking_com' | 'vrbo';
  isConnected: boolean;
  apiKey?: string;
  apiSecret?: string;
  accountId?: string;
  accountName?: string;
  twoWaySyncEnabled: boolean;
  autoAcceptBookings: boolean;
  lastSyncAt?: string;
  syncStatus: 'active' | 'paused' | 'error';
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ResourceMapping {
  id: string;
  organizationId: string;
  channelType: string;
  localResourceId: string;
  localResourceName: string;
  channelListingId: string;
  channelListingName: string;
  syncEnabled: boolean;
  lastSyncAt?: string;
}

export interface ChannelBooking {
  id: string;
  organizationId: string;
  channelType: string;
  channelBookingId: string;
  localBookingId?: string;
  guestName: string;
  guestEmail: string;
  resourceId: string;
  resourceName: string;
  checkIn: string;
  checkOut: string;
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'synced';
  syncDirection: 'inbound' | 'outbound';
  syncedAt?: string;
  createdAt: string;
}

export interface AvailabilitySync {
  id: string;
  organizationId: string;
  channelType: string;
  resourceId: string;
  date: string;
  isAvailable: boolean;
  syncStatus: 'pending' | 'synced' | 'failed';
  syncedAt?: string;
}

// Demo data stores
const channelSettingsStore = new Map<string, ChannelSettings[]>();
const resourceMappingsStore = new Map<string, ResourceMapping[]>();
const channelBookingsStore = new Map<string, ChannelBooking[]>();

// Initialize demo data
function initializeDemoData(organizationId: string): void {
  if (!channelSettingsStore.has(organizationId)) {
    channelSettingsStore.set(organizationId, [
      {
        id: 'channel-hipcamp',
        organizationId,
        channelName: 'Hipcamp',
        channelType: 'hipcamp',
        isConnected: true,
        apiKey: 'hc_live_xxxxx',
        accountId: 'HC-12345',
        accountName: 'Pine Valley Campground',
        twoWaySyncEnabled: true,
        autoAcceptBookings: true,
        lastSyncAt: new Date(Date.now() - 5 * 60000).toISOString(),
        syncStatus: 'active',
        createdAt: new Date(Date.now() - 60 * 24 * 60 * 60000).toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ]);
  }

  if (!resourceMappingsStore.has(organizationId)) {
    resourceMappingsStore.set(organizationId, [
      {
        id: 'map-1',
        organizationId,
        channelType: 'hipcamp',
        localResourceId: 'cabin-1',
        localResourceName: 'Cabin 1',
        channelListingId: 'HC-LIST-001',
        channelListingName: 'Rustic Forest Cabin',
        syncEnabled: true,
        lastSyncAt: new Date(Date.now() - 5 * 60000).toISOString(),
      },
      {
        id: 'map-2',
        organizationId,
        channelType: 'hipcamp',
        localResourceId: 'cabin-2',
        localResourceName: 'Cabin 2',
        channelListingId: 'HC-LIST-002',
        channelListingName: 'Mountain View Cabin',
        syncEnabled: true,
        lastSyncAt: new Date(Date.now() - 5 * 60000).toISOString(),
      },
      {
        id: 'map-3',
        organizationId,
        channelType: 'hipcamp',
        localResourceId: 'rv-1',
        localResourceName: 'RV Site 1',
        channelListingId: 'HC-LIST-003',
        channelListingName: 'Full Hookup RV Spot',
        syncEnabled: true,
        lastSyncAt: new Date(Date.now() - 5 * 60000).toISOString(),
      },
    ]);
  }

  if (!channelBookingsStore.has(organizationId)) {
    const now = new Date();
    channelBookingsStore.set(organizationId, [
      {
        id: 'cb-1',
        organizationId,
        channelType: 'hipcamp',
        channelBookingId: 'HC-BK-78901',
        localBookingId: 'BK-2026-130',
        guestName: 'Alex Thompson',
        guestEmail: 'alex.t@email.com',
        resourceId: 'cabin-1',
        resourceName: 'Cabin 1',
        checkIn: new Date(now.getTime() + 7 * 24 * 60 * 60000).toISOString().split('T')[0] ?? '',
        checkOut: new Date(now.getTime() + 10 * 24 * 60 * 60000).toISOString().split('T')[0] ?? '',
        totalAmount: 450.00,
        status: 'synced',
        syncDirection: 'inbound',
        syncedAt: new Date(now.getTime() - 2 * 60 * 60000).toISOString(),
        createdAt: new Date(now.getTime() - 3 * 60 * 60000).toISOString(),
      },
      {
        id: 'cb-2',
        organizationId,
        channelType: 'hipcamp',
        channelBookingId: 'HC-BK-78902',
        localBookingId: 'BK-2026-131',
        guestName: 'Jamie Wilson',
        guestEmail: 'jamie.w@email.com',
        resourceId: 'rv-1',
        resourceName: 'RV Site 1',
        checkIn: new Date(now.getTime() + 14 * 24 * 60 * 60000).toISOString().split('T')[0] ?? '',
        checkOut: new Date(now.getTime() + 17 * 24 * 60 * 60000).toISOString().split('T')[0] ?? '',
        totalAmount: 225.00,
        status: 'synced',
        syncDirection: 'inbound',
        syncedAt: new Date(now.getTime() - 1 * 60 * 60000).toISOString(),
        createdAt: new Date(now.getTime() - 2 * 60 * 60000).toISOString(),
      },
      {
        id: 'cb-3',
        organizationId,
        channelType: 'hipcamp',
        channelBookingId: 'HC-BK-78903',
        guestName: 'Casey Brown',
        guestEmail: 'casey.b@email.com',
        resourceId: 'cabin-2',
        resourceName: 'Cabin 2',
        checkIn: new Date(now.getTime() + 5 * 24 * 60 * 60000).toISOString().split('T')[0] ?? '',
        checkOut: new Date(now.getTime() + 7 * 24 * 60 * 60000).toISOString().split('T')[0] ?? '',
        totalAmount: 300.00,
        status: 'pending',
        syncDirection: 'inbound',
        createdAt: new Date(now.getTime() - 30 * 60000).toISOString(),
      },
      {
        id: 'cb-4',
        organizationId,
        channelType: 'hipcamp',
        channelBookingId: 'HC-CANCEL-001',
        localBookingId: 'BK-2026-128',
        guestName: 'Pat Davis',
        guestEmail: 'pat.d@email.com',
        resourceId: 'cabin-1',
        resourceName: 'Cabin 1',
        checkIn: new Date(now.getTime() - 3 * 24 * 60 * 60000).toISOString().split('T')[0] ?? '',
        checkOut: new Date(now.getTime() - 1 * 24 * 60 * 60000).toISOString().split('T')[0] ?? '',
        totalAmount: 300.00,
        status: 'cancelled',
        syncDirection: 'outbound',
        syncedAt: new Date(now.getTime() - 4 * 24 * 60 * 60000).toISOString(),
        createdAt: new Date(now.getTime() - 10 * 24 * 60 * 60000).toISOString(),
      },
    ]);
  }
}

// Get channel settings
export function getChannelSettings(organizationId: string): ChannelSettings[] {
  initializeDemoData(organizationId);
  return channelSettingsStore.get(organizationId) || [];
}

// Save channel settings
export function saveChannelSettings(organizationId: string, channelType: string, settings: Partial<ChannelSettings>): ChannelSettings {
  initializeDemoData(organizationId);
  const channels = channelSettingsStore.get(organizationId) || [];
  const index = channels.findIndex(c => c.channelType === channelType);

  if (index >= 0) {
    const current = channels[index];
    if (!current) return saveChannelSettings(organizationId, channelType, settings);

    const updated = { ...current, ...settings, updatedAt: new Date().toISOString() };
    channels[index] = updated;
    channelSettingsStore.set(organizationId, channels);
    return updated;
  }

  const newChannel: ChannelSettings = {
    id: `channel-${channelType}`,
    organizationId,
    channelName: channelType.charAt(0).toUpperCase() + channelType.slice(1),
    channelType: channelType as any,
    isConnected: false,
    twoWaySyncEnabled: false,
    autoAcceptBookings: false,
    syncStatus: 'paused',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...settings,
  };
  channels.push(newChannel);
  channelSettingsStore.set(organizationId, channels);
  return newChannel;
}

// Connect channel
export function connectChannel(organizationId: string, channelType: string, credentials: { apiKey: string; apiSecret?: string }): ChannelSettings {
  return saveChannelSettings(organizationId, channelType, {
    isConnected: true,
    apiKey: credentials.apiKey,
    apiSecret: credentials.apiSecret,
    accountId: 'HC-' + Math.random().toString(36).substring(2, 7).toUpperCase(),
    accountName: 'Connected Account',
    syncStatus: 'active',
    lastSyncAt: new Date().toISOString(),
  });
}

// Disconnect channel
export function disconnectChannel(organizationId: string, channelType: string): ChannelSettings {
  return saveChannelSettings(organizationId, channelType, {
    isConnected: false,
    apiKey: undefined,
    apiSecret: undefined,
    accountId: undefined,
    accountName: undefined,
    syncStatus: 'paused',
  });
}

// Get resource mappings
export function getResourceMappings(organizationId: string, channelType?: string): ResourceMapping[] {
  initializeDemoData(organizationId);
  let mappings = resourceMappingsStore.get(organizationId) || [];
  if (channelType) {
    mappings = mappings.filter(m => m.channelType === channelType);
  }
  return mappings;
}

// Save resource mapping
export function saveResourceMapping(organizationId: string, mapping: Partial<ResourceMapping>): ResourceMapping {
  initializeDemoData(organizationId);
  const mappings = resourceMappingsStore.get(organizationId) || [];
  const index = mappings.findIndex(m => m.id === mapping.id);

  if (index >= 0) {
    const current = mappings[index];
    if (!current) return saveResourceMapping(organizationId, mapping);

    const updated = { ...current, ...mapping };
    mappings[index] = updated;
    resourceMappingsStore.set(organizationId, mappings);
    return updated;
  }

  const newMapping: ResourceMapping = {
    id: `map-${Date.now()}`,
    organizationId,
    channelType: mapping.channelType || 'hipcamp',
    localResourceId: mapping.localResourceId || '',
    localResourceName: mapping.localResourceName || '',
    channelListingId: mapping.channelListingId || '',
    channelListingName: mapping.channelListingName || '',
    syncEnabled: mapping.syncEnabled ?? true,
    ...mapping,
  };
  mappings.push(newMapping);
  resourceMappingsStore.set(organizationId, mappings);
  return newMapping;
}

// Get channel bookings
export function getChannelBookings(organizationId: string, options?: {
  channelType?: string;
  status?: ChannelBooking['status'];
  limit?: number;
}): ChannelBooking[] {
  initializeDemoData(organizationId);
  let bookings = channelBookingsStore.get(organizationId) || [];

  if (options?.channelType) {
    bookings = bookings.filter(b => b.channelType === options.channelType);
  }
  if (options?.status) {
    bookings = bookings.filter(b => b.status === options.status);
  }

  bookings = [...bookings].sort((a, b) =>
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  if (options?.limit) {
    bookings = bookings.slice(0, options.limit);
  }

  return bookings;
}

// Sync booking
export function syncChannelBooking(organizationId: string, bookingId: string): ChannelBooking | null {
  initializeDemoData(organizationId);
  const bookings = channelBookingsStore.get(organizationId) || [];
  const index = bookings.findIndex(b => b.id === bookingId);

  if (index >= 0) {
    const current = bookings[index];
    if (!current) return null;

    const updated = {
      ...current,
      status: 'synced' as const,
      localBookingId: 'BK-2026-' + Math.random().toString().substring(2, 5),
      syncedAt: new Date().toISOString(),
    };
    bookings[index] = updated;
    channelBookingsStore.set(organizationId, bookings);
    return updated;
  }

  return null;
}

// Get sync summary
export function getChannelSyncSummary(organizationId: string): {
  totalChannels: number;
  activeChannels: number;
  totalMappings: number;
  pendingBookings: number;
  syncedBookings: number;
  cancelledBookings: number;
  lastSyncAt?: string;
} {
  initializeDemoData(organizationId);
  const channels = channelSettingsStore.get(organizationId) || [];
  const mappings = resourceMappingsStore.get(organizationId) || [];
  const bookings = channelBookingsStore.get(organizationId) || [];

  const activeChannel = channels.find(c => c.isConnected);

  return {
    totalChannels: channels.length,
    activeChannels: channels.filter(c => c.isConnected).length,
    totalMappings: mappings.filter(m => m.syncEnabled).length,
    pendingBookings: bookings.filter(b => b.status === 'pending').length,
    syncedBookings: bookings.filter(b => b.status === 'synced').length,
    cancelledBookings: bookings.filter(b => b.status === 'cancelled').length,
    lastSyncAt: activeChannel?.lastSyncAt,
  };
}

// Available channels
export const availableChannels = [
  { id: 'hipcamp', name: 'Hipcamp', logo: '🏕️', description: 'Outdoor stays marketplace' },
  { id: 'airbnb', name: 'Airbnb', logo: '🏠', description: 'Vacation rentals platform' },
  { id: 'booking_com', name: 'Booking.com', logo: '🔵', description: 'Travel booking site' },
  { id: 'vrbo', name: 'VRBO', logo: '🏡', description: 'Vacation rentals by owner' },
];
