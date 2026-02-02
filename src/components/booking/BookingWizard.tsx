'use client';

import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { ArrowLeft, ArrowRight, Calendar, Home, CheckCircle, Gift, User, CreditCard } from 'lucide-react';
import { OrganizationConfig } from '@/lib/data/organizations';
import type { ResourceType, Resource } from '@/lib/data/resources';
import { getStoredLabels } from '@/lib/context/org-settings';
import { TranslationsProvider } from '@/lib/context/translations';
import { LanguageSelector } from './LanguageSelector';
import { Step1Dates } from './steps/Step1Dates';
import { Step2ResourceType, mockResourceTypes } from './steps/Step2ResourceType';
import { Step3ResourceSelect, mockResources } from './steps/Step3ResourceSelect';
import { Step4Extras } from './steps/Step4Extras';
import { Step5GuestDetails } from './steps/Step5GuestDetails';
import { Step6Payment } from './steps/Step6Payment';
import { Step7Confirmation } from './steps/Step7Confirmation';
import { createGuestAccount, addGuestBooking, setGuestSession, getGuestByEmail } from '@/lib/data/guest-accounts-store';
import { getSourceFromUTM } from '@/lib/data/booking-sources-store';
import { validateStayDuration, validateArrivalDay, validateDepartureDay } from '@/lib/data/booking-rules-store';

// Session storage key for wizard state
const WIZARD_STATE_KEY = 'booking_wizard_state';

// Pet information type (imported from pet-store)
export interface BookingPet {
  id: string;
  type: 'dog' | 'cat' | 'bird' | 'other';
  breed: string;
  name: string;
  weight: number;
  weightUnit: 'lbs' | 'kg';
  vaccinationVerified: boolean;
  notes?: string;
}

// Vehicle information type
export interface BookingVehicle {
  id: string;
  type: 'car' | 'truck' | 'suv' | 'rv' | 'motorhome' | 'trailer' | 'boat' | 'motorcycle' | 'other';
  make: string;
  model: string;
  year?: number;
  color?: string;
  licensePlate: string;
  licensePlateState?: string;
  length?: number; // in feet
  height?: number; // in feet
  slideOuts?: number; // for RVs
  towedVehicle?: {
    type: string;
    make?: string;
    model?: string;
    licensePlate: string;
    length?: number;
  };
  notes?: string;
}

// Emergency contact information type
export interface BookingEmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  alternatePhone?: string;
  email?: string;
  notes?: string;
}

export interface BookingState {
  // Step 1: Dates
  checkInDate: string;
  checkOutDate: string;
  adults: number;
  children: number;
  // Step 2: Resource Type
  resourceTypeId: string | null;
  resourceTypeAttributes: Record<string, unknown>;
  // Step 3: Resource Selection
  resourceId: string | null;
  anyAvailable: boolean;
  // Group booking - multiple resources
  isGroupBooking: boolean;
  selectedResourceIds: string[];
  // Step 4: Extras
  extras: Array<{ id: string; quantity: number }>;
  // Step 5: Guest Details
  guestFirstName: string;
  guestLastName: string;
  guestEmail: string;
  guestPhone: string;
  guestAddress: string;
  guestNotes: string;
  // Pet Information
  hasPets: boolean;
  pets: BookingPet[];
  // Vehicle Information
  hasVehicles: boolean;
  vehicles: BookingVehicle[];
  // Emergency Contact Information
  hasEmergencyContacts: boolean;
  emergencyContacts: BookingEmergencyContact[];
  // Booking Source (captured from UTM parameters)
  bookingSource: string;
  utmMedium?: string;
  utmCampaign?: string;
}

const initialBookingState: BookingState = {
  checkInDate: '',
  checkOutDate: '',
  adults: 2,
  children: 0,
  resourceTypeId: null,
  resourceTypeAttributes: {},
  resourceId: null,
  anyAvailable: false,
  isGroupBooking: false,
  selectedResourceIds: [],
  extras: [],
  guestFirstName: '',
  guestLastName: '',
  guestEmail: '',
  guestPhone: '',
  guestAddress: '',
  guestNotes: '',
  hasPets: false,
  pets: [],
  hasVehicles: false,
  vehicles: [],
  hasEmergencyContacts: false,
  emergencyContacts: [],
  bookingSource: 'direct',
  utmMedium: undefined,
  utmCampaign: undefined,
};

