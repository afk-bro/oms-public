'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Calendar,
  Download,
  Filter,
  Home,
  Tent,
  Truck,
  ChevronDown,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';

// ADR data types
interface ADRDataPoint {
  date: string;
  adr: number;
  revenue: number;
  roomNights: number;
}

interface ADRByResourceType {
  type: string;
  name: string;
  adr: number;
  change: number;
  roomNights: number;
  revenue: number;
  icon: typeof Home;
  color: string;
}

interface ADRByDayOfWeek {
  day: string;
  adr: number;
  index: number;
}

// Mock data generator
const generateADRData = (startDate: Date, endDate: Date): ADRDataPoint[] => {
  const data: ADRDataPoint[] = [];
  const current = new Date(startDate);

  while (current <= endDate) {
    const dayOfWeek = current.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 5 || dayOfWeek === 6;
    const baseADR = isWeekend ? 85 : 65;
    const variance = (Math.random() - 0.5) * 20;
    const adr = Math.round(baseADR + variance);
    const roomNights = Math.floor(15 + Math.random() * 12);

    data.push({
      date: current.toISOString().split('T')[0] ?? '',
      adr,
      roomNights,
      revenue: adr * roomNights,
    });

    current.setDate(current.getDate() + 1);
  }

  return data;
};

// Mock ADR by resource type
const mockADRByResourceType: ADRByResourceType[] = [
  { type: 'tent', name: 'Tent Campsites', adr: 45, change: 8.2, roomNights: 420, revenue: 18900, icon: Tent, color: '#22c55e' },
  { type: 'rv', name: 'RV Sites', adr: 65, change: -2.1, roomNights: 280, revenue: 18200, icon: Truck, color: '#3b82f6' },
  { type: 'cabin', name: 'Rustic Cabins', adr: 125, change: 12.5, roomNights: 150, revenue: 18750, icon: Home, color: '#f59e0b' },
];

// Mock ADR by day of week
const mockADRByDayOfWeek: ADRByDayOfWeek[] = [
  { day: 'Sunday', adr: 78, index: 0 },
  { day: 'Monday', adr: 52, index: 1 },
  { day: 'Tuesday', adr: 48, index: 2 },
  { day: 'Wednesday', adr: 55, index: 3 },
  { day: 'Thursday', adr: 62, index: 4 },
  { day: 'Friday', adr: 95, index: 5 },
  { day: 'Saturday', adr: 105, index: 6 },
];

