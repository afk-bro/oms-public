// Booking rules data store using localStorage for demo purposes
// In production, this would be stored in the database

export interface StayRule {
  id: string;
  organizationSlug: string;
  name: string;
  type: 'minimum' | 'maximum';
  nights: number;
  resourceTypeIds: string[]; // empty = all resource types
  seasonStart?: string; // YYYY-MM-DD, optional for seasonal rules
  seasonEnd?: string;
  daysOfWeek: number[]; // 0-6, Sunday-Saturday, empty = all days
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Day restriction rules for check-in and check-out
export interface DayRestrictionRule {
  id: string;
  organizationSlug: string;
  name: string;
  type: 'arrival' | 'departure'; // arrival = check-in days, departure = check-out days
  allowedDays: number[]; // 0-6, Sunday-Saturday - days that ARE allowed
  resourceTypeIds: string[]; // empty = all resource types
  seasonStart?: string; // YYYY-MM-DD, optional for seasonal rules
  seasonEnd?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

const STAY_RULES_STORAGE_KEY = 'oms_stay_rules';
const DAY_RESTRICTIONS_STORAGE_KEY = 'oms_day_restrictions';

// Get all stay rules
export function getStayRules(): StayRule[] {
  if (typeof window === 'undefined') return getDefaultRules();
  const stored = localStorage.getItem(STAY_RULES_STORAGE_KEY);
  if (!stored) {
    // Initialize with default rules
    const defaults = getDefaultRules();
    localStorage.setItem(STAY_RULES_STORAGE_KEY, JSON.stringify(defaults));
    return defaults;
  }
  try {
    return JSON.parse(stored);
  } catch {
    return getDefaultRules();
  }
}

// Get stay rules for a specific organization
export function getStayRulesByOrg(organizationSlug: string): StayRule[] {
  return getStayRules().filter(rule => rule.organizationSlug === organizationSlug);
}

// Get active rules that apply to a specific booking request
export function getApplicableRules(
  organizationSlug: string,
  checkInDate: Date,
  resourceTypeId?: string
): StayRule[] {
  const rules = getStayRulesByOrg(organizationSlug);
  const dayOfWeek = checkInDate.getDay();

  return rules.filter(rule => {
    if (!rule.isActive) return false;

    // Check resource type match
    if (rule.resourceTypeIds.length > 0 && resourceTypeId) {
      if (!rule.resourceTypeIds.includes(resourceTypeId)) return false;
    }

    // Check day of week match
    if (rule.daysOfWeek.length > 0) {
      if (!rule.daysOfWeek.includes(dayOfWeek)) return false;
    }

    // Check seasonal match
    if (rule.seasonStart && rule.seasonEnd) {
      const year = checkInDate.getFullYear();
      const seasonStart = new Date(`${year}-${rule.seasonStart.slice(5)}`);
      const seasonEnd = new Date(`${year}-${rule.seasonEnd.slice(5)}`);

      // Handle year wrap (e.g., winter season from Nov to Feb)
      if (seasonStart <= seasonEnd) {
        if (checkInDate < seasonStart || checkInDate > seasonEnd) return false;
      } else {
        if (checkInDate < seasonStart && checkInDate > seasonEnd) return false;
      }
    }

    return true;
  });
}

// Validate a booking against stay rules
export function validateStayDuration(
  organizationSlug: string,
  checkInDate: Date,
  checkOutDate: Date,
  resourceTypeId?: string
): { valid: boolean; error?: string; minNights?: number; maxNights?: number } {
  const nightsStay = Math.ceil(
    (checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  const applicableRules = getApplicableRules(organizationSlug, checkInDate, resourceTypeId);

  // Find most restrictive minimum
  const minRules = applicableRules.filter(r => r.type === 'minimum');
  const maxMinNights = minRules.length > 0
    ? Math.max(...minRules.map(r => r.nights))
    : 1;

  // Find most restrictive maximum
  const maxRules = applicableRules.filter(r => r.type === 'maximum');
  const minMaxNights = maxRules.length > 0
    ? Math.min(...maxRules.map(r => r.nights))
    : 365;

  if (nightsStay < maxMinNights) {
    const rule = minRules.find(r => r.nights === maxMinNights);
    return {
      valid: false,
      error: `Minimum stay of ${maxMinNights} night${maxMinNights > 1 ? 's' : ''} required${rule?.name ? ` (${rule.name})` : ''}`,
      minNights: maxMinNights,
      maxNights: minMaxNights,
    };
  }

  if (nightsStay > minMaxNights) {
    const rule = maxRules.find(r => r.nights === minMaxNights);
    return {
      valid: false,
      error: `Maximum stay of ${minMaxNights} night${minMaxNights > 1 ? 's' : ''} allowed${rule?.name ? ` (${rule.name})` : ''}`,
      minNights: maxMinNights,
      maxNights: minMaxNights,
    };
  }

  return { valid: true, minNights: maxMinNights, maxNights: minMaxNights };
}

// Add a new stay rule
export function addStayRule(rule: Omit<StayRule, 'id' | 'createdAt' | 'updatedAt'>): StayRule {
  const rules = getStayRules();

  const newRule: StayRule = {
    ...rule,
    id: `rule-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  rules.push(newRule);
  localStorage.setItem(STAY_RULES_STORAGE_KEY, JSON.stringify(rules));

  return newRule;
}

// Update a stay rule
export function updateStayRule(id: string, updates: Partial<StayRule>): StayRule | null {
  const rules = getStayRules();
  const index = rules.findIndex(r => r.id === id);
  if (index === -1) return null;

  const existingRule = rules[index];
  if (!existingRule) return null;

  rules[index] = {
    ...existingRule,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  localStorage.setItem(STAY_RULES_STORAGE_KEY, JSON.stringify(rules));
  return rules[index] ?? null;
}

// Delete a stay rule
export function deleteStayRule(id: string): boolean {
  const rules = getStayRules();
  const filtered = rules.filter(r => r.id !== id);
  if (filtered.length === rules.length) return false;
  localStorage.setItem(STAY_RULES_STORAGE_KEY, JSON.stringify(filtered));
  return true;
}

// Toggle rule active status
export function toggleStayRuleActive(id: string): StayRule | null {
  const rules = getStayRules();
  const rule = rules.find(r => r.id === id);
  if (!rule) return null;
  return updateStayRule(id, { isActive: !rule.isActive });
}

// Default rules for demo
function getDefaultRules(): StayRule[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'rule-default-1',
      organizationSlug: 'demo-campground',
      name: 'Weekend Minimum (2 nights)',
      type: 'minimum',
      nights: 2,
      resourceTypeIds: [],
      daysOfWeek: [5, 6], // Friday, Saturday
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'rule-default-2',
      organizationSlug: 'demo-campground',
      name: 'Summer Maximum (14 nights)',
      type: 'maximum',
      nights: 14,
      resourceTypeIds: [],
      seasonStart: '2024-06-01',
      seasonEnd: '2024-08-31',
      daysOfWeek: [],
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'rule-default-3',
      organizationSlug: 'demo-campground',
      name: 'Holiday Minimum (3 nights)',
      type: 'minimum',
      nights: 3,
      resourceTypeIds: [],
      seasonStart: '2024-12-20',
      seasonEnd: '2025-01-05',
      daysOfWeek: [],
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'rule-default-4',
      organizationSlug: 'demo',
      name: 'Weekend Minimum (2 nights)',
      type: 'minimum',
      nights: 2,
      resourceTypeIds: [],
      daysOfWeek: [5, 6],
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'rule-default-5',
      organizationSlug: 'demo',
      name: 'Maximum Stay (21 nights)',
      type: 'maximum',
      nights: 21,
      resourceTypeIds: [],
      daysOfWeek: [],
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

// Get day name helper
export function getDayName(dayIndex: number): string {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[dayIndex] || '';
}

// Get short day name helper
export function getShortDayName(dayIndex: number): string {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return days[dayIndex] || '';
}

// ========== DAY RESTRICTION RULES ==========

// Get all day restriction rules
export function getDayRestrictionRules(): DayRestrictionRule[] {
  if (typeof window === 'undefined') return getDefaultDayRestrictionRules();
  const stored = localStorage.getItem(DAY_RESTRICTIONS_STORAGE_KEY);
  if (!stored) {
    const defaults = getDefaultDayRestrictionRules();
    localStorage.setItem(DAY_RESTRICTIONS_STORAGE_KEY, JSON.stringify(defaults));
    return defaults;
  }
  try {
    return JSON.parse(stored);
  } catch {
    return getDefaultDayRestrictionRules();
  }
}

// Get day restriction rules for a specific organization
export function getDayRestrictionRulesByOrg(organizationSlug: string): DayRestrictionRule[] {
  return getDayRestrictionRules().filter(rule => rule.organizationSlug === organizationSlug);
}

// Check if a date is within a seasonal range
function isDateInSeason(date: Date, seasonStart?: string, seasonEnd?: string): boolean {
  if (!seasonStart || !seasonEnd) return true;

  const year = date.getFullYear();
  const startDate = new Date(`${year}-${seasonStart.slice(5)}`);
  const endDate = new Date(`${year}-${seasonEnd.slice(5)}`);

  // Handle year wrap (e.g., winter season from Nov to Feb)
  if (startDate <= endDate) {
    return date >= startDate && date <= endDate;
  } else {
    return date >= startDate || date <= endDate;
  }
}

// Get applicable day restriction rules for a specific date
export function getApplicableDayRestrictions(
  organizationSlug: string,
  date: Date,
  type: 'arrival' | 'departure',
  resourceTypeId?: string
): DayRestrictionRule[] {
  const rules = getDayRestrictionRulesByOrg(organizationSlug);

  return rules.filter(rule => {
    if (!rule.isActive) return false;
    if (rule.type !== type) return false;

    // Check resource type match
    if (rule.resourceTypeIds.length > 0 && resourceTypeId) {
      if (!rule.resourceTypeIds.includes(resourceTypeId)) return false;
    }

    // Check seasonal match
    if (!isDateInSeason(date, rule.seasonStart, rule.seasonEnd)) return false;

    return true;
  });
}

// Get allowed days for arrival (check-in) on a specific date
export function getAllowedArrivalDays(
  organizationSlug: string,
  date: Date,
  resourceTypeId?: string
): number[] | null {
  const rules = getApplicableDayRestrictions(organizationSlug, date, 'arrival', resourceTypeId);

  // If no rules apply, all days are allowed (return null to indicate no restriction)
  if (rules.length === 0) return null;

  // Find the intersection of all allowed days across rules
  // Start with first rule's allowed days, then intersect with each subsequent rule
  let allowedDays = rules[0]?.allowedDays || [];

  for (let i = 1; i < rules.length; i++) {
    const rule = rules[i];
    if (rule) {
      allowedDays = allowedDays.filter(day => rule.allowedDays.includes(day));
    }
  }

  return allowedDays;
}

// Get allowed days for departure (check-out) on a specific date
export function getAllowedDepartureDays(
  organizationSlug: string,
  date: Date,
  resourceTypeId?: string
): number[] | null {
  const rules = getApplicableDayRestrictions(organizationSlug, date, 'departure', resourceTypeId);

  // If no rules apply, all days are allowed (return null to indicate no restriction)
  if (rules.length === 0) return null;

  // Find the intersection of all allowed days across rules
  let allowedDays = rules[0]?.allowedDays || [];

  for (let i = 1; i < rules.length; i++) {
    const rule = rules[i];
    if (rule) {
      allowedDays = allowedDays.filter(day => rule.allowedDays.includes(day));
    }
  }

  return allowedDays;
}

// Validate arrival day
export function validateArrivalDay(
  organizationSlug: string,
  arrivalDate: Date,
  resourceTypeId?: string
): { valid: boolean; error?: string; allowedDays?: number[] } {
  const allowedDays = getAllowedArrivalDays(organizationSlug, arrivalDate, resourceTypeId);

  // If no restrictions, all days are valid
  if (allowedDays === null) return { valid: true };

  const dayOfWeek = arrivalDate.getDay();

  if (!allowedDays.includes(dayOfWeek)) {
    const dayNames = allowedDays.map(d => getDayName(d)).join(', ');
    return {
      valid: false,
      error: `Check-in is only available on: ${dayNames}`,
      allowedDays,
    };
  }

  return { valid: true, allowedDays };
}

// Validate departure day
export function validateDepartureDay(
  organizationSlug: string,
  departureDate: Date,
  resourceTypeId?: string
): { valid: boolean; error?: string; allowedDays?: number[] } {
  const allowedDays = getAllowedDepartureDays(organizationSlug, departureDate, resourceTypeId);

  // If no restrictions, all days are valid
  if (allowedDays === null) return { valid: true };

  const dayOfWeek = departureDate.getDay();

  if (!allowedDays.includes(dayOfWeek)) {
    const dayNames = allowedDays.map(d => getDayName(d)).join(', ');
    return {
      valid: false,
      error: `Check-out is only available on: ${dayNames}`,
      allowedDays,
    };
  }

  return { valid: true, allowedDays };
}

// Add a new day restriction rule
export function addDayRestrictionRule(rule: Omit<DayRestrictionRule, 'id' | 'createdAt' | 'updatedAt'>): DayRestrictionRule {
  const rules = getDayRestrictionRules();

  const newRule: DayRestrictionRule = {
    ...rule,
    id: `day-rule-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  rules.push(newRule);
  localStorage.setItem(DAY_RESTRICTIONS_STORAGE_KEY, JSON.stringify(rules));

  return newRule;
}

// Update a day restriction rule
export function updateDayRestrictionRule(id: string, updates: Partial<DayRestrictionRule>): DayRestrictionRule | null {
  const rules = getDayRestrictionRules();
  const index = rules.findIndex(r => r.id === id);
  if (index === -1) return null;

  const existingRule = rules[index];
  if (!existingRule) return null;

  rules[index] = {
    ...existingRule,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  localStorage.setItem(DAY_RESTRICTIONS_STORAGE_KEY, JSON.stringify(rules));
  return rules[index] ?? null;
}

// Delete a day restriction rule
export function deleteDayRestrictionRule(id: string): boolean {
  const rules = getDayRestrictionRules();
  const filtered = rules.filter(r => r.id !== id);
  if (filtered.length === rules.length) return false;
  localStorage.setItem(DAY_RESTRICTIONS_STORAGE_KEY, JSON.stringify(filtered));
  return true;
}

// Toggle day restriction rule active status
export function toggleDayRestrictionRuleActive(id: string): DayRestrictionRule | null {
  const rules = getDayRestrictionRules();
  const rule = rules.find(r => r.id === id);
  if (!rule) return null;
  return updateDayRestrictionRule(id, { isActive: !rule.isActive });
}

// Default day restriction rules for demo
function getDefaultDayRestrictionRules(): DayRestrictionRule[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'day-rule-default-1',
      organizationSlug: 'demo-campground',
      name: 'Peak Season Arrival (Fri/Sat only)',
      type: 'arrival',
      allowedDays: [5, 6], // Friday, Saturday
      resourceTypeIds: [],
      seasonStart: '2025-06-01',
      seasonEnd: '2025-08-31',
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'day-rule-default-2',
      organizationSlug: 'demo-campground',
      name: 'Peak Season Departure (Sunday only)',
      type: 'departure',
      allowedDays: [0], // Sunday
      resourceTypeIds: [],
      seasonStart: '2025-06-01',
      seasonEnd: '2025-08-31',
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'day-rule-default-3',
      organizationSlug: 'demo',
      name: 'Weekend Arrivals Only',
      type: 'arrival',
      allowedDays: [5, 6], // Friday, Saturday
      resourceTypeIds: [],
      isActive: false, // Inactive by default for demo org
      createdAt: now,
      updatedAt: now,
    },
  ];
}
