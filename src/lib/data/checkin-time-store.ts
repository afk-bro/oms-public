'use client';

// Check-In/Check-Out Time Management Store
// Manages early check-in, late checkout options and fees

export interface TimeOption {
  id: string;
  time: string; // HH:MM format
  fee: number;
  available: boolean;
  label: string;
  maxBookingsPerDay: number; // 0 = unlimited
}

export interface CheckInTimeSettings {
  organizationSlug: string;
  // Default times
  defaultCheckInTime: string;
  defaultCheckOutTime: string;
  // Early check-in options
  earlyCheckInEnabled: boolean;
  earlyCheckInOptions: TimeOption[];
  // Late checkout options
  lateCheckoutEnabled: boolean;
  lateCheckoutOptions: TimeOption[];
  // Availability settings
  autoApproveEarlyCheckIn: boolean;
  autoApproveLateCheckout: boolean;
  checkResourceAvailability: boolean;
  // Request settings
  allowRequestsUntilDaysBefore: number;
  notifyStaffOnRequest: boolean;
}

export interface TimeRequest {
  id: string;
  organizationSlug: string;
  bookingId: string;
  bookingConfirmation: string;
  guestName: string;
  guestEmail: string;
  resourceId: string;
  resourceName: string;
  type: 'early_checkin' | 'late_checkout';
  requestedTime: string;
  fee: number;
  status: 'pending' | 'approved' | 'denied';
  requestedAt: string;
  processedAt?: string;
  processedBy?: string;
  notes?: string;
  originalDate: string;
}

const CHECKIN_TIME_SETTINGS_KEY = 'oms_checkin_time_settings';
const TIME_REQUESTS_KEY = 'oms_time_requests';

// Default settings
const defaultSettings: CheckInTimeSettings = {
  organizationSlug: 'demo-campground',
  defaultCheckInTime: '14:00',
  defaultCheckOutTime: '11:00',
  earlyCheckInEnabled: true,
  earlyCheckInOptions: [
    { id: 'early-1', time: '12:00', fee: 25, available: true, label: '12:00 PM (2 hours early)', maxBookingsPerDay: 5 },
    { id: 'early-2', time: '10:00', fee: 50, available: true, label: '10:00 AM (4 hours early)', maxBookingsPerDay: 3 },
    { id: 'early-3', time: '08:00', fee: 75, available: true, label: '8:00 AM (6 hours early)', maxBookingsPerDay: 2 },
  ],
  lateCheckoutEnabled: true,
  lateCheckoutOptions: [
    { id: 'late-1', time: '13:00', fee: 30, available: true, label: '1:00 PM (2 hours late)', maxBookingsPerDay: 5 },
    { id: 'late-2', time: '15:00', fee: 50, available: true, label: '3:00 PM (4 hours late)', maxBookingsPerDay: 3 },
    { id: 'late-3', time: '17:00', fee: 75, available: true, label: '5:00 PM (6 hours late)', maxBookingsPerDay: 2 },
  ],
  autoApproveEarlyCheckIn: false,
  autoApproveLateCheckout: false,
  checkResourceAvailability: true,
  allowRequestsUntilDaysBefore: 1,
  notifyStaffOnRequest: true,
};

// Default sample requests
const defaultRequests: TimeRequest[] = [
  {
    id: 'req-001',
    organizationSlug: 'demo-campground',
    bookingId: 'bk-101',
    bookingConfirmation: 'PVC-2025-0101',
    guestName: 'John Smith',
    guestEmail: 'john.smith@email.com',
    resourceId: 'rv-001',
    resourceName: 'RV Site #1',
    type: 'early_checkin',
    requestedTime: '12:00',
    fee: 25,
    status: 'pending',
    requestedAt: '2025-01-02T10:00:00Z',
    originalDate: '2025-01-05',
  },
  {
    id: 'req-002',
    organizationSlug: 'demo-campground',
    bookingId: 'bk-102',
    bookingConfirmation: 'PVC-2025-0102',
    guestName: 'Sarah Johnson',
    guestEmail: 'sarah.j@email.com',
    resourceId: 'cabin-a',
    resourceName: 'Cabin A',
    type: 'late_checkout',
    requestedTime: '15:00',
    fee: 50,
    status: 'approved',
    requestedAt: '2025-01-01T14:00:00Z',
    processedAt: '2025-01-01T15:00:00Z',
    processedBy: 'Admin User',
    notes: 'Approved - cabin is not booked until next day',
    originalDate: '2025-01-03',
  },
  {
    id: 'req-003',
    organizationSlug: 'demo-campground',
    bookingId: 'bk-103',
    bookingConfirmation: 'PVC-2025-0103',
    guestName: 'Mike Williams',
    guestEmail: 'mike.w@email.com',
    resourceId: 'tent-01',
    resourceName: 'Tent Site #1',
    type: 'early_checkin',
    requestedTime: '10:00',
    fee: 50,
    status: 'denied',
    requestedAt: '2024-12-28T08:00:00Z',
    processedAt: '2024-12-28T10:00:00Z',
    processedBy: 'Admin User',
    notes: 'Site occupied by previous guest until standard checkout time',
    originalDate: '2024-12-29',
  },
  {
    id: 'req-004',
    organizationSlug: 'demo-campground',
    bookingId: 'bk-104',
    bookingConfirmation: 'PVC-2025-0104',
    guestName: 'Emily Davis',
    guestEmail: 'emily.d@email.com',
    resourceId: 'rv-003',
    resourceName: 'RV Site #3',
    type: 'late_checkout',
    requestedTime: '13:00',
    fee: 30,
    status: 'pending',
    requestedAt: '2025-01-02T16:00:00Z',
    originalDate: '2025-01-04',
  },
];

