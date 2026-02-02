'use client';

// Emergency Contact Store - manages emergency contact information for bookings

export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  alternatePhone?: string;
  email?: string;
  notes?: string;
}

export interface BookingEmergencyContacts {
  bookingId: string;
  confirmationNumber: string;
  organizationSlug: string;
  contacts: EmergencyContact[];
  createdAt: string;
  updatedAt: string;
}

export interface EmergencyContactSettings {
  organizationSlug: string;
  emergencyContactEnabled: boolean;
  emergencyContactRequired: boolean;
  minContacts: number;
  maxContacts: number;
  requireRelationship: boolean;
  requireAlternatePhone: boolean;
  requireEmail: boolean;
  emergencyPolicyText: string;
}

// Guest emergency contact profiles - persists across bookings
export interface GuestEmergencyProfile {
  guestEmail: string;
  organizationSlug: string;
  contacts: EmergencyContact[];
  updatedAt: string;
}

const EMERGENCY_SETTINGS_KEY = 'oms_emergency_contact_settings';
const BOOKING_EMERGENCY_KEY = 'oms_booking_emergency_contacts';
const GUEST_EMERGENCY_KEY = 'oms_guest_emergency_profiles';

function getDefaultEmergencySettings(): EmergencyContactSettings[] {
  return [
    {
      organizationSlug: 'demo-campground',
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
    },
  ];
}

function getDefaultBookingEmergencyContacts(): BookingEmergencyContacts[] {
  return [
    {
      bookingId: 'booking-1',
      confirmationNumber: 'BK-2025-100003',
      organizationSlug: 'demo-campground',
      contacts: [
        {
          id: 'ec-1',
          name: 'Jane Smith',
          relationship: 'Spouse',
          phone: '(555) 987-6543',
          alternatePhone: '(555) 555-1234',
          email: 'jane.smith@example.com',
          notes: 'Available anytime',
        },
      ],
      createdAt: '2025-12-20T10:00:00Z',
      updatedAt: '2025-12-20T10:00:00Z',
    },
  ];
}

function getDefaultGuestEmergencyProfiles(): GuestEmergencyProfile[] {
  return [
    {
      guestEmail: 'returning@example.com',
      organizationSlug: 'demo-campground',
      contacts: [
        {
          id: 'guest-ec-1',
          name: 'Emergency Contact Person',
          relationship: 'Parent',
          phone: '(555) 111-2222',
          notes: 'Primary emergency contact',
        },
      ],
      updatedAt: '2025-12-20T10:00:00Z',
    },
  ];
}

// ============================================
// EMERGENCY CONTACT SETTINGS MANAGEMENT
// ============================================

export function getEmergencyContactSettings(organizationSlug: string): EmergencyContactSettings | null {
  if (typeof window === 'undefined') {
    const defaults = getDefaultEmergencySettings();
    return defaults.find(s => s.organizationSlug === organizationSlug) || null;
  }

  const stored = localStorage.getItem(EMERGENCY_SETTINGS_KEY);
  let settings: EmergencyContactSettings[];

  if (!stored) {
    settings = getDefaultEmergencySettings();
    localStorage.setItem(EMERGENCY_SETTINGS_KEY, JSON.stringify(settings));
  } else {
    try {
      settings = JSON.parse(stored);
    } catch {
      settings = getDefaultEmergencySettings();
    }
  }

  return settings.find(s => s.organizationSlug === organizationSlug) || null;
}

export function updateEmergencyContactSettings(
  organizationSlug: string,
  updates: Partial<EmergencyContactSettings>
): EmergencyContactSettings {
  const stored = localStorage.getItem(EMERGENCY_SETTINGS_KEY);
  let settings: EmergencyContactSettings[];

  try {
    settings = stored ? JSON.parse(stored) : getDefaultEmergencySettings();
  } catch {
    settings = getDefaultEmergencySettings();
  }

  const index = settings.findIndex(s => s.organizationSlug === organizationSlug);

  if (index >= 0) {
    const existing = settings[index];
    if (!existing) {
      throw new Error('Settings not found');
    }
    settings[index] = { ...existing, ...updates };
  } else {
    // Create new settings for this org
    settings.push({
      organizationSlug,
      emergencyContactEnabled: true,
      emergencyContactRequired: false,
      minContacts: 1,
      maxContacts: 2,
      requireRelationship: true,
      requireAlternatePhone: false,
      requireEmail: false,
      emergencyPolicyText: '',
      ...updates,
    });
  }

  localStorage.setItem(EMERGENCY_SETTINGS_KEY, JSON.stringify(settings));
  return settings.find(s => s.organizationSlug === organizationSlug)!;
}

// ============================================
// BOOKING EMERGENCY CONTACTS MANAGEMENT
// ============================================

