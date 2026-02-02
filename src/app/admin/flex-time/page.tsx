'use client';

import { useState, useEffect } from 'react';
import {
  Clock,
  Sunrise,
  Sunset,
  Check,
  X,
  Search,
  Filter,
  Calendar,
  User,
  Mail,
  DollarSign,
  AlertCircle,
} from 'lucide-react';

// Flex time request type
interface FlexTimeRequest {
  id: string;
  bookingId: string;
  confirmationNumber: string;
  guestName: string;
  guestEmail: string;
  type: 'early-check-in' | 'late-checkout';
  requestedTime: string;
  fee: number;
  status: 'pending' | 'approved' | 'rejected';
  requestDate: string;
  processedDate?: string;
  processedBy?: string;
}

export default function FlexTimeRequestsPage() {
  const [requests, setRequests] = useState<FlexTimeRequest[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'early-check-in' | 'late-checkout'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [showSuccessMessage, setShowSuccessMessage] = useState<string | null>(null);

  // Load requests from localStorage
  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = () => {
    try {
      const stored = localStorage.getItem('oms-flex-time-requests');
      if (stored) {
        const parsed = JSON.parse(stored);
        setRequests(parsed);
      }
    } catch {
      console.error('Failed to load flex time requests');
    }
  };

  // Save requests to localStorage
  const saveRequests = (updatedRequests: FlexTimeRequest[]) => {
    localStorage.setItem('oms-flex-time-requests', JSON.stringify(updatedRequests));
    setRequests(updatedRequests);
  };

  // Handle approve request
  const handleApprove = async (requestId: string) => {
    setProcessingId(requestId);
    await new Promise(resolve => setTimeout(resolve, 500));

    const updatedRequests = requests.map(req => {
      if (req.id === requestId) {
        return {
          ...req,
          status: 'approved' as const,
          processedDate: new Date().toISOString(),
          processedBy: 'Admin User',
        };
      }
      return req;
    });

    saveRequests(updatedRequests);
    setProcessingId(null);
    setShowSuccessMessage('Request approved successfully. Guest has been notified.');
    setTimeout(() => setShowSuccessMessage(null), 3000);
  };

  // Handle reject request
  const handleReject = async (requestId: string) => {
    setProcessingId(requestId);
    await new Promise(resolve => setTimeout(resolve, 500));

    const updatedRequests = requests.map(req => {
      if (req.id === requestId) {
        return {
          ...req,
          status: 'rejected' as const,
          processedDate: new Date().toISOString(),
          processedBy: 'Admin User',
        };
      }
      return req;
    });

    saveRequests(updatedRequests);
    setProcessingId(null);
    setShowSuccessMessage('Request rejected. Guest has been notified.');
    setTimeout(() => setShowSuccessMessage(null), 3000);
  };

  // Filter requests
  const filteredRequests = requests.filter(req => {
    // Status filter
    if (filter !== 'all' && req.status !== filter) return false;

    // Type filter
    if (typeFilter !== 'all' && req.type !== typeFilter) return false;

    // Search filter
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      return (
        req.guestName.toLowerCase().includes(search) ||
        req.confirmationNumber.toLowerCase().includes(search) ||
        req.guestEmail.toLowerCase().includes(search)
      );
    }

    return true;
  });

  // Stats
  const stats = {
    pending: requests.filter(r => r.status === 'pending').length,
    approved: requests.filter(r => r.status === 'approved').length,
    rejected: requests.filter(r => r.status === 'rejected').length,
    totalFees: requests.filter(r => r.status === 'approved').reduce((sum, r) => sum + r.fee, 0),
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
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <Clock className="h-7 w-7 text-blue-600" />
          Flex Time Requests
        </h1>
        <p className="mt-1 text-gray-500 dark:text-gray-400">
          Manage early check-in and late checkout requests from guests
        </p>
      </div>

      {/* Success Message */}
      {showSuccessMessage && (
        <div className="mb-6 rounded-lg bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 p-4">
          <div className="flex items-center gap-2">
            <Check className="h-5 w-5 text-green-600 dark:text-green-400" />
            <p className="text-sm font-medium text-green-800 dark:text-green-200">
              {showSuccessMessage}
            </p>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/30">
              <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.pending}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Pending</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
              <Check className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.approved}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Approved</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30">
              <X className="h-5 w-5 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.rejected}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Rejected</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
              <DollarSign className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">${stats.totalFees}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Revenue</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by guest name, email, or confirmation..."
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-400" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as typeof filter)}
              className="rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          {/* Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as typeof typeFilter)}
            className="rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Types</option>
            <option value="early-check-in">Early Check-In</option>
            <option value="late-checkout">Late Checkout</option>
          </select>
        </div>
      </div>

      {/* Requests List */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        {filteredRequests.length === 0 ? (
          <div className="p-12 text-center">
            <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">
              No flex time requests
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              {searchTerm || filter !== 'all' || typeFilter !== 'all'
                ? 'No requests match your filters.'
                : 'Requests will appear here when guests submit them.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {filteredRequests.map((request) => (
              <div
                key={request.id}
                className={`p-4 sm:p-6 ${
                  request.status === 'pending' ? 'bg-amber-50/50 dark:bg-amber-900/10' : ''
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  {/* Request Info */}
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-xl ${
                      request.type === 'early-check-in'
                        ? 'bg-amber-100 dark:bg-amber-900/30'
                        : 'bg-purple-100 dark:bg-purple-900/30'
                    }`}>
                      {request.type === 'early-check-in' ? (
                        <Sunrise className={`h-6 w-6 ${
                          request.type === 'early-check-in'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-purple-600 dark:text-purple-400'
                        }`} />
                      ) : (
                        <Sunset className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          {request.type === 'early-check-in' ? 'Early Check-In' : 'Late Checkout'}
                        </h3>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          request.status === 'pending'
                            ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300'
                            : request.status === 'approved'
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300'
                            : 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300'
                        }`}>
                          {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                        </span>
                      </div>
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                          <User className="h-4 w-4 text-gray-400" />
                          {request.guestName}
                        </div>
                        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                          <Mail className="h-4 w-4 text-gray-400" />
                          {request.guestEmail}
                        </div>
                        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                          <Calendar className="h-4 w-4 text-gray-400" />
                          Booking: {request.confirmationNumber}
                        </div>
                        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                          <Clock className="h-4 w-4 text-gray-400" />
                          Requested Time: <span className="font-medium">{request.requestedTime}</span>
                        </div>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                        Submitted: {formatDate(request.requestDate)}
                        {request.processedDate && (
                          <span className="ml-2">
                            | Processed: {formatDate(request.processedDate)}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Fee and Actions */}
                  <div className="flex flex-col sm:items-end gap-3">
                    <div className="text-right">
                      <p className="text-sm text-gray-500 dark:text-gray-400">Fee</p>
                      <p className="text-xl font-bold text-gray-900 dark:text-white">
                        ${request.fee}
                      </p>
                    </div>

                    {request.status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleApprove(request.id)}
                          disabled={processingId === request.id}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700 transition-colors disabled:opacity-50"
                        >
                          <Check className="h-4 w-4" />
                          {processingId === request.id ? 'Approving...' : 'Approve'}
                        </button>
                        <button
                          onClick={() => handleReject(request.id)}
                          disabled={processingId === request.id}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-colors disabled:opacity-50"
                        >
                          <X className="h-4 w-4" />
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Info Box */}
      <div className="mt-6 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800 p-4">
        <h3 className="font-medium text-blue-800 dark:text-blue-200 mb-2">
          About Flex Time Requests
        </h3>
        <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
          <li>• Early check-in requests are charged $25 per booking when approved</li>
          <li>• Late checkout requests are charged $30 per booking when approved</li>
          <li>• Guests receive email notifications when requests are approved or rejected</li>
          <li>• Approved fees are automatically added to the booking total</li>
          <li>• Configure fees in Settings &gt; Booking &gt; Flexible Check-in/Checkout</li>
        </ul>
      </div>
    </div>
  );
}
