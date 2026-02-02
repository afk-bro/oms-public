/**
 * Package and Bundle Store
 * Manages packages that combine resource types with extras at discounted rates
 */

export interface PackageExtra {
  extraId: string;
  extraName: string;
  quantity: number;
  originalPrice: number;
}

export interface Package {
  id: string;
  organizationId: string;
  name: string;
  description: string;
  resourceTypeId: string;
  resourceTypeName: string;
  includedExtras: PackageExtra[];

  // Pricing
  basePrice: number; // Original total if booked separately
  packagePrice: number; // Discounted bundle price
  discountPercent: number; // Calculated discount percentage

  // Availability
  startDate: string | null; // ISO date - null = no start restriction
  endDate: string | null; // ISO date - null = no end restriction
  daysOfWeek: number[] | null; // 0-6 - null = all days
  minNights: number;
  maxNights: number | null;

  // Display
  imageUrl: string | null;
  featured: boolean;
  isActive: boolean;
  sortOrder: number;

  createdAt: string;
  updatedAt: string;
}

export interface PackageBooking {
  id: string;
  bookingId: string;
  packageId: string;
  packageName: string;
  originalPrice: number;
  discountedPrice: number;
  savings: number;
  createdAt: string;
}

// In-memory store for demo
const packageStore: Map<string, Package[]> = new Map();
const packageBookingStore: Map<string, PackageBooking[]> = new Map();