const WIZARD_STEPS = [
  { id: 'dates', label: 'Dates', icon: Calendar },
  { id: 'resource', label: 'Resource', icon: Home },
  { id: 'select', label: 'Select', icon: CheckCircle },
  { id: 'extras', label: 'Extras', icon: Gift },
  { id: 'details', label: 'Details', icon: User },
  { id: 'payment', label: 'Payment', icon: CreditCard },
  { id: 'confirm', label: 'Confirm', icon: CheckCircle },
];

interface BookingWizardProps {
  config: OrganizationConfig;
  slug: string;
  resourceTypes?: ResourceType[];
  resources?: Resource[];
}

// Generate a confirmation number
function generateConfirmationNumber(): string {
  const year = new Date().getFullYear();
  const random = Math.floor(Math.random() * 900000) + 100000;
  return `BK-${year}-${random}`;
}

// Helper functions for session storage
function saveWizardState(state: BookingState, slug: string) {
  if (typeof window !== 'undefined') {
    sessionStorage.setItem(`${WIZARD_STATE_KEY}_${slug}`, JSON.stringify(state));
  }
}

function loadWizardState(slug: string): BookingState | null {
  if (typeof window !== 'undefined') {
    const saved = sessionStorage.getItem(`${WIZARD_STATE_KEY}_${slug}`);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return null;
      }
    }
  }
  return null;
}

function clearWizardState(slug: string) {
  if (typeof window !== 'undefined') {
    sessionStorage.removeItem(`${WIZARD_STATE_KEY}_${slug}`);
  }
}

