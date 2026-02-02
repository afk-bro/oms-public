'use client';

import { useState } from 'react';
import {
  BarChart3,
  DollarSign,
  Download,
  Calendar,
  TrendingUp,
  Users,
  Tent,
  Truck,
  Home,
  FileText,
  ArrowRight,
  Target,
  GitCompare,
  ArrowUpRight,
  ArrowDownRight,
  XCircle,
  Clock,
  Globe,
  AlertCircle,
  Zap,
  CalendarDays,
  Tag,
  Percent,
  Car,
  HeartPulse,
  Phone,
  Mail,
  CreditCard,
  RotateCcw,
  CheckCircle,
  XOctagon,
  RefreshCw,
} from 'lucide-react';
import Link from 'next/link';
import { useLabels } from '@/lib/context/org-settings';
import { useCurrentOrganization } from '@/lib/hooks/useCurrentOrganization';
import { getGapsForOrganization, getGapFillStats, getPromotedGaps, type GapNight } from '@/lib/data/mock-data';
import { getDetailedVehicleLog, getVehicleTypeDisplayName } from '@/lib/data/vehicle-store';
import { getAllBookingEmergencyContacts } from '@/lib/data/emergency-contact-store';
import {
  getAllSecurityDeposits,
  generateDepositReport,
  formatDepositStatus,
} from '@/lib/data/security-deposit-store';
import {
  getFailedPayments,
  getPaymentRetrySettings,
  getRetryStatistics,
  formatRetryStatus,
  getRetryStatusColor,
  formatErrorCode,
} from '@/lib/data/payment-retry-store';
import {
  getTaxCollectedRecords,
  getTaxReportStatistics,
  formatTaxType,
  type TaxType,
} from '@/lib/data/tax-config-store';
import {
  getLoyaltyStats,
  getLoyaltySettings,
  getRedemptionsForOrg,
  formatPoints,
  pointsToDollars,
} from '@/lib/data/loyalty-program-store';
import {
  getReferralSettings,
  getReferralStats,
  getReferralsForOrg,
  getCodesForOrg,
} from '@/lib/data/referral-store';
import { Award, Gift } from 'lucide-react';

// Report types
const reportTypes = [
  {
    id: 'occupancy',
    name: 'Occupancy Report',
    description: 'View occupancy rates by date range and resource type',
    icon: BarChart3,
    color: '#3b82f6',
  },
  {
    id: 'revenue',
    name: 'Revenue Report',
    description: 'Financial breakdown by period and payment method',
    icon: DollarSign,
    color: '#22c55e',
  },
  {
    id: 'forecasting',
    name: 'Revenue Forecasting',
    description: 'Project future revenue based on bookings and availability',
    icon: TrendingUp,
    color: '#f59e0b',
    isLink: true,
    href: '/admin/reports/forecasting',
  },
  {
    id: 'cancellations',
    name: 'Cancellation Analysis',
    description: 'Analyze cancellation patterns to optimize your policies',
    icon: XCircle,
    color: '#ef4444',
  },
  {
    id: 'booking-sources',
    name: 'Booking Sources',
    description: 'Analyze where your bookings come from for marketing insights',
    icon: Target,
    color: '#8b5cf6',
    isLink: true,
    href: '/admin/reports/booking-sources',
  },
  {
    id: 'gaps',
    name: 'Gap Analysis',
    description: 'Analyze fillable gaps between bookings and promotion performance',
    icon: Zap,
    color: '#f97316',
  },
  {
    id: 'vehicle-log',
    name: 'Vehicle Log',
    description: 'Security log of all vehicles registered for current and upcoming stays',
    icon: Car,
    color: '#0ea5e9',
  },
  {
    id: 'emergency-contacts',
    name: 'Emergency Contacts',
    description: 'View and export emergency contact information for all active guests',
    icon: AlertCircle,
    color: '#ef4444',
  },
  {
    id: 'security-deposits',
    name: 'Security Deposits',
    description: 'Track security deposit holds, releases, and captures for all bookings',
    icon: DollarSign,
    color: '#f59e0b',
  },
  {
    id: 'failed-payments',
    name: 'Failed Payments',
    description: 'Monitor failed payment retries, recovery rates, and pending collections',
    icon: CreditCard,
    color: '#ef4444',
  },
  {
    id: 'tax-collected',
    name: 'Tax Collected',
    description: 'Breakdown of taxes collected by jurisdiction and type',
    icon: FileText,
    color: '#6366f1',
  },
  {
    id: 'loyalty-program',
    name: 'Loyalty Program',
    description: 'Track member engagement, points earned/redeemed, and tier distribution',
    icon: Award,
    color: '#f59e0b',
  },
  {
    id: 'referral-program',
    name: 'Referral Program',
    description: 'Track referral performance, top referrers, and credits awarded',
    icon: Gift,
    color: '#a855f7',
  },
  {
    id: 'no-show',
    name: 'No-Show Analysis',
    description: 'Track and analyze booking no-shows by segment, source, and lead time',
    icon: XOctagon,
    color: '#dc2626',
    isLink: true,
    href: '/admin/reports/no-show',
  },
  {
    id: 'adr',
    name: 'ADR Report',
    description: 'Average Daily Rate analysis with trends by resource type and day of week',
    icon: DollarSign,
    color: '#059669',
    isLink: true,
    href: '/admin/reports/adr',
  },
  {
    id: 'revpar',
    name: 'RevPAR Report',
    description: 'Revenue Per Available Room calculations with benchmark comparisons',
    icon: TrendingUp,
    color: '#7c3aed',
    isLink: true,
    href: '/admin/reports/revpar',
  },
  {
    id: 'lead-time',
    name: 'Lead Time Analysis',
    description: 'Analyze booking patterns by lead time for pricing strategy insights',
    icon: Clock,
    color: '#0ea5e9',
    isLink: true,
    href: '/admin/reports/lead-time',
  },
];

// Mock occupancy data for current year
const mockOccupancyData = {
  overall: 72,
  change: 5.2,
  byResourceType: [
    { id: 'tent', name: 'Tent Campsites', occupancy: 78, available: 3, total: 14, color: '#22c55e' },
    { id: 'rv', name: 'RV Sites', occupancy: 65, available: 4, total: 10, color: '#3b82f6' },
    { id: 'cabin', name: 'Rustic Cabins', occupancy: 80, available: 1, total: 5, color: '#f59e0b' },
  ],
  dailyData: [
    { date: '2025-01-01', occupancy: 68, bookings: 21, revenue: 2450 },
    { date: '2025-01-02', occupancy: 72, bookings: 22, revenue: 2680 },
    { date: '2025-01-03', occupancy: 85, bookings: 26, revenue: 3200 },
    { date: '2025-01-04', occupancy: 90, bookings: 27, revenue: 3450 },
    { date: '2025-01-05', occupancy: 88, bookings: 26, revenue: 3380 },
    { date: '2025-01-06', occupancy: 75, bookings: 23, revenue: 2890 },
    { date: '2025-01-07', occupancy: 62, bookings: 19, revenue: 2150 },
  ],
};

// Mock occupancy data for previous year (for YoY comparison)
const mockPreviousYearOccupancyData = {
  overall: 65,
  byResourceType: [
    { id: 'tent', name: 'Tent Campsites', occupancy: 70, available: 4, total: 14, color: '#22c55e' },
    { id: 'rv', name: 'RV Sites', occupancy: 58, available: 4, total: 10, color: '#3b82f6' },
    { id: 'cabin', name: 'Rustic Cabins', occupancy: 72, available: 1, total: 5, color: '#f59e0b' },
  ],
  dailyData: [
    { date: '2024-01-01', occupancy: 60, bookings: 18, revenue: 2100 },
    { date: '2024-01-02', occupancy: 64, bookings: 19, revenue: 2280 },
    { date: '2024-01-03', occupancy: 75, bookings: 23, revenue: 2750 },
    { date: '2024-01-04', occupancy: 82, bookings: 25, revenue: 3050 },
    { date: '2024-01-05', occupancy: 78, bookings: 24, revenue: 2900 },
    { date: '2024-01-06', occupancy: 68, bookings: 21, revenue: 2500 },
    { date: '2024-01-07', occupancy: 55, bookings: 17, revenue: 1850 },
  ],
};

// Mock revenue data for current year
const mockRevenueData = {
  total: 36100,
  change: 12.3,
  breakdown: {
    stays: 28500,
    extras: 4200,
    fees: 1800,
    tips: 1350,
    lateFees: 250,
  },
  byResourceType: [
    { id: 'tent', name: 'Tent Campsites', revenue: 12500, bookings: 45 },
    { id: 'rv', name: 'RV Sites', revenue: 14200, bookings: 32 },
    { id: 'cabin', name: 'Rustic Cabins', revenue: 7800, bookings: 15 },
  ],
  byPaymentMethod: [
    { method: 'Credit Card', amount: 28750, percent: 83 },
    { method: 'Debit Card', amount: 4150, percent: 12 },
    { method: 'Cash', amount: 1600, percent: 5 },
  ],
  refunds: 850,
  pending: 2150,
};

// Mock revenue data for previous year (for YoY comparison)
const mockPreviousYearRevenueData = {
  total: 30800,
  breakdown: {
    stays: 24500,
    extras: 3600,
    fees: 1700,
    tips: 900,
    lateFees: 100,
  },
  byResourceType: [
    { id: 'tent', name: 'Tent Campsites', revenue: 10200, bookings: 38 },
    { id: 'rv', name: 'RV Sites', revenue: 12400, bookings: 28 },
    { id: 'cabin', name: 'Rustic Cabins', revenue: 7200, bookings: 14 },
  ],
  byPaymentMethod: [
    { method: 'Credit Card', amount: 24350, percent: 82 },
    { method: 'Debit Card', amount: 3870, percent: 13 },
    { method: 'Cash', amount: 1580, percent: 5 },
  ],
  refunds: 720,
  pending: 1850,
};

// Mock forecasting data
const mockForecastData = {
  periods: {
    30: {
      confirmed: 12500,
      pending: 3200,
      potential: 8500,
      total: 24200,
      occupancy: 68,
      bookingCount: 28,
      byResourceType: [
        { id: 'tent', name: 'Tent Campsites', confirmed: 4800, pending: 1200, potential: 3500 },
        { id: 'rv', name: 'RV Sites', confirmed: 5200, pending: 1400, potential: 3200 },
        { id: 'cabin', name: 'Rustic Cabins', confirmed: 2500, pending: 600, potential: 1800 },
      ],
      dailyForecast: [
        { date: '2026-01-03', confirmed: 420, pending: 100, potential: 280 },
        { date: '2026-01-04', confirmed: 450, pending: 120, potential: 250 },
        { date: '2026-01-05', confirmed: 480, pending: 80, potential: 320 },
        { date: '2026-01-06', confirmed: 350, pending: 90, potential: 400 },
        { date: '2026-01-07', confirmed: 380, pending: 110, potential: 350 },
        { date: '2026-01-08', confirmed: 400, pending: 150, potential: 280 },
        { date: '2026-01-09', confirmed: 420, pending: 100, potential: 320 },
      ],
    },
    60: {
      confirmed: 22800,
      pending: 5400,
      potential: 18200,
      total: 46400,
      occupancy: 62,
      bookingCount: 52,
      byResourceType: [
        { id: 'tent', name: 'Tent Campsites', confirmed: 8800, pending: 2000, potential: 7500 },
        { id: 'rv', name: 'RV Sites', confirmed: 9400, pending: 2400, potential: 6800 },
        { id: 'cabin', name: 'Rustic Cabins', confirmed: 4600, pending: 1000, potential: 3900 },
      ],
      dailyForecast: [
        { date: '2026-01-03', confirmed: 380, pending: 90, potential: 300 },
        { date: '2026-01-04', confirmed: 400, pending: 100, potential: 280 },
        { date: '2026-01-05', confirmed: 420, pending: 70, potential: 340 },
        { date: '2026-01-06', confirmed: 320, pending: 80, potential: 420 },
        { date: '2026-01-07', confirmed: 350, pending: 95, potential: 380 },
        { date: '2026-01-08', confirmed: 370, pending: 130, potential: 310 },
        { date: '2026-01-09', confirmed: 390, pending: 85, potential: 350 },
      ],
    },
    90: {
      confirmed: 32400,
      pending: 7800,
      potential: 28500,
      total: 68700,
      occupancy: 58,
      bookingCount: 74,
      byResourceType: [
        { id: 'tent', name: 'Tent Campsites', confirmed: 12500, pending: 2900, potential: 11800 },
        { id: 'rv', name: 'RV Sites', confirmed: 13200, pending: 3400, potential: 10800 },
        { id: 'cabin', name: 'Rustic Cabins', confirmed: 6700, pending: 1500, potential: 5900 },
      ],
      dailyForecast: [
        { date: '2026-01-03', confirmed: 360, pending: 85, potential: 320 },
        { date: '2026-01-04', confirmed: 380, pending: 95, potential: 300 },
        { date: '2026-01-05', confirmed: 400, pending: 65, potential: 360 },
        { date: '2026-01-06', confirmed: 300, pending: 75, potential: 440 },
        { date: '2026-01-07', confirmed: 330, pending: 90, potential: 400 },
        { date: '2026-01-08', confirmed: 350, pending: 120, potential: 330 },
        { date: '2026-01-09', confirmed: 370, pending: 80, potential: 370 },
      ],
    },
  },
  historicalAccuracy: {
    last30Days: 94.2,
    last60Days: 91.8,
    last90Days: 89.5,
    avgVariance: 5.3,
    trend: 'improving',
  },
};

