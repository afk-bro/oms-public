'use client';

import { useState } from 'react';
import {
  Star,
  Search,
  Filter,
  Check,
  X,
  MessageSquare,
  Clock,
  CheckCircle,
  XCircle,
  User,
  MapPin,
  Calendar,
  AlertCircle,
  Eye,
} from 'lucide-react';

// Mock reviews data
const mockReviews = [
  {
    id: '1',
    guestName: 'John Smith',
    guestEmail: 'john@example.com',
    resourceName: 'Site A1 - Tent Campsite',
    confirmationNumber: 'BK-2025-001234',
    checkIn: '2025-12-15',
    checkOut: '2025-12-18',
    overallRating: 5,
    categoryRatings: {
      cleanliness: 5,
      location: 5,
      value: 4,
      staff: 5,
      amenities: 4,
    },
    reviewText: 'Absolutely fantastic experience! The campsite was spotless and the staff went above and beyond to make our stay memorable. The location is breathtaking with easy access to hiking trails. Highly recommend for families!',
    displayName: 'John S.',
    isAnonymous: false,
    status: 'pending',
    submittedAt: '2025-12-19T10:30:00Z',
    response: null,
  },
  {
    id: '2',
    guestName: 'Sarah Johnson',
    guestEmail: 'sarah@example.com',
    resourceName: 'Cabin 3 - Rustic Cabin',
    confirmationNumber: 'BK-2025-005678',
    checkIn: '2025-11-20',
    checkOut: '2025-11-23',
    overallRating: 4,
    categoryRatings: {
      cleanliness: 4,
      location: 5,
      value: 3,
      staff: 5,
      amenities: 4,
    },
    reviewText: 'Great cabin with a beautiful view! The staff was incredibly friendly. Only minor issue was the pricing felt a bit high for what was offered, but overall a lovely stay.',
    displayName: 'Anonymous',
    isAnonymous: true,
    status: 'approved',
    submittedAt: '2025-11-24T15:45:00Z',
    response: 'Thank you for your feedback! We appreciate your kind words about our staff and location. We\'re always working to provide the best value for our guests.',
    respondedAt: '2025-11-25T09:00:00Z',
  },
  {
    id: '3',
    guestName: 'Mike Davis',
    guestEmail: 'mike@example.com',
    resourceName: 'RV Site 7',
    confirmationNumber: 'BK-2025-009012',
    checkIn: '2025-10-05',
    checkOut: '2025-10-08',
    overallRating: 2,
    categoryRatings: {
      cleanliness: 2,
      location: 3,
      value: 2,
      staff: 3,
      amenities: 2,
    },
    reviewText: 'Disappointing stay. The hookups had issues and it took too long for maintenance to respond. Site was not well-maintained compared to photos.',
    displayName: 'Mike D.',
    isAnonymous: false,
    status: 'rejected',
    submittedAt: '2025-10-09T08:20:00Z',
    rejectionReason: 'Contains inappropriate language (edited version approved separately)',
    response: null,
  },
  {
    id: '4',
    guestName: 'Emily Chen',
    guestEmail: 'emily@example.com',
    resourceName: 'Site B2 - Tent Campsite',
    confirmationNumber: 'BK-2025-003456',
    checkIn: '2025-12-01',
    checkOut: '2025-12-03',
    overallRating: 5,
    categoryRatings: {
      cleanliness: 5,
      location: 5,
      value: 5,
      staff: 5,
      amenities: 5,
    },
    reviewText: 'Perfect weekend getaway! Everything was exactly as described. The night sky view was incredible. Already planning our next visit!',
    displayName: 'Emily C.',
    isAnonymous: false,
    status: 'pending',
    submittedAt: '2025-12-04T12:00:00Z',
    response: null,
  },
];

type ReviewStatus = 'pending' | 'approved' | 'rejected';

interface Review {
  id: string;
  guestName: string;
  guestEmail: string;
  resourceName: string;
  confirmationNumber: string;
  checkIn: string;
  checkOut: string;
  overallRating: number;
  categoryRatings: Record<string, number>;
  reviewText: string;
  displayName: string;
  isAnonymous: boolean;
  status: ReviewStatus;
  submittedAt: string;
  response: string | null;
  respondedAt?: string;
  rejectionReason?: string;
}

