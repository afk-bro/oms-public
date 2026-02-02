'use client';

// Vehicle Store - manages vehicle and trailer information for bookings

export interface Vehicle {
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

export interface BookingVehicles {
  bookingId: string;
  confirmationNumber: string;
  organizationSlug: string;
  vehicles: Vehicle[];
  createdAt: string;
  updatedAt: string;
}

export interface VehicleSettings {
  organizationSlug: string;
  vehicleTrackingEnabled: boolean;
  requireVehicleInfo: boolean;
  requireLicensePlate: boolean;
  requireMakeModel: boolean;
  maxVehiclesAllowed: number;

  // RV/Trailer specific
  rvTrackingEnabled: boolean;
  requireRvLength: boolean;
  maxRvLength: number | null; // null = no limit
  requireTowedVehicleInfo: boolean;

  // Boat specific
  boatTrackingEnabled: boolean;
  requireBoatLength: boolean;
  maxBoatLength: number | null;

  // Validation
  validateAgainstSiteCapacity: boolean; // Validate length against resource capacity
  showLengthWarning: boolean;
  lengthWarningThreshold: number; // percentage of site capacity

  vehiclePolicyText: string;
}

const VEHICLE_SETTINGS_KEY = 'oms_vehicle_settings';
const BOOKING_VEHICLES_KEY = 'oms_booking_vehicles';
const GUEST_VEHICLES_KEY = 'oms_guest_vehicles';

// Guest vehicle profiles - persists across bookings
export interface GuestVehicleProfile {
  guestEmail: string;
  organizationSlug: string;
  vehicles: Vehicle[];
  updatedAt: string;
}

function getDefaultVehicleSettings(): VehicleSettings[] {
  return [
    {
      organizationSlug: 'demo-campground',
      vehicleTrackingEnabled: true,
      requireVehicleInfo: true,
      requireLicensePlate: true,
      requireMakeModel: true,
      maxVehiclesAllowed: 3,
      rvTrackingEnabled: true,
      requireRvLength: true,
      maxRvLength: 45,
      requireTowedVehicleInfo: true,
      boatTrackingEnabled: true,
      requireBoatLength: true,
      maxBoatLength: 30,
      validateAgainstSiteCapacity: true,
      showLengthWarning: true,
      lengthWarningThreshold: 90, // Warn if vehicle is 90% of site capacity
      vehiclePolicyText: `Vehicle Policy:
- All vehicles must be registered at check-in
- Maximum 2 vehicles per standard site
- RV sites accommodate up to 45 feet
- Trailers and towed vehicles must be listed
- Boat trailers welcome at waterfront sites
- Please keep vehicles in designated parking areas
- Speed limit: 5 MPH throughout the property`,
    },
  ];
}

function getDefaultBookingVehicles(): BookingVehicles[] {
  return [
    {
      bookingId: 'booking-rv-1',
      confirmationNumber: 'BK-2025-100004',
      organizationSlug: 'demo-campground',
      vehicles: [
        {
          id: 'vehicle-1',
          type: 'rv',
          make: 'Winnebago',
          model: 'Vista',
          year: 2022,
          color: 'White',
          licensePlate: 'RV-12345',
          licensePlateState: 'CA',
          length: 32,
          slideOuts: 2,
          towedVehicle: {
            type: 'SUV',
            make: 'Jeep',
            model: 'Wrangler',
            licensePlate: 'JEEP-999',
            length: 15,
          },
          notes: 'Full hookups needed',
        },
      ],
      createdAt: '2025-12-20T10:00:00Z',
      updatedAt: '2025-12-20T10:00:00Z',
    },
    {
      bookingId: 'booking-1',
      confirmationNumber: 'BK-2025-100003',
      organizationSlug: 'demo-campground',
      vehicles: [
        {
          id: 'vehicle-2',
          type: 'truck',
          make: 'Ford',
          model: 'F-150',
          year: 2021,
          color: 'Blue',
          licensePlate: 'ABC-1234',
          licensePlateState: 'CA',
          notes: '',
        },
      ],
      createdAt: '2025-12-20T10:00:00Z',
      updatedAt: '2025-12-20T10:00:00Z',
    },
  ];
}

function getDefaultGuestVehicleProfiles(): GuestVehicleProfile[] {
  return [
    {
      guestEmail: 'returning@example.com',
      organizationSlug: 'demo-campground',
      vehicles: [
        {
          id: 'guest-vehicle-1',
          type: 'truck',
          make: 'Ford',
          model: 'F-150',
          year: 2021,
          color: 'Blue',
          licensePlate: 'ABC-1234',
          licensePlateState: 'CA',
        },
      ],
      updatedAt: '2025-12-20T10:00:00Z',
    },
  ];
}

// ============================================
// VEHICLE SETTINGS MANAGEMENT
// ============================================

export function getVehicleSettings(organizationSlug: string): VehicleSettings | null {
  if (typeof window === 'undefined') {
    const defaults = getDefaultVehicleSettings();
    return defaults.find(s => s.organizationSlug === organizationSlug) || null;
  }

  const stored = localStorage.getItem(VEHICLE_SETTINGS_KEY);
  let settings: VehicleSettings[];

  if (!stored) {
    settings = getDefaultVehicleSettings();
    localStorage.setItem(VEHICLE_SETTINGS_KEY, JSON.stringify(settings));
  } else {
    try {
      settings = JSON.parse(stored);
    } catch {
      settings = getDefaultVehicleSettings();
    }
  }

  return settings.find(s => s.organizationSlug === organizationSlug) || null;
}

export function updateVehicleSettings(organizationSlug: string, updates: Partial<VehicleSettings>): VehicleSettings {
  const stored = localStorage.getItem(VEHICLE_SETTINGS_KEY);
  let settings: VehicleSettings[];

  try {
    settings = stored ? JSON.parse(stored) : getDefaultVehicleSettings();
  } catch {
    settings = getDefaultVehicleSettings();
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
      vehicleTrackingEnabled: false,
      requireVehicleInfo: false,
      requireLicensePlate: true,
      requireMakeModel: false,
      maxVehiclesAllowed: 2,
      rvTrackingEnabled: false,
      requireRvLength: false,
      maxRvLength: null,
      requireTowedVehicleInfo: false,
      boatTrackingEnabled: false,
      requireBoatLength: false,
      maxBoatLength: null,
      validateAgainstSiteCapacity: false,
      showLengthWarning: false,
      lengthWarningThreshold: 90,
      vehiclePolicyText: '',
      ...updates,
    });
  }

  localStorage.setItem(VEHICLE_SETTINGS_KEY, JSON.stringify(settings));
  return settings.find(s => s.organizationSlug === organizationSlug)!;
}