// Get settings
export function getCheckInTimeSettings(organizationSlug: string = 'demo-campground'): CheckInTimeSettings {
  if (typeof window === 'undefined') return defaultSettings;

  const stored = localStorage.getItem(CHECKIN_TIME_SETTINGS_KEY);
  if (!stored) {
    localStorage.setItem(CHECKIN_TIME_SETTINGS_KEY, JSON.stringify(defaultSettings));
    return defaultSettings;
  }

  const settings = JSON.parse(stored);
  if (settings.organizationSlug !== organizationSlug) {
    return { ...defaultSettings, organizationSlug };
  }
  return settings;
}

// Save settings
export function saveCheckInTimeSettings(settings: CheckInTimeSettings): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CHECKIN_TIME_SETTINGS_KEY, JSON.stringify(settings));
}

// Get all time requests
export function getTimeRequests(organizationSlug: string = 'demo-campground'): TimeRequest[] {
  if (typeof window === 'undefined') return defaultRequests;

  const stored = localStorage.getItem(TIME_REQUESTS_KEY);
  if (!stored) {
    localStorage.setItem(TIME_REQUESTS_KEY, JSON.stringify(defaultRequests));
    return defaultRequests.filter(r => r.organizationSlug === organizationSlug);
  }

  const requests: TimeRequest[] = JSON.parse(stored);
  return requests.filter(r => r.organizationSlug === organizationSlug);
}

// Save a time request
export function saveTimeRequest(request: TimeRequest): TimeRequest {
  if (typeof window === 'undefined') return request;

  const requests = getTimeRequests();
  const existingIndex = requests.findIndex(r => r.id === request.id);

  if (existingIndex >= 0) {
    requests[existingIndex] = request;
  } else {
    request.id = `req-${Date.now()}`;
    request.requestedAt = new Date().toISOString();
    requests.push(request);
  }

  localStorage.setItem(TIME_REQUESTS_KEY, JSON.stringify(requests));
  return request;
}

// Delete a time request
export function deleteTimeRequest(requestId: string): void {
  if (typeof window === 'undefined') return;

  const requests = getTimeRequests();
  const filtered = requests.filter(r => r.id !== requestId);
  localStorage.setItem(TIME_REQUESTS_KEY, JSON.stringify(filtered));
}

// Approve a request
export function approveTimeRequest(requestId: string, processedBy: string, notes?: string): TimeRequest | null {
  const requests = getTimeRequests();
  const request = requests.find(r => r.id === requestId);

  if (!request) return null;

  request.status = 'approved';
  request.processedAt = new Date().toISOString();
  request.processedBy = processedBy;
  if (notes) request.notes = notes;

  return saveTimeRequest(request);
}

// Deny a request
export function denyTimeRequest(requestId: string, processedBy: string, notes?: string): TimeRequest | null {
  const requests = getTimeRequests();
  const request = requests.find(r => r.id === requestId);

  if (!request) return null;

  request.status = 'denied';
  request.processedAt = new Date().toISOString();
  request.processedBy = processedBy;
  if (notes) request.notes = notes;

  return saveTimeRequest(request);
}

// Get pending requests
export function getPendingRequests(): TimeRequest[] {
  return getTimeRequests().filter(r => r.status === 'pending');
}

