'use client';

import { useState } from 'react';
import {
  ArrowLeft,
  Download,
  XOctagon,
  Calendar,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Target,
  Clock,
  AlertTriangle,
  Tent,
  Truck,
  Home,
  BarChart3,
  PieChart,
} from 'lucide-react';
import Link from 'next/link';

// Mock no-show data
const mockNoShowData = {
  summary: {
    totalBookings: 847,
    noShows: 23,
    noShowRate: 2.7,
    previousPeriodRate: 3.2,
    revenueImpact: 4850,
    avgBookingValue: 211,
  },
  byResourceType: [
    { id: 'tent', name: 'Tent Campsite', icon: Tent, noShows: 12, totalBookings: 420, rate: 2.9, color: '#22c55e' },
    { id: 'rv', name: 'RV Site', icon: Truck, noShows: 7, totalBookings: 285, rate: 2.5, color: '#3b82f6' },
    { id: 'cabin', name: 'Rustic Cabin', icon: Home, noShows: 4, totalBookings: 142, rate: 2.8, color: '#f59e0b' },
  ],
  byBookingSource: [
    { source: 'Direct Website', noShows: 8, totalBookings: 425, rate: 1.9, revenue: 1680 },
    { source: 'Phone Booking', noShows: 3, totalBookings: 189, rate: 1.6, revenue: 633 },
    { source: 'Third-Party OTA', noShows: 9, totalBookings: 156, rate: 5.8, revenue: 1890 },
    { source: 'Walk-In', noShows: 2, totalBookings: 52, rate: 3.8, revenue: 420 },
    { source: 'Group Booking', noShows: 1, totalBookings: 25, rate: 4.0, revenue: 227 },
  ],
  byLeadTime: [
    { range: 'Same Day', noShows: 5, totalBookings: 48, rate: 10.4, avgBookingValue: 195 },
    { range: '1-3 Days', noShows: 7, totalBookings: 125, rate: 5.6, avgBookingValue: 185 },
    { range: '4-7 Days', noShows: 4, totalBookings: 178, rate: 2.2, avgBookingValue: 210 },
    { range: '1-2 Weeks', noShows: 3, totalBookings: 215, rate: 1.4, avgBookingValue: 225 },
    { range: '2-4 Weeks', noShows: 2, totalBookings: 156, rate: 1.3, avgBookingValue: 238 },
    { range: '1+ Month', noShows: 2, totalBookings: 125, rate: 1.6, avgBookingValue: 245 },
  ],
  monthlyTrend: [
    { month: 'Jul', noShows: 5, rate: 3.8 },
    { month: 'Aug', noShows: 6, rate: 4.2 },
    { month: 'Sep', noShows: 4, rate: 3.1 },
    { month: 'Oct', noShows: 3, rate: 2.5 },
    { month: 'Nov', noShows: 2, rate: 1.9 },
    { month: 'Dec', noShows: 3, rate: 2.4 },
  ],
  recentNoShows: [
    { id: 1, guestName: 'John Smith', date: '2025-01-02', resource: 'Site A3', type: 'Tent', reason: 'No contact', value: 185 },
    { id: 2, guestName: 'Maria Garcia', date: '2024-12-28', resource: 'RV-05', type: 'RV Site', reason: 'Weather concern', value: 245 },
    { id: 3, guestName: 'James Wilson', date: '2024-12-22', resource: 'Pine Cabin', type: 'Cabin', reason: 'Emergency', value: 320 },
    { id: 4, guestName: 'Lisa Chen', date: '2024-12-18', resource: 'Site B2', type: 'Tent', reason: 'Unknown', value: 155 },
    { id: 5, guestName: 'Robert Brown', date: '2024-12-15', resource: 'RV-02', type: 'RV Site', reason: 'No contact', value: 198 },
  ],
  reasonBreakdown: [
    { reason: 'No contact / Unknown', count: 12, percentage: 52 },
    { reason: 'Weather concerns', count: 5, percentage: 22 },
    { reason: 'Emergency / Medical', count: 3, percentage: 13 },
    { reason: 'Travel issues', count: 2, percentage: 9 },
    { reason: 'Other', count: 1, percentage: 4 },
  ],
};

// Comparison period data
const previousPeriodData = {
  summary: {
    noShows: 28,
    noShowRate: 3.2,
    revenueImpact: 5920,
  },
};

