'use client';

import { useState, useEffect } from 'react';
import { Check, Tent, Anchor, Trees, AlertCircle, ChevronDown, Users } from 'lucide-react';
import { OrganizationConfig } from '@/lib/data/organizations';
import type { ResourceType } from '@/lib/data/resources';
import { BookingState } from '../BookingWizard';

// Helper to get occupancy settings from localStorage
function getOccupancySettings() {
  if (typeof window === 'undefined') {
    return { enforceOccupancyLimits: true, additionalGuestFeeEnabled: false, additionalGuestFee: 15, baseOccupancyIncluded: 4 };
  }

  try {
    const stored = localStorage.getItem('oms_org_settings');
    if (stored) {
      const parsed = JSON.parse(stored);
      return {
        enforceOccupancyLimits: parsed.enforceOccupancyLimits ?? true,
        additionalGuestFeeEnabled: parsed.additionalGuestFeeEnabled ?? false,
        additionalGuestFee: parsed.additionalGuestFee ?? 15,
        baseOccupancyIncluded: parsed.baseOccupancyIncluded ?? 4,
      };
    }
  } catch {
    // Ignore errors
  }
  return { enforceOccupancyLimits: true, additionalGuestFeeEnabled: false, additionalGuestFee: 15, baseOccupancyIncluded: 4 };
}

// Dynamic field schema types
interface FieldOption {
  value: string;
  label: string;
}

interface DynamicField {
  name: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'checkbox' | 'textarea';
  required: boolean;
  placeholder?: string;
  options?: FieldOption[];
  min?: number;
  max?: number;
  helpText?: string;
}

// Mock resource types with booking_field_schema - in production, this would come from the database
const mockResourceTypes = [
  {
    id: 'fully-booked-test',
    name: 'Premium Lakefront Site',
    description: 'Popular premium sites - use this to test the waitlist feature (fully booked)',
    icon: 'tent',
    basePrice: 75,
    capacity: 8,
    isFullyBooked: true, // Flag for testing waitlist
    bookingFieldSchema: [] as DynamicField[],
  },
  {
    id: 'campsite-tent',
    name: 'Tent Campsite',
    description: 'Perfect for tent camping with fire pit and picnic table',
    icon: 'tent',
    basePrice: 35,
    capacity: 6,
    bookingFieldSchema: [
      {
        name: 'tentSize',
        label: 'Tent Size',
        type: 'select',
        required: true,
        options: [
          { value: 'small', label: 'Small (1-2 person)' },
          { value: 'medium', label: 'Medium (3-4 person)' },
          { value: 'large', label: 'Large (5-6 person)' },
        ],
        helpText: 'Select the size of your largest tent',
      },
      {
        name: 'numberOfTents',
        label: 'Number of Tents',
        type: 'number',
        required: true,
        min: 1,
        max: 3,
        placeholder: '1',
        helpText: 'Maximum 3 tents per site',
      },
      {
        name: 'needsFirewood',
        label: 'I would like firewood delivered',
        type: 'checkbox',
        required: false,
        helpText: '$10/bundle, pay on arrival',
      },
    ] as DynamicField[],
  },
  {
    id: 'campsite-rv',
    name: 'RV Site',
    description: 'Full hookups with water, electric, and sewer connections',
    icon: 'trees',
    basePrice: 55,
    capacity: 8,
    bookingFieldSchema: [
      {
        name: 'rvLength',
        label: 'RV Length (feet)',
        type: 'number',
        required: true,
        min: 15,
        max: 45,
        placeholder: '30',
        helpText: 'Our sites accommodate RVs up to 45 feet',
      },
      {
        name: 'electricService',
        label: 'Electric Service Required',
        type: 'select',
        required: true,
        options: [
          { value: '30amp', label: '30 Amp' },
          { value: '50amp', label: '50 Amp' },
        ],
      },
      {
        name: 'hasSlideOuts',
        label: 'RV has slide-outs',
        type: 'checkbox',
        required: false,
        helpText: 'Let us know so we can assign an appropriate site',
      },
      {
        name: 'specialRequests',
        label: 'Special Requests',
        type: 'textarea',
        required: false,
        placeholder: 'Any special requirements or preferences...',
      },
    ] as DynamicField[],
  },
  {
    id: 'cabin',
    name: 'Rustic Cabin',
    description: 'Cozy cabin with basic amenities and scenic views',
    icon: 'trees',
    basePrice: 95,
    capacity: 4,
    bookingFieldSchema: [
      {
        name: 'arrivalTime',
        label: 'Estimated Arrival Time',
        type: 'select',
        required: true,
        options: [
          { value: 'early', label: 'Early (2pm - 4pm)' },
          { value: 'afternoon', label: 'Afternoon (4pm - 6pm)' },
          { value: 'evening', label: 'Evening (6pm - 8pm)' },
          { value: 'late', label: 'Late (after 8pm)' },
        ],
        helpText: 'Check-in starts at 2pm',
      },
      {
        name: 'needsBedding',
        label: 'I need bedding/linens provided',
        type: 'checkbox',
        required: false,
        helpText: '$25 per stay - includes sheets, pillows, and towels',
      },
    ] as DynamicField[],
  },
];