// Get requests by booking
export function getRequestsByBooking(bookingId: string): TimeRequest[] {
  return getTimeRequests().filter(r => r.bookingId === bookingId);
}

// Check if early check-in is available for a date/resource
export function isEarlyCheckInAvailable(
  resourceId: string,
  date: string,
  timeOptionId: string
): { available: boolean; reason?: string } {
  const settings = getCheckInTimeSettings();
  const option = settings.earlyCheckInOptions.find(o => o.id === timeOptionId);

  if (!option || !option.available) {
    return { available: false, reason: 'This option is not available' };
  }

  if (option.maxBookingsPerDay > 0) {
    const requests = getTimeRequests();
    const approvedCount = requests.filter(
      r => r.type === 'early_checkin' &&
           r.originalDate === date &&
           r.resourceId === resourceId &&
           r.requestedTime === option.time &&
           r.status === 'approved'
    ).length;

    if (approvedCount >= option.maxBookingsPerDay) {
      return { available: false, reason: 'Maximum bookings reached for this time slot' };
    }
  }

  return { available: true };
}

// Check if late checkout is available for a date/resource
export function isLateCheckoutAvailable(
  resourceId: string,
  date: string,
  timeOptionId: string
): { available: boolean; reason?: string } {
  const settings = getCheckInTimeSettings();
  const option = settings.lateCheckoutOptions.find(o => o.id === timeOptionId);

  if (!option || !option.available) {
    return { available: false, reason: 'This option is not available' };
  }

  if (option.maxBookingsPerDay > 0) {
    const requests = getTimeRequests();
    const approvedCount = requests.filter(
      r => r.type === 'late_checkout' &&
           r.originalDate === date &&
           r.resourceId === resourceId &&
           r.requestedTime === option.time &&
           r.status === 'approved'
    ).length;

    if (approvedCount >= option.maxBookingsPerDay) {
      return { available: false, reason: 'Maximum bookings reached for this time slot' };
    }
  }

  return { available: true };
}

// Get request statistics
export function getTimeRequestStats(): {
  totalRequests: number;
  pendingRequests: number;
  earlyCheckInRequests: number;
  lateCheckoutRequests: number;
  approvedToday: number;
  totalFeeRevenue: number;
  approvalRate: number;
} {
  const requests = getTimeRequests();
  const today = new Date().toISOString().split('T')[0];

  const processedRequests = requests.filter(r => r.status !== 'pending');
  const approvedRequests = requests.filter(r => r.status === 'approved');

  return {
    totalRequests: requests.length,
    pendingRequests: requests.filter(r => r.status === 'pending').length,
    earlyCheckInRequests: requests.filter(r => r.type === 'early_checkin').length,
    lateCheckoutRequests: requests.filter(r => r.type === 'late_checkout').length,
    approvedToday: approvedRequests.filter(r => r.processedAt?.startsWith(today ?? '')).length,
    totalFeeRevenue: approvedRequests.reduce((sum, r) => sum + r.fee, 0),
    approvalRate: processedRequests.length > 0
      ? (approvedRequests.length / processedRequests.length) * 100
      : 0,
  };
}

// Format time for display
export function formatTimeDisplay(time: string): string {
  const [hours = '0', minutes = '00'] = time.split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minutes} ${ampm}`;
}

// Calculate time difference from standard time
export function getTimeDifference(requestedTime: string, standardTime: string, type: 'early_checkin' | 'late_checkout'): string {
  const reqParts = requestedTime.split(':').map(Number);
  const stdParts = standardTime.split(':').map(Number);
  const reqHours = reqParts[0] ?? 0;
  const reqMinutes = reqParts[1] ?? 0;
  const stdHours = stdParts[0] ?? 0;
  const stdMinutes = stdParts[1] ?? 0;

  const reqTotalMinutes = reqHours * 60 + reqMinutes;
  const stdTotalMinutes = stdHours * 60 + stdMinutes;

  let diffMinutes: number;
  if (type === 'early_checkin') {
    diffMinutes = stdTotalMinutes - reqTotalMinutes;
  } else {
    diffMinutes = reqTotalMinutes - stdTotalMinutes;
  }

  const hours = Math.floor(diffMinutes / 60);
  const minutes = diffMinutes % 60;

  if (hours > 0 && minutes > 0) {
    return `${hours}h ${minutes}m`;
  } else if (hours > 0) {
    return `${hours} hour${hours > 1 ? 's' : ''}`;
  } else {
    return `${minutes} minute${minutes > 1 ? 's' : ''}`;
  }
}
