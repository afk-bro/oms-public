'use client';

// Quiet Hours Violation Tracking Store
// Manages noise complaints and guest violation history

export type ViolationSeverity = 'warning' | 'minor' | 'major' | 'critical';
export type EscalationStatus = 'none' | 'manager_review' | 'final_warning' | 'blacklist_candidate';

export interface QuietHoursSettings {
  organizationSlug: string;
  enabled: boolean;
  quietHoursStart: string; // e.g., "22:00"
  quietHoursEnd: string;   // e.g., "07:00"
  warningThreshold: number; // violations before escalation
  blacklistThreshold: number; // violations before blacklist consideration
  autoNotifyGuest: boolean;
  autoEscalateToManager: boolean;
}

export interface QuietHoursViolation {
  id: string;
  organizationSlug: string;
  bookingId: string;
  guestId: string;
  guestName: string;
  guestEmail: string;
  resourceId: string;
  resourceName: string;
  violationDate: string;
  violationTime: string;
  description: string;
  severity: ViolationSeverity;
  actionTaken: string;
  reportedBy: string;
  reportedAt: string;
  guestNotified: boolean;
  guestNotifiedAt?: string;
  managerReviewed: boolean;
  managerReviewedAt?: string;
  managerNotes?: string;
  escalationStatus: EscalationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface GuestViolationHistory {
  guestId: string;
  guestName: string;
  guestEmail: string;
  totalViolations: number;
  lastViolationDate: string;
  escalationStatus: EscalationStatus;
  onBlacklist: boolean;
  violations: QuietHoursViolation[];
}

const QUIET_HOURS_SETTINGS_KEY = 'oms_quiet_hours_settings';
const QUIET_HOURS_VIOLATIONS_KEY = 'oms_quiet_hours_violations';

// Default settings
const defaultSettings: QuietHoursSettings = {
  organizationSlug: 'demo-campground',
  enabled: true,
  quietHoursStart: '22:00',
  quietHoursEnd: '07:00',
  warningThreshold: 2,
  blacklistThreshold: 5,
  autoNotifyGuest: true,
  autoEscalateToManager: true,
};

// Default violations for demo
const defaultViolations: QuietHoursViolation[] = [
  {
    id: 'vio-001',
    organizationSlug: 'demo-campground',
    bookingId: 'bk-201',
    guestId: 'guest-101',
    guestName: 'Mike Thompson',
    guestEmail: 'mike.thompson@email.com',
    resourceId: 'rv-003',
    resourceName: 'RV Site #3',
    violationDate: '2025-01-01',
    violationTime: '23:45',
    description: 'Loud music playing from vehicle speakers after quiet hours began',
    severity: 'minor',
    actionTaken: 'Staff approached and requested music be turned off. Guest complied.',
    reportedBy: 'John Smith (Night Staff)',
    reportedAt: '2025-01-01T23:50:00Z',
    guestNotified: true,
    guestNotifiedAt: '2025-01-01T23:50:00Z',
    managerReviewed: true,
    managerReviewedAt: '2025-01-02T08:30:00Z',
    managerNotes: 'First offense, guest was cooperative. No further action needed.',
    escalationStatus: 'none',
    createdAt: '2025-01-01T23:50:00Z',
    updatedAt: '2025-01-02T08:30:00Z',
  },
  {
    id: 'vio-002',
    organizationSlug: 'demo-campground',
    bookingId: 'bk-202',
    guestId: 'guest-102',
    guestName: 'Sarah Johnson',
    guestEmail: 'sarah.j@email.com',
    resourceId: 'cabin-b',
    resourceName: 'Cabin B',
    violationDate: '2025-01-02',
    violationTime: '01:30',
    description: 'Loud party with multiple guests. Music and shouting audible from neighboring sites.',
    severity: 'major',
    actionTaken: 'Police were called as guests refused initial request to quiet down. Party dispersed after police arrived.',
    reportedBy: 'Night Security',
    reportedAt: '2025-01-02T01:45:00Z',
    guestNotified: true,
    guestNotifiedAt: '2025-01-02T01:45:00Z',
    managerReviewed: true,
    managerReviewedAt: '2025-01-02T09:00:00Z',
    managerNotes: 'Serious violation. Guest has been warned that further incidents will result in eviction.',
    escalationStatus: 'final_warning',
    createdAt: '2025-01-02T01:45:00Z',
    updatedAt: '2025-01-02T09:00:00Z',
  },
  {
    id: 'vio-003',
    organizationSlug: 'demo-campground',
    bookingId: 'bk-203',
    guestId: 'guest-103',
    guestName: 'David Chen',
    guestEmail: 'david.chen@email.com',
    resourceId: 'rv-005',
    resourceName: 'RV Site #5',
    violationDate: '2025-01-02',
    violationTime: '06:15',
    description: 'Generator running before quiet hours ended',
    severity: 'warning',
    actionTaken: 'Staff asked guest to turn off generator until 7am. Guest apologized, was unaware of policy.',
    reportedBy: 'Morning Patrol',
    reportedAt: '2025-01-02T06:20:00Z',
    guestNotified: true,
    guestNotifiedAt: '2025-01-02T06:20:00Z',
    managerReviewed: false,
    escalationStatus: 'none',
    createdAt: '2025-01-02T06:20:00Z',
    updatedAt: '2025-01-02T06:20:00Z',
  },
  {
    id: 'vio-004',
    organizationSlug: 'demo-campground',
    bookingId: 'bk-204',
    guestId: 'guest-104',
    guestName: 'Robert Williams',
    guestEmail: 'rwilliams@email.com',
    resourceId: 'tent-02',
    resourceName: 'Tent Site #2',
    violationDate: '2024-12-28',
    violationTime: '00:30',
    description: 'Barking dog left unattended outside tent',
    severity: 'minor',
    actionTaken: 'Guest was contacted and brought dog inside tent.',
    reportedBy: 'Neighboring Camper Report',
    reportedAt: '2024-12-28T00:45:00Z',
    guestNotified: true,
    guestNotifiedAt: '2024-12-28T00:45:00Z',
    managerReviewed: true,
    managerReviewedAt: '2024-12-28T08:00:00Z',
    managerNotes: 'First violation for this guest.',
    escalationStatus: 'none',
    createdAt: '2024-12-28T00:45:00Z',
    updatedAt: '2024-12-28T08:00:00Z',
  },
  {
    id: 'vio-005',
    organizationSlug: 'demo-campground',
    bookingId: 'bk-205',
    guestId: 'guest-102',
    guestName: 'Sarah Johnson',
    guestEmail: 'sarah.j@email.com',
    resourceId: 'cabin-b',
    resourceName: 'Cabin B',
    violationDate: '2024-12-15',
    violationTime: '23:00',
    description: 'Loud TV heard from cabin with windows open',
    severity: 'warning',
    actionTaken: 'Staff requested guest close windows or lower volume. Guest complied.',
    reportedBy: 'Cabin A Guest',
    reportedAt: '2024-12-15T23:15:00Z',
    guestNotified: true,
    guestNotifiedAt: '2024-12-15T23:15:00Z',
    managerReviewed: true,
    managerReviewedAt: '2024-12-16T08:00:00Z',
    managerNotes: 'First offense for this guest during December stay.',
    escalationStatus: 'none',
    createdAt: '2024-12-15T23:15:00Z',
    updatedAt: '2024-12-16T08:00:00Z',
  },
];

// Get settings
export function getQuietHoursSettings(organizationSlug: string = 'demo-campground'): QuietHoursSettings {
  if (typeof window === 'undefined') return defaultSettings;

  const stored = localStorage.getItem(QUIET_HOURS_SETTINGS_KEY);
  if (!stored) {
    localStorage.setItem(QUIET_HOURS_SETTINGS_KEY, JSON.stringify(defaultSettings));
    return defaultSettings;
  }

  const settings = JSON.parse(stored);
  if (settings.organizationSlug !== organizationSlug) {
    return { ...defaultSettings, organizationSlug };
  }
  return settings;
}

// Save settings
export function saveQuietHoursSettings(settings: QuietHoursSettings): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(QUIET_HOURS_SETTINGS_KEY, JSON.stringify(settings));
}

