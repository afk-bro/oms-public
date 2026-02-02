'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Wrench,
  Plus,
  Search,
  AlertTriangle,
  AlertCircle,
  Clock,
  CheckCircle,
  XCircle,
  User,
  Calendar,
  MapPin,
  Camera,
  ArrowUp,
  ArrowDown,
  Minus,
  Loader2,
  X,
  Ban,
} from 'lucide-react';
import { useCurrentOrganization } from '@/lib/hooks/useCurrentOrganization';
import { getResourcesByOrganization } from '@/lib/data/mock-data';

// Mock staff data
const mockStaff = [
  { id: 'staff-1', name: 'John Smith', role: 'Maintenance Lead' },
  { id: 'staff-2', name: 'Sarah Johnson', role: 'Technician' },
  { id: 'staff-3', name: 'Mike Williams', role: 'Groundskeeper' },
  { id: 'staff-4', name: 'Emily Davis', role: 'Facilities Manager' },
];

// Priority configuration
const priorityConfig = {
  low: { label: 'Low', color: 'bg-blue-100 text-blue-800', icon: ArrowDown },
  medium: { label: 'Medium', color: 'bg-amber-100 text-amber-800', icon: Minus },
  high: { label: 'High', color: 'bg-orange-100 text-orange-800', icon: ArrowUp },
  urgent: { label: 'Urgent', color: 'bg-red-100 text-red-800', icon: AlertTriangle },
};

