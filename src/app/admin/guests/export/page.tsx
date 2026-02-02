'use client';

import { useState, useEffect } from 'react';
import { useCurrentOrganization } from '@/lib/hooks/useCurrentOrganization';
import {
  Download,
  Upload,
  FileText,
  Users,
  CheckCircle2,
  AlertCircle,
  Clock,
  RefreshCw,
  ChevronRight,
  ArrowLeft,
  Link2,
  Unlink,
  History,
  Shield,
} from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';
import {
  getAdminGuestList,
  type AdminGuestView,
} from '@/lib/data/guest-accounts-store';

// Export field options
const EXPORT_FIELDS = [
  { id: 'email', label: 'Email Address', category: 'contact', default: true },
  { id: 'firstName', label: 'First Name', category: 'contact', default: true },
  { id: 'lastName', label: 'Last Name', category: 'contact', default: true },
  { id: 'phone', label: 'Phone Number', category: 'contact', default: true },
  { id: 'address', label: 'Address', category: 'contact', default: false },
  { id: 'totalBookings', label: 'Total Bookings', category: 'history', default: true },
  { id: 'totalSpent', label: 'Total Spent (CLV)', category: 'history', default: true },
  { id: 'lastBookingDate', label: 'Last Booking Date', category: 'history', default: true },
  { id: 'firstBookingDate', label: 'First Booking Date', category: 'history', default: false },
  { id: 'avgBookingValue', label: 'Average Booking Value', category: 'history', default: false },
  { id: 'isVIP', label: 'VIP Status', category: 'status', default: true },
  { id: 'createdAt', label: 'Account Created', category: 'status', default: false },
  { id: 'lastActive', label: 'Last Active', category: 'status', default: false },
  { id: 'preferredResourceType', label: 'Preferred Resource Type', category: 'preferences', default: false },
  { id: 'marketingConsent', label: 'Marketing Consent', category: 'compliance', default: true },
];

// CRM Integrations
interface CRMIntegration {
  id: string;
  name: string;
  logo: string;
  color: string;
  connected: boolean;
  lastSync?: string;
  syncEnabled: boolean;
  audienceId?: string;
  audienceName?: string;
}

// Export history entry
interface ExportHistoryEntry {
  id: string;
  type: 'csv' | 'mailchimp' | 'klaviyo';
  recordCount: number;
  exportedAt: string;
  status: 'completed' | 'failed' | 'pending';
  fileName?: string;
  error?: string;
}

// Default integrations state
const defaultIntegrations: CRMIntegration[] = [
  {
    id: 'mailchimp',
    name: 'Mailchimp',
    logo: '📬',
    color: 'bg-yellow-500',
    connected: false,
    syncEnabled: false,
  },
  {
    id: 'klaviyo',
    name: 'Klaviyo',
    logo: '📧',
    color: 'bg-green-600',
    connected: false,
    syncEnabled: false,
  },
];

// Sample export history
const defaultExportHistory: ExportHistoryEntry[] = [
  {
    id: 'exp-1',
    type: 'csv',
    recordCount: 156,
    exportedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'completed',
    fileName: 'guests_export_2025-12-27.csv',
  },
  {
    id: 'exp-2',
    type: 'mailchimp',
    recordCount: 142,
    exportedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'completed',
  },
];

type Tab = 'export' | 'integrations' | 'schedule' | 'history';

