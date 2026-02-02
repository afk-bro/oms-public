'use client';

import { useState, useEffect } from 'react';
import {
  Shield,
  AlertTriangle,
  Users,
  Building2,
  Waves,
  TreePine,
  Store,
  Plus,
  Trash2,
  Save,
  Activity,
  Bell,
  BellOff,
  Lock,
  Unlock,
  Eye,
  Download,
  RefreshCw,
  Gauge,
  UserPlus,
  UserMinus,
} from 'lucide-react';
import {
  OccupancySettings,
  AreaOccupancyLimit,
  getOccupancySettings,
  saveOccupancySettings,
  getCurrentPropertyOccupancy,
  getOccupancyLog,
  getActiveDayVisitors,
  checkInDayVisitor,
  checkOutDayVisitor,
} from '@/lib/data/occupancy-tracking-store';

export default function SafetyCompliancePage() {
  const [settings, setSettings] = useState<OccupancySettings | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'settings' | 'areas' | 'visitors' | 'log'>('overview');
  const [saveMessage, setSaveMessage] = useState('');
  const [occupancy, setOccupancy] = useState<ReturnType<typeof getCurrentPropertyOccupancy> | null>(null);
  const [showAddArea, setShowAddArea] = useState(false);
  const [newArea, setNewArea] = useState({
    name: '',
    maxCapacity: 50,
    type: 'amenity' as AreaOccupancyLimit['type'],
    warningThreshold: 80,
  });
  const [showAddVisitor, setShowAddVisitor] = useState(false);
  const [newVisitor, setNewVisitor] = useState({
    name: '',
    partySize: 1,
    purpose: '',
    hostBookingId: '',
  });

  useEffect(() => {
    setSettings(getOccupancySettings());
    setOccupancy(getCurrentPropertyOccupancy());

    // Refresh occupancy every 30 seconds for real-time effect
    const interval = setInterval(() => {
      setOccupancy(getCurrentPropertyOccupancy());
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const handleSaveSettings = () => {
    if (settings) {
      saveOccupancySettings(settings);
      setSaveMessage('Settings saved successfully!');
      setTimeout(() => setSaveMessage(''), 3000);
    }
  };

  const handleAddArea = () => {
    if (!settings || !newArea.name) return;

    const area: AreaOccupancyLimit = {
      id: `area-${Date.now()}`,
      name: newArea.name,
      maxCapacity: newArea.maxCapacity,
      currentOccupancy: 0,
      type: newArea.type,
      warningThreshold: newArea.warningThreshold,
      enabled: true,
    };

    setSettings({
      ...settings,
      areas: [...settings.areas, area],
    });
    setNewArea({ name: '', maxCapacity: 50, type: 'amenity', warningThreshold: 80 });
    setShowAddArea(false);
  };

  const handleRemoveArea = (areaId: string) => {
    if (!settings) return;
    setSettings({
      ...settings,
      areas: settings.areas.filter(a => a.id !== areaId),
    });
  };

  const handleToggleArea = (areaId: string) => {
    if (!settings) return;
    setSettings({
      ...settings,
      areas: settings.areas.map(a =>
        a.id === areaId ? { ...a, enabled: !a.enabled } : a
      ),
    });
  };

  const handleAddVisitor = () => {
    if (!newVisitor.name) return;

    checkInDayVisitor({
      name: newVisitor.name,
      partySize: newVisitor.partySize,
      purpose: newVisitor.purpose,
      hostBookingId: newVisitor.hostBookingId || undefined,
    });

    setNewVisitor({ name: '', partySize: 1, purpose: '', hostBookingId: '' });
    setShowAddVisitor(false);
    setOccupancy(getCurrentPropertyOccupancy());
  };

  const handleCheckOutVisitor = (visitorId: string) => {
    checkOutDayVisitor(visitorId);
    setOccupancy(getCurrentPropertyOccupancy());
  };

  const getAreaIcon = (type: AreaOccupancyLimit['type']) => {
    switch (type) {
      case 'building':
        return Building2;
      case 'amenity':
        return Waves;
      case 'outdoor':
        return TreePine;
      case 'common':
        return Store;
      default:
        return Building2;
    }
  };

  const getOccupancyColor = (percentage: number, threshold: number) => {
    if (percentage >= 100) return 'text-red-600 bg-red-100';
    if (percentage >= threshold) return 'text-amber-600 bg-amber-100';
    return 'text-green-600 bg-green-100';
  };

  if (!settings || !occupancy) {
    return (
      <div className="flex h-64 items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  const logs = getOccupancyLog().slice(0, 20);
  const activeVisitors = getActiveDayVisitors();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Shield className="h-7 w-7 text-red-600" />
            Safety Compliance
          </h1>
          <p className="mt-1 text-gray-500 dark:text-gray-400">
            Fire safety occupancy tracking and capacity management
          </p>
        </div>
        <button
          onClick={handleSaveSettings}
          className="flex items-center gap-2 rounded-lg bg-[#2C5530] px-4 py-2 text-white hover:bg-[#234425]"
        >
          <Save className="h-4 w-4" />
          Save Settings
        </button>
      </div>

      {saveMessage && (
        <div className="rounded-lg bg-green-50 border border-green-200 p-3 text-green-700">
          {saveMessage}
        </div>
      )}

      {/* Current Occupancy Status */}
      <div className={`rounded-xl border-2 p-6 ${
        occupancy.isAtCapacity
          ? 'border-red-500 bg-red-50 dark:bg-red-900/20'
          : occupancy.isWarning
          ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20'
          : 'border-green-500 bg-green-50 dark:bg-green-900/20'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-full ${
              occupancy.isAtCapacity
                ? 'bg-red-200 text-red-700'
                : occupancy.isWarning
                ? 'bg-amber-200 text-amber-700'
                : 'bg-green-200 text-green-700'
            }`}>
              <Gauge className="h-8 w-8" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Current Property Occupancy
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Real-time guest count from active bookings
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold">
              <span className={occupancy.isAtCapacity ? 'text-red-700' : occupancy.isWarning ? 'text-amber-700' : 'text-green-700'}>
                {occupancy.total}
              </span>
              <span className="text-gray-400 text-2xl"> / {occupancy.capacity}</span>
            </div>
            <div className="text-sm text-gray-600 mt-1">
              {occupancy.percentage}% capacity
            </div>
          </div>
        </div>

        {/* Breakdown */}
        <div className="mt-4 grid grid-cols-2 gap-4">
          <div className="bg-white/60 dark:bg-gray-800/60 rounded-lg p-3">
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <Users className="h-4 w-4" />
              Registered Guests
            </div>
            <div className="text-2xl font-semibold text-gray-900 dark:text-white">{occupancy.guests}</div>
          </div>
          <div className="bg-white/60 dark:bg-gray-800/60 rounded-lg p-3">
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <UserPlus className="h-4 w-4" />
              Day Visitors
            </div>
            <div className="text-2xl font-semibold text-gray-900 dark:text-white">{occupancy.dayVisitors}</div>
          </div>
        </div>

        {/* Warning Messages */}
        {occupancy.isAtCapacity && (
          <div className="mt-4 flex items-center gap-2 text-red-700 bg-red-100 rounded-lg p-3">
            <AlertTriangle className="h-5 w-5" />
            <span className="font-medium">CAPACITY REACHED - New check-ins blocked</span>
          </div>
        )}
        {occupancy.isWarning && !occupancy.isAtCapacity && (
          <div className="mt-4 flex items-center gap-2 text-amber-700 bg-amber-100 rounded-lg p-3">
            <AlertTriangle className="h-5 w-5" />
            <span className="font-medium">Warning: Approaching capacity limit ({settings.warningThreshold}%)</span>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex gap-4">
          {(['overview', 'settings', 'areas', 'visitors', 'log'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
                activeTab === tab
                  ? 'border-[#2C5530] text-[#2C5530]'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab === 'overview' && 'Overview'}
              {tab === 'settings' && 'Settings'}
              {tab === 'areas' && 'Area Limits'}
              {tab === 'visitors' && 'Day Visitors'}
              {tab === 'log' && 'Occupancy Log'}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Area Occupancy Cards */}
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Area Occupancy Status</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {settings.areas.filter(a => a.enabled).map(area => {
              const Icon = getAreaIcon(area.type);
              const percentage = Math.round((area.currentOccupancy / area.maxCapacity) * 100);

              return (
                <div
                  key={area.id}
                  className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Icon className="h-5 w-5 text-gray-500" />
                      <span className="font-medium text-gray-900 dark:text-white">{area.name}</span>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getOccupancyColor(percentage, area.warningThreshold)}`}>
                      {percentage}%
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        percentage >= 100
                          ? 'bg-red-500'
                          : percentage >= area.warningThreshold
                          ? 'bg-amber-500'
                          : 'bg-green-500'
                      }`}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                  </div>

                  <div className="mt-2 flex justify-between text-sm text-gray-600 dark:text-gray-400">
                    <span>{area.currentOccupancy} current</span>
                    <span>Max: {area.maxCapacity}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Property Occupancy Limits</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Total Property Capacity
                </label>
                <input
                  type="number"
                  value={settings.totalPropertyLimit}
                  onChange={e =>
                    setSettings({ ...settings, totalPropertyLimit: parseInt(e.target.value) || 0 })
                  }
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
                />
                <p className="mt-1 text-xs text-gray-500">Maximum guests allowed on property (fire code limit)</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Warning Threshold (%)
                </label>
                <input
                  type="number"
                  min="50"
                  max="99"
                  value={settings.warningThreshold}
                  onChange={e =>
                    setSettings({ ...settings, warningThreshold: parseInt(e.target.value) || 80 })
                  }
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
                />
                <p className="mt-1 text-xs text-gray-500">Alert when occupancy reaches this percentage</p>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.blockCheckInsAtCapacity}
                  onChange={e =>
                    setSettings({ ...settings, blockCheckInsAtCapacity: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-gray-300 text-[#2C5530] focus:ring-[#2C5530]"
                />
                <div className="flex items-center gap-2">
                  {settings.blockCheckInsAtCapacity ? (
                    <Lock className="h-4 w-4 text-red-600" />
                  ) : (
                    <Unlock className="h-4 w-4 text-gray-400" />
                  )}
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    Block new check-ins when at capacity
                  </span>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.realTimeTrackingEnabled}
                  onChange={e =>
                    setSettings({ ...settings, realTimeTrackingEnabled: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-gray-300 text-[#2C5530] focus:ring-[#2C5530]"
                />
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-green-600" />
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    Enable real-time occupancy tracking
                  </span>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.dayVisitorTrackingEnabled}
                  onChange={e =>
                    setSettings({ ...settings, dayVisitorTrackingEnabled: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-gray-300 text-[#2C5530] focus:ring-[#2C5530]"
                />
                <div className="flex items-center gap-2">
                  <UserPlus className="h-4 w-4 text-blue-600" />
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    Enable day visitor tracking
                  </span>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.notifyOnWarning}
                  onChange={e =>
                    setSettings({ ...settings, notifyOnWarning: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-gray-300 text-[#2C5530] focus:ring-[#2C5530]"
                />
                <div className="flex items-center gap-2">
                  {settings.notifyOnWarning ? (
                    <Bell className="h-4 w-4 text-amber-600" />
                  ) : (
                    <BellOff className="h-4 w-4 text-gray-400" />
                  )}
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    Send alert when reaching warning threshold
                  </span>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.notifyOnCapacity}
                  onChange={e =>
                    setSettings({ ...settings, notifyOnCapacity: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-gray-300 text-[#2C5530] focus:ring-[#2C5530]"
                />
                <div className="flex items-center gap-2">
                  {settings.notifyOnCapacity ? (
                    <Bell className="h-4 w-4 text-red-600" />
                  ) : (
                    <BellOff className="h-4 w-4 text-gray-400" />
                  )}
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    Send alert when at full capacity
                  </span>
                </div>
              </label>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'areas' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Area Occupancy Limits</h3>
            <button
              onClick={() => setShowAddArea(true)}
              className="flex items-center gap-2 rounded-lg bg-[#2C5530] px-4 py-2 text-white hover:bg-[#234425]"
            >
              <Plus className="h-4 w-4" />
              Add Area
            </button>
          </div>

          {showAddArea && (
            <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6">
              <h4 className="font-medium text-gray-900 dark:text-white mb-4">Add New Area</h4>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Area Name
                  </label>
                  <input
                    type="text"
                    value={newArea.name}
                    onChange={e => setNewArea({ ...newArea, name: e.target.value })}
                    placeholder="e.g., Pool Area"
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Max Capacity
                  </label>
                  <input
                    type="number"
                    value={newArea.maxCapacity}
                    onChange={e => setNewArea({ ...newArea, maxCapacity: parseInt(e.target.value) || 0 })}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Area Type
                  </label>
                  <select
                    value={newArea.type}
                    onChange={e => setNewArea({ ...newArea, type: e.target.value as AreaOccupancyLimit['type'] })}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
                  >
                    <option value="building">Building</option>
                    <option value="amenity">Amenity</option>
                    <option value="outdoor">Outdoor</option>
                    <option value="common">Common Area</option>
                  </select>
                </div>
                <div className="flex items-end gap-2">
                  <button
                    onClick={handleAddArea}
                    className="flex-1 rounded-lg bg-[#2C5530] px-4 py-2 text-white hover:bg-[#234425]"
                  >
                    Add
                  </button>
                  <button
                    onClick={() => setShowAddArea(false)}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Area</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Capacity</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Warning %</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {settings.areas.map(area => {
                  const Icon = getAreaIcon(area.type);
                  return (
                    <tr key={area.id}>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Icon className="h-5 w-5 text-gray-500" />
                          <span className="font-medium text-gray-900 dark:text-white">{area.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 capitalize">{area.type}</td>
                      <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">{area.maxCapacity}</td>
                      <td className="px-6 py-4 text-sm text-gray-500">{area.warningThreshold}%</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          area.enabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                        }`}>
                          {area.enabled ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleToggleArea(area.id)}
                          className="text-gray-400 hover:text-gray-600 mr-2"
                        >
                          {area.enabled ? <Eye className="h-4 w-4" /> : <Eye className="h-4 w-4 opacity-50" />}
                        </button>
                        <button
                          onClick={() => handleRemoveArea(area.id)}
                          className="text-red-400 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'visitors' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Day Visitor Tracking</h3>
            <button
              onClick={() => setShowAddVisitor(true)}
              className="flex items-center gap-2 rounded-lg bg-[#2C5530] px-4 py-2 text-white hover:bg-[#234425]"
            >
              <UserPlus className="h-4 w-4" />
              Check In Visitor
            </button>
          </div>

          {showAddVisitor && (
            <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6">
              <h4 className="font-medium text-gray-900 dark:text-white mb-4">Check In Day Visitor</h4>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Visitor Name
                  </label>
                  <input
                    type="text"
                    value={newVisitor.name}
                    onChange={e => setNewVisitor({ ...newVisitor, name: e.target.value })}
                    placeholder="John Smith"
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Party Size
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newVisitor.partySize}
                    onChange={e => setNewVisitor({ ...newVisitor, partySize: parseInt(e.target.value) || 1 })}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Purpose
                  </label>
                  <input
                    type="text"
                    value={newVisitor.purpose}
                    onChange={e => setNewVisitor({ ...newVisitor, purpose: e.target.value })}
                    placeholder="Pool pass, Guest of..."
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2"
                  />
                </div>
                <div className="flex items-end gap-2">
                  <button
                    onClick={handleAddVisitor}
                    className="flex-1 rounded-lg bg-[#2C5530] px-4 py-2 text-white hover:bg-[#234425]"
                  >
                    Check In
                  </button>
                  <button
                    onClick={() => setShowAddVisitor(false)}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6">
            <h4 className="font-medium text-gray-900 dark:text-white mb-4">Active Visitors ({activeVisitors.length})</h4>
            {activeVisitors.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No active day visitors</p>
            ) : (
              <div className="space-y-3">
                {activeVisitors.map(visitor => (
                  <div
                    key={visitor.id}
                    className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
                  >
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">{visitor.name}</div>
                      <div className="text-sm text-gray-500">
                        {visitor.partySize} guests {visitor.purpose && `- ${visitor.purpose}`}
                      </div>
                      <div className="text-xs text-gray-400">
                        Checked in: {visitor.checkInTime.toLocaleTimeString()}
                      </div>
                    </div>
                    <button
                      onClick={() => handleCheckOutVisitor(visitor.id)}
                      className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <UserMinus className="h-4 w-4" />
                      Check Out
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'log' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Occupancy Log</h3>
            <button className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50">
              <Download className="h-4 w-4" />
              Export Report
            </button>
          </div>

          <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Timestamp</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Area</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Event</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Occupancy</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">% Capacity</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {logs.map(log => (
                  <tr key={log.id}>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {log.timestamp.toLocaleDateString()} {log.timestamp.toLocaleTimeString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 dark:text-white capitalize">
                      {log.area === 'property' ? 'Property Total' : log.area}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        log.event === 'check-in' ? 'bg-green-100 text-green-700' :
                        log.event === 'check-out' ? 'bg-blue-100 text-blue-700' :
                        log.event === 'day-visitor-in' ? 'bg-purple-100 text-purple-700' :
                        log.event === 'day-visitor-out' ? 'bg-indigo-100 text-indigo-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {log.event.replace(/-/g, ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                      {log.occupancy} / {log.capacity}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`font-medium ${
                        log.percentage >= 100 ? 'text-red-600' :
                        log.percentage >= 80 ? 'text-amber-600' :
                        'text-green-600'
                      }`}>
                        {log.percentage}%
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">{log.notes || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
