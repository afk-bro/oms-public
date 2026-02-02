'use client';

import { useState, useEffect } from 'react';
import {
  Clock,
  Check,
  X,
  Search,
  Settings,
  Sun,
  Moon,
  DollarSign,
  TrendingUp,
  ArrowUpRight,
  ArrowDownLeft,
  Plus,
  Trash2,
  Save,
  Info,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  CheckInTimeSettings,
  TimeRequest,
  TimeOption,
  getCheckInTimeSettings,
  saveCheckInTimeSettings,
  getTimeRequests,
  approveTimeRequest,
  denyTimeRequest,
  getTimeRequestStats,
  formatTimeDisplay,
  getTimeDifference,
} from '@/lib/data/checkin-time-store';

type TabType = 'requests' | 'settings' | 'statistics';

export default function CheckInTimesPage() {
  const [activeTab, setActiveTab] = useState<TabType>('requests');
  const [requests, setRequests] = useState<TimeRequest[]>([]);
  const [settings, setSettings] = useState<CheckInTimeSettings | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'denied'>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'early_checkin' | 'late_checkout'>('all');
  const [showProcessModal, setShowProcessModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<TimeRequest | null>(null);
  const [processAction, setProcessAction] = useState<'approve' | 'deny'>('approve');
  const [processNotes, setProcessNotes] = useState('');
  const [stats, setStats] = useState<ReturnType<typeof getTimeRequestStats> | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setRequests(getTimeRequests());
    setSettings(getCheckInTimeSettings());
    setStats(getTimeRequestStats());
  };

  const filteredRequests = requests.filter(r => {
    const matchesSearch =
      r.guestName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.bookingConfirmation.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.resourceName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
    const matchesType = typeFilter === 'all' || r.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const pendingCount = requests.filter(r => r.status === 'pending').length;

  const handleProcess = () => {
    if (!selectedRequest) return;

    if (processAction === 'approve') {
      approveTimeRequest(selectedRequest.id, 'Admin User', processNotes);
      toast.success('Request approved');
    } else {
      denyTimeRequest(selectedRequest.id, 'Admin User', processNotes);
      toast.success('Request denied');
    }

    setShowProcessModal(false);
    setSelectedRequest(null);
    setProcessNotes('');
    loadData();
  };

  const handleSaveSettings = () => {
    if (settings) {
      saveCheckInTimeSettings(settings);
      toast.success('Settings saved');
    }
  };

  const tabs = [
    { id: 'requests' as TabType, label: 'Time Requests', icon: Clock, count: pendingCount },
    { id: 'settings' as TabType, label: 'Configuration', icon: Settings },
    { id: 'statistics' as TabType, label: 'Statistics', icon: TrendingUp },
  ];

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Clock className="w-7 h-7 text-primary" />
            Check-In/Out Times
          </h1>
          <p className="text-gray-600 mt-1">Manage early check-in and late checkout requests</p>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Clock className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.pendingRequests}</p>
                <p className="text-sm text-gray-600">Pending Requests</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <ArrowUpRight className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.earlyCheckInRequests}</p>
                <p className="text-sm text-gray-600">Early Check-Ins</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <ArrowDownLeft className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.lateCheckoutRequests}</p>
                <p className="text-sm text-gray-600">Late Checkouts</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-100 rounded-lg">
                <DollarSign className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">${stats.totalFeeRevenue}</p>
                <p className="text-sm text-gray-600">Fee Revenue</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b mb-6">
        <div className="flex gap-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
              {tab.count !== undefined && tab.count > 0 && (
                <span className={`px-2 py-0.5 text-xs rounded-full ${
                  activeTab === tab.id ? 'bg-primary/10 text-primary' : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Requests Tab */}
      {activeTab === 'requests' && (
        <div>
          {/* Filters */}
          <div className="flex gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by guest, confirmation, or resource..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="px-4 py-2 border rounded-lg"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="denied">Denied</option>
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as typeof typeFilter)}
              className="px-4 py-2 border rounded-lg"
            >
              <option value="all">All Types</option>
              <option value="early_checkin">Early Check-In</option>
              <option value="late_checkout">Late Checkout</option>
            </select>
          </div>

          {/* Requests Table */}
          <div className="bg-white rounded-lg border overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Guest</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Resource</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fee</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredRequests.map((request) => (
                  <tr key={request.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full ${
                        request.type === 'early_checkin'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {request.type === 'early_checkin' ? (
                          <>
                            <Sun className="w-3 h-3" />
                            Early Check-In
                          </>
                        ) : (
                          <>
                            <Moon className="w-3 h-3" />
                            Late Checkout
                          </>
                        )}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{request.guestName}</div>
                      <div className="text-sm text-gray-500">{request.bookingConfirmation}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{request.resourceName}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{request.originalDate}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {formatTimeDisplay(request.requestedTime)}
                      </div>
                      {settings && (
                        <div className="text-xs text-gray-500">
                          {getTimeDifference(
                            request.requestedTime,
                            request.type === 'early_checkin'
                              ? settings.defaultCheckInTime
                              : settings.defaultCheckOutTime,
                            request.type
                          )} {request.type === 'early_checkin' ? 'early' : 'late'}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">${request.fee}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${
                        request.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-800'
                          : request.status === 'approved'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                      }`}>
                        {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {request.status === 'pending' ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setSelectedRequest(request);
                              setProcessAction('approve');
                              setShowProcessModal(true);
                            }}
                            className="p-1.5 text-green-600 hover:bg-green-50 rounded"
                            title="Approve"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedRequest(request);
                              setProcessAction('deny');
                              setShowProcessModal(true);
                            }}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                            title="Deny"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="text-xs text-gray-500">
                          {request.notes && (
                            <span title={request.notes} className="cursor-help underline decoration-dotted">
                              {request.processedBy}
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredRequests.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                      No requests found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && settings && (
        <div className="space-y-6">
          {/* Default Times */}
          <div className="bg-white rounded-lg border p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Default Times</h3>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Standard Check-In Time
                </label>
                <input
                  type="time"
                  value={settings.defaultCheckInTime}
                  onChange={(e) => setSettings({ ...settings, defaultCheckInTime: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
                <p className="mt-1 text-xs text-gray-500">Guests can check in after this time</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Standard Check-Out Time
                </label>
                <input
                  type="time"
                  value={settings.defaultCheckOutTime}
                  onChange={(e) => setSettings({ ...settings, defaultCheckOutTime: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
                <p className="mt-1 text-xs text-gray-500">Guests must check out by this time</p>
              </div>
            </div>
          </div>

          {/* Early Check-In Options */}
          <div className="bg-white rounded-lg border p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-medium text-gray-900">Early Check-In Options</h3>
                <p className="text-sm text-gray-500">Configure available early check-in times and fees</p>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.earlyCheckInEnabled}
                  onChange={(e) => setSettings({ ...settings, earlyCheckInEnabled: e.target.checked })}
                  className="rounded"
                />
                <span className="text-sm text-gray-700">Enable Early Check-In</span>
              </label>
            </div>

            {settings.earlyCheckInEnabled && (
              <div className="space-y-3">
                {settings.earlyCheckInOptions.map((option, index) => (
                  <div key={option.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                    <input
                      type="checkbox"
                      checked={option.available}
                      onChange={(e) => {
                        const updated = [...settings.earlyCheckInOptions];
                        updated[index] = { ...option, available: e.target.checked };
                        setSettings({ ...settings, earlyCheckInOptions: updated });
                      }}
                      className="rounded"
                    />
                    <div className="flex-1 grid grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Time</label>
                        <input
                          type="time"
                          value={option.time}
                          onChange={(e) => {
                            const updated = [...settings.earlyCheckInOptions];
                            updated[index] = { ...option, time: e.target.value };
                            setSettings({ ...settings, earlyCheckInOptions: updated });
                          }}
                          className="w-full px-2 py-1 border rounded text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Fee ($)</label>
                        <input
                          type="number"
                          min="0"
                          value={option.fee}
                          onChange={(e) => {
                            const updated = [...settings.earlyCheckInOptions];
                            updated[index] = { ...option, fee: parseFloat(e.target.value) || 0 };
                            setSettings({ ...settings, earlyCheckInOptions: updated });
                          }}
                          className="w-full px-2 py-1 border rounded text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Label</label>
                        <input
                          type="text"
                          value={option.label}
                          onChange={(e) => {
                            const updated = [...settings.earlyCheckInOptions];
                            updated[index] = { ...option, label: e.target.value };
                            setSettings({ ...settings, earlyCheckInOptions: updated });
                          }}
                          className="w-full px-2 py-1 border rounded text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Max/Day (0=unlimited)</label>
                        <input
                          type="number"
                          min="0"
                          value={option.maxBookingsPerDay}
                          onChange={(e) => {
                            const updated = [...settings.earlyCheckInOptions];
                            updated[index] = { ...option, maxBookingsPerDay: parseInt(e.target.value) || 0 };
                            setSettings({ ...settings, earlyCheckInOptions: updated });
                          }}
                          className="w-full px-2 py-1 border rounded text-sm"
                        />
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        const updated = settings.earlyCheckInOptions.filter((_, i) => i !== index);
                        setSettings({ ...settings, earlyCheckInOptions: updated });
                      }}
                      className="p-1 text-red-500 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button
                  onClick={() => {
                    const newOption: TimeOption = {
                      id: `early-${Date.now()}`,
                      time: '11:00',
                      fee: 20,
                      available: true,
                      label: 'New Early Check-In',
                      maxBookingsPerDay: 0,
                    };
                    setSettings({
                      ...settings,
                      earlyCheckInOptions: [...settings.earlyCheckInOptions, newOption],
                    });
                  }}
                  className="flex items-center gap-2 px-4 py-2 border border-dashed rounded-lg text-gray-600 hover:bg-gray-50"
                >
                  <Plus className="w-4 h-4" />
                  Add Option
                </button>
              </div>
            )}
          </div>

          {/* Late Checkout Options */}
          <div className="bg-white rounded-lg border p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-medium text-gray-900">Late Checkout Options</h3>
                <p className="text-sm text-gray-500">Configure available late checkout times and fees</p>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.lateCheckoutEnabled}
                  onChange={(e) => setSettings({ ...settings, lateCheckoutEnabled: e.target.checked })}
                  className="rounded"
                />
                <span className="text-sm text-gray-700">Enable Late Checkout</span>
              </label>
            </div>

            {settings.lateCheckoutEnabled && (
              <div className="space-y-3">
                {settings.lateCheckoutOptions.map((option, index) => (
                  <div key={option.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                    <input
                      type="checkbox"
                      checked={option.available}
                      onChange={(e) => {
                        const updated = [...settings.lateCheckoutOptions];
                        updated[index] = { ...option, available: e.target.checked };
                        setSettings({ ...settings, lateCheckoutOptions: updated });
                      }}
                      className="rounded"
                    />
                    <div className="flex-1 grid grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Time</label>
                        <input
                          type="time"
                          value={option.time}
                          onChange={(e) => {
                            const updated = [...settings.lateCheckoutOptions];
                            updated[index] = { ...option, time: e.target.value };
                            setSettings({ ...settings, lateCheckoutOptions: updated });
                          }}
                          className="w-full px-2 py-1 border rounded text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Fee ($)</label>
                        <input
                          type="number"
                          min="0"
                          value={option.fee}
                          onChange={(e) => {
                            const updated = [...settings.lateCheckoutOptions];
                            updated[index] = { ...option, fee: parseFloat(e.target.value) || 0 };
                            setSettings({ ...settings, lateCheckoutOptions: updated });
                          }}
                          className="w-full px-2 py-1 border rounded text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Label</label>
                        <input
                          type="text"
                          value={option.label}
                          onChange={(e) => {
                            const updated = [...settings.lateCheckoutOptions];
                            updated[index] = { ...option, label: e.target.value };
                            setSettings({ ...settings, lateCheckoutOptions: updated });
                          }}
                          className="w-full px-2 py-1 border rounded text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Max/Day (0=unlimited)</label>
                        <input
                          type="number"
                          min="0"
                          value={option.maxBookingsPerDay}
                          onChange={(e) => {
                            const updated = [...settings.lateCheckoutOptions];
                            updated[index] = { ...option, maxBookingsPerDay: parseInt(e.target.value) || 0 };
                            setSettings({ ...settings, lateCheckoutOptions: updated });
                          }}
                          className="w-full px-2 py-1 border rounded text-sm"
                        />
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        const updated = settings.lateCheckoutOptions.filter((_, i) => i !== index);
                        setSettings({ ...settings, lateCheckoutOptions: updated });
                      }}
                      className="p-1 text-red-500 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button
                  onClick={() => {
                    const newOption: TimeOption = {
                      id: `late-${Date.now()}`,
                      time: '14:00',
                      fee: 25,
                      available: true,
                      label: 'New Late Checkout',
                      maxBookingsPerDay: 0,
                    };
                    setSettings({
                      ...settings,
                      lateCheckoutOptions: [...settings.lateCheckoutOptions, newOption],
                    });
                  }}
                  className="flex items-center gap-2 px-4 py-2 border border-dashed rounded-lg text-gray-600 hover:bg-gray-50"
                >
                  <Plus className="w-4 h-4" />
                  Add Option
                </button>
              </div>
            )}
          </div>

          {/* Request Settings */}
          <div className="bg-white rounded-lg border p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Request Settings</h3>
            <div className="space-y-4">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.autoApproveEarlyCheckIn}
                  onChange={(e) => setSettings({ ...settings, autoApproveEarlyCheckIn: e.target.checked })}
                  className="rounded"
                />
                <div>
                  <span className="text-sm font-medium text-gray-700">Auto-approve early check-in requests</span>
                  <p className="text-xs text-gray-500">When resource is available, automatically approve</p>
                </div>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.autoApproveLateCheckout}
                  onChange={(e) => setSettings({ ...settings, autoApproveLateCheckout: e.target.checked })}
                  className="rounded"
                />
                <div>
                  <span className="text-sm font-medium text-gray-700">Auto-approve late checkout requests</span>
                  <p className="text-xs text-gray-500">When resource is available, automatically approve</p>
                </div>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.checkResourceAvailability}
                  onChange={(e) => setSettings({ ...settings, checkResourceAvailability: e.target.checked })}
                  className="rounded"
                />
                <div>
                  <span className="text-sm font-medium text-gray-700">Check resource availability</span>
                  <p className="text-xs text-gray-500">Verify no booking conflicts before approval</p>
                </div>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.notifyStaffOnRequest}
                  onChange={(e) => setSettings({ ...settings, notifyStaffOnRequest: e.target.checked })}
                  className="rounded"
                />
                <div>
                  <span className="text-sm font-medium text-gray-700">Notify staff on new requests</span>
                  <p className="text-xs text-gray-500">Send email notification when guest submits request</p>
                </div>
              </label>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Allow requests until (days before check-in/out)
                </label>
                <input
                  type="number"
                  min="0"
                  max="30"
                  value={settings.allowRequestsUntilDaysBefore}
                  onChange={(e) => setSettings({ ...settings, allowRequestsUntilDaysBefore: parseInt(e.target.value) || 0 })}
                  className="w-24 px-3 py-2 border rounded-lg"
                />
                <p className="mt-1 text-xs text-gray-500">0 = allow same-day requests</p>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end">
            <button
              onClick={handleSaveSettings}
              className="flex items-center gap-2 px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
            >
              <Save className="w-4 h-4" />
              Save Settings
            </button>
          </div>
        </div>
      )}

      {/* Statistics Tab */}
      {activeTab === 'statistics' && stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-6">
            <div className="bg-white rounded-lg border p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Request Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Requests</span>
                  <span className="font-medium">{stats.totalRequests}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Early Check-In</span>
                  <span className="font-medium">{stats.earlyCheckInRequests}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Late Checkout</span>
                  <span className="font-medium">{stats.lateCheckoutRequests}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Approval Rate</h3>
              <div className="text-center">
                <p className="text-4xl font-bold text-primary">{stats.approvalRate.toFixed(0)}%</p>
                <p className="text-gray-500 mt-2">of processed requests approved</p>
              </div>
            </div>

            <div className="bg-white rounded-lg border p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Revenue</h3>
              <div className="text-center">
                <p className="text-4xl font-bold text-emerald-600">${stats.totalFeeRevenue}</p>
                <p className="text-gray-500 mt-2">from approved time changes</p>
              </div>
            </div>
          </div>

          {/* Info Box */}
          <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-medium text-blue-900">How Time Requests Work</h4>
                <ul className="mt-2 text-sm text-blue-800 space-y-1 list-disc list-inside">
                  <li>Guests can request early check-in or late checkout during booking or from their portal</li>
                  <li>Requests include a fee based on how early/late the requested time is</li>
                  <li>Staff can approve or deny requests based on resource availability</li>
                  <li>Approved requests automatically add the fee to the booking total</li>
                  <li>Dashboard and housekeeping schedules reflect approved time changes</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Process Modal */}
      {showProcessModal && selectedRequest && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-full max-w-md">
            <div className="p-6 border-b">
              <h2 className="text-xl font-bold">
                {processAction === 'approve' ? 'Approve Request' : 'Deny Request'}
              </h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                    selectedRequest.type === 'early_checkin'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {selectedRequest.type === 'early_checkin' ? 'Early Check-In' : 'Late Checkout'}
                  </span>
                  <span className="text-sm font-medium">${selectedRequest.fee} fee</span>
                </div>
                <p className="font-medium text-gray-900">{selectedRequest.guestName}</p>
                <p className="text-sm text-gray-600">{selectedRequest.resourceName} on {selectedRequest.originalDate}</p>
                <p className="text-sm text-gray-600">Requested time: {formatTimeDisplay(selectedRequest.requestedTime)}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes (optional)</label>
                <textarea
                  rows={3}
                  value={processNotes}
                  onChange={(e) => setProcessNotes(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder={processAction === 'approve'
                    ? 'Any notes for the guest...'
                    : 'Reason for denial...'
                  }
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  onClick={() => {
                    setShowProcessModal(false);
                    setSelectedRequest(null);
                    setProcessNotes('');
                  }}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleProcess}
                  className={`px-4 py-2 text-white rounded-lg ${
                    processAction === 'approve'
                      ? 'bg-green-600 hover:bg-green-700'
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  {processAction === 'approve' ? 'Approve' : 'Deny'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
