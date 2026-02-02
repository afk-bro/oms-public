// POS Integration Store
// In-memory store for Point of Sale integration (Square, etc.)

export interface POSSettings {
  id: string;
  organizationId: string;
  provider: 'square' | 'clover' | 'toast' | 'shopify';
  isConnected: boolean;
  merchantId?: string;
  merchantName?: string;
  accessToken?: string;
  locationMappings: LocationMapping[];
  autoLinkBookings: boolean;
  addToRoomBillEnabled: boolean;
  lastSyncAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LocationMapping {
  posLocationId: string;
  posLocationName: string;
  propertyLocation: string;
}

export interface POSTransaction {
  id: string;
  organizationId: string;
  posTransactionId: string;
  posLocationId: string;
  locationName: string;
  bookingId?: string;
  guestName?: string;
  items: POSItem[];
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: string;
  status: 'pending' | 'linked' | 'billed' | 'settled';
  addedToRoomBill: boolean;
  transactionDate: string;
  createdAt: string;
}

export interface POSItem {
  name: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface POSReport {
  totalRevenue: number;
  transactionCount: number;
  linkedToBookings: number;
  addedToRoomBill: number;
  byLocation: { location: string; revenue: number; transactions: number }[];
  byCategory: { category: string; revenue: number }[];
}

// Demo data stores
const settingsStore = new Map<string, POSSettings>();
const transactionsStore = new Map<string, POSTransaction[]>();

// Initialize demo data
function initializeDemoData(organizationId: string): void {
  if (!settingsStore.has(organizationId)) {
    settingsStore.set(organizationId, {
      id: `pos-settings-${organizationId}`,
      organizationId,
      provider: 'square',
      isConnected: true,
      merchantId: 'SQ-MERCH-123456',
      merchantName: 'Pine Valley Campground',
      autoLinkBookings: true,
      addToRoomBillEnabled: true,
      locationMappings: [
        { posLocationId: 'LOC-001', posLocationName: 'Camp Store', propertyLocation: 'main-entrance' },
        { posLocationId: 'LOC-002', posLocationName: 'Snack Bar', propertyLocation: 'pool-area' },
        { posLocationId: 'LOC-003', posLocationName: 'Equipment Rental', propertyLocation: 'activity-center' },
      ],
      lastSyncAt: new Date(Date.now() - 10 * 60000).toISOString(),
      createdAt: new Date(Date.now() - 45 * 24 * 60 * 60000).toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }

  if (!transactionsStore.has(organizationId)) {
    const now = new Date();
    transactionsStore.set(organizationId, [
      {
        id: 'pos-txn-1',
        organizationId,
        posTransactionId: 'SQ-TXN-789001',
        posLocationId: 'LOC-001',
        locationName: 'Camp Store',
        bookingId: 'BK-2026-123',
        guestName: 'John Smith',
        items: [
          { name: 'Firewood Bundle', quantity: 2, unitPrice: 8.99, total: 17.98 },
          { name: 'S\'mores Kit', quantity: 1, unitPrice: 12.99, total: 12.99 },
          { name: 'Bug Spray', quantity: 1, unitPrice: 7.49, total: 7.49 },
        ],
        subtotal: 38.46,
        tax: 3.08,
        total: 41.54,
        paymentMethod: 'Credit Card',
        status: 'billed',
        addedToRoomBill: true,
        transactionDate: new Date(now.getTime() - 2 * 60 * 60000).toISOString(),
        createdAt: new Date(now.getTime() - 2 * 60 * 60000).toISOString(),
      },
      {
        id: 'pos-txn-2',
        organizationId,
        posTransactionId: 'SQ-TXN-789002',
        posLocationId: 'LOC-002',
        locationName: 'Snack Bar',
        bookingId: 'BK-2026-124',
        guestName: 'Sarah Johnson',
        items: [
          { name: 'Hot Dog Combo', quantity: 3, unitPrice: 8.99, total: 26.97 },
          { name: 'Ice Cream Cone', quantity: 2, unitPrice: 4.99, total: 9.98 },
        ],
        subtotal: 36.95,
        tax: 2.96,
        total: 39.91,
        paymentMethod: 'Credit Card',
        status: 'linked',
        addedToRoomBill: false,
        transactionDate: new Date(now.getTime() - 4 * 60 * 60000).toISOString(),
        createdAt: new Date(now.getTime() - 4 * 60 * 60000).toISOString(),
      },
      {
        id: 'pos-txn-3',
        organizationId,
        posTransactionId: 'SQ-TXN-789003',
        posLocationId: 'LOC-003',
        locationName: 'Equipment Rental',
        bookingId: 'BK-2026-125',
        guestName: 'Mike Davis',
        items: [
          { name: 'Kayak Rental (2hr)', quantity: 2, unitPrice: 25.00, total: 50.00 },
          { name: 'Life Jackets', quantity: 2, unitPrice: 0.00, total: 0.00 },
        ],
        subtotal: 50.00,
        tax: 4.00,
        total: 54.00,
        paymentMethod: 'Cash',
        status: 'linked',
        addedToRoomBill: false,
        transactionDate: new Date(now.getTime() - 6 * 60 * 60000).toISOString(),
        createdAt: new Date(now.getTime() - 6 * 60 * 60000).toISOString(),
      },
      {
        id: 'pos-txn-4',
        organizationId,
        posTransactionId: 'SQ-TXN-789004',
        posLocationId: 'LOC-001',
        locationName: 'Camp Store',
        items: [
          { name: 'Bottled Water (6-pack)', quantity: 1, unitPrice: 5.99, total: 5.99 },
          { name: 'Trail Mix', quantity: 2, unitPrice: 4.49, total: 8.98 },
        ],
        subtotal: 14.97,
        tax: 1.20,
        total: 16.17,
        paymentMethod: 'Debit Card',
        status: 'pending',
        addedToRoomBill: false,
        transactionDate: new Date(now.getTime() - 30 * 60000).toISOString(),
        createdAt: new Date(now.getTime() - 30 * 60000).toISOString(),
      },
      {
        id: 'pos-txn-5',
        organizationId,
        posTransactionId: 'SQ-TXN-789005',
        posLocationId: 'LOC-002',
        locationName: 'Snack Bar',
        bookingId: 'BK-2026-123',
        guestName: 'John Smith',
        items: [
          { name: 'Breakfast Burrito', quantity: 2, unitPrice: 9.99, total: 19.98 },
          { name: 'Coffee (Large)', quantity: 2, unitPrice: 3.49, total: 6.98 },
        ],
        subtotal: 26.96,
        tax: 2.16,
        total: 29.12,
        paymentMethod: 'Credit Card',
        status: 'billed',
        addedToRoomBill: true,
        transactionDate: new Date(now.getTime() - 24 * 60 * 60000).toISOString(),
        createdAt: new Date(now.getTime() - 24 * 60 * 60000).toISOString(),
      },
    ]);
  }
}

// Get POS settings
export function getPOSSettings(organizationId: string): POSSettings | null {
  initializeDemoData(organizationId);
  return settingsStore.get(organizationId) || null;
}

// Save POS settings
export function savePOSSettings(organizationId: string, settings: Partial<POSSettings>): POSSettings {
  initializeDemoData(organizationId);
  const existing = settingsStore.get(organizationId)!;
  const updated = {
    ...existing,
    ...settings,
    updatedAt: new Date().toISOString(),
  };
  settingsStore.set(organizationId, updated);
  return updated;
}

// Connect POS
export function connectPOS(organizationId: string, provider: POSSettings['provider']): POSSettings {
  return savePOSSettings(organizationId, {
    provider,
    isConnected: true,
    merchantId: provider.toUpperCase() + '-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
    merchantName: 'Connected Merchant',
    lastSyncAt: new Date().toISOString(),
  });
}

// Disconnect POS
export function disconnectPOS(organizationId: string): POSSettings {
  return savePOSSettings(organizationId, {
    isConnected: false,
    merchantId: undefined,
    merchantName: undefined,
    accessToken: undefined,
  });
}

// Get POS transactions
export function getPOSTransactions(organizationId: string, options?: {
  status?: POSTransaction['status'];
  bookingId?: string;
  locationId?: string;
  limit?: number;
}): POSTransaction[] {
  initializeDemoData(organizationId);
  let transactions = transactionsStore.get(organizationId) || [];

  if (options?.status) {
    transactions = transactions.filter(t => t.status === options.status);
  }
  if (options?.bookingId) {
    transactions = transactions.filter(t => t.bookingId === options.bookingId);
  }
  if (options?.locationId) {
    transactions = transactions.filter(t => t.posLocationId === options.locationId);
  }

  transactions = [...transactions].sort((a, b) =>
    new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime()
  );

  if (options?.limit) {
    transactions = transactions.slice(0, options.limit);
  }

  return transactions;
}

// Link transaction to booking
export function linkTransactionToBooking(
  organizationId: string,
  transactionId: string,
  bookingId: string,
  guestName: string
): POSTransaction | null {
  initializeDemoData(organizationId);
  const transactions = transactionsStore.get(organizationId) || [];
  const index = transactions.findIndex(t => t.id === transactionId);

  if (index >= 0) {
    const current = transactions[index];
    if (!current) return null;

    const updated = {
      ...current,
      bookingId,
      guestName,
      status: 'linked' as const,
    };
    transactions[index] = updated;
    transactionsStore.set(organizationId, transactions);
    return updated;
  }

  return null;
}

// Add transaction to room bill
export function addToRoomBill(organizationId: string, transactionId: string): POSTransaction | null {
  initializeDemoData(organizationId);
  const transactions = transactionsStore.get(organizationId) || [];
  const index = transactions.findIndex(t => t.id === transactionId);
  const transaction = transactions[index];

  if (index >= 0 && transaction?.bookingId) {
    const updated = {
      ...transaction,
      status: 'billed' as const,
      addedToRoomBill: true,
    };
    transactions[index] = updated;
    transactionsStore.set(organizationId, transactions);
    return updated;
  }

  return null;
}

// Get POS report
export function getPOSReport(organizationId: string): POSReport {
  initializeDemoData(organizationId);
  const transactions = transactionsStore.get(organizationId) || [];
  // Settings available for future use
  void settingsStore.get(organizationId);

  const totalRevenue = transactions.reduce((sum, t) => sum + t.total, 0);
  const linkedToBookings = transactions.filter(t => t.bookingId).length;
  const addedToRoomBill = transactions.filter(t => t.addedToRoomBill).length;

  // By location
  const locationMap = new Map<string, { revenue: number; transactions: number }>();
  transactions.forEach(t => {
    const existing = locationMap.get(t.locationName) || { revenue: 0, transactions: 0 };
    locationMap.set(t.locationName, {
      revenue: existing.revenue + t.total,
      transactions: existing.transactions + 1,
    });
  });
  const byLocation = Array.from(locationMap.entries()).map(([location, data]) => ({
    location,
    revenue: data.revenue,
    transactions: data.transactions,
  }));

  // By category (from item names)
  const categoryMap = new Map<string, number>();
  transactions.forEach(t => {
    t.items.forEach(item => {
      let category = 'Other';
      if (item.name.toLowerCase().includes('rental')) category = 'Rentals';
      else if (item.name.toLowerCase().includes('food') || item.name.toLowerCase().includes('combo') ||
               item.name.toLowerCase().includes('burrito') || item.name.toLowerCase().includes('dog')) category = 'Food';
      else if (item.name.toLowerCase().includes('drink') || item.name.toLowerCase().includes('coffee') ||
               item.name.toLowerCase().includes('water')) category = 'Beverages';
      else if (item.name.toLowerCase().includes('firewood') || item.name.toLowerCase().includes('kit') ||
               item.name.toLowerCase().includes('spray') || item.name.toLowerCase().includes('mix')) category = 'Supplies';

      categoryMap.set(category, (categoryMap.get(category) || 0) + item.total);
    });
  });
  const byCategory = Array.from(categoryMap.entries()).map(([category, revenue]) => ({
    category,
    revenue,
  })).sort((a, b) => b.revenue - a.revenue);

  return {
    totalRevenue,
    transactionCount: transactions.length,
    linkedToBookings,
    addedToRoomBill,
    byLocation,
    byCategory,
  };
}

// Available POS providers
export const posProviders = [
  { id: 'square', name: 'Square', logo: '⬛', description: 'Popular all-in-one POS' },
  { id: 'clover', name: 'Clover', logo: '🍀', description: 'Restaurant & retail POS' },
  { id: 'toast', name: 'Toast', logo: '🍞', description: 'Restaurant-focused POS' },
  { id: 'shopify', name: 'Shopify POS', logo: '🛒', description: 'Retail POS system' },
];
