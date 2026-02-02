'use client';

import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Link2,
  RefreshCw,
  ShoppingCart,
  DollarSign,
  Clock,
  Unlink,
  CheckCircle,
  Loader2,
  MapPin,
  FileText,
  BarChart3,
  CreditCard,
  Receipt,
  Building,
  ChevronRight,
  Package,
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  getPOSSettings,
  savePOSSettings,
  connectPOS,
  disconnectPOS,
  getPOSTransactions,
  linkTransactionToBooking,
  addToRoomBill,
  getPOSReport,
  posProviders,
  type POSSettings,
  type POSTransaction,
  type POSReport,
} from '@/lib/data/pos-store';
import { useCurrentOrganization } from '@/lib/hooks/useCurrentOrganization';

type TabType = 'overview' | 'transactions' | 'terminals' | 'report';

export default function POSIntegrationPage() {
  const currentOrg = useCurrentOrganization();
  const organizationId = currentOrg?.slug || 'demo-campground';

  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  // Data state
  const [settings, setSettings] = useState<POSSettings | null>(null);
  const [transactions, setTransactions] = useState<POSTransaction[]>([]);
  const [report, setReport] = useState<POSReport | null>(null);

  // Transaction filter
  const [transactionFilter, setTransactionFilter] = useState<'all' | 'pending' | 'linked' | 'billed'>('all');

  useEffect(() => {
    loadData();
  }, [organizationId]);

  const loadData = () => {
    setIsLoading(true);
    try {
      const settingsData = getPOSSettings(organizationId);
      const transactionsData = getPOSTransactions(organizationId);
      const reportData = getPOSReport(organizationId);

      setSettings(settingsData);
      setTransactions(transactionsData);
      setReport(reportData);
    } catch (error) {
      toast.error('Failed to load POS data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleConnect = (provider: POSSettings['provider']) => {
    toast.info(`Connecting to ${provider}...`);
    setTimeout(() => {
      connectPOS(organizationId, provider);
      loadData();
      toast.success(`Connected to ${provider}!`);
    }, 1500);
  };

  const handleDisconnect = () => {
    if (confirm('Are you sure you want to disconnect the POS system?')) {
      disconnectPOS(organizationId);
      loadData();
      toast.success('POS system disconnected');
    }
  };

  const handleLinkToBooking = (transactionId: string) => {
    // Demo: Link to a booking
    linkTransactionToBooking(organizationId, transactionId, 'BK-2026-126', 'Demo Guest');
    loadData();
    toast.success('Transaction linked to booking!');
  };

  const handleAddToRoomBill = (transactionId: string) => {
    addToRoomBill(organizationId, transactionId);
    loadData();
    toast.success('Added to room bill!');
  };

  const handleSync = () => {
    setIsSyncing(true);
    toast.info('Syncing transactions...');
    setTimeout(() => {
      savePOSSettings(organizationId, { lastSyncAt: new Date().toISOString() });
      loadData();
      setIsSyncing(false);
      toast.success('Transactions synced!');
    }, 2000);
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

  const getProviderLogo = () => {
    const provider = posProviders.find(p => p.id === settings?.provider);
    return provider?.logo || '⬛';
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">POS Connector <span className="text-base font-normal text-amber-600 dark:text-amber-400">(scaffold / mock provider)</span></h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Link on-site purchases to guest bookings
          </p>
        </div>
        {settings?.isConnected && (
          <button
            onClick={handleSync}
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
                Sync
              </>
            )}
          </button>
        )}
      </div>

      {/* Connection Status */}
      <div className={`rounded-xl border p-6 ${
        settings?.isConnected
          ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20'
          : 'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`flex h-14 w-14 items-center justify-center rounded-xl text-3xl ${
              settings?.isConnected
                ? 'bg-green-100 dark:bg-green-800/30'
                : 'bg-gray-100 dark:bg-gray-700'
            }`}>
              {settings?.isConnected ? getProviderLogo() : <ShoppingCart className="h-8 w-8 text-gray-400" />}
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {settings?.isConnected
                  ? `Connected to ${posProviders.find(p => p.id === settings.provider)?.name}`
                  : 'POS System Not Connected'}
              </h2>
              {settings?.isConnected ? (
                <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                  <span>{settings.merchantName}</span>
                  <span className="text-gray-300 dark:text-gray-600">|</span>
                  <span>ID: {settings.merchantId}</span>
                  {settings.lastSyncAt && (
                    <>
                      <span className="text-gray-300 dark:text-gray-600">|</span>
                      <span>Last sync: {formatRelativeTime(settings.lastSyncAt)}</span>
                    </>
                  )}
                </div>
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Connect your POS system to track on-site purchases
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
              <div className="flex gap-2">
                {posProviders.slice(0, 2).map((provider) => (
                  <button
                    key={provider.id}
                    onClick={() => handleConnect(provider.id as any)}
                    className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                  >
                    <span>{provider.logo}</span>
                    {provider.name}
                  </button>
                ))}
              </div>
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
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
                  <DollarSign className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    ${report?.totalRevenue.toFixed(2) || '0.00'}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Total Revenue</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
                  <Receipt className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{report?.transactionCount || 0}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Transactions</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30">
                  <Link2 className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{report?.linkedToBookings || 0}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Linked to Bookings</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30">
                  <CreditCard className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{report?.addedToRoomBill || 0}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Added to Room Bill</p>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="flex gap-8">
              {[
                { id: 'overview', label: 'Overview', icon: BarChart3 },
                { id: 'transactions', label: 'Transactions', icon: Receipt },
                { id: 'terminals', label: 'Terminals', icon: MapPin },
                { id: 'report', label: 'Report', icon: FileText },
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
              <div className="grid gap-6 lg:grid-cols-2">
                {/* Revenue by Location */}
                <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                  <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Revenue by Location</h3>
                  <div className="space-y-4">
                    {report?.byLocation.map((loc) => (
                      <div key={loc.location} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-700">
                            <Building className="h-5 w-5 text-gray-500" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">{loc.location}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              {loc.transactions} transactions
                            </p>
                          </div>
                        </div>
                        <span className="text-lg font-semibold text-gray-900 dark:text-white">
                          ${loc.revenue.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Revenue by Category */}
                <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                  <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Revenue by Category</h3>
                  <div className="space-y-4">
                    {report?.byCategory.map((cat) => (
                      <div key={cat.category} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-700">
                            <Package className="h-5 w-5 text-gray-500" />
                          </div>
                          <span className="font-medium text-gray-900 dark:text-white">{cat.category}</span>
                        </div>
                        <span className="text-lg font-semibold text-gray-900 dark:text-white">
                          ${cat.revenue.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Transactions Tab */}
            {activeTab === 'transactions' && (
              <div className="space-y-4">
                {/* Filter */}
                <div className="flex items-center gap-4">
                  {['all', 'pending', 'linked', 'billed'].map((filter) => (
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
                        <Receipt className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" />
                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">No transactions found</p>
                      </div>
                    ) : (
                      filteredTransactions.map((txn) => (
                        <div key={txn.id} className="p-6">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-700">
                                <Building className="h-5 w-5 text-gray-500" />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <p className="font-semibold text-gray-900 dark:text-white">{txn.locationName}</p>
                                  <span className="text-xs text-gray-400">{txn.posTransactionId}</span>
                                </div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                  {formatDate(txn.transactionDate)}
                                  {txn.guestName && (
                                    <span className="ml-2">• {txn.guestName}</span>
                                  )}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-xl font-bold text-gray-900 dark:text-white">${txn.total.toFixed(2)}</p>
                              <p className="text-xs text-gray-500">{txn.paymentMethod}</p>
                            </div>
                          </div>

                          {/* Items */}
                          <div className="mb-3 rounded-lg bg-gray-50 p-3 dark:bg-gray-700/50">
                            <div className="space-y-1">
                              {txn.items.map((item, i) => (
                                <div key={i} className="flex justify-between text-sm">
                                  <span className="text-gray-600 dark:text-gray-400">
                                    {item.quantity}x {item.name}
                                  </span>
                                  <span className="text-gray-900 dark:text-white">${item.total.toFixed(2)}</span>
                                </div>
                              ))}
                              <div className="border-t border-gray-200 dark:border-gray-600 pt-1 mt-2 flex justify-between text-sm">
                                <span className="text-gray-500">Tax</span>
                                <span className="text-gray-700 dark:text-gray-300">${txn.tax.toFixed(2)}</span>
                              </div>
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex items-center justify-between">
                            <div>
                              {txn.status === 'pending' && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-400">
                                  <Clock className="h-3 w-3" />
                                  Pending
                                </span>
                              )}
                              {txn.status === 'linked' && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2.5 py-1 text-xs font-medium text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
                                  <Link2 className="h-3 w-3" />
                                  Linked to {txn.bookingId}
                                </span>
                              )}
                              {txn.status === 'billed' && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                                  <CheckCircle className="h-3 w-3" />
                                  Added to Room Bill
                                </span>
                              )}
                            </div>
                            <div className="flex gap-2">
                              {txn.status === 'pending' && (
                                <button
                                  onClick={() => handleLinkToBooking(txn.id)}
                                  className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                                >
                                  Link to Booking
                                </button>
                              )}
                              {txn.status === 'linked' && !txn.addedToRoomBill && (
                                <button
                                  onClick={() => handleAddToRoomBill(txn.id)}
                                  className="rounded-lg bg-[#06251c] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#0a3d2e] dark:bg-[#c8a75a] dark:text-gray-900 dark:hover:bg-[#d4b86a]"
                                >
                                  Add to Room Bill
                                </button>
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

            {/* Terminals Tab */}
            {activeTab === 'terminals' && (
              <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Terminal Locations</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Map POS terminals to property locations
                  </p>
                </div>
                <div className="space-y-4">
                  {settings?.locationMappings.map((mapping) => (
                    <div key={mapping.posLocationId} className="flex items-center gap-4 rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-700">
                        <MapPin className="h-6 w-6 text-gray-500" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 dark:text-white">{mapping.posLocationName}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{mapping.posLocationId}</p>
                      </div>
                      <ChevronRight className="h-5 w-5 text-gray-400" />
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 dark:text-white capitalize">
                          {mapping.propertyLocation.replace('-', ' ')}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Property Location</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Report Tab */}
            {activeTab === 'report' && (
              <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                <h3 className="mb-6 text-lg font-semibold text-gray-900 dark:text-white">Settlement Reconciliation</h3>
                <div className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700/50">
                      <p className="text-sm text-gray-500 dark:text-gray-400">Total POS Revenue</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        ${report?.totalRevenue.toFixed(2)}
                      </p>
                    </div>
                    <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700/50">
                      <p className="text-sm text-gray-500 dark:text-gray-400">Room Bill Charges</p>
                      <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                        ${transactions.filter(t => t.addedToRoomBill).reduce((sum, t) => sum + t.total, 0).toFixed(2)}
                      </p>
                    </div>
                    <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700/50">
                      <p className="text-sm text-gray-500 dark:text-gray-400">Direct Payments</p>
                      <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        ${transactions.filter(t => !t.addedToRoomBill).reduce((sum, t) => sum + t.total, 0).toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                    <h4 className="mb-4 font-medium text-gray-900 dark:text-white">Transaction Summary</h4>
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-200 dark:border-gray-700">
                          <th className="py-2 text-left text-gray-500 dark:text-gray-400">Status</th>
                          <th className="py-2 text-right text-gray-500 dark:text-gray-400">Count</th>
                          <th className="py-2 text-right text-gray-500 dark:text-gray-400">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-gray-100 dark:border-gray-700/50">
                          <td className="py-3 text-gray-900 dark:text-white">Pending</td>
                          <td className="py-3 text-right text-gray-600 dark:text-gray-400">
                            {transactions.filter(t => t.status === 'pending').length}
                          </td>
                          <td className="py-3 text-right font-medium text-gray-900 dark:text-white">
                            ${transactions.filter(t => t.status === 'pending').reduce((sum, t) => sum + t.total, 0).toFixed(2)}
                          </td>
                        </tr>
                        <tr className="border-b border-gray-100 dark:border-gray-700/50">
                          <td className="py-3 text-gray-900 dark:text-white">Linked to Booking</td>
                          <td className="py-3 text-right text-gray-600 dark:text-gray-400">
                            {transactions.filter(t => t.status === 'linked').length}
                          </td>
                          <td className="py-3 text-right font-medium text-gray-900 dark:text-white">
                            ${transactions.filter(t => t.status === 'linked').reduce((sum, t) => sum + t.total, 0).toFixed(2)}
                          </td>
                        </tr>
                        <tr>
                          <td className="py-3 text-gray-900 dark:text-white">Added to Room Bill</td>
                          <td className="py-3 text-right text-gray-600 dark:text-gray-400">
                            {transactions.filter(t => t.status === 'billed').length}
                          </td>
                          <td className="py-3 text-right font-medium text-gray-900 dark:text-white">
                            ${transactions.filter(t => t.status === 'billed').reduce((sum, t) => sum + t.total, 0).toFixed(2)}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
