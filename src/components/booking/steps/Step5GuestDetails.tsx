'use client';

import { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, MessageSquare, AlertCircle, Lock, Eye, EyeOff, UserPlus, Dog, Plus, Trash2, PawPrint, FileCheck, Car, Truck, HeartPulse, Edit2 } from 'lucide-react';
import { OrganizationConfig } from '@/lib/data/mock-organizations';
import { BookingState, BookingPet, BookingVehicle, BookingEmergencyContact } from '../BookingWizard';
import { getGuestSession, getGuestByEmail } from '@/lib/data/guest-accounts-store';
import { getPetSettings, getGuestPetProfile, calculatePetFee } from '@/lib/data/pet-store';
import { getVehicleSettings, getGuestVehicleProfile, getVehicleTypeDisplayName, vehicleTypeRequiresLength } from '@/lib/data/vehicle-store';
import { getEmergencyContactSettings, getGuestEmergencyProfile, RELATIONSHIP_OPTIONS } from '@/lib/data/emergency-contact-store';

interface Step5GuestDetailsProps {
  config: OrganizationConfig;
  bookingState: BookingState;
  updateBookingState: (updates: Partial<BookingState>) => void;
  errors: Record<string, string>;
  slug: string;
  onCreateAccountChange?: (create: boolean, password: string) => void;
  createAccount?: boolean;
  accountPassword?: string;
}

