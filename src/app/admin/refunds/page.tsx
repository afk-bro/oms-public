'use client';

import { useState } from 'react';
import {
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  User,
  Calendar,
  FileText,
  ChevronDown,
  ChevronUp,
  Settings,
  Search,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import {
  getRefundRequests,
  getRefundSettings,
  saveRefundSettings,
  getRefundStats,
  approveRefundRequest,
  rejectRefundRequest,
  processRefund,
  formatRefundStatus,
  getRefundStatusColor,
  type RefundRequest,
  type RefundSettings,
} from '@/lib/data/refund-approval-store';

export default function RefundApprovalsPage() {
  const [requests, setRequests] = useState<RefundRequest[]>(getRefundRequests());
  const [settings, setSettings] = useState<RefundSettings>(getRefundSettings());
  const [stats, setStats] = useState(getRefundStats());
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [expandedRequest, setExpandedRequest] = useState<string | null>(null);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<RefundRequest | null>(null);
  const [reviewAction, setReviewAction] = useState<'approve' | 'reject'>('approve');
  const [reviewNotes, setReviewNotes] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Current user (mock)
  const currentUser = {
    id: 'user-1',
    name: 'Admin User',
    email: 'admin@example.com',
  };

  const refreshData = () => {
    setRequests(getRefundRequests());
    setStats(getRefundStats());
  };

  const filteredRequests = requests.filter(request => {
    // Tab filter
    if (activeTab === 'pending' && request.status !== 'pending') return false;
    if (activeTab === 'approved' && request.status !== 'approved' && request.status !== 'processed') return false;
    if (activeTab === 'rejected' && request.status !== 'rejected') return false;

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        request.guestName.toLowerCase().includes(query) ||
        request.confirmationNumber.toLowerCase().includes(query) ||
        request.guestEmail.toLowerCase().includes(query)
      );
    }

    return true;
  });

  const handleReview = (request: RefundRequest, action: 'approve' | 'reject') => {
    setSelectedRequest(request);
    setReviewAction(action);
    setReviewNotes('');
    setShowReviewModal(true);
  };

  const submitReview = () => {
    if (!selectedRequest || !reviewNotes.trim()) return;

    if (reviewAction === 'approve') {
      approveRefundRequest(selectedRequest.id, currentUser, reviewNotes);
    } else {
      rejectRefundRequest(selectedRequest.id, currentUser, reviewNotes);
    }

    setShowReviewModal(false);
    setSelectedRequest(null);
    setReviewNotes('');
    refreshData();
  };

  const handleProcessRefund = (id: string) => {
    processRefund(id);
    refreshData();
  };

  const handleSaveSettings = () => {
    saveRefundSettings(settings);
    setShowSettingsModal(false);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl flex items-center gap-2">
            <RefreshCw className="h-8 w-8 text-blue-600" />
            Refund Approvals
          </h1>
          <p className="mt-1 text-gray-600">
            Review and approve refund requests above ${settings.approvalThreshold}
          </p>
        </div>
        <button
          onClick={() => setShowSettingsModal(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <Settings className="h-4 w-4" />
          Refund Policies
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-lg bg-amber-100">
              <Clock className="h-5 w-5 text-amber-600" />
            </div>
            {stats.pending > 0 && (
              <span className="px-2 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-medium">
                Action Required
              </span>
            )}
          </div>
          <p className="mt-4 text-2xl font-bold text-gray-900">{stats.pending}</p>
          <p className="text-sm text-gray-500">Pending Approval</p>
          <p className="text-xs text-gray-400 mt-1">${stats.pendingAmount.toFixed(2)} total</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-lg bg-green-100">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
          </div>
          <p className="mt-4 text-2xl font-bold text-gray-900">{stats.processed}</p>
          <p className="text-sm text-gray-500">Processed Refunds</p>
          <p className="text-xs text-gray-400 mt-1">${stats.totalRefundedAmount.toFixed(2)} total</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-lg bg-blue-100">
              <DollarSign className="h-5 w-5 text-blue-600" />
            </div>
          </div>
          <p className="mt-4 text-2xl font-bold text-gray-900">${stats.avgRefundAmount.toFixed(0)}</p>
          <p className="text-sm text-gray-500">Average Refund</p>
          <p className="text-xs text-gray-400 mt-1">Per processed request</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-lg bg-purple-100">
              <AlertCircle className="h-5 w-5 text-purple-600" />
            </div>
          </div>
          <p className="mt-4 text-2xl font-bold text-gray-900">{stats.approvalRate}%</p>
          <p className="text-sm text-gray-500">Approval Rate</p>
          <p className="text-xs text-gray-400 mt-1">{stats.approved} approved / {stats.rejected} rejected</p>
        </div>
      </div>

      {/* Tabs and Search */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-4">
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          {(['pending', 'approved', 'rejected', 'all'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === tab
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab === 'pending' && `Pending (${stats.pending})`}
              {tab === 'approved' && 'Approved'}
              {tab === 'rejected' && 'Rejected'}
              {tab === 'all' && 'All'}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by guest, email, or confirmation..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-2 w-80 rounded-lg border border-gray-300 focus:border-[#2C5530] focus:outline-none focus:ring-1 focus:ring-[#2C5530]"
          />
        </div>
      </div>

      {/* Requests List */}
      <div className="space-y-4">
        {filteredRequests.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
            <CheckCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No refund requests found</p>
          </div>
        ) : (
          filteredRequests.map((request) => (
            <div
              key={request.id}
              className="rounded-xl border border-gray-200 bg-white overflow-hidden"
            >
              {/* Request Header */}
              <div
                className="p-4 cursor-pointer hover:bg-gray-50"
                onClick={() => setExpandedRequest(expandedRequest === request.id ? null : request.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-lg ${
                      request.status === 'pending' ? 'bg-amber-100' :
                      request.status === 'approved' ? 'bg-blue-100' :
                      request.status === 'rejected' ? 'bg-red-100' :
                      'bg-green-100'
                    }`}>
                      <DollarSign className={`h-5 w-5 ${
                        request.status === 'pending' ? 'text-amber-600' :
                        request.status === 'approved' ? 'text-blue-600' :
                        request.status === 'rejected' ? 'text-red-600' :
                        'text-green-600'
                      }`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-900">{request.guestName}</span>
                        <span className="text-sm text-gray-500">• {request.confirmationNumber}</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getRefundStatusColor(request.status)}`}>
                          {formatRefundStatus(request.status)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500">{request.reason}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">${request.requestedAmount.toFixed(2)}</p>
                      <p className="text-xs text-gray-500">
                        {request.refundType === 'full' ? 'Full refund' : `Partial (${Math.round((request.requestedAmount / request.originalAmount) * 100)}%)`}
                      </p>
                    </div>
                    {expandedRequest === request.id ? (
                      <ChevronUp className="h-5 w-5 text-gray-400" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-gray-400" />
                    )}
                  </div>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedRequest === request.id && (
                <div className="border-t border-gray-200 p-4 bg-gray-50">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Booking Details */}
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Booking Details</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2 text-gray-600">
                          <Calendar className="h-4 w-4" />
                          <span>{formatDate(request.bookingDates.start)} - {formatDate(request.bookingDates.end)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <FileText className="h-4 w-4" />
                          <span>{request.resourceName}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <DollarSign className="h-4 w-4" />
                          <span>Original: ${request.originalAmount.toFixed(2)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <User className="h-4 w-4" />
                          <span>{request.guestEmail}</span>
                        </div>
                      </div>
                    </div>

                    {/* Request Details */}
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Request Details</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2 text-gray-600">
                          <Clock className="h-4 w-4" />
                          <span>Requested: {formatTime(request.requestedAt)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <User className="h-4 w-4" />
                          <span>By: {request.requestedBy.name}</span>
                        </div>
                        <div className="mt-3 p-3 bg-white rounded-lg border border-gray-200">
                          <p className="text-xs text-gray-500 mb-1">Staff Notes:</p>
                          <p className="text-gray-700">{request.notes}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Review Details (if reviewed) */}
                  {request.reviewedBy && (
                    <div className="mt-4 p-4 bg-white rounded-lg border border-gray-200">
                      <h4 className="font-medium text-gray-900 mb-2">Review Decision</h4>
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-lg ${
                          request.status === 'approved' || request.status === 'processed'
                            ? 'bg-green-100' : 'bg-red-100'
                        }`}>
                          {request.status === 'approved' || request.status === 'processed' ? (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-600" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">
                            <span className="font-medium">{request.reviewedBy.name}</span>
                            {' '}on {formatTime(request.reviewedAt!)}
                          </p>
                          <p className="text-sm text-gray-700 mt-1">{request.reviewNotes}</p>
                        </div>
                      </div>
                      {request.processedAt && (
                        <p className="text-xs text-green-600 mt-2">
                          ✓ Refund processed on {formatTime(request.processedAt)}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Action Buttons */}
                  {request.status === 'pending' && (
                    <div className="mt-4 flex gap-3">
                      <button
                        onClick={() => handleReview(request, 'approve')}
                        className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
                      >
                        <CheckCircle className="h-4 w-4" />
                        Approve Refund
                      </button>
                      <button
                        onClick={() => handleReview(request, 'reject')}
                        className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                      >
                        <XCircle className="h-4 w-4" />
                        Reject
                      </button>
                    </div>
                  )}

                  {request.status === 'approved' && (
                    <div className="mt-4">
                      <button
                        onClick={() => handleProcessRefund(request.id)}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#2C5530] px-4 py-2 text-sm font-medium text-white hover:bg-[#234425]"
                      >
                        <ArrowRight className="h-4 w-4" />
                        Process Refund Now
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-lg bg-white rounded-xl shadow-xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Refund Policy Settings</h2>
              <button
                onClick={() => setShowSettingsModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Approval Threshold */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Approval Threshold
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500">$</span>
                  <input
                    type="number"
                    value={settings.approvalThreshold}
                    onChange={(e) => setSettings({ ...settings, approvalThreshold: Number(e.target.value) })}
                    className="flex-1 rounded-lg border border-gray-300 px-3 py-2 focus:border-[#2C5530] focus:outline-none focus:ring-1 focus:ring-[#2C5530]"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Refunds above this amount require manager approval
                </p>
              </div>

              {/* Auto-approve Below */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Auto-approve below threshold</p>
                  <p className="text-sm text-gray-500">Automatically approve refunds under ${settings.approvalThreshold}</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.autoApproveBelow}
                    onChange={(e) => setSettings({ ...settings, autoApproveBelow: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-[#2C5530] rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#2C5530]"></div>
                </label>
              </div>

              {/* Require Notes */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Require notes for large refunds</p>
                  <p className="text-sm text-gray-500">Staff must provide notes for refunds above threshold</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.requireNotesAboveThreshold}
                    onChange={(e) => setSettings({ ...settings, requireNotesAboveThreshold: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-[#2C5530] rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#2C5530]"></div>
                </label>
              </div>

              {/* Notifications */}
              <div className="border-t border-gray-200 pt-4">
                <h3 className="font-medium text-gray-900 mb-3">Notifications</h3>
                <div className="space-y-3">
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={settings.notifyOnPending}
                      onChange={(e) => setSettings({ ...settings, notifyOnPending: e.target.checked })}
                      className="rounded border-gray-300 text-[#2C5530] focus:ring-[#2C5530]"
                    />
                    <span className="text-sm text-gray-700">Notify approvers when refund pending</span>
                  </label>
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={settings.notifyOnApproved}
                      onChange={(e) => setSettings({ ...settings, notifyOnApproved: e.target.checked })}
                      className="rounded border-gray-300 text-[#2C5530] focus:ring-[#2C5530]"
                    />
                    <span className="text-sm text-gray-700">Notify requester when approved</span>
                  </label>
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={settings.notifyOnRejected}
                      onChange={(e) => setSettings({ ...settings, notifyOnRejected: e.target.checked })}
                      className="rounded border-gray-300 text-[#2C5530] focus:ring-[#2C5530]"
                    />
                    <span className="text-sm text-gray-700">Notify requester when rejected</span>
                  </label>
                </div>
              </div>

              {/* Approvers */}
              <div className="border-t border-gray-200 pt-4">
                <h3 className="font-medium text-gray-900 mb-3">Authorized Approvers</h3>
                <div className="space-y-2">
                  {settings.approvers.map((approver) => (
                    <div key={approver.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-[#2C5530] flex items-center justify-center text-white font-medium">
                          {approver.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{approver.name}</p>
                          <p className="text-xs text-gray-500">{approver.email}</p>
                        </div>
                      </div>
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">
                        {approver.role}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowSettingsModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveSettings}
                className="px-4 py-2 text-sm font-medium text-white bg-[#2C5530] hover:bg-[#234425] rounded-lg"
              >
                Save Settings
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md bg-white rounded-xl shadow-xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className={`p-2 rounded-lg ${reviewAction === 'approve' ? 'bg-green-100' : 'bg-red-100'}`}>
                {reviewAction === 'approve' ? (
                  <CheckCircle className="h-6 w-6 text-green-600" />
                ) : (
                  <XCircle className="h-6 w-6 text-red-600" />
                )}
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  {reviewAction === 'approve' ? 'Approve' : 'Reject'} Refund
                </h2>
                <p className="text-sm text-gray-500">
                  ${selectedRequest.requestedAmount.toFixed(2)} for {selectedRequest.guestName}
                </p>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Review Notes <span className="text-red-500">*</span>
              </label>
              <textarea
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                rows={4}
                placeholder={reviewAction === 'approve'
                  ? 'Explain why this refund is being approved...'
                  : 'Explain why this refund is being rejected...'
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#2C5530] focus:outline-none focus:ring-1 focus:ring-[#2C5530]"
              />
              <p className="text-xs text-gray-500 mt-1">
                Notes will be recorded in the audit log
              </p>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowReviewModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={submitReview}
                disabled={!reviewNotes.trim()}
                className={`px-4 py-2 text-sm font-medium text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed ${
                  reviewAction === 'approve'
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                {reviewAction === 'approve' ? 'Approve Refund' : 'Reject Refund'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
