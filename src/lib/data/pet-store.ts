'use client';

// Pet Store - manages pet information for bookings

export interface Pet {
  id: string;
  type: 'dog' | 'cat' | 'bird' | 'other';
  breed: string;
  name: string;
  weight: number; // in lbs
  weightUnit: 'lbs' | 'kg';
  vaccinationRecords?: string[]; // URLs or file names
  vaccinationVerified: boolean;
  notes?: string;
}

export interface BookingPets {
  bookingId: string;
  confirmationNumber: string;
  organizationSlug: string;
  pets: Pet[];
  petFeeTotal: number;
  createdAt: string;
  updatedAt: string;
}

export interface PetSettings {
  organizationSlug: string;
  petsEnabled: boolean;
  petFeePerNight: number;
  petFeeFlat: number;
  petFeeType: 'per_night' | 'flat' | 'per_pet_per_night' | 'per_pet_flat';
  maxPetsAllowed: number;
  requireVaccination: boolean;
  allowedPetTypes: ('dog' | 'cat' | 'bird' | 'other')[];
  maxPetWeight: number | null; // null = no limit
  petPolicyText: string;
  restrictedBreeds: string[];
}

const PET_SETTINGS_KEY = 'oms_pet_settings';
const BOOKING_PETS_KEY = 'oms_booking_pets';
const GUEST_PETS_KEY = 'oms_guest_pets';

// Guest pet profiles - persists across bookings
export interface GuestPetProfile {
  guestEmail: string;
  organizationSlug: string;
  pets: Pet[];
  updatedAt: string;
}

function getDefaultPetSettings(): PetSettings[] {
  return [
    {
      organizationSlug: 'demo-campground',
      petsEnabled: true,
      petFeePerNight: 15,
      petFeeFlat: 50,
      petFeeType: 'per_pet_per_night',
      maxPetsAllowed: 2,
      requireVaccination: true,
      allowedPetTypes: ['dog', 'cat'],
      maxPetWeight: 80,
      petPolicyText: `Pet Policy:
• Maximum 2 pets per site
• Dogs must be on leash at all times
• Please clean up after your pets
• Pets must have current vaccinations
• Aggressive breeds require additional approval
• No pets in common buildings or pool area
• Pet owners are responsible for any damage`,
      restrictedBreeds: ['Pit Bull', 'Rottweiler', 'Doberman'],
    },
  ];
}

function getDefaultBookingPets(): BookingPets[] {
  return [
    {
      bookingId: 'booking-1',
      confirmationNumber: 'BK-2025-100003',
      organizationSlug: 'demo-campground',
      pets: [
        {
          id: 'pet-1',
          type: 'dog',
          breed: 'Golden Retriever',
          name: 'Buddy',
          weight: 65,
          weightUnit: 'lbs',
          vaccinationVerified: true,
          notes: 'Friendly, loves swimming',
        },
      ],
      petFeeTotal: 45, // 3 nights * $15
      createdAt: '2025-12-20T10:00:00Z',
      updatedAt: '2025-12-20T10:00:00Z',
    },
  ];
}

function getDefaultGuestPetProfiles(): GuestPetProfile[] {
  return [
    {
      guestEmail: 'returning@example.com',
      organizationSlug: 'demo-campground',
      pets: [
        {
          id: 'guest-pet-1',
          type: 'dog',
          breed: 'Golden Retriever',
          name: 'Buddy',
          weight: 65,
          weightUnit: 'lbs',
          vaccinationVerified: true,
          notes: 'Friendly, loves swimming',
        },
      ],
      updatedAt: '2025-12-20T10:00:00Z',
    },
  ];
}

// ============================================
// PET SETTINGS MANAGEMENT
// ============================================

export function getPetSettings(organizationSlug: string): PetSettings | null {
  if (typeof window === 'undefined') {
    const defaults = getDefaultPetSettings();
    return defaults.find(s => s.organizationSlug === organizationSlug) || null;
  }

  const stored = localStorage.getItem(PET_SETTINGS_KEY);
  let settings: PetSettings[];

  if (!stored) {
    settings = getDefaultPetSettings();
    localStorage.setItem(PET_SETTINGS_KEY, JSON.stringify(settings));
  } else {
    try {
      settings = JSON.parse(stored);
    } catch {
      settings = getDefaultPetSettings();
    }
  }

  return settings.find(s => s.organizationSlug === organizationSlug) || null;
}

