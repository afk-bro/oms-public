'use client';

import { useState, useEffect } from 'react';
import {
  Edit3,
  Calendar,
  Home,
  UserPlus,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  MessageSquare,
} from 'lucide-react';
import {
  ModificationRequest,
  getAllModificationRequests,
  approveModificationRequest,
  denyModificationRequest,
  formatModificationType,
  getModificationRequestStats,
} from '@/lib/data/modification-request-store';

export default function ModificationRequestsPage() {
  const [requests, setRequests] = useState<ModificationRequest[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<ModificationRequest[]>([]);
  const [stats, setStats] = useState<ReturnType<typeof getModificationRequestStats> | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'denied'>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'dates' | 'resource' | 'guests' | 'extras'>('all');
  const [expandedRequest, setExpandedRequest] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [adminNotes, setAdminNotes] = useState<Record<string, string>>({});

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterRequests();
  }, [requests, searchQuery, statusFilter, typeFilter]);

  const loadData = () => {
    const allRequests = getAllModificationRequests();
    setRequests(allRequests);
    setStats(getModificationRequestStats());
  };

  const filterRequests = () => {
    let filtered = [...requests];

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(r => r.status === statusFilter);
    }

    // Type filter
    if (typeFilter !== 'all') {
      filtered = filtered.filter(r => r.type === typeFilter);
    }

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(r =>
        r.guestName.toLowerCase().includes(query) ||
        r.confirmationNumber.toLowerCase().includes(query) ||
        r.guestEmail.toLowerCase().includes(query)
      );
    }

    // Sort by date (newest first)
    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    setFilteredRequests(filtered);
  };

  const handleApprove = (id: string) => {
    setProcessingId(id);
    setTimeout(() => {
      approveModificationRequest(id, 'admin@example.com', adminNotes[id]);
      loadData();
      setProcessingId(null);
      setExpandedRequest(null);
    }, 500);
  };

  const handleDeny = (id: string) => {
    setProcessingId(id);
    setTimeout(() => {
      denyModificationRequest(id, 'admin@example.com', adminNotes[id]);
      loadData();
      setProcessingId(null);
      setExpandedRequest(null);
    }, 500);
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, { bg: string; text: string; icon: React.ReactNode }> = {
      pending: { bg: 'bg-amber-100', text: 'text-amber-700', icon: <Clock className="h-3.5 w-3.5" /> },
      approved: { bg: 'bg-green-100', text: 'text-green-700', icon: <CheckCircle className="h-3.5 w-3.5" /> },
      denied: { bg: 'bg-red-100', text: 'text-red-700', icon: <XCircle className="h-3.5 w-3.5" /> },
    };
    const style = styles[status] ?? styles.pending;
    return (
      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${style?.bg ?? ''} ${style?.text ?? ''}`}>
        {style?.icon}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'dates':
        return <Calendar className="h-4 w-4 text-blue-600" />;
      case 'resource':
        return <Home className="h-4 w-4 text-purple-600" />;
      case 'guests':
        return <UserPlus className="h-4 w-4 text-green-600" />;
      default:
        return <FileText className="h-4 w-4 text-gray-600" />;
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-gray-900">Modification Requests</h1>
          <p className="mt-1 text-sm text-gray-600">
            Review and process guest booking modification requests
          </p>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-gray-100 p-2">
                <Edit3 className="h-5 w-5 text-gray-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                <p className="text-sm text-gray-500">Total Requests</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-amber-100 p-2">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-amber-700">{stats.pending}</p>
                <p className="text-sm text-amber-600">Pending Review</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-green-200 bg-green-50 p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-100 p-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-green-700">{stats.approved}</p>
                <p className="text-sm text-green-600">Approved</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-100 p-2">
                <CheckCircle className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.approvalRate}%</p>
                <p className="text-sm text-gray-500">Approval Rate</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by guest name, email, or confirmation #..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm focus:border-forest-600 focus:outline-none focus:ring-1 focus:ring-forest-600"
          />
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-forest-600 focus:outline-none focus:ring-1 focus:ring-forest-600"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="denied">Denied</option>
            </select>
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as typeof typeFilter)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-forest-600 focus:outline-none focus:ring-1 focus:ring-forest-600"
          >
            <option value="all">All Types</option>
            <option value="dates">Date Changes</option>
            <option value="resource">Resource Changes</option>
            <option value="guests">Guest Changes</option>
            <option value="extras">Extras Changes</option>
          </select>
        </div>
      </div>

      {/* Requests List */}
      <div className="space-y-4">
        {filteredRequests.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
            <Edit3 className="mx-auto h-12 w-12 text-gray-400" />
            <p className="mt-4 font-medium text-gray-900">No modification requests found</p>
            <p className="mt-1 text-sm text-gray-600">
              {statusFilter !== 'all' || typeFilter !== 'all' || searchQuery
                ? 'Try adjusting your filters'
                : 'Modification requests from guests will appear here'}
            </p>
          </div>
        ) : (
          filteredRequests.map((request) => (
            <div
              key={request.id}
              className="rounded-xl border border-gray-200 bg-white overflow-hidden"
            >
              {/* Request Header */}
              <button
                onClick={() => setExpandedRequest(expandedRequest === request.id ? null : request.id)}
                className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className={`rounded-lg p-2 ${
                    request.type === 'dates' ? 'bg-blue-100' :
                    request.type === 'resource' ? 'bg-purple-100' :
                    request.type === 'guests' ? 'bg-green-100' : 'bg-gray-100'
                  }`}>
                    {getTypeIcon(request.type)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900">{request.guestName}</p>
                      {getStatusBadge(request.status)}
                    </div>
                    <p className="text-sm text-gray-500">
                      {formatModificationType(request.type)} • #{request.confirmationNumber}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right hidden sm:block">
                    <p className="text-sm text-gray-500">{formatDate(request.createdAt)}</p>
                  </div>
                  {expandedRequest === request.id ? (
                    <ChevronUp className="h-5 w-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-gray-400" />
                  )}
                </div>
              </button>

              {/* Expanded Details */}
              {expandedRequest === request.id && (
                <div className="border-t border-gray-200 p-4 bg-gray-50">
                  <div className="grid gap-4 sm:grid-cols-2">
                    {/* Current vs Requested */}
                    <div className="space-y-3">
                      <div className="rounded-lg border border-gray-200 bg-white p-3">
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Current</p>
                        <p className="mt-1 text-sm font-medium text-gray-900">{request.currentValue}</p>
                      </div>
                      <div className="flex justify-center">
                        <div className="rounded-full bg-gray-200 p-1">
                          <ChevronDown className="h-4 w-4 text-gray-500" />
                        </div>
                      </div>
                      <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
                        <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">Requested</p>
                        <p className="mt-1 text-sm font-medium text-blue-900">{request.requestedValue}</p>
                      </div>
                    </div>

                    {/* Guest Info & Reason */}
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Guest Contact</p>
                        <p className="mt-1 text-sm text-gray-900">{request.guestEmail}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Reason for Change</p>
                        <p className="mt-1 text-sm text-gray-700 bg-white rounded-lg border border-gray-200 p-3">
                          {request.reason}
                        </p>
                      </div>
                      {request.pricingImpact && (
                        <div>
                          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Pricing Impact</p>
                          <div className="mt-1 flex items-center gap-2 text-sm">
                            <span className="text-gray-500">${request.pricingImpact.originalAmount.toFixed(2)}</span>
                            <span className="text-gray-400">→</span>
                            <span className={request.pricingImpact.difference > 0 ? 'text-green-600 font-medium' : request.pricingImpact.difference < 0 ? 'text-red-600 font-medium' : 'text-gray-900'}>
                              ${request.pricingImpact.newAmount.toFixed(2)}
                            </span>
                            {request.pricingImpact.difference !== 0 && (
                              <span className={`text-xs ${request.pricingImpact.difference > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                ({request.pricingImpact.difference > 0 ? '+' : ''}${request.pricingImpact.difference.toFixed(2)})
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Admin Actions */}
                  {request.status === 'pending' && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <div className="mb-3">
                        <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                          Admin Notes (optional)
                        </label>
                        <textarea
                          value={adminNotes[request.id] || ''}
                          onChange={(e) => setAdminNotes({ ...adminNotes, [request.id]: e.target.value })}
                          placeholder="Add notes for the guest..."
                          rows={2}
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-forest-600 focus:outline-none focus:ring-1 focus:ring-forest-600"
                        />
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleApprove(request.id)}
                          disabled={processingId === request.id}
                          className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 transition-colors disabled:opacity-50"
                        >
                          <CheckCircle className="h-4 w-4" />
                          {processingId === request.id ? 'Processing...' : 'Approve'}
                        </button>
                        <button
                          onClick={() => handleDeny(request.id)}
                          disabled={processingId === request.id}
                          className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 transition-colors disabled:opacity-50"
                        >
                          <XCircle className="h-4 w-4" />
                          {processingId === request.id ? 'Processing...' : 'Deny'}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Processed Info */}
                  {request.status !== 'pending' && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <div className="flex items-start gap-3 text-sm">
                        <MessageSquare className="h-4 w-4 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-gray-500">
                            {request.status === 'approved' ? 'Approved' : 'Denied'} by {request.processedBy || 'Admin'}
                            {request.processedAt && ` on ${formatDate(request.processedAt)}`}
                          </p>
                          {request.adminNotes && (
                            <p className="mt-1 text-gray-700">&ldquo;{request.adminNotes}&rdquo;</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
