'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  DollarSign,
  Download,
  Filter,
  Home,
  Tent,
  Truck,
  ChevronDown,
  ArrowUpRight,
  ArrowDownRight,
  Percent,
  Hotel,
  Target,
} from 'lucide-react';

// RevPAR data types
interface RevPARDataPoint {
  date: string;
  revpar: number;
  adr: number;
  occupancy: number;
  revenue: number;
  availableRooms: number;
  soldRooms: number;
}

interface RevPARByResourceType {
  type: string;
  name: string;
  revpar: number;
  adr: number;
  occupancy: number;
  change: number;
  icon: typeof Home;
  color: string;
}

// Generate RevPAR data
const generateRevPARData = (startDate: Date, endDate: Date): RevPARDataPoint[] => {
  const data: RevPARDataPoint[] = [];
  const current = new Date(startDate);
  const totalRooms = 30; // Total available rooms

  while (current <= endDate) {
    const dayOfWeek = current.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 5 || dayOfWeek === 6;

    // Base values vary by weekend/weekday
    const baseOccupancy = isWeekend ? 0.85 : 0.65;
    const baseADR = isWeekend ? 85 : 60;

    // Add some variance
    const occupancy = Math.min(1, Math.max(0.3, baseOccupancy + (Math.random() - 0.5) * 0.2));
    const adr = Math.round(baseADR + (Math.random() - 0.5) * 20);
    const soldRooms = Math.round(totalRooms * occupancy);
    const revenue = soldRooms * adr;
    const revpar = revenue / totalRooms;

    data.push({
      date: current.toISOString().split('T')[0] ?? '',
      revpar: Math.round(revpar * 100) / 100,
      adr,
      occupancy: Math.round(occupancy * 100),
      revenue,
      availableRooms: totalRooms,
      soldRooms,
    });

    current.setDate(current.getDate() + 1);
  }

  return data;
};

// Mock RevPAR by resource type
const mockRevPARByResourceType: RevPARByResourceType[] = [
  { type: 'tent', name: 'Tent Campsites', revpar: 36, adr: 45, occupancy: 80, change: 12.5, icon: Tent, color: '#22c55e' },
  { type: 'rv', name: 'RV Sites', revpar: 48, adr: 65, occupancy: 74, change: -3.2, icon: Truck, color: '#3b82f6' },
  { type: 'cabin', name: 'Rustic Cabins', revpar: 100, adr: 125, occupancy: 80, change: 8.7, icon: Home, color: '#f59e0b' },
];