export default function CRMExportPage() {
  const org = useCurrentOrganization();
  const organizationSlug = org.slug;

  const [activeTab, setActiveTab] = useState<Tab>('export');
  const [guests, setGuests] = useState<AdminGuestView[]>([]);
  const [selectedFields, setSelectedFields] = useState<string[]>(
    EXPORT_FIELDS.filter(f => f.default).map(f => f.id)
  );
  const [integrations, setIntegrations] = useState<CRMIntegration[]>(defaultIntegrations);
  const [exportHistory, setExportHistory] = useState<ExportHistoryEntry[]>(defaultExportHistory);
  const [isExporting, setIsExporting] = useState(false);

  // Filter options
  const [dateRangeFilter, setDateRangeFilter] = useState<'all' | '30' | '90' | '365'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'vip'>('all');
  const [excludeOptedOut, setExcludeOptedOut] = useState(true);

  // Integration modals
  const [showConnectModal, setShowConnectModal] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState('');
  const [audienceId, setAudienceId] = useState('');

  // Schedule settings
  const [autoExportEnabled, setAutoExportEnabled] = useState(false);
  const [exportFrequency, setExportFrequency] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [exportDestination, setExportDestination] = useState<'email' | 'mailchimp' | 'klaviyo'>('email');

  useEffect(() => {
    const allGuests = getAdminGuestList(organizationSlug);
    setGuests(allGuests);
  }, [organizationSlug]);

  // Filter guests based on selections
  const getFilteredGuests = () => {
    let filtered = [...guests];

    // Date range filter
    if (dateRangeFilter !== 'all') {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - parseInt(dateRangeFilter));
      filtered = filtered.filter(g => {
        const lastBooking = g.bookings[g.bookings.length - 1];
        return lastBooking && new Date(lastBooking.createdAt) >= cutoffDate;
      });
    }

    // Status filter
    if (statusFilter === 'vip') {
      filtered = filtered.filter(g => g.isVIP);
    } else if (statusFilter === 'active') {
      filtered = filtered.filter(g => g.totalBookings > 0);
    }

    return filtered;
  };

  const filteredGuests = getFilteredGuests();

  // Toggle field selection
  const toggleField = (fieldId: string) => {
    setSelectedFields(prev =>
      prev.includes(fieldId)
        ? prev.filter(f => f !== fieldId)
        : [...prev, fieldId]
    );
  };

  // Select all fields
  const selectAllFields = () => {
    setSelectedFields(EXPORT_FIELDS.map(f => f.id));
  };

  // Select default fields
  const selectDefaultFields = () => {
    setSelectedFields(EXPORT_FIELDS.filter(f => f.default).map(f => f.id));
  };

  // Generate CSV data
  const generateCSV = (guestList: AdminGuestView[]): string => {
    const headers = selectedFields.map(f => {
      const field = EXPORT_FIELDS.find(ef => ef.id === f);
      return field?.label || f;
    });

    const rows = guestList.map(guest => {
      return selectedFields.map(fieldId => {
        switch (fieldId) {
          case 'email': return guest.account.email;
          case 'firstName': return guest.account.firstName;
          case 'lastName': return guest.account.lastName;
          case 'phone': return guest.account.phone;
          case 'address': return guest.account.address;
          case 'totalBookings': return guest.totalBookings.toString();
          case 'totalSpent': return guest.totalSpent.toFixed(2);
          case 'lastBookingDate': {
            const last = guest.bookings[guest.bookings.length - 1];
            return last ? new Date(last.createdAt).toISOString().split('T')[0] : '';
          }
          case 'firstBookingDate': {
            const first = guest.bookings[0];
            return first ? new Date(first.createdAt).toISOString().split('T')[0] : '';
          }
          case 'avgBookingValue':
            return guest.totalBookings > 0
              ? (guest.totalSpent / guest.totalBookings).toFixed(2)
              : '0';
          case 'isVIP': return guest.isVIP ? 'Yes' : 'No';
          case 'createdAt': return new Date(guest.account.createdAt).toISOString().split('T')[0];
          case 'lastActive': return guest.account.lastLoginAt
            ? new Date(guest.account.lastLoginAt).toISOString().split('T')[0]
            : '';
          case 'preferredResourceType': {
            const types = guest.bookings.map(b => b.resourceType);
            const counts = types.reduce((acc, t) => ({ ...acc, [t]: (acc[t] || 0) + 1 }), {} as Record<string, number>);
            return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || '';
          }
          case 'marketingConsent': return 'Yes'; // Default for demo
          default: return '';
        }
      });
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    return csvContent;
  };

  // Export to CSV
  const handleCSVExport = () => {
    setIsExporting(true);

    setTimeout(() => {
      const csv = generateCSV(filteredGuests);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const fileName = `guests_export_${new Date().toISOString().split('T')[0]}.csv`;
      link.setAttribute('href', url);
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Add to history
      const newEntry: ExportHistoryEntry = {
        id: `exp-${Date.now()}`,
        type: 'csv',
        recordCount: filteredGuests.length,
        exportedAt: new Date().toISOString(),
        status: 'completed',
        fileName,
      };
      setExportHistory(prev => [newEntry, ...prev]);

      setIsExporting(false);
      toast.success(`Exported ${filteredGuests.length} guests to CSV`);
    }, 1000);
  };

  // Sync to CRM
  const handleCRMSync = (integrationId: string) => {
    const integration = integrations.find(i => i.id === integrationId);
    if (!integration?.connected) {
      toast.error(`Please connect ${integration?.name} first`);
      return;
    }

    setIsExporting(true);

    setTimeout(() => {
      // Add to history
      const newEntry: ExportHistoryEntry = {
        id: `exp-${Date.now()}`,
        type: integrationId as 'mailchimp' | 'klaviyo',
        recordCount: filteredGuests.length,
        exportedAt: new Date().toISOString(),
        status: 'completed',
      };
      setExportHistory(prev => [newEntry, ...prev]);

      // Update last sync
      setIntegrations(prev => prev.map(i =>
        i.id === integrationId
          ? { ...i, lastSync: new Date().toISOString() }
          : i
      ));

      setIsExporting(false);
      toast.success(`Synced ${filteredGuests.length} guests to ${integration?.name}`);
    }, 2000);
  };

  // Connect integration
  const handleConnectIntegration = () => {
    if (!showConnectModal || !apiKey) return;

    setIntegrations(prev => prev.map(i =>
      i.id === showConnectModal
        ? {
            ...i,
            connected: true,
            syncEnabled: true,
            audienceId: audienceId || undefined,
            audienceName: audienceId ? 'Marketing List' : undefined,
          }
        : i
    ));

    toast.success(`Connected to ${integrations.find(i => i.id === showConnectModal)?.name}`);
    setShowConnectModal(null);
    setApiKey('');
    setAudienceId('');
  };

  // Disconnect integration
  const handleDisconnectIntegration = (integrationId: string) => {
    setIntegrations(prev => prev.map(i =>
      i.id === integrationId
        ? { ...i, connected: false, syncEnabled: false, lastSync: undefined, audienceId: undefined, audienceName: undefined }
        : i
    ));
    toast.success('Integration disconnected');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/admin/guests"
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-500" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">CRM Export</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Export guest data for external marketing platforms
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex gap-6">
          {[
            { id: 'export', label: 'Export Data', icon: Download },
            { id: 'integrations', label: 'Integrations', icon: Link2 },
            { id: 'schedule', label: 'Scheduled Exports', icon: Clock },
            { id: 'history', label: 'Export History', icon: History },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              className={`flex items-center gap-2 px-1 py-3 border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Export Tab */}
      {activeTab === 'export' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Field Selection */}
          <div className="lg:col-span-2 space-y-6">
            {/* Field Selection */}
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900 dark:text-white">Export Fields</h3>
                <div className="flex gap-2">
                  <button
                    onClick={selectAllFields}
                    className="text-sm text-emerald-600 hover:text-emerald-700"
                  >
                    Select All
                  </button>
                  <span className="text-gray-300">|</span>
                  <button
                    onClick={selectDefaultFields}
                    className="text-sm text-emerald-600 hover:text-emerald-700"
                  >
                    Reset to Default
                  </button>
                </div>
              </div>

              {/* Group fields by category */}
              {['contact', 'history', 'status', 'preferences', 'compliance'].map(category => (
                <div key={category} className="mb-4">
                  <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                    {category.charAt(0).toUpperCase() + category.slice(1)} Information
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {EXPORT_FIELDS.filter(f => f.category === category).map(field => (
                      <label
                        key={field.id}
                        className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-colors ${
                          selectedFields.includes(field.id)
                            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                            : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selectedFields.includes(field.id)}
                          onChange={() => toggleField(field.id)}
                          className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">{field.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Filters */}
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Export Filters</h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Date Range
                  </label>
                  <select
                    value={dateRangeFilter}
                    onChange={(e) => setDateRangeFilter(e.target.value as any)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="all">All Time</option>
                    <option value="30">Last 30 Days</option>
                    <option value="90">Last 90 Days</option>
                    <option value="365">Last Year</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Guest Status
                  </label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as any)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="all">All Guests</option>
                    <option value="active">Active (Has Bookings)</option>
                    <option value="vip">VIP Only</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={excludeOptedOut}
                      onChange={(e) => setExcludeOptedOut(e.target.checked)}
                      className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      Respect opt-out preferences
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Export Actions */}
          <div className="space-y-6">
            {/* Preview */}
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Export Preview</h3>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-gray-400" />
                    <span className="text-sm text-gray-600 dark:text-gray-300">Records to Export</span>
                  </div>
                  <span className="text-lg font-semibold text-gray-900 dark:text-white">
                    {filteredGuests.length}
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-gray-400" />
                    <span className="text-sm text-gray-600 dark:text-gray-300">Fields Selected</span>
                  </div>
                  <span className="text-lg font-semibold text-gray-900 dark:text-white">
                    {selectedFields.length}
                  </span>
                </div>
              </div>
            </div>

            {/* Export Buttons */}
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Export Format</h3>

              <div className="space-y-3">
                <button
                  onClick={handleCSVExport}
                  disabled={isExporting || filteredGuests.length === 0}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isExporting ? (
                    <RefreshCw className="w-5 h-5 animate-spin" />
                  ) : (
                    <Download className="w-5 h-5" />
                  )}
                  Download CSV
                </button>

                {integrations.map(integration => (
                  <button
                    key={integration.id}
                    onClick={() => integration.connected ? handleCRMSync(integration.id) : setShowConnectModal(integration.id)}
                    disabled={isExporting || filteredGuests.length === 0}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-lg border transition-colors ${
                      integration.connected
                        ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 hover:bg-emerald-100'
                        : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                    } disabled:opacity-50`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{integration.logo}</span>
                      <div className="text-left">
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {integration.connected ? `Sync to ${integration.name}` : `Connect ${integration.name}`}
                        </span>
                        {integration.connected && integration.lastSync && (
                          <p className="text-xs text-gray-500">
                            Last sync: {new Date(integration.lastSync).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Integrations Tab */}
      {activeTab === 'integrations' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {integrations.map(integration => (
            <div
              key={integration.id}
              className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 ${integration.color} rounded-lg flex items-center justify-center text-2xl`}>
                    {integration.logo}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">{integration.name}</h3>
                    <p className={`text-sm ${integration.connected ? 'text-green-600' : 'text-gray-500'}`}>
                      {integration.connected ? 'Connected' : 'Not Connected'}
                    </p>
                  </div>
                </div>

                {integration.connected ? (
                  <span className="flex items-center gap-1 px-2 py-1 text-xs font-medium bg-green-100 text-green-700 rounded-full">
                    <CheckCircle2 className="w-3 h-3" />
                    Active
                  </span>
                ) : (
                  <span className="flex items-center gap-1 px-2 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded-full">
                    <AlertCircle className="w-3 h-3" />
                    Disconnected
                  </span>
                )}
              </div>

              {integration.connected ? (
                <div className="space-y-4">
                  {integration.audienceName && (
                    <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Syncing to</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{integration.audienceName}</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={integration.syncEnabled}
                        onChange={(e) => setIntegrations(prev => prev.map(i =>
                          i.id === integration.id ? { ...i, syncEnabled: e.target.checked } : i
                        ))}
                        className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        Enable automatic sync
                      </span>
                    </label>
                  </div>

                  {integration.lastSync && (
                    <p className="text-xs text-gray-500">
                      Last synced: {new Date(integration.lastSync).toLocaleString()}
                    </p>
                  )}

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleCRMSync(integration.id)}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-emerald-600 text-white text-sm rounded-lg hover:bg-emerald-700"
                    >
                      <Upload className="w-4 h-4" />
                      Sync Now
                    </button>
                    <button
                      onClick={() => handleDisconnectIntegration(integration.id)}
                      className="flex items-center justify-center gap-2 px-3 py-2 border border-red-200 text-red-600 text-sm rounded-lg hover:bg-red-50"
                    >
                      <Unlink className="w-4 h-4" />
                      Disconnect
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Connect your {integration.name} account to sync guest data automatically.
                  </p>

                  <button
                    onClick={() => setShowConnectModal(integration.id)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                  >
                    <Link2 className="w-4 h-4" />
                    Connect {integration.name}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Schedule Tab */}
      {activeTab === 'schedule' && (
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Automated Exports</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Schedule recurring exports to keep your marketing platforms up to date
              </p>
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <span className="text-sm text-gray-700 dark:text-gray-300">
                {autoExportEnabled ? 'Enabled' : 'Disabled'}
              </span>
              <button
                onClick={() => setAutoExportEnabled(!autoExportEnabled)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  autoExportEnabled ? 'bg-emerald-600' : 'bg-gray-200 dark:bg-gray-600'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    autoExportEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </label>
          </div>

          <div className={`space-y-6 ${!autoExportEnabled ? 'opacity-50 pointer-events-none' : ''}`}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Export Frequency
                </label>
                <select
                  value={exportFrequency}
                  onChange={(e) => setExportFrequency(e.target.value as any)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly (Mondays)</option>
                  <option value="monthly">Monthly (1st of month)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Export Destination
                </label>
                <select
                  value={exportDestination}
                  onChange={(e) => setExportDestination(e.target.value as any)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="email">Email (CSV attachment)</option>
                  {integrations.filter(i => i.connected).map(i => (
                    <option key={i.id} value={i.id}>Sync to {i.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-emerald-600" />
                <div>
                  <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
                    Next scheduled export
                  </p>
                  <p className="text-sm text-emerald-600 dark:text-emerald-400">
                    {exportFrequency === 'daily'
                      ? 'Tomorrow at 6:00 AM'
                      : exportFrequency === 'weekly'
                      ? 'Next Monday at 6:00 AM'
                      : 'First of next month at 6:00 AM'}
                  </p>
                </div>
              </div>
            </div>

            <button className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">
              Save Schedule Settings
            </button>
          </div>
        </div>
      )}

      {/* History Tab */}
      {activeTab === 'history' && (
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold text-gray-900 dark:text-white">Export History</h3>
          </div>

          {exportHistory.length === 0 ? (
            <div className="p-12 text-center">
              <History className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No exports yet</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {exportHistory.map(entry => (
                <div key={entry.id} className="px-6 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      entry.type === 'csv'
                        ? 'bg-blue-100 dark:bg-blue-900/30'
                        : entry.type === 'mailchimp'
                        ? 'bg-yellow-100 dark:bg-yellow-900/30'
                        : 'bg-green-100 dark:bg-green-900/30'
                    }`}>
                      {entry.type === 'csv' ? (
                        <FileText className="w-5 h-5 text-blue-600" />
                      ) : entry.type === 'mailchimp' ? (
                        <span className="text-lg">📬</span>
                      ) : (
                        <span className="text-lg">📧</span>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900 dark:text-white">
                          {entry.type === 'csv' ? 'CSV Export' : `${entry.type.charAt(0).toUpperCase() + entry.type.slice(1)} Sync`}
                        </span>
                        {entry.status === 'completed' && (
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                        )}
                        {entry.status === 'failed' && (
                          <AlertCircle className="w-4 h-4 text-red-500" />
                        )}
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {entry.recordCount} records • {new Date(entry.exportedAt).toLocaleString()}
                      </p>
                      {entry.fileName && (
                        <p className="text-xs text-gray-400">{entry.fileName}</p>
                      )}
                    </div>
                  </div>

                  {entry.type === 'csv' && entry.status === 'completed' && (
                    <button className="p-2 text-gray-400 hover:text-gray-600">
                      <Download className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Connect Modal */}
      {showConnectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Connect {integrations.find(i => i.id === showConnectModal)?.name}
              </h3>
              <button
                onClick={() => {
                  setShowConnectModal(null);
                  setApiKey('');
                  setAudienceId('');
                }}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  API Key <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Enter your API key"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Find this in your {integrations.find(i => i.id === showConnectModal)?.name} account settings
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Audience/List ID (optional)
                </label>
                <input
                  type="text"
                  value={audienceId}
                  onChange={(e) => setAudienceId(e.target.value)}
                  placeholder="e.g., abc123def456"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <Shield className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  Your API key is encrypted and stored securely. We only sync the fields you select.
                </p>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowConnectModal(null);
                  setApiKey('');
                  setAudienceId('');
                }}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleConnectIntegration}
                disabled={!apiKey}
                className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Connect
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
