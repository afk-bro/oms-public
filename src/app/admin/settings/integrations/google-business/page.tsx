'use client';

import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Link2,
  Settings,
  Star,
  MessageSquare,
  Clock,
  Unlink,
  CheckCircle,
  AlertCircle,
  Send,
  BarChart3,
  Mail,
  MousePointer,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  getGoogleBusinessSettings,
  saveGoogleBusinessSettings,
  connectGoogleBusiness,
  disconnectGoogleBusiness,
  getGoogleReviews,
  respondToReview,
  getReviewRequests,
  getRatingStats,
  type GoogleBusinessSettings,
  type GoogleReview,
  type ReviewRequest,
  type RatingStats,
} from '@/lib/data/google-business-store';
import { useCurrentOrganization } from '@/lib/hooks/useCurrentOrganization';

type TabType = 'overview' | 'reviews' | 'requests' | 'settings';

export default function GoogleBusinessPage() {
  const currentOrg = useCurrentOrganization();
  const organizationId = currentOrg?.slug || 'demo-campground';

  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isLoading, setIsLoading] = useState(true);

  // Data state
  const [settings, setSettings] = useState<GoogleBusinessSettings | null>(null);
  const [reviews, setReviews] = useState<GoogleReview[]>([]);
  const [requests, setRequests] = useState<ReviewRequest[]>([]);
  const [stats, setStats] = useState<RatingStats | null>(null);

  // Response modal
  const [respondingTo, setRespondingTo] = useState<GoogleReview | null>(null);
  const [responseText, setResponseText] = useState('');

  useEffect(() => {
    loadData();
  }, [organizationId]);

  const loadData = () => {
    setIsLoading(true);
    try {
      const settingsData = getGoogleBusinessSettings(organizationId);
      const reviewsData = getGoogleReviews(organizationId);
      const requestsData = getReviewRequests(organizationId);
      const statsData = getRatingStats(organizationId);

      setSettings(settingsData);
      setReviews(reviewsData);
      setRequests(requestsData);
      setStats(statsData);
    } catch (error) {
      toast.error('Failed to load Google Business data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleConnect = () => {
    toast.info('Connecting to Google Business Profile...');
    setTimeout(() => {
      connectGoogleBusiness(organizationId);
      loadData();
      toast.success('Connected to Google Business Profile!');
    }, 1500);
  };

  const handleDisconnect = () => {
    if (confirm('Are you sure you want to disconnect Google Business Profile?')) {
      disconnectGoogleBusiness(organizationId);
      loadData();
      toast.success('Google Business Profile disconnected');
    }
  };

  const handleSaveSettings = (updates: Partial<GoogleBusinessSettings>) => {
    if (!settings) return;
    saveGoogleBusinessSettings(organizationId, updates);
    loadData();
    toast.success('Settings saved');
  };

  const handleSubmitResponse = () => {
    if (!respondingTo || !responseText.trim()) return;
    respondToReview(organizationId, respondingTo.id, responseText);
    setRespondingTo(null);
    setResponseText('');
    loadData();
    toast.success('Response submitted successfully!');
  };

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

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating
                ? 'fill-amber-400 text-amber-400'
                : 'fill-gray-200 text-gray-200 dark:fill-gray-600 dark:text-gray-600'
            }`}
          />
        ))}
      </div>
    );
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Google Business Profile <span className="text-base font-normal text-amber-600 dark:text-amber-400">(scaffold / mock provider)</span></h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Manage reviews and sync availability with Google
          </p>
        </div>
      </div>

      {/* Connection Status */}
      <div className={`rounded-xl border p-6 ${
        settings?.isConnected
          ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20'
          : 'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`flex h-14 w-14 items-center justify-center rounded-xl ${
              settings?.isConnected
                ? 'bg-green-100 dark:bg-green-800/30'
                : 'bg-gray-100 dark:bg-gray-700'
            }`}>
              <svg className="h-8 w-8" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {settings?.isConnected ? 'Connected to Google Business' : 'Google Business Not Connected'}
              </h2>
              {settings?.isConnected ? (
                <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                  <span>{settings.profileName}</span>
                  {settings.lastSyncAt && (
                    <>
                      <span className="text-gray-300 dark:text-gray-600">|</span>
                      <span>Last sync: {formatRelativeTime(settings.lastSyncAt)}</span>
                    </>
                  )}
                </div>
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Connect to sync availability and manage reviews
                </p>
              )}
            </div>
          </div>
          <div>
            {settings?.isConnected ? (
              <button
                onClick={handleDisconnect}
                className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20"
              >
                <Unlink className="h-4 w-4" />
                Disconnect
              </button>
            ) : (
              <button
                onClick={handleConnect}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                <Link2 className="h-4 w-4" />
                Connect Google Business
              </button>
            )}
          </div>
        </div>
      </div>

      {settings?.isConnected && (
        <>
          {/* Stats Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30">
                  <Star className="h-5 w-5 fill-amber-500 text-amber-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats?.averageRating || 0}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Average Rating</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
                  <MessageSquare className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats?.totalReviews || 0}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Total Reviews</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
                  <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats?.responseRate || 0}%</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Response Rate</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30">
                  <AlertCircle className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                    {reviews.filter(r => r.isNew).length}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Need Response</p>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="flex gap-8">
              {[
                { id: 'overview', label: 'Overview', icon: BarChart3 },
                { id: 'reviews', label: 'Reviews', icon: Star },
                { id: 'requests', label: 'Review Requests', icon: Mail },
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
              <div className="grid gap-6 lg:grid-cols-2">
                {/* Rating Distribution */}
                <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                  <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Rating Distribution</h3>
                  <div className="space-y-3">
                    {[5, 4, 3, 2, 1].map((rating) => {
                      const count = stats?.ratingDistribution[rating] || 0;
                      const percentage = stats?.totalReviews ? (count / stats.totalReviews) * 100 : 0;
                      return (
                        <div key={rating} className="flex items-center gap-3">
                          <div className="flex items-center gap-1 w-16">
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{rating}</span>
                            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                          </div>
                          <div className="flex-1 h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-amber-400 rounded-full transition-all"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                          <span className="w-8 text-sm text-gray-500 dark:text-gray-400 text-right">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Recent Reviews Preview */}
                <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Reviews</h3>
                    <button
                      onClick={() => setActiveTab('reviews')}
                      className="text-sm text-[#06251c] hover:underline dark:text-[#c8a75a]"
                    >
                      View all
                    </button>
                  </div>
                  <div className="space-y-4">
                    {reviews.slice(0, 3).map((review) => (
                      <div key={review.id} className="rounded-lg bg-gray-50 p-3 dark:bg-gray-700/50">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-900 dark:text-white">{review.reviewerName}</span>
                            {review.isNew && (
                              <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700 dark:bg-red-900/30 dark:text-red-400">
                                New
                              </span>
                            )}
                          </div>
                          {renderStars(review.rating)}
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{review.comment}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Reviews Tab */}
            {activeTab === 'reviews' && (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div
                    key={review.id}
                    className={`rounded-xl border bg-white p-6 dark:bg-gray-800 ${
                      review.isNew
                        ? 'border-amber-200 dark:border-amber-800'
                        : 'border-gray-200 dark:border-gray-700'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700">
                          <Users className="h-5 w-5 text-gray-500" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-gray-900 dark:text-white">{review.reviewerName}</span>
                            {review.isNew && (
                              <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700 dark:bg-red-900/30 dark:text-red-400">
                                Needs response
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                            {renderStars(review.rating)}
                            <span>•</span>
                            <span>{formatDate(review.reviewDate)}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <p className="text-gray-700 dark:text-gray-300 mb-4">{review.comment}</p>

                    {review.response ? (
                      <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700/50">
                        <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">Your response:</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{review.response}</p>
                        <p className="text-xs text-gray-400 mt-2">
                          Responded {formatRelativeTime(review.respondedAt!)}
                        </p>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setRespondingTo(review);
                          setResponseText('');
                        }}
                        className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                      >
                        <MessageSquare className="h-4 w-4" />
                        Respond
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Review Requests Tab */}
            {activeTab === 'requests' && (
              <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
                <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Review Request Pipeline</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Track review requests sent to guests after checkout
                  </p>
                </div>
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                  {requests.map((request) => (
                    <div key={request.id} className="flex items-center justify-between px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                          request.status === 'reviewed'
                            ? 'bg-green-100 dark:bg-green-900/30'
                            : request.status === 'clicked'
                            ? 'bg-blue-100 dark:bg-blue-900/30'
                            : request.status === 'sent'
                            ? 'bg-amber-100 dark:bg-amber-900/30'
                            : 'bg-gray-100 dark:bg-gray-700'
                        }`}>
                          {request.status === 'reviewed' ? (
                            <Star className="h-5 w-5 fill-green-500 text-green-500" />
                          ) : request.status === 'clicked' ? (
                            <MousePointer className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                          ) : request.status === 'sent' ? (
                            <Send className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                          ) : (
                            <Clock className="h-5 w-5 text-gray-500" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">{request.guestName}</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {request.guestEmail} • Checked out {formatDate(request.checkOutDate)}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                          request.status === 'reviewed'
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                            : request.status === 'clicked'
                            ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                            : request.status === 'sent'
                            ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                            : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                        }`}>
                          {request.status === 'reviewed' ? 'Reviewed' :
                           request.status === 'clicked' ? 'Link Clicked' :
                           request.status === 'sent' ? 'Email Sent' : 'Scheduled'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
              <div className="space-y-6">
                <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                  <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Sync Settings</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">Availability Sync</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Push availability updates to Google
                        </p>
                      </div>
                      <button
                        onClick={() => handleSaveSettings({ availabilitySyncEnabled: !settings?.availabilitySyncEnabled })}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          settings?.availabilitySyncEnabled ? 'bg-[#06251c]' : 'bg-gray-300 dark:bg-gray-600'
                        }`}
                      >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          settings?.availabilitySyncEnabled ? 'translate-x-6' : 'translate-x-1'
                        }`} />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                  <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Review Requests</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">Enable Review Requests</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Send email with Google review link after checkout
                        </p>
                      </div>
                      <button
                        onClick={() => handleSaveSettings({ reviewRequestEnabled: !settings?.reviewRequestEnabled })}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          settings?.reviewRequestEnabled ? 'bg-[#06251c]' : 'bg-gray-300 dark:bg-gray-600'
                        }`}
                      >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          settings?.reviewRequestEnabled ? 'translate-x-6' : 'translate-x-1'
                        }`} />
                      </button>
                    </div>

                    {settings?.reviewRequestEnabled && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Send request after checkout (hours)
                        </label>
                        <select
                          value={settings?.reviewRequestDelay || 24}
                          onChange={(e) => handleSaveSettings({ reviewRequestDelay: parseInt(e.target.value) })}
                          className="w-full max-w-xs rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        >
                          <option value={12}>12 hours</option>
                          <option value={24}>24 hours</option>
                          <option value={48}>48 hours</option>
                          <option value={72}>72 hours</option>
                        </select>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* Response Modal */}
      {respondingTo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="mx-4 w-full max-w-lg rounded-xl bg-white p-6 dark:bg-gray-800">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Respond to {respondingTo.reviewerName}'s Review
            </h3>
            <div className="mb-4 rounded-lg bg-gray-50 p-3 dark:bg-gray-700/50">
              <div className="flex items-center gap-2 mb-2">
                {renderStars(respondingTo.rating)}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">{respondingTo.comment}</p>
            </div>
            <textarea
              value={responseText}
              onChange={(e) => setResponseText(e.target.value)}
              placeholder="Write your response..."
              rows={4}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
            <div className="mt-4 flex justify-end gap-3">
              <button
                onClick={() => setRespondingTo(null)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitResponse}
                disabled={!responseText.trim()}
                className="rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] disabled:opacity-50 dark:bg-[#c8a75a] dark:text-gray-900 dark:hover:bg-[#d4b86a]"
              >
                Submit Response
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