export function getBookingEmergencyContacts(confirmationNumber: string): BookingEmergencyContacts | null {
  if (typeof window === 'undefined') {
    const defaults = getDefaultBookingEmergencyContacts();
    return defaults.find(b => b.confirmationNumber === confirmationNumber) || null;
  }

  const stored = localStorage.getItem(BOOKING_EMERGENCY_KEY);
  let bookingContacts: BookingEmergencyContacts[];

  if (!stored) {
    bookingContacts = getDefaultBookingEmergencyContacts();
    localStorage.setItem(BOOKING_EMERGENCY_KEY, JSON.stringify(bookingContacts));
  } else {
    try {
      bookingContacts = JSON.parse(stored);
    } catch {
      bookingContacts = getDefaultBookingEmergencyContacts();
    }
  }

  return bookingContacts.find(b => b.confirmationNumber === confirmationNumber) || null;
}

export function getAllBookingEmergencyContacts(organizationSlug: string): BookingEmergencyContacts[] {
  if (typeof window === 'undefined') {
    return getDefaultBookingEmergencyContacts().filter(b => b.organizationSlug === organizationSlug);
  }

  const stored = localStorage.getItem(BOOKING_EMERGENCY_KEY);
  let bookingContacts: BookingEmergencyContacts[];

  if (!stored) {
    bookingContacts = getDefaultBookingEmergencyContacts();
    localStorage.setItem(BOOKING_EMERGENCY_KEY, JSON.stringify(bookingContacts));
  } else {
    try {
      bookingContacts = JSON.parse(stored);
    } catch {
      bookingContacts = getDefaultBookingEmergencyContacts();
    }
  }

  return bookingContacts.filter(b => b.organizationSlug === organizationSlug);
}

