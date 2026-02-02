'use client';

import { useOrgSettings } from '@/lib/context/org-settings';
import {
  formatDateInTimezone,
  formatDateTimeInTimezone,
  formatTimeInTimezone,
  formatDateRangeInTimezone,
  formatDateWithTimezone,
  getTimezoneDisplay,
  isTodayInTimezone,
} from '@/lib/utils';

/**
 * Custom hook for timezone-aware date formatting
 * Uses the organization's timezone setting from context
 */
export function useTimezone() {
  const { settings } = useOrgSettings();
  const timezone = settings.timezone;

  /**
   * Format a date in the organization's timezone
   */
  const formatDate = (
    date: string | Date,
    options?: Intl.DateTimeFormatOptions,
    locale?: string
  ): string => {
    return formatDateInTimezone(date, timezone, options, locale);
  };

  /**
   * Format a date and time in the organization's timezone
   */
  const formatDateTime = (
    date: string | Date,
    options?: Intl.DateTimeFormatOptions,
    locale?: string
  ): string => {
    return formatDateTimeInTimezone(date, timezone, options, locale);
  };

  /**
   * Format time only in the organization's timezone
   */
  const formatTime = (date: string | Date, locale?: string): string => {
    return formatTimeInTimezone(date, timezone, locale);
  };

  /**
   * Format a date range in the organization's timezone
   */
  const formatDateRange = (
    startDate: string | Date,
    endDate: string | Date,
    showTimezone?: boolean,
    locale?: string
  ): string => {
    return formatDateRangeInTimezone(startDate, endDate, timezone, showTimezone, locale);
  };

  /**
   * Format a date with timezone abbreviation
   */
  const formatDateWithTz = (
    date: string | Date,
    options?: Intl.DateTimeFormatOptions,
    locale?: string
  ): string => {
    return formatDateWithTimezone(date, timezone, options, locale);
  };

  /**
   * Check if a date is today in the organization's timezone
   */
  const isToday = (date: string | Date): boolean => {
    return isTodayInTimezone(date, timezone);
  };

  /**
   * Get the timezone display info (name and abbreviation)
   */
  const getTimezoneInfo = () => {
    return getTimezoneDisplay(timezone);
  };

  return {
    timezone,
    formatDate,
    formatDateTime,
    formatTime,
    formatDateRange,
    formatDateWithTz,
    isToday,
    getTimezoneInfo,
  };
}

export default useTimezone;
