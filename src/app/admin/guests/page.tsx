'use client';

import { useState, useEffect } from 'react';
import { useCurrentOrganization } from '@/lib/hooks/useCurrentOrganization';
import {
  Users,
  Search,
  Star,
  StarOff,
  Ban,
  Shield,
  Mail,
  Phone,
  Calendar,
  DollarSign,
  Eye,
  Edit2,
  X,
  AlertTriangle,
  User,
  Clock,
  TrendingUp,
  ArrowUpDown,
  Filter,
  Crown,
  Sparkles,
  Upload,
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  getAdminGuestList,
  searchGuests,
  addToBlacklist,
  removeFromBlacklist,
  addVIPGuest,
  updateVIPGuest,
  removeVIPStatus,
  getBlacklistEntries,
  getVIPGuests,
  type AdminGuestView,
  type BlacklistEntry,
  type VIPGuest,
} from '@/lib/data/guest-accounts-store';

type ViewMode = 'all' | 'vip' | 'blacklist' | 'high-clv';
type SortOption = 'name' | 'clv-desc' | 'clv-asc' | 'bookings' | 'recent';
type CLVFilter = 'all' | 'high' | 'medium' | 'low';

// CLV thresholds
const CLV_HIGH_THRESHOLD = 1000;
const CLV_MEDIUM_THRESHOLD = 500;

// Get CLV tier
function getCLVTier(clv: number): 'high' | 'medium' | 'low' {
  if (clv >= CLV_HIGH_THRESHOLD) return 'high';
  if (clv >= CLV_MEDIUM_THRESHOLD) return 'medium';
  return 'low';
}

// Get CLV tier label and color
function getCLVTierInfo(clv: number): { label: string; color: string; bgColor: string } {
  const tier = getCLVTier(clv);
  switch (tier) {
    case 'high':
      return { label: 'High Value', color: 'text-emerald-700 dark:text-emerald-400', bgColor: 'bg-emerald-100 dark:bg-emerald-900/30' };
    case 'medium':
      return { label: 'Medium Value', color: 'text-blue-700 dark:text-blue-400', bgColor: 'bg-blue-100 dark:bg-blue-900/30' };
    case 'low':
      return { label: 'Low Value', color: 'text-gray-600 dark:text-gray-400', bgColor: 'bg-gray-100 dark:bg-gray-700' };
  }
}

