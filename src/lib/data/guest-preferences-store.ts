'use client';

// Guest Preferences Store - manages guest preferences that persist across bookings

// ============================================
// TYPES AND INTERFACES
// ============================================

export type PreferenceCategory =
  | 'site_location'
  | 'amenities'
  | 'environment'
  | 'services'
  | 'accessibility'
  | 'custom';

export interface PreferenceOption {
  id: string;
  label: string;
  description?: string;
  category: PreferenceCategory;
  isActive: boolean;
}

export interface GuestPreference {
  optionId: string;
  value: string | boolean | number;
  notes?: string;
  updatedAt: string;
}

export interface GuestPreferenceProfile {
  guestEmail: string;
  organizationSlug: string;
  preferences: GuestPreference[];
  generalNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PreferencesSettings {
  organizationSlug: string;
  preferencesEnabled: boolean;
  preferenceOptions: PreferenceOption[];
  showPreferencesInBooking: boolean;
  showPreferencesInCheckin: boolean;
  allowGuestPortalUpdate: boolean;
  suggestResourcesBasedOnPreferences: boolean;
}

// ============================================
// STORAGE KEYS
// ============================================

const PREFERENCES_SETTINGS_KEY = 'oms_preferences_settings';
const GUEST_PREFERENCES_KEY = 'oms_guest_preferences';

// ============================================
// DEFAULT DATA
// ============================================

function getDefaultPreferenceOptions(): PreferenceOption[] {
  return [
    // Site Location Preferences
    {
      id: 'pref-near-water',
      label: 'Near Water',
      description: 'Prefer sites close to lake, river, or beach',
      category: 'site_location',
      isActive: true,
    },
    {
      id: 'pref-near-restrooms',
      label: 'Near Restrooms',
      description: 'Prefer sites close to bathroom facilities',
      category: 'site_location',
      isActive: true,
    },
    {
      id: 'pref-near-entrance',
      label: 'Near Entrance',
      description: 'Prefer sites close to park entrance',
      category: 'site_location',
      isActive: true,
    },
    {
      id: 'pref-shaded',
      label: 'Shaded Site',
      description: 'Prefer sites with tree cover and shade',
      category: 'site_location',
      isActive: true,
    },
    {
      id: 'pref-sunny',
      label: 'Sunny Site',
      description: 'Prefer open sites with full sun exposure',
      category: 'site_location',
      isActive: true,
    },
    {
      id: 'pref-end-of-row',
      label: 'End of Row',
      description: 'Prefer end sites with only one neighbor',
      category: 'site_location',
      isActive: true,
    },
    // Environment Preferences
    {
      id: 'pref-quiet-area',
      label: 'Quiet Area',
      description: 'Prefer quieter sections away from common areas',
      category: 'environment',
      isActive: true,
    },
    {
      id: 'pref-family-friendly',
      label: 'Family-Friendly Area',
      description: 'Prefer areas near playground and family activities',
      category: 'environment',
      isActive: true,
    },
    {
      id: 'pref-adults-only',
      label: 'Adults-Only Section',
      description: 'Prefer quieter adults-only sections if available',
      category: 'environment',
      isActive: true,
    },
    {
      id: 'pref-pet-friendly',
      label: 'Pet-Friendly Area',
      description: 'Prefer areas near dog park or pet amenities',
      category: 'environment',
      isActive: true,
    },
    // Amenities Preferences
    {
      id: 'pref-full-hookups',
      label: 'Full Hookups',
      description: 'Require electric, water, and sewer connections',
      category: 'amenities',
      isActive: true,
    },
    {
      id: 'pref-50-amp',
      label: '50 Amp Electric',
      description: 'Require 50-amp electrical service',
      category: 'amenities',
      isActive: true,
    },
    {
      id: 'pref-wifi-strong',
      label: 'Strong WiFi',
      description: 'Prefer sites with best WiFi signal',
      category: 'amenities',
      isActive: true,
    },
    {
      id: 'pref-fire-pit',
      label: 'Fire Pit',
      description: 'Prefer sites with fire pit or fire ring',
      category: 'amenities',
      isActive: true,
    },
    {
      id: 'pref-picnic-table',
      label: 'Picnic Table',
      description: 'Prefer sites with picnic table',
      category: 'amenities',
      isActive: true,
    },
    // Services Preferences
    {
      id: 'pref-early-checkin',
      label: 'Early Check-in',
      description: 'Would like early check-in when available',
      category: 'services',
      isActive: true,
    },
    {
      id: 'pref-late-checkout',
      label: 'Late Checkout',
      description: 'Would like late checkout when available',
      category: 'services',
      isActive: true,
    },
    {
      id: 'pref-firewood-delivery',
      label: 'Firewood Delivery',
      description: 'Would like firewood delivered to site',
      category: 'services',
      isActive: true,
    },
    // Accessibility Preferences
    {
      id: 'pref-accessible-site',
      label: 'Accessible Site',
      description: 'Require ADA-compliant accessible site',
      category: 'accessibility',
      isActive: true,
    },
    {
      id: 'pref-level-ground',
      label: 'Level Ground',
      description: 'Prefer sites with level, flat ground',
      category: 'accessibility',
      isActive: true,
    },
    {
      id: 'pref-paved-pad',
      label: 'Paved Pad',
      description: 'Prefer paved or concrete site pad',
      category: 'accessibility',
      isActive: true,
    },
  ];
}

function getDefaultPreferencesSettings(): PreferencesSettings[] {
  return [
    {
      organizationSlug: 'demo-campground',
      preferencesEnabled: true,
      preferenceOptions: getDefaultPreferenceOptions(),
      showPreferencesInBooking: true,
      showPreferencesInCheckin: true,
      allowGuestPortalUpdate: true,
      suggestResourcesBasedOnPreferences: true,
    },
  ];
}

function getDefaultGuestPreferences(): GuestPreferenceProfile[] {
  return [
    {
      guestEmail: 'john.smith@example.com',
      organizationSlug: 'demo-campground',
      preferences: [
        {
          optionId: 'pref-near-water',
          value: true,
          updatedAt: '2025-06-15T10:00:00Z',
        },
        {
          optionId: 'pref-quiet-area',
          value: true,
          notes: 'We like to go to bed early',
          updatedAt: '2025-06-15T10:00:00Z',
        },
        {
          optionId: 'pref-shaded',
          value: true,
          updatedAt: '2025-08-20T14:30:00Z',
        },
      ],
      generalNotes: 'Returning guest, prefers sites near the lake. Has stayed at Site A3 before and loved it.',
      createdAt: '2025-06-15T10:00:00Z',
      updatedAt: '2025-08-20T14:30:00Z',
    },
    {
      guestEmail: 'sarah.wilson@example.com',
      organizationSlug: 'demo-campground',
      preferences: [
        {
          optionId: 'pref-family-friendly',
          value: true,
          notes: 'Kids ages 6 and 8',
          updatedAt: '2025-07-10T09:00:00Z',
        },
        {
          optionId: 'pref-full-hookups',
          value: true,
          updatedAt: '2025-07-10T09:00:00Z',
        },
        {
          optionId: 'pref-near-restrooms',
          value: true,
          updatedAt: '2025-07-10T09:00:00Z',
        },
      ],
      generalNotes: 'Family with young children, travels in a 32ft Class A motorhome.',
      createdAt: '2025-07-10T09:00:00Z',
      updatedAt: '2025-07-10T09:00:00Z',
    },
    {
      guestEmail: 'returning@example.com',
      organizationSlug: 'demo-campground',
      preferences: [
        {
          optionId: 'pref-pet-friendly',
          value: true,
          notes: 'Traveling with golden retriever',
          updatedAt: '2025-08-01T11:00:00Z',
        },
        {
          optionId: 'pref-end-of-row',
          value: true,
          updatedAt: '2025-08-01T11:00:00Z',
        },
        {
          optionId: 'pref-fire-pit',
          value: true,
          updatedAt: '2025-08-01T11:00:00Z',
        },
      ],
      generalNotes: 'Regular guest, always brings dog Buddy. Prefers pull-through sites.',
      createdAt: '2025-08-01T11:00:00Z',
      updatedAt: '2025-08-01T11:00:00Z',
    },
  ];
}

// ============================================
// PREFERENCES SETTINGS MANAGEMENT
// ============================================

export function getPreferencesSettings(organizationSlug: string): PreferencesSettings | null {
  if (typeof window === 'undefined') {
    const defaults = getDefaultPreferencesSettings();
    return defaults.find(s => s.organizationSlug === organizationSlug) || null;
  }

  const stored = localStorage.getItem(PREFERENCES_SETTINGS_KEY);
  let settings: PreferencesSettings[];

  if (!stored) {
    settings = getDefaultPreferencesSettings();
    localStorage.setItem(PREFERENCES_SETTINGS_KEY, JSON.stringify(settings));
  } else {
    try {
      settings = JSON.parse(stored);
    } catch {
      settings = getDefaultPreferencesSettings();
    }
  }

  return settings.find(s => s.organizationSlug === organizationSlug) || null;
}

export function updatePreferencesSettings(
  organizationSlug: string,
  updates: Partial<PreferencesSettings>
): PreferencesSettings {
  const stored = localStorage.getItem(PREFERENCES_SETTINGS_KEY);
  let settings: PreferencesSettings[];

  try {
    settings = stored ? JSON.parse(stored) : getDefaultPreferencesSettings();
  } catch {
    settings = getDefaultPreferencesSettings();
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
      preferencesEnabled: true,
      preferenceOptions: getDefaultPreferenceOptions(),
      showPreferencesInBooking: true,
      showPreferencesInCheckin: true,
      allowGuestPortalUpdate: true,
      suggestResourcesBasedOnPreferences: true,
      ...updates,
    });
  }

  localStorage.setItem(PREFERENCES_SETTINGS_KEY, JSON.stringify(settings));
  return settings.find(s => s.organizationSlug === organizationSlug)!;
}

