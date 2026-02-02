'use client';

import { useState, useEffect } from 'react';
import {
  Bell,
  Search,
  Filter,
  MoreVertical,
  Mail,
  Phone,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  ArrowUpCircle,
  Trash2,
  Send,
  RefreshCw,
} from 'lucide-react';
import {
  getWaitlistByOrg,
  notifyWaitlistEntry,
  promoteWaitlistEntry,
  cancelWaitlistEntry,
  deleteWaitlistEntry,
  WaitlistEntry,
} from '@/lib/data/waitlist-store';

// Status badge colors
const statusColors = {
  waiting: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400',
  notified: 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-400',
  promoted: 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-400',
  expired: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-400',
};

const statusLabels = {
  waiting: 'Waiting',
  notified: 'Notified',
  promoted: 'Promoted',
  expired: 'Expired',
  cancelled: 'Cancelled',
};

export default function WaitlistPage() {
  const [entries, setEntries] = useState<WaitlistEntry[]>([]);
  const [filteredEntries, setFilteredEntries] = useState<WaitlistEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('active');
  const [selectedEntry, setSelectedEntry] = useState<WaitlistEntry | null>(null);
  const [showDetailPanel, setShowDetailPanel] = useState(false);
  const [actionMenuOpen, setActionMenuOpen] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ type: string; entryId: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const orgSlug = 'demo-campground';

  // Load waitlist entries
  const loadEntries = () => {
    setIsLoading(true);
    const allEntries = getWaitlistByOrg(orgSlug);
    setEntries(allEntries);
    setIsLoading(false);
  };

  useEffect(() => {
    loadEntries();
  }, []);

  // Filter entries based on search and status
  useEffect(() => {
    let filtered = [...entries];

    // Apply status filter
    if (statusFilter === 'active') {
      filtered = filtered.filter(e => e.status === 'waiting' || e.status === 'notified');
    } else if (statusFilter !== 'all') {
      filtered = filtered.filter(e => e.status === statusFilter);
    }

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(e =>
        e.guestFirstName.toLowerCase().includes(query) ||
        e.guestLastName.toLowerCase().includes(query) ||
        e.guestEmail.toLowerCase().includes(query) ||
        e.guestPhone.includes(query) ||
        e.resourceTypeName.toLowerCase().includes(query)
      );
    }

    // Sort by position then by created date
    filtered.sort((a, b) => {
      if (a.status === 'waiting' && b.status !== 'waiting') return -1;
      if (a.status !== 'waiting' && b.status === 'waiting') return 1;
      if (a.position !== b.position) return a.position - b.position;
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });

    setFilteredEntries(filtered);
  }, [entries, searchQuery, statusFilter]);

  // Handle actions
  const handleNotify = (entryId: string) => {
    notifyWaitlistEntry(entryId);
    loadEntries();
    setActionMenuOpen(null);
  };

  const handlePromote = (entryId: string) => {
    promoteWaitlistEntry(entryId);
    loadEntries();
    setActionMenuOpen(null);
    setConfirmAction(null);
  };

  const handleCancel = (entryId: string) => {
    cancelWaitlistEntry(entryId);
    loadEntries();
    setActionMenuOpen(null);
    setConfirmAction(null);
  };

  const handleDelete = (entryId: string) => {
    deleteWaitlistEntry(entryId);
    loadEntries();
    setActionMenuOpen(null);
    setConfirmAction(null);
  };

  const handleViewDetails = (entry: WaitlistEntry) => {
    setSelectedEntry(entry);
    setShowDetailPanel(true);
    setActionMenuOpen(null);
  };

  // Stats
  const stats = {
    total: entries.length,
    waiting: entries.filter(e => e.status === 'waiting').length,
    notified: entries.filter(e => e.status === 'notified').length,
    promoted: entries.filter(e => e.status === 'promoted').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
            Waitlist
          </h1>
          <p className="mt-1 text-gray-600 dark:text-gray-400">
            Manage guests waiting for availability
          </p>
        </div>
        <button
          onClick={loadEntries}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-gray-100 dark:bg-gray-700 p-2">
              <Users className="h-5 w-5 text-gray-600 dark:text-gray-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Total Entries</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 dark:bg-blue-900/50 p-2">
              <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.waiting}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Waiting</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-amber-100 dark:bg-amber-900/50 p-2">
              <Bell className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.notified}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Notified</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 dark:bg-green-900/50 p-2">
              <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.promoted}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Promoted</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 py-2 pl-10 pr-4 text-gray-900 dark:text-white placeholder-gray-400 focus:border-green-500 dark:focus:border-green-400 focus:outline-none focus:ring-1 focus:ring-green-500 dark:focus:ring-green-400"
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2">
          <Filter className="h-5 w-5 text-gray-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 py-2 px-3 text-sm text-gray-900 dark:text-white focus:border-green-500 dark:focus:border-green-400 focus:outline-none focus:ring-1 focus:ring-green-500 dark:focus:ring-green-400"
          >
            <option value="active">Active (Waiting & Notified)</option>
            <option value="waiting">Waiting</option>
            <option value="notified">Notified</option>
            <option value="promoted">Promoted</option>
            <option value="cancelled">Cancelled</option>
            <option value="all">All</option>
          </select>
        </div>
      </div>

      {/* Waitlist Table */}
      <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <RefreshCw className="h-8 w-8 animate-spin text-gray-400" />
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="py-12 text-center">
            <Bell className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-4 font-semibold text-gray-900 dark:text-white">No waitlist entries</h3>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              {statusFilter === 'active'
                ? 'No guests are currently waiting for availability.'
                : `No entries with status "${statusFilter}".`}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    Position
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    Guest
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    Resource Type
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    Dates
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    Guests
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    Created
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredEntries.map((entry) => (
                  <tr
                    key={entry.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer"
                    onClick={() => handleViewDetails(entry)}
                  >
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className={`relative inline-flex items-center justify-center w-10 h-10 rounded-full font-bold text-lg ${
                          entry.position === 1
                            ? 'bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-lg shadow-amber-200 dark:shadow-amber-900/30'
                            : entry.position <= 3
                            ? 'bg-gradient-to-br from-blue-400 to-blue-600 text-white'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                        }`}>
                          {entry.position === 1 && (
                            <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-gray-800 animate-pulse" />
                          )}
                          #{entry.position}
                        </div>
                        {entry.position === 1 && (
                          <span className="text-xs font-medium text-amber-600 dark:text-amber-400">Next up</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {entry.guestFirstName} {entry.guestLastName}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{entry.guestEmail}</p>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="text-gray-900 dark:text-white">{entry.resourceTypeName}</span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="text-sm">
                        <p className="text-gray-900 dark:text-white">
                          {new Date(entry.checkInDate).toLocaleDateString()}
                        </p>
                        <p className="text-gray-500 dark:text-gray-400">
                          to {new Date(entry.checkOutDate).toLocaleDateString()}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="text-gray-900 dark:text-white">
                        {entry.adults + entry.children}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${statusColors[entry.status]}`}>
                        {statusLabels[entry.status]}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {new Date(entry.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-right">
                      <div className="relative">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActionMenuOpen(actionMenuOpen === entry.id ? null : entry.id);
                          }}
                          className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-600 dark:hover:text-gray-300"
                        >
                          <MoreVertical className="h-5 w-5" />
                        </button>

                        {/* Action Menu */}
                        {actionMenuOpen === entry.id && (
                          <div className="absolute right-0 z-10 mt-2 w-48 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-lg">
                            <div className="py-1">
                              {entry.status === 'waiting' && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleNotify(entry.id);
                                  }}
                                  className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                                >
                                  <Send className="h-4 w-4" />
                                  Send Notification
                                </button>
                              )}
                              {(entry.status === 'waiting' || entry.status === 'notified') && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setConfirmAction({ type: 'promote', entryId: entry.id });
                                    setActionMenuOpen(null);
                                  }}
                                  className="flex w-full items-center gap-2 px-4 py-2 text-sm text-green-700 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20"
                                >
                                  <ArrowUpCircle className="h-4 w-4" />
                                  Promote to Booking
                                </button>
                              )}
                              {(entry.status === 'waiting' || entry.status === 'notified') && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setConfirmAction({ type: 'cancel', entryId: entry.id });
                                    setActionMenuOpen(null);
                                  }}
                                  className="flex w-full items-center gap-2 px-4 py-2 text-sm text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20"
                                >
                                  <XCircle className="h-4 w-4" />
                                  Cancel Request
                                </button>
                              )}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setConfirmAction({ type: 'delete', entryId: entry.id });
                                  setActionMenuOpen(null);
                                }}
                                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                              >
                                <Trash2 className="h-4 w-4" />
                                Delete
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Side Panel */}
      {showDetailPanel && selectedEntry && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="absolute inset-0 bg-black/30" onClick={() => setShowDetailPanel(false)} />
          <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white dark:bg-gray-800 shadow-xl">
            <div className="flex h-full flex-col">
              {/* Panel Header */}
              <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 px-6 py-4">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Waitlist Details</h2>
                <button
                  onClick={() => setShowDetailPanel(false)}
                  className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <XCircle className="h-5 w-5" />
                </button>
              </div>

              {/* Panel Content */}
              <div className="flex-1 overflow-y-auto p-6">
                {/* Queue Position - Prominent Display */}
                <div className="mb-6 flex items-center gap-4">
                  <div className={`relative flex items-center justify-center w-16 h-16 rounded-xl font-bold text-2xl ${
                    selectedEntry.position === 1
                      ? 'bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-lg'
                      : selectedEntry.position <= 3
                      ? 'bg-gradient-to-br from-blue-400 to-blue-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                  }`}>
                    {selectedEntry.position === 1 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white dark:border-gray-800 animate-pulse" />
                    )}
                    #{selectedEntry.position}
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Queue Position</p>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {selectedEntry.position === 1
                        ? 'First in line!'
                        : selectedEntry.position === 2
                        ? 'Second in line'
                        : selectedEntry.position === 3
                        ? 'Third in line'
                        : `${selectedEntry.position}${selectedEntry.position > 10 && selectedEntry.position < 20 ? 'th' : ['st', 'nd', 'rd'][((selectedEntry.position % 10) - 1)] || 'th'} in line`
                      }
                    </p>
                  </div>
                </div>

                {/* Status Badge */}
                <div className="mb-6">
                  <span className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${statusColors[selectedEntry.status]}`}>
                    {statusLabels[selectedEntry.status]}
                  </span>
                </div>

                {/* Guest Info */}
                <div className="mb-6">
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
                    Guest Information
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Users className="h-5 w-5 text-gray-400" />
                      <span className="text-gray-900 dark:text-white">
                        {selectedEntry.guestFirstName} {selectedEntry.guestLastName}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Mail className="h-5 w-5 text-gray-400" />
                      <a href={`mailto:${selectedEntry.guestEmail}`} className="text-green-600 dark:text-green-400 hover:underline">
                        {selectedEntry.guestEmail}
                      </a>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="h-5 w-5 text-gray-400" />
                      <a href={`tel:${selectedEntry.guestPhone}`} className="text-green-600 dark:text-green-400 hover:underline">
                        {selectedEntry.guestPhone}
                      </a>
                    </div>
                  </div>
                </div>

                {/* Booking Request */}
                <div className="mb-6">
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
                    Booking Request
                  </h3>
                  <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-gray-400">Resource Type</span>
                      <span className="font-medium text-gray-900 dark:text-white">{selectedEntry.resourceTypeName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-gray-400">Check-in</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {new Date(selectedEntry.checkInDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-gray-400">Check-out</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {new Date(selectedEntry.checkOutDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-gray-400">Guests</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {selectedEntry.adults} adult{selectedEntry.adults !== 1 ? 's' : ''}
                        {selectedEntry.children > 0 && `, ${selectedEntry.children} child${selectedEntry.children !== 1 ? 'ren' : ''}`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Notes */}
                {selectedEntry.notes && (
                  <div className="mb-6">
                    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
                      Notes
                    </h3>
                    <p className="text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
                      {selectedEntry.notes}
                    </p>
                  </div>
                )}

                {/* Timeline */}
                <div className="mb-6">
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
                    Timeline
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 mt-2 rounded-full bg-gray-400" />
                      <div>
                        <p className="text-sm text-gray-900 dark:text-white">Added to waitlist</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {new Date(selectedEntry.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    {selectedEntry.notifiedAt && (
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 mt-2 rounded-full bg-amber-400" />
                        <div>
                          <p className="text-sm text-gray-900 dark:text-white">Notification sent</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {new Date(selectedEntry.notifiedAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    )}
                    {selectedEntry.promotedAt && (
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 mt-2 rounded-full bg-green-400" />
                        <div>
                          <p className="text-sm text-gray-900 dark:text-white">Promoted to booking</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {new Date(selectedEntry.promotedAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Panel Footer */}
              {(selectedEntry.status === 'waiting' || selectedEntry.status === 'notified') && (
                <div className="border-t border-gray-200 dark:border-gray-700 p-4 space-y-2">
                  {selectedEntry.status === 'waiting' && (
                    <button
                      onClick={() => handleNotify(selectedEntry.id)}
                      className="w-full flex items-center justify-center gap-2 rounded-lg border border-amber-300 bg-amber-50 dark:bg-amber-900/20 px-4 py-2 text-sm font-medium text-amber-700 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/40"
                    >
                      <Send className="h-4 w-4" />
                      Send Notification
                    </button>
                  )}
                  <button
                    onClick={() => handlePromote(selectedEntry.id)}
                    className="w-full flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
                  >
                    <ArrowUpCircle className="h-4 w-4" />
                    Promote to Booking
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-black/30" onClick={() => setConfirmAction(null)} />
          <div className="relative mx-4 w-full max-w-md rounded-xl bg-white dark:bg-gray-800 p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {confirmAction.type === 'promote' && 'Promote to Booking'}
              {confirmAction.type === 'cancel' && 'Cancel Waitlist Request'}
              {confirmAction.type === 'delete' && 'Delete Entry'}
            </h3>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              {confirmAction.type === 'promote' && 'This will mark the guest as promoted and remove them from the active waitlist. You can then create a booking for them manually.'}
              {confirmAction.type === 'cancel' && 'This will cancel the waitlist request. The guest will be notified of the cancellation.'}
              {confirmAction.type === 'delete' && 'This will permanently delete this waitlist entry. This action cannot be undone.'}
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setConfirmAction(null)}
                className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (confirmAction.type === 'promote') handlePromote(confirmAction.entryId);
                  if (confirmAction.type === 'cancel') handleCancel(confirmAction.entryId);
                  if (confirmAction.type === 'delete') handleDelete(confirmAction.entryId);
                }}
                className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium text-white ${
                  confirmAction.type === 'delete'
                    ? 'bg-red-600 hover:bg-red-700'
                    : confirmAction.type === 'cancel'
                    ? 'bg-amber-600 hover:bg-amber-700'
                    : 'bg-green-600 hover:bg-green-700'
                }`}
              >
                {confirmAction.type === 'promote' && 'Promote'}
                {confirmAction.type === 'cancel' && 'Cancel Request'}
                {confirmAction.type === 'delete' && 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Click outside to close action menu */}
      {actionMenuOpen && (
        <div className="fixed inset-0 z-0" onClick={() => setActionMenuOpen(null)} />
      )}
    </div>
  );
}
