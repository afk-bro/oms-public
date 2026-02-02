'use client';

import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  AlertTriangle,
  Settings2,
  Users,
  Building,
  BarChart3,
  Check,
  X,
  Edit,
  TrendingUp,
  UserX,
  RefreshCw,
  Bell,
  Percent,
  ArrowRightLeft,
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  getOverbookingSettings,
  updateOverbookingSettings,
  getResourceTypeConfigs,
  updateResourceTypeConfig,
  getOverbookedBookings,
  assignOverbookedBooking,
  markBookingAsWalked,
  getOverbookingReport,
  getAvailableOverflowResources,
  type OverbookingSettings,
  type ResourceTypeOverbookingConfig,
  type OverbookedBooking,
  type OverbookingReport,
} from '@/lib/data/overbooking-store';
import { useCurrentOrganization } from '@/lib/hooks/useCurrentOrganization';

// Available resource types for overflow selection
const availableResourceTypes = [
  { id: 'tent', name: 'Tent Campsite' },
  { id: 'rv', name: 'RV Site' },
  { id: 'cabin', name: 'Rustic Cabin' },
  { id: 'glamping', name: 'Glamping Tent' },
  { id: 'treehouse', name: 'Treehouse' },
];

type TabType = 'settings' | 'pending' | 'report';