export function addPreferenceOption(
  organizationSlug: string,
  option: Omit<PreferenceOption, 'id'>
): PreferenceOption {
  const settings = getPreferencesSettings(organizationSlug);
  if (!settings) {
    throw new Error('Organization settings not found');
  }

  const newOption: PreferenceOption = {
    ...option,
    id: `pref-custom-${Date.now()}`,
  };

  const updatedOptions = [...settings.preferenceOptions, newOption];
  updatePreferencesSettings(organizationSlug, { preferenceOptions: updatedOptions });

  return newOption;
}

export function updatePreferenceOption(
  organizationSlug: string,
  optionId: string,
  updates: Partial<PreferenceOption>
): PreferenceOption | null {
  const settings = getPreferencesSettings(organizationSlug);
  if (!settings) {
    return null;
  }

  const index = settings.preferenceOptions.findIndex(o => o.id === optionId);
  if (index === -1) {
    return null;
  }

  const existingOption = settings.preferenceOptions[index];
  if (!existingOption) {
    return null;
  }

  const updatedOption = { ...existingOption, ...updates };
  const updatedOptions = [...settings.preferenceOptions];
  updatedOptions[index] = updatedOption;

  updatePreferencesSettings(organizationSlug, { preferenceOptions: updatedOptions });

  return updatedOption;
}

