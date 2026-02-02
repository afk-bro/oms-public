'use client';

import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Link2,
  Settings,
  RefreshCw,
  Clock,
  Globe,
  Unlink,
  Activity,
  CheckCircle,
  XCircle,
  Loader2,
  MapPin,
  Calendar,
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  getChannelSettings,
  saveChannelSettings,
  connectChannel,
  disconnectChannel,
  getResourceMappings,
  getChannelBookings,
  syncChannelBooking,
  getChannelSyncSummary,
  availableChannels,
  type ChannelSettings,
  type ResourceMapping,
  type ChannelBooking,
} from '@/lib/data/channel-manager-store';
import { useCurrentOrganization } from '@/lib/hooks/useCurrentOrganization';

type TabType = 'overview' | 'mappings' | 'bookings' | 'settings';

// Demo resources for mapping
const localResources = [
  { id: 'cabin-1', name: 'Cabin 1', type: 'Rustic Cabin' },
  { id: 'cabin-2', name: 'Cabin 2', type: 'Rustic Cabin' },
  { id: 'rv-1', name: 'RV Site 1', type: 'RV Site' },
  { id: 'rv-2', name: 'RV Site 2', type: 'RV Site' },
  { id: 'tent-a1', name: 'Site A1', type: 'Tent Campsite' },
  { id: 'tent-a2', name: 'Site A2', type: 'Tent Campsite' },
];