// ============================================
// BOOKING VEHICLES MANAGEMENT
// ============================================

export function getBookingVehicles(confirmationNumber: string): BookingVehicles | null {
  if (typeof window === 'undefined') {
    const defaults = getDefaultBookingVehicles();
    return defaults.find(b => b.confirmationNumber === confirmationNumber) || null;
  }

  const stored = localStorage.getItem(BOOKING_VEHICLES_KEY);
  let bookingVehicles: BookingVehicles[];

  if (!stored) {
    bookingVehicles = getDefaultBookingVehicles();
    localStorage.setItem(BOOKING_VEHICLES_KEY, JSON.stringify(bookingVehicles));
  } else {
    try {
      bookingVehicles = JSON.parse(stored);
    } catch {
      bookingVehicles = getDefaultBookingVehicles();
    }
  }

  return bookingVehicles.find(b => b.confirmationNumber === confirmationNumber) || null;
}

export function getAllBookingVehicles(organizationSlug: string): BookingVehicles[] {
  if (typeof window === 'undefined') {
    return getDefaultBookingVehicles().filter(b => b.organizationSlug === organizationSlug);
  }

  const stored = localStorage.getItem(BOOKING_VEHICLES_KEY);
  let bookingVehicles: BookingVehicles[];

  if (!stored) {
    bookingVehicles = getDefaultBookingVehicles();
    localStorage.setItem(BOOKING_VEHICLES_KEY, JSON.stringify(bookingVehicles));
  } else {
    try {
      bookingVehicles = JSON.parse(stored);
    } catch {
      bookingVehicles = getDefaultBookingVehicles();
    }
  }

  return bookingVehicles.filter(b => b.organizationSlug === organizationSlug);
}