export function deletePreferenceOption(organizationSlug: string, optionId: string): boolean {
  const settings = getPreferencesSettings(organizationSlug);
  if (!settings) {
    return false;
  }

  const updatedOptions = settings.preferenceOptions.filter(o => o.id !== optionId);
  if (updatedOptions.length === settings.preferenceOptions.length) {
    return false;
  }

  updatePreferencesSettings(organizationSlug, { preferenceOptions: updatedOptions });
  return true;
}

// ============================================
// GUEST PREFERENCE PROFILE MANAGEMENT
// ============================================

export function getGuestPreferences(
  guestEmail: string,
  organizationSlug: string
): GuestPreferenceProfile | null {
  if (typeof window === 'undefined') {
    const defaults = getDefaultGuestPreferences();
    return defaults.find(
      p => p.guestEmail.toLowerCase() === guestEmail.toLowerCase() &&
           p.organizationSlug === organizationSlug
    ) || null;
  }

  const stored = localStorage.getItem(GUEST_PREFERENCES_KEY);
  let profiles: GuestPreferenceProfile[];

  if (!stored) {
    profiles = getDefaultGuestPreferences();
    localStorage.setItem(GUEST_PREFERENCES_KEY, JSON.stringify(profiles));
  } else {
    try {
      profiles = JSON.parse(stored);
    } catch {
      profiles = getDefaultGuestPreferences();
    }
  }

  return profiles.find(
    p => p.guestEmail.toLowerCase() === guestEmail.toLowerCase() &&
         p.organizationSlug === organizationSlug
  ) || null;
}

