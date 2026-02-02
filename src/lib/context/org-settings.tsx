'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Organization UI Labels
export interface UILabels {
  resourceSingular: string;
  resourcePlural: string;
  guestSingular: string;
  guestPlural: string;
  checkInLabel: string;
  checkOutLabel: string;
  bookingLabel: string;
}

// Full organization settings
export interface OrgSettings {
  // Identity
  name: string;
  slug: string;
  email: string;
  phone: string;
  address: string;
  website: string;
  timezone: string;

  // Booking
  checkInTime: string;
  checkOutTime: string;
  minAdvanceBookingDays: number;
  maxAdvanceBookingDays: number;
  defaultBookingStatus: string;
  allowInstantConfirmation: boolean;
  requireDeposit: boolean;
  depositPercent: number;
  depositType: 'percent' | 'fixed';
  depositFixedAmount: number;
  balanceDueDays: number; // Days before check-in when balance is due

  // Labels
  labels: UILabels;

  // Branding
  primaryColor: string;
  accentColor: string;
  logoUrl: string;

  // Notifications
  sendConfirmationEmail: boolean;
  sendReminderEmail: boolean;
  reminderDaysBefore: number;
  sendCancellationEmail: boolean;

  // Payment
  stripeEnabled: boolean;
  stripePublicKey: string;
  acceptCash: boolean;
  acceptCard: boolean;
  taxRate: number;
}

// Default settings
const defaultLabels: UILabels = {
  resourceSingular: 'Site',
  resourcePlural: 'Sites',
  guestSingular: 'Camper',
  guestPlural: 'Campers',
  checkInLabel: 'Check-in',
  checkOutLabel: 'Check-out',
  bookingLabel: 'Reservation',
};

const defaultSettings: OrgSettings = {
  name: 'Pine Valley Campground',
  slug: 'demo-campground',
  email: 'contact@pinevalley.com',
  phone: '(555) 123-4567',
  address: '123 Forest Road, Pine Valley, CA 95946',
  website: 'https://pinevalley.com',
  timezone: 'America/Los_Angeles',
  checkInTime: '14:00',
  checkOutTime: '11:00',
  minAdvanceBookingDays: 1,
  maxAdvanceBookingDays: 365,
  defaultBookingStatus: 'pending',
  allowInstantConfirmation: true,
  requireDeposit: true,
  depositPercent: 50,
  depositType: 'percent',
  depositFixedAmount: 100,
  balanceDueDays: 7,
  labels: defaultLabels,
  primaryColor: '#06251c',
  accentColor: '#d4a574',
  logoUrl: '',
  sendConfirmationEmail: true,
  sendReminderEmail: true,
  reminderDaysBefore: 3,
  sendCancellationEmail: true,
  stripeEnabled: false,
  stripePublicKey: '',
  acceptCash: true,
  acceptCard: true,
  taxRate: 8.0,
};

// Context type
interface OrgSettingsContextType {
  settings: OrgSettings;
  labels: UILabels;
  updateSettings: (newSettings: Partial<OrgSettings>) => void;
  updateLabels: (newLabels: Partial<UILabels>) => void;
}

// Create context
const OrgSettingsContext = createContext<OrgSettingsContextType | undefined>(undefined);

// Storage key
const STORAGE_KEY = 'oms_org_settings';

// Provider component
export function OrgSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<OrgSettings>(defaultSettings);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load settings from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Merge with defaults to handle any missing fields
        setSettings({
          ...defaultSettings,
          ...parsed,
          labels: {
            ...defaultLabels,
            ...(parsed.labels || {}),
          },
        });
      }
    } catch (error) {
      console.error('Error loading org settings:', error);
    }
    setIsLoaded(true);
  }, []);

  // Save settings to localStorage when they change
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      } catch (error) {
        console.error('Error saving org settings:', error);
      }
    }
  }, [settings, isLoaded]);

  // Update full settings
  const updateSettings = (newSettings: Partial<OrgSettings>) => {
    setSettings((prev) => ({
      ...prev,
      ...newSettings,
    }));
  };

  // Update just labels
  const updateLabels = (newLabels: Partial<UILabels>) => {
    setSettings((prev) => ({
      ...prev,
      labels: {
        ...prev.labels,
        ...newLabels,
      },
    }));
  };

  return (
    <OrgSettingsContext.Provider
      value={{
        settings,
        labels: settings.labels,
        updateSettings,
        updateLabels,
      }}
    >
      {children}
    </OrgSettingsContext.Provider>
  );
}

// Hook to use org settings
export function useOrgSettings() {
  const context = useContext(OrgSettingsContext);
  if (context === undefined) {
    throw new Error('useOrgSettings must be used within an OrgSettingsProvider');
  }
  return context;
}

// Hook to use just labels (convenience)
export function useLabels(): UILabels {
  const { labels } = useOrgSettings();
  return labels;
}

// Export defaults for use in non-context scenarios
export { defaultSettings, defaultLabels };

/**
 * Get stored labels from localStorage (for use outside of provider)
 * This is useful for public pages that need to respect admin-configured labels
 */
export function getStoredLabels(): UILabels | null {
  if (typeof window === 'undefined') return null;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed.labels) {
        return {
          ...defaultLabels,
          ...parsed.labels,
        };
      }
    }
  } catch (error) {
    console.error('Error reading stored labels:', error);
  }
  return null;
}
