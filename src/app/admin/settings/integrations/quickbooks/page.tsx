'use client';

import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Link2,
  Settings,
  RefreshCw,
  Clock,
  FileText,
  ChevronRight,
  Unlink,
  Activity,
  CheckCircle,
  XCircle,
  Loader2,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  getQuickBooksSettings,
  saveQuickBooksSettings,
  connectQuickBooks,
  disconnectQuickBooks,
  getSyncTransactions,
  getSyncLogs,
  triggerManualSync,
  getSyncSummary,
  quickbooksAccountOptions,
  paymentTypes,
  type QuickBooksSettings,
  type SyncTransaction,
  type SyncLog,
} from '@/lib/data/quickbooks-store';
import { useCurrentOrganization } from '@/lib/hooks/useCurrentOrganization';

type TabType = 'overview' | 'mappings' | 'transactions' | 'logs';

export default function QuickBooksIntegrationPage() {
  const currentOrg = useCurrentOrganization();
  const organizationId = currentOrg?.slug || 'demo-campground';

  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  // Data state
  const [settings, setSettings] = useState<QuickBooksSettings | null>(null);
  const [transactions, setTransactions] = useState<SyncTransaction[]>([]);
  const [logs, setLogs] = useState<SyncLog[]>([]);
  const [summary, setSummary] = useState<{
    totalTransactions: number;
    synced: number;
    pending: number;
    failed: number;
    totalSynced: number;
    lastSyncAt?: string;
  } | null>(null);

  // Filters
  const [transactionFilter, setTransactionFilter] = useState<'all' | 'synced' | 'pending' | 'failed'>('all');

  useEffect(() => {
    loadData();
  }, [organizationId]);

  const loadData = () => {
    setIsLoading(true);
    try {
      const settingsData = getQuickBooksSettings(organizationId);
      const transactionsData = getSyncTransactions(organizationId);
      const logsData = getSyncLogs(organizationId, 10);
      const summaryData = getSyncSummary(organizationId);

      setSettings(settingsData);
      setTransactions(transactionsData);
      setLogs(logsData);
      setSummary(summaryData);
    } catch (error) {
      toast.error('Failed to load QuickBooks settings');
    } finally {
      setIsLoading(false);
    }
  };

  const handleConnect = () => {
    // Simulate OAuth flow
    toast.info('Redirecting to QuickBooks for authorization...');
    setTimeout(() => {
      const updated = connectQuickBooks(organizationId, 'demo-auth-code');
      setSettings(updated);
      toast.success('Successfully connected to QuickBooks!');
    }, 1500);
  };

  const handleDisconnect = () => {
    if (confirm('Are you sure you want to disconnect QuickBooks? This will stop all automatic syncing.')) {
      const updated = disconnectQuickBooks(organizationId);
      setSettings(updated);
      toast.success('QuickBooks disconnected');
    }
  };

  const handleManualSync = async () => {
    setIsSyncing(true);
    toast.info('Starting manual sync...');

    // Simulate sync delay
    setTimeout(() => {
      const syncResult = triggerManualSync(organizationId);
      loadData(); // Refresh all data
      setIsSyncing(false);
      toast.success(`Sync completed! ${syncResult.transactionsSynced} transactions synced.`);
    }, 2000);
  };

  const handleSaveSettings = (updates: Partial<QuickBooksSettings>) => {
    if (!settings) return;
    const updated = saveQuickBooksSettings(organizationId, updates);
    setSettings(updated);
    toast.success('Settings saved');
  };

  const handleUpdateMapping = (paymentType: string, accountId: string) => {
    if (!settings) return;
    const account = quickbooksAccountOptions.find(a => a.id === accountId);
    if (!account) return;

    const newMappings = [...settings.paymentAccountMappings];
    const existingIndex = newMappings.findIndex(m => m.paymentType === paymentType);

    if (existingIndex >= 0) {
      newMappings[existingIndex] = {
        paymentType,
        quickbooksAccountId: accountId,
        quickbooksAccountName: account.name,
      };
    } else {
      newMappings.push({
        paymentType,
        quickbooksAccountId: accountId,
        quickbooksAccountName: account.name,
      });
    }

    handleSaveSettings({ paymentAccountMappings: newMappings });
  };

  const filteredTransactions = transactions.filter(t => {
    if (transactionFilter === 'all') return true;
    return t.status === transactionFilter;
  });

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString();
  };

  const formatRelativeTime = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-[#06251c]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/admin/settings"
          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">QuickBooks Connector <span className="text-base font-normal text-amber-600 dark:text-amber-400">(scaffold / mock provider)</span></h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Sync transactions and payments with QuickBooks Online
          </p>
        </div>
        {settings?.isConnected && (
          <button
            onClick={handleManualSync}
            disabled={isSyncing}
            className="flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] disabled:opacity-50 dark:bg-[#c8a75a] dark:text-gray-900 dark:hover:bg-[#d4b86a]"
          >
            {isSyncing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Syncing...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4" />
                Sync Now
              </>
            )}
          </button>
        )}
      </div>

      {/* Connection Status Card */}
      <div className={`rounded-xl border p-6 ${
        settings?.isConnected
          ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20'
          : 'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`flex h-14 w-14 items-center justify-center rounded-xl ${
              settings?.isConnected
                ? 'bg-green-100 dark:bg-green-800/30'
                : 'bg-gray-100 dark:bg-gray-700'
            }`}>
              <svg className="h-8 w-8" viewBox="0 0 40 40" fill="none">
                <path d="M20 4C11.163 4 4 11.163 4 20s7.163 16 16 16 16-7.163 16-16S28.837 4 20 4z" fill="#2CA01C"/>
                <path d="M28.5 16.5c0-2.485-2.015-4.5-4.5-4.5h-8c-2.485 0-4.5 2.015-4.5 4.5v7c0 2.485 2.015 4.5 4.5 4.5h8c2.485 0 4.5-2.015 4.5-4.5v-7z" fill="#fff"/>
                <path d="M18 17h-2v6h2v-6zm6 0h-2v6h2v-6z" fill="#2CA01C"/>
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {settings?.isConnected ? 'Connected to QuickBooks' : 'QuickBooks Not Connected'}
              </h2>
              {settings?.isConnected ? (
                <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                  <span>{settings.companyName}</span>
                  <span className="text-gray-300 dark:text-gray-600">|</span>
                  <span>ID: {settings.companyId}</span>
                  {settings.lastSyncAt && (
                    <>
                      <span className="text-gray-300 dark:text-gray-600">|</span>
                      <span>Last sync: {formatRelativeTime(settings.lastSyncAt)}</span>
                    </>
                  )}
                </div>
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Connect your QuickBooks account to sync transactions automatically
                </p>
              )}
            </div>
          </div>
          <div>
            {settings?.isConnected ? (
              <button
                onClick={handleDisconnect}
                className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20"
              >
                <Unlink className="h-4 w-4" />
                Disconnect
              </button>
            ) : (
              <button
                onClick={handleConnect}
                className="flex items-center gap-2 rounded-lg bg-[#2CA01C] px-4 py-2 text-sm font-medium text-white hover:bg-[#238015]"
              >
                <Link2 className="h-4 w-4" />
                Connect QuickBooks
              </button>
            )}
          </div>
        </div>
      </div>

      {settings?.isConnected && (
        <>
          {/* Summary Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
                  <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{summary?.totalTransactions || 0}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Total Transactions</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
                  <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">{summary?.synced || 0}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Synced</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30">
                  <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{summary?.pending || 0}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Pending</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/30">
                  <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-red-600 dark:text-red-400">{summary?.failed || 0}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Failed</p>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="flex gap-8">
              {[
                { id: 'overview', label: 'Overview', icon: Activity },
                { id: 'mappings', label: 'Account Mappings', icon: Settings },
                { id: 'transactions', label: 'Transactions', icon: FileText },
                { id: 'logs', label: 'Sync Logs', icon: Clock },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as TabType)}
                  className={`flex items-center gap-2 border-b-2 px-1 pb-4 text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'border-[#06251c] text-[#06251c] dark:border-[#c8a75a] dark:text-[#c8a75a]'
                      : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400'
                  }`}
                >
                  <tab.icon className="h-4 w-4" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="space-y-6">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Sync Settings */}
                <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                  <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Sync Settings</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">Automatic Sync</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Automatically sync new transactions to QuickBooks
                        </p>
                      </div>
                      <button
                        onClick={() => handleSaveSettings({ autoSyncEnabled: !settings?.autoSyncEnabled })}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          settings?.autoSyncEnabled ? 'bg-[#06251c]' : 'bg-gray-300 dark:bg-gray-600'
                        }`}
                      >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          settings?.autoSyncEnabled ? 'translate-x-6' : 'translate-x-1'
                        }`} />
                      </button>
                    </div>

                    {settings?.autoSyncEnabled && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Sync Frequency
                        </label>
                        <select
                          value={settings?.syncFrequency || 'realtime'}
                          onChange={(e) => handleSaveSettings({ syncFrequency: e.target.value as any })}
                          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        >
                          <option value="realtime">Real-time (instant)</option>
                          <option value="hourly">Hourly</option>
                          <option value="daily">Daily</option>
                        </select>
                      </div>
                    )}
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Sync Activity</h3>
                    <button
                      onClick={() => setActiveTab('logs')}
                      className="text-sm text-[#06251c] hover:underline dark:text-[#c8a75a]"
                    >
                      View all logs
                    </button>
                  </div>
                  <div className="space-y-3">
                    {logs.slice(0, 3).map((log) => (
                      <div
                        key={log.id}
                        className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3 dark:bg-gray-700/50"
                      >
                        <div className="flex items-center gap-3">
                          {log.status === 'completed' ? (
                            <CheckCircle className="h-5 w-5 text-green-500" />
                          ) : log.status === 'failed' ? (
                            <XCircle className="h-5 w-5 text-red-500" />
                          ) : (
                            <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
                          )}
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {log.syncType === 'manual' ? 'Manual sync' : 'Automatic sync'}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {log.transactionsSynced}/{log.transactionsProcessed} transactions synced
                              {log.transactionsFailed > 0 && ` (${log.transactionsFailed} failed)`}
                            </p>
                          </div>
                        </div>
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          {formatRelativeTime(log.startedAt)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Account Mappings Tab */}
            {activeTab === 'mappings' && (
              <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                  Payment Type to QuickBooks Account Mapping
                </h3>
                <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
                  Map each payment type to the appropriate QuickBooks account for accurate financial tracking.
                </p>
                <div className="space-y-4">
                  {paymentTypes.map((paymentType) => {
                    const mapping = settings?.paymentAccountMappings.find(m => m.paymentType === paymentType.id);
                    return (
                      <div key={paymentType.id} className="flex items-center gap-4">
                        <div className="w-40">
                          <span className="font-medium text-gray-900 dark:text-white">{paymentType.name}</span>
                        </div>
                        <ChevronRight className="h-4 w-4 text-gray-400" />
                        <select
                          value={mapping?.quickbooksAccountId || ''}
                          onChange={(e) => handleUpdateMapping(paymentType.id, e.target.value)}
                          className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        >
                          <option value="">Select QuickBooks Account...</option>
                          {quickbooksAccountOptions.map((account) => (
                            <option key={account.id} value={account.id}>
                              {account.name} ({account.type})
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Transactions Tab */}
            {activeTab === 'transactions' && (
              <div className="space-y-4">
                {/* Filters */}
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-500">Filter:</span>
                  </div>
                  {['all', 'synced', 'pending', 'failed'].map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setTransactionFilter(filter as any)}
                      className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
                        transactionFilter === filter
                          ? 'bg-[#06251c] text-white dark:bg-[#c8a75a] dark:text-gray-900'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300'
                      }`}
                    >
                      {filter.charAt(0).toUpperCase() + filter.slice(1)}
                    </button>
                  ))}
                </div>

                {/* Transactions List */}
                <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
                  <div className="divide-y divide-gray-200 dark:divide-gray-700">
                    {filteredTransactions.length === 0 ? (
                      <div className="px-6 py-12 text-center">
                        <FileText className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" />
                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">No transactions found</p>
                      </div>
                    ) : (
                      filteredTransactions.map((txn) => (
                        <div key={txn.id} className="flex items-center justify-between px-6 py-4">
                          <div className="flex items-center gap-4">
                            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                              txn.transactionType === 'refund'
                                ? 'bg-red-100 dark:bg-red-900/30'
                                : 'bg-green-100 dark:bg-green-900/30'
                            }`}>
                              {txn.transactionType === 'refund' ? (
                                <ArrowDownRight className="h-5 w-5 text-red-600 dark:text-red-400" />
                              ) : (
                                <ArrowUpRight className="h-5 w-5 text-green-600 dark:text-green-400" />
                              )}
                            </div>
                            <div>
                              <p className="font-medium text-gray-900 dark:text-white">{txn.description}</p>
                              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                                <span>{txn.localTransactionId}</span>
                                {txn.quickbooksTransactionId && (
                                  <>
                                    <span>→</span>
                                    <span className="text-[#2CA01C]">{txn.quickbooksTransactionId}</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-6">
                            <div className="text-right">
                              <p className={`font-semibold ${
                                txn.amount < 0 ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'
                              }`}>
                                {txn.amount < 0 ? '-' : ''}${Math.abs(txn.amount).toFixed(2)}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {formatRelativeTime(txn.createdAt)}
                              </p>
                            </div>
                            <div className="w-24">
                              {txn.status === 'synced' ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                                  <CheckCircle className="h-3 w-3" />
                                  Synced
                                </span>
                              ) : txn.status === 'pending' ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                                  <Clock className="h-3 w-3" />
                                  Pending
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700 dark:bg-red-900/30 dark:text-red-400" title={txn.errorMessage}>
                                  <XCircle className="h-3 w-3" />
                                  Failed
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Sync Logs Tab */}
            {activeTab === 'logs' && (
              <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                  {logs.length === 0 ? (
                    <div className="px-6 py-12 text-center">
                      <Activity className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" />
                      <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">No sync logs yet</p>
                    </div>
                  ) : (
                    logs.map((log) => (
                      <div key={log.id} className="px-6 py-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {log.status === 'completed' ? (
                              <CheckCircle className="h-5 w-5 text-green-500" />
                            ) : log.status === 'failed' ? (
                              <XCircle className="h-5 w-5 text-red-500" />
                            ) : (
                              <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
                            )}
                            <div>
                              <p className="font-medium text-gray-900 dark:text-white">
                                {log.syncType === 'manual' ? 'Manual Sync' : 'Automatic Sync'}
                              </p>
                              <p className="text-sm text-gray-500 dark:text-gray-400">
                                {formatDate(log.startedAt)}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-medium text-gray-900 dark:text-white">
                              {log.transactionsSynced}/{log.transactionsProcessed} synced
                            </p>
                            {log.transactionsFailed > 0 && (
                              <p className="text-sm text-red-500">{log.transactionsFailed} failed</p>
                            )}
                          </div>
                        </div>
                        {log.errors.length > 0 && (
                          <div className="mt-3 rounded-lg bg-red-50 p-3 dark:bg-red-900/20">
                            <p className="text-sm font-medium text-red-700 dark:text-red-400">Errors:</p>
                            <ul className="mt-1 list-inside list-disc text-sm text-red-600 dark:text-red-400">
                              {log.errors.map((error, i) => (
                                <li key={i}>{error}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