export function getAllGuestPreferences(organizationSlug: string): GuestPreferenceProfile[] {
  if (typeof window === 'undefined') {
    return getDefaultGuestPreferences().filter(p => p.organizationSlug === organizationSlug);
  }

  const stored = localStorage.getItem(GUEST_PREFERENCES_KEY);
  let profiles: GuestPreferenceProfile[];

  if (!stored) {
    profiles = getDefaultGuestPreferences();
    localStorage.setItem(GUEST_PREFERENCES_KEY, JSON.stringify(profiles));
  } else {
    try {
      profiles = JSON.parse(stored);
    } catch {
      profiles = getDefaultGuestPreferences();
    }
  }

  return profiles.filter(p => p.organizationSlug === organizationSlug);
}

export function updateGuestPreferences(
  guestEmail: string,
  organizationSlug: string,
  preferences: GuestPreference[],
  generalNotes?: string
): GuestPreferenceProfile {
  const stored = localStorage.getItem(GUEST_PREFERENCES_KEY);
  let profiles: GuestPreferenceProfile[];

  try {
    profiles = stored ? JSON.parse(stored) : getDefaultGuestPreferences();
  } catch {
    profiles = getDefaultGuestPreferences();
  }

  const existingIndex = profiles.findIndex(
    p => p.guestEmail.toLowerCase() === guestEmail.toLowerCase() &&
         p.organizationSlug === organizationSlug
  );

  const now = new Date().toISOString();
  const updatedProfile: GuestPreferenceProfile = {
    guestEmail: guestEmail.toLowerCase(),
    organizationSlug,
    preferences,
    generalNotes,
    createdAt: existingIndex >= 0 ? profiles[existingIndex]?.createdAt || now : now,
    updatedAt: now,
  };

  if (existingIndex >= 0) {
    profiles[existingIndex] = updatedProfile;
  } else {
    profiles.push(updatedProfile);
  }

  localStorage.setItem(GUEST_PREFERENCES_KEY, JSON.stringify(profiles));
  return updatedProfile;
}

export function addGuestPreference(
  guestEmail: string,
  organizationSlug: string,
  preference: GuestPreference
): GuestPreferenceProfile {
  const existing = getGuestPreferences(guestEmail, organizationSlug);
  const preferences = existing?.preferences || [];

  // Update or add the preference
  const existingPrefIndex = preferences.findIndex(p => p.optionId === preference.optionId);
  if (existingPrefIndex >= 0) {
    preferences[existingPrefIndex] = preference;
  } else {
    preferences.push(preference);
  }

  return updateGuestPreferences(
    guestEmail,
    organizationSlug,
    preferences,
    existing?.generalNotes
  );
}

export function removeGuestPreference(
  guestEmail: string,
  organizationSlug: string,
  optionId: string
): GuestPreferenceProfile | null {
  const existing = getGuestPreferences(guestEmail, organizationSlug);
  if (!existing) {
    return null;
  }

  const preferences = existing.preferences.filter(p => p.optionId !== optionId);
  return updateGuestPreferences(
    guestEmail,
    organizationSlug,
    preferences,
    existing.generalNotes
  );
}

// ============================================
// PREFERENCE HELPERS
// ============================================