export default function ChannelManagerPage() {
  const currentOrg = useCurrentOrganization();
  const organizationId = currentOrg?.slug || 'demo-campground';

  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  // Data state
  const [channels, setChannels] = useState<ChannelSettings[]>([]);
  const [mappings, setMappings] = useState<ResourceMapping[]>([]);
  const [bookings, setBookings] = useState<ChannelBooking[]>([]);
  const [summary, setSummary] = useState<ReturnType<typeof getChannelSyncSummary> | null>(null);

  // Selected channel for detail view
  const [selectedChannel, setSelectedChannel] = useState<string>('hipcamp');

  useEffect(() => {
    loadData();
  }, [organizationId]);

  const loadData = () => {
    setIsLoading(true);
    try {
      const channelsData = getChannelSettings(organizationId);
      const mappingsData = getResourceMappings(organizationId);
      const bookingsData = getChannelBookings(organizationId);
      const summaryData = getChannelSyncSummary(organizationId);

      setChannels(channelsData);
      setMappings(mappingsData);
      setBookings(bookingsData);
      setSummary(summaryData);
    } catch (error) {
      toast.error('Failed to load channel data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleConnect = (channelType: string) => {
    toast.info('Connecting to channel...');
    setTimeout(() => {
      connectChannel(organizationId, channelType, { apiKey: 'demo-key-' + Date.now() });
      loadData();
      toast.success(`Connected to ${channelType}!`);
    }, 1000);
  };

  const handleDisconnect = (channelType: string) => {
    if (confirm('Are you sure you want to disconnect this channel?')) {
      disconnectChannel(organizationId, channelType);
      loadData();
      toast.success('Channel disconnected');
    }
  };

  const handleSyncBooking = (bookingId: string) => {
    setIsSyncing(true);
    setTimeout(() => {
      syncChannelBooking(organizationId, bookingId);
      loadData();
      setIsSyncing(false);
      toast.success('Booking synced successfully!');
    }, 1000);
  };

  const handleSaveSettings = (channelType: string, updates: Partial<ChannelSettings>) => {
    saveChannelSettings(organizationId, channelType, updates);
    loadData();
    toast.success('Settings saved');
  };

  const handleTriggerSync = () => {
    setIsSyncing(true);
    toast.info('Syncing availability with all channels...');
    setTimeout(() => {
      // Update last sync time
      channels.forEach(c => {
        if (c.isConnected) {
          saveChannelSettings(organizationId, c.channelType, { lastSyncAt: new Date().toISOString() });
        }
      });
      loadData();
      setIsSyncing(false);
      toast.success('Availability synced to all channels!');
    }, 2000);
  };

  const activeChannel = channels.find(c => c.channelType === selectedChannel);
  const channelMappings = mappings.filter(m => m.channelType === selectedChannel);
  const channelBookings = bookings.filter(b => b.channelType === selectedChannel);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString();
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Channel Manager <span className="text-base font-normal text-amber-600 dark:text-amber-400">(scaffold / mock provider)</span></h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Sync availability and bookings with OTA platforms
          </p>
        </div>
        <button
          onClick={handleTriggerSync}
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
              Sync All
            </>
          )}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
              <Globe className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{summary?.activeChannels || 0}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Active Channels</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30">
              <MapPin className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{summary?.totalMappings || 0}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Mapped Listings</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
              <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">{summary?.syncedBookings || 0}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Synced Bookings</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30">
              <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{summary?.pendingBookings || 0}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Pending</p>
            </div>
          </div>
        </div>
      </div>

      {/* Channel Selector */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {availableChannels.map((channel) => {
          const channelData = channels.find(c => c.channelType === channel.id);
          const isActive = channelData?.isConnected;
          const isSelected = selectedChannel === channel.id;

          return (
            <button
              key={channel.id}
              onClick={() => setSelectedChannel(channel.id)}
              className={`relative flex items-center gap-3 rounded-xl border p-4 text-left transition-all ${
                isSelected
                  ? 'border-[#06251c] bg-[#06251c]/5 dark:border-[#c8a75a] dark:bg-[#c8a75a]/10'
                  : 'border-gray-200 bg-white hover:border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-gray-600'
              }`}
            >
              <div className="text-3xl">{channel.logo}</div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-gray-900 dark:text-white">{channel.name}</h3>
                  {isActive && (
                    <span className="flex h-2 w-2 rounded-full bg-green-500"></span>
                  )}
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">{channel.description}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex gap-8">
          {[
            { id: 'overview', label: 'Overview', icon: Activity },
            { id: 'mappings', label: 'Resource Mappings', icon: MapPin },
            { id: 'bookings', label: 'Channel Bookings', icon: Calendar },
            { id: 'settings', label: 'Settings', icon: Settings },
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
            {/* Connection Status */}
            <div className={`rounded-xl border p-6 ${
              activeChannel?.isConnected
                ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20'
                : 'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="text-4xl">
                    {availableChannels.find(c => c.id === selectedChannel)?.logo}
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {activeChannel?.isConnected
                        ? `Connected to ${activeChannel.channelName}`
                        : `${availableChannels.find(c => c.id === selectedChannel)?.name} Not Connected`}
                    </h2>
                    {activeChannel?.isConnected ? (
                      <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                        <span>{activeChannel.accountName}</span>
                        <span className="text-gray-300 dark:text-gray-600">|</span>
                        <span>ID: {activeChannel.accountId}</span>
                        {activeChannel.lastSyncAt && (
                          <>
                            <span className="text-gray-300 dark:text-gray-600">|</span>
                            <span>Last sync: {formatRelativeTime(activeChannel.lastSyncAt)}</span>
                          </>
                        )}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Connect your account to sync availability and receive bookings
                      </p>
                    )}
                  </div>
                </div>
                <div>
                  {activeChannel?.isConnected ? (
                    <button
                      onClick={() => handleDisconnect(selectedChannel)}
                      className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20"
                    >
                      <Unlink className="h-4 w-4" />
                      Disconnect
                    </button>
                  ) : (
                    <button
                      onClick={() => handleConnect(selectedChannel)}
                      className="flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] dark:bg-[#c8a75a] dark:text-gray-900 dark:hover:bg-[#d4b86a]"
                    >
                      <Link2 className="h-4 w-4" />
                      Connect
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Recent Channel Activity */}
            {activeChannel?.isConnected && (
              <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Recent Bookings</h3>
                <div className="space-y-3">
                  {channelBookings.slice(0, 5).map((booking) => (
                    <div
                      key={booking.id}
                      className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3 dark:bg-gray-700/50"
                    >
                      <div className="flex items-center gap-3">
                        {booking.syncDirection === 'inbound' ? (
                          <ArrowDownLeft className="h-5 w-5 text-blue-500" />
                        ) : (
                          <ArrowUpRight className="h-5 w-5 text-green-500" />
                        )}
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">{booking.guestName}</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {booking.resourceName} • {formatDate(booking.checkIn)} - {formatDate(booking.checkOut)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-semibold text-gray-900 dark:text-white">${booking.totalAmount}</span>
                        {booking.status === 'synced' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                            <CheckCircle className="h-3 w-3" />
                            Synced
                          </span>
                        ) : booking.status === 'pending' ? (
                          <button
                            onClick={() => handleSyncBooking(booking.id)}
                            disabled={isSyncing}
                            className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700 hover:bg-amber-200 dark:bg-amber-900/30 dark:text-amber-400"
                          >
                            <Clock className="h-3 w-3" />
                            Sync Now
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700 dark:bg-red-900/30 dark:text-red-400">
                            <XCircle className="h-3 w-3" />
                            Cancelled
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Mappings Tab */}
        {activeTab === 'mappings' && (
          <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Resource to Listing Mapping</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Map your local resources to channel listings for availability sync
                </p>
              </div>
            </div>
            <div className="space-y-4">
              {localResources.map((resource) => {
                const mapping = channelMappings.find(m => m.localResourceId === resource.id);
                return (
                  <div key={resource.id} className="flex items-center gap-4 rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 dark:text-white">{resource.name}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{resource.type}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-gray-400" />
                    <div className="flex-1">
                      {mapping ? (
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">{mapping.channelListingName}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{mapping.channelListingId}</p>
                          </div>
                          {mapping.syncEnabled ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700 dark:bg-green-900/30 dark:text-green-400">
                              <CheckCircle className="h-3 w-3" />
                              Syncing
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600 dark:bg-gray-700 dark:text-gray-400">
                              Paused
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400 dark:text-gray-500">Not mapped</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Bookings Tab */}
        {activeTab === 'bookings' && (
          <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {channelBookings.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <Calendar className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" />
                  <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">No channel bookings yet</p>
                </div>
              ) : (
                channelBookings.map((booking) => (
                  <div key={booking.id} className="flex items-center justify-between px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                        booking.syncDirection === 'inbound'
                          ? 'bg-blue-100 dark:bg-blue-900/30'
                          : 'bg-green-100 dark:bg-green-900/30'
                      }`}>
                        {booking.syncDirection === 'inbound' ? (
                          <ArrowDownLeft className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                        ) : (
                          <ArrowUpRight className="h-5 w-5 text-green-600 dark:text-green-400" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-gray-900 dark:text-white">{booking.guestName}</p>
                          <span className="text-xs text-gray-400">({booking.channelBookingId})</span>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {booking.resourceName} • {formatDate(booking.checkIn)} - {formatDate(booking.checkOut)}
                        </p>
                        {booking.localBookingId && (
                          <p className="text-xs text-[#06251c] dark:text-[#c8a75a]">
                            → Local: {booking.localBookingId}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="font-semibold text-gray-900 dark:text-white">${booking.totalAmount}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {formatRelativeTime(booking.createdAt)}
                        </p>
                      </div>
                      <div className="w-24">
                        {booking.status === 'synced' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                            <CheckCircle className="h-3 w-3" />
                            Synced
                          </span>
                        ) : booking.status === 'pending' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                            <Clock className="h-3 w-3" />
                            Pending
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700 dark:bg-red-900/30 dark:text-red-400">
                            <XCircle className="h-3 w-3" />
                            Cancelled
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && activeChannel?.isConnected && (
          <div className="space-y-6">
            <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
              <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Sync Settings</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Two-Way Sync</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Sync availability and bookings in both directions
                    </p>
                  </div>
                  <button
                    onClick={() => handleSaveSettings(selectedChannel, { twoWaySyncEnabled: !activeChannel.twoWaySyncEnabled })}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      activeChannel.twoWaySyncEnabled ? 'bg-[#06251c]' : 'bg-gray-300 dark:bg-gray-600'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      activeChannel.twoWaySyncEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Auto-Accept Bookings</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Automatically accept bookings from this channel
                    </p>
                  </div>
                  <button
                    onClick={() => handleSaveSettings(selectedChannel, { autoAcceptBookings: !activeChannel.autoAcceptBookings })}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      activeChannel.autoAcceptBookings ? 'bg-[#06251c]' : 'bg-gray-300 dark:bg-gray-600'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      activeChannel.autoAcceptBookings ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
              <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">API Configuration</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">API Key</label>
                  <input
                    type="password"
                    value={activeChannel.apiKey || ''}
                    readOnly
                    className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm font-mono dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Account ID</label>
                  <input
                    type="text"
                    value={activeChannel.accountId || ''}
                    readOnly
                    className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
