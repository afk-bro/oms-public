'use client';

import { useState, useEffect, useMemo } from 'react';
import { Plus, Minus, Package, ShoppingBag, AlertCircle, AlertTriangle } from 'lucide-react';
import { OrganizationConfig } from '@/lib/data/mock-organizations';
import { BookingState } from '../BookingWizard';
import { mockResourceTypes } from './Step2ResourceType';
import { mockResources } from './Step3ResourceSelect';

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
  resourceTypeIds?: string[] | null;
  maxQuantity?: number;
}

// Default extras if none in localStorage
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

// Legacy mockExtras for backward compatibility (also exported)
export const mockExtras = defaultExtras.map(e => ({
  id: e.id,
  name: e.name,
  description: e.description,
  price: e.price,
  category: e.category.charAt(0).toUpperCase() + e.category.slice(1),
  imageUrl: null,
  resourceTypeIds: e.resourceTypeIds || null,
  isActive: e.isActive,
  maxQuantity: e.trackInventory ? e.totalQuantity : 99,
}));

// Get dates array between check-in and check-out
function getDateRange(checkIn: string, checkOut: string): string[] {
  const dates: string[] = [];
  const start = new Date(checkIn + 'T00:00:00');
  const end = new Date(checkOut + 'T00:00:00');

  const current = new Date(start);
  while (current < end) {
    const dateStr = current.toISOString().split('T')[0];
    if (dateStr) {
      dates.push(dateStr);
    }
    current.setDate(current.getDate() + 1);
  }

  return dates;
}

// Get booked extras from localStorage
function getBookedExtras(): Record<string, { date: string; quantity: number }[]> {
  if (typeof window === 'undefined') return {};

  const stored = localStorage.getItem('oms_extras_bookings');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return {};
    }
  }
  return {};
}

interface Step4ExtrasProps {
  config: OrganizationConfig;
  bookingState: BookingState;
  updateBookingState: (updates: Partial<BookingState>) => void;
  errors: Record<string, string>;
}