interface Step2ResourceTypeProps {
  config: OrganizationConfig;
  bookingState: BookingState;
  updateBookingState: (updates: Partial<BookingState>) => void;
  errors: Record<string, string>;
  resourceTypes?: ResourceType[];
}

// Dynamic field renderer component
function DynamicFieldInput({
  field,
  value,
  onChange,
  error,
  primaryColor,
}: {
  field: DynamicField;
  value: unknown;
  onChange: (value: unknown) => void;
  error?: string;
  primaryColor: string;
}) {
  const inputClassName = `w-full rounded-lg border ${
    error ? 'border-red-500' : 'border-gray-300'
  } px-4 py-3 text-gray-900 placeholder-gray-400 transition-colors focus:border-transparent focus:outline-none focus:ring-2`;

  switch (field.type) {
    case 'select':
      return (
        <div className="relative">
          <select
            id={field.name}
            value={(value as string) || ''}
            onChange={(e) => onChange(e.target.value)}
            className={`${inputClassName} appearance-none cursor-pointer bg-white pr-10`}
            style={{
              '--tw-ring-color': primaryColor,
            } as React.CSSProperties}
            aria-describedby={field.helpText ? `${field.name}-help` : undefined}
          >
            <option value="">Select {field.label.toLowerCase()}...</option>
            {field.options?.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
        </div>
      );

    case 'number':
      return (
        <input
          type="number"
          id={field.name}
          value={(value as number) || ''}
          onChange={(e) => onChange(e.target.value ? Number(e.target.value) : '')}
          min={field.min}
          max={field.max}
          placeholder={field.placeholder}
          className={inputClassName}
          style={{
            '--tw-ring-color': primaryColor,
          } as React.CSSProperties}
          aria-describedby={field.helpText ? `${field.name}-help` : undefined}
        />
      );

    case 'textarea':
      return (
        <textarea
          id={field.name}
          value={(value as string) || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          rows={3}
          className={`${inputClassName} resize-none`}
          style={{
            '--tw-ring-color': primaryColor,
          } as React.CSSProperties}
          aria-describedby={field.helpText ? `${field.name}-help` : undefined}
        />
      );

    case 'checkbox':
      return (
        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            id={field.name}
            checked={(value as boolean) || false}
            onChange={(e) => onChange(e.target.checked)}
            className="mt-1 h-5 w-5 cursor-pointer rounded border-gray-300 focus:ring-2"
            style={{
              accentColor: primaryColor,
            }}
            aria-describedby={field.helpText ? `${field.name}-help` : undefined}
          />
          <label htmlFor={field.name} className="cursor-pointer text-sm text-gray-700">
            {field.label}
            {field.helpText && (
              <span className="mt-0.5 block text-xs text-gray-500">{field.helpText}</span>
            )}
          </label>
        </div>
      );

    default: // text
      return (
        <input
          type="text"
          id={field.name}
          value={(value as string) || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          className={inputClassName}
          style={{
            '--tw-ring-color': primaryColor,
          } as React.CSSProperties}
          aria-describedby={field.helpText ? `${field.name}-help` : undefined}
        />
      );
  }
}

export function Step2ResourceType({
  config,
  bookingState,
  updateBookingState,
  errors,
  resourceTypes: serverResourceTypes,
}: Step2ResourceTypeProps) {
  const [occupancySettings, setOccupancySettings] = useState(getOccupancySettings);

  // Use server-fetched resource types when available, fall back to hardcoded mock
  const effectiveResourceTypes = serverResourceTypes && serverResourceTypes.length > 0
    ? serverResourceTypes.map((rt) => ({
        id: rt.id,
        name: rt.name,
        description: '',
        icon: 'trees' as const,
        basePrice: 0,
        capacity: 0,
        bookingFieldSchema: [] as DynamicField[],
      }))
    : mockResourceTypes;

  // Load occupancy settings on mount
  useEffect(() => {
    setOccupancySettings(getOccupancySettings());
  }, []);

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'tent':
        return <Tent className="h-8 w-8" />;
      case 'anchor':
        return <Anchor className="h-8 w-8" />;
      default:
        return <Trees className="h-8 w-8" />;
    }
  };

  // Calculate total party size
  const partySize = bookingState.adults + bookingState.children;

  // Get selected resource type
  const selectedType = effectiveResourceTypes.find((t) => t.id === bookingState.resourceTypeId);

  // Calculate number of nights for pricing display
  const nights = bookingState.checkInDate && bookingState.checkOutDate
    ? Math.ceil(
        (new Date(bookingState.checkOutDate).getTime() - new Date(bookingState.checkInDate).getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : 1;

  // Handle resource type selection
  const handleTypeSelect = (typeId: string) => {
    // Clear attributes when changing type
    updateBookingState({
      resourceTypeId: typeId,
      resourceTypeAttributes: {},
    });
  };

  // Handle dynamic field changes
  const handleFieldChange = (fieldName: string, value: unknown) => {
    updateBookingState({
      resourceTypeAttributes: {
        ...bookingState.resourceTypeAttributes,
        [fieldName]: value,
      },
    });
  };

  return (
    <div>
      <h2 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">
        Choose your {config.labels.resourceSingular.toLowerCase()} type
      </h2>
      <p className="mt-2 text-gray-600">
        Select the type of {config.labels.resourceSingular.toLowerCase()} that best fits your needs.
      </p>

      {/* Booking Summary */}
      <div className="mt-6 rounded-lg bg-gray-50 p-4">
        <p className="text-sm text-gray-600">
          <span className="font-medium">{nights} night{nights !== 1 ? 's' : ''}</span>
          {' '}&bull;{' '}
          {bookingState.adults + bookingState.children} {config.labels.guestPlural.toLowerCase()}
          {' '}&bull;{' '}
          {new Date(bookingState.checkInDate).toLocaleDateString()} - {new Date(bookingState.checkOutDate).toLocaleDateString()}
        </p>
      </div>

      {/* Error Message for resource type */}
      {errors.resourceTypeId && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          {errors.resourceTypeId}
        </div>
      )}

      {/* Occupancy Warning - shown if any resource types are filtered out */}
      {occupancySettings.enforceOccupancyLimits && effectiveResourceTypes.some(t => t.capacity < partySize) && (
        <div className="mt-6 flex items-start gap-3 rounded-lg border border-orange-200 bg-orange-50 p-4">
          <Users className="h-5 w-5 text-orange-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-orange-800">
              Some {config.labels.resourcePlural.toLowerCase()} unavailable
            </p>
            <p className="mt-1 text-sm text-orange-700">
              Your party of {partySize} {config.labels.guestPlural.toLowerCase()} exceeds the capacity of some {config.labels.resourcePlural.toLowerCase()}.
              Consider a group booking or selecting a larger {config.labels.resourceSingular.toLowerCase()}.
            </p>
          </div>
        </div>
      )}

      {/* Resource Type Cards */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {effectiveResourceTypes.map((type) => {
          const isSelected = bookingState.resourceTypeId === type.id;
          const totalPrice = type.basePrice * nights;
          const isFullyBooked = 'isFullyBooked' in type && type.isFullyBooked;
          const exceedsCapacity = partySize > type.capacity;
          const isDisabled = occupancySettings.enforceOccupancyLimits && exceedsCapacity;

          // If enforcing limits and exceeds capacity, render a disabled card
          return (
            <button
              key={type.id}
              type="button"
              onClick={() => !isDisabled && handleTypeSelect(type.id)}
              disabled={isDisabled}
              className={`relative flex flex-col rounded-xl border-2 p-6 text-left transition-all ${
                isDisabled
                  ? 'border-gray-200 bg-gray-50 opacity-60 cursor-not-allowed'
                  : isSelected
                  ? 'border-[var(--org-primary)] bg-[var(--org-primary)]/5 hover:shadow-md'
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
              }`}
              aria-pressed={isSelected}
              aria-disabled={isDisabled}
            >
              {/* Selected Indicator */}
              {isSelected && !isDisabled && (
                <div
                  className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full text-white"
                  style={{ backgroundColor: config.primaryColor }}
                >
                  <Check className="h-4 w-4" />
                </div>
              )}

              {/* Fully Booked Badge */}
              {isFullyBooked && !exceedsCapacity && (
                <div className="absolute -left-2 -top-2 rounded-full bg-amber-500 px-2 py-0.5 text-xs font-medium text-white">
                  Fully Booked
                </div>
              )}

              {/* Exceeds Capacity Badge */}
              {exceedsCapacity && (
                <div className="absolute -left-2 -top-2 rounded-full bg-red-500 px-2 py-0.5 text-xs font-medium text-white flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  Capacity: {type.capacity}
                </div>
              )}

              {/* Icon */}
              <div
                className="mb-4 inline-flex rounded-lg p-3"
                style={{
                  backgroundColor: isDisabled ? '#e5e7eb' : isSelected ? `${config.primaryColor}20` : '#f3f4f6',
                  color: isDisabled ? '#9ca3af' : isSelected ? config.primaryColor : '#6b7280',
                }}
              >
                {getIcon(type.icon)}
              </div>

              {/* Name */}
              <h3 className={`font-serif text-lg font-semibold ${isDisabled ? 'text-gray-400' : 'text-gray-900'}`}>
                {type.name}
              </h3>

              {/* Description */}
              <p className={`mt-1 flex-1 text-sm ${isDisabled ? 'text-gray-400' : 'text-gray-500'}`}>
                {type.description}
              </p>

              {/* Capacity */}
              <p className={`mt-3 text-xs ${exceedsCapacity ? 'text-red-500 font-medium' : 'text-gray-400'}`}>
                <Users className="inline h-3 w-3 mr-1" />
                Max {type.capacity} {config.labels.guestPlural.toLowerCase()}
                {exceedsCapacity && ` (need ${partySize})`}
              </p>

              {/* Price */}
              <div className="mt-4 border-t border-gray-100 pt-4">
                <p className="text-sm text-gray-500">
                  From{' '}
                  <span className="text-lg font-semibold text-gray-900">
                    ${type.basePrice}
                  </span>
                  /night
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  Est. total: ${totalPrice} for {nights} night{nights !== 1 ? 's' : ''}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Dynamic Fields Section - Only shown when a type is selected */}
      {selectedType && selectedType.bookingFieldSchema && selectedType.bookingFieldSchema.length > 0 && (
        <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="font-serif text-lg font-semibold text-gray-900">
            {selectedType.name} Details
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Please provide additional information for your {config.labels.bookingSingular.toLowerCase()}.
          </p>

          <div className="mt-6 space-y-5">
            {selectedType.bookingFieldSchema.map((field) => {
              const fieldError = errors[`attr_${field.name}`];

              // Skip rendering label for checkbox (it's rendered inline)
              if (field.type === 'checkbox') {
                return (
                  <div key={field.name}>
                    <DynamicFieldInput
                      field={field}
                      value={bookingState.resourceTypeAttributes[field.name]}
                      onChange={(value) => handleFieldChange(field.name, value)}
                      error={fieldError}
                      primaryColor={config.primaryColor}
                    />
                    {fieldError && (
                      <p className="mt-1 text-sm text-red-600">{fieldError}</p>
                    )}
                  </div>
                );
              }

              return (
                <div key={field.name}>
                  <label
                    htmlFor={field.name}
                    className="mb-2 block text-sm font-medium text-gray-700"
                  >
                    {field.label}
                    {field.required && <span className="ml-1 text-red-500">*</span>}
                  </label>
                  <DynamicFieldInput
                    field={field}
                    value={bookingState.resourceTypeAttributes[field.name]}
                    onChange={(value) => handleFieldChange(field.name, value)}
                    error={fieldError}
                    primaryColor={config.primaryColor}
                  />
                  {field.helpText && (
                    <p
                      id={`${field.name}-help`}
                      className="mt-1.5 text-xs text-gray-500"
                    >
                      {field.helpText}
                    </p>
                  )}
                  {fieldError && (
                    <p className="mt-1 text-sm text-red-600">{fieldError}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// Export the resource types for validation purposes
export { mockResourceTypes };
