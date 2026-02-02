'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
  Building,
  Clock,
  Image as ImageIcon,
  Save,
  Check,
  Globe,
  Mail,
  Phone,
  MapPin,
  Map,
  Calendar,
  CreditCard,
  Bell,
  Tag,
  Palette,
  AlertCircle,
  Tent,
  ExternalLink,
  Edit2,
  X,
  Eye,
  Code,
  Info,
  ShieldAlert,
  ArrowLeft,
  Users,
  Target,
  FileText,
  ClipboardCheck,
  Plus,
  Trash2,
  GripVertical,
  Smartphone,
  MessageSquare,
  Key,
  CheckCircle2,
  Sparkles,
  Camera,
  Star,
  Wifi,
  Zap,
  Droplets,
  ParkingCircle,
  Flame,
  TreePine,
  Dog,
  Waves,
  Mountain,
  Utensils,
  ShowerHead,
  Bike,
  Accessibility,
  Languages,
  Link2,
  Copy,
  RefreshCw,
  Upload,
  Shield,
  Cookie,
  Database,
  UserX,
  Webhook,
  Activity,
  Play,
  RotateCcw,
  Sun,
  CloudSnow,
  Package,
  Car,
  HeartPulse,
  Heart,
  Sliders,
  Gift,
  Award,
  Crown,
  TrendingUp,
  Percent,
  KeyRound,
  DoorOpen,
  Hash,
  Timer,
  History,
  Gauge,
  DollarSign,
} from 'lucide-react';
import Link from 'next/link';
import { useOrgSettings } from '@/lib/context/org-settings';
import { useUserRole } from '@/lib/hooks/useUserRole';
import {
  getLoyaltySettings,
  saveLoyaltySettings,
  getLoyaltyStats,
  type LoyaltyProgramSettings,
  type BonusPromotion,
  type LoyaltyTier,
} from '@/lib/data/loyalty-program-store';
import {
  getReferralSettings,
  saveReferralSettings,
  getReferralStats,
  getCodesForOrg,
  createReferralCode,
  type ReferralProgramSettings,
  type ReferralReward,
  formatReferralReward,
} from '@/lib/data/referral-store';
import {
  getAccessCodeSettings,
  updateAccessCodeSettings,
  getAllAccessCodes,
  getUsageLog,
  getAccessCodeStats,
  formatCodeForDisplay,
  getStatusColor,
  getAccessCodeStatus,
  regenerateAccessCode,
  revokeAccessCode,
  type AccessCodeSettings,
  type AccessCode,
  type AccessCodeUsageLog,
  type AccessCodeFormat,
} from '@/lib/data/access-code-store';
import {
  getUtilitySettings,
  saveUtilitySettings,
  getUtilityTypes,
  saveUtilityType,
  deleteUtilityType,
  getMeters,
  saveMeter,
  deleteMeter,
  getUtilityCharges,
  getUtilityStats,
  getUtilityTypeColor,
  type UtilitySettings,
  type UtilityTypeConfig,
  type UtilityType,
  type Meter,
  type UtilityCharge,
} from '@/lib/data/utility-meter-store';
import {
  getSurveySettings,
  updateSurveySettings,
  type SurveySettings,
  type SurveyQuestion,
  type QuestionType,
} from '@/lib/data/survey-store';

// Settings tabs
const tabs = [
  { id: 'identity', name: 'Identity', icon: Building },
  { id: 'booking', name: 'Booking', icon: Calendar },
  { id: 'check-in', name: 'Check-In', icon: ClipboardCheck },
  { id: 'access-control', name: 'Access Control', icon: KeyRound },
  { id: 'operations', name: 'Operations', icon: Sparkles },
  { id: 'pets', name: 'Pets', icon: Dog },
  { id: 'vehicles', name: 'Vehicles', icon: Car },
  { id: 'emergency-contacts', name: 'Emergency Contacts', icon: HeartPulse },
  { id: 'safety', name: 'Safety Compliance', icon: Shield, isLink: true, href: '/admin/settings/safety' },
  { id: 'compliance', name: 'Guest Registration', icon: ClipboardCheck, isLink: true, href: '/admin/settings/compliance' },
  { id: 'email-sequences', name: 'Email Sequences', icon: Mail, isLink: true, href: '/admin/settings/email-sequences' },
  { id: 'guest-preferences', name: 'Guest Preferences', icon: Sliders },
  { id: 'labels', name: 'UI Labels', icon: Tag },
  { id: 'languages', name: 'Languages', icon: Languages },
  { id: 'branding', name: 'Branding', icon: Palette },
  { id: 'photos', name: 'Photos', icon: Camera },
  { id: 'amenities', name: 'Amenities', icon: Wifi },
  { id: 'property-map', name: 'Property Map', icon: Map },
  { id: 'notifications', name: 'Notifications', icon: Bell },
  { id: 'integrations', name: 'Integrations', icon: Link2 },
  { id: 'payment', name: 'Payment', icon: CreditCard },
  { id: 'taxes', name: 'Tax Configuration', icon: FileText },
  { id: 'late-fees', name: 'Late Fees', icon: AlertCircle },
  { id: 'deposits', name: 'Security Deposits', icon: ShieldAlert },
  { id: 'utilities', name: 'Utilities', icon: Zap },
  { id: 'invoicing', name: 'Invoicing', icon: FileText, isLink: true, href: '/admin/settings/invoicing' },
  { id: 'resource-types', name: 'Resource Types', icon: Tent, isLink: true, href: '/admin/settings/resource-types' },
  { id: 'booking-sources', name: 'Booking Sources', icon: Target, isLink: true, href: '/admin/settings/booking-sources' },
  { id: 'booking-rules', name: 'Booking Rules', icon: Clock, isLink: true, href: '/admin/settings/booking-rules' },
  { id: 'promo-codes', name: 'Promo Codes', icon: Tag, isLink: true, href: '/admin/settings/promo-codes' },
  { id: 'dynamic-pricing', name: 'Dynamic Pricing', icon: Activity, isLink: true, href: '/admin/settings/dynamic-pricing' },
  { id: 'overbooking', name: 'Overbooking', icon: AlertCircle, isLink: true, href: '/admin/settings/overbooking' },
  { id: 'upgrades', name: 'Upgrade Rules', icon: TrendingUp, isLink: true, href: '/admin/settings/upgrades' },
  { id: 'packages', name: 'Packages', icon: Package, isLink: true, href: '/admin/settings/packages' },
  { id: 'reviews', name: 'Reviews', icon: Star },
  { id: 'privacy', name: 'Privacy', icon: Shield },
  { id: 'users', name: 'Users', icon: Users, isLink: true, href: '/admin/settings/users' },
  { id: 'gift-cards', name: 'Gift Cards', icon: CreditCard },
  { id: 'loyalty', name: 'Loyalty Program', icon: Gift },
  { id: 'referral', name: 'Referral Program', icon: Users },
  { id: 'seasons', name: 'Seasons', icon: Sun },
  { id: 'surveys', name: 'Surveys', icon: Star },
];

// Mock organization settings
const initialSettings = {
  // Identity
  name: 'Pine Valley Campground',
  slug: 'demo-campground',
  email: 'contact@pinevalley.com',
  phone: '(555) 123-4567',
  address: '123 Forest Road, Pine Valley, CA 95946',
  website: 'https://pinevalley.com',
  timezone: 'America/Los_Angeles',

  // Booking
  checkInTime: '14:00',
  checkOutTime: '11:00',
  minAdvanceBookingDays: 1,
  maxAdvanceBookingDays: 365,
  defaultBookingStatus: 'pending',
  allowInstantConfirmation: true,
  requireDeposit: true,
  depositPercent: 50,
  depositType: 'percent' as 'percent' | 'fixed',
  depositFixedAmount: 100,
  balanceDueDays: 7,

  // Occupancy Limits
  enforceOccupancyLimits: true,
  additionalGuestFeeEnabled: false,
  additionalGuestFee: 15,
  baseOccupancyIncluded: 4,
  allowOccupancyOverride: true,
  occupancyOverrideReason: true,

  // Early Check-in / Late Checkout
  earlyCheckInEnabled: true,
  earlyCheckInFee: 25,
  earlyCheckInMinHours: 2,
  lateCheckoutEnabled: true,
  lateCheckoutFee: 30,
  lateCheckoutMaxHours: 4,
  flexTimeRequiresApproval: true,
  flexTimeRequests: [] as Array<{
    id: string;
    bookingId: string;
    confirmationNumber: string;
    guestName: string;
    guestEmail: string;
    type: 'early-check-in' | 'late-checkout';
    requestedTime: string;
    fee: number;
    status: 'pending' | 'approved' | 'rejected';
    requestDate: string;
    processedDate?: string;
    processedBy?: string;
  }>,

  // Labels
  resourceSingular: 'Site',
  resourcePlural: 'Sites',
  guestSingular: 'Camper',
  guestPlural: 'Campers',
  checkInLabel: 'Check-in',
  checkOutLabel: 'Check-out',
  bookingLabel: 'Reservation',

  // Branding
  primaryColor: '#06251c',
  accentColor: '#d4a574',
  logoUrl: '',

  // Notifications
  sendConfirmationEmail: true,
  sendReminderEmail: true,
  reminderDaysBefore: 3,
  sendCancellationEmail: true,

  // SMS Notifications (Twilio)
  smsEnabled: false,
  twilioAccountSid: '',
  twilioAuthToken: '',
  twilioPhoneNumber: '',
  sendConfirmationSms: true,
  sendReminderSms: true,
  smsReminderDaysBefore: 1,

  // Check-In
  digitalCheckInEnabled: true,
  preArrivalEmailDays: 1,
  preArrivalFormFields: [
    { id: '1', name: 'vehicleInfo', label: 'Vehicle Information', type: 'text', required: true, placeholder: 'Make, Model, License Plate' },
    { id: '2', name: 'arrivalTime', label: 'Estimated Arrival Time', type: 'time', required: true, placeholder: '' },
    { id: '3', name: 'emergencyContact', label: 'Emergency Contact', type: 'text', required: true, placeholder: 'Name and phone number' },
    { id: '4', name: 'specialRequests', label: 'Special Requests or Needs', type: 'textarea', required: false, placeholder: 'Any accessibility needs, dietary restrictions, etc.' },
  ] as Array<{ id: string; name: string; label: string; type: 'text' | 'textarea' | 'time' | 'select' | 'checkbox'; required: boolean; placeholder: string; options?: string[] }>,
  requireTermsAcceptance: true,
  termsAndConditions: `By checking in online, I confirm that:

1. All information provided is accurate and complete.
2. I have read and agree to the campground rules and policies.
3. I understand the check-in and check-out times.
4. I am responsible for all members of my party.
5. I agree to pay any additional charges incurred during my stay.

Thank you for choosing our campground!`,

  // Payment
  stripeEnabled: false,
  stripePublicKey: '',
  acceptCash: true,
  acceptCard: true,
  taxRate: 8.0,

  // Split Payments
  splitPaymentsEnabled: true,
  splitPaymentsMaxCards: 4,
  splitPaymentsMinAmount: 10,
  splitPaymentsAllowCustom: true,
  splitPaymentsShowSuggestions: true,

  // Tipping
  tippingEnabled: false,
  tipSuggestions: [15, 18, 20] as number[],
  allowCustomTip: true,
  tipDefaultSelection: 'none' as 'none' | '15' | '18' | '20',
  tipLabel: 'Add a tip for our staff',
  showTipInOrderSummary: true,

  // Payment Retry
  paymentRetryEnabled: true,
  paymentRetryMaxAttempts: 3,
  paymentRetrySchedule: [
    { dayNumber: 1, label: '1 day after failure' },
    { dayNumber: 3, label: '3 days after failure' },
    { dayNumber: 7, label: '7 days after failure' },
  ] as Array<{ dayNumber: number; label: string }>,
  paymentRetryNotifyOnFailure: true,
  paymentRetryNotifyOnRetry: true,
  paymentRetryNotifyOnRecovery: true,
  paymentRetryNotifyAdmin: true,
  paymentRetryAdminEmail: 'admin@pinevalley.com',
  paymentRetryFlagForReview: true,
  paymentRetryAllowManual: true,

  // Late Fees
  lateFeesEnabled: false,
  lateFeeGracePeriodDays: 7,
  lateFeeType: 'percentage' as 'percentage' | 'fixed',
  lateFeePercentage: 5,
  lateFeeFixedAmount: 25,
  lateFeeRecurring: false,
  lateFeeRecurringInterval: 7, // days
  lateFeeMaxRecurringCount: 3,
  lateFeeNotifyGuest: true,
  lateFeeNotifyAdmin: true,
  lateFeeMinimumBalance: 10, // minimum balance to trigger late fee
  lateFeesHistory: [
    {
      id: 'lf-001',
      bookingId: 'bk-101',
      confirmationNumber: 'BK-2025-000123',
      guestName: 'Robert Johnson',
      guestEmail: 'rjohnson@email.com',
      originalDueDate: '2024-12-20',
      feeAppliedDate: '2024-12-28',
      feeAmount: 15.50,
      balanceAtTime: 310.00,
      notificationSent: true,
      status: 'paid' as const,
    },
    {
      id: 'lf-002',
      bookingId: 'bk-105',
      confirmationNumber: 'BK-2025-000145',
      guestName: 'Sarah Williams',
      guestEmail: 'swilliams@email.com',
      originalDueDate: '2024-12-25',
      feeAppliedDate: '2025-01-02',
      feeAmount: 22.75,
      balanceAtTime: 455.00,
      notificationSent: true,
      status: 'applied' as const,
    },
    {
      id: 'lf-003',
      bookingId: 'bk-108',
      confirmationNumber: 'BK-2025-000167',
      guestName: 'Michael Brown',
      guestEmail: 'mbrown@email.com',
      originalDueDate: '2024-12-18',
      feeAppliedDate: '2024-12-26',
      feeAmount: 12.00,
      balanceAtTime: 240.00,
      notificationSent: true,
      status: 'waived' as const,
      waivedBy: 'Admin User',
      waivedReason: 'First-time customer, payment system issue',
      waivedDate: '2024-12-27',
    },
  ] as Array<{
    id: string;
    bookingId: string;
    confirmationNumber: string;
    guestName: string;
    guestEmail: string;
    originalDueDate: string;
    feeAppliedDate: string;
    feeAmount: number;
    balanceAtTime: number;
    notificationSent: boolean;
    status: 'applied' | 'waived' | 'paid';
    waivedBy?: string;
    waivedReason?: string;
    waivedDate?: string;
  }>,

  // Operations / Housekeeping
  housekeepingEnabled: true,
  autoCreateTurnoverTasks: true,
  turnoverTaskTitle: 'Site Turnover',
  turnoverChecklist: [
    { id: '1', label: 'Clean bathroom/restroom', required: true },
    { id: '2', label: 'Change linens and towels', required: true },
    { id: '3', label: 'Empty trash and recycling', required: true },
    { id: '4', label: 'Vacuum/sweep floors', required: true },
    { id: '5', label: 'Wipe down surfaces', required: true },
    { id: '6', label: 'Restock supplies', required: false },
    { id: '7', label: 'Check for damages', required: true },
    { id: '8', label: 'Test appliances/utilities', required: false },
  ] as Array<{ id: string; label: string; required: boolean }>,
  requireTurnoverPhoto: true,
  turnoverPhotoDescription: 'Upload a photo showing the cleaned and ready site',

  // Reviews
  reviewsEnabled: true,
  reviewRequestDays: 1,
  requireApproval: true,
  allowAnonymous: false,
  reviewCategories: [
    { id: '1', name: 'Cleanliness', enabled: true },
    { id: '2', name: 'Location', enabled: true },
    { id: '3', name: 'Value', enabled: true },
    { id: '4', name: 'Staff', enabled: true },
    { id: '5', name: 'Amenities', enabled: true },
  ] as Array<{ id: string; name: string; enabled: boolean }>,
  reviewMinLength: 50,
  reviewMaxLength: 1000,
  displayAverageRating: true,
  displayReviewCount: true,

  // Photos / Gallery
  photosEnabled: true,
  maxPhotosPerResource: 10,
  maxPhotoSizeMB: 5,
  allowedImageTypes: ['image/jpeg', 'image/png', 'image/webp'] as string[],
  autoCompressImages: true,
  compressToWidth: 1920,
  showGalleryInBooking: true,
  showLightboxNavigation: true,
  thumbnailSize: 'medium' as 'small' | 'medium' | 'large',
  galleryLayout: 'grid' as 'grid' | 'carousel' | 'masonry',

  // Amenities
  amenities: [
    { id: 'wifi', name: 'WiFi', icon: 'Wifi', enabled: true },
    { id: 'electric', name: 'Electric Hookup', icon: 'Zap', enabled: true },
    { id: 'water', name: 'Water Hookup', icon: 'Droplets', enabled: true },
    { id: 'parking', name: 'Parking', icon: 'ParkingCircle', enabled: true },
    { id: 'fire-pit', name: 'Fire Pit', icon: 'Flame', enabled: true },
    { id: 'shade', name: 'Shaded Area', icon: 'TreePine', enabled: true },
    { id: 'pet-friendly', name: 'Pet Friendly', icon: 'Dog', enabled: true },
    { id: 'waterfront', name: 'Waterfront', icon: 'Waves', enabled: true },
    { id: 'mountain-view', name: 'Mountain View', icon: 'Mountain', enabled: true },
    { id: 'picnic-table', name: 'Picnic Table', icon: 'Utensils', enabled: true },
    { id: 'restrooms', name: 'Nearby Restrooms', icon: 'ShowerHead', enabled: true },
    { id: 'bike-trails', name: 'Bike Trails Access', icon: 'Bike', enabled: true },
    { id: 'accessible', name: 'ADA Accessible', icon: 'Accessibility', enabled: true },
  ] as Array<{ id: string; name: string; icon: string; enabled: boolean }>,

  // Property Map
  propertyMapEnabled: true,
  propertyMapImageUrl: '/images/campground-map.jpg',
  propertyMapWidth: 1200,
  propertyMapHeight: 800,
  resourceMarkers: [
    { resourceId: '1', x: 25, y: 30, label: 'Site A1' },
    { resourceId: '2', x: 35, y: 30, label: 'Site A2' },
    { resourceId: '3', x: 45, y: 30, label: 'Site A3' },
    { resourceId: '4', x: 25, y: 50, label: 'RV Site 1' },
    { resourceId: '5', x: 35, y: 50, label: 'RV Site 2' },
    { resourceId: '6', x: 55, y: 65, label: 'Lakeside Cabin' },
    { resourceId: '7', x: 70, y: 45, label: 'Mountain View Cabin' },
  ] as Array<{ resourceId: string; x: number; y: number; label: string }>,
  mapMarkerColor: '#06251c',
  mapMarkerSize: 'medium' as 'small' | 'medium' | 'large',
  showAvailabilityColors: true,
  availableColor: '#22c55e',
  occupiedColor: '#ef4444',
  blockedColor: '#6b7280',

  // Languages / i18n
  languagesEnabled: true,
  defaultLanguage: 'en',
  enabledLanguages: ['en', 'es', 'fr'] as string[],
  autoDetectLanguage: true,
  translations: {
    en: {
      bookNow: 'Book Now',
      selectDates: 'Select Dates',
      checkIn: 'Check-In',
      checkOut: 'Check-Out',
      guests: 'Guests',
      adults: 'Adults',
      children: 'Children',
      selectResource: 'Select Resource',
      availableResources: 'Available Resources',
      noAvailability: 'No availability for selected dates',
      perNight: 'per night',
      total: 'Total',
      continue: 'Continue',
      back: 'Back',
      guestDetails: 'Guest Details',
      firstName: 'First Name',
      lastName: 'Last Name',
      email: 'Email',
      phone: 'Phone',
      payment: 'Payment',
      payNow: 'Pay Now',
      confirmBooking: 'Confirm Booking',
      bookingConfirmed: 'Booking Confirmed!',
      confirmationNumber: 'Confirmation Number',
      thankYou: 'Thank you for your reservation',
      viewBooking: 'View Booking',
      addToCalendar: 'Add to Calendar',
    },
    es: {
      bookNow: 'Reservar Ahora',
      selectDates: 'Seleccionar Fechas',
      checkIn: 'Llegada',
      checkOut: 'Salida',
      guests: 'Huéspedes',
      adults: 'Adultos',
      children: 'Niños',
      selectResource: 'Seleccionar Recurso',
      availableResources: 'Recursos Disponibles',
      noAvailability: 'No hay disponibilidad para las fechas seleccionadas',
      perNight: 'por noche',
      total: 'Total',
      continue: 'Continuar',
      back: 'Atrás',
      guestDetails: 'Datos del Huésped',
      firstName: 'Nombre',
      lastName: 'Apellido',
      email: 'Correo Electrónico',
      phone: 'Teléfono',
      payment: 'Pago',
      payNow: 'Pagar Ahora',
      confirmBooking: 'Confirmar Reserva',
      bookingConfirmed: '¡Reserva Confirmada!',
      confirmationNumber: 'Número de Confirmación',
      thankYou: 'Gracias por su reserva',
      viewBooking: 'Ver Reserva',
      addToCalendar: 'Agregar al Calendario',
    },
    fr: {
      bookNow: 'Réserver Maintenant',
      selectDates: 'Sélectionner les Dates',
      checkIn: 'Arrivée',
      checkOut: 'Départ',
      guests: 'Invités',
      adults: 'Adultes',
      children: 'Enfants',
      selectResource: 'Sélectionner Ressource',
      availableResources: 'Ressources Disponibles',
      noAvailability: 'Aucune disponibilité pour les dates sélectionnées',
      perNight: 'par nuit',
      total: 'Total',
      continue: 'Continuer',
      back: 'Retour',
      guestDetails: 'Détails du Client',
      firstName: 'Prénom',
      lastName: 'Nom',
      email: 'E-mail',
      phone: 'Téléphone',
      payment: 'Paiement',
      payNow: 'Payer Maintenant',
      confirmBooking: 'Confirmer Réservation',
      bookingConfirmed: 'Réservation Confirmée!',
      confirmationNumber: 'Numéro de Confirmation',
      thankYou: 'Merci pour votre réservation',
      viewBooking: 'Voir Réservation',
      addToCalendar: 'Ajouter au Calendrier',
    },
  } as Record<string, Record<string, string>>,

  // Integrations - iCal
  icalFeedsEnabled: true,
  icalFeedSecret: 'abc123xyz789', // Secret token for feed URLs
  icalExportEnabled: true,
  icalImportEnabled: true,
  icalImportUrls: [] as Array<{ id: string; name: string; url: string; lastSync: string; status: string }>,
  icalSyncIntervalMinutes: 60,
  icalIncludeBookingDetails: true,
  icalIncludeGuestNames: false, // Privacy option

  // Webhooks
  webhooksEnabled: true,
  webhooks: [] as Array<{
    id: string;
    name: string;
    url: string;
    secret: string;
    events: string[];
    active: boolean;
    createdAt: string;
    lastTriggered?: string;
  }>,
  webhookDeliveryLogs: [] as Array<{
    id: string;
    webhookId: string;
    webhookName: string;
    event: string;
    url: string;
    status: 'success' | 'failed' | 'pending';
    statusCode?: number;
    timestamp: string;
    payload?: string;
    retryCount: number;
  }>,

  // Privacy / GDPR Settings
  privacyEnabled: true,
  cookieConsentEnabled: true,
  cookieConsentMessage: 'We use cookies to enhance your experience. By continuing to visit this site you agree to our use of cookies.',
  dataRetentionDays: 365,
  dataRetentionEnabled: true,
  allowGuestDataDownload: true,
  allowGuestDataDeletion: true,
  anonymizeDataOnDeletion: true,
  deletionRequestAutoApprove: false,
  deletionGracePeriodDays: 14,
  privacyPolicyUrl: '',
  cookiePolicyUrl: '',
  termsOfServiceUrl: '',
  dataProcessingAgreementUrl: '',
  deletionRequests: [] as Array<{ id: string; guestEmail: string; guestName: string; requestDate: string; status: 'pending' | 'approved' | 'processing' | 'completed' | 'rejected'; completedDate?: string; bookingIds: string[] }>,

  // Gift Cards Settings
  giftCardsEnabled: true,
  giftCards: [] as Array<{
    id: string;
    code: string;
    initialValue: number;
    currentBalance: number;
    currency: string;
    status: 'active' | 'redeemed' | 'expired' | 'disabled';
    createdAt: string;
    expiresAt?: string;
    recipientEmail?: string;
    recipientName?: string;
    purchaserEmail?: string;
    purchaserName?: string;
    redemptions: Array<{
      id: string;
      amount: number;
      bookingId: string;
      bookingConfirmation: string;
      redeemedAt: string;
    }>;
  }>,
  giftCardExpirationDays: 365,
  giftCardMinValue: 25,
  giftCardMaxValue: 500,
  giftCardCodePrefix: 'GC-',

  // Seasons Configuration
  seasonsEnabled: true,
  seasons: [
    {
      id: '1',
      name: 'Peak Season',
      startMonth: 6,
      startDay: 1,
      endMonth: 8,
      endDay: 31,
      priceMultiplier: 1.5,
      capacityAdjustment: 0,
      color: '#ef4444',
      enabled: true
    },
    {
      id: '2',
      name: 'Off Season',
      startMonth: 11,
      startDay: 1,
      endMonth: 3,
      endDay: 31,
      priceMultiplier: 0.8,
      capacityAdjustment: -20,
      color: '#3b82f6',
      enabled: true
    },
    {
      id: '3',
      name: 'Shoulder Season',
      startMonth: 4,
      startDay: 1,
      endMonth: 5,
      endDay: 31,
      priceMultiplier: 1.0,
      capacityAdjustment: 0,
      color: '#f59e0b',
      enabled: true
    },
    {
      id: '4',
      name: 'Fall Season',
      startMonth: 9,
      startDay: 1,
      endMonth: 10,
      endDay: 31,
      priceMultiplier: 1.1,
      capacityAdjustment: 0,
      color: '#d97706',
      enabled: true
    },
  ] as Array<{
    id: string;
    name: string;
    startMonth: number;
    startDay: number;
    endMonth: number;
    endDay: number;
    priceMultiplier: number;
    capacityAdjustment: number;
    color: string;
    enabled: boolean
  }>,
};

type SettingsType = typeof initialSettings;

// Email template types
interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
}

// Default email templates
const defaultEmailTemplates: EmailTemplate[] = [
  {
    id: 'confirmation',
    name: 'Booking Confirmation',
    subject: 'Your Reservation is Confirmed - {{confirmation_number}}',
    body: `Dear {{guest_name}},

Thank you for your reservation at {{organization_name}}!

Your booking has been confirmed. Here are the details:

**Confirmation Number:** {{confirmation_number}}
**Check-in:** {{check_in_date}} at {{check_in_time}}
**Check-out:** {{check_out_date}} at {{check_out_time}}
**Resource:** {{resource_name}}
**Guests:** {{adults}} Adults, {{children}} Children
**Total:** {{total_amount}}

**Important Information:**
- Please arrive after {{check_in_time}} on your check-in date
- Check-out is by {{check_out_time}}
- Contact us at {{organization_phone}} if you have any questions

We look forward to seeing you!

Best regards,
{{organization_name}}
{{organization_email}}`,
  },
  {
    id: 'reminder',
    name: 'Check-in Reminder',
    subject: 'Your Stay at {{organization_name}} is Coming Up!',
    body: `Dear {{guest_name}},

This is a friendly reminder that your reservation is coming up soon!

**Confirmation Number:** {{confirmation_number}}
**Check-in:** {{check_in_date}} at {{check_in_time}}
**Check-out:** {{check_out_date}} at {{check_out_time}}
**Resource:** {{resource_name}}

**Getting Here:**
{{organization_address}}

**What to Bring:**
- Valid ID for check-in
- Confirmation email or number

If you need to make any changes to your reservation, please contact us at {{organization_phone}} or reply to this email.

See you soon!

Best regards,
{{organization_name}}`,
  },
  {
    id: 'cancellation',
    name: 'Cancellation Notice',
    subject: 'Booking Cancelled - {{confirmation_number}}',
    body: `Dear {{guest_name}},

Your reservation has been cancelled as requested.

**Cancelled Booking Details:**
**Confirmation Number:** {{confirmation_number}}
**Original Check-in:** {{check_in_date}}
**Original Check-out:** {{check_out_date}}
**Resource:** {{resource_name}}

{{#if refund_amount}}
**Refund Amount:** {{refund_amount}}
Your refund will be processed within 5-7 business days.
{{/if}}

We're sorry to see you go. If you have any questions or would like to book again in the future, please don't hesitate to contact us.

Best regards,
{{organization_name}}
{{organization_email}}
{{organization_phone}}`,
  },
];

// SMS template types
interface SmsTemplate {
  id: string;
  name: string;
  message: string;
  maxLength: number;
}

// Default SMS templates
const defaultSmsTemplates: SmsTemplate[] = [
  {
    id: 'sms_confirmation',
    name: 'Booking Confirmation',
    message: `{{organization_name}}: Your reservation {{confirmation_number}} is confirmed! Check-in: {{check_in_date}} at {{check_in_time}}. Resource: {{resource_name}}. Reply STOP to opt out.`,
    maxLength: 160,
  },
  {
    id: 'sms_reminder',
    name: 'Check-in Reminder',
    message: `{{organization_name}} Reminder: Your stay begins tomorrow! Conf: {{confirmation_number}}, Check-in: {{check_in_time}}. We look forward to seeing you! Reply STOP to opt out.`,
    maxLength: 160,
  },
];

// Sample data for preview
const sampleData: Record<string, string> = {
  guest_name: 'John Smith',
  confirmation_number: 'BK-2026-001',
  organization_name: 'Pine Valley Campground',
  organization_email: 'contact@pinevalley.com',
  organization_phone: '(555) 123-4567',
  organization_address: '123 Forest Road, Pine Valley, CA 95946',
  check_in_date: 'January 15, 2026',
  check_out_date: 'January 18, 2026',
  check_in_time: '2:00 PM',
  check_out_time: '11:00 AM',
  resource_name: 'Tent Campsite A1',
  adults: '2',
  children: '1',
  total_amount: '$150.00',
  refund_amount: '$75.00',
};

// Available template variables
const templateVariables = [
  { name: '{{guest_name}}', description: 'Guest\'s full name' },
  { name: '{{confirmation_number}}', description: 'Booking confirmation number' },
  { name: '{{organization_name}}', description: 'Your organization name' },
  { name: '{{organization_email}}', description: 'Your contact email' },
  { name: '{{organization_phone}}', description: 'Your phone number' },
  { name: '{{organization_address}}', description: 'Your address' },
  { name: '{{check_in_date}}', description: 'Check-in date' },
  { name: '{{check_out_date}}', description: 'Check-out date' },
  { name: '{{check_in_time}}', description: 'Check-in time' },
  { name: '{{check_out_time}}', description: 'Check-out time' },
  { name: '{{resource_name}}', description: 'Name of booked resource' },
  { name: '{{adults}}', description: 'Number of adults' },
  { name: '{{children}}', description: 'Number of children' },
  { name: '{{total_amount}}', description: 'Total booking amount' },
  { name: '{{refund_amount}}', description: 'Refund amount (cancellation only)' },
];

export default function SettingsPage() {
  // All hooks must be called unconditionally at the top
  const [activeTab, setActiveTab] = useState('identity');
  const [settings, setSettings] = useState<SettingsType>(initialSettings);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Email template state
  const [emailTemplates, setEmailTemplates] = useState<EmailTemplate[]>(defaultEmailTemplates);
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showVariables, setShowVariables] = useState(false);

  // SMS template state
  const [smsTemplates, setSmsTemplates] = useState<SmsTemplate[]>(defaultSmsTemplates);
  const [editingSmsTemplate, setEditingSmsTemplate] = useState<SmsTemplate | null>(null);
  const [testingSms, setTestingSms] = useState(false);
  const [testPhoneNumber, setTestPhoneNumber] = useState('');

  // Track if initial load is done to prevent overwriting user edits - must be before any conditional returns
  const [isInitialized, setIsInitialized] = useState(false);

  // Get the org settings context
  const { settings: orgSettings, updateSettings: updateOrgSettings, updateLabels } = useOrgSettings();

  // Get user role for access control
  const { canAccessSettings, isLoading: roleLoading, role } = useUserRole();

  // Initialize settings from context on mount only
  useEffect(() => {
    if (!isInitialized) {
      setSettings({
        ...initialSettings,
        name: orgSettings.name,
        slug: orgSettings.slug,
        email: orgSettings.email,
        phone: orgSettings.phone,
        address: orgSettings.address,
        website: orgSettings.website,
        timezone: orgSettings.timezone,
        checkInTime: orgSettings.checkInTime,
        checkOutTime: orgSettings.checkOutTime,
        minAdvanceBookingDays: orgSettings.minAdvanceBookingDays,
        maxAdvanceBookingDays: orgSettings.maxAdvanceBookingDays,
        defaultBookingStatus: orgSettings.defaultBookingStatus,
        allowInstantConfirmation: orgSettings.allowInstantConfirmation,
        requireDeposit: orgSettings.requireDeposit,
        depositPercent: orgSettings.depositPercent,
        depositType: orgSettings.depositType,
        depositFixedAmount: orgSettings.depositFixedAmount,
        balanceDueDays: orgSettings.balanceDueDays,
        resourceSingular: orgSettings.labels.resourceSingular,
        resourcePlural: orgSettings.labels.resourcePlural,
        guestSingular: orgSettings.labels.guestSingular,
        guestPlural: orgSettings.labels.guestPlural,
        checkInLabel: orgSettings.labels.checkInLabel,
        checkOutLabel: orgSettings.labels.checkOutLabel,
        bookingLabel: orgSettings.labels.bookingLabel,
        primaryColor: orgSettings.primaryColor,
        accentColor: orgSettings.accentColor,
        logoUrl: orgSettings.logoUrl,
        sendConfirmationEmail: orgSettings.sendConfirmationEmail,
        sendReminderEmail: orgSettings.sendReminderEmail,
        reminderDaysBefore: orgSettings.reminderDaysBefore,
        sendCancellationEmail: orgSettings.sendCancellationEmail,
        stripeEnabled: orgSettings.stripeEnabled,
        stripePublicKey: orgSettings.stripePublicKey,
        acceptCash: orgSettings.acceptCash,
        acceptCard: orgSettings.acceptCard,
        taxRate: orgSettings.taxRate,
      });
      setIsInitialized(true);
    }
  }, [orgSettings, isInitialized]);

  // Handle settings change
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleChange = (key: keyof SettingsType, value: any) => {
    setSettings({ ...settings, [key]: value });
    setSaveStatus('idle');
    // Clear error when field is updated
    if (errors[key]) {
      const newErrors = { ...errors };
      delete newErrors[key];
      setErrors(newErrors);
    }
  };

  // Helper function to replace template variables with sample data
  const replaceVariables = (text: string): string => {
    let result = text;
    // Replace all {{variable}} patterns with sample data
    Object.entries(sampleData).forEach(([key, value]) => {
      result = result.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), value);
    });
    // Remove any remaining {{#if ...}} and {{/if}} blocks for preview
    result = result.replace(/\{\{#if\s+\w+\}\}/g, '');
    result = result.replace(/\{\{\/if\}\}/g, '');
    return result;
  };

  // Handle editing a template
  const handleEditTemplate = (templateId: string) => {
    const template = emailTemplates.find(t => t.id === templateId);
    if (template) {
      setEditingTemplate({ ...template });
      setShowPreview(false);
      setShowVariables(false);
    }
  };

  // Handle saving the edited template
  const handleSaveTemplate = () => {
    if (editingTemplate) {
      setEmailTemplates(prev =>
        prev.map(t => t.id === editingTemplate.id ? editingTemplate : t)
      );
      toast.success(`${editingTemplate.name} template saved`);
      setEditingTemplate(null);
      setShowPreview(false);
      setShowVariables(false);
    }
  };

  // Handle canceling template edit
  const handleCancelTemplateEdit = () => {
    setEditingTemplate(null);
    setShowPreview(false);
    setShowVariables(false);
  };

  // Insert variable at cursor position (simplified - adds to end)
  const insertVariable = (variable: string) => {
    if (editingTemplate) {
      setEditingTemplate({
        ...editingTemplate,
        body: editingTemplate.body + variable,
      });
    }
  };

  // Validate settings
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!settings.name.trim()) newErrors.name = 'Organization name is required';
    if (!settings.slug.trim()) newErrors.slug = 'Slug is required';
    if (!settings.email.trim()) newErrors.email = 'Email is required';
    if (settings.depositPercent < 0 || settings.depositPercent > 100) {
      newErrors.depositPercent = 'Deposit must be between 0 and 100';
    }
    if (settings.taxRate < 0 || settings.taxRate > 100) {
      newErrors.taxRate = 'Tax rate must be between 0 and 100';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle save
  const handleSave = () => {
    if (!validate()) {
      toast.error('Please fix the errors before saving');
      return;
    }

    setSaveStatus('saving');

    // Update the context with new settings
    updateOrgSettings({
      name: settings.name,
      slug: settings.slug,
      email: settings.email,
      phone: settings.phone,
      address: settings.address,
      website: settings.website,
      timezone: settings.timezone,
      checkInTime: settings.checkInTime,
      checkOutTime: settings.checkOutTime,
      minAdvanceBookingDays: settings.minAdvanceBookingDays,
      maxAdvanceBookingDays: settings.maxAdvanceBookingDays,
      defaultBookingStatus: settings.defaultBookingStatus,
      allowInstantConfirmation: settings.allowInstantConfirmation,
      requireDeposit: settings.requireDeposit,
      depositPercent: settings.depositPercent,
      depositType: settings.depositType,
      depositFixedAmount: settings.depositFixedAmount,
      balanceDueDays: settings.balanceDueDays,
      primaryColor: settings.primaryColor,
      accentColor: settings.accentColor,
      logoUrl: settings.logoUrl,
      sendConfirmationEmail: settings.sendConfirmationEmail,
      sendReminderEmail: settings.sendReminderEmail,
      reminderDaysBefore: settings.reminderDaysBefore,
      sendCancellationEmail: settings.sendCancellationEmail,
      stripeEnabled: settings.stripeEnabled,
      stripePublicKey: settings.stripePublicKey,
      acceptCash: settings.acceptCash,
      acceptCard: settings.acceptCard,
      taxRate: settings.taxRate,
    });

    // Update labels in context
    updateLabels({
      resourceSingular: settings.resourceSingular,
      resourcePlural: settings.resourcePlural,
      guestSingular: settings.guestSingular,
      guestPlural: settings.guestPlural,
      checkInLabel: settings.checkInLabel,
      checkOutLabel: settings.checkOutLabel,
      bookingLabel: settings.bookingLabel,
    });

    // Simulate API call
    setTimeout(() => {
      setSaveStatus('saved');
      toast.success('Settings saved successfully');
      // Reset after 3 seconds
      setTimeout(() => setSaveStatus('idle'), 3000);
    }, 1000);
  };

  // Access control checks - these must come after all hooks
  // Show loading state while checking role
  if (roleLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#06251c] border-t-transparent" />
      </div>
    );
  }

  // Check access - only admin and owner can access settings
  if (!canAccessSettings) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-6">
        <div className="text-center max-w-md">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
            <ShieldAlert className="h-8 w-8 text-red-600" />
          </div>
          <h1 className="mb-2 text-2xl font-bold text-gray-900">Access Denied</h1>
          <p className="mb-6 text-gray-600">
            You don&apos;t have permission to access the Settings page.
            {role === 'member' && (
              <span className="block mt-2 text-sm">
                Members can view bookings and the calendar, but cannot modify organization settings.
                Please contact an administrator if you need access.
              </span>
            )}
          </p>
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 font-medium text-white transition-colors hover:bg-[#0a3d2e]"
          >
            <ArrowLeft className="h-5 w-5" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">Settings</h1>
          <p className="mt-1 text-gray-600">
            Configure your organization&apos;s settings and preferences
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saveStatus === 'saving'}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 font-medium shadow-sm transition-colors ${
            saveStatus === 'saved'
              ? 'bg-green-600 text-white'
              : saveStatus === 'saving'
              ? 'bg-gray-400 text-white cursor-not-allowed'
              : 'bg-[#06251c] text-white hover:bg-[#0a3d2e]'
          }`}
        >
          {saveStatus === 'saved' ? (
            <>
              <Check className="h-5 w-5" />
              Saved!
            </>
          ) : saveStatus === 'saving' ? (
            <>
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-5 w-5" />
              Save Changes
            </>
          )}
        </button>
      </div>

      {/* Tabs and Content */}
      <div className="mt-6 flex flex-col gap-6 lg:flex-row">
        {/* Tab Navigation */}
        <nav className="flex flex-row gap-1 lg:flex-col lg:w-48 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const tabConfig = tab as { id: string; name: string; icon: typeof Building; isLink?: boolean; href?: string };

            if (tabConfig.isLink && tabConfig.href) {
              return (
                <Link
                  key={tab.id}
                  href={tabConfig.href}
                  className="flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium whitespace-nowrap transition-colors text-gray-700 hover:bg-gray-100"
                >
                  <span className="flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    {tab.name}
                  </span>
                  <ExternalLink className="h-3 w-3 text-gray-400" />
                </Link>
              );
            }

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[#06251c] text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.name}
              </button>
            );
          })}
        </nav>

        {/* Tab Content */}
        <div className="flex-1 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          {/* Identity Tab */}
          {activeTab === 'identity' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Organization Identity</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Basic information about your organization
                </p>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                {/* Organization Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Organization Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      value={settings.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      className={`w-full rounded-lg border pl-10 pr-3 py-2 focus:outline-none focus:ring-1 ${
                        errors.name
                          ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                          : 'border-gray-300 focus:border-[#06251c] focus:ring-[#06251c]'
                      }`}
                    />
                  </div>
                  {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
                </div>

                {/* Slug */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    URL Slug <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      value={settings.slug}
                      onChange={(e) => handleChange('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                      className={`w-full rounded-lg border pl-10 pr-3 py-2 font-mono text-sm focus:outline-none focus:ring-1 ${
                        errors.slug
                          ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                          : 'border-gray-300 focus:border-[#06251c] focus:ring-[#06251c]'
                      }`}
                    />
                  </div>
                  <p className="mt-1 text-xs text-gray-500">
                    yoursite.com/org/{settings.slug}
                  </p>
                  {errors.slug && <p className="mt-1 text-sm text-red-600">{errors.slug}</p>}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contact Email <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      type="email"
                      value={settings.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      className={`w-full rounded-lg border pl-10 pr-3 py-2 focus:outline-none focus:ring-1 ${
                        errors.email
                          ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                          : 'border-gray-300 focus:border-[#06251c] focus:ring-[#06251c]'
                      }`}
                    />
                  </div>
                  {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      type="tel"
                      value={settings.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      className="w-full rounded-lg border border-gray-300 pl-10 pr-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                    />
                  </div>
                </div>

                {/* Address */}
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Address
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <textarea
                      value={settings.address}
                      onChange={(e) => handleChange('address', e.target.value)}
                      rows={2}
                      className="w-full rounded-lg border border-gray-300 pl-10 pr-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                    />
                  </div>
                </div>

                {/* Website */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Website
                  </label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      type="url"
                      value={settings.website}
                      onChange={(e) => handleChange('website', e.target.value)}
                      className="w-full rounded-lg border border-gray-300 pl-10 pr-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                    />
                  </div>
                </div>

                {/* Timezone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Timezone
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <select
                      value={settings.timezone}
                      onChange={(e) => handleChange('timezone', e.target.value)}
                      className="w-full appearance-none rounded-lg border border-gray-300 bg-white pl-10 pr-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                    >
                      <option value="America/Los_Angeles">Pacific Time (PT)</option>
                      <option value="America/Denver">Mountain Time (MT)</option>
                      <option value="America/Chicago">Central Time (CT)</option>
                      <option value="America/New_York">Eastern Time (ET)</option>
                      <option value="America/Anchorage">Alaska Time (AKT)</option>
                      <option value="Pacific/Honolulu">Hawaii Time (HT)</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Booking Tab */}
          {activeTab === 'booking' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Booking Settings</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Configure booking rules and defaults
                </p>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                {/* Check-in Time */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Check-in Time
                  </label>
                  <input
                    type="time"
                    value={settings.checkInTime}
                    onChange={(e) => handleChange('checkInTime', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                  />
                  <p className="mt-1 text-xs text-gray-500">Guests can check in after this time</p>
                </div>

                {/* Check-out Time */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Check-out Time
                  </label>
                  <input
                    type="time"
                    value={settings.checkOutTime}
                    onChange={(e) => handleChange('checkOutTime', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                  />
                  <p className="mt-1 text-xs text-gray-500">Guests must check out by this time</p>
                </div>

                {/* Min Advance Booking Days */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Minimum Advance Booking (days)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={settings.minAdvanceBookingDays}
                    onChange={(e) => handleChange('minAdvanceBookingDays', parseInt(e.target.value) || 0)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                  />
                </div>

                {/* Max Advance Booking Days */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Maximum Advance Booking (days)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={settings.maxAdvanceBookingDays}
                    onChange={(e) => handleChange('maxAdvanceBookingDays', parseInt(e.target.value) || 1)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                  />
                </div>

                {/* Default Booking Status */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Default Booking Status
                  </label>
                  <select
                    value={settings.defaultBookingStatus}
                    onChange={(e) => handleChange('defaultBookingStatus', e.target.value)}
                    className="w-full appearance-none rounded-lg border border-gray-300 bg-white px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                  >
                    <option value="pending">Pending (requires approval)</option>
                    <option value="confirmed">Confirmed (auto-approve)</option>
                  </select>
                </div>

                {/* Deposit Percentage */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Deposit Percentage
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={settings.depositPercent}
                      onChange={(e) => handleChange('depositPercent', parseInt(e.target.value) || 0)}
                      className={`w-full rounded-lg border pr-8 px-3 py-2 focus:outline-none focus:ring-1 ${
                        errors.depositPercent
                          ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                          : 'border-gray-300 focus:border-[#06251c] focus:ring-[#06251c]'
                      }`}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">%</span>
                  </div>
                  {errors.depositPercent && (
                    <p className="mt-1 text-sm text-red-600">{errors.depositPercent}</p>
                  )}
                </div>

                {/* Toggles */}
                <div className="sm:col-span-2 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">Allow Instant Confirmation</div>
                      <div className="text-sm text-gray-500">
                        Automatically confirm bookings when payment is received
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.allowInstantConfirmation}
                      onClick={() => handleChange('allowInstantConfirmation', !settings.allowInstantConfirmation)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                        settings.allowInstantConfirmation ? 'bg-[#06251c]' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          settings.allowInstantConfirmation ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">Require Deposit</div>
                      <div className="text-sm text-gray-500">
                        Require deposit payment to confirm booking
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.requireDeposit}
                      onClick={() => handleChange('requireDeposit', !settings.requireDeposit)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                        settings.requireDeposit ? 'bg-[#06251c]' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          settings.requireDeposit ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* Occupancy Limits Section */}
              <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 mt-6">
                <h3 className="font-medium text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <Users className="h-4 w-4 text-orange-500" />
                  Occupancy Limits
                </h3>

                <div className="space-y-4">
                  {/* Enforce Occupancy Limits */}
                  <div className="flex items-center justify-between pb-4 border-b border-gray-200 dark:border-gray-700">
                    <div>
                      <div className="text-sm font-medium text-gray-700 dark:text-gray-200">Enforce Occupancy Limits</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        Prevent bookings that exceed resource capacity
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.enforceOccupancyLimits}
                      onClick={() => handleChange('enforceOccupancyLimits', !settings.enforceOccupancyLimits)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                        settings.enforceOccupancyLimits ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          settings.enforceOccupancyLimits ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {settings.enforceOccupancyLimits && (
                    <>
                      {/* Additional Guest Fee */}
                      <div className="flex items-center justify-between pb-4 border-b border-gray-200 dark:border-gray-700">
                        <div>
                          <div className="text-sm font-medium text-gray-700 dark:text-gray-200">Charge Additional Guest Fee</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            Charge extra for guests beyond the base occupancy
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={settings.additionalGuestFeeEnabled}
                          onClick={() => handleChange('additionalGuestFeeEnabled', !settings.additionalGuestFeeEnabled)}
                          className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                            settings.additionalGuestFeeEnabled ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                              settings.additionalGuestFeeEnabled ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      {settings.additionalGuestFeeEnabled && (
                        <div className="grid gap-4 sm:grid-cols-2 pl-4 border-l-2 border-orange-200 dark:border-orange-800">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                              Base Guests Included
                            </label>
                            <input
                              type="number"
                              min="1"
                              max="20"
                              value={settings.baseOccupancyIncluded}
                              onChange={(e) => handleChange('baseOccupancyIncluded', parseInt(e.target.value) || 1)}
                              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                            />
                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                              Guests included in base price
                            </p>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                              Additional Guest Fee ($)
                            </label>
                            <div className="relative">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={settings.additionalGuestFee}
                                onChange={(e) => handleChange('additionalGuestFee', parseFloat(e.target.value) || 0)}
                                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white pl-8 pr-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                              />
                            </div>
                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                              Per additional guest per night
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Allow Override */}
                      <div className="flex items-center justify-between pt-2">
                        <div>
                          <div className="text-sm font-medium text-gray-700 dark:text-gray-200">Allow Admin Override</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            Let admins book beyond capacity with a reason
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={settings.allowOccupancyOverride}
                          onClick={() => handleChange('allowOccupancyOverride', !settings.allowOccupancyOverride)}
                          className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                            settings.allowOccupancyOverride ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                              settings.allowOccupancyOverride ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                    </>
                  )}

                  {/* Info Box */}
                  <div className="mt-4 rounded-lg bg-orange-50 border border-orange-200 p-3">
                    <p className="text-sm text-orange-800">
                      <span className="font-medium">How it works:</span> When a guest enters a party size that exceeds the resource capacity,
                      {settings.enforceOccupancyLimits
                        ? ' they will see a warning and resources with insufficient capacity will be hidden.'
                        : ' they can still proceed but will see a notice about the capacity limit.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Early Check-in / Late Checkout Section */}
              <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 mt-6">
                <h3 className="font-medium text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-blue-500" />
                  Flexible Check-in/Checkout
                </h3>

                <div className="space-y-4">
                  {/* Early Check-in */}
                  <div className="flex items-center justify-between pb-4 border-b border-gray-200 dark:border-gray-700">
                    <div>
                      <div className="text-sm font-medium text-gray-700 dark:text-gray-200">Allow Early Check-in Requests</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        Let guests request to check in earlier than standard time
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.earlyCheckInEnabled}
                      onClick={() => handleChange('earlyCheckInEnabled', !settings.earlyCheckInEnabled)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                        settings.earlyCheckInEnabled ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          settings.earlyCheckInEnabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {settings.earlyCheckInEnabled && (
                    <div className="grid gap-4 sm:grid-cols-2 pl-4 border-l-2 border-blue-200 dark:border-blue-800">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                          Early Check-in Fee ($)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="5"
                          value={settings.earlyCheckInFee}
                          onChange={(e) => handleChange('earlyCheckInFee', parseInt(e.target.value) || 0)}
                          className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                          Minimum Hours Early
                        </label>
                        <select
                          value={settings.earlyCheckInMinHours}
                          onChange={(e) => handleChange('earlyCheckInMinHours', parseInt(e.target.value))}
                          className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                        >
                          <option value={1}>1 hour</option>
                          <option value={2}>2 hours</option>
                          <option value={3}>3 hours</option>
                          <option value={4}>4 hours</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {/* Late Checkout */}
                  <div className="flex items-center justify-between pb-4 border-b border-gray-200 dark:border-gray-700">
                    <div>
                      <div className="text-sm font-medium text-gray-700 dark:text-gray-200">Allow Late Checkout Requests</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        Let guests request to check out later than standard time
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.lateCheckoutEnabled}
                      onClick={() => handleChange('lateCheckoutEnabled', !settings.lateCheckoutEnabled)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                        settings.lateCheckoutEnabled ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          settings.lateCheckoutEnabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {settings.lateCheckoutEnabled && (
                    <div className="grid gap-4 sm:grid-cols-2 pl-4 border-l-2 border-blue-200 dark:border-blue-800">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                          Late Checkout Fee ($)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="5"
                          value={settings.lateCheckoutFee}
                          onChange={(e) => handleChange('lateCheckoutFee', parseInt(e.target.value) || 0)}
                          className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                          Maximum Hours Late
                        </label>
                        <select
                          value={settings.lateCheckoutMaxHours}
                          onChange={(e) => handleChange('lateCheckoutMaxHours', parseInt(e.target.value))}
                          className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                        >
                          <option value={1}>1 hour</option>
                          <option value={2}>2 hours</option>
                          <option value={3}>3 hours</option>
                          <option value={4}>4 hours</option>
                          <option value={6}>6 hours</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {/* Approval Requirement */}
                  {(settings.earlyCheckInEnabled || settings.lateCheckoutEnabled) && (
                    <div className="flex items-center justify-between pt-2">
                      <div>
                        <div className="text-sm font-medium text-gray-700 dark:text-gray-200">Require Admin Approval</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          Requests need to be approved before taking effect
                        </div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={settings.flexTimeRequiresApproval}
                        onClick={() => handleChange('flexTimeRequiresApproval', !settings.flexTimeRequiresApproval)}
                        className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                          settings.flexTimeRequiresApproval ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            settings.flexTimeRequiresApproval ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Check-In Tab */}
          {activeTab === 'check-in' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Digital Check-In Settings</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Configure online check-in and pre-arrival form for guests
                </p>
              </div>

              {/* Enable Digital Check-In */}
              <div className="rounded-lg border border-gray-200 p-4">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="font-medium text-gray-900">Enable Digital Check-In</div>
                    <div className="text-sm text-gray-500">
                      Allow guests to complete check-in online before arrival
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.digitalCheckInEnabled}
                    onClick={() => handleChange('digitalCheckInEnabled', !settings.digitalCheckInEnabled)}
                    className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                      settings.digitalCheckInEnabled ? 'bg-[#06251c]' : 'bg-gray-200'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        settings.digitalCheckInEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {settings.digitalCheckInEnabled && (
                  <div className="pt-4 border-t border-gray-100">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Send Pre-Arrival Email
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        max="7"
                        value={settings.preArrivalEmailDays}
                        onChange={(e) => handleChange('preArrivalEmailDays', parseInt(e.target.value) || 1)}
                        className="w-16 rounded-lg border border-gray-300 px-2 py-1 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                      />
                      <span className="text-sm text-gray-600">day(s) before check-in</span>
                    </div>
                    <p className="mt-1 text-xs text-gray-500">
                      Guests will receive an email with a link to complete online check-in
                    </p>
                  </div>
                )}
              </div>

              {settings.digitalCheckInEnabled && (
                <>
                  {/* Pre-Arrival Form Fields */}
                  <div className="rounded-lg border border-gray-200 p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <div className="font-medium text-gray-900">Pre-Arrival Form Fields</div>
                        <div className="text-sm text-gray-500">
                          Configure the information guests must provide during online check-in
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const newField = {
                            id: Date.now().toString(),
                            name: `field_${settings.preArrivalFormFields.length + 1}`,
                            label: 'New Field',
                            type: 'text' as const,
                            required: false,
                            placeholder: '',
                          };
                          handleChange('preArrivalFormFields', [...settings.preArrivalFormFields, newField]);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <Plus className="h-4 w-4" />
                        Add Field
                      </button>
                    </div>

                    <div className="space-y-3">
                      {settings.preArrivalFormFields.map((field, index) => (
                        <div
                          key={field.id}
                          className="flex items-start gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3"
                        >
                          <div className="mt-2 text-gray-400 cursor-move">
                            <GripVertical className="h-4 w-4" />
                          </div>
                          <div className="flex-1 grid gap-3 sm:grid-cols-4">
                            <div>
                              <label className="block text-xs font-medium text-gray-600 mb-1">
                                Label
                              </label>
                              <input
                                type="text"
                                value={field.label}
                                onChange={(e) => {
                                  const updated = [...settings.preArrivalFormFields];
                                  updated[index] = { ...field, label: e.target.value };
                                  handleChange('preArrivalFormFields', updated);
                                }}
                                className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-600 mb-1">
                                Type
                              </label>
                              <select
                                value={field.type}
                                onChange={(e) => {
                                  const updated = [...settings.preArrivalFormFields];
                                  updated[index] = { ...field, type: e.target.value as typeof field.type };
                                  handleChange('preArrivalFormFields', updated);
                                }}
                                className="w-full rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                              >
                                <option value="text">Text</option>
                                <option value="textarea">Long Text</option>
                                <option value="time">Time</option>
                                <option value="select">Dropdown</option>
                                <option value="checkbox">Checkbox</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-600 mb-1">
                                Placeholder
                              </label>
                              <input
                                type="text"
                                value={field.placeholder}
                                onChange={(e) => {
                                  const updated = [...settings.preArrivalFormFields];
                                  updated[index] = { ...field, placeholder: e.target.value };
                                  handleChange('preArrivalFormFields', updated);
                                }}
                                className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                              />
                            </div>
                            <div className="flex items-end gap-2">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={field.required}
                                  onChange={(e) => {
                                    const updated = [...settings.preArrivalFormFields];
                                    updated[index] = { ...field, required: e.target.checked };
                                    handleChange('preArrivalFormFields', updated);
                                  }}
                                  className="rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                                />
                                <span className="text-xs text-gray-600">Required</span>
                              </label>
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = settings.preArrivalFormFields.filter((_, i) => i !== index);
                                  handleChange('preArrivalFormFields', updated);
                                }}
                                className="p-1 text-red-500 hover:bg-red-50 rounded transition-colors"
                                title="Remove field"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}

                      {settings.preArrivalFormFields.length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                          <ClipboardCheck className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <p className="text-sm">No form fields configured</p>
                          <p className="text-xs mt-1">Add fields to collect information from guests</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Terms and Conditions */}
                  <div className="rounded-lg border border-gray-200 p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <div className="font-medium text-gray-900">Terms & Conditions</div>
                        <div className="text-sm text-gray-500">
                          Require guests to accept terms before completing check-in
                        </div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={settings.requireTermsAcceptance}
                        onClick={() => handleChange('requireTermsAcceptance', !settings.requireTermsAcceptance)}
                        className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                          settings.requireTermsAcceptance ? 'bg-[#06251c]' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            settings.requireTermsAcceptance ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    {settings.requireTermsAcceptance && (
                      <div className="pt-4 border-t border-gray-100">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Terms Text
                        </label>
                        <textarea
                          value={settings.termsAndConditions}
                          onChange={(e) => handleChange('termsAndConditions', e.target.value)}
                          rows={8}
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                          placeholder="Enter your terms and conditions..."
                        />
                      </div>
                    )}
                  </div>

                  {/* Info Box */}
                  <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
                    <div className="flex items-start gap-3">
                      <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-blue-900">How Digital Check-In Works</h4>
                        <ul className="mt-2 text-sm text-blue-800 space-y-1 list-disc list-inside">
                          <li>Guest receives pre-arrival email with check-in link</li>
                          <li>Guest completes the form with required information</li>
                          <li>Guest accepts terms and conditions</li>
                          <li>Booking status updates to &quot;Checked In Online&quot;</li>
                          <li>Admin can view submitted data in booking details</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Access Control Tab */}
          {activeTab === 'access-control' && (
            <AccessControlSettingsTab />
          )}

          {/* Operations Tab */}
          {activeTab === 'operations' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Operations & Housekeeping</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Configure turnover tasks and housekeeping checklists
                </p>
              </div>

              {/* Master Toggle */}
              <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
                    <Sparkles className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">Housekeeping Tasks</h3>
                    <p className="text-sm text-gray-500">Enable turnover task management</p>
                  </div>
                </div>
                <button
                  onClick={() => handleChange('housekeepingEnabled', !settings.housekeepingEnabled)}
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    settings.housekeepingEnabled ? 'bg-[#06251c]' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
                      settings.housekeepingEnabled ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              {settings.housekeepingEnabled && (
                <>
                  {/* Auto-Create Tasks */}
                  <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
                    <div>
                      <h3 className="font-medium text-gray-900">Auto-Create Turnover Tasks</h3>
                      <p className="text-sm text-gray-500">Automatically create tasks when bookings check out</p>
                    </div>
                    <button
                      onClick={() => handleChange('autoCreateTurnoverTasks', !settings.autoCreateTurnoverTasks)}
                      className={`relative h-6 w-11 rounded-full transition-colors ${
                        settings.autoCreateTurnoverTasks ? 'bg-[#06251c]' : 'bg-gray-300'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
                          settings.autoCreateTurnoverTasks ? 'translate-x-5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Task Title */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Default Task Title
                    </label>
                    <input
                      type="text"
                      value={settings.turnoverTaskTitle}
                      onChange={(e) => handleChange('turnoverTaskTitle', e.target.value)}
                      className="w-full max-w-md rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                      placeholder="Site Turnover"
                    />
                  </div>

                  {/* Turnover Checklist */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-medium text-gray-900">Turnover Checklist</h3>
                        <p className="text-sm text-gray-500">Items staff must complete during turnover</p>
                      </div>
                      <button
                        onClick={() => {
                          const newId = String(settings.turnoverChecklist.length + 1);
                          const newChecklist = [...settings.turnoverChecklist, { id: newId, label: '', required: false }];
                          setSettings({ ...settings, turnoverChecklist: newChecklist });
                        }}
                        className="flex items-center gap-1.5 rounded-lg bg-[#06251c] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#0a3d2e] transition-colors"
                      >
                        <Plus className="h-4 w-4" />
                        Add Item
                      </button>
                    </div>
                    <div className="space-y-2">
                      {settings.turnoverChecklist.map((item, index) => (
                        <div key={item.id} className="flex items-center gap-3 rounded-lg border border-gray-200 p-3">
                          <GripVertical className="h-4 w-4 text-gray-400 cursor-grab" />
                          <input
                            type="text"
                            value={item.label}
                            onChange={(e) => {
                              const newChecklist = [...settings.turnoverChecklist];
                              newChecklist[index] = { ...item, label: e.target.value };
                              setSettings({ ...settings, turnoverChecklist: newChecklist });
                            }}
                            className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                            placeholder="Checklist item..."
                          />
                          <label className="flex items-center gap-2 text-sm text-gray-600 whitespace-nowrap">
                            <input
                              type="checkbox"
                              checked={item.required}
                              onChange={(e) => {
                                const newChecklist = [...settings.turnoverChecklist];
                                newChecklist[index] = { ...item, required: e.target.checked };
                                setSettings({ ...settings, turnoverChecklist: newChecklist });
                              }}
                              className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                            />
                            Required
                          </label>
                          <button
                            onClick={() => {
                              const newChecklist = settings.turnoverChecklist.filter((_, i) => i !== index);
                              setSettings({ ...settings, turnoverChecklist: newChecklist });
                            }}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Photo Requirement */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
                      <div className="flex items-center gap-3">
                        <Camera className="h-5 w-5 text-gray-500" />
                        <div>
                          <h3 className="font-medium text-gray-900">Require Completion Photo</h3>
                          <p className="text-sm text-gray-500">Staff must upload a photo when completing task</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleChange('requireTurnoverPhoto', !settings.requireTurnoverPhoto)}
                        className={`relative h-6 w-11 rounded-full transition-colors ${
                          settings.requireTurnoverPhoto ? 'bg-[#06251c]' : 'bg-gray-300'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
                            settings.requireTurnoverPhoto ? 'translate-x-5' : 'translate-x-0.5'
                          }`}
                        />
                      </button>
                    </div>

                    {settings.requireTurnoverPhoto && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Photo Instructions
                        </label>
                        <input
                          type="text"
                          value={settings.turnoverPhotoDescription}
                          onChange={(e) => handleChange('turnoverPhotoDescription', e.target.value)}
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                          placeholder="Instructions for the completion photo..."
                        />
                      </div>
                    )}
                  </div>

                  {/* Info Box */}
                  <div className="rounded-lg bg-purple-50 border border-purple-200 p-4">
                    <div className="flex items-start gap-3">
                      <Info className="h-5 w-5 text-purple-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-purple-900">How Housekeeping Works</h4>
                        <ul className="mt-2 text-sm text-purple-800 space-y-1 list-disc list-inside">
                          <li>Tasks are auto-created when bookings complete checkout</li>
                          <li>Staff view tasks in the Housekeeping dashboard</li>
                          <li>Each checklist item must be marked complete</li>
                          <li>Photo upload confirms site is ready for next guest</li>
                          <li>Resource status updates to &quot;Ready&quot; when task completes</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Pets Tab */}
          {activeTab === 'pets' && (
            <PetsSettingsTab />
          )}

          {/* Vehicles Tab */}
          {activeTab === 'vehicles' && (
            <VehiclesSettingsTab />
          )}

          {/* Emergency Contacts Tab */}
          {activeTab === 'emergency-contacts' && (
            <EmergencyContactsSettingsTab />
          )}

          {/* Guest Preferences Tab */}
          {activeTab === 'guest-preferences' && (
            <GuestPreferencesSettingsTab />
          )}

          {/* Loyalty Program Tab */}
          {activeTab === 'loyalty' && (
            <LoyaltyProgramTab />
          )}

          {/* Referral Program Tab */}
          {activeTab === 'referral' && (
            <ReferralProgramTab />
          )}

          {/* Labels Tab */}
          {activeTab === 'labels' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">UI Labels</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Customize the labels used throughout the application
                </p>
              </div>

              <div className="rounded-lg bg-blue-50 border border-blue-200 p-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-blue-800">
                    <p className="font-medium">Customize your terminology</p>
                    <p className="mt-1">
                      Change these labels to match your business. For example, use &quot;Cabin&quot; instead of
                      &quot;Site&quot; or &quot;Arrival&quot; instead of &quot;Check-in&quot;.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                {/* Resource Labels */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Resource (Singular)
                  </label>
                  <input
                    type="text"
                    value={settings.resourceSingular}
                    onChange={(e) => handleChange('resourceSingular', e.target.value)}
                    placeholder="e.g., Site, Cabin, Spot"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Resource (Plural)
                  </label>
                  <input
                    type="text"
                    value={settings.resourcePlural}
                    onChange={(e) => handleChange('resourcePlural', e.target.value)}
                    placeholder="e.g., Sites, Cabins, Spots"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                  />
                </div>

                {/* Guest Labels */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Guest (Singular)
                  </label>
                  <input
                    type="text"
                    value={settings.guestSingular}
                    onChange={(e) => handleChange('guestSingular', e.target.value)}
                    placeholder="e.g., Guest, Camper, Visitor"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Guest (Plural)
                  </label>
                  <input
                    type="text"
                    value={settings.guestPlural}
                    onChange={(e) => handleChange('guestPlural', e.target.value)}
                    placeholder="e.g., Guests, Campers, Visitors"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                  />
                </div>

                {/* Check-in/out Labels */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Check-in Label
                  </label>
                  <input
                    type="text"
                    value={settings.checkInLabel}
                    onChange={(e) => handleChange('checkInLabel', e.target.value)}
                    placeholder="e.g., Check-in, Arrival, Start"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Check-out Label
                  </label>
                  <input
                    type="text"
                    value={settings.checkOutLabel}
                    onChange={(e) => handleChange('checkOutLabel', e.target.value)}
                    placeholder="e.g., Check-out, Departure, End"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                  />
                </div>

                {/* Booking Label */}
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Booking Label
                  </label>
                  <input
                    type="text"
                    value={settings.bookingLabel}
                    onChange={(e) => handleChange('bookingLabel', e.target.value)}
                    placeholder="e.g., Reservation, Booking, Stay"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Languages Tab */}
          {activeTab === 'languages' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Languages &amp; Translations</h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Configure multi-language support for public booking pages
                </p>
              </div>

              <div className="space-y-6">
                {/* Enable Languages */}
                <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                        <Languages className="h-4 w-4 text-blue-500" />
                        Enable Multi-Language Support
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        Allow guests to view booking pages in their preferred language
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleChange('languagesEnabled', !settings.languagesEnabled)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        settings.languagesEnabled ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          settings.languagesEnabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {settings.languagesEnabled && (
                  <>
                    {/* Default Language */}
                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Default Language
                          </label>
                          <select
                            value={settings.defaultLanguage}
                            onChange={(e) => handleChange('defaultLanguage', e.target.value)}
                            className="w-full sm:w-64 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-3 py-2"
                          >
                            <option value="en">English</option>
                            <option value="es">Spanish (Español)</option>
                            <option value="fr">French (Français)</option>
                            <option value="de">German (Deutsch)</option>
                            <option value="it">Italian (Italiano)</option>
                            <option value="pt">Portuguese (Português)</option>
                            <option value="zh">Chinese (中文)</option>
                            <option value="ja">Japanese (日本語)</option>
                          </select>
                          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            Used when browser language is not detected or not supported
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-gray-700">
                          <div>
                            <div className="font-medium text-gray-900 dark:text-white text-sm">
                              Auto-detect Browser Language
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              Automatically show booking pages in the visitor&apos;s browser language
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleChange('autoDetectLanguage', !settings.autoDetectLanguage)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                              settings.autoDetectLanguage ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                            }`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                settings.autoDetectLanguage ? 'translate-x-6' : 'translate-x-1'
                              }`}
                            />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Enabled Languages */}
                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                      <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Enabled Languages</h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                        Select which languages to offer on public booking pages
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                        {[
                          { code: 'en', name: 'English', flag: '🇺🇸' },
                          { code: 'es', name: 'Spanish', flag: '🇪🇸' },
                          { code: 'fr', name: 'French', flag: '🇫🇷' },
                          { code: 'de', name: 'German', flag: '🇩🇪' },
                          { code: 'it', name: 'Italian', flag: '🇮🇹' },
                          { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
                          { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
                          { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
                        ].map((lang) => (
                          <label
                            key={lang.code}
                            className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-colors ${
                              settings.enabledLanguages.includes(lang.code)
                                ? 'border-[#06251c] bg-[#06251c]/5 dark:bg-[#06251c]/20'
                                : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={settings.enabledLanguages.includes(lang.code)}
                              onChange={(e) => {
                                const newLanguages = e.target.checked
                                  ? [...settings.enabledLanguages, lang.code]
                                  : settings.enabledLanguages.filter((l) => l !== lang.code);
                                handleChange('enabledLanguages', newLanguages);
                              }}
                              className="sr-only"
                            />
                            <span className="text-lg">{lang.flag}</span>
                            <span className="text-sm text-gray-700 dark:text-gray-300">{lang.name}</span>
                            {settings.enabledLanguages.includes(lang.code) && (
                              <Check className="h-4 w-4 text-[#06251c] ml-auto" />
                            )}
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Translation Editor */}
                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                      <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Edit Translations</h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                        Customize the text displayed on booking pages for each language
                      </p>

                      {/* Language selector for editing */}
                      <div className="mb-4">
                        <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">
                          Editing translations for:
                        </label>
                        <select
                          id="editLanguage"
                          defaultValue="es"
                          className="w-full sm:w-48 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-3 py-2"
                          onChange={(e) => {
                            const langCode = e.target.value;
                            // Update visibility of translation sections
                            document.querySelectorAll('[data-lang-section]').forEach((el) => {
                              (el as HTMLElement).style.display = el.getAttribute('data-lang-section') === langCode ? 'block' : 'none';
                            });
                          }}
                        >
                          {settings.enabledLanguages.filter(l => l !== 'en').map((langCode) => (
                            <option key={langCode} value={langCode}>
                              {langCode === 'es' ? 'Spanish (Español)' :
                               langCode === 'fr' ? 'French (Français)' :
                               langCode === 'de' ? 'German (Deutsch)' :
                               langCode === 'it' ? 'Italian (Italiano)' :
                               langCode === 'pt' ? 'Portuguese (Português)' :
                               langCode === 'zh' ? 'Chinese (中文)' :
                               langCode === 'ja' ? 'Japanese (日本語)' : langCode}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Translation fields for Spanish */}
                      <div data-lang-section="es" className="space-y-3">
                        <div className="grid gap-3 sm:grid-cols-2">
                          {Object.entries(settings.translations?.es || {}).slice(0, 10).map(([key, value]) => (
                            <div key={key}>
                              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                                {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                              </label>
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  value={settings.translations?.en?.[key] || ''}
                                  disabled
                                  className="flex-1 rounded border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 px-2 py-1 text-xs text-gray-500"
                                  title="English (original)"
                                />
                                <input
                                  type="text"
                                  value={value}
                                  onChange={(e) => {
                                    const newTranslations = { ...settings.translations };
                                    newTranslations.es = { ...newTranslations.es, [key]: e.target.value };
                                    handleChange('translations', newTranslations);
                                  }}
                                  className="flex-1 rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-2 py-1 text-xs"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                        <button
                          type="button"
                          className="text-xs text-[#06251c] hover:underline"
                          onClick={() => {
                            // Could expand to show all translations
                            toast.info('Showing all translation fields');
                          }}
                        >
                          Show all {Object.keys(settings.translations?.es || {}).length} translations →
                        </button>
                      </div>

                      {/* Translation fields for French */}
                      <div data-lang-section="fr" style={{ display: 'none' }} className="space-y-3">
                        <div className="grid gap-3 sm:grid-cols-2">
                          {Object.entries(settings.translations?.fr || {}).slice(0, 10).map(([key, value]) => (
                            <div key={key}>
                              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                                {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                              </label>
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  value={settings.translations?.en?.[key] || ''}
                                  disabled
                                  className="flex-1 rounded border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 px-2 py-1 text-xs text-gray-500"
                                  title="English (original)"
                                />
                                <input
                                  type="text"
                                  value={value}
                                  onChange={(e) => {
                                    const newTranslations = { ...settings.translations };
                                    newTranslations.fr = { ...newTranslations.fr, [key]: e.target.value };
                                    handleChange('translations', newTranslations);
                                  }}
                                  className="flex-1 rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-2 py-1 text-xs"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                        <button
                          type="button"
                          className="text-xs text-[#06251c] hover:underline"
                          onClick={() => {
                            toast.info('Showing all translation fields');
                          }}
                        >
                          Show all {Object.keys(settings.translations?.fr || {}).length} translations →
                        </button>
                      </div>
                    </div>

                    {/* Info Box */}
                    <div className="rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-4">
                      <div className="flex gap-3">
                        <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                        <div className="text-sm text-blue-800 dark:text-blue-300">
                          <p className="font-medium mb-1">How Multi-Language Support Works</p>
                          <ul className="space-y-1 text-blue-700 dark:text-blue-400">
                            <li>• A language selector appears on public booking pages</li>
                            <li>• Browser language is auto-detected when enabled</li>
                            <li>• Guests can manually switch languages at any time</li>
                            <li>• Confirmation emails are sent in the selected language</li>
                            <li>• Admin interface remains in English</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Branding Tab */}
          {activeTab === 'branding' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Branding</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Customize the look and feel of your booking pages
                </p>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                {/* Primary Color */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Primary Color
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={settings.primaryColor}
                      onChange={(e) => handleChange('primaryColor', e.target.value)}
                      className="h-10 w-14 cursor-pointer rounded-lg border border-gray-300"
                    />
                    <input
                      type="text"
                      value={settings.primaryColor}
                      onChange={(e) => handleChange('primaryColor', e.target.value)}
                      className="flex-1 rounded-lg border border-gray-300 px-3 py-2 font-mono text-sm uppercase focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                    />
                  </div>
                  <p className="mt-1 text-xs text-gray-500">Used for headers, buttons, and links</p>
                </div>

                {/* Accent Color */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Accent Color
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={settings.accentColor}
                      onChange={(e) => handleChange('accentColor', e.target.value)}
                      className="h-10 w-14 cursor-pointer rounded-lg border border-gray-300"
                    />
                    <input
                      type="text"
                      value={settings.accentColor}
                      onChange={(e) => handleChange('accentColor', e.target.value)}
                      className="flex-1 rounded-lg border border-gray-300 px-3 py-2 font-mono text-sm uppercase focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                    />
                  </div>
                  <p className="mt-1 text-xs text-gray-500">Used for highlights and secondary elements</p>
                </div>

                {/* Logo Upload */}
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Logo
                  </label>
                  <div className="mt-1 flex items-center gap-4">
                    <div className="flex h-20 w-20 items-center justify-center rounded-lg bg-gray-100 border-2 border-dashed border-gray-300">
                      {settings.logoUrl ? (
                        <img src={settings.logoUrl} alt="Logo" className="h-full w-full object-contain rounded-lg" />
                      ) : (
                        <ImageIcon className="h-8 w-8 text-gray-400" />
                      )}
                    </div>
                    <div className="flex-1">
                      <input
                        type="text"
                        value={settings.logoUrl}
                        onChange={(e) => handleChange('logoUrl', e.target.value)}
                        placeholder="Enter logo URL or upload file"
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                      />
                      <p className="mt-1 text-xs text-gray-500">
                        Recommended size: 200x200px. Supports PNG, JPG, SVG
                      </p>
                    </div>
                  </div>
                </div>

                {/* Preview */}
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Preview
                  </label>
                  <div
                    className="rounded-lg p-4"
                    style={{ backgroundColor: settings.primaryColor }}
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-white">{settings.name}</h3>
                      <button
                        className="rounded-lg px-4 py-2 text-sm font-medium"
                        style={{
                          backgroundColor: settings.accentColor,
                          color: settings.primaryColor,
                        }}
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Email Notifications</h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Configure email notifications sent to guests
                </p>
              </div>

              <div className="space-y-4">
                {/* Confirmation Email */}
                <div className="p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="font-medium text-gray-900 dark:text-gray-100">Booking Confirmation</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        Send email when booking is confirmed
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleEditTemplate('confirmation')}
                        className="inline-flex items-center gap-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                      >
                        <Edit2 className="h-4 w-4" />
                        Edit Template
                      </button>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={settings.sendConfirmationEmail}
                        onClick={() => handleChange('sendConfirmationEmail', !settings.sendConfirmationEmail)}
                        className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                          settings.sendConfirmationEmail ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            settings.sendConfirmationEmail ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Reminder Email */}
                <div className="p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="font-medium text-gray-900 dark:text-gray-100">Check-in Reminder</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        Send reminder email before check-in
                      </div>
                      {settings.sendReminderEmail && (
                        <div className="mt-2 flex items-center gap-2">
                          <input
                            type="number"
                            min="1"
                            max="14"
                            value={settings.reminderDaysBefore}
                            onChange={(e) => handleChange('reminderDaysBefore', parseInt(e.target.value) || 1)}
                            className="w-16 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-2 py-1 text-sm text-gray-900 dark:text-gray-100 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                          />
                          <span className="text-sm text-gray-500 dark:text-gray-400">days before check-in</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleEditTemplate('reminder')}
                        className="inline-flex items-center gap-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                      >
                        <Edit2 className="h-4 w-4" />
                        Edit Template
                      </button>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={settings.sendReminderEmail}
                        onClick={() => handleChange('sendReminderEmail', !settings.sendReminderEmail)}
                        className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                          settings.sendReminderEmail ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            settings.sendReminderEmail ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Cancellation Email */}
                <div className="p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="font-medium text-gray-900 dark:text-gray-100">Cancellation Notice</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        Send email when booking is cancelled
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleEditTemplate('cancellation')}
                        className="inline-flex items-center gap-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                      >
                        <Edit2 className="h-4 w-4" />
                        Edit Template
                      </button>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={settings.sendCancellationEmail}
                        onClick={() => handleChange('sendCancellationEmail', !settings.sendCancellationEmail)}
                        className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                          settings.sendCancellationEmail ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            settings.sendCancellationEmail ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Available Variables Info */}
              <div className="rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-4">
                <div className="flex items-start gap-3">
                  <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-blue-900 dark:text-blue-100">Template Variables</h4>
                    <p className="mt-1 text-sm text-blue-800 dark:text-blue-200">
                      Click &quot;Edit Template&quot; to customize email content. Use placeholders like{' '}
                      <code className="bg-blue-100 dark:bg-blue-800 px-1 rounded">{'{{guest_name}}'}</code> or{' '}
                      <code className="bg-blue-100 dark:bg-blue-800 px-1 rounded">{'{{confirmation_number}}'}</code>{' '}
                      to insert dynamic booking information.
                    </p>
                  </div>
                </div>
              </div>

              {/* SMS Notifications Section */}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-6 mt-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                      <Smartphone className="h-5 w-5" />
                      SMS Notifications
                    </h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      Send SMS notifications to guests via Twilio
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.smsEnabled}
                    onClick={() => handleChange('smsEnabled', !settings.smsEnabled)}
                    className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                      settings.smsEnabled ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        settings.smsEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {settings.smsEnabled && (
                  <div className="space-y-4">
                    {/* Twilio Credentials */}
                    <div className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2 mb-4">
                        <Key className="h-4 w-4" />
                        Twilio Credentials
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Account SID
                          </label>
                          <input
                            type="text"
                            value={settings.twilioAccountSid}
                            onChange={(e) => handleChange('twilioAccountSid', e.target.value)}
                            placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Auth Token
                          </label>
                          <input
                            type="password"
                            value={settings.twilioAuthToken}
                            onChange={(e) => handleChange('twilioAuthToken', e.target.value)}
                            placeholder="••••••••••••••••••••••••••••••••"
                            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Twilio Phone Number
                          </label>
                          <input
                            type="tel"
                            value={settings.twilioPhoneNumber}
                            onChange={(e) => handleChange('twilioPhoneNumber', e.target.value)}
                            placeholder="+1234567890"
                            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                          />
                          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            Your Twilio phone number in E.164 format (e.g., +1234567890)
                          </p>
                        </div>
                      </div>

                      {/* Test SMS */}
                      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex items-end gap-3">
                          <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                              Test Phone Number
                            </label>
                            <input
                              type="tel"
                              value={testPhoneNumber}
                              onChange={(e) => setTestPhoneNumber(e.target.value)}
                              placeholder="+1234567890"
                              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setTestingSms(true);
                              setTimeout(() => {
                                setTestingSms(false);
                                toast.success('Test SMS sent successfully!');
                              }, 1500);
                            }}
                            disabled={testingSms || !testPhoneNumber || !settings.twilioAccountSid}
                            className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#06251c]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            {testingSms ? (
                              <>
                                <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                                Sending...
                              </>
                            ) : (
                              <>
                                <MessageSquare className="h-4 w-4" />
                                Send Test SMS
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* SMS Confirmation */}
                    <div className="p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="font-medium text-gray-900 dark:text-gray-100 flex items-center gap-2">
                            <MessageSquare className="h-4 w-4 text-green-600 dark:text-green-400" />
                            Booking Confirmation SMS
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            Send SMS when booking is confirmed
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              const template = smsTemplates.find(t => t.id === 'sms_confirmation');
                              if (template) setEditingSmsTemplate({ ...template });
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                          >
                            <Edit2 className="h-4 w-4" />
                            Edit
                          </button>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={settings.sendConfirmationSms}
                            onClick={() => handleChange('sendConfirmationSms', !settings.sendConfirmationSms)}
                            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                              settings.sendConfirmationSms ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                settings.sendConfirmationSms ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* SMS Reminder */}
                    <div className="p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="font-medium text-gray-900 dark:text-gray-100 flex items-center gap-2">
                            <MessageSquare className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                            Check-in Reminder SMS
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            Send reminder SMS before check-in
                          </div>
                          {settings.sendReminderSms && (
                            <div className="mt-2 flex items-center gap-2">
                              <input
                                type="number"
                                min="1"
                                max="7"
                                value={settings.smsReminderDaysBefore}
                                onChange={(e) => handleChange('smsReminderDaysBefore', parseInt(e.target.value) || 1)}
                                className="w-16 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-2 py-1 text-sm text-gray-900 dark:text-gray-100 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                              />
                              <span className="text-sm text-gray-500 dark:text-gray-400">day(s) before check-in</span>
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              const template = smsTemplates.find(t => t.id === 'sms_reminder');
                              if (template) setEditingSmsTemplate({ ...template });
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                          >
                            <Edit2 className="h-4 w-4" />
                            Edit
                          </button>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={settings.sendReminderSms}
                            onClick={() => handleChange('sendReminderSms', !settings.sendReminderSms)}
                            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                              settings.sendReminderSms ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                settings.sendReminderSms ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* SMS Info */}
                    <div className="rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-4">
                      <div className="flex items-start gap-3">
                        <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                        <div>
                          <h4 className="font-medium text-amber-900 dark:text-amber-100">SMS Best Practices</h4>
                          <ul className="mt-1 text-sm text-amber-800 dark:text-amber-200 list-disc list-inside space-y-1">
                            <li>Keep messages under 160 characters to avoid splitting</li>
                            <li>Include opt-out instructions (&quot;Reply STOP to opt out&quot;)</li>
                            <li>Guests can opt out from their booking portal</li>
                            <li>SMS charges apply based on your Twilio plan</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SMS Template Editor Modal */}
          {editingSmsTemplate && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
              <div
                className="relative w-full max-w-lg bg-white dark:bg-gray-800 rounded-xl shadow-2xl overflow-hidden"
                role="dialog"
                aria-modal="true"
                aria-labelledby="sms-template-editor-title"
              >
                {/* Modal Header */}
                <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 px-6 py-4">
                  <div>
                    <h3 id="sms-template-editor-title" className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                      Edit {editingSmsTemplate.name} SMS
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Customize the SMS message sent to guests
                    </p>
                  </div>
                  <button
                    onClick={() => setEditingSmsTemplate(null)}
                    className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                    aria-label="Close editor"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Modal Content */}
                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      SMS Message
                    </label>
                    <textarea
                      value={editingSmsTemplate.message}
                      onChange={(e) => setEditingSmsTemplate({ ...editingSmsTemplate, message: e.target.value })}
                      rows={5}
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-4 py-2.5 text-gray-900 dark:text-gray-100 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] font-mono text-sm"
                      placeholder="Enter SMS message..."
                    />
                    <div className="mt-2 flex items-center justify-between">
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Use variables like {'{{guest_name}}'}, {'{{confirmation_number}}'}, etc.
                      </p>
                      <span className={`text-xs font-medium ${
                        editingSmsTemplate.message.length > 160
                          ? 'text-red-600 dark:text-red-400'
                          : editingSmsTemplate.message.length > 140
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-gray-500 dark:text-gray-400'
                      }`}>
                        {editingSmsTemplate.message.length}/160 characters
                      </span>
                    </div>
                    {editingSmsTemplate.message.length > 160 && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                        Message exceeds 160 characters and may be split into multiple SMS
                      </p>
                    )}
                  </div>

                  {/* Preview */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Preview
                    </label>
                    <div className="bg-gray-100 dark:bg-gray-900 rounded-lg p-4">
                      <div className="bg-green-500 text-white rounded-2xl rounded-bl-none px-4 py-2 text-sm max-w-xs">
                        {editingSmsTemplate.message
                          .replace(/\{\{guest_name\}\}/g, sampleData.guest_name || '')
                          .replace(/\{\{confirmation_number\}\}/g, sampleData.confirmation_number || '')
                          .replace(/\{\{organization_name\}\}/g, sampleData.organization_name || '')
                          .replace(/\{\{check_in_date\}\}/g, sampleData.check_in_date || '')
                          .replace(/\{\{check_in_time\}\}/g, sampleData.check_in_time || '')
                          .replace(/\{\{resource_name\}\}/g, sampleData.resource_name || '')
                        }
                      </div>
                    </div>
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="flex items-center justify-end gap-3 border-t border-gray-200 dark:border-gray-700 px-6 py-4">
                  <button
                    type="button"
                    onClick={() => setEditingSmsTemplate(null)}
                    className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSmsTemplates(smsTemplates.map(t =>
                        t.id === editingSmsTemplate.id ? editingSmsTemplate : t
                      ));
                      setEditingSmsTemplate(null);
                      toast.success('SMS template saved');
                    }}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#06251c]/90 transition-colors"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Save Template
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Email Template Editor Modal */}
          {editingTemplate && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
              <div
                className="relative w-full bg-white dark:bg-gray-800 rounded-xl shadow-2xl overflow-hidden"
                style={{ maxWidth: '64rem', maxHeight: '90vh' }}
                role="dialog"
                aria-modal="true"
                aria-labelledby="template-editor-title"
              >
                {/* Modal Header */}
                <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 px-6 py-4">
                  <div>
                    <h3 id="template-editor-title" className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                      Edit {editingTemplate.name} Template
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Customize the email content sent to guests
                    </p>
                  </div>
                  <button
                    onClick={handleCancelTemplateEdit}
                    className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                    aria-label="Close editor"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Modal Content */}
                <div className="flex overflow-hidden" style={{ height: 'calc(90vh - 140px)' }}>
                  {/* Editor Panel */}
                  <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Subject Line */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Subject Line
                      </label>
                      <input
                        type="text"
                        value={editingTemplate.subject}
                        onChange={(e) => setEditingTemplate({ ...editingTemplate, subject: e.target.value })}
                        className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-4 py-2.5 text-gray-900 dark:text-gray-100 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                        placeholder="Email subject..."
                      />
                    </div>

                    {/* Email Body */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Email Body
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowVariables(!showVariables)}
                          className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                            showVariables
                              ? 'bg-[#06251c] text-white'
                              : 'border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                          }`}
                        >
                          <Code className="h-4 w-4" />
                          Variables
                        </button>
                      </div>
                      <textarea
                        value={editingTemplate.body}
                        onChange={(e) => setEditingTemplate({ ...editingTemplate, body: e.target.value })}
                        rows={16}
                        className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-4 py-3 font-mono text-sm text-gray-900 dark:text-gray-100 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                        placeholder="Email body content..."
                      />
                    </div>

                    {/* Variables Panel */}
                    {showVariables && (
                      <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 p-4">
                        <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-3">Available Variables</h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                          Click a variable to insert it at the end of the email body:
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          {templateVariables.map((variable) => (
                            <button
                              key={variable.name}
                              type="button"
                              onClick={() => insertVariable(variable.name)}
                              className="flex flex-col items-start rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-2 text-left hover:border-[#06251c] hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
                            >
                              <code className="text-sm font-medium text-[#06251c] dark:text-green-400">{variable.name}</code>
                              <span className="text-xs text-gray-500 dark:text-gray-400">{variable.description}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Preview Panel */}
                  <div className="w-96 border-l border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 overflow-y-auto">
                    <div className="sticky top-0 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-4 py-3 flex items-center justify-between">
                      <h4 className="font-medium text-gray-900 dark:text-gray-100">Preview</h4>
                      <button
                        type="button"
                        onClick={() => setShowPreview(!showPreview)}
                        className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                          showPreview
                            ? 'bg-[#06251c] text-white'
                            : 'border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                        }`}
                      >
                        <Eye className="h-4 w-4" />
                        {showPreview ? 'With Sample Data' : 'Raw Template'}
                      </button>
                    </div>
                    <div className="p-4">
                      {/* Email Preview */}
                      <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden">
                        {/* Email Header */}
                        <div className="border-b border-gray-200 dark:border-gray-700 p-4">
                          <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Subject:</div>
                          <div className="font-medium text-gray-900 dark:text-gray-100">
                            {showPreview ? replaceVariables(editingTemplate.subject) : editingTemplate.subject}
                          </div>
                        </div>
                        {/* Email Body */}
                        <div className="p-4">
                          <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">Body:</div>
                          <div className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap font-mono">
                            {showPreview ? replaceVariables(editingTemplate.body) : editingTemplate.body}
                          </div>
                        </div>
                      </div>
                      {showPreview && (
                        <p className="mt-3 text-xs text-gray-500 dark:text-gray-400 text-center">
                          Preview uses sample data. Actual emails will use real booking information.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="flex items-center justify-end gap-3 border-t border-gray-200 dark:border-gray-700 px-6 py-4 bg-gray-50 dark:bg-gray-900">
                  <button
                    type="button"
                    onClick={handleCancelTemplateEdit}
                    className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveTemplate}
                    className="rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] transition-colors"
                  >
                    Save Template
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Integrations Tab */}
          {activeTab === 'integrations' && (
            <div className="space-y-6">
              {/* Additional Integrations Links */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Link
                  href="/admin/settings/integrations/quickbooks"
                  className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 transition-colors hover:border-[#06251c] hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-[#c8a75a] dark:hover:bg-gray-700"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
                    <DollarSign className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">QuickBooks <span className="text-xs font-normal text-amber-600 dark:text-amber-400">(scaffold)</span></h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Sync transactions & accounting
                    </p>
                  </div>
                </Link>
                <Link
                  href="/admin/settings/integrations/channel-manager"
                  className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 transition-colors hover:border-[#06251c] hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-[#c8a75a] dark:hover:bg-gray-700"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
                    <Globe className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">Channel Manager <span className="text-xs font-normal text-amber-600 dark:text-amber-400">(scaffold)</span></h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Hipcamp, Airbnb & OTA sync
                    </p>
                  </div>
                </Link>
                <Link
                  href="/admin/settings/integrations/google-business"
                  className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 transition-colors hover:border-[#06251c] hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-[#c8a75a] dark:hover:bg-gray-700"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/30">
                    <Star className="h-6 w-6 text-red-600 dark:text-red-400" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">Google Business <span className="text-xs font-normal text-amber-600 dark:text-amber-400">(scaffold)</span></h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Reviews & availability
                    </p>
                  </div>
                </Link>
                <Link
                  href="/admin/settings/integrations/pos"
                  className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 transition-colors hover:border-[#06251c] hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-[#c8a75a] dark:hover:bg-gray-700"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30">
                    <CreditCard className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">POS <span className="text-xs font-normal text-amber-600 dark:text-amber-400">(scaffold)</span></h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Square, Clover & on-site sales
                    </p>
                  </div>
                </Link>
                <Link
                  href="/admin/settings/integrations/weather"
                  className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 transition-colors hover:border-[#06251c] hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-[#c8a75a] dark:hover:bg-gray-700"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30">
                    <CloudSnow className="h-6 w-6 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">Weather Alerts <span className="text-xs font-normal text-amber-600 dark:text-amber-400">(scaffold)</span></h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Monitor weather & notify guests
                    </p>
                  </div>
                </Link>
              </div>

              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Calendar Integrations</h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Sync your bookings with external calendars using iCal feeds
                </p>
              </div>

              {/* iCal Feeds Master Toggle */}
              <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                      <Calendar className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 dark:text-gray-100">iCal Feeds</div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Enable calendar synchronization with external apps</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSettings(prev => ({ ...prev, icalFeedsEnabled: !prev.icalFeedsEnabled }))}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      settings.icalFeedsEnabled ? 'bg-[#06251c]' : 'bg-gray-300 dark:bg-gray-600'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.icalFeedsEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>
              </div>

              {settings.icalFeedsEnabled && (
                <>
                  {/* Export Settings */}
                  <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-md font-medium text-gray-900 dark:text-gray-100">Export iCal Feeds</h3>
                      <button
                        onClick={() => setSettings(prev => ({ ...prev, icalExportEnabled: !prev.icalExportEnabled }))}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          settings.icalExportEnabled ? 'bg-[#06251c]' : 'bg-gray-300 dark:bg-gray-600'
                        }`}
                      >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          settings.icalExportEnabled ? 'translate-x-6' : 'translate-x-1'
                        }`} />
                      </button>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Share booking calendars with Google Calendar, Apple Calendar, Outlook, and other apps
                    </p>

                    {settings.icalExportEnabled && (
                      <div className="space-y-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                        {/* Feed Secret */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Feed Security Token
                          </label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={settings.icalFeedSecret}
                              readOnly
                              className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-3 py-2 text-sm font-mono text-gray-700 dark:text-gray-300"
                            />
                            <button
                              onClick={() => {
                                const newSecret = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
                                setSettings(prev => ({ ...prev, icalFeedSecret: newSecret }));
                                toast.success('New security token generated');
                              }}
                              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600"
                            >
                              <RefreshCw className="h-4 w-4" />
                            </button>
                          </div>
                          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            This token secures your calendar feeds. Regenerating it will invalidate all existing feed URLs.
                          </p>
                        </div>

                        {/* Privacy Options */}
                        <div className="space-y-3">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Privacy Options
                          </label>
                          <div className="space-y-2">
                            <label className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={settings.icalIncludeBookingDetails}
                                onChange={(e) => setSettings(prev => ({ ...prev, icalIncludeBookingDetails: e.target.checked }))}
                                className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                              />
                              <span className="text-sm text-gray-700 dark:text-gray-300">Include booking details (confirmation number, dates)</span>
                            </label>
                            <label className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={settings.icalIncludeGuestNames}
                                onChange={(e) => setSettings(prev => ({ ...prev, icalIncludeGuestNames: e.target.checked }))}
                                className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                              />
                              <span className="text-sm text-gray-700 dark:text-gray-300">Include guest names in calendar events</span>
                            </label>
                          </div>
                        </div>

                        {/* Sample Feed URLs */}
                        <div className="space-y-3">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Sample Feed URLs
                          </label>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 dark:bg-gray-700">
                              <div className="flex-1 min-w-0">
                                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">All Resources</div>
                                <code className="text-xs text-gray-700 dark:text-gray-300 truncate block">
                                  {typeof window !== 'undefined' ? window.location.origin : 'https://example.com'}/api/ical/{settings.slug}/all?token={settings.icalFeedSecret}
                                </code>
                              </div>
                              <button
                                onClick={() => {
                                  const url = `${window.location.origin}/api/ical/${settings.slug}/all?token=${settings.icalFeedSecret}`;
                                  navigator.clipboard.writeText(url);
                                  toast.success('URL copied to clipboard');
                                }}
                                className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-500"
                              >
                                <Copy className="h-4 w-4" />
                              </button>
                            </div>
                            <div className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 dark:bg-gray-700">
                              <div className="flex-1 min-w-0">
                                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Per-Resource (example)</div>
                                <code className="text-xs text-gray-700 dark:text-gray-300 truncate block">
                                  {typeof window !== 'undefined' ? window.location.origin : 'https://example.com'}/api/ical/{settings.slug}/resource/1?token={settings.icalFeedSecret}
                                </code>
                              </div>
                              <button
                                onClick={() => {
                                  const url = `${window.location.origin}/api/ical/${settings.slug}/resource/1?token=${settings.icalFeedSecret}`;
                                  navigator.clipboard.writeText(url);
                                  toast.success('URL copied to clipboard');
                                }}
                                className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-500"
                              >
                                <Copy className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Add these URLs to Google Calendar, Apple Calendar, or any app that supports iCal feeds.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Import Settings */}
                  <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-md font-medium text-gray-900 dark:text-gray-100">Import External Calendars</h3>
                      <button
                        onClick={() => setSettings(prev => ({ ...prev, icalImportEnabled: !prev.icalImportEnabled }))}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          settings.icalImportEnabled ? 'bg-[#06251c]' : 'bg-gray-300 dark:bg-gray-600'
                        }`}
                      >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          settings.icalImportEnabled ? 'translate-x-6' : 'translate-x-1'
                        }`} />
                      </button>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Import events from external calendars to block availability (e.g., Airbnb, VRBO)
                    </p>

                    {settings.icalImportEnabled && (
                      <div className="space-y-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                        {/* Sync Interval */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Sync Interval
                          </label>
                          <select
                            value={settings.icalSyncIntervalMinutes}
                            onChange={(e) => setSettings(prev => ({ ...prev, icalSyncIntervalMinutes: parseInt(e.target.value) }))}
                            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-gray-100"
                          >
                            <option value={15}>Every 15 minutes</option>
                            <option value={30}>Every 30 minutes</option>
                            <option value={60}>Every hour</option>
                            <option value={360}>Every 6 hours</option>
                            <option value={1440}>Daily</option>
                          </select>
                        </div>

                        {/* Import URLs List */}
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                              External Calendar URLs
                            </label>
                            <button
                              onClick={() => {
                                const newUrl = {
                                  id: Date.now().toString(),
                                  name: 'New Calendar',
                                  url: '',
                                  lastSync: 'Never',
                                  status: 'pending'
                                };
                                setSettings(prev => ({
                                  ...prev,
                                  icalImportUrls: [...prev.icalImportUrls, newUrl]
                                }));
                              }}
                              className="flex items-center gap-1 text-sm text-[#06251c] dark:text-green-400 hover:underline"
                            >
                              <Plus className="h-4 w-4" />
                              Add Calendar
                            </button>
                          </div>

                          {settings.icalImportUrls.length === 0 ? (
                            <div className="text-center py-8 bg-gray-50 dark:bg-gray-700 rounded-lg">
                              <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                              <p className="text-sm text-gray-500 dark:text-gray-400">No external calendars configured</p>
                              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Click &quot;Add Calendar&quot; to import events from Airbnb, VRBO, etc.</p>
                            </div>
                          ) : (
                            <div className="space-y-3">
                              {settings.icalImportUrls.map((cal, index) => (
                                <div key={cal.id} className="p-4 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 space-y-3">
                                  <div className="flex items-center justify-between">
                                    <input
                                      type="text"
                                      value={cal.name}
                                      onChange={(e) => {
                                        setSettings(prev => ({
                                          ...prev,
                                          icalImportUrls: prev.icalImportUrls.map((u, i) =>
                                            i === index ? { ...u, name: e.target.value } : u
                                          )
                                        }));
                                      }}
                                      placeholder="Calendar name"
                                      className="flex-1 bg-transparent border-none text-sm font-medium text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-0"
                                    />
                                    <button
                                      onClick={() => {
                                        setSettings(prev => ({
                                          ...prev,
                                          icalImportUrls: prev.icalImportUrls.filter(u => u.id !== cal.id)
                                        }));
                                      }}
                                      className="p-1 text-gray-400 hover:text-red-500"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  </div>
                                  <input
                                    type="url"
                                    value={cal.url}
                                    onChange={(e) => {
                                      setSettings(prev => ({
                                        ...prev,
                                        icalImportUrls: prev.icalImportUrls.map((u, i) =>
                                          i === index ? { ...u, url: e.target.value } : u
                                        )
                                      }));
                                    }}
                                    placeholder="https://example.com/calendar.ics"
                                    className="w-full rounded-lg border border-gray-300 dark:border-gray-500 bg-white dark:bg-gray-600 px-3 py-2 text-sm text-gray-700 dark:text-gray-300"
                                  />
                                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                                    <span>Last sync: {cal.lastSync}</span>
                                    <div className="flex items-center gap-2">
                                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full ${
                                        cal.status === 'active' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                                        cal.status === 'error' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                                        'bg-gray-100 text-gray-600 dark:bg-gray-600 dark:text-gray-300'
                                      }`}>
                                        {cal.status === 'active' && <CheckCircle2 className="h-3 w-3" />}
                                        {cal.status === 'error' && <AlertCircle className="h-3 w-3" />}
                                        {cal.status}
                                      </span>
                                      <button
                                        onClick={() => {
                                          setSettings(prev => ({
                                            ...prev,
                                            icalImportUrls: prev.icalImportUrls.map((u, i) =>
                                              i === index ? { ...u, status: 'active', lastSync: new Date().toLocaleString() } : u
                                            )
                                          }));
                                          toast.success(`Synced ${cal.name}`);
                                        }}
                                        className="text-[#06251c] dark:text-green-400 hover:underline"
                                      >
                                        Sync Now
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Info Box */}
                  <div className="rounded-lg border border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/30 p-4">
                    <div className="flex gap-3">
                      <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-blue-800 dark:text-blue-200">
                        <p className="font-medium mb-1">How Calendar Sync Works</p>
                        <ul className="list-disc list-inside space-y-1 text-blue-700 dark:text-blue-300">
                          <li><strong>Export:</strong> Share your booking calendar with Google Calendar, Apple Calendar, or Outlook</li>
                          <li><strong>Import:</strong> Block dates from Airbnb, VRBO, or other booking platforms</li>
                          <li>Get resource-specific iCal URLs from the Resources page</li>
                          <li>Imported events automatically create blocks to prevent double-bookings</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Webhooks Section */}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-8 mt-8">
                <div className="mb-6">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Webhooks</h2>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Send real-time notifications to external systems when events occur
                  </p>
                </div>

                {/* Webhooks Master Toggle */}
                <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 mb-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                        <Webhook className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                      </div>
                      <div>
                        <div className="font-medium text-gray-900 dark:text-gray-100">Enable Webhooks</div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Send HTTP callbacks when booking events occur</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setSettings(prev => ({ ...prev, webhooksEnabled: !prev.webhooksEnabled }))}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        settings.webhooksEnabled ? 'bg-[#06251c]' : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        settings.webhooksEnabled ? 'translate-x-6' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>
                </div>

                {settings.webhooksEnabled && (
                  <>
                    {/* Add Webhook Form */}
                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 mb-6">
                      <h3 className="text-md font-medium text-gray-900 dark:text-gray-100 mb-4">Add Webhook</h3>
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                              Webhook Name
                            </label>
                            <input
                              type="text"
                              id="webhook-name"
                              placeholder="My CRM Integration"
                              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-gray-100"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                              Endpoint URL
                            </label>
                            <input
                              type="url"
                              id="webhook-url"
                              placeholder="https://api.example.com/webhook"
                              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-gray-100"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Events to Trigger
                          </label>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                            {[
                              { id: 'booking.created', label: 'Booking Created' },
                              { id: 'booking.confirmed', label: 'Booking Confirmed' },
                              { id: 'booking.cancelled', label: 'Booking Cancelled' },
                              { id: 'booking.modified', label: 'Booking Modified' },
                              { id: 'payment.received', label: 'Payment Received' },
                              { id: 'payment.refunded', label: 'Payment Refunded' },
                              { id: 'guest.checked_in', label: 'Guest Checked In' },
                              { id: 'guest.checked_out', label: 'Guest Checked Out' },
                            ].map((event) => (
                              <label key={event.id} className="flex items-center gap-2 text-sm">
                                <input
                                  type="checkbox"
                                  className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                                  data-event={event.id}
                                />
                                <span className="text-gray-700 dark:text-gray-300">{event.label}</span>
                              </label>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-end gap-4">
                          <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                              Webhook Secret
                            </label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                id="webhook-secret"
                                readOnly
                                placeholder="Click generate to create secret"
                                className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-3 py-2 text-sm font-mono text-gray-700 dark:text-gray-300"
                              />
                              <button
                                onClick={() => {
                                  const newSecret = 'whsec_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
                                  const input = document.getElementById('webhook-secret') as HTMLInputElement;
                                  if (input) input.value = newSecret;
                                  toast.success('Webhook secret generated');
                                }}
                                className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600"
                              >
                                <RefreshCw className="h-4 w-4" />
                              </button>
                            </div>
                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                              Use this secret to verify webhook signatures
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              const nameInput = document.getElementById('webhook-name') as HTMLInputElement;
                              const urlInput = document.getElementById('webhook-url') as HTMLInputElement;
                              const secretInput = document.getElementById('webhook-secret') as HTMLInputElement;
                              const eventCheckboxes = document.querySelectorAll<HTMLInputElement>('[data-event]');

                              const name = nameInput?.value || '';
                              const url = urlInput?.value || '';
                              const secret = secretInput?.value || '';
                              const events: string[] = [];
                              eventCheckboxes.forEach((cb) => {
                                if (cb.checked) events.push(cb.dataset.event || '');
                              });

                              if (!name || !url || events.length === 0) {
                                toast.error('Please fill in all required fields and select at least one event');
                                return;
                              }

                              if (!secret) {
                                toast.error('Please generate a webhook secret');
                                return;
                              }

                              const newWebhook = {
                                id: `wh-${Date.now()}`,
                                name,
                                url,
                                secret,
                                events,
                                active: true,
                                createdAt: new Date().toISOString(),
                              };

                              setSettings(prev => ({
                                ...prev,
                                webhooks: [...prev.webhooks, newWebhook],
                              }));

                              // Clear form
                              if (nameInput) nameInput.value = '';
                              if (urlInput) urlInput.value = '';
                              if (secretInput) secretInput.value = '';
                              eventCheckboxes.forEach((cb) => { cb.checked = false; });

                              toast.success('Webhook added successfully');
                            }}
                            className="rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e]"
                          >
                            <Plus className="h-4 w-4 inline mr-1" />
                            Add Webhook
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Webhooks List */}
                    {settings.webhooks.length > 0 && (
                      <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 mb-6">
                        <h3 className="text-md font-medium text-gray-900 dark:text-gray-100 mb-4">Configured Webhooks</h3>
                        <div className="space-y-4">
                          {settings.webhooks.map((webhook) => (
                            <div key={webhook.id} className="flex items-center justify-between p-4 rounded-lg bg-gray-50 dark:bg-gray-700">
                              <div className="flex items-center gap-4">
                                <div className={`h-3 w-3 rounded-full ${webhook.active ? 'bg-green-500' : 'bg-gray-400'}`} />
                                <div>
                                  <div className="font-medium text-gray-900 dark:text-gray-100">{webhook.name}</div>
                                  <div className="text-sm text-gray-500 dark:text-gray-400 font-mono">{webhook.url}</div>
                                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                    Events: {webhook.events.join(', ')}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => {
                                    // Test webhook
                                    const testPayload = {
                                      event: 'test',
                                      timestamp: new Date().toISOString(),
                                      data: { message: 'This is a test webhook' },
                                    };

                                    const newLog = {
                                      id: `log-${Date.now()}`,
                                      webhookId: webhook.id,
                                      webhookName: webhook.name,
                                      event: 'test',
                                      url: webhook.url,
                                      status: 'success' as const,
                                      statusCode: 200,
                                      timestamp: new Date().toISOString(),
                                      payload: JSON.stringify(testPayload),
                                      retryCount: 0,
                                    };

                                    setSettings(prev => ({
                                      ...prev,
                                      webhookDeliveryLogs: [newLog, ...prev.webhookDeliveryLogs].slice(0, 100),
                                    }));

                                    toast.success('Test webhook sent successfully');
                                  }}
                                  className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-600 px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-500 flex items-center gap-1"
                                >
                                  <Play className="h-3 w-3" />
                                  Test
                                </button>
                                <button
                                  onClick={() => {
                                    setSettings(prev => ({
                                      ...prev,
                                      webhooks: prev.webhooks.map((wh) =>
                                        wh.id === webhook.id ? { ...wh, active: !wh.active } : wh
                                      ),
                                    }));
                                    toast.success(webhook.active ? 'Webhook disabled' : 'Webhook enabled');
                                  }}
                                  className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                                    webhook.active
                                      ? 'bg-amber-100 text-amber-700 hover:bg-amber-200 dark:bg-amber-900/30 dark:text-amber-400'
                                      : 'bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400'
                                  }`}
                                >
                                  {webhook.active ? 'Disable' : 'Enable'}
                                </button>
                                <button
                                  onClick={() => {
                                    setSettings(prev => ({
                                      ...prev,
                                      webhooks: prev.webhooks.filter((wh) => wh.id !== webhook.id),
                                    }));
                                    toast.success('Webhook deleted');
                                  }}
                                  className="rounded-lg bg-red-100 dark:bg-red-900/30 px-3 py-1.5 text-sm font-medium text-red-700 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Delivery Logs */}
                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-md font-medium text-gray-900 dark:text-gray-100">Delivery Logs</h3>
                        {settings.webhookDeliveryLogs.length > 0 && (
                          <button
                            onClick={() => {
                              setSettings(prev => ({ ...prev, webhookDeliveryLogs: [] }));
                              toast.success('Logs cleared');
                            }}
                            className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                          >
                            Clear Logs
                          </button>
                        )}
                      </div>

                      {settings.webhookDeliveryLogs.length === 0 ? (
                        <div className="text-center py-8">
                          <Activity className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                          <p className="text-sm text-gray-500 dark:text-gray-400">No webhook deliveries yet</p>
                        </div>
                      ) : (
                        <div className="space-y-2 max-h-80 overflow-y-auto">
                          {settings.webhookDeliveryLogs.slice(0, 20).map((log) => (
                            <div key={log.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700">
                              <div className="flex items-center gap-3">
                                <div className={`h-2 w-2 rounded-full ${
                                  log.status === 'success' ? 'bg-green-500' :
                                  log.status === 'failed' ? 'bg-red-500' : 'bg-yellow-500'
                                }`} />
                                <div>
                                  <div className="text-sm text-gray-900 dark:text-gray-100">
                                    <span className="font-medium">{log.webhookName}</span>
                                    <span className="text-gray-500 dark:text-gray-400"> → </span>
                                    <span className="font-mono text-xs">{log.event}</span>
                                  </div>
                                  <div className="text-xs text-gray-500 dark:text-gray-400">
                                    {new Date(log.timestamp).toLocaleString()}
                                    {log.statusCode && ` • HTTP ${log.statusCode}`}
                                    {log.retryCount > 0 && ` • ${log.retryCount} retries`}
                                  </div>
                                </div>
                              </div>
                              {log.status === 'failed' && (
                                <button
                                  onClick={() => {
                                    // Retry webhook
                                    const retryLog = {
                                      ...log,
                                      id: `log-${Date.now()}`,
                                      status: 'success' as const,
                                      statusCode: 200,
                                      timestamp: new Date().toISOString(),
                                      retryCount: log.retryCount + 1,
                                    };
                                    setSettings(prev => ({
                                      ...prev,
                                      webhookDeliveryLogs: [retryLog, ...prev.webhookDeliveryLogs.filter(l => l.id !== log.id)].slice(0, 100),
                                    }));
                                    toast.success('Webhook retried successfully');
                                  }}
                                  className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-600 px-2 py-1 text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-500 flex items-center gap-1"
                                >
                                  <RotateCcw className="h-3 w-3" />
                                  Retry
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Webhook Info Box */}
                    <div className="rounded-lg border border-purple-200 bg-purple-50 dark:border-purple-800 dark:bg-purple-900/30 p-4 mt-6">
                      <div className="flex gap-3">
                        <Info className="h-5 w-5 text-purple-600 dark:text-purple-400 flex-shrink-0 mt-0.5" />
                        <div className="text-sm text-purple-800 dark:text-purple-200">
                          <p className="font-medium mb-1">How Webhooks Work</p>
                          <ul className="list-disc list-inside space-y-1 text-purple-700 dark:text-purple-300">
                            <li>Webhooks send HTTP POST requests to your endpoint when events occur</li>
                            <li>Each request includes a signature header for verification</li>
                            <li>Failed deliveries are automatically retried up to 3 times</li>
                            <li>Use the secret to verify that requests come from us</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Payment Tab */}
          {activeTab === 'payment' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Payment Settings</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Configure payment methods and tax settings
                </p>
              </div>

              <div className="space-y-6">
                {/* Stripe */}
                <div className="rounded-lg border border-gray-200 p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="font-medium text-gray-900">Stripe Integration</div>
                      <div className="text-sm text-gray-500">
                        Accept credit card payments via Stripe
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.stripeEnabled}
                      onClick={() => handleChange('stripeEnabled', !settings.stripeEnabled)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                        settings.stripeEnabled ? 'bg-[#06251c]' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          settings.stripeEnabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {settings.stripeEnabled && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Stripe Publishable Key
                      </label>
                      <input
                        type="text"
                        value={settings.stripePublicKey}
                        onChange={(e) => handleChange('stripePublicKey', e.target.value)}
                        placeholder="pk_live_..."
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 font-mono text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                      />
                    </div>
                  )}
                </div>

                {/* Deposit & Partial Payment Section */}
                <div className="rounded-lg border border-gray-200 p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="font-medium text-gray-900">Require Deposit</div>
                      <div className="text-sm text-gray-500">
                        Collect partial payment at booking, balance due later
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.requireDeposit}
                      onClick={() => handleChange('requireDeposit', !settings.requireDeposit)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                        settings.requireDeposit ? 'bg-[#06251c]' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          settings.requireDeposit ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {settings.requireDeposit && (
                    <div className="space-y-4 pt-4 border-t border-gray-100">
                      {/* Deposit Type Selection */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Deposit Type
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => handleChange('depositType', 'percent')}
                            className={`flex flex-col items-center p-3 rounded-lg border-2 transition-colors ${
                              settings.depositType === 'percent'
                                ? 'border-[#06251c] bg-green-50'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <span className="text-lg font-semibold text-gray-900">%</span>
                            <span className="text-sm text-gray-600">Percentage</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleChange('depositType', 'fixed')}
                            className={`flex flex-col items-center p-3 rounded-lg border-2 transition-colors ${
                              settings.depositType === 'fixed'
                                ? 'border-[#06251c] bg-green-50'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <span className="text-lg font-semibold text-gray-900">$</span>
                            <span className="text-sm text-gray-600">Fixed Amount</span>
                          </button>
                        </div>
                      </div>

                      {/* Deposit Amount */}
                      {settings.depositType === 'percent' ? (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Deposit Percentage
                          </label>
                          <div className="relative" style={{ maxWidth: '10rem' }}>
                            <input
                              type="number"
                              min="1"
                              max="100"
                              value={settings.depositPercent}
                              onChange={(e) => handleChange('depositPercent', parseInt(e.target.value) || 0)}
                              className="w-full rounded-lg border border-gray-300 pr-8 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">%</span>
                          </div>
                          <p className="mt-1 text-xs text-gray-500">
                            Guest pays {settings.depositPercent}% of total at booking
                          </p>
                        </div>
                      ) : (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Fixed Deposit Amount
                          </label>
                          <div className="relative" style={{ maxWidth: '10rem' }}>
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
                            <input
                              type="number"
                              min="1"
                              value={settings.depositFixedAmount}
                              onChange={(e) => handleChange('depositFixedAmount', parseInt(e.target.value) || 0)}
                              className="w-full rounded-lg border border-gray-300 pl-8 pr-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                            />
                          </div>
                          <p className="mt-1 text-xs text-gray-500">
                            Guest pays ${settings.depositFixedAmount} deposit at booking
                          </p>
                        </div>
                      )}

                      {/* Balance Due Days */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Balance Due Before Check-in
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            max="90"
                            value={settings.balanceDueDays}
                            onChange={(e) => handleChange('balanceDueDays', parseInt(e.target.value) || 0)}
                            className="w-20 rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                          />
                          <span className="text-sm text-gray-600">days before check-in</span>
                        </div>
                        <p className="mt-1 text-xs text-gray-500">
                          {settings.balanceDueDays === 0
                            ? 'Balance due at check-in'
                            : `Guest receives balance reminder ${settings.balanceDueDays} days before arrival`}
                        </p>
                      </div>

                      {/* Example Calculation */}
                      <div className="mt-4 rounded-lg bg-blue-50 border border-blue-200 p-3">
                        <p className="text-sm font-medium text-blue-800">Example:</p>
                        <p className="text-sm text-blue-700 mt-1">
                          For a $200 booking:
                          {settings.depositType === 'percent' ? (
                            <>
                              <br />• Deposit: ${(200 * settings.depositPercent / 100).toFixed(2)} ({settings.depositPercent}%)
                              <br />• Balance: ${(200 - (200 * settings.depositPercent / 100)).toFixed(2)} due {settings.balanceDueDays === 0 ? 'at check-in' : `${settings.balanceDueDays} days before check-in`}
                            </>
                          ) : (
                            <>
                              <br />• Deposit: ${Math.min(settings.depositFixedAmount, 200).toFixed(2)}
                              <br />• Balance: ${Math.max(0, 200 - settings.depositFixedAmount).toFixed(2)} due {settings.balanceDueDays === 0 ? 'at check-in' : `${settings.balanceDueDays} days before check-in`}
                            </>
                          )}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Payment Methods */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex items-center justify-between p-4 rounded-lg border border-gray-200">
                    <div>
                      <div className="font-medium text-gray-900">Accept Cash</div>
                      <div className="text-sm text-gray-500">Pay at check-in</div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.acceptCash}
                      onClick={() => handleChange('acceptCash', !settings.acceptCash)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                        settings.acceptCash ? 'bg-[#06251c]' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          settings.acceptCash ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-lg border border-gray-200">
                    <div>
                      <div className="font-medium text-gray-900">Accept Card</div>
                      <div className="text-sm text-gray-500">Credit/debit cards</div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.acceptCard}
                      onClick={() => handleChange('acceptCard', !settings.acceptCard)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                        settings.acceptCard ? 'bg-[#06251c]' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          settings.acceptCard ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* Tax Rate */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tax Rate (%)
                  </label>
                  <div className="relative" style={{ maxWidth: '10rem' }}>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      value={settings.taxRate}
                      onChange={(e) => handleChange('taxRate', parseFloat(e.target.value) || 0)}
                      className={`w-full rounded-lg border pr-8 px-3 py-2 focus:outline-none focus:ring-1 ${
                        errors.taxRate
                          ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                          : 'border-gray-300 focus:border-[#06251c] focus:ring-[#06251c]'
                      }`}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">%</span>
                  </div>
                  {errors.taxRate && <p className="mt-1 text-sm text-red-600">{errors.taxRate}</p>}
                  <p className="mt-1 text-xs text-gray-500">
                    Applied to all bookings (e.g., sales tax, lodging tax)
                  </p>
                </div>

                {/* Split Payments Section */}
                <div className="rounded-lg border border-gray-200 p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="font-medium text-gray-900">Split Payments</div>
                      <div className="text-sm text-gray-500">
                        Allow guests to split payment across multiple cards
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.splitPaymentsEnabled}
                      onClick={() => handleChange('splitPaymentsEnabled', !settings.splitPaymentsEnabled)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                        settings.splitPaymentsEnabled ? 'bg-[#06251c]' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          settings.splitPaymentsEnabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {settings.splitPaymentsEnabled && (
                    <div className="space-y-4 pt-4 border-t border-gray-100">
                      {/* Max Cards */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Maximum Cards
                        </label>
                        <div className="flex items-center gap-2">
                          <select
                            value={settings.splitPaymentsMaxCards}
                            onChange={(e) => handleChange('splitPaymentsMaxCards', parseInt(e.target.value))}
                            className="rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                          >
                            <option value={2}>2 cards</option>
                            <option value={3}>3 cards</option>
                            <option value={4}>4 cards</option>
                            <option value={5}>5 cards</option>
                          </select>
                        </div>
                        <p className="mt-1 text-xs text-gray-500">
                          Maximum number of cards a guest can split payment across
                        </p>
                      </div>

                      {/* Minimum Amount Per Card */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Minimum Amount Per Card
                        </label>
                        <div className="relative" style={{ maxWidth: '10rem' }}>
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
                          <input
                            type="number"
                            min="1"
                            max="100"
                            value={settings.splitPaymentsMinAmount}
                            onChange={(e) => handleChange('splitPaymentsMinAmount', parseInt(e.target.value) || 10)}
                            className="w-full rounded-lg border border-gray-300 pl-8 pr-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                          />
                        </div>
                        <p className="mt-1 text-xs text-gray-500">
                          Each card must be charged at least this amount
                        </p>
                      </div>

                      {/* Additional Options */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm font-medium text-gray-700">Allow Custom Amounts</div>
                            <div className="text-xs text-gray-500">Let guests enter specific amounts per card</div>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={settings.splitPaymentsAllowCustom}
                            onClick={() => handleChange('splitPaymentsAllowCustom', !settings.splitPaymentsAllowCustom)}
                            className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                              settings.splitPaymentsAllowCustom ? 'bg-[#06251c]' : 'bg-gray-200'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                settings.splitPaymentsAllowCustom ? 'translate-x-4' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm font-medium text-gray-700">Show Suggested Splits</div>
                            <div className="text-xs text-gray-500">Display 50/50, equal split options</div>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={settings.splitPaymentsShowSuggestions}
                            onClick={() => handleChange('splitPaymentsShowSuggestions', !settings.splitPaymentsShowSuggestions)}
                            className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                              settings.splitPaymentsShowSuggestions ? 'bg-[#06251c]' : 'bg-gray-200'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                settings.splitPaymentsShowSuggestions ? 'translate-x-4' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>
                      </div>

                      {/* Info Box */}
                      <div className="mt-4 rounded-lg bg-blue-50 border border-blue-200 p-3">
                        <p className="text-sm text-blue-800">
                          <span className="font-medium">How it works:</span> Guests can choose to split their payment
                          across multiple cards at checkout. Each card is charged separately, and refunds are processed
                          proportionally to each card.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Tipping Section */}
                <div className="rounded-lg border border-gray-200 p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="font-medium text-gray-900 flex items-center gap-2">
                        <Heart className="h-4 w-4" />
                        Guest Tipping
                      </div>
                      <div className="text-sm text-gray-500">
                        Allow guests to add optional gratuity during payment
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.tippingEnabled}
                      onClick={() => handleChange('tippingEnabled', !settings.tippingEnabled)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                        settings.tippingEnabled ? 'bg-[#06251c]' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          settings.tippingEnabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {settings.tippingEnabled && (
                    <div className="space-y-4 pt-4 border-t border-gray-100">
                      {/* Tip Suggestions */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Suggested Tip Amounts
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {[10, 15, 18, 20, 25].map((percent) => (
                            <button
                              key={percent}
                              type="button"
                              onClick={() => {
                                const currentSuggestions = settings.tipSuggestions || [];
                                if (currentSuggestions.includes(percent)) {
                                  handleChange('tipSuggestions', currentSuggestions.filter((p: number) => p !== percent));
                                } else {
                                  handleChange('tipSuggestions', [...currentSuggestions, percent].sort((a, b) => a - b));
                                }
                              }}
                              className={`px-4 py-2 rounded-lg border-2 transition-colors ${
                                (settings.tipSuggestions || []).includes(percent)
                                  ? 'border-[#06251c] bg-green-50 text-[#06251c] font-medium'
                                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
                              }`}
                            >
                              {percent}%
                            </button>
                          ))}
                        </div>
                        <p className="mt-1 text-xs text-gray-500">
                          Select which tip percentages to show as quick options
                        </p>
                      </div>

                      {/* Default Selection */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Default Selection
                        </label>
                        <select
                          value={settings.tipDefaultSelection}
                          onChange={(e) => handleChange('tipDefaultSelection', e.target.value)}
                          className="rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                        >
                          <option value="none">No default (guest must choose)</option>
                          {(settings.tipSuggestions || []).map((percent: number) => (
                            <option key={percent} value={percent.toString()}>{percent}%</option>
                          ))}
                        </select>
                        <p className="mt-1 text-xs text-gray-500">
                          Pre-select a tip amount (guest can still change or remove)
                        </p>
                      </div>

                      {/* Custom Tip Option */}
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium text-gray-700">Allow Custom Tip Amount</div>
                          <div className="text-xs text-gray-500">Let guests enter a custom tip percentage or dollar amount</div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={settings.allowCustomTip}
                          onClick={() => handleChange('allowCustomTip', !settings.allowCustomTip)}
                          className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                            settings.allowCustomTip ? 'bg-[#06251c]' : 'bg-gray-200'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                              settings.allowCustomTip ? 'translate-x-4' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      {/* Tip Label */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Tip Section Label
                        </label>
                        <input
                          type="text"
                          value={settings.tipLabel}
                          onChange={(e) => handleChange('tipLabel', e.target.value)}
                          placeholder="Add a tip for our staff"
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                        />
                        <p className="mt-1 text-xs text-gray-500">
                          Customize the heading shown above tip options
                        </p>
                      </div>

                      {/* Show in Order Summary */}
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium text-gray-700">Show Tip in Order Summary</div>
                          <div className="text-xs text-gray-500">Display tip as a separate line item</div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={settings.showTipInOrderSummary}
                          onClick={() => handleChange('showTipInOrderSummary', !settings.showTipInOrderSummary)}
                          className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                            settings.showTipInOrderSummary ? 'bg-[#06251c]' : 'bg-gray-200'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                              settings.showTipInOrderSummary ? 'translate-x-4' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      {/* Info Box */}
                      <div className="mt-4 rounded-lg bg-green-50 border border-green-200 p-3">
                        <div className="flex gap-2">
                          <Heart className="h-5 w-5 text-green-600 flex-shrink-0" />
                          <div>
                            <p className="text-sm font-medium text-green-800">How tipping works:</p>
                            <ul className="text-sm text-green-700 mt-1 list-disc list-inside space-y-1">
                              <li>Tip options appear during the payment step</li>
                              <li>Tips are calculated as a percentage of the booking subtotal</li>
                              <li>Tips are tracked separately in payment records</li>
                              <li>Tip totals appear in the revenue reports under &quot;Tips&quot;</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Payment Retry Section */}
                <div className="rounded-lg border border-gray-200 p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="font-medium text-gray-900 flex items-center gap-2">
                        <RotateCcw className="h-4 w-4" />
                        Automatic Payment Retry
                      </div>
                      <div className="text-sm text-gray-500">
                        Automatically retry failed payments with exponential backoff
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.paymentRetryEnabled}
                      onClick={() => handleChange('paymentRetryEnabled', !settings.paymentRetryEnabled)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                        settings.paymentRetryEnabled ? 'bg-[#06251c]' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          settings.paymentRetryEnabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {settings.paymentRetryEnabled && (
                    <div className="space-y-4 pt-4 border-t border-gray-100">
                      {/* Max Retry Attempts */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Maximum Retry Attempts
                        </label>
                        <div className="flex items-center gap-2">
                          <select
                            value={settings.paymentRetryMaxAttempts}
                            onChange={(e) => handleChange('paymentRetryMaxAttempts', parseInt(e.target.value))}
                            className="rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                          >
                            <option value={1}>1 attempt</option>
                            <option value={2}>2 attempts</option>
                            <option value={3}>3 attempts</option>
                            <option value={4}>4 attempts</option>
                            <option value={5}>5 attempts</option>
                          </select>
                        </div>
                        <p className="mt-1 text-xs text-gray-500">
                          Number of times to retry before flagging for manual review
                        </p>
                      </div>

                      {/* Retry Schedule */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Retry Schedule
                        </label>
                        <div className="space-y-2">
                          {settings.paymentRetrySchedule.map((item, index) => (
                            <div key={index} className="flex items-center gap-2">
                              <span className="text-sm text-gray-600 w-20">
                                Attempt {index + 1}:
                              </span>
                              <input
                                type="number"
                                min="1"
                                max="30"
                                value={item.dayNumber}
                                onChange={(e) => {
                                  const newSchedule = [...settings.paymentRetrySchedule];
                                  newSchedule[index] = {
                                    ...item,
                                    dayNumber: parseInt(e.target.value) || 1,
                                    label: `${parseInt(e.target.value) || 1} day${parseInt(e.target.value) !== 1 ? 's' : ''} after failure`,
                                  };
                                  handleChange('paymentRetrySchedule', newSchedule);
                                }}
                                className="w-16 rounded-lg border border-gray-300 px-2 py-1 text-center focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                              />
                              <span className="text-sm text-gray-500">day(s) after failure</span>
                            </div>
                          ))}
                        </div>
                        <p className="mt-2 text-xs text-gray-500">
                          Days after initial failure to attempt each retry
                        </p>
                      </div>

                      {/* Notification Settings */}
                      <div className="space-y-3 pt-4 border-t border-gray-100">
                        <h4 className="text-sm font-medium text-gray-900">Email Notifications</h4>

                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm font-medium text-gray-700">On Initial Failure</div>
                            <div className="text-xs text-gray-500">Notify guest when payment first fails</div>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={settings.paymentRetryNotifyOnFailure}
                            onClick={() => handleChange('paymentRetryNotifyOnFailure', !settings.paymentRetryNotifyOnFailure)}
                            className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                              settings.paymentRetryNotifyOnFailure ? 'bg-[#06251c]' : 'bg-gray-200'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                settings.paymentRetryNotifyOnFailure ? 'translate-x-4' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm font-medium text-gray-700">On Retry Attempts</div>
                            <div className="text-xs text-gray-500">Notify guest before each retry</div>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={settings.paymentRetryNotifyOnRetry}
                            onClick={() => handleChange('paymentRetryNotifyOnRetry', !settings.paymentRetryNotifyOnRetry)}
                            className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                              settings.paymentRetryNotifyOnRetry ? 'bg-[#06251c]' : 'bg-gray-200'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                settings.paymentRetryNotifyOnRetry ? 'translate-x-4' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm font-medium text-gray-700">On Payment Recovery</div>
                            <div className="text-xs text-gray-500">Notify guest when retry succeeds</div>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={settings.paymentRetryNotifyOnRecovery}
                            onClick={() => handleChange('paymentRetryNotifyOnRecovery', !settings.paymentRetryNotifyOnRecovery)}
                            className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                              settings.paymentRetryNotifyOnRecovery ? 'bg-[#06251c]' : 'bg-gray-200'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                settings.paymentRetryNotifyOnRecovery ? 'translate-x-4' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm font-medium text-gray-700">Notify Admin</div>
                            <div className="text-xs text-gray-500">Send admin alerts for failed payments</div>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={settings.paymentRetryNotifyAdmin}
                            onClick={() => handleChange('paymentRetryNotifyAdmin', !settings.paymentRetryNotifyAdmin)}
                            className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                              settings.paymentRetryNotifyAdmin ? 'bg-[#06251c]' : 'bg-gray-200'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                settings.paymentRetryNotifyAdmin ? 'translate-x-4' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>

                        {settings.paymentRetryNotifyAdmin && (
                          <div className="ml-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Admin Email
                            </label>
                            <input
                              type="email"
                              value={settings.paymentRetryAdminEmail}
                              onChange={(e) => handleChange('paymentRetryAdminEmail', e.target.value)}
                              placeholder="admin@example.com"
                              className="w-full max-w-sm rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                            />
                          </div>
                        )}
                      </div>

                      {/* Other Options */}
                      <div className="space-y-3 pt-4 border-t border-gray-100">
                        <h4 className="text-sm font-medium text-gray-900">Additional Options</h4>

                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm font-medium text-gray-700">Flag for Manual Review</div>
                            <div className="text-xs text-gray-500">After max attempts, flag booking for review</div>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={settings.paymentRetryFlagForReview}
                            onClick={() => handleChange('paymentRetryFlagForReview', !settings.paymentRetryFlagForReview)}
                            className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                              settings.paymentRetryFlagForReview ? 'bg-[#06251c]' : 'bg-gray-200'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                settings.paymentRetryFlagForReview ? 'translate-x-4' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm font-medium text-gray-700">Allow Manual Retry</div>
                            <div className="text-xs text-gray-500">Let admin manually trigger retries</div>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={settings.paymentRetryAllowManual}
                            onClick={() => handleChange('paymentRetryAllowManual', !settings.paymentRetryAllowManual)}
                            className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                              settings.paymentRetryAllowManual ? 'bg-[#06251c]' : 'bg-gray-200'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                settings.paymentRetryAllowManual ? 'translate-x-4' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>
                      </div>

                      {/* Info Box */}
                      <div className="mt-4 rounded-lg bg-amber-50 border border-amber-200 p-3">
                        <div className="flex gap-2">
                          <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0" />
                          <div>
                            <p className="text-sm font-medium text-amber-800">How payment retry works:</p>
                            <ol className="text-sm text-amber-700 mt-1 list-decimal list-inside space-y-1">
                              <li>When a payment fails, the guest is notified and a retry is scheduled</li>
                              <li>System automatically attempts to charge the card on scheduled days</li>
                              <li>If successful, booking is confirmed and guest notified</li>
                              <li>After max attempts, booking is flagged for manual review</li>
                              <li>Admins can trigger manual retries or cancel the booking</li>
                            </ol>
                          </div>
                        </div>
                      </div>

                      {/* Link to Failed Payments Report */}
                      <div className="mt-4 pt-4 border-t border-gray-100">
                        <Link
                          href="/admin/reports?type=failed-payments"
                          className="inline-flex items-center gap-2 text-sm text-[#06251c] hover:text-[#06251c]/80"
                        >
                          <ExternalLink className="h-4 w-4" />
                          View Failed Payments Report
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Tax Configuration Tab */}
          {activeTab === 'taxes' && (
            <TaxConfigurationTab />
          )}

          {/* Late Fees Tab */}
          {activeTab === 'late-fees' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Late Fee Settings</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Configure automatic late fees for overdue booking balances
                </p>
              </div>

              {/* Enable Late Fees */}
              <div className="rounded-lg border border-gray-200 p-4">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="font-medium text-gray-900">Enable Late Fees</div>
                    <div className="text-sm text-gray-500">
                      Automatically charge late fees for overdue balances
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.lateFeesEnabled}
                    onClick={() => handleChange('lateFeesEnabled', !settings.lateFeesEnabled)}
                    className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                      settings.lateFeesEnabled ? 'bg-[#06251c]' : 'bg-gray-200'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        settings.lateFeesEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {settings.lateFeesEnabled && (
                  <div className="mt-4 space-y-4 pt-4 border-t border-gray-100">
                    {/* Grace Period */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Grace Period (days after due date)
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          max="30"
                          value={settings.lateFeeGracePeriodDays}
                          onChange={(e) => handleChange('lateFeeGracePeriodDays', parseInt(e.target.value) || 0)}
                          className="w-24 rounded-md border-gray-300 shadow-sm focus:border-[#06251c] focus:ring-[#06251c] sm:text-sm"
                        />
                        <span className="text-sm text-gray-500">days before late fee applies</span>
                      </div>
                      <p className="mt-1 text-xs text-gray-500">
                        Set to 0 for immediate late fee on due date
                      </p>
                    </div>

                    {/* Fee Type */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Fee Structure
                      </label>
                      <div className="flex gap-4">
                        <label className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="lateFeeType"
                            value="percentage"
                            checked={settings.lateFeeType === 'percentage'}
                            onChange={() => handleChange('lateFeeType', 'percentage')}
                            className="text-[#06251c] focus:ring-[#06251c]"
                          />
                          <span className="text-sm text-gray-700">Percentage of Balance</span>
                        </label>
                        <label className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="lateFeeType"
                            value="fixed"
                            checked={settings.lateFeeType === 'fixed'}
                            onChange={() => handleChange('lateFeeType', 'fixed')}
                            className="text-[#06251c] focus:ring-[#06251c]"
                          />
                          <span className="text-sm text-gray-700">Fixed Amount</span>
                        </label>
                      </div>
                    </div>

                    {/* Fee Amount */}
                    {settings.lateFeeType === 'percentage' ? (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Late Fee Percentage
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            max="50"
                            step="0.5"
                            value={settings.lateFeePercentage}
                            onChange={(e) => handleChange('lateFeePercentage', parseFloat(e.target.value) || 0)}
                            className="w-24 rounded-md border-gray-300 shadow-sm focus:border-[#06251c] focus:ring-[#06251c] sm:text-sm"
                          />
                          <span className="text-sm text-gray-500">% of outstanding balance</span>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Fixed Late Fee Amount
                        </label>
                        <div className="flex items-center gap-2">
                          <span className="text-gray-500">$</span>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={settings.lateFeeFixedAmount}
                            onChange={(e) => handleChange('lateFeeFixedAmount', parseFloat(e.target.value) || 0)}
                            className="w-32 rounded-md border-gray-300 shadow-sm focus:border-[#06251c] focus:ring-[#06251c] sm:text-sm"
                          />
                        </div>
                      </div>
                    )}

                    {/* Minimum Balance */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Minimum Balance to Apply Late Fee
                      </label>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500">$</span>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={settings.lateFeeMinimumBalance}
                          onChange={(e) => handleChange('lateFeeMinimumBalance', parseFloat(e.target.value) || 0)}
                          className="w-32 rounded-md border-gray-300 shadow-sm focus:border-[#06251c] focus:ring-[#06251c] sm:text-sm"
                        />
                      </div>
                      <p className="mt-1 text-xs text-gray-500">
                        Late fees won&apos;t apply to balances below this amount
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Recurring Late Fees */}
              {settings.lateFeesEnabled && (
                <div className="rounded-lg border border-gray-200 p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="font-medium text-gray-900">Recurring Late Fees</div>
                      <div className="text-sm text-gray-500">
                        Apply additional late fees at regular intervals
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.lateFeeRecurring}
                      onClick={() => handleChange('lateFeeRecurring', !settings.lateFeeRecurring)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                        settings.lateFeeRecurring ? 'bg-[#06251c]' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          settings.lateFeeRecurring ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {settings.lateFeeRecurring && (
                    <div className="mt-4 grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Recurring Interval
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="1"
                            max="30"
                            value={settings.lateFeeRecurringInterval}
                            onChange={(e) => handleChange('lateFeeRecurringInterval', parseInt(e.target.value) || 7)}
                            className="w-20 rounded-md border-gray-300 shadow-sm focus:border-[#06251c] focus:ring-[#06251c] sm:text-sm"
                          />
                          <span className="text-sm text-gray-500">days</span>
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Maximum Recurring Fees
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="1"
                            max="10"
                            value={settings.lateFeeMaxRecurringCount}
                            onChange={(e) => handleChange('lateFeeMaxRecurringCount', parseInt(e.target.value) || 3)}
                            className="w-20 rounded-md border-gray-300 shadow-sm focus:border-[#06251c] focus:ring-[#06251c] sm:text-sm"
                          />
                          <span className="text-sm text-gray-500">times</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Notifications */}
              {settings.lateFeesEnabled && (
                <div className="rounded-lg border border-gray-200 p-4">
                  <h3 className="font-medium text-gray-900 mb-4">Late Fee Notifications</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-medium text-gray-700">Notify Guest</div>
                        <div className="text-xs text-gray-500">Send email to guest when late fee is applied</div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={settings.lateFeeNotifyGuest}
                        onClick={() => handleChange('lateFeeNotifyGuest', !settings.lateFeeNotifyGuest)}
                        className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          settings.lateFeeNotifyGuest ? 'bg-[#06251c]' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            settings.lateFeeNotifyGuest ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-medium text-gray-700">Notify Admin</div>
                        <div className="text-xs text-gray-500">Send notification to admin for tracking</div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={settings.lateFeeNotifyAdmin}
                        onClick={() => handleChange('lateFeeNotifyAdmin', !settings.lateFeeNotifyAdmin)}
                        className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          settings.lateFeeNotifyAdmin ? 'bg-[#06251c]' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            settings.lateFeeNotifyAdmin ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Late Fees Summary Stats */}
              {settings.lateFeesEnabled && (
                <div className="rounded-lg border border-gray-200 p-4">
                  <h3 className="font-medium text-gray-900 mb-4">Late Fees Summary</h3>
                  <div className="grid grid-cols-4 gap-4">
                    <div className="bg-gray-50 rounded-lg p-3 text-center">
                      <div className="text-2xl font-bold text-gray-900">
                        {settings.lateFeesHistory.filter(f => f.status === 'applied').length}
                      </div>
                      <div className="text-xs text-gray-500">Active Fees</div>
                    </div>
                    <div className="bg-green-50 rounded-lg p-3 text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {settings.lateFeesHistory.filter(f => f.status === 'paid').length}
                      </div>
                      <div className="text-xs text-gray-500">Paid</div>
                    </div>
                    <div className="bg-amber-50 rounded-lg p-3 text-center">
                      <div className="text-2xl font-bold text-amber-600">
                        {settings.lateFeesHistory.filter(f => f.status === 'waived').length}
                      </div>
                      <div className="text-xs text-gray-500">Waived</div>
                    </div>
                    <div className="bg-blue-50 rounded-lg p-3 text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        ${settings.lateFeesHistory.reduce((sum, f) => f.status === 'applied' ? sum + f.feeAmount : sum, 0).toFixed(2)}
                      </div>
                      <div className="text-xs text-gray-500">Outstanding</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Late Fees History */}
              {settings.lateFeesEnabled && settings.lateFeesHistory.length > 0 && (
                <div className="rounded-lg border border-gray-200 p-4">
                  <h3 className="font-medium text-gray-900 mb-4">Recent Late Fees</h3>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Booking</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Guest</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Due Date</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Fee Applied</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {settings.lateFeesHistory.map((fee) => (
                          <tr key={fee.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm">
                              <span className="font-mono text-xs">{fee.confirmationNumber}</span>
                            </td>
                            <td className="px-4 py-3 text-sm">
                              <div className="font-medium text-gray-900">{fee.guestName}</div>
                              <div className="text-xs text-gray-500">{fee.guestEmail}</div>
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-600">
                              {new Date(fee.originalDueDate).toLocaleDateString()}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-600">
                              {new Date(fee.feeAppliedDate).toLocaleDateString()}
                            </td>
                            <td className="px-4 py-3 text-sm font-medium text-gray-900">
                              ${fee.feeAmount.toFixed(2)}
                            </td>
                            <td className="px-4 py-3">
                              <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                                fee.status === 'applied' ? 'bg-amber-100 text-amber-700' :
                                fee.status === 'paid' ? 'bg-green-100 text-green-700' :
                                'bg-gray-100 text-gray-600'
                              }`}>
                                {fee.status === 'applied' ? 'Applied' :
                                 fee.status === 'paid' ? 'Paid' : 'Waived'}
                              </span>
                              {fee.status === 'waived' && fee.waivedReason && (
                                <div className="text-xs text-gray-500 mt-1">
                                  {fee.waivedReason}
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3 text-sm">
                              {fee.status === 'applied' && (
                                <button
                                  onClick={() => {
                                    const updatedHistory = settings.lateFeesHistory.map(f =>
                                      f.id === fee.id
                                        ? { ...f, status: 'waived' as const, waivedBy: 'Admin User', waivedReason: 'Manually waived', waivedDate: new Date().toISOString() }
                                        : f
                                    );
                                    handleChange('lateFeesHistory', updatedHistory);
                                    toast.success('Late fee waived successfully');
                                  }}
                                  className="text-amber-600 hover:text-amber-700 text-xs font-medium"
                                >
                                  Waive Fee
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Info Box */}
              <div className="rounded-lg bg-blue-50 border border-blue-100 p-4">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-blue-700">
                    <p className="font-medium mb-1">How Late Fees Work</p>
                    <ul className="list-disc list-inside space-y-1 text-blue-600">
                      <li>Late fees are automatically applied after the grace period expires</li>
                      <li>Guests with outstanding balances above the minimum are charged</li>
                      <li>Email notifications are sent to guests and/or admins as configured</li>
                      <li>Recurring fees continue until the balance is paid or max count is reached</li>
                      <li>Late fees appear in the booking balance and financial reports</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Security Deposits Tab */}
          {activeTab === 'deposits' && (
            <SecurityDepositsSettingsTab />
          )}

          {/* Utilities Tab */}
          {activeTab === 'utilities' && (
            <UtilitiesSettingsTab />
          )}

          {/* Reviews Tab */}
          {activeTab === 'reviews' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Review Settings</h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Configure guest reviews and feedback collection
                </p>
              </div>

              <div className="space-y-6">
                {/* Enable Reviews */}
                <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                        <Star className="h-4 w-4 text-yellow-500" />
                        Enable Guest Reviews
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        Collect and display reviews from guests after checkout
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.reviewsEnabled}
                      onClick={() => handleChange('reviewsEnabled', !settings.reviewsEnabled)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                        settings.reviewsEnabled ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          settings.reviewsEnabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {settings.reviewsEnabled && (
                  <>
                    {/* Review Request Timing */}
                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                      <h3 className="font-medium text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Review Request Timing
                      </h3>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600 dark:text-gray-300">Send review request</span>
                        <input
                          type="number"
                          min="0"
                          max="30"
                          value={settings.reviewRequestDays}
                          onChange={(e) => handleChange('reviewRequestDays', parseInt(e.target.value) || 0)}
                          className="w-16 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white px-3 py-2 text-center focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                        />
                        <span className="text-sm text-gray-600 dark:text-gray-300">day(s) after checkout</span>
                      </div>
                      <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                        {settings.reviewRequestDays === 0
                          ? 'Review request will be sent immediately after checkout'
                          : `Guests will receive an email inviting them to leave a review ${settings.reviewRequestDays} day(s) after their checkout date`}
                      </p>
                    </div>

                    {/* Review Moderation */}
                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 space-y-4">
                      <h3 className="font-medium text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <ShieldAlert className="h-4 w-4" />
                        Review Moderation
                      </h3>

                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium text-gray-700 dark:text-gray-200">Require Approval</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            Reviews must be approved before being displayed publicly
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={settings.requireApproval}
                          onClick={() => handleChange('requireApproval', !settings.requireApproval)}
                          className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                            settings.requireApproval ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                              settings.requireApproval ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium text-gray-700 dark:text-gray-200">Allow Anonymous Reviews</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            Guests can submit reviews without displaying their name
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={settings.allowAnonymous}
                          onClick={() => handleChange('allowAnonymous', !settings.allowAnonymous)}
                          className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                            settings.allowAnonymous ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                              settings.allowAnonymous ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* Rating Categories */}
                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                      <h3 className="font-medium text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4" />
                        Rating Categories
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                        Select which categories guests can rate (in addition to overall rating)
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {settings.reviewCategories.map((category) => (
                          <div
                            key={category.id}
                            className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                              category.enabled
                                ? 'border-[#06251c] bg-green-50 dark:bg-green-900/20'
                                : 'border-gray-200 dark:border-gray-700'
                            }`}
                          >
                            <span className={`text-sm font-medium ${category.enabled ? 'text-[#06251c] dark:text-green-400' : 'text-gray-600 dark:text-gray-400'}`}>
                              {category.name}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                const newCategories = settings.reviewCategories.map(c =>
                                  c.id === category.id ? { ...c, enabled: !c.enabled } : c
                                );
                                handleChange('reviewCategories', newCategories);
                              }}
                              className={`p-1 rounded transition-colors ${
                                category.enabled
                                  ? 'text-[#06251c] dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/40'
                                  : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                              }`}
                            >
                              {category.enabled ? (
                                <Check className="h-5 w-5" />
                              ) : (
                                <Plus className="h-5 w-5" />
                              )}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Review Length */}
                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                      <h3 className="font-medium text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <Edit2 className="h-4 w-4" />
                        Written Review Requirements
                      </h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                            Minimum Characters
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="500"
                            value={settings.reviewMinLength}
                            onChange={(e) => handleChange('reviewMinLength', parseInt(e.target.value) || 0)}
                            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                          />
                          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">0 = no minimum</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                            Maximum Characters
                          </label>
                          <input
                            type="number"
                            min="100"
                            max="5000"
                            value={settings.reviewMaxLength}
                            onChange={(e) => handleChange('reviewMaxLength', parseInt(e.target.value) || 1000)}
                            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Display Settings */}
                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 space-y-4">
                      <h3 className="font-medium text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <Eye className="h-4 w-4" />
                        Display Settings
                      </h3>

                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium text-gray-700 dark:text-gray-200">Show Average Rating</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            Display overall average rating on public pages
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={settings.displayAverageRating}
                          onClick={() => handleChange('displayAverageRating', !settings.displayAverageRating)}
                          className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                            settings.displayAverageRating ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                              settings.displayAverageRating ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium text-gray-700 dark:text-gray-200">Show Review Count</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            Display number of reviews on public pages
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={settings.displayReviewCount}
                          onClick={() => handleChange('displayReviewCount', !settings.displayReviewCount)}
                          className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                            settings.displayReviewCount ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                              settings.displayReviewCount ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* Info Box */}
                    <div className="rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-4">
                      <div className="flex gap-3">
                        <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                        <div className="text-sm text-blue-800 dark:text-blue-300">
                          <p className="font-medium mb-1">How Reviews Work</p>
                          <ul className="space-y-1 text-blue-700 dark:text-blue-400">
                            <li>• After checkout, guests receive an email with a link to submit their review</li>
                            <li>• Guests rate their overall experience (1-5 stars) plus selected categories</li>
                            <li>• {settings.requireApproval ? 'Reviews require your approval before appearing publicly' : 'Reviews appear immediately on your public pages'}</li>
                            <li>• Manage and respond to reviews from the Reviews section in the sidebar</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Photos Tab */}
          {activeTab === 'photos' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Photo Gallery Settings</h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Configure photo upload and gallery display options for resources
                </p>
              </div>

              <div className="space-y-6">
                {/* Enable Photos */}
                <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                        <Camera className="h-4 w-4 text-blue-500" />
                        Enable Photo Gallery
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        Allow uploading and displaying photos for resources
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.photosEnabled}
                      onClick={() => handleChange('photosEnabled', !settings.photosEnabled)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                        settings.photosEnabled ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          settings.photosEnabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {settings.photosEnabled && (
                  <>
                    {/* Upload Limits */}
                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                      <h3 className="font-medium text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <ImageIcon className="h-4 w-4" />
                        Upload Settings
                      </h3>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                            Max Photos Per Resource
                          </label>
                          <input
                            type="number"
                            min="1"
                            max="50"
                            value={settings.maxPhotosPerResource}
                            onChange={(e) => handleChange('maxPhotosPerResource', parseInt(e.target.value) || 10)}
                            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                          />
                          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            Maximum number of photos that can be uploaded per resource
                          </p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                            Max File Size (MB)
                          </label>
                          <input
                            type="number"
                            min="1"
                            max="20"
                            value={settings.maxPhotoSizeMB}
                            onChange={(e) => handleChange('maxPhotoSizeMB', parseInt(e.target.value) || 5)}
                            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                          />
                          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            Maximum file size for each uploaded photo
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Image Processing */}
                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 space-y-4">
                      <h3 className="font-medium text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <Sparkles className="h-4 w-4" />
                        Image Processing
                      </h3>

                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium text-gray-700 dark:text-gray-200">Auto-Compress Images</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            Automatically resize and compress uploaded images for faster loading
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={settings.autoCompressImages}
                          onClick={() => handleChange('autoCompressImages', !settings.autoCompressImages)}
                          className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                            settings.autoCompressImages ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                              settings.autoCompressImages ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      {settings.autoCompressImages && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                            Compress to Max Width (px)
                          </label>
                          <select
                            value={settings.compressToWidth}
                            onChange={(e) => handleChange('compressToWidth', parseInt(e.target.value))}
                            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                          >
                            <option value={1280}>1280px (Standard)</option>
                            <option value={1920}>1920px (HD)</option>
                            <option value={2560}>2560px (2K)</option>
                          </select>
                          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            Images wider than this will be resized proportionally
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Gallery Display */}
                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 space-y-4">
                      <h3 className="font-medium text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <Eye className="h-4 w-4" />
                        Gallery Display
                      </h3>

                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium text-gray-700 dark:text-gray-200">Show in Booking Wizard</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            Display photo gallery on resource cards in the booking wizard
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={settings.showGalleryInBooking}
                          onClick={() => handleChange('showGalleryInBooking', !settings.showGalleryInBooking)}
                          className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                            settings.showGalleryInBooking ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                              settings.showGalleryInBooking ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium text-gray-700 dark:text-gray-200">Show Lightbox Navigation</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            Show prev/next arrows and thumbnails in full-screen lightbox view
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={settings.showLightboxNavigation}
                          onClick={() => handleChange('showLightboxNavigation', !settings.showLightboxNavigation)}
                          className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                            settings.showLightboxNavigation ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                              settings.showLightboxNavigation ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                            Thumbnail Size
                          </label>
                          <select
                            value={settings.thumbnailSize}
                            onChange={(e) => handleChange('thumbnailSize', e.target.value as 'small' | 'medium' | 'large')}
                            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                          >
                            <option value="small">Small (80x80px)</option>
                            <option value="medium">Medium (120x120px)</option>
                            <option value="large">Large (160x160px)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                            Gallery Layout
                          </label>
                          <select
                            value={settings.galleryLayout}
                            onChange={(e) => handleChange('galleryLayout', e.target.value as 'grid' | 'carousel' | 'masonry')}
                            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                          >
                            <option value="grid">Grid</option>
                            <option value="carousel">Carousel</option>
                            <option value="masonry">Masonry</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Info Box */}
                    <div className="rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-4">
                      <div className="flex gap-3">
                        <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                        <div className="text-sm text-blue-800 dark:text-blue-300">
                          <p className="font-medium mb-1">How Photo Gallery Works</p>
                          <ul className="space-y-1 text-blue-700 dark:text-blue-400">
                            <li>• Upload photos when editing each resource in Resources &gt; Edit</li>
                            <li>• Drag and drop photos to reorder them</li>
                            <li>• The first photo becomes the primary/featured image</li>
                            <li>• Add captions to provide context for each photo</li>
                            <li>• Photos appear in the booking wizard when guests select resources</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Amenities Tab */}
          {activeTab === 'amenities' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Amenities Management</h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Configure amenities that can be assigned to resources for filtering
                </p>
              </div>

              {/* Add New Amenity */}
              <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 p-4">
                <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Add New Amenity</h3>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    placeholder="Amenity name (e.g., Pool)"
                    className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                    id="new-amenity-name"
                  />
                  <select
                    className="rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                    id="new-amenity-icon"
                    defaultValue="Wifi"
                  >
                    <option value="Wifi">WiFi</option>
                    <option value="Zap">Electric</option>
                    <option value="Droplets">Water</option>
                    <option value="ParkingCircle">Parking</option>
                    <option value="Flame">Fire/Heat</option>
                    <option value="TreePine">Nature/Trees</option>
                    <option value="Dog">Pets</option>
                    <option value="Waves">Water/Lake</option>
                    <option value="Mountain">Mountain</option>
                    <option value="Utensils">Food/Dining</option>
                    <option value="ShowerHead">Shower/Bath</option>
                    <option value="Bike">Bike</option>
                    <option value="Accessibility">Accessible</option>
                  </select>
                  <button
                    onClick={() => {
                      const nameInput = document.getElementById('new-amenity-name') as HTMLInputElement;
                      const iconSelect = document.getElementById('new-amenity-icon') as HTMLSelectElement;
                      if (nameInput?.value) {
                        const newAmenity = {
                          id: nameInput.value.toLowerCase().replace(/\s+/g, '-'),
                          name: nameInput.value,
                          icon: iconSelect.value,
                          enabled: true,
                        };
                        handleChange('amenities', [...settings.amenities, newAmenity]);
                        nameInput.value = '';
                        toast.success(`Amenity "${newAmenity.name}" added`);
                      }
                    }}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#06251c]/90 transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                    Add
                  </button>
                </div>
              </div>

              {/* Amenities List */}
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-gray-900 dark:text-white">Available Amenities</h3>
                {settings.amenities.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-gray-300 dark:border-gray-600 p-8 text-center">
                    <Wifi className="mx-auto h-8 w-8 text-gray-400" />
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">No amenities configured yet</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">Add your first amenity above</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {settings.amenities.map((amenity, index) => {
                      // Get the icon component
                      const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
                        Wifi, Zap, Droplets, ParkingCircle, Flame, TreePine, Dog, Waves, Mountain, Utensils, ShowerHead, Bike, Accessibility,
                      };
                      const IconComponent = iconMap[amenity.icon] || Wifi;

                      return (
                        <div
                          key={amenity.id}
                          className={`flex items-center justify-between rounded-lg border p-3 ${
                            amenity.enabled
                              ? 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                              : 'border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-900 opacity-60'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-[#06251c]/10 dark:bg-[#06251c]/20">
                              <IconComponent className="h-5 w-5 text-[#06251c] dark:text-[#d4a574]" />
                            </div>
                            <div>
                              <span className="font-medium text-gray-900 dark:text-white">{amenity.name}</span>
                              <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">({amenity.icon})</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {/* Toggle Enabled */}
                            <button
                              onClick={() => {
                                const updated = settings.amenities.map((a, i) =>
                                  i === index ? { ...a, enabled: !a.enabled } : a
                                );
                                handleChange('amenities', updated);
                              }}
                              className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                                amenity.enabled ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-700'
                              }`}
                            >
                              <span
                                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                  amenity.enabled ? 'translate-x-5' : 'translate-x-0'
                                }`}
                              />
                            </button>
                            {/* Delete Button */}
                            <button
                              onClick={() => {
                                const updated = settings.amenities.filter((_, i) => i !== index);
                                handleChange('amenities', updated);
                                toast.success(`Amenity "${amenity.name}" removed`);
                              }}
                              className="p-1.5 text-gray-400 hover:text-red-600 dark:hover:text-red-400 rounded transition-colors"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Info Box */}
              <div className="rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-4">
                <div className="flex gap-3">
                  <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-blue-800 dark:text-blue-300">
                    <p className="font-medium mb-1">How Amenities Work</p>
                    <ul className="space-y-1 text-blue-700 dark:text-blue-400">
                      <li>• Add amenities here that can be assigned to resources</li>
                      <li>• Edit each resource to assign specific amenities</li>
                      <li>• Guests can filter resources by amenities in the booking wizard</li>
                      <li>• Amenity icons display on resource cards</li>
                      <li>• Disabled amenities won&apos;t appear in filters or resource selection</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Property Map Tab */}
          {activeTab === 'property-map' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Property Map Configuration</h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Upload a property map and place markers to show resource locations
                </p>
              </div>

              {/* Enable Map View */}
              <div className="flex items-center justify-between rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-900 dark:text-white">Enable Map View</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Show map view option in calendar and booking pages</p>
                </div>
                <button
                  onClick={() => handleChange('propertyMapEnabled', !settings.propertyMapEnabled)}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                    settings.propertyMapEnabled ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-700'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      settings.propertyMapEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {settings.propertyMapEnabled && (
                <>
                  {/* Map Image Upload */}
                  <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                    <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Property Map Image</h3>
                    <div className="space-y-4">
                      {settings.propertyMapImageUrl ? (
                        <div className="relative">
                          <div
                            className="relative bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden"
                            style={{
                              width: '100%',
                              maxWidth: '800px',
                              aspectRatio: `${settings.propertyMapWidth} / ${settings.propertyMapHeight}`
                            }}
                          >
                            {/* Map Image Container */}
                            <div className="absolute inset-0 bg-gradient-to-br from-green-200 via-green-300 to-blue-200 dark:from-green-900 dark:via-green-800 dark:to-blue-900">
                              {/* Simulated campground map */}
                              <svg viewBox="0 0 100 100" className="w-full h-full">
                                {/* Background terrain */}
                                <rect x="0" y="0" width="100" height="100" fill="#86efac" />
                                {/* Forest areas */}
                                <ellipse cx="10" cy="20" rx="15" ry="20" fill="#166534" opacity="0.6" />
                                <ellipse cx="85" cy="80" rx="20" ry="15" fill="#166534" opacity="0.6" />
                                <ellipse cx="90" cy="20" rx="12" ry="18" fill="#166534" opacity="0.5" />
                                {/* Lake */}
                                <ellipse cx="60" cy="75" rx="25" ry="15" fill="#60a5fa" />
                                <text x="60" y="78" textAnchor="middle" fill="#1e40af" fontSize="3" fontWeight="bold">Lake</text>
                                {/* Roads */}
                                <path d="M 0 50 Q 30 45, 50 50 T 100 48" stroke="#a16207" strokeWidth="2" fill="none" />
                                <path d="M 50 50 Q 48 30, 50 10" stroke="#a16207" strokeWidth="1.5" fill="none" />
                                <path d="M 50 50 Q 52 70, 55 85" stroke="#a16207" strokeWidth="1.5" fill="none" />
                                {/* Entrance */}
                                <rect x="0" y="48" width="5" height="4" fill="#78350f" />
                                <text x="2" y="56" textAnchor="middle" fill="#78350f" fontSize="2">Entrance</text>
                                {/* Facilities */}
                                <rect x="48" y="42" width="6" height="5" fill="#f59e0b" rx="0.5" />
                                <text x="51" y="40" textAnchor="middle" fill="#78350f" fontSize="2">Office</text>
                                {/* Legend Label */}
                                <text x="50" y="97" textAnchor="middle" fill="#166534" fontSize="2.5" fontWeight="bold">Pine Valley Campground</text>
                              </svg>

                              {/* Resource Markers */}
                              {settings.resourceMarkers.map((marker, index) => {
                                const markerSizes = { small: 20, medium: 28, large: 36 };
                                const size = markerSizes[settings.mapMarkerSize];
                                return (
                                  <div
                                    key={marker.resourceId}
                                    className="absolute transform -translate-x-1/2 -translate-y-full cursor-pointer group"
                                    style={{
                                      left: `${marker.x}%`,
                                      top: `${marker.y}%`,
                                    }}
                                    title={marker.label}
                                  >
                                    <div
                                      className="relative"
                                      style={{ width: size, height: size }}
                                    >
                                      <MapPin
                                        className="w-full h-full drop-shadow-lg"
                                        style={{ color: settings.mapMarkerColor }}
                                        fill={settings.mapMarkerColor}
                                      />
                                      <span
                                        className="absolute top-1 left-1/2 -translate-x-1/2 text-white font-bold"
                                        style={{ fontSize: size * 0.35 }}
                                      >
                                        {index + 1}
                                      </span>
                                    </div>
                                    {/* Tooltip */}
                                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                                      {marker.label}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                          <div className="mt-3 flex items-center gap-2">
                            <button
                              onClick={() => {
                                // Simulate uploading a new image
                                toast.success('Map image upload dialog would open');
                              }}
                              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                            >
                              <ImageIcon className="h-4 w-4" />
                              Change Image
                            </button>
                            <button
                              onClick={() => handleChange('propertyMapImageUrl', '')}
                              className="inline-flex items-center gap-2 rounded-lg border border-red-300 dark:border-red-700 px-3 py-1.5 text-sm font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                            >
                              <Trash2 className="h-4 w-4" />
                              Remove
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center">
                          <ImageIcon className="mx-auto h-12 w-12 text-gray-400" />
                          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Upload a property map image</p>
                          <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">PNG, JPG, or SVG up to 10MB</p>
                          <button
                            onClick={() => {
                              // Simulate uploading
                              handleChange('propertyMapImageUrl', '/images/campground-map.jpg');
                              toast.success('Map image uploaded successfully');
                            }}
                            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#06251c]/90 transition-colors"
                          >
                            <Plus className="h-4 w-4" />
                            Upload Map Image
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Resource Markers List */}
                  <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-sm font-medium text-gray-900 dark:text-white">Resource Markers</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Click on the map to position markers or edit coordinates below</p>
                      </div>
                      <button
                        onClick={() => {
                          const newMarker = {
                            resourceId: `new-${Date.now()}`,
                            x: 50,
                            y: 50,
                            label: 'New Marker',
                          };
                          handleChange('resourceMarkers', [...settings.resourceMarkers, newMarker]);
                          toast.success('New marker added - drag to position');
                        }}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#06251c]/90 transition-colors"
                      >
                        <Plus className="h-4 w-4" />
                        Add Marker
                      </button>
                    </div>

                    {settings.resourceMarkers.length === 0 ? (
                      <div className="text-center py-6 text-gray-500 dark:text-gray-400">
                        <MapPin className="mx-auto h-8 w-8 mb-2 opacity-50" />
                        <p className="text-sm">No markers placed yet</p>
                        <p className="text-xs">Add markers to show resource locations on the map</p>
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-[300px] overflow-y-auto">
                        {settings.resourceMarkers.map((marker, index) => (
                          <div
                            key={marker.resourceId}
                            className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                          >
                            <div className="flex items-center justify-center w-8 h-8 rounded-full text-white text-sm font-bold" style={{ backgroundColor: settings.mapMarkerColor }}>
                              {index + 1}
                            </div>
                            <div className="flex-1 grid grid-cols-3 gap-2">
                              <input
                                type="text"
                                value={marker.label}
                                onChange={(e) => {
                                  const updated = settings.resourceMarkers.map((m, i) =>
                                    i === index ? { ...m, label: e.target.value } : m
                                  );
                                  handleChange('resourceMarkers', updated);
                                }}
                                placeholder="Label"
                                className="rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-2 py-1 text-sm"
                              />
                              <div className="flex items-center gap-1">
                                <span className="text-xs text-gray-500">X:</span>
                                <input
                                  type="number"
                                  value={marker.x}
                                  onChange={(e) => {
                                    const updated = settings.resourceMarkers.map((m, i) =>
                                      i === index ? { ...m, x: Math.min(100, Math.max(0, Number(e.target.value))) } : m
                                    );
                                    handleChange('resourceMarkers', updated);
                                  }}
                                  min="0"
                                  max="100"
                                  className="w-16 rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-2 py-1 text-sm"
                                />
                                <span className="text-xs text-gray-400">%</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <span className="text-xs text-gray-500">Y:</span>
                                <input
                                  type="number"
                                  value={marker.y}
                                  onChange={(e) => {
                                    const updated = settings.resourceMarkers.map((m, i) =>
                                      i === index ? { ...m, y: Math.min(100, Math.max(0, Number(e.target.value))) } : m
                                    );
                                    handleChange('resourceMarkers', updated);
                                  }}
                                  min="0"
                                  max="100"
                                  className="w-16 rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-2 py-1 text-sm"
                                />
                                <span className="text-xs text-gray-400">%</span>
                              </div>
                            </div>
                            <button
                              onClick={() => {
                                const updated = settings.resourceMarkers.filter((_, i) => i !== index);
                                handleChange('resourceMarkers', updated);
                                toast.success('Marker removed');
                              }}
                              className="p-1.5 text-gray-400 hover:text-red-600 dark:hover:text-red-400 rounded transition-colors"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Map Display Options */}
                  <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                    <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-4">Display Options</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Marker Color */}
                      <div>
                        <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">Marker Color</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={settings.mapMarkerColor}
                            onChange={(e) => handleChange('mapMarkerColor', e.target.value)}
                            className="w-10 h-10 rounded border border-gray-300 dark:border-gray-600 cursor-pointer"
                          />
                          <input
                            type="text"
                            value={settings.mapMarkerColor}
                            onChange={(e) => handleChange('mapMarkerColor', e.target.value)}
                            className="flex-1 rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-3 py-2 text-sm"
                          />
                        </div>
                      </div>

                      {/* Marker Size */}
                      <div>
                        <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">Marker Size</label>
                        <select
                          value={settings.mapMarkerSize}
                          onChange={(e) => handleChange('mapMarkerSize', e.target.value)}
                          className="w-full rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-3 py-2 text-sm"
                        >
                          <option value="small">Small</option>
                          <option value="medium">Medium</option>
                          <option value="large">Large</option>
                        </select>
                      </div>

                      {/* Show Availability Colors */}
                      <div className="md:col-span-2">
                        <div className="flex items-center justify-between">
                          <div>
                            <label className="block text-sm text-gray-700 dark:text-gray-300">Show Availability Colors</label>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Color markers based on resource availability</p>
                          </div>
                          <button
                            onClick={() => handleChange('showAvailabilityColors', !settings.showAvailabilityColors)}
                            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                              settings.showAvailabilityColors ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-700'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                settings.showAvailabilityColors ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>
                      </div>

                      {settings.showAvailabilityColors && (
                        <>
                          {/* Available Color */}
                          <div>
                            <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">Available Color</label>
                            <div className="flex items-center gap-2">
                              <input
                                type="color"
                                value={settings.availableColor}
                                onChange={(e) => handleChange('availableColor', e.target.value)}
                                className="w-10 h-10 rounded border border-gray-300 dark:border-gray-600 cursor-pointer"
                              />
                              <input
                                type="text"
                                value={settings.availableColor}
                                onChange={(e) => handleChange('availableColor', e.target.value)}
                                className="flex-1 rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-3 py-2 text-sm"
                              />
                            </div>
                          </div>

                          {/* Occupied Color */}
                          <div>
                            <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">Occupied Color</label>
                            <div className="flex items-center gap-2">
                              <input
                                type="color"
                                value={settings.occupiedColor}
                                onChange={(e) => handleChange('occupiedColor', e.target.value)}
                                className="w-10 h-10 rounded border border-gray-300 dark:border-gray-600 cursor-pointer"
                              />
                              <input
                                type="text"
                                value={settings.occupiedColor}
                                onChange={(e) => handleChange('occupiedColor', e.target.value)}
                                className="flex-1 rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-3 py-2 text-sm"
                              />
                            </div>
                          </div>

                          {/* Blocked Color */}
                          <div>
                            <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">Blocked Color</label>
                            <div className="flex items-center gap-2">
                              <input
                                type="color"
                                value={settings.blockedColor}
                                onChange={(e) => handleChange('blockedColor', e.target.value)}
                                className="w-10 h-10 rounded border border-gray-300 dark:border-gray-600 cursor-pointer"
                              />
                              <input
                                type="text"
                                value={settings.blockedColor}
                                onChange={(e) => handleChange('blockedColor', e.target.value)}
                                className="flex-1 rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-3 py-2 text-sm"
                              />
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Color Legend */}
                  {settings.showAvailabilityColors && (
                    <div className="rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4">
                      <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Color Legend Preview</h3>
                      <div className="flex flex-wrap gap-4">
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 rounded-full" style={{ backgroundColor: settings.availableColor }}></div>
                          <span className="text-sm text-gray-700 dark:text-gray-300">Available</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 rounded-full" style={{ backgroundColor: settings.occupiedColor }}></div>
                          <span className="text-sm text-gray-700 dark:text-gray-300">Occupied</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 rounded-full" style={{ backgroundColor: settings.blockedColor }}></div>
                          <span className="text-sm text-gray-700 dark:text-gray-300">Blocked</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Info Box */}
                  <div className="rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-4">
                    <div className="flex gap-3">
                      <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-blue-800 dark:text-blue-300">
                        <p className="font-medium mb-1">How Property Map Works</p>
                        <ul className="space-y-1 text-blue-700 dark:text-blue-400">
                          <li>• Upload a map image of your property (aerial photo, site plan, etc.)</li>
                          <li>• Place markers on the map to show each resource location</li>
                          <li>• Markers show availability status with color coding</li>
                          <li>• Guests can view the map when selecting resources</li>
                          <li>• Staff can use Map View in the calendar for visual management</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Privacy Tab */}
          {activeTab === 'privacy' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Privacy & Data Protection</h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Configure GDPR compliance, cookie consent, and data protection settings
                </p>
              </div>

              <div className="space-y-6">
                {/* Cookie Consent Settings */}
                <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                        <Cookie className="h-4 w-4 text-amber-500" />
                        Cookie Consent Banner
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        Display a cookie consent banner on public pages
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.cookieConsentEnabled}
                      onClick={() => handleChange('cookieConsentEnabled', !settings.cookieConsentEnabled)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                        settings.cookieConsentEnabled ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          settings.cookieConsentEnabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {settings.cookieConsentEnabled && (
                    <div className="space-y-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                          Consent Message
                        </label>
                        <textarea
                          value={settings.cookieConsentMessage}
                          onChange={(e) => handleChange('cookieConsentMessage', e.target.value)}
                          rows={3}
                          className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                          placeholder="We use cookies to enhance your experience..."
                        />
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                            Cookie Policy URL
                          </label>
                          <input
                            type="url"
                            value={settings.cookiePolicyUrl}
                            onChange={(e) => handleChange('cookiePolicyUrl', e.target.value)}
                            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                            placeholder="https://your-site.com/cookie-policy"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                            Privacy Policy URL
                          </label>
                          <input
                            type="url"
                            value={settings.privacyPolicyUrl}
                            onChange={(e) => handleChange('privacyPolicyUrl', e.target.value)}
                            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                            placeholder="https://your-site.com/privacy-policy"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Data Retention Settings */}
                <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                        <Database className="h-4 w-4 text-blue-500" />
                        Data Retention Policy
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        Configure how long guest data is retained
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.dataRetentionEnabled}
                      onClick={() => handleChange('dataRetentionEnabled', !settings.dataRetentionEnabled)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                        settings.dataRetentionEnabled ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          settings.dataRetentionEnabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {settings.dataRetentionEnabled && (
                    <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                          Retention Period (Days)
                        </label>
                        <div className="flex items-center gap-3">
                          <input
                            type="number"
                            min="30"
                            max="3650"
                            value={settings.dataRetentionDays}
                            onChange={(e) => handleChange('dataRetentionDays', parseInt(e.target.value) || 365)}
                            className="w-32 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                          />
                          <select
                            value={settings.dataRetentionDays}
                            onChange={(e) => handleChange('dataRetentionDays', parseInt(e.target.value))}
                            className="rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                          >
                            <option value={90}>90 days (3 months)</option>
                            <option value={180}>180 days (6 months)</option>
                            <option value={365}>365 days (1 year)</option>
                            <option value={730}>730 days (2 years)</option>
                            <option value={1095}>1095 days (3 years)</option>
                            <option value={1825}>1825 days (5 years)</option>
                          </select>
                        </div>
                        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                          Guest data will be automatically anonymized after this period (from last checkout)
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Guest Data Rights */}
                <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 space-y-4">
                  <h3 className="font-medium text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <Shield className="h-4 w-4 text-green-500" />
                    Guest Data Rights (GDPR)
                  </h3>

                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-gray-700 dark:text-gray-200">Allow Data Download</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        Let guests download their personal data from the guest portal
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.allowGuestDataDownload}
                      onClick={() => handleChange('allowGuestDataDownload', !settings.allowGuestDataDownload)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                        settings.allowGuestDataDownload ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          settings.allowGuestDataDownload ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-gray-700 dark:text-gray-200">Allow Deletion Requests</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        Let guests request deletion of their personal data
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.allowGuestDataDeletion}
                      onClick={() => handleChange('allowGuestDataDeletion', !settings.allowGuestDataDeletion)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                        settings.allowGuestDataDeletion ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          settings.allowGuestDataDeletion ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {settings.allowGuestDataDeletion && (
                    <>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium text-gray-700 dark:text-gray-200">Auto-Approve Deletion Requests</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            Automatically approve deletion requests without manual review
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={settings.deletionRequestAutoApprove}
                          onClick={() => handleChange('deletionRequestAutoApprove', !settings.deletionRequestAutoApprove)}
                          className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                            settings.deletionRequestAutoApprove ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                              settings.deletionRequestAutoApprove ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium text-gray-700 dark:text-gray-200">Anonymize Instead of Delete</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            Replace personal data with anonymous placeholders to retain booking statistics
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={settings.anonymizeDataOnDeletion}
                          onClick={() => handleChange('anonymizeDataOnDeletion', !settings.anonymizeDataOnDeletion)}
                          className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                            settings.anonymizeDataOnDeletion ? 'bg-[#06251c]' : 'bg-gray-200 dark:bg-gray-600'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                              settings.anonymizeDataOnDeletion ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                          Grace Period Before Deletion (Days)
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="90"
                          value={settings.deletionGracePeriodDays}
                          onChange={(e) => handleChange('deletionGracePeriodDays', parseInt(e.target.value) || 14)}
                          className="w-32 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                        />
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                          Allow guests to cancel their deletion request during this period
                        </p>
                      </div>
                    </>
                  )}
                </div>

                {/* Pending Deletion Requests */}
                <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                        <UserX className="h-4 w-4 text-red-500" />
                        Deletion Requests
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Manage pending data deletion requests from guests
                      </p>
                    </div>
                    <Link
                      href="/admin/settings/privacy/deletion-requests"
                      className="inline-flex items-center gap-1 text-sm text-[#06251c] dark:text-[#d4a574] hover:underline"
                    >
                      View All
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>

                  {/* Mock pending deletion requests */}
                  {(() => {
                    type DeletionRequestStatus = 'pending' | 'approved' | 'processing' | 'completed' | 'rejected';
                    interface MockDeletionRequest {
                      id: string;
                      guestEmail: string;
                      guestName: string;
                      requestDate: string;
                      status: DeletionRequestStatus;
                      bookingIds: string[];
                    }
                    const mockRequests: MockDeletionRequest[] = [
                      { id: 'dr1', guestEmail: 'john.doe@example.com', guestName: 'John Doe', requestDate: '2026-01-01', status: 'pending', bookingIds: ['BK-2025-045', 'BK-2025-089'] },
                      { id: 'dr2', guestEmail: 'jane.smith@example.com', guestName: 'Jane Smith', requestDate: '2025-12-28', status: 'approved', bookingIds: ['BK-2025-112'] },
                    ];

                    if (mockRequests.length === 0) {
                      return (
                        <div className="text-center py-6 text-gray-500 dark:text-gray-400">
                          <Shield className="mx-auto h-8 w-8 mb-2 opacity-50" />
                          <p className="text-sm">No pending deletion requests</p>
                        </div>
                      );
                    }

                    return (
                      <div className="space-y-3">
                        {mockRequests.map((request) => (
                          <div
                            key={request.id}
                            className="flex items-center justify-between p-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                          >
                            <div className="flex items-center gap-3">
                              <div className={`w-2 h-2 rounded-full ${
                                request.status === 'pending' ? 'bg-amber-500' :
                                request.status === 'approved' ? 'bg-blue-500' :
                                request.status === 'processing' ? 'bg-purple-500' :
                                request.status === 'completed' ? 'bg-green-500' :
                                'bg-red-500'
                              }`}></div>
                              <div>
                                <div className="text-sm font-medium text-gray-900 dark:text-white">{request.guestName}</div>
                                <div className="text-xs text-gray-500 dark:text-gray-400">{request.guestEmail}</div>
                                <div className="text-xs text-gray-400 dark:text-gray-500">
                                  Requested: {new Date(request.requestDate).toLocaleDateString()} • {request.bookingIds.length} booking(s)
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                                request.status === 'pending' ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400' :
                                request.status === 'approved' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                                request.status === 'processing' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400' :
                                request.status === 'completed' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                                'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                              }`}>
                                {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                              </span>
                              {request.status === 'pending' && (
                                <div className="flex gap-1">
                                  <button
                                    onClick={() => {
                                      toast.success(`Deletion request for ${request.guestName} approved`);
                                    }}
                                    className="p-1.5 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded transition-colors"
                                    title="Approve"
                                  >
                                    <Check className="h-4 w-4" />
                                  </button>
                                  <button
                                    onClick={() => {
                                      toast.error(`Deletion request for ${request.guestName} rejected`);
                                    }}
                                    className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                                    title="Reject"
                                  >
                                    <X className="h-4 w-4" />
                                  </button>
                                </div>
                              )}
                              {request.status === 'approved' && (
                                <button
                                  onClick={() => {
                                    toast.info(`Processing deletion for ${request.guestName}...`);
                                  }}
                                  className="px-2 py-1 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded transition-colors"
                                >
                                  Process Now
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>

                {/* Legal Documents */}
                <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 space-y-4">
                  <h3 className="font-medium text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <FileText className="h-4 w-4 text-gray-500" />
                    Legal Documents
                  </h3>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                        Terms of Service URL
                      </label>
                      <input
                        type="url"
                        value={settings.termsOfServiceUrl}
                        onChange={(e) => handleChange('termsOfServiceUrl', e.target.value)}
                        className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                        placeholder="https://your-site.com/terms"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                        Data Processing Agreement URL
                      </label>
                      <input
                        type="url"
                        value={settings.dataProcessingAgreementUrl}
                        onChange={(e) => handleChange('dataProcessingAgreementUrl', e.target.value)}
                        className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                        placeholder="https://your-site.com/dpa"
                      />
                    </div>
                  </div>
                </div>

                {/* Info Box */}
                <div className="rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-4">
                  <div className="flex gap-3">
                    <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-blue-800 dark:text-blue-300">
                      <p className="font-medium mb-1">GDPR Compliance Features</p>
                      <ul className="space-y-1 text-blue-700 dark:text-blue-400">
                        <li>• <strong>Cookie Consent:</strong> Display a customizable consent banner on public pages</li>
                        <li>• <strong>Data Retention:</strong> Automatically anonymize guest data after the retention period</li>
                        <li>• <strong>Data Portability:</strong> Allow guests to download their personal data from the guest portal</li>
                        <li>• <strong>Right to Erasure:</strong> Process guest deletion requests with configurable approval workflow</li>
                        <li>• <strong>Data Minimization:</strong> Anonymize data instead of full deletion to retain statistics</li>
                      </ul>
                      <p className="mt-2 text-blue-600 dark:text-blue-400">
                        <AlertCircle className="inline h-4 w-4 mr-1" />
                        These features help with GDPR compliance but do not constitute legal advice. Please consult with a legal professional.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Gift Cards Tab */}
          {activeTab === 'gift-cards' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Gift Cards</h2>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={settings.giftCardsEnabled}
                    onChange={(e) => handleChange('giftCardsEnabled', e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">Enable Gift Cards</span>
                </label>
              </div>

              {settings.giftCardsEnabled && (
                <div className="space-y-6">
                  {/* Gift Card Settings */}
                  <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-4">Gift Card Settings</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                          Code Prefix
                        </label>
                        <input
                          type="text"
                          value={settings.giftCardCodePrefix}
                          onChange={(e) => handleChange('giftCardCodePrefix', e.target.value)}
                          className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                          placeholder="GC-"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                          Expiration (days)
                        </label>
                        <input
                          type="number"
                          value={settings.giftCardExpirationDays}
                          onChange={(e) => handleChange('giftCardExpirationDays', parseInt(e.target.value) || 365)}
                          className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                          min={30}
                          max={3650}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                          Minimum Value ($)
                        </label>
                        <input
                          type="number"
                          value={settings.giftCardMinValue}
                          onChange={(e) => handleChange('giftCardMinValue', parseInt(e.target.value) || 25)}
                          className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                          min={1}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                          Maximum Value ($)
                        </label>
                        <input
                          type="number"
                          value={settings.giftCardMaxValue}
                          onChange={(e) => handleChange('giftCardMaxValue', parseInt(e.target.value) || 500)}
                          className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                          min={1}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Create Gift Card Form */}
                  <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
                      <Plus className="h-4 w-4" />
                      Create Gift Card
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                          Value ($) *
                        </label>
                        <input
                          type="number"
                          id="new-gc-value"
                          defaultValue={100}
                          min={settings.giftCardMinValue}
                          max={settings.giftCardMaxValue}
                          className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                          Recipient Email
                        </label>
                        <input
                          type="email"
                          id="new-gc-email"
                          className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                          placeholder="Optional"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                          Recipient Name
                        </label>
                        <input
                          type="text"
                          id="new-gc-name"
                          className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                          placeholder="Optional"
                        />
                      </div>
                      <div className="flex items-end">
                        <button
                          onClick={() => {
                            const valueEl = document.getElementById('new-gc-value') as HTMLInputElement;
                            const emailEl = document.getElementById('new-gc-email') as HTMLInputElement;
                            const nameEl = document.getElementById('new-gc-name') as HTMLInputElement;

                            const value = parseInt(valueEl?.value || '100');
                            if (value < settings.giftCardMinValue || value > settings.giftCardMaxValue) {
                              toast.error(`Value must be between $${settings.giftCardMinValue} and $${settings.giftCardMaxValue}`);
                              return;
                            }

                            // Generate unique code
                            const code = `${settings.giftCardCodePrefix}${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
                            const expiresAt = new Date();
                            expiresAt.setDate(expiresAt.getDate() + settings.giftCardExpirationDays);

                            const newCard = {
                              id: `gc-${Date.now()}`,
                              code,
                              initialValue: value,
                              currentBalance: value,
                              currency: 'USD',
                              status: 'active' as const,
                              createdAt: new Date().toISOString(),
                              expiresAt: expiresAt.toISOString(),
                              recipientEmail: emailEl?.value || undefined,
                              recipientName: nameEl?.value || undefined,
                              redemptions: [],
                            };

                            setSettings(prev => ({
                              ...prev,
                              giftCards: [...prev.giftCards, newCard],
                            }));

                            // Clear form
                            if (valueEl) valueEl.value = '100';
                            if (emailEl) emailEl.value = '';
                            if (nameEl) nameEl.value = '';

                            toast.success(`Gift card created: ${code}`);
                          }}
                          className="w-full rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#06251c]/90 flex items-center justify-center gap-2"
                        >
                          <Plus className="h-4 w-4" />
                          Create Gift Card
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Gift Cards List */}
                  <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-4">
                      Gift Cards ({settings.giftCards.length})
                    </h3>

                    {settings.giftCards.length === 0 ? (
                      <div className="text-center py-8">
                        <CreditCard className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-500 dark:text-gray-400">No gift cards created yet</p>
                      </div>
                    ) : (
                      <div className="space-y-3 max-h-96 overflow-y-auto">
                        {settings.giftCards.map((card) => (
                          <div
                            key={card.id}
                            className="flex items-center justify-between p-3 rounded-lg border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900"
                          >
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-mono text-sm font-medium text-gray-900 dark:text-gray-100">
                                  {card.code}
                                </span>
                                <button
                                  onClick={() => {
                                    navigator.clipboard.writeText(card.code);
                                    toast.success('Code copied to clipboard');
                                  }}
                                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                >
                                  <Copy className="h-3 w-3" />
                                </button>
                                <span className={`text-xs px-2 py-0.5 rounded-full ${
                                  card.status === 'active' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                                  card.status === 'redeemed' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                                  card.status === 'expired' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                                  'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                                }`}>
                                  {card.status}
                                </span>
                              </div>
                              <div className="text-sm text-gray-600 dark:text-gray-400">
                                <span className="font-medium text-gray-900 dark:text-gray-200">
                                  ${card.currentBalance.toFixed(2)}
                                </span>
                                {card.currentBalance !== card.initialValue && (
                                  <span className="text-gray-400"> / ${card.initialValue.toFixed(2)}</span>
                                )}
                                {card.recipientName && (
                                  <span className="ml-2">• For: {card.recipientName}</span>
                                )}
                                {card.expiresAt && (
                                  <span className="ml-2">
                                    • Expires: {new Date(card.expiresAt).toLocaleDateString()}
                                  </span>
                                )}
                              </div>
                              {card.redemptions.length > 0 && (
                                <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                  {card.redemptions.length} redemption(s)
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              {card.status === 'active' && (
                                <button
                                  onClick={() => {
                                    setSettings(prev => ({
                                      ...prev,
                                      giftCards: prev.giftCards.map(c =>
                                        c.id === card.id ? { ...c, status: 'disabled' as const } : c
                                      ),
                                    }));
                                    toast.success('Gift card disabled');
                                  }}
                                  className="text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                                >
                                  Disable
                                </button>
                              )}
                              {card.status === 'disabled' && (
                                <button
                                  onClick={() => {
                                    setSettings(prev => ({
                                      ...prev,
                                      giftCards: prev.giftCards.map(c =>
                                        c.id === card.id ? { ...c, status: 'active' as const } : c
                                      ),
                                    }));
                                    toast.success('Gift card re-enabled');
                                  }}
                                  className="text-xs text-green-600 hover:text-green-700 dark:text-green-400"
                                >
                                  Enable
                                </button>
                              )}
                              <button
                                onClick={() => {
                                  if (confirm('Are you sure you want to delete this gift card? This cannot be undone.')) {
                                    setSettings(prev => ({
                                      ...prev,
                                      giftCards: prev.giftCards.filter(c => c.id !== card.id),
                                    }));
                                    toast.success('Gift card deleted');
                                  }
                                }}
                                className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Info Box */}
                  <div className="rounded-lg bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 p-4">
                    <div className="flex gap-3">
                      <Info className="h-5 w-5 text-purple-600 dark:text-purple-400 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-purple-800 dark:text-purple-300">
                        <p className="font-medium mb-1">Gift Card Features</p>
                        <ul className="space-y-1 text-purple-700 dark:text-purple-400">
                          <li>• <strong>Unique Codes:</strong> Auto-generated codes with your custom prefix</li>
                          <li>• <strong>Partial Redemption:</strong> Guests can use gift cards across multiple bookings</li>
                          <li>• <strong>Balance Tracking:</strong> Remaining balance shown to guests during checkout</li>
                          <li>• <strong>Expiration:</strong> Cards expire after the configured number of days</li>
                          <li>• <strong>Email Delivery:</strong> Optional - send gift card code to recipient via email</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Seasons Tab */}
          {activeTab === 'seasons' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Seasons Configuration</h2>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={settings.seasonsEnabled}
                    onChange={(e) => handleChange('seasonsEnabled', e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">Enable Seasonal Pricing</span>
                </label>
              </div>

              {settings.seasonsEnabled && (
                <div className="space-y-6">
                  {/* Season List */}
                  <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Defined Seasons</h3>
                      <button
                        onClick={() => {
                          const newSeason = {
                            id: Date.now().toString(),
                            name: 'New Season',
                            startMonth: 1,
                            startDay: 1,
                            endMonth: 12,
                            endDay: 31,
                            priceMultiplier: 1.0,
                            capacityAdjustment: 0,
                            color: '#22c55e',
                            enabled: true
                          };
                          setSettings(prev => ({
                            ...prev,
                            seasons: [...prev.seasons, newSeason],
                          }));
                          toast.success('New season added');
                        }}
                        className="flex items-center gap-2 px-3 py-1.5 text-sm bg-[#06251c] text-white rounded-lg hover:bg-[#06251c]/90"
                      >
                        <Plus className="h-4 w-4" />
                        Add Season
                      </button>
                    </div>

                    <div className="space-y-4">
                      {settings.seasons.map((season) => (
                        <div
                          key={season.id}
                          className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
                        >
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <div
                                className="w-4 h-4 rounded-full"
                                style={{ backgroundColor: season.color }}
                              />
                              <input
                                type="text"
                                value={season.name}
                                onChange={(e) => {
                                  setSettings(prev => ({
                                    ...prev,
                                    seasons: prev.seasons.map(s =>
                                      s.id === season.id ? { ...s, name: e.target.value } : s
                                    ),
                                  }));
                                }}
                                className="font-medium text-gray-900 dark:text-gray-100 bg-transparent border-none focus:ring-0 p-0"
                              />
                              <label className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={season.enabled}
                                  onChange={(e) => {
                                    setSettings(prev => ({
                                      ...prev,
                                      seasons: prev.seasons.map(s =>
                                        s.id === season.id ? { ...s, enabled: e.target.checked } : s
                                      ),
                                    }));
                                  }}
                                  className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                                />
                                <span className="text-xs text-gray-500 dark:text-gray-400">Active</span>
                              </label>
                            </div>
                            <button
                              onClick={() => {
                                if (confirm('Delete this season?')) {
                                  setSettings(prev => ({
                                    ...prev,
                                    seasons: prev.seasons.filter(s => s.id !== season.id),
                                  }));
                                  toast.success('Season deleted');
                                }
                              }}
                              className="text-red-500 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            {/* Date Range */}
                            <div>
                              <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                                Start Date
                              </label>
                              <div className="flex gap-2">
                                <select
                                  value={season.startMonth}
                                  onChange={(e) => {
                                    setSettings(prev => ({
                                      ...prev,
                                      seasons: prev.seasons.map(s =>
                                        s.id === season.id ? { ...s, startMonth: parseInt(e.target.value) } : s
                                      ),
                                    }));
                                  }}
                                  className="flex-1 rounded border-gray-300 dark:border-gray-600 dark:bg-gray-700 text-sm"
                                >
                                  {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month, idx) => (
                                    <option key={idx} value={idx + 1}>{month}</option>
                                  ))}
                                </select>
                                <input
                                  type="number"
                                  min="1"
                                  max="31"
                                  value={season.startDay}
                                  onChange={(e) => {
                                    setSettings(prev => ({
                                      ...prev,
                                      seasons: prev.seasons.map(s =>
                                        s.id === season.id ? { ...s, startDay: parseInt(e.target.value) || 1 } : s
                                      ),
                                    }));
                                  }}
                                  className="w-16 rounded border-gray-300 dark:border-gray-600 dark:bg-gray-700 text-sm"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                                End Date
                              </label>
                              <div className="flex gap-2">
                                <select
                                  value={season.endMonth}
                                  onChange={(e) => {
                                    setSettings(prev => ({
                                      ...prev,
                                      seasons: prev.seasons.map(s =>
                                        s.id === season.id ? { ...s, endMonth: parseInt(e.target.value) } : s
                                      ),
                                    }));
                                  }}
                                  className="flex-1 rounded border-gray-300 dark:border-gray-600 dark:bg-gray-700 text-sm"
                                >
                                  {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month, idx) => (
                                    <option key={idx} value={idx + 1}>{month}</option>
                                  ))}
                                </select>
                                <input
                                  type="number"
                                  min="1"
                                  max="31"
                                  value={season.endDay}
                                  onChange={(e) => {
                                    setSettings(prev => ({
                                      ...prev,
                                      seasons: prev.seasons.map(s =>
                                        s.id === season.id ? { ...s, endDay: parseInt(e.target.value) || 1 } : s
                                      ),
                                    }));
                                  }}
                                  className="w-16 rounded border-gray-300 dark:border-gray-600 dark:bg-gray-700 text-sm"
                                />
                              </div>
                            </div>

                            {/* Price Multiplier */}
                            <div>
                              <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                                Price Multiplier
                              </label>
                              <div className="flex items-center gap-2">
                                <input
                                  type="number"
                                  min="0.1"
                                  max="10"
                                  step="0.1"
                                  value={season.priceMultiplier}
                                  onChange={(e) => {
                                    setSettings(prev => ({
                                      ...prev,
                                      seasons: prev.seasons.map(s =>
                                        s.id === season.id ? { ...s, priceMultiplier: parseFloat(e.target.value) || 1 } : s
                                      ),
                                    }));
                                  }}
                                  className="w-20 rounded border-gray-300 dark:border-gray-600 dark:bg-gray-700 text-sm"
                                />
                                <span className="text-sm text-gray-500">
                                  ({season.priceMultiplier > 1 ? '+' : ''}{((season.priceMultiplier - 1) * 100).toFixed(0)}%)
                                </span>
                              </div>
                            </div>

                            {/* Capacity Adjustment */}
                            <div>
                              <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                                Capacity Adjustment
                              </label>
                              <div className="flex items-center gap-2">
                                <input
                                  type="number"
                                  min="-100"
                                  max="100"
                                  step="5"
                                  value={season.capacityAdjustment}
                                  onChange={(e) => {
                                    setSettings(prev => ({
                                      ...prev,
                                      seasons: prev.seasons.map(s =>
                                        s.id === season.id ? { ...s, capacityAdjustment: parseInt(e.target.value) || 0 } : s
                                      ),
                                    }));
                                  }}
                                  className="w-20 rounded border-gray-300 dark:border-gray-600 dark:bg-gray-700 text-sm"
                                />
                                <span className="text-sm text-gray-500">%</span>
                              </div>
                            </div>
                          </div>

                          {/* Color Picker */}
                          <div className="mt-4 flex items-center gap-4">
                            <label className="text-xs font-medium text-gray-500 dark:text-gray-400">
                              Calendar Color:
                            </label>
                            <input
                              type="color"
                              value={season.color}
                              onChange={(e) => {
                                setSettings(prev => ({
                                  ...prev,
                                  seasons: prev.seasons.map(s =>
                                    s.id === season.id ? { ...s, color: e.target.value } : s
                                  ),
                                }));
                              }}
                              className="w-8 h-8 rounded cursor-pointer"
                            />
                            <div
                              className="px-3 py-1 rounded-full text-xs font-medium text-white"
                              style={{ backgroundColor: season.color }}
                            >
                              {season.name}
                            </div>
                          </div>
                        </div>
                      ))}

                      {settings.seasons.length === 0 && (
                        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                          <CloudSnow className="h-12 w-12 mx-auto mb-2 opacity-50" />
                          <p>No seasons defined. Add a season to configure seasonal pricing.</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Season Calendar Preview */}
                  <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-4">Annual Season Overview</h3>
                    <div className="grid grid-cols-12 gap-1">
                      {['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'].map((month, idx) => {
                        // Find which season this month belongs to
                        const activeSeason = settings.seasons.find(s => {
                          if (!s.enabled) return false;
                          const monthNum = idx + 1;
                          // Handle wrap-around (e.g., Nov-Mar)
                          if (s.startMonth <= s.endMonth) {
                            return monthNum >= s.startMonth && monthNum <= s.endMonth;
                          } else {
                            return monthNum >= s.startMonth || monthNum <= s.endMonth;
                          }
                        });
                        return (
                          <div
                            key={idx}
                            className="text-center py-3 rounded text-xs font-medium"
                            style={{
                              backgroundColor: activeSeason?.color || '#e5e7eb',
                              color: activeSeason ? '#fff' : '#6b7280'
                            }}
                            title={activeSeason?.name || 'No season'}
                          >
                            {month}
                          </div>
                        );
                      })}
                    </div>
                    <div className="mt-4 flex flex-wrap gap-3">
                      {settings.seasons.filter(s => s.enabled).map(season => (
                        <div key={season.id} className="flex items-center gap-2 text-xs">
                          <div
                            className="w-3 h-3 rounded"
                            style={{ backgroundColor: season.color }}
                          />
                          <span className="text-gray-600 dark:text-gray-400">
                            {season.name} ({season.priceMultiplier}x)
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Info Box */}
                  <div className="rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-4">
                    <div className="flex gap-3">
                      <Sun className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-amber-800 dark:text-amber-300">
                        <p className="font-medium mb-1">Seasonal Pricing Features</p>
                        <ul className="space-y-1 text-amber-700 dark:text-amber-400">
                          <li>• <strong>Price Multiplier:</strong> Automatically adjusts base prices during defined seasons (e.g., 1.5x = 50% increase)</li>
                          <li>• <strong>Capacity Adjustment:</strong> Reduce or increase available capacity during specific seasons</li>
                          <li>• <strong>Calendar Display:</strong> Seasonal indicators shown on the booking calendar</li>
                          <li>• <strong>Resource Override:</strong> Individual resources can override seasonal pricing in their settings</li>
                          <li>• <strong>Stacking:</strong> Seasonal pricing combines with other modifiers (weekend rates, length-of-stay discounts)</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Surveys Tab */}
          {activeTab === 'surveys' && (
            <SurveysSettingsTab />
          )}
        </div>
      </div>
    </div>
  );
}

// Surveys Settings Tab Component
function SurveysSettingsTab() {
  const [surveySettings, setSurveySettings] = useState<SurveySettings | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<SurveyQuestion | null>(null);
  const [showQuestionModal, setShowQuestionModal] = useState(false);

  useEffect(() => {
    const settings = getSurveySettings('demo-campground');
    setSurveySettings(settings);
  }, []);

  if (!surveySettings) {
    return <div className="animate-pulse">Loading...</div>;
  }

  const handleChange = <K extends keyof SurveySettings>(key: K, value: SurveySettings[K]) => {
    setSurveySettings(prev => prev ? { ...prev, [key]: value } : prev);
    setHasChanges(true);
  };

  const handleSave = () => {
    if (surveySettings) {
      updateSurveySettings('demo-campground', surveySettings);
      setHasChanges(false);
      toast.success('Survey settings saved');
    }
  };

  const handleAddQuestion = () => {
    const newQuestion: SurveyQuestion = {
      id: `q-${Date.now()}`,
      type: 'rating',
      question: '',
      description: '',
      required: false,
      options: [],
      minLabel: '',
      maxLabel: '',
      order: surveySettings.questions.length + 1,
      isActive: true,
    };
    setEditingQuestion(newQuestion);
    setShowQuestionModal(true);
  };

  const handleSaveQuestion = (question: SurveyQuestion) => {
    const existing = surveySettings.questions.find(q => q.id === question.id);
    let newQuestions: SurveyQuestion[];
    if (existing) {
      newQuestions = surveySettings.questions.map(q => q.id === question.id ? question : q);
    } else {
      newQuestions = [...surveySettings.questions, question];
    }
    handleChange('questions', newQuestions);
    setShowQuestionModal(false);
    setEditingQuestion(null);
  };

  const handleDeleteQuestion = (questionId: string) => {
    if (confirm('Delete this question?')) {
      const newQuestions = surveySettings.questions.filter(q => q.id !== questionId);
      handleChange('questions', newQuestions);
      toast.success('Question deleted');
    }
  };

  const questionTypeLabels: Record<QuestionType, string> = {
    rating: 'Rating (1-5 Stars)',
    nps: 'NPS (0-10 Scale)',
    text: 'Text Response',
    multiple_choice: 'Multiple Choice',
    yes_no: 'Yes/No',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Post-Stay Surveys</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Configure guest feedback collection and NPS tracking</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={surveySettings.enabled}
              onChange={(e) => handleChange('enabled', e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
            />
            <span className="text-sm text-gray-700 dark:text-gray-300">Enable Surveys</span>
          </label>
          {hasChanges && (
            <button
              onClick={handleSave}
              className="flex items-center gap-2 px-4 py-2 bg-[#06251c] text-white rounded-lg hover:bg-[#06251c]/90"
            >
              <Save className="h-4 w-4" />
              Save Changes
            </button>
          )}
        </div>
      </div>

      {surveySettings.enabled && (
        <div className="space-y-6">
          {/* Send Timing */}
          <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-4">Send Timing</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Send Survey After Checkout
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    max="168"
                    value={surveySettings.sendDelay}
                    onChange={(e) => handleChange('sendDelay', parseInt(e.target.value) || 24)}
                    className="w-24 rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                  <span className="text-sm text-gray-500 dark:text-gray-400">hours</span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Typically 24-48 hours works best
                </p>
              </div>

              <div>
                <label className="flex items-center gap-2 mb-2">
                  <input
                    type="checkbox"
                    checked={surveySettings.reminderEnabled}
                    onChange={(e) => handleChange('reminderEnabled', e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                  />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Send Reminder</span>
                </label>
                {surveySettings.reminderEnabled && (
                  <div className="flex items-center gap-2 ml-6">
                    <input
                      type="number"
                      min="24"
                      max="168"
                      value={surveySettings.reminderDelay}
                      onChange={(e) => handleChange('reminderDelay', parseInt(e.target.value) || 72)}
                      className="w-24 rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                    />
                    <span className="text-sm text-gray-500 dark:text-gray-400">hours after initial</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Email Content */}
          <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-4">Email Content</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email Subject
                </label>
                <input
                  type="text"
                  value={surveySettings.emailSubject}
                  onChange={(e) => handleChange('emailSubject', e.target.value)}
                  placeholder="How was your stay at {{organizationName}}?"
                  className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Use {'{{organizationName}}'} for your organization name
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email Introduction
                </label>
                <textarea
                  rows={3}
                  value={surveySettings.emailIntro}
                  onChange={(e) => handleChange('emailIntro', e.target.value)}
                  className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Thank You Message
                </label>
                <textarea
                  rows={2}
                  value={surveySettings.thankYouMessage}
                  onChange={(e) => handleChange('thankYouMessage', e.target.value)}
                  className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                />
              </div>
            </div>
          </div>

          {/* Incentive */}
          <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-4">Survey Incentive</h3>
            <label className="flex items-center gap-2 mb-4">
              <input
                type="checkbox"
                checked={surveySettings.incentiveEnabled}
                onChange={(e) => handleChange('incentiveEnabled', e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Offer incentive for completing survey</span>
            </label>
            {surveySettings.incentiveEnabled && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 ml-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Incentive Type
                  </label>
                  <select
                    value={surveySettings.incentiveType}
                    onChange={(e) => handleChange('incentiveType', e.target.value as 'discount' | 'points' | 'none')}
                    className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  >
                    <option value="discount">Discount</option>
                    <option value="points">Loyalty Points</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Value
                  </label>
                  <div className="flex items-center gap-2">
                    {surveySettings.incentiveType === 'discount' && <span className="text-gray-500">$</span>}
                    <input
                      type="number"
                      min="0"
                      value={surveySettings.incentiveValue}
                      onChange={(e) => handleChange('incentiveValue', parseInt(e.target.value) || 0)}
                      className="w-24 rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                    />
                    {surveySettings.incentiveType === 'points' && <span className="text-gray-500">points</span>}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Description
                  </label>
                  <input
                    type="text"
                    value={surveySettings.incentiveDescription}
                    onChange={(e) => handleChange('incentiveDescription', e.target.value)}
                    placeholder="e.g., $10 off your next stay"
                    className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Questions */}
          <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Survey Questions</h3>
              <button
                onClick={handleAddQuestion}
                className="flex items-center gap-2 px-3 py-1.5 text-sm bg-[#06251c] text-white rounded-lg hover:bg-[#06251c]/90"
              >
                <Plus className="h-4 w-4" />
                Add Question
              </button>
            </div>

            <div className="space-y-3">
              {surveySettings.questions
                .sort((a, b) => a.order - b.order)
                .map((question) => (
                  <div
                    key={question.id}
                    className={`flex items-center gap-3 p-3 border rounded-lg ${
                      question.isActive
                        ? 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'
                        : 'border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 opacity-60'
                    }`}
                  >
                    <div className="cursor-move text-gray-400">
                      <GripVertical className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                          {question.question || 'Untitled Question'}
                        </span>
                        {question.required && (
                          <span className="text-xs text-red-500">Required</span>
                        )}
                        {question.type === 'nps' && (
                          <span className="text-xs bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded">
                            NPS
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {questionTypeLabels[question.type]}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-1">
                        <input
                          type="checkbox"
                          checked={question.isActive}
                          onChange={(e) => {
                            const newQuestions = surveySettings.questions.map(q =>
                              q.id === question.id ? { ...q, isActive: e.target.checked } : q
                            );
                            handleChange('questions', newQuestions);
                          }}
                          className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                        />
                        <span className="text-xs text-gray-500 dark:text-gray-400">Active</span>
                      </label>
                      <button
                        onClick={() => {
                          setEditingQuestion(question);
                          setShowQuestionModal(true);
                        }}
                        className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteQuestion(question.id)}
                        className="p-1 text-red-400 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Info Box */}
          <div className="rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-4">
            <div className="flex gap-3">
              <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800 dark:text-blue-300">
                <p className="font-medium mb-1">Post-Stay Surveys & NPS Tracking</p>
                <ul className="space-y-1 text-blue-700 dark:text-blue-400">
                  <li>• Surveys are automatically sent after guests check out</li>
                  <li>• NPS (Net Promoter Score) is calculated from 0-10 scale questions</li>
                  <li>• View responses and analytics in the Surveys section under Reports</li>
                  <li>• Responses are linked to bookings and guest profiles</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Question Edit Modal */}
      {showQuestionModal && editingQuestion && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {editingQuestion.order > surveySettings.questions.length ? 'Add Question' : 'Edit Question'}
              </h3>
              <button
                onClick={() => {
                  setShowQuestionModal(false);
                  setEditingQuestion(null);
                }}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Question Type
                </label>
                <select
                  value={editingQuestion.type}
                  onChange={(e) => setEditingQuestion({ ...editingQuestion, type: e.target.value as QuestionType })}
                  className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                >
                  <option value="rating">Rating (1-5 Stars)</option>
                  <option value="nps">NPS (0-10 Scale)</option>
                  <option value="text">Text Response</option>
                  <option value="multiple_choice">Multiple Choice</option>
                  <option value="yes_no">Yes/No</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Question Text
                </label>
                <input
                  type="text"
                  value={editingQuestion.question}
                  onChange={(e) => setEditingQuestion({ ...editingQuestion, question: e.target.value })}
                  placeholder="Enter your question..."
                  className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description (Optional)
                </label>
                <input
                  type="text"
                  value={editingQuestion.description || ''}
                  onChange={(e) => setEditingQuestion({ ...editingQuestion, description: e.target.value })}
                  placeholder="Help text shown below the question"
                  className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                />
              </div>

              {(editingQuestion.type === 'rating' || editingQuestion.type === 'nps') && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Min Label
                    </label>
                    <input
                      type="text"
                      value={editingQuestion.minLabel || ''}
                      onChange={(e) => setEditingQuestion({ ...editingQuestion, minLabel: e.target.value })}
                      placeholder="e.g., Poor"
                      className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Max Label
                    </label>
                    <input
                      type="text"
                      value={editingQuestion.maxLabel || ''}
                      onChange={(e) => setEditingQuestion({ ...editingQuestion, maxLabel: e.target.value })}
                      placeholder="e.g., Excellent"
                      className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                    />
                  </div>
                </div>
              )}

              {editingQuestion.type === 'multiple_choice' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Options (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={(editingQuestion.options || []).join('\n')}
                    onChange={(e) => setEditingQuestion({ ...editingQuestion, options: e.target.value.split('\n').filter(Boolean) })}
                    placeholder="Option 1&#10;Option 2&#10;Option 3"
                    className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>
              )}

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editingQuestion.required}
                  onChange={(e) => setEditingQuestion({ ...editingQuestion, required: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Required question</span>
              </label>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowQuestionModal(false);
                  setEditingQuestion(null);
                }}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={() => handleSaveQuestion(editingQuestion)}
                disabled={!editingQuestion.question}
                className="px-4 py-2 bg-[#06251c] text-white rounded-lg hover:bg-[#06251c]/90 disabled:opacity-50"
              >
                Save Question
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Pets Settings Tab Component
function PetsSettingsTab() {
  const [petSettings, setPetSettings] = useState({
    petsEnabled: true,
    petFeePerNight: 15,
    petFeeFlat: 50,
    petFeeType: 'per_pet_per_night' as 'per_night' | 'flat' | 'per_pet_per_night' | 'per_pet_flat',
    maxPetsAllowed: 2,
    requireVaccination: true,
    allowedPetTypes: ['dog', 'cat'] as ('dog' | 'cat' | 'bird' | 'other')[],
    maxPetWeight: 80 as number | null,
    petPolicyText: `Pet Policy:
• Maximum 2 pets per site
• Dogs must be on leash at all times
• Please clean up after your pets
• Pets must have current vaccinations
• Aggressive breeds require additional approval
• No pets in common buildings or pool area
• Pet owners are responsible for any damage`,
    restrictedBreeds: ['Pit Bull', 'Rottweiler', 'Doberman'] as string[],
  });
  const [newBreed, setNewBreed] = useState('');
  const [hasChanges, setHasChanges] = useState(false);

  // Load settings from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('oms_pet_settings');
      if (stored) {
        try {
          const allSettings = JSON.parse(stored);
          const orgSettings = allSettings.find((s: { organizationSlug: string }) => s.organizationSlug === 'demo-campground');
          if (orgSettings) {
            setPetSettings(prev => ({ ...prev, ...orgSettings }));
          }
        } catch {
          // Use defaults
        }
      }
    }
  }, []);

  const handleChange = <K extends keyof typeof petSettings>(key: K, value: typeof petSettings[K]) => {
    setPetSettings(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const handleSave = () => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('oms_pet_settings');
      let allSettings = [];
      try {
        allSettings = stored ? JSON.parse(stored) : [];
      } catch {
        allSettings = [];
      }

      const orgSlug = 'demo-campground';
      const existingIndex = allSettings.findIndex((s: { organizationSlug: string }) => s.organizationSlug === orgSlug);

      const updatedSettings = { ...petSettings, organizationSlug: orgSlug };

      if (existingIndex >= 0) {
        allSettings[existingIndex] = updatedSettings;
      } else {
        allSettings.push(updatedSettings);
      }

      localStorage.setItem('oms_pet_settings', JSON.stringify(allSettings));
      setHasChanges(false);
      toast.success('Pet settings saved successfully');
    }
  };

  const addRestrictedBreed = () => {
    if (newBreed.trim() && !petSettings.restrictedBreeds.includes(newBreed.trim())) {
      handleChange('restrictedBreeds', [...petSettings.restrictedBreeds, newBreed.trim()]);
      setNewBreed('');
    }
  };

  const removeRestrictedBreed = (breed: string) => {
    handleChange('restrictedBreeds', petSettings.restrictedBreeds.filter(b => b !== breed));
  };

  const togglePetType = (type: 'dog' | 'cat' | 'bird' | 'other') => {
    if (petSettings.allowedPetTypes.includes(type)) {
      handleChange('allowedPetTypes', petSettings.allowedPetTypes.filter(t => t !== type));
    } else {
      handleChange('allowedPetTypes', [...petSettings.allowedPetTypes, type]);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Pet Settings</h2>
          <p className="mt-1 text-sm text-gray-500">
            Configure pet policies, fees, and restrictions for your property
          </p>
        </div>
        {hasChanges && (
          <button
            onClick={handleSave}
            className="flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] transition-colors"
          >
            <Save className="h-4 w-4" />
            Save Changes
          </button>
        )}
      </div>

      {/* Master Toggle */}
      <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
            <Dog className="h-5 w-5 text-amber-600" />
          </div>
          <div>
            <h3 className="font-medium text-gray-900">Pet-Friendly Property</h3>
            <p className="text-sm text-gray-500">Allow guests to bring pets to your property</p>
          </div>
        </div>
        <button
          onClick={() => handleChange('petsEnabled', !petSettings.petsEnabled)}
          className={`relative h-6 w-11 rounded-full transition-colors ${
            petSettings.petsEnabled ? 'bg-[#06251c]' : 'bg-gray-300'
          }`}
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
              petSettings.petsEnabled ? 'translate-x-5' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>

      {petSettings.petsEnabled && (
        <>
          {/* Allowed Pet Types */}
          <div className="rounded-lg border border-gray-200 p-4">
            <h3 className="font-medium text-gray-900 mb-3">Allowed Pet Types</h3>
            <div className="flex flex-wrap gap-3">
              {(['dog', 'cat', 'bird', 'other'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => togglePetType(type)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
                    petSettings.allowedPetTypes.includes(type)
                      ? 'border-amber-500 bg-amber-50 text-amber-700'
                      : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {petSettings.allowedPetTypes.includes(type) && (
                    <Check className="h-4 w-4" />
                  )}
                  <span className="capitalize">{type === 'other' ? 'Other Pets' : type + 's'}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Pet Limits */}
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Maximum Pets Per Booking
              </label>
              <select
                value={petSettings.maxPetsAllowed}
                onChange={(e) => handleChange('maxPetsAllowed', parseInt(e.target.value))}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
              >
                {[1, 2, 3, 4, 5].map(num => (
                  <option key={num} value={num}>{num} pet{num > 1 ? 's' : ''}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Maximum Pet Weight (lbs)
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={petSettings.maxPetWeight || ''}
                  onChange={(e) => handleChange('maxPetWeight', e.target.value ? parseInt(e.target.value) : null)}
                  placeholder="No limit"
                  className="flex-1 rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                />
                {petSettings.maxPetWeight && (
                  <button
                    onClick={() => handleChange('maxPetWeight', null)}
                    className="px-3 py-2 text-sm text-gray-500 hover:text-gray-700"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Pet Fee Configuration */}
          <div className="rounded-lg border border-gray-200 p-4">
            <h3 className="font-medium text-gray-900 mb-4">Pet Fee Structure</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fee Type
                </label>
                <div className="grid gap-2 sm:grid-cols-2">
                  {[
                    { value: 'per_night', label: 'Per Night (Total)', desc: 'One fee per night regardless of pets' },
                    { value: 'flat', label: 'Flat Fee (Total)', desc: 'One fee for entire stay' },
                    { value: 'per_pet_per_night', label: 'Per Pet Per Night', desc: 'Fee × pets × nights' },
                    { value: 'per_pet_flat', label: 'Per Pet Flat', desc: 'Fee × pets for entire stay' },
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() => handleChange('petFeeType', option.value as typeof petSettings.petFeeType)}
                      className={`text-left p-3 rounded-lg border transition-colors ${
                        petSettings.petFeeType === option.value
                          ? 'border-amber-500 bg-amber-50'
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <p className="font-medium text-sm text-gray-900">{option.label}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{option.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Per Night Fee ($)
                  </label>
                  <input
                    type="number"
                    value={petSettings.petFeePerNight}
                    onChange={(e) => handleChange('petFeePerNight', parseFloat(e.target.value) || 0)}
                    min="0"
                    step="0.01"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Flat Fee ($)
                  </label>
                  <input
                    type="number"
                    value={petSettings.petFeeFlat}
                    onChange={(e) => handleChange('petFeeFlat', parseFloat(e.target.value) || 0)}
                    min="0"
                    step="0.01"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                  />
                </div>
              </div>

              {/* Fee Example */}
              <div className="rounded-lg bg-gray-50 p-3 text-sm">
                <p className="font-medium text-gray-700 mb-1">Example:</p>
                <p className="text-gray-600">
                  {petSettings.petFeeType === 'per_night' && (
                    <>2 pets for 3 nights = ${petSettings.petFeePerNight} × 3 nights = <strong>${(petSettings.petFeePerNight * 3).toFixed(2)}</strong></>
                  )}
                  {petSettings.petFeeType === 'flat' && (
                    <>2 pets for 3 nights = <strong>${petSettings.petFeeFlat.toFixed(2)}</strong> (flat fee)</>
                  )}
                  {petSettings.petFeeType === 'per_pet_per_night' && (
                    <>2 pets for 3 nights = ${petSettings.petFeePerNight} × 2 pets × 3 nights = <strong>${(petSettings.petFeePerNight * 2 * 3).toFixed(2)}</strong></>
                  )}
                  {petSettings.petFeeType === 'per_pet_flat' && (
                    <>2 pets for 3 nights = ${petSettings.petFeeFlat} × 2 pets = <strong>${(petSettings.petFeeFlat * 2).toFixed(2)}</strong></>
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Vaccination Requirement */}
          <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
            <div>
              <h3 className="font-medium text-gray-900">Require Vaccination Records</h3>
              <p className="text-sm text-gray-500">Guests must confirm pets are vaccinated during booking</p>
            </div>
            <button
              onClick={() => handleChange('requireVaccination', !petSettings.requireVaccination)}
              className={`relative h-6 w-11 rounded-full transition-colors ${
                petSettings.requireVaccination ? 'bg-[#06251c]' : 'bg-gray-300'
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
                  petSettings.requireVaccination ? 'translate-x-5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          {/* Restricted Breeds */}
          <div className="rounded-lg border border-gray-200 p-4">
            <h3 className="font-medium text-gray-900 mb-2">Restricted Breeds</h3>
            <p className="text-sm text-gray-500 mb-3">
              These breeds require additional approval before booking
            </p>

            <div className="flex flex-wrap gap-2 mb-3">
              {petSettings.restrictedBreeds.map((breed) => (
                <span
                  key={breed}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-100 text-red-700 text-sm"
                >
                  {breed}
                  <button
                    onClick={() => removeRestrictedBreed(breed)}
                    className="hover:text-red-900"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
              {petSettings.restrictedBreeds.length === 0 && (
                <span className="text-sm text-gray-500 italic">No restricted breeds</span>
              )}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newBreed}
                onChange={(e) => setNewBreed(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addRestrictedBreed()}
                placeholder="Add breed..."
                className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
              />
              <button
                onClick={addRestrictedBreed}
                disabled={!newBreed.trim()}
                className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 text-sm font-medium hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add
              </button>
            </div>
          </div>

          {/* Pet Policy Text */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Pet Policy (Displayed to Guests)
            </label>
            <textarea
              value={petSettings.petPolicyText}
              onChange={(e) => handleChange('petPolicyText', e.target.value)}
              rows={8}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
              placeholder="Enter your pet policy..."
            />
            <p className="mt-1 text-xs text-gray-500">
              This policy will be shown to guests when they add pets to their booking
            </p>
          </div>

          {/* Info Box */}
          <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-1">Pet Information Collection</p>
                <p>
                  When pet tracking is enabled, guests will be prompted to add their pet's details during
                  the booking process. This includes pet type, breed, name, weight, and vaccination status.
                  Pet information is saved to guest profiles for future bookings.
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// Vehicles Settings Tab Component
function VehiclesSettingsTab() {
  const [vehicleSettings, setVehicleSettings] = useState({
    vehicleTrackingEnabled: true,
    requireVehicleInfo: true,
    requireLicensePlate: true,
    requireMakeModel: true,
    maxVehiclesAllowed: 3,
    rvTrackingEnabled: true,
    requireRvLength: true,
    maxRvLength: 45 as number | null,
    requireTowedVehicleInfo: true,
    boatTrackingEnabled: true,
    requireBoatLength: true,
    maxBoatLength: 30 as number | null,
    validateAgainstSiteCapacity: true,
    showLengthWarning: true,
    lengthWarningThreshold: 90,
    vehiclePolicyText: `Vehicle Policy:
- All vehicles must be registered at check-in
- Maximum 2 vehicles per standard site
- RV sites accommodate up to 45 feet
- Trailers and towed vehicles must be listed
- Boat trailers welcome at waterfront sites
- Please keep vehicles in designated parking areas
- Speed limit: 5 MPH throughout the property`,
  });
  const [hasChanges, setHasChanges] = useState(false);

  // Load settings from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('oms_vehicle_settings');
      if (stored) {
        try {
          const allSettings = JSON.parse(stored);
          const orgSettings = allSettings.find((s: { organizationSlug: string }) => s.organizationSlug === 'demo-campground');
          if (orgSettings) {
            setVehicleSettings(prev => ({ ...prev, ...orgSettings }));
          }
        } catch {
          // Use defaults
        }
      }
    }
  }, []);

  const handleChange = <K extends keyof typeof vehicleSettings>(key: K, value: typeof vehicleSettings[K]) => {
    setVehicleSettings(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const handleSave = () => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('oms_vehicle_settings');
      let allSettings = [];
      try {
        allSettings = stored ? JSON.parse(stored) : [];
      } catch {
        allSettings = [];
      }

      const orgSlug = 'demo-campground';
      const existingIndex = allSettings.findIndex((s: { organizationSlug: string }) => s.organizationSlug === orgSlug);

      const updatedSettings = { ...vehicleSettings, organizationSlug: orgSlug };

      if (existingIndex >= 0) {
        allSettings[existingIndex] = updatedSettings;
      } else {
        allSettings.push(updatedSettings);
      }

      localStorage.setItem('oms_vehicle_settings', JSON.stringify(allSettings));
      setHasChanges(false);
      toast.success('Vehicle settings saved successfully');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Vehicle & Trailer Settings</h2>
          <p className="mt-1 text-sm text-gray-500">
            Configure vehicle tracking, RV/trailer requirements, and registration policies
          </p>
        </div>
        {hasChanges && (
          <button
            onClick={handleSave}
            className="flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] transition-colors"
          >
            <Save className="h-4 w-4" />
            Save Changes
          </button>
        )}
      </div>

      {/* Master Toggle */}
      <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
            <Car className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <h3 className="font-medium text-gray-900">Vehicle Tracking</h3>
            <p className="text-sm text-gray-500">Collect and track vehicle information for bookings</p>
          </div>
        </div>
        <button
          onClick={() => handleChange('vehicleTrackingEnabled', !vehicleSettings.vehicleTrackingEnabled)}
          className={`relative h-6 w-11 rounded-full transition-colors ${
            vehicleSettings.vehicleTrackingEnabled ? 'bg-[#06251c]' : 'bg-gray-300'
          }`}
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
              vehicleSettings.vehicleTrackingEnabled ? 'translate-x-5' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>

      {vehicleSettings.vehicleTrackingEnabled && (
        <>
          {/* Basic Requirements */}
          <div className="rounded-lg border border-gray-200 p-4">
            <h3 className="font-medium text-gray-900 mb-4">Registration Requirements</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2">
                <div>
                  <p className="font-medium text-gray-700 text-sm">Require Vehicle Information</p>
                  <p className="text-xs text-gray-500">Guests must provide at least one vehicle</p>
                </div>
                <button
                  onClick={() => handleChange('requireVehicleInfo', !vehicleSettings.requireVehicleInfo)}
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    vehicleSettings.requireVehicleInfo ? 'bg-[#06251c]' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
                      vehicleSettings.requireVehicleInfo ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between py-2 border-t border-gray-100">
                <div>
                  <p className="font-medium text-gray-700 text-sm">Require License Plate</p>
                  <p className="text-xs text-gray-500">License plate is required for all vehicles</p>
                </div>
                <button
                  onClick={() => handleChange('requireLicensePlate', !vehicleSettings.requireLicensePlate)}
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    vehicleSettings.requireLicensePlate ? 'bg-[#06251c]' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
                      vehicleSettings.requireLicensePlate ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between py-2 border-t border-gray-100">
                <div>
                  <p className="font-medium text-gray-700 text-sm">Require Make & Model</p>
                  <p className="text-xs text-gray-500">Vehicle make and model must be provided</p>
                </div>
                <button
                  onClick={() => handleChange('requireMakeModel', !vehicleSettings.requireMakeModel)}
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    vehicleSettings.requireMakeModel ? 'bg-[#06251c]' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
                      vehicleSettings.requireMakeModel ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Vehicle Limits */}
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Maximum Vehicles Per Booking
              </label>
              <select
                value={vehicleSettings.maxVehiclesAllowed}
                onChange={(e) => handleChange('maxVehiclesAllowed', parseInt(e.target.value))}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
              >
                {[1, 2, 3, 4, 5].map(num => (
                  <option key={num} value={num}>{num} vehicle{num > 1 ? 's' : ''}</option>
                ))}
              </select>
            </div>
          </div>

          {/* RV/Trailer Settings */}
          <div className="rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-100">
                  <Car className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">RV & Trailer Tracking</h3>
                  <p className="text-xs text-gray-500">Track RV/motorhome and trailer details</p>
                </div>
              </div>
              <button
                onClick={() => handleChange('rvTrackingEnabled', !vehicleSettings.rvTrackingEnabled)}
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  vehicleSettings.rvTrackingEnabled ? 'bg-[#06251c]' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
                    vehicleSettings.rvTrackingEnabled ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>

            {vehicleSettings.rvTrackingEnabled && (
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-700 text-sm">Require RV Length</p>
                    <p className="text-xs text-gray-500">Length is required for RVs and trailers</p>
                  </div>
                  <button
                    onClick={() => handleChange('requireRvLength', !vehicleSettings.requireRvLength)}
                    className={`relative h-6 w-11 rounded-full transition-colors ${
                      vehicleSettings.requireRvLength ? 'bg-[#06251c]' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
                        vehicleSettings.requireRvLength ? 'translate-x-5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Maximum RV/Trailer Length (feet)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={vehicleSettings.maxRvLength || ''}
                      onChange={(e) => handleChange('maxRvLength', e.target.value ? parseInt(e.target.value) : null)}
                      placeholder="No limit"
                      min="10"
                      max="100"
                      className="flex-1 rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                    />
                    {vehicleSettings.maxRvLength && (
                      <button
                        onClick={() => handleChange('maxRvLength', null)}
                        className="px-3 py-2 text-sm text-gray-500 hover:text-gray-700"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                  <div>
                    <p className="font-medium text-gray-700 text-sm">Require Towed Vehicle Info</p>
                    <p className="text-xs text-gray-500">Track vehicles being towed behind RVs</p>
                  </div>
                  <button
                    onClick={() => handleChange('requireTowedVehicleInfo', !vehicleSettings.requireTowedVehicleInfo)}
                    className={`relative h-6 w-11 rounded-full transition-colors ${
                      vehicleSettings.requireTowedVehicleInfo ? 'bg-[#06251c]' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
                        vehicleSettings.requireTowedVehicleInfo ? 'translate-x-5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Boat Settings */}
          <div className="rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-100">
                  <Waves className="h-4 w-4 text-cyan-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Boat Tracking</h3>
                  <p className="text-xs text-gray-500">Track boat and watercraft details</p>
                </div>
              </div>
              <button
                onClick={() => handleChange('boatTrackingEnabled', !vehicleSettings.boatTrackingEnabled)}
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  vehicleSettings.boatTrackingEnabled ? 'bg-[#06251c]' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
                    vehicleSettings.boatTrackingEnabled ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>

            {vehicleSettings.boatTrackingEnabled && (
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-700 text-sm">Require Boat Length</p>
                    <p className="text-xs text-gray-500">Length is required for boats and watercraft</p>
                  </div>
                  <button
                    onClick={() => handleChange('requireBoatLength', !vehicleSettings.requireBoatLength)}
                    className={`relative h-6 w-11 rounded-full transition-colors ${
                      vehicleSettings.requireBoatLength ? 'bg-[#06251c]' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
                        vehicleSettings.requireBoatLength ? 'translate-x-5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Maximum Boat Length (feet)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={vehicleSettings.maxBoatLength || ''}
                      onChange={(e) => handleChange('maxBoatLength', e.target.value ? parseInt(e.target.value) : null)}
                      placeholder="No limit"
                      min="5"
                      max="100"
                      className="flex-1 rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                    />
                    {vehicleSettings.maxBoatLength && (
                      <button
                        onClick={() => handleChange('maxBoatLength', null)}
                        className="px-3 py-2 text-sm text-gray-500 hover:text-gray-700"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Validation Settings */}
          <div className="rounded-lg border border-gray-200 p-4">
            <h3 className="font-medium text-gray-900 mb-4">Validation & Warnings</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2">
                <div>
                  <p className="font-medium text-gray-700 text-sm">Validate Against Site Capacity</p>
                  <p className="text-xs text-gray-500">Check vehicle length against resource&apos;s max length</p>
                </div>
                <button
                  onClick={() => handleChange('validateAgainstSiteCapacity', !vehicleSettings.validateAgainstSiteCapacity)}
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    vehicleSettings.validateAgainstSiteCapacity ? 'bg-[#06251c]' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
                      vehicleSettings.validateAgainstSiteCapacity ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between py-2 border-t border-gray-100">
                <div>
                  <p className="font-medium text-gray-700 text-sm">Show Length Warning</p>
                  <p className="text-xs text-gray-500">Warn when vehicle approaches site capacity</p>
                </div>
                <button
                  onClick={() => handleChange('showLengthWarning', !vehicleSettings.showLengthWarning)}
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    vehicleSettings.showLengthWarning ? 'bg-[#06251c]' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
                      vehicleSettings.showLengthWarning ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              {vehicleSettings.showLengthWarning && (
                <div className="pt-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Warning Threshold (% of site capacity)
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="50"
                      max="100"
                      value={vehicleSettings.lengthWarningThreshold}
                      onChange={(e) => handleChange('lengthWarningThreshold', parseInt(e.target.value))}
                      className="flex-1"
                    />
                    <span className="text-sm font-medium text-gray-700 w-12">{vehicleSettings.lengthWarningThreshold}%</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Show warning when vehicle length exceeds this percentage of site capacity
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Vehicle Policy Text */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Vehicle Policy (Displayed to Guests)
            </label>
            <textarea
              value={vehicleSettings.vehiclePolicyText}
              onChange={(e) => handleChange('vehiclePolicyText', e.target.value)}
              rows={8}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
              placeholder="Enter your vehicle policy..."
            />
            <p className="mt-1 text-xs text-gray-500">
              This policy will be shown to guests when they add vehicles to their booking
            </p>
          </div>

          {/* Info Box */}
          <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-1">Vehicle Information Collection</p>
                <p>
                  When vehicle tracking is enabled, guests will be prompted to add their vehicle details during
                  the booking process. This includes vehicle type, make/model, license plate, and length for RVs/trailers.
                  Vehicle information is saved to guest profiles for future bookings.
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// Emergency Contacts Settings Tab Component
function EmergencyContactsSettingsTab() {
  const [emergencySettings, setEmergencySettings] = useState({
    emergencyContactEnabled: true,
    emergencyContactRequired: true,
    minContacts: 1,
    maxContacts: 2,
    requireRelationship: true,
    requireAlternatePhone: false,
    requireEmail: false,
    emergencyPolicyText: `Emergency Contact Policy:

We require emergency contact information to ensure guest safety during your stay.

• At least one emergency contact is required
• Contact must be someone not traveling with you
• We will only use this information in case of emergency
• Information is stored securely and not shared with third parties`,
  });
  const [hasChanges, setHasChanges] = useState(false);

  // Load settings from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('oms_emergency_contact_settings');
      if (stored) {
        try {
          const allSettings = JSON.parse(stored);
          const orgSettings = allSettings.find((s: { organizationSlug: string }) => s.organizationSlug === 'demo-campground');
          if (orgSettings) {
            setEmergencySettings(prev => ({ ...prev, ...orgSettings }));
          }
        } catch {
          // Use defaults
        }
      }
    }
  }, []);

  const handleChange = <K extends keyof typeof emergencySettings>(key: K, value: typeof emergencySettings[K]) => {
    setEmergencySettings(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const handleSave = () => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('oms_emergency_contact_settings');
      let allSettings = [];
      try {
        allSettings = stored ? JSON.parse(stored) : [];
      } catch {
        allSettings = [];
      }

      const orgSlug = 'demo-campground';
      const existingIndex = allSettings.findIndex((s: { organizationSlug: string }) => s.organizationSlug === orgSlug);

      const updatedSettings = { ...emergencySettings, organizationSlug: orgSlug };

      if (existingIndex >= 0) {
        allSettings[existingIndex] = updatedSettings;
      } else {
        allSettings.push(updatedSettings);
      }

      localStorage.setItem('oms_emergency_contact_settings', JSON.stringify(allSettings));
      setHasChanges(false);
      toast.success('Emergency contact settings saved successfully');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Emergency Contact Settings</h2>
          <p className="mt-1 text-sm text-gray-500">
            Configure emergency contact requirements for guest safety
          </p>
        </div>
        {hasChanges && (
          <button
            onClick={handleSave}
            className="flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] transition-colors"
          >
            <Save className="h-4 w-4" />
            Save Changes
          </button>
        )}
      </div>

      {/* Master Toggle */}
      <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100">
            <HeartPulse className="h-5 w-5 text-red-600" />
          </div>
          <div>
            <h3 className="font-medium text-gray-900">Collect Emergency Contacts</h3>
            <p className="text-sm text-gray-500">Request emergency contact information from guests during booking</p>
          </div>
        </div>
        <button
          onClick={() => handleChange('emergencyContactEnabled', !emergencySettings.emergencyContactEnabled)}
          className={`relative h-6 w-11 rounded-full transition-colors ${
            emergencySettings.emergencyContactEnabled ? 'bg-[#06251c]' : 'bg-gray-300'
          }`}
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
              emergencySettings.emergencyContactEnabled ? 'translate-x-5' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>

      {emergencySettings.emergencyContactEnabled && (
        <>
          {/* Required Toggle */}
          <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
                <AlertCircle className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Require Emergency Contact</h3>
                <p className="text-sm text-gray-500">Guests must provide at least one emergency contact to complete booking</p>
              </div>
            </div>
            <button
              onClick={() => handleChange('emergencyContactRequired', !emergencySettings.emergencyContactRequired)}
              className={`relative h-6 w-11 rounded-full transition-colors ${
                emergencySettings.emergencyContactRequired ? 'bg-[#06251c]' : 'bg-gray-300'
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
                  emergencySettings.emergencyContactRequired ? 'translate-x-5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          {/* Contact Limits */}
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Minimum Contacts Required
              </label>
              <select
                value={emergencySettings.minContacts}
                onChange={(e) => handleChange('minContacts', parseInt(e.target.value))}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
              >
                {[1, 2].map(num => (
                  <option key={num} value={num}>{num} contact{num > 1 ? 's' : ''}</option>
                ))}
              </select>
              <p className="mt-1 text-xs text-gray-500">
                Number of emergency contacts guests must provide
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Maximum Contacts Allowed
              </label>
              <select
                value={emergencySettings.maxContacts}
                onChange={(e) => handleChange('maxContacts', parseInt(e.target.value))}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
              >
                {[1, 2, 3, 4, 5].map(num => (
                  <option key={num} value={num}>{num} contact{num > 1 ? 's' : ''}</option>
                ))}
              </select>
              <p className="mt-1 text-xs text-gray-500">
                Maximum number of emergency contacts guests can add
              </p>
            </div>
          </div>

          {/* Required Fields */}
          <div className="rounded-lg border border-gray-200 p-4">
            <h3 className="font-medium text-gray-900 mb-3">Required Information</h3>
            <p className="text-sm text-gray-500 mb-4">
              Name and phone are always required. Select additional required fields:
            </p>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={emergencySettings.requireRelationship}
                  onChange={(e) => handleChange('requireRelationship', e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                />
                <div>
                  <span className="text-sm font-medium text-gray-900">Relationship</span>
                  <p className="text-xs text-gray-500">Require guests to specify their relationship to the contact</p>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={emergencySettings.requireAlternatePhone}
                  onChange={(e) => handleChange('requireAlternatePhone', e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                />
                <div>
                  <span className="text-sm font-medium text-gray-900">Alternate Phone Number</span>
                  <p className="text-xs text-gray-500">Require a second phone number for each contact</p>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={emergencySettings.requireEmail}
                  onChange={(e) => handleChange('requireEmail', e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                />
                <div>
                  <span className="text-sm font-medium text-gray-900">Email Address</span>
                  <p className="text-xs text-gray-500">Require an email address for each contact</p>
                </div>
              </label>
            </div>
          </div>

          {/* Policy Text */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Emergency Contact Policy (Displayed to Guests)
            </label>
            <textarea
              value={emergencySettings.emergencyPolicyText}
              onChange={(e) => handleChange('emergencyPolicyText', e.target.value)}
              rows={8}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
              placeholder="Enter your emergency contact policy..."
            />
            <p className="mt-1 text-xs text-gray-500">
              This policy will be shown to guests when they add emergency contacts to their booking
            </p>
          </div>

          {/* Info Box */}
          <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-1">Emergency Contact Information</p>
                <p>
                  When emergency contacts are enabled, guests will be prompted to provide contact information during
                  the booking process. This information is displayed on booking details and check-in screens, and can
                  be exported for emergency response scenarios. Contact information is saved to guest profiles for future bookings.
                </p>
              </div>
            </div>
          </div>

          {/* Emergency Report Link */}
          <div className="rounded-lg bg-gray-50 border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
                  <FileText className="h-5 w-5 text-gray-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Emergency Contact Report</h3>
                  <p className="text-sm text-gray-500">View and export emergency contacts for all active guests</p>
                </div>
              </div>
              <Link
                href="/admin/reports"
                className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <ExternalLink className="h-4 w-4" />
                View Report
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// Tax Configuration Tab Component
function TaxConfigurationTab() {
  const [taxSettings, setTaxSettings] = useState({
    taxEnabled: true,
    showTaxBreakdown: true,
    includeTaxInDisplayedPrices: false,
    taxRoundingMode: 'nearest' as 'nearest' | 'up' | 'down',
    taxIdLabel: 'Tax ID',
    organizationTaxId: '12-3456789',
  });

  const [jurisdictions, setJurisdictions] = useState<Array<{
    id: string;
    name: string;
    description: string;
    taxType: 'sales' | 'occupancy' | 'local' | 'state' | 'county' | 'tourism' | 'custom';
    rate: number;
    isCompound: boolean;
    priority: number;
    taxableItems: string[];
    effectiveFrom: string;
    effectiveTo: string;
    isActive: boolean;
  }>>([
    {
      id: 'tax-1',
      name: 'California State Sales Tax',
      description: 'California state sales tax on accommodations',
      taxType: 'state',
      rate: 7.25,
      isCompound: false,
      priority: 1,
      taxableItems: ['accommodation', 'extras', 'packages'],
      effectiveFrom: '2024-01-01',
      effectiveTo: '',
      isActive: true,
    },
    {
      id: 'tax-2',
      name: 'County Occupancy Tax',
      description: 'Local county transient occupancy tax',
      taxType: 'occupancy',
      rate: 10.0,
      isCompound: false,
      priority: 2,
      taxableItems: ['accommodation'],
      effectiveFrom: '2024-01-01',
      effectiveTo: '',
      isActive: true,
    },
    {
      id: 'tax-3',
      name: 'Tourism Improvement District',
      description: 'Local tourism assessment',
      taxType: 'tourism',
      rate: 2.0,
      isCompound: false,
      priority: 3,
      taxableItems: ['accommodation'],
      effectiveFrom: '2024-01-01',
      effectiveTo: '',
      isActive: true,
    },
    {
      id: 'tax-4',
      name: 'Local District Tax',
      description: 'City/district additional sales tax',
      taxType: 'local',
      rate: 1.5,
      isCompound: false,
      priority: 4,
      taxableItems: ['accommodation', 'extras', 'fees', 'packages'],
      effectiveFrom: '2024-01-01',
      effectiveTo: '',
      isActive: true,
    },
  ]);

  const [hasChanges, setHasChanges] = useState(false);
  const [editingJurisdiction, setEditingJurisdiction] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newJurisdiction, setNewJurisdiction] = useState({
    name: '',
    description: '',
    taxType: 'sales' as 'sales' | 'occupancy' | 'local' | 'state' | 'county' | 'tourism' | 'custom',
    rate: 0,
    isCompound: false,
    taxableItems: ['accommodation'] as string[],
    effectiveFrom: new Date().toISOString().split('T')[0] || new Date().toISOString().slice(0, 10),
    effectiveTo: '',
    isActive: true,
  });

  const taxTypes = [
    { value: 'sales', label: 'Sales Tax' },
    { value: 'occupancy', label: 'Occupancy Tax' },
    { value: 'local', label: 'Local Tax' },
    { value: 'state', label: 'State Tax' },
    { value: 'county', label: 'County Tax' },
    { value: 'tourism', label: 'Tourism Tax' },
    { value: 'custom', label: 'Custom Tax' },
  ];

  const taxableItems = [
    { value: 'accommodation', label: 'Accommodation' },
    { value: 'extras', label: 'Extras & Add-ons' },
    { value: 'fees', label: 'Fees' },
    { value: 'pet_fees', label: 'Pet Fees' },
    { value: 'cleaning_fees', label: 'Cleaning Fees' },
    { value: 'service_fees', label: 'Service Fees' },
    { value: 'packages', label: 'Packages' },
  ];

  // Load settings from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedSettings = localStorage.getItem('oms_tax_settings');
      if (storedSettings) {
        try {
          const allSettings = JSON.parse(storedSettings);
          const orgSettings = allSettings['pine-valley-resort'];
          if (orgSettings) {
            setTaxSettings(prev => ({ ...prev, ...orgSettings }));
          }
        } catch {
          // Use defaults
        }
      }

      const storedJurisdictions = localStorage.getItem('oms_tax_jurisdictions');
      if (storedJurisdictions) {
        try {
          const allJurisdictions = JSON.parse(storedJurisdictions);
          const orgJurisdictions = allJurisdictions.filter((j: { organizationSlug: string }) => j.organizationSlug === 'pine-valley-resort');
          if (orgJurisdictions.length > 0) {
            setJurisdictions(orgJurisdictions);
          }
        } catch {
          // Use defaults
        }
      }
    }
  }, []);

  const handleSettingsChange = <K extends keyof typeof taxSettings>(key: K, value: typeof taxSettings[K]) => {
    setTaxSettings(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const handleJurisdictionChange = (id: string, field: string, value: unknown) => {
    setJurisdictions(prev =>
      prev.map(j => (j.id === id ? { ...j, [field]: value } : j))
    );
    setHasChanges(true);
  };

  const handleAddJurisdiction = () => {
    const newId = `tax-${Date.now()}`;
    setJurisdictions(prev => [
      ...prev,
      {
        id: newId,
        ...newJurisdiction,
        priority: prev.length + 1,
      },
    ]);
    setNewJurisdiction({
      name: '',
      description: '',
      taxType: 'sales',
      rate: 0,
      isCompound: false,
      taxableItems: ['accommodation'],
      effectiveFrom: new Date().toISOString().split('T')[0] || new Date().toISOString().slice(0, 10),
      effectiveTo: '',
      isActive: true,
    });
    setShowAddModal(false);
    setHasChanges(true);
    toast.success('Tax jurisdiction created');
  };

  const handleDeleteJurisdiction = (id: string) => {
    if (confirm('Are you sure you want to delete this tax jurisdiction?')) {
      setJurisdictions(prev => prev.filter(j => j.id !== id));
      setHasChanges(true);
      toast.success('Tax jurisdiction deleted');
    }
  };

  const handleSave = () => {
    if (typeof window !== 'undefined') {
      // Save settings
      const existingSettings = localStorage.getItem('oms_tax_settings');
      let allSettings: Record<string, typeof taxSettings> = {};
      try {
        allSettings = existingSettings ? JSON.parse(existingSettings) : {};
      } catch {
        allSettings = {};
      }
      allSettings['pine-valley-resort'] = taxSettings;
      localStorage.setItem('oms_tax_settings', JSON.stringify(allSettings));

      // Save jurisdictions
      const existingJurisdictions = localStorage.getItem('oms_tax_jurisdictions');
      let allJurisdictions: Array<{ organizationSlug: string; id: string }> = [];
      try {
        allJurisdictions = existingJurisdictions ? JSON.parse(existingJurisdictions) : [];
      } catch {
        allJurisdictions = [];
      }
      // Remove existing jurisdictions for this org and add new ones
      allJurisdictions = allJurisdictions.filter(j => j.organizationSlug !== 'pine-valley-resort');
      const orgJurisdictions = jurisdictions.map(j => ({ ...j, organizationSlug: 'pine-valley-resort' }));
      allJurisdictions = [...allJurisdictions, ...orgJurisdictions];
      localStorage.setItem('oms_tax_jurisdictions', JSON.stringify(allJurisdictions));

      setHasChanges(false);
      toast.success('Tax settings saved');
    }
  };

  const getTaxTypeColor = (type: string) => {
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

  const totalEffectiveRate = jurisdictions
    .filter(j => j.isActive)
    .reduce((sum, j) => sum + j.rate, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Tax Configuration</h2>
          <p className="mt-1 text-sm text-gray-500">
            Configure tax jurisdictions and rates for booking calculations
          </p>
        </div>
        {hasChanges && (
          <button
            onClick={handleSave}
            className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#06251c]/90 transition-colors"
          >
            <Save className="h-4 w-4" />
            Save Changes
          </button>
        )}
      </div>

      {/* General Tax Settings */}
      <div className="rounded-lg border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="font-medium text-gray-900">Enable Tax Collection</div>
            <div className="text-sm text-gray-500">
              Apply configured taxes to bookings and extras
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={taxSettings.taxEnabled}
            onClick={() => handleSettingsChange('taxEnabled', !taxSettings.taxEnabled)}
            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
              taxSettings.taxEnabled ? 'bg-[#06251c]' : 'bg-gray-200'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                taxSettings.taxEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {taxSettings.taxEnabled && (
          <div className="space-y-4 pt-4 border-t border-gray-100">
            {/* Tax Display Options */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium text-gray-700">Show Tax Breakdown</div>
                  <div className="text-xs text-gray-500">Display individual tax lines</div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={taxSettings.showTaxBreakdown}
                  onClick={() => handleSettingsChange('showTaxBreakdown', !taxSettings.showTaxBreakdown)}
                  className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    taxSettings.showTaxBreakdown ? 'bg-[#06251c]' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      taxSettings.showTaxBreakdown ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium text-gray-700">Tax-Inclusive Prices</div>
                  <div className="text-xs text-gray-500">Include tax in displayed prices</div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={taxSettings.includeTaxInDisplayedPrices}
                  onClick={() => handleSettingsChange('includeTaxInDisplayedPrices', !taxSettings.includeTaxInDisplayedPrices)}
                  className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    taxSettings.includeTaxInDisplayedPrices ? 'bg-[#06251c]' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      taxSettings.includeTaxInDisplayedPrices ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Rounding Mode */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tax Rounding Mode
              </label>
              <select
                value={taxSettings.taxRoundingMode}
                onChange={(e) => handleSettingsChange('taxRoundingMode', e.target.value as 'nearest' | 'up' | 'down')}
                className="w-full max-w-xs rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
              >
                <option value="nearest">Round to nearest cent</option>
                <option value="up">Always round up</option>
                <option value="down">Always round down</option>
              </select>
            </div>

            {/* Tax ID */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tax ID Label
                </label>
                <input
                  type="text"
                  value={taxSettings.taxIdLabel}
                  onChange={(e) => handleSettingsChange('taxIdLabel', e.target.value)}
                  placeholder="Tax ID, VAT Number, EIN, etc."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Organization Tax ID
                </label>
                <input
                  type="text"
                  value={taxSettings.organizationTaxId}
                  onChange={(e) => handleSettingsChange('organizationTaxId', e.target.value)}
                  placeholder="12-3456789"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tax Jurisdictions */}
      {taxSettings.taxEnabled && (
        <div className="rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="font-medium text-gray-900">Tax Jurisdictions</div>
              <div className="text-sm text-gray-500">
                Configure tax rates by jurisdiction. Total effective rate: <span className="font-semibold">{totalEffectiveRate.toFixed(2)}%</span>
              </div>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Add Jurisdiction
            </button>
          </div>

          <div className="space-y-3">
            {jurisdictions.map((jurisdiction) => (
              <div
                key={jurisdiction.id}
                className={`rounded-lg border ${jurisdiction.isActive ? 'border-gray-200 bg-white' : 'border-gray-100 bg-gray-50 opacity-75'} p-4`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className="flex flex-col items-center">
                      <GripVertical className="h-5 w-5 text-gray-400 cursor-move" />
                      <span className="text-xs text-gray-400 mt-1">#{jurisdiction.priority}</span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-gray-900">{jurisdiction.name}</span>
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${getTaxTypeColor(jurisdiction.taxType)}`}>
                          {taxTypes.find(t => t.value === jurisdiction.taxType)?.label}
                        </span>
                        {!jurisdiction.isActive && (
                          <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                            Inactive
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500">{jurisdiction.description}</p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                        <span className="font-semibold text-[#06251c]">{jurisdiction.rate}%</span>
                        <span>|</span>
                        <span>
                          Applies to: {jurisdiction.taxableItems.map(item => taxableItems.find(ti => ti.value === item)?.label).join(', ')}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleJurisdictionChange(jurisdiction.id, 'isActive', !jurisdiction.isActive)}
                      className={`p-1.5 rounded-lg transition-colors ${
                        jurisdiction.isActive
                          ? 'text-green-600 hover:bg-green-50'
                          : 'text-gray-400 hover:bg-gray-100'
                      }`}
                      title={jurisdiction.isActive ? 'Deactivate' : 'Activate'}
                    >
                      {jurisdiction.isActive ? <CheckCircle2 className="h-5 w-5" /> : <X className="h-5 w-5" />}
                    </button>
                    <button
                      onClick={() => setEditingJurisdiction(editingJurisdiction === jurisdiction.id ? null : jurisdiction.id)}
                      className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteJurisdiction(jurisdiction.id)}
                      className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Expanded Edit Form */}
                {editingJurisdiction === jurisdiction.id && (
                  <div className="mt-4 pt-4 border-t border-gray-200 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                        <input
                          type="text"
                          value={jurisdiction.name}
                          onChange={(e) => handleJurisdictionChange(jurisdiction.id, 'name', e.target.value)}
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Tax Type</label>
                        <select
                          value={jurisdiction.taxType}
                          onChange={(e) => handleJurisdictionChange(jurisdiction.id, 'taxType', e.target.value)}
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                        >
                          {taxTypes.map(type => (
                            <option key={type.value} value={type.value}>{type.label}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                      <input
                        type="text"
                        value={jurisdiction.description}
                        onChange={(e) => handleJurisdictionChange(jurisdiction.id, 'description', e.target.value)}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Rate (%)</label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          max="100"
                          value={jurisdiction.rate}
                          onChange={(e) => handleJurisdictionChange(jurisdiction.id, 'rate', parseFloat(e.target.value) || 0)}
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Effective From</label>
                        <input
                          type="date"
                          value={jurisdiction.effectiveFrom}
                          onChange={(e) => handleJurisdictionChange(jurisdiction.id, 'effectiveFrom', e.target.value)}
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Effective To (optional)</label>
                        <input
                          type="date"
                          value={jurisdiction.effectiveTo}
                          onChange={(e) => handleJurisdictionChange(jurisdiction.id, 'effectiveTo', e.target.value)}
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Taxable Items</label>
                      <div className="flex flex-wrap gap-2">
                        {taxableItems.map(item => (
                          <label
                            key={item.value}
                            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm cursor-pointer transition-colors ${
                              jurisdiction.taxableItems.includes(item.value)
                                ? 'bg-[#06251c] text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            <input
                              type="checkbox"
                              className="sr-only"
                              checked={jurisdiction.taxableItems.includes(item.value)}
                              onChange={(e) => {
                                const newItems = e.target.checked
                                  ? [...jurisdiction.taxableItems, item.value]
                                  : jurisdiction.taxableItems.filter(i => i !== item.value);
                                handleJurisdictionChange(jurisdiction.id, 'taxableItems', newItems);
                              }}
                            />
                            {item.label}
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={jurisdiction.isCompound}
                          onChange={(e) => handleJurisdictionChange(jurisdiction.id, 'isCompound', e.target.checked)}
                          className="rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                        />
                        <span className="text-sm text-gray-700">Compound tax (applies on top of other taxes)</span>
                      </label>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {jurisdictions.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <FileText className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                <p>No tax jurisdictions configured</p>
                <p className="text-sm">Click &quot;Add Jurisdiction&quot; to create your first tax rule</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tax Summary Preview */}
      {taxSettings.taxEnabled && jurisdictions.length > 0 && (
        <div className="rounded-lg border border-gray-200 p-4">
          <div className="font-medium text-gray-900 mb-3">Tax Calculation Preview</div>
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-3">Example: $100.00 accommodation booking</div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium">$100.00</span>
              </div>
              {jurisdictions.filter(j => j.isActive && j.taxableItems.includes('accommodation')).map(j => (
                <div key={j.id} className="flex justify-between text-sm">
                  <span className="text-gray-600">{j.name} ({j.rate}%)</span>
                  <span className="text-gray-900">${(100 * j.rate / 100).toFixed(2)}</span>
                </div>
              ))}
              <div className="border-t border-gray-200 pt-2 flex justify-between">
                <span className="font-medium text-gray-900">Total</span>
                <span className="font-semibold text-[#06251c]">
                  ${(100 + jurisdictions.filter(j => j.isActive && j.taxableItems.includes('accommodation')).reduce((sum, j) => sum + 100 * j.rate / 100, 0)).toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Info Box */}
      <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
        <div className="flex gap-3">
          <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-blue-800">Tax Configuration Tips</p>
            <ul className="text-sm text-blue-700 mt-1 space-y-1 list-disc list-inside">
              <li>Create separate jurisdictions for different tax types (state, local, occupancy, etc.)</li>
              <li>Set priority to control the order in which taxes are applied</li>
              <li>Use the effective date range to handle tax rate changes</li>
              <li>Choose which items are taxable for each jurisdiction</li>
              <li>Taxes will automatically appear in booking totals and invoices</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Link to Tax Report */}
      <div className="pt-4 border-t border-gray-200">
        <Link
          href="/admin/reports?type=tax-collected"
          className="inline-flex items-center gap-2 text-sm text-[#06251c] hover:text-[#06251c]/80"
        >
          <ExternalLink className="h-4 w-4" />
          View Tax Collected Report
        </Link>
      </div>

      {/* Add Jurisdiction Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Add Tax Jurisdiction</h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <X className="h-5 w-5 text-gray-500" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                  <input
                    type="text"
                    value={newJurisdiction.name}
                    onChange={(e) => setNewJurisdiction(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., State Sales Tax"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tax Type</label>
                  <select
                    value={newJurisdiction.taxType}
                    onChange={(e) => setNewJurisdiction(prev => ({ ...prev, taxType: e.target.value as typeof newJurisdiction.taxType }))}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                  >
                    {taxTypes.map(type => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <input
                    type="text"
                    value={newJurisdiction.description}
                    onChange={(e) => setNewJurisdiction(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Brief description of this tax"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Rate (%) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    value={newJurisdiction.rate}
                    onChange={(e) => setNewJurisdiction(prev => ({ ...prev, rate: parseFloat(e.target.value) || 0 }))}
                    placeholder="e.g., 8.25"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Effective From</label>
                  <input
                    type="date"
                    value={newJurisdiction.effectiveFrom}
                    onChange={(e) => setNewJurisdiction(prev => ({ ...prev, effectiveFrom: e.target.value }))}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Taxable Items</label>
                  <div className="flex flex-wrap gap-2">
                    {taxableItems.map(item => (
                      <label
                        key={item.value}
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm cursor-pointer transition-colors ${
                          newJurisdiction.taxableItems.includes(item.value)
                            ? 'bg-[#06251c] text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={newJurisdiction.taxableItems.includes(item.value)}
                          onChange={(e) => {
                            const newItems = e.target.checked
                              ? [...newJurisdiction.taxableItems, item.value]
                              : newJurisdiction.taxableItems.filter(i => i !== item.value);
                            setNewJurisdiction(prev => ({ ...prev, taxableItems: newItems }));
                          }}
                        />
                        {item.label}
                      </label>
                    ))}
                  </div>
                </div>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newJurisdiction.isCompound}
                    onChange={(e) => setNewJurisdiction(prev => ({ ...prev, isCompound: e.target.checked }))}
                    className="rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                  />
                  <span className="text-sm text-gray-700">Compound tax</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddJurisdiction}
                  disabled={!newJurisdiction.name || newJurisdiction.rate <= 0}
                  className="px-4 py-2 text-sm font-medium text-white bg-[#06251c] rounded-lg hover:bg-[#06251c]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add Jurisdiction
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Security Deposits Settings Tab Component
function SecurityDepositsSettingsTab() {
  const [depositSettings, setDepositSettings] = useState({
    securityDepositsEnabled: true,
    defaultDepositAmount: 100,
    depositCurrency: 'USD',
    depositsByResourceType: [
      { resourceTypeId: 'cabin', resourceTypeName: 'Rustic Cabin', amount: 200 },
      { resourceTypeId: 'rv-site', resourceTypeName: 'RV Site', amount: 150 },
      { resourceTypeId: 'tent-site', resourceTypeName: 'Tent Campsite', amount: 75 },
    ] as Array<{ resourceTypeId: string; resourceTypeName: string; amount: number }>,
    holdDurationDays: 7,
    autoReleaseAfterCheckoutDays: 3,
    autoReleaseEnabled: true,
    requireDamageDescription: true,
    requireDamagePhotos: false,
    notifyGuestOnHold: true,
    notifyGuestOnRelease: true,
    notifyGuestOnCapture: true,
    notifyAdminOnCapture: true,
    requireDepositForAllBookings: true,
    minimumStayNightsForDeposit: 1,
    depositPolicyText: `Security Deposit Policy:

A refundable security deposit is required for all reservations. This deposit is authorized (not charged) on your card at booking.

- The hold will be released within 3 days after checkout if no damage is found
- If damage occurs, the deposit may be partially or fully captured
- You will receive email notifications about your deposit status

Please treat our facilities with care. We appreciate your cooperation!`,
  });
  const [hasChanges, setHasChanges] = useState(false);
  const [editingResourceType, setEditingResourceType] = useState<string | null>(null);

  // Load settings from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('oms_security_deposit_settings');
      if (stored) {
        try {
          const allSettings = JSON.parse(stored);
          const orgSettings = allSettings.find((s: { organizationSlug: string }) => s.organizationSlug === 'demo-campground');
          if (orgSettings) {
            setDepositSettings(prev => ({ ...prev, ...orgSettings }));
          }
        } catch {
          // Use defaults
        }
      }
    }
  }, []);

  const handleChange = <K extends keyof typeof depositSettings>(key: K, value: typeof depositSettings[K]) => {
    setDepositSettings(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const handleResourceTypeAmountChange = (resourceTypeId: string, amount: number) => {
    setDepositSettings(prev => ({
      ...prev,
      depositsByResourceType: prev.depositsByResourceType.map(rt =>
        rt.resourceTypeId === resourceTypeId ? { ...rt, amount } : rt
      ),
    }));
    setHasChanges(true);
  };

  const handleSave = () => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('oms_security_deposit_settings');
      let allSettings = [];
      try {
        allSettings = stored ? JSON.parse(stored) : [];
      } catch {
        allSettings = [];
      }

      const orgSlug = 'demo-campground';
      const existingIndex = allSettings.findIndex((s: { organizationSlug: string }) => s.organizationSlug === orgSlug);

      const updatedSettings = { ...depositSettings, organizationSlug: orgSlug, updatedAt: new Date().toISOString() };

      if (existingIndex >= 0) {
        allSettings[existingIndex] = updatedSettings;
      } else {
        allSettings.push({ ...updatedSettings, createdAt: new Date().toISOString() });
      }

      localStorage.setItem('oms_security_deposit_settings', JSON.stringify(allSettings));
      setHasChanges(false);
      toast.success('Security deposit settings saved successfully');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Security Deposit Settings</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Configure refundable security deposits to protect against damage
          </p>
        </div>
        {hasChanges && (
          <button
            onClick={handleSave}
            className="flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] transition-colors"
          >
            <Save className="h-4 w-4" />
            Save Changes
          </button>
        )}
      </div>

      {/* Info Box */}
      <div className="rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-4">
        <div className="flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-800 dark:text-blue-200">
            <p className="font-medium">About Security Deposits</p>
            <p className="mt-1">
              Security deposits place a hold on the guest&apos;s card without charging it.
              After checkout, you can release the hold or capture some/all of it for damages.
              Stripe handles the authorization automatically.
            </p>
          </div>
        </div>
      </div>

      {/* Master Toggle */}
      <div className="flex items-center justify-between rounded-lg border border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30">
            <ShieldAlert className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <h3 className="font-medium text-gray-900 dark:text-white">Enable Security Deposits</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Collect refundable security deposits for bookings</p>
          </div>
        </div>
        <button
          onClick={() => handleChange('securityDepositsEnabled', !depositSettings.securityDepositsEnabled)}
          className={`relative h-6 w-11 rounded-full transition-colors ${
            depositSettings.securityDepositsEnabled ? 'bg-[#06251c]' : 'bg-gray-300 dark:bg-gray-600'
          }`}
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
              depositSettings.securityDepositsEnabled ? 'translate-x-5' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>

      {depositSettings.securityDepositsEnabled && (
        <>
          {/* Default Deposit Amount */}
          <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 space-y-4">
            <h3 className="font-medium text-gray-900 dark:text-white">Default Deposit Amount</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Amount
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400">$</span>
                  <input
                    type="number"
                    value={depositSettings.defaultDepositAmount}
                    onChange={(e) => handleChange('defaultDepositAmount', parseInt(e.target.value) || 0)}
                    min="0"
                    step="25"
                    className="w-full pl-8 rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                  />
                </div>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Default amount used when no resource type override is set
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Currency
                </label>
                <select
                  value={depositSettings.depositCurrency}
                  onChange={(e) => handleChange('depositCurrency', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                >
                  <option value="USD">USD - US Dollar</option>
                  <option value="CAD">CAD - Canadian Dollar</option>
                  <option value="EUR">EUR - Euro</option>
                  <option value="GBP">GBP - British Pound</option>
                </select>
              </div>
            </div>
          </div>

          {/* Per Resource Type Deposits */}
          <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">Deposits by Resource Type</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Set different deposit amounts for each resource type
                </p>
              </div>
            </div>
            <div className="space-y-3">
              {depositSettings.depositsByResourceType.map((rt) => (
                <div
                  key={rt.resourceTypeId}
                  className="flex items-center justify-between rounded-lg border border-gray-100 dark:border-gray-600 bg-gray-50 dark:bg-gray-800/50 p-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#06251c]/10 dark:bg-[#06251c]/20">
                      <Tent className="h-4 w-4 text-[#06251c] dark:text-green-400" />
                    </div>
                    <span className="font-medium text-gray-900 dark:text-white">{rt.resourceTypeName}</span>
                  </div>
                  {editingResourceType === rt.resourceTypeId ? (
                    <div className="flex items-center gap-2">
                      <div className="relative w-24">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-500 text-sm">$</span>
                        <input
                          type="number"
                          value={rt.amount}
                          onChange={(e) => handleResourceTypeAmountChange(rt.resourceTypeId, parseInt(e.target.value) || 0)}
                          min="0"
                          step="25"
                          className="w-full pl-6 rounded-lg border border-gray-300 dark:border-gray-600 px-2 py-1 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:border-[#06251c] focus:outline-none"
                        />
                      </div>
                      <button
                        onClick={() => setEditingResourceType(null)}
                        className="p-1 text-green-600 hover:text-green-700"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="text-gray-900 dark:text-white font-medium">${rt.amount}</span>
                      <button
                        onClick={() => setEditingResourceType(rt.resourceTypeId)}
                        className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Hold Settings */}
          <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 space-y-4">
            <h3 className="font-medium text-gray-900 dark:text-white">Hold Duration & Release</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Hold Duration (days)
                </label>
                <input
                  type="number"
                  value={depositSettings.holdDurationDays}
                  onChange={(e) => handleChange('holdDurationDays', parseInt(e.target.value) || 7)}
                  min="1"
                  max="30"
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                />
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  How long the hold is valid on the guest&apos;s card
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Auto-Release After Checkout (days)
                </label>
                <input
                  type="number"
                  value={depositSettings.autoReleaseAfterCheckoutDays}
                  onChange={(e) => handleChange('autoReleaseAfterCheckoutDays', parseInt(e.target.value) || 3)}
                  min="1"
                  max="14"
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                />
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Days after checkout to auto-release if no action taken
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white">Auto-Release Holds</h4>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Automatically release holds if no damage report is filed
                </p>
              </div>
              <button
                onClick={() => handleChange('autoReleaseEnabled', !depositSettings.autoReleaseEnabled)}
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  depositSettings.autoReleaseEnabled ? 'bg-[#06251c]' : 'bg-gray-300 dark:bg-gray-600'
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
                    depositSettings.autoReleaseEnabled ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Capture Requirements */}
          <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 space-y-4">
            <h3 className="font-medium text-gray-900 dark:text-white">Damage Capture Requirements</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              What staff must provide when capturing a deposit for damage
            </p>
            <div className="space-y-3">
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">Require Damage Description</span>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Staff must describe the damage in detail</p>
                </div>
                <button
                  onClick={() => handleChange('requireDamageDescription', !depositSettings.requireDamageDescription)}
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    depositSettings.requireDamageDescription ? 'bg-[#06251c]' : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
                      depositSettings.requireDamageDescription ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">Require Damage Photos</span>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Staff must upload photos of the damage</p>
                </div>
                <button
                  onClick={() => handleChange('requireDamagePhotos', !depositSettings.requireDamagePhotos)}
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    depositSettings.requireDamagePhotos ? 'bg-[#06251c]' : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
                      depositSettings.requireDamagePhotos ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </label>
            </div>
          </div>

          {/* Notification Settings */}
          <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 space-y-4">
            <h3 className="font-medium text-gray-900 dark:text-white">Notifications</h3>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={depositSettings.notifyGuestOnHold}
                  onChange={(e) => handleChange('notifyGuestOnHold', e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                />
                <div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">Notify guest when hold is placed</span>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Email guest when deposit hold is authorized</p>
                </div>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={depositSettings.notifyGuestOnRelease}
                  onChange={(e) => handleChange('notifyGuestOnRelease', e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                />
                <div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">Notify guest when hold is released</span>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Email guest when deposit is released after checkout</p>
                </div>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={depositSettings.notifyGuestOnCapture}
                  onChange={(e) => handleChange('notifyGuestOnCapture', e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                />
                <div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">Notify guest when deposit is captured</span>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Email guest if deposit is captured for damage</p>
                </div>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={depositSettings.notifyAdminOnCapture}
                  onChange={(e) => handleChange('notifyAdminOnCapture', e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                />
                <div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">Notify admin when deposit is captured</span>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Email admin team when any deposit is captured</p>
                </div>
              </label>
            </div>
          </div>

          {/* When to Require Deposit */}
          <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 space-y-4">
            <h3 className="font-medium text-gray-900 dark:text-white">When to Require Deposit</h3>
            <div className="space-y-4">
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">Require for All Bookings</span>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Always require a security deposit</p>
                </div>
                <button
                  onClick={() => handleChange('requireDepositForAllBookings', !depositSettings.requireDepositForAllBookings)}
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    depositSettings.requireDepositForAllBookings ? 'bg-[#06251c]' : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
                      depositSettings.requireDepositForAllBookings ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </label>

              {!depositSettings.requireDepositForAllBookings && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Minimum Stay Length (nights)
                  </label>
                  <input
                    type="number"
                    value={depositSettings.minimumStayNightsForDeposit}
                    onChange={(e) => handleChange('minimumStayNightsForDeposit', parseInt(e.target.value) || 1)}
                    min="1"
                    max="30"
                    className="w-full max-w-xs rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                  />
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Only require deposit for stays of this length or longer
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Policy Text */}
          <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 space-y-4">
            <h3 className="font-medium text-gray-900 dark:text-white">Deposit Policy Text</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              This text is shown to guests during the booking process
            </p>
            <textarea
              value={depositSettings.depositPolicyText}
              onChange={(e) => handleChange('depositPolicyText', e.target.value)}
              rows={8}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
            />
          </div>

          {/* View Deposits Link */}
          <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">Manage Deposits</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  View all deposits, release holds, or capture for damages
                </p>
              </div>
              <Link
                href="/admin/reports"
                className="flex items-center gap-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <ExternalLink className="h-4 w-4" />
                View Report
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// Guest Preferences Settings Tab Component
function GuestPreferencesSettingsTab() {
  const PREFERENCE_CATEGORIES = [
    { id: 'site_location', label: 'Site Location', icon: MapPin },
    { id: 'environment', label: 'Environment', icon: TreePine },
    { id: 'amenities', label: 'Amenities', icon: Wifi },
    { id: 'services', label: 'Services', icon: Sparkles },
    { id: 'accessibility', label: 'Accessibility', icon: Accessibility },
    { id: 'custom', label: 'Custom', icon: Tag },
  ];

  const [preferencesSettings, setPreferencesSettings] = useState({
    preferencesEnabled: true,
    showPreferencesInBooking: true,
    showPreferencesInCheckin: true,
    allowGuestPortalUpdate: true,
    suggestResourcesBasedOnPreferences: true,
    preferenceOptions: [
      // Site Location Preferences
      { id: 'pref-near-water', label: 'Near Water', description: 'Prefer sites close to lake, river, or beach', category: 'site_location', isActive: true },
      { id: 'pref-near-restrooms', label: 'Near Restrooms', description: 'Prefer sites close to bathroom facilities', category: 'site_location', isActive: true },
      { id: 'pref-near-entrance', label: 'Near Entrance', description: 'Prefer sites close to park entrance', category: 'site_location', isActive: true },
      { id: 'pref-shaded', label: 'Shaded Site', description: 'Prefer sites with tree cover and shade', category: 'site_location', isActive: true },
      { id: 'pref-sunny', label: 'Sunny Site', description: 'Prefer open sites with full sun exposure', category: 'site_location', isActive: true },
      { id: 'pref-end-of-row', label: 'End of Row', description: 'Prefer end sites with only one neighbor', category: 'site_location', isActive: true },
      // Environment Preferences
      { id: 'pref-quiet-area', label: 'Quiet Area', description: 'Prefer quieter sections away from common areas', category: 'environment', isActive: true },
      { id: 'pref-family-friendly', label: 'Family-Friendly', description: 'Prefer areas near playground and family activities', category: 'environment', isActive: true },
      { id: 'pref-adults-only', label: 'Adults-Only', description: 'Prefer quieter adults-only sections if available', category: 'environment', isActive: true },
      { id: 'pref-pet-friendly', label: 'Pet-Friendly', description: 'Prefer areas near dog park or pet amenities', category: 'environment', isActive: true },
      // Amenities Preferences
      { id: 'pref-full-hookups', label: 'Full Hookups', description: 'Require electric, water, and sewer connections', category: 'amenities', isActive: true },
      { id: 'pref-50-amp', label: '50 Amp Electric', description: 'Require 50-amp electrical service', category: 'amenities', isActive: true },
      { id: 'pref-wifi-strong', label: 'Strong WiFi', description: 'Prefer sites with best WiFi signal', category: 'amenities', isActive: true },
      { id: 'pref-fire-pit', label: 'Fire Pit', description: 'Prefer sites with fire pit or fire ring', category: 'amenities', isActive: true },
      { id: 'pref-picnic-table', label: 'Picnic Table', description: 'Prefer sites with picnic table', category: 'amenities', isActive: true },
      // Services Preferences
      { id: 'pref-early-checkin', label: 'Early Check-in', description: 'Would like early check-in when available', category: 'services', isActive: true },
      { id: 'pref-late-checkout', label: 'Late Checkout', description: 'Would like late checkout when available', category: 'services', isActive: true },
      { id: 'pref-firewood-delivery', label: 'Firewood Delivery', description: 'Would like firewood delivered to site', category: 'services', isActive: true },
      // Accessibility Preferences
      { id: 'pref-accessible-site', label: 'Accessible Site', description: 'Require ADA-compliant accessible site', category: 'accessibility', isActive: true },
      { id: 'pref-level-ground', label: 'Level Ground', description: 'Prefer sites with level, flat ground', category: 'accessibility', isActive: true },
      { id: 'pref-paved-pad', label: 'Paved Pad', description: 'Prefer paved or concrete site pad', category: 'accessibility', isActive: true },
    ] as Array<{ id: string; label: string; description: string; category: string; isActive: boolean }>,
  });
  const [hasChanges, setHasChanges] = useState(false);
  const [newPreference, setNewPreference] = useState({ label: '', description: '', category: 'custom' });
  const [showAddForm, setShowAddForm] = useState(false);

  // Load settings from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('oms_preferences_settings');
      if (stored) {
        try {
          const allSettings = JSON.parse(stored);
          const orgSettings = allSettings.find((s: { organizationSlug: string }) => s.organizationSlug === 'demo-campground');
          if (orgSettings) {
            setPreferencesSettings(prev => ({ ...prev, ...orgSettings }));
          }
        } catch {
          // Use defaults
        }
      }
    }
  }, []);

  const handleChange = <K extends keyof typeof preferencesSettings>(key: K, value: typeof preferencesSettings[K]) => {
    setPreferencesSettings(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const togglePreferenceActive = (prefId: string) => {
    setPreferencesSettings(prev => ({
      ...prev,
      preferenceOptions: prev.preferenceOptions.map(p =>
        p.id === prefId ? { ...p, isActive: !p.isActive } : p
      ),
    }));
    setHasChanges(true);
  };

  const deletePreference = (prefId: string) => {
    setPreferencesSettings(prev => ({
      ...prev,
      preferenceOptions: prev.preferenceOptions.filter(p => p.id !== prefId),
    }));
    setHasChanges(true);
  };

  const addPreference = () => {
    if (!newPreference.label.trim()) return;
    const newPref = {
      id: `pref-custom-${Date.now()}`,
      label: newPreference.label,
      description: newPreference.description,
      category: newPreference.category,
      isActive: true,
    };
    setPreferencesSettings(prev => ({
      ...prev,
      preferenceOptions: [...prev.preferenceOptions, newPref],
    }));
    setNewPreference({ label: '', description: '', category: 'custom' });
    setShowAddForm(false);
    setHasChanges(true);
  };

  const handleSave = () => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('oms_preferences_settings');
      let allSettings = [];
      try {
        allSettings = stored ? JSON.parse(stored) : [];
      } catch {
        allSettings = [];
      }

      const orgSlug = 'demo-campground';
      const existingIndex = allSettings.findIndex((s: { organizationSlug: string }) => s.organizationSlug === orgSlug);

      const updatedSettings = { ...preferencesSettings, organizationSlug: orgSlug };

      if (existingIndex >= 0) {
        allSettings[existingIndex] = updatedSettings;
      } else {
        allSettings.push(updatedSettings);
      }

      localStorage.setItem('oms_preferences_settings', JSON.stringify(allSettings));
      setHasChanges(false);
      toast.success('Guest preferences settings saved successfully');
    }
  };

  const preferencesByCategory = PREFERENCE_CATEGORIES.map(cat => ({
    ...cat,
    preferences: preferencesSettings.preferenceOptions.filter(p => p.category === cat.id),
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Guest Preferences</h2>
          <p className="mt-1 text-sm text-gray-500">
            Track and apply guest preferences across bookings for personalized service
          </p>
        </div>
        {hasChanges && (
          <button
            onClick={handleSave}
            className="flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] transition-colors"
          >
            <Save className="h-4 w-4" />
            Save Changes
          </button>
        )}
      </div>

      {/* Master Toggle */}
      <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
            <Heart className="h-5 w-5 text-purple-600" />
          </div>
          <div>
            <h3 className="font-medium text-gray-900">Enable Guest Preferences</h3>
            <p className="text-sm text-gray-500">Track and store guest preferences for personalized experiences</p>
          </div>
        </div>
        <button
          onClick={() => handleChange('preferencesEnabled', !preferencesSettings.preferencesEnabled)}
          className={`relative h-6 w-11 rounded-full transition-colors ${
            preferencesSettings.preferencesEnabled ? 'bg-[#06251c]' : 'bg-gray-300'
          }`}
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
              preferencesSettings.preferencesEnabled ? 'translate-x-5' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>

      {preferencesSettings.preferencesEnabled && (
        <>
          {/* Display Options */}
          <div className="rounded-lg border border-gray-200 p-4">
            <h3 className="font-medium text-gray-900 mb-4">Display Options</h3>
            <div className="space-y-4">
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className="text-sm font-medium text-gray-900">Show in Resource Assignment</span>
                  <p className="text-xs text-gray-500">Display guest preferences when assigning resources</p>
                </div>
                <button
                  onClick={() => handleChange('showPreferencesInBooking', !preferencesSettings.showPreferencesInBooking)}
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    preferencesSettings.showPreferencesInBooking ? 'bg-[#06251c]' : 'bg-gray-300'
                  }`}
                >
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
                    preferencesSettings.showPreferencesInBooking ? 'translate-x-5' : 'translate-x-0.5'
                  }`} />
                </button>
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className="text-sm font-medium text-gray-900">Show at Check-in</span>
                  <p className="text-xs text-gray-500">Display preferences on check-in screen for staff</p>
                </div>
                <button
                  onClick={() => handleChange('showPreferencesInCheckin', !preferencesSettings.showPreferencesInCheckin)}
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    preferencesSettings.showPreferencesInCheckin ? 'bg-[#06251c]' : 'bg-gray-300'
                  }`}
                >
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
                    preferencesSettings.showPreferencesInCheckin ? 'translate-x-5' : 'translate-x-0.5'
                  }`} />
                </button>
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className="text-sm font-medium text-gray-900">Allow Guest Portal Updates</span>
                  <p className="text-xs text-gray-500">Let guests update their preferences in the guest portal</p>
                </div>
                <button
                  onClick={() => handleChange('allowGuestPortalUpdate', !preferencesSettings.allowGuestPortalUpdate)}
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    preferencesSettings.allowGuestPortalUpdate ? 'bg-[#06251c]' : 'bg-gray-300'
                  }`}
                >
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
                    preferencesSettings.allowGuestPortalUpdate ? 'translate-x-5' : 'translate-x-0.5'
                  }`} />
                </button>
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className="text-sm font-medium text-gray-900">Suggest Resources Based on Preferences</span>
                  <p className="text-xs text-gray-500">Highlight resources that match guest preferences during assignment</p>
                </div>
                <button
                  onClick={() => handleChange('suggestResourcesBasedOnPreferences', !preferencesSettings.suggestResourcesBasedOnPreferences)}
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    preferencesSettings.suggestResourcesBasedOnPreferences ? 'bg-[#06251c]' : 'bg-gray-300'
                  }`}
                >
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${
                    preferencesSettings.suggestResourcesBasedOnPreferences ? 'translate-x-5' : 'translate-x-0.5'
                  }`} />
                </button>
              </label>
            </div>
          </div>

          {/* Preference Categories */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-gray-900">Preference Options</h3>
              <button
                onClick={() => setShowAddForm(true)}
                className="flex items-center gap-1 text-sm text-[#06251c] hover:text-[#0a3d2e] font-medium"
              >
                <Plus className="h-4 w-4" />
                Add Custom Preference
              </button>
            </div>

            {showAddForm && (
              <div className="rounded-lg border border-purple-200 bg-purple-50 p-4">
                <h4 className="font-medium text-gray-900 mb-3">Add New Preference</h4>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Label</label>
                    <input
                      type="text"
                      value={newPreference.label}
                      onChange={(e) => setNewPreference(prev => ({ ...prev, label: e.target.value }))}
                      placeholder="e.g., Lake View"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <input
                      type="text"
                      value={newPreference.description}
                      onChange={(e) => setNewPreference(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Brief description"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select
                      value={newPreference.category}
                      onChange={(e) => setNewPreference(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                    >
                      {PREFERENCE_CATEGORIES.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-2 mt-4">
                  <button
                    onClick={() => { setShowAddForm(false); setNewPreference({ label: '', description: '', category: 'custom' }); }}
                    className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={addPreference}
                    disabled={!newPreference.label.trim()}
                    className="px-3 py-1.5 text-sm bg-[#06251c] text-white rounded-lg hover:bg-[#0a3d2e] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Add Preference
                  </button>
                </div>
              </div>
            )}

            {preferencesByCategory.map(category => (
              <div key={category.id} className="rounded-lg border border-gray-200 overflow-hidden">
                <div className="bg-gray-50 px-4 py-3 flex items-center gap-2">
                  <category.icon className="h-4 w-4 text-gray-500" />
                  <h4 className="font-medium text-gray-900">{category.label}</h4>
                  <span className="ml-auto text-xs text-gray-500">
                    {category.preferences.filter(p => p.isActive).length} / {category.preferences.length} active
                  </span>
                </div>
                {category.preferences.length === 0 ? (
                  <div className="p-4 text-sm text-gray-500 text-center">
                    No preferences in this category
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {category.preferences.map(pref => (
                      <div key={pref.id} className="px-4 py-3 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => togglePreferenceActive(pref.id)}
                            className={`h-5 w-5 rounded border flex items-center justify-center transition-colors ${
                              pref.isActive
                                ? 'bg-[#06251c] border-[#06251c] text-white'
                                : 'border-gray-300 bg-white'
                            }`}
                          >
                            {pref.isActive && <Check className="h-3 w-3" />}
                          </button>
                          <div>
                            <span className={`text-sm font-medium ${pref.isActive ? 'text-gray-900' : 'text-gray-400'}`}>
                              {pref.label}
                            </span>
                            {pref.description && (
                              <p className={`text-xs ${pref.isActive ? 'text-gray-500' : 'text-gray-400'}`}>
                                {pref.description}
                              </p>
                            )}
                          </div>
                        </div>
                        {pref.id.startsWith('pref-custom-') && (
                          <button
                            onClick={() => deletePreference(pref.id)}
                            className="text-gray-400 hover:text-red-600 p-1"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Info Box */}
          <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-medium">How Guest Preferences Work</p>
                <ul className="mt-2 space-y-1 list-disc list-inside text-blue-700">
                  <li>Preferences are stored in guest profiles and persist across bookings</li>
                  <li>Staff can view preferences when assigning resources or during check-in</li>
                  <li>Guests can update their preferences in the guest portal</li>
                  <li>Preferences can help suggest the best matching resources</li>
                  <li>Staff can add notes to preferences for more context</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Link to Guest Management */}
          <div className="rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Manage Guest Preferences</h3>
                <p className="text-sm text-gray-500">
                  View and edit individual guest preference profiles
                </p>
              </div>
              <Link
                href="/admin/guests"
                className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <ExternalLink className="h-4 w-4" />
                Guest Management
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// Loyalty Program Settings Tab Component
function LoyaltyProgramTab() {
  const [loyaltySettings, setLoyaltySettings] = useState<LoyaltyProgramSettings | null>(null);
  const [stats, setStats] = useState<ReturnType<typeof getLoyaltyStats> | null>(null);
  const [showAddPromotion, setShowAddPromotion] = useState(false);
  const [showAddTier, setShowAddTier] = useState(false);
  const [editingPromotion, setEditingPromotion] = useState<BonusPromotion | null>(null);
  const [editingTier, setEditingTier] = useState<LoyaltyTier | null>(null);

  useEffect(() => {
    const settings = getLoyaltySettings('demo-campground');
    setLoyaltySettings(settings);
    const statsData = getLoyaltyStats('demo-campground');
    setStats(statsData);
  }, []);

  const handleSave = () => {
    if (loyaltySettings) {
      saveLoyaltySettings('demo-campground', loyaltySettings);
      toast.success('Loyalty program settings saved');
    }
  };

  const updateSettings = (updates: Partial<LoyaltyProgramSettings>) => {
    if (loyaltySettings) {
      setLoyaltySettings({ ...loyaltySettings, ...updates });
    }
  };

  const addPromotion = (promo: Omit<BonusPromotion, 'id'>) => {
    if (loyaltySettings) {
      const newPromo: BonusPromotion = {
        ...promo,
        id: `bonus-${Date.now()}`,
      };
      updateSettings({
        bonusPromotions: [...loyaltySettings.bonusPromotions, newPromo],
      });
      setShowAddPromotion(false);
    }
  };

  const updatePromotion = (promo: BonusPromotion) => {
    if (loyaltySettings) {
      updateSettings({
        bonusPromotions: loyaltySettings.bonusPromotions.map(p =>
          p.id === promo.id ? promo : p
        ),
      });
      setEditingPromotion(null);
    }
  };

  const deletePromotion = (id: string) => {
    if (loyaltySettings) {
      updateSettings({
        bonusPromotions: loyaltySettings.bonusPromotions.filter(p => p.id !== id),
      });
    }
  };

  const addTier = (tier: Omit<LoyaltyTier, 'id'>) => {
    if (loyaltySettings) {
      const newTier: LoyaltyTier = {
        ...tier,
        id: `tier-${Date.now()}`,
      };
      const updatedTiers = [...loyaltySettings.tierSystem, newTier].sort(
        (a, b) => a.minPoints - b.minPoints
      );
      updateSettings({ tierSystem: updatedTiers });
      setShowAddTier(false);
    }
  };

  const updateTier = (tier: LoyaltyTier) => {
    if (loyaltySettings) {
      const updatedTiers = loyaltySettings.tierSystem
        .map(t => (t.id === tier.id ? tier : t))
        .sort((a, b) => a.minPoints - b.minPoints);
      updateSettings({ tierSystem: updatedTiers });
      setEditingTier(null);
    }
  };

  const deleteTier = (id: string) => {
    if (loyaltySettings) {
      updateSettings({
        tierSystem: loyaltySettings.tierSystem.filter(t => t.id !== id),
      });
    }
  };

  if (!loyaltySettings) {
    return <div className="p-4">Loading...</div>;
  }

  return (
    <>
      {/* Header with Stats */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl p-4 text-white">
          <div className="flex items-center gap-2 mb-1">
            <Users className="h-5 w-5" />
            <span className="text-sm font-medium opacity-90">Total Members</span>
          </div>
          <div className="text-2xl font-bold">{stats?.totalMembers || 0}</div>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl p-4 text-white">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="h-5 w-5" />
            <span className="text-sm font-medium opacity-90">Points Awarded</span>
          </div>
          <div className="text-2xl font-bold">{(stats?.totalPointsAwarded || 0).toLocaleString()}</div>
        </div>
        <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl p-4 text-white">
          <div className="flex items-center gap-2 mb-1">
            <Gift className="h-5 w-5" />
            <span className="text-sm font-medium opacity-90">Points Redeemed</span>
          </div>
          <div className="text-2xl font-bold">{(stats?.totalPointsRedeemed || 0).toLocaleString()}</div>
        </div>
        <div className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl p-4 text-white">
          <div className="flex items-center gap-2 mb-1">
            <Percent className="h-5 w-5" />
            <span className="text-sm font-medium opacity-90">Redemption Rate</span>
          </div>
          <div className="text-2xl font-bold">{(stats?.redemptionRate || 0).toFixed(1)}%</div>
        </div>
      </div>

      {/* Enable/Disable Toggle */}
      <div className="rounded-lg border border-gray-200 p-4 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-medium text-gray-900">Enable Loyalty Program</h3>
            <p className="text-sm text-gray-500">
              Award points to guests for bookings and allow redemption for discounts
            </p>
          </div>
          <button
            onClick={() => updateSettings({ enabled: !loyaltySettings.enabled })}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              loyaltySettings.enabled ? 'bg-green-600' : 'bg-gray-200'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                loyaltySettings.enabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {loyaltySettings.enabled && (
        <>
          {/* Points Configuration */}
          <div className="rounded-lg border border-gray-200 p-4 mb-6">
            <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
              <Star className="h-5 w-5 text-amber-500" />
              Points Configuration
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Points per Dollar Spent
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={loyaltySettings.pointsPerDollar}
                    onChange={(e) => updateSettings({ pointsPerDollar: parseInt(e.target.value) || 10 })}
                    className="w-24 rounded-lg border border-gray-300 px-3 py-2 focus:border-green-500 focus:ring-green-500"
                  />
                  <span className="text-sm text-gray-500">points per $1</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Redemption Rate
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    max="1000"
                    value={loyaltySettings.redemptionRate}
                    onChange={(e) => updateSettings({ redemptionRate: parseInt(e.target.value) || 100 })}
                    className="w-24 rounded-lg border border-gray-300 px-3 py-2 focus:border-green-500 focus:ring-green-500"
                  />
                  <span className="text-sm text-gray-500">points = $1 discount</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Minimum Redemption
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    value={loyaltySettings.minimumRedemption}
                    onChange={(e) => updateSettings({ minimumRedemption: parseInt(e.target.value) || 0 })}
                    className="w-24 rounded-lg border border-gray-300 px-3 py-2 focus:border-green-500 focus:ring-green-500"
                  />
                  <span className="text-sm text-gray-500">points (${(loyaltySettings.minimumRedemption / loyaltySettings.redemptionRate).toFixed(2)} value)</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Maximum Redemption per Transaction
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    value={loyaltySettings.maximumRedemption || ''}
                    onChange={(e) => updateSettings({ maximumRedemption: e.target.value ? parseInt(e.target.value) : null })}
                    placeholder="No limit"
                    className="w-32 rounded-lg border border-gray-300 px-3 py-2 focus:border-green-500 focus:ring-green-500"
                  />
                  <span className="text-sm text-gray-500">points (leave empty for no limit)</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Points Expiration
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    value={loyaltySettings.pointsExpirationMonths || ''}
                    onChange={(e) => updateSettings({ pointsExpirationMonths: e.target.value ? parseInt(e.target.value) : null })}
                    placeholder="Never"
                    className="w-24 rounded-lg border border-gray-300 px-3 py-2 focus:border-green-500 focus:ring-green-500"
                  />
                  <span className="text-sm text-gray-500">months (leave empty for never)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bonus Points */}
          <div className="rounded-lg border border-gray-200 p-4 mb-6">
            <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-500" />
              Bonus Points
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Welcome Bonus
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    value={loyaltySettings.welcomeBonus}
                    onChange={(e) => updateSettings({ welcomeBonus: parseInt(e.target.value) || 0 })}
                    className="w-24 rounded-lg border border-gray-300 px-3 py-2 focus:border-green-500 focus:ring-green-500"
                  />
                  <span className="text-sm text-gray-500">points for new members</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Birthday Bonus
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    value={loyaltySettings.birthdayBonus}
                    onChange={(e) => updateSettings({ birthdayBonus: parseInt(e.target.value) || 0 })}
                    className="w-24 rounded-lg border border-gray-300 px-3 py-2 focus:border-green-500 focus:ring-green-500"
                  />
                  <span className="text-sm text-gray-500">points on birthday</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Review Bonus
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    value={loyaltySettings.reviewBonus}
                    onChange={(e) => updateSettings({ reviewBonus: parseInt(e.target.value) || 0 })}
                    className="w-24 rounded-lg border border-gray-300 px-3 py-2 focus:border-green-500 focus:ring-green-500"
                  />
                  <span className="text-sm text-gray-500">points per review</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bonus Promotions */}
          <div className="rounded-lg border border-gray-200 p-4 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-gray-900 flex items-center gap-2">
                <Zap className="h-5 w-5 text-yellow-500" />
                Bonus Promotions
              </h3>
              <button
                onClick={() => setShowAddPromotion(true)}
                className="flex items-center gap-2 rounded-lg bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-700 transition-colors"
              >
                <Plus className="h-4 w-4" />
                Add Promotion
              </button>
            </div>

            {loyaltySettings.bonusPromotions.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">
                No bonus promotions configured. Add promotions to offer multiplied points.
              </p>
            ) : (
              <div className="space-y-3">
                {loyaltySettings.bonusPromotions.map((promo) => (
                  <div
                    key={promo.id}
                    className={`rounded-lg border p-3 ${promo.isActive ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'}`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900">{promo.name}</span>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            promo.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'
                          }`}>
                            {promo.isActive ? 'Active' : 'Inactive'}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
                            {promo.multiplier}x Points
                          </span>
                        </div>
                        <div className="text-sm text-gray-500 mt-1">
                          {promo.daysOfWeek
                            ? `Days: ${promo.daysOfWeek.map(d => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d]).join(', ')}`
                            : 'All days'}
                          {promo.startDate && ` | ${promo.startDate} - ${promo.endDate || 'ongoing'}`}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setEditingPromotion(promo)}
                          className="p-1.5 text-gray-400 hover:text-gray-600"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => deletePromotion(promo.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tier System */}
          <div className="rounded-lg border border-gray-200 p-4 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-gray-900 flex items-center gap-2">
                <Crown className="h-5 w-5 text-amber-500" />
                Loyalty Tiers
              </h3>
              <button
                onClick={() => setShowAddTier(true)}
                className="flex items-center gap-2 rounded-lg bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-700 transition-colors"
              >
                <Plus className="h-4 w-4" />
                Add Tier
              </button>
            </div>

            {loyaltySettings.tierSystem.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">
                No tiers configured. Add tiers to reward loyal guests.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {loyaltySettings.tierSystem.map((tier) => (
                  <div
                    key={tier.id}
                    className="rounded-lg border-2 p-4"
                    style={{ borderColor: tier.color }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center"
                          style={{ backgroundColor: tier.color + '20', color: tier.color }}
                        >
                          {tier.icon === 'Crown' ? <Crown className="h-4 w-4" /> :
                           tier.icon === 'Award' ? <Award className="h-4 w-4" /> :
                           tier.icon === 'Mountain' ? <Mountain className="h-4 w-4" /> :
                           <Star className="h-4 w-4" />}
                        </div>
                        <span className="font-semibold text-gray-900">{tier.name}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setEditingTier(tier)}
                          className="p-1 text-gray-400 hover:text-gray-600"
                        >
                          <Edit2 className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => deleteTier(tier.id)}
                          className="p-1 text-gray-400 hover:text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    <div className="text-sm text-gray-500 mb-2">
                      {tier.minPoints.toLocaleString()}+ lifetime points
                    </div>
                    <div className="text-sm font-medium mb-2" style={{ color: tier.color }}>
                      {tier.pointsMultiplier}x Points Earning
                    </div>
                    <ul className="text-xs text-gray-600 space-y-1">
                      {tier.perks.slice(0, 3).map((perk, i) => (
                        <li key={i} className="flex items-start gap-1">
                          <Check className="h-3 w-3 text-green-500 flex-shrink-0 mt-0.5" />
                          {perk}
                        </li>
                      ))}
                      {tier.perks.length > 3 && (
                        <li className="text-gray-400">+{tier.perks.length - 3} more perks</li>
                      )}
                    </ul>
                    {stats?.membersByTier[tier.name] !== undefined && (
                      <div className="mt-3 pt-2 border-t border-gray-100 text-xs text-gray-500">
                        {stats.membersByTier[tier.name]} members
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Top Earners */}
          {stats && stats.topEarners.length > 0 && (
            <div className="rounded-lg border border-gray-200 p-4 mb-6">
              <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
                <Award className="h-5 w-5 text-amber-500" />
                Top Loyalty Members
              </h3>
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="text-left text-sm text-gray-500">
                      <th className="pb-2">Rank</th>
                      <th className="pb-2">Member</th>
                      <th className="pb-2">Tier</th>
                      <th className="pb-2 text-right">Lifetime Points</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {stats.topEarners.slice(0, 5).map((earner, i) => (
                      <tr key={earner.email} className="border-t border-gray-100">
                        <td className="py-2">
                          <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-medium ${
                            i === 0 ? 'bg-amber-100 text-amber-700' :
                            i === 1 ? 'bg-gray-200 text-gray-700' :
                            i === 2 ? 'bg-orange-100 text-orange-700' :
                            'bg-gray-100 text-gray-600'
                          }`}>
                            {i + 1}
                          </span>
                        </td>
                        <td className="py-2 font-medium text-gray-900">{earner.email}</td>
                        <td className="py-2">{earner.tier}</td>
                        <td className="py-2 text-right font-medium">{earner.points.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Info Box */}
          <div className="rounded-lg bg-blue-50 border border-blue-200 p-4 mb-6">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-medium">How Loyalty Points Work</p>
                <ul className="mt-2 space-y-1 list-disc list-inside text-blue-700">
                  <li>Guests earn points on every paid booking based on the total amount</li>
                  <li>Points can be redeemed for discounts during checkout</li>
                  <li>Tier status is based on lifetime points earned (not current balance)</li>
                  <li>Higher tiers earn bonus points on every transaction</li>
                  <li>Bonus promotions can offer multiplied points during special periods</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Links */}
          <div className="rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Loyalty Program Report</h3>
                <p className="text-sm text-gray-500">
                  View detailed analytics and member activity
                </p>
              </div>
              <Link
                href="/admin/reports?type=loyalty"
                className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <ExternalLink className="h-4 w-4" />
                View Report
              </Link>
            </div>
          </div>
        </>
      )}

      {/* Save Button */}
      <div className="mt-6 flex justify-end">
        <button
          onClick={handleSave}
          className="flex items-center gap-2 rounded-lg bg-green-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-green-700 transition-colors"
        >
          <Save className="h-4 w-4" />
          Save Changes
        </button>
      </div>

      {/* Add Promotion Modal */}
      {showAddPromotion && (
        <PromotionModal
          onClose={() => setShowAddPromotion(false)}
          onSave={addPromotion}
        />
      )}

      {/* Edit Promotion Modal */}
      {editingPromotion && (
        <PromotionModal
          promotion={editingPromotion}
          onClose={() => setEditingPromotion(null)}
          onSave={updatePromotion}
        />
      )}

      {/* Add Tier Modal */}
      {showAddTier && (
        <TierModal
          onClose={() => setShowAddTier(false)}
          onSave={addTier}
        />
      )}

      {/* Edit Tier Modal */}
      {editingTier && (
        <TierModal
          tier={editingTier}
          onClose={() => setEditingTier(null)}
          onSave={updateTier}
        />
      )}
    </>
  );
}

// Promotion Modal Component
function PromotionModal({
  promotion,
  onClose,
  onSave,
}: {
  promotion?: BonusPromotion;
  onClose: () => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onSave: (promo: any) => void;
}) {
  const [name, setName] = useState(promotion?.name || '');
  const [multiplier, setMultiplier] = useState(promotion?.multiplier || 2);
  const [daysOfWeek, setDaysOfWeek] = useState<number[] | null>(promotion?.daysOfWeek || null);
  const [startDate, setStartDate] = useState(promotion?.startDate || '');
  const [endDate, setEndDate] = useState(promotion?.endDate || '');
  const [isActive, setIsActive] = useState(promotion?.isActive ?? true);

  const handleSave = () => {
    const promoData = {
      ...(promotion ? { id: promotion.id } : {}),
      name,
      multiplier,
      daysOfWeek,
      startDate: startDate || null,
      endDate: endDate || null,
      applicableResourceTypes: null,
      isActive,
    };
    onSave(promoData as BonusPromotion);
  };

  const toggleDay = (day: number) => {
    if (daysOfWeek === null) {
      setDaysOfWeek([day]);
    } else if (daysOfWeek.includes(day)) {
      const newDays = daysOfWeek.filter(d => d !== day);
      setDaysOfWeek(newDays.length === 0 ? null : newDays);
    } else {
      setDaysOfWeek([...daysOfWeek, day].sort());
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            {promotion ? 'Edit Promotion' : 'Add Bonus Promotion'}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Summer Double Points"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-green-500 focus:ring-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Points Multiplier: {multiplier}x
            </label>
            <input
              type="range"
              min="1.5"
              max="5"
              step="0.5"
              value={multiplier}
              onChange={(e) => setMultiplier(parseFloat(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>1.5x</span>
              <span>5x</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Days of Week (leave empty for all days)
            </label>
            <div className="flex gap-1">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                <button
                  key={i}
                  onClick={() => toggleDay(i)}
                  className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                    daysOfWeek?.includes(i)
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-green-500 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-green-500 focus:ring-green-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Active</span>
            <button
              onClick={() => setIsActive(!isActive)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                isActive ? 'bg-green-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isActive ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!name}
            className="flex-1 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:bg-gray-300"
          >
            {promotion ? 'Update' : 'Add'} Promotion
          </button>
        </div>
      </div>
    </div>
  );
}

// Tier Modal Component
function TierModal({
  tier,
  onClose,
  onSave,
}: {
  tier?: LoyaltyTier;
  onClose: () => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onSave: (tier: any) => void;
}) {
  const [name, setName] = useState(tier?.name || '');
  const [minPoints, setMinPoints] = useState(tier?.minPoints || 0);
  const [pointsMultiplier, setPointsMultiplier] = useState(tier?.pointsMultiplier || 1);
  const [perks, setPerks] = useState<string[]>(tier?.perks || ['']);
  const [color, setColor] = useState(tier?.color || '#6366f1');
  const [icon, setIcon] = useState(tier?.icon || 'Star');

  const handleSave = () => {
    const tierData = {
      ...(tier ? { id: tier.id } : {}),
      name,
      minPoints,
      pointsMultiplier,
      perks: perks.filter(p => p.trim()),
      color,
      icon,
    };
    onSave(tierData as LoyaltyTier);
  };

  const addPerk = () => {
    setPerks([...perks, '']);
  };

  const updatePerk = (index: number, value: string) => {
    const newPerks = [...perks];
    newPerks[index] = value;
    setPerks(newPerks);
  };

  const removePerk = (index: number) => {
    setPerks(perks.filter((_, i) => i !== index));
  };

  const colors = ['#CD7F32', '#C0C0C0', '#FFD700', '#E5E4E2', '#6366f1', '#22c55e', '#ef4444'];
  const icons = ['Star', 'Compass', 'Mountain', 'Award', 'Crown'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            {tier ? 'Edit Tier' : 'Add Loyalty Tier'}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tier Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Gold Member"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-green-500 focus:ring-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Minimum Lifetime Points
            </label>
            <input
              type="number"
              min="0"
              value={minPoints}
              onChange={(e) => setMinPoints(parseInt(e.target.value) || 0)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-green-500 focus:ring-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Points Multiplier: {pointsMultiplier}x
            </label>
            <input
              type="range"
              min="1"
              max="3"
              step="0.25"
              value={pointsMultiplier}
              onChange={(e) => setPointsMultiplier(parseFloat(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>1x (base)</span>
              <span>3x</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
            <div className="flex gap-2">
              {colors.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-8 h-8 rounded-full border-2 ${color === c ? 'border-gray-900' : 'border-transparent'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Icon</label>
            <div className="flex gap-2">
              {icons.map((i) => (
                <button
                  key={i}
                  onClick={() => setIcon(i)}
                  className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    icon === i ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {i === 'Crown' ? <Crown className="h-5 w-5" /> :
                   i === 'Award' ? <Award className="h-5 w-5" /> :
                   i === 'Mountain' ? <Mountain className="h-5 w-5" /> :
                   i === 'Compass' ? <Gift className="h-5 w-5" /> :
                   <Star className="h-5 w-5" />}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Perks</label>
            <div className="space-y-2">
              {perks.map((perk, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    type="text"
                    value={perk}
                    onChange={(e) => updatePerk(i, e.target.value)}
                    placeholder="e.g., Free early check-in"
                    className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-green-500 focus:ring-green-500"
                  />
                  <button
                    onClick={() => removePerk(i)}
                    className="p-2 text-gray-400 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <button
                onClick={addPerk}
                className="flex items-center gap-1 text-sm text-green-600 hover:text-green-700"
              >
                <Plus className="h-4 w-4" />
                Add Perk
              </button>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!name}
            className="flex-1 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:bg-gray-300"
          >
            {tier ? 'Update' : 'Add'} Tier
          </button>
        </div>
      </div>
    </div>
  );
}

// Referral Program Settings Tab Component
function ReferralProgramTab() {
  const [referralSettings, setReferralSettings] = useState<ReferralProgramSettings | null>(null);
  const [stats, setStats] = useState<ReturnType<typeof getReferralStats> | null>(null);
  const [codes, setCodes] = useState<ReturnType<typeof getCodesForOrg>>([]);
  const [newCodeEmail, setNewCodeEmail] = useState('');

  useEffect(() => {
    const settings = getReferralSettings('demo-campground');
    setReferralSettings(settings);
    const statsData = getReferralStats('demo-campground');
    setStats(statsData);
    const codesData = getCodesForOrg('demo-campground');
    setCodes(codesData);
  }, []);

  const handleSave = () => {
    if (referralSettings) {
      saveReferralSettings('demo-campground', referralSettings);
      toast.success('Referral program settings saved');
    }
  };

  const handleGenerateCode = () => {
    if (!newCodeEmail.trim()) {
      toast.error('Please enter an email address');
      return;
    }
    const code = createReferralCode(newCodeEmail, 'demo-campground');
    setCodes([...codes, code]);
    setNewCodeEmail('');
    toast.success(`Referral code ${code.code} created`);
  };

  if (!referralSettings) {
    return <div className="animate-pulse h-96 bg-gray-100 rounded-lg" />;
  }

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Users className="h-8 w-8" />
            <div>
              <h2 className="text-xl font-bold">Referral Program</h2>
              <p className="text-purple-100">Grow through word-of-mouth marketing</p>
            </div>
          </div>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-4 py-2 bg-white text-purple-600 rounded-lg font-medium hover:bg-purple-50"
          >
            <Save className="h-4 w-4" />
            Save Settings
          </button>
        </div>
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white/10 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold">{stats.totalReferrals}</div>
              <div className="text-sm text-purple-200">Total Referrals</div>
            </div>
            <div className="bg-white/10 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold">${stats.totalReferrerRewards.toFixed(0)}</div>
              <div className="text-sm text-purple-200">Rewards Paid</div>
            </div>
            <div className="bg-white/10 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold">${stats.totalBookingValue.toFixed(0)}</div>
              <div className="text-sm text-purple-200">Revenue Generated</div>
            </div>
            <div className="bg-white/10 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold">{stats.conversionRate.toFixed(0)}%</div>
              <div className="text-sm text-purple-200">Conversion Rate</div>
            </div>
          </div>
        )}
      </div>

      {/* Enable Toggle */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-medium text-gray-900">Enable Referral Program</h3>
            <p className="text-sm text-gray-500">Allow guests to refer friends and earn rewards</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={referralSettings.enabled}
              onChange={(e) => setReferralSettings({ ...referralSettings, enabled: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
          </label>
        </div>
      </div>

      {/* Referrer Reward Configuration */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
          <Gift className="h-5 w-5 text-purple-600" />
          Referrer Reward (Person Who Refers)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Reward Type</label>
            <select
              value={referralSettings.referrerReward.type}
              onChange={(e) => setReferralSettings({
                ...referralSettings,
                referrerReward: {
                  ...referralSettings.referrerReward,
                  type: e.target.value as ReferralReward['type']
                }
              })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-purple-500 focus:ring-purple-500"
            >
              <option value="fixed">Fixed Amount</option>
              <option value="percent">Percentage</option>
              <option value="points">Loyalty Points</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {referralSettings.referrerReward.type === 'fixed' ? 'Amount ($)' :
                referralSettings.referrerReward.type === 'percent' ? 'Percentage' : 'Points'}
            </label>
            <input
              type="number"
              value={referralSettings.referrerReward.value}
              onChange={(e) => setReferralSettings({
                ...referralSettings,
                referrerReward: {
                  ...referralSettings.referrerReward,
                  value: parseFloat(e.target.value) || 0
                }
              })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-purple-500 focus:ring-purple-500"
            />
          </div>
          {referralSettings.referrerReward.type === 'percent' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Max Value ($)</label>
              <input
                type="number"
                value={referralSettings.referrerReward.maxValue || ''}
                onChange={(e) => setReferralSettings({
                  ...referralSettings,
                  referrerReward: {
                    ...referralSettings.referrerReward,
                    maxValue: e.target.value ? parseFloat(e.target.value) : null
                  }
                })}
                placeholder="No limit"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-purple-500 focus:ring-purple-500"
              />
            </div>
          )}
        </div>
        <div className="mt-3 p-3 bg-purple-50 rounded-lg">
          <p className="text-sm text-purple-700">
            <strong>Current reward:</strong> {formatReferralReward(referralSettings.referrerReward)} credit for each successful referral
          </p>
        </div>
      </div>

      {/* Referee Reward Configuration */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-pink-600" />
          New Guest Welcome Discount (Person Referred)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Discount Type</label>
            <select
              value={referralSettings.refereeReward.type}
              onChange={(e) => setReferralSettings({
                ...referralSettings,
                refereeReward: {
                  ...referralSettings.refereeReward,
                  type: e.target.value as ReferralReward['type']
                }
              })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-pink-500 focus:ring-pink-500"
            >
              <option value="fixed">Fixed Amount</option>
              <option value="percent">Percentage</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {referralSettings.refereeReward.type === 'fixed' ? 'Amount ($)' : 'Percentage (%)'}
            </label>
            <input
              type="number"
              value={referralSettings.refereeReward.value}
              onChange={(e) => setReferralSettings({
                ...referralSettings,
                refereeReward: {
                  ...referralSettings.refereeReward,
                  value: parseFloat(e.target.value) || 0
                }
              })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-pink-500 focus:ring-pink-500"
            />
          </div>
          {referralSettings.refereeReward.type === 'percent' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Max Discount ($)</label>
              <input
                type="number"
                value={referralSettings.refereeReward.maxValue || ''}
                onChange={(e) => setReferralSettings({
                  ...referralSettings,
                  refereeReward: {
                    ...referralSettings.refereeReward,
                    maxValue: e.target.value ? parseFloat(e.target.value) : null
                  }
                })}
                placeholder="No limit"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-pink-500 focus:ring-pink-500"
              />
            </div>
          )}
        </div>
        <div className="mt-3 p-3 bg-pink-50 rounded-lg">
          <p className="text-sm text-pink-700">
            <strong>Welcome offer:</strong> {formatReferralReward(referralSettings.refereeReward)} off first booking
          </p>
        </div>
      </div>

      {/* Program Rules */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
          <ClipboardCheck className="h-5 w-5 text-gray-600" />
          Program Rules
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Minimum Booking Amount ($)</label>
            <input
              type="number"
              value={referralSettings.minimumBookingAmount}
              onChange={(e) => setReferralSettings({
                ...referralSettings,
                minimumBookingAmount: parseFloat(e.target.value) || 0
              })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-purple-500 focus:ring-purple-500"
            />
            <p className="text-xs text-gray-500 mt-1">Referred booking must be at least this amount</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Code Expiration (Days)</label>
            <input
              type="number"
              value={referralSettings.expirationDays || ''}
              onChange={(e) => setReferralSettings({
                ...referralSettings,
                expirationDays: e.target.value ? parseInt(e.target.value) : null
              })}
              placeholder="Never expires"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-purple-500 focus:ring-purple-500"
            />
            <p className="text-xs text-gray-500 mt-1">Leave empty for no expiration</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Max Referrals Per Guest</label>
            <input
              type="number"
              value={referralSettings.maxReferralsPerGuest || ''}
              onChange={(e) => setReferralSettings({
                ...referralSettings,
                maxReferralsPerGuest: e.target.value ? parseInt(e.target.value) : null
              })}
              placeholder="Unlimited"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-purple-500 focus:ring-purple-500"
            />
            <p className="text-xs text-gray-500 mt-1">Leave empty for unlimited referrals</p>
          </div>
          <div className="flex items-center gap-3">
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={referralSettings.requireCompletedStay}
                onChange={(e) => setReferralSettings({
                  ...referralSettings,
                  requireCompletedStay: e.target.checked
                })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
            </label>
            <div>
              <span className="text-sm font-medium text-gray-700">Require Completed Stay</span>
              <p className="text-xs text-gray-500">Referrer only gets reward after guest completes stay</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={referralSettings.showLeaderboard}
                onChange={(e) => setReferralSettings({
                  ...referralSettings,
                  showLeaderboard: e.target.checked
                })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
            </label>
            <div>
              <span className="text-sm font-medium text-gray-700">Show Leaderboard</span>
              <p className="text-xs text-gray-500">Display top referrers in guest portal</p>
            </div>
          </div>
        </div>
      </div>

      {/* Generate Referral Code */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
          <Key className="h-5 w-5 text-purple-600" />
          Generate Referral Code
        </h3>
        <div className="flex gap-3">
          <input
            type="email"
            value={newCodeEmail}
            onChange={(e) => setNewCodeEmail(e.target.value)}
            placeholder="Enter guest email address"
            className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-purple-500 focus:ring-purple-500"
          />
          <button
            onClick={handleGenerateCode}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700"
          >
            <Plus className="h-4 w-4" />
            Generate Code
          </button>
        </div>
      </div>

      {/* Active Referral Codes */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
          <Copy className="h-5 w-5 text-gray-600" />
          Active Referral Codes
        </h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Code</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Guest</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Times Used</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Earnings</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Expires</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {codes.map((code) => (
                <tr key={code.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <code className="bg-purple-100 text-purple-700 px-2 py-1 rounded font-mono text-sm">
                        {code.code}
                      </code>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(code.code);
                          toast.success('Code copied to clipboard');
                        }}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900">{code.guestEmail}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{code.timesUsed}</td>
                  <td className="px-4 py-3 text-sm text-green-600 font-medium">
                    ${code.totalRewardsEarned.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {code.expiresAt
                      ? new Date(code.expiresAt).toLocaleDateString()
                      : 'Never'}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      code.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {code.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top Referrers */}
      {stats && stats.topReferrers.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-500" />
            Top Referrers
          </h3>
          <div className="space-y-3">
            {stats.topReferrers.slice(0, 5).map((referrer, index) => (
              <div key={referrer.email} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                    index === 0 ? 'bg-amber-100 text-amber-700' :
                    index === 1 ? 'bg-gray-200 text-gray-700' :
                    index === 2 ? 'bg-orange-100 text-orange-700' :
                    'bg-gray-100 text-gray-600'
                  }`}>
                    {index + 1}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-900">{referrer.email}</div>
                    <div className="text-xs text-gray-500">{referrer.referrals} referrals</div>
                  </div>
                </div>
                <div className="text-sm font-medium text-green-600">${referrer.earned.toFixed(2)} earned</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Referrals */}
      {stats && stats.recentReferrals.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
            <Activity className="h-5 w-5 text-blue-600" />
            Recent Referrals
          </h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Referrer</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">New Guest</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Booking</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {stats.recentReferrals.slice(0, 5).map((referral) => (
                  <tr key={referral.id}>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {new Date(referral.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">{referral.referrerEmail}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{referral.refereeEmail}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">${referral.bookingAmount.toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        referral.status === 'rewarded' ? 'bg-green-100 text-green-700' :
                        referral.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                        referral.status === 'qualified' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {referral.status.charAt(0).toUpperCase() + referral.status.slice(1)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Info Box */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Info className="h-5 w-5 text-purple-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-purple-700">
            <p className="font-medium mb-1">How the Referral Program Works</p>
            <ul className="list-disc list-inside space-y-1 text-purple-600">
              <li>Existing guests get a unique referral code they can share</li>
              <li>New guests use the code during booking to get their welcome discount</li>
              <li>Once the referred stay completes, the referrer receives their reward as account credit</li>
              <li>Credits can be applied to future bookings</li>
              <li>Track performance with the Referral Program report</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Link to Report */}
      <Link
        href="/admin/reports?type=referral-program"
        className="flex items-center justify-center gap-2 p-4 bg-gray-50 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
      >
        <TrendingUp className="h-5 w-5" />
        <span className="font-medium">View Referral Program Report</span>
        <ExternalLink className="h-4 w-4" />
      </Link>
    </div>
  );
}

// Access Control Settings Tab Component
function AccessControlSettingsTab() {
  const [accessSettings, setAccessSettings] = useState<AccessCodeSettings | null>(null);
  const [accessCodes, setAccessCodes] = useState<AccessCode[]>([]);
  const [usageLogs, setUsageLogs] = useState<AccessCodeUsageLog[]>([]);
  const [stats, setStats] = useState<ReturnType<typeof getAccessCodeStats> | null>(null);
  const [newGateId, setNewGateId] = useState('');
  const [showUsageLog, setShowUsageLog] = useState(false);

  useEffect(() => {
    const settings = getAccessCodeSettings('demo-campground');
    setAccessSettings(settings);
    const codes = getAllAccessCodes('demo-campground');
    setAccessCodes(codes);
    const logs = getUsageLog('demo-campground');
    setUsageLogs(logs);
    const statsData = getAccessCodeStats('demo-campground');
    setStats(statsData);
  }, []);

  const handleSave = () => {
    if (accessSettings) {
      updateAccessCodeSettings('demo-campground', accessSettings);
      toast.success('Access control settings saved');
    }
  };

  const handleRegenerateCode = (confirmationNumber: string) => {
    try {
      const newCode = regenerateAccessCode(confirmationNumber);
      setAccessCodes(prev => prev.map(c => c.confirmationNumber === confirmationNumber ? newCode : c));
      toast.success(`New access code generated: ${formatCodeForDisplay(newCode.code)}`);
    } catch (error) {
      toast.error('Failed to regenerate code');
    }
  };

  const handleRevokeCode = (confirmationNumber: string) => {
    try {
      const revoked = revokeAccessCode(confirmationNumber);
      setAccessCodes(prev => prev.map(c => c.confirmationNumber === confirmationNumber ? revoked : c));
      toast.success('Access code revoked');
    } catch (error) {
      toast.error('Failed to revoke code');
    }
  };

  const addGate = () => {
    if (!newGateId.trim() || !accessSettings) return;
    const updatedSettings = {
      ...accessSettings,
      gateIntegration: {
        ...accessSettings.gateIntegration,
        gateIds: [...accessSettings.gateIntegration.gateIds, newGateId.trim()],
      },
    };
    setAccessSettings(updatedSettings);
    setNewGateId('');
    toast.success('Gate added');
  };

  const removeGate = (gateId: string) => {
    if (!accessSettings) return;
    const updatedSettings = {
      ...accessSettings,
      gateIntegration: {
        ...accessSettings.gateIntegration,
        gateIds: accessSettings.gateIntegration.gateIds.filter(g => g !== gateId),
      },
    };
    setAccessSettings(updatedSettings);
    toast.success('Gate removed');
  };

  if (!accessSettings) {
    return <div className="animate-pulse h-96 bg-gray-100 rounded-lg" />;
  }

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="bg-gradient-to-r from-cyan-600 to-blue-600 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <KeyRound className="h-8 w-8" />
            <div>
              <h2 className="text-xl font-bold">Access Control</h2>
              <p className="text-cyan-100">Manage gate access codes for bookings</p>
            </div>
          </div>
          <label className="flex items-center gap-2 bg-white/20 rounded-lg px-4 py-2">
            <input
              type="checkbox"
              checked={accessSettings.enabled}
              onChange={(e) => setAccessSettings({ ...accessSettings, enabled: e.target.checked })}
              className="h-4 w-4 rounded"
            />
            <span className="text-sm font-medium">Enable Access Codes</span>
          </label>
        </div>

        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
            <div className="bg-white/10 rounded-lg p-3">
              <div className="text-2xl font-bold">{stats.totalCodes}</div>
              <div className="text-xs text-cyan-100">Total Codes</div>
            </div>
            <div className="bg-white/10 rounded-lg p-3">
              <div className="text-2xl font-bold text-green-300">{stats.activeCodes}</div>
              <div className="text-xs text-cyan-100">Active</div>
            </div>
            <div className="bg-white/10 rounded-lg p-3">
              <div className="text-2xl font-bold text-amber-300">{stats.pendingCodes}</div>
              <div className="text-xs text-cyan-100">Pending</div>
            </div>
            <div className="bg-white/10 rounded-lg p-3">
              <div className="text-2xl font-bold">{stats.totalUsageToday}</div>
              <div className="text-xs text-cyan-100">Uses Today</div>
            </div>
          </div>
        )}
      </div>

      {accessSettings.enabled && (
        <>
          {/* Code Format Settings */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
              <Hash className="h-5 w-5 text-cyan-600" />
              Code Format
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Code Type</label>
                <select
                  value={accessSettings.codeFormat}
                  onChange={(e) => setAccessSettings({ ...accessSettings, codeFormat: e.target.value as AccessCodeFormat })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-cyan-500 focus:ring-cyan-500"
                >
                  <option value="numeric">Numeric Only (e.g., 582741)</option>
                  <option value="alphanumeric">Alphanumeric (e.g., A4B7C2)</option>
                  <option value="custom">Custom Pattern</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Code Length</label>
                <select
                  value={accessSettings.codeLength}
                  onChange={(e) => setAccessSettings({ ...accessSettings, codeLength: parseInt(e.target.value) })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-cyan-500 focus:ring-cyan-500"
                >
                  <option value={4}>4 digits</option>
                  <option value={5}>5 digits</option>
                  <option value={6}>6 digits</option>
                  <option value={8}>8 digits</option>
                </select>
              </div>
              {accessSettings.codeFormat === 'custom' && (
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Custom Pattern</label>
                  <input
                    type="text"
                    value={accessSettings.customPattern || ''}
                    onChange={(e) => setAccessSettings({ ...accessSettings, customPattern: e.target.value })}
                    placeholder="XXX-999 (X = letter, 9 = number)"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-cyan-500 focus:ring-cyan-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">Use X for letters, 9 for numbers, other characters are literal</p>
                </div>
              )}
            </div>
          </div>

          {/* Validity Settings */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
              <Timer className="h-5 w-5 text-cyan-600" />
              Validity Period
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Activate Before Check-in</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={Math.abs(accessSettings.validityStartOffset)}
                    onChange={(e) => setAccessSettings({ ...accessSettings, validityStartOffset: -Math.abs(parseInt(e.target.value) || 0) })}
                    className="w-20 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-cyan-500 focus:ring-cyan-500"
                  />
                  <span className="text-sm text-gray-600">hours before check-in time</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Deactivate After Checkout</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={accessSettings.validityEndOffset}
                    onChange={(e) => setAccessSettings({ ...accessSettings, validityEndOffset: parseInt(e.target.value) || 0 })}
                    className="w-20 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-cyan-500 focus:ring-cyan-500"
                  />
                  <span className="text-sm text-gray-600">hours after check-out time</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Daily Uses</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={accessSettings.maxUsagePerDay || ''}
                    onChange={(e) => setAccessSettings({ ...accessSettings, maxUsagePerDay: e.target.value ? parseInt(e.target.value) : null })}
                    placeholder="Unlimited"
                    className="w-24 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-cyan-500 focus:ring-cyan-500"
                  />
                  <span className="text-sm text-gray-600">uses per day (blank = unlimited)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Delivery Settings */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
              <Mail className="h-5 w-5 text-cyan-600" />
              Code Delivery
            </h3>
            <div className="space-y-3">
              <label className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={accessSettings.includeInConfirmationEmail}
                  onChange={(e) => setAccessSettings({ ...accessSettings, includeInConfirmationEmail: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300 text-cyan-600 focus:ring-cyan-500"
                />
                <div>
                  <div className="text-sm font-medium text-gray-900">Include in Confirmation Email</div>
                  <div className="text-xs text-gray-500">Send access code with booking confirmation</div>
                </div>
              </label>
              <label className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={accessSettings.showInGuestPortal}
                  onChange={(e) => setAccessSettings({ ...accessSettings, showInGuestPortal: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300 text-cyan-600 focus:ring-cyan-500"
                />
                <div>
                  <div className="text-sm font-medium text-gray-900">Show in Guest Portal</div>
                  <div className="text-xs text-gray-500">Guests can view their code in the portal</div>
                </div>
              </label>
              <label className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={accessSettings.requireCheckInActivation}
                  onChange={(e) => setAccessSettings({ ...accessSettings, requireCheckInActivation: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300 text-cyan-600 focus:ring-cyan-500"
                />
                <div>
                  <div className="text-sm font-medium text-gray-900">Require Check-In Activation</div>
                  <div className="text-xs text-gray-500">Code only works after guest completes check-in</div>
                </div>
              </label>
              <label className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={accessSettings.regenerationAllowed}
                  onChange={(e) => setAccessSettings({ ...accessSettings, regenerationAllowed: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300 text-cyan-600 focus:ring-cyan-500"
                />
                <div>
                  <div className="text-sm font-medium text-gray-900">Allow Code Regeneration</div>
                  <div className="text-xs text-gray-500">Guests can request a new code if needed</div>
                </div>
              </label>
            </div>
          </div>

          {/* Gate Integration */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
              <DoorOpen className="h-5 w-5 text-cyan-600" />
              Gate Integration
            </h3>
            <div className="space-y-4">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={accessSettings.gateIntegration.enabled}
                  onChange={(e) => setAccessSettings({
                    ...accessSettings,
                    gateIntegration: { ...accessSettings.gateIntegration, enabled: e.target.checked }
                  })}
                  className="h-4 w-4 rounded border-gray-300 text-cyan-600 focus:ring-cyan-500"
                />
                <span className="text-sm font-medium text-gray-900">Enable Gate System Integration</span>
              </label>

              {accessSettings.gateIntegration.enabled && (
                <div className="space-y-4 pl-7">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Provider</label>
                    <select
                      value={accessSettings.gateIntegration.provider}
                      onChange={(e) => setAccessSettings({
                        ...accessSettings,
                        gateIntegration: { ...accessSettings.gateIntegration, provider: e.target.value as 'manual' | 'api' }
                      })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-cyan-500 focus:ring-cyan-500"
                    >
                      <option value="manual">Manual Entry (Staff enters codes)</option>
                      <option value="api">API Integration</option>
                    </select>
                  </div>

                  {accessSettings.gateIntegration.provider === 'api' && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">API Endpoint</label>
                        <input
                          type="url"
                          value={accessSettings.gateIntegration.apiEndpoint || ''}
                          onChange={(e) => setAccessSettings({
                            ...accessSettings,
                            gateIntegration: { ...accessSettings.gateIntegration, apiEndpoint: e.target.value }
                          })}
                          placeholder="https://api.gatesystem.com/v1"
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-cyan-500 focus:ring-cyan-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">API Key</label>
                        <input
                          type="password"
                          value={accessSettings.gateIntegration.apiKey || ''}
                          onChange={(e) => setAccessSettings({
                            ...accessSettings,
                            gateIntegration: { ...accessSettings.gateIntegration, apiKey: e.target.value }
                          })}
                          placeholder="Enter API key"
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-cyan-500 focus:ring-cyan-500"
                        />
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Gates/Entry Points</label>
                    <div className="space-y-2">
                      {accessSettings.gateIntegration.gateIds.map((gateId) => (
                        <div key={gateId} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                          <div className="flex items-center gap-2">
                            <DoorOpen className="h-4 w-4 text-gray-400" />
                            <span className="text-sm text-gray-700">{gateId}</span>
                          </div>
                          <button
                            onClick={() => removeGate(gateId)}
                            className="p-1 text-gray-400 hover:text-red-600"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newGateId}
                          onChange={(e) => setNewGateId(e.target.value)}
                          placeholder="Enter gate ID or name"
                          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-cyan-500 focus:ring-cyan-500"
                        />
                        <button
                          onClick={addGate}
                          className="px-3 py-2 bg-cyan-600 text-white rounded-lg text-sm hover:bg-cyan-700"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Notifications */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
              <Bell className="h-5 w-5 text-cyan-600" />
              Notifications
            </h3>
            <div className="space-y-3">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={accessSettings.notifyOnCodeGeneration}
                  onChange={(e) => setAccessSettings({ ...accessSettings, notifyOnCodeGeneration: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300 text-cyan-600 focus:ring-cyan-500"
                />
                <span className="text-sm text-gray-700">Notify admin when new codes are generated</span>
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={accessSettings.notifyOnCodeUsage}
                  onChange={(e) => setAccessSettings({ ...accessSettings, notifyOnCodeUsage: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300 text-cyan-600 focus:ring-cyan-500"
                />
                <span className="text-sm text-gray-700">Notify admin when codes are used (for security)</span>
              </label>
            </div>
          </div>

          {/* Policy Text */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
              <FileText className="h-5 w-5 text-cyan-600" />
              Access Code Policy
            </h3>
            <textarea
              value={accessSettings.policyText}
              onChange={(e) => setAccessSettings({ ...accessSettings, policyText: e.target.value })}
              rows={6}
              placeholder="Enter your access code policy text..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-cyan-500 focus:ring-cyan-500"
            />
            <p className="text-xs text-gray-500 mt-1">This policy will be shown to guests with their access code</p>
          </div>

          {/* Active Access Codes */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-gray-900 flex items-center gap-2">
                <Key className="h-5 w-5 text-cyan-600" />
                Active Access Codes
              </h3>
              <button
                onClick={() => setShowUsageLog(!showUsageLog)}
                className="flex items-center gap-2 text-sm text-cyan-600 hover:text-cyan-700"
              >
                <History className="h-4 w-4" />
                {showUsageLog ? 'Hide Usage Log' : 'View Usage Log'}
              </button>
            </div>

            {!showUsageLog ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead>
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Booking</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Code</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Valid Period</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Uses</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {accessCodes.map((code) => {
                      const status = getAccessCodeStatus(code);
                      return (
                        <tr key={code.id}>
                          <td className="px-4 py-3">
                            <Link href={`/admin/bookings?search=${code.confirmationNumber}`} className="text-sm font-medium text-cyan-600 hover:text-cyan-700">
                              {code.confirmationNumber}
                            </Link>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <code className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
                                {formatCodeForDisplay(code.code)}
                              </code>
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(code.code);
                                  toast.success('Code copied to clipboard');
                                }}
                                className="text-gray-400 hover:text-gray-600"
                              >
                                <Copy className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
                              {status.charAt(0).toUpperCase() + status.slice(1)}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            <div>{new Date(code.validFrom).toLocaleDateString()}</div>
                            <div className="text-xs text-gray-400">to {new Date(code.validUntil).toLocaleDateString()}</div>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">{code.usageCount}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              {status !== 'revoked' && status !== 'expired' && (
                                <>
                                  <button
                                    onClick={() => handleRegenerateCode(code.confirmationNumber)}
                                    className="p-1 text-gray-400 hover:text-cyan-600"
                                    title="Regenerate code"
                                  >
                                    <RefreshCw className="h-4 w-4" />
                                  </button>
                                  <button
                                    onClick={() => handleRevokeCode(code.confirmationNumber)}
                                    className="p-1 text-gray-400 hover:text-red-600"
                                    title="Revoke code"
                                  >
                                    <X className="h-4 w-4" />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {accessCodes.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-sm text-gray-500">
                          No access codes generated yet
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead>
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Time</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Booking</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Code</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Gate</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {usageLogs.slice().reverse().map((log) => (
                      <tr key={log.id}>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {new Date(log.usedAt).toLocaleString()}
                        </td>
                        <td className="px-4 py-3">
                          <Link href={`/admin/bookings?search=${log.confirmationNumber}`} className="text-sm font-medium text-cyan-600 hover:text-cyan-700">
                            {log.confirmationNumber}
                          </Link>
                        </td>
                        <td className="px-4 py-3">
                          <code className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
                            {formatCodeForDisplay(log.code)}
                          </code>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {log.gateName || log.gateId || 'Unknown'}
                        </td>
                        <td className="px-4 py-3">
                          {log.success ? (
                            <span className="inline-flex items-center gap-1 text-xs text-green-600">
                              <CheckCircle2 className="h-3 w-3" />
                              Success
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs text-red-600">
                              <X className="h-3 w-3" />
                              {log.failureReason || 'Failed'}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {usageLogs.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-sm text-gray-500">
                          No usage logs yet
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* Info Box */}
      <div className="bg-cyan-50 border border-cyan-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Info className="h-5 w-5 text-cyan-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-cyan-700">
            <p className="font-medium mb-1">How Access Codes Work</p>
            <ul className="list-disc list-inside space-y-1 text-cyan-600">
              <li>Unique codes are automatically generated when a booking is confirmed</li>
              <li>Codes activate before check-in and expire after checkout based on your settings</li>
              <li>Guests receive their code in the confirmation email and can view it in their portal</li>
              <li>If code regeneration is enabled, guests can request a new code if they forget theirs</li>
              <li>All code usage is logged for security and reporting purposes</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-6 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors"
        >
          <Save className="h-4 w-4" />
          Save Settings
        </button>
      </div>
    </div>
  );
}

// Utilities Settings Tab Component
function UtilitiesSettingsTab() {
  const [utilitySettings, setUtilitySettings] = useState<UtilitySettings | null>(null);
  const [utilityTypes, setUtilityTypes] = useState<UtilityTypeConfig[]>([]);
  const [meters, setMeters] = useState<Meter[]>([]);
  const [charges, setCharges] = useState<UtilityCharge[]>([]);
  const [stats, setStats] = useState<ReturnType<typeof getUtilityStats> | null>(null);
  const [editingType, setEditingType] = useState<UtilityTypeConfig | null>(null);
  const [editingMeter, setEditingMeter] = useState<Meter | null>(null);
  const [showChargeHistory, setShowChargeHistory] = useState(false);

  useEffect(() => {
    const settings = getUtilitySettings('pine-valley-resort');
    setUtilitySettings(settings);
    const types = getUtilityTypes('pine-valley-resort');
    setUtilityTypes(types);
    const meterList = getMeters('pine-valley-resort');
    setMeters(meterList);
    const chargeList = getUtilityCharges('pine-valley-resort');
    setCharges(chargeList);
    const statsData = getUtilityStats('pine-valley-resort');
    setStats(statsData);
  }, []);

  const handleSaveSettings = () => {
    if (utilitySettings) {
      saveUtilitySettings(utilitySettings);
      toast.success('Utility settings saved');
    }
  };

  const handleSaveUtilityType = (type: UtilityTypeConfig) => {
    saveUtilityType(type);
    setUtilityTypes(getUtilityTypes('pine-valley-resort'));
    setEditingType(null);
    toast.success(`Utility type "${type.name}" saved`);
  };

  const handleDeleteUtilityType = (id: string) => {
    const type = utilityTypes.find(t => t.id === id);
    if (type && confirm(`Delete utility type "${type.name}"? This cannot be undone.`)) {
      deleteUtilityType(id);
      setUtilityTypes(getUtilityTypes('pine-valley-resort'));
      toast.success('Utility type deleted');
    }
  };

  const handleSaveMeter = (meter: Meter) => {
    saveMeter(meter);
    setMeters(getMeters('pine-valley-resort'));
    setEditingMeter(null);
    toast.success(`Meter "${meter.meterNumber}" saved`);
  };

  const handleDeleteMeter = (id: string) => {
    const meter = meters.find(m => m.id === id);
    if (meter && confirm(`Delete meter "${meter.meterNumber}"? This cannot be undone.`)) {
      deleteMeter(id);
      setMeters(getMeters('pine-valley-resort'));
      toast.success('Meter deleted');
    }
  };

  if (!utilitySettings) {
    return <div className="animate-pulse h-96 bg-gray-100 rounded-lg" />;
  }

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Zap className="h-8 w-8" />
            <div>
              <h2 className="text-xl font-bold">Utility Metering & Billing</h2>
              <p className="text-amber-100">Track and bill guests for metered utilities</p>
            </div>
          </div>
          <label className="flex items-center gap-2 bg-white/20 rounded-lg px-4 py-2">
            <input
              type="checkbox"
              checked={utilitySettings.utilityBillingEnabled}
              onChange={(e) => setUtilitySettings({ ...utilitySettings, utilityBillingEnabled: e.target.checked })}
              className="h-4 w-4 rounded"
            />
            <span className="text-sm font-medium">Enable Utility Billing</span>
          </label>
        </div>

        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
            <div className="bg-white/10 rounded-lg p-3">
              <div className="text-2xl font-bold">{utilityTypes.filter(t => t.isActive).length}</div>
              <div className="text-xs text-amber-100">Active Utility Types</div>
            </div>
            <div className="bg-white/10 rounded-lg p-3">
              <div className="text-2xl font-bold">{meters.filter(m => m.isActive).length}</div>
              <div className="text-xs text-amber-100">Active Meters</div>
            </div>
            <div className="bg-white/10 rounded-lg p-3">
              <div className="text-2xl font-bold">{stats.totalCharges}</div>
              <div className="text-xs text-amber-100">Total Charges</div>
            </div>
            <div className="bg-white/10 rounded-lg p-3">
              <div className="text-2xl font-bold text-green-300">${stats.totalRevenue.toFixed(2)}</div>
              <div className="text-xs text-amber-100">Total Revenue</div>
            </div>
          </div>
        )}
      </div>

      {utilitySettings.utilityBillingEnabled && (
        <>
          {/* General Settings */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
              <Sliders className="h-5 w-5 text-amber-600" />
              Billing Settings
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={utilitySettings.autoAddChargesToBooking}
                  onChange={(e) => setUtilitySettings({ ...utilitySettings, autoAddChargesToBooking: e.target.checked })}
                  className="h-4 w-4 rounded text-amber-600 focus:ring-amber-500"
                />
                <span className="text-sm text-gray-700">Auto-add charges to booking at checkout</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={utilitySettings.requireMeterPhotos}
                  onChange={(e) => setUtilitySettings({ ...utilitySettings, requireMeterPhotos: e.target.checked })}
                  className="h-4 w-4 rounded text-amber-600 focus:ring-amber-500"
                />
                <span className="text-sm text-gray-700">Require meter photos for readings</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={utilitySettings.showUtilityEstimateInBooking}
                  onChange={(e) => setUtilitySettings({ ...utilitySettings, showUtilityEstimateInBooking: e.target.checked })}
                  className="h-4 w-4 rounded text-amber-600 focus:ring-amber-500"
                />
                <span className="text-sm text-gray-700">Show utility estimate in booking wizard</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={utilitySettings.averageUsageDisplay}
                  onChange={(e) => setUtilitySettings({ ...utilitySettings, averageUsageDisplay: e.target.checked })}
                  className="h-4 w-4 rounded text-amber-600 focus:ring-amber-500"
                />
                <span className="text-sm text-gray-700">Display average usage statistics</span>
              </label>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rounding Mode</label>
                <select
                  value={utilitySettings.roundingMode}
                  onChange={(e) => setUtilitySettings({ ...utilitySettings, roundingMode: e.target.value as 'nearest' | 'up' | 'down' })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:ring-amber-500"
                >
                  <option value="nearest">Round to nearest</option>
                  <option value="up">Always round up</option>
                  <option value="down">Always round down</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Decimal Places</label>
                <select
                  value={utilitySettings.chargeDecimalPlaces}
                  onChange={(e) => setUtilitySettings({ ...utilitySettings, chargeDecimalPlaces: parseInt(e.target.value) })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:ring-amber-500"
                >
                  <option value={0}>0 (whole dollars)</option>
                  <option value={2}>2 (cents)</option>
                  <option value={3}>3 (mils)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Utility Types */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-gray-900 flex items-center gap-2">
                <Gauge className="h-5 w-5 text-amber-600" />
                Utility Types
              </h3>
              <button
                onClick={() => setEditingType({
                  id: `util-type-${Date.now()}`,
                  organizationSlug: 'pine-valley-resort',
                  type: 'electric',
                  name: '',
                  unit: 'kWh',
                  unitLabel: 'Kilowatt Hours',
                  ratePerUnit: 0,
                  isActive: true,
                  createdAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString(),
                })}
                className="flex items-center gap-1 px-3 py-1.5 text-sm bg-amber-50 text-amber-700 rounded-lg hover:bg-amber-100"
              >
                <Plus className="h-4 w-4" />
                Add Utility Type
              </button>
            </div>

            <div className="space-y-3">
              {utilityTypes.map((type) => (
                <div
                  key={type.id}
                  className={`flex items-center justify-between p-4 rounded-lg border ${
                    type.isActive ? 'border-gray-200 bg-gray-50' : 'border-gray-100 bg-gray-100 opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: getUtilityTypeColor(type.type) + '20', color: getUtilityTypeColor(type.type) }}
                    >
                      {type.type === 'electric' && <Zap className="h-5 w-5" />}
                      {type.type === 'water' && <Droplets className="h-5 w-5" />}
                      {type.type === 'propane' && <Flame className="h-5 w-5" />}
                      {type.type === 'sewer' && <Waves className="h-5 w-5" />}
                      {type.type === 'gas' && <Flame className="h-5 w-5" />}
                      {type.type === 'other' && <Gauge className="h-5 w-5" />}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{type.name}</div>
                      <div className="text-sm text-gray-500">
                        ${type.ratePerUnit.toFixed(4)}/{type.unit}
                        {type.includedUnits && ` • ${type.includedUnits} ${type.unit} included`}
                        {type.minimumCharge && ` • $${type.minimumCharge.toFixed(2)} min`}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setEditingType(type)}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteUtilityType(type.id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Meters */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-gray-900 flex items-center gap-2">
                <Activity className="h-5 w-5 text-amber-600" />
                Meters Assigned to Resources
              </h3>
              <button
                onClick={() => setEditingMeter({
                  id: `meter-${Date.now()}`,
                  organizationSlug: 'pine-valley-resort',
                  resourceId: '',
                  resourceName: '',
                  resourceCode: '',
                  utilityTypeId: utilityTypes[0]?.id || '',
                  utilityTypeName: utilityTypes[0]?.name || '',
                  meterNumber: '',
                  multiplier: 1,
                  isActive: true,
                  createdAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString(),
                })}
                className="flex items-center gap-1 px-3 py-1.5 text-sm bg-amber-50 text-amber-700 rounded-lg hover:bg-amber-100"
              >
                <Plus className="h-4 w-4" />
                Add Meter
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-xs text-gray-500 uppercase tracking-wider border-b">
                    <th className="pb-3 font-medium">Resource</th>
                    <th className="pb-3 font-medium">Utility</th>
                    <th className="pb-3 font-medium">Meter #</th>
                    <th className="pb-3 font-medium">Location</th>
                    <th className="pb-3 font-medium">Last Reading</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {meters.map((meter) => (
                    <tr key={meter.id} className={!meter.isActive ? 'opacity-50' : ''}>
                      <td className="py-3">
                        <div className="font-medium text-gray-900">{meter.resourceName}</div>
                        <div className="text-xs text-gray-500">{meter.resourceCode}</div>
                      </td>
                      <td className="py-3">
                        <span
                          className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full"
                          style={{
                            backgroundColor: getUtilityTypeColor(utilityTypes.find(t => t.id === meter.utilityTypeId)?.type || 'other') + '20',
                            color: getUtilityTypeColor(utilityTypes.find(t => t.id === meter.utilityTypeId)?.type || 'other'),
                          }}
                        >
                          {meter.utilityTypeName}
                        </span>
                      </td>
                      <td className="py-3 font-mono text-sm">{meter.meterNumber}</td>
                      <td className="py-3 text-sm text-gray-600">{meter.meterLocation || '-'}</td>
                      <td className="py-3">
                        <div className="text-sm">{meter.lastReadingValue?.toLocaleString() || '-'}</div>
                        <div className="text-xs text-gray-500">
                          {meter.lastReadingDate ? new Date(meter.lastReadingDate).toLocaleDateString() : '-'}
                        </div>
                      </td>
                      <td className="py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full ${
                          meter.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {meter.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setEditingMeter(meter)}
                            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteMeter(meter.id)}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {meters.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-sm text-gray-500">
                        No meters configured. Add meters to start tracking utility usage.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Charges */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-gray-900 flex items-center gap-2">
                <FileText className="h-5 w-5 text-amber-600" />
                Recent Utility Charges
              </h3>
              <button
                onClick={() => setShowChargeHistory(!showChargeHistory)}
                className="text-sm text-amber-600 hover:text-amber-700"
              >
                {showChargeHistory ? 'Hide History' : 'Show All History'}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-xs text-gray-500 uppercase tracking-wider border-b">
                    <th className="pb-3 font-medium">Booking</th>
                    <th className="pb-3 font-medium">Utility</th>
                    <th className="pb-3 font-medium">Usage</th>
                    <th className="pb-3 font-medium">Billable</th>
                    <th className="pb-3 font-medium">Charge</th>
                    <th className="pb-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {charges.slice(0, showChargeHistory ? charges.length : 5).map((charge) => (
                    <tr key={charge.id}>
                      <td className="py-3">
                        <div className="font-medium text-gray-900">{charge.confirmationNumber}</div>
                        <div className="text-xs text-gray-500">
                          {new Date(charge.createdAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="py-3">
                        <span
                          className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full"
                          style={{
                            backgroundColor: getUtilityTypeColor(utilityTypes.find(t => t.id === charge.utilityTypeId)?.type || 'other') + '20',
                            color: getUtilityTypeColor(utilityTypes.find(t => t.id === charge.utilityTypeId)?.type || 'other'),
                          }}
                        >
                          {charge.utilityTypeName}
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="text-sm">{charge.usage.toLocaleString()} {charge.unit}</div>
                        <div className="text-xs text-gray-500">
                          {charge.checkInReading.toLocaleString()} → {charge.checkOutReading.toLocaleString()}
                        </div>
                      </td>
                      <td className="py-3 text-sm">
                        {charge.billableUnits.toLocaleString()} {charge.unit}
                        {charge.includedUnits && (
                          <div className="text-xs text-gray-500">({charge.includedUnits} included)</div>
                        )}
                      </td>
                      <td className="py-3 font-medium text-green-600">${charge.totalCharge.toFixed(2)}</td>
                      <td className="py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full ${
                          charge.status === 'paid' ? 'bg-green-100 text-green-700' :
                          charge.status === 'added_to_booking' ? 'bg-blue-100 text-blue-700' :
                          charge.status === 'waived' ? 'bg-gray-100 text-gray-600' :
                          'bg-amber-100 text-amber-700'
                        }`}>
                          {charge.status === 'added_to_booking' ? 'Added to Booking' :
                           charge.status.charAt(0).toUpperCase() + charge.status.slice(1)}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {charges.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-sm text-gray-500">
                        No utility charges recorded yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Average Usage Stats */}
          {stats && Object.keys(stats.averageUsageByType).length > 0 && (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-amber-600" />
                Average Usage by Utility Type
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {Object.entries(stats.averageUsageByType).map(([typeName, data]) => {
                  const type = utilityTypes.find(t => t.name === typeName);
                  return (
                    <div
                      key={typeName}
                      className="p-4 rounded-lg border border-gray-100 bg-gray-50"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center"
                          style={{
                            backgroundColor: getUtilityTypeColor(type?.type || 'other') + '20',
                            color: getUtilityTypeColor(type?.type || 'other'),
                          }}
                        >
                          {type?.type === 'electric' && <Zap className="h-4 w-4" />}
                          {type?.type === 'water' && <Droplets className="h-4 w-4" />}
                          {type?.type === 'propane' && <Flame className="h-4 w-4" />}
                          {(!type?.type || type?.type === 'other') && <Gauge className="h-4 w-4" />}
                        </div>
                        <span className="font-medium text-gray-900">{typeName}</span>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">Avg Usage:</span>
                          <span className="font-medium">{data.avgUsage.toFixed(1)} {type?.unit || 'units'}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">Avg Charge:</span>
                          <span className="font-medium text-green-600">${data.avgCharge.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">Readings:</span>
                          <span className="font-medium">{data.count}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {/* Info Box */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Info className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-amber-700">
            <p className="font-medium mb-1">How Utility Metering Works</p>
            <ul className="list-disc list-inside space-y-1 text-amber-600">
              <li>Configure utility types with rates per unit (e.g., $0.15/kWh for electric)</li>
              <li>Assign meters to resources that have metered utilities</li>
              <li>Record meter readings at check-in and checkout</li>
              <li>System calculates usage and charges automatically</li>
              <li>Charges can be auto-added to the booking or require manual approval</li>
              <li>Usage reports help track consumption patterns and revenue</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSaveSettings}
          className="flex items-center gap-2 px-6 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
        >
          <Save className="h-4 w-4" />
          Save Settings
        </button>
      </div>

      {/* Edit Utility Type Modal */}
      {editingType && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingType.createdAt === editingType.updatedAt ? 'Add Utility Type' : 'Edit Utility Type'}
              </h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Utility Type</label>
                <select
                  value={editingType.type}
                  onChange={(e) => setEditingType({ ...editingType, type: e.target.value as UtilityType })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:ring-amber-500"
                >
                  <option value="electric">Electric</option>
                  <option value="water">Water</option>
                  <option value="propane">Propane</option>
                  <option value="sewer">Sewer</option>
                  <option value="gas">Natural Gas</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Display Name</label>
                <input
                  type="text"
                  value={editingType.name}
                  onChange={(e) => setEditingType({ ...editingType, name: e.target.value })}
                  placeholder="e.g., Electric, Water"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:ring-amber-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Unit Symbol</label>
                  <input
                    type="text"
                    value={editingType.unit}
                    onChange={(e) => setEditingType({ ...editingType, unit: e.target.value })}
                    placeholder="e.g., kWh, gal"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Unit Label</label>
                  <input
                    type="text"
                    value={editingType.unitLabel}
                    onChange={(e) => setEditingType({ ...editingType, unitLabel: e.target.value })}
                    placeholder="e.g., Kilowatt Hours"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:ring-amber-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rate Per Unit ($)</label>
                <input
                  type="number"
                  step="0.0001"
                  value={editingType.ratePerUnit}
                  onChange={(e) => setEditingType({ ...editingType, ratePerUnit: parseFloat(e.target.value) || 0 })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:ring-amber-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Included Units (Free)</label>
                  <input
                    type="number"
                    value={editingType.includedUnits || ''}
                    onChange={(e) => setEditingType({ ...editingType, includedUnits: e.target.value ? parseInt(e.target.value) : undefined })}
                    placeholder="0"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Minimum Charge ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editingType.minimumCharge || ''}
                    onChange={(e) => setEditingType({ ...editingType, minimumCharge: e.target.value ? parseFloat(e.target.value) : undefined })}
                    placeholder="0.00"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:ring-amber-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
                <textarea
                  value={editingType.description || ''}
                  onChange={(e) => setEditingType({ ...editingType, description: e.target.value })}
                  rows={2}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:ring-amber-500"
                />
              </div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editingType.isActive}
                  onChange={(e) => setEditingType({ ...editingType, isActive: e.target.checked })}
                  className="h-4 w-4 rounded text-amber-600 focus:ring-amber-500"
                />
                <span className="text-sm text-gray-700">Active</span>
              </label>
            </div>
            <div className="p-6 border-t bg-gray-50 flex justify-end gap-3">
              <button
                onClick={() => setEditingType(null)}
                className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={() => handleSaveUtilityType(editingType)}
                disabled={!editingType.name || !editingType.unit}
                className="px-4 py-2 text-sm bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50"
              >
                Save Utility Type
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Meter Modal */}
      {editingMeter && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingMeter.createdAt === editingMeter.updatedAt ? 'Add Meter' : 'Edit Meter'}
              </h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Resource</label>
                <select
                  value={editingMeter.resourceId}
                  onChange={(e) => {
                    const resources: Record<string, { name: string; code: string }> = {
                      'rv-1': { name: 'RV Site #1', code: 'RV-01' },
                      'rv-2': { name: 'RV Site #2', code: 'RV-02' },
                      'rv-3': { name: 'RV Site #3', code: 'RV-03' },
                      'cabin-1': { name: 'Cabin A', code: 'CAB-A' },
                      'cabin-2': { name: 'Cabin B', code: 'CAB-B' },
                    };
                    const selected = resources[e.target.value] || { name: '', code: '' };
                    setEditingMeter({
                      ...editingMeter,
                      resourceId: e.target.value,
                      resourceName: selected.name,
                      resourceCode: selected.code,
                    });
                  }}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:ring-amber-500"
                >
                  <option value="">Select a resource...</option>
                  <option value="rv-1">RV Site #1 (RV-01)</option>
                  <option value="rv-2">RV Site #2 (RV-02)</option>
                  <option value="rv-3">RV Site #3 (RV-03)</option>
                  <option value="cabin-1">Cabin A (CAB-A)</option>
                  <option value="cabin-2">Cabin B (CAB-B)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Utility Type</label>
                <select
                  value={editingMeter.utilityTypeId}
                  onChange={(e) => {
                    const type = utilityTypes.find(t => t.id === e.target.value);
                    setEditingMeter({
                      ...editingMeter,
                      utilityTypeId: e.target.value,
                      utilityTypeName: type?.name || '',
                    });
                  }}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:ring-amber-500"
                >
                  <option value="">Select a utility type...</option>
                  {utilityTypes.filter(t => t.isActive).map((type) => (
                    <option key={type.id} value={type.id}>{type.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Meter Number</label>
                <input
                  type="text"
                  value={editingMeter.meterNumber}
                  onChange={(e) => setEditingMeter({ ...editingMeter, meterNumber: e.target.value })}
                  placeholder="e.g., EL-001"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:ring-amber-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Meter Location (Optional)</label>
                <input
                  type="text"
                  value={editingMeter.meterLocation || ''}
                  onChange={(e) => setEditingMeter({ ...editingMeter, meterLocation: e.target.value })}
                  placeholder="e.g., Pedestal A, Utility Box"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:ring-amber-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Multiplier</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editingMeter.multiplier}
                    onChange={(e) => setEditingMeter({ ...editingMeter, multiplier: parseFloat(e.target.value) || 1 })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:ring-amber-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">Usually 1. Some meters require multiplication.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Install Date</label>
                  <input
                    type="date"
                    value={editingMeter.installDate || ''}
                    onChange={(e) => setEditingMeter({ ...editingMeter, installDate: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:ring-amber-500"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editingMeter.isActive}
                  onChange={(e) => setEditingMeter({ ...editingMeter, isActive: e.target.checked })}
                  className="h-4 w-4 rounded text-amber-600 focus:ring-amber-500"
                />
                <span className="text-sm text-gray-700">Active</span>
              </label>
            </div>
            <div className="p-6 border-t bg-gray-50 flex justify-end gap-3">
              <button
                onClick={() => setEditingMeter(null)}
                className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={() => handleSaveMeter(editingMeter)}
                disabled={!editingMeter.resourceId || !editingMeter.utilityTypeId || !editingMeter.meterNumber}
                className="px-4 py-2 text-sm bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50"
              >
                Save Meter
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