export default function ADRReportPage() {
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d' | '12m' | 'custom'>('30d');
  const [resourceTypeFilter, setResourceTypeFilter] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);

  // Calculate date range
  const dateRangeConfig = useMemo(() => {
    const end = new Date();
    const start = new Date();

    switch (dateRange) {
      case '7d':
        start.setDate(end.getDate() - 7);
        break;
      case '30d':
        start.setDate(end.getDate() - 30);
        break;
      case '90d':
        start.setDate(end.getDate() - 90);
        break;
      case '12m':
        start.setFullYear(end.getFullYear() - 1);
        break;
      default:
        start.setDate(end.getDate() - 30);
    }

    return { start, end };
  }, [dateRange]);

  // Generate ADR data
  const adrData = useMemo(() => {
    return generateADRData(dateRangeConfig.start, dateRangeConfig.end);
  }, [dateRangeConfig]);

  // Calculate summary stats
  const summaryStats = useMemo(() => {
    const totalRevenue = adrData.reduce((sum, d) => sum + d.revenue, 0);
    const totalRoomNights = adrData.reduce((sum, d) => sum + d.roomNights, 0);
    const avgADR = totalRoomNights > 0 ? totalRevenue / totalRoomNights : 0;

    // Calculate previous period for comparison
    const midPoint = Math.floor(adrData.length / 2);
    const currentPeriod = adrData.slice(midPoint);
    const previousPeriod = adrData.slice(0, midPoint);

    const currentADR = currentPeriod.reduce((sum, d) => sum + d.revenue, 0) /
      currentPeriod.reduce((sum, d) => sum + d.roomNights, 0) || 0;
    const previousADR = previousPeriod.reduce((sum, d) => sum + d.revenue, 0) /
      previousPeriod.reduce((sum, d) => sum + d.roomNights, 0) || 0;

    const change = previousADR > 0 ? ((currentADR - previousADR) / previousADR) * 100 : 0;

    const highestADR = Math.max(...adrData.map(d => d.adr));
    const lowestADR = Math.min(...adrData.map(d => d.adr));

    return {
      avgADR,
      change,
      totalRevenue,
      totalRoomNights,
      highestADR,
      lowestADR,
    };
  }, [adrData]);

  const handleExport = () => {
    // Generate CSV
    const headers = ['Date', 'ADR', 'Room Nights', 'Revenue'];
    const rows = adrData.map(d => [d.date, d.adr.toFixed(2), d.roomNights, d.revenue.toFixed(2)]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `adr-report-${dateRange}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/reports"
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="font-serif text-2xl font-bold text-gray-900">ADR Report</h1>
            <p className="mt-1 text-sm text-gray-600">
              Average Daily Rate analysis and trends
            </p>
          </div>
        </div>
        <button
          onClick={handleExport}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white p-1">
          {(['7d', '30d', '90d', '12m'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setDateRange(range)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                dateRange === range
                  ? 'bg-forest-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : range === '90d' ? '90 Days' : '12 Months'}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <Filter className="h-4 w-4" />
          Filters
          <ChevronDown className={`h-4 w-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {showFilters && (
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Resource Type</label>
              <select
                value={resourceTypeFilter}
                onChange={(e) => setResourceTypeFilter(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              >
                <option value="all">All Types</option>
                <option value="tent">Tent Campsites</option>
                <option value="rv">RV Sites</option>
                <option value="cabin">Rustic Cabins</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-2">
              <DollarSign className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                ${summaryStats.avgADR.toFixed(2)}
              </p>
              <p className="text-sm text-gray-500">Average ADR</p>
            </div>
          </div>
          <div className={`mt-3 flex items-center gap-1 text-sm ${summaryStats.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {summaryStats.change >= 0 ? (
              <ArrowUpRight className="h-4 w-4" />
            ) : (
              <ArrowDownRight className="h-4 w-4" />
            )}
            {Math.abs(summaryStats.change).toFixed(1)}% vs previous period
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-2">
              <TrendingUp className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                ${summaryStats.highestADR}
              </p>
              <p className="text-sm text-gray-500">Highest ADR</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-amber-100 p-2">
              <TrendingDown className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                ${summaryStats.lowestADR}
              </p>
              <p className="text-sm text-gray-500">Lowest ADR</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-purple-100 p-2">
              <Calendar className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {summaryStats.totalRoomNights.toLocaleString()}
              </p>
              <p className="text-sm text-gray-500">Room Nights</p>
            </div>
          </div>
        </div>
      </div>

      {/* ADR by Resource Type */}
      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 p-4">
          <h2 className="font-semibold text-gray-900">ADR by Resource Type</h2>
          <p className="text-sm text-gray-500">Compare average daily rates across different accommodation types</p>
        </div>
        <div className="divide-y divide-gray-100">
          {mockADRByResourceType.map((type) => {
            const Icon = type.icon;
            return (
              <div key={type.type} className="flex items-center justify-between p-4 hover:bg-gray-50">
                <div className="flex items-center gap-4">
                  <div className="rounded-lg p-2" style={{ backgroundColor: `${type.color}20` }}>
                    <Icon className="h-5 w-5" style={{ color: type.color }} />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{type.name}</p>
                    <p className="text-sm text-gray-500">{type.roomNights} room nights</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold text-gray-900">${type.adr.toFixed(2)}</p>
                  <p className={`flex items-center justify-end gap-1 text-sm ${type.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {type.change >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                    {Math.abs(type.change).toFixed(1)}%
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ADR by Day of Week */}
      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 p-4">
          <h2 className="font-semibold text-gray-900">ADR by Day of Week</h2>
          <p className="text-sm text-gray-500">Identify pricing patterns throughout the week</p>
        </div>
        <div className="p-4">
          <div className="flex items-end justify-between gap-2 h-48">
            {mockADRByDayOfWeek.map((day) => {
              const maxADR = Math.max(...mockADRByDayOfWeek.map(d => d.adr));
              const heightPercent = (day.adr / maxADR) * 100;
              const isWeekend = day.index === 0 || day.index === 5 || day.index === 6;

              return (
                <div key={day.day} className="flex-1 flex flex-col items-center gap-2">
                  <div className="w-full relative" style={{ height: `${heightPercent}%`, minHeight: '20px' }}>
                    <div
                      className={`absolute bottom-0 w-full rounded-t-lg ${isWeekend ? 'bg-green-500' : 'bg-blue-500'}`}
                      style={{ height: '100%' }}
                    />
                    <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-medium text-gray-700">
                      ${day.adr}
                    </span>
                  </div>
                  <span className="text-xs text-gray-500">{day.day.slice(0, 3)}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex items-center justify-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded bg-blue-500" />
              <span className="text-gray-600">Weekday</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded bg-green-500" />
              <span className="text-gray-600">Weekend</span>
            </div>
          </div>
        </div>
      </div>

      {/* ADR Trend */}
      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 p-4">
          <h2 className="font-semibold text-gray-900">ADR Trend</h2>
          <p className="text-sm text-gray-500">Daily ADR over the selected period</p>
        </div>
        <div className="p-4">
          <div className="h-64 flex items-end gap-px">
            {adrData.slice(-30).map((point, idx) => {
              const maxADR = Math.max(...adrData.map(d => d.adr));
              const heightPercent = (point.adr / maxADR) * 100;

              return (
                <div
                  key={idx}
                  className="flex-1 bg-green-500 hover:bg-green-600 transition-colors rounded-t cursor-pointer group relative"
                  style={{ height: `${heightPercent}%`, minHeight: '4px' }}
                  title={`${point.date}: $${point.adr}`}
                >
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10">
                    <div className="bg-gray-900 text-white text-xs rounded px-2 py-1 whitespace-nowrap">
                      {new Date(point.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}<br />
                      ADR: ${point.adr}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex justify-between text-xs text-gray-500">
            <span>{new Date(adrData[Math.max(0, adrData.length - 30)]?.date ?? '').toLocaleDateString()}</span>
            <span>{new Date(adrData[adrData.length - 1]?.date ?? '').toLocaleDateString()}</span>
          </div>
        </div>
      </div>

      {/* Daily Data Table */}
      <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
        <div className="border-b border-gray-200 p-4">
          <h2 className="font-semibold text-gray-900">Daily ADR Data</h2>
          <p className="text-sm text-gray-500">Detailed breakdown by date</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">ADR</th>
                <th className="px-4 py-3">Room Nights</th>
                <th className="px-4 py-3">Revenue</th>
                <th className="px-4 py-3">Day</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {adrData.slice(-14).reverse().map((point) => {
                const date = new Date(point.date);
                const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
                const isWeekend = date.getDay() === 0 || date.getDay() === 5 || date.getDay() === 6;

                return (
                  <tr key={point.date} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                      ${point.adr.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{point.roomNights}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">${point.revenue.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                        isWeekend ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {dayName}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Info Box */}
      <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
        <h3 className="font-medium text-blue-900 mb-2">Understanding ADR</h3>
        <p className="text-sm text-blue-800">
          Average Daily Rate (ADR) is calculated by dividing total room revenue by the number of rooms sold.
          It&apos;s a key performance indicator that helps measure pricing effectiveness and revenue management strategy.
          Higher ADR during weekends and peak seasons is typical and indicates effective demand-based pricing.
        </p>
      </div>
    </div>
  );
}