export default function RevPARReportPage() {
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d' | '12m'>('30d');
  const [showFilters, setShowFilters] = useState(false);
  const [benchmarkRevPAR, setBenchmarkRevPAR] = useState(55);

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
    }

    return { start, end };
  }, [dateRange]);

  // Generate RevPAR data
  const revparData = useMemo(() => {
    return generateRevPARData(dateRangeConfig.start, dateRangeConfig.end);
  }, [dateRangeConfig]);

  // Calculate summary stats
  const summaryStats = useMemo(() => {
    const totalRevenue = revparData.reduce((sum, d) => sum + d.revenue, 0);
    const totalAvailableRoomNights = revparData.reduce((sum, d) => sum + d.availableRooms, 0);
    const totalSoldRoomNights = revparData.reduce((sum, d) => sum + d.soldRooms, 0);
    const avgRevPAR = totalAvailableRoomNights > 0 ? totalRevenue / totalAvailableRoomNights : 0;
    const avgOccupancy = totalAvailableRoomNights > 0 ? (totalSoldRoomNights / totalAvailableRoomNights) * 100 : 0;
    const avgADR = totalSoldRoomNights > 0 ? totalRevenue / totalSoldRoomNights : 0;

    // Calculate previous period for comparison
    const midPoint = Math.floor(revparData.length / 2);
    const currentPeriod = revparData.slice(midPoint);
    const previousPeriod = revparData.slice(0, midPoint);

    const currentRevPAR = currentPeriod.reduce((sum, d) => sum + d.revenue, 0) /
      currentPeriod.reduce((sum, d) => sum + d.availableRooms, 0) || 0;
    const previousRevPAR = previousPeriod.reduce((sum, d) => sum + d.revenue, 0) /
      previousPeriod.reduce((sum, d) => sum + d.availableRooms, 0) || 0;

    const change = previousRevPAR > 0 ? ((currentRevPAR - previousRevPAR) / previousRevPAR) * 100 : 0;
    const vsBenchmark = ((avgRevPAR - benchmarkRevPAR) / benchmarkRevPAR) * 100;

    return {
      avgRevPAR,
      avgOccupancy,
      avgADR,
      change,
      vsBenchmark,
      totalRevenue,
      totalAvailableRoomNights,
    };
  }, [revparData, benchmarkRevPAR]);

  const handleExport = () => {
    const headers = ['Date', 'RevPAR', 'ADR', 'Occupancy %', 'Sold Rooms', 'Available Rooms', 'Revenue'];
    const rows = revparData.map(d => [
      d.date, d.revpar.toFixed(2), d.adr.toFixed(2), d.occupancy, d.soldRooms, d.availableRooms, d.revenue.toFixed(2)
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `revpar-report-${dateRange}.csv`;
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
            <h1 className="font-serif text-2xl font-bold text-gray-900">RevPAR Report</h1>
            <p className="mt-1 text-sm text-gray-600">
              Revenue Per Available Room analysis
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
          Settings
          <ChevronDown className={`h-4 w-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {showFilters && (
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Benchmark RevPAR ($)</label>
              <input
                type="number"
                value={benchmarkRevPAR}
                onChange={(e) => setBenchmarkRevPAR(Number(e.target.value))}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                min="0"
                step="5"
              />
              <p className="mt-1 text-xs text-gray-500">Industry or competitor benchmark for comparison</p>
            </div>
          </div>
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-green-200 bg-green-50 p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-2">
              <DollarSign className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-green-900">
                ${summaryStats.avgRevPAR.toFixed(2)}
              </p>
              <p className="text-sm text-green-700">RevPAR</p>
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
              <Hotel className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                ${summaryStats.avgADR.toFixed(2)}
              </p>
              <p className="text-sm text-gray-500">ADR</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-purple-100 p-2">
              <Percent className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {summaryStats.avgOccupancy.toFixed(1)}%
              </p>
              <p className="text-sm text-gray-500">Occupancy</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-amber-100 p-2">
              <Target className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {summaryStats.vsBenchmark >= 0 ? '+' : ''}{summaryStats.vsBenchmark.toFixed(1)}%
              </p>
              <p className="text-sm text-gray-500">vs Benchmark</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-gray-500">Benchmark: ${benchmarkRevPAR}/night</p>
        </div>
      </div>

      {/* RevPAR Formula Explanation */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="font-semibold text-gray-900 mb-4">RevPAR Calculation</h2>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-center">
          <div className="rounded-lg bg-blue-50 p-4 min-w-[120px]">
            <p className="text-2xl font-bold text-blue-600">${summaryStats.avgADR.toFixed(0)}</p>
            <p className="text-sm text-blue-700">ADR</p>
          </div>
          <span className="text-2xl text-gray-400">×</span>
          <div className="rounded-lg bg-purple-50 p-4 min-w-[120px]">
            <p className="text-2xl font-bold text-purple-600">{summaryStats.avgOccupancy.toFixed(0)}%</p>
            <p className="text-sm text-purple-700">Occupancy</p>
          </div>
          <span className="text-2xl text-gray-400">=</span>
          <div className="rounded-lg bg-green-50 p-4 min-w-[120px]">
            <p className="text-2xl font-bold text-green-600">${summaryStats.avgRevPAR.toFixed(2)}</p>
            <p className="text-sm text-green-700">RevPAR</p>
          </div>
        </div>
      </div>

      {/* RevPAR by Resource Type */}
      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 p-4">
          <h2 className="font-semibold text-gray-900">RevPAR by Resource Type</h2>
          <p className="text-sm text-gray-500">Compare revenue performance across accommodation types</p>
        </div>
        <div className="divide-y divide-gray-100">
          {mockRevPARByResourceType.map((type) => {
            const Icon = type.icon;
            return (
              <div key={type.type} className="p-4 hover:bg-gray-50">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg p-2" style={{ backgroundColor: `${type.color}20` }}>
                      <Icon className="h-5 w-5" style={{ color: type.color }} />
                    </div>
                    <span className="font-medium text-gray-900">{type.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-gray-900">${type.revpar}</p>
                    <p className={`flex items-center justify-end gap-1 text-sm ${type.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {type.change >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                      {Math.abs(type.change).toFixed(1)}%
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">ADR:</span>{' '}
                    <span className="font-medium text-gray-900">${type.adr}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Occupancy:</span>{' '}
                    <span className="font-medium text-gray-900">{type.occupancy}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* RevPAR Trend Chart */}
      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 p-4">
          <h2 className="font-semibold text-gray-900">RevPAR Trend</h2>
          <p className="text-sm text-gray-500">Daily RevPAR over the selected period</p>
        </div>
        <div className="p-4">
          <div className="h-64 flex items-end gap-px relative">
            {/* Benchmark line */}
            <div
              className="absolute left-0 right-0 border-t-2 border-dashed border-amber-400"
              style={{ bottom: `${(benchmarkRevPAR / Math.max(...revparData.map(d => d.revpar))) * 100}%` }}
            >
              <span className="absolute right-0 -top-5 text-xs text-amber-600 bg-white px-1">
                Benchmark ${benchmarkRevPAR}
              </span>
            </div>

            {revparData.slice(-30).map((point, idx) => {
              const maxRevPAR = Math.max(...revparData.map(d => d.revpar));
              const heightPercent = (point.revpar / maxRevPAR) * 100;
              const aboveBenchmark = point.revpar >= benchmarkRevPAR;

              return (
                <div
                  key={idx}
                  className={`flex-1 ${aboveBenchmark ? 'bg-green-500 hover:bg-green-600' : 'bg-red-400 hover:bg-red-500'} transition-colors rounded-t cursor-pointer group relative`}
                  style={{ height: `${heightPercent}%`, minHeight: '4px' }}
                  title={`${point.date}: $${point.revpar}`}
                >
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10">
                    <div className="bg-gray-900 text-white text-xs rounded px-2 py-1 whitespace-nowrap">
                      {new Date(point.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}<br />
                      RevPAR: ${point.revpar}<br />
                      Occ: {point.occupancy}%
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex items-center justify-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded bg-green-500" />
              <span className="text-gray-600">Above Benchmark</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded bg-red-400" />
              <span className="text-gray-600">Below Benchmark</span>
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard Widget Preview */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Dashboard Widget</h2>
        <p className="text-sm text-gray-500 mb-4">This RevPAR metric is displayed on your main dashboard</p>
        <div className="inline-flex items-center gap-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
          <div className="rounded-lg bg-green-100 p-3">
            <DollarSign className="h-6 w-6 text-green-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Current RevPAR</p>
            <p className="text-2xl font-bold text-gray-900">${summaryStats.avgRevPAR.toFixed(2)}</p>
            <p className={`text-sm ${summaryStats.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {summaryStats.change >= 0 ? '↑' : '↓'} {Math.abs(summaryStats.change).toFixed(1)}% this period
            </p>
          </div>
        </div>
      </div>

      {/* Info Box */}
      <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
        <h3 className="font-medium text-blue-900 mb-2">Understanding RevPAR</h3>
        <p className="text-sm text-blue-800">
          Revenue Per Available Room (RevPAR) combines occupancy and pricing into a single metric.
          It&apos;s calculated as ADR × Occupancy Rate, or Total Revenue ÷ Available Room Nights.
          RevPAR helps identify whether revenue changes are driven by pricing or occupancy shifts,
          and is essential for benchmarking against competitors and industry standards.
        </p>
      </div>
    </div>
  );
}