export default function OverbookingSettingsPage() {
  const currentOrg = useCurrentOrganization();
  const organizationId = currentOrg?.slug || 'demo-campground';

  const [activeTab, setActiveTab] = useState<TabType>('settings');
  const [isLoading, setIsLoading] = useState(true);

  // Settings state
  const [settings, setSettings] = useState<OverbookingSettings | null>(null);
  const [configs, setConfigs] = useState<ResourceTypeOverbookingConfig[]>([]);

  // Pending overbookings state
  const [pendingBookings, setPendingBookings] = useState<OverbookedBooking[]>([]);
  const [allOverbookings, setAllOverbookings] = useState<OverbookedBooking[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<OverbookedBooking | null>(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showWalkModal, setShowWalkModal] = useState(false);
  const [walkCompensation, setWalkCompensation] = useState(0);
  const [walkNotes, setWalkNotes] = useState('');

  // Report state
  const [report, setReport] = useState<OverbookingReport | null>(null);
  const [reportPeriod, setReportPeriod] = useState<'week' | 'month' | 'year' | 'all'>('month');

  // Edit config state
  const [editingConfig, setEditingConfig] = useState<ResourceTypeOverbookingConfig | null>(null);

  useEffect(() => {
    loadData();
  }, [organizationId]);

  const loadData = () => {
    setIsLoading(true);
    try {
      const settingsData = getOverbookingSettings(organizationId);
      const configsData = getResourceTypeConfigs(organizationId);
      const pendingData = getOverbookedBookings(organizationId, 'pending_assignment');
      const allData = getOverbookedBookings(organizationId);
      const reportData = getOverbookingReport(organizationId);

      setSettings(settingsData);
      setConfigs(configsData);
      setPendingBookings(pendingData);
      setAllOverbookings(allData);
      setReport(reportData);
    } catch (error) {
      toast.error('Failed to load overbooking settings');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleEnabled = () => {
    if (!settings) return;
    const updated = updateOverbookingSettings(organizationId, {
      isEnabled: !settings.isEnabled,
    });
    setSettings(updated);
    toast.success(updated.isEnabled ? 'Overbooking enabled' : 'Overbooking disabled');
  };

  const handleUpdateConfig = (config: ResourceTypeOverbookingConfig) => {
    const updated = updateResourceTypeConfig(organizationId, config.id, config);
    if (updated) {
      setConfigs(configs.map(c => (c.id === config.id ? updated : c)));
      toast.success('Configuration updated');
    }
    setEditingConfig(null);
  };

  const handleAssignResource = (resourceId: string, resourceName: string) => {
    if (!selectedBooking) return;
    const updated = assignOverbookedBooking(
      organizationId,
      selectedBooking.id,
      resourceId,
      resourceName,
      'admin@example.com'
    );
    if (updated) {
      loadData();
      setShowAssignModal(false);
      setSelectedBooking(null);
      toast.success('Resource assigned successfully. Guest will be notified.');
    }
  };

  const handleWalkGuest = () => {
    if (!selectedBooking) return;
    const updated = markBookingAsWalked(
      organizationId,
      selectedBooking.id,
      walkCompensation,
      'admin@example.com',
      walkNotes
    );
    if (updated) {
      loadData();
      setShowWalkModal(false);
      setSelectedBooking(null);
      setWalkCompensation(0);
      setWalkNotes('');
      toast.success('Guest marked as walked. Compensation recorded.');
    }
  };

  const getStatusBadge = (status: OverbookedBooking['status']) => {
    const badges = {
      pending_assignment: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
      assigned: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
      walked: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
      resolved: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
    };
    const labels = {
      pending_assignment: 'Pending Assignment',
      assigned: 'Assigned',
      walked: 'Walked',
      resolved: 'Resolved',
    };
    return (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${badges[status]}`}>
        {labels[status]}
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 dark:bg-gray-800 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link
              href="/admin/settings"
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <ArrowLeft className="h-5 w-5 text-gray-600 dark:text-gray-400" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Overbooking Management
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Configure overbooking limits and manage overflow assignments
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200 dark:bg-gray-800 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-6">
            <button
              onClick={() => setActiveTab('settings')}
              className={`py-3 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'settings'
                  ? 'border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <Settings2 className="h-4 w-4" />
                Settings
              </div>
            </button>
            <button
              onClick={() => setActiveTab('pending')}
              className={`py-3 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'pending'
                  ? 'border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                Pending Assignments
                {pendingBookings.length > 0 && (
                  <span className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 px-2 py-0.5 rounded-full text-xs">
                    {pendingBookings.length}
                  </span>
                )}
              </div>
            </button>
            <button
              onClick={() => setActiveTab('report')}
              className={`py-3 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'report'
                  ? 'border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Report
              </div>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Settings Tab */}
        {activeTab === 'settings' && settings && (
          <div className="space-y-6">
            {/* Global Enable/Disable */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 dark:bg-gray-800 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-lg ${settings.isEnabled ? 'bg-emerald-100 dark:bg-emerald-900/30' : 'bg-gray-100 dark:bg-gray-700'}`}>
                    <AlertTriangle className={`h-6 w-6 ${settings.isEnabled ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-400'}`} />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                      Overbooking System
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {settings.isEnabled
                        ? 'Overbooking is enabled. New bookings can exceed capacity within limits.'
                        : 'Overbooking is disabled. Bookings will stop at 100% capacity.'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleToggleEnabled}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.isEnabled ? 'bg-emerald-600' : 'bg-gray-200 dark:bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.isEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Resource Type Configurations */}
            <div className="bg-white rounded-xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Resource Type Overbooking Limits
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Configure overbooking percentage and overflow resources for each type
                </p>
              </div>
              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {configs.map((config) => (
                  <div key={config.id} className="p-6">
                    {editingConfig?.id === config.id ? (
                      /* Edit Mode */
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="font-medium text-gray-900 dark:text-white">
                            {config.resourceTypeName}
                          </h3>
                          <div className="flex gap-2">
                            <button
                              onClick={() => setEditingConfig(null)}
                              className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg dark:text-gray-400 dark:hover:bg-gray-700"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleUpdateConfig(editingConfig)}
                              className="px-3 py-1.5 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                            >
                              Save
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                              Enable Overbooking
                            </label>
                            <button
                              onClick={() =>
                                setEditingConfig({
                                  ...editingConfig,
                                  isEnabled: !editingConfig.isEnabled,
                                })
                              }
                              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                editingConfig.isEnabled ? 'bg-emerald-600' : 'bg-gray-200 dark:bg-gray-600'
                              }`}
                            >
                              <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                  editingConfig.isEnabled ? 'translate-x-6' : 'translate-x-1'
                                }`}
                              />
                            </button>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                              Overbooking Limit (%)
                            </label>
                            <div className="relative">
                              <input
                                type="number"
                                min="1"
                                max="20"
                                value={editingConfig.overbookingLimitPercent}
                                onChange={(e) =>
                                  setEditingConfig({
                                    ...editingConfig,
                                    overbookingLimitPercent: parseInt(e.target.value) || 5,
                                  })
                                }
                                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                              />
                              <Percent className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                              Overflow Resource Type
                            </label>
                            <select
                              value={editingConfig.overflowResourceTypeId || ''}
                              onChange={(e) => {
                                const selected = availableResourceTypes.find(rt => rt.id === e.target.value);
                                setEditingConfig({
                                  ...editingConfig,
                                  overflowResourceTypeId: e.target.value || null,
                                  overflowResourceTypeName: selected?.name || null,
                                });
                              }}
                              className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            >
                              <option value="">None (Manual Assignment)</option>
                              {availableResourceTypes
                                .filter(rt => rt.id !== config.resourceTypeId)
                                .map(rt => (
                                  <option key={rt.id} value={rt.id}>
                                    {rt.name}
                                  </option>
                                ))}
                            </select>
                          </div>

                          <div className="space-y-3">
                            <label className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={editingConfig.autoAssignOverflow}
                                onChange={(e) =>
                                  setEditingConfig({
                                    ...editingConfig,
                                    autoAssignOverflow: e.target.checked,
                                  })
                                }
                                className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                              />
                              <span className="text-sm text-gray-700 dark:text-gray-300">
                                Auto-assign overflow resources
                              </span>
                            </label>
                            <label className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={editingConfig.notifyGuestOnAssignment}
                                onChange={(e) =>
                                  setEditingConfig({
                                    ...editingConfig,
                                    notifyGuestOnAssignment: e.target.checked,
                                  })
                                }
                                className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                              />
                              <span className="text-sm text-gray-700 dark:text-gray-300">
                                Notify guest when assigned
                              </span>
                            </label>
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* View Mode */
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className={`p-2 rounded-lg ${config.isEnabled ? 'bg-emerald-100 dark:bg-emerald-900/30' : 'bg-gray-100 dark:bg-gray-700'}`}>
                            <Building className={`h-5 w-5 ${config.isEnabled ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-400'}`} />
                          </div>
                          <div>
                            <h3 className="font-medium text-gray-900 dark:text-white">
                              {config.resourceTypeName}
                            </h3>
                            <div className="flex items-center gap-3 mt-1 text-sm text-gray-500 dark:text-gray-400">
                              {config.isEnabled ? (
                                <>
                                  <span className="flex items-center gap-1">
                                    <Percent className="h-3 w-3" />
                                    {config.overbookingLimitPercent}% limit
                                  </span>
                                  {config.overflowResourceTypeName && (
                                    <span className="flex items-center gap-1">
                                      <ArrowRightLeft className="h-3 w-3" />
                                      Overflow to {config.overflowResourceTypeName}
                                    </span>
                                  )}
                                  {config.notifyGuestOnAssignment && (
                                    <span className="flex items-center gap-1">
                                      <Bell className="h-3 w-3" />
                                      Notifications on
                                    </span>
                                  )}
                                </>
                              ) : (
                                <span className="text-gray-400">Overbooking disabled</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => setEditingConfig(config)}
                          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                        >
                          <Edit className="h-4 w-4 text-gray-400" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Pending Assignments Tab */}
        {activeTab === 'pending' && (
          <div className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl border border-gray-200 p-4 dark:bg-gray-800 dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-100 rounded-lg dark:bg-amber-900/30">
                    <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {pendingBookings.length}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Pending Assignment</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-4 dark:bg-gray-800 dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg dark:bg-green-900/30">
                    <Check className="h-5 w-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {allOverbookings.filter(b => b.status === 'assigned').length}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Assigned</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-4 dark:bg-gray-800 dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-100 rounded-lg dark:bg-red-900/30">
                    <UserX className="h-5 w-5 text-red-600 dark:text-red-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {allOverbookings.filter(b => b.status === 'walked').length}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Walked</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-4 dark:bg-gray-800 dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg dark:bg-blue-900/30">
                    <TrendingUp className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {allOverbookings.length}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Total Overbookings</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Pending List */}
            <div className="bg-white rounded-xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Overbooked Bookings - Pending Assignment
                </h2>
              </div>
              {pendingBookings.length === 0 ? (
                <div className="p-12 text-center">
                  <Check className="h-12 w-12 text-green-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    All Clear!
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400">
                    No overbooked bookings pending assignment
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                  {pendingBookings.map((booking) => (
                    <div key={booking.id} className="p-6">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-3">
                            <h3 className="font-medium text-gray-900 dark:text-white">
                              {booking.guestName}
                            </h3>
                            {getStatusBadge(booking.status)}
                          </div>
                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            {booking.confirmationNumber} &bull; {booking.guestEmail}
                          </p>
                          <div className="flex items-center gap-4 mt-2 text-sm text-gray-600 dark:text-gray-300">
                            <span>{booking.resourceTypeName}</span>
                            <span>&bull;</span>
                            <span>
                              {new Date(booking.checkInDate).toLocaleDateString()} -{' '}
                              {new Date(booking.checkOutDate).toLocaleDateString()}
                            </span>
                          </div>
                          {booking.notes && (
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 italic">
                              Note: {booking.notes}
                            </p>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setSelectedBooking(booking);
                              setShowAssignModal(true);
                            }}
                            className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm font-medium"
                          >
                            Assign Resource
                          </button>
                          <button
                            onClick={() => {
                              setSelectedBooking(booking);
                              setShowWalkModal(true);
                            }}
                            className="px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 dark:border-red-700 dark:text-red-400 dark:hover:bg-red-900/20 text-sm font-medium"
                          >
                            Walk Guest
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* All Overbookings History */}
            <div className="bg-white rounded-xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  All Overbooking History
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-900/50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Booking
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Guest
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Dates
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Resolution
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {allOverbookings.map((booking) => (
                      <tr key={booking.id} className="hover:bg-gray-50 dark:hover:bg-gray-900/50">
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {booking.confirmationNumber}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {booking.resourceTypeName}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900 dark:text-white">
                            {booking.guestName}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {booking.guestEmail}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                          {new Date(booking.checkInDate).toLocaleDateString()} -{' '}
                          {new Date(booking.checkOutDate).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">{getStatusBadge(booking.status)}</td>
                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                          {booking.assignedResourceName || booking.walkCompensation
                            ? booking.assignedResourceName || `$${booking.walkCompensation} comp`
                            : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Report Tab */}
        {activeTab === 'report' && report && (
          <div className="space-y-6">
            {/* Period Selector */}
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Overbooking Report
              </h2>
              <div className="flex gap-2">
                {(['week', 'month', 'year', 'all'] as const).map((period) => (
                  <button
                    key={period}
                    onClick={() => setReportPeriod(period)}
                    className={`px-3 py-1.5 text-sm rounded-lg ${
                      reportPeriod === period
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
                    }`}
                  >
                    {period === 'all' ? 'All Time' : `This ${period.charAt(0).toUpperCase() + period.slice(1)}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Report Stats */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="bg-white rounded-xl border border-gray-200 p-4 dark:bg-gray-800 dark:border-gray-700">
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Overbookings</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                  {report.totalOverbookings}
                </p>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-4 dark:bg-gray-800 dark:border-gray-700">
                <p className="text-sm text-gray-500 dark:text-gray-400">Resolved</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">
                  {report.resolvedOverbookings}
                </p>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-4 dark:bg-gray-800 dark:border-gray-700">
                <p className="text-sm text-gray-500 dark:text-gray-400">Walked Guests</p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">
                  {report.walkedGuests}
                </p>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-4 dark:bg-gray-800 dark:border-gray-700">
                <p className="text-sm text-gray-500 dark:text-gray-400">Walk Rate</p>
                <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
                  {report.walkRate.toFixed(1)}%
                </p>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-4 dark:bg-gray-800 dark:border-gray-700">
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Compensation</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                  ${report.totalCompensation.toLocaleString()}
                </p>
              </div>
            </div>

            {/* By Resource Type */}
            <div className="bg-white rounded-xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Overbookings by Resource Type
                </h3>
              </div>
              {report.byResourceType.length === 0 ? (
                <div className="p-12 text-center">
                  <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">
                    No overbooking data available for this period
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-900/50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                          Resource Type
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                          Overbookings
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                          Walked
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                          Walk Rate
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {report.byResourceType.map((item) => (
                        <tr key={item.resourceTypeId}>
                          <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                            {item.resourceTypeName}
                          </td>
                          <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                            {item.overbookings}
                          </td>
                          <td className="px-6 py-4 text-red-600 dark:text-red-400">
                            {item.walked}
                          </td>
                          <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                            {item.overbookings > 0
                              ? ((item.walked / item.overbookings) * 100).toFixed(1)
                              : 0}
                            %
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Assign Resource Modal */}
      {showAssignModal && selectedBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Assign Resource
                </h3>
                <button
                  onClick={() => {
                    setShowAssignModal(false);
                    setSelectedBooking(null);
                  }}
                  className="p-2 hover:bg-gray-100 rounded-lg dark:hover:bg-gray-700"
                >
                  <X className="h-5 w-5 text-gray-500" />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {selectedBooking.guestName}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {selectedBooking.confirmationNumber} &bull; {selectedBooking.resourceTypeName}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {new Date(selectedBooking.checkInDate).toLocaleDateString()} -{' '}
                  {new Date(selectedBooking.checkOutDate).toLocaleDateString()}
                </p>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Available Resources
                </h4>
                <div className="space-y-2">
                  {getAvailableOverflowResources(
                    organizationId,
                    selectedBooking.resourceTypeId,
                    selectedBooking.checkInDate,
                    selectedBooking.checkOutDate
                  ).map((resource) => (
                    <button
                      key={resource.id}
                      onClick={() => handleAssignResource(resource.id, resource.name)}
                      className="w-full p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-left transition-colors"
                    >
                      <p className="font-medium text-gray-900 dark:text-white">
                        {resource.name}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{resource.type}</p>
                    </button>
                  ))}
                  {getAvailableOverflowResources(
                    organizationId,
                    selectedBooking.resourceTypeId,
                    selectedBooking.checkInDate,
                    selectedBooking.checkOutDate
                  ).length === 0 && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                      No overflow resources available for this date range
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Walk Guest Modal */}
      {showWalkModal && selectedBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-lg w-full">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Walk Guest
                </h3>
                <button
                  onClick={() => {
                    setShowWalkModal(false);
                    setSelectedBooking(null);
                    setWalkCompensation(0);
                    setWalkNotes('');
                  }}
                  className="p-2 hover:bg-gray-100 rounded-lg dark:hover:bg-gray-700"
                >
                  <X className="h-5 w-5 text-gray-500" />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <p className="text-sm text-red-800 dark:text-red-300">
                  Walking a guest means they cannot be accommodated. This action records the walk
                  and any compensation provided.
                </p>
              </div>

              <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {selectedBooking.guestName}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {selectedBooking.confirmationNumber} &bull; {selectedBooking.resourceTypeName}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Compensation Amount ($)
                </label>
                <input
                  type="number"
                  min="0"
                  value={walkCompensation}
                  onChange={(e) => setWalkCompensation(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  placeholder="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Notes
                </label>
                <textarea
                  value={walkNotes}
                  onChange={(e) => setWalkNotes(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  placeholder="Reason for walk, alternative arrangements, etc."
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => {
                    setShowWalkModal(false);
                    setSelectedBooking(null);
                    setWalkCompensation(0);
                    setWalkNotes('');
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  onClick={handleWalkGuest}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  Confirm Walk
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
