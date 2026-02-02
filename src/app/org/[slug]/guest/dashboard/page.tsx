'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Calendar,
  MapPin,
  Clock,
  User,
  LogOut,
  Plus,
  ChevronRight,
  History,
  CalendarCheck,
  Shield,
  Download,
  Trash2,
  AlertTriangle,
  Bell,
  ListOrdered,
  Heart,
  Sliders,
  Edit2,
  Check,
} from 'lucide-react';
import { getOrganizationBySlug, OrganizationConfig } from '@/lib/data/mock-organizations';
import { getGuestSession, clearGuestSession, getBookingsForGuest, GuestBooking } from '@/lib/data/guest-accounts-store';
import { getWaitlistByGuestEmail, WaitlistEntry } from '@/lib/data/waitlist-store';
import {
  getGuestPreferences,
  getPreferencesSettings,
  updateGuestPreferences,
  PREFERENCE_CATEGORY_LABELS,
  type GuestPreferenceProfile,
  type PreferencesSettings,
  type GuestPreference,
} from '@/lib/data/guest-preferences-store';
import {
  getLoyaltyAccount,
  getLoyaltySettings,
  getTierById,
  type LoyaltyAccount,
  type LoyaltyProgramSettings,
  type LoyaltyTier,
} from '@/lib/data/loyalty-program-store';
import {
  getReferralSettings,
  getReferralCode,
  createReferralCode,
  getReferralsAsReferrer,
  getTotalAvailableCredit,
  type ReferralProgramSettings,
  type ReferralCode,
  type Referral,
} from '@/lib/data/referral-store';
import {
  getAccessCode,
  getAccessCodeSettings,
  formatCodeForDisplay,
  getAccessCodeStatus,
  getStatusColor,
  regenerateAccessCode,
  type AccessCode,
  type AccessCodeSettings,
} from '@/lib/data/access-code-store';
import {
  getActiveAmenities,
  getReservationsByBooking,
  getAmenitySettings,
  formatTimeDisplay,
  getAmenityTypeLabel,
  type Amenity,
  type AmenityReservation,
  type AmenitySettings as AmenitySettingsType,
} from '@/lib/data/amenity-store';
import Link from 'next/link';
import { Gift, Award, Crown, Star, TrendingUp, Users, Copy, Share2, CheckCircle, Key, RefreshCw, Waves } from 'lucide-react';