// Mock cancellation data
const mockCancellationData = {
  summary: {
    totalBookings: 245,
    cancelledBookings: 28,
    cancellationRate: 11.4,
    previousPeriodRate: 13.2,
    revenueLost: 8450,
    avgCancellationLeadTime: 5.2, // days before check-in
  },
  byLeadTime: [
    { range: '0-1 days', count: 4, percent: 14, revenueLost: 1850 },
    { range: '2-7 days', count: 8, percent: 29, revenueLost: 2680 },
    { range: '8-14 days', count: 7, percent: 25, revenueLost: 2120 },
    { range: '15-30 days', count: 6, percent: 21, revenueLost: 1200 },
    { range: '30+ days', count: 3, percent: 11, revenueLost: 600 },
  ],
  bySource: [
    { source: 'Website', count: 12, percent: 43, revenueLost: 3650 },
    { source: 'Phone', count: 6, percent: 21, revenueLost: 1950 },
    { source: 'Walk-in', count: 4, percent: 14, revenueLost: 1250 },
    { source: 'OTA', count: 4, percent: 14, revenueLost: 1100 },
    { source: 'Repeat Guest', count: 2, percent: 7, revenueLost: 500 },
  ],
  byReason: [
    { reason: 'Change of plans', count: 10, percent: 36, color: '#3b82f6' },
    { reason: 'Weather concerns', count: 6, percent: 21, color: '#22c55e' },
    { reason: 'Found better option', count: 5, percent: 18, color: '#f59e0b' },
    { reason: 'Emergency', count: 4, percent: 14, color: '#ef4444' },
    { reason: 'Other', count: 3, percent: 11, color: '#6b7280' },
  ],
  byResourceType: [
    { id: 'tent', name: 'Tent Campsites', count: 14, rate: 12.5, revenueLost: 2800 },
    { id: 'rv', name: 'RV Sites', count: 8, rate: 10.2, revenueLost: 3200 },
    { id: 'cabin', name: 'Rustic Cabins', count: 6, rate: 9.8, revenueLost: 2450 },
  ],
  monthlyTrend: [
    { month: 'Jul 2025', rate: 15.2, count: 12, revenueLost: 3200 },
    { month: 'Aug 2025', rate: 14.1, count: 11, revenueLost: 2900 },
    { month: 'Sep 2025', rate: 12.8, count: 9, revenueLost: 2400 },
    { month: 'Oct 2025', rate: 11.9, count: 8, revenueLost: 2100 },
    { month: 'Nov 2025', rate: 10.5, count: 6, revenueLost: 1800 },
    { month: 'Dec 2025', rate: 11.4, count: 7, revenueLost: 2050 },
  ],
};

// Format currency
function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// Calculate year-over-year change percentage
function calculateYoYChange(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Number((((current - previous) / previous) * 100).toFixed(1));
}

