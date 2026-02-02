'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Package,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  CheckCircle,
  Filter,
  Download,
  Edit,
} from 'lucide-react';
import { toast } from 'sonner';

// Extra type with inventory tracking
interface Extra {
  id: string;
  name: string;
  description: string;
  price: number;
  pricingType: 'per_booking' | 'per_night' | 'per_person' | 'per_person_per_night';
  category: string;
  isActive: boolean;
  trackInventory: boolean;
  totalQuantity: number;
  lowStockThreshold: number;
}

// Daily availability data
interface DayAvailability {
  date: string;
  reserved: number;
  available: number;
  isLowStock: boolean;
}

// Mock booked extras data generator
function generateMockBookings(extraId: string): { date: string; quantity: number }[] {
  const bookings: { date: string; quantity: number }[] = [];
  const today = new Date();

  // Create some varied booking patterns based on extra ID
  const patterns: Record<string, number[]> = {
    'extra-1': [3, 3, 2, 0, 1, 2, 3, 4, 3, 2, 1, 0, 2, 3],  // Kayak
    'extra-5': [4, 4, 3, 2, 1, 0, 0, 2, 3, 5, 6, 4, 3, 2],  // Bike
    'extra-6': [2, 1, 0, 3, 2, 1, 0, 0, 1, 2, 3, 4, 3, 2],  // Fishing
    'extra-7': [2, 2, 1, 0, 0, 1, 2, 2, 2, 1, 0, 0, 1, 1],  // BBQ
  };

  const pattern = patterns[extraId] || [0, 1, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 0];

  for (let i = 0; i < 14; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);
    const qty = pattern[i];
    const dateStr = date.toISOString().split('T')[0];
    if (qty !== undefined && qty > 0 && dateStr) {
      bookings.push({
        date: dateStr,
        quantity: qty,
      });
    }
  }

  return bookings;
}

// Get stored bookings
function getBookedExtras(): Record<string, { date: string; quantity: number }[]> {
  if (typeof window === 'undefined') return {};

  const stored = localStorage.getItem('oms_extras_bookings');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      // Fall through to default
    }
  }

  // Generate mock bookings for inventory-tracked extras
  const mockBookings: Record<string, { date: string; quantity: number }[]> = {
    'extra-1': generateMockBookings('extra-1'),
    'extra-5': generateMockBookings('extra-5'),
    'extra-6': generateMockBookings('extra-6'),
    'extra-7': generateMockBookings('extra-7'),
  };

  localStorage.setItem('oms_extras_bookings', JSON.stringify(mockBookings));
  return mockBookings;
}

// Format date for display
function formatDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

