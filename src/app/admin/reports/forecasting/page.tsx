'use client';

import { useState } from 'react';
import {
  ArrowLeft,
  Download,
  TrendingUp,
  TrendingDown,
  Calendar,
  BarChart3,
  Target,
  AlertTriangle,
  Lightbulb,
  CheckCircle,
  Info,
  Clock,
  DollarSign,
} from 'lucide-react';
import Link from 'next/link';

// Mock forecasting data
const generateForecastData = (days: number) => {
  const data = [];
  const today = new Date();

  for (let i = 0; i < days; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);

    // Base occupancy varies by day of week (weekends higher)
    const dayOfWeek = date.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 5 || dayOfWeek === 6;
    const baseOccupancy = isWeekend ? 75 : 55;

    // Add some seasonal variation (higher in summer months)
    const month = date.getMonth();
    const seasonalFactor = month >= 5 && month <= 8 ? 1.2 : month >= 3 && month <= 4 || month >= 9 && month <= 10 ? 1.0 : 0.8;

    // Add some randomness
    const randomVariation = (Math.random() - 0.5) * 20;

    // Current bookings (decreases as we go further into future)
    const bookingPace = Math.max(0, 1 - (i / days) * 0.7);
    const currentBookings = Math.round(baseOccupancy * seasonalFactor * bookingPace);

    // Predicted final occupancy
    const predicted = Math.min(100, Math.round(baseOccupancy * seasonalFactor + randomVariation));

    // Confidence interval narrows for nearer dates
    const confidenceWidth = Math.min(25, 5 + (i / days) * 30);

    data.push({
      date: date.toISOString().split('T')[0],
      dayOfWeek: date.toLocaleDateString('en-US', { weekday: 'short' }),
      currentBookings,
      predictedOccupancy: predicted,
      confidenceLow: Math.max(0, predicted - confidenceWidth),
      confidenceHigh: Math.min(100, predicted + confidenceWidth),
      isWeekend,
      historicalOccupancy: Math.round(baseOccupancy * seasonalFactor * 0.95 + (Math.random() - 0.5) * 10),
    });
  }

  return data;
};

const mockForecastData = {
  forecast30: generateForecastData(30),
  forecast60: generateForecastData(60),
  forecast90: generateForecastData(90),
  summary: {
    avgPredictedOccupancy: 68,
    currentPace: 45,
    peakDays: 12,
    lowDays: 5,
    forecastAccuracy: 87.5,
    revenueProjection: 125400,
  },
  weeklyBreakdown: [
    { week: 'Week 1 (Jan 3-9)', avgOccupancy: 72, revenue: 12500, confidence: 92 },
    { week: 'Week 2 (Jan 10-16)', avgOccupancy: 65, revenue: 11200, confidence: 88 },
    { week: 'Week 3 (Jan 17-23)', avgOccupancy: 58, revenue: 9800, confidence: 82 },
    { week: 'Week 4 (Jan 24-30)', avgOccupancy: 62, revenue: 10500, confidence: 78 },
    { week: 'Week 5 (Jan 31-Feb 6)', avgOccupancy: 70, revenue: 12100, confidence: 72 },
  ],
  byResourceType: [
    { type: 'Tent Campsite', currentPace: 48, predicted: 72, changeFromHistorical: +5 },
    { type: 'RV Site', currentPace: 52, predicted: 78, changeFromHistorical: +8 },
    { type: 'Rustic Cabin', currentPace: 65, predicted: 85, changeFromHistorical: +3 },
  ],
  events: [
    { date: '2026-01-17', name: 'MLK Day Weekend', impact: '+15%', type: 'holiday' },
    { date: '2026-02-14', name: 'Valentine\'s Day', impact: '+8%', type: 'holiday' },
    { date: '2026-02-16', name: 'Presidents Day Weekend', impact: '+12%', type: 'holiday' },
  ],
  recommendations: [
    {
      type: 'opportunity',
      title: 'Gap Filling Opportunity',
      message: 'Week 3 shows lower predicted occupancy (58%). Consider offering a 15% discount for midweek stays to boost bookings.',
    },
    {
      type: 'alert',
      title: 'High Demand Period',
      message: 'MLK Day Weekend is projected at 87% occupancy. Consider implementing minimum stay requirements and premium pricing.',
    },
    {
      type: 'info',
      title: 'Booking Pace',
      message: 'Current booking pace is 12% below last year for the same period. Email campaign recommended to drive early bookings.',
    },
  ],
  accuracyHistory: [
    { period: 'Oct 2025', predicted: 72, actual: 70, accuracy: 97.2 },
    { period: 'Nov 2025', predicted: 58, actual: 61, accuracy: 95.1 },
    { period: 'Dec 2025', predicted: 45, actual: 48, accuracy: 93.7 },
  ],
};

