'use client';

// Guest Registration Card Store - manages registration card settings and records

export interface RegistrationCardSettings {
  id: string;
  organizationSlug: string;
  enabled: boolean;
  jurisdictionName: string;
  retentionDays: number;
  requireDigitalSignature: boolean;

  // Required fields configuration
  requiredFields: {
    fullName: boolean;
    email: boolean;
    phone: boolean;
    address: boolean;
    idType: boolean;
    idNumber: boolean;
    dateOfBirth: boolean;
    nationality: boolean;
    vehicleLicense: boolean;
    vehicleMake: boolean;
    vehicleModel: boolean;
    numberOfGuests: boolean;
    purposeOfVisit: boolean;
    emergencyContact: boolean;
  };

  // ID Types accepted
  acceptedIdTypes: ('passport' | 'drivers_license' | 'national_id' | 'military_id' | 'other')[];

  // Compliance notes
  complianceNotes: string;
  lastUpdated: string;
}

export interface RegistrationCard {
  id: string;
  organizationSlug: string;
  bookingId: string;
  confirmationNumber: string;
  guestName: string;
  guestEmail: string;
  resourceName: string;
  checkInDate: string;
  checkOutDate: string;

  // Registration data
  fullName: string;
  email: string;
  phone: string;
  address: string;
  idType: string;
  idNumber: string;
  dateOfBirth?: string;
  nationality?: string;
  vehicleLicense?: string;
  vehicleMake?: string;
  vehicleModel?: string;
  numberOfGuests: number;
  purposeOfVisit?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;

  // Signature
  signatureData?: string; // Base64 encoded signature image
  signedAt?: string;
  signedByIp?: string;

  // Status
  status: 'pending' | 'completed' | 'archived';
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

const SETTINGS_KEY = 'oms_registration_card_settings';
const CARDS_KEY = 'oms_registration_cards';

// Default settings
function getDefaultSettings(organizationSlug: string): RegistrationCardSettings {
  return {
    id: `settings-${organizationSlug}`,
    organizationSlug,
    enabled: true,
    jurisdictionName: 'Default Jurisdiction',
    retentionDays: 365,
    requireDigitalSignature: true,
    requiredFields: {
      fullName: true,
      email: true,
      phone: true,
      address: true,
      idType: true,
      idNumber: true,
      dateOfBirth: false,
      nationality: false,
      vehicleLicense: false,
      vehicleMake: false,
      vehicleModel: false,
      numberOfGuests: true,
      purposeOfVisit: false,
      emergencyContact: false,
    },
    acceptedIdTypes: ['passport', 'drivers_license', 'national_id'],
    complianceNotes: 'Guest registration required by local hospitality regulations.',
    lastUpdated: new Date().toISOString(),
  };
}

// Sample registration cards
function getDefaultCards(): RegistrationCard[] {
  return [
    {
      id: 'card-1',
      organizationSlug: 'demo-campground',
      bookingId: 'booking-1',
      confirmationNumber: 'BK-2024-001',
      guestName: 'John Smith',
      guestEmail: 'john.smith@email.com',
      resourceName: 'Site A1',
      checkInDate: '2026-01-03',
      checkOutDate: '2026-01-06',
      fullName: 'John William Smith',
      email: 'john.smith@email.com',
      phone: '(555) 123-4567',
      address: '123 Main Street, Springfield, IL 62701',
      idType: 'drivers_license',
      idNumber: 'D123-4567-8901',
      dateOfBirth: '1985-06-15',
      nationality: 'USA',
      numberOfGuests: 2,
      purposeOfVisit: 'Vacation',
      emergencyContactName: 'Jane Smith',
      emergencyContactPhone: '(555) 987-6543',
      signatureData: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      signedAt: '2026-01-03T14:30:00Z',
      signedByIp: '192.168.1.1',
      status: 'completed',
      completedAt: '2026-01-03T14:30:00Z',
      createdAt: '2026-01-01T10:00:00Z',
      updatedAt: '2026-01-03T14:30:00Z',
    },
    {
      id: 'card-2',
      organizationSlug: 'demo-campground',
      bookingId: 'booking-2',
      confirmationNumber: 'BK-2024-002',
      guestName: 'Sarah Johnson',
      guestEmail: 'sarah.j@email.com',
      resourceName: 'Site A2',
      checkInDate: '2026-01-03',
      checkOutDate: '2026-01-05',
      fullName: 'Sarah Marie Johnson',
      email: 'sarah.j@email.com',
      phone: '(555) 234-5678',
      address: '456 Oak Avenue, Chicago, IL 60601',
      idType: 'passport',
      idNumber: 'P123456789',
      numberOfGuests: 1,
      signatureData: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      signedAt: '2026-01-03T15:00:00Z',
      status: 'completed',
      completedAt: '2026-01-03T15:00:00Z',
      createdAt: '2025-12-28T08:00:00Z',
      updatedAt: '2026-01-03T15:00:00Z',
    },
    {
      id: 'card-3',
      organizationSlug: 'demo-campground',
      bookingId: 'booking-3',
      confirmationNumber: 'BK-2024-003',
      guestName: 'Michael Brown',
      guestEmail: 'm.brown@email.com',
      resourceName: 'RV Site 1',
      checkInDate: '2026-01-04',
      checkOutDate: '2026-01-08',
      fullName: '',
      email: '',
      phone: '',
      address: '',
      idType: '',
      idNumber: '',
      numberOfGuests: 0,
      status: 'pending',
      createdAt: '2026-01-02T12:00:00Z',
      updatedAt: '2026-01-02T12:00:00Z',
    },
    {
      id: 'card-4',
      organizationSlug: 'demo-campground',
      bookingId: 'booking-old-1',
      confirmationNumber: 'BK-2023-500',
      guestName: 'Emily Davis',
      guestEmail: 'emily.d@email.com',
      resourceName: 'Cabin 1',
      checkInDate: '2025-06-15',
      checkOutDate: '2025-06-18',
      fullName: 'Emily Rose Davis',
      email: 'emily.d@email.com',
      phone: '(555) 345-6789',
      address: '789 Pine Road, Denver, CO 80201',
      idType: 'drivers_license',
      idNumber: 'D987-6543-2109',
      numberOfGuests: 4,
      signatureData: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      signedAt: '2025-06-15T10:00:00Z',
      status: 'archived',
      completedAt: '2025-06-15T10:00:00Z',
      createdAt: '2025-06-01T14:00:00Z',
      updatedAt: '2025-06-15T10:00:00Z',
    },
  ];
}

// Get settings
export function getRegistrationCardSettings(organizationSlug: string): RegistrationCardSettings {
  if (typeof window === 'undefined') return getDefaultSettings(organizationSlug);

  const stored = localStorage.getItem(SETTINGS_KEY);
  if (!stored) {
    const defaults = getDefaultSettings(organizationSlug);
    localStorage.setItem(SETTINGS_KEY, JSON.stringify([defaults]));
    return defaults;
  }

  try {
    const allSettings: RegistrationCardSettings[] = JSON.parse(stored);
    const orgSettings = allSettings.find(s => s.organizationSlug === organizationSlug);
    if (orgSettings) return orgSettings;

    const defaults = getDefaultSettings(organizationSlug);
    allSettings.push(defaults);
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(allSettings));
    return defaults;
  } catch {
    return getDefaultSettings(organizationSlug);
  }
}

