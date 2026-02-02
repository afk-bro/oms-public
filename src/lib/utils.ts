import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge Tailwind CSS classes with clsx
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format a number as currency
 */
export function formatCurrency(
  amount: number,
  currency = 'USD',
  locale = 'en-US'
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(amount);
}

/**
 * Format a date for display
 */
export function formatDate(
  date: string | Date,
  options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  },
  locale = 'en-US'
): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat(locale, options).format(d);
}

/**
 * Format a date range
 */
export function formatDateRange(
  startDate: string | Date,
  endDate: string | Date,
  locale = 'en-US'
): string {
  const start = typeof startDate === 'string' ? new Date(startDate) : startDate;
  const end = typeof endDate === 'string' ? new Date(endDate) : endDate;

  const startFormatted = formatDate(start, { month: 'short', day: 'numeric' }, locale);
  const endFormatted = formatDate(end, { month: 'short', day: 'numeric', year: 'numeric' }, locale);

  // If same year, omit year from start date
  if (start.getFullYear() === end.getFullYear()) {
    return `${startFormatted} - ${endFormatted}`;
  }

  return `${formatDate(start, { month: 'short', day: 'numeric', year: 'numeric' }, locale)} - ${endFormatted}`;
}

/**
 * Calculate the number of nights between two dates
 */
export function calculateNights(startDate: string | Date, endDate: string | Date): number {
  const start = typeof startDate === 'string' ? new Date(startDate) : startDate;
  const end = typeof endDate === 'string' ? new Date(endDate) : endDate;

  const diffTime = Math.abs(end.getTime() - start.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Check if a date is a weekend (Saturday or Sunday)
 */
export function isWeekend(date: string | Date): boolean {
  const d = typeof date === 'string' ? new Date(date) : date;
  const day = d.getDay();
  return day === 0 || day === 6;
}

/**
 * Generate a random string for tokens/IDs
 */
export function generateRandomString(length = 32): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Generate a confirmation number
 */
export function generateConfirmationNumber(prefix = 'OMS'): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

/**
 * Slugify a string
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Capitalize first letter of each word
 */
export function titleCase(text: string): string {
  return text
    .toLowerCase()
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Debounce a function
 */
export function debounce<T extends (...args: Parameters<T>) => ReturnType<T>>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return (...args: Parameters<T>) => {
    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * Throttle a function
 */
export function throttle<T extends (...args: Parameters<T>) => ReturnType<T>>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;

  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * Deep clone an object
 */
export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Check if an object is empty
 */
export function isEmpty(obj: object): boolean {
  return Object.keys(obj).length === 0;
}

/**
 * Get initials from a name
 */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((word) => word.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Format a phone number for display
 */
export function formatPhone(phone: string): string {
  // Remove all non-numeric characters
  const cleaned = phone.replace(/\D/g, '');

  // Format as (XXX) XXX-XXXX for 10-digit numbers
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }

  // Format as +X (XXX) XXX-XXXX for 11-digit numbers
  if (cleaned.length === 11) {
    return `+${cleaned.slice(0, 1)} (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`;
  }

  // Return original if can't format
  return phone;
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Sleep for a specified number of milliseconds
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ============================================================================
// TIMEZONE UTILITIES
// ============================================================================

/**
 * Map of timezone identifiers to display names with abbreviations
 */
export const TIMEZONE_DISPLAY_MAP: Record<string, { name: string; abbr: string }> = {
  'America/Los_Angeles': { name: 'Pacific Time', abbr: 'PT' },
  'America/Denver': { name: 'Mountain Time', abbr: 'MT' },
  'America/Chicago': { name: 'Central Time', abbr: 'CT' },
  'America/New_York': { name: 'Eastern Time', abbr: 'ET' },
  'America/Anchorage': { name: 'Alaska Time', abbr: 'AKT' },
  'Pacific/Honolulu': { name: 'Hawaii Time', abbr: 'HT' },
  'UTC': { name: 'Coordinated Universal Time', abbr: 'UTC' },
};

/**
 * Get display name and abbreviation for a timezone
 */
export function getTimezoneDisplay(timezone: string): { name: string; abbr: string } {
  return TIMEZONE_DISPLAY_MAP[timezone] || { name: timezone, abbr: timezone.split('/').pop() || timezone };
}

/**
 * Format a date in a specific timezone
 */
export function formatDateInTimezone(
  date: string | Date,
  timezone: string,
  options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  },
  locale = 'en-US'
): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat(locale, {
    ...options,
    timeZone: timezone,
  }).format(d);
}

/**
 * Format a date and time in a specific timezone
 */
export function formatDateTimeInTimezone(
  date: string | Date,
  timezone: string,
  options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  },
  locale = 'en-US'
): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat(locale, {
    ...options,
    timeZone: timezone,
  }).format(d);
}

/**
 * Format time only in a specific timezone
 */
export function formatTimeInTimezone(
  date: string | Date,
  timezone: string,
  locale = 'en-US'
): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: timezone,
  }).format(d);
}