// Demo packages for campground
const demoPackages: Package[] = [
  {
    id: 'pkg-1',
    organizationId: 'demo-campground',
    name: 'Family Adventure Weekend',
    description: 'Perfect for families! Includes 2-night cabin stay with kayak rental and campfire kit.',
    resourceTypeId: 'cabin',
    resourceTypeName: 'Rustic Cabin',
    includedExtras: [
      { extraId: 'kayak', extraName: 'Kayak Rental (per day)', quantity: 2, originalPrice: 40 },
      { extraId: 'campfire', extraName: 'Campfire Kit', quantity: 1, originalPrice: 25 },
      { extraId: 'smores', extraName: "S'mores Package", quantity: 1, originalPrice: 15 },
    ],
    basePrice: 330, // 2 nights cabin ($250) + 2 kayak days ($80) + campfire ($25) + smores ($15)
    packagePrice: 279,
    discountPercent: 15,
    startDate: null,
    endDate: null,
    daysOfWeek: [5, 6], // Friday, Saturday arrivals
    minNights: 2,
    maxNights: 3,
    imageUrl: '/images/packages/family-adventure.jpg',
    featured: true,
    isActive: true,
    sortOrder: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'pkg-2',
    organizationId: 'demo-campground',
    name: 'Romantic Getaway',
    description: 'A peaceful escape for two with cabin accommodations and complimentary breakfast basket.',
    resourceTypeId: 'cabin',
    resourceTypeName: 'Rustic Cabin',
    includedExtras: [
      { extraId: 'breakfast', extraName: 'Breakfast Basket', quantity: 2, originalPrice: 30 },
      { extraId: 'wine', extraName: 'Wine & Cheese Board', quantity: 1, originalPrice: 45 },
    ],
    basePrice: 200, // 1 night cabin ($125) + 2 breakfasts ($60) + wine ($45)
    packagePrice: 169,
    discountPercent: 16,
    startDate: null,
    endDate: null,
    daysOfWeek: null, // Any day
    minNights: 1,
    maxNights: 2,
    imageUrl: '/images/packages/romantic-getaway.jpg',
    featured: true,
    isActive: true,
    sortOrder: 2,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'pkg-3',
    organizationId: 'demo-campground',
    name: 'Summer Camp Experience',
    description: 'Full camping experience with tent site, gear rental, and outdoor activities.',
    resourceTypeId: 'tent',
    resourceTypeName: 'Tent Campsite',
    includedExtras: [
      { extraId: 'gear', extraName: 'Camping Gear Rental', quantity: 1, originalPrice: 50 },
      { extraId: 'hiking', extraName: 'Guided Hike', quantity: 1, originalPrice: 35 },
      { extraId: 'campfire', extraName: 'Campfire Kit', quantity: 1, originalPrice: 25 },
    ],
    basePrice: 180, // 2 nights tent ($70) + gear ($50) + hike ($35) + campfire ($25)
    packagePrice: 149,
    discountPercent: 17,
    startDate: '2026-06-01',
    endDate: '2026-08-31',
    daysOfWeek: null,
    minNights: 2,
    maxNights: 7,
    imageUrl: '/images/packages/summer-camp.jpg',
    featured: false,
    isActive: true,
    sortOrder: 3,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'pkg-4',
    organizationId: 'demo-campground',
    name: 'RV Extended Stay',
    description: 'Week-long RV site with full hookups and complimentary firewood.',
    resourceTypeId: 'rv',
    resourceTypeName: 'RV Site',
    includedExtras: [
      { extraId: 'firewood', extraName: 'Firewood Bundle', quantity: 7, originalPrice: 70 },
      { extraId: 'wifi', extraName: 'Premium WiFi', quantity: 7, originalPrice: 35 },
    ],
    basePrice: 490, // 7 nights RV ($385) + 7 firewood bundles ($70) + 7 days wifi ($35)
    packagePrice: 399,
    discountPercent: 19,
    startDate: null,
    endDate: null,
    daysOfWeek: null,
    minNights: 7,
    maxNights: 14,
    imageUrl: '/images/packages/rv-extended.jpg',
    featured: false,
    isActive: true,
    sortOrder: 4,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

/**
 * Get all packages for an organization
 */
export function getPackages(organizationId: string): Package[] {
  let packages = packageStore.get(organizationId);
  if (!packages) {
    // Initialize with demo data
    packages = demoPackages.filter((p) => p.organizationId === organizationId);
    packageStore.set(organizationId, packages);
  }
  return packages.sort((a, b) => a.sortOrder - b.sortOrder);
}

/**
 * Get active packages for public display
 */
export function getActivePackages(organizationId: string): Package[] {
  return getPackages(organizationId).filter((p) => p.isActive);
}

/**
 * Get featured packages
 */
export function getFeaturedPackages(organizationId: string): Package[] {
  return getActivePackages(organizationId).filter((p) => p.featured);
}

/**
 * Get a single package by ID
 */
export function getPackageById(organizationId: string, packageId: string): Package | null {
  const packages = getPackages(organizationId);
  return packages.find((p) => p.id === packageId) ?? null;
}

/**
 * Get packages available for specific dates
 */
export function getAvailablePackages(
  organizationId: string,
  checkInDate: Date,
  nights: number
): Package[] {
  const packages = getActivePackages(organizationId);
  const checkInDay = checkInDate.getDay();
  const isoStr = checkInDate.toISOString();
  const dateStr = isoStr.split('T')[0] ?? isoStr.substring(0, 10);

  return packages.filter((pkg) => {
    // Check night requirements
    if (nights < pkg.minNights) return false;
    if (pkg.maxNights && nights > pkg.maxNights) return false;

    // Check day of week
    if (pkg.daysOfWeek && !pkg.daysOfWeek.includes(checkInDay)) return false;

    // Check date range
    if (pkg.startDate && dateStr < pkg.startDate) return false;
    if (pkg.endDate && dateStr > pkg.endDate) return false;

    return true;
  });
}

/**
 * Create a new package
 */
export function createPackage(
  organizationId: string,
  data: Omit<Package, 'id' | 'organizationId' | 'createdAt' | 'updatedAt'>
): Package {
  const packages = getPackages(organizationId);
  const newPackage: Package = {
    ...data,
    id: `pkg-${Date.now()}`,
    organizationId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  packages.push(newPackage);
  packageStore.set(organizationId, packages);
  return newPackage;
}

/**
 * Update a package
 */
export function updatePackage(
  organizationId: string,
  packageId: string,
  updates: Partial<Omit<Package, 'id' | 'organizationId' | 'createdAt'>>
): Package | null {
  const packages = getPackages(organizationId);
  const index = packages.findIndex((p) => p.id === packageId);
  if (index === -1) return null;

  const existing = packages[index];
  if (!existing) return null;

  const updated: Package = {
    ...existing,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  packages[index] = updated;
  packageStore.set(organizationId, packages);
  return updated;
}

/**
 * Delete a package
 */
export function deletePackage(organizationId: string, packageId: string): boolean {
  const packages = getPackages(organizationId);
  const index = packages.findIndex((p) => p.id === packageId);
  if (index === -1) return false;

  packages.splice(index, 1);
  packageStore.set(organizationId, packages);
  return true;
}

/**
 * Toggle package active status
 */
export function togglePackageActive(organizationId: string, packageId: string): Package | null {
  const pkg = getPackageById(organizationId, packageId);
  if (!pkg) return null;

  return updatePackage(organizationId, packageId, { isActive: !pkg.isActive });
}

/**
 * Toggle package featured status
 */
export function togglePackageFeatured(organizationId: string, packageId: string): Package | null {
  const pkg = getPackageById(organizationId, packageId);
  if (!pkg) return null;

  return updatePackage(organizationId, packageId, { featured: !pkg.featured });
}

/**
 * Record a package booking
 */
export function recordPackageBooking(
  organizationId: string,
  bookingId: string,
  packageId: string,
  packageName: string,
  originalPrice: number,
  discountedPrice: number
): PackageBooking {
  let bookings = packageBookingStore.get(organizationId) ?? [];
  const booking: PackageBooking = {
    id: `pkgbook-${Date.now()}`,
    bookingId,
    packageId,
    packageName,
    originalPrice,
    discountedPrice,
    savings: originalPrice - discountedPrice,
    createdAt: new Date().toISOString(),
  };
  bookings.push(booking);
  packageBookingStore.set(organizationId, bookings);
  return booking;
}

/**
 * Get package bookings for reports
 */
export function getPackageBookings(organizationId: string): PackageBooking[] {
  return packageBookingStore.get(organizationId) ?? [];
}

/**
 * Get package sales statistics
 */
export function getPackageSalesStats(organizationId: string): {
  totalSales: number;
  totalRevenue: number;
  totalSavingsGiven: number;
  topPackages: { packageId: string; packageName: string; sales: number; revenue: number }[];
} {
  const bookings = getPackageBookings(organizationId);

  const packageStats = new Map<string, { name: string; sales: number; revenue: number }>();

  let totalRevenue = 0;
  let totalSavings = 0;

  for (const booking of bookings) {
    totalRevenue += booking.discountedPrice;
    totalSavings += booking.savings;

    const existing = packageStats.get(booking.packageId) ?? {
      name: booking.packageName,
      sales: 0,
      revenue: 0,
    };
    existing.sales += 1;
    existing.revenue += booking.discountedPrice;
    packageStats.set(booking.packageId, existing);
  }

  const topPackages = Array.from(packageStats.entries())
    .map(([id, stats]) => ({
      packageId: id,
      packageName: stats.name,
      sales: stats.sales,
      revenue: stats.revenue,
    }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  return {
    totalSales: bookings.length,
    totalRevenue,
    totalSavingsGiven: totalSavings,
    topPackages,
  };
}

/**
 * Calculate price for a package booking
 */
export function calculatePackagePrice(
  pkg: Package,
  nights: number
): {
  basePrice: number;
  packagePrice: number;
  perNightBase: number;
  perNightPackage: number;
  savings: number;
  savingsPercent: number;
} {
  // Scale base and package prices for number of nights beyond minimum
  const extraNights = Math.max(0, nights - pkg.minNights);
  const perNightBase = pkg.basePrice / pkg.minNights;
  const perNightPackage = pkg.packagePrice / pkg.minNights;

  const totalBase = pkg.basePrice + (extraNights * perNightBase);
  const totalPackage = pkg.packagePrice + (extraNights * perNightPackage);
  const savings = totalBase - totalPackage;
  const savingsPercent = Math.round((savings / totalBase) * 100);

  return {
    basePrice: totalBase,
    packagePrice: totalPackage,
    perNightBase,
    perNightPackage,
    savings,
    savingsPercent,
  };
}
