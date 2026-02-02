'use client';

// Amenity Reservation System Store
// Manages bookable amenities like pools, BBQ areas, pavilions, etc.

export interface TimeSlot {
  id: string;
  startTime: string; // HH:MM format
  endTime: string;   // HH:MM format
  label: string;
  maxBookings: number;
}

export interface Amenity {
  id: string;
  organizationSlug: string;
  name: string;
  description: string;
  type: 'pool' | 'bbq' | 'pavilion' | 'playground' | 'laundry' | 'fitness' | 'game_room' | 'kayak' | 'bike' | 'other';
  capacity: number;
  imageUrl?: string;
  location?: string;
  // Pricing
  isFreeWithStay: boolean;
  hourlyRate: number;
  // Availability
  isActive: boolean;
  availableDays: number[]; // 0-6 (Sunday-Saturday)
  timeSlots: TimeSlot[];
  // Duration limits
  minDurationMinutes: number;
  maxDurationMinutes: number;
  maxBookingsPerGuest: number; // Per day
  // Rules
  requiresDeposit: boolean;
  depositAmount: number;
  advanceBookingHours: number; // How far in advance can book
  cancellationHours: number; // How many hours before to cancel
  instructions?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AmenityReservation {
  id: string;
  organizationSlug: string;
  amenityId: string;
  amenityName: string;
  bookingId: string;
  bookingConfirmation: string;
  guestName: string;
  guestEmail: string;
  resourceName?: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  partySize: number;
  status: 'confirmed' | 'cancelled' | 'completed' | 'no_show';
  fee: number;
  depositPaid: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  cancelledAt?: string;
  cancelledBy?: string;
  cancelReason?: string;
}

export interface AmenitySettings {
  organizationSlug: string;
  enabled: boolean;
  requireActiveBooking: boolean; // Must have accommodation booking
  allowDayVisitors: boolean;
  dayVisitorFee: number;
  sendConfirmationEmail: boolean;
  sendReminderHoursBefore: number;
  showInGuestPortal: boolean;
}

const AMENITIES_KEY = 'oms_amenities';
const AMENITY_RESERVATIONS_KEY = 'oms_amenity_reservations';
const AMENITY_SETTINGS_KEY = 'oms_amenity_settings';

// Default amenities
const defaultAmenities: Amenity[] = [
  {
    id: 'amenity-001',
    organizationSlug: 'demo-campground',
    name: 'Swimming Pool',
    description: 'Heated outdoor pool with lounge chairs and umbrellas. Open seasonally from Memorial Day to Labor Day.',
    type: 'pool',
    capacity: 30,
    location: 'Main Clubhouse Area',
    isFreeWithStay: true,
    hourlyRate: 0,
    isActive: true,
    availableDays: [0, 1, 2, 3, 4, 5, 6],
    timeSlots: [
      { id: 'slot-1', startTime: '08:00', endTime: '10:00', label: 'Morning Session', maxBookings: 10 },
      { id: 'slot-2', startTime: '10:00', endTime: '12:00', label: 'Late Morning', maxBookings: 10 },
      { id: 'slot-3', startTime: '12:00', endTime: '14:00', label: 'Midday', maxBookings: 15 },
      { id: 'slot-4', startTime: '14:00', endTime: '16:00', label: 'Afternoon', maxBookings: 15 },
      { id: 'slot-5', startTime: '16:00', endTime: '18:00', label: 'Late Afternoon', maxBookings: 15 },
      { id: 'slot-6', startTime: '18:00', endTime: '20:00', label: 'Evening', maxBookings: 10 },
    ],
    minDurationMinutes: 60,
    maxDurationMinutes: 240,
    maxBookingsPerGuest: 2,
    requiresDeposit: false,
    depositAmount: 0,
    advanceBookingHours: 24,
    cancellationHours: 2,
    instructions: 'Please shower before entering the pool. No glass containers allowed in pool area.',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'amenity-002',
    organizationSlug: 'demo-campground',
    name: 'BBQ Area - Pavilion A',
    description: 'Large covered pavilion with 2 gas grills, picnic tables seating up to 20, and a prep counter.',
    type: 'bbq',
    capacity: 20,
    location: 'Near Sites 1-20',
    isFreeWithStay: false,
    hourlyRate: 15,
    isActive: true,
    availableDays: [0, 1, 2, 3, 4, 5, 6],
    timeSlots: [
      { id: 'slot-1', startTime: '11:00', endTime: '14:00', label: 'Lunch Block', maxBookings: 1 },
      { id: 'slot-2', startTime: '14:00', endTime: '17:00', label: 'Afternoon Block', maxBookings: 1 },
      { id: 'slot-3', startTime: '17:00', endTime: '20:00', label: 'Dinner Block', maxBookings: 1 },
    ],
    minDurationMinutes: 120,
    maxDurationMinutes: 180,
    maxBookingsPerGuest: 1,
    requiresDeposit: true,
    depositAmount: 25,
    advanceBookingHours: 48,
    cancellationHours: 24,
    instructions: 'Please leave grills clean. Propane is provided. Report any issues to the camp store.',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'amenity-003',
    organizationSlug: 'demo-campground',
    name: 'Lakeside Pavilion',
    description: 'Beautiful lakeside pavilion perfect for group gatherings, reunions, or special events. Includes electricity and water access.',
    type: 'pavilion',
    capacity: 50,
    location: 'Lake Shore',
    isFreeWithStay: false,
    hourlyRate: 50,
    isActive: true,
    availableDays: [0, 5, 6], // Weekends only
    timeSlots: [
      { id: 'slot-1', startTime: '09:00', endTime: '13:00', label: 'Morning (4 hrs)', maxBookings: 1 },
      { id: 'slot-2', startTime: '14:00', endTime: '18:00', label: 'Afternoon (4 hrs)', maxBookings: 1 },
      { id: 'slot-3', startTime: '09:00', endTime: '18:00', label: 'Full Day', maxBookings: 1 },
    ],
    minDurationMinutes: 240,
    maxDurationMinutes: 540,
    maxBookingsPerGuest: 1,
    requiresDeposit: true,
    depositAmount: 100,
    advanceBookingHours: 168, // 1 week
    cancellationHours: 72,
    instructions: 'Setup and cleanup time included. No amplified music after 8pm. Security deposit refunded upon satisfactory inspection.',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'amenity-004',
    organizationSlug: 'demo-campground',
    name: 'Kayak Rental',
    description: 'Single-person kayaks available for lake use. Life jackets included.',
    type: 'kayak',
    capacity: 1,
    location: 'Boat Dock',
    isFreeWithStay: false,
    hourlyRate: 12,
    isActive: true,
    availableDays: [0, 1, 2, 3, 4, 5, 6],
    timeSlots: [
      { id: 'slot-1', startTime: '08:00', endTime: '09:00', label: '8:00 AM', maxBookings: 6 },
      { id: 'slot-2', startTime: '09:00', endTime: '10:00', label: '9:00 AM', maxBookings: 6 },
      { id: 'slot-3', startTime: '10:00', endTime: '11:00', label: '10:00 AM', maxBookings: 6 },
      { id: 'slot-4', startTime: '11:00', endTime: '12:00', label: '11:00 AM', maxBookings: 6 },
      { id: 'slot-5', startTime: '12:00', endTime: '13:00', label: '12:00 PM', maxBookings: 6 },
      { id: 'slot-6', startTime: '13:00', endTime: '14:00', label: '1:00 PM', maxBookings: 6 },
      { id: 'slot-7', startTime: '14:00', endTime: '15:00', label: '2:00 PM', maxBookings: 6 },
      { id: 'slot-8', startTime: '15:00', endTime: '16:00', label: '3:00 PM', maxBookings: 6 },
      { id: 'slot-9', startTime: '16:00', endTime: '17:00', label: '4:00 PM', maxBookings: 6 },
    ],
    minDurationMinutes: 60,
    maxDurationMinutes: 180,
    maxBookingsPerGuest: 3,
    requiresDeposit: false,
    depositAmount: 0,
    advanceBookingHours: 2,
    cancellationHours: 1,
    instructions: 'Check in at the boat dock. Life jackets required. Stay within marked swimming area.',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'amenity-005',
    organizationSlug: 'demo-campground',
    name: 'Fitness Center',
    description: 'Air-conditioned fitness room with treadmills, ellipticals, free weights, and weight machines.',
    type: 'fitness',
    capacity: 8,
    location: 'Main Clubhouse',
    isFreeWithStay: true,
    hourlyRate: 0,
    isActive: true,
    availableDays: [0, 1, 2, 3, 4, 5, 6],
    timeSlots: [
      { id: 'slot-1', startTime: '06:00', endTime: '08:00', label: 'Early Morning', maxBookings: 4 },
      { id: 'slot-2', startTime: '08:00', endTime: '10:00', label: 'Morning', maxBookings: 4 },
      { id: 'slot-3', startTime: '10:00', endTime: '12:00', label: 'Late Morning', maxBookings: 4 },
      { id: 'slot-4', startTime: '12:00', endTime: '14:00', label: 'Midday', maxBookings: 4 },
      { id: 'slot-5', startTime: '14:00', endTime: '16:00', label: 'Afternoon', maxBookings: 4 },
      { id: 'slot-6', startTime: '16:00', endTime: '18:00', label: 'Late Afternoon', maxBookings: 4 },
      { id: 'slot-7', startTime: '18:00', endTime: '20:00', label: 'Evening', maxBookings: 4 },
    ],
    minDurationMinutes: 30,
    maxDurationMinutes: 120,
    maxBookingsPerGuest: 1,
    requiresDeposit: false,
    depositAmount: 0,
    advanceBookingHours: 1,
    cancellationHours: 1,
    instructions: 'Please wipe down equipment after use. Proper athletic attire required.',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
];

// Default reservations
const defaultReservations: AmenityReservation[] = [
  {
    id: 'res-001',
    organizationSlug: 'demo-campground',
    amenityId: 'amenity-001',
    amenityName: 'Swimming Pool',
    bookingId: 'bk-101',
    bookingConfirmation: 'PVC-2025-0101',
    guestName: 'John Smith',
    guestEmail: 'john.smith@email.com',
    resourceName: 'RV Site #5',
    date: '2026-01-05',
    startTime: '14:00',
    endTime: '16:00',
    partySize: 4,
    status: 'confirmed',
    fee: 0,
    depositPaid: false,
    notes: 'Celebrating birthday',
    createdAt: '2026-01-02T10:00:00Z',
    updatedAt: '2026-01-02T10:00:00Z',
  },
  {
    id: 'res-002',
    organizationSlug: 'demo-campground',
    amenityId: 'amenity-002',
    amenityName: 'BBQ Area - Pavilion A',
    bookingId: 'bk-102',
    bookingConfirmation: 'PVC-2025-0102',
    guestName: 'Sarah Johnson',
    guestEmail: 'sarah.j@email.com',
    resourceName: 'Cabin A',
    date: '2026-01-04',
    startTime: '17:00',
    endTime: '20:00',
    partySize: 12,
    status: 'completed',
    fee: 45,
    depositPaid: true,
    createdAt: '2026-01-01T14:00:00Z',
    updatedAt: '2026-01-04T20:30:00Z',
  },
  {
    id: 'res-003',
    organizationSlug: 'demo-campground',
    amenityId: 'amenity-004',
    amenityName: 'Kayak Rental',
    bookingId: 'bk-103',
    bookingConfirmation: 'PVC-2025-0103',
    guestName: 'Mike Williams',
    guestEmail: 'mike.w@email.com',
    resourceName: 'Tent Site #1',
    date: '2026-01-03',
    startTime: '10:00',
    endTime: '12:00',
    partySize: 2,
    status: 'confirmed',
    fee: 24,
    depositPaid: false,
    createdAt: '2026-01-02T08:00:00Z',
    updatedAt: '2026-01-02T08:00:00Z',
  },
  {
    id: 'res-004',
    organizationSlug: 'demo-campground',
    amenityId: 'amenity-003',
    amenityName: 'Lakeside Pavilion',
    bookingId: 'bk-104',
    bookingConfirmation: 'PVC-2025-0104',
    guestName: 'Emily Davis',
    guestEmail: 'emily.d@email.com',
    resourceName: 'Group Site A',
    date: '2026-01-11',
    startTime: '09:00',
    endTime: '18:00',
    partySize: 35,
    status: 'confirmed',
    fee: 450,
    depositPaid: true,
    notes: 'Family reunion - 35 guests expected',
    createdAt: '2025-12-28T16:00:00Z',
    updatedAt: '2025-12-28T16:00:00Z',
  },
  {
    id: 'res-005',
    organizationSlug: 'demo-campground',
    amenityId: 'amenity-001',
    amenityName: 'Swimming Pool',
    bookingId: 'bk-105',
    bookingConfirmation: 'PVC-2025-0105',
    guestName: 'Robert Brown',
    guestEmail: 'rbrown@email.com',
    resourceName: 'RV Site #12',
    date: '2026-01-02',
    startTime: '16:00',
    endTime: '18:00',
    partySize: 3,
    status: 'cancelled',
    fee: 0,
    depositPaid: false,
    cancelledAt: '2026-01-02T14:00:00Z',
    cancelledBy: 'Guest',
    cancelReason: 'Weather forecast changed plans',
    createdAt: '2026-01-01T10:00:00Z',
    updatedAt: '2026-01-02T14:00:00Z',
  },
];

// Default settings
const defaultSettings: AmenitySettings = {
  organizationSlug: 'demo-campground',
  enabled: true,
  requireActiveBooking: true,
  allowDayVisitors: false,
  dayVisitorFee: 10,
  sendConfirmationEmail: true,
  sendReminderHoursBefore: 2,
  showInGuestPortal: true,
};

// Get all amenities
export function getAmenities(organizationSlug: string = 'demo-campground'): Amenity[] {
  if (typeof window === 'undefined') return defaultAmenities;

  const stored = localStorage.getItem(AMENITIES_KEY);
  if (!stored) {
    localStorage.setItem(AMENITIES_KEY, JSON.stringify(defaultAmenities));
    return defaultAmenities.filter(a => a.organizationSlug === organizationSlug);
  }

  const amenities: Amenity[] = JSON.parse(stored);
  return amenities.filter(a => a.organizationSlug === organizationSlug);
}

// Get active amenities
export function getActiveAmenities(organizationSlug: string = 'demo-campground'): Amenity[] {
  return getAmenities(organizationSlug).filter(a => a.isActive);
}

// Get amenity by ID
export function getAmenityById(amenityId: string): Amenity | null {
  const amenities = getAmenities();
  return amenities.find(a => a.id === amenityId) || null;
}

// Save amenity
export function saveAmenity(amenity: Amenity): Amenity {
  if (typeof window === 'undefined') return amenity;

  const stored = localStorage.getItem(AMENITIES_KEY);
  const amenities: Amenity[] = stored ? JSON.parse(stored) : defaultAmenities;
  const existingIndex = amenities.findIndex(a => a.id === amenity.id);

  if (existingIndex >= 0) {
    amenity.updatedAt = new Date().toISOString();
    amenities[existingIndex] = amenity;
  } else {
    amenity.id = `amenity-${Date.now()}`;
    amenity.createdAt = new Date().toISOString();
    amenity.updatedAt = amenity.createdAt;
    amenities.push(amenity);
  }

  localStorage.setItem(AMENITIES_KEY, JSON.stringify(amenities));
  return amenity;
}

// Delete amenity
export function deleteAmenity(amenityId: string): void {
  if (typeof window === 'undefined') return;

  const amenities = getAmenities();
  const filtered = amenities.filter(a => a.id !== amenityId);
  localStorage.setItem(AMENITIES_KEY, JSON.stringify(filtered));
}

// Get all reservations
export function getAmenityReservations(organizationSlug: string = 'demo-campground'): AmenityReservation[] {
  if (typeof window === 'undefined') return defaultReservations;

  const stored = localStorage.getItem(AMENITY_RESERVATIONS_KEY);
  if (!stored) {
    localStorage.setItem(AMENITY_RESERVATIONS_KEY, JSON.stringify(defaultReservations));
    return defaultReservations.filter(r => r.organizationSlug === organizationSlug);
  }

  const reservations: AmenityReservation[] = JSON.parse(stored);
  return reservations.filter(r => r.organizationSlug === organizationSlug);
}

// Get reservations for a specific amenity
export function getReservationsByAmenity(amenityId: string, date?: string): AmenityReservation[] {
  const reservations = getAmenityReservations();
  return reservations.filter(r => {
    if (r.amenityId !== amenityId) return false;
    if (date && r.date !== date) return false;
    return true;
  });
}

// Get reservations for a specific date
export function getReservationsByDate(date: string): AmenityReservation[] {
  return getAmenityReservations().filter(r => r.date === date);
}

// Get reservations for a booking
export function getReservationsByBooking(bookingId: string): AmenityReservation[] {
  return getAmenityReservations().filter(r => r.bookingId === bookingId);
}

// Save reservation
export function saveAmenityReservation(reservation: AmenityReservation): AmenityReservation {
  if (typeof window === 'undefined') return reservation;

  const stored = localStorage.getItem(AMENITY_RESERVATIONS_KEY);
  const reservations: AmenityReservation[] = stored ? JSON.parse(stored) : defaultReservations;
  const existingIndex = reservations.findIndex(r => r.id === reservation.id);

  if (existingIndex >= 0) {
    reservation.updatedAt = new Date().toISOString();
    reservations[existingIndex] = reservation;
  } else {
    reservation.id = `res-${Date.now()}`;
    reservation.createdAt = new Date().toISOString();
    reservation.updatedAt = reservation.createdAt;
    reservations.push(reservation);
  }

  localStorage.setItem(AMENITY_RESERVATIONS_KEY, JSON.stringify(reservations));
  return reservation;
}

// Cancel reservation
export function cancelAmenityReservation(
  reservationId: string,
  cancelledBy: string,
  reason?: string
): AmenityReservation | null {
  const reservations = getAmenityReservations();
  const reservation = reservations.find(r => r.id === reservationId);

  if (!reservation) return null;

  reservation.status = 'cancelled';
  reservation.cancelledAt = new Date().toISOString();
  reservation.cancelledBy = cancelledBy;
  if (reason) reservation.cancelReason = reason;

  return saveAmenityReservation(reservation);
}

// Mark reservation as completed
export function completeAmenityReservation(reservationId: string): AmenityReservation | null {
  const reservations = getAmenityReservations();
  const reservation = reservations.find(r => r.id === reservationId);

  if (!reservation) return null;

  reservation.status = 'completed';
  return saveAmenityReservation(reservation);
}

// Mark as no-show
export function markReservationNoShow(reservationId: string): AmenityReservation | null {
  const reservations = getAmenityReservations();
  const reservation = reservations.find(r => r.id === reservationId);

  if (!reservation) return null;

  reservation.status = 'no_show';
  return saveAmenityReservation(reservation);
}

// Check availability for a time slot
export function checkSlotAvailability(
  amenityId: string,
  date: string,
  startTime: string,
  endTime: string
): { available: boolean; currentBookings: number; maxBookings: number; reason?: string } {
  const amenity = getAmenityById(amenityId);
  if (!amenity) {
    return { available: false, currentBookings: 0, maxBookings: 0, reason: 'Amenity not found' };
  }

  if (!amenity.isActive) {
    return { available: false, currentBookings: 0, maxBookings: 0, reason: 'Amenity is not available' };
  }

  // Check if day is available
  const dayOfWeek = new Date(date).getDay();
  if (!amenity.availableDays.includes(dayOfWeek)) {
    return { available: false, currentBookings: 0, maxBookings: 0, reason: 'Not available on this day' };
  }

  // Find matching time slot
  const slot = amenity.timeSlots.find(s => s.startTime === startTime && s.endTime === endTime);
  if (!slot) {
    return { available: false, currentBookings: 0, maxBookings: 0, reason: 'Invalid time slot' };
  }

  // Count existing reservations for this slot
  const reservations = getReservationsByAmenity(amenityId, date);
  const activeReservations = reservations.filter(
    r => r.status === 'confirmed' && r.startTime === startTime && r.endTime === endTime
  );

  const available = activeReservations.length < slot.maxBookings;

  return {
    available,
    currentBookings: activeReservations.length,
    maxBookings: slot.maxBookings,
    reason: available ? undefined : 'Time slot is fully booked',
  };
}

// Get settings
export function getAmenitySettings(organizationSlug: string = 'demo-campground'): AmenitySettings {
  if (typeof window === 'undefined') return defaultSettings;

  const stored = localStorage.getItem(AMENITY_SETTINGS_KEY);
  if (!stored) {
    localStorage.setItem(AMENITY_SETTINGS_KEY, JSON.stringify(defaultSettings));
    return defaultSettings;
  }

  const settings = JSON.parse(stored);
  if (settings.organizationSlug !== organizationSlug) {
    return { ...defaultSettings, organizationSlug };
  }
  return settings;
}

// Save settings
export function saveAmenitySettings(settings: AmenitySettings): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(AMENITY_SETTINGS_KEY, JSON.stringify(settings));
}

// Get statistics
export function getAmenityStats(): {
  totalAmenities: number;
  activeAmenities: number;
  todayReservations: number;
  upcomingReservations: number;
  completedReservations: number;
  cancelledReservations: number;
  totalRevenue: number;
  utilizationRate: number;
} {
  const amenities = getAmenities();
  const reservations = getAmenityReservations();
  const today = new Date().toISOString().split('T')[0] ?? '';

  const activeAmenities = amenities.filter(a => a.isActive);
  const todayReservations = reservations.filter(r => r.date === today && r.status === 'confirmed');
  const upcomingReservations = reservations.filter(r => r.date > today && r.status === 'confirmed');
  const completedReservations = reservations.filter(r => r.status === 'completed');
  const cancelledReservations = reservations.filter(r => r.status === 'cancelled');
  const totalRevenue = reservations
    .filter(r => r.status === 'completed' || r.status === 'confirmed')
    .reduce((sum, r) => sum + r.fee, 0);

  // Calculate utilization rate (completed + confirmed vs total capacity)
  const totalSlots = activeAmenities.reduce((sum, a) => sum + a.timeSlots.length * 7, 0); // Weekly slots
  const usedSlots = todayReservations.length + completedReservations.length;
  const utilizationRate = totalSlots > 0 ? (usedSlots / totalSlots) * 100 : 0;

  return {
    totalAmenities: amenities.length,
    activeAmenities: activeAmenities.length,
    todayReservations: todayReservations.length,
    upcomingReservations: upcomingReservations.length,
    completedReservations: completedReservations.length,
    cancelledReservations: cancelledReservations.length,
    totalRevenue,
    utilizationRate: Math.min(utilizationRate, 100),
  };
}

// Get amenity usage by type
export function getUsageByAmenityType(): { type: string; count: number; revenue: number }[] {
  const reservations = getAmenityReservations();
  const amenities = getAmenities();

  const typeMap = new Map<string, { count: number; revenue: number }>();

  reservations.forEach(r => {
    const amenity = amenities.find(a => a.id === r.amenityId);
    if (amenity && (r.status === 'completed' || r.status === 'confirmed')) {
      const existing = typeMap.get(amenity.type) || { count: 0, revenue: 0 };
      typeMap.set(amenity.type, {
        count: existing.count + 1,
        revenue: existing.revenue + r.fee,
      });
    }
  });

  return Array.from(typeMap.entries()).map(([type, data]) => ({
    type,
    count: data.count,
    revenue: data.revenue,
  }));
}

// Format time for display
export function formatTimeDisplay(time: string): string {
  const [hours = '0', minutes = '00'] = time.split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minutes} ${ampm}`;
}

// Get amenity type label
export function getAmenityTypeLabel(type: Amenity['type']): string {
  const labels: Record<Amenity['type'], string> = {
    pool: 'Pool',
    bbq: 'BBQ Area',
    pavilion: 'Pavilion',
    playground: 'Playground',
    laundry: 'Laundry',
    fitness: 'Fitness Center',
    game_room: 'Game Room',
    kayak: 'Kayak Rental',
    bike: 'Bike Rental',
    other: 'Other',
  };
  return labels[type] || type;
}

// Get amenity type icon name (for use with lucide-react)
export function getAmenityTypeIcon(type: Amenity['type']): string {
  const icons: Record<Amenity['type'], string> = {
    pool: 'Waves',
    bbq: 'Flame',
    pavilion: 'Home',
    playground: 'Baby',
    laundry: 'Shirt',
    fitness: 'Dumbbell',
    game_room: 'Gamepad2',
    kayak: 'Ship',
    bike: 'Bike',
    other: 'Package',
  };
  return icons[type] || 'Package';
}
