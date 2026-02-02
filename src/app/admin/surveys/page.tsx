'use client';

import { useState, useEffect } from 'react';
import {
  Star,
  MessageSquare,
  CheckCircle2,
  Clock,
  TrendingUp,
  TrendingDown,
  Download,
  Eye,
  Users,
  X,
  Search,
} from 'lucide-react';
import Link from 'next/link';
import {
  getSurveyResponses,
  calculateNPS,
  getNPSBreakdown,
  getNPSTrend,
  getAverageRating,
  getResponseRate,
  getNPSCategory,
  getSurveyStatusColor,
  type SurveyResponse,
  type NPSData,
} from '@/lib/data/survey-store';

export default function SurveysPage() {
  const [responses, setResponses] = useState<SurveyResponse[]>([]);
  const [filteredResponses, setFilteredResponses] = useState<SurveyResponse[]>([]);
  const [npsTrend, setNpsTrend] = useState<NPSData[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'completed' | 'pending'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedResponse, setSelectedResponse] = useState<SurveyResponse | null>(null);
  const [dateFilter, setDateFilter] = useState('all');

  useEffect(() => {
    const allResponses = getSurveyResponses('demo-campground');
    setResponses(allResponses);
    setFilteredResponses(allResponses);

    const trend = getNPSTrend(allResponses, 6);
    setNpsTrend(trend);
  }, []);

  useEffect(() => {
    let filtered = [...responses];

    // Filter by tab
    if (activeTab === 'completed') {
      filtered = filtered.filter(r => r.status === 'completed');
    } else if (activeTab === 'pending') {
      filtered = filtered.filter(r => r.status === 'pending');
    }

    // Filter by search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(r =>
        r.guestName.toLowerCase().includes(query) ||
        r.guestEmail.toLowerCase().includes(query) ||
        r.confirmationNumber.toLowerCase().includes(query) ||
        r.resourceName.toLowerCase().includes(query)
      );
    }

    // Filter by date
    if (dateFilter !== 'all') {
      const now = new Date();
      let startDate = new Date();

      switch (dateFilter) {
        case '7d':
          startDate.setDate(now.getDate() - 7);
          break;
        case '30d':
          startDate.setDate(now.getDate() - 30);
          break;
        case '90d':
          startDate.setDate(now.getDate() - 90);
          break;
      }

      filtered = filtered.filter(r => new Date(r.sentAt) >= startDate);
    }

    // Sort by date (newest first)
    filtered.sort((a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime());

    setFilteredResponses(filtered);
  }, [responses, activeTab, searchQuery, dateFilter]);

  // Calculate stats
  const npsScore = calculateNPS(responses);
  const npsBreakdown = getNPSBreakdown(responses);
  const avgRating = getAverageRating(responses);
  const responseRate = getResponseRate(responses);
  const completedCount = responses.filter(r => r.status === 'completed').length;
  const pendingCount = responses.filter(r => r.status === 'pending').length;

  // Previous period comparison (mock)
  const prevNpsScore = npsScore - 5;
  const npsChange = npsScore - prevNpsScore;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Survey Responses</h1>
            <p className="text-gray-500 dark:text-gray-400">Track guest feedback and NPS scores</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
              <Download className="h-4 w-4" />
              Export
            </button>
            <Link
              href="/admin/settings?tab=surveys"
              className="flex items-center gap-2 px-4 py-2 bg-[#06251c] text-white rounded-lg hover:bg-[#06251c]/90"
            >
              <Star className="h-4 w-4" />
              Configure Survey
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* NPS Score */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <TrendingUp className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <span className={`flex items-center gap-1 text-sm font-medium ${
                npsChange >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {npsChange >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                {Math.abs(npsChange)}
              </span>
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
              {npsScore >= 0 ? '+' : ''}{npsScore}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">NPS Score</p>
            <div className="mt-3 flex gap-2 text-xs">
              <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded">
                {npsBreakdown.promoters} Promoters
              </span>
              <span className="px-2 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded">
                {npsBreakdown.passives} Passives
              </span>
              <span className="px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded">
                {npsBreakdown.detractors} Detractors
              </span>
            </div>
          </div>

          {/* Average Rating */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                <Star className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">{avgRating.toFixed(1)}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Average Rating</p>
            <div className="mt-3 flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`h-4 w-4 ${star <= avgRating ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`}
                />
              ))}
            </div>
          </div>

          {/* Response Rate */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">{responseRate}%</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Response Rate</p>
            <div className="mt-3">
              <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full">
                <div
                  className="h-2 bg-green-500 rounded-full"
                  style={{ width: `${responseRate}%` }}
                />
              </div>
            </div>
          </div>

          {/* Total Responses */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">{responses.length}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Total Surveys Sent</p>
            <div className="mt-3 flex gap-3 text-sm">
              <span className="text-green-600 dark:text-green-400">{completedCount} completed</span>
              <span className="text-amber-600 dark:text-amber-400">{pendingCount} pending</span>
            </div>
          </div>
        </div>

        {/* NPS Trend Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">NPS Trend</h2>
          <div className="h-48 flex items-end gap-4">
            {npsTrend.map((data, index) => {
              const maxScore = Math.max(...npsTrend.map(d => Math.abs(d.score)), 100);
              const height = Math.abs(data.score) / maxScore * 100;
              const isPositive = data.score >= 0;
              return (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div className="w-full flex flex-col items-center justify-end h-40">
                    {data.totalResponses > 0 ? (
                      <div
                        className={`w-full rounded-t-lg ${
                          isPositive ? 'bg-green-500' : 'bg-red-500'
                        }`}
                        style={{ height: `${height}%`, minHeight: '4px' }}
                        title={`${data.score} NPS (${data.totalResponses} responses)`}
                      />
                    ) : (
                      <div className="w-full h-1 bg-gray-200 dark:bg-gray-700 rounded" />
                    )}
                  </div>
                  <div className="mt-2 text-center">
                    <p className={`text-sm font-medium ${
                      isPositive ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {data.totalResponses > 0 ? (data.score >= 0 ? '+' : '') + data.score : '-'}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{data.period}</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">{data.totalResponses} resp.</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm mb-6">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              {/* Tabs */}
              <div className="flex gap-2">
                {(['all', 'completed', 'pending'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                      activeTab === tab
                        ? 'bg-[#06251c] text-white'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    {tab === 'all' ? 'All' : tab.charAt(0).toUpperCase() + tab.slice(1)}
                    <span className="ml-2 text-xs opacity-70">
                      {tab === 'all' ? responses.length : tab === 'completed' ? completedCount : pendingCount}
                    </span>
                  </button>
                ))}
              </div>

              {/* Search and Filters */}
              <div className="flex gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by guest, email, booking..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-4 py-2 w-64 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 text-sm"
                  />
                </div>
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 text-sm"
                >
                  <option value="all">All Time</option>
                  <option value="7d">Last 7 Days</option>
                  <option value="30d">Last 30 Days</option>
                  <option value="90d">Last 90 Days</option>
                </select>
              </div>
            </div>
          </div>

          {/* Response Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Guest
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Stay
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    NPS
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Rating
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Sent
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredResponses.map((response) => {
                  const statusColors = getSurveyStatusColor(response.status);
                  const npsCategory = response.npsScore !== null ? getNPSCategory(response.npsScore) : null;
                  return (
                    <tr key={response.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{response.guestName}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{response.guestEmail}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <p className="text-sm text-gray-900 dark:text-gray-100">{response.resourceName}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{response.confirmationNumber}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {response.npsScore !== null && npsCategory ? (
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{response.npsScore}</span>
                            <span className={`px-2 py-0.5 text-xs rounded ${npsCategory.bgColor} ${npsCategory.color}`}>
                              {npsCategory.label}
                            </span>
                          </div>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {response.overallRating !== null ? (
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`h-4 w-4 ${
                                  star <= response.overallRating! ? 'text-amber-400 fill-amber-400' : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs rounded-full ${statusColors.bg} ${statusColors.text}`}>
                          {response.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {new Date(response.sentAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <button
                          onClick={() => setSelectedResponse(response)}
                          className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filteredResponses.length === 0 && (
            <div className="text-center py-12">
              <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400">No survey responses found</p>
            </div>
          )}
        </div>

        {/* Response Detail Modal */}
        {selectedResponse && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Survey Response</h3>
                  <button
                    onClick={() => setSelectedResponse(null)}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {/* Guest Info */}
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-gray-100">{selectedResponse.guestName}</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{selectedResponse.guestEmail}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      {selectedResponse.resourceName} - {selectedResponse.confirmationNumber}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                      Stay: {new Date(selectedResponse.checkInDate).toLocaleDateString()} - {new Date(selectedResponse.checkOutDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-1 text-xs rounded-full ${getSurveyStatusColor(selectedResponse.status).bg} ${getSurveyStatusColor(selectedResponse.status).text}`}>
                      {selectedResponse.status}
                    </span>
                    {selectedResponse.completedAt && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                        Completed: {new Date(selectedResponse.completedAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>

                {/* Scores */}
                {selectedResponse.status === 'completed' && (
                  <div className="grid grid-cols-2 gap-4">
                    {/* NPS */}
                    <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">NPS Score</p>
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                          {selectedResponse.npsScore ?? '-'}
                        </span>
                        {selectedResponse.npsScore !== null && (
                          <span className={`px-2 py-0.5 text-xs rounded ${getNPSCategory(selectedResponse.npsScore).bgColor} ${getNPSCategory(selectedResponse.npsScore).color}`}>
                            {getNPSCategory(selectedResponse.npsScore).label}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Rating */}
                    <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Overall Rating</p>
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                          {selectedResponse.overallRating ?? '-'}
                        </span>
                        {selectedResponse.overallRating !== null && (
                          <div className="flex gap-0.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`h-4 w-4 ${
                                  star <= selectedResponse.overallRating! ? 'text-amber-400 fill-amber-400' : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Answers */}
                {selectedResponse.answers.length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-3">Responses</h4>
                    <div className="space-y-4">
                      {selectedResponse.answers.map((answer, index) => (
                        <div key={index} className="border-b border-gray-100 dark:border-gray-700 pb-3 last:border-0">
                          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{answer.questionText}</p>
                          <p className="text-sm text-gray-900 dark:text-gray-100 mt-1">
                            {answer.questionType === 'rating' && (
                              <span className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={star}
                                    className={`h-4 w-4 ${
                                      star <= (answer.value as number) ? 'text-amber-400 fill-amber-400' : 'text-gray-300'
                                    }`}
                                  />
                                ))}
                                <span className="ml-2">({answer.value}/5)</span>
                              </span>
                            )}
                            {answer.questionType === 'nps' && `${answer.value}/10`}
                            {answer.questionType === 'yes_no' && (answer.value === true ? 'Yes' : 'No')}
                            {(answer.questionType === 'text' || answer.questionType === 'multiple_choice') && answer.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Comments */}
                {selectedResponse.comments && (
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">Additional Comments</h4>
                    <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                      <p className="text-sm text-gray-700 dark:text-gray-300">{selectedResponse.comments}</p>
                    </div>
                  </div>
                )}

                {/* Pending Status Info */}
                {selectedResponse.status === 'pending' && (
                  <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                    <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
                      <Clock className="h-5 w-5" />
                      <span className="font-medium">Awaiting Response</span>
                    </div>
                    <p className="text-sm text-amber-600 dark:text-amber-400 mt-1">
                      Sent: {new Date(selectedResponse.sentAt).toLocaleString()}
                    </p>
                    {selectedResponse.reminderSentAt && (
                      <p className="text-sm text-amber-600 dark:text-amber-400">
                        Reminder sent: {new Date(selectedResponse.reminderSentAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end">
                <button
                  onClick={() => setSelectedResponse(null)}
                  className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