// Get all violations
export function getQuietHoursViolations(organizationSlug: string = 'demo-campground'): QuietHoursViolation[] {
  if (typeof window === 'undefined') return defaultViolations;

  const stored = localStorage.getItem(QUIET_HOURS_VIOLATIONS_KEY);
  if (!stored) {
    localStorage.setItem(QUIET_HOURS_VIOLATIONS_KEY, JSON.stringify(defaultViolations));
    return defaultViolations.filter(v => v.organizationSlug === organizationSlug);
  }

  const violations: QuietHoursViolation[] = JSON.parse(stored);
  return violations.filter(v => v.organizationSlug === organizationSlug);
}

// Save a violation
export function saveQuietHoursViolation(violation: QuietHoursViolation): QuietHoursViolation {
  if (typeof window === 'undefined') return violation;

  const violations = getQuietHoursViolations();
  const existingIndex = violations.findIndex(v => v.id === violation.id);

  if (existingIndex >= 0) {
    violations[existingIndex] = { ...violation, updatedAt: new Date().toISOString() };
  } else {
    violation.id = `vio-${Date.now()}`;
    violation.createdAt = new Date().toISOString();
    violation.updatedAt = new Date().toISOString();
    violations.push(violation);
  }

  localStorage.setItem(QUIET_HOURS_VIOLATIONS_KEY, JSON.stringify(violations));
  return violation;
}

