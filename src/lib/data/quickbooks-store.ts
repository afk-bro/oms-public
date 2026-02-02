// QuickBooks Integration Store
// In-memory store for QuickBooks integration settings and sync management

export interface QuickBooksSettings {
  id: string;
  organizationId: string;
  isConnected: boolean;
  companyId?: string;
  companyName?: string;
  realmId?: string;
  accessToken?: string;
  refreshToken?: string;
  tokenExpiresAt?: string;
  autoSyncEnabled: boolean;
  syncFrequency: 'realtime' | 'hourly' | 'daily';
  lastSyncAt?: string;
  paymentAccountMappings: PaymentAccountMapping[];
  createdAt: string;
  updatedAt: string;
}

export interface PaymentAccountMapping {
  paymentType: string;
  quickbooksAccountId: string;
  quickbooksAccountName: string;
}

export interface SyncTransaction {
  id: string;
  organizationId: string;
  transactionType: 'payment' | 'refund' | 'invoice';
  localTransactionId: string;
  quickbooksTransactionId?: string;
  amount: number;
  description: string;
  status: 'pending' | 'synced' | 'failed' | 'skipped';
  syncedAt?: string;
  errorMessage?: string;
  createdAt: string;
}

export interface SyncLog {
  id: string;
  organizationId: string;
  syncType: 'manual' | 'automatic';
  status: 'started' | 'completed' | 'failed';
  transactionsProcessed: number;
  transactionsSynced: number;
  transactionsFailed: number;
  errors: string[];
  startedAt: string;
  completedAt?: string;
}

// Demo data stores
const settingsStore = new Map<string, QuickBooksSettings>();
const transactionsStore = new Map<string, SyncTransaction[]>();
const syncLogsStore = new Map<string, SyncLog[]>();