export function Step4Extras({
  config,
  bookingState,
  updateBookingState,
}: Step4ExtrasProps) {
  // Load extras from localStorage (synced with admin)
  const [extras, setExtras] = useState<Extra[]>([]);
  const [bookedExtras, setBookedExtras] = useState<Record<string, { date: string; quantity: number }[]>>({});
  const [inventoryError, setInventoryError] = useState<string | null>(null);

  useEffect(() => {
    // Load extras from localStorage (same source as admin page)
    const stored = localStorage.getItem('oms_extras');
    if (stored) {
      try {
        setExtras(JSON.parse(stored));
      } catch {
        setExtras(defaultExtras);
      }
    } else {
      setExtras(defaultExtras);
    }

    // Load booked extras to calculate availability
    setBookedExtras(getBookedExtras());
  }, []);

  // Get selected resource type
  const selectedType = mockResourceTypes.find((t) => t.id === bookingState.resourceTypeId);

  // Get selected resource (if specific one chosen)
  const selectedResource = bookingState.resourceId
    ? mockResources.find((r) => r.id === bookingState.resourceId)
    : null;

  // Calculate number of nights
  const nights = bookingState.checkInDate && bookingState.checkOutDate
    ? Math.ceil(
        (new Date(bookingState.checkOutDate).getTime() - new Date(bookingState.checkInDate).getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : 1;

  // Get booking dates
  const bookingDates = useMemo(() => {
    if (!bookingState.checkInDate || !bookingState.checkOutDate) return [];
    return getDateRange(bookingState.checkInDate, bookingState.checkOutDate);
  }, [bookingState.checkInDate, bookingState.checkOutDate]);

  // Calculate minimum available quantity for an extra across booking dates
  const getMinAvailableQuantity = (extra: Extra): number => {
    if (!extra.trackInventory) return 99; // Unlimited for non-tracked

    const existingBookings = bookedExtras[extra.id] || [];

    // Get max reserved on any day within the booking date range
    let maxReserved = 0;
    for (const date of bookingDates) {
      const booking = existingBookings.find(b => b.date === date);
      if (booking && booking.quantity > maxReserved) {
        maxReserved = booking.quantity;
      }
    }

    return Math.max(0, extra.totalQuantity - maxReserved);
  };

  // Filter extras by resource type and active status
  const availableExtras = useMemo(() => {
    return extras.filter((extra) => {
      if (!extra.isActive) return false;
      // If extra has no resourceTypeIds restriction, it's available for all
      if (!extra.resourceTypeIds) return true;
      // Otherwise, check if current resource type is in the list
      return extra.resourceTypeIds.includes(bookingState.resourceTypeId || '');
    });
  }, [extras, bookingState.resourceTypeId]);

  // Group extras by category
  const extrasByCategory = useMemo(() => {
    return availableExtras.reduce((acc, extra) => {
      const category = extra.category;
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(extra);
      return acc;
    }, {} as Record<string, Extra[]>);
  }, [availableExtras]);

  // Get quantity for an extra
  const getExtraQuantity = (extraId: string): number => {
    const item = bookingState.extras.find((e) => e.id === extraId);
    return item?.quantity || 0;
  };

  // Update extra quantity with inventory validation
  const updateExtraQuantity = (extraId: string, quantity: number) => {
    const extra = extras.find((e) => e.id === extraId);
    if (!extra) return;

    const newExtras = [...bookingState.extras];
    const existingIndex = newExtras.findIndex((e) => e.id === extraId);

    if (quantity <= 0) {
      // Remove the extra
      if (existingIndex !== -1) {
        newExtras.splice(existingIndex, 1);
      }
      setInventoryError(null);
    } else {
      // Calculate max allowed (inventory-based or fallback maxQuantity)
      let maxAllowed: number;
      if (extra.trackInventory) {
        maxAllowed = getMinAvailableQuantity(extra);
      } else {
        maxAllowed = extra.maxQuantity || 99;
      }

      // Check if trying to exceed limit
      if (quantity > maxAllowed) {
        if (extra.trackInventory) {
          setInventoryError(
            `Only ${maxAllowed} ${extra.name}${maxAllowed !== 1 ? 's' : ''} available for your selected dates`
          );
        }
        return; // Don't update if exceeding limit
      }

      setInventoryError(null);
      const clampedQuantity = Math.min(quantity, maxAllowed);

      if (existingIndex !== -1) {
        newExtras[existingIndex] = { id: extraId, quantity: clampedQuantity };
      } else {
        newExtras.push({ id: extraId, quantity: clampedQuantity });
      }
    }

    updateBookingState({ extras: newExtras });
  };

  // Calculate base price for the stay
  const basePrice = selectedResource?.basePrice || selectedType?.basePrice || 0;
  const staySubtotal = basePrice * nights;

  // Calculate extras total
  const extrasTotal = bookingState.extras.reduce((total, item) => {
    const extra = extras.find((e) => e.id === item.id);
    return total + (extra?.price || 0) * item.quantity;
  }, 0);

  // Calculate totals
  const subtotal = staySubtotal + extrasTotal;
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  // Count total extras items
  const totalExtrasCount = bookingState.extras.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div>
      <h2 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">
        Add extras to your stay
      </h2>
      <p className="mt-2 text-gray-600">
        Enhance your experience with optional add-ons and services.
      </p>

      {/* Booking Summary */}
      <div className="mt-6 rounded-lg bg-gray-50 p-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600">
          <span className="font-medium">{selectedType?.name}</span>
          {selectedResource && (
            <>
              <span>&bull;</span>
              <span>{selectedResource.name}</span>
            </>
          )}
          {bookingState.anyAvailable && (
            <>
              <span>&bull;</span>
              <span className="text-amber-600">Any Available</span>
            </>
          )}
          <span>&bull;</span>
          <span>{nights} night{nights !== 1 ? 's' : ''}</span>
          <span>&bull;</span>
          <span>
            {new Date(bookingState.checkInDate).toLocaleDateString()} - {new Date(bookingState.checkOutDate).toLocaleDateString()}
          </span>
        </div>
      </div>

      {/* Inventory Error Alert */}
      {inventoryError && (
        <div className="mt-6 flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
          <AlertTriangle className="h-5 w-5 flex-shrink-0" />
          <p className="text-sm">{inventoryError}</p>
        </div>
      )}

      {/* Extras Grid */}
      <div className="mt-8 space-y-8">
        {Object.entries(extrasByCategory).map(([category, categoryExtras]) => (
          <div key={category}>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
              {category}
            </h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {categoryExtras.map((extra) => {
                const quantity = getExtraQuantity(extra.id);
                const isAdded = quantity > 0;
                const availableQty = getMinAvailableQuantity(extra);
                const isTracked = extra.trackInventory;
                const isSoldOut = isTracked && availableQty === 0;
                const isLowStock = isTracked && availableQty > 0 && availableQty <= extra.lowStockThreshold;
                const maxAllowed = isTracked ? availableQty : (extra.maxQuantity || 99);

                return (
                  <div
                    key={extra.id}
                    className={`rounded-xl border-2 p-5 transition-all ${
                      isSoldOut
                        ? 'border-gray-200 bg-gray-50 opacity-60'
                        : isAdded
                        ? 'border-[var(--org-primary)] bg-[var(--org-primary)]/5'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      {/* Icon */}
                      <div
                        className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg"
                        style={{
                          backgroundColor: isAdded ? `${config.primaryColor}20` : '#f3f4f6',
                          color: isAdded ? config.primaryColor : '#6b7280',
                        }}
                      >
                        <Package className="h-6 w-6" />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-gray-900">{extra.name}</h4>
                          {isTracked && (
                            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                              isSoldOut
                                ? 'bg-red-100 text-red-700'
                                : isLowStock
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-green-100 text-green-700'
                            }`}>
                              {isSoldOut ? (
                                'Sold Out'
                              ) : isLowStock ? (
                                <>
                                  <AlertTriangle className="h-3 w-3" />
                                  Only {availableQty} left
                                </>
                              ) : (
                                `${availableQty} available`
                              )}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm text-gray-500 line-clamp-2">
                          {extra.description}
                        </p>
                        <div className="mt-2 flex items-baseline gap-1">
                          <span className="text-lg font-semibold text-gray-900">
                            ${extra.price}
                          </span>
                          {extra.pricingType === 'per_booking' ? (
                            <span className="text-sm text-gray-500">one-time</span>
                          ) : extra.pricingType === 'per_night' ? (
                            <span className="text-sm text-gray-500">/night</span>
                          ) : extra.pricingType === 'per_person' ? (
                            <span className="text-sm text-gray-500">/person</span>
                          ) : (
                            <span className="text-sm text-gray-500">/person/night</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Quantity Controls */}
                    <div className="mt-4 flex items-center justify-between">
                      {isSoldOut ? (
                        <span className="text-sm font-medium text-gray-400">
                          Not available for these dates
                        </span>
                      ) : !isAdded ? (
                        <button
                          type="button"
                          onClick={() => updateExtraQuantity(extra.id, 1)}
                          className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                          style={{
                            backgroundColor: config.primaryColor,
                            color: 'white',
                          }}
                        >
                          <Plus className="h-4 w-4" />
                          Add
                        </button>
                      ) : (
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => updateExtraQuantity(extra.id, quantity - 1)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 transition-colors hover:bg-gray-50"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="w-8 text-center font-semibold text-gray-900">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateExtraQuantity(extra.id, quantity + 1)}
                            disabled={quantity >= maxAllowed}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                      )}

                      {isAdded && (
                        <span className="text-sm font-medium text-gray-900">
                          ${(extra.price * quantity).toFixed(2)}
                        </span>
                      )}
                    </div>

                    {/* Max quantity hint */}
                    {isAdded && quantity >= maxAllowed && (
                      <p className="mt-2 text-xs text-amber-600">
                        {isTracked
                          ? 'Maximum availability reached for your dates'
                          : 'Maximum quantity reached'
                        }
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* No Extras Available */}
      {availableExtras.length === 0 && (
        <div className="mt-8 rounded-xl border border-gray-200 bg-gray-50 p-8 text-center">
          <Package className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-4 font-semibold text-gray-900">No extras available</h3>
          <p className="mt-2 text-sm text-gray-500">
            There are no additional extras available for your selected {config.labels.resourceSingular.toLowerCase()} type.
          </p>
        </div>
      )}

      {/* Price Summary */}
      <div className="mt-10 rounded-xl border border-gray-200 bg-gray-50 p-6">
        <div className="flex items-center gap-2">
          <ShoppingBag className="h-5 w-5 text-gray-500" />
          <h3 className="font-semibold text-gray-900">Price Summary</h3>
        </div>

        <div className="mt-4 space-y-3">
          {/* Stay cost */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">
              {selectedResource?.name || selectedType?.name || 'Stay'} x {nights} night{nights !== 1 ? 's' : ''}
            </span>
            <span className="font-medium text-gray-900">${staySubtotal.toFixed(2)}</span>
          </div>

          {/* Extras breakdown */}
          {bookingState.extras.length > 0 && (
            <>
              <div className="border-t border-gray-200 pt-3">
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>Extras ({totalExtrasCount} item{totalExtrasCount !== 1 ? 's' : ''})</span>
                  <span className="font-medium text-gray-900">${extrasTotal.toFixed(2)}</span>
                </div>
                {/* Individual extras */}
                <div className="mt-2 space-y-1">
                  {bookingState.extras.map((item) => {
                    const extra = extras.find((e) => e.id === item.id);
                    if (!extra) return null;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between text-xs text-gray-500"
                      >
                        <span>
                          {extra.name} {item.quantity > 1 ? `x ${item.quantity}` : ''}
                        </span>
                        <span>${(extra.price * item.quantity).toFixed(2)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* Subtotal */}
          <div className="border-t border-gray-200 pt-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Subtotal</span>
              <span className="font-medium text-gray-900">${subtotal.toFixed(2)}</span>
            </div>
          </div>

          {/* Tax */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Taxes & fees (8%)</span>
            <span className="font-medium text-gray-900">${tax.toFixed(2)}</span>
          </div>

          {/* Total */}
          <div className="border-t border-gray-200 pt-3">
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold text-gray-900">Total</span>
              <span
                className="text-xl font-bold"
                style={{ color: config.primaryColor }}
              >
                ${total.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Skip Notice */}
      {bookingState.extras.length === 0 && (
        <p className="mt-4 text-center text-sm text-gray-500">
          <AlertCircle className="mr-1 inline h-4 w-4" />
          Extras are optional. You can continue without adding any.
        </p>
      )}
    </div>
  );
}