export default function GuestsPage() {
  const org = useCurrentOrganization();
  const organizationSlug = org.slug;

  // Data state
  const [guests, setGuests] = useState<AdminGuestView[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('all');
  const [sortOption, setSortOption] = useState<SortOption>('clv-desc');
  const [clvFilter, setCLVFilter] = useState<CLVFilter>('all');

  // Modal states
  const [selectedGuest, setSelectedGuest] = useState<AdminGuestView | null>(null);
  const [showBlacklistModal, setShowBlacklistModal] = useState(false);
  const [showVIPModal, setShowVIPModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);

  // Form states
  const [blacklistReason, setBlacklistReason] = useState('');
  const [blacklistScope, setBlacklistScope] = useState<'org' | 'all'>('org');
  const [vipNotes, setVipNotes] = useState('');
  const [vipPreferences, setVipPreferences] = useState('');

  // Load data
  useEffect(() => {
    loadGuests();
  }, [organizationSlug, viewMode, sortOption, clvFilter]);

  // Sort function
  const sortGuests = (guestList: AdminGuestView[]): AdminGuestView[] => {
    return [...guestList].sort((a, b) => {
      switch (sortOption) {
        case 'clv-desc':
          return b.totalSpent - a.totalSpent;
        case 'clv-asc':
          return a.totalSpent - b.totalSpent;
        case 'bookings':
          return b.totalBookings - a.totalBookings;
        case 'recent':
          return new Date(b.account.lastLoginAt || 0).getTime() - new Date(a.account.lastLoginAt || 0).getTime();
        case 'name':
        default:
          return `${a.account.firstName} ${a.account.lastName}`.localeCompare(`${b.account.firstName} ${b.account.lastName}`);
      }
    });
  };

  // Filter by CLV
  const filterByCLV = (guestList: AdminGuestView[]): AdminGuestView[] => {
    if (clvFilter === 'all') return guestList;
    return guestList.filter(g => getCLVTier(g.totalSpent) === clvFilter);
  };

  const loadGuests = () => {
    let allGuests = getAdminGuestList(organizationSlug);

    // Apply view mode filter
    if (viewMode === 'vip') {
      allGuests = allGuests.filter(g => g.isVIP);
    } else if (viewMode === 'blacklist') {
      allGuests = allGuests.filter(g => g.isBlacklisted);
    } else if (viewMode === 'high-clv') {
      allGuests = allGuests.filter(g => getCLVTier(g.totalSpent) === 'high');
    }

    // Apply CLV filter
    allGuests = filterByCLV(allGuests);

    // Apply sorting
    allGuests = sortGuests(allGuests);

    setGuests(allGuests);
  };

  // Calculate CLV stats
  const allGuestsForStats = getAdminGuestList(organizationSlug);
  const clvStats = {
    total: allGuestsForStats.reduce((sum, g) => sum + g.totalSpent, 0),
    average: allGuestsForStats.length > 0
      ? allGuestsForStats.reduce((sum, g) => sum + g.totalSpent, 0) / allGuestsForStats.length
      : 0,
    highValueCount: allGuestsForStats.filter(g => getCLVTier(g.totalSpent) === 'high').length,
    mediumValueCount: allGuestsForStats.filter(g => getCLVTier(g.totalSpent) === 'medium').length,
    lowValueCount: allGuestsForStats.filter(g => getCLVTier(g.totalSpent) === 'low').length,
  };

  // Search
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      const results = searchGuests(organizationSlug, query);
      setGuests(results);
    } else {
      loadGuests();
    }
  };

  // Blacklist actions
  const handleAddToBlacklist = () => {
    if (!selectedGuest || !blacklistReason.trim()) return;

    try {
      addToBlacklist(
        selectedGuest.account.email,
        blacklistReason,
        'admin@pinevalley.com', // In production, use actual admin email
        blacklistScope === 'org' ? organizationSlug : null
      );
      toast.success('Guest added to blacklist');
      setShowBlacklistModal(false);
      setBlacklistReason('');
      setBlacklistScope('org');
      setSelectedGuest(null);
      loadGuests();
    } catch (error) {
      toast.error('Failed to add guest to blacklist');
    }
  };

  const handleRemoveFromBlacklist = (entry: BlacklistEntry) => {
    removeFromBlacklist(entry.id);
    toast.success('Guest removed from blacklist');
    loadGuests();
  };

  // VIP actions
  const handleAddVIP = () => {
    if (!selectedGuest) return;

    try {
      addVIPGuest(
        selectedGuest.account.email,
        organizationSlug,
        vipNotes,
        vipPreferences
      );
      toast.success('Guest marked as VIP');
      setShowVIPModal(false);
      setVipNotes('');
      setVipPreferences('');
      setSelectedGuest(null);
      loadGuests();
    } catch (error) {
      if (error instanceof Error && error.message === 'Guest is already a VIP') {
        toast.error('Guest is already a VIP');
      } else {
        toast.error('Failed to add VIP status');
      }
    }
  };

  const handleUpdateVIP = () => {
    if (!selectedGuest?.vipInfo) return;

    updateVIPGuest(selectedGuest.vipInfo.id, {
      notes: vipNotes,
      preferences: vipPreferences,
    });
    toast.success('VIP information updated');
    setShowVIPModal(false);
    setVipNotes('');
    setVipPreferences('');
    setSelectedGuest(null);
    loadGuests();
  };

  const handleRemoveVIP = (vip: VIPGuest) => {
    removeVIPStatus(vip.id);
    toast.success('VIP status removed');
    loadGuests();
  };

  // Stats are computed inline in the component below

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Guest Management</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            View and manage guest accounts, VIP status, and blacklist
          </p>
        </div>
        <Link
          href="/admin/guests/export"
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
        >
          <Upload className="w-4 h-4" />
          Export to CRM
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        <div
          className={`bg-white dark:bg-gray-800 rounded-lg border p-4 cursor-pointer transition-colors ${
            viewMode === 'all' ? 'border-blue-500 ring-2 ring-blue-100 dark:ring-blue-900' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
          }`}
          onClick={() => setViewMode('all')}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">All Guests</p>
              <p className="text-xl font-semibold dark:text-white">{getAdminGuestList(organizationSlug).length}</p>
            </div>
          </div>
        </div>
        <div
          className={`bg-white dark:bg-gray-800 rounded-lg border p-4 cursor-pointer transition-colors ${
            viewMode === 'high-clv' ? 'border-emerald-500 ring-2 ring-emerald-100 dark:ring-emerald-900' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
          }`}
          onClick={() => setViewMode('high-clv')}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
              <Crown className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">High CLV</p>
              <p className="text-xl font-semibold dark:text-white">{clvStats.highValueCount}</p>
            </div>
          </div>
        </div>
        <div
          className={`bg-white dark:bg-gray-800 rounded-lg border p-4 cursor-pointer transition-colors ${
            viewMode === 'vip' ? 'border-yellow-500 ring-2 ring-yellow-100 dark:ring-yellow-900' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
          }`}
          onClick={() => setViewMode('vip')}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
              <Star className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">VIP Guests</p>
              <p className="text-xl font-semibold dark:text-white">{getVIPGuests(organizationSlug).length}</p>
            </div>
          </div>
        </div>
        <div
          className={`bg-white dark:bg-gray-800 rounded-lg border p-4 cursor-pointer transition-colors ${
            viewMode === 'blacklist' ? 'border-red-500 ring-2 ring-red-100 dark:ring-red-900' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
          }`}
          onClick={() => setViewMode('blacklist')}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
              <Ban className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Blacklisted</p>
              <p className="text-xl font-semibold dark:text-white">{getBlacklistEntries(organizationSlug).filter(e => e.isActive).length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <TrendingUp className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Avg CLV</p>
              <p className="text-xl font-semibold dark:text-white">${clvStats.average.toFixed(0)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* CLV Distribution */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Customer Lifetime Value Distribution</h3>
        <div className="flex items-center gap-2">
          <div className="flex-1 h-4 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden flex">
            <div
              className="bg-emerald-500 h-full transition-all"
              style={{ width: `${allGuestsForStats.length > 0 ? (clvStats.highValueCount / allGuestsForStats.length) * 100 : 0}%` }}
              title={`High Value: ${clvStats.highValueCount}`}
            />
            <div
              className="bg-blue-500 h-full transition-all"
              style={{ width: `${allGuestsForStats.length > 0 ? (clvStats.mediumValueCount / allGuestsForStats.length) * 100 : 0}%` }}
              title={`Medium Value: ${clvStats.mediumValueCount}`}
            />
            <div
              className="bg-gray-400 h-full transition-all"
              style={{ width: `${allGuestsForStats.length > 0 ? (clvStats.lowValueCount / allGuestsForStats.length) * 100 : 0}%` }}
              title={`Low Value: ${clvStats.lowValueCount}`}
            />
          </div>
        </div>
        <div className="flex justify-between mt-2 text-xs">
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-emerald-500" />
            <span className="text-gray-600 dark:text-gray-400">High (${CLV_HIGH_THRESHOLD}+): {clvStats.highValueCount}</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-blue-500" />
            <span className="text-gray-600 dark:text-gray-400">Medium (${CLV_MEDIUM_THRESHOLD}-${CLV_HIGH_THRESHOLD}): {clvStats.mediumValueCount}</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-gray-400" />
            <span className="text-gray-600 dark:text-gray-400">Low (&lt;${CLV_MEDIUM_THRESHOLD}): {clvStats.lowValueCount}</span>
          </span>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-wrap gap-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search by name, email, or phone..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4 text-gray-500" />
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value as SortOption)}
            className="border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
          >
            <option value="clv-desc">CLV: High to Low</option>
            <option value="clv-asc">CLV: Low to High</option>
            <option value="name">Name A-Z</option>
            <option value="bookings">Most Bookings</option>
            <option value="recent">Recently Active</option>
          </select>
        </div>

        {/* CLV Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-500" />
          <select
            value={clvFilter}
            onChange={(e) => setCLVFilter(e.target.value as CLVFilter)}
            className="border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All CLV Tiers</option>
            <option value="high">High Value ($1000+)</option>
            <option value="medium">Medium Value ($500-$1000)</option>
            <option value="low">Low Value (&lt;$500)</option>
          </select>
        </div>
      </div>

      {/* Guest List */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
          <h3 className="font-medium dark:text-white">
            {viewMode === 'all' && 'All Guests'}
            {viewMode === 'vip' && 'VIP Guests'}
            {viewMode === 'blacklist' && 'Blacklisted Guests'}
            {viewMode === 'high-clv' && 'High Value Guests'}
            <span className="text-gray-500 dark:text-gray-400 font-normal ml-2">({guests.length})</span>
          </h3>
        </div>

        {guests.length === 0 ? (
          <div className="p-8 text-center">
            <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">
              {searchQuery ? 'No guests match your search' : 'No guests found'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {guests.map((guest) => (
              <div key={guest.account.id} className="p-4 hover:bg-gray-50">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    {/* Avatar */}
                    <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                      <User className="w-5 h-5 text-gray-500" />
                    </div>

                    {/* Info */}
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium text-gray-900">
                          {guest.account.firstName} {guest.account.lastName}
                        </h4>
                        {guest.isVIP && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium bg-yellow-100 text-yellow-800 rounded">
                            <Star className="w-3 h-3 fill-current" /> VIP
                          </span>
                        )}
                        {guest.isBlacklisted && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium bg-red-100 text-red-800 rounded">
                            <Ban className="w-3 h-3" /> Blacklisted
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Mail className="w-4 h-4" />
                          {guest.account.email}
                        </span>
                        <span className="flex items-center gap-1">
                          <Phone className="w-4 h-4" />
                          {guest.account.phone}
                        </span>
                      </div>

                      <div className="flex items-center gap-4 mt-2 text-sm">
                        <span className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                          <Calendar className="w-4 h-4" />
                          {guest.totalBookings} bookings
                        </span>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${getCLVTierInfo(guest.totalSpent).bgColor} ${getCLVTierInfo(guest.totalSpent).color}`}>
                          <DollarSign className="w-3 h-3" />
                          ${guest.totalSpent.toLocaleString()} CLV
                        </span>
                        {getCLVTier(guest.totalSpent) === 'high' && !guest.isVIP && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                            <Sparkles className="w-3 h-3" />
                            Recommend VIP
                          </span>
                        )}
                        {guest.account.lastLoginAt && (
                          <span className="flex items-center gap-1 text-gray-500">
                            <Clock className="w-4 h-4" />
                            Last active: {new Date(guest.account.lastLoginAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>

                      {/* VIP Info */}
                      {guest.isVIP && guest.vipInfo && (
                        <div className="mt-2 p-2 bg-yellow-50 rounded-lg text-sm">
                          <p className="text-yellow-800"><strong>Notes:</strong> {guest.vipInfo.notes}</p>
                          {guest.vipInfo.preferences && (
                            <p className="text-yellow-700 mt-1"><strong>Preferences:</strong> {guest.vipInfo.preferences}</p>
                          )}
                        </div>
                      )}

                      {/* Blacklist Info */}
                      {guest.isBlacklisted && guest.blacklistInfo && (
                        <div className="mt-2 p-2 bg-red-50 rounded-lg text-sm">
                          <p className="text-red-800"><strong>Reason:</strong> {guest.blacklistInfo.reason}</p>
                          <p className="text-red-600 mt-1">
                            <strong>Scope:</strong> {guest.blacklistInfo.organizationSlug ? 'This organization' : 'All organizations'}
                          </p>
                          <p className="text-red-500 text-xs mt-1">
                            Added on {new Date(guest.blacklistInfo.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setSelectedGuest(guest);
                        setShowDetailModal(true);
                      }}
                      className="p-2 text-gray-400 hover:text-gray-600"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>

                    {guest.isVIP ? (
                      <>
                        <button
                          onClick={() => {
                            setSelectedGuest(guest);
                            setVipNotes(guest.vipInfo?.notes ?? '');
                            setVipPreferences(guest.vipInfo?.preferences ?? '');
                            setShowVIPModal(true);
                          }}
                          className="p-2 text-yellow-500 hover:text-yellow-600"
                          title="Edit VIP Info"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => guest.vipInfo && handleRemoveVIP(guest.vipInfo)}
                          className="p-2 text-gray-400 hover:text-gray-600"
                          title="Remove VIP Status"
                        >
                          <StarOff className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => {
                          setSelectedGuest(guest);
                          setVipNotes('');
                          setVipPreferences('');
                          setShowVIPModal(true);
                        }}
                        className="p-2 text-gray-400 hover:text-yellow-500"
                        title="Mark as VIP"
                      >
                        <Star className="w-4 h-4" />
                      </button>
                    )}

                    {guest.isBlacklisted ? (
                      <button
                        onClick={() => guest.blacklistInfo && handleRemoveFromBlacklist(guest.blacklistInfo)}
                        className="p-2 text-green-500 hover:text-green-600"
                        title="Remove from Blacklist"
                      >
                        <Shield className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setSelectedGuest(guest);
                          setBlacklistReason('');
                          setBlacklistScope('org');
                          setShowBlacklistModal(true);
                        }}
                        className="p-2 text-gray-400 hover:text-red-500"
                        title="Add to Blacklist"
                      >
                        <Ban className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Blacklist Modal */}
      {showBlacklistModal && selectedGuest && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold flex items-center gap-2 text-red-600">
                <AlertTriangle className="w-5 h-5" />
                Add to Blacklist
              </h3>
              <button
                onClick={() => {
                  setShowBlacklistModal(false);
                  setSelectedGuest(null);
                }}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="font-medium">{selectedGuest.account.firstName} {selectedGuest.account.lastName}</p>
                <p className="text-sm text-gray-500">{selectedGuest.account.email}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Reason for Blacklisting <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={blacklistReason}
                  onChange={(e) => setBlacklistReason(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  placeholder="Describe the reason for blacklisting this guest..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Blacklist Scope
                </label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="scope"
                      checked={blacklistScope === 'org'}
                      onChange={() => setBlacklistScope('org')}
                      className="w-4 h-4 text-red-600 focus:ring-red-500"
                    />
                    <span className="text-sm text-gray-700">This organization only</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="scope"
                      checked={blacklistScope === 'all'}
                      onChange={() => setBlacklistScope('all')}
                      className="w-4 h-4 text-red-600 focus:ring-red-500"
                    />
                    <span className="text-sm text-gray-700">All organizations (global ban)</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowBlacklistModal(false);
                  setSelectedGuest(null);
                }}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAddToBlacklist}
                disabled={!blacklistReason.trim()}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add to Blacklist
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIP Modal */}
      {showVIPModal && selectedGuest && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold flex items-center gap-2 text-yellow-600">
                <Star className="w-5 h-5 fill-current" />
                {selectedGuest.isVIP ? 'Edit VIP Info' : 'Mark as VIP'}
              </h3>
              <button
                onClick={() => {
                  setShowVIPModal(false);
                  setSelectedGuest(null);
                }}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="p-3 bg-yellow-50 rounded-lg">
                <p className="font-medium">{selectedGuest.account.firstName} {selectedGuest.account.lastName}</p>
                <p className="text-sm text-gray-500">{selectedGuest.account.email}</p>
                <div className="flex gap-4 mt-2 text-sm text-yellow-700">
                  <span>{selectedGuest.totalBookings} bookings</span>
                  <span>${selectedGuest.totalSpent.toLocaleString()} total</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  VIP Notes
                </label>
                <textarea
                  value={vipNotes}
                  onChange={(e) => setVipNotes(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                  placeholder="Add notes about this VIP guest..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Special Preferences
                </label>
                <textarea
                  value={vipPreferences}
                  onChange={(e) => setVipPreferences(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                  placeholder="e.g., Quiet location, early check-in, extra towels..."
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowVIPModal(false);
                  setSelectedGuest(null);
                }}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={selectedGuest.isVIP ? handleUpdateVIP : handleAddVIP}
                className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600"
              >
                {selectedGuest.isVIP ? 'Save Changes' : 'Mark as VIP'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedGuest && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white">
              <h3 className="text-lg font-semibold">Guest Details</h3>
              <button
                onClick={() => {
                  setShowDetailModal(false);
                  setSelectedGuest(null);
                }}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Profile */}
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center">
                  <User className="w-8 h-8 text-gray-500" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-xl font-semibold">
                      {selectedGuest.account.firstName} {selectedGuest.account.lastName}
                    </h4>
                    {selectedGuest.isVIP && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium bg-yellow-100 text-yellow-800 rounded">
                        <Star className="w-3 h-3 fill-current" /> VIP
                      </span>
                    )}
                    {selectedGuest.isBlacklisted && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium bg-red-100 text-red-800 rounded">
                        <Ban className="w-3 h-3" /> Blacklisted
                      </span>
                    )}
                  </div>
                  <p className="text-gray-500">{selectedGuest.account.email}</p>
                  <p className="text-gray-500">{selectedGuest.account.phone}</p>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg text-center">
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{selectedGuest.totalBookings}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Total Bookings</p>
                </div>
                <div className={`p-4 rounded-lg text-center ${getCLVTierInfo(selectedGuest.totalSpent).bgColor}`}>
                  <p className={`text-2xl font-bold ${getCLVTierInfo(selectedGuest.totalSpent).color}`}>
                    ${selectedGuest.totalSpent.toLocaleString()}
                  </p>
                  <p className={`text-sm ${getCLVTierInfo(selectedGuest.totalSpent).color}`}>
                    Customer Lifetime Value
                  </p>
                  <span className={`inline-block mt-1 px-2 py-0.5 rounded text-xs font-medium ${getCLVTierInfo(selectedGuest.totalSpent).bgColor} ${getCLVTierInfo(selectedGuest.totalSpent).color}`}>
                    {getCLVTierInfo(selectedGuest.totalSpent).label}
                  </span>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg text-center">
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    ${selectedGuest.totalBookings > 0 ? Math.round(selectedGuest.totalSpent / selectedGuest.totalBookings) : 0}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Avg per Booking</p>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg text-center">
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {new Date(selectedGuest.account.createdAt).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Member Since</p>
                </div>
              </div>

              {/* VIP Recommendation */}
              {getCLVTier(selectedGuest.totalSpent) === 'high' && !selectedGuest.isVIP && (
                <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                      <Sparkles className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div className="flex-1">
                      <h5 className="font-medium text-amber-800 dark:text-amber-300">
                        High Value Customer - VIP Recommended
                      </h5>
                      <p className="text-sm text-amber-700 dark:text-amber-400">
                        This guest has a CLV of ${selectedGuest.totalSpent.toLocaleString()} and may benefit from VIP treatment to improve retention.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setShowDetailModal(false);
                        setVipNotes(`High CLV customer (${selectedGuest.totalSpent.toLocaleString()}) - auto-recommended for VIP status`);
                        setVipPreferences('');
                        setShowVIPModal(true);
                      }}
                      className="px-3 py-1.5 bg-amber-600 text-white text-sm rounded-lg hover:bg-amber-700"
                    >
                      Make VIP
                    </button>
                  </div>
                </div>
              )}

              {/* VIP Info */}
              {selectedGuest.isVIP && selectedGuest.vipInfo && (
                <div className="p-4 bg-yellow-50 rounded-lg">
                  <h5 className="font-medium text-yellow-800 mb-2 flex items-center gap-2">
                    <Star className="w-4 h-4 fill-current" /> VIP Information
                  </h5>
                  <div className="space-y-2 text-sm">
                    <p><strong>Notes:</strong> {selectedGuest.vipInfo.notes || 'None'}</p>
                    <p><strong>Preferences:</strong> {selectedGuest.vipInfo.preferences || 'None'}</p>
                  </div>
                </div>
              )}

              {/* Blacklist Info */}
              {selectedGuest.isBlacklisted && selectedGuest.blacklistInfo && (
                <div className="p-4 bg-red-50 rounded-lg">
                  <h5 className="font-medium text-red-800 mb-2 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" /> Blacklist Information
                  </h5>
                  <div className="space-y-2 text-sm">
                    <p><strong>Reason:</strong> {selectedGuest.blacklistInfo.reason}</p>
                    <p><strong>Scope:</strong> {selectedGuest.blacklistInfo.organizationSlug ? 'This organization' : 'All organizations'}</p>
                    <p><strong>Added:</strong> {new Date(selectedGuest.blacklistInfo.createdAt).toLocaleDateString()}</p>
                    <p><strong>Added By:</strong> {selectedGuest.blacklistInfo.createdBy}</p>
                  </div>
                </div>
              )}

              {/* Booking History */}
              <div>
                <h5 className="font-medium text-gray-900 mb-3">Booking History</h5>
                {selectedGuest.bookings.length === 0 ? (
                  <p className="text-gray-500 text-sm">No booking history</p>
                ) : (
                  <div className="space-y-2">
                    {selectedGuest.bookings.map((booking) => (
                      <div key={booking.id} className="p-3 bg-gray-50 rounded-lg flex items-center justify-between">
                        <div>
                          <p className="font-medium">{booking.resourceName}</p>
                          <p className="text-sm text-gray-500">
                            {new Date(booking.checkInDate).toLocaleDateString()} - {new Date(booking.checkOutDate).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">${booking.totalAmount}</p>
                          <span className={`text-xs px-2 py-0.5 rounded ${
                            booking.status === 'completed' ? 'bg-green-100 text-green-700' :
                            booking.status === 'confirmed' ? 'bg-blue-100 text-blue-700' :
                            booking.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {booking.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