export function getPreferenceOptionById(
  organizationSlug: string,
  optionId: string
): PreferenceOption | null {
  const settings = getPreferencesSettings(organizationSlug);
  if (!settings) return null;
  return settings.preferenceOptions.find(o => o.id === optionId) || null;
}

export function getPreferencesByCategory(
  organizationSlug: string,
  category: PreferenceCategory
): PreferenceOption[] {
  const settings = getPreferencesSettings(organizationSlug);
  if (!settings) return [];
  return settings.preferenceOptions.filter(o => o.category === category && o.isActive);
}

export function getActivePreferenceOptions(organizationSlug: string): PreferenceOption[] {
  const settings = getPreferencesSettings(organizationSlug);
  if (!settings) return [];
  return settings.preferenceOptions.filter(o => o.isActive);
}

// Get human-readable preference summary for display
export function getPreferenceSummary(
  guestEmail: string,
  organizationSlug: string
): string[] {
  const profile = getGuestPreferences(guestEmail, organizationSlug);
  if (!profile || profile.preferences.length === 0) {
    return [];
  }

  const settings = getPreferencesSettings(organizationSlug);
  if (!settings) return [];

  return profile.preferences
    .filter(pref => pref.value)
    .map(pref => {
      const option = settings.preferenceOptions.find(o => o.id === pref.optionId);
      if (!option) return null;

      let summary = option.label;
      if (pref.notes) {
        summary += ` (${pref.notes})`;
      }
      return summary;
    })
    .filter((s): s is string => s !== null);
}

// Category display names
export const PREFERENCE_CATEGORY_LABELS: Record<PreferenceCategory, string> = {
  site_location: 'Site Location',
  amenities: 'Amenities',
  environment: 'Environment',
  services: 'Services',
  accessibility: 'Accessibility',
  custom: 'Custom',
};

// Get preferences grouped by category for display
export function getGroupedPreferences(
  guestEmail: string,
  organizationSlug: string
): Record<PreferenceCategory, Array<{option: PreferenceOption; preference: GuestPreference}>> {
  const profile = getGuestPreferences(guestEmail, organizationSlug);
  const settings = getPreferencesSettings(organizationSlug);

  const result: Record<PreferenceCategory, Array<{option: PreferenceOption; preference: GuestPreference}>> = {
    site_location: [],
    amenities: [],
    environment: [],
    services: [],
    accessibility: [],
    custom: [],
  };

  if (!profile || !settings) return result;

  profile.preferences.forEach(pref => {
    const option = settings.preferenceOptions.find(o => o.id === pref.optionId);
    if (option && pref.value) {
      result[option.category].push({ option, preference: pref });
    }
  });

  return result;
}

// Suggest resources that match guest preferences
export function getPreferenceMatchScore(
  guestEmail: string,
  organizationSlug: string,
  resourceAttributes: Record<string, unknown>
): { score: number; matchedPreferences: string[]; totalPreferences: number } {
  const profile = getGuestPreferences(guestEmail, organizationSlug);
  const settings = getPreferencesSettings(organizationSlug);

  if (!profile || !settings || profile.preferences.length === 0) {
    return { score: 0, matchedPreferences: [], totalPreferences: 0 };
  }

  const activePreferences = profile.preferences.filter(p => p.value);
  const matchedPreferences: string[] = [];

  // Simple matching logic - in production this would be more sophisticated
  activePreferences.forEach(pref => {
    const option = settings.preferenceOptions.find(o => o.id === pref.optionId);
    if (!option) return;

    // Check if resource attributes match preference
    // This is a simplified example - real implementation would map preferences to resource attributes
    const attributeKey = option.id.replace('pref-', '').replace(/-/g, '_');
    if (resourceAttributes[attributeKey] === true ||
        resourceAttributes[option.label.toLowerCase().replace(/\s+/g, '_')] === true) {
      matchedPreferences.push(option.label);
    }
  });

  const score = activePreferences.length > 0
    ? Math.round((matchedPreferences.length / activePreferences.length) * 100)
    : 0;

  return {
    score,
    matchedPreferences,
    totalPreferences: activePreferences.length,
  };
}