export function addBookingVehicles(
  bookingId: string,
  confirmationNumber: string,
  organizationSlug: string,
  vehicles: Vehicle[]
): BookingVehicles {
  const stored = localStorage.getItem(BOOKING_VEHICLES_KEY);
  let bookingVehicles: BookingVehicles[];

  try {
    bookingVehicles = stored ? JSON.parse(stored) : getDefaultBookingVehicles();
  } catch {
    bookingVehicles = getDefaultBookingVehicles();
  }

  const newBookingVehicles: BookingVehicles = {
    bookingId,
    confirmationNumber,
    organizationSlug,
    vehicles,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // Update or add
  const existingIndex = bookingVehicles.findIndex(b => b.confirmationNumber === confirmationNumber);
  if (existingIndex >= 0) {
    bookingVehicles[existingIndex] = newBookingVehicles;
  } else {
    bookingVehicles.push(newBookingVehicles);
  }

  localStorage.setItem(BOOKING_VEHICLES_KEY, JSON.stringify(bookingVehicles));
  return newBookingVehicles;
}

// ============================================
// GUEST VEHICLE PROFILES
// ============================================

export function getGuestVehicleProfile(guestEmail: string, organizationSlug: string): GuestVehicleProfile | null {
  if (typeof window === 'undefined') {
    const defaults = getDefaultGuestVehicleProfiles();
    return defaults.find(p =>
      p.guestEmail.toLowerCase() === guestEmail.toLowerCase() &&
      p.organizationSlug === organizationSlug
    ) || null;
  }

  const stored = localStorage.getItem(GUEST_VEHICLES_KEY);
  let profiles: GuestVehicleProfile[];

  if (!stored) {
    profiles = getDefaultGuestVehicleProfiles();
    localStorage.setItem(GUEST_VEHICLES_KEY, JSON.stringify(profiles));
  } else {
    try {
      profiles = JSON.parse(stored);
    } catch {
      profiles = getDefaultGuestVehicleProfiles();
    }
  }

  return profiles.find(p =>
    p.guestEmail.toLowerCase() === guestEmail.toLowerCase() &&
    p.organizationSlug === organizationSlug
  ) || null;
}

export function updateGuestVehicleProfile(
  guestEmail: string,
  organizationSlug: string,
  vehicles: Vehicle[]
): GuestVehicleProfile {
  const stored = localStorage.getItem(GUEST_VEHICLES_KEY);
  let profiles: GuestVehicleProfile[];

  try {
    profiles = stored ? JSON.parse(stored) : getDefaultGuestVehicleProfiles();
  } catch {
    profiles = getDefaultGuestVehicleProfiles();
  }

  const existingIndex = profiles.findIndex(p =>
    p.guestEmail.toLowerCase() === guestEmail.toLowerCase() &&
    p.organizationSlug === organizationSlug
  );

  const updatedProfile: GuestVehicleProfile = {
    guestEmail: guestEmail.toLowerCase(),
    organizationSlug,
    vehicles,
    updatedAt: new Date().toISOString(),
  };

  if (existingIndex >= 0) {
    profiles[existingIndex] = updatedProfile;
  } else {
    profiles.push(updatedProfile);
  }

  localStorage.setItem(GUEST_VEHICLES_KEY, JSON.stringify(profiles));
  return updatedProfile;
}

// ============================================
// VALIDATION
// ============================================

export function validateVehicle(
  vehicle: Partial<Vehicle>,
  settings: VehicleSettings,
  resourceMaxLength?: number
): { valid: boolean; errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (settings.requireLicensePlate && !vehicle.licensePlate?.trim()) {
    errors.push('License plate is required');
  }

  if (settings.requireMakeModel) {
    if (!vehicle.make?.trim()) {
      errors.push('Vehicle make is required');
    }
    if (!vehicle.model?.trim()) {
      errors.push('Vehicle model is required');
    }
  }

  // RV/Motorhome specific validation
  if (vehicle.type === 'rv' || vehicle.type === 'motorhome') {
    if (settings.requireRvLength && !vehicle.length) {
      errors.push('RV length is required');
    }
    if (settings.maxRvLength && vehicle.length && vehicle.length > settings.maxRvLength) {
      errors.push(`RV length exceeds maximum allowed (${settings.maxRvLength} feet)`);
    }
    if (settings.requireTowedVehicleInfo && vehicle.towedVehicle && !vehicle.towedVehicle.licensePlate) {
      errors.push('Towed vehicle license plate is required');
    }
  }

  // Trailer specific validation
  if (vehicle.type === 'trailer') {
    if (settings.requireRvLength && !vehicle.length) {
      errors.push('Trailer length is required');
    }
    if (settings.maxRvLength && vehicle.length && vehicle.length > settings.maxRvLength) {
      errors.push(`Trailer length exceeds maximum allowed (${settings.maxRvLength} feet)`);
    }
  }

  // Boat specific validation
  if (vehicle.type === 'boat') {
    if (settings.requireBoatLength && !vehicle.length) {
      errors.push('Boat length is required');
    }
    if (settings.maxBoatLength && vehicle.length && vehicle.length > settings.maxBoatLength) {
      errors.push(`Boat length exceeds maximum allowed (${settings.maxBoatLength} feet)`);
    }
  }

  // Validate against site/resource capacity
  if (settings.validateAgainstSiteCapacity && resourceMaxLength && vehicle.length) {
    if (vehicle.length > resourceMaxLength) {
      errors.push(`Vehicle length (${vehicle.length} ft) exceeds site capacity (${resourceMaxLength} ft)`);
    } else if (settings.showLengthWarning) {
      const percentUsed = (vehicle.length / resourceMaxLength) * 100;
      if (percentUsed >= settings.lengthWarningThreshold) {
        warnings.push(`Vehicle length uses ${Math.round(percentUsed)}% of available space`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export function validateBookingVehicles(
  vehicles: Vehicle[],
  settings: VehicleSettings,
  resourceMaxLength?: number
): { valid: boolean; errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (vehicles.length > settings.maxVehiclesAllowed) {
    errors.push(`Maximum ${settings.maxVehiclesAllowed} vehicles allowed per booking`);
  }

  vehicles.forEach((vehicle, index) => {
    const vehicleValidation = validateVehicle(vehicle, settings, resourceMaxLength);
    if (!vehicleValidation.valid) {
      vehicleValidation.errors.forEach(err => {
        errors.push(`Vehicle ${index + 1} (${vehicle.licensePlate || 'no plate'}): ${err}`);
      });
    }
    vehicleValidation.warnings.forEach(warn => {
      warnings.push(`Vehicle ${index + 1}: ${warn}`);
    });
  });

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

// Helper to check if bookings have vehicles
export function getBookingsWithVehicles(organizationSlug: string): string[] {
  const allBookingVehicles = getAllBookingVehicles(organizationSlug);
  return allBookingVehicles
    .filter(bv => bv.vehicles.length > 0)
    .map(bv => bv.confirmationNumber);
}

// Search by license plate
export function searchByLicensePlate(organizationSlug: string, searchTerm: string): BookingVehicles[] {
  const allBookingVehicles = getAllBookingVehicles(organizationSlug);
  const term = searchTerm.toLowerCase().replace(/[-\s]/g, '');

  return allBookingVehicles.filter(bv =>
    bv.vehicles.some(v => {
      const plate = v.licensePlate.toLowerCase().replace(/[-\s]/g, '');
      return plate.includes(term);
    }) ||
    bv.vehicles.some(v =>
      v.towedVehicle?.licensePlate.toLowerCase().replace(/[-\s]/g, '').includes(term)
    )
  );
}

// Generate vehicle log report
export function generateVehicleLogReport(organizationSlug: string): {
  totalVehicles: number;
  vehiclesByType: Record<string, number>;
  bookingsWithVehicles: number;
  averageVehiclesPerBooking: number;
  rvsAndTrailers: number;
  towedVehicles: number;
} {
  const allBookingVehicles = getAllBookingVehicles(organizationSlug);

  const vehiclesByType: Record<string, number> = {};
  let totalVehicles = 0;
  let towedVehicles = 0;

  allBookingVehicles.forEach(bv => {
    bv.vehicles.forEach(v => {
      totalVehicles++;
      vehiclesByType[v.type] = (vehiclesByType[v.type] || 0) + 1;
      if (v.towedVehicle) {
        towedVehicles++;
      }
    });
  });

  const bookingsWithVehicles = allBookingVehicles.filter(bv => bv.vehicles.length > 0).length;
  const rvsAndTrailers = (vehiclesByType['rv'] || 0) +
                         (vehiclesByType['motorhome'] || 0) +
                         (vehiclesByType['trailer'] || 0);

  return {
    totalVehicles,
    vehiclesByType,
    bookingsWithVehicles,
    averageVehiclesPerBooking: bookingsWithVehicles > 0 ? totalVehicles / bookingsWithVehicles : 0,
    rvsAndTrailers,
    towedVehicles,
  };
}

// Vehicle log entry for security report
export interface VehicleLogEntry {
  guestName: string;
  confirmationNumber: string;
  checkIn: string;
  checkOut: string;
  resourceName: string;
  vehicleType: Vehicle['type'];
  make: string;
  model: string;
  licensePlate: string;
  licensePlateState?: string;
  length?: number;
}

// Get detailed vehicle log for security report
export function getDetailedVehicleLog(organizationSlug: string): {
  currentGuests: VehicleLogEntry[];
  upcomingArrivals: VehicleLogEntry[];
} {
  const allBookingVehicles = getAllBookingVehicles(organizationSlug);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const currentGuests: VehicleLogEntry[] = [];
  const upcomingArrivals: VehicleLogEntry[] = [];

  // Mock booking data - in production this would come from the booking store
  const mockBookingDetails: Record<string, {
    guestName: string;
    checkIn: string;
    checkOut: string;
    resourceName: string;
  }> = {
    'BK-2025-001234': {
      guestName: 'John Smith',
      checkIn: '2026-01-02',
      checkOut: '2026-01-06',
      resourceName: 'Site A1 - Lakefront',
    },
    'BK-2025-001235': {
      guestName: 'Sarah Johnson',
      checkIn: '2026-01-03',
      checkOut: '2026-01-08',
      resourceName: 'RV-05 Full Hookup',
    },
    'BK-2025-001236': {
      guestName: 'Mike Davis',
      checkIn: '2026-01-05',
      checkOut: '2026-01-10',
      resourceName: 'Cabin 3 - Forest View',
    },
  };

  allBookingVehicles.forEach(bv => {
    const bookingDetails = mockBookingDetails[bv.confirmationNumber];
    if (!bookingDetails) return;

    const checkIn = new Date(bookingDetails.checkIn);
    const checkOut = new Date(bookingDetails.checkOut);

    bv.vehicles.forEach(v => {
      const entry: VehicleLogEntry = {
        guestName: bookingDetails.guestName,
        confirmationNumber: bv.confirmationNumber,
        checkIn: bookingDetails.checkIn,
        checkOut: bookingDetails.checkOut,
        resourceName: bookingDetails.resourceName,
        vehicleType: v.type,
        make: v.make,
        model: v.model,
        licensePlate: v.licensePlate,
        licensePlateState: v.licensePlateState,
        length: v.length,
      };

      // Determine if current guest or upcoming
      if (checkIn <= today && checkOut >= today) {
        currentGuests.push(entry);
      } else if (checkIn > today) {
        upcomingArrivals.push(entry);
      }
    });
  });

  // Sort by date
  currentGuests.sort((a, b) => new Date(a.checkOut).getTime() - new Date(b.checkOut).getTime());
  upcomingArrivals.sort((a, b) => new Date(a.checkIn).getTime() - new Date(b.checkIn).getTime());

  return {
    currentGuests,
    upcomingArrivals,
  };
}

// Get vehicle type display name
export function getVehicleTypeDisplayName(type: Vehicle['type']): string {
  const displayNames: Record<Vehicle['type'], string> = {
    car: 'Car',
    truck: 'Truck',
    suv: 'SUV',
    rv: 'RV',
    motorhome: 'Motorhome',
    trailer: 'Trailer',
    boat: 'Boat',
    motorcycle: 'Motorcycle',
    other: 'Other',
  };
  return displayNames[type] || type;
}

// Check if vehicle type requires length
export function vehicleTypeRequiresLength(type: Vehicle['type']): boolean {
  return ['rv', 'motorhome', 'trailer', 'boat'].includes(type);
}