export function addBookingEmergencyContacts(
  bookingId: string,
  confirmationNumber: string,
  organizationSlug: string,
  contacts: EmergencyContact[]
): BookingEmergencyContacts {
  const stored = localStorage.getItem(BOOKING_EMERGENCY_KEY);
  let bookingContacts: BookingEmergencyContacts[];

  try {
    bookingContacts = stored ? JSON.parse(stored) : getDefaultBookingEmergencyContacts();
  } catch {
    bookingContacts = getDefaultBookingEmergencyContacts();
  }

  const newBookingContacts: BookingEmergencyContacts = {
    bookingId,
    confirmationNumber,
    organizationSlug,
    contacts,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // Update or add
  const existingIndex = bookingContacts.findIndex(b => b.confirmationNumber === confirmationNumber);
  if (existingIndex >= 0) {
    bookingContacts[existingIndex] = newBookingContacts;
  } else {
    bookingContacts.push(newBookingContacts);
  }

  localStorage.setItem(BOOKING_EMERGENCY_KEY, JSON.stringify(bookingContacts));
  return newBookingContacts;
}

export function updateBookingEmergencyContacts(
  confirmationNumber: string,
  contacts: EmergencyContact[]
): BookingEmergencyContacts | null {
  const stored = localStorage.getItem(BOOKING_EMERGENCY_KEY);
  let bookingContacts: BookingEmergencyContacts[];

  try {
    bookingContacts = stored ? JSON.parse(stored) : getDefaultBookingEmergencyContacts();
  } catch {
    bookingContacts = getDefaultBookingEmergencyContacts();
  }

  const existingIndex = bookingContacts.findIndex(b => b.confirmationNumber === confirmationNumber);
  if (existingIndex < 0) {
    return null;
  }

  const existing = bookingContacts[existingIndex];
  if (!existing) return null;

  bookingContacts[existingIndex] = {
    ...existing,
    contacts,
    updatedAt: new Date().toISOString(),
  };

  localStorage.setItem(BOOKING_EMERGENCY_KEY, JSON.stringify(bookingContacts));
  return bookingContacts[existingIndex];
}

// ============================================
// GUEST EMERGENCY PROFILES
// ============================================

export function getGuestEmergencyProfile(guestEmail: string, organizationSlug: string): GuestEmergencyProfile | null {
  if (typeof window === 'undefined') {
    const defaults = getDefaultGuestEmergencyProfiles();
    return defaults.find(p =>
      p.guestEmail.toLowerCase() === guestEmail.toLowerCase() &&
      p.organizationSlug === organizationSlug
    ) || null;
  }

  const stored = localStorage.getItem(GUEST_EMERGENCY_KEY);
  let profiles: GuestEmergencyProfile[];

  if (!stored) {
    profiles = getDefaultGuestEmergencyProfiles();
    localStorage.setItem(GUEST_EMERGENCY_KEY, JSON.stringify(profiles));
  } else {
    try {
      profiles = JSON.parse(stored);
    } catch {
      profiles = getDefaultGuestEmergencyProfiles();
    }
  }

  return profiles.find(p =>
    p.guestEmail.toLowerCase() === guestEmail.toLowerCase() &&
    p.organizationSlug === organizationSlug
  ) || null;
}

export function updateGuestEmergencyProfile(
  guestEmail: string,
  organizationSlug: string,
  contacts: EmergencyContact[]
): GuestEmergencyProfile {
  const stored = localStorage.getItem(GUEST_EMERGENCY_KEY);
  let profiles: GuestEmergencyProfile[];

  try {
    profiles = stored ? JSON.parse(stored) : getDefaultGuestEmergencyProfiles();
  } catch {
    profiles = getDefaultGuestEmergencyProfiles();
  }

  const existingIndex = profiles.findIndex(p =>
    p.guestEmail.toLowerCase() === guestEmail.toLowerCase() &&
    p.organizationSlug === organizationSlug
  );

  const updatedProfile: GuestEmergencyProfile = {
    guestEmail: guestEmail.toLowerCase(),
    organizationSlug,
    contacts,
    updatedAt: new Date().toISOString(),
  };

  if (existingIndex >= 0) {
    profiles[existingIndex] = updatedProfile;
  } else {
    profiles.push(updatedProfile);
  }

  localStorage.setItem(GUEST_EMERGENCY_KEY, JSON.stringify(profiles));
  return updatedProfile;
}

// ============================================
// VALIDATION
// ============================================

export function validateEmergencyContact(
  contact: Partial<EmergencyContact>,
  settings: EmergencyContactSettings
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!contact.name?.trim()) {
    errors.push('Contact name is required');
  }

  if (settings.requireRelationship && !contact.relationship?.trim()) {
    errors.push('Relationship is required');
  }

  if (!contact.phone?.trim()) {
    errors.push('Phone number is required');
  } else {
    // Basic phone validation - allow various formats
    const phoneRegex = /^[\d\s\-\+\(\)]{7,20}$/;
    if (!phoneRegex.test(contact.phone.trim())) {
      errors.push('Invalid phone number format');
    }
  }

  if (settings.requireAlternatePhone && !contact.alternatePhone?.trim()) {
    errors.push('Alternate phone number is required');
  }

  if (settings.requireEmail) {
    if (!contact.email?.trim()) {
      errors.push('Email is required');
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(contact.email.trim())) {
        errors.push('Invalid email format');
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function validateBookingEmergencyContacts(
  contacts: EmergencyContact[],
  settings: EmergencyContactSettings
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (settings.emergencyContactRequired && contacts.length < settings.minContacts) {
    errors.push(`At least ${settings.minContacts} emergency contact${settings.minContacts > 1 ? 's are' : ' is'} required`);
  }

  if (contacts.length > settings.maxContacts) {
    errors.push(`Maximum ${settings.maxContacts} emergency contacts allowed`);
  }

  contacts.forEach((contact, index) => {
    const contactValidation = validateEmergencyContact(contact, settings);
    if (!contactValidation.valid) {
      contactValidation.errors.forEach(err => {
        errors.push(`Contact ${index + 1} (${contact.name || 'unnamed'}): ${err}`);
      });
    }
  });

  return {
    valid: errors.length === 0,
    errors,
  };
}

// Helper to check if bookings have emergency contacts
export function getBookingsWithEmergencyContacts(organizationSlug: string): string[] {
  const allContacts = getAllBookingEmergencyContacts(organizationSlug);
  return allContacts
    .filter(bc => bc.contacts.length > 0)
    .map(bc => bc.confirmationNumber);
}

// ============================================
// EMERGENCY CONTACT REPORT
// ============================================

export interface EmergencyContactReportEntry {
  confirmationNumber: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  resourceName: string;
  checkIn: string;
  checkOut: string;
  status: string;
  emergencyContacts: EmergencyContact[];
}

export function generateEmergencyContactReport(
  organizationSlug: string,
  bookings: Array<{
    confirmationNumber: string;
    guestFirstName: string;
    guestLastName: string;
    guestEmail: string;
    guestPhone: string;
    resourceName: string;
    checkIn: string;
    checkOut: string;
    status: string;
  }>
): EmergencyContactReportEntry[] {
  const allContacts = getAllBookingEmergencyContacts(organizationSlug);

  return bookings.map(booking => {
    const bookingContacts = allContacts.find(bc => bc.confirmationNumber === booking.confirmationNumber);

    return {
      confirmationNumber: booking.confirmationNumber,
      guestName: `${booking.guestFirstName} ${booking.guestLastName}`,
      guestEmail: booking.guestEmail,
      guestPhone: booking.guestPhone,
      resourceName: booking.resourceName,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      status: booking.status,
      emergencyContacts: bookingContacts?.contacts || [],
    };
  });
}

// Common relationship options
export const RELATIONSHIP_OPTIONS = [
  'Spouse',
  'Partner',
  'Parent',
  'Child (Adult)',
  'Sibling',
  'Friend',
  'Neighbor',
  'Coworker',
  'Other Relative',
  'Other',
];