// Save settings
export function saveRegistrationCardSettings(settings: RegistrationCardSettings): void {
  const stored = localStorage.getItem(SETTINGS_KEY);
  let allSettings: RegistrationCardSettings[] = [];

  try {
    allSettings = stored ? JSON.parse(stored) : [];
  } catch {
    allSettings = [];
  }

  const index = allSettings.findIndex(s => s.organizationSlug === settings.organizationSlug);
  const updated = { ...settings, lastUpdated: new Date().toISOString() };

  if (index >= 0) {
    allSettings[index] = updated;
  } else {
    allSettings.push(updated);
  }

  localStorage.setItem(SETTINGS_KEY, JSON.stringify(allSettings));
}

// Get registration cards
export function getRegistrationCards(organizationSlug: string): RegistrationCard[] {
  if (typeof window === 'undefined') return getDefaultCards().filter(c => c.organizationSlug === organizationSlug);

  const stored = localStorage.getItem(CARDS_KEY);
  if (!stored) {
    const defaults = getDefaultCards();
    localStorage.setItem(CARDS_KEY, JSON.stringify(defaults));
    return defaults.filter(c => c.organizationSlug === organizationSlug);
  }

  try {
    const allCards: RegistrationCard[] = JSON.parse(stored);
    return allCards.filter(c => c.organizationSlug === organizationSlug);
  } catch {
    return getDefaultCards().filter(c => c.organizationSlug === organizationSlug);
  }
}

// Get single registration card
export function getRegistrationCard(cardId: string): RegistrationCard | null {
  const stored = localStorage.getItem(CARDS_KEY);
  if (!stored) return null;

  try {
    const allCards: RegistrationCard[] = JSON.parse(stored);
    return allCards.find(c => c.id === cardId) || null;
  } catch {
    return null;
  }
}

// Get registration card by booking
export function getRegistrationCardByBooking(bookingId: string): RegistrationCard | null {
  const stored = localStorage.getItem(CARDS_KEY);
  if (!stored) return null;

  try {
    const allCards: RegistrationCard[] = JSON.parse(stored);
    return allCards.find(c => c.bookingId === bookingId) || null;
  } catch {
    return null;
  }
}

