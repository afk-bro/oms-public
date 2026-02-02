'use client';

import { useState, useEffect } from 'react';
import { notFound, useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Calendar,
  MapPin,
  Users,
  CheckCircle,
  AlertTriangle,
  Clock,
  ArrowLeft,
  ClipboardCheck,
  FileText,
  Car,
  Phone,
  Loader2,
  HeartPulse,
  User,
  Heart,
  Sliders,
} from 'lucide-react';
import { getOrganizationBySlug, OrganizationConfig } from '@/lib/data/mock-organizations';
import { getBookingVehicles, getVehicleTypeDisplayName, type BookingVehicles } from '@/lib/data/vehicle-store';
import { getBookingEmergencyContacts, type BookingEmergencyContacts } from '@/lib/data/emergency-contact-store';
import { getGuestPreferences, getPreferencesSettings, PREFERENCE_CATEGORY_LABELS, type GuestPreferenceProfile } from '@/lib/data/guest-preferences-store';

// Form field definition
interface FormField {
  id: string;
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'time' | 'select' | 'checkbox';
  required: boolean;
  placeholder: string;
  options?: string[];
}

// Mock booking data type
interface BookingData {
  confirmationNumber: string;
  status: 'pending' | 'confirmed' | 'hold' | 'tentative' | 'active' | 'completed' | 'cancelled' | 'checked_in_online';
  checkInDate: string;
  checkOutDate: string;
  guestFirstName: string;
  guestLastName: string;
  guestEmail: string;
  adults: number;
  children: number;
  resourceType: string;
  resourceName: string | null;
  checkInData?: Record<string, string>;
  checkedInAt?: string;
}

// Mock booking database
const mockBookings: Record<string, BookingData> = {
  'BK-2025-001234': {
    confirmationNumber: 'BK-2025-001234',
    status: 'confirmed',
    checkInDate: '2026-01-03',
    checkOutDate: '2026-01-06',
    guestFirstName: 'John',
    guestLastName: 'Smith',
    guestEmail: 'john.smith@example.com',
    adults: 2,
    children: 1,
    resourceType: 'Tent Campsite',
    resourceName: 'Site A1 - Lakefront',
  },
  'BK-2025-001235': {
    confirmationNumber: 'BK-2025-001235',
    status: 'checked_in_online',
    checkInDate: '2026-01-04',
    checkOutDate: '2026-01-08',
    guestFirstName: 'Sarah',
    guestLastName: 'Johnson',
    guestEmail: 'sarah.j@example.com',
    adults: 4,
    children: 0,
    resourceType: 'RV Site',
    resourceName: 'RV-05 Full Hookup',
    checkInData: {
      vehicleInfo: 'Toyota Tundra, CA License 8ABC123',
      arrivalTime: '15:30',
      emergencyContact: 'Mike Johnson - (555) 987-6543',
      specialRequests: '',
    },
    checkedInAt: '2026-01-03T10:15:00Z',
  },
};

// Default pre-arrival form fields
const defaultFormFields: FormField[] = [
  { id: '1', name: 'vehicleInfo', label: 'Vehicle Information', type: 'text', required: true, placeholder: 'Make, Model, License Plate' },
  { id: '2', name: 'arrivalTime', label: 'Estimated Arrival Time', type: 'time', required: true, placeholder: '' },
  { id: '3', name: 'emergencyContact', label: 'Emergency Contact', type: 'text', required: true, placeholder: 'Name and phone number' },
  { id: '4', name: 'specialRequests', label: 'Special Requests or Needs', type: 'textarea', required: false, placeholder: 'Any accessibility needs, dietary restrictions, etc.' },
];

// Default terms
const defaultTerms = `By checking in online, I confirm that:

1. All information provided is accurate and complete.
2. I have read and agree to the campground rules and policies.
3. I understand the check-in and check-out times.
4. I am responsible for all members of my party.
5. I agree to pay any additional charges incurred during my stay.

Thank you for choosing our campground!`;

