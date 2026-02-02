'use client';

import { useState } from 'react';
import {
  ArrowLeft,
  Download,
  Clock,
  Calendar,
  TrendingUp,
  TrendingDown,
  DollarSign,
  BarChart3,
  PieChart,
  Target,
  AlertTriangle,
  Lightbulb,
  Tent,
  Truck,
  Home,
  XCircle,
} from 'lucide-react';
import Link from 'next/link';

// Mock lead time data
const mockLeadTimeData = {
  summary: {
    averageLeadTime: 14.3,
    medianLeadTime: 11,
    totalBookings: 847,
    sameDayBookings: 48,
    advanceBookings: 125,
    optimalLeadTime: '2-4 weeks',
    changeFromPrevPeriod: 2.1,
  },
  distribution: [
    { bucket: 'Same Day', days: '0', count: 48, percentage: 5.7, revenue: 9360, avgValue: 195, cancellationRate: 8.3, color: '#ef4444' },
    { bucket: '1-3 Days', days: '1-3', count: 125, percentage: 14.8, revenue: 23125, avgValue: 185, cancellationRate: 5.6, color: '#f97316' },
    { bucket: '4-7 Days', days: '4-7', count: 178, percentage: 21.0, revenue: 37380, avgValue: 210, cancellationRate: 4.2, color: '#f59e0b' },
    { bucket: '1-2 Weeks', days: '8-14', count: 215, percentage: 25.4, revenue: 48375, avgValue: 225, cancellationRate: 3.1, color: '#84cc16' },
    { bucket: '2-4 Weeks', days: '15-30', count: 156, percentage: 18.4, revenue: 37128, avgValue: 238, cancellationRate: 2.8, color: '#22c55e' },
    { bucket: '1-2 Months', days: '31-60', count: 85, percentage: 10.0, revenue: 20825, avgValue: 245, cancellationRate: 3.5, color: '#14b8a6' },
    { bucket: '2+ Months', days: '60+', count: 40, percentage: 4.7, revenue: 10400, avgValue: 260, cancellationRate: 4.8, color: '#3b82f6' },
  ],
  byResourceType: [
    { id: 'tent', name: 'Tent Campsite', icon: Tent, avgLeadTime: 12.5, revenue: 65420, bookings: 420, color: '#22c55e' },
    { id: 'rv', name: 'RV Site', icon: Truck, avgLeadTime: 18.2, revenue: 54150, bookings: 285, color: '#3b82f6' },
    { id: 'cabin', name: 'Rustic Cabin', icon: Home, avgLeadTime: 21.8, revenue: 67023, bookings: 142, color: '#f59e0b' },
  ],
  byBookingSource: [
    { source: 'Direct Website', avgLeadTime: 16.5, bookings: 425, revenue: 89250, cancellationRate: 3.2 },
    { source: 'Phone Booking', avgLeadTime: 8.3, bookings: 189, revenue: 35910, cancellationRate: 2.1 },
    { source: 'Third-Party OTA', avgLeadTime: 21.2, bookings: 156, revenue: 32760, cancellationRate: 5.8 },
    { source: 'Walk-In', avgLeadTime: 0.3, bookings: 52, revenue: 10140, cancellationRate: 1.9 },
    { source: 'Group Booking', avgLeadTime: 45.6, bookings: 25, revenue: 18533, cancellationRate: 4.0 },
  ],
  bySeason: [
    { season: 'Peak (Jun-Aug)', avgLeadTime: 28.5, bookings: 312, percentAdvanced: 68 },
    { season: 'Shoulder (Apr-May, Sep-Oct)', avgLeadTime: 14.2, bookings: 285, percentAdvanced: 45 },
    { season: 'Off-Peak (Nov-Mar)', avgLeadTime: 8.1, bookings: 250, percentAdvanced: 28 },
  ],
  monthlyTrend: [
    { month: 'Jul', avgLeadTime: 22.5, bookings: 145 },
    { month: 'Aug', avgLeadTime: 26.3, bookings: 152 },
    { month: 'Sep', avgLeadTime: 15.8, bookings: 128 },
    { month: 'Oct', avgLeadTime: 12.4, bookings: 115 },
    { month: 'Nov', avgLeadTime: 9.2, bookings: 98 },
    { month: 'Dec', avgLeadTime: 11.6, bookings: 112 },
    { month: 'Jan', avgLeadTime: 14.3, bookings: 97 },
  ],
  revenueByLeadTime: [
    { bucket: 'Same Day', revenue: 9360, revenuePerBooking: 195 },
    { bucket: '1-3 Days', revenue: 23125, revenuePerBooking: 185 },
    { bucket: '4-7 Days', revenue: 37380, revenuePerBooking: 210 },
    { bucket: '1-2 Weeks', revenue: 48375, revenuePerBooking: 225 },
    { bucket: '2-4 Weeks', revenue: 37128, revenuePerBooking: 238 },
    { bucket: '1-2 Months', revenue: 20825, revenuePerBooking: 245 },
    { bucket: '2+ Months', revenue: 10400, revenuePerBooking: 260 },
  ],
};

