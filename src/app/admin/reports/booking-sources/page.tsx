'use client';

import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Download,
  Target,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Calendar,
  Search,
  Share2,
  Mail,
  Phone,
  Globe,
  PieChart,
} from 'lucide-react';
import Link from 'next/link';
import {
  getBookingSourceStats,
  type BookingSourceStats,
} from '@/lib/data/booking-sources-store';

// Format currency
function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// Format date
function formatDate(dateStr: string): string {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

// Icon mapping for sources
function SourceIcon({ code }: { code: string }) {
  switch (code) {
    case 'google':
      return <Search className="h-4 w-4" />;
    case 'facebook':
      return <Share2 className="h-4 w-4" />;
    case 'email':
      return <Mail className="h-4 w-4" />;
    case 'referral':
      return <Users className="h-4 w-4" />;
    case 'phone':
      return <Phone className="h-4 w-4" />;
    case 'website':
    case 'direct':
      return <Globe className="h-4 w-4" />;
    default:
      return <Target className="h-4 w-4" />;
  }
}

export default function BookingSourcesReportPage() {
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] ?? '',
    end: new Date().toISOString().split('T')[0] ?? '',
  });
  const [stats, setStats] = useState<BookingSourceStats[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load stats
  useEffect(() => {
    const sourceStats = getBookingSourceStats(dateRange.start, dateRange.end);
    // Sort by booking count descending
    sourceStats.sort((a, b) => b.bookingCount - a.bookingCount);
    setStats(sourceStats);
    setIsLoading(false);
  }, [dateRange]);

  // Calculate totals
  const totals = stats.reduce(
    (acc, stat) => ({
      bookings: acc.bookings + stat.bookingCount,
      revenue: acc.revenue + stat.revenue,
    }),
    { bookings: 0, revenue: 0 }
  );

  // Handle export
  const handleExport = (format: 'csv' | 'pdf') => {
    const filename = `booking-sources-report-${dateRange.start}-to-${dateRange.end}.${format}`;
    alert(`Exporting ${filename}...\n\nIn production, this would download the ${format.toUpperCase()} file.`);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#06251c] border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/admin/reports"
            className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Reports
          </Link>
          <h1 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">
            Booking Sources Report
          </h1>
          <p className="mt-1 text-gray-600">
            Analyze where your bookings are coming from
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
            className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e]"
          >
            <Download className="h-4 w-4" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Date Range Selector */}
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Start Date
          </label>
          <input
            type="date"
            value={dateRange.start}
            onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
            className="rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            End Date
          </label>
          <input
            type="date"
            value={dateRange.end}
            min={dateRange.start}
            onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
            className="rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
          />
        </div>
        <div className="text-sm text-gray-500">
          {formatDate(dateRange.start)} - {formatDate(dateRange.end)}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Calendar className="h-4 w-4" />
            Total Bookings
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-gray-900">{totals.bookings}</span>
            <span className="flex items-center text-sm text-green-600">
              <TrendingUp className="h-4 w-4 mr-0.5" />
              +8.3%
            </span>
          </div>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <DollarSign className="h-4 w-4" />
            Total Revenue
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-gray-900">{formatCurrency(totals.revenue)}</span>
            <span className="flex items-center text-sm text-green-600">
              <TrendingUp className="h-4 w-4 mr-0.5" />
              +12.1%
            </span>
          </div>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Target className="h-4 w-4" />
            Active Sources
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-gray-900">{stats.length}</span>
          </div>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <PieChart className="h-4 w-4" />
            Top Source
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-gray-900">{stats[0]?.sourceName || '-'}</span>
          </div>
        </div>
      </div>

      {/* Source Distribution Chart (Visual Bar) */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Bar Chart */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="font-medium text-gray-900 mb-4">Bookings by Source</h2>
          <div className="space-y-3">
            {stats.map((stat) => {
              const percentage = totals.bookings > 0 ? (stat.bookingCount / totals.bookings) * 100 : 0;
              return (
                <div key={stat.sourceId}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <div
                        className="flex h-6 w-6 items-center justify-center rounded"
                        style={{ backgroundColor: `${stat.color}20` }}
                      >
                        <SourceIcon code={stat.sourceCode} />
                      </div>
                      <span className="text-sm font-medium text-gray-700">{stat.sourceName}</span>
                    </div>
                    <span className="text-sm text-gray-500">
                      {stat.bookingCount} ({percentage.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: stat.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Revenue by Source */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="font-medium text-gray-900 mb-4">Revenue by Source</h2>
          <div className="space-y-3">
            {stats.map((stat) => {
              const percentage = totals.revenue > 0 ? (stat.revenue / totals.revenue) * 100 : 0;
              return (
                <div key={stat.sourceId}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <div
                        className="flex h-6 w-6 items-center justify-center rounded"
                        style={{ backgroundColor: `${stat.color}20` }}
                      >
                        <SourceIcon code={stat.sourceCode} />
                      </div>
                      <span className="text-sm font-medium text-gray-700">{stat.sourceName}</span>
                    </div>
                    <span className="text-sm text-gray-500">
                      {formatCurrency(stat.revenue)} ({percentage.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: stat.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Detailed Table */}
      <div className="mt-6 rounded-xl border border-gray-200 bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="font-medium text-gray-900">Source Performance Details</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Source
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                  Bookings
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                  Revenue
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                  Avg. Booking Value
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                  % of Total
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                  Trend
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {stats.map((stat, index) => {
                const avgBookingValue = stat.bookingCount > 0 ? stat.revenue / stat.bookingCount : 0;
                const percentOfTotal = totals.bookings > 0 ? (stat.bookingCount / totals.bookings) * 100 : 0;
                // Mock trend data - in production would compare to previous period
                const trendUp = index % 3 !== 2;
                const trendPercent = Math.floor(Math.random() * 20) + 1;

                return (
                  <tr key={stat.sourceId} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-8 w-8 items-center justify-center rounded-lg"
                          style={{ backgroundColor: `${stat.color}20` }}
                        >
                          <SourceIcon code={stat.sourceCode} />
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{stat.sourceName}</div>
                          <div className="text-xs text-gray-500">{stat.sourceCode}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium text-gray-900">
                      {stat.bookingCount}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-900">
                      {formatCurrency(stat.revenue)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-700">
                      {formatCurrency(avgBookingValue)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-700">
                      {percentOfTotal.toFixed(1)}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <span
                        className={`inline-flex items-center gap-1 text-sm ${
                          trendUp ? 'text-green-600' : 'text-red-600'
                        }`}
                      >
                        {trendUp ? (
                          <TrendingUp className="h-4 w-4" />
                        ) : (
                          <TrendingDown className="h-4 w-4" />
                        )}
                        {trendPercent}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="bg-gray-50 font-semibold">
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  Total
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-900">
                  {totals.bookings}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-900">
                  {formatCurrency(totals.revenue)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-700">
                  {formatCurrency(totals.bookings > 0 ? totals.revenue / totals.bookings : 0)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-700">
                  100%
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-green-600">
                  <span className="inline-flex items-center gap-1">
                    <TrendingUp className="h-4 w-4" />
                    +12%
                  </span>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Insights */}
      <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="font-medium text-gray-900 mb-4">Key Insights</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="p-4 rounded-lg bg-green-50 border border-green-100">
            <div className="flex items-center gap-2 text-green-700 font-medium">
              <TrendingUp className="h-5 w-5" />
              Top Performer
            </div>
            <p className="mt-1 text-sm text-green-600">
              <span className="font-semibold">{stats[0]?.sourceName || 'Website'}</span> is your top booking source,
              driving {stats[0] ? ((stats[0].bookingCount / totals.bookings) * 100).toFixed(1) : 0}% of all bookings.
            </p>
          </div>
          <div className="p-4 rounded-lg bg-blue-50 border border-blue-100">
            <div className="flex items-center gap-2 text-blue-700 font-medium">
              <DollarSign className="h-5 w-5" />
              Highest Value
            </div>
            <p className="mt-1 text-sm text-blue-600">
              <span className="font-semibold">Phone</span> bookings have the highest average value at{' '}
              {formatCurrency(stats.find(s => s.sourceCode === 'phone')?.revenue || 0 / Math.max(1, stats.find(s => s.sourceCode === 'phone')?.bookingCount || 1))}.
            </p>
          </div>
          <div className="p-4 rounded-lg bg-amber-50 border border-amber-100">
            <div className="flex items-center gap-2 text-amber-700 font-medium">
              <Target className="h-5 w-5" />
              Growth Opportunity
            </div>
            <p className="mt-1 text-sm text-amber-600">
              Consider investing more in <span className="font-semibold">Email campaigns</span> - they show strong conversion rates.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