export function updatePetSettings(organizationSlug: string, updates: Partial<PetSettings>): PetSettings {
  const stored = localStorage.getItem(PET_SETTINGS_KEY);
  let settings: PetSettings[];

  try {
    settings = stored ? JSON.parse(stored) : getDefaultPetSettings();
  } catch {
    settings = getDefaultPetSettings();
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
      petsEnabled: false,
      petFeePerNight: 15,
      petFeeFlat: 50,
      petFeeType: 'per_pet_per_night',
      maxPetsAllowed: 2,
      requireVaccination: false,
      allowedPetTypes: ['dog', 'cat'],
      maxPetWeight: null,
      petPolicyText: '',
      restrictedBreeds: [],
      ...updates,
    });
  }

  localStorage.setItem(PET_SETTINGS_KEY, JSON.stringify(settings));
  return settings.find(s => s.organizationSlug === organizationSlug)!;
}

// ============================================
// BOOKING PETS MANAGEMENT
// ============================================

export function getBookingPets(confirmationNumber: string): BookingPets | null {
  if (typeof window === 'undefined') {
    const defaults = getDefaultBookingPets();
    return defaults.find(b => b.confirmationNumber === confirmationNumber) || null;
  }

  const stored = localStorage.getItem(BOOKING_PETS_KEY);
  let bookingPets: BookingPets[];

  if (!stored) {
    bookingPets = getDefaultBookingPets();
    localStorage.setItem(BOOKING_PETS_KEY, JSON.stringify(bookingPets));
  } else {
    try {
      bookingPets = JSON.parse(stored);
    } catch {
      bookingPets = getDefaultBookingPets();
    }
  }

  return bookingPets.find(b => b.confirmationNumber === confirmationNumber) || null;
}

export function getAllBookingPets(organizationSlug: string): BookingPets[] {
  if (typeof window === 'undefined') {
    return getDefaultBookingPets().filter(b => b.organizationSlug === organizationSlug);
  }

  const stored = localStorage.getItem(BOOKING_PETS_KEY);
  let bookingPets: BookingPets[];

  if (!stored) {
    bookingPets = getDefaultBookingPets();
    localStorage.setItem(BOOKING_PETS_KEY, JSON.stringify(bookingPets));
  } else {
    try {
      bookingPets = JSON.parse(stored);
    } catch {
      bookingPets = getDefaultBookingPets();
    }
  }

  return bookingPets.filter(b => b.organizationSlug === organizationSlug);
}