function StarDisplay({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const sizeClass = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${sizeClass} ${
            star <= rating
              ? 'fill-yellow-400 text-yellow-400'
              : 'fill-gray-200 text-gray-200'
          }`}
        />
      ))}
    </div>
  );
}

function StatusBadge({ status }: { status: ReviewStatus }) {
  const config = {
    pending: { bg: 'bg-amber-100', text: 'text-amber-800', icon: Clock, label: 'Pending' },
    approved: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle, label: 'Approved' },
    rejected: { bg: 'bg-red-100', text: 'text-red-800', icon: XCircle, label: 'Rejected' },
  };
  const { bg, text, icon: Icon, label } = config[status];

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${bg} ${text}`}>
      <Icon className="h-3.5 w-3.5" />
      {label}
    </span>
  );
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>(mockReviews as Review[]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ReviewStatus | 'all'>('all');
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [responseText, setResponseText] = useState('');
  const [showResponseModal, setShowResponseModal] = useState(false);

  // Filter reviews
  const filteredReviews = reviews.filter((review) => {
    const matchesSearch =
      review.guestName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.resourceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.confirmationNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.reviewText.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || review.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculate stats
  const stats = {
    total: reviews.length,
    pending: reviews.filter((r) => r.status === 'pending').length,
    approved: reviews.filter((r) => r.status === 'approved').length,
    rejected: reviews.filter((r) => r.status === 'rejected').length,
    averageRating: reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.overallRating, 0) / reviews.length).toFixed(1)
      : '0.0',
  };

  const handleApprove = (reviewId: string) => {
    setReviews((prev) =>
      prev.map((r) => (r.id === reviewId ? { ...r, status: 'approved' as ReviewStatus } : r))
    );
  };

  const handleReject = (reviewId: string) => {
    setReviews((prev) =>
      prev.map((r) => (r.id === reviewId ? { ...r, status: 'rejected' as ReviewStatus } : r))
    );
  };

  const handleRespond = (review: Review) => {
    setSelectedReview(review);
    setResponseText(review.response || '');
    setShowResponseModal(true);
  };

  const handleSaveResponse = () => {
    if (selectedReview && responseText.trim()) {
      setReviews((prev) =>
        prev.map((r) =>
          r.id === selectedReview.id
            ? { ...r, response: responseText, respondedAt: new Date().toISOString() }
            : r
        )
      );
      setShowResponseModal(false);
      setSelectedReview(null);
      setResponseText('');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Reviews</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage guest reviews and feedback
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-100 dark:bg-yellow-900/30">
              <Star className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{stats.averageRating}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Avg Rating</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30">
              <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{stats.pending}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Pending</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
              <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{stats.approved}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Approved</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
              <MessageSquare className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{stats.total}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Total Reviews</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search reviews..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 pl-10 pr-4 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-500 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-gray-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ReviewStatus | 'all')}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {filteredReviews.length === 0 ? (
          <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-8 text-center">
            <MessageSquare className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" />
            <p className="mt-4 text-gray-500 dark:text-gray-400">No reviews found</p>
          </div>
        ) : (
          filteredReviews.map((review) => (
            <div
              key={review.id}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6"
            >
              {/* Review Header */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700">
                    <User className="h-6 w-6 text-gray-500 dark:text-gray-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-gray-900 dark:text-white">
                        {review.isAnonymous ? 'Anonymous' : review.displayName}
                      </h3>
                      <StatusBadge status={review.status} />
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <StarDisplay rating={review.overallRating} />
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {review.overallRating}.0
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {review.resourceName}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDate(review.checkIn)} - {formatDate(review.checkOut)}
                      </span>
                      <span>#{review.confirmationNumber}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right text-xs text-gray-500 dark:text-gray-400">
                  <p>Submitted</p>
                  <p>{formatDateTime(review.submittedAt)}</p>
                </div>
              </div>

              {/* Review Content */}
              <div className="mt-4">
                <p className="text-gray-700 dark:text-gray-300">{review.reviewText}</p>
              </div>

              {/* Category Ratings */}
              <div className="mt-4 flex flex-wrap gap-4">
                {Object.entries(review.categoryRatings).map(([category, rating]) => (
                  <div key={category} className="flex items-center gap-2">
                    <span className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                      {category}:
                    </span>
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-3 w-3 ${
                            star <= rating
                              ? 'fill-yellow-400 text-yellow-400'
                              : 'fill-gray-200 text-gray-200 dark:fill-gray-600 dark:text-gray-600'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Response */}
              {review.response && (
                <div className="mt-4 rounded-lg bg-gray-50 dark:bg-gray-700/50 p-4">
                  <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    <MessageSquare className="h-4 w-4" />
                    Management Response
                    {review.respondedAt && (
                      <span className="text-xs text-gray-500 dark:text-gray-400 font-normal">
                        • {formatDateTime(review.respondedAt)}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{review.response}</p>
                </div>
              )}

              {/* Rejection Reason */}
              {review.status === 'rejected' && review.rejectionReason && (
                <div className="mt-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4">
                  <div className="flex items-center gap-2 text-sm font-medium text-red-700 dark:text-red-400">
                    <AlertCircle className="h-4 w-4" />
                    Rejection Reason
                  </div>
                  <p className="mt-2 text-sm text-red-600 dark:text-red-400">{review.rejectionReason}</p>
                </div>
              )}

              {/* Actions */}
              <div className="mt-4 flex items-center gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                {review.status === 'pending' && (
                  <>
                    <button
                      onClick={() => handleApprove(review.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-700 transition-colors"
                    >
                      <Check className="h-4 w-4" />
                      Approve
                    </button>
                    <button
                      onClick={() => handleReject(review.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700 transition-colors"
                    >
                      <X className="h-4 w-4" />
                      Reject
                    </button>
                  </>
                )}
                <button
                  onClick={() => handleRespond(review)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <MessageSquare className="h-4 w-4" />
                  {review.response ? 'Edit Response' : 'Respond'}
                </button>
                <button className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  <Eye className="h-4 w-4" />
                  View Booking
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Response Modal */}
      {showResponseModal && selectedReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-gray-800 shadow-xl">
            <div className="border-b border-gray-200 dark:border-gray-700 px-6 py-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Respond to Review
              </h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Your response will be visible publicly with the review
              </p>
            </div>
            <div className="p-6">
              {/* Original Review */}
              <div className="mb-4 rounded-lg bg-gray-50 dark:bg-gray-700/50 p-4">
                <div className="flex items-center gap-2 mb-2">
                  <StarDisplay rating={selectedReview.overallRating} />
                  <span className="font-medium text-gray-900 dark:text-white">
                    {selectedReview.displayName}
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3">
                  {selectedReview.reviewText}
                </p>
              </div>

              {/* Response Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                  Your Response
                </label>
                <textarea
                  value={responseText}
                  onChange={(e) => setResponseText(e.target.value)}
                  rows={4}
                  placeholder="Thank you for your feedback..."
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-500 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] resize-none"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-gray-200 dark:border-gray-700 px-6 py-4">
              <button
                onClick={() => {
                  setShowResponseModal(false);
                  setSelectedReview(null);
                  setResponseText('');
                }}
                className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveResponse}
                disabled={!responseText.trim()}
                className="rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Save Response
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