// Format date as short day
function formatShortDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// Get weekday name
function getWeekday(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

export default function InventoryReportPage() {
  const [extras, setExtras] = useState<Extra[]>([]);
  const [bookedExtras, setBookedExtras] = useState<Record<string, { date: string; quantity: number }[]>>({});
  const [selectedExtraId, setSelectedExtraId] = useState<string | null>(null);
  const [viewWeeks, setViewWeeks] = useState(2);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [showAdjustModal, setShowAdjustModal] = useState<{ extraId: string; date: string } | null>(null);
  const [adjustmentValue, setAdjustmentValue] = useState(0);

  // Load extras and bookings from localStorage
  useEffect(() => {
    const storedExtras = localStorage.getItem('oms_extras');
    if (storedExtras) {
      try {
        const allExtras = JSON.parse(storedExtras);
        // Only show inventory-tracked extras
        setExtras(allExtras.filter((e: Extra) => e.trackInventory));
      } catch {
        setExtras([]);
      }
    }

    setBookedExtras(getBookedExtras());
  }, []);

  // Generate dates for the grid
  const dates = useMemo(() => {
    const result: string[] = [];
    const start = new Date(startDate + 'T00:00:00');
    const numDays = viewWeeks * 7;

    for (let i = 0; i < numDays; i++) {
      const date = new Date(start);
      date.setDate(date.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      if (dateStr) {
        result.push(dateStr);
      }
    }

    return result;
  }, [startDate, viewWeeks]);

  // Get availability for an extra on a specific date
  const getAvailability = (extra: Extra, date: string): DayAvailability => {
    const bookings = bookedExtras[extra.id] || [];
    const booking = bookings.find(b => b.date === date);
    const reserved = booking?.quantity || 0;
    const available = extra.totalQuantity - reserved;

    return {
      date,
      reserved,
      available,
      isLowStock: available <= extra.lowStockThreshold,
    };
  };

  // Get all extras with their availability summary
  const extrasWithAvailability = useMemo(() => {
    return extras.map(extra => {
      const availability = dates.map(date => getAvailability(extra, date));
      const minAvailable = Math.min(...availability.map(a => a.available));
      const hasLowStock = availability.some(a => a.isLowStock);

      return {
        ...extra,
        availability,
        minAvailable,
        hasLowStock,
      };
    });
  }, [extras, dates, bookedExtras]);

  // Navigate dates
  const handlePrevious = () => {
    const date = new Date(startDate + 'T00:00:00');
    date.setDate(date.getDate() - 7);
    setStartDate(date.toISOString().split('T')[0]);
  };

  const handleNext = () => {
    const date = new Date(startDate + 'T00:00:00');
    date.setDate(date.getDate() + 7);
    setStartDate(date.toISOString().split('T')[0]);
  };

  const handleToday = () => {
    setStartDate(new Date().toISOString().split('T')[0]);
  };

  // Handle manual inventory adjustment
  const handleAdjustInventory = () => {
    if (!showAdjustModal) return;

    const { extraId, date } = showAdjustModal;
    const newBookings = { ...bookedExtras };

    if (!newBookings[extraId]) {
      newBookings[extraId] = [];
    }

    const existingIndex = newBookings[extraId].findIndex(b => b.date === date);
    const extra = extras.find(e => e.id === extraId);
    if (!extra) return;

    // adjustmentValue is the number of reserved units
    const newReserved = Math.max(0, Math.min(extra.totalQuantity, adjustmentValue));

    if (existingIndex >= 0) {
      if (newReserved === 0) {
        newBookings[extraId].splice(existingIndex, 1);
      } else {
        newBookings[extraId][existingIndex] = { date, quantity: newReserved };
      }
    } else if (newReserved > 0) {
      newBookings[extraId].push({ date, quantity: newReserved });
    }

    localStorage.setItem('oms_extras_bookings', JSON.stringify(newBookings));
    setBookedExtras(newBookings);
    setShowAdjustModal(null);
    toast.success('Inventory adjusted successfully');
  };

  // Export to CSV
  const handleExport = () => {
    let csv = 'Extra,Total Qty';
    dates.forEach(date => {
      csv += `,${formatDate(date)}`;
    });
    csv += '\n';

    extrasWithAvailability.forEach(extra => {
      csv += `"${extra.name}",${extra.totalQuantity}`;
      extra.availability.forEach(a => {
        csv += `,${a.available}/${extra.totalQuantity}`;
      });
      csv += '\n';
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inventory-report-${startDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Report exported');
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/extras"
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Inventory Report
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              View and manage availability for inventory-tracked extras
            </p>
          </div>
        </div>
        <button
          onClick={handleExport}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </div>

      {/* Controls */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Date Navigation */}
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrevious}
              className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={handleToday}
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700"
            >
              Today
            </button>
            <button
              onClick={handleNext}
              className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <span className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              {formatDate(dates[0] || '')} - {formatDate(dates[dates.length - 1] || '')}
            </span>
          </div>

          {/* View Options */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-400" />
              <select
                value={viewWeeks}
                onChange={(e) => setViewWeeks(parseInt(e.target.value))}
                className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                <option value={1}>1 Week</option>
                <option value={2}>2 Weeks</option>
                <option value={4}>4 Weeks</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-600 dark:text-gray-400">Extra:</label>
              <select
                value={selectedExtraId || ''}
                onChange={(e) => setSelectedExtraId(e.target.value || null)}
                className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                <option value="">All Extras</option>
                {extras.map(extra => (
                  <option key={extra.id} value={extra.id}>{extra.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 rounded bg-green-100 dark:bg-green-900/30"></div>
          <span className="text-gray-600 dark:text-gray-400">Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 rounded bg-amber-100 dark:bg-amber-900/30"></div>
          <span className="text-gray-600 dark:text-gray-400">Low Stock</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 rounded bg-red-100 dark:bg-red-900/30"></div>
          <span className="text-gray-600 dark:text-gray-400">Sold Out</span>
        </div>
      </div>

      {/* Inventory Grid */}
      {extrasWithAvailability.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <Package className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" />
          <p className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
            No inventory-tracked extras
          </p>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Enable inventory tracking on extras to see availability here
          </p>
          <Link
            href="/admin/extras"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] dark:bg-[#c8a75a] dark:text-gray-900 dark:hover:bg-[#d4b86a]"
          >
            Manage Extras
          </Link>
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-max">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800/50">
                  <th className="sticky left-0 z-10 bg-gray-50 px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:bg-gray-800/50 dark:text-gray-400 min-w-[200px]">
                    Extra
                  </th>
                  <th className="px-2 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Total
                  </th>
                  {dates.map(date => (
                    <th
                      key={date}
                      className={`px-2 py-3 text-center text-xs font-medium uppercase tracking-wider ${
                        date === today
                          ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'
                          : 'text-gray-500 dark:text-gray-400'
                      }`}
                    >
                      <div>{getWeekday(date)}</div>
                      <div className="font-normal">{formatShortDate(date)}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {extrasWithAvailability
                  .filter(extra => !selectedExtraId || extra.id === selectedExtraId)
                  .map((extra) => (
                    <tr key={extra.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <td className="sticky left-0 z-10 bg-white px-4 py-3 dark:bg-gray-800">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-700">
                            <Package className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">{extra.name}</p>
                            {extra.hasLowStock && (
                              <div className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
                                <AlertTriangle className="h-3 w-3" />
                                Low stock alert
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-2 py-3 text-center">
                        <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                          {extra.totalQuantity}
                        </span>
                      </td>
                      {extra.availability.map((day) => {
                        let bgColor = 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400';
                        if (day.available === 0) {
                          bgColor = 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400';
                        } else if (day.isLowStock) {
                          bgColor = 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400';
                        }

                        return (
                          <td
                            key={day.date}
                            className={`px-2 py-3 text-center ${day.date === today ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}`}
                          >
                            <button
                              onClick={() => {
                                setShowAdjustModal({ extraId: extra.id, date: day.date });
                                setAdjustmentValue(day.reserved);
                              }}
                              className={`inline-flex min-w-[44px] items-center justify-center gap-1 rounded px-2 py-1 text-xs font-medium transition-opacity hover:opacity-80 ${bgColor}`}
                              title={`${day.available} available, ${day.reserved} reserved. Click to adjust.`}
                            >
                              {day.available}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      {extrasWithAvailability.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {extrasWithAvailability.map(extra => {
            const todayAvail = extra.availability.find(a => a.date === today);
            return (
              <div
                key={extra.id}
                className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      {extra.name}
                    </p>
                    <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
                      {todayAvail?.available || 0} / {extra.totalQuantity}
                    </p>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      available today
                    </p>
                  </div>
                  {extra.hasLowStock ? (
                    <div className="rounded-full bg-amber-100 p-2 dark:bg-amber-900/30">
                      <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                    </div>
                  ) : (
                    <div className="rounded-full bg-green-100 p-2 dark:bg-green-900/30">
                      <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                    </div>
                  )}
                </div>
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                    <span>Min available (next {viewWeeks * 7} days)</span>
                    <span className={extra.minAvailable <= extra.lowStockThreshold ? 'text-amber-600 dark:text-amber-400 font-medium' : ''}>
                      {extra.minAvailable}
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                    <div
                      className={`h-full rounded-full transition-all ${
                        extra.minAvailable === 0
                          ? 'bg-red-500'
                          : extra.minAvailable <= extra.lowStockThreshold
                          ? 'bg-amber-500'
                          : 'bg-green-500'
                      }`}
                      style={{ width: `${(extra.minAvailable / extra.totalQuantity) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Adjustment Modal */}
      {showAdjustModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30">
                <Edit className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Adjust Reserved Quantity
                </h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {extras.find(e => e.id === showAdjustModal.extraId)?.name} on {formatDate(showAdjustModal.date)}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Reserved Units
              </label>
              <input
                type="number"
                min="0"
                max={extras.find(e => e.id === showAdjustModal.extraId)?.totalQuantity || 100}
                value={adjustmentValue}
                onChange={(e) => setAdjustmentValue(parseInt(e.target.value) || 0)}
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-lg text-center focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 text-center">
                Available: {(extras.find(e => e.id === showAdjustModal.extraId)?.totalQuantity || 0) - adjustmentValue}
              </p>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowAdjustModal(null)}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleAdjustInventory}
                className="rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] dark:bg-[#c8a75a] dark:text-gray-900 dark:hover:bg-[#d4b86a]"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
