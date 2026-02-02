'use client';

import { useState, useEffect } from 'react';
import {
  Radio,
  AlertTriangle,
  Cloud,
  Wrench,
  Info,
  Shield,
  Send,
  Eye,
  Clock,
  Users,
  Mail,
  MessageSquare,
  CheckCircle2,
  XCircle,
  FileText,
  Plus,
  Search,
  Settings,
  X,
  History,
} from 'lucide-react';
import {
  getBroadcasts,
  saveBroadcast,
  sendBroadcast,
  deleteBroadcast,
  getBroadcastStats,
  getBroadcastSettings,
  saveBroadcastSettings,
  getBroadcastTypeLabel,
  getBroadcastTypeColor,
  getPriorityColor,
  getStatusColor,
  formatBroadcastDate,
  type EmergencyBroadcast,
  type BroadcastSettings,
  type BroadcastType,
  type BroadcastScope,
  type BroadcastChannel,
} from '@/lib/data/emergency-broadcast-store';

export default function EmergencyBroadcastPage() {
  const [broadcasts, setBroadcasts] = useState<EmergencyBroadcast[]>([]);
  const [settings, setSettings] = useState<BroadcastSettings | null>(null);
  const [stats, setStats] = useState({
    totalBroadcasts: 0,
    sentToday: 0,
    totalRecipients: 0,
    deliveryRate: 0,
    emergencyCount: 0,
    weatherCount: 0,
    maintenanceCount: 0,
  });
  const [activeTab, setActiveTab] = useState<'compose' | 'history' | 'settings'>('compose');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<BroadcastType | 'all'>('all');
  const [selectedBroadcast, setSelectedBroadcast] = useState<EmergencyBroadcast | null>(null);
  const [showAuditLog, setShowAuditLog] = useState(false);

  // Form state for composing new broadcast
  const [formData, setFormData] = useState<{
    type: BroadcastType;
    title: string;
    message: string;
    scope: BroadcastScope;
    scopeValue: string;
    channel: BroadcastChannel;
    priority: 'low' | 'medium' | 'high' | 'critical';
    showAsBanner: boolean;
    bannerDismissible: boolean;
    safetyInstructions: string;
  }>({
    type: 'emergency',
    title: '',
    message: '',
    scope: 'all_guests',
    scopeValue: '',
    channel: 'email',
    priority: 'high',
    showAsBanner: true,
    bannerDismissible: true,
    safetyInstructions: '',
  });

  // Load data
  useEffect(() => {
    const loadData = () => {
      setBroadcasts(getBroadcasts());
      setSettings(getBroadcastSettings());
      setStats(getBroadcastStats());
    };
    loadData();
  }, []);

  // Recipient count estimation based on scope
  const estimateRecipients = (): number => {
    switch (formData.scope) {
      case 'all_guests':
        return 45; // All active guests
      case 'specific_area':
        return formData.scopeValue ? 15 : 0; // Section guests
      case 'specific_resource_type':
        return formData.scopeValue ? 10 : 0; // Resource type guests
      default:
        return 0;
    }
  };

  // Handle form submission
  const handleSaveDraft = () => {
    const newBroadcast: EmergencyBroadcast = {
      id: '',
      organizationSlug: 'demo-campground',
      type: formData.type,
      title: formData.title,
      message: formData.message,
      scope: formData.scope,
      scopeValue: formData.scopeValue || undefined,
      channel: formData.channel,
      status: 'draft',
      priority: formData.priority,
      recipientCount: 0,
      deliveredCount: 0,
      failedCount: 0,
      createdBy: 'Admin User',
      createdAt: new Date().toISOString(),
      showAsBanner: formData.showAsBanner,
      bannerDismissible: formData.bannerDismissible,
      safetyInstructions: formData.safetyInstructions || undefined,
      auditLog: [],
    };

    const saved = saveBroadcast(newBroadcast);
    setBroadcasts(getBroadcasts());
    setStats(getBroadcastStats());
    resetForm();
    alert(`Draft saved! Broadcast ID: ${saved.id}`);
  };

  const handleSendBroadcast = () => {
    if (!formData.title || !formData.message) {
      alert('Please fill in the title and message fields.');
      return;
    }

    // First save the broadcast
    const newBroadcast: EmergencyBroadcast = {
      id: '',
      organizationSlug: 'demo-campground',
      type: formData.type,
      title: formData.title,
      message: formData.message,
      scope: formData.scope,
      scopeValue: formData.scopeValue || undefined,
      channel: formData.channel,
      status: 'draft',
      priority: formData.priority,
      recipientCount: 0,
      deliveredCount: 0,
      failedCount: 0,
      createdBy: 'Admin User',
      createdAt: new Date().toISOString(),
      showAsBanner: formData.showAsBanner,
      bannerDismissible: formData.bannerDismissible,
      safetyInstructions: formData.safetyInstructions || undefined,
      auditLog: [],
    };

    const saved = saveBroadcast(newBroadcast);

    // Then send it
    const result = sendBroadcast(saved.id, 'Admin User');

    if (result.success) {
      setBroadcasts(getBroadcasts());
      setStats(getBroadcastStats());
      resetForm();
      alert(
        `Broadcast sent successfully!\n` +
        `Recipients: ${result.recipientCount}\n` +
        `Delivered: ${result.deliveredCount}\n` +
        `Failed: ${result.failedCount}`
      );
    } else {
      alert('Failed to send broadcast. Please try again.');
    }
  };

  const handleSendExisting = (broadcastId: string) => {
    const result = sendBroadcast(broadcastId, 'Admin User');
    if (result.success) {
      setBroadcasts(getBroadcasts());
      setStats(getBroadcastStats());
      alert(
        `Broadcast sent successfully!\n` +
        `Recipients: ${result.recipientCount}\n` +
        `Delivered: ${result.deliveredCount}\n` +
        `Failed: ${result.failedCount}`
      );
    }
  };

  const handleDeleteBroadcast = (broadcastId: string) => {
    if (confirm('Are you sure you want to delete this broadcast?')) {
      deleteBroadcast(broadcastId);
      setBroadcasts(getBroadcasts());
      setStats(getBroadcastStats());
    }
  };

  const resetForm = () => {
    setFormData({
      type: 'emergency',
      title: '',
      message: '',
      scope: 'all_guests',
      scopeValue: '',
      channel: 'email',
      priority: 'high',
      showAsBanner: true,
      bannerDismissible: true,
      safetyInstructions: '',
    });
  };

  const handleSaveSettings = () => {
    if (settings) {
      saveBroadcastSettings(settings);
      alert('Settings saved successfully!');
    }
  };

  // Filter broadcasts
  const filteredBroadcasts = broadcasts.filter((b) => {
    const matchesSearch =
      b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.message.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterType === 'all' || b.type === filterType;
    return matchesSearch && matchesFilter;
  });

  // Type icons
  const typeIcons: Record<BroadcastType, React.ReactNode> = {
    emergency: <AlertTriangle className="h-4 w-4" />,
    weather: <Cloud className="h-4 w-4" />,
    maintenance: <Wrench className="h-4 w-4" />,
    info: <Info className="h-4 w-4" />,
    safety: <Shield className="h-4 w-4" />,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Emergency Broadcasts
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Send urgent communications to active guests
          </p>
        </div>
        <button
          onClick={() => setActiveTab('settings')}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
        >
          <Settings className="h-4 w-4" />
          Settings
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
              <Radio className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Broadcasts</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {stats.totalBroadcasts}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
              <Send className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Sent Today</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {stats.sentToday}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30">
              <Users className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Recipients</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {stats.totalRecipients}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30">
              <CheckCircle2 className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Delivery Rate</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {stats.deliveryRate.toFixed(1)}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="-mb-px flex gap-6">
          {[
            { id: 'compose', label: 'Compose', icon: Plus },
            { id: 'history', label: 'History', icon: History },
            { id: 'settings', label: 'Delivery Settings', icon: Settings },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex items-center gap-2 border-b-2 px-1 py-3 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'border-[#06251c] text-[#06251c] dark:border-[#c8a75a] dark:text-[#c8a75a]'
                  : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Compose Tab */}
      {activeTab === 'compose' && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Message Composition Form */}
          <div className="space-y-6 rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Compose Emergency Message
            </h2>

            {/* Message Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Message Type
              </label>
              <div className="grid grid-cols-5 gap-2">
                {(['emergency', 'weather', 'maintenance', 'safety', 'info'] as BroadcastType[]).map(
                  (type) => (
                    <button
                      key={type}
                      onClick={() => setFormData({ ...formData, type })}
                      className={`flex flex-col items-center gap-1 rounded-lg border p-3 transition-colors ${
                        formData.type === type
                          ? 'border-[#06251c] bg-[#06251c]/5 text-[#06251c] dark:border-[#c8a75a] dark:bg-[#c8a75a]/10 dark:text-[#c8a75a]'
                          : 'border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-700'
                      }`}
                    >
                      {typeIcons[type]}
                      <span className="text-xs capitalize">{type}</span>
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Priority */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Priority Level
              </label>
              <div className="flex gap-2">
                {(['low', 'medium', 'high', 'critical'] as const).map((priority) => (
                  <button
                    key={priority}
                    onClick={() => setFormData({ ...formData, priority })}
                    className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                      formData.priority === priority
                        ? getPriorityColor(priority)
                        : 'border border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-400'
                    }`}
                  >
                    {priority.charAt(0).toUpperCase() + priority.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Title
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Enter a clear, descriptive title..."
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
              />
            </div>

            {/* Message */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Message
              </label>
              <textarea
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Enter the emergency message..."
                rows={4}
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
              />
            </div>

            {/* Safety Instructions (optional) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Safety Instructions (optional)
              </label>
              <textarea
                value={formData.safetyInstructions}
                onChange={(e) =>
                  setFormData({ ...formData, safetyInstructions: e.target.value })
                }
                placeholder="Enter step-by-step safety instructions..."
                rows={3}
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
              />
            </div>

            {/* Recipient Scope */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Recipient Scope
              </label>
              <select
                value={formData.scope}
                onChange={(e) =>
                  setFormData({ ...formData, scope: e.target.value as BroadcastScope, scopeValue: '' })
                }
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
              >
                <option value="all_guests">All Active Guests</option>
                <option value="specific_area">Specific Area/Section</option>
                <option value="specific_resource_type">Specific Resource Type</option>
              </select>

              {formData.scope === 'specific_area' && (
                <input
                  type="text"
                  value={formData.scopeValue}
                  onChange={(e) => setFormData({ ...formData, scopeValue: e.target.value })}
                  placeholder="Enter area name (e.g., Section A, Lakeside)"
                  className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              )}

              {formData.scope === 'specific_resource_type' && (
                <select
                  value={formData.scopeValue}
                  onChange={(e) => setFormData({ ...formData, scopeValue: e.target.value })}
                  className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                >
                  <option value="">Select resource type...</option>
                  <option value="rv-sites">RV Sites</option>
                  <option value="cabins">Cabins</option>
                  <option value="tent-sites">Tent Sites</option>
                  <option value="boat-slips">Boat Slips</option>
                </select>
              )}
            </div>

            {/* Delivery Channel */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Delivery Channel
              </label>
              <div className="flex gap-2">
                {[
                  { value: 'email', label: 'Email Only', icon: Mail },
                  { value: 'sms', label: 'SMS Only', icon: MessageSquare },
                  { value: 'both', label: 'Email & SMS', icon: Send },
                ].map((channel) => (
                  <button
                    key={channel.value}
                    onClick={() =>
                      setFormData({ ...formData, channel: channel.value as BroadcastChannel })
                    }
                    disabled={channel.value === 'sms' && !settings?.smsEnabled}
                    className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                      formData.channel === channel.value
                        ? 'bg-[#06251c] text-white dark:bg-[#c8a75a] dark:text-gray-900'
                        : 'border border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-400'
                    } ${
                      channel.value === 'sms' && !settings?.smsEnabled
                        ? 'cursor-not-allowed opacity-50'
                        : ''
                    }`}
                  >
                    <channel.icon className="h-4 w-4" />
                    {channel.label}
                  </button>
                ))}
              </div>
              {!settings?.smsEnabled && (
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  SMS is disabled. Enable it in Settings to use SMS delivery.
                </p>
              )}
            </div>

            {/* Banner Options */}
            <div className="space-y-3">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={formData.showAsBanner}
                  onChange={(e) =>
                    setFormData({ ...formData, showAsBanner: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c] dark:border-gray-600"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  Show as banner in guest portal
                </span>
              </label>

              {formData.showAsBanner && (
                <label className="flex items-center gap-3 pl-7">
                  <input
                    type="checkbox"
                    checked={formData.bannerDismissible}
                    onChange={(e) =>
                      setFormData({ ...formData, bannerDismissible: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c] dark:border-gray-600"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    Allow guests to dismiss banner
                  </span>
                </label>
              )}
            </div>
          </div>

          {/* Preview Panel */}
          <div className="space-y-6">
            {/* Recipient Preview */}
            <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
              <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
                <Users className="h-5 w-5" />
                Recipient Preview
              </h3>

              <div className="mb-4 rounded-lg bg-gray-50 p-4 dark:bg-gray-700">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Estimated Recipients</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {estimateRecipients()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Scope</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {formData.scope === 'all_guests'
                        ? 'All Active Guests'
                        : formData.scope === 'specific_area'
                        ? formData.scopeValue || 'No area selected'
                        : formData.scopeValue || 'No type selected'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  {formData.channel === 'email' || formData.channel === 'both' ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  ) : (
                    <XCircle className="h-4 w-4 text-gray-300" />
                  )}
                  <span className="text-gray-600 dark:text-gray-400">
                    Email notifications will be sent
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {formData.channel === 'sms' || formData.channel === 'both' ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  ) : (
                    <XCircle className="h-4 w-4 text-gray-300" />
                  )}
                  <span className="text-gray-600 dark:text-gray-400">
                    SMS notifications will be sent
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {formData.showAsBanner ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  ) : (
                    <XCircle className="h-4 w-4 text-gray-300" />
                  )}
                  <span className="text-gray-600 dark:text-gray-400">
                    Banner displayed in guest portal
                  </span>
                </div>
              </div>
            </div>

            {/* Message Preview */}
            <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
                  <Eye className="h-5 w-5" />
                  Message Preview
                </h3>
                <span className={`rounded-full px-2 py-1 text-xs font-medium ${getBroadcastTypeColor(formData.type)}`}>
                  {getBroadcastTypeLabel(formData.type)}
                </span>
              </div>

              <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-600 dark:bg-gray-700">
                <div className="mb-3 flex items-center gap-2">
                  {typeIcons[formData.type]}
                  <span className={`rounded px-2 py-0.5 text-xs font-medium ${getPriorityColor(formData.priority)}`}>
                    {formData.priority.toUpperCase()}
                  </span>
                </div>

                <h4 className="mb-2 font-semibold text-gray-900 dark:text-white">
                  {formData.title || 'Enter a title...'}
                </h4>
                <p className="mb-4 text-sm text-gray-600 dark:text-gray-300">
                  {formData.message || 'Enter a message...'}
                </p>

                {formData.safetyInstructions && (
                  <div className="rounded border-l-4 border-amber-500 bg-amber-50 p-3 dark:bg-amber-900/20">
                    <p className="mb-1 text-xs font-semibold text-amber-800 dark:text-amber-400">
                      SAFETY INSTRUCTIONS
                    </p>
                    <p className="whitespace-pre-line text-xs text-amber-700 dark:text-amber-300">
                      {formData.safetyInstructions}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleSaveDraft}
                disabled={!formData.title}
                className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                <FileText className="mr-2 inline-block h-4 w-4" />
                Save Draft
              </button>
              <button
                onClick={handleSendBroadcast}
                disabled={!formData.title || !formData.message}
                className="flex-1 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="mr-2 inline-block h-4 w-4" />
                Send Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* History Tab */}
      {activeTab === 'history' && (
        <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-4 border-b border-gray-200 p-4 dark:border-gray-700">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search broadcasts..."
                className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
            </div>

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as BroadcastType | 'all')}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            >
              <option value="all">All Types</option>
              <option value="emergency">Emergency</option>
              <option value="weather">Weather</option>
              <option value="maintenance">Maintenance</option>
              <option value="safety">Safety</option>
              <option value="info">Information</option>
            </select>
          </div>

          {/* Broadcast List */}
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {filteredBroadcasts.length === 0 ? (
              <div className="p-8 text-center">
                <Radio className="mx-auto mb-3 h-12 w-12 text-gray-300 dark:text-gray-600" />
                <p className="text-gray-500 dark:text-gray-400">No broadcasts found</p>
              </div>
            ) : (
              filteredBroadcasts.map((broadcast) => (
                <div key={broadcast.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${getBroadcastTypeColor(broadcast.type)}`}>
                          {typeIcons[broadcast.type]}
                          {getBroadcastTypeLabel(broadcast.type)}
                        </span>
                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getPriorityColor(broadcast.priority)}`}>
                          {broadcast.priority.toUpperCase()}
                        </span>
                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getStatusColor(broadcast.status)}`}>
                          {broadcast.status.toUpperCase()}
                        </span>
                      </div>

                      <h4 className="font-medium text-gray-900 dark:text-white">
                        {broadcast.title}
                      </h4>
                      <p className="mt-1 line-clamp-2 text-sm text-gray-600 dark:text-gray-400">
                        {broadcast.message}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatBroadcastDate(broadcast.sentAt || broadcast.createdAt)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {broadcast.recipientCount} recipients
                        </span>
                        {broadcast.status === 'sent' && (
                          <>
                            <span className="flex items-center gap-1 text-green-600 dark:text-green-400">
                              <CheckCircle2 className="h-3 w-3" />
                              {broadcast.deliveredCount} delivered
                            </span>
                            {broadcast.failedCount > 0 && (
                              <span className="flex items-center gap-1 text-red-600 dark:text-red-400">
                                <XCircle className="h-3 w-3" />
                                {broadcast.failedCount} failed
                              </span>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedBroadcast(broadcast);
                          setShowAuditLog(true);
                        }}
                        className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-600 dark:hover:text-gray-300"
                        title="View Audit Log"
                      >
                        <FileText className="h-4 w-4" />
                      </button>

                      {broadcast.status === 'draft' && (
                        <button
                          onClick={() => handleSendExisting(broadcast.id)}
                          className="rounded-lg bg-[#06251c] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#0a3d2e] dark:bg-[#c8a75a] dark:text-gray-900"
                        >
                          Send
                        </button>
                      )}

                      <button
                        onClick={() => handleDeleteBroadcast(broadcast.id)}
                        className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 dark:hover:text-red-400"
                        title="Delete"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && settings && (
        <div className="max-w-2xl space-y-6 rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Broadcast Delivery Settings
          </h2>

          <div className="space-y-6">
            {/* Enable Broadcasts */}
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Enable Broadcasts</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Allow sending emergency broadcasts to guests
                </p>
              </div>
              <label className="relative inline-flex cursor-pointer items-center">
                <input
                  type="checkbox"
                  checked={settings.enabled}
                  onChange={(e) => setSettings({ ...settings, enabled: e.target.checked })}
                  className="peer sr-only"
                />
                <div className="peer h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-0.5 after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-[#06251c] peer-checked:after:translate-x-full peer-checked:after:border-white dark:bg-gray-700 dark:peer-checked:bg-[#c8a75a]"></div>
              </label>
            </div>

            {/* SMS Enabled */}
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">SMS Notifications</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Enable SMS delivery for broadcasts (requires Twilio setup)
                </p>
              </div>
              <label className="relative inline-flex cursor-pointer items-center">
                <input
                  type="checkbox"
                  checked={settings.smsEnabled}
                  onChange={(e) => setSettings({ ...settings, smsEnabled: e.target.checked })}
                  className="peer sr-only"
                />
                <div className="peer h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-0.5 after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-[#06251c] peer-checked:after:translate-x-full peer-checked:after:border-white dark:bg-gray-700 dark:peer-checked:bg-[#c8a75a]"></div>
              </label>
            </div>

            {/* Guest Portal Banner */}
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Guest Portal Banner</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Show active broadcasts as banners in guest portal
                </p>
              </div>
              <label className="relative inline-flex cursor-pointer items-center">
                <input
                  type="checkbox"
                  checked={settings.showBannerInPortal}
                  onChange={(e) =>
                    setSettings({ ...settings, showBannerInPortal: e.target.checked })
                  }
                  className="peer sr-only"
                />
                <div className="peer h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-0.5 after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-[#06251c] peer-checked:after:translate-x-full peer-checked:after:border-white dark:bg-gray-700 dark:peer-checked:bg-[#c8a75a]"></div>
              </label>
            </div>

            {/* Require Approval */}
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Require Approval</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Require manager approval before sending broadcasts
                </p>
              </div>
              <label className="relative inline-flex cursor-pointer items-center">
                <input
                  type="checkbox"
                  checked={settings.requireApproval}
                  onChange={(e) =>
                    setSettings({ ...settings, requireApproval: e.target.checked })
                  }
                  className="peer sr-only"
                />
                <div className="peer h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-0.5 after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-[#06251c] peer-checked:after:translate-x-full peer-checked:after:border-white dark:bg-gray-700 dark:peer-checked:bg-[#c8a75a]"></div>
              </label>
            </div>

            {/* Default Channel */}
            <div>
              <p className="font-medium text-gray-900 dark:text-white">Default Delivery Channel</p>
              <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                Default channel for new broadcasts
              </p>
              <select
                value={settings.defaultChannel}
                onChange={(e) =>
                  setSettings({ ...settings, defaultChannel: e.target.value as BroadcastChannel })
                }
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                <option value="email">Email Only</option>
                <option value="sms">SMS Only</option>
                <option value="both">Email & SMS</option>
              </select>
            </div>

            {/* Banner Expire Hours */}
            <div>
              <p className="font-medium text-gray-900 dark:text-white">Banner Auto-Expire</p>
              <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                Hours until banners automatically expire
              </p>
              <input
                type="number"
                value={settings.bannerExpireHours}
                onChange={(e) =>
                  setSettings({ ...settings, bannerExpireHours: parseInt(e.target.value) || 24 })
                }
                min={1}
                max={168}
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
            </div>

            {/* Max Recipients */}
            <div>
              <p className="font-medium text-gray-900 dark:text-white">Max Recipients per Broadcast</p>
              <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                Maximum number of recipients per broadcast
              </p>
              <input
                type="number"
                value={settings.maxRecipientsPerBroadcast}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    maxRecipientsPerBroadcast: parseInt(e.target.value) || 500,
                  })
                }
                min={10}
                max={10000}
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
            </div>

            {/* Emergency Contact */}
            <div>
              <p className="font-medium text-gray-900 dark:text-white">Emergency Contact Email</p>
              <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                Email address for emergency contact notifications
              </p>
              <input
                type="email"
                value={settings.emergencyContactEmail || ''}
                onChange={(e) =>
                  setSettings({ ...settings, emergencyContactEmail: e.target.value })
                }
                placeholder="emergency@example.com"
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
            </div>

            {/* Save Button */}
            <button
              onClick={handleSaveSettings}
              className="w-full rounded-lg bg-[#06251c] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0a3d2e] dark:bg-[#c8a75a] dark:text-gray-900 dark:hover:bg-[#d4b86a]"
            >
              Save Settings
            </button>
          </div>
        </div>
      )}

      {/* Audit Log Modal */}
      {showAuditLog && selectedBroadcast && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-2xl dark:bg-gray-800">
            <div className="flex items-center justify-between border-b border-gray-200 p-4 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Audit Log
              </h3>
              <button
                onClick={() => {
                  setShowAuditLog(false);
                  setSelectedBroadcast(null);
                }}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto p-4">
              <div className="mb-4">
                <h4 className="font-medium text-gray-900 dark:text-white">
                  {selectedBroadcast.title}
                </h4>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {selectedBroadcast.id}
                </p>
              </div>

              <div className="space-y-3">
                {selectedBroadcast.auditLog.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex gap-3 rounded-lg border border-gray-200 p-3 dark:border-gray-700"
                  >
                    <div
                      className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${
                        entry.action === 'sent' || entry.action === 'delivered'
                          ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'
                          : entry.action === 'failed'
                          ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
                          : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                      }`}
                    >
                      {entry.action === 'sent' || entry.action === 'delivered' ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : entry.action === 'failed' ? (
                        <XCircle className="h-4 w-4" />
                      ) : (
                        <Clock className="h-4 w-4" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium capitalize text-gray-900 dark:text-white">
                        {entry.action}
                      </p>
                      {entry.performedBy && (
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          By: {entry.performedBy}
                        </p>
                      )}
                      {entry.details && (
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {entry.details}
                        </p>
                      )}
                      <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                        {formatBroadcastDate(entry.timestamp)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-gray-200 p-4 dark:border-gray-700">
              <button
                onClick={() => {
                  setShowAuditLog(false);
                  setSelectedBroadcast(null);
                }}
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