// Insights based on the data
const insights = [
  {
    type: 'positive',
    title: 'Optimal Booking Window',
    message: 'Bookings made 2-4 weeks in advance have the highest average value ($238) and lowest cancellation rate (2.8%). Consider promoting early booking discounts for this window.',
  },
  {
    type: 'warning',
    title: 'Same-Day Risk',
    message: 'Same-day bookings have an 8.3% cancellation rate and 18% lower average value. Consider requiring full payment for last-minute reservations.',
  },
  {
    type: 'info',
    title: 'Cabin Premium',
    message: 'Rustic Cabins have the longest average lead time (21.8 days), indicating guests plan cabin stays further in advance. Use this insight for targeted marketing.',
  },
  {
    type: 'positive',
    title: 'Peak Season Planning',
    message: '68% of peak season bookings are made 2+ weeks in advance. Your guests plan ahead for summer - consider early bird promotions.',
  },
];

export default function LeadTimeAnalysisPage() {
  const [dateRange, setDateRange] = useState({
    start: '2024-07-01',
    end: '2026-01-03',
  });
  const [viewMode, setViewMode] = useState<'distribution' | 'sources' | 'seasons' | 'insights'>('distribution');
  const data = mockLeadTimeData;

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const handleExport = (format: 'csv' | 'pdf') => {
    // Generate CSV content
    if (format === 'csv') {
      const headers = ['Lead Time Bucket', 'Days', 'Bookings', 'Percentage', 'Revenue', 'Avg Value', 'Cancellation Rate'];
      const rows = data.distribution.map(d => [
        d.bucket,
        d.days,
        d.count,
        `${d.percentage}%`,
        `$${d.revenue}`,
        `$${d.avgValue}`,
        `${d.cancellationRate}%`,
      ]);
      const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lead-time-analysis-${dateRange.start}-${dateRange.end}.csv`;
      a.click();
    } else {
      alert(`Exporting lead time report as ${format.toUpperCase()}...`);
    }
  };

  const maxDistributionCount = Math.max(...data.distribution.map(d => d.count));
  const totalRevenue = data.distribution.reduce((sum, d) => sum + d.revenue, 0);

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
            <Clock className="h-8 w-8 text-blue-600" />
            Lead Time Booking Analysis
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
          {(['distribution', 'sources', 'seasons', 'insights'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                viewMode === mode
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {mode === 'distribution' && 'Distribution'}
              {mode === 'sources' && 'By Source'}
              {mode === 'seasons' && 'Seasonal'}
              {mode === 'insights' && 'Insights'}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-lg bg-blue-100">
              <Clock className="h-5 w-5 text-blue-600" />
            </div>
            <div className={`flex items-center gap-1 text-sm ${data.summary.changeFromPrevPeriod > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {data.summary.changeFromPrevPeriod > 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
              {Math.abs(data.summary.changeFromPrevPeriod)} days
            </div>
          </div>
          <p className="mt-4 text-2xl font-bold text-gray-900">{data.summary.averageLeadTime} days</p>
          <p className="text-sm text-gray-500">Average Lead Time</p>
          <p className="text-xs text-gray-400 mt-1">Median: {data.summary.medianLeadTime} days</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-lg bg-green-100">
              <Calendar className="h-5 w-5 text-green-600" />
            </div>
          </div>
          <p className="mt-4 text-2xl font-bold text-gray-900">{data.summary.totalBookings}</p>
          <p className="text-sm text-gray-500">Total Bookings</p>
          <p className="text-xs text-gray-400 mt-1">In selected period</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-lg bg-amber-100">
              <Target className="h-5 w-5 text-amber-600" />
            </div>
          </div>
          <p className="mt-4 text-2xl font-bold text-gray-900">{data.summary.optimalLeadTime}</p>
          <p className="text-sm text-gray-500">Optimal Window</p>
          <p className="text-xs text-gray-400 mt-1">Best value & lowest cancellation</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-lg bg-red-100">
              <XCircle className="h-5 w-5 text-red-600" />
            </div>
          </div>
          <p className="mt-4 text-2xl font-bold text-gray-900">{data.summary.sameDayBookings}</p>
          <p className="text-sm text-gray-500">Same-Day Bookings</p>
          <p className="text-xs text-gray-400 mt-1">{((data.summary.sameDayBookings / data.summary.totalBookings) * 100).toFixed(1)}% of total</p>
        </div>
      </div>

      {viewMode === 'distribution' && (
        <>
          {/* Lead Time Distribution */}
          <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-gray-500" />
              Lead Time Distribution
            </h3>
            <p className="text-sm text-gray-500 mb-6">
              Time between booking creation and check-in date
            </p>
            <div className="space-y-4">
              {data.distribution.map((bucket) => {
                const barWidth = (bucket.count / maxDistributionCount) * 100;
                return (
                  <div key={bucket.bucket} className="flex items-center gap-4">
                    <div className="w-28 text-sm font-medium text-gray-700">{bucket.bucket}</div>
                    <div className="flex-1">
                      <div className="h-8 bg-gray-100 rounded-lg overflow-hidden relative">
                        <div
                          className="h-full rounded-lg transition-all duration-300"
                          style={{ width: `${barWidth}%`, backgroundColor: bucket.color }}
                        />
                        <div className="absolute inset-y-0 left-2 flex items-center">
                          <span className="text-xs font-medium text-white drop-shadow-sm">
                            {bucket.count} bookings
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right w-24">
                      <span className="text-sm font-semibold text-gray-900">{bucket.percentage}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Revenue by Lead Time */}
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-xl border border-gray-200 bg-white p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-gray-500" />
                Revenue Impact by Lead Time
              </h3>
              <div className="space-y-3">
                {data.distribution.map((bucket) => {
                  const revenuePercentage = (bucket.revenue / totalRevenue) * 100;
                  return (
                    <div key={bucket.bucket} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: bucket.color }} />
                        <span className="text-sm text-gray-700">{bucket.bucket}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-semibold text-gray-900">${bucket.revenue.toLocaleString()}</span>
                        <span className="text-xs text-gray-500 ml-2">({revenuePercentage.toFixed(1)}%)</span>
                      </div>
                    </div>
                  );
                })}
                <div className="pt-3 border-t border-gray-200 flex justify-between">
                  <span className="text-sm font-semibold text-gray-900">Total</span>
                  <span className="text-sm font-bold text-gray-900">${totalRevenue.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <XCircle className="h-5 w-5 text-gray-500" />
                Cancellation Rate by Lead Time
              </h3>
              <div className="space-y-3">
                {data.distribution.map((bucket) => (
                  <div key={bucket.bucket} className="flex items-center gap-4">
                    <div className="w-24 text-sm text-gray-700">{bucket.bucket}</div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            bucket.cancellationRate > 5 ? 'bg-red-500' :
                            bucket.cancellationRate > 3 ? 'bg-amber-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${(bucket.cancellationRate / 10) * 100}%` }}
                        />
                      </div>
                    </div>
                    <div className="w-16 text-right">
                      <span className={`text-sm font-medium ${
                        bucket.cancellationRate > 5 ? 'text-red-600' :
                        bucket.cancellationRate > 3 ? 'text-amber-600' : 'text-green-600'
                      }`}>
                        {bucket.cancellationRate}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* By Resource Type */}
          <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <PieChart className="h-5 w-5 text-gray-500" />
              Lead Time by Resource Type
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {data.byResourceType.map((type) => {
                const Icon = type.icon;
                return (
                  <div key={type.id} className="p-4 rounded-lg bg-gray-50">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2 rounded-lg" style={{ backgroundColor: `${type.color}20` }}>
                        <Icon className="h-5 w-5" style={{ color: type.color }} />
                      </div>
                      <span className="font-medium text-gray-900">{type.name}</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500">Avg Lead Time</span>
                        <span className="text-sm font-semibold text-gray-900">{type.avgLeadTime} days</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500">Total Revenue</span>
                        <span className="text-sm font-semibold text-gray-900">${type.revenue.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500">Bookings</span>
                        <span className="text-sm font-semibold text-gray-900">{type.bookings}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {viewMode === 'sources' && (
        <>
          {/* By Booking Source */}
          <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Target className="h-5 w-5 text-gray-500" />
              Lead Time by Booking Source
            </h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Source</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Avg Lead Time</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Bookings</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Revenue</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Cancellation Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {data.byBookingSource.map((source, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{source.source}</td>
                      <td className="px-4 py-3 text-sm text-right">
                        <span className={`font-semibold ${
                          source.avgLeadTime < 3 ? 'text-red-600' :
                          source.avgLeadTime < 14 ? 'text-amber-600' : 'text-green-600'
                        }`}>
                          {source.avgLeadTime} days
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-right text-gray-900">{source.bookings}</td>
                      <td className="px-4 py-3 text-sm text-right text-gray-900">${source.revenue.toLocaleString()}</td>
                      <td className="px-4 py-3 text-sm text-right">
                        <span className={`font-medium ${
                          source.cancellationRate > 4 ? 'text-red-600' :
                          source.cancellationRate > 2.5 ? 'text-amber-600' : 'text-green-600'
                        }`}>
                          {source.cancellationRate}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Source Insights */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-6">
              <h4 className="font-semibold text-blue-900 mb-3">Longest Lead Time</h4>
              <p className="text-3xl font-bold text-blue-600">Group Booking</p>
              <p className="text-sm text-blue-700 mt-2">45.6 days average - groups plan significantly further ahead</p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-6">
              <h4 className="font-semibold text-amber-900 mb-3">Shortest Lead Time</h4>
              <p className="text-3xl font-bold text-amber-600">Walk-In</p>
              <p className="text-sm text-amber-700 mt-2">0.3 days average - but lowest cancellation rate at 1.9%</p>
            </div>
          </div>
        </>
      )}

      {viewMode === 'seasons' && (
        <>
          {/* Lead Time by Season */}
          <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-gray-500" />
              Lead Time by Season
            </h3>
            <p className="text-sm text-gray-500 mb-6">
              How far in advance guests book for different seasons
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {data.bySeason.map((season, idx) => (
                <div key={idx} className={`p-6 rounded-lg ${
                  idx === 0 ? 'bg-orange-50 border border-orange-200' :
                  idx === 1 ? 'bg-yellow-50 border border-yellow-200' :
                  'bg-blue-50 border border-blue-200'
                }`}>
                  <h4 className={`font-semibold mb-4 ${
                    idx === 0 ? 'text-orange-900' :
                    idx === 1 ? 'text-yellow-900' :
                    'text-blue-900'
                  }`}>{season.season}</h4>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-500">Average Lead Time</p>
                      <p className={`text-2xl font-bold ${
                        idx === 0 ? 'text-orange-600' :
                        idx === 1 ? 'text-yellow-600' :
                        'text-blue-600'
                      }`}>{season.avgLeadTime} days</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Total Bookings</p>
                      <p className="text-lg font-semibold text-gray-900">{season.bookings}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Booked 2+ Weeks Ahead</p>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              idx === 0 ? 'bg-orange-500' :
                              idx === 1 ? 'bg-yellow-500' :
                              'bg-blue-500'
                            }`}
                            style={{ width: `${season.percentAdvanced}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-900">{season.percentAdvanced}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Monthly Trend */}
          <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-gray-500" />
              Monthly Lead Time Trend
            </h3>
            <div className="flex items-end gap-4 h-48 mt-8">
              {data.monthlyTrend.map((month, idx) => {
                const maxLeadTime = Math.max(...data.monthlyTrend.map(m => m.avgLeadTime));
                const heightPercent = (month.avgLeadTime / maxLeadTime) * 100;
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center">
                    <div className="relative w-full" style={{ height: `${heightPercent}%`, minHeight: '20px' }}>
                      <div className={`absolute inset-0 rounded-t ${
                        month.avgLeadTime > 20 ? 'bg-green-500' :
                        month.avgLeadTime > 12 ? 'bg-blue-500' :
                        'bg-amber-500'
                      }`} />
                      <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs font-medium text-gray-700 whitespace-nowrap">
                        {month.avgLeadTime}d
                      </div>
                    </div>
                    <div className="mt-2 text-xs text-gray-500">{month.month}</div>
                    <div className="text-xs text-gray-400">{month.bookings}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {viewMode === 'insights' && (
        <>
          {/* Pricing Strategy Insights */}
          <div className="mt-6 space-y-4">
            {insights.map((insight, idx) => (
              <div
                key={idx}
                className={`rounded-xl border p-6 ${
                  insight.type === 'positive' ? 'border-green-200 bg-green-50' :
                  insight.type === 'warning' ? 'border-amber-200 bg-amber-50' :
                  'border-blue-200 bg-blue-50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${
                    insight.type === 'positive' ? 'bg-green-100' :
                    insight.type === 'warning' ? 'bg-amber-100' :
                    'bg-blue-100'
                  }`}>
                    {insight.type === 'positive' && <TrendingUp className="h-5 w-5 text-green-600" />}
                    {insight.type === 'warning' && <AlertTriangle className="h-5 w-5 text-amber-600" />}
                    {insight.type === 'info' && <Lightbulb className="h-5 w-5 text-blue-600" />}
                  </div>
                  <div>
                    <h4 className={`font-semibold ${
                      insight.type === 'positive' ? 'text-green-900' :
                      insight.type === 'warning' ? 'text-amber-900' :
                      'text-blue-900'
                    }`}>{insight.title}</h4>
                    <p className={`mt-1 text-sm ${
                      insight.type === 'positive' ? 'text-green-700' :
                      insight.type === 'warning' ? 'text-amber-700' :
                      'text-blue-700'
                    }`}>{insight.message}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Recommendations */}
          <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-amber-500" />
              Pricing Strategy Recommendations
            </h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-sm font-medium text-blue-600">1</div>
                <div>
                  <p className="font-medium text-gray-900">Implement Early Bird Discounts</p>
                  <p className="text-sm text-gray-500">Offer 10-15% off for bookings made 30+ days in advance to encourage earlier planning.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-sm font-medium text-blue-600">2</div>
                <div>
                  <p className="font-medium text-gray-900">Require Deposits for Same-Day Bookings</p>
                  <p className="text-sm text-gray-500">Full payment or higher deposit for last-minute reservations to reduce no-show risk.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-sm font-medium text-blue-600">3</div>
                <div>
                  <p className="font-medium text-gray-900">Target OTA Customers</p>
                  <p className="text-sm text-gray-500">Third-party bookings book furthest ahead but have highest cancellation rate. Consider stricter policies.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-sm font-medium text-blue-600">4</div>
                <div>
                  <p className="font-medium text-gray-900">Seasonal Marketing Timing</p>
                  <p className="text-sm text-gray-500">Start peak season marketing 4-6 weeks early since guests book ~28 days ahead for summer.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Key Metrics Summary */}
          <div className="mt-6 rounded-xl border border-gray-200 bg-gray-50 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Key Lead Time Metrics</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-white rounded-lg">
                <p className="text-2xl font-bold text-blue-600">{data.summary.averageLeadTime}d</p>
                <p className="text-sm text-gray-500">Avg Lead Time</p>
              </div>
              <div className="text-center p-4 bg-white rounded-lg">
                <p className="text-2xl font-bold text-green-600">$238</p>
                <p className="text-sm text-gray-500">Best Avg Value</p>
                <p className="text-xs text-gray-400">(2-4 weeks)</p>
              </div>
              <div className="text-center p-4 bg-white rounded-lg">
                <p className="text-2xl font-bold text-amber-600">2.8%</p>
                <p className="text-sm text-gray-500">Lowest Cancel Rate</p>
                <p className="text-xs text-gray-400">(2-4 weeks)</p>
              </div>
              <div className="text-center p-4 bg-white rounded-lg">
                <p className="text-2xl font-bold text-red-600">8.3%</p>
                <p className="text-sm text-gray-500">Same-Day Cancel</p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