// Delete a violation
export function deleteQuietHoursViolation(violationId: string): void {
  if (typeof window === 'undefined') return;

  const violations = getQuietHoursViolations();
  const filtered = violations.filter(v => v.id !== violationId);
  localStorage.setItem(QUIET_HOURS_VIOLATIONS_KEY, JSON.stringify(filtered));
}

// Mark violation as reviewed by manager
export function markViolationAsReviewed(
  violationId: string,
  notes: string,
  newEscalationStatus?: EscalationStatus
): QuietHoursViolation | null {
  const violations = getQuietHoursViolations();
  const violation = violations.find(v => v.id === violationId);

  if (!violation) return null;

  violation.managerReviewed = true;
  violation.managerReviewedAt = new Date().toISOString();
  violation.managerNotes = notes;
  if (newEscalationStatus) {
    violation.escalationStatus = newEscalationStatus;
  }

  return saveQuietHoursViolation(violation);
}

// Get guest violation history
export function getGuestViolationHistory(guestId: string): GuestViolationHistory | null {
  const violations = getQuietHoursViolations();
  const guestViolations = violations.filter(v => v.guestId === guestId);

  if (guestViolations.length === 0) return null;

  // Sort by date descending
  guestViolations.sort((a, b) => new Date(b.violationDate).getTime() - new Date(a.violationDate).getTime());

  const firstViolation = guestViolations[0];
  const settings = getQuietHoursSettings();

  // Determine escalation status based on count
  let escalationStatus: EscalationStatus = 'none';
  if (guestViolations.length >= settings.blacklistThreshold) {
    escalationStatus = 'blacklist_candidate';
  } else if (guestViolations.length >= settings.warningThreshold + 1) {
    escalationStatus = 'final_warning';
  } else if (guestViolations.length >= settings.warningThreshold) {
    escalationStatus = 'manager_review';
  }

  if (!firstViolation) return null;

  return {
    guestId,
    guestName: firstViolation.guestName,
    guestEmail: firstViolation.guestEmail,
    totalViolations: guestViolations.length,
    lastViolationDate: firstViolation.violationDate,
    escalationStatus,
    onBlacklist: false, // Would check blacklist store in real implementation
    violations: guestViolations,
  };
}

// Get violations pending manager review
export function getPendingReviewViolations(): QuietHoursViolation[] {
  const violations = getQuietHoursViolations();
  return violations.filter(v => !v.managerReviewed);
}