// Initialize demo data
function initializeDemoData(organizationId: string): void {
  if (!settingsStore.has(organizationId)) {
    settingsStore.set(organizationId, {
      id: `qb-settings-${organizationId}`,
      organizationId,
      isConnected: true,
      companyId: 'QB-123456789',
      companyName: 'Pine Valley Campground LLC',
      realmId: '9130349858385',
      autoSyncEnabled: true,
      syncFrequency: 'realtime',
      lastSyncAt: new Date(Date.now() - 15 * 60000).toISOString(), // 15 mins ago
      paymentAccountMappings: [
        { paymentType: 'credit_card', quickbooksAccountId: '1', quickbooksAccountName: 'Credit Card Income' },
        { paymentType: 'cash', quickbooksAccountId: '2', quickbooksAccountName: 'Cash Income' },
        { paymentType: 'bank_transfer', quickbooksAccountId: '3', quickbooksAccountName: 'Bank Deposits' },
        { paymentType: 'check', quickbooksAccountId: '4', quickbooksAccountName: 'Undeposited Funds' },
      ],
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60000).toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }

  if (!transactionsStore.has(organizationId)) {
    const now = new Date();
    transactionsStore.set(organizationId, [
      {
        id: 'txn-001',
        organizationId,
        transactionType: 'payment',
        localTransactionId: 'PAY-2026-001',
        quickbooksTransactionId: 'QBO-INV-1234',
        amount: 450.00,
        description: 'Booking BK-2026-123 - Cabin 1 (3 nights)',
        status: 'synced',
        syncedAt: new Date(now.getTime() - 2 * 60 * 60000).toISOString(),
        createdAt: new Date(now.getTime() - 3 * 60 * 60000).toISOString(),
      },
      {
        id: 'txn-002',
        organizationId,
        transactionType: 'payment',
        localTransactionId: 'PAY-2026-002',
        quickbooksTransactionId: 'QBO-INV-1235',
        amount: 225.00,
        description: 'Booking BK-2026-124 - RV Site 2 (2 nights)',
        status: 'synced',
        syncedAt: new Date(now.getTime() - 1.5 * 60 * 60000).toISOString(),
        createdAt: new Date(now.getTime() - 2.5 * 60 * 60000).toISOString(),
      },
      {
        id: 'txn-003',
        organizationId,
        transactionType: 'refund',
        localTransactionId: 'REF-2026-001',
        quickbooksTransactionId: 'QBO-REF-501',
        amount: -75.00,
        description: 'Partial refund for BK-2026-120',
        status: 'synced',
        syncedAt: new Date(now.getTime() - 1 * 60 * 60000).toISOString(),
        createdAt: new Date(now.getTime() - 2 * 60 * 60000).toISOString(),
      },
      {
        id: 'txn-004',
        organizationId,
        transactionType: 'payment',
        localTransactionId: 'PAY-2026-003',
        amount: 180.00,
        description: 'Booking BK-2026-125 - Tent Site A1',
        status: 'pending',
        createdAt: new Date(now.getTime() - 30 * 60000).toISOString(),
      },
      {
        id: 'txn-005',
        organizationId,
        transactionType: 'payment',
        localTransactionId: 'PAY-2026-004',
        amount: 320.00,
        description: 'Booking BK-2026-126 - Cabin 2 (2 nights)',
        status: 'failed',
        errorMessage: 'QuickBooks API timeout - will retry',
        createdAt: new Date(now.getTime() - 45 * 60000).toISOString(),
      },
    ]);
  }

  if (!syncLogsStore.has(organizationId)) {
    const now = new Date();
    syncLogsStore.set(organizationId, [
      {
        id: 'log-001',
        organizationId,
        syncType: 'automatic',
        status: 'completed',
        transactionsProcessed: 12,
        transactionsSynced: 11,
        transactionsFailed: 1,
        errors: ['Transaction PAY-2026-004: API timeout'],
        startedAt: new Date(now.getTime() - 15 * 60000).toISOString(),
        completedAt: new Date(now.getTime() - 14 * 60000).toISOString(),
      },
      {
        id: 'log-002',
        organizationId,
        syncType: 'automatic',
        status: 'completed',
        transactionsProcessed: 8,
        transactionsSynced: 8,
        transactionsFailed: 0,
        errors: [],
        startedAt: new Date(now.getTime() - 75 * 60000).toISOString(),
        completedAt: new Date(now.getTime() - 74 * 60000).toISOString(),
      },
      {
        id: 'log-003',
        organizationId,
        syncType: 'manual',
        status: 'completed',
        transactionsProcessed: 25,
        transactionsSynced: 25,
        transactionsFailed: 0,
        errors: [],
        startedAt: new Date(now.getTime() - 24 * 60 * 60000).toISOString(),
        completedAt: new Date(now.getTime() - 24 * 60 * 60000 + 120000).toISOString(),
      },
    ]);
  }
}

// Get QuickBooks settings
export function getQuickBooksSettings(organizationId: string): QuickBooksSettings | null {
  initializeDemoData(organizationId);
  return settingsStore.get(organizationId) || null;
}

// Save QuickBooks settings
export function saveQuickBooksSettings(organizationId: string, settings: Partial<QuickBooksSettings>): QuickBooksSettings {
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

// Connect QuickBooks (OAuth simulation)
export function connectQuickBooks(organizationId: string, _authCode: string): QuickBooksSettings {
  initializeDemoData(organizationId);
  const settings = settingsStore.get(organizationId)!;
  const updated = {
    ...settings,
    isConnected: true,
    companyId: 'QB-' + Math.random().toString(36).substring(2, 11).toUpperCase(),
    companyName: 'Connected Company',
    realmId: Math.random().toString().substring(2, 15),
    accessToken: 'demo-access-' + Math.random().toString(36).substring(2, 15),
    refreshToken: 'demo-refresh-' + Math.random().toString(36).substring(2, 15),
    tokenExpiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
  };
  settingsStore.set(organizationId, updated);
  return updated;
}

// Disconnect QuickBooks
export function disconnectQuickBooks(organizationId: string): QuickBooksSettings {
  initializeDemoData(organizationId);
  const settings = settingsStore.get(organizationId)!;
  const updated = {
    ...settings,
    isConnected: false,
    companyId: undefined,
    companyName: undefined,
    realmId: undefined,
    accessToken: undefined,
    refreshToken: undefined,
    tokenExpiresAt: undefined,
    updatedAt: new Date().toISOString(),
  };
  settingsStore.set(organizationId, updated);
  return updated;
}

// Get sync transactions
export function getSyncTransactions(organizationId: string, options?: {
  status?: SyncTransaction['status'];
  transactionType?: SyncTransaction['transactionType'];
  limit?: number;
}): SyncTransaction[] {
  initializeDemoData(organizationId);
  let transactions = transactionsStore.get(organizationId) || [];

  if (options?.status) {
    transactions = transactions.filter(t => t.status === options.status);
  }
  if (options?.transactionType) {
    transactions = transactions.filter(t => t.transactionType === options.transactionType);
  }

  // Sort by createdAt descending
  transactions = [...transactions].sort((a, b) =>
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  if (options?.limit) {
    transactions = transactions.slice(0, options.limit);
  }

  return transactions;
}

// Get sync logs
export function getSyncLogs(organizationId: string, limit?: number): SyncLog[] {
  initializeDemoData(organizationId);
  let logs = syncLogsStore.get(organizationId) || [];

  // Sort by startedAt descending
  logs = [...logs].sort((a, b) =>
    new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
  );

  if (limit) {
    logs = logs.slice(0, limit);
  }

  return logs;
}

// Trigger manual sync
export function triggerManualSync(organizationId: string): SyncLog {
  initializeDemoData(organizationId);

  const pendingTransactions = getSyncTransactions(organizationId, { status: 'pending' });
  const failedTransactions = getSyncTransactions(organizationId, { status: 'failed' });
  const toProcess = [...pendingTransactions, ...failedTransactions];

  const now = new Date();
  const syncLog: SyncLog = {
    id: `log-${Date.now()}`,
    organizationId,
    syncType: 'manual',
    status: 'completed',
    transactionsProcessed: toProcess.length,
    transactionsSynced: toProcess.length,
    transactionsFailed: 0,
    errors: [],
    startedAt: now.toISOString(),
    completedAt: new Date(now.getTime() + 2000).toISOString(),
  };

  // Update transactions to synced
  const allTransactions = transactionsStore.get(organizationId) || [];
  const updatedTransactions = allTransactions.map(t => {
    if (t.status === 'pending' || t.status === 'failed') {
      return {
        ...t,
        status: 'synced' as const,
        quickbooksTransactionId: 'QBO-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
        syncedAt: now.toISOString(),
        errorMessage: undefined,
      };
    }
    return t;
  });
  transactionsStore.set(organizationId, updatedTransactions);

  // Add sync log
  const logs = syncLogsStore.get(organizationId) || [];
  logs.unshift(syncLog);
  syncLogsStore.set(organizationId, logs);

  // Update last sync time
  const settings = settingsStore.get(organizationId)!;
  settings.lastSyncAt = now.toISOString();
  settingsStore.set(organizationId, settings);

  return syncLog;
}

// Get sync summary
export function getSyncSummary(organizationId: string): {
  totalTransactions: number;
  synced: number;
  pending: number;
  failed: number;
  totalSynced: number;
  lastSyncAt?: string;
} {
  initializeDemoData(organizationId);
  const transactions = transactionsStore.get(organizationId) || [];
  const settings = settingsStore.get(organizationId);

  const synced = transactions.filter(t => t.status === 'synced').length;
  const pending = transactions.filter(t => t.status === 'pending').length;
  const failed = transactions.filter(t => t.status === 'failed').length;

  // Calculate total amount synced
  const totalSynced = transactions
    .filter(t => t.status === 'synced')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  return {
    totalTransactions: transactions.length,
    synced,
    pending,
    failed,
    totalSynced,
    lastSyncAt: settings?.lastSyncAt,
  };
}

// QuickBooks account options for mapping
export const quickbooksAccountOptions = [
  { id: '1', name: 'Credit Card Income', type: 'Income' },
  { id: '2', name: 'Cash Income', type: 'Income' },
  { id: '3', name: 'Bank Deposits', type: 'Income' },
  { id: '4', name: 'Undeposited Funds', type: 'Other Current Asset' },
  { id: '5', name: 'Booking Revenue', type: 'Income' },
  { id: '6', name: 'Extras & Add-ons', type: 'Income' },
  { id: '7', name: 'Late Fees', type: 'Income' },
  { id: '8', name: 'Refunds Given', type: 'Expense' },
];

// Payment types available
export const paymentTypes = [
  { id: 'credit_card', name: 'Credit Card' },
  { id: 'cash', name: 'Cash' },
  { id: 'bank_transfer', name: 'Bank Transfer' },
  { id: 'check', name: 'Check' },
  { id: 'other', name: 'Other' },
];