function getBookingByConfirmation(confirmationNumber: string): BookingData | null {
  if (mockBookings[confirmationNumber]) {
    return mockBookings[confirmationNumber];
  }
  const upper = confirmationNumber.toUpperCase();
  for (const [key, booking] of Object.entries(mockBookings)) {
    if (key.toUpperCase() === upper) {
      return booking;
    }
  }
  return null;
}

export default function CheckInPage() {
  const params = useParams();
  const slug = params.slug as string;
  const confirmationNumber = params.confirmationNumber as string;

  const [booking, setBooking] = useState<BookingData | null>(null);
  const [org, setOrg] = useState<{ config: OrganizationConfig } | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [vehicleInfo, setVehicleInfo] = useState<BookingVehicles | null>(null);
  const [emergencyContactInfo, setEmergencyContactInfo] = useState<BookingEmergencyContacts | null>(null);
  const [guestPreferences, setGuestPreferences] = useState<GuestPreferenceProfile | null>(null);
  const [preferencesSettings, setPreferencesSettingsState] = useState<ReturnType<typeof getPreferencesSettings>>(null);

  useEffect(() => {
    const organization = getOrganizationBySlug(slug);
    if (organization) {
      setOrg(organization);
    }

    const bookingData = getBookingByConfirmation(confirmationNumber);
    if (bookingData) {
      setBooking(bookingData);
      // If already checked in, show that data
      if (bookingData.checkInData) {
        setFormData(bookingData.checkInData);
        setSubmitted(true);
      }
      // Fetch any registered vehicles
      const vehicles = getBookingVehicles(confirmationNumber);
      if (vehicles) {
        setVehicleInfo(vehicles);
      }
      // Fetch any emergency contacts
      const emergencyContacts = getBookingEmergencyContacts(confirmationNumber);
      if (emergencyContacts) {
        setEmergencyContactInfo(emergencyContacts);
      }

      // Fetch guest preferences
      const prefSettings = getPreferencesSettings(slug);
      setPreferencesSettingsState(prefSettings);
      if (prefSettings?.preferencesEnabled && prefSettings?.showPreferencesInCheckin && bookingData.guestEmail) {
        const preferences = getGuestPreferences(bookingData.guestEmail, slug);
        if (preferences && preferences.preferences.length > 0) {
          setGuestPreferences(preferences);
        }
      }
    }

    setLoading(false);
  }, [slug, confirmationNumber]);

  const handleInputChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    defaultFormFields.forEach(field => {
      if (field.required && !formData[field.name]?.trim()) {
        newErrors[field.name] = `${field.label} is required`;
      }
    });

    if (!termsAccepted) {
      newErrors.terms = 'You must accept the terms and conditions';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Update mock booking
    if (booking) {
      mockBookings[booking.confirmationNumber] = {
        ...booking,
        status: 'checked_in_online',
        checkInData: formData,
        checkedInAt: new Date().toISOString(),
      };
      setBooking(mockBookings[booking.confirmationNumber] || null);
    }

    setSubmitting(false);
    setSubmitted(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!org) {
    notFound();
  }

  const config = org.config;

  if (!booking) {
    return (
      <div
        className="min-h-screen bg-gray-50"
        style={{
          '--org-primary': config.primaryColor,
          '--org-accent': config.accentColor,
        } as React.CSSProperties}
      >
        <header className="py-6" style={{ backgroundColor: config.primaryColor }}>
          <div className="mx-auto px-4 sm:px-6 lg:px-8" style={{ maxWidth: '80rem' }}>
            <Link
              href={`/org/${slug}`}
              className="text-white/80 hover:text-white flex items-center gap-2 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              <span className="font-medium">{config.name}</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto px-4 py-16 sm:px-6 lg:px-8" style={{ maxWidth: '32rem' }}>
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
            <h1 className="mt-6 font-serif text-2xl font-bold text-gray-900">
              Booking Not Found
            </h1>
            <p className="mt-2 text-gray-600">
              We couldn&apos;t find a booking with confirmation number <strong>{confirmationNumber}</strong>.
            </p>
            <div className="mt-8">
              <Link
                href={`/org/${slug}`}
                className="inline-flex items-center gap-2 rounded-xl px-6 py-3 font-semibold text-white transition-all hover:opacity-90"
                style={{ backgroundColor: config.primaryColor }}
              >
                Return to {config.name}
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Check if booking can be checked in
  const checkInDate = new Date(booking.checkInDate + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysUntilCheckIn = Math.ceil((checkInDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  const canCheckIn = daysUntilCheckIn <= 1 && booking.status !== 'cancelled';

  // Format dates
  const formatDate = (date: Date) =>
    date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  const checkOutDate = new Date(booking.checkOutDate + 'T00:00:00');
  const nights = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));

  // Already checked in
  if (submitted || booking.status === 'checked_in_online') {
    return (
      <div
        className="min-h-screen bg-gray-50"
        style={{
          '--org-primary': config.primaryColor,
          '--org-accent': config.accentColor,
        } as React.CSSProperties}
      >
        <header className="py-6" style={{ backgroundColor: config.primaryColor }}>
          <div className="mx-auto px-4 sm:px-6 lg:px-8" style={{ maxWidth: '80rem' }}>
            <Link
              href={`/org/${slug}`}
              className="text-white/80 hover:text-white flex items-center gap-2 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              <span className="font-medium">{config.name}</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto px-4 py-8 sm:px-6 lg:px-8" style={{ maxWidth: '36rem' }}>
          {/* Success Banner */}
          <div className="bg-green-50 border border-green-200 rounded-xl p-6 mb-6">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
                  <CheckCircle className="h-7 w-7 text-green-600" />
                </div>
              </div>
              <div>
                <h2 className="text-lg font-semibold text-green-800">Online Check-In Complete!</h2>
                <p className="mt-1 text-green-700">
                  Thank you for checking in online. Your check-in information has been recorded.
                </p>
                {booking.checkedInAt && (
                  <p className="mt-2 text-sm text-green-600">
                    Checked in on {new Date(booking.checkedInAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Booking Summary */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Your Reservation</h3>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-900">
                    {formatDate(checkInDate)} - {formatDate(checkOutDate)}
                  </p>
                  <p className="text-sm text-gray-500">{nights} night{nights !== 1 ? 's' : ''}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-900">{booking.resourceName || 'Any Available'}</p>
                  <p className="text-sm text-gray-500">{booking.resourceType}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Users className="h-5 w-5 text-gray-400 mt-0.5" />
                <p className="text-gray-700">
                  {booking.adults} adult{booking.adults !== 1 ? 's' : ''}
                  {booking.children > 0 && `, ${booking.children} child${booking.children !== 1 ? 'ren' : ''}`}
                </p>
              </div>

              {/* Registered Vehicles */}
              {vehicleInfo && vehicleInfo.vehicles.length > 0 && (
                <div className="flex items-start gap-3">
                  <Car className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900">
                      {vehicleInfo.vehicles.length} Vehicle{vehicleInfo.vehicles.length !== 1 ? 's' : ''} Registered
                    </p>
                    <p className="text-sm text-gray-500">
                      {vehicleInfo.vehicles.map(v =>
                        `${v.licensePlate}${v.licensePlateState ? ` (${v.licensePlateState})` : ''}`
                      ).join(', ')}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Submitted Check-In Data */}
            {formData && Object.keys(formData).length > 0 && (
              <div className="mt-6 pt-6 border-t border-gray-100">
                <h4 className="font-medium text-gray-900 mb-3">Check-In Information</h4>
                <div className="space-y-3">
                  {defaultFormFields.map(field => (
                    formData[field.name] && (
                      <div key={field.id} className="flex items-start gap-3">
                        {field.name === 'vehicleInfo' && <Car className="h-5 w-5 text-gray-400 mt-0.5" />}
                        {field.name === 'arrivalTime' && <Clock className="h-5 w-5 text-gray-400 mt-0.5" />}
                        {field.name === 'emergencyContact' && <Phone className="h-5 w-5 text-gray-400 mt-0.5" />}
                        {field.name === 'specialRequests' && <FileText className="h-5 w-5 text-gray-400 mt-0.5" />}
                        <div>
                          <p className="text-sm text-gray-500">{field.label}</p>
                          <p className="text-gray-900">{formData[field.name]}</p>
                        </div>
                      </div>
                    )
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Next Steps */}
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
            <h4 className="font-medium text-blue-900 mb-2">What&apos;s Next?</h4>
            <ul className="text-sm text-blue-800 space-y-2">
              <li>- Arrive at {config.name} after {config.checkInTime}</li>
              <li>- Present your confirmation number: <strong>{booking.confirmationNumber}</strong></li>
              <li>- Pick up your keys and site map</li>
              <li>- Enjoy your stay!</li>
            </ul>
          </div>

          {/* View Booking Link */}
          <div className="mt-6 text-center">
            <Link
              href={`/org/${slug}/booking/${booking.confirmationNumber}`}
              className="inline-flex items-center gap-2 text-sm font-medium transition-colors"
              style={{ color: config.primaryColor }}
            >
              View Full Booking Details
            </Link>
          </div>
        </main>
      </div>
    );
  }

  // Check-in form
  return (
    <div
      className="min-h-screen bg-gray-50"
      style={{
        '--org-primary': config.primaryColor,
        '--org-accent': config.accentColor,
      } as React.CSSProperties}
    >
      <header className="py-6" style={{ backgroundColor: config.primaryColor }}>
        <div className="mx-auto px-4 sm:px-6 lg:px-8" style={{ maxWidth: '80rem' }}>
          <div className="flex items-center justify-between">
            <Link
              href={`/org/${slug}`}
              className="text-white/80 hover:text-white flex items-center gap-2 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              <span className="font-medium">{config.name}</span>
            </Link>
            <span className="text-white/60 text-sm">Online Check-In</span>
          </div>
        </div>
      </header>

      <main className="mx-auto px-4 py-8 sm:px-6 lg:px-8" style={{ maxWidth: '36rem' }}>
        {/* Header */}
        <div className="text-center mb-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full mb-4" style={{ backgroundColor: `${config.primaryColor}15` }}>
            <ClipboardCheck className="h-8 w-8" style={{ color: config.primaryColor }} />
          </div>
          <h1 className="font-serif text-2xl font-bold text-gray-900">Online Check-In</h1>
          <p className="mt-2 text-gray-600">
            Complete your check-in before you arrive
          </p>
        </div>

        {/* Booking Summary Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-gray-500">Confirmation</span>
            <span className="font-mono font-bold" style={{ color: config.primaryColor }}>
              {booking.confirmationNumber}
            </span>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-gray-400" />
              <span className="text-gray-700">
                {formatDate(checkInDate)} - {formatDate(checkOutDate)} ({nights} night{nights !== 1 ? 's' : ''})
              </span>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="h-5 w-5 text-gray-400" />
              <span className="text-gray-700">
                {booking.resourceName || 'Any Available'} - {booking.resourceType}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Users className="h-5 w-5 text-gray-400" />
              <span className="text-gray-700">
                {booking.adults} adult{booking.adults !== 1 ? 's' : ''}
                {booking.children > 0 && `, ${booking.children} child${booking.children !== 1 ? 'ren' : ''}`}
              </span>
            </div>
          </div>
        </div>

        {/* Registered Vehicles Section */}
        {vehicleInfo && vehicleInfo.vehicles.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Car className="h-5 w-5 text-gray-500" />
              Registered Vehicles
            </h3>
            <div className="space-y-4">
              {vehicleInfo.vehicles.map((vehicle, idx) => (
                <div
                  key={vehicle.id || idx}
                  className="bg-gray-50 rounded-lg p-4 border border-gray-100"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">
                      {getVehicleTypeDisplayName(vehicle.type)}
                    </span>
                    <span
                      className="px-2 py-0.5 text-xs font-medium rounded-full"
                      style={{ backgroundColor: config.primaryColor + '20', color: config.primaryColor }}
                    >
                      {vehicle.licensePlate}
                      {vehicle.licensePlateState && ` (${vehicle.licensePlateState})`}
                    </span>
                  </div>
                  <p className="text-gray-900 font-medium">
                    {vehicle.year ? `${vehicle.year} ` : ''}
                    {vehicle.make} {vehicle.model}
                    {vehicle.color && ` - ${vehicle.color}`}
                  </p>
                  {(vehicle.length || vehicle.slideOuts !== undefined) && (
                    <p className="text-sm text-gray-500 mt-1">
                      {vehicle.length && `Length: ${vehicle.length} ft`}
                      {vehicle.length && vehicle.slideOuts !== undefined && ' • '}
                      {vehicle.slideOuts !== undefined && `${vehicle.slideOuts} slide-out${vehicle.slideOuts !== 1 ? 's' : ''}`}
                    </p>
                  )}
                  {vehicle.towedVehicle && (
                    <div className="mt-2 pt-2 border-t border-gray-200">
                      <p className="text-xs text-gray-500 mb-1">Towed Vehicle</p>
                      <p className="text-sm text-gray-700">
                        {vehicle.towedVehicle.type}
                        {vehicle.towedVehicle.make && ` - ${vehicle.towedVehicle.make}`}
                        {vehicle.towedVehicle.model && ` ${vehicle.towedVehicle.model}`}
                        {' • '}
                        {vehicle.towedVehicle.licensePlate}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Emergency Contacts Section */}
        {emergencyContactInfo && emergencyContactInfo.contacts.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-red-200 p-6 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <HeartPulse className="h-5 w-5 text-red-600" />
              <h2 className="font-semibold text-gray-900">
                Emergency Contacts ({emergencyContactInfo.contacts.length})
              </h2>
            </div>
            <div className="space-y-3">
              {emergencyContactInfo.contacts.map((contact, index) => (
                <div key={contact.id || index} className="flex items-start gap-3 p-3 rounded-lg border border-red-100 bg-red-50">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100 flex-shrink-0">
                    <User className="h-4 w-4 text-red-700" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{contact.name}</p>
                    <p className="text-sm text-gray-600">{contact.relationship}</p>
                    <div className="mt-1 flex flex-wrap gap-2 text-sm text-gray-500">
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {contact.phone}
                      </span>
                      {contact.alternatePhone && (
                        <span className="text-gray-400">
                          Alt: {contact.alternatePhone}
                        </span>
                      )}
                    </div>
                    {contact.notes && (
                      <p className="mt-1 text-xs text-gray-400 italic">{contact.notes}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Guest Preferences Section */}
        {guestPreferences && guestPreferences.preferences.length > 0 && preferencesSettings && (
          <div className="bg-white rounded-xl shadow-sm border border-purple-200 p-6 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Sliders className="h-5 w-5 text-purple-600" />
              <h2 className="font-semibold text-gray-900">Guest Preferences</h2>
            </div>
            <div className="space-y-3">
              {/* Group preferences by category */}
              {(() => {
                const categories = ['site_location', 'environment', 'amenities', 'services', 'accessibility', 'custom'] as const;
                const groupedPrefs = categories.map(cat => ({
                  category: cat,
                  label: PREFERENCE_CATEGORY_LABELS[cat],
                  prefs: guestPreferences.preferences.filter(p => {
                    const option = preferencesSettings.preferenceOptions.find(o => o.id === p.optionId);
                    return option?.category === cat && p.value;
                  }).map(p => {
                    const option = preferencesSettings.preferenceOptions.find(o => o.id === p.optionId);
                    return { ...p, option };
                  })
                })).filter(g => g.prefs.length > 0);

                return groupedPrefs.map(group => (
                  <div key={group.category} className="rounded-lg border border-purple-100 bg-purple-50 p-3">
                    <h4 className="text-xs font-medium text-purple-700 uppercase tracking-wider mb-2">{group.label}</h4>
                    <div className="flex flex-wrap gap-2">
                      {group.prefs.map((pref, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-sm text-purple-800 border border-purple-200"
                          title={pref.notes || pref.option?.description}
                        >
                          <Heart className="h-3 w-3 text-purple-500" />
                          {pref.option?.label || pref.optionId}
                        </span>
                      ))}
                    </div>
                  </div>
                ));
              })()}
              {guestPreferences.generalNotes && (
                <div className="mt-3 p-3 rounded-lg bg-purple-50 border border-purple-100">
                  <p className="text-sm text-purple-800">
                    <span className="font-medium">Staff Notes: </span>
                    {guestPreferences.generalNotes}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Check-in eligibility */}
        {!canCheckIn && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-medium text-amber-800">Check-In Not Yet Available</h3>
                <p className="mt-1 text-sm text-amber-700">
                  Online check-in opens 24 hours before your arrival date. Please check back on {formatDate(new Date(checkInDate.getTime() - 24 * 60 * 60 * 1000))}.
                </p>
              </div>
            </div>
          </div>
        )}

        {canCheckIn && (
          <form onSubmit={handleSubmit}>
            {/* Form Fields */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <h2 className="font-semibold text-gray-900 mb-4">Pre-Arrival Information</h2>
              <p className="text-sm text-gray-500 mb-6">
                Please provide the following information to speed up your check-in process.
              </p>

              <div className="space-y-5">
                {defaultFormFields.map(field => (
                  <div key={field.id}>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {field.label}
                      {field.required && <span className="text-red-500 ml-1">*</span>}
                    </label>

                    {field.type === 'textarea' ? (
                      <textarea
                        value={formData[field.name] || ''}
                        onChange={(e) => handleInputChange(field.name, e.target.value)}
                        placeholder={field.placeholder}
                        rows={3}
                        className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                          errors[field.name]
                            ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                            : 'border-gray-300 focus:border-[#06251c] focus:ring-[#06251c]'
                        }`}
                      />
                    ) : field.type === 'time' ? (
                      <input
                        type="time"
                        value={formData[field.name] || ''}
                        onChange={(e) => handleInputChange(field.name, e.target.value)}
                        className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                          errors[field.name]
                            ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                            : 'border-gray-300 focus:border-[#06251c] focus:ring-[#06251c]'
                        }`}
                      />
                    ) : (
                      <input
                        type="text"
                        value={formData[field.name] || ''}
                        onChange={(e) => handleInputChange(field.name, e.target.value)}
                        placeholder={field.placeholder}
                        className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                          errors[field.name]
                            ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                            : 'border-gray-300 focus:border-[#06251c] focus:ring-[#06251c]'
                        }`}
                      />
                    )}

                    {errors[field.name] && (
                      <p className="mt-1 text-sm text-red-600">{errors[field.name]}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Terms and Conditions */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <h2 className="font-semibold text-gray-900 mb-4">Terms & Conditions</h2>

              <div className="bg-gray-50 rounded-lg p-4 mb-4 text-sm text-gray-700 whitespace-pre-wrap max-h-48 overflow-y-auto">
                {defaultTerms}
              </div>

              <label className={`flex items-start gap-3 cursor-pointer ${errors.terms ? 'text-red-600' : ''}`}>
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => {
                    setTermsAccepted(e.target.checked);
                    if (errors.terms && e.target.checked) {
                      setErrors(prev => {
                        const newErrors = { ...prev };
                        delete newErrors.terms;
                        return newErrors;
                      });
                    }
                  }}
                  className={`mt-1 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c] ${
                    errors.terms ? 'border-red-500' : ''
                  }`}
                />
                <span className="text-sm">
                  I have read and agree to the terms and conditions above
                </span>
              </label>
              {errors.terms && (
                <p className="mt-2 text-sm text-red-600">{errors.terms}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl py-3 font-semibold text-white transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              style={{ backgroundColor: config.primaryColor }}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CheckCircle className="h-5 w-5" />
                  Complete Check-In
                </>
              )}
            </button>
          </form>
        )}

        {/* Help Section */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>
            Questions? Contact us at{' '}
            <a href={`mailto:${config.email}`} className="font-medium" style={{ color: config.primaryColor }}>
              {config.email}
            </a>
          </p>
        </div>
      </main>
    </div>
  );
}