export default function DemandForecastingPage() {
  const [forecastPeriod, setForecastPeriod] = useState<30 | 60 | 90>(30);
  const [viewMode, setViewMode] = useState<'calendar' | 'weekly' | 'insights'>('calendar');

  const forecastData = forecastPeriod === 30
    ? mockForecastData.forecast30
    : forecastPeriod === 60
    ? mockForecastData.forecast60
    : mockForecastData.forecast90;

  const data = mockForecastData;

  const formatDate = (dateStr: string | undefined) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const getOccupancyColor = (occupancy: number) => {
    if (occupancy >= 80) return 'bg-green-500';
    if (occupancy >= 60) return 'bg-blue-500';
    if (occupancy >= 40) return 'bg-amber-500';
    return 'bg-red-500';
  };

  const getOccupancyTextColor = (occupancy: number) => {
    if (occupancy >= 80) return 'text-green-600';
    if (occupancy >= 60) return 'text-blue-600';
    if (occupancy >= 40) return 'text-amber-600';
    return 'text-red-600';
  };

  const handleExport = (format: 'csv' | 'pdf') => {
    if (format === 'csv') {
      const headers = ['Date', 'Day', 'Current Bookings %', 'Predicted Occupancy %', 'Confidence Low', 'Confidence High'];
      const rows = forecastData.map(d => [
        d.date,
        d.dayOfWeek,
        d.currentBookings,
        d.predictedOccupancy,
        d.confidenceLow,
        d.confidenceHigh,
      ]);
      const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `demand-forecast-${forecastPeriod}days.csv`;
      a.click();
    } else {
      alert(`Exporting forecast report as ${format.toUpperCase()}...`);
    }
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
            <TrendingUp className="h-8 w-8 text-purple-600" />
            Demand Forecasting
          </h1>
          <p className="mt-1 text-gray-600">
            Predict future occupancy based on historical patterns and current booking pace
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

      {/* Forecast Period Selector */}
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Forecast Period</label>
          <div className="flex gap-2">
            {([30, 60, 90] as const).map((period) => (
              <button
                key={period}
                onClick={() => setForecastPeriod(period)}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                  forecastPeriod === period
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {period} Days
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          {(['calendar', 'weekly', 'insights'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                viewMode === mode
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {mode === 'calendar' && 'Daily Forecast'}
              {mode === 'weekly' && 'Weekly View'}
              {mode === 'insights' && 'Insights'}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-lg bg-purple-100">
              <Target className="h-5 w-5 text-purple-600" />
            </div>
          </div>
          <p className="mt-4 text-2xl font-bold text-gray-900">{data.summary.avgPredictedOccupancy}%</p>
          <p className="text-sm text-gray-500">Avg Predicted Occupancy</p>
          <p className="text-xs text-gray-400 mt-1">Next {forecastPeriod} days</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-lg bg-blue-100">
              <Clock className="h-5 w-5 text-blue-600" />
            </div>
            <div className="flex items-center gap-1 text-sm text-amber-600">
              <TrendingDown className="h-4 w-4" />
              -12% vs LY
            </div>
          </div>
          <p className="mt-4 text-2xl font-bold text-gray-900">{data.summary.currentPace}%</p>
          <p className="text-sm text-gray-500">Current Booking Pace</p>
          <p className="text-xs text-gray-400 mt-1">Booked so far for period</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-lg bg-green-100">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
          </div>
          <p className="mt-4 text-2xl font-bold text-gray-900">{data.summary.forecastAccuracy}%</p>
          <p className="text-sm text-gray-500">Forecast Accuracy</p>
          <p className="text-xs text-gray-400 mt-1">Based on last 90 days</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-lg bg-amber-100">
              <DollarSign className="h-5 w-5 text-amber-600" />
            </div>
          </div>
          <p className="mt-4 text-2xl font-bold text-gray-900">${data.summary.revenueProjection.toLocaleString()}</p>
          <p className="text-sm text-gray-500">Revenue Projection</p>
          <p className="text-xs text-gray-400 mt-1">Based on forecast</p>
        </div>
      </div>

      {viewMode === 'calendar' && (
        <>
          {/* Daily Forecast Chart */}
          <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-gray-500" />
              Predicted Occupancy by Date
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              Hover over bars to see confidence intervals
            </p>

            {/* Chart */}
            <div className="overflow-x-auto">
              <div className="min-w-[800px]">
                <div className="flex items-end gap-1 h-48">
                  {forecastData.slice(0, 30).map((day, idx) => (
                    <div key={idx} className="flex-1 flex flex-col items-center group relative">
                      {/* Confidence interval background */}
                      <div
                        className="absolute w-full bg-gray-200 rounded opacity-50"
                        style={{
                          bottom: `${day.confidenceLow}%`,
                          height: `${day.confidenceHigh - day.confidenceLow}%`,
                        }}
                      />
                      {/* Predicted bar */}
                      <div
                        className={`w-full rounded-t transition-all ${getOccupancyColor(day.predictedOccupancy)} ${day.isWeekend ? 'opacity-100' : 'opacity-80'}`}
                        style={{ height: `${day.predictedOccupancy}%` }}
                      />
                      {/* Current bookings overlay */}
                      <div
                        className="absolute bottom-0 w-full bg-gray-800 rounded-t opacity-30"
                        style={{ height: `${day.currentBookings}%` }}
                      />
                      {/* Tooltip */}
                      <div className="hidden group-hover:block absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs rounded px-2 py-1 whitespace-nowrap z-10">
                        <div>{formatDate(day.date)}</div>
                        <div>Predicted: {day.predictedOccupancy}%</div>
                        <div>Current: {day.currentBookings}%</div>
                        <div>Range: {day.confidenceLow}-{day.confidenceHigh}%</div>
                      </div>
                    </div>
                  ))}
                </div>
                {/* X-axis labels */}
                <div className="flex gap-1 mt-2">
                  {forecastData.slice(0, 30).map((day, idx) => (
                    <div key={idx} className="flex-1 text-center">
                      {idx % 5 === 0 && (
                        <span className="text-xs text-gray-500">{formatDate(day.date)}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Legend */}
            <div className="mt-4 flex flex-wrap gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-gray-800 rounded opacity-30" />
                <span className="text-gray-600">Current Bookings</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-500 rounded" />
                <span className="text-gray-600">High (80%+)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-blue-500 rounded" />
                <span className="text-gray-600">Medium (60-79%)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-amber-500 rounded" />
                <span className="text-gray-600">Low (40-59%)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-gray-200 rounded" />
                <span className="text-gray-600">Confidence Interval</span>
              </div>
            </div>
          </div>

          {/* By Resource Type */}
          <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-gray-500" />
              Forecast by Resource Type
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {data.byResourceType.map((type, idx) => (
                <div key={idx} className="p-4 rounded-lg bg-gray-50">
                  <h4 className="font-medium text-gray-900 mb-3">{type.type}</h4>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-500">Current Pace</span>
                        <span className="font-medium text-gray-900">{type.currentPace}%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gray-500 rounded-full"
                          style={{ width: `${type.currentPace}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-500">Predicted</span>
                        <span className={`font-medium ${getOccupancyTextColor(type.predicted)}`}>{type.predicted}%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${getOccupancyColor(type.predicted)}`}
                          style={{ width: `${type.predicted}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex justify-between text-sm pt-2 border-t border-gray-200">
                      <span className="text-gray-500">vs Historical</span>
                      <span className={`font-medium ${type.changeFromHistorical > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {type.changeFromHistorical > 0 ? '+' : ''}{type.changeFromHistorical}%
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Known Events */}
          <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-gray-500" />
              Known Events/Holidays Factored In
            </h3>
            <div className="space-y-2">
              {data.events.map((event, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-purple-100">
                      <Calendar className="h-4 w-4 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{event.name}</p>
                      <p className="text-sm text-gray-500">{formatDate(event.date)}</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-purple-200 text-purple-800 rounded-full text-sm font-medium">
                    {event.impact}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {viewMode === 'weekly' && (
        <>
          {/* Weekly Breakdown */}
          <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-gray-500" />
              Weekly Forecast Breakdown
            </h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Week</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Avg Occupancy</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Projected Revenue</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Confidence</th>
                    <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">Forecast</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {data.weeklyBreakdown.map((week, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-4 text-sm font-medium text-gray-900">{week.week}</td>
                      <td className="px-4 py-4 text-sm text-right">
                        <span className={`font-semibold ${getOccupancyTextColor(week.avgOccupancy)}`}>
                          {week.avgOccupancy}%
                        </span>
                      </td>
                      <td className="px-4 py-4 text-sm text-right text-gray-900">${week.revenue.toLocaleString()}</td>
                      <td className="px-4 py-4 text-sm text-right">
                        <span className={`font-medium ${
                          week.confidence >= 85 ? 'text-green-600' :
                          week.confidence >= 75 ? 'text-blue-600' : 'text-amber-600'
                        }`}>
                          {week.confidence}%
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="w-24 mx-auto h-4 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${getOccupancyColor(week.avgOccupancy)}`}
                            style={{ width: `${week.avgOccupancy}%` }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Forecast Accuracy History */}
          <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Target className="h-5 w-5 text-gray-500" />
              Forecast Accuracy Tracking
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              Compare forecast to actual as time passes
            </p>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Period</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Predicted</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Actual</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Variance</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Accuracy</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {data.accuracyHistory.map((item, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{item.period}</td>
                      <td className="px-4 py-3 text-sm text-right text-gray-900">{item.predicted}%</td>
                      <td className="px-4 py-3 text-sm text-right text-gray-900">{item.actual}%</td>
                      <td className="px-4 py-3 text-sm text-right">
                        <span className={item.actual > item.predicted ? 'text-green-600' : 'text-red-600'}>
                          {item.actual > item.predicted ? '+' : ''}{item.actual - item.predicted}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-right">
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                          {item.accuracy}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 p-4 bg-green-50 rounded-lg">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span className="font-medium text-green-900">
                  Average Forecast Accuracy: {((data.accuracyHistory.reduce((sum, h) => sum + h.accuracy, 0) / data.accuracyHistory.length)).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </>
      )}

      {viewMode === 'insights' && (
        <>
          {/* Recommendations */}
          <div className="mt-6 space-y-4">
            {data.recommendations.map((rec, idx) => (
              <div
                key={idx}
                className={`rounded-xl border p-6 ${
                  rec.type === 'opportunity' ? 'border-green-200 bg-green-50' :
                  rec.type === 'alert' ? 'border-amber-200 bg-amber-50' :
                  'border-blue-200 bg-blue-50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${
                    rec.type === 'opportunity' ? 'bg-green-100' :
                    rec.type === 'alert' ? 'bg-amber-100' :
                    'bg-blue-100'
                  }`}>
                    {rec.type === 'opportunity' && <Lightbulb className="h-5 w-5 text-green-600" />}
                    {rec.type === 'alert' && <AlertTriangle className="h-5 w-5 text-amber-600" />}
                    {rec.type === 'info' && <Info className="h-5 w-5 text-blue-600" />}
                  </div>
                  <div>
                    <h4 className={`font-semibold ${
                      rec.type === 'opportunity' ? 'text-green-900' :
                      rec.type === 'alert' ? 'text-amber-900' :
                      'text-blue-900'
                    }`}>{rec.title}</h4>
                    <p className={`mt-1 text-sm ${
                      rec.type === 'opportunity' ? 'text-green-700' :
                      rec.type === 'alert' ? 'text-amber-700' :
                      'text-blue-700'
                    }`}>{rec.message}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pricing/Promotion Recommendations */}
          <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-amber-500" />
              Recommendations for Pricing/Promotions
            </h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-purple-100 text-sm font-medium text-purple-600">1</div>
                <div>
                  <p className="font-medium text-gray-900">Launch Early Bird Campaign</p>
                  <p className="text-sm text-gray-500">Current pace is 12% below last year. Send targeted emails offering 10% off for bookings made 30+ days in advance.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-purple-100 text-sm font-medium text-purple-600">2</div>
                <div>
                  <p className="font-medium text-gray-900">Implement Dynamic Pricing for High-Demand Periods</p>
                  <p className="text-sm text-gray-500">MLK Weekend and Presidents Day are projected high. Consider 15-20% price increase with minimum 2-night stays.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-purple-100 text-sm font-medium text-purple-600">3</div>
                <div>
                  <p className="font-medium text-gray-900">Fill Gap Week 3</p>
                  <p className="text-sm text-gray-500">Projected 58% occupancy is below target. Run a flash sale for midweek stays (Tue-Thu) with 20% discount.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-purple-100 text-sm font-medium text-purple-600">4</div>
                <div>
                  <p className="font-medium text-gray-900">Upsell Premium Resources</p>
                  <p className="text-sm text-gray-500">Cabins show strongest booking pace (+3% vs historical). Promote cabin upgrades to tent campers at checkout.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Forecast Method Explanation */}
          <div className="mt-6 rounded-xl border border-gray-200 bg-gray-50 p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Info className="h-5 w-5 text-gray-500" />
              How This Forecast Works
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Data Sources</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Historical occupancy for same period (last 3 years)</li>
                  <li>• Current booking pace vs historical pace</li>
                  <li>• Day-of-week patterns</li>
                  <li>• Seasonal trends</li>
                  <li>• Known events and holidays</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Confidence Intervals</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Wider intervals for dates further out</li>
                  <li>• Narrower as bookings increase</li>
                  <li>• 90% confidence level</li>
                  <li>• Updated daily with new bookings</li>
                </ul>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
