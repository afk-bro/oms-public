/**
 * Mock organization data for development without Supabase
 * This will be replaced with actual database queries in production
 */

export interface OrganizationConfig {
  // Identity
  name: string;
  slug: string;
  logoUrl?: string;
  timezone: string;
  currency: string;
  locale: string;

  // Contact
  email?: string;
  phone?: string;
  address?: string;
  website?: string;

  // Booking settings
  checkInTime: string;
  checkOutTime: string;
  sameDayAllowed: boolean;
  maxAdvanceDays: number;

  // Theme
  primaryColor: string;
  accentColor: string;

  // UI Labels
  labels: {
    resourceSingular: string;
    resourcePlural: string;
    bookingSingular: string;
    bookingPlural: string;
    guestSingular: string;
    guestPlural: string;
    checkInLabel: string;
    checkOutLabel: string;
  };

  // Features
  extrasEnabled: boolean;
  blocksEnabled: boolean;
  reportsEnabled: boolean;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  config: OrganizationConfig;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Mock organizations for development
export const mockOrganizations: Record<string, Organization> = {
  'demo-campground': {
    id: '00000000-0000-0000-0000-000000000001',
    name: 'Pine Valley Campground',
    slug: 'demo-campground',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    config: {
      name: 'Pine Valley Campground',
      slug: 'demo-campground',
      logoUrl: undefined, // No logo for demo
      timezone: 'America/New_York',
      currency: 'USD',
      locale: 'en-US',
      email: 'info@pinevalleycampground.com',
      phone: '(555) 123-4567',
      address: '123 Forest Road, Pine Valley, NC 28110',
      website: 'https://pinevalleycampground.com',
      checkInTime: '14:00',
      checkOutTime: '11:00',
      sameDayAllowed: false,
      maxAdvanceDays: 365,
      primaryColor: '#06251c',
      accentColor: '#c8a75a',
      labels: {
        resourceSingular: 'Campsite',
        resourcePlural: 'Campsites',
        bookingSingular: 'Reservation',
        bookingPlural: 'Reservations',
        guestSingular: 'Camper',
        guestPlural: 'Campers',
        checkInLabel: 'Check-in',
        checkOutLabel: 'Check-out',
      },
      extrasEnabled: true,
      blocksEnabled: true,
      reportsEnabled: true,
    },
  },
  demo: {
    id: '00000000-0000-0000-0000-000000000002',
    name: 'Sunset Marina',
    slug: 'demo',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    config: {
      name: 'Sunset Marina',
      slug: 'demo',
      logoUrl: '/demo-marina-logo.svg',
      timezone: 'America/Los_Angeles',
      currency: 'USD',
      locale: 'en-US',
      email: 'dock@sunsetmarina.com',
      phone: '(555) 987-6543',
      address: '456 Harbor Drive, Marina Bay, CA 90210',
      website: 'https://sunsetmarina.com',
      checkInTime: '12:00',
      checkOutTime: '10:00',
      sameDayAllowed: true,
      maxAdvanceDays: 180,
      primaryColor: '#1e3a5f',
      accentColor: '#ffa500',
      labels: {
        resourceSingular: 'Slip',
        resourcePlural: 'Slips',
        bookingSingular: 'Reservation',
        bookingPlural: 'Reservations',
        guestSingular: 'Boater',
        guestPlural: 'Boaters',
        checkInLabel: 'Arrival',
        checkOutLabel: 'Departure',
      },
      extrasEnabled: true,
      blocksEnabled: true,
      reportsEnabled: true,
    },
  },
};

/**
 * Get organization by slug
 * In production, this will query Supabase
 */
export function getOrganizationBySlug(slug: string): Organization | null {
  return mockOrganizations[slug] || null;
}

/**
 * Get all active organizations
 * In production, this will query Supabase
 */
export function getAllOrganizations(): Organization[] {
  return Object.values(mockOrganizations).filter((org) => org.isActive);
}