/**
 * Format a date range in a specific timezone with timezone indicator
 */
export function formatDateRangeInTimezone(
  startDate: string | Date,
  endDate: string | Date,
  timezone: string,
  showTimezone = false,
  locale = 'en-US'
): string {
  const start = typeof startDate === 'string' ? new Date(startDate) : startDate;
  const end = typeof endDate === 'string' ? new Date(endDate) : endDate;

  const startFormatted = formatDateInTimezone(start, timezone, { month: 'short', day: 'numeric' }, locale);
  const endFormatted = formatDateInTimezone(end, timezone, { month: 'short', day: 'numeric', year: 'numeric' }, locale);

  // Get year in the specified timezone
  const startYear = parseInt(formatDateInTimezone(start, timezone, { year: 'numeric' }, locale));
  const endYear = parseInt(formatDateInTimezone(end, timezone, { year: 'numeric' }, locale));

  let result: string;
  if (startYear === endYear) {
    result = `${startFormatted} - ${endFormatted}`;
  } else {
    result = `${formatDateInTimezone(start, timezone, { month: 'short', day: 'numeric', year: 'numeric' }, locale)} - ${endFormatted}`;
  }

  if (showTimezone) {
    const { abbr } = getTimezoneDisplay(timezone);
    result += ` (${abbr})`;
  }

  return result;
}

/**
 * Get the current date/time in a specific timezone as an ISO string
 */
export function getNowInTimezone(timezone: string): Date {
  // Create a formatter that will give us parts in the target timezone
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(new Date());
  const partMap: Record<string, string> = {};
  parts.forEach(({ type, value }) => {
    partMap[type] = value;
  });

  // Return a Date object (note: this will be in local timezone but represents the moment)
  return new Date();
}

/**
 * Check if a date is today in a specific timezone
 */
export function isTodayInTimezone(date: string | Date, timezone: string): boolean {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();

  const dateStr = formatDateInTimezone(d, timezone, { year: 'numeric', month: '2-digit', day: '2-digit' });
  const todayStr = formatDateInTimezone(now, timezone, { year: 'numeric', month: '2-digit', day: '2-digit' });

  return dateStr === todayStr;
}

/**
 * Convert a local date string (YYYY-MM-DD) to a Date object assuming it's in the org's timezone
 * Useful for date inputs which don't include timezone info
 */
export function localDateToUTC(dateStr: string, _timezone: string, time = '12:00:00'): Date {
  // Create a date string with the time and parse it
  const dateTimeStr = `${dateStr}T${time}`;

  // Create date in the timezone (this is approximate - for display purposes)
  // In production, would use a library like date-fns-tz or luxon
  // _timezone would be used to properly convert to UTC
  const date = new Date(dateTimeStr);
  return date;
}

/**
 * Format a date for display with the timezone abbreviation
 */
export function formatDateWithTimezone(
  date: string | Date,
  timezone: string,
  options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  },
  locale = 'en-US'
): string {
  const formatted = formatDateInTimezone(date, timezone, options, locale);
  const { abbr } = getTimezoneDisplay(timezone);
  return `${formatted} (${abbr})`;
}

/**
 * Retry a function with exponential backoff
 */
export async function retry<T>(
  fn: () => Promise<T>,
  maxAttempts = 3,
  baseDelay = 1000
): Promise<T> {
  let lastError: Error | undefined;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      if (attempt < maxAttempts) {
        const delay = baseDelay * Math.pow(2, attempt - 1);
        await sleep(delay);
      }
    }
  }

  throw lastError;
}
