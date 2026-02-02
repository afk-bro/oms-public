/**
 * Booking Sources Store
 * Manages booking source tracking for marketing analytics
 */

export interface BookingSource {
  id: string;
  name: string;
  code: string;
  description?: string;
  color: string;
  isActive: boolean;
  isSystem: boolean; // System sources can't be deleted
  createdAt: string;
}

export interface BookingSourceStats {
  sourceId: string;
  sourceName: string;
  sourceCode: string;
  color: string;
  bookingCount: number;
  revenue: number;
  conversionRate?: number;
}

// Default booking sources
const defaultSources: BookingSource[] = [
  {
    id: 'src-website',
    name: 'Website',
    code: 'website',
    description: 'Direct bookings from your website',
    color: '#3b82f6',
    isActive: true,
    isSystem: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'src-google',
    name: 'Google',
    code: 'google',
    description: 'Traffic from Google search or ads',
    color: '#ea4335',
    isActive: true,
    isSystem: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'src-facebook',
    name: 'Facebook',
    code: 'facebook',
    description: 'Traffic from Facebook or Instagram',
    color: '#1877f2',
    isActive: true,
    isSystem: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'src-referral',
    name: 'Referral',
    code: 'referral',
    description: 'Word of mouth or referral program',
    color: '#22c55e',
    isActive: true,
    isSystem: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'src-email',
    name: 'Email Campaign',
    code: 'email',
    description: 'Email marketing campaigns',
    color: '#f59e0b',
    isActive: true,
    isSystem: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'src-direct',
    name: 'Direct',
    code: 'direct',
    description: 'Direct URL or manual entry',
    color: '#8b5cf6',
    isActive: true,
    isSystem: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'src-phone',
    name: 'Phone',
    code: 'phone',
    description: 'Bookings made via phone call',
    color: '#06b6d4',
    isActive: true,
    isSystem: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'src-walkin',
    name: 'Walk-in',
    code: 'walkin',
    description: 'On-site walk-in bookings',
    color: '#ec4899',
    isActive: true,
    isSystem: true,
    createdAt: new Date().toISOString(),
  },
];

// Storage key
const STORAGE_KEY = 'oms_booking_sources';

// Get sources from storage
function getSourcesFromStorage(): BookingSource[] {
  if (typeof window === 'undefined') return defaultSources;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error('Error loading booking sources:', e);
  }

  // Initialize with defaults
  localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultSources));
  return defaultSources;
}

// Save sources to storage
function saveSourcesToStorage(sources: BookingSource[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sources));
}

// Export functions
export function getAllBookingSources(): BookingSource[] {
  return getSourcesFromStorage();
}

export function getActiveBookingSources(): BookingSource[] {
  return getSourcesFromStorage().filter(s => s.isActive);
}

export function getBookingSourceById(id: string): BookingSource | undefined {
  return getSourcesFromStorage().find(s => s.id === id);
}

export function getBookingSourceByCode(code: string): BookingSource | undefined {
  return getSourcesFromStorage().find(s => s.code === code);
}

export function createBookingSource(source: Omit<BookingSource, 'id' | 'isSystem' | 'createdAt'>): BookingSource {
  const sources = getSourcesFromStorage();

  const newSource: BookingSource = {
    ...source,
    id: `src-${Date.now()}`,
    isSystem: false,
    createdAt: new Date().toISOString(),
  };

  sources.push(newSource);
  saveSourcesToStorage(sources);

  return newSource;
}

export function updateBookingSource(id: string, updates: Partial<BookingSource>): BookingSource | null {
  const sources = getSourcesFromStorage();
  const index = sources.findIndex(s => s.id === id);

  if (index === -1) return null;

  const existingSource = sources[index];
  if (!existingSource) return null;

  // Don't allow changing isSystem or id
  const { isSystem: _isSystem, id: _id, ...allowedUpdates } = updates;

  const updatedSource: BookingSource = {
    ...existingSource,
    ...allowedUpdates,
  };

  sources[index] = updatedSource;

  saveSourcesToStorage(sources);
  return updatedSource;
}

export function deleteBookingSource(id: string): boolean {
  const sources = getSourcesFromStorage();
  const source = sources.find(s => s.id === id);

  // Can't delete system sources
  if (!source || source.isSystem) return false;

  const filtered = sources.filter(s => s.id !== id);
  saveSourcesToStorage(filtered);

  return true;
}

// UTM parameter mapping
export function getSourceFromUTM(utmSource?: string | null, _utmMedium?: string | null): string {
  if (!utmSource) return 'direct';

  const source = utmSource.toLowerCase();

  // Map common UTM sources to our source codes
  if (source.includes('google')) return 'google';
  if (source.includes('facebook') || source.includes('instagram') || source.includes('fb')) return 'facebook';
  if (source.includes('email') || source.includes('newsletter')) return 'email';
  if (source.includes('referral') || source.includes('refer')) return 'referral';

  // Check if it matches any of our custom sources
  const sources = getSourcesFromStorage();
  const matchingSource = sources.find(s =>
    s.code.toLowerCase() === source ||
    s.name.toLowerCase() === source
  );

  if (matchingSource) return matchingSource.code;

  // Default to website for other web traffic
  return 'website';
}

// Mock booking source statistics
export function getBookingSourceStats(_startDate: string, _endDate: string): BookingSourceStats[] {
  const sources = getActiveBookingSources();

  // Mock data - in production this would come from the database
  const mockStats: Record<string, { bookings: number; revenue: number }> = {
    'website': { bookings: 45, revenue: 12500 },
    'google': { bookings: 28, revenue: 8200 },
    'facebook': { bookings: 15, revenue: 4500 },
    'referral': { bookings: 12, revenue: 3800 },
    'email': { bookings: 8, revenue: 2400 },
    'direct': { bookings: 6, revenue: 1800 },
    'phone': { bookings: 10, revenue: 3200 },
    'walkin': { bookings: 4, revenue: 1100 },
  };

  return sources.map(source => ({
    sourceId: source.id,
    sourceName: source.name,
    sourceCode: source.code,
    color: source.color,
    bookingCount: mockStats[source.code]?.bookings || Math.floor(Math.random() * 20),
    revenue: mockStats[source.code]?.revenue || Math.floor(Math.random() * 5000),
    conversionRate: Math.floor(Math.random() * 30) + 10,
  }));
}