export default function NoShowAnalysisPage() {
  const [dateRange, setDateRange] = useState({
    start: '2024-07-01',
    end: '2025-01-03',
  });
  const [viewMode, setViewMode] = useState<'overview' | 'details' | 'patterns'>('overview');

  const data = mockNoShowData;
  const rateChange = previousPeriodData.summary.noShowRate - data.summary.noShowRate;
  const rateChangePercent = ((rateChange / previousPeriodData.summary.noShowRate) * 100).toFixed(1);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const handleExport = (format: 'csv' | 'pdf') => {
    alert(`Exporting no-show report as ${format.toUpperCase()}...`);
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/admin/reports"
            className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-2"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Reports
          </Link>
          <h1 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl flex items-center gap-2">
            <XOctagon className="h-8 w-8 text-red-600" />
            No-Show Analysis
          </h1>
          <p className="mt-1 text-gray-600">
            {formatDate(dateRange.start)} - {formatDate(dateRange.end)}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => handleExport('csv')}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button
            onClick={() => handleExport('pdf')}
            className="inline-flex items-center gap-2 rounded-lg bg-[#2C5530] px-4 py-2 text-sm font-medium text-white hover:bg-[#234425]"
          >
            <Download className="h-4 w-4" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Date Range & View Mode */}
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="rounded-lg border border-gray-300 px-3 py-2 focus:border-[#2C5530] focus:outline-none focus:ring-1 focus:ring-[#2C5530]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="rounded-lg border border-gray-300 px-3 py-2 focus:border-[#2C5530] focus:outline-none focus:ring-1 focus:ring-[#2C5530]"
            />
          </div>
        </div>
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          {(['overview', 'details', 'patterns'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                viewMode === mode
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {mode === 'overview' && 'Overview'}
              {mode === 'details' && 'Details'}
              {mode === 'patterns' && 'Patterns'}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-lg bg-red-100">
              <XOctagon className="h-5 w-5 text-red-600" />
            </div>
            <div className={`flex items-center gap-1 text-sm ${rateChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {rateChange > 0 ? <TrendingDown className="h-4 w-4" /> : <TrendingUp className="h-4 w-4" />}
              {Math.abs(parseFloat(rateChangePercent))}%
            </div>
          </div>
          <p className="mt-4 text-2xl font-bold text-gray-900">{data.summary.noShowRate}%</p>
          <p className="text-sm text-gray-500">No-Show Rate</p>
          <p className="text-xs text-gray-400 mt-1">
            {data.summary.noShows} of {data.summary.totalBookings} bookings
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-lg bg-amber-100">
              <DollarSign className="h-5 w-5 text-amber-600" />
            </div>
          </div>
          <p className="mt-4 text-2xl font-bold text-gray-900">${data.summary.revenueImpact.toLocaleString()}</p>
          <p className="text-sm text-gray-500">Revenue Impact</p>
          <p className="text-xs text-gray-400 mt-1">Lost from no-shows</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-lg bg-blue-100">
              <Users className="h-5 w-5 text-blue-600" />
            </div>
          </div>
          <p className="mt-4 text-2xl font-bold text-gray-900">{data.summary.noShows}</p>
          <p className="text-sm text-gray-500">Total No-Shows</p>
          <p className="text-xs text-gray-400 mt-1">In selected period</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-lg bg-purple-100">
              <DollarSign className="h-5 w-5 text-purple-600" />
            </div>
          </div>
          <p className="mt-4 text-2xl font-bold text-gray-900">${data.summary.avgBookingValue}</p>
          <p className="text-sm text-gray-500">Avg No-Show Value</p>
          <p className="text-xs text-gray-400 mt-1">Per booking lost</p>
        </div>
      </div>

      {viewMode === 'overview' && (
        <>
          {/* By Resource Type */}
          <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-gray-500" />
              No-Shows by Resource Type
            </h3>
            <div className="space-y-4">
              {data.byResourceType.map((type) => {
                const Icon = type.icon;
                const percentage = (type.noShows / data.summary.noShows) * 100;
                return (
                  <div key={type.id} className="flex items-center gap-4">
                    <div className="flex items-center gap-2 w-40">
                      <div className="p-2 rounded-lg" style={{ backgroundColor: `${type.color}20` }}>
                        <Icon className="h-4 w-4" style={{ color: type.color }} />
                      </div>
                      <span className="text-sm font-medium text-gray-700">{type.name}</span>
                    </div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${percentage}%`, backgroundColor: type.color }}
                        />
                      </div>
                    </div>
                    <div className="text-right w-32">
                      <span className="text-sm font-semibold text-gray-900">{type.noShows} no-shows</span>
                      <span className="text-xs text-gray-500 block">{type.rate}% rate</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* By Booking Source */}
          <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Target className="h-5 w-5 text-gray-500" />
              No-Shows by Booking Source
            </h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Source</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">No-Shows</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Total Bookings</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Rate</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Revenue Lost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {data.byBookingSource.map((source, idx) => (
                    <tr key={idx} className={source.rate > 4 ? 'bg-red-50' : ''}>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{source.source}</td>
                      <td className="px-4 py-3 text-sm text-right text-gray-900">{source.noShows}</td>
                      <td className="px-4 py-3 text-sm text-right text-gray-500">{source.totalBookings}</td>
                      <td className="px-4 py-3 text-sm text-right">
                        <span className={`font-medium ${source.rate > 4 ? 'text-red-600' : source.rate > 2.5 ? 'text-amber-600' : 'text-green-600'}`}>
                          {source.rate}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-right text-gray-900">${source.revenue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {viewMode === 'details' && (
        <>
          {/* Recent No-Shows */}
          <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-gray-500" />
              Recent No-Shows
            </h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Guest</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Date</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Resource</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Type</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Reason</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {data.recentNoShows.map((noShow) => (
                    <tr key={noShow.id}>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{noShow.guestName}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">{formatDate(noShow.date)}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{noShow.resource}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">{noShow.type}</td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                          {noShow.reason}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-right font-medium text-gray-900">${noShow.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Reason Breakdown */}
          <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <PieChart className="h-5 w-5 text-gray-500" />
              No-Show Reasons
            </h3>
            <div className="space-y-3">
              {data.reasonBreakdown.map((reason, idx) => (
                <div key={idx} className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-700">{reason.reason}</span>
                      <span className="text-gray-500">{reason.count} ({reason.percentage}%)</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-red-500 rounded-full"
                        style={{ width: `${reason.percentage}%`, opacity: 1 - idx * 0.15 }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {viewMode === 'patterns' && (
        <>
          {/* By Lead Time */}
          <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-gray-500" />
              No-Shows by Lead Time
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              Time between booking creation and check-in date
            </p>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Lead Time</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">No-Shows</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Total</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Rate</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Avg Value</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Risk</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {data.byLeadTime.map((lt, idx) => (
                    <tr key={idx} className={lt.rate > 5 ? 'bg-red-50' : ''}>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{lt.range}</td>
                      <td className="px-4 py-3 text-sm text-right text-gray-900">{lt.noShows}</td>
                      <td className="px-4 py-3 text-sm text-right text-gray-500">{lt.totalBookings}</td>
                      <td className="px-4 py-3 text-sm text-right">
                        <span className={`font-medium ${lt.rate > 5 ? 'text-red-600' : lt.rate > 2 ? 'text-amber-600' : 'text-green-600'}`}>
                          {lt.rate}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-right text-gray-900">${lt.avgBookingValue}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                          lt.rate > 5 ? 'bg-red-100 text-red-700' :
                          lt.rate > 2 ? 'bg-amber-100 text-amber-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {lt.rate > 5 ? 'High' : lt.rate > 2 ? 'Medium' : 'Low'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Monthly Trend */}
          <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-gray-500" />
              Monthly Trend
            </h3>
            <div className="flex items-end gap-4 h-48">
              {data.monthlyTrend.map((month, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center">
                  <div className="w-full bg-gray-100 rounded-t relative" style={{ height: `${(month.rate / 5) * 100}%`, minHeight: '20px' }}>
                    <div
                      className={`absolute inset-0 rounded-t ${month.rate > 3.5 ? 'bg-red-500' : month.rate > 2.5 ? 'bg-amber-500' : 'bg-green-500'}`}
                    />
                    <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs font-medium text-gray-700">
                      {month.rate}%
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-gray-500">{month.month}</div>
                  <div className="text-xs text-gray-400">{month.noShows}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Insights & Recommendations */}
          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-6">
            <h3 className="font-semibold text-amber-900 mb-3 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Insights & Recommendations
            </h3>
            <ul className="space-y-2 text-sm text-amber-800">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-500 flex-shrink-0" />
                <span>
                  <strong>High-risk source:</strong> Third-Party OTA bookings have a 5.8% no-show rate - consider requiring deposits for OTA reservations.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-500 flex-shrink-0" />
                <span>
                  <strong>Same-day bookings:</strong> 10.4% no-show rate suggests requiring payment in full or deposits for last-minute reservations.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-500 flex-shrink-0" />
                <span>
                  <strong>Improving trend:</strong> No-show rate dropped from 3.2% to 2.7% - your policies are working!
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-500 flex-shrink-0" />
                <span>
                  <strong>Contact improvement:</strong> 52% of no-shows had no contact - consider automated check-in reminders 24-48 hours before arrival.
                </span>
              </li>
            </ul>
          </div>
        </>
      )}

      {/* Period Comparison */}
      <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Period Comparison</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-500">Previous Period Rate</p>
            <p className="text-2xl font-bold text-gray-400">{previousPeriodData.summary.noShowRate}%</p>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <p className="text-sm text-green-600">Current Period Rate</p>
            <p className="text-2xl font-bold text-green-600">{data.summary.noShowRate}%</p>
          </div>
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-600">Improvement</p>
            <p className="text-2xl font-bold text-blue-600">
              {rateChange > 0 ? '↓' : '↑'} {Math.abs(rateChange).toFixed(1)}%
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