export function Step5GuestDetails({
  config,
  bookingState,
  updateBookingState,
  errors,
  slug,
  onCreateAccountChange,
  createAccount = false,
  accountPassword = '',
}: Step5GuestDetailsProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localCreateAccount, setLocalCreateAccount] = useState(createAccount);
  const [localPassword, setLocalPassword] = useState(accountPassword);
  const [isReturningGuest, setIsReturningGuest] = useState(false);

  // Check if user is logged in as guest
  useEffect(() => {
    const session = getGuestSession(slug);
    if (session && !bookingState.guestEmail) {
      // Pre-fill from session
      updateBookingState({
        guestFirstName: session.firstName,
        guestLastName: session.lastName,
        guestEmail: session.email,
        guestPhone: session.phone,
        guestAddress: session.address,
      });
      setIsReturningGuest(true);
    }
  }, [slug, bookingState.guestEmail, updateBookingState]);

  // Check for existing account when email changes
  useEffect(() => {
    if (bookingState.guestEmail && bookingState.guestEmail.includes('@')) {
      const existingAccount = getGuestByEmail(bookingState.guestEmail, slug);
      if (existingAccount) {
        setIsReturningGuest(true);
        // Pre-fill if not already filled
        if (!bookingState.guestFirstName) {
          updateBookingState({
            guestFirstName: existingAccount.firstName,
            guestLastName: existingAccount.lastName,
            guestPhone: existingAccount.phone,
            guestAddress: existingAccount.address,
          });
        }
      } else {
        setIsReturningGuest(false);
      }
    }
  }, [bookingState.guestEmail, slug, bookingState.guestFirstName, updateBookingState]);

  const handleCreateAccountChange = (checked: boolean) => {
    setLocalCreateAccount(checked);
    if (!checked) {
      setLocalPassword('');
      setConfirmPassword('');
    }
    onCreateAccountChange?.(checked, checked ? localPassword : '');
  };

  const handlePasswordChange = (password: string) => {
    setLocalPassword(password);
    onCreateAccountChange?.(localCreateAccount, password);
  };

  // Password strength indicator
  const getPasswordStrength = (password: string): { level: string; color: string; width: string } => {
    if (password.length === 0) return { level: '', color: '', width: '0%' };
    if (password.length < 6) return { level: 'Weak', color: 'bg-red-500', width: '25%' };
    if (password.length < 8) return { level: 'Fair', color: 'bg-yellow-500', width: '50%' };
    if (password.length < 12 && /[A-Z]/.test(password) && /[0-9]/.test(password)) {
      return { level: 'Good', color: 'bg-blue-500', width: '75%' };
    }
    if (password.length >= 12 && /[A-Z]/.test(password) && /[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password)) {
      return { level: 'Strong', color: 'bg-green-500', width: '100%' };
    }
    return { level: 'Good', color: 'bg-blue-500', width: '75%' };
  };

  const passwordStrength = getPasswordStrength(localPassword);
  const passwordsMatch = localPassword === confirmPassword;

  return (
    <div>
      <h2 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">
        Your Information
      </h2>
      <p className="mt-2 text-gray-600">
        Please provide your contact details for this reservation.
      </p>

      {/* Returning Guest Notice */}
      {isReturningGuest && (
        <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-4">
          <div className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-green-600" />
            <p className="text-sm font-medium text-green-800">
              Welcome back! We've pre-filled your details from your account.
            </p>
          </div>
        </div>
      )}

      {/* Name Fields */}
      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">
            First Name <span className="text-red-500">*</span>
          </label>
          <div className="relative mt-1">
            <User className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden="true" />
            <input
              type="text"
              id="firstName"
              name="firstName"
              value={bookingState.guestFirstName}
              onChange={(e) => updateBookingState({ guestFirstName: e.target.value })}
              placeholder="John"
              autoComplete="given-name"
              className={`block w-full rounded-lg border py-3 pl-12 pr-4 shadow-sm transition-colors focus:outline-none focus:ring-2 ${
                errors.guestFirstName
                  ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                  : 'border-gray-300 focus:border-[var(--org-primary)] focus:ring-[var(--org-primary)]/20'
              }`}
              aria-invalid={errors.guestFirstName ? 'true' : 'false'}
              aria-describedby={errors.guestFirstName ? 'firstName-error' : undefined}
              aria-required="true"
            />
            {errors.guestFirstName && (
              <div id="firstName-error" className="mt-2 flex items-center gap-1 text-sm text-red-600" role="alert">
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                {errors.guestFirstName}
              </div>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">
            Last Name <span className="text-red-500">*</span>
          </label>
          <div className="relative mt-1">
            <User className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden="true" />
            <input
              type="text"
              id="lastName"
              name="lastName"
              value={bookingState.guestLastName}
              onChange={(e) => updateBookingState({ guestLastName: e.target.value })}
              placeholder="Smith"
              autoComplete="family-name"
              className={`block w-full rounded-lg border py-3 pl-12 pr-4 shadow-sm transition-colors focus:outline-none focus:ring-2 ${
                errors.guestLastName
                  ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                  : 'border-gray-300 focus:border-[var(--org-primary)] focus:ring-[var(--org-primary)]/20'
              }`}
              aria-invalid={errors.guestLastName ? 'true' : 'false'}
              aria-describedby={errors.guestLastName ? 'lastName-error' : undefined}
              aria-required="true"
            />
            {errors.guestLastName && (
              <div id="lastName-error" className="mt-2 flex items-center gap-1 text-sm text-red-600" role="alert">
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                {errors.guestLastName}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Email Field */}
      <div className="mt-6">
        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
          Email Address <span className="text-red-500">*</span>
        </label>
        <div className="relative mt-1">
          <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden="true" />
          <input
            type="email"
            id="email"
            name="email"
            value={bookingState.guestEmail}
            onChange={(e) => updateBookingState({ guestEmail: e.target.value })}
            placeholder="john.smith@example.com"
            autoComplete="email"
            className={`block w-full rounded-lg border py-3 pl-12 pr-4 shadow-sm transition-colors focus:outline-none focus:ring-2 ${
              errors.guestEmail
                ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                : 'border-gray-300 focus:border-[var(--org-primary)] focus:ring-[var(--org-primary)]/20'
            }`}
            aria-invalid={errors.guestEmail ? 'true' : 'false'}
            aria-describedby={errors.guestEmail ? 'email-error email-hint' : 'email-hint'}
            aria-required="true"
          />
          {errors.guestEmail && (
            <div id="email-error" className="mt-2 flex items-center gap-1 text-sm text-red-600" role="alert">
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
              {errors.guestEmail}
            </div>
          )}
        </div>
        <p id="email-hint" className="mt-1 text-sm text-gray-500">
          We'll send your booking confirmation to this email.
        </p>
      </div>

      {/* Phone Field */}
      <div className="mt-6">
        <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
          Phone Number <span className="text-red-500">*</span>
        </label>
        <div className="relative mt-1">
          <Phone className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden="true" />
          <input
            type="tel"
            id="phone"
            name="phone"
            value={bookingState.guestPhone}
            onChange={(e) => updateBookingState({ guestPhone: e.target.value })}
            placeholder="(555) 123-4567"
            autoComplete="tel"
            className={`block w-full rounded-lg border py-3 pl-12 pr-4 shadow-sm transition-colors focus:outline-none focus:ring-2 ${
              errors.guestPhone
                ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                : 'border-gray-300 focus:border-[var(--org-primary)] focus:ring-[var(--org-primary)]/20'
            }`}
            aria-invalid={errors.guestPhone ? 'true' : 'false'}
            aria-describedby={errors.guestPhone ? 'phone-error phone-hint' : 'phone-hint'}
            aria-required="true"
          />
          {errors.guestPhone && (
            <div id="phone-error" className="mt-2 flex items-center gap-1 text-sm text-red-600" role="alert">
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
              {errors.guestPhone}
            </div>
          )}
        </div>
        <p id="phone-hint" className="mt-1 text-sm text-gray-500">
          We may contact you regarding your booking.
        </p>
      </div>

      {/* Address Field */}
      <div className="mt-6">
        <label htmlFor="address" className="block text-sm font-medium text-gray-700">
          Address
        </label>
        <div className="relative mt-1">
          <MapPin className="absolute left-4 top-3 h-5 w-5 text-gray-400" aria-hidden="true" />
          <textarea
            id="address"
            name="address"
            rows={2}
            value={bookingState.guestAddress}
            onChange={(e) => updateBookingState({ guestAddress: e.target.value })}
            placeholder="123 Main St, City, State 12345"
            autoComplete="street-address"
            className={`block w-full rounded-lg border py-3 pl-12 pr-4 shadow-sm transition-colors focus:outline-none focus:ring-2 ${
              errors.guestAddress
                ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                : 'border-gray-300 focus:border-[var(--org-primary)] focus:ring-[var(--org-primary)]/20'
            }`}
            aria-invalid={errors.guestAddress ? 'true' : 'false'}
            aria-describedby={errors.guestAddress ? 'address-error' : undefined}
          />
          {errors.guestAddress && (
            <div id="address-error" className="mt-2 flex items-center gap-1 text-sm text-red-600" role="alert">
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
              {errors.guestAddress}
            </div>
          )}
        </div>
      </div>

      {/* Notes Field */}
      <div className="mt-6">
        <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
          Special Requests or Notes
        </label>
        <div className="relative mt-1">
          <MessageSquare className="absolute left-4 top-3 h-5 w-5 text-gray-400" aria-hidden="true" />
          <textarea
            id="notes"
            name="notes"
            rows={3}
            value={bookingState.guestNotes}
            onChange={(e) => updateBookingState({ guestNotes: e.target.value })}
            placeholder="Any special requests or information we should know about..."
            aria-describedby="notes-hint"
            className="block w-full rounded-lg border border-gray-300 py-3 pl-12 pr-4 shadow-sm transition-colors focus:border-[var(--org-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--org-primary)]/20"
          />
        </div>
        <p id="notes-hint" className="mt-1 text-sm text-gray-500">
          Optional: Let us know if you have any special requests.
        </p>
      </div>

      {/* Pet Information Section */}
      <PetSection
        bookingState={bookingState}
        updateBookingState={updateBookingState}
        errors={errors}
        slug={slug}
      />

      {/* Vehicle Information Section */}
      <VehicleSection
        bookingState={bookingState}
        updateBookingState={updateBookingState}
        errors={errors}
        slug={slug}
      />

      {/* Emergency Contact Section */}
      <EmergencyContactSection
        bookingState={bookingState}
        updateBookingState={updateBookingState}
        errors={errors}
        slug={slug}
      />

      {/* Create Account Section - Only show if not already a returning guest */}
      {!isReturningGuest && (
        <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              id="createAccount"
              checked={localCreateAccount}
              onChange={(e) => handleCreateAccountChange(e.target.checked)}
              className="mt-1 h-5 w-5 rounded border-gray-300 text-[var(--org-primary)] focus:ring-[var(--org-primary)]"
            />
            <div className="flex-1">
              <label htmlFor="createAccount" className="block text-sm font-medium text-gray-900 cursor-pointer">
                Create an account for faster bookings
              </label>
              <p className="mt-1 text-sm text-gray-500">
                Save your details for quick rebooking and view your booking history.
              </p>
            </div>
          </div>

          {/* Password Fields - Show when create account is checked */}
          {localCreateAccount && (
            <div className="mt-6 space-y-4 border-t border-gray-200 pt-6">
              <div>
                <label htmlFor="accountPassword" className="block text-sm font-medium text-gray-700">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative mt-1">
                  <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden="true" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="accountPassword"
                    value={localPassword}
                    onChange={(e) => handlePasswordChange(e.target.value)}
                    placeholder="Create a password"
                    autoComplete="new-password"
                    className={`block w-full rounded-lg border py-3 pl-12 pr-12 shadow-sm transition-colors focus:outline-none focus:ring-2 ${
                      errors.accountPassword
                        ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                        : 'border-gray-300 focus:border-[var(--org-primary)] focus:ring-[var(--org-primary)]/20'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>

                {/* Password strength indicator */}
                {localPassword && (
                  <div className="mt-2">
                    <div className="h-1 w-full rounded-full bg-gray-200">
                      <div
                        className={`h-full rounded-full transition-all ${passwordStrength.color}`}
                        style={{ width: passwordStrength.width }}
                      />
                    </div>
                    <p className={`mt-1 text-xs ${
                      passwordStrength.level === 'Strong' ? 'text-green-600' :
                      passwordStrength.level === 'Good' ? 'text-blue-600' :
                      passwordStrength.level === 'Fair' ? 'text-yellow-600' :
                      'text-red-600'
                    }`}>
                      Password strength: {passwordStrength.level}
                    </p>
                  </div>
                )}

                {errors.accountPassword && (
                  <div className="mt-2 flex items-center gap-1 text-sm text-red-600" role="alert">
                    <AlertCircle className="h-4 w-4" />
                    {errors.accountPassword}
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <div className="relative mt-1">
                  <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden="true" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="confirmPassword"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    autoComplete="new-password"
                    className={`block w-full rounded-lg border py-3 pl-12 pr-4 shadow-sm transition-colors focus:outline-none focus:ring-2 ${
                      confirmPassword && !passwordsMatch
                        ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                        : 'border-gray-300 focus:border-[var(--org-primary)] focus:ring-[var(--org-primary)]/20'
                    }`}
                  />
                </div>
                {confirmPassword && !passwordsMatch && (
                  <div className="mt-2 flex items-center gap-1 text-sm text-red-600">
                    <AlertCircle className="h-4 w-4" />
                    Passwords do not match
                  </div>
                )}
                {confirmPassword && passwordsMatch && (
                  <div className="mt-2 flex items-center gap-1 text-sm text-green-600">
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Passwords match
                  </div>
                )}
              </div>

              <p className="text-xs text-gray-500">
                Password must be at least 6 characters. For better security, use a mix of letters, numbers, and symbols.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Booking Summary */}
      <div className="mt-8 rounded-xl border border-gray-200 bg-gray-50 p-4">
        <h3 className="font-medium text-gray-900">Booking Summary</h3>
        <div className="mt-3 space-y-2 text-sm text-gray-600">
          <p>
            <span className="font-medium">Check-in:</span>{' '}
            {bookingState.checkInDate ? formatDate(bookingState.checkInDate) : 'Not selected'}
          </p>
          <p>
            <span className="font-medium">Check-out:</span>{' '}
            {bookingState.checkOutDate ? formatDate(bookingState.checkOutDate) : 'Not selected'}
          </p>
          <p>
            <span className="font-medium">{config.labels.guestPlural}:</span>{' '}
            {bookingState.adults} adult{bookingState.adults !== 1 ? 's' : ''}
            {bookingState.children > 0 && `, ${bookingState.children} child${bookingState.children !== 1 ? 'ren' : ''}`}
          </p>
        </div>
      </div>

      {/* Privacy Notice */}
      <div className="mt-6 rounded-lg border border-blue-100 bg-blue-50 p-4">
        <p className="text-sm text-blue-800">
          <span className="font-medium">Privacy:</span> Your information is secure and will only be used to
          process your reservation and send booking-related communications.
        </p>
      </div>
    </div>
  );
}

// Pet Section Component
interface PetSectionProps {
  bookingState: BookingState;
  updateBookingState: (updates: Partial<BookingState>) => void;
  errors: Record<string, string>;
  slug: string;
}

function PetSection({ bookingState, updateBookingState, errors, slug }: PetSectionProps) {
  const petSettings = getPetSettings(slug);
  const [showPetForm, setShowPetForm] = useState(false);
  const [editingPetIndex, setEditingPetIndex] = useState<number | null>(null);
  const [petForm, setPetForm] = useState<Partial<BookingPet>>({
    type: 'dog',
    breed: '',
    name: '',
    weight: 0,
    weightUnit: 'lbs',
    vaccinationVerified: false,
    notes: '',
  });

  // Load saved pets from guest profile when email changes
  useEffect(() => {
    if (bookingState.guestEmail && bookingState.guestEmail.includes('@') && bookingState.pets.length === 0) {
      const profile = getGuestPetProfile(bookingState.guestEmail, slug);
      if (profile && profile.pets.length > 0) {
        updateBookingState({
          hasPets: true,
          pets: profile.pets.map(p => ({
            ...p,
            id: `pet-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          })),
        });
      }
    }
  }, [bookingState.guestEmail, slug, bookingState.pets.length, updateBookingState]);

  // Don't show section if pets are disabled
  if (!petSettings || !petSettings.petsEnabled) {
    return null;
  }

  const numberOfNights = bookingState.checkInDate && bookingState.checkOutDate
    ? Math.ceil((new Date(bookingState.checkOutDate).getTime() - new Date(bookingState.checkInDate).getTime()) / (1000 * 60 * 60 * 24))
    : 1;

  const petFee = calculatePetFee(slug, bookingState.pets.length, numberOfNights);

  const handleAddPet = () => {
    if (!petForm.name || !petForm.breed || !petForm.weight) return;

    const newPet: BookingPet = {
      id: `pet-${Date.now()}`,
      type: petForm.type as 'dog' | 'cat' | 'bird' | 'other',
      breed: petForm.breed || '',
      name: petForm.name || '',
      weight: petForm.weight || 0,
      weightUnit: petForm.weightUnit as 'lbs' | 'kg',
      vaccinationVerified: petForm.vaccinationVerified || false,
      notes: petForm.notes,
    };

    if (editingPetIndex !== null) {
      // Update existing pet
      const updatedPets = [...bookingState.pets];
      updatedPets[editingPetIndex] = newPet;
      updateBookingState({ pets: updatedPets });
      setEditingPetIndex(null);
    } else {
      // Add new pet
      updateBookingState({
        hasPets: true,
        pets: [...bookingState.pets, newPet],
      });
    }

    // Reset form
    setPetForm({
      type: 'dog',
      breed: '',
      name: '',
      weight: 0,
      weightUnit: 'lbs',
      vaccinationVerified: false,
      notes: '',
    });
    setShowPetForm(false);
  };

  const handleEditPet = (index: number) => {
    const pet = bookingState.pets[index];
    if (pet) {
      setPetForm(pet);
      setEditingPetIndex(index);
      setShowPetForm(true);
    }
  };

  const handleRemovePet = (index: number) => {
    const updatedPets = bookingState.pets.filter((_, i) => i !== index);
    updateBookingState({
      hasPets: updatedPets.length > 0,
      pets: updatedPets,
    });
  };

  const canAddMorePets = bookingState.pets.length < petSettings.maxPetsAllowed;

  return (
    <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100">
          <Dog className="h-5 w-5 text-amber-700" />
        </div>
        <div>
          <h3 className="font-medium text-gray-900">Bringing Pets?</h3>
          <p className="text-sm text-gray-600">
            We're pet-friendly! Let us know about your furry friends.
          </p>
        </div>
      </div>

      {/* Toggle for bringing pets */}
      <div className="flex items-center gap-3 mb-4">
        <input
          type="checkbox"
          id="hasPets"
          checked={bookingState.hasPets}
          onChange={(e) => {
            updateBookingState({ hasPets: e.target.checked });
            if (!e.target.checked) {
              updateBookingState({ pets: [] });
            }
          }}
          className="h-5 w-5 rounded border-gray-300 text-amber-600 focus:ring-amber-500"
        />
        <label htmlFor="hasPets" className="text-sm font-medium text-gray-700 cursor-pointer">
          Yes, I'm bringing pets
        </label>
      </div>

      {bookingState.hasPets && (
        <>
          {/* Pet Policy */}
          {petSettings.petPolicyText && (
            <div className="mb-4 rounded-lg bg-white p-4 border border-amber-100">
              <h4 className="text-sm font-medium text-gray-900 mb-2 flex items-center gap-2">
                <PawPrint className="h-4 w-4 text-amber-600" />
                Pet Policy
              </h4>
              <p className="text-xs text-gray-600 whitespace-pre-line">{petSettings.petPolicyText}</p>
            </div>
          )}

          {/* Pet Fee Display */}
          <div className="mb-4 flex items-center justify-between rounded-lg bg-white p-3 border border-amber-100">
            <span className="text-sm text-gray-700">
              Pet fee ({petSettings.petFeeType.replace(/_/g, ' ')})
            </span>
            <span className="font-medium text-gray-900">
              ${petFee.toFixed(2)}
              {bookingState.pets.length > 0 && ` for ${bookingState.pets.length} pet${bookingState.pets.length > 1 ? 's' : ''}`}
            </span>
          </div>

          {/* Added Pets List */}
          {bookingState.pets.length > 0 && (
            <div className="mb-4 space-y-2">
              <h4 className="text-sm font-medium text-gray-900">Your Pets</h4>
              {bookingState.pets.map((pet, index) => (
                <div
                  key={pet.id}
                  className="flex items-center justify-between rounded-lg bg-white p-3 border border-gray-200"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100">
                      <Dog className="h-4 w-4 text-amber-700" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{pet.name}</p>
                      <p className="text-xs text-gray-500">
                        {pet.breed} • {pet.weight} {pet.weightUnit}
                        {pet.vaccinationVerified && (
                          <span className="ml-2 inline-flex items-center text-green-600">
                            <FileCheck className="h-3 w-3 mr-0.5" />
                            Vaccinated
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleEditPet(index)}
                      className="text-gray-400 hover:text-gray-600 p-1"
                      aria-label={`Edit ${pet.name}`}
                    >
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemovePet(index)}
                      className="text-red-400 hover:text-red-600 p-1"
                      aria-label={`Remove ${pet.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add Pet Form */}
          {showPetForm ? (
            <div className="rounded-lg bg-white p-4 border border-gray-200">
              <h4 className="text-sm font-medium text-gray-900 mb-4">
                {editingPetIndex !== null ? 'Edit Pet' : 'Add Pet'}
              </h4>

              <div className="grid gap-4 sm:grid-cols-2">
                {/* Pet Name */}
                <div>
                  <label htmlFor="petName" className="block text-sm font-medium text-gray-700 mb-1">
                    Pet Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="petName"
                    value={petForm.name || ''}
                    onChange={(e) => setPetForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Buddy"
                    className="block w-full rounded-lg border border-gray-300 py-2 px-3 text-sm focus:border-amber-500 focus:ring-amber-500"
                  />
                </div>

                {/* Pet Type */}
                <div>
                  <label htmlFor="petType" className="block text-sm font-medium text-gray-700 mb-1">
                    Pet Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="petType"
                    value={petForm.type || 'dog'}
                    onChange={(e) => setPetForm(prev => ({ ...prev, type: e.target.value as BookingPet['type'] }))}
                    className="block w-full rounded-lg border border-gray-300 py-2 px-3 text-sm focus:border-amber-500 focus:ring-amber-500"
                  >
                    {petSettings.allowedPetTypes.includes('dog') && <option value="dog">Dog</option>}
                    {petSettings.allowedPetTypes.includes('cat') && <option value="cat">Cat</option>}
                    {petSettings.allowedPetTypes.includes('bird') && <option value="bird">Bird</option>}
                    {petSettings.allowedPetTypes.includes('other') && <option value="other">Other</option>}
                  </select>
                </div>

                {/* Breed */}
                <div>
                  <label htmlFor="petBreed" className="block text-sm font-medium text-gray-700 mb-1">
                    Breed <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="petBreed"
                    value={petForm.breed || ''}
                    onChange={(e) => setPetForm(prev => ({ ...prev, breed: e.target.value }))}
                    placeholder="Golden Retriever"
                    className="block w-full rounded-lg border border-gray-300 py-2 px-3 text-sm focus:border-amber-500 focus:ring-amber-500"
                  />
                  {petSettings.restrictedBreeds.length > 0 && (
                    <p className="mt-1 text-xs text-amber-600">
                      Note: Some breeds require additional approval
                    </p>
                  )}
                </div>

                {/* Weight */}
                <div>
                  <label htmlFor="petWeight" className="block text-sm font-medium text-gray-700 mb-1">
                    Weight <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      id="petWeight"
                      value={petForm.weight || ''}
                      onChange={(e) => setPetForm(prev => ({ ...prev, weight: parseFloat(e.target.value) || 0 }))}
                      placeholder="50"
                      min="1"
                      className="block w-full rounded-lg border border-gray-300 py-2 px-3 text-sm focus:border-amber-500 focus:ring-amber-500"
                    />
                    <select
                      value={petForm.weightUnit || 'lbs'}
                      onChange={(e) => setPetForm(prev => ({ ...prev, weightUnit: e.target.value as 'lbs' | 'kg' }))}
                      className="rounded-lg border border-gray-300 py-2 px-3 text-sm focus:border-amber-500 focus:ring-amber-500"
                    >
                      <option value="lbs">lbs</option>
                      <option value="kg">kg</option>
                    </select>
                  </div>
                  {petSettings.maxPetWeight && (
                    <p className="mt-1 text-xs text-gray-500">
                      Max weight: {petSettings.maxPetWeight} lbs
                    </p>
                  )}
                </div>

                {/* Vaccination Verified */}
                <div className="sm:col-span-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={petForm.vaccinationVerified || false}
                      onChange={(e) => setPetForm(prev => ({ ...prev, vaccinationVerified: e.target.checked }))}
                      className="h-4 w-4 rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                    />
                    <span className="text-sm text-gray-700">
                      My pet's vaccinations are current
                      {petSettings.requireVaccination && <span className="text-red-500 ml-1">*</span>}
                    </span>
                  </label>
                  {petSettings.requireVaccination && (
                    <p className="mt-1 text-xs text-amber-600 ml-6">
                      Vaccination records may be requested at check-in
                    </p>
                  )}
                </div>

                {/* Notes */}
                <div className="sm:col-span-2">
                  <label htmlFor="petNotes" className="block text-sm font-medium text-gray-700 mb-1">
                    Additional Notes
                  </label>
                  <textarea
                    id="petNotes"
                    value={petForm.notes || ''}
                    onChange={(e) => setPetForm(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder="Any special needs or behaviors we should know about..."
                    rows={2}
                    className="block w-full rounded-lg border border-gray-300 py-2 px-3 text-sm focus:border-amber-500 focus:ring-amber-500"
                  />
                </div>
              </div>

              {/* Form Actions */}
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowPetForm(false);
                    setEditingPetIndex(null);
                    setPetForm({
                      type: 'dog',
                      breed: '',
                      name: '',
                      weight: 0,
                      weightUnit: 'lbs',
                      vaccinationVerified: false,
                      notes: '',
                    });
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddPet}
                  disabled={!petForm.name || !petForm.breed || !petForm.weight}
                  className="px-4 py-2 text-sm font-medium text-white bg-amber-600 rounded-lg hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {editingPetIndex !== null ? 'Update Pet' : 'Add Pet'}
                </button>
              </div>
            </div>
          ) : (
            canAddMorePets && (
              <button
                type="button"
                onClick={() => setShowPetForm(true)}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg border-2 border-dashed border-amber-300 text-amber-700 hover:bg-amber-100 transition-colors"
              >
                <Plus className="h-5 w-5" />
                Add a Pet
              </button>
            )
          )}

          {!canAddMorePets && bookingState.pets.length > 0 && (
            <p className="text-sm text-amber-700 text-center mt-2">
              Maximum of {petSettings.maxPetsAllowed} pets allowed per booking
            </p>
          )}

          {/* Validation Error */}
          {errors.pets && (
            <div className="mt-2 flex items-center gap-1 text-sm text-red-600">
              <AlertCircle className="h-4 w-4" />
              {errors.pets}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

// Vehicle Section Component
interface VehicleSectionProps {
  bookingState: BookingState;
  updateBookingState: (updates: Partial<BookingState>) => void;
  errors: Record<string, string>;
  slug: string;
}

function VehicleSection({ bookingState, updateBookingState, errors, slug }: VehicleSectionProps) {
  const vehicleSettings = getVehicleSettings(slug);
  const [showVehicleForm, setShowVehicleForm] = useState(false);
  const [editingVehicleIndex, setEditingVehicleIndex] = useState<number | null>(null);
  const [vehicleForm, setVehicleForm] = useState<Partial<BookingVehicle>>({
    type: 'car',
    make: '',
    model: '',
    year: undefined,
    color: '',
    licensePlate: '',
    licensePlateState: '',
    length: undefined,
    notes: '',
  });

  // Load saved vehicles from guest profile when email changes
  useEffect(() => {
    if (bookingState.guestEmail && bookingState.guestEmail.includes('@') && bookingState.vehicles.length === 0) {
      const profile = getGuestVehicleProfile(bookingState.guestEmail, slug);
      if (profile && profile.vehicles.length > 0) {
        updateBookingState({
          hasVehicles: true,
          vehicles: profile.vehicles.map(v => ({
            ...v,
            id: `vehicle-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          })),
        });
      }
    }
  }, [bookingState.guestEmail, slug, bookingState.vehicles.length, updateBookingState]);

  // Don't show section if vehicle tracking is disabled
  if (!vehicleSettings || !vehicleSettings.vehicleTrackingEnabled) {
    return null;
  }

  const handleAddVehicle = () => {
    if (!vehicleForm.licensePlate) return;

    const newVehicle: BookingVehicle = {
      id: `vehicle-${Date.now()}`,
      type: vehicleForm.type as BookingVehicle['type'],
      make: vehicleForm.make || '',
      model: vehicleForm.model || '',
      year: vehicleForm.year,
      color: vehicleForm.color,
      licensePlate: vehicleForm.licensePlate || '',
      licensePlateState: vehicleForm.licensePlateState,
      length: vehicleForm.length,
      notes: vehicleForm.notes,
    };

    if (editingVehicleIndex !== null) {
      // Update existing vehicle
      const updatedVehicles = [...bookingState.vehicles];
      updatedVehicles[editingVehicleIndex] = newVehicle;
      updateBookingState({ vehicles: updatedVehicles });
      setEditingVehicleIndex(null);
    } else {
      // Add new vehicle
      updateBookingState({
        hasVehicles: true,
        vehicles: [...bookingState.vehicles, newVehicle],
      });
    }

    // Reset form
    setVehicleForm({
      type: 'car',
      make: '',
      model: '',
      year: undefined,
      color: '',
      licensePlate: '',
      licensePlateState: '',
      length: undefined,
      notes: '',
    });
    setShowVehicleForm(false);
  };

  const handleEditVehicle = (index: number) => {
    const vehicle = bookingState.vehicles[index];
    if (vehicle) {
      setVehicleForm(vehicle);
      setEditingVehicleIndex(index);
      setShowVehicleForm(true);
    }
  };

  const handleRemoveVehicle = (index: number) => {
    const updatedVehicles = bookingState.vehicles.filter((_, i) => i !== index);
    updateBookingState({
      hasVehicles: updatedVehicles.length > 0,
      vehicles: updatedVehicles,
    });
  };

  const canAddMoreVehicles = bookingState.vehicles.length < vehicleSettings.maxVehiclesAllowed;
  const showLengthField = vehicleTypeRequiresLength(vehicleForm.type as BookingVehicle['type']);

  return (
    <div className="mt-8 rounded-xl border border-blue-200 bg-blue-50 p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
          <Car className="h-5 w-5 text-blue-700" />
        </div>
        <div>
          <h3 className="font-medium text-gray-900">Vehicle Information</h3>
          <p className="text-sm text-gray-600">
            Register your vehicles for your stay.
          </p>
        </div>
      </div>

      {/* Toggle for adding vehicles */}
      <div className="flex items-center gap-3 mb-4">
        <input
          type="checkbox"
          id="hasVehicles"
          checked={bookingState.hasVehicles}
          onChange={(e) => {
            updateBookingState({ hasVehicles: e.target.checked });
            if (!e.target.checked) {
              updateBookingState({ vehicles: [] });
            }
          }}
          className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
        />
        <label htmlFor="hasVehicles" className="text-sm font-medium text-gray-700 cursor-pointer">
          Yes, I'm bringing vehicles
        </label>
      </div>

      {bookingState.hasVehicles && (
        <>
          {/* Vehicle Policy */}
          {vehicleSettings.vehiclePolicyText && (
            <div className="mb-4 rounded-lg bg-white p-4 border border-blue-100">
              <h4 className="text-sm font-medium text-gray-900 mb-2 flex items-center gap-2">
                <Truck className="h-4 w-4 text-blue-600" />
                Vehicle Policy
              </h4>
              <p className="text-xs text-gray-600 whitespace-pre-line">{vehicleSettings.vehiclePolicyText}</p>
            </div>
          )}

          {/* Added Vehicles List */}
          {bookingState.vehicles.length > 0 && (
            <div className="mb-4 space-y-2">
              <h4 className="text-sm font-medium text-gray-900">Your Vehicles</h4>
              {bookingState.vehicles.map((vehicle, index) => (
                <div
                  key={vehicle.id}
                  className="flex items-center justify-between rounded-lg bg-white p-3 border border-gray-200"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100">
                      <Car className="h-4 w-4 text-blue-700" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {vehicle.year && `${vehicle.year} `}{vehicle.make} {vehicle.model}
                      </p>
                      <p className="text-xs text-gray-500">
                        {getVehicleTypeDisplayName(vehicle.type)} • {vehicle.licensePlate}
                        {vehicle.licensePlateState && ` (${vehicle.licensePlateState})`}
                        {vehicle.length && ` • ${vehicle.length} ft`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleEditVehicle(index)}
                      className="text-gray-400 hover:text-gray-600 p-1"
                      aria-label={`Edit ${vehicle.make} ${vehicle.model}`}
                    >
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveVehicle(index)}
                      className="text-red-400 hover:text-red-600 p-1"
                      aria-label={`Remove ${vehicle.make} ${vehicle.model}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add Vehicle Form */}
          {showVehicleForm ? (
            <div className="rounded-lg bg-white p-4 border border-gray-200">
              <h4 className="text-sm font-medium text-gray-900 mb-4">
                {editingVehicleIndex !== null ? 'Edit Vehicle' : 'Add Vehicle'}
              </h4>

              <div className="grid gap-4 sm:grid-cols-2">
                {/* Vehicle Type */}
                <div>
                  <label htmlFor="vehicleType" className="block text-sm font-medium text-gray-700 mb-1">
                    Vehicle Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="vehicleType"
                    value={vehicleForm.type || 'car'}
                    onChange={(e) => setVehicleForm(prev => ({ ...prev, type: e.target.value as BookingVehicle['type'] }))}
                    className="block w-full rounded-lg border border-gray-300 py-2 px-3 text-sm focus:border-blue-500 focus:ring-blue-500"
                  >
                    <option value="car">Car</option>
                    <option value="truck">Truck</option>
                    <option value="suv">SUV</option>
                    <option value="rv">RV</option>
                    <option value="motorhome">Motorhome</option>
                    <option value="trailer">Trailer</option>
                    {vehicleSettings.boatTrackingEnabled && <option value="boat">Boat</option>}
                    <option value="motorcycle">Motorcycle</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                {/* Make */}
                <div>
                  <label htmlFor="vehicleMake" className="block text-sm font-medium text-gray-700 mb-1">
                    Make {vehicleSettings.requireMakeModel && <span className="text-red-500">*</span>}
                  </label>
                  <input
                    type="text"
                    id="vehicleMake"
                    value={vehicleForm.make || ''}
                    onChange={(e) => setVehicleForm(prev => ({ ...prev, make: e.target.value }))}
                    placeholder="Ford, Toyota, etc."
                    className="block w-full rounded-lg border border-gray-300 py-2 px-3 text-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>

                {/* Model */}
                <div>
                  <label htmlFor="vehicleModel" className="block text-sm font-medium text-gray-700 mb-1">
                    Model {vehicleSettings.requireMakeModel && <span className="text-red-500">*</span>}
                  </label>
                  <input
                    type="text"
                    id="vehicleModel"
                    value={vehicleForm.model || ''}
                    onChange={(e) => setVehicleForm(prev => ({ ...prev, model: e.target.value }))}
                    placeholder="F-150, Camry, etc."
                    className="block w-full rounded-lg border border-gray-300 py-2 px-3 text-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>

                {/* Year */}
                <div>
                  <label htmlFor="vehicleYear" className="block text-sm font-medium text-gray-700 mb-1">
                    Year
                  </label>
                  <input
                    type="number"
                    id="vehicleYear"
                    value={vehicleForm.year || ''}
                    onChange={(e) => setVehicleForm(prev => ({ ...prev, year: e.target.value ? parseInt(e.target.value) : undefined }))}
                    placeholder="2024"
                    min="1900"
                    max={new Date().getFullYear() + 1}
                    className="block w-full rounded-lg border border-gray-300 py-2 px-3 text-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>

                {/* License Plate */}
                <div>
                  <label htmlFor="vehiclePlate" className="block text-sm font-medium text-gray-700 mb-1">
                    License Plate {vehicleSettings.requireLicensePlate && <span className="text-red-500">*</span>}
                  </label>
                  <input
                    type="text"
                    id="vehiclePlate"
                    value={vehicleForm.licensePlate || ''}
                    onChange={(e) => setVehicleForm(prev => ({ ...prev, licensePlate: e.target.value.toUpperCase() }))}
                    placeholder="ABC-1234"
                    className="block w-full rounded-lg border border-gray-300 py-2 px-3 text-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>

                {/* State/Province */}
                <div>
                  <label htmlFor="vehicleState" className="block text-sm font-medium text-gray-700 mb-1">
                    State/Province
                  </label>
                  <input
                    type="text"
                    id="vehicleState"
                    value={vehicleForm.licensePlateState || ''}
                    onChange={(e) => setVehicleForm(prev => ({ ...prev, licensePlateState: e.target.value.toUpperCase() }))}
                    placeholder="CA"
                    maxLength={3}
                    className="block w-full rounded-lg border border-gray-300 py-2 px-3 text-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>

                {/* Color */}
                <div>
                  <label htmlFor="vehicleColor" className="block text-sm font-medium text-gray-700 mb-1">
                    Color
                  </label>
                  <input
                    type="text"
                    id="vehicleColor"
                    value={vehicleForm.color || ''}
                    onChange={(e) => setVehicleForm(prev => ({ ...prev, color: e.target.value }))}
                    placeholder="Blue"
                    className="block w-full rounded-lg border border-gray-300 py-2 px-3 text-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>

                {/* Length (for RV/Trailer/Boat) */}
                {showLengthField && (
                  <div>
                    <label htmlFor="vehicleLength" className="block text-sm font-medium text-gray-700 mb-1">
                      Length (feet) {vehicleSettings.requireRvLength && <span className="text-red-500">*</span>}
                    </label>
                    <input
                      type="number"
                      id="vehicleLength"
                      value={vehicleForm.length || ''}
                      onChange={(e) => setVehicleForm(prev => ({ ...prev, length: e.target.value ? parseInt(e.target.value) : undefined }))}
                      placeholder="32"
                      min="1"
                      max="100"
                      className="block w-full rounded-lg border border-gray-300 py-2 px-3 text-sm focus:border-blue-500 focus:ring-blue-500"
                    />
                    {vehicleSettings.maxRvLength && vehicleForm.type !== 'boat' && (
                      <p className="mt-1 text-xs text-gray-500">Max length: {vehicleSettings.maxRvLength} ft</p>
                    )}
                    {vehicleSettings.maxBoatLength && vehicleForm.type === 'boat' && (
                      <p className="mt-1 text-xs text-gray-500">Max length: {vehicleSettings.maxBoatLength} ft</p>
                    )}
                  </div>
                )}

                {/* Notes */}
                <div className="sm:col-span-2">
                  <label htmlFor="vehicleNotes" className="block text-sm font-medium text-gray-700 mb-1">
                    Additional Notes
                  </label>
                  <textarea
                    id="vehicleNotes"
                    value={vehicleForm.notes || ''}
                    onChange={(e) => setVehicleForm(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder="Special requirements, towing a trailer, etc."
                    rows={2}
                    className="block w-full rounded-lg border border-gray-300 py-2 px-3 text-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Form Actions */}
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowVehicleForm(false);
                    setEditingVehicleIndex(null);
                    setVehicleForm({
                      type: 'car',
                      make: '',
                      model: '',
                      year: undefined,
                      color: '',
                      licensePlate: '',
                      licensePlateState: '',
                      length: undefined,
                      notes: '',
                    });
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddVehicle}
                  disabled={!vehicleForm.licensePlate || (vehicleSettings.requireMakeModel && (!vehicleForm.make || !vehicleForm.model))}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {editingVehicleIndex !== null ? 'Update Vehicle' : 'Add Vehicle'}
                </button>
              </div>
            </div>
          ) : (
            canAddMoreVehicles && (
              <button
                type="button"
                onClick={() => setShowVehicleForm(true)}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg border-2 border-dashed border-blue-300 text-blue-700 hover:bg-blue-100 transition-colors"
              >
                <Plus className="h-5 w-5" />
                Add a Vehicle
              </button>
            )
          )}

          {!canAddMoreVehicles && bookingState.vehicles.length > 0 && (
            <p className="text-sm text-blue-700 text-center mt-2">
              Maximum of {vehicleSettings.maxVehiclesAllowed} vehicles allowed per booking
            </p>
          )}

          {/* Validation Error */}
          {errors.vehicles && (
            <div className="mt-2 flex items-center gap-1 text-sm text-red-600">
              <AlertCircle className="h-4 w-4" />
              {errors.vehicles}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// Emergency Contact Section Component
interface EmergencyContactSectionProps {
  bookingState: BookingState;
  updateBookingState: (updates: Partial<BookingState>) => void;
  errors: Record<string, string>;
  slug: string;
}

function EmergencyContactSection({ bookingState, updateBookingState, errors, slug }: EmergencyContactSectionProps) {
  const [emergencySettings, setEmergencySettings] = useState<{
    emergencyContactEnabled: boolean;
    emergencyContactRequired: boolean;
    minContacts: number;
    maxContacts: number;
    requireRelationship: boolean;
    requireAlternatePhone: boolean;
    requireEmail: boolean;
    emergencyPolicyText: string;
  } | null>(null);
  const [showContactForm, setShowContactForm] = useState(false);
  const [editingContactIndex, setEditingContactIndex] = useState<number | null>(null);
  const [contactForm, setContactForm] = useState<Omit<BookingEmergencyContact, 'id'>>({
    name: '',
    relationship: '',
    phone: '',
    alternatePhone: '',
    email: '',
    notes: '',
  });

  // Load emergency settings
  useEffect(() => {
    const settings = getEmergencyContactSettings(slug);
    if (settings) {
      setEmergencySettings(settings);
    }
  }, [slug]);

  // Load saved contacts from guest profile when email changes
  useEffect(() => {
    if (bookingState.guestEmail && bookingState.guestEmail.includes('@') && emergencySettings?.emergencyContactEnabled) {
      const profile = getGuestEmergencyProfile(bookingState.guestEmail, slug);
      if (profile && profile.contacts.length > 0 && bookingState.emergencyContacts.length === 0) {
        updateBookingState({
          hasEmergencyContacts: true,
          emergencyContacts: profile.contacts.map(c => ({
            id: c.id || `ec-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            name: c.name,
            relationship: c.relationship,
            phone: c.phone,
            alternatePhone: c.alternatePhone,
            email: c.email,
            notes: c.notes,
          })),
        });
      }
    }
  }, [bookingState.guestEmail, slug, emergencySettings?.emergencyContactEnabled, bookingState.emergencyContacts.length, updateBookingState]);

  if (!emergencySettings?.emergencyContactEnabled) {
    return null;
  }

  const handleToggleEmergencyContacts = () => {
    if (bookingState.hasEmergencyContacts) {
      updateBookingState({
        hasEmergencyContacts: false,
        emergencyContacts: [],
      });
    } else {
      updateBookingState({ hasEmergencyContacts: true });
    }
  };

  const handleAddContact = () => {
    if (!contactForm.name || !contactForm.phone) return;

    const newContact: BookingEmergencyContact = {
      id: `ec-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: contactForm.name,
      relationship: contactForm.relationship,
      phone: contactForm.phone,
      alternatePhone: contactForm.alternatePhone || undefined,
      email: contactForm.email || undefined,
      notes: contactForm.notes || undefined,
    };

    if (editingContactIndex !== null) {
      // Update existing contact
      const updatedContacts = [...bookingState.emergencyContacts];
      updatedContacts[editingContactIndex] = { ...newContact, id: bookingState.emergencyContacts[editingContactIndex]?.id || newContact.id };
      updateBookingState({ emergencyContacts: updatedContacts });
    } else {
      // Add new contact
      updateBookingState({
        emergencyContacts: [...bookingState.emergencyContacts, newContact],
      });
    }

    // Reset form
    setContactForm({
      name: '',
      relationship: '',
      phone: '',
      alternatePhone: '',
      email: '',
      notes: '',
    });
    setShowContactForm(false);
    setEditingContactIndex(null);
  };

  const handleEditContact = (index: number) => {
    const contact = bookingState.emergencyContacts[index];
    if (contact) {
      setContactForm({
        name: contact.name,
        relationship: contact.relationship,
        phone: contact.phone,
        alternatePhone: contact.alternatePhone || '',
        email: contact.email || '',
        notes: contact.notes || '',
      });
      setEditingContactIndex(index);
      setShowContactForm(true);
    }
  };

  const handleRemoveContact = (index: number) => {
    const updatedContacts = bookingState.emergencyContacts.filter((_, i) => i !== index);
    updateBookingState({
      emergencyContacts: updatedContacts,
      hasEmergencyContacts: updatedContacts.length > 0,
    });
  };

  const canAddMoreContacts = bookingState.emergencyContacts.length < emergencySettings.maxContacts;
  const isRequired = emergencySettings.emergencyContactRequired;

  return (
    <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
            <HeartPulse className="h-5 w-5 text-red-600" />
          </div>
          <div>
            <h3 className="font-medium text-gray-900">
              Emergency Contact{' '}
              {isRequired && <span className="text-red-500">*</span>}
            </h3>
            <p className="text-sm text-gray-500">
              {isRequired
                ? 'Required for your safety during your stay'
                : 'Optional: Add emergency contacts for your stay'}
            </p>
          </div>
        </div>
        {!isRequired && (
          <button
            type="button"
            onClick={handleToggleEmergencyContacts}
            className={`relative h-6 w-11 rounded-full transition-colors ${
              bookingState.hasEmergencyContacts ? 'bg-red-600' : 'bg-gray-300'
            }`}
            aria-label={bookingState.hasEmergencyContacts ? 'Remove emergency contacts' : 'Add emergency contacts'}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
                bookingState.hasEmergencyContacts ? 'translate-x-5' : 'translate-x-0.5'
              }`}
            />
          </button>
        )}
      </div>

      {(bookingState.hasEmergencyContacts || isRequired) && (
        <>
          {/* Policy Text */}
          {emergencySettings.emergencyPolicyText && (
            <div className="mt-4 rounded-lg bg-red-50 border border-red-200 p-3">
              <div className="text-sm text-red-800 whitespace-pre-line">
                {emergencySettings.emergencyPolicyText}
              </div>
            </div>
          )}

          {/* Existing Contacts List */}
          {bookingState.emergencyContacts.length > 0 && (
            <div className="mt-4 space-y-3">
              {bookingState.emergencyContacts.map((contact, index) => (
                <div
                  key={contact.id}
                  className="flex items-start justify-between rounded-lg border border-gray-200 bg-gray-50 p-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
                      <User className="h-5 w-5 text-red-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{contact.name}</p>
                      <p className="text-sm text-gray-600">{contact.relationship}</p>
                      <p className="text-sm text-gray-600">{contact.phone}</p>
                      {contact.alternatePhone && (
                        <p className="text-sm text-gray-500">Alt: {contact.alternatePhone}</p>
                      )}
                      {contact.email && (
                        <p className="text-sm text-gray-500">{contact.email}</p>
                      )}
                      {contact.notes && (
                        <p className="text-xs text-gray-400 mt-1">{contact.notes}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleEditContact(index)}
                      className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                      aria-label="Edit contact"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveContact(index)}
                      className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                      aria-label="Remove contact"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add Contact Form */}
          {showContactForm ? (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4">
              <h4 className="font-medium text-gray-900 mb-4">
                {editingContactIndex !== null ? 'Edit Emergency Contact' : 'Add Emergency Contact'}
              </h4>

              <div className="space-y-4">
                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={contactForm.name}
                    onChange={(e) => setContactForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Jane Doe"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
                  />
                </div>

                {/* Relationship */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Relationship {emergencySettings.requireRelationship && <span className="text-red-500">*</span>}
                  </label>
                  <select
                    value={contactForm.relationship}
                    onChange={(e) => setContactForm(prev => ({ ...prev, relationship: e.target.value }))}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
                  >
                    <option value="">Select relationship...</option>
                    {RELATIONSHIP_OPTIONS.map((rel) => (
                      <option key={rel} value={rel}>{rel}</option>
                    ))}
                  </select>
                </div>

                {/* Phone */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={contactForm.phone}
                      onChange={(e) => setContactForm(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="(555) 123-4567"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Alternate Phone {emergencySettings.requireAlternatePhone && <span className="text-red-500">*</span>}
                    </label>
                    <input
                      type="tel"
                      value={contactForm.alternatePhone}
                      onChange={(e) => setContactForm(prev => ({ ...prev, alternatePhone: e.target.value }))}
                      placeholder="(555) 987-6543"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email {emergencySettings.requireEmail && <span className="text-red-500">*</span>}
                  </label>
                  <input
                    type="email"
                    value={contactForm.email}
                    onChange={(e) => setContactForm(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="jane.doe@example.com"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
                  />
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes
                  </label>
                  <input
                    type="text"
                    value={contactForm.notes}
                    onChange={(e) => setContactForm(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder="e.g., Best time to reach, special instructions..."
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
                  />
                </div>
              </div>

              {/* Form Actions */}
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowContactForm(false);
                    setEditingContactIndex(null);
                    setContactForm({
                      name: '',
                      relationship: '',
                      phone: '',
                      alternatePhone: '',
                      email: '',
                      notes: '',
                    });
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddContact}
                  disabled={!contactForm.name || !contactForm.phone || (emergencySettings.requireRelationship && !contactForm.relationship)}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {editingContactIndex !== null ? 'Update Contact' : 'Add Contact'}
                </button>
              </div>
            </div>
          ) : (
            canAddMoreContacts && (
              <button
                type="button"
                onClick={() => setShowContactForm(true)}
                className="w-full mt-4 flex items-center justify-center gap-2 py-3 px-4 rounded-lg border-2 border-dashed border-red-300 text-red-700 hover:bg-red-100 transition-colors"
              >
                <Plus className="h-5 w-5" />
                Add Emergency Contact
              </button>
            )
          )}

          {!canAddMoreContacts && bookingState.emergencyContacts.length > 0 && (
            <p className="text-sm text-red-700 text-center mt-2">
              Maximum of {emergencySettings.maxContacts} emergency contacts allowed
            </p>
          )}

          {/* Validation Error */}
          {errors.emergencyContacts && (
            <div className="mt-2 flex items-center gap-1 text-sm text-red-600">
              <AlertCircle className="h-4 w-4" />
              {errors.emergencyContacts}
            </div>
          )}
        </>
      )}
    </div>
  );
}
