'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Package,
  Plus,
  Search,
  Edit,
  Trash2,
  DollarSign,
  Hash,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Filter,
  BarChart3,
  Save,
  X,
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
  // Inventory tracking fields
  trackInventory: boolean;
  totalQuantity: number;
  lowStockThreshold: number;
  // Computed from bookings
  reservedQuantity?: number;
  availableQuantity?: number;
}

// Mock data for extras
const defaultExtras: Extra[] = [
  {
    id: 'extra-1',
    name: 'Kayak Rental',
    description: 'Single kayak rental with paddle and life jacket',
    price: 35,
    pricingType: 'per_night',
    category: 'equipment',
    isActive: true,
    trackInventory: true,
    totalQuantity: 5,
    lowStockThreshold: 1,
  },
  {
    id: 'extra-2',
    name: 'Firewood Bundle',
    description: 'Pre-cut firewood bundle for campfires',
    price: 12,
    pricingType: 'per_booking',
    category: 'supplies',
    isActive: true,
    trackInventory: true,
    totalQuantity: 50,
    lowStockThreshold: 10,
  },
  {
    id: 'extra-3',
    name: 'Early Check-in',
    description: 'Arrive before standard check-in time (subject to availability)',
    price: 25,
    pricingType: 'per_booking',
    category: 'services',
    isActive: true,
    trackInventory: false,
    totalQuantity: 0,
    lowStockThreshold: 0,
  },
  {
    id: 'extra-4',
    name: 'Late Check-out',
    description: 'Extended stay past standard check-out time',
    price: 25,
    pricingType: 'per_booking',
    category: 'services',
    isActive: true,
    trackInventory: false,
    totalQuantity: 0,
    lowStockThreshold: 0,
  },
  {
    id: 'extra-5',
    name: 'Bike Rental',
    description: 'Mountain bike rental for exploring trails',
    price: 20,
    pricingType: 'per_night',
    category: 'equipment',
    isActive: true,
    trackInventory: true,
    totalQuantity: 8,
    lowStockThreshold: 2,
  },
  {
    id: 'extra-6',
    name: 'Fishing Gear',
    description: 'Fishing rod, tackle box, and bait',
    price: 15,
    pricingType: 'per_night',
    category: 'equipment',
    isActive: true,
    trackInventory: true,
    totalQuantity: 6,
    lowStockThreshold: 1,
  },
  {
    id: 'extra-7',
    name: 'BBQ Grill Rental',
    description: 'Portable propane grill with utensils',
    price: 30,
    pricingType: 'per_booking',
    category: 'equipment',
    isActive: true,
    trackInventory: true,
    totalQuantity: 3,
    lowStockThreshold: 1,
  },
  {
    id: 'extra-8',
    name: 'Pet Fee',
    description: 'Fee per pet per night',
    price: 15,
    pricingType: 'per_person_per_night',
    category: 'fees',
    isActive: true,
    trackInventory: false,
    totalQuantity: 0,
    lowStockThreshold: 0,
  },
];

// Helper function to generate a date string
function getDateStringFromNow(daysFromNow: number): string {
  const date = new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000);
  return date.toISOString().slice(0, 10);
}

// Mock booked extras data (simulates current reservations)
const mockBookedExtras: Record<string, { date: string; quantity: number }[]> = {
  'extra-1': [
    { date: getDateStringFromNow(2), quantity: 3 },
    { date: getDateStringFromNow(3), quantity: 3 },
    { date: getDateStringFromNow(4), quantity: 2 },
  ],
  'extra-5': [
    { date: getDateStringFromNow(2), quantity: 4 },
    { date: getDateStringFromNow(3), quantity: 4 },
  ],
  'extra-7': [
    { date: getDateStringFromNow(5), quantity: 2 },
    { date: getDateStringFromNow(6), quantity: 2 },
  ],
};

// Categories
const categories = [
  { id: 'all', name: 'All Categories' },
  { id: 'equipment', name: 'Equipment' },
  { id: 'supplies', name: 'Supplies' },
  { id: 'services', name: 'Services' },
  { id: 'fees', name: 'Fees' },
];