export function BookingWizard({ config, slug, resourceTypes, resources }: BookingWizardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isInitialMount = useRef(true);
  const isNavigating = useRef(false);

  // Get step from URL or default to 0
  const stepParam = searchParams.get('step');
  const urlStep = stepParam ? Math.max(0, Math.min(parseInt(stepParam, 10) - 1, WIZARD_STEPS.length - 1)) : 0;

  const [currentStep, setCurrentStep] = useState(urlStep);
  const [bookingState, setBookingState] = useState<BookingState>(() => {
    // Try to load from session storage first
    const saved = loadWizardState(slug);
    return saved || initialBookingState;
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [storedLabels, setStoredLabels] = useState<typeof config.labels | null>(null);

  // Capture UTM parameters on initial mount for booking source tracking
  useEffect(() => {
    const utmSource = searchParams.get('utm_source');
    const utmMedium = searchParams.get('utm_medium');
    const utmCampaign = searchParams.get('utm_campaign');

    // Only set if we haven't already captured source (don't overwrite)
    if (utmSource || !bookingState.bookingSource || bookingState.bookingSource === 'direct') {
      const source = getSourceFromUTM(utmSource, utmMedium);
      setBookingState(prev => ({
        ...prev,
        bookingSource: source,
        utmMedium: utmMedium || undefined,
        utmCampaign: utmCampaign || undefined,
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run on mount

  // Sync URL step to state on mount and when URL changes (browser back/forward)
  useEffect(() => {
    if (!isNavigating.current) {
      setCurrentStep(urlStep);
    }
  }, [urlStep]);

  // Update URL when step changes (but not on initial mount)
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      // On mount, ensure URL reflects current step
      if (!stepParam) {
        const params = new URLSearchParams(searchParams.toString());
        params.set('step', '1');
        router.replace(`${pathname}?${params.toString()}`, { scroll: false });
      }
      return;
    }

    // When step changes programmatically, update URL
    const newStep = currentStep + 1;
    const currentUrlStep = stepParam ? parseInt(stepParam, 10) : 1;

    if (newStep !== currentUrlStep) {
      isNavigating.current = true;
      const params = new URLSearchParams(searchParams.toString());
      params.set('step', newStep.toString());
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
      // Reset navigation flag after a short delay
      setTimeout(() => {
        isNavigating.current = false;
      }, 100);
    }
  }, [currentStep, pathname, router, searchParams, stepParam]);

  // Save wizard state to session storage whenever it changes
  useEffect(() => {
    saveWizardState(bookingState, slug);
  }, [bookingState, slug]);

  // Load stored labels from localStorage (admin settings override)
  useEffect(() => {
    const labels = getStoredLabels();
    if (labels) {
      setStoredLabels({
        resourceSingular: labels.resourceSingular,
        resourcePlural: labels.resourcePlural,
        bookingSingular: labels.bookingLabel,
        bookingPlural: labels.bookingLabel + 's',
        guestSingular: labels.guestSingular,
        guestPlural: labels.guestPlural,
        checkInLabel: labels.checkInLabel,
        checkOutLabel: labels.checkOutLabel,
      });
    }
  }, []);

  // Merge config with stored labels (stored labels take precedence)
  const effectiveConfig = useMemo(() => {
    if (!storedLabels) return config;
    return {
      ...config,
      labels: {
        ...config.labels,
        ...storedLabels,
      },
    };
  }, [config, storedLabels]);
  const [confirmationNumber, setConfirmationNumber] = useState<string>('');
  const [createAccount, setCreateAccount] = useState(false);
  const [accountPassword, setAccountPassword] = useState('');

  // Handle create account change
  const handleCreateAccountChange = useCallback((create: boolean, password: string) => {
    setCreateAccount(create);
    setAccountPassword(password);
  }, []);

  const updateBookingState = useCallback((updates: Partial<BookingState>) => {
    setBookingState((prev) => ({ ...prev, ...updates }));
    // Clear errors for updated fields
    const updatedKeys = Object.keys(updates);
    setErrors((prev) => {
      const newErrors = { ...prev };
      updatedKeys.forEach((key) => {
        delete newErrors[key];
        // If resourceTypeAttributes was updated, also clear attr_* errors
        if (key === 'resourceTypeAttributes' && updates.resourceTypeAttributes) {
          Object.keys(updates.resourceTypeAttributes).forEach((attrKey) => {
            delete newErrors[`attr_${attrKey}`];
          });
        }
      });
      return newErrors;
    });
  }, []);

  const validateStep = useCallback((step: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 0) {
      // Validate Step 1: Dates
      if (!bookingState.checkInDate) {
        newErrors.checkInDate = `Please select a ${effectiveConfig.labels.checkInLabel.toLowerCase()} date`;
      }
      if (!bookingState.checkOutDate) {
        newErrors.checkOutDate = `Please select a ${effectiveConfig.labels.checkOutLabel.toLowerCase()} date`;
      }
      if (bookingState.checkInDate && bookingState.checkOutDate) {
        const checkIn = new Date(bookingState.checkInDate);
        const checkOut = new Date(bookingState.checkOutDate);
        if (checkOut <= checkIn) {
          newErrors.checkOutDate = `${effectiveConfig.labels.checkOutLabel} must be after ${effectiveConfig.labels.checkInLabel.toLowerCase()}`;
        } else {
          // Validate arrival day restrictions
          const arrivalValidation = validateArrivalDay(
            slug,
            new Date(bookingState.checkInDate + 'T00:00:00'),
            bookingState.resourceTypeId || undefined
          );
          if (!arrivalValidation.valid && arrivalValidation.error) {
            newErrors.checkInDate = arrivalValidation.error;
          }

          // Validate departure day restrictions
          const departureValidation = validateDepartureDay(
            slug,
            new Date(bookingState.checkOutDate + 'T00:00:00'),
            bookingState.resourceTypeId || undefined
          );
          if (!departureValidation.valid && departureValidation.error) {
            newErrors.checkOutDate = departureValidation.error;
          }

          // Validate stay duration against booking rules (only if no day errors)
          if (!newErrors.checkInDate && !newErrors.checkOutDate) {
            const stayValidation = validateStayDuration(
              slug,
              new Date(bookingState.checkInDate + 'T00:00:00'),
              new Date(bookingState.checkOutDate + 'T00:00:00'),
              bookingState.resourceTypeId || undefined
            );
            if (!stayValidation.valid && stayValidation.error) {
              newErrors.checkOutDate = stayValidation.error;
            }
          }
        }
      }
      if (bookingState.adults < 1) {
        newErrors.adults = 'At least 1 adult is required';
      }
    }

    if (step === 1) {
      // Validate Step 2: Resource Type
      if (!bookingState.resourceTypeId) {
        newErrors.resourceTypeId = 'Please select a resource type';
      } else {
        // Validate dynamic fields from booking_field_schema
        const selectedType = mockResourceTypes.find((t) => t.id === bookingState.resourceTypeId);
        if (selectedType?.bookingFieldSchema) {
          for (const field of selectedType.bookingFieldSchema) {
            if (field.required) {
              const value = bookingState.resourceTypeAttributes[field.name];
              if (value === undefined || value === '' || value === null) {
                newErrors[`attr_${field.name}`] = `${field.label} is required`;
              } else if (field.type === 'number') {
                const numValue = Number(value);
                if (field.min !== undefined && numValue < field.min) {
                  newErrors[`attr_${field.name}`] = `${field.label} must be at least ${field.min}`;
                }
                if (field.max !== undefined && numValue > field.max) {
                  newErrors[`attr_${field.name}`] = `${field.label} must be no more than ${field.max}`;
                }
              }
            }
          }
        }
      }
    }

    if (step === 2) {
      // Validate Step 3: Resource Selection
      if (bookingState.isGroupBooking) {
        // Group booking mode - require at least one resource selected
        if (!bookingState.selectedResourceIds || bookingState.selectedResourceIds.length === 0) {
          newErrors.resourceId = `Please select at least one ${effectiveConfig.labels.resourceSingular.toLowerCase()} for your group`;
        }
      } else {
        // Single selection mode
        if (!bookingState.resourceId && !bookingState.anyAvailable) {
          newErrors.resourceId = `Please select a ${effectiveConfig.labels.resourceSingular.toLowerCase()} or choose "Any Available"`;
        }
      }
    }

    // Step 3 (Extras) - no validation required, extras are optional

    if (step === 4) {
      // Validate Step 5: Guest Details
      if (!bookingState.guestFirstName.trim()) {
        newErrors.guestFirstName = 'First name is required';
      }
      if (!bookingState.guestLastName.trim()) {
        newErrors.guestLastName = 'Last name is required';
      }
      if (!bookingState.guestEmail.trim()) {
        newErrors.guestEmail = 'Email address is required';
      } else if (!isValidEmail(bookingState.guestEmail)) {
        newErrors.guestEmail = 'Please enter a valid email address';
      }
      if (!bookingState.guestPhone.trim()) {
        newErrors.guestPhone = 'Phone number is required';
      }
      // Validate account password if creating account
      if (createAccount) {
        if (!accountPassword || accountPassword.length < 6) {
          newErrors.accountPassword = 'Password must be at least 6 characters';
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [bookingState, effectiveConfig.labels, createAccount, accountPassword]);

  // Email validation helper
  function isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  const goToNextStep = useCallback(() => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, WIZARD_STEPS.length - 1));
      window.scrollTo(0, 0);
    }
  }, [currentStep, validateStep]);

  const goToPreviousStep = useCallback(() => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
    window.scrollTo(0, 0);
  }, []);

  // Handle payment completion - generate confirmation number and move to confirmation step
  const handlePaymentComplete = useCallback((shouldCreateAccount?: boolean, password?: string) => {
    const newConfirmationNumber = generateConfirmationNumber();
    setConfirmationNumber(newConfirmationNumber);

    // Create guest account if requested
    if (shouldCreateAccount && password) {
      try {
        // Check if account already exists
        const existingAccount = getGuestByEmail(bookingState.guestEmail, slug);
        if (!existingAccount) {
          const newAccount = createGuestAccount({
            email: bookingState.guestEmail,
            passwordHash: password,
            firstName: bookingState.guestFirstName,
            lastName: bookingState.guestLastName,
            phone: bookingState.guestPhone,
            address: bookingState.guestAddress,
            organizationSlug: slug,
          });
          // Set session so they're logged in
          setGuestSession(newAccount, slug);
        }
      } catch (error) {
        console.error('Failed to create guest account:', error);
      }
    }

    // Add booking to guest's history
    const selectedType = mockResourceTypes.find(t => t.id === bookingState.resourceTypeId);
    const selectedResource = bookingState.resourceId
      ? mockResources.find(r => r.id === bookingState.resourceId)
      : null;

    try {
      addGuestBooking({
        confirmationNumber: newConfirmationNumber,
        resourceName: selectedResource?.name || 'Any Available',
        resourceType: selectedType?.name || '',
        checkInDate: bookingState.checkInDate,
        checkOutDate: bookingState.checkOutDate,
        totalAmount: 100, // Placeholder - would be calculated
        status: 'confirmed',
        guestEmail: bookingState.guestEmail,
        organizationSlug: slug,
        organizationName: config.name,
      });
    } catch (error) {
      console.error('Failed to add guest booking:', error);
    }

    // Clear wizard state on successful completion
    clearWizardState(slug);
    setCurrentStep(6); // Move to confirmation step
    window.scrollTo(0, 0);
  }, [slug, bookingState, config.name]);

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <Step1Dates
            config={effectiveConfig}
            bookingState={bookingState}
            updateBookingState={updateBookingState}
            errors={errors}
          />
        );
      case 1:
        return (
          <Step2ResourceType
            config={effectiveConfig}
            bookingState={bookingState}
            updateBookingState={updateBookingState}
            errors={errors}
            resourceTypes={resourceTypes}
          />
        );
      case 2:
        return (
          <Step3ResourceSelect
            config={effectiveConfig}
            bookingState={bookingState}
            updateBookingState={updateBookingState}
            errors={errors}
            resources={resources}
          />
        );
      case 3:
        return (
          <Step4Extras
            config={effectiveConfig}
            bookingState={bookingState}
            updateBookingState={updateBookingState}
            errors={errors}
          />
        );
      case 4:
        return (
          <Step5GuestDetails
            config={effectiveConfig}
            bookingState={bookingState}
            updateBookingState={updateBookingState}
            errors={errors}
            slug={slug}
            onCreateAccountChange={handleCreateAccountChange}
            createAccount={createAccount}
            accountPassword={accountPassword}
          />
        );
      case 5:
        return (
          <Step6Payment
            config={effectiveConfig}
            bookingState={bookingState}
            updateBookingState={updateBookingState}
            errors={errors}
            onPaymentComplete={handlePaymentComplete}
            createAccount={createAccount}
            accountPassword={accountPassword}
          />
        );
      case 6:
        return (
          <Step7Confirmation
            config={effectiveConfig}
            bookingState={bookingState}
            confirmationNumber={confirmationNumber}
            slug={slug}
          />
        );
      default:
        return (
          <div className="py-12 text-center">
            <p className="text-gray-500">Step {currentStep + 1} is coming soon...</p>
          </div>
        );
    }
  };

  return (
    <TranslationsProvider
      enabledLanguages={['en', 'es', 'fr']}
      defaultLanguage="en"
      autoDetect={true}
    >
      <div
        className="min-h-screen bg-gray-50 dark:bg-gray-900"
        style={{
          '--org-primary': config.primaryColor,
          '--org-accent': config.accentColor,
        } as React.CSSProperties}
      >
        {/* Header */}
        <header
        className="sticky top-0 z-50 shadow-sm"
        style={{ backgroundColor: config.primaryColor }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <a
            href={`/org/${slug}`}
            className="inline-flex items-center gap-2 text-white/80 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="hidden sm:inline">Back to {config.name}</span>
            <span className="sm:hidden">Back</span>
          </a>

          <h1 className="font-serif text-lg font-semibold text-white sm:text-xl">
            Book a {effectiveConfig.labels.resourceSingular}
          </h1>

          <div className="flex items-center gap-2">
            <LanguageSelector variant="light" />
          </div>
        </div>
      </header>

      {/* Progress Steps */}
      <div className="border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        <div className="mx-auto max-w-4xl px-4 py-4 sm:px-6 lg:px-8">
          <nav aria-label={`Booking wizard progress: Step ${currentStep + 1} of ${WIZARD_STEPS.length}`}>
            <ol className="flex items-center justify-between" role="list">
              {WIZARD_STEPS.map((step, index) => {
                const StepIcon = step.icon;
                const isActive = index === currentStep;
                const isCompleted = index < currentStep;

                return (
                  <li
                    key={step.id}
                    className="flex flex-col items-center"
                    aria-label={`${step.label}: ${isCompleted ? 'Completed' : isActive ? 'Current step' : 'Not yet started'}`}
                  >
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors ${
                        isActive
                          ? 'border-transparent text-white'
                          : isCompleted
                          ? 'border-transparent text-white'
                          : 'border-gray-400 dark:border-gray-500 text-gray-500 dark:text-gray-400'
                      }`}
                      style={{
                        backgroundColor: isActive || isCompleted ? config.primaryColor : undefined,
                        borderColor: isActive || isCompleted ? config.primaryColor : undefined,
                      }}
                      aria-current={isActive ? 'step' : undefined}
                    >
                      <StepIcon className="h-5 w-5" />
                    </div>
                    <span
                      className={`mt-2 hidden text-xs font-medium sm:block ${
                        isActive ? '' : 'text-gray-600 dark:text-gray-300'
                      }`}
                      style={{ color: isActive ? config.primaryColor : undefined }}
                    >
                      {step.label}
                    </span>
                  </li>
                );
              })}
            </ol>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-sm dark:shadow-gray-900/50 sm:p-8">
          {renderStepContent()}

          {/* Navigation Buttons - Hidden on confirmation step and payment step (has its own Pay button) */}
          {currentStep < 5 && (
            <div className="mt-10 flex justify-between border-t border-gray-100 dark:border-gray-700 pt-6">
              {currentStep > 0 ? (
                <button
                  type="button"
                  onClick={goToPreviousStep}
                  className="inline-flex items-center gap-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-6 py-3 text-base font-medium text-gray-700 dark:text-gray-200 shadow-sm transition-colors hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-500"
                >
                  <ArrowLeft className="h-5 w-5" />
                  Back
                </button>
              ) : (
                <div />
              )}

              <button
                type="button"
                onClick={goToNextStep}
                className="inline-flex items-center gap-2 rounded-xl px-8 py-3 text-base font-semibold text-white shadow-lg transition-all duration-200 hover:scale-105 hover:shadow-xl focus:outline-none focus:ring-4"
                style={{
                  backgroundColor: config.primaryColor,
                  '--tw-ring-color': `${config.primaryColor}30`,
                } as React.CSSProperties}
              >
                Continue
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          )}

          {/* Payment step - show back button only */}
          {currentStep === 5 && (
            <div className="mt-10 border-t border-gray-100 dark:border-gray-700 pt-6">
              <button
                type="button"
                onClick={goToPreviousStep}
                className="inline-flex items-center gap-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-6 py-3 text-base font-medium text-gray-700 dark:text-gray-200 shadow-sm transition-colors hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-500"
              >
                <ArrowLeft className="h-5 w-5" />
                Back to Guest Details
              </button>
            </div>
          )}
        </div>

        {/* Help Text */}
        <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
          Need help? Contact us at{' '}
          <a
            href={`mailto:${config.email}`}
            className="underline"
            style={{ color: config.primaryColor }}
          >
            {config.email}
          </a>
        </p>
      </main>

        {/* Footer */}
        <footer className="mt-auto border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 py-6">
          <div className="mx-auto max-w-7xl px-4 text-center text-sm text-gray-500 dark:text-gray-400 sm:px-6 lg:px-8">
            <p>&copy; {new Date().getFullYear()} {config.name}. Powered by OMS.</p>
          </div>
        </footer>
      </div>
    </TranslationsProvider>
  );
}