// Change indicator component
function ChangeIndicator({ change, suffix = '' }: { change: number; suffix?: string }) {
  const isPositive = change >= 0;
  return (
    <span className={`flex items-center text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
      {isPositive ? (
        <ArrowUpRight className="h-4 w-4 mr-0.5" />
      ) : (
        <ArrowDownRight className="h-4 w-4 mr-0.5" />
      )}
      {isPositive ? '+' : ''}{change}{suffix}
    </span>
  );
}

// Format date
function formatDate(dateStr: string): string {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

// Resource type icon
function ResourceIcon({ type }: { type: string }) {
  switch (type) {
    case 'tent':
      return <Tent className="h-4 w-4" />;
    case 'rv':
      return <Truck className="h-4 w-4" />;
    case 'cabin':
      return <Home className="h-4 w-4" />;
    default:
      return <FileText className="h-4 w-4" />;
  }
}

export default function ReportsPage() {
  const labels = useLabels();
  const [selectedReport, setSelectedReport] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState({
    start: '2025-01-01',
    end: '2025-01-07',
  });
  const [compareToLastYear, setCompareToLastYear] = useState(false);
  const [forecastPeriod, setForecastPeriod] = useState<30 | 60 | 90>(30);

  // Handle export
  const handleExport = (format: 'csv' | 'pdf') => {
    // Mock export - in real app would generate file
    const comparisonSuffix = compareToLastYear ? '-with-yoy-comparison' : '';
    const filename = `${selectedReport}-report-${dateRange.start}-to-${dateRange.end}${comparisonSuffix}.${format}`;
    const message = compareToLastYear
      ? `Exporting ${filename}...\n\nThis export includes year-over-year comparison data for both ${dateRange.start.slice(0, 4)} and ${parseInt(dateRange.start.slice(0, 4)) - 1}.`
      : `Exporting ${filename}...\n\nIn production, this would download the ${format.toUpperCase()} file.`;
    alert(message);
  };

  // Back to report selection
  const handleBack = () => {
    setSelectedReport(null);
  };

  // Report selection view
  if (!selectedReport) {
    return (
      <div className="p-6">
        {/* Header */}
        <div>
          <h1 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">Reports</h1>
          <p className="mt-1 text-gray-600">
            Generate and export reports to analyze your business performance
          </p>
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
        </div>

        {/* Report Types */}
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {reportTypes.map((report) => {
            const Icon = report.icon;
            const reportWithLink = report as typeof report & { isLink?: boolean; href?: string };

            // Handle link-type reports
            if (reportWithLink.isLink && reportWithLink.href) {
              return (
                <Link
                  key={report.id}
                  href={reportWithLink.href}
                  className="group relative flex flex-col items-start rounded-xl border border-gray-200 bg-white p-6 text-left shadow-sm transition-all hover:border-[#06251c] hover:shadow-md"
                >
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-lg"
                    style={{ backgroundColor: `${report.color}15` }}
                  >
                    <Icon className="h-6 w-6" style={{ color: report.color }} />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-gray-900">{report.name}</h3>
                  <p className="mt-1 text-sm text-gray-500">{report.description}</p>
                  <div className="mt-4 flex items-center text-sm font-medium text-[#06251c] opacity-0 transition-opacity group-hover:opacity-100">
                    View Report
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </div>
                </Link>
              );
            }

            return (
              <button
                key={report.id}
                onClick={() => setSelectedReport(report.id)}
                className="group relative flex flex-col items-start rounded-xl border border-gray-200 bg-white p-6 text-left shadow-sm transition-all hover:border-[#06251c] hover:shadow-md"
              >
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-lg"
                  style={{ backgroundColor: `${report.color}15` }}
                >
                  <Icon className="h-6 w-6" style={{ color: report.color }} />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-gray-900">{report.name}</h3>
                <p className="mt-1 text-sm text-gray-500">{report.description}</p>
                <div className="mt-4 flex items-center text-sm font-medium text-[#06251c] opacity-0 transition-opacity group-hover:opacity-100">
                  Generate Report
                  <ArrowRight className="ml-1 h-4 w-4" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Quick Stats */}
        <div className="mt-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Overview</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <BarChart3 className="h-4 w-4" />
                Current Occupancy
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-gray-900">72%</span>
                <span className="flex items-center text-sm text-green-600">
                  <TrendingUp className="h-4 w-4 mr-0.5" />
                  5.2%
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <DollarSign className="h-4 w-4" />
                This Month Revenue
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-gray-900">$34,500</span>
                <span className="flex items-center text-sm text-green-600">
                  <TrendingUp className="h-4 w-4 mr-0.5" />
                  12.3%
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Calendar className="h-4 w-4" />
                Total {labels.bookingLabel}s
              </div>
              <div className="mt-2">
                <span className="text-2xl font-bold text-gray-900">92</span>
              </div>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Users className="h-4 w-4" />
                Unique {labels.guestPlural}
              </div>
              <div className="mt-2">
                <span className="text-2xl font-bold text-gray-900">78</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Occupancy Report View
  if (selectedReport === 'occupancy') {
    return (
      <div className="p-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <button
              onClick={handleBack}
              className="text-sm text-gray-500 hover:text-gray-700 mb-2"
            >
              ← Back to Reports
            </button>
            <h1 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">
              Occupancy Report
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
              className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e]"
            >
              <Download className="h-4 w-4" />
              Export PDF
            </button>
          </div>
        </div>

        {/* Date Range Selector & Compare Toggle */}
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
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
          </div>

          {/* Compare to Previous Year Toggle */}
          <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-2">
            <GitCompare className="h-4 w-4 text-gray-500" />
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={compareToLastYear}
                onChange={(e) => setCompareToLastYear(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
              />
              <span className="text-sm font-medium text-gray-700">Compare to Previous Year</span>
            </label>
          </div>
        </div>

        {/* Year-over-Year Comparison Notice */}
        {compareToLastYear && (
          <div className="mt-4 rounded-lg bg-blue-50 border border-blue-200 p-3">
            <div className="flex items-center gap-2 text-sm text-blue-800">
              <GitCompare className="h-4 w-4" />
              <span>
                Comparing <strong>{dateRange.start.slice(0, 4)}</strong> to <strong>{parseInt(dateRange.start.slice(0, 4)) - 1}</strong>
                {' '}for the same date range
              </span>
            </div>
          </div>
        )}

        {/* Overall Occupancy */}
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="text-sm font-medium text-gray-500">Overall Occupancy</h3>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-4xl font-bold text-gray-900">{mockOccupancyData.overall}%</span>
              {compareToLastYear ? (
                <ChangeIndicator
                  change={calculateYoYChange(mockOccupancyData.overall, mockPreviousYearOccupancyData.overall)}
                  suffix="% YoY"
                />
              ) : (
                <span className="flex items-center text-sm text-green-600">
                  <TrendingUp className="h-4 w-4 mr-0.5" />
                  +{mockOccupancyData.change}%
                </span>
              )}
            </div>
            {compareToLastYear ? (
              <p className="mt-1 text-sm text-gray-500">
                Previous year: {mockPreviousYearOccupancyData.overall}%
              </p>
            ) : (
              <p className="mt-1 text-sm text-gray-500">vs. previous period</p>
            )}
          </div>

          {/* By Resource Type */}
          <div className="lg:col-span-2 rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-4">Occupancy by Resource Type</h3>
            <div className="space-y-4">
              {mockOccupancyData.byResourceType.map((type, index) => {
                const prevType = mockPreviousYearOccupancyData.byResourceType[index];
                const yoyChange = prevType ? calculateYoYChange(type.occupancy, prevType.occupancy) : 0;

                return (
                  <div key={type.id}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <ResourceIcon type={type.id} />
                        <span className="text-sm font-medium text-gray-700">{type.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-500">
                          {type.occupancy}% ({type.total - type.available}/{type.total} booked)
                        </span>
                        {compareToLastYear && prevType && (
                          <ChangeIndicator change={yoyChange} suffix="%" />
                        )}
                      </div>
                    </div>
                    <div className="relative h-4 bg-gray-100 rounded-full overflow-hidden">
                      {compareToLastYear && prevType && (
                        <div
                          className="absolute h-full rounded-full opacity-30"
                          style={{
                            width: `${prevType.occupancy}%`,
                            backgroundColor: type.color,
                          }}
                          title={`Previous year: ${prevType.occupancy}%`}
                        />
                      )}
                      <div
                        className="absolute h-full rounded-full transition-all"
                        style={{
                          width: `${type.occupancy}%`,
                          backgroundColor: type.color,
                        }}
                      />
                    </div>
                    {compareToLastYear && prevType && (
                      <div className="mt-1 text-xs text-gray-400">
                        Previous year: {prevType.occupancy}%
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Daily Breakdown */}
        <div className="mt-6 rounded-xl border border-gray-200 bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="font-medium text-gray-900">Daily Breakdown</h3>
            {compareToLastYear && (
              <div className="flex items-center gap-4 text-xs">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-blue-500 rounded" />
                  <span className="text-gray-600">Current Year</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-blue-500/30 rounded" />
                  <span className="text-gray-600">Previous Year</span>
                </div>
              </div>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Occupancy {compareToLastYear && '(YoY)'}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    {labels.bookingLabel}s {compareToLastYear && '(YoY)'}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Revenue {compareToLastYear && '(YoY)'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {mockOccupancyData.dailyData.map((day, index) => {
                  const prevDay = mockPreviousYearOccupancyData.dailyData[index];
                  const occupancyChange = prevDay ? calculateYoYChange(day.occupancy, prevDay.occupancy) : 0;
                  const bookingsChange = prevDay ? calculateYoYChange(day.bookings, prevDay.bookings) : 0;
                  const revenueChange = prevDay ? calculateYoYChange(day.revenue, prevDay.revenue) : 0;

                  return (
                    <tr key={day.date}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {formatDate(day.date)}
                        {compareToLastYear && prevDay && (
                          <div className="text-xs text-gray-400 mt-0.5">
                            vs. {formatDate(prevDay.date)}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="relative w-20 h-4 bg-gray-100 rounded-full overflow-hidden">
                            {compareToLastYear && prevDay && (
                              <div
                                className="absolute h-full bg-blue-500/30 rounded-full"
                                style={{ width: `${prevDay.occupancy}%` }}
                              />
                            )}
                            <div
                              className="absolute h-full bg-blue-500 rounded-full"
                              style={{ width: `${day.occupancy}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-700">{day.occupancy}%</span>
                          {compareToLastYear && prevDay && (
                            <ChangeIndicator change={occupancyChange} suffix="%" />
                          )}
                        </div>
                        {compareToLastYear && prevDay && (
                          <div className="text-xs text-gray-400 mt-0.5">
                            PY: {prevDay.occupancy}%
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-700">{day.bookings}</span>
                          {compareToLastYear && prevDay && (
                            <ChangeIndicator change={bookingsChange} suffix="%" />
                          )}
                        </div>
                        {compareToLastYear && prevDay && (
                          <div className="text-xs text-gray-400 mt-0.5">
                            PY: {prevDay.bookings}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-700">{formatCurrency(day.revenue)}</span>
                          {compareToLastYear && prevDay && (
                            <ChangeIndicator change={revenueChange} suffix="%" />
                          )}
                        </div>
                        {compareToLastYear && prevDay && (
                          <div className="text-xs text-gray-400 mt-0.5">
                            PY: {formatCurrency(prevDay.revenue)}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // Revenue Report View
  if (selectedReport === 'revenue') {
    return (
      <div className="p-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <button
              onClick={handleBack}
              className="text-sm text-gray-500 hover:text-gray-700 mb-2"
            >
              ← Back to Reports
            </button>
            <h1 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">
              Revenue Report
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
              className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e]"
            >
              <Download className="h-4 w-4" />
              Export PDF
            </button>
          </div>
        </div>

        {/* Date Range Selector & Compare Toggle */}
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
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
          </div>

          {/* Compare to Previous Year Toggle */}
          <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-2">
            <GitCompare className="h-4 w-4 text-gray-500" />
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={compareToLastYear}
                onChange={(e) => setCompareToLastYear(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
              />
              <span className="text-sm font-medium text-gray-700">Compare to Previous Year</span>
            </label>
          </div>
        </div>

        {/* Year-over-Year Comparison Notice */}
        {compareToLastYear && (
          <div className="mt-4 rounded-lg bg-blue-50 border border-blue-200 p-3">
            <div className="flex items-center gap-2 text-sm text-blue-800">
              <GitCompare className="h-4 w-4" />
              <span>
                Comparing <strong>{dateRange.start.slice(0, 4)}</strong> to <strong>{parseInt(dateRange.start.slice(0, 4)) - 1}</strong>
                {' '}for the same date range
              </span>
            </div>
          </div>
        )}

        {/* Summary Cards */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="text-sm text-gray-500">Total Revenue</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-gray-900">
                {formatCurrency(mockRevenueData.total)}
              </span>
              {compareToLastYear ? (
                <ChangeIndicator
                  change={calculateYoYChange(mockRevenueData.total, mockPreviousYearRevenueData.total)}
                  suffix="% YoY"
                />
              ) : (
                <span className="flex items-center text-sm text-green-600">
                  <TrendingUp className="h-4 w-4 mr-0.5" />
                  +{mockRevenueData.change}%
                </span>
              )}
            </div>
            {compareToLastYear && (
              <div className="mt-1 text-xs text-gray-500">
                Previous year: {formatCurrency(mockPreviousYearRevenueData.total)}
              </div>
            )}
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="text-sm text-gray-500">From Stays</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-gray-900">
                {formatCurrency(mockRevenueData.breakdown.stays)}
              </span>
              {compareToLastYear && (
                <ChangeIndicator
                  change={calculateYoYChange(mockRevenueData.breakdown.stays, mockPreviousYearRevenueData.breakdown.stays)}
                  suffix="%"
                />
              )}
            </div>
            {compareToLastYear && (
              <div className="mt-1 text-xs text-gray-500">
                PY: {formatCurrency(mockPreviousYearRevenueData.breakdown.stays)}
              </div>
            )}
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="text-sm text-gray-500">From Extras</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-gray-900">
                {formatCurrency(mockRevenueData.breakdown.extras)}
              </span>
              {compareToLastYear && (
                <ChangeIndicator
                  change={calculateYoYChange(mockRevenueData.breakdown.extras, mockPreviousYearRevenueData.breakdown.extras)}
                  suffix="%"
                />
              )}
            </div>
            {compareToLastYear && (
              <div className="mt-1 text-xs text-gray-500">
                PY: {formatCurrency(mockPreviousYearRevenueData.breakdown.extras)}
              </div>
            )}
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="text-sm text-gray-500">Pending Collection</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-amber-600">
                {formatCurrency(mockRevenueData.pending)}
              </span>
              {compareToLastYear && (
                <ChangeIndicator
                  change={calculateYoYChange(mockRevenueData.pending, mockPreviousYearRevenueData.pending)}
                  suffix="%"
                />
              )}
            </div>
            {compareToLastYear && (
              <div className="mt-1 text-xs text-gray-500">
                PY: {formatCurrency(mockPreviousYearRevenueData.pending)}
              </div>
            )}
          </div>
        </div>

        {/* Revenue by Resource Type & Payment Method */}
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* By Resource Type */}
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="font-medium text-gray-900 mb-4">Revenue by Resource Type</h3>
            <div className="space-y-4">
              {mockRevenueData.byResourceType.map((type, index) => {
                const prevType = mockPreviousYearRevenueData.byResourceType[index];
                const revenueChange = prevType ? calculateYoYChange(type.revenue, prevType.revenue) : 0;
                const bookingsChange = prevType ? calculateYoYChange(type.bookings, prevType.bookings) : 0;

                return (
                  <div key={type.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
                        <ResourceIcon type={type.id} />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{type.name}</div>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <span>{type.bookings} bookings</span>
                          {compareToLastYear && prevType && (
                            <ChangeIndicator change={bookingsChange} suffix="%" />
                          )}
                        </div>
                        {compareToLastYear && prevType && (
                          <div className="text-xs text-gray-400">
                            PY: {prevType.bookings} bookings
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-2 justify-end">
                        <span className="font-semibold text-gray-900">
                          {formatCurrency(type.revenue)}
                        </span>
                        {compareToLastYear && prevType && (
                          <ChangeIndicator change={revenueChange} suffix="%" />
                        )}
                      </div>
                      <div className="text-xs text-gray-500">
                        {Math.round((type.revenue / mockRevenueData.total) * 100)}% of total
                      </div>
                      {compareToLastYear && prevType && (
                        <div className="text-xs text-gray-400">
                          PY: {formatCurrency(prevType.revenue)}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* By Payment Method */}
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="font-medium text-gray-900 mb-4">Revenue by Payment Method</h3>
            <div className="space-y-4">
              {mockRevenueData.byPaymentMethod.map((method) => (
                <div key={method.method}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">{method.method}</span>
                    <span className="text-sm text-gray-500">
                      {formatCurrency(method.amount)} ({method.percent}%)
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#06251c] rounded-full transition-all"
                      style={{ width: `${method.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-gray-200">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Total Refunds</span>
                <span className="font-medium text-red-600">
                  -{formatCurrency(mockRevenueData.refunds)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Revenue Breakdown Table */}
        <div className="mt-6 rounded-xl border border-gray-200 bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="font-medium text-gray-900">Detailed Breakdown</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Category
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    % of Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    Accommodation Revenue
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                    {formatCurrency(mockRevenueData.breakdown.stays)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-500">
                    {Math.round((mockRevenueData.breakdown.stays / mockRevenueData.total) * 100)}%
                  </td>
                </tr>
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    Extras & Add-ons
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                    {formatCurrency(mockRevenueData.breakdown.extras)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-500">
                    {Math.round((mockRevenueData.breakdown.extras / mockRevenueData.total) * 100)}%
                  </td>
                </tr>
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    Fees & Taxes
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                    {formatCurrency(mockRevenueData.breakdown.fees)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-500">
                    {Math.round((mockRevenueData.breakdown.fees / mockRevenueData.total) * 100)}%
                  </td>
                </tr>
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-pink-600">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                      Tips & Gratuities
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-pink-600 font-medium">
                    {formatCurrency(mockRevenueData.breakdown.tips)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-500">
                    {Math.round((mockRevenueData.breakdown.tips / mockRevenueData.total) * 100)}%
                  </td>
                </tr>
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-amber-600">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Late Fees
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-amber-600 font-medium">
                    {formatCurrency(mockRevenueData.breakdown.lateFees)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-500">
                    {Math.round((mockRevenueData.breakdown.lateFees / mockRevenueData.total) * 100)}%
                  </td>
                </tr>
                <tr className="bg-gray-50 font-semibold">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    Total Revenue
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                    {formatCurrency(mockRevenueData.total)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-500">
                    100%
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // Forecasting Report View
  if (selectedReport === 'forecasting') {
    const currentForecast = mockForecastData.periods[forecastPeriod];
    const accuracy = mockForecastData.historicalAccuracy;

    return (
      <div className="p-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <button
              onClick={handleBack}
              className="text-sm text-gray-500 hover:text-gray-700 mb-2"
            >
              ← Back to Reports
            </button>
            <h1 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">
              Revenue Forecasting
            </h1>
            <p className="mt-1 text-gray-600">
              Next {forecastPeriod} days revenue projection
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

        {/* Period Selector */}
        <div className="mt-6 flex items-center gap-4">
          <span className="text-sm font-medium text-gray-700">Forecast Period:</span>
          <div className="flex rounded-lg border border-gray-200 overflow-hidden">
            {[30, 60, 90].map((days) => (
              <button
                key={days}
                onClick={() => setForecastPeriod(days as 30 | 60 | 90)}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  forecastPeriod === days
                    ? 'bg-[#06251c] text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                {days} Days
              </button>
            ))}
          </div>
        </div>

        {/* Revenue Summary Cards */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="text-sm text-gray-500">Confirmed Revenue</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-green-600">
                {formatCurrency(currentForecast.confirmed)}
              </span>
            </div>
            <p className="mt-1 text-xs text-gray-500">
              From {currentForecast.bookingCount} confirmed bookings
            </p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="text-sm text-gray-500">Pending Revenue</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-amber-600">
                {formatCurrency(currentForecast.pending)}
              </span>
            </div>
            <p className="mt-1 text-xs text-gray-500">
              Awaiting confirmation
            </p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="text-sm text-gray-500">Potential Revenue</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-blue-600">
                {formatCurrency(currentForecast.potential)}
              </span>
            </div>
            <p className="mt-1 text-xs text-gray-500">
              From available dates ({currentForecast.occupancy}% occupancy)
            </p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="text-sm text-gray-500">Total Forecast</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-gray-900">
                {formatCurrency(currentForecast.total)}
              </span>
            </div>
            <p className="mt-1 text-xs text-gray-500">
              Maximum possible revenue
            </p>
          </div>
        </div>

        {/* Revenue Breakdown Visual */}
        <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="font-medium text-gray-900 mb-4">Revenue Breakdown</h3>
          <div className="h-8 rounded-full overflow-hidden flex">
            <div
              className="bg-green-500 flex items-center justify-center text-xs font-medium text-white"
              style={{ width: `${(currentForecast.confirmed / currentForecast.total) * 100}%` }}
            >
              {Math.round((currentForecast.confirmed / currentForecast.total) * 100)}%
            </div>
            <div
              className="bg-amber-500 flex items-center justify-center text-xs font-medium text-white"
              style={{ width: `${(currentForecast.pending / currentForecast.total) * 100}%` }}
            >
              {Math.round((currentForecast.pending / currentForecast.total) * 100)}%
            </div>
            <div
              className="bg-blue-500 flex items-center justify-center text-xs font-medium text-white"
              style={{ width: `${(currentForecast.potential / currentForecast.total) * 100}%` }}
            >
              {Math.round((currentForecast.potential / currentForecast.total) * 100)}%
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-6 text-sm">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded bg-green-500" />
              <span className="text-gray-600">Confirmed ({formatCurrency(currentForecast.confirmed)})</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded bg-amber-500" />
              <span className="text-gray-600">Pending ({formatCurrency(currentForecast.pending)})</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded bg-blue-500" />
              <span className="text-gray-600">Potential ({formatCurrency(currentForecast.potential)})</span>
            </div>
          </div>
        </div>

        {/* By Resource Type */}
        <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="font-medium text-gray-900 mb-4">Forecast by Resource Type</h3>
          <div className="space-y-4">
            {currentForecast.byResourceType.map((type) => {
              const typeTotal = type.confirmed + type.pending + type.potential;
              return (
                <div key={type.id} className="rounded-lg border border-gray-100 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <ResourceIcon type={type.id} />
                      <span className="font-medium text-gray-900">{type.name}</span>
                    </div>
                    <span className="font-semibold text-gray-900">{formatCurrency(typeTotal)}</span>
                  </div>
                  <div className="h-4 rounded-full overflow-hidden flex bg-gray-100">
                    <div
                      className="bg-green-500"
                      style={{ width: `${(type.confirmed / typeTotal) * 100}%` }}
                    />
                    <div
                      className="bg-amber-500"
                      style={{ width: `${(type.pending / typeTotal) * 100}%` }}
                    />
                    <div
                      className="bg-blue-500"
                      style={{ width: `${(type.potential / typeTotal) * 100}%` }}
                    />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-4 text-xs text-gray-500">
                    <span>Confirmed: {formatCurrency(type.confirmed)}</span>
                    <span>Pending: {formatCurrency(type.pending)}</span>
                    <span>Potential: {formatCurrency(type.potential)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Historical Accuracy */}
        <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="font-medium text-gray-900 mb-4">Forecast Accuracy (Historical)</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="text-center p-4 rounded-lg bg-gray-50">
              <div className="text-3xl font-bold text-green-600">{accuracy.last30Days}%</div>
              <div className="text-sm text-gray-500 mt-1">30-Day Accuracy</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-gray-50">
              <div className="text-3xl font-bold text-green-600">{accuracy.last60Days}%</div>
              <div className="text-sm text-gray-500 mt-1">60-Day Accuracy</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-gray-50">
              <div className="text-3xl font-bold text-amber-600">{accuracy.last90Days}%</div>
              <div className="text-sm text-gray-500 mt-1">90-Day Accuracy</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-gray-50">
              <div className="text-3xl font-bold text-gray-900">±{accuracy.avgVariance}%</div>
              <div className="text-sm text-gray-500 mt-1">Avg. Variance</div>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-sm">
            <TrendingUp className="h-4 w-4 text-green-600" />
            <span className="text-gray-600">
              Forecast accuracy is <span className="font-medium text-green-600">{accuracy.trend}</span> over time
            </span>
          </div>
        </div>

        {/* Daily Forecast Table */}
        <div className="mt-6 rounded-xl border border-gray-200 bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="font-medium text-gray-900">Daily Forecast (Sample)</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Date
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-green-600">
                    Confirmed
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-amber-600">
                    Pending
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-blue-600">
                    Potential
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {currentForecast.dailyForecast.map((day) => (
                  <tr key={day.date}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {formatDate(day.date)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-green-600">
                      {formatCurrency(day.confirmed)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-amber-600">
                      {formatCurrency(day.pending)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-blue-600">
                      {formatCurrency(day.potential)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-gray-900">
                      {formatCurrency(day.confirmed + day.pending + day.potential)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // Cancellation Analysis Report View
  if (selectedReport === 'cancellations') {
    const data = mockCancellationData;
    const rateChange = data.summary.previousPeriodRate - data.summary.cancellationRate;

    return (
      <div className="p-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <button
              onClick={handleBack}
              className="text-sm text-gray-500 hover:text-gray-700 mb-2"
            >
              ← Back to Reports
            </button>
            <h1 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">
              Cancellation Analysis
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
        </div>

        {/* Summary Cards */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="text-sm text-gray-500">Cancellation Rate</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-red-600">
                {data.summary.cancellationRate}%
              </span>
              <span className={`flex items-center text-sm ${rateChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {rateChange > 0 ? (
                  <ArrowDownRight className="h-4 w-4 mr-0.5" />
                ) : (
                  <ArrowUpRight className="h-4 w-4 mr-0.5" />
                )}
                {Math.abs(rateChange).toFixed(1)}%
              </span>
            </div>
            <p className="mt-1 text-xs text-gray-500">
              Previous: {data.summary.previousPeriodRate}%
            </p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="text-sm text-gray-500">Cancelled Bookings</div>
            <div className="mt-1">
              <span className="text-2xl font-bold text-gray-900">
                {data.summary.cancelledBookings}
              </span>
              <span className="text-sm text-gray-500 ml-2">
                / {data.summary.totalBookings} total
              </span>
            </div>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="text-sm text-gray-500">Revenue Lost</div>
            <div className="mt-1">
              <span className="text-2xl font-bold text-red-600">
                {formatCurrency(data.summary.revenueLost)}
              </span>
            </div>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="text-sm text-gray-500">Avg. Lead Time</div>
            <div className="mt-1 flex items-center gap-2">
              <Clock className="h-5 w-5 text-gray-400" />
              <span className="text-2xl font-bold text-gray-900">
                {data.summary.avgCancellationLeadTime}
              </span>
              <span className="text-sm text-gray-500">days</span>
            </div>
          </div>
        </div>

        {/* Cancellation by Lead Time & By Source */}
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* By Lead Time */}
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-gray-400" />
              Cancellation by Lead Time
            </h3>
            <div className="space-y-3">
              {data.byLeadTime.map((item) => (
                <div key={item.range}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">{item.range}</span>
                    <span className="text-sm text-gray-500">
                      {item.count} ({item.percent}%) - {formatCurrency(item.revenueLost)}
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-red-500 rounded-full transition-all"
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200">
              <div className="flex items-start gap-2 text-sm text-amber-800">
                <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <span>
                  <strong>{(data.byLeadTime[0]?.percent ?? 0) + (data.byLeadTime[1]?.percent ?? 0)}%</strong> of cancellations occur within 7 days of check-in.
                  Consider adjusting your cancellation policy.
                </span>
              </div>
            </div>
          </div>

          {/* By Source */}
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
              <Globe className="h-5 w-5 text-gray-400" />
              Cancellation by Booking Source
            </h3>
            <div className="space-y-3">
              {data.bySource.map((item) => (
                <div key={item.source} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-24 text-sm font-medium text-gray-700">
                      {item.source}
                    </div>
                    <div className="flex-1">
                      <div className="h-6 bg-gray-100 rounded-full overflow-hidden w-32">
                        <div
                          className="h-full bg-blue-500 rounded-full transition-all flex items-center justify-end pr-2"
                          style={{ width: `${item.percent}%` }}
                        >
                          {item.percent >= 20 && (
                            <span className="text-xs font-medium text-white">{item.percent}%</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900">{item.count}</div>
                    <div className="text-xs text-gray-500">{formatCurrency(item.revenueLost)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Cancellation Reasons */}
        <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="font-medium text-gray-900 mb-4">Cancellation Reason Breakdown</h3>
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Pie-style display */}
            <div className="flex-1">
              <div className="h-8 rounded-full overflow-hidden flex">
                {data.byReason.map((item) => (
                  <div
                    key={item.reason}
                    className="flex items-center justify-center text-xs font-medium text-white"
                    style={{ width: `${item.percent}%`, backgroundColor: item.color }}
                    title={`${item.reason}: ${item.percent}%`}
                  >
                    {item.percent >= 15 && `${item.percent}%`}
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-4">
                {data.byReason.map((item) => (
                  <div key={item.reason} className="flex items-center gap-2">
                    <div
                      className="h-3 w-3 rounded"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm text-gray-600">
                      {item.reason} ({item.count})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* By Resource Type */}
        <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="font-medium text-gray-900 mb-4">Cancellation by Resource Type</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Resource Type
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    Cancellations
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    Rate
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    Revenue Lost
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {data.byResourceType.map((type) => (
                  <tr key={type.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <ResourceIcon type={type.id} />
                        <span className="text-sm font-medium text-gray-900">{type.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                      {type.count}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        type.rate > 12 ? 'bg-red-100 text-red-800' :
                        type.rate > 10 ? 'bg-amber-100 text-amber-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {type.rate}%
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-red-600 font-medium">
                      {formatCurrency(type.revenueLost)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Monthly Trend */}
        <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="font-medium text-gray-900 mb-4">Monthly Trend (Previous Period Comparison)</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Month
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    Rate
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    Count
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    Revenue Lost
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Trend
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {data.monthlyTrend.map((month, index) => {
                  const prevMonth = data.monthlyTrend[index - 1];
                  const rateChange = prevMonth ? month.rate - prevMonth.rate : 0;
                  return (
                    <tr key={month.month}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {month.month}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                        {month.rate}%
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                        {month.count}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-red-600">
                        {formatCurrency(month.revenueLost)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="relative w-20 h-4 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={`absolute h-full rounded-full ${rateChange < 0 ? 'bg-green-500' : rateChange > 0 ? 'bg-red-500' : 'bg-gray-400'}`}
                            style={{ width: `${Math.min(100, (month.rate / 20) * 100)}%` }}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex items-center gap-2 text-sm">
            <TrendingUp className="h-4 w-4 text-green-600" />
            <span className="text-gray-600">
              Cancellation rate has <span className="font-medium text-green-600">decreased 25%</span> over the last 6 months
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Gap Analysis Report View
  if (selectedReport === 'gaps') {
    return <GapAnalysisReport onBack={handleBack} handleExport={handleExport} />;
  }

  // Vehicle Log Report View
  if (selectedReport === 'vehicle-log') {
    return <VehicleLogReportView onBack={handleBack} />;
  }

  // Emergency Contacts Report View
  if (selectedReport === 'emergency-contacts') {
    return <EmergencyContactsReportView onBack={handleBack} handleExport={handleExport} />;
  }

  // Security Deposits Report View
  if (selectedReport === 'security-deposits') {
    return <SecurityDepositsReportView onBack={handleBack} handleExport={handleExport} />;
  }

  // Failed Payments Report View
  if (selectedReport === 'failed-payments') {
    return <FailedPaymentsReportView onBack={handleBack} handleExport={handleExport} />;
  }

  // Tax Collected Report View
  if (selectedReport === 'tax-collected') {
    return <TaxCollectedReportView onBack={handleBack} handleExport={handleExport} />;
  }

  // Loyalty Program Report View
  if (selectedReport === 'loyalty-program') {
    return <LoyaltyProgramReportView onBack={handleBack} handleExport={handleExport} />;
  }

  // Referral Program Report View
  if (selectedReport === 'referral-program') {
    return <ReferralProgramReportView onBack={handleBack} handleExport={handleExport} />;
  }

  return null;
}

// Gap Analysis Report Component
function GapAnalysisReport({
  onBack,
  handleExport,
}: {
  onBack: () => void;
  handleExport: (format: 'csv' | 'pdf') => void;
}) {
  const currentOrg = useCurrentOrganization();
  const gapNights = getGapsForOrganization(currentOrg.id);
  const gapStats = getGapFillStats(currentOrg.id);
  const promotedGaps = getPromotedGaps(currentOrg.id);

  // Group gaps by resource type
  const gapsByType: Record<string, GapNight[]> = {};
  gapNights.forEach((gap) => {
    if (!gapsByType[gap.resourceType]) {
      gapsByType[gap.resourceType] = [];
    }
    const typeGaps = gapsByType[gap.resourceType];
    if (typeGaps) {
      typeGaps.push(gap);
    }
  });

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            onClick={onBack}
            className="text-sm text-gray-500 hover:text-gray-700 mb-2"
          >
            ← Back to Reports
          </button>
          <h1 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">
            Gap Analysis Report
          </h1>
          <p className="mt-1 text-gray-600">
            Analyze fillable gaps and promotion effectiveness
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

      {/* Summary Stats */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100">
              <Zap className="h-5 w-5 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Gaps</p>
              <p className="text-2xl font-bold text-gray-900">{gapStats.totalGaps}</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-gray-500">1-2 night gaps between bookings</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
              <Tag className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Promoted</p>
              <p className="text-2xl font-bold text-gray-900">{gapStats.promotedGaps}</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-gray-500">Gaps with active promotions</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
              <Percent className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Fill Rate</p>
              <p className="text-2xl font-bold text-gray-900">{gapStats.fillRate}%</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-gray-500">Promoted gaps that were booked</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
              <DollarSign className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Potential Revenue</p>
              <p className="text-2xl font-bold text-gray-900">${gapStats.potentialRevenue}</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-gray-500">If all gaps were filled</p>
        </div>
      </div>

      {/* Gaps by Resource Type */}
      <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
        <h3 className="font-medium text-gray-900 mb-4">Gaps by Resource Type</h3>
        {Object.keys(gapsByType).length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <CalendarDays className="mx-auto h-12 w-12 text-gray-300 mb-3" />
            <p>No fillable gaps detected in the next 60 days.</p>
            <p className="text-sm mt-1">All resources are well-booked without short gaps.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(gapsByType).map(([type, gaps]) => (
              <div key={type}>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-gray-700">{type}</h4>
                  <span className="text-sm text-gray-500">{gaps.length} gap{gaps.length !== 1 ? 's' : ''}</span>
                </div>
                <div className="space-y-2">
                  {gaps.slice(0, 5).map((gap) => {
                    const isPromoted = promotedGaps.some((pg) => pg.gapId === gap.id);
                    return (
                      <div
                        key={gap.id}
                        className={`flex items-center justify-between rounded-lg p-3 ${
                          isPromoted
                            ? 'bg-green-50 border border-green-200'
                            : 'bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${isPromoted ? 'bg-green-100' : 'bg-orange-100'}`}>
                            {isPromoted ? (
                              <Tag className="h-4 w-4 text-green-600" />
                            ) : (
                              <CalendarDays className="h-4 w-4 text-orange-600" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{gap.resourceName}</p>
                            <p className="text-sm text-gray-500">
                              {new Date(gap.gapStartDate).toLocaleDateString()} - {new Date(gap.gapEndDate).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-gray-900">${gap.basePrice * gap.gapNights}</p>
                          <p className="text-xs text-gray-500">
                            {gap.gapNights} night{gap.gapNights !== 1 ? 's' : ''} • {isPromoted ? 'Promoted' : `${gap.suggestedDiscount}% suggested`}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                  {gaps.length > 5 && (
                    <p className="text-sm text-gray-500 text-center py-2">
                      +{gaps.length - 5} more gaps
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recommendations */}
      <div className="mt-6 rounded-xl border border-orange-200 bg-orange-50 p-6">
        <h3 className="font-medium text-orange-900 mb-3 flex items-center gap-2">
          <AlertCircle className="h-5 w-5" />
          Recommendations
        </h3>
        <ul className="space-y-2 text-sm text-orange-800">
          {gapStats.totalGaps > 0 && gapStats.promotedGaps === 0 && (
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-orange-500 flex-shrink-0" />
              <span>
                You have {gapStats.totalGaps} fillable gap{gapStats.totalGaps !== 1 ? 's' : ''} but none are promoted. Consider creating special offers to fill them.
              </span>
            </li>
          )}
          {gapStats.fillRate < 30 && gapStats.promotedGaps > 0 && (
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-orange-500 flex-shrink-0" />
              <span>
                Your fill rate is {gapStats.fillRate}%. Consider increasing discounts or promoting on more channels.
              </span>
            </li>
          )}
          {gapStats.potentialRevenue > 200 && (
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-orange-500 flex-shrink-0" />
              <span>
                You could capture up to ${gapStats.potentialRevenue} in additional revenue by filling all gaps.
              </span>
            </li>
          )}
          {gapStats.totalGaps === 0 && (
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-green-500 flex-shrink-0" />
              <span>
                Great job! No fillable gaps detected. Your bookings are well-optimized.
              </span>
            </li>
          )}
        </ul>
      </div>

      {/* Promotion Performance */}
      {promotedGaps.length > 0 && (
        <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="font-medium text-gray-900 mb-4">Active Promotions</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Resource
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Dates
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    Discount
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    Price
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {promotedGaps.map((promo) => {
                  const resource = gapNights.find((g) => g.id === promo.gapId);
                  return (
                    <tr key={promo.id}>
                      <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {resource?.resourceName || 'Unknown'}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(promo.startDate).toLocaleDateString()} - {new Date(promo.endDate).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-right text-orange-600 font-medium">
                        {promo.discountPercent}% off
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-right">
                        <span className="text-gray-400 line-through">${promo.originalPrice}</span>
                        <span className="ml-2 font-medium text-green-600">${promo.discountedPrice}</span>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                          promo.isActive
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {promo.isActive ? 'Active' : 'Booked'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// Vehicle Log Report View Component
function VehicleLogReportView({ onBack }: { onBack: () => void }) {
  const currentOrg = useCurrentOrganization();
  const vehicleLog = getDetailedVehicleLog(currentOrg.slug || 'demo-campground');
  const allVehicles = [...vehicleLog.currentGuests, ...vehicleLog.upcomingArrivals];

  // Helper for download
  const downloadCSV = () => {
    const headers = ['Guest Name', 'Confirmation #', 'Check-In', 'Check-Out', 'Site', 'Vehicle Type', 'Make/Model', 'License Plate', 'State', 'Length (ft)'];
    const rows = allVehicles.map(v => [
      v.guestName,
      v.confirmationNumber,
      v.checkIn,
      v.checkOut,
      v.resourceName,
      v.vehicleType,
      `${v.make} ${v.model}`,
      v.licensePlate,
      v.licensePlateState || '',
      v.length?.toString() || '',
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `vehicle-log-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <button
            onClick={onBack}
            className="text-sm text-gray-500 hover:text-gray-700 mb-2"
          >
            ← Back to Reports
          </button>
          <h1 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">
            Vehicle Log Report
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            All vehicles registered for current and upcoming reservations
          </p>
        </div>
        <button
          onClick={downloadCSV}
          className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#06251c]/90"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
              <Car className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Current Guests</p>
              <p className="text-xl font-semibold text-gray-900">{vehicleLog.currentGuests.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
              <Calendar className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Arriving Soon</p>
              <p className="text-xl font-semibold text-gray-900">{vehicleLog.upcomingArrivals.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
              <FileText className="h-5 w-5 text-gray-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Vehicles</p>
              <p className="text-xl font-semibold text-gray-900">{allVehicles.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Current Guests Section */}
      {vehicleLog.currentGuests.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-green-500" />
              Currently On-Site
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Guest</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Site</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vehicle</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">License Plate</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check-Out</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {vehicleLog.currentGuests.map((v, idx) => (
                  <tr key={`current-${idx}`} className="hover:bg-gray-50">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{v.guestName}</div>
                      <div className="text-xs text-gray-500">{v.confirmationNumber}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{v.resourceName}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{v.make} {v.model}</div>
                      <div className="text-xs text-gray-500">{getVehicleTypeDisplayName(v.vehicleType)}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="inline-flex items-center px-2 py-1 rounded-md bg-gray-100 text-sm font-mono font-medium text-gray-800">
                        {v.licensePlate}
                      </span>
                      {v.licensePlateState && (
                        <span className="ml-1 text-xs text-gray-500">{v.licensePlateState}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                      {new Date(v.checkOut).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Upcoming Arrivals Section */}
      {vehicleLog.upcomingArrivals.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-blue-500" />
              Upcoming Arrivals
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Guest</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Site</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vehicle</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">License Plate</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check-In</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {vehicleLog.upcomingArrivals.map((v, idx) => (
                  <tr key={`upcoming-${idx}`} className="hover:bg-gray-50">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{v.guestName}</div>
                      <div className="text-xs text-gray-500">{v.confirmationNumber}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{v.resourceName}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{v.make} {v.model}</div>
                      <div className="text-xs text-gray-500">{getVehicleTypeDisplayName(v.vehicleType)}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="inline-flex items-center px-2 py-1 rounded-md bg-gray-100 text-sm font-mono font-medium text-gray-800">
                        {v.licensePlate}
                      </span>
                      {v.licensePlateState && (
                        <span className="ml-1 text-xs text-gray-500">{v.licensePlateState}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                      {new Date(v.checkIn).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Empty State */}
      {allVehicles.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <Car className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-gray-900 font-medium mb-1">No Vehicles Registered</h3>
          <p className="text-sm text-gray-500">
            Vehicles will appear here when guests register them during booking.
          </p>
        </div>
      )}
    </div>
  );
}

// Emergency Contacts Report Component
function EmergencyContactsReportView({
  onBack,
  handleExport,
}: {
  onBack: () => void;
  handleExport: (format: 'csv' | 'pdf') => void;
}) {
  const currentOrg = useCurrentOrganization();
  const [searchTerm, setSearchTerm] = useState('');

  // Load emergency contacts
  const emergencyContacts = getAllBookingEmergencyContacts(currentOrg.slug);

  // Filter contacts by search term
  const filteredContacts = emergencyContacts.filter(booking => {
    const lowerSearch = searchTerm.toLowerCase();
    if (!lowerSearch) return true;

    // Check if confirmation number matches
    if (booking.confirmationNumber.toLowerCase().includes(lowerSearch)) return true;

    // Check if any contact name matches
    return booking.contacts.some(c =>
      c.name.toLowerCase().includes(lowerSearch) ||
      c.phone.toLowerCase().includes(lowerSearch) ||
      (c.email && c.email.toLowerCase().includes(lowerSearch))
    );
  });

  const totalContacts = emergencyContacts.reduce((sum, b) => sum + b.contacts.length, 0);
  const bookingsWithContacts = emergencyContacts.length;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            onClick={onBack}
            className="text-sm text-gray-500 hover:text-gray-700 mb-2"
          >
            ← Back to Reports
          </button>
          <h1 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">
            Emergency Contacts Report
          </h1>
          <p className="mt-1 text-gray-600">
            View and export emergency contact information for all guests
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

      {/* Summary Stats */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100">
              <HeartPulse className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Contacts</p>
              <p className="text-2xl font-bold text-gray-900">{totalContacts}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
              <Calendar className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Bookings with Contacts</p>
              <p className="text-2xl font-bold text-gray-900">{bookingsWithContacts}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
              <Users className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Avg Contacts/Booking</p>
              <p className="text-2xl font-bold text-gray-900">
                {bookingsWithContacts > 0
                  ? (totalContacts / bookingsWithContacts).toFixed(1)
                  : '0'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="mt-6 rounded-xl border border-gray-200 bg-white p-4">
        <div className="relative">
          <input
            type="text"
            placeholder="Search by confirmation number, name, phone, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-4 py-2 pl-10 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
          />
          <svg
            className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </div>

      {/* Contacts List */}
      <div className="mt-6 space-y-4">
        {filteredContacts.length > 0 ? (
          filteredContacts.map((booking) => (
            <div key={booking.confirmationNumber} className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100">
                    <HeartPulse className="h-5 w-5 text-red-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">{booking.confirmationNumber}</h3>
                    <p className="text-sm text-gray-500">
                      {booking.contacts.length} emergency contact{booking.contacts.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/admin/bookings?booking=${booking.confirmationNumber}`}
                  className="text-sm text-blue-600 hover:text-blue-800 hover:underline"
                >
                  View Booking →
                </Link>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {booking.contacts.map((contact, index) => (
                  <div
                    key={contact.id || index}
                    className="rounded-lg border border-red-100 bg-red-50 p-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100 flex-shrink-0">
                        <Users className="h-4 w-4 text-red-700" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900">{contact.name}</p>
                        <p className="text-sm text-gray-600">{contact.relationship}</p>
                        <div className="mt-2 space-y-1 text-sm text-gray-500">
                          <p className="flex items-center gap-2">
                            <Phone className="h-3.5 w-3.5" />
                            {contact.phone}
                          </p>
                          {contact.alternatePhone && (
                            <p className="flex items-center gap-2 text-gray-400">
                              <Phone className="h-3.5 w-3.5" />
                              Alt: {contact.alternatePhone}
                            </p>
                          )}
                          {contact.email && (
                            <p className="flex items-center gap-2 truncate">
                              <Mail className="h-3.5 w-3.5" />
                              {contact.email}
                            </p>
                          )}
                        </div>
                        {contact.notes && (
                          <p className="mt-2 text-xs text-gray-400 italic">{contact.notes}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
            <HeartPulse className="mx-auto h-12 w-12 text-gray-300" />
            <h3 className="mt-4 font-medium text-gray-900">No Emergency Contacts Found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm
                ? 'No contacts match your search criteria.'
                : 'Emergency contacts will appear here when guests provide them during booking.'}
            </p>
          </div>
        )}
      </div>

      {/* Important Notice */}
      <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-medium text-amber-800">Emergency Use Only</h4>
            <p className="mt-1 text-sm text-amber-700">
              This information should only be used in case of emergency. Handle all
              personal information according to your privacy policy and applicable
              data protection regulations.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Security Deposits Report Component
function SecurityDepositsReportView({
  onBack,
  handleExport,
}: {
  onBack: () => void;
  handleExport: (format: 'csv' | 'pdf') => void;
}) {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const currentOrg = useCurrentOrganization();
  const organizationSlug = currentOrg.slug || 'demo-campground';

  // Get deposits and report data
  const deposits = getAllSecurityDeposits(organizationSlug);
  const reportData = generateDepositReport(organizationSlug);

  // Filter deposits
  const filteredDeposits = deposits.filter((deposit) => {
    // Status filter
    if (statusFilter !== 'all' && deposit.status !== statusFilter) {
      return false;
    }

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      return (
        deposit.confirmationNumber.toLowerCase().includes(term) ||
        deposit.captureReason?.toLowerCase().includes(term) ||
        deposit.damageDescription?.toLowerCase().includes(term)
      );
    }

    return true;
  });

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'held':
        return 'bg-blue-100 text-blue-800';
      case 'released':
        return 'bg-green-100 text-green-800';
      case 'captured':
      case 'partially_captured':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'expired':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="rounded-lg p-2 hover:bg-gray-100 transition-colors"
          >
            <ArrowRight className="h-5 w-5 text-gray-500 rotate-180" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Security Deposits Report</h1>
            <p className="text-sm text-gray-500">Track all security deposit activity</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleExport('csv')}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button
            onClick={() => handleExport('pdf')}
            className="flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e]"
          >
            <FileText className="h-4 w-4" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
              <DollarSign className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">${reportData.heldAmount.toFixed(2)}</p>
              <p className="text-sm text-gray-500">Currently Held</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-gray-400">{reportData.totalHeld} active holds</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
              <DollarSign className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">${reportData.releasedAmount.toFixed(2)}</p>
              <p className="text-sm text-gray-500">Released</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-gray-400">{reportData.totalReleased} deposits released</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100">
              <DollarSign className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">${reportData.capturedAmount.toFixed(2)}</p>
              <p className="text-sm text-gray-500">Captured</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-gray-400">{reportData.totalCaptured} for damage</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
              <Percent className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{reportData.captureRate.toFixed(1)}%</p>
              <p className="text-sm text-gray-500">Capture Rate</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-gray-400">Deposits captured for damage</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-gray-200 bg-white p-4">
        <div className="flex-1 min-w-[200px]">
          <div className="relative">
            <input
              type="text"
              placeholder="Search by confirmation #, reason..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
            />
            <AlertCircle className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          </div>
        </div>
        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-300 py-2 pl-3 pr-8 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="held">On Hold</option>
            <option value="released">Released</option>
            <option value="captured">Captured</option>
            <option value="partially_captured">Partially Captured</option>
            <option value="expired">Expired</option>
          </select>
        </div>
      </div>

      {/* Deposits List */}
      <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
        <div className="border-b border-gray-200 bg-gray-50 px-6 py-3">
          <h3 className="font-medium text-gray-900">
            Deposits ({filteredDeposits.length})
          </h3>
        </div>

        {filteredDeposits.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {filteredDeposits.map((deposit) => (
              <div key={deposit.id} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/admin/bookings?confirmation=${deposit.confirmationNumber}`}
                        className="font-medium text-[#06251c] hover:underline"
                      >
                        {deposit.confirmationNumber}
                      </Link>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeClass(deposit.status)}`}>
                        {formatDepositStatus(deposit.status)}
                      </span>
                    </div>
                    <div className="mt-1 text-sm text-gray-500 space-y-0.5">
                      {deposit.holdPlacedAt && (
                        <p>
                          Hold placed: {new Date(deposit.holdPlacedAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </p>
                      )}
                      {deposit.releasedAt && (
                        <p className="text-green-600">
                          Released: {new Date(deposit.releasedAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                          {deposit.releasedBy && ` by ${deposit.releasedBy}`}
                        </p>
                      )}
                      {deposit.capturedAt && (
                        <p className="text-red-600">
                          Captured: {new Date(deposit.capturedAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                          {deposit.capturedBy && ` by ${deposit.capturedBy}`}
                        </p>
                      )}
                      {deposit.captureReason && (
                        <p className="text-red-600">
                          <span className="font-medium">Reason:</span> {deposit.captureReason}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900">
                      ${deposit.amount.toFixed(2)}
                    </p>
                    {deposit.capturedAmount !== undefined && deposit.capturedAmount !== deposit.amount && (
                      <p className="text-sm text-red-600">
                        ${deposit.capturedAmount.toFixed(2)} captured
                      </p>
                    )}
                    <p className="text-xs text-gray-400">{deposit.currency}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center">
            <DollarSign className="mx-auto h-12 w-12 text-gray-300" />
            <h3 className="mt-4 font-medium text-gray-900">No Deposits Found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || statusFilter !== 'all'
                ? 'No deposits match your filters.'
                : 'Security deposits will appear here when collected from bookings.'}
            </p>
          </div>
        )}
      </div>

      {/* Summary Notice */}
      <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-medium text-blue-800">About Security Deposits</h4>
            <p className="mt-1 text-sm text-blue-700">
              Security deposits are held on guests&apos; cards without being charged.
              After checkout, staff can release the hold (if no damage) or capture some
              or all of the deposit amount. Held deposits should be reviewed promptly
              after checkout to avoid expiration.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Failed Payments Report View Component
function FailedPaymentsReportView({
  onBack,
  handleExport,
}: {
  onBack: () => void;
  handleExport: (format: 'csv' | 'pdf') => void;
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Get failed payments and statistics
  const failedPayments = getFailedPayments('demo-campground');
  const stats = getRetryStatistics('demo-campground');
  const settings = getPaymentRetrySettings('demo-campground');

  // Filter payments
  const filteredPayments = failedPayments.filter((payment) => {
    const matchesSearch =
      searchTerm === '' ||
      payment.confirmationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.guestName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.guestEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (payment.originalErrorCode && payment.originalErrorCode.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'all' || payment.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="border-b border-gray-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
            >
              <ArrowRight className="h-4 w-4 rotate-180" />
              Back to Reports
            </button>
            <div className="flex items-center gap-2">
              <div
                className="h-10 w-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: '#ef4444' }}
              >
                <CreditCard className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">
                  Failed Payments Report
                </h1>
                <p className="text-sm text-gray-500">
                  Payment retry status and recovery tracking
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={() => handleExport('csv')}
            className="flex items-center gap-2 rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl bg-white p-5 shadow-sm border border-gray-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 w-10 rounded-lg bg-red-100 flex items-center justify-center">
                <XOctagon className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Pending Collection</p>
                <p className="text-2xl font-bold text-gray-900">
                  ${stats.pendingAmount.toFixed(2)}
                </p>
              </div>
            </div>
            <p className="text-xs text-gray-500">
              {stats.pendingRetry} payment(s) awaiting retry
            </p>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm border border-gray-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Recovered</p>
                <p className="text-2xl font-bold text-gray-900">
                  ${stats.recoveredAmount.toFixed(2)}
                </p>
              </div>
            </div>
            <p className="text-xs text-gray-500">
              {stats.recovered} payment(s) successfully collected
            </p>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm border border-gray-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <RotateCcw className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Recovery Rate</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.recoveryRate.toFixed(1)}%
                </p>
              </div>
            </div>
            <p className="text-xs text-gray-500">
              Of completed retry sequences
            </p>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm border border-gray-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 w-10 rounded-lg bg-orange-100 flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Needs Review</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.failedMaxAttempts}
                </p>
              </div>
            </div>
            <p className="text-xs text-gray-500">
              Exhausted automatic retries
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="rounded-xl bg-white p-4 shadow-sm border border-gray-200">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label htmlFor="search" className="sr-only">
                Search
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <BarChart3 className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  id="search"
                  placeholder="Search by confirmation #, guest name, email, or error..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>
            </div>
            <div>
              <label htmlFor="status" className="sr-only">
                Status
              </label>
              <select
                id="status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="block w-full sm:w-48 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
              >
                <option value="all">All Statuses</option>
                <option value="pending_retry">Pending Retry</option>
                <option value="retrying">Retrying</option>
                <option value="recovered">Recovered</option>
                <option value="failed_max_attempts">Max Attempts</option>
                <option value="manual_review">Manual Review</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>

        {/* Failed Payments List */}
        <div className="rounded-xl bg-white shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
            <h2 className="text-sm font-semibold text-gray-900">
              Failed Payments ({filteredPayments.length})
            </h2>
          </div>

          {filteredPayments.length === 0 ? (
            <div className="p-8 text-center">
              <CreditCard className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                No failed payments found
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm || statusFilter !== 'all'
                  ? 'Try adjusting your search or filter criteria.'
                  : 'All payments are processing successfully!'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {filteredPayments.map((payment) => (
                <div key={payment.id} className="hover:bg-gray-50">
                  {/* Summary Row */}
                  <div
                    className="px-4 py-4 cursor-pointer"
                    onClick={() =>
                      setExpandedId(expandedId === payment.id ? null : payment.id)
                    }
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="text-left">
                          <p className="font-medium text-gray-900">
                            {payment.confirmationNumber}
                          </p>
                          <p className="text-sm text-gray-500">
                            {payment.guestName}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="font-bold text-gray-900">
                            ${payment.amount.toFixed(2)}
                          </p>
                          <p className="text-xs text-gray-500">
                            {new Date(payment.failedAt).toLocaleDateString()}
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-medium ${getRetryStatusColor(
                            payment.status
                          )}`}
                        >
                          {formatRetryStatus(payment.status)}
                        </span>
                        <ArrowRight
                          className={`h-4 w-4 text-gray-400 transition-transform ${
                            expandedId === payment.id ? 'rotate-90' : ''
                          }`}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {expandedId === payment.id && (
                    <div className="px-4 pb-4 bg-gray-50 border-t border-gray-100">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                        {/* Guest & Error Info */}
                        <div className="space-y-3">
                          <div>
                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                              Guest
                            </p>
                            <p className="text-sm text-gray-900 mt-1">
                              {payment.guestName}
                            </p>
                            <p className="text-sm text-gray-600">
                              {payment.guestEmail}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                              Error
                            </p>
                            <p className="text-sm text-red-600 mt-1 font-medium">
                              {formatErrorCode(payment.originalErrorCode)}
                            </p>
                            <p className="text-xs text-gray-500">
                              {payment.originalErrorMessage}
                            </p>
                          </div>
                        </div>

                        {/* Retry History */}
                        <div>
                          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                            Retry History ({payment.currentAttempt}/
                            {payment.maxAttempts})
                          </p>
                          <div className="space-y-2">
                            {payment.retryAttempts.map((attempt) => (
                              <div
                                key={attempt.id}
                                className={`flex items-center justify-between text-xs p-2 rounded ${
                                  attempt.status === 'succeeded'
                                    ? 'bg-green-50 border border-green-200'
                                    : attempt.status === 'failed'
                                    ? 'bg-red-50 border border-red-200'
                                    : attempt.status === 'cancelled'
                                    ? 'bg-gray-100 border border-gray-200'
                                    : 'bg-blue-50 border border-blue-200'
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">
                                    #{attempt.attemptNumber}
                                  </span>
                                  <span
                                    className={`px-1.5 py-0.5 rounded ${
                                      attempt.status === 'succeeded'
                                        ? 'bg-green-100 text-green-700'
                                        : attempt.status === 'failed'
                                        ? 'bg-red-100 text-red-700'
                                        : attempt.status === 'cancelled'
                                        ? 'bg-gray-200 text-gray-700'
                                        : 'bg-blue-100 text-blue-700'
                                    }`}
                                  >
                                    {attempt.status}
                                  </span>
                                </div>
                                <span className="text-gray-500">
                                  {attempt.attemptedAt
                                    ? new Date(
                                        attempt.attemptedAt
                                      ).toLocaleString()
                                    : `Scheduled: ${new Date(
                                        attempt.scheduledAt
                                      ).toLocaleString()}`}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Next Retry / Resolution Info */}
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        {payment.nextRetryAt &&
                          (payment.status === 'pending_retry' ||
                            payment.status === 'retrying') && (
                            <div className="flex items-center gap-2 text-sm text-blue-700">
                              <RefreshCw className="h-4 w-4" />
                              Next retry scheduled for{' '}
                              {new Date(payment.nextRetryAt).toLocaleString()}
                            </div>
                          )}
                        {payment.resolvedAt && (
                          <div
                            className={`flex items-center gap-2 text-sm ${
                              payment.status === 'recovered'
                                ? 'text-green-700'
                                : 'text-gray-600'
                            }`}
                          >
                            <CheckCircle className="h-4 w-4" />
                            Resolved on{' '}
                            {new Date(payment.resolvedAt).toLocaleString()}
                            {payment.resolvedBy && ` by ${payment.resolvedBy}`}
                          </div>
                        )}
                        {payment.resolutionNotes && (
                          <p className="mt-1 text-sm text-gray-500 italic">
                            &quot;{payment.resolutionNotes}&quot;
                          </p>
                        )}
                      </div>

                      {/* Link to Booking */}
                      <div className="mt-4">
                        <Link
                          href={`/admin/bookings?id=${payment.bookingId}`}
                          className="inline-flex items-center gap-2 text-sm text-red-600 hover:text-red-700"
                        >
                          View Booking Details
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info Box */}
        <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
          <div className="flex gap-3">
            <RotateCcw className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-800">About Payment Retries</h4>
              <p className="mt-1 text-sm text-blue-700">
                When a payment fails, the system automatically schedules retry attempts
                based on your configured schedule (currently{' '}
                {settings?.retrySchedule
                  ?.map((s) => `${s.dayNumber} day${s.dayNumber > 1 ? 's' : ''}`)
                  .join(', ') || '1, 3, 7 days'}
                ). After {settings?.maxRetryAttempts || 3} failed attempts, payments are
                flagged for manual review. You can trigger manual retries, mark payments
                as resolved, or cancel them from the booking detail page.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Tax Collected Report View
function TaxCollectedReportView({
  onBack,
  handleExport,
}: {
  onBack: () => void;
  handleExport: (format: 'csv' | 'pdf') => void;
}) {
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0] || '',
    end: new Date().toISOString().split('T')[0] || '',
  });
  const [filterTaxType, setFilterTaxType] = useState<TaxType | 'all'>('all');
  const [expandedRecord, setExpandedRecord] = useState<string | null>(null);

  const organizationSlug = 'pine-valley-resort';
  const records = getTaxCollectedRecords(organizationSlug, {
    startDate: dateRange.start,
    endDate: dateRange.end,
    taxType: filterTaxType === 'all' ? undefined : filterTaxType,
  });

  const stats = getTaxReportStatistics(organizationSlug, {
    startDate: dateRange.start,
    endDate: dateRange.end,
  });

  const taxTypes: Array<{ value: TaxType | 'all'; label: string }> = [
    { value: 'all', label: 'All Tax Types' },
    { value: 'sales', label: 'Sales Tax' },
    { value: 'occupancy', label: 'Occupancy Tax' },
    { value: 'local', label: 'Local Tax' },
    { value: 'state', label: 'State Tax' },
    { value: 'county', label: 'County Tax' },
    { value: 'tourism', label: 'Tourism Tax' },
    { value: 'custom', label: 'Custom Tax' },
  ];

  const getTaxTypeColor = (type: string): string => {
    const colors: Record<string, string> = {
      sales: 'bg-blue-100 text-blue-800',
      occupancy: 'bg-purple-100 text-purple-800',
      local: 'bg-green-100 text-green-800',
      state: 'bg-orange-100 text-orange-800',
      county: 'bg-yellow-100 text-yellow-800',
      tourism: 'bg-pink-100 text-pink-800',
      custom: 'bg-gray-100 text-gray-800',
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            onClick={onBack}
            className="text-sm text-gray-500 hover:text-gray-700 mb-2"
          >
            ← Back to Reports
          </button>
          <h1 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">
            Tax Collected Report
          </h1>
          <p className="mt-1 text-gray-600">
            Breakdown of taxes collected by jurisdiction and type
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

      {/* Date Range Filter */}
      <div className="mt-6 flex flex-wrap gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
          <input
            type="date"
            value={dateRange.start}
            onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
            className="rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
          <input
            type="date"
            value={dateRange.end}
            onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
            className="rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tax Type</label>
          <select
            value={filterTaxType}
            onChange={(e) => setFilterTaxType(e.target.value as TaxType | 'all')}
            className="rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
          >
            {taxTypes.map(type => (
              <option key={type.value} value={type.value}>{type.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
              <DollarSign className="h-5 w-5 text-indigo-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Tax Collected</p>
              <p className="text-2xl font-bold text-gray-900">${stats.totalTaxCollected.toFixed(2)}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
              <FileText className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Bookings with Tax</p>
              <p className="text-2xl font-bold text-gray-900">{stats.recordCount}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
              <TrendingUp className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Avg Tax Per Booking</p>
              <p className="text-2xl font-bold text-gray-900">${stats.averageTaxPerBooking.toFixed(2)}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
              <BarChart3 className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Effective Tax Rate</p>
              <p className="text-2xl font-bold text-gray-900">{stats.effectiveTaxRate.toFixed(2)}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tax by Type Breakdown */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4">Tax by Type</h3>
          <div className="space-y-3">
            {Object.entries(stats.taxByType)
              .filter(([, amount]) => amount > 0)
              .sort(([, a], [, b]) => b - a)
              .map(([type, amount]) => (
                <div key={type} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${getTaxTypeColor(type)}`}>
                      {formatTaxType(type as TaxType)}
                    </span>
                  </div>
                  <span className="font-semibold text-gray-900">${amount.toFixed(2)}</span>
                </div>
              ))}
            {Object.values(stats.taxByType).every(v => v === 0) && (
              <p className="text-sm text-gray-500">No tax collected in this period</p>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4">Tax by Jurisdiction</h3>
          <div className="space-y-3">
            {Object.entries(stats.taxByJurisdiction)
              .sort(([, a], [, b]) => b.amount - a.amount)
              .map(([id, data]) => (
                <div key={id} className="flex items-center justify-between">
                  <div>
                    <span className="font-medium text-gray-900">{data.name}</span>
                    <span className="text-sm text-gray-500 ml-2">({data.count} bookings)</span>
                  </div>
                  <span className="font-semibold text-gray-900">${data.amount.toFixed(2)}</span>
                </div>
              ))}
            {Object.keys(stats.taxByJurisdiction).length === 0 && (
              <p className="text-sm text-gray-500">No tax collected in this period</p>
            )}
          </div>
        </div>
      </div>

      {/* Detailed Records */}
      <div className="mt-6 rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="p-4 border-b border-gray-200">
          <h3 className="font-semibold text-gray-900">Tax Collection Records</h3>
          <p className="text-sm text-gray-500">Detailed breakdown of taxes collected per booking</p>
        </div>

        {records.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <FileText className="h-8 w-8 mx-auto mb-2 text-gray-400" />
            <p>No tax collection records found for the selected period</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {records.map((record) => (
              <div key={record.id} className="p-4">
                <div
                  className="flex items-center justify-between cursor-pointer"
                  onClick={() => setExpandedRecord(expandedRecord === record.id ? null : record.id)}
                >
                  <div className="flex items-center gap-4">
                    <div>
                      <div className="font-medium text-gray-900">{record.confirmationNumber}</div>
                      <div className="text-sm text-gray-500">{record.guestName}</div>
                    </div>
                    <div className="text-sm text-gray-500">
                      {new Date(record.bookingDate).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-sm text-gray-500">Subtotal: ${record.subtotal.toFixed(2)}</div>
                      <div className="font-semibold text-[#06251c]">Tax: ${record.totalTax.toFixed(2)}</div>
                    </div>
                    <ArrowRight
                      className={`h-5 w-5 text-gray-400 transition-transform ${
                        expandedRecord === record.id ? 'rotate-90' : ''
                      }`}
                    />
                  </div>
                </div>

                {expandedRecord === record.id && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Subtotal</span>
                          <span className="font-medium">${record.subtotal.toFixed(2)}</span>
                        </div>
                        {record.taxes.map((tax, idx) => (
                          <div key={idx} className="flex justify-between text-sm">
                            <div className="flex items-center gap-2">
                              <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${getTaxTypeColor(tax.taxType)}`}>
                                {formatTaxType(tax.taxType)}
                              </span>
                              <span className="text-gray-600">{tax.jurisdictionName}</span>
                              <span className="text-gray-400">({tax.rate}%)</span>
                            </div>
                            <span className="text-gray-900">${tax.taxAmount.toFixed(2)}</span>
                          </div>
                        ))}
                        <div className="border-t border-gray-200 pt-2 flex justify-between font-semibold">
                          <span className="text-gray-900">Grand Total</span>
                          <span className="text-[#06251c]">${record.grandTotal.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Info Box */}
      <div className="mt-6 rounded-lg bg-blue-50 border border-blue-200 p-4">
        <div className="flex gap-3">
          <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-blue-800">About This Report</p>
            <p className="text-sm text-blue-700 mt-1">
              This report shows all taxes collected on bookings within the selected date range.
              Use this data for tax remittance and reporting to relevant authorities. The
              breakdown by type and jurisdiction helps you track obligations to different
              tax authorities.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Loyalty Program Report Component
function LoyaltyProgramReportView({
  onBack,
  handleExport,
}: {
  onBack: () => void;
  handleExport: (format: 'csv' | 'pdf') => void;
}) {
  const currentOrg = useCurrentOrganization();
  const stats = getLoyaltyStats(currentOrg.id);
  const settings = getLoyaltySettings(currentOrg.id);
  const redemptions = getRedemptionsForOrg(currentOrg.id);

  // Calculate dollar value of outstanding points
  const outstandingValue = pointsToDollars(stats.totalPointsOutstanding, currentOrg.id);

  // Get recent redemptions (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const recentRedemptions = redemptions.filter(
    (r) => new Date(r.createdAt) >= thirtyDaysAgo
  );
  const recentRedemptionValue = recentRedemptions.reduce((sum, r) => sum + r.dollarValue, 0);

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            onClick={onBack}
            className="text-sm text-gray-500 hover:text-gray-700 mb-2"
          >
            ← Back to Reports
          </button>
          <h1 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">
            Loyalty Program Report
          </h1>
          <p className="mt-1 text-gray-600">
            Track member engagement, points activity, and program performance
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

      {/* Program Status */}
      {!settings.enabled && (
        <div className="mt-4 rounded-lg bg-amber-50 border border-amber-200 p-4">
          <div className="flex gap-3">
            <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-amber-800">Loyalty Program Disabled</p>
              <p className="text-sm text-amber-700 mt-1">
                The loyalty program is currently disabled. Enable it in Settings to start earning
                and redeeming points.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Summary Stats */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
              <Users className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Members</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalMembers}</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-gray-500">
            {stats.avgPointsPerMember.toLocaleString()} avg points/member
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
              <TrendingUp className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Points Awarded</p>
              <p className="text-2xl font-bold text-gray-900">{formatPoints(stats.totalPointsAwarded)}</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-gray-500">Lifetime total</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
              <Award className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Points Redeemed</p>
              <p className="text-2xl font-bold text-gray-900">{formatPoints(stats.totalPointsRedeemed)}</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-gray-500">{stats.redemptionRate.toFixed(1)}% redemption rate</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
              <DollarSign className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Outstanding Liability</p>
              <p className="text-2xl font-bold text-gray-900">${outstandingValue.toFixed(2)}</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-gray-500">{formatPoints(stats.totalPointsOutstanding)} points</p>
        </div>
      </div>

      {/* Tier Distribution */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="font-medium text-gray-900 mb-4">Member Distribution by Tier</h3>
          {Object.keys(stats.membersByTier).length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Award className="mx-auto h-12 w-12 text-gray-300 mb-3" />
              <p>No members enrolled yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {settings.tierSystem.map((tier) => {
                const count = stats.membersByTier[tier.name] || 0;
                const percentage = stats.totalMembers > 0 ? (count / stats.totalMembers) * 100 : 0;
                return (
                  <div key={tier.id} className="flex items-center gap-4">
                    <div className="flex items-center gap-2 w-28">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: tier.color }}
                      />
                      <span className="text-sm font-medium text-gray-700">{tier.name}</span>
                    </div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${percentage}%`,
                            backgroundColor: tier.color,
                          }}
                        />
                      </div>
                    </div>
                    <div className="w-16 text-right">
                      <span className="text-sm font-medium text-gray-900">{count}</span>
                      <span className="text-xs text-gray-500 ml-1">({percentage.toFixed(0)}%)</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="font-medium text-gray-900 mb-4">Top Earners</h3>
          {stats.topEarners.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Users className="mx-auto h-12 w-12 text-gray-300 mb-3" />
              <p>No member activity yet.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {stats.topEarners.slice(0, 5).map((member, index) => (
                <div
                  key={member.email}
                  className="flex items-center justify-between rounded-lg bg-gray-50 p-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-amber-700 font-bold text-sm">
                      {index + 1}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{member.email}</p>
                      <p className="text-xs text-gray-500">{member.tier}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-amber-600">{formatPoints(member.points)}</p>
                    <p className="text-xs text-gray-500">lifetime pts</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
        <h3 className="font-medium text-gray-900 mb-4">Recent Activity</h3>
        {stats.recentActivity.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Clock className="mx-auto h-12 w-12 text-gray-300 mb-3" />
            <p>No recent activity.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Type</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Description</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wide">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {stats.recentActivity.slice(0, 10).map((activity) => (
                  <tr key={activity.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {new Date(activity.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                          activity.type === 'earned'
                            ? 'bg-green-100 text-green-700'
                            : activity.type === 'redeemed'
                            ? 'bg-amber-100 text-amber-700'
                            : activity.type === 'bonus'
                            ? 'bg-purple-100 text-purple-700'
                            : activity.type === 'expired'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {activity.type.charAt(0).toUpperCase() + activity.type.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">{activity.description}</td>
                    <td className="px-4 py-3 text-sm text-right">
                      <span
                        className={`font-medium ${
                          activity.points > 0 ? 'text-green-600' : 'text-red-600'
                        }`}
                      >
                        {activity.points > 0 ? '+' : ''}{formatPoints(activity.points)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Redemptions Summary */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="font-medium text-gray-900 mb-4">Last 30 Days Redemptions</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg bg-amber-50 p-4 text-center">
              <p className="text-2xl font-bold text-amber-700">{recentRedemptions.length}</p>
              <p className="text-sm text-amber-600">Redemptions</p>
            </div>
            <div className="rounded-lg bg-green-50 p-4 text-center">
              <p className="text-2xl font-bold text-green-700">${recentRedemptionValue.toFixed(2)}</p>
              <p className="text-sm text-green-600">Value Redeemed</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="font-medium text-gray-900 mb-4">Program Settings</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Points per $1 spent:</span>
              <span className="font-medium text-gray-900">{settings.pointsPerDollar} pts</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Points value:</span>
              <span className="font-medium text-gray-900">{settings.redemptionRate} pts = $1.00</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Minimum redemption:</span>
              <span className="font-medium text-gray-900">{formatPoints(settings.minimumRedemption)} pts</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Welcome bonus:</span>
              <span className="font-medium text-gray-900">{formatPoints(settings.welcomeBonus)} pts</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Active promotions:</span>
              <span className="font-medium text-gray-900">
                {settings.bonusPromotions.filter((p) => p.isActive).length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Info Box */}
      <div className="mt-6 rounded-lg bg-blue-50 border border-blue-200 p-4">
        <div className="flex gap-3">
          <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-blue-800">About This Report</p>
            <p className="text-sm text-blue-700 mt-1">
              Track your loyalty program performance with member engagement metrics, points activity,
              and tier distribution. The outstanding liability represents the potential cost if all
              unredeemed points were redeemed, helping you forecast future discount obligations.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Referral Program Report Component
function ReferralProgramReportView({
  onBack,
  handleExport,
}: {
  onBack: () => void;
  handleExport: (format: 'csv' | 'pdf') => void;
}) {
  const currentOrg = useCurrentOrganization();
  const settings = getReferralSettings(currentOrg.id);
  const stats = getReferralStats(currentOrg.id);
  const referrals = getReferralsForOrg(currentOrg.id);
  const codes = getCodesForOrg(currentOrg.id);

  // Get active referral codes count
  const activeCodes = codes.filter((c) => c.isActive).length;

  // Group referrals by status
  const completedReferrals = referrals.filter((r) => r.status === 'qualified' || r.status === 'rewarded');
  const pendingReferrals = referrals.filter((r) => r.status === 'pending');

  // Calculate referrer leaderboard
  const referrerStats = new Map<string, { email: string; count: number; credited: number }>();
  referrals.forEach((r) => {
    const existing = referrerStats.get(r.referrerEmail) || {
      email: r.referrerEmail,
      count: 0,
      credited: 0,
    };
    existing.count++;
    if (r.status === 'qualified' || r.status === 'rewarded') {
      existing.credited++;
    }
    referrerStats.set(r.referrerEmail, existing);
  });
  const topReferrers = Array.from(referrerStats.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            onClick={onBack}
            className="text-sm text-gray-500 hover:text-gray-700 mb-2"
          >
            ← Back to Reports
          </button>
          <h1 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">
            Referral Program Report
          </h1>
          <p className="mt-1 text-gray-600">
            Track referral performance, top referrers, and credits awarded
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

      {/* Program Status */}
      {!settings.enabled && (
        <div className="mt-4 rounded-lg bg-amber-50 border border-amber-200 p-4">
          <div className="flex gap-3">
            <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-amber-800">Referral Program Disabled</p>
              <p className="text-sm text-amber-700 mt-1">
                The referral program is currently disabled. Enable it in Settings to start
                tracking referrals and rewarding guests.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Summary Stats */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
              <Gift className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Referrals</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalReferrals}</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-gray-500">
            {activeCodes} active referral codes
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Completed</p>
              <p className="text-2xl font-bold text-gray-900">{stats.completedReferrals}</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-gray-500">
            {stats.conversionRate.toFixed(1)}% conversion rate
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
              <DollarSign className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Credits Awarded</p>
              <p className="text-2xl font-bold text-gray-900">${stats.totalCreditsAwarded.toFixed(0)}</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-gray-500">
            ${stats.pendingCredits.toFixed(0)} pending
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
              <TrendingUp className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Revenue Generated</p>
              <p className="text-2xl font-bold text-gray-900">${stats.revenueFromReferrals.toFixed(0)}</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-gray-500">From referred bookings</p>
        </div>
      </div>

      {/* Top Referrers & Program Stats */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="font-medium text-gray-900 mb-4">Top Referrers</h3>
          {topReferrers.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Users className="mx-auto h-12 w-12 text-gray-300 mb-3" />
              <p>No referrals yet.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {topReferrers.map((referrer, index) => (
                <div
                  key={referrer.email}
                  className="flex items-center justify-between rounded-lg bg-gray-50 p-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-100 text-purple-700 font-bold text-sm">
                      {index + 1}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{referrer.email}</p>
                      <p className="text-xs text-gray-500">
                        {referrer.credited} credited / {referrer.count} total
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-purple-600">{referrer.count}</p>
                    <p className="text-xs text-gray-500">referrals</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="font-medium text-gray-900 mb-4">Program Settings</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Referrer Reward:</span>
              <span className="font-medium text-gray-900">
                {settings.referrerReward.type === 'fixed'
                  ? `$${settings.referrerReward.value}`
                  : settings.referrerReward.type === 'percent'
                  ? `${settings.referrerReward.value}%`
                  : `${settings.referrerReward.value} pts`}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Referee Discount:</span>
              <span className="font-medium text-gray-900">
                {settings.refereeReward.type === 'fixed'
                  ? `$${settings.refereeReward.value}`
                  : `${settings.refereeReward.value}%`}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Min Booking Value:</span>
              <span className="font-medium text-gray-900">${settings.minimumBookingAmount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Code Expiration:</span>
              <span className="font-medium text-gray-900">
                {settings.expirationDays && settings.expirationDays > 0
                  ? `${settings.expirationDays} days`
                  : 'Never'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Max Referrals:</span>
              <span className="font-medium text-gray-900">
                {settings.maxReferralsPerGuest && settings.maxReferralsPerGuest > 0
                  ? `${settings.maxReferralsPerGuest}/guest`
                  : 'Unlimited'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Referrals */}
      <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
        <h3 className="font-medium text-gray-900 mb-4">Recent Referrals</h3>
        {referrals.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Gift className="mx-auto h-12 w-12 text-gray-300 mb-3" />
            <p>No referrals yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Referrer</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Referee</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wide">Credit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {referrals.slice(0, 10).map((referral) => (
                  <tr key={referral.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {new Date(referral.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">{referral.referrerEmail}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{referral.refereeEmail}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                          referral.status === 'rewarded'
                            ? 'bg-green-100 text-green-700'
                            : referral.status === 'qualified'
                            ? 'bg-blue-100 text-blue-700'
                            : referral.status === 'pending'
                            ? 'bg-amber-100 text-amber-700'
                            : referral.status === 'expired'
                            ? 'bg-gray-100 text-gray-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {referral.status.charAt(0).toUpperCase() + referral.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-right">
                      {referral.status === 'rewarded' && referral.referrerRewardAmount ? (
                        <span className="font-medium text-green-600">
                          +${referral.referrerRewardAmount.toFixed(0)}
                        </span>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pending vs Completed Summary */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="font-medium text-gray-900 mb-4">Referral Funnel</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg bg-amber-50 p-4 text-center">
              <p className="text-2xl font-bold text-amber-700">{pendingReferrals.length}</p>
              <p className="text-sm text-amber-600">Pending/Booked</p>
            </div>
            <div className="rounded-lg bg-green-50 p-4 text-center">
              <p className="text-2xl font-bold text-green-700">{completedReferrals.length}</p>
              <p className="text-sm text-green-600">Completed</p>
            </div>
          </div>
          {referrals.length > 0 && (
            <div className="mt-4">
              <div className="h-4 bg-gray-100 rounded-full overflow-hidden flex">
                <div
                  className="bg-green-500 h-full"
                  style={{
                    width: `${(completedReferrals.length / referrals.length) * 100}%`,
                  }}
                />
                <div
                  className="bg-amber-500 h-full"
                  style={{
                    width: `${(pendingReferrals.length / referrals.length) * 100}%`,
                  }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="font-medium text-gray-900 mb-4">ROI Summary</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Total Credits Given:</span>
              <span className="font-medium text-red-600">
                -${stats.totalCreditsAwarded.toFixed(0)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Revenue from Referrals:</span>
              <span className="font-medium text-green-600">
                +${stats.revenueFromReferrals.toFixed(0)}
              </span>
            </div>
            <div className="border-t border-gray-200 pt-3 flex justify-between">
              <span className="text-gray-700 font-medium">Net Benefit:</span>
              <span
                className={`font-bold ${
                  stats.revenueFromReferrals - stats.totalCreditsAwarded >= 0
                    ? 'text-green-600'
                    : 'text-red-600'
                }`}
              >
                ${(stats.revenueFromReferrals - stats.totalCreditsAwarded).toFixed(0)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Info Box */}
      <div className="mt-6 rounded-lg bg-purple-50 border border-purple-200 p-4">
        <div className="flex gap-3">
          <Gift className="h-5 w-5 text-purple-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-purple-800">About This Report</p>
            <p className="text-sm text-purple-700 mt-1">
              Track your referral program performance with metrics on referral activity,
              top referrers, and credits awarded. The ROI summary shows the net benefit
              of your referral program by comparing revenue generated from referred
              bookings against credits given to referrers.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