// Status configuration
const statusConfig = {
  open: { label: 'Open', color: 'bg-gray-100 text-gray-800', icon: AlertCircle },
  in_progress: { label: 'In Progress', color: 'bg-blue-100 text-blue-800', icon: Clock },
  resolved: { label: 'Resolved', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  closed: { label: 'Closed', color: 'bg-gray-200 text-gray-600', icon: XCircle },
};

interface MaintenanceTicket {
  id: string;
  resourceId: string;
  resourceName: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  assignedTo: string | null;
  assignedToName: string | null;
  reportedBy: string;
  reportedAt: string;
  resolvedAt: string | null;
  photos: string[];
  notes: string[];
  hasBlock: boolean;
}

// Initial mock tickets
const getInitialTickets = (resources: { id: string; name: string }[]): MaintenanceTicket[] => {
  const storedTickets = typeof window !== 'undefined' ? localStorage.getItem('oms-maintenance-tickets') : null;
  if (storedTickets) {
    try {
      return JSON.parse(storedTickets);
    } catch {
      // Fall through to defaults
    }
  }

  // Default tickets
  return [
    {
      id: 'ticket-1',
      resourceId: resources[0]?.id || 'resource-1',
      resourceName: resources[0]?.name || 'Campsite A1',
      title: 'Broken water faucet',
      description: 'The water faucet at the campsite is leaking and needs repair.',
      priority: 'high',
      status: 'open',
      assignedTo: null,
      assignedToName: null,
      reportedBy: 'Admin User',
      reportedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      resolvedAt: null,
      photos: [],
      notes: ['Reported by guest during check-in'],
      hasBlock: false,
    },
    {
      id: 'ticket-2',
      resourceId: resources[1]?.id || 'resource-2',
      resourceName: resources[1]?.name || 'Cabin B2',
      title: 'AC unit not cooling',
      description: 'The air conditioning unit is running but not producing cold air.',
      priority: 'urgent',
      status: 'in_progress',
      assignedTo: 'staff-2',
      assignedToName: 'Sarah Johnson',
      reportedBy: 'Admin User',
      reportedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      resolvedAt: null,
      photos: [],
      notes: ['Checked refrigerant levels - low', 'Ordered replacement parts'],
      hasBlock: true,
    },
    {
      id: 'ticket-3',
      resourceId: resources[2]?.id || 'resource-3',
      resourceName: resources[2]?.name || 'RV Site C3',
      title: 'Power outlet issue',
      description: 'The 50-amp power outlet is not working properly.',
      priority: 'medium',
      status: 'resolved',
      assignedTo: 'staff-1',
      assignedToName: 'John Smith',
      reportedBy: 'Admin User',
      reportedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      resolvedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      photos: [],
      notes: ['Replaced circuit breaker', 'Tested all outlets - working'],
      hasBlock: false,
    },
  ];
};

export default function MaintenancePage() {
  const currentOrg = useCurrentOrganization();

  // Get organization-specific resources
  const orgResources = useMemo(() =>
    getResourcesByOrganization(currentOrg.id).map(r => ({
      id: r.id,
      name: r.name,
      typeId: r.typeId,
      typeName: r.typeName,
    })),
    [currentOrg.id]
  );

  // State
  const [tickets, setTickets] = useState<MaintenanceTicket[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<MaintenanceTicket | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // New ticket form state
  const [newTicket, setNewTicket] = useState({
    resourceId: '',
    title: '',
    description: '',
    priority: 'medium' as 'low' | 'medium' | 'high' | 'urgent',
    photos: [] as string[],
  });

  // Initialize tickets
  useEffect(() => {
    const initialTickets = getInitialTickets(orgResources);
    setTickets(initialTickets);
  }, [orgResources]);

  // Save tickets to localStorage
  useEffect(() => {
    if (tickets.length > 0) {
      localStorage.setItem('oms-maintenance-tickets', JSON.stringify(tickets));
    }
  }, [tickets]);

  // Filter tickets
  const filteredTickets = useMemo(() => {
    return tickets.filter(ticket => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
          ticket.title.toLowerCase().includes(query) ||
          ticket.description.toLowerCase().includes(query) ||
          ticket.resourceName.toLowerCase().includes(query) ||
          ticket.id.toLowerCase().includes(query);
        if (!matchesSearch) return false;
      }

      // Status filter
      if (statusFilter !== 'all' && ticket.status !== statusFilter) {
        return false;
      }

      // Priority filter
      if (priorityFilter !== 'all' && ticket.priority !== priorityFilter) {
        return false;
      }

      return true;
    });
  }, [tickets, searchQuery, statusFilter, priorityFilter]);

  // Stats
  const stats = useMemo(() => {
    return {
      open: tickets.filter(t => t.status === 'open').length,
      inProgress: tickets.filter(t => t.status === 'in_progress').length,
      resolved: tickets.filter(t => t.status === 'resolved').length,
      urgent: tickets.filter(t => t.priority === 'urgent' && t.status !== 'resolved' && t.status !== 'closed').length,
    };
  }, [tickets]);

  // Create new ticket
  const handleCreateTicket = () => {
    if (!newTicket.resourceId || !newTicket.title) return;

    setIsLoading(true);

    const resource = orgResources.find(r => r.id === newTicket.resourceId);
    const ticket: MaintenanceTicket = {
      id: `ticket-${Date.now()}`,
      resourceId: newTicket.resourceId,
      resourceName: resource?.name || 'Unknown Resource',
      title: newTicket.title,
      description: newTicket.description,
      priority: newTicket.priority,
      status: 'open',
      assignedTo: null,
      assignedToName: null,
      reportedBy: 'Admin User',
      reportedAt: new Date().toISOString(),
      resolvedAt: null,
      photos: newTicket.photos,
      notes: [],
      hasBlock: newTicket.priority === 'urgent', // Auto-create block for urgent tickets
    };

    setTimeout(() => {
      setTickets(prev => [ticket, ...prev]);
      setNewTicket({
        resourceId: '',
        title: '',
        description: '',
        priority: 'medium',
        photos: [],
      });
      setShowCreateModal(false);
      setIsLoading(false);
    }, 500);
  };

  // Update ticket status
  const handleStatusChange = (ticketId: string, newStatus: MaintenanceTicket['status']) => {
    setTickets(prev =>
      prev.map(ticket => {
        if (ticket.id !== ticketId) return ticket;
        return {
          ...ticket,
          status: newStatus,
          resolvedAt: newStatus === 'resolved' ? new Date().toISOString() : ticket.resolvedAt,
        };
      })
    );
  };

  // Assign ticket
  const handleAssign = (ticketId: string, staffId: string) => {
    const staff = mockStaff.find(s => s.id === staffId);
    setTickets(prev =>
      prev.map(ticket => {
        if (ticket.id !== ticketId) return ticket;
        return {
          ...ticket,
          assignedTo: staffId,
          assignedToName: staff?.name || null,
          status: ticket.status === 'open' ? 'in_progress' : ticket.status,
        };
      })
    );
  };

  // Add note to ticket
  const handleAddNote = (ticketId: string, note: string) => {
    if (!note.trim()) return;
    setTickets(prev =>
      prev.map(ticket => {
        if (ticket.id !== ticketId) return ticket;
        return {
          ...ticket,
          notes: [...ticket.notes, `${new Date().toLocaleString()}: ${note}`],
        };
      })
    );
  };

  // View ticket detail
  const handleViewTicket = (ticket: MaintenanceTicket) => {
    setSelectedTicket(ticket);
    setShowDetailModal(true);
  };

  // Format date
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Maintenance Tickets
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Track and manage maintenance issues across resources
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0a3d2e] dark:bg-[#c8a75a] dark:text-gray-900 dark:hover:bg-[#d4b86a]"
        >
          <Plus className="h-4 w-4" />
          New Ticket
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-700">
              <AlertCircle className="h-5 w-5 text-gray-600 dark:text-gray-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.open}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Open</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
              <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.inProgress}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">In Progress</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
              <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.resolved}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Resolved</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/30">
              <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.urgent}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Urgent</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search tickets..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm placeholder:text-gray-400 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-500 dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
          />
        </div>

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
        >
          <option value="all">All Status</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>

        {/* Priority Filter */}
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
        >
          <option value="all">All Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>
      </div>

      {/* Tickets List */}
      <div className="space-y-4">
        {filteredTickets.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-12 text-center dark:border-gray-700 dark:bg-gray-800">
            <Wrench className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-white">
              No tickets found
            </h3>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              {searchQuery || statusFilter !== 'all' || priorityFilter !== 'all'
                ? 'Try adjusting your filters'
                : 'Create a new maintenance ticket to get started'}
            </p>
          </div>
        ) : (
          filteredTickets.map((ticket) => {
            const priority = priorityConfig[ticket.priority];
            const status = statusConfig[ticket.status];
            const PriorityIcon = priority.icon;
            const StatusIcon = status.icon;

            return (
              <div
                key={ticket.id}
                onClick={() => handleViewTicket(ticket)}
                className="cursor-pointer rounded-xl border border-gray-200 bg-white p-4 transition-all hover:border-gray-300 hover:shadow-md dark:border-gray-700 dark:bg-gray-800 dark:hover:border-gray-600"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex-1">
                    <div className="flex items-start gap-3">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${priority.color}`}>
                        <PriorityIcon className="h-4 w-4" />
                      </div>
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-medium text-gray-900 dark:text-white">
                            {ticket.title}
                          </h3>
                          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${status.color}`}>
                            <StatusIcon className="h-3 w-3" />
                            {status.label}
                          </span>
                          {ticket.hasBlock && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">
                              <Ban className="h-3 w-3" />
                              Blocked
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
                          {ticket.description}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            {ticket.resourceName}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            {formatDate(ticket.reportedAt)}
                          </span>
                          {ticket.assignedToName && (
                            <span className="flex items-center gap-1">
                              <User className="h-3.5 w-3.5" />
                              {ticket.assignedToName}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${priority.color}`}>
                      <PriorityIcon className="h-3 w-3" />
                      {priority.label}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create Ticket Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-xl dark:bg-gray-800">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                New Maintenance Ticket
              </h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-6">
              {/* Resource Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Resource *
                </label>
                <select
                  value={newTicket.resourceId}
                  onChange={(e) => setNewTicket(prev => ({ ...prev, resourceId: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
                >
                  <option value="">Select a resource</option>
                  {orgResources.map(resource => (
                    <option key={resource.id} value={resource.id}>
                      {resource.name} ({resource.typeName})
                    </option>
                  ))}
                </select>
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Issue Title *
                </label>
                <input
                  type="text"
                  value={newTicket.title}
                  onChange={(e) => setNewTicket(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Brief description of the issue"
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Description
                </label>
                <textarea
                  value={newTicket.description}
                  onChange={(e) => setNewTicket(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Detailed description of the issue..."
                  rows={3}
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
                />
              </div>

              {/* Priority */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Priority *
                </label>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {(['low', 'medium', 'high', 'urgent'] as const).map(priority => {
                    const config = priorityConfig[priority];
                    const Icon = config.icon;
                    return (
                      <button
                        key={priority}
                        type="button"
                        onClick={() => setNewTicket(prev => ({ ...prev, priority }))}
                        className={`flex flex-col items-center gap-1 rounded-lg border-2 p-2 transition-colors ${
                          newTicket.priority === priority
                            ? 'border-[#06251c] bg-[#06251c]/5 dark:border-[#c8a75a] dark:bg-[#c8a75a]/10'
                            : 'border-gray-200 hover:border-gray-300 dark:border-gray-600 dark:hover:border-gray-500'
                        }`}
                      >
                        <Icon className={`h-4 w-4 ${newTicket.priority === priority ? 'text-[#06251c] dark:text-[#c8a75a]' : 'text-gray-500'}`} />
                        <span className={`text-xs font-medium ${newTicket.priority === priority ? 'text-[#06251c] dark:text-[#c8a75a]' : 'text-gray-600 dark:text-gray-400'}`}>
                          {config.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {newTicket.priority === 'urgent' && (
                  <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                    Urgent tickets will automatically create a block on the resource
                  </p>
                )}
              </div>

              {/* Photo Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Photos (optional)
                </label>
                <div className="mt-2 flex items-center justify-center rounded-lg border-2 border-dashed border-gray-200 p-6 dark:border-gray-600">
                  <div className="text-center">
                    <Camera className="mx-auto h-8 w-8 text-gray-400" />
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                      Click to upload or drag and drop
                    </p>
                    <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                      PNG, JPG up to 10MB
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4 dark:border-gray-700">
              <button
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateTicket}
                disabled={!newTicket.resourceId || !newTicket.title || isLoading}
                className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0a3d2e] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#c8a75a] dark:text-gray-900 dark:hover:bg-[#d4b86a]"
              >
                {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                Create Ticket
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ticket Detail Modal */}
      {showDetailModal && selectedTicket && (
        <TicketDetailModal
          ticket={selectedTicket}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedTicket(null);
          }}
          onStatusChange={(status) => handleStatusChange(selectedTicket.id, status)}
          onAssign={(staffId) => handleAssign(selectedTicket.id, staffId)}
          onAddNote={(note) => handleAddNote(selectedTicket.id, note)}
          staff={mockStaff}
        />
      )}
    </div>
  );
}

// Ticket Detail Modal Component
function TicketDetailModal({
  ticket,
  onClose,
  onStatusChange,
  onAssign,
  onAddNote,
  staff,
}: {
  ticket: MaintenanceTicket;
  onClose: () => void;
  onStatusChange: (status: MaintenanceTicket['status']) => void;
  onAssign: (staffId: string) => void;
  onAddNote: (note: string) => void;
  staff: typeof mockStaff;
}) {
  const [newNote, setNewNote] = useState('');
  const priority = priorityConfig[ticket.priority];
  const status = statusConfig[ticket.status];
  const PriorityIcon = priority.icon;
  const StatusIcon = status.icon;

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl dark:bg-gray-800">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4 dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${priority.color}`}>
              <PriorityIcon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {ticket.title}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {ticket.id}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Status and Priority Badges */}
          <div className="flex flex-wrap gap-2">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium ${status.color}`}>
              <StatusIcon className="h-4 w-4" />
              {status.label}
            </span>
            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium ${priority.color}`}>
              <PriorityIcon className="h-4 w-4" />
              {priority.label} Priority
            </span>
            {ticket.hasBlock && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-3 py-1 text-sm font-medium text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">
                <Ban className="h-4 w-4" />
                Resource Blocked
              </span>
            )}
          </div>

          {/* Details */}
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Resource</h3>
              <p className="mt-1 flex items-center gap-2 text-gray-900 dark:text-white">
                <MapPin className="h-4 w-4 text-gray-400" />
                {ticket.resourceName}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Description</h3>
              <p className="mt-1 text-gray-900 dark:text-white">
                {ticket.description || 'No description provided'}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Reported By</h3>
                <p className="mt-1 text-gray-900 dark:text-white">{ticket.reportedBy}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Reported At</h3>
                <p className="mt-1 text-gray-900 dark:text-white">{formatDate(ticket.reportedAt)}</p>
              </div>
            </div>
            {ticket.resolvedAt && (
              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Resolved At</h3>
                <p className="mt-1 text-gray-900 dark:text-white">{formatDate(ticket.resolvedAt)}</p>
              </div>
            )}
          </div>

          {/* Assignment */}
          <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Assign To</h3>
            <select
              value={ticket.assignedTo || ''}
              onChange={(e) => onAssign(e.target.value)}
              className="mt-2 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
            >
              <option value="">Unassigned</option>
              {staff.map(s => (
                <option key={s.id} value={s.id}>
                  {s.name} - {s.role}
                </option>
              ))}
            </select>
          </div>

          {/* Status Change */}
          <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Update Status</h3>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(['open', 'in_progress', 'resolved', 'closed'] as const).map(statusKey => {
                const config = statusConfig[statusKey];
                const Icon = config.icon;
                const isActive = ticket.status === statusKey;
                return (
                  <button
                    key={statusKey}
                    onClick={() => onStatusChange(statusKey)}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border-2 px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'border-[#06251c] bg-[#06251c]/5 text-[#06251c] dark:border-[#c8a75a] dark:bg-[#c8a75a]/10 dark:text-[#c8a75a]'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300 dark:border-gray-600 dark:text-gray-400 dark:hover:border-gray-500'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {config.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notes */}
          <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Notes</h3>
            {ticket.notes.length > 0 ? (
              <div className="space-y-2 mb-4">
                {ticket.notes.map((note, index) => (
                  <div key={index} className="rounded-lg bg-gray-50 p-3 text-sm text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                    {note}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">No notes yet</p>
            )}
            <div className="flex gap-2">
              <input
                type="text"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Add a note..."
                className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newNote.trim()) {
                    onAddNote(newNote.trim());
                    setNewNote('');
                  }
                }}
              />
              <button
                onClick={() => {
                  if (newNote.trim()) {
                    onAddNote(newNote.trim());
                    setNewNote('');
                  }
                }}
                className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
              >
                Add
              </button>
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 flex justify-end border-t border-gray-200 bg-white px-6 py-4 dark:border-gray-700 dark:bg-gray-800">
          <button
            onClick={onClose}
            className="rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] dark:bg-[#c8a75a] dark:text-gray-900 dark:hover:bg-[#d4b86a]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