export function addBookingPets(
  bookingId: string,
  confirmationNumber: string,
  organizationSlug: string,
  pets: Pet[],
  numberOfNights: number
): BookingPets {
  const settings = getPetSettings(organizationSlug);
  let petFeeTotal = 0;

  if (settings) {
    switch (settings.petFeeType) {
      case 'per_night':
        petFeeTotal = settings.petFeePerNight * numberOfNights;
        break;
      case 'flat':
        petFeeTotal = settings.petFeeFlat;
        break;
      case 'per_pet_per_night':
        petFeeTotal = settings.petFeePerNight * pets.length * numberOfNights;
        break;
      case 'per_pet_flat':
        petFeeTotal = settings.petFeeFlat * pets.length;
        break;
    }
  }

  const stored = localStorage.getItem(BOOKING_PETS_KEY);
  let bookingPets: BookingPets[];

  try {
    bookingPets = stored ? JSON.parse(stored) : getDefaultBookingPets();
  } catch {
    bookingPets = getDefaultBookingPets();
  }

  const newBookingPets: BookingPets = {
    bookingId,
    confirmationNumber,
    organizationSlug,
    pets,
    petFeeTotal,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // Update or add
  const existingIndex = bookingPets.findIndex(b => b.confirmationNumber === confirmationNumber);
  if (existingIndex >= 0) {
    bookingPets[existingIndex] = newBookingPets;
  } else {
    bookingPets.push(newBookingPets);
  }

  localStorage.setItem(BOOKING_PETS_KEY, JSON.stringify(bookingPets));
  return newBookingPets;
}

export function calculatePetFee(
  organizationSlug: string,
  numberOfPets: number,
  numberOfNights: number
): number {
  const settings = getPetSettings(organizationSlug);
  if (!settings || !settings.petsEnabled) return 0;

  switch (settings.petFeeType) {
    case 'per_night':
      return settings.petFeePerNight * numberOfNights;
    case 'flat':
      return settings.petFeeFlat;
    case 'per_pet_per_night':
      return settings.petFeePerNight * numberOfPets * numberOfNights;
    case 'per_pet_flat':
      return settings.petFeeFlat * numberOfPets;
    default:
      return 0;
  }
}

// ============================================
// GUEST PET PROFILES
// ============================================

export function getGuestPetProfile(guestEmail: string, organizationSlug: string): GuestPetProfile | null {
  if (typeof window === 'undefined') {
    const defaults = getDefaultGuestPetProfiles();
    return defaults.find(p =>
      p.guestEmail.toLowerCase() === guestEmail.toLowerCase() &&
      p.organizationSlug === organizationSlug
    ) || null;
  }

  const stored = localStorage.getItem(GUEST_PETS_KEY);
  let profiles: GuestPetProfile[];

  if (!stored) {
    profiles = getDefaultGuestPetProfiles();
    localStorage.setItem(GUEST_PETS_KEY, JSON.stringify(profiles));
  } else {
    try {
      profiles = JSON.parse(stored);
    } catch {
      profiles = getDefaultGuestPetProfiles();
    }
  }

  return profiles.find(p =>
    p.guestEmail.toLowerCase() === guestEmail.toLowerCase() &&
    p.organizationSlug === organizationSlug
  ) || null;
}

export function updateGuestPetProfile(
  guestEmail: string,
  organizationSlug: string,
  pets: Pet[]
): GuestPetProfile {
  const stored = localStorage.getItem(GUEST_PETS_KEY);
  let profiles: GuestPetProfile[];

  try {
    profiles = stored ? JSON.parse(stored) : getDefaultGuestPetProfiles();
  } catch {
    profiles = getDefaultGuestPetProfiles();
  }

  const existingIndex = profiles.findIndex(p =>
    p.guestEmail.toLowerCase() === guestEmail.toLowerCase() &&
    p.organizationSlug === organizationSlug
  );

  const updatedProfile: GuestPetProfile = {
    guestEmail: guestEmail.toLowerCase(),
    organizationSlug,
    pets,
    updatedAt: new Date().toISOString(),
  };

  if (existingIndex >= 0) {
    profiles[existingIndex] = updatedProfile;
  } else {
    profiles.push(updatedProfile);
  }

  localStorage.setItem(GUEST_PETS_KEY, JSON.stringify(profiles));
  return updatedProfile;
}

// ============================================
// VALIDATION
// ============================================

export function validatePet(
  pet: Partial<Pet>,
  settings: PetSettings
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!pet.name?.trim()) {
    errors.push('Pet name is required');
  }

  if (!pet.type) {
    errors.push('Pet type is required');
  } else if (!settings.allowedPetTypes.includes(pet.type)) {
    errors.push(`${pet.type} is not allowed at this property`);
  }

  if (!pet.breed?.trim()) {
    errors.push('Pet breed is required');
  } else if (pet.type === 'dog' && settings.restrictedBreeds.length > 0) {
    const isRestricted = settings.restrictedBreeds.some(
      restricted => pet.breed?.toLowerCase().includes(restricted.toLowerCase())
    );
    if (isRestricted) {
      errors.push(`${pet.breed} is a restricted breed. Please contact us for approval.`);
    }
  }

  if (pet.weight === undefined || pet.weight <= 0) {
    errors.push('Pet weight is required');
  } else if (settings.maxPetWeight && pet.weight > settings.maxPetWeight) {
    errors.push(`Pet weight exceeds the maximum of ${settings.maxPetWeight} lbs`);
  }

  if (settings.requireVaccination && !pet.vaccinationVerified) {
    errors.push('Vaccination records are required');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function validateBookingPets(
  pets: Pet[],
  settings: PetSettings
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (pets.length > settings.maxPetsAllowed) {
    errors.push(`Maximum ${settings.maxPetsAllowed} pets allowed per booking`);
  }

  pets.forEach((pet, index) => {
    const petValidation = validatePet(pet, settings);
    if (!petValidation.valid) {
      petValidation.errors.forEach(err => {
        errors.push(`Pet ${index + 1} (${pet.name || 'unnamed'}): ${err}`);
      });
    }
  });

  return {
    valid: errors.length === 0,
    errors,
  };
}

// Helper to check if bookings have pets
export function getBookingsWithPets(organizationSlug: string): string[] {
  const allBookingPets = getAllBookingPets(organizationSlug);
  return allBookingPets
    .filter(bp => bp.pets.length > 0)
    .map(bp => bp.confirmationNumber);
}