// Create registration card
export function createRegistrationCard(card: Omit<RegistrationCard, 'id' | 'createdAt' | 'updatedAt'>): RegistrationCard {
  const stored = localStorage.getItem(CARDS_KEY);
  let allCards: RegistrationCard[] = [];

  try {
    allCards = stored ? JSON.parse(stored) : getDefaultCards();
  } catch {
    allCards = getDefaultCards();
  }

  const newCard: RegistrationCard = {
    ...card,
    id: `card-${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  allCards.push(newCard);
  localStorage.setItem(CARDS_KEY, JSON.stringify(allCards));
  return newCard;
}

// Update registration card
export function updateRegistrationCard(cardId: string, updates: Partial<RegistrationCard>): RegistrationCard | null {
  const stored = localStorage.getItem(CARDS_KEY);
  if (!stored) return null;

  try {
    const allCards: RegistrationCard[] = JSON.parse(stored);
    const index = allCards.findIndex(c => c.id === cardId);
    if (index === -1) return null;

    const existing = allCards[index];
    if (!existing) return null;

    const updated: RegistrationCard = {
      ...existing,
      ...updates,
      id: cardId, // Ensure ID doesn't change
      updatedAt: new Date().toISOString(),
    };

    allCards[index] = updated;
    localStorage.setItem(CARDS_KEY, JSON.stringify(allCards));
    return updated;
  } catch {
    return null;
  }
}

// Complete registration card with signature
export function completeRegistrationCard(
  cardId: string,
  signatureData: string,
  signedByIp?: string
): RegistrationCard | null {
  return updateRegistrationCard(cardId, {
    signatureData,
    signedAt: new Date().toISOString(),
    signedByIp,
    status: 'completed',
    completedAt: new Date().toISOString(),
  });
}

// Archive old registration cards
export function archiveOldCards(organizationSlug: string, olderThanDays: number): number {
  const stored = localStorage.getItem(CARDS_KEY);
  if (!stored) return 0;

  try {
    const allCards: RegistrationCard[] = JSON.parse(stored);
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);

    let archivedCount = 0;
    const updatedCards = allCards.map(card => {
      if (
        card.organizationSlug === organizationSlug &&
        card.status === 'completed' &&
        new Date(card.checkOutDate) < cutoffDate
      ) {
        archivedCount++;
        return { ...card, status: 'archived' as const, updatedAt: new Date().toISOString() };
      }
      return card;
    });

    localStorage.setItem(CARDS_KEY, JSON.stringify(updatedCards));
    return archivedCount;
  } catch {
    return 0;
  }
}

// Get statistics
export function getRegistrationCardStats(organizationSlug: string) {
  const cards = getRegistrationCards(organizationSlug);

  const total = cards.length;
  const completed = cards.filter(c => c.status === 'completed').length;
  const pending = cards.filter(c => c.status === 'pending').length;
  const archived = cards.filter(c => c.status === 'archived').length;
  const withSignature = cards.filter(c => c.signatureData).length;

  // Cards completed today
  const today = new Date().toISOString().split('T')[0];
  const completedToday = cards.filter(c =>
    c.status === 'completed' &&
    c.completedAt?.startsWith(today ?? '')
  ).length;

  // Cards pending for today's check-ins
  const pendingToday = cards.filter(c =>
    c.status === 'pending' &&
    c.checkInDate === today
  ).length;

  return {
    total,
    completed,
    pending,
    archived,
    withSignature,
    completedToday,
    pendingToday,
    completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
  };
}

// Generate printable card data
export function generatePrintableCard(card: RegistrationCard): string {
  return `
GUEST REGISTRATION CARD
========================
Confirmation: ${card.confirmationNumber}
Resource: ${card.resourceName}
Check-in: ${card.checkInDate}
Check-out: ${card.checkOutDate}

GUEST INFORMATION
-----------------
Name: ${card.fullName}
Email: ${card.email}
Phone: ${card.phone}
Address: ${card.address}

IDENTIFICATION
--------------
ID Type: ${card.idType}
ID Number: ${card.idNumber}
${card.dateOfBirth ? `Date of Birth: ${card.dateOfBirth}` : ''}
${card.nationality ? `Nationality: ${card.nationality}` : ''}

STAY DETAILS
------------
Number of Guests: ${card.numberOfGuests}
${card.purposeOfVisit ? `Purpose: ${card.purposeOfVisit}` : ''}

${card.vehicleLicense ? `
VEHICLE INFORMATION
-------------------
License: ${card.vehicleLicense}
Make: ${card.vehicleMake || 'N/A'}
Model: ${card.vehicleModel || 'N/A'}
` : ''}

${card.emergencyContactName ? `
EMERGENCY CONTACT
-----------------
Name: ${card.emergencyContactName}
Phone: ${card.emergencyContactPhone || 'N/A'}
` : ''}

SIGNATURE
---------
${card.signedAt ? `Signed: ${new Date(card.signedAt).toLocaleString()}` : 'Not signed'}

---
Generated: ${new Date().toLocaleString()}
  `.trim();
}