export default function GuestDashboardPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  const [config, setConfig] = useState<OrganizationConfig | null>(null);
  const [session, setSession] = useState<ReturnType<typeof getGuestSession>>(null);
  const [bookings, setBookings] = useState<GuestBooking[]>([]);
  const [waitlistEntries, setWaitlistEntries] = useState<WaitlistEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showDeletionModal, setShowDeletionModal] = useState(false);
  const [deletionRequested, setDeletionRequested] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [guestPreferences, setGuestPreferences] = useState<GuestPreferenceProfile | null>(null);
  const [preferencesSettings, setPreferencesSettingsState] = useState<PreferencesSettings | null>(null);
  const [isEditingPreferences, setIsEditingPreferences] = useState(false);
  const [editablePreferences, setEditablePreferences] = useState<Record<string, boolean>>({});
  const [savingPreferences, setSavingPreferences] = useState(false);
  const [loyaltyAccount, setLoyaltyAccount] = useState<LoyaltyAccount | null>(null);
  const [loyaltySettings, setLoyaltySettingsState] = useState<LoyaltyProgramSettings | null>(null);
  const [currentTier, setCurrentTier] = useState<LoyaltyTier | null>(null);
  const [referralSettings, setReferralSettingsState] = useState<ReferralProgramSettings | null>(null);
  const [referralCode, setReferralCodeState] = useState<ReferralCode | null>(null);
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [referralCredit, setReferralCredit] = useState<number>(0);
  const [copiedCode, setCopiedCode] = useState(false);
  const [accessCodes, setAccessCodes] = useState<Map<string, AccessCode>>(new Map());
  const [accessCodeSettings, setAccessCodeSettingsState] = useState<AccessCodeSettings | null>(null);
  const [copiedAccessCode, setCopiedAccessCode] = useState<string | null>(null);
  const [regeneratingCode, setRegeneratingCode] = useState<string | null>(null);
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [amenityReservations, setAmenityReservations] = useState<AmenityReservation[]>([]);
  const [amenitySettings, setAmenitySettingsState] = useState<AmenitySettingsType | null>(null);

  useEffect(() => {
    const org = getOrganizationBySlug(slug);
    if (org) {
      setConfig(org.config);
    }

    // Check if guest is logged in
    const guestSession = getGuestSession(slug);
    if (!guestSession) {
      router.replace(`/org/${slug}/guest/login`);
      return;
    }

    setSession(guestSession);

    // Get guest's bookings
    const guestBookings = getBookingsForGuest(guestSession.email, slug);
    setBookings(guestBookings);

    // Get guest's waitlist entries
    const guestWaitlist = getWaitlistByGuestEmail(guestSession.email, slug);
    setWaitlistEntries(guestWaitlist);

    // Get guest preferences
    const prefSettings = getPreferencesSettings(slug);
    setPreferencesSettingsState(prefSettings);
    if (prefSettings?.preferencesEnabled && prefSettings?.allowGuestPortalUpdate) {
      const preferences = getGuestPreferences(guestSession.email, slug);
      setGuestPreferences(preferences);
      // Initialize editable preferences from current preferences
      if (preferences) {
        const prefMap: Record<string, boolean> = {};
        preferences.preferences.forEach(p => {
          prefMap[p.optionId] = !!p.value;
        });
        setEditablePreferences(prefMap);
      }
    }

    // Get loyalty program data
    const loyaltySettingsData = getLoyaltySettings(slug);
    setLoyaltySettingsState(loyaltySettingsData);
    if (loyaltySettingsData?.enabled) {
      const account = getLoyaltyAccount(guestSession.email, slug);
      if (account) {
        setLoyaltyAccount(account);
        const tier = getTierById(slug, account.currentTierId);
        setCurrentTier(tier);
      }
    }

    // Get referral program data
    const referralSettingsData = getReferralSettings(slug);
    setReferralSettingsState(referralSettingsData);
    if (referralSettingsData?.enabled) {
      // Get or create referral code for this guest
      let code = getReferralCode(guestSession.email, slug);
      if (!code) {
        code = createReferralCode(guestSession.email, slug);
      }
      setReferralCodeState(code);

      // Get referral history
      const guestReferrals = getReferralsAsReferrer(guestSession.email, slug);
      setReferrals(guestReferrals);

      // Get available credit
      const credit = getTotalAvailableCredit(guestSession.email, slug);
      setReferralCredit(credit);
    }

    // Load access code settings and codes for bookings
    const accessSettings = getAccessCodeSettings(slug);
    setAccessCodeSettingsState(accessSettings);
    if (accessSettings?.enabled && accessSettings?.showInGuestPortal) {
      const codesMap = new Map<string, AccessCode>();
      guestBookings.forEach(booking => {
        const code = getAccessCode(booking.confirmationNumber);
        if (code) {
          codesMap.set(booking.confirmationNumber, code);
        }
      });
      setAccessCodes(codesMap);
    }

    // Load amenity data
    const amenitySettingsData = getAmenitySettings(slug);
    setAmenitySettingsState(amenitySettingsData);
    if (amenitySettingsData?.enabled && amenitySettingsData?.showInGuestPortal) {
      const activeAmenities = getActiveAmenities(slug);
      setAmenities(activeAmenities);

      // Get all amenity reservations for this guest's bookings
      const allReservations: AmenityReservation[] = [];
      guestBookings.forEach(booking => {
        const bookingReservations = getReservationsByBooking(booking.id);
        allReservations.push(...bookingReservations);
      });
      setAmenityReservations(allReservations);
    }

    setIsLoading(false);
  }, [slug, router]);

  const handleLogout = () => {
    clearGuestSession(slug);
    router.push(`/org/${slug}`);
  };

  const handleDownloadData = () => {
    if (!session) return;
    setIsDownloading(true);

    // Create a JSON export of all guest data
    const guestData = {
      exportDate: new Date().toISOString(),
      organization: config?.name,
      personalInfo: {
        firstName: session.firstName,
        lastName: session.lastName,
        email: session.email,
      },
      bookings: bookings.map(b => ({
        confirmationNumber: b.confirmationNumber,
        resourceName: b.resourceName,
        resourceType: b.resourceType,
        checkInDate: b.checkInDate,
        checkOutDate: b.checkOutDate,
        status: b.status,
        totalAmount: b.totalAmount,
        createdAt: b.createdAt,
      })),
      dataExportInfo: {
        purpose: 'GDPR Data Portability Request',
        format: 'JSON',
        generatedBy: 'OMS Guest Portal',
      }
    };

    // Create and download the file
    const blob = new Blob([JSON.stringify(guestData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `my-data-${slug}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setTimeout(() => setIsDownloading(false), 1000);
  };

  const handleStartEditPreferences = () => {
    // Initialize editable preferences from current preferences
    const prefMap: Record<string, boolean> = {};
    if (guestPreferences) {
      guestPreferences.preferences.forEach(p => {
        prefMap[p.optionId] = !!p.value;
      });
    }
    // Also add all available options that aren't selected
    if (preferencesSettings) {
      preferencesSettings.preferenceOptions.forEach(opt => {
        if (opt.isActive && !(opt.id in prefMap)) {
          prefMap[opt.id] = false;
        }
      });
    }
    setEditablePreferences(prefMap);
    setIsEditingPreferences(true);
  };

  const handleCancelEditPreferences = () => {
    setIsEditingPreferences(false);
  };

  const handleSavePreferences = () => {
    if (!session || !preferencesSettings) return;
    setSavingPreferences(true);

    const newPreferences: GuestPreference[] = Object.entries(editablePreferences)
      .filter(([, value]) => value)
      .map(([optionId]) => ({
        optionId,
        value: true,
        updatedAt: new Date().toISOString(),
      }));

    const updatedProfile = updateGuestPreferences(
      session.email,
      slug,
      newPreferences,
      guestPreferences?.generalNotes
    );
    setGuestPreferences(updatedProfile);
    setIsEditingPreferences(false);
    setSavingPreferences(false);
  };

  const togglePreference = (optionId: string) => {
    setEditablePreferences(prev => ({
      ...prev,
      [optionId]: !prev[optionId]
    }));
  };

  const handleRequestDeletion = () => {
    // In a real app, this would send a request to the backend
    setDeletionRequested(true);
    setShowDeletionModal(false);
    // Store in localStorage to persist the state
    if (session) {
      localStorage.setItem(`deletion-request-${slug}-${session.email}`, JSON.stringify({
        requestDate: new Date().toISOString(),
        status: 'pending',
      }));
    }
  };

  // Check if deletion was already requested
  useEffect(() => {
    if (session) {
      const stored = localStorage.getItem(`deletion-request-${slug}-${session.email}`);
      if (stored) {
        setDeletionRequested(true);
      }
    }
  }, [session, slug]);

  // Separate upcoming and past bookings
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingBookings = bookings.filter(b => {
    const checkIn = new Date(b.checkInDate);
    return checkIn >= today && b.status !== 'cancelled';
  }).sort((a, b) => new Date(a.checkInDate).getTime() - new Date(b.checkInDate).getTime());

  const pastBookings = bookings.filter(b => {
    const checkIn = new Date(b.checkInDate);
    return checkIn < today || b.status === 'cancelled';
  }).sort((a, b) => new Date(b.checkInDate).getTime() - new Date(a.checkInDate).getTime());

  if (isLoading || !config || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-gray-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  const formatDate = (dateStr: string): string => {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, { bg: string; text: string }> = {
      pending: { bg: 'bg-amber-100', text: 'text-amber-700' },
      confirmed: { bg: 'bg-green-100', text: 'text-green-700' },
      active: { bg: 'bg-blue-100', text: 'text-blue-700' },
      completed: { bg: 'bg-gray-100', text: 'text-gray-700' },
      cancelled: { bg: 'bg-red-100', text: 'text-red-700' },
    };
    const style = styles[status] ?? styles.pending;
    return (
      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${style?.bg ?? 'bg-gray-100'} ${style?.text ?? 'text-gray-700'}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  return (
    <div
      className="min-h-screen bg-gray-50"
      style={{
        '--org-primary': config.primaryColor,
        '--org-accent': config.accentColor,
      } as React.CSSProperties}
    >
      {/* Header */}
      <header
        className="shadow-sm"
        style={{ backgroundColor: config.primaryColor }}
      >
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20">
                <User className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-sm text-white/80">Welcome back,</p>
                <p className="font-semibold text-white">{session.firstName} {session.lastName}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-white/20"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Page Title */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">
              My Bookings
            </h1>
            <p className="mt-1 text-gray-600">
              View and manage your reservations at {config.name}
            </p>
          </div>
          <Link
            href={`/org/${slug}/book`}
            className="hidden sm:flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition-all hover:shadow-xl"
            style={{ backgroundColor: config.primaryColor }}
          >
            <Plus className="h-4 w-4" />
            New Booking
          </Link>
        </div>

        {/* Upcoming Bookings */}
        <section className="mt-8">
          <div className="flex items-center gap-2 mb-4">
            <CalendarCheck className="h-5 w-5 text-gray-400" />
            <h2 className="text-lg font-semibold text-gray-900">Upcoming Reservations</h2>
          </div>

          {upcomingBookings.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
              <Calendar className="mx-auto h-12 w-12 text-gray-400" />
              <p className="mt-4 font-medium text-gray-900">No upcoming bookings</p>
              <p className="mt-1 text-sm text-gray-600">
                Ready for your next adventure? Book a stay with us!
              </p>
              <Link
                href={`/org/${slug}/book`}
                className="mt-4 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
                style={{ backgroundColor: config.primaryColor }}
              >
                <Plus className="h-4 w-4" />
                Make a Reservation
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {upcomingBookings.map((booking) => (
                <Link
                  key={booking.id}
                  href={`/org/${slug}/booking/${booking.confirmationNumber}`}
                  className="block rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-all hover:shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-gray-900">{booking.resourceName}</h3>
                        {getStatusBadge(booking.status)}
                      </div>
                      <p className="mt-1 text-sm text-gray-600">{booking.resourceType}</p>
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-400" />
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Clock className="h-4 w-4 text-gray-400" />
                      <span>
                        <span className="font-medium">Check-in:</span> {formatDate(booking.checkInDate)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Clock className="h-4 w-4 text-gray-400" />
                      <span>
                        <span className="font-medium">Check-out:</span> {formatDate(booking.checkOutDate)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <span>{booking.organizationName}</span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
                    <span className="text-sm text-gray-500">
                      Confirmation: <span className="font-mono font-medium">{booking.confirmationNumber}</span>
                    </span>
                    <span className="font-semibold" style={{ color: config.primaryColor }}>
                      ${booking.totalAmount.toFixed(2)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Access Codes Section */}
        {accessCodeSettings?.enabled && accessCodeSettings?.showInGuestPortal && accessCodes.size > 0 && (
          <section className="mt-8">
            <div className="flex items-center gap-2 mb-4">
              <Key className="h-5 w-5 text-cyan-500" />
              <h2 className="text-lg font-semibold text-gray-900">Gate Access Codes</h2>
            </div>

            <div className="rounded-xl border border-cyan-200 bg-gradient-to-br from-cyan-50 to-blue-50 p-6">
              <p className="text-sm text-gray-600 mb-4">
                Your unique access codes for entering the property. Keep these codes secure and do not share them with others.
              </p>

              <div className="space-y-4">
                {Array.from(accessCodes.entries()).map(([confirmationNumber, code]) => {
                  const booking = bookings.find(b => b.confirmationNumber === confirmationNumber);
                  const status = getAccessCodeStatus(code);
                  const statusColor = getStatusColor(status);

                  return (
                    <div key={code.id} className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="text-sm text-gray-500 mb-1">
                            {booking?.resourceName || 'Booking'} - {confirmationNumber}
                          </div>
                          <div className="flex items-center gap-3">
                            <code className="text-2xl font-mono font-bold tracking-wider text-cyan-700 bg-cyan-100 px-4 py-2 rounded-lg">
                              {formatCodeForDisplay(code.code)}
                            </code>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(code.code);
                                setCopiedAccessCode(confirmationNumber);
                                setTimeout(() => setCopiedAccessCode(null), 2000);
                              }}
                              className="p-2 text-gray-400 hover:text-cyan-600 rounded-lg hover:bg-cyan-50 transition-colors"
                              title="Copy code"
                            >
                              {copiedAccessCode === confirmationNumber ? (
                                <CheckCircle className="h-5 w-5 text-green-500" />
                              ) : (
                                <Copy className="h-5 w-5" />
                              )}
                            </button>
                            {accessCodeSettings.regenerationAllowed && status === 'active' && (
                              <button
                                onClick={async () => {
                                  setRegeneratingCode(confirmationNumber);
                                  try {
                                    const newCode = regenerateAccessCode(confirmationNumber);
                                    setAccessCodes(prev => {
                                      const newMap = new Map(prev);
                                      newMap.set(confirmationNumber, newCode);
                                      return newMap;
                                    });
                                  } catch (error) {
                                    console.error('Failed to regenerate code:', error);
                                  }
                                  setRegeneratingCode(null);
                                }}
                                disabled={regeneratingCode === confirmationNumber}
                                className="p-2 text-gray-400 hover:text-cyan-600 rounded-lg hover:bg-cyan-50 transition-colors disabled:opacity-50"
                                title="Generate new code"
                              >
                                <RefreshCw className={`h-5 w-5 ${regeneratingCode === confirmationNumber ? 'animate-spin' : ''}`} />
                              </button>
                            )}
                          </div>
                        </div>
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${statusColor}`}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center gap-4 text-xs text-gray-500">
                        <span>
                          Valid: {new Date(code.validFrom).toLocaleDateString()} - {new Date(code.validUntil).toLocaleDateString()}
                        </span>
                        {code.usageCount > 0 && (
                          <span className="flex items-center gap-1">
                            Used {code.usageCount} time{code.usageCount !== 1 ? 's' : ''}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {accessCodeSettings.policyText && (
                <div className="mt-4 text-xs text-gray-500 border-t border-gray-200 pt-4">
                  <p className="font-medium text-gray-600 mb-1">Access Code Policy</p>
                  <p className="whitespace-pre-line">{accessCodeSettings.policyText}</p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Loyalty Program Card */}
        {loyaltySettings?.enabled && loyaltyAccount && (
          <section className="mt-8">
            <div className="flex items-center gap-2 mb-4">
              <Gift className="h-5 w-5 text-gray-400" />
              <h2 className="text-lg font-semibold text-gray-900">Loyalty Rewards</h2>
            </div>

            <div
              className="rounded-xl border-2 overflow-hidden"
              style={{ borderColor: currentTier?.color || config.primaryColor }}
            >
              {/* Tier Header */}
              <div
                className="px-6 py-4 text-white"
                style={{ background: `linear-gradient(135deg, ${currentTier?.color || config.primaryColor}, ${config.primaryColor})` }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                      {currentTier?.icon === 'Crown' ? <Crown className="h-6 w-6" /> :
                       currentTier?.icon === 'Award' ? <Award className="h-6 w-6" /> :
                       <Star className="h-6 w-6" />}
                    </div>
                    <div>
                      <p className="text-sm text-white/80">Current Tier</p>
                      <p className="text-xl font-bold">{currentTier?.name || 'Member'}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-white/80">Points Balance</p>
                    <p className="text-3xl font-bold">{loyaltyAccount.currentPoints.toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {/* Points Info */}
              <div className="bg-white p-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900">
                      {loyaltyAccount.lifetimePoints.toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-500">Lifetime Points</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900">
                      ${(loyaltyAccount.currentPoints / loyaltySettings.redemptionRate).toFixed(2)}
                    </p>
                    <p className="text-sm text-gray-500">Reward Value</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900">
                      {loyaltySettings.pointsPerDollar}x
                    </p>
                    <p className="text-sm text-gray-500">Points per $1</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold" style={{ color: currentTier?.color || config.primaryColor }}>
                      {currentTier?.pointsMultiplier || 1}x
                    </p>
                    <p className="text-sm text-gray-500">Tier Bonus</p>
                  </div>
                </div>

                {/* Tier Progress */}
                {currentTier && loyaltySettings.tierSystem.length > 1 && (() => {
                  const currentTierIndex = loyaltySettings.tierSystem.findIndex(t => t.id === currentTier.id);
                  const nextTier = loyaltySettings.tierSystem[currentTierIndex + 1];
                  if (!nextTier) return null;

                  const pointsToNextTier = nextTier.minPoints - loyaltyAccount.lifetimePoints;
                  const progress = Math.min(100, ((loyaltyAccount.lifetimePoints - currentTier.minPoints) / (nextTier.minPoints - currentTier.minPoints)) * 100);

                  return (
                    <div className="mt-6 pt-4 border-t border-gray-100">
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="font-medium text-gray-700">Progress to {nextTier.name}</span>
                        <span className="text-gray-500">{pointsToNextTier.toLocaleString()} points to go</span>
                      </div>
                      <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${progress}%`,
                            backgroundColor: nextTier.color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })()}

                {/* Tier Perks */}
                {currentTier && currentTier.perks.length > 0 && (
                  <div className="mt-6 pt-4 border-t border-gray-100">
                    <p className="text-sm font-medium text-gray-700 mb-2">Your Tier Benefits</p>
                    <div className="flex flex-wrap gap-2">
                      {currentTier.perks.map((perk, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700"
                        >
                          <TrendingUp className="h-3 w-3" />
                          {perk}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recent Activity */}
                {loyaltyAccount.pointsHistory.length > 0 && (
                  <div className="mt-6 pt-4 border-t border-gray-100">
                    <p className="text-sm font-medium text-gray-700 mb-3">Recent Activity</p>
                    <div className="space-y-2">
                      {loyaltyAccount.pointsHistory.slice(-5).reverse().map((tx) => (
                        <div key={tx.id} className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">{tx.description}</span>
                          <span className={`font-medium ${tx.points > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {tx.points > 0 ? '+' : ''}{tx.points.toLocaleString()} pts
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Redeem CTA */}
                {loyaltyAccount.currentPoints >= loyaltySettings.minimumRedemption && (
                  <div className="mt-6 pt-4 border-t border-gray-100">
                    <div className="flex items-center justify-between bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg p-4">
                      <div>
                        <p className="font-medium text-amber-900">Ready to redeem!</p>
                        <p className="text-sm text-amber-700">
                          You have enough points for a ${(loyaltyAccount.currentPoints / loyaltySettings.redemptionRate).toFixed(2)} discount
                        </p>
                      </div>
                      <Link
                        href={`/org/${slug}/book`}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white"
                        style={{ backgroundColor: config.primaryColor }}
                      >
                        Book & Redeem
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Referral Program Card */}
        {referralSettings?.enabled && referralCode && (
          <section className="mt-8">
            <div className="flex items-center gap-2 mb-4">
              <Users className="h-5 w-5 text-gray-400" />
              <h2 className="text-lg font-semibold text-gray-900">Refer a Friend</h2>
            </div>

            <div className="rounded-xl border-2 border-purple-200 overflow-hidden bg-gradient-to-br from-purple-50 to-pink-50">
              {/* Header */}
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-4 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-lg font-bold">Share & Earn Rewards</p>
                    <p className="text-purple-100 text-sm">
                      Give friends {referralSettings.refereeReward.type === 'fixed'
                        ? `$${referralSettings.refereeReward.value}`
                        : `${referralSettings.refereeReward.value}%`} off their first booking, get ${referralSettings.referrerReward.value} credit when they stay!
                    </p>
                  </div>
                  <Gift className="h-10 w-10 text-purple-200" />
                </div>
              </div>

              <div className="p-6">
                {/* Referral Code */}
                <div className="mb-6">
                  <p className="text-sm font-medium text-gray-700 mb-2">Your Referral Code</p>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 bg-white rounded-lg border-2 border-dashed border-purple-300 px-4 py-3 flex items-center justify-center">
                      <code className="text-2xl font-bold text-purple-700 tracking-wider">
                        {referralCode.code}
                      </code>
                    </div>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(referralCode.code);
                        setCopiedCode(true);
                        setTimeout(() => setCopiedCode(false), 2000);
                      }}
                      className="flex items-center gap-2 px-4 py-3 rounded-lg font-medium transition-colors bg-purple-100 text-purple-700 hover:bg-purple-200"
                    >
                      {copiedCode ? (
                        <>
                          <CheckCircle className="h-5 w-5" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-5 w-5" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Share Link */}
                <div className="mb-6">
                  <p className="text-sm font-medium text-gray-700 mb-2">Share Link</p>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={`${typeof window !== 'undefined' ? window.location.origin : ''}/org/${slug}/book?ref=${referralCode.code}`}
                      className="flex-1 bg-gray-50 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600"
                    />
                    <button
                      onClick={() => {
                        const url = `${window.location.origin}/org/${slug}/book?ref=${referralCode.code}`;
                        navigator.clipboard.writeText(url);
                        setCopiedCode(true);
                        setTimeout(() => setCopiedCode(false), 2000);
                      }}
                      className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200"
                    >
                      <Share2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>

                {/* Stats Row */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="text-center p-3 bg-white rounded-lg border border-gray-100">
                    <div className="text-2xl font-bold text-purple-600">{referralCode.timesUsed}</div>
                    <div className="text-xs text-gray-500">Friends Referred</div>
                  </div>
                  <div className="text-center p-3 bg-white rounded-lg border border-gray-100">
                    <div className="text-2xl font-bold text-green-600">${referralCode.totalRewardsEarned.toFixed(0)}</div>
                    <div className="text-xs text-gray-500">Total Earned</div>
                  </div>
                  <div className="text-center p-3 bg-white rounded-lg border border-gray-100">
                    <div className="text-2xl font-bold text-amber-600">${referralCredit.toFixed(0)}</div>
                    <div className="text-xs text-gray-500">Available Credit</div>
                  </div>
                </div>

                {/* Available Credit CTA */}
                {referralCredit > 0 && (
                  <div className="mb-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4 border border-green-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-green-900">You have ${referralCredit.toFixed(2)} in referral credits!</p>
                        <p className="text-sm text-green-700">Use it on your next booking</p>
                      </div>
                      <Link
                        href={`/org/${slug}/book`}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-green-600 hover:bg-green-700"
                      >
                        Book Now
                      </Link>
                    </div>
                  </div>
                )}

                {/* Referral History */}
                {referrals.length > 0 && (
                  <div className="border-t border-gray-100 pt-4">
                    <p className="text-sm font-medium text-gray-700 mb-3">Your Referrals</p>
                    <div className="space-y-2">
                      {referrals.slice(0, 5).map((ref) => (
                        <div key={ref.id} className="flex items-center justify-between text-sm bg-white rounded-lg p-3 border border-gray-100">
                          <div>
                            <span className="font-medium text-gray-900">{ref.refereeEmail.split('@')[0]}***</span>
                            <span className="text-gray-500 ml-2">
                              {new Date(ref.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                              ref.status === 'rewarded' ? 'bg-green-100 text-green-700' :
                              ref.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                              ref.status === 'qualified' ? 'bg-blue-100 text-blue-700' :
                              'bg-gray-100 text-gray-600'
                            }`}>
                              {ref.status === 'rewarded' ? 'Earned' :
                               ref.status === 'pending' ? 'Pending' :
                               ref.status === 'qualified' ? 'Qualified' : ref.status}
                            </span>
                            {ref.status === 'rewarded' && (
                              <span className="text-green-600 font-medium">+${ref.referrerRewardAmount}</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* How it works */}
                <div className="border-t border-gray-100 pt-4 mt-4">
                  <p className="text-xs text-gray-500 text-center">
                    Share your code → Friend books with code → They get a discount → You earn credit after their stay!
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Waitlist Status Section */}
        {waitlistEntries.length > 0 && (
          <section className="mt-8">
            <div className="flex items-center gap-2 mb-4">
              <ListOrdered className="h-5 w-5 text-gray-400" />
              <h2 className="text-lg font-semibold text-gray-900">Waitlist Status</h2>
            </div>

            <div className="space-y-4">
              {waitlistEntries.filter(e => e.status === 'waiting' || e.status === 'notified').map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
                >
                  {/* Prominent Queue Position */}
                  <div className="flex items-start gap-4">
                    <div className={`relative flex-shrink-0 flex items-center justify-center w-16 h-16 rounded-xl font-bold text-2xl ${
                      entry.position === 1
                        ? 'bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-lg shadow-amber-200'
                        : entry.position <= 3
                        ? 'bg-gradient-to-br from-blue-400 to-blue-600 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}>
                      {entry.position === 1 && (
                        <span className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white animate-pulse" />
                      )}
                      #{entry.position}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-gray-900">{entry.resourceTypeName}</h3>
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                          entry.status === 'notified'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}>
                          {entry.status === 'notified' ? (
                            <>
                              <Bell className="h-3 w-3 mr-1" />
                              Notified
                            </>
                          ) : (
                            'Waiting'
                          )}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-gray-600">
                        {entry.position === 1
                          ? 'You\'re next in line! We\'ll notify you as soon as availability opens up.'
                          : entry.position === 2
                          ? 'You\'re second in line.'
                          : entry.position === 3
                          ? 'You\'re third in line.'
                          : `You\'re #${entry.position} in the queue.`
                        }
                      </p>

                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Clock className="h-4 w-4 text-gray-400" />
                          <span>
                            <span className="font-medium">Dates:</span> {formatDate(entry.checkInDate)} - {formatDate(entry.checkOutDate)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <User className="h-4 w-4 text-gray-400" />
                          <span>
                            {entry.adults} adult{entry.adults !== 1 ? 's' : ''}
                            {entry.children > 0 && `, ${entry.children} child${entry.children !== 1 ? 'ren' : ''}`}
                          </span>
                        </div>
                      </div>

                      {entry.status === 'notified' && (
                        <div className="mt-4 rounded-lg bg-amber-50 border border-amber-200 p-3">
                          <div className="flex items-start gap-2">
                            <Bell className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                            <div className="text-sm text-amber-800">
                              <p className="font-medium">Availability Alert!</p>
                              <p className="mt-1">
                                Good news! We have an opening for your requested dates. Check your email for booking instructions.
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
                    <span>Added on {new Date(entry.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Amenities Section */}
        {amenitySettings?.enabled && amenitySettings?.showInGuestPortal && amenities.length > 0 && (
          <section className="mt-8">
            <div className="flex items-center gap-2 mb-4">
              <Waves className="h-5 w-5 text-gray-400" />
              <h2 className="text-lg font-semibold text-gray-900">Available Amenities</h2>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <p className="text-sm text-gray-600 mb-4">
                Book amenities during your stay. Contact the front desk or visit the camp store to make a reservation.
              </p>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {amenities.map((amenity) => (
                  <div
                    key={amenity.id}
                    className="rounded-lg border border-gray-100 bg-gray-50 p-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#06251c]/10">
                        <Waves className="h-5 w-5 text-[#06251c]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-gray-900">{amenity.name}</h3>
                        <p className="text-sm text-gray-500">{getAmenityTypeLabel(amenity.type)}</p>
                        <div className="mt-2 flex items-center gap-2 text-sm">
                          <span className="text-gray-600">
                            Capacity: {amenity.capacity}
                          </span>
                          <span className="text-gray-300">|</span>
                          <span className={amenity.isFreeWithStay ? 'text-green-600' : 'text-gray-600'}>
                            {amenity.isFreeWithStay ? 'Free' : `$${amenity.hourlyRate}/hr`}
                          </span>
                        </div>
                        {amenity.location && (
                          <p className="mt-1 text-xs text-gray-400">{amenity.location}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Guest's Amenity Reservations */}
              {amenityReservations.length > 0 && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <h3 className="font-medium text-gray-900 mb-3">Your Amenity Reservations</h3>
                  <div className="space-y-3">
                    {amenityReservations.filter(r => r.status === 'confirmed').map((reservation) => (
                      <div
                        key={reservation.id}
                        className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 px-4 py-3"
                      >
                        <div>
                          <p className="font-medium text-gray-900">{reservation.amenityName}</p>
                          <p className="text-sm text-gray-600">
                            {reservation.date} | {formatTimeDisplay(reservation.startTime)} - {formatTimeDisplay(reservation.endTime)}
                          </p>
                        </div>
                        <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-800">
                          Confirmed
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Past Bookings */}
        {pastBookings.length > 0 && (
          <section className="mt-12">
            <div className="flex items-center gap-2 mb-4">
              <History className="h-5 w-5 text-gray-400" />
              <h2 className="text-lg font-semibold text-gray-900">Booking History</h2>
            </div>

            <div className="space-y-3">
              {pastBookings.map((booking) => (
                <Link
                  key={booking.id}
                  href={`/org/${slug}/booking/${booking.confirmationNumber}`}
                  className="flex items-center justify-between rounded-lg border border-gray-200 bg-white px-4 py-3 transition-all hover:bg-gray-50"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
                      <Calendar className="h-5 w-5 text-gray-500" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{booking.resourceName}</p>
                      <p className="text-sm text-gray-500">
                        {formatDate(booking.checkInDate)} - {formatDate(booking.checkOutDate)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {getStatusBadge(booking.status)}
                    <ChevronRight className="h-5 w-5 text-gray-400" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Guest Preferences Section */}
        {preferencesSettings?.preferencesEnabled && preferencesSettings?.allowGuestPortalUpdate && (
          <section className="mt-12">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sliders className="h-5 w-5 text-gray-400" />
                <h2 className="text-lg font-semibold text-gray-900">My Preferences</h2>
              </div>
              {!isEditingPreferences && (
                <button
                  onClick={handleStartEditPreferences}
                  className="flex items-center gap-1 text-sm font-medium hover:opacity-80 transition-opacity"
                  style={{ color: config?.primaryColor }}
                >
                  <Edit2 className="h-4 w-4" />
                  Edit
                </button>
              )}
            </div>

            <div className="rounded-lg border border-gray-200 bg-white p-6">
              {isEditingPreferences ? (
                /* Edit Mode */
                <div className="space-y-6">
                  <p className="text-sm text-gray-600">
                    Select your preferences to help us personalize your experience.
                  </p>

                  {/* Preference categories */}
                  {(['site_location', 'environment', 'amenities', 'services', 'accessibility'] as const).map(category => {
                    const options = preferencesSettings.preferenceOptions.filter(
                      opt => opt.category === category && opt.isActive
                    );
                    if (options.length === 0) return null;

                    return (
                      <div key={category} className="space-y-2">
                        <h4 className="text-sm font-medium text-gray-700">
                          {PREFERENCE_CATEGORY_LABELS[category]}
                        </h4>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {options.map(opt => (
                            <label
                              key={opt.id}
                              className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                                editablePreferences[opt.id]
                                  ? 'border-purple-300 bg-purple-50'
                                  : 'border-gray-200 hover:bg-gray-50'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => togglePreference(opt.id)}
                                className={`h-5 w-5 rounded border flex items-center justify-center transition-colors ${
                                  editablePreferences[opt.id]
                                    ? 'bg-purple-600 border-purple-600 text-white'
                                    : 'border-gray-300 bg-white'
                                }`}
                              >
                                {editablePreferences[opt.id] && <Check className="h-3 w-3" />}
                              </button>
                              <div>
                                <span className="text-sm font-medium text-gray-900">{opt.label}</span>
                                {opt.description && (
                                  <p className="text-xs text-gray-500">{opt.description}</p>
                                )}
                              </div>
                            </label>
                          ))}
                        </div>
                      </div>
                    );
                  })}

                  <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                    <button
                      onClick={handleCancelEditPreferences}
                      className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSavePreferences}
                      disabled={savingPreferences}
                      className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white rounded-lg transition-opacity disabled:opacity-50"
                      style={{ backgroundColor: config?.primaryColor }}
                    >
                      {savingPreferences ? 'Saving...' : 'Save Preferences'}
                    </button>
                  </div>
                </div>
              ) : (
                /* View Mode */
                <div>
                  {guestPreferences && guestPreferences.preferences.filter(p => p.value).length > 0 ? (
                    <div className="space-y-3">
                      {(['site_location', 'environment', 'amenities', 'services', 'accessibility'] as const).map(category => {
                        const prefs = guestPreferences.preferences
                          .filter(p => {
                            const opt = preferencesSettings.preferenceOptions.find(o => o.id === p.optionId);
                            return opt?.category === category && p.value;
                          })
                          .map(p => preferencesSettings.preferenceOptions.find(o => o.id === p.optionId))
                          .filter(Boolean);

                        if (prefs.length === 0) return null;

                        return (
                          <div key={category} className="rounded-lg border border-purple-100 bg-purple-50 p-3">
                            <h4 className="text-xs font-medium text-purple-700 uppercase tracking-wider mb-2">
                              {PREFERENCE_CATEGORY_LABELS[category]}
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {prefs.map((opt, idx) => (
                                <span
                                  key={idx}
                                  className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-sm text-purple-800 border border-purple-200"
                                >
                                  <Heart className="h-3 w-3 text-purple-500" />
                                  {opt?.label}
                                </span>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <Heart className="mx-auto h-10 w-10 text-gray-300" />
                      <p className="mt-3 text-sm text-gray-600">
                        No preferences set yet. Tell us what you like for a personalized experience!
                      </p>
                      <button
                        onClick={handleStartEditPreferences}
                        className="mt-3 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-gray-300 hover:bg-gray-50"
                      >
                        <Edit2 className="h-4 w-4" />
                        Set My Preferences
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Privacy & Data Section */}
        <section className="mt-12">
          <div className="flex items-center gap-2 mb-4">
            <Shield className="h-5 w-5 text-gray-400" />
            <h2 className="text-lg font-semibold text-gray-900">Privacy & Data</h2>
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-6 space-y-4">
            <p className="text-sm text-gray-600">
              Manage your personal data in accordance with GDPR and data protection regulations.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              {/* Download My Data Button */}
              <button
                onClick={handleDownloadData}
                disabled={isDownloading}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isDownloading ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-gray-600"></div>
                    Preparing...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    Download My Data
                  </>
                )}
              </button>

              {/* Request Data Deletion Button */}
              {!deletionRequested ? (
                <button
                  onClick={() => setShowDeletionModal(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                  Request Data Deletion
                </button>
              ) : (
                <div className="inline-flex items-center gap-2 rounded-lg bg-amber-50 border border-amber-200 px-4 py-2.5 text-sm text-amber-700">
                  <AlertTriangle className="h-4 w-4" />
                  Deletion request pending
                </div>
              )}
            </div>

            {deletionRequested && (
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-4 mt-4">
                <div className="flex gap-3">
                  <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-amber-800">
                    <p className="font-medium">Your data deletion request is pending</p>
                    <p className="mt-1 text-amber-700">
                      Your request has been submitted and is being reviewed. You will be notified via email
                      once the deletion is processed. This typically takes 14 days.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Mobile New Booking Button */}
        <div className="fixed bottom-6 right-6 sm:hidden">
          <Link
            href={`/org/${slug}/book`}
            className="flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg"
            style={{ backgroundColor: config.primaryColor }}
          >
            <Plus className="h-6 w-6" />
          </Link>
        </div>
      </main>

      {/* Deletion Confirmation Modal */}
      {showDeletionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-lg bg-white shadow-xl">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Request Data Deletion</h3>
                  <p className="text-sm text-gray-500">This action cannot be undone</p>
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  By requesting data deletion, you are asking us to permanently remove all your personal
                  data associated with your account, including:
                </p>
                <ul className="text-sm text-gray-600 list-disc list-inside space-y-1">
                  <li>Your personal information (name, email, phone)</li>
                  <li>Booking history and reservation details</li>
                  <li>Payment information</li>
                  <li>Communication history</li>
                </ul>
                <div className="rounded-lg bg-amber-50 border border-amber-200 p-3">
                  <p className="text-sm text-amber-800">
                    <strong>Note:</strong> Some data may be retained for legal or accounting purposes
                    as required by law. The deletion process may take up to 14 days to complete.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setShowDeletionModal(false)}
                  className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRequestDeletion}
                  className="flex-1 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-700"
                >
                  Confirm Deletion Request
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