// Get repeat offenders (guests with multiple violations)
export function getRepeatOffenders(threshold: number = 2): GuestViolationHistory[] {
  const violations = getQuietHoursViolations();
  const guestMap = new Map<string, QuietHoursViolation[]>();

  violations.forEach(v => {
    const existing = guestMap.get(v.guestId) || [];
    existing.push(v);
    guestMap.set(v.guestId, existing);
  });

  const offenders: GuestViolationHistory[] = [];
  guestMap.forEach((guestViolations, guestId) => {
    if (guestViolations.length >= threshold) {
      const history = getGuestViolationHistory(guestId);
      if (history) offenders.push(history);
    }
  });

  return offenders.sort((a, b) => b.totalViolations - a.totalViolations);
}

// Get violation statistics
export function getViolationStats(): {
  totalViolations: number;
  pendingReview: number;
  thisWeek: number;
  thisMonth: number;
  bySeverity: Record<ViolationSeverity, number>;
  byLocation: { location: string; count: number }[];
  byTime: { hour: number; count: number }[];
  repeatOffenderCount: number;
} {
  const violations = getQuietHoursViolations();
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const bySeverity: Record<ViolationSeverity, number> = {
    warning: 0,
    minor: 0,
    major: 0,
    critical: 0,
  };

  const locationMap = new Map<string, number>();
  const hourMap = new Map<number, number>();
  const guestViolationCounts = new Map<string, number>();

  let thisWeek = 0;
  let thisMonth = 0;

  violations.forEach(v => {
    const violationDate = new Date(v.violationDate);
    if (violationDate >= weekAgo) thisWeek++;
    if (violationDate >= monthAgo) thisMonth++;

    bySeverity[v.severity]++;

    locationMap.set(v.resourceName, (locationMap.get(v.resourceName) || 0) + 1);

    const [hourStr = '0'] = v.violationTime.split(':');
    const hour = parseInt(hourStr);
    hourMap.set(hour, (hourMap.get(hour) || 0) + 1);

    guestViolationCounts.set(v.guestId, (guestViolationCounts.get(v.guestId) || 0) + 1);
  });

  const byLocation = Array.from(locationMap.entries())
    .map(([location, count]) => ({ location, count }))
    .sort((a, b) => b.count - a.count);

  const byTime = Array.from(hourMap.entries())
    .map(([hour, count]) => ({ hour, count }))
    .sort((a, b) => a.hour - b.hour);

  const repeatOffenderCount = Array.from(guestViolationCounts.values())
    .filter(count => count >= 2).length;

  return {
    totalViolations: violations.length,
    pendingReview: violations.filter(v => !v.managerReviewed).length,
    thisWeek,
    thisMonth,
    bySeverity,
    byLocation,
    byTime,
    repeatOffenderCount,
  };
}

// Check if guest is blacklist candidate
export function isBlacklistCandidate(guestId: string): boolean {
  const settings = getQuietHoursSettings();
  const history = getGuestViolationHistory(guestId);
  return history ? history.totalViolations >= settings.blacklistThreshold : false;
}

// Log new violation (convenience function)
export function logViolation(data: {
  bookingId: string;
  guestId: string;
  guestName: string;
  guestEmail: string;
  resourceId: string;
  resourceName: string;
  violationDate: string;
  violationTime: string;
  description: string;
  severity: ViolationSeverity;
  actionTaken: string;
  reportedBy: string;
}): QuietHoursViolation {
  const settings = getQuietHoursSettings();
  const history = getGuestViolationHistory(data.guestId);
  const violationCount = history ? history.totalViolations + 1 : 1;

  // Determine escalation status
  let escalationStatus: EscalationStatus = 'none';
  if (violationCount >= settings.blacklistThreshold) {
    escalationStatus = 'blacklist_candidate';
  } else if (violationCount >= settings.warningThreshold + 1) {
    escalationStatus = 'final_warning';
  } else if (violationCount >= settings.warningThreshold) {
    escalationStatus = 'manager_review';
  }

  const violation: QuietHoursViolation = {
    id: '',
    organizationSlug: 'demo-campground',
    ...data,
    reportedAt: new Date().toISOString(),
    guestNotified: settings.autoNotifyGuest,
    guestNotifiedAt: settings.autoNotifyGuest ? new Date().toISOString() : undefined,
    managerReviewed: false,
    escalationStatus,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return saveQuietHoursViolation(violation);
}