// Pricing type labels
const pricingTypeLabels: Record<string, string> = {
  per_booking: 'Per Booking',
  per_night: 'Per Night',
  per_person: 'Per Person',
  per_person_per_night: 'Per Person/Night',
};

export default function ExtrasPage() {
  const [extras, setExtras] = useState<Extra[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showActiveOnly, setShowActiveOnly] = useState(false);
  const [showInventoryOnly, setShowInventoryOnly] = useState(false);
  const [editingExtra, setEditingExtra] = useState<Extra | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  // Load extras from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('oms_extras');
    if (stored) {
      try {
        setExtras(JSON.parse(stored));
      } catch {
        setExtras(defaultExtras);
      }
    } else {
      setExtras(defaultExtras);
      localStorage.setItem('oms_extras', JSON.stringify(defaultExtras));
    }
  }, []);

  // Save extras to localStorage
  const saveExtras = (newExtras: Extra[]) => {
    setExtras(newExtras);
    localStorage.setItem('oms_extras', JSON.stringify(newExtras));
  };

  // Calculate max reserved quantity across all dates
  const getMaxReservedQuantity = (extraId: string): number => {
    const booked = mockBookedExtras[extraId] || [];
    if (booked.length === 0) return 0;
    return Math.max(...booked.map(b => b.quantity));
  };

  // Filter extras
  const filteredExtras = extras.filter(extra => {
    const matchesSearch = extra.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         extra.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || extra.category === selectedCategory;
    const matchesActive = !showActiveOnly || extra.isActive;
    const matchesInventory = !showInventoryOnly || extra.trackInventory;
    return matchesSearch && matchesCategory && matchesActive && matchesInventory;
  });

  // Handle creating new extra
  const handleCreateExtra = () => {
    setEditingExtra({
      id: `extra-${Date.now()}`,
      name: '',
      description: '',
      price: 0,
      pricingType: 'per_booking',
      category: 'equipment',
      isActive: true,
      trackInventory: false,
      totalQuantity: 0,
      lowStockThreshold: 0,
    });
    setIsCreating(true);
  };

  // Handle saving extra
  const handleSaveExtra = () => {
    if (!editingExtra) return;

    if (!editingExtra.name.trim()) {
      toast.error('Please enter a name for the extra');
      return;
    }

    if (editingExtra.price < 0) {
      toast.error('Price cannot be negative');
      return;
    }

    if (editingExtra.trackInventory && editingExtra.totalQuantity < 0) {
      toast.error('Total quantity cannot be negative');
      return;
    }

    let newExtras: Extra[];
    if (isCreating) {
      newExtras = [...extras, editingExtra];
      toast.success(`Extra "${editingExtra.name}" created successfully`);
    } else {
      newExtras = extras.map(e => e.id === editingExtra.id ? editingExtra : e);
      toast.success(`Extra "${editingExtra.name}" updated successfully`);
    }

    saveExtras(newExtras);
    setEditingExtra(null);
    setIsCreating(false);
  };

  // Handle deleting extra
  const handleDeleteExtra = (extraId: string) => {
    const extra = extras.find(e => e.id === extraId);
    if (!extra) return;

    const newExtras = extras.filter(e => e.id !== extraId);
    saveExtras(newExtras);
    toast.success(`Extra "${extra.name}" deleted successfully`);
    setShowDeleteConfirm(null);
  };

  // Toggle extra active status
  const handleToggleActive = (extraId: string) => {
    const newExtras = extras.map(e => {
      if (e.id === extraId) {
        const newStatus = !e.isActive;
        toast.success(`Extra "${e.name}" ${newStatus ? 'activated' : 'deactivated'}`);
        return { ...e, isActive: newStatus };
      }
      return e;
    });
    saveExtras(newExtras);
  };

  // Manual inventory adjustment
  const handleInventoryAdjustment = (extraId: string, adjustment: number) => {
    const newExtras = extras.map(e => {
      if (e.id === extraId) {
        const newQuantity = Math.max(0, e.totalQuantity + adjustment);
        return { ...e, totalQuantity: newQuantity };
      }
      return e;
    });
    saveExtras(newExtras);
    toast.success(`Inventory adjusted`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Extras Management
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage add-ons, equipment rentals, and services with inventory tracking
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/admin/extras/inventory"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            <BarChart3 className="h-4 w-4" />
            Inventory Report
          </Link>
          <button
            onClick={handleCreateExtra}
            className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#0a3d2e] dark:bg-[#c8a75a] dark:text-gray-900 dark:hover:bg-[#d4b86a]"
          >
            <Plus className="h-4 w-4" />
            Add Extra
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search extras..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-10 pr-4 text-sm placeholder:text-gray-400 focus:border-[#06251c] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-500 dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
            />
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-400" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
            >
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          {/* Toggle Filters */}
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={showActiveOnly}
                onChange={(e) => setShowActiveOnly(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c] dark:border-gray-600 dark:focus:ring-[#c8a75a]"
              />
              <span className="text-gray-600 dark:text-gray-400">Active Only</span>
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={showInventoryOnly}
                onChange={(e) => setShowInventoryOnly(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c] dark:border-gray-600 dark:focus:ring-[#c8a75a]"
              />
              <span className="text-gray-600 dark:text-gray-400">Tracked Inventory</span>
            </label>
          </div>
        </div>
      </div>

      {/* Extras Table */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800/50">
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Extra
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Price
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Category
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Inventory
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Status
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredExtras.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center">
                    <Package className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" />
                    <p className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No extras found</p>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      {searchQuery || selectedCategory !== 'all'
                        ? 'Try adjusting your filters'
                        : 'Get started by creating your first extra'
                      }
                    </p>
                  </td>
                </tr>
              ) : (
                filteredExtras.map((extra) => {
                  const reserved = getMaxReservedQuantity(extra.id);
                  const available = extra.trackInventory ? extra.totalQuantity - reserved : null;
                  const isLowStock = extra.trackInventory && available !== null && available <= extra.lowStockThreshold;

                  return (
                    <tr key={extra.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <td className="px-4 py-4">
                        <div className="flex items-start gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-700">
                            <Package className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">{extra.name}</p>
                            <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400 line-clamp-1">
                              {extra.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1">
                          <DollarSign className="h-4 w-4 text-gray-400" />
                          <span className="font-medium text-gray-900 dark:text-white">
                            {extra.price.toFixed(2)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                          {pricingTypeLabels[extra.pricingType]}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium capitalize text-gray-800 dark:bg-gray-700 dark:text-gray-300">
                          {extra.category}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        {extra.trackInventory ? (
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Hash className="h-4 w-4 text-gray-400" />
                              <span className={`font-medium ${isLowStock ? 'text-amber-600 dark:text-amber-400' : 'text-gray-900 dark:text-white'}`}>
                                {available} / {extra.totalQuantity}
                              </span>
                              {isLowStock && (
                                <AlertTriangle className="h-4 w-4 text-amber-500" />
                              )}
                            </div>
                            <div className="flex gap-1">
                              <button
                                onClick={() => handleInventoryAdjustment(extra.id, -1)}
                                className="rounded bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-400 dark:hover:bg-gray-600"
                                disabled={extra.totalQuantity <= 0}
                              >
                                -1
                              </button>
                              <button
                                onClick={() => handleInventoryAdjustment(extra.id, 1)}
                                className="rounded bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-400 dark:hover:bg-gray-600"
                              >
                                +1
                              </button>
                            </div>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-400 dark:text-gray-500">Not tracked</span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <button
                          onClick={() => handleToggleActive(extra.id)}
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                            extra.isActive
                              ? 'bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-400'
                          }`}
                        >
                          {extra.isActive ? (
                            <>
                              <CheckCircle className="h-3.5 w-3.5" />
                              Active
                            </>
                          ) : (
                            <>
                              <XCircle className="h-3.5 w-3.5" />
                              Inactive
                            </>
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => {
                              setEditingExtra(extra);
                              setIsCreating(false);
                            }}
                            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300"
                            title="Edit extra"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setShowDeleteConfirm(extra.id)}
                            className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 dark:hover:text-red-400"
                            title="Delete extra"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit/Create Modal */}
      {editingExtra && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-xl dark:bg-gray-800">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {isCreating ? 'Create Extra' : 'Edit Extra'}
              </h2>
              <button
                onClick={() => {
                  setEditingExtra(null);
                  setIsCreating(false);
                }}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[70vh] overflow-y-auto p-6">
              <div className="space-y-4">
                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Name *
                  </label>
                  <input
                    type="text"
                    value={editingExtra.name}
                    onChange={(e) => setEditingExtra({ ...editingExtra, name: e.target.value })}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
                    placeholder="e.g., Kayak Rental"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Description
                  </label>
                  <textarea
                    value={editingExtra.description}
                    onChange={(e) => setEditingExtra({ ...editingExtra, description: e.target.value })}
                    rows={2}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
                    placeholder="Brief description of the extra"
                  />
                </div>

                {/* Price and Type */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Price ($)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={editingExtra.price}
                      onChange={(e) => setEditingExtra({ ...editingExtra, price: parseFloat(e.target.value) || 0 })}
                      className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Pricing Type
                    </label>
                    <select
                      value={editingExtra.pricingType}
                      onChange={(e) => setEditingExtra({ ...editingExtra, pricingType: e.target.value as Extra['pricingType'] })}
                      className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
                    >
                      <option value="per_booking">Per Booking</option>
                      <option value="per_night">Per Night</option>
                      <option value="per_person">Per Person</option>
                      <option value="per_person_per_night">Per Person/Night</option>
                    </select>
                  </div>
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Category
                  </label>
                  <select
                    value={editingExtra.category}
                    onChange={(e) => setEditingExtra({ ...editingExtra, category: e.target.value })}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
                  >
                    {categories.filter(c => c.id !== 'all').map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                {/* Inventory Tracking Section */}
                <div className="mt-6 rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white">Inventory Tracking</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Enable to track availability of limited quantity items
                      </p>
                    </div>
                    <label className="relative inline-flex cursor-pointer items-center">
                      <input
                        type="checkbox"
                        checked={editingExtra.trackInventory}
                        onChange={(e) => setEditingExtra({ ...editingExtra, trackInventory: e.target.checked })}
                        className="peer sr-only"
                      />
                      <div className="peer h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-[#06251c] peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-[#06251c]/20 dark:bg-gray-700 dark:peer-checked:bg-[#c8a75a]"></div>
                    </label>
                  </div>

                  {editingExtra.trackInventory && (
                    <div className="mt-4 grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Total Quantity
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={editingExtra.totalQuantity}
                          onChange={(e) => setEditingExtra({ ...editingExtra, totalQuantity: parseInt(e.target.value) || 0 })}
                          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Low Stock Threshold
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={editingExtra.lowStockThreshold}
                          onChange={(e) => setEditingExtra({ ...editingExtra, lowStockThreshold: parseInt(e.target.value) || 0 })}
                          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Active Status */}
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={editingExtra.isActive}
                    onChange={(e) => setEditingExtra({ ...editingExtra, isActive: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c] dark:border-gray-600"
                  />
                  <label htmlFor="isActive" className="text-sm text-gray-700 dark:text-gray-300">
                    Extra is active and available for booking
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4 dark:border-gray-700">
              <button
                onClick={() => {
                  setEditingExtra(null);
                  setIsCreating(false);
                }}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveExtra}
                className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] dark:bg-[#c8a75a] dark:text-gray-900 dark:hover:bg-[#d4b86a]"
              >
                <Save className="h-4 w-4" />
                {isCreating ? 'Create Extra' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
                <Trash2 className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Delete Extra?
                </h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  This action cannot be undone. The extra will be permanently removed.
                </p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteExtra(showDeleteConfirm)}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
