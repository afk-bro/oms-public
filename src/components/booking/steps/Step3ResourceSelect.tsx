'use client';

import { useState, useEffect } from 'react';
import { Check, MapPin, Users, AlertCircle, Sparkles, Clock, Bell, CheckCircle2, Mail, Phone, User, Users2, Tag, Link2, Camera, X, ChevronLeft, ChevronRight, Wifi, Zap, Droplets, ParkingCircle, Flame, TreePine, Dog, Waves, Mountain, Utensils, ShowerHead, Bike, Accessibility, Filter } from 'lucide-react';
import { OrganizationConfig } from '@/lib/data/organizations';
import type { Resource as ServerResource } from '@/lib/data/resources';
import { BookingState } from '../BookingWizard';
import { mockResourceTypes } from './Step2ResourceType';
import {
  addWaitlistEntry,
  getWaitlistCount,
  WaitlistEntry,
} from '@/lib/data/waitlist-store';

// Photo interface
interface ResourcePhoto {
  id: string;
  url: string;
  caption: string;
  isPrimary: boolean;
}

// Amenity interface
interface Amenity {
  id: string;
  name: string;
  icon: string;
  enabled: boolean;
}

// Available amenities for filtering
const availableAmenities: Amenity[] = [
  { id: 'wifi', name: 'WiFi', icon: 'Wifi', enabled: true },
  { id: 'electric', name: 'Electric Hookup', icon: 'Zap', enabled: true },
  { id: 'water', name: 'Water Hookup', icon: 'Droplets', enabled: true },
  { id: 'parking', name: 'Parking', icon: 'ParkingCircle', enabled: true },
  { id: 'fire-pit', name: 'Fire Pit', icon: 'Flame', enabled: true },
  { id: 'shade', name: 'Shaded Area', icon: 'TreePine', enabled: true },
  { id: 'pet-friendly', name: 'Pet Friendly', icon: 'Dog', enabled: true },
  { id: 'waterfront', name: 'Waterfront', icon: 'Waves', enabled: true },
  { id: 'mountain-view', name: 'Mountain View', icon: 'Mountain', enabled: true },
  { id: 'picnic-table', name: 'Picnic Table', icon: 'Utensils', enabled: true },
  { id: 'restrooms', name: 'Nearby Restrooms', icon: 'ShowerHead', enabled: true },
  { id: 'bike-trails', name: 'Bike Trails Access', icon: 'Bike', enabled: true },
  { id: 'accessible', name: 'ADA Accessible', icon: 'Accessibility', enabled: true },
];

// Icon mapping for amenities
const amenityIconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Wifi, Zap, Droplets, ParkingCircle, Flame, TreePine, Dog, Waves, Mountain, Utensils, ShowerHead, Bike, Accessibility,
};

// Group discount percentage for booking 3+ resources
const GROUP_DISCOUNT_PERCENT = 10;

// Season configuration - in production, this would come from org settings
interface Season {
  id: string;
  name: string;
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
  priceMultiplier: number;
  enabled: boolean;
  color: string;
}

const defaultSeasons: Season[] = [
  { id: '1', name: 'Peak Season', startMonth: 6, startDay: 1, endMonth: 8, endDay: 31, priceMultiplier: 1.5, enabled: true, color: '#ef4444' },
  { id: '2', name: 'Off Season', startMonth: 11, startDay: 1, endMonth: 3, endDay: 31, priceMultiplier: 0.8, enabled: true, color: '#3b82f6' },
  { id: '3', name: 'Shoulder Season', startMonth: 4, startDay: 1, endMonth: 5, endDay: 31, priceMultiplier: 1.0, enabled: true, color: '#f59e0b' },
  { id: '4', name: 'Fall Season', startMonth: 9, startDay: 1, endMonth: 10, endDay: 31, priceMultiplier: 1.1, enabled: true, color: '#d97706' },
];

// Get the season for a given date
function getSeasonForDate(date: Date): Season | null {
  const month = date.getMonth() + 1; // JavaScript months are 0-indexed
  const day = date.getDate();

  for (const season of defaultSeasons) {
    if (!season.enabled) continue;

    // Handle wrap-around seasons (e.g., Nov-Mar)
    if (season.startMonth <= season.endMonth) {
      // Normal range (e.g., Jun-Aug)
      if (
        (month > season.startMonth || (month === season.startMonth && day >= season.startDay)) &&
        (month < season.endMonth || (month === season.endMonth && day <= season.endDay))
      ) {
        return season;
      }
    } else {
      // Wrap-around range (e.g., Nov-Mar)
      if (
        (month > season.startMonth || (month === season.startMonth && day >= season.startDay)) ||
        (month < season.endMonth || (month === season.endMonth && day <= season.endDay))
      ) {
        return season;
      }
    }
  }

  return null;
}

// Calculate seasonal price adjustment for a date range
function calculateSeasonalPrice(basePrice: number, checkIn: Date, _checkOut: Date): { adjustedPrice: number; season: Season | null; appliedMultiplier: number } {
  // For simplicity, use the check-in date to determine the season
  // In production, you might want to calculate per-night pricing for stays crossing seasons
  // The _checkOut parameter is reserved for future enhancement to handle season-crossing stays
  const season = getSeasonForDate(checkIn);
  const multiplier = season?.priceMultiplier || 1.0;
  const adjustedPrice = basePrice * multiplier;

  return { adjustedPrice, season, appliedMultiplier: multiplier };
}

// Mock resources for each resource type - in production, this would come from the API
// filtered by availability for the selected dates
const mockResources = [
  // Tent Campsites
  {
    id: 'site-a1',
    resourceTypeId: 'campsite-tent',
    name: 'Site A1',
    code: 'A1',
    capacity: 6,
    basePrice: 35,
    attributes: { location: 'Lakefront', shade: 'Partial', size: 'Large' },
    imageUrl: null,
    isAvailable: true,
    amenities: ['electric', 'water', 'fire-pit', 'picnic-table', 'restrooms', 'waterfront'],
    photos: [
      { id: 'p1', url: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800', caption: 'Lakefront tent site with beautiful views', isPrimary: true },
      { id: 'p2', url: 'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?w=800', caption: 'Fire pit area for evening gatherings', isPrimary: false },
      { id: 'p3', url: 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?w=800', caption: 'Morning mist over the lake', isPrimary: false },
    ] as ResourcePhoto[],
  },
  {
    id: 'site-a2',
    resourceTypeId: 'campsite-tent',
    name: 'Site A2',
    code: 'A2',
    capacity: 4,
    basePrice: 30,
    attributes: { location: 'Forest', shade: 'Full', size: 'Medium' },
    imageUrl: null,
    isAvailable: true,
    amenities: ['electric', 'water', 'fire-pit', 'picnic-table', 'shade', 'pet-friendly'],
    photos: [
      { id: 'p4', url: 'https://images.unsplash.com/photo-1533873984035-25970ab07461?w=800', caption: 'Shaded forest campsite', isPrimary: true },
      { id: 'p5', url: 'https://images.unsplash.com/photo-1445308394109-4ec2920981b1?w=800', caption: 'Hiking trail access nearby', isPrimary: false },
    ] as ResourcePhoto[],
  },
  {
    id: 'site-a3',
    resourceTypeId: 'campsite-tent',
    name: 'Site A3',
    code: 'A3',
    capacity: 6,
    basePrice: 35,
    attributes: { location: 'Meadow', shade: 'None', size: 'Large' },
    imageUrl: null,
    isAvailable: false, // Not available - shows as unavailable
    amenities: ['fire-pit', 'picnic-table', 'mountain-view'],
    photos: [
      { id: 'p11', url: 'https://images.unsplash.com/photo-1487730116445-4e6e8e6c44e3?w=800', caption: 'Spacious meadow site', isPrimary: true },
    ] as ResourcePhoto[],
  },
  // RV Sites
  {
    id: 'rv-1',
    resourceTypeId: 'campsite-rv',
    name: 'RV Site 1',
    code: 'RV1',
    capacity: 8,
    basePrice: 55,
    attributes: { hookups: 'Full', length: 45, pullThrough: true },
    imageUrl: null,
    isAvailable: true,
    amenities: ['wifi', 'electric', 'water', 'parking', 'accessible'],
    photos: [
      { id: 'p6', url: 'https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?w=800', caption: 'Pull-through RV site with full hookups', isPrimary: true },
      { id: 'p7', url: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=800', caption: 'Spacious paved pad for large RVs', isPrimary: false },
    ] as ResourcePhoto[],
  },
  {
    id: 'rv-2',
    resourceTypeId: 'campsite-rv',
    name: 'RV Site 2',
    code: 'RV2',
    capacity: 6,
    basePrice: 50,
    attributes: { hookups: 'Full', length: 35, pullThrough: false },
    imageUrl: null,
    isAvailable: true,
    amenities: ['wifi', 'electric', 'water', 'parking'],
    photos: [
      { id: 'p13', url: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800', caption: 'Back-in RV site with trees', isPrimary: true },
    ] as ResourcePhoto[],
  },
  {
    id: 'rv-3',
    resourceTypeId: 'campsite-rv',
    name: 'RV Site 3',
    code: 'RV3',
    capacity: 8,
    basePrice: 60,
    attributes: { hookups: 'Full', length: 50, pullThrough: true, premium: true },
    imageUrl: null,
    isAvailable: true,
    amenities: ['wifi', 'electric', 'water', 'parking', 'accessible', 'pet-friendly'],
    photos: [] as ResourcePhoto[],
  },
  // Rustic Cabins
  {
    id: 'cabin-1',
    resourceTypeId: 'cabin',
    name: 'Cabin 1',
    code: 'CB1',
    capacity: 4,
    basePrice: 95,
    amenities: ['wifi', 'parking', 'mountain-view', 'restrooms'],
    attributes: { bedrooms: 1, bathrooms: 1, view: 'Mountain' },
    imageUrl: null,
    isAvailable: true,
    photos: [
      { id: 'p8', url: 'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=800', caption: 'Cozy cabin exterior', isPrimary: true },
      { id: 'p9', url: 'https://images.unsplash.com/photo-1520984032042-162d526883e0?w=800', caption: 'Rustic interior with wood stove', isPrimary: false },
      { id: 'p10', url: 'https://images.unsplash.com/photo-1542718610-a1d656d1884c?w=800', caption: 'Porch with mountain views', isPrimary: false },
    ] as ResourcePhoto[],
  },
  {
    id: 'cabin-2',
    resourceTypeId: 'cabin',
    name: 'Cabin 2',
    code: 'CB2',
    capacity: 6,
    basePrice: 125,
    amenities: ['wifi', 'parking', 'waterfront', 'pet-friendly', 'accessible', 'restrooms'],
    attributes: { bedrooms: 2, bathrooms: 1, view: 'Lake' },
    imageUrl: null,
    isAvailable: true,
    photos: [
      { id: 'p14', url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800', caption: 'Cabin with forest backdrop', isPrimary: true },
      { id: 'p15', url: 'https://images.unsplash.com/photo-1475855581690-80accde3ae2b?w=800', caption: 'Comfortable bedroom', isPrimary: false },
      { id: 'p16', url: 'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=800', caption: 'Outdoor deck area', isPrimary: false },
    ] as ResourcePhoto[],
  },
];

// Fully booked resource type - for testing waitlist
const FULLY_BOOKED_TYPE_ID = 'fully-booked-test';

interface Step3ResourceSelectProps {
  config: OrganizationConfig;
  bookingState: BookingState;
  updateBookingState: (updates: Partial<BookingState>) => void;
  errors: Record<string, string>;
  slug?: string;
  resources?: ServerResource[];
}

// Photo Lightbox Component with smooth transitions and touch swipe gestures
function PhotoLightbox({
  photos,
  initialIndex,
  onClose,
  resourceName,
}: {
  photos: ResourcePhoto[];
  initialIndex: number;
  onClose: () => void;
  resourceName: string;
}) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isAnimating, setIsAnimating] = useState(false);
  const [slideDirection, setSlideDirection] = useState<'left' | 'right' | null>(null);

  // Touch/swipe state
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  // Minimum swipe distance (in px)
  const minSwipeDistance = 50;

  const goToNext = () => {
    if (isAnimating) return;
    setSlideDirection('left');
    setIsAnimating(true);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % photos.length);
      setIsAnimating(false);
      setSlideDirection(null);
    }, 200);
  };

  const goToPrevious = () => {
    if (isAnimating) return;
    setSlideDirection('right');
    setIsAnimating(true);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + photos.length) % photos.length);
      setIsAnimating(false);
      setSlideDirection(null);
    }, 200);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') goToNext();
      if (e.key === 'ArrowLeft') goToPrevious();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAnimating]);

  // Touch handlers for swipe gestures
  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0]?.clientX ?? null);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0]?.clientX ?? null);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;

    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe && photos.length > 1) {
      goToNext();
    } else if (isRightSwipe && photos.length > 1) {
      goToPrevious();
    }
  };

  const currentPhoto = photos[currentIndex];

  // Guard against undefined photo
  if (!currentPhoto) return null;

  // Calculate animation classes
  const getImageAnimationClass = () => {
    if (!isAnimating) return 'opacity-100 translate-x-0';
    if (slideDirection === 'left') return 'opacity-0 -translate-x-8';
    if (slideDirection === 'right') return 'opacity-0 translate-x-8';
    return 'opacity-100 translate-x-0';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 animate-in fade-in duration-200"
      onClick={onClose}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-50 rounded-full bg-white/20 p-2 text-white hover:bg-white/30 transition-colors"
        aria-label="Close gallery"
      >
        <X className="h-6 w-6" />
      </button>

      {/* Swipe hint for mobile */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 text-white/60 text-sm sm:hidden">
        Swipe to navigate
      </div>

      {/* Main image container */}
      <div
        className="relative w-full h-full flex items-center justify-center p-4 sm:p-12"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        {/* Previous button */}
        {photos.length > 1 && (
          <button
            onClick={goToPrevious}
            disabled={isAnimating}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-50 rounded-full bg-white/20 p-3 text-white hover:bg-white/30 transition-colors disabled:opacity-50 hidden sm:block"
            aria-label="Previous photo"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        )}

        {/* Image with smooth transition */}
        <div className="relative max-w-full max-h-full">
          <img
            src={currentPhoto.url}
            alt={currentPhoto.caption || `${resourceName} photo ${currentIndex + 1}`}
            className={`max-h-[80vh] max-w-full rounded-lg object-contain transition-all duration-200 ease-out ${getImageAnimationClass()}`}
          />

          {/* Caption and counter */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4 rounded-b-lg">
            <p className={`text-white text-center transition-opacity duration-200 ${isAnimating ? 'opacity-0' : 'opacity-100'}`}>
              {currentPhoto.caption}
            </p>
            <p className="text-white/70 text-sm text-center mt-1">
              {currentIndex + 1} of {photos.length}
            </p>
          </div>
        </div>

        {/* Next button */}
        {photos.length > 1 && (
          <button
            onClick={goToNext}
            disabled={isAnimating}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-50 rounded-full bg-white/20 p-3 text-white hover:bg-white/30 transition-colors disabled:opacity-50 hidden sm:block"
            aria-label="Next photo"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        )}
      </div>

      {/* Thumbnail strip */}
      {photos.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 max-w-full overflow-x-auto px-4 py-2 scrollbar-hide">
          {photos.map((photo, idx) => (
            <button
              key={photo.id}
              onClick={(e) => {
                e.stopPropagation();
                if (!isAnimating) {
                  const direction = idx > currentIndex ? 'left' : 'right';
                  setSlideDirection(direction);
                  setIsAnimating(true);
                  setTimeout(() => {
                    setCurrentIndex(idx);
                    setIsAnimating(false);
                    setSlideDirection(null);
                  }, 200);
                }
              }}
              className={`flex-shrink-0 w-16 h-12 rounded overflow-hidden border-2 transition-all duration-200 ${
                idx === currentIndex
                  ? 'border-white scale-110 shadow-lg'
                  : 'border-transparent opacity-60 hover:opacity-100 hover:scale-105'
              }`}
            >
              <img
                src={photo.url}
                alt={photo.caption}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Step3ResourceSelect({
  config,
  bookingState,
  updateBookingState,
  errors,
  slug = 'demo-campground',
  resources: serverResources,
}: Step3ResourceSelectProps) {
  // Use server-fetched resources when available, fall back to hardcoded mock
  const effectiveResources = serverResources && serverResources.length > 0
    ? serverResources.map((r) => ({
        id: r.id,
        resourceTypeId: r.resourceTypeId,
        name: r.name,
        code: r.code,
        capacity: r.capacity,
        basePrice: r.basePrice,
        attributes: {} as Record<string, unknown>,
        imageUrl: null as string | null,
        isAvailable: true,
        amenities: [] as string[],
        photos: [] as ResourcePhoto[],
      }))
    : mockResources;
  const [showWaitlistForm, setShowWaitlistForm] = useState(false);
  const [waitlistSubmitted, setWaitlistSubmitted] = useState(false);
  const [waitlistEntry, setWaitlistEntry] = useState<WaitlistEntry | null>(null);
  const [waitlistFormData, setWaitlistFormData] = useState({
    firstName: bookingState.guestFirstName || '',
    lastName: bookingState.guestLastName || '',
    email: bookingState.guestEmail || '',
    phone: bookingState.guestPhone || '',
    notes: '',
  });
  const [waitlistErrors, setWaitlistErrors] = useState<Record<string, string>>({});
  const [currentWaitlistCount, setCurrentWaitlistCount] = useState(0);

  // Lightbox state
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxPhotos, setLightboxPhotos] = useState<ResourcePhoto[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [lightboxResourceName, setLightboxResourceName] = useState('');

  // Amenity filter state
  const [showAmenityFilter, setShowAmenityFilter] = useState(false);
  const [selectedAmenityFilters, setSelectedAmenityFilters] = useState<string[]>([]);

  // Toggle amenity filter
  const toggleAmenityFilter = (amenityId: string) => {
    setSelectedAmenityFilters(prev =>
      prev.includes(amenityId)
        ? prev.filter(id => id !== amenityId)
        : [...prev, amenityId]
    );
  };

  // Clear all amenity filters
  const clearAmenityFilters = () => {
    setSelectedAmenityFilters([]);
  };

  // Open lightbox for a resource
  const openLightbox = (resource: typeof effectiveResources[0], photoIndex = 0) => {
    if (resource.photos && resource.photos.length > 0) {
      setLightboxPhotos(resource.photos);
      setLightboxIndex(photoIndex);
      setLightboxResourceName(resource.name);
      setLightboxOpen(true);
    }
  };

  // Get selected resource type
  const selectedType = mockResourceTypes.find((t) => t.id === bookingState.resourceTypeId);

  // Filter resources by selected type
  const allResources = effectiveResources.filter(
    (r) => r.resourceTypeId === bookingState.resourceTypeId
  );

  // Check if this is a "fully booked" test scenario
  const isFullyBookedTest = bookingState.resourceTypeId === FULLY_BOOKED_TYPE_ID;

  // Get available resources (for normal flow)
  const availableResources = allResources.filter((r) => r.isAvailable);

  // Apply amenity filtering
  const filteredResources = availableResources.filter((r) => {
    if (selectedAmenityFilters.length === 0) return true;
    return selectedAmenityFilters.every(amenityId =>
      r.amenities?.includes(amenityId)
    );
  });

  // Determine if all resources are unavailable (fully booked)
  const isFullyBooked = isFullyBookedTest || (allResources.length > 0 && availableResources.length === 0);

  // Load current waitlist count
  useEffect(() => {
    if (isFullyBooked && bookingState.checkInDate && bookingState.checkOutDate && bookingState.resourceTypeId) {
      const count = getWaitlistCount(
        slug,
        bookingState.checkInDate,
        bookingState.checkOutDate,
        bookingState.resourceTypeId
      );
      setCurrentWaitlistCount(count);
    }
  }, [isFullyBooked, slug, bookingState.checkInDate, bookingState.checkOutDate, bookingState.resourceTypeId]);

  // Calculate number of nights
  const nights = bookingState.checkInDate && bookingState.checkOutDate
    ? Math.ceil(
        (new Date(bookingState.checkOutDate).getTime() - new Date(bookingState.checkInDate).getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : 1;

  // Get current season based on check-in date
  const checkInDate = bookingState.checkInDate ? new Date(bookingState.checkInDate) : new Date();
  const checkOutDate = bookingState.checkOutDate ? new Date(bookingState.checkOutDate) : new Date();
  const currentSeason = getSeasonForDate(checkInDate);

  // Calculate price for a resource with seasonal pricing
  const calculatePrice = (basePrice: number) => {
    const { adjustedPrice, season, appliedMultiplier } = calculateSeasonalPrice(basePrice, checkInDate, checkOutDate);
    const subtotal = adjustedPrice * nights;
    const tax = subtotal * 0.08; // 8% tax
    const total = subtotal + tax;
    return {
      subtotal,
      tax,
      total,
      perNight: adjustedPrice,
      basePerNight: basePrice,
      season,
      seasonMultiplier: appliedMultiplier,
      hasSeasonalPricing: appliedMultiplier !== 1.0
    };
  };

  // Handle resource selection (single mode)
  const handleSelectResource = (resourceId: string | null, anyAvailable: boolean) => {
    updateBookingState({
      resourceId,
      anyAvailable,
    });
  };

  // Handle resource toggle for group booking mode
  const handleToggleResource = (resourceId: string) => {
    const currentIds = bookingState.selectedResourceIds || [];
    const isSelected = currentIds.includes(resourceId);

    if (isSelected) {
      // Remove from selection
      updateBookingState({
        selectedResourceIds: currentIds.filter(id => id !== resourceId),
      });
    } else {
      // Add to selection
      updateBookingState({
        selectedResourceIds: [...currentIds, resourceId],
      });
    }
  };

  // Calculate combined pricing for group booking with seasonal pricing
  const calculateGroupPricing = () => {
    const selectedIds = bookingState.selectedResourceIds || [];
    const selectedResources = availableResources.filter(r => selectedIds.includes(r.id));

    let subtotal = 0;
    let baseSubtotal = 0;
    selectedResources.forEach(resource => {
      const { adjustedPrice } = calculateSeasonalPrice(resource.basePrice, checkInDate, checkOutDate);
      subtotal += adjustedPrice * nights;
      baseSubtotal += resource.basePrice * nights;
    });

    const tax = subtotal * 0.08;
    const hasGroupDiscount = selectedResources.length >= 3;
    const discountAmount = hasGroupDiscount ? subtotal * (GROUP_DISCOUNT_PERCENT / 100) : 0;
    const total = subtotal - discountAmount + tax;

    return {
      subtotal,
      baseSubtotal,
      tax,
      discountAmount,
      hasGroupDiscount,
      total,
      resourceCount: selectedResources.length,
      totalCapacity: selectedResources.reduce((sum, r) => sum + r.capacity, 0),
      season: currentSeason,
      hasSeasonalPricing: currentSeason !== null && currentSeason.priceMultiplier !== 1.0,
    };
  };

  // Get attribute display string
  const getAttributeDisplay = (resource: typeof effectiveResources[0]) => {
    const attrs = resource.attributes as Record<string, unknown>;
    const displays: string[] = [];

    if (attrs.location) displays.push(attrs.location as string);
    if (attrs.shade) displays.push(`${attrs.shade} shade`);
    if (attrs.hookups) displays.push(`${attrs.hookups} hookups`);
    if (attrs.pullThrough) displays.push('Pull-through');
    if (attrs.view) displays.push(`${attrs.view} view`);
    if (attrs.bedrooms) displays.push(`${attrs.bedrooms} BR`);
    if (attrs.bathrooms) displays.push(`${attrs.bathrooms} BA`);

    return displays.slice(0, 3).join(' • ');
  };

  // Validate waitlist form
  const validateWaitlistForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!waitlistFormData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }
    if (!waitlistFormData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }
    if (!waitlistFormData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(waitlistFormData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!waitlistFormData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }

    setWaitlistErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle waitlist submission
  const handleJoinWaitlist = () => {
    if (!validateWaitlistForm()) return;

    const entry = addWaitlistEntry({
      organizationSlug: slug,
      checkInDate: bookingState.checkInDate,
      checkOutDate: bookingState.checkOutDate,
      resourceTypeId: bookingState.resourceTypeId || '',
      resourceTypeName: selectedType?.name || 'Unknown',
      adults: bookingState.adults,
      children: bookingState.children,
      guestFirstName: waitlistFormData.firstName,
      guestLastName: waitlistFormData.lastName,
      guestEmail: waitlistFormData.email,
      guestPhone: waitlistFormData.phone,
      notes: waitlistFormData.notes,
      status: 'waiting',
    });

    setWaitlistEntry(entry);
    setWaitlistSubmitted(true);
  };

  // Render waitlist success message
  if (waitlistSubmitted && waitlistEntry) {
    return (
      <div className="text-center py-8">
        <div className="mx-auto w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-6">
          <CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-400" />
        </div>
        <h2 className="font-serif text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
          You&apos;re on the Waitlist!
        </h2>
        <p className="mt-3 text-gray-600 dark:text-gray-300 max-w-md mx-auto">
          We&apos;ve added you to the waitlist for {selectedType?.name}. You&apos;re currently
          <span className="font-semibold text-gray-900 dark:text-white"> #{waitlistEntry.position}</span> in line.
        </p>

        {/* Waitlist Details Card */}
        <div className="mt-8 max-w-md mx-auto bg-gray-50 dark:bg-gray-800 rounded-xl p-6 text-left">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Waitlist Details</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Resource Type:</span>
              <span className="font-medium text-gray-900 dark:text-white">{selectedType?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Dates:</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {new Date(bookingState.checkInDate).toLocaleDateString()} - {new Date(bookingState.checkOutDate).toLocaleDateString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Guests:</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {bookingState.adults} adult{bookingState.adults !== 1 ? 's' : ''}
                {bookingState.children > 0 && `, ${bookingState.children} child${bookingState.children !== 1 ? 'ren' : ''}`}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Position:</span>
              <span className="font-medium text-green-600 dark:text-green-400">#{waitlistEntry.position}</span>
            </div>
          </div>
        </div>

        {/* What happens next */}
        <div className="mt-8 max-w-md mx-auto text-left">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3">What happens next?</h3>
          <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-300">
            <li className="flex items-start gap-3">
              <Bell className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <span>We&apos;ll notify you immediately by email if a spot opens up.</span>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
              <span>You&apos;ll have 24 hours to complete your booking once notified.</span>
            </li>
            <li className="flex items-start gap-3">
              <Mail className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
              <span>A confirmation email has been sent to {waitlistFormData.email}</span>
            </li>
          </ul>
        </div>

        {/* Back to site button */}
        <div className="mt-8">
          <a
            href={`/org/${slug}`}
            className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-base font-medium border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
          >
            Return to {config.name}
          </a>
        </div>
      </div>
    );
  }

  // Render fully booked state with waitlist option
  if (isFullyBooked) {
    return (
      <div>
        <h2 className="font-serif text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
          Select your {config.labels.resourceSingular.toLowerCase()}
        </h2>
        <p className="mt-2 text-gray-600 dark:text-gray-300">
          Choose a specific {config.labels.resourceSingular.toLowerCase()} or let us assign the best available one.
        </p>

        {/* Booking Summary */}
        <div className="mt-6 rounded-lg bg-gray-50 dark:bg-gray-800 p-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600 dark:text-gray-300">
            <span className="font-medium">{selectedType?.name}</span>
            <span>&bull;</span>
            <span>{nights} night{nights !== 1 ? 's' : ''}</span>
            <span>&bull;</span>
            <span>{bookingState.adults + bookingState.children} {config.labels.guestPlural.toLowerCase()}</span>
            <span>&bull;</span>
            <span>
              {new Date(bookingState.checkInDate).toLocaleDateString()} - {new Date(bookingState.checkOutDate).toLocaleDateString()}
            </span>
          </div>
        </div>

        {/* No Availability Message */}
        <div className="mt-8 rounded-xl border-2 border-amber-200 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-700 p-8">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center">
                <AlertCircle className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white text-lg">No Availability</h3>
              <p className="mt-1 text-gray-600 dark:text-gray-300">
                Unfortunately, all {selectedType?.name || config.labels.resourcePlural.toLowerCase()} are fully booked for your selected dates.
              </p>
              {currentWaitlistCount > 0 && (
                <p className="mt-2 text-sm text-amber-700 dark:text-amber-400">
                  {currentWaitlistCount} {currentWaitlistCount === 1 ? 'person is' : 'people are'} already on the waitlist for these dates.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Join Waitlist Section */}
        {!showWaitlistForm ? (
          <div className="mt-6">
            <button
              type="button"
              onClick={() => setShowWaitlistForm(true)}
              className="w-full flex items-center justify-center gap-3 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 p-6 text-gray-700 dark:text-gray-200 hover:border-gray-400 dark:hover:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all group"
            >
              <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center group-hover:bg-blue-200 dark:group-hover:bg-blue-900/70 transition-colors">
                <Bell className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="text-left">
                <span className="font-semibold text-gray-900 dark:text-white block">Join Waitlist</span>
                <span className="text-sm text-gray-500 dark:text-gray-400">Get notified if a spot opens up</span>
              </div>
            </button>
          </div>
        ) : (
          /* Waitlist Form */
          <div className="mt-6 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center">
                <Bell className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Join the Waitlist</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">We&apos;ll notify you if availability opens up</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {/* First Name */}
              <div>
                <label htmlFor="waitlist-firstname" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  First Name *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    id="waitlist-firstname"
                    value={waitlistFormData.firstName}
                    onChange={(e) => setWaitlistFormData({ ...waitlistFormData, firstName: e.target.value })}
                    className={`w-full rounded-lg border ${waitlistErrors.firstName ? 'border-red-300 dark:border-red-600' : 'border-gray-300 dark:border-gray-600'} bg-white dark:bg-gray-700 pl-10 pr-4 py-2.5 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:border-blue-500 dark:focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:focus:ring-blue-400`}
                    placeholder="John"
                  />
                </div>
                {waitlistErrors.firstName && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{waitlistErrors.firstName}</p>
                )}
              </div>

              {/* Last Name */}
              <div>
                <label htmlFor="waitlist-lastname" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Last Name *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    id="waitlist-lastname"
                    value={waitlistFormData.lastName}
                    onChange={(e) => setWaitlistFormData({ ...waitlistFormData, lastName: e.target.value })}
                    className={`w-full rounded-lg border ${waitlistErrors.lastName ? 'border-red-300 dark:border-red-600' : 'border-gray-300 dark:border-gray-600'} bg-white dark:bg-gray-700 pl-10 pr-4 py-2.5 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:border-blue-500 dark:focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:focus:ring-blue-400`}
                    placeholder="Doe"
                  />
                </div>
                {waitlistErrors.lastName && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{waitlistErrors.lastName}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label htmlFor="waitlist-email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="email"
                    id="waitlist-email"
                    value={waitlistFormData.email}
                    onChange={(e) => setWaitlistFormData({ ...waitlistFormData, email: e.target.value })}
                    className={`w-full rounded-lg border ${waitlistErrors.email ? 'border-red-300 dark:border-red-600' : 'border-gray-300 dark:border-gray-600'} bg-white dark:bg-gray-700 pl-10 pr-4 py-2.5 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:border-blue-500 dark:focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:focus:ring-blue-400`}
                    placeholder="john@example.com"
                  />
                </div>
                {waitlistErrors.email && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{waitlistErrors.email}</p>
                )}
              </div>

              {/* Phone */}
              <div>
                <label htmlFor="waitlist-phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Phone Number *
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="tel"
                    id="waitlist-phone"
                    value={waitlistFormData.phone}
                    onChange={(e) => setWaitlistFormData({ ...waitlistFormData, phone: e.target.value })}
                    className={`w-full rounded-lg border ${waitlistErrors.phone ? 'border-red-300 dark:border-red-600' : 'border-gray-300 dark:border-gray-600'} bg-white dark:bg-gray-700 pl-10 pr-4 py-2.5 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:border-blue-500 dark:focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:focus:ring-blue-400`}
                    placeholder="(555) 123-4567"
                  />
                </div>
                {waitlistErrors.phone && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{waitlistErrors.phone}</p>
                )}
              </div>
            </div>

            {/* Notes */}
            <div className="mt-4">
              <label htmlFor="waitlist-notes" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Notes (optional)
              </label>
              <textarea
                id="waitlist-notes"
                value={waitlistFormData.notes}
                onChange={(e) => setWaitlistFormData({ ...waitlistFormData, notes: e.target.value })}
                rows={2}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2.5 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:border-blue-500 dark:focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:focus:ring-blue-400 resize-none"
                placeholder="Any special requests or flexibility with dates..."
              />
            </div>

            {/* Actions */}
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setShowWaitlistForm(false)}
                className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleJoinWaitlist}
                className="flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-colors"
                style={{ backgroundColor: config.primaryColor }}
              >
                Join Waitlist
              </button>
            </div>
          </div>
        )}

        {/* Alternative Options */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Or try{' '}
            <button
              type="button"
              onClick={() => window.history.back()}
              className="font-medium hover:underline"
              style={{ color: config.primaryColor }}
            >
              different dates
            </button>{' '}
            or{' '}
            <button
              type="button"
              onClick={() => window.history.back()}
              className="font-medium hover:underline"
              style={{ color: config.primaryColor }}
            >
              another {config.labels.resourceSingular.toLowerCase()} type
            </button>
          </p>
        </div>
      </div>
    );
  }

  // GROUP BOOKING MODE
  if (bookingState.isGroupBooking) {
    const groupPricing = calculateGroupPricing();

    return (
      <div>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center">
            <Users2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h2 className="font-serif text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
              Select Multiple {config.labels.resourcePlural}
            </h2>
            <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">
              Group Booking Mode
            </p>
          </div>
        </div>
        <p className="mt-3 text-gray-600 dark:text-gray-300">
          Select the {config.labels.resourcePlural.toLowerCase()} you need for your group. Book 3 or more for a {GROUP_DISCOUNT_PERCENT}% discount!
        </p>

        {/* Booking Summary */}
        <div className="mt-6 rounded-lg bg-gray-50 dark:bg-gray-800 p-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600 dark:text-gray-300">
            <span className="font-medium">{selectedType?.name}</span>
            <span>&bull;</span>
            <span>{nights} night{nights !== 1 ? 's' : ''}</span>
            <span>&bull;</span>
            <span>{bookingState.adults + bookingState.children} {config.labels.guestPlural.toLowerCase()}</span>
            <span>&bull;</span>
            <span>
              {new Date(bookingState.checkInDate).toLocaleDateString()} - {new Date(bookingState.checkOutDate).toLocaleDateString()}
            </span>
          </div>
        </div>

        {/* Error Message */}
        {errors.resourceId && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-700 p-4 text-sm text-red-600 dark:text-red-400">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            {errors.resourceId}
          </div>
        )}

        {/* Selection Summary */}
        {groupPricing.resourceCount > 0 && (
          <div className="mt-6 rounded-xl border-2 border-green-200 dark:border-green-700 bg-green-50 dark:bg-green-900/20 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Link2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {groupPricing.resourceCount} {groupPricing.resourceCount === 1 ? config.labels.resourceSingular : config.labels.resourcePlural} Selected
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Combined capacity: {groupPricing.totalCapacity} {config.labels.guestPlural.toLowerCase()}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  ${groupPricing.total.toFixed(2)}
                </p>
                {groupPricing.hasGroupDiscount && (
                  <p className="text-sm text-green-600 dark:text-green-400 font-medium flex items-center gap-1 justify-end">
                    <Tag className="h-3 w-3" />
                    {GROUP_DISCOUNT_PERCENT}% group discount
                  </p>
                )}
              </div>
            </div>

            {/* Detailed breakdown */}
            <div className="mt-4 pt-4 border-t border-green-200 dark:border-green-700 space-y-2 text-sm">
              <div className="flex justify-between text-gray-600 dark:text-gray-300">
                <span>Subtotal ({groupPricing.resourceCount} × {nights} nights)</span>
                <span>${groupPricing.subtotal.toFixed(2)}</span>
              </div>
              {groupPricing.hasGroupDiscount && (
                <div className="flex justify-between text-green-600 dark:text-green-400">
                  <span>Group discount (-{GROUP_DISCOUNT_PERCENT}%)</span>
                  <span>-${groupPricing.discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600 dark:text-gray-300">
                <span>Taxes & fees (8%)</span>
                <span>${groupPricing.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-semibold text-gray-900 dark:text-white pt-2 border-t border-green-200 dark:border-green-700">
                <span>Total</span>
                <span>${groupPricing.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        )}

        {/* Group Discount Prompt */}
        {groupPricing.resourceCount > 0 && groupPricing.resourceCount < 3 && (
          <div className="mt-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 p-3">
            <p className="text-sm text-amber-700 dark:text-amber-300">
              <strong>Tip:</strong> Select {3 - groupPricing.resourceCount} more {config.labels.resourceSingular.toLowerCase()}(s) to unlock {GROUP_DISCOUNT_PERCENT}% group discount!
            </p>
          </div>
        )}

        {/* Resource Grid - Multi-select */}
        <div className="mt-6">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-4">
            Available {config.labels.resourcePlural}
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {filteredResources.map((resource) => {
              const isSelected = (bookingState.selectedResourceIds || []).includes(resource.id);
              const pricing = calculatePrice(resource.basePrice);

              return (
                <button
                  key={resource.id}
                  type="button"
                  onClick={() => handleToggleResource(resource.id)}
                  className={`relative flex flex-col rounded-xl border-2 p-5 text-left transition-all hover:shadow-md ${
                    isSelected
                      ? 'border-green-500 dark:border-green-400 bg-green-50 dark:bg-green-900/20'
                      : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                  aria-pressed={isSelected}
                >
                  {/* Selected Indicator */}
                  {isSelected && (
                    <div className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-green-500 text-white">
                      <Check className="h-4 w-4" />
                    </div>
                  )}

                  {/* Selection number badge */}
                  {isSelected && (
                    <div className="absolute -left-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-blue-500 text-white text-xs font-bold">
                      {(bookingState.selectedResourceIds || []).indexOf(resource.id) + 1}
                    </div>
                  )}

                  {/* Photo Thumbnails */}
                  {resource.photos && resource.photos.length > 0 && (
                    <div className="mb-4 -mx-5 -mt-5">
                      <div
                        className="relative h-32 w-full cursor-pointer overflow-hidden rounded-t-xl"
                        onClick={(e) => {
                          e.stopPropagation();
                          openLightbox(resource, 0);
                        }}
                      >
                        <img
                          src={resource.photos.find(p => p.isPrimary)?.url || resource.photos[0]?.url || ''}
                          alt={resource.name}
                          className="h-full w-full object-cover transition-transform hover:scale-105"
                        />
                        {/* Photo count badge */}
                        {resource.photos.length > 1 && (
                          <div className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-xs text-white">
                            <Camera className="h-3 w-3" />
                            {resource.photos.length}
                          </div>
                        )}
                        {/* View Gallery overlay on hover */}
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 hover:opacity-100 transition-opacity">
                          <span className="text-white text-sm font-medium">View Gallery</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Resource Header */}
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white">{resource.name}</h4>
                      <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                        {getAttributeDisplay(resource)}
                      </p>
                    </div>
                  </div>

                  {/* Capacity */}
                  <div className="mt-3 flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                    <Users className="h-4 w-4" />
                    <span>Up to {resource.capacity} {config.labels.guestPlural.toLowerCase()}</span>
                  </div>

                  {/* Amenities */}
                  {resource.amenities && resource.amenities.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {resource.amenities.slice(0, 4).map(amenityId => {
                        const amenity = availableAmenities.find(a => a.id === amenityId);
                        if (!amenity) return null;
                        const IconComponent = amenityIconMap[amenity.icon] || Wifi;
                        return (
                          <span
                            key={amenityId}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs"
                            title={amenity.name}
                          >
                            <IconComponent className="h-3 w-3" />
                          </span>
                        );
                      })}
                      {resource.amenities.length > 4 && (
                        <span className="text-xs text-gray-400">
                          +{resource.amenities.length - 4}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Pricing */}
                  <div className="mt-4 border-t border-gray-100 dark:border-gray-700 pt-4">
                    {/* Seasonal pricing indicator */}
                    {pricing.hasSeasonalPricing && pricing.season && (
                      <div
                        className="mb-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
                        style={{ backgroundColor: pricing.season.color + '20', color: pricing.season.color }}
                      >
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: pricing.season.color }} />
                        {pricing.season.name} ({pricing.seasonMultiplier > 1 ? '+' : ''}{((pricing.seasonMultiplier - 1) * 100).toFixed(0)}%)
                      </div>
                    )}
                    <div className="flex items-baseline justify-between">
                      <div>
                        <span className="text-lg font-semibold text-gray-900 dark:text-white">
                          ${pricing.perNight.toFixed(0)}
                        </span>
                        <span className="text-sm text-gray-500 dark:text-gray-400">/night</span>
                        {pricing.hasSeasonalPricing && (
                          <span className="ml-1 text-xs text-gray-400 line-through">${pricing.basePerNight}</span>
                        )}
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          ${pricing.total.toFixed(2)}
                        </span>
                        <span className="block text-xs text-gray-500 dark:text-gray-400">total</span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* No Resources Available */}
        {filteredResources.length === 0 && (
          <div className="mt-8 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 p-8 text-center">
            <MapPin className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-4 font-semibold text-gray-900 dark:text-white">No {config.labels.resourcePlural.toLowerCase()} available</h3>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Sorry, there are no {config.labels.resourcePlural.toLowerCase()} available for your selected dates.
            </p>
          </div>
        )}

        {/* Photo Lightbox for Group Booking */}
        {lightboxOpen && lightboxPhotos.length > 0 && (
          <PhotoLightbox
            photos={lightboxPhotos}
            initialIndex={lightboxIndex}
            onClose={() => setLightboxOpen(false)}
            resourceName={lightboxResourceName}
          />
        )}
      </div>
    );
  }

  // Normal flow - resources available (single selection mode)
  return (
    <div>
      <h2 className="font-serif text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
        Select your {config.labels.resourceSingular.toLowerCase()}
      </h2>
      <p className="mt-2 text-gray-600 dark:text-gray-300">
        Choose a specific {config.labels.resourceSingular.toLowerCase()} or let us assign the best available one.
      </p>

      {/* Booking Summary */}
      <div className="mt-6 rounded-lg bg-gray-50 dark:bg-gray-800 p-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600 dark:text-gray-300">
          <span className="font-medium">{selectedType?.name}</span>
          <span>&bull;</span>
          <span>{nights} night{nights !== 1 ? 's' : ''}</span>
          <span>&bull;</span>
          <span>{bookingState.adults + bookingState.children} {config.labels.guestPlural.toLowerCase()}</span>
          <span>&bull;</span>
          <span>
            {new Date(bookingState.checkInDate).toLocaleDateString()} - {new Date(bookingState.checkOutDate).toLocaleDateString()}
          </span>
        </div>
      </div>

      {/* Error Message */}
      {errors.resourceId && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-700 p-4 text-sm text-red-600 dark:text-red-400">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          {errors.resourceId}
        </div>
      )}

      {/* ADA Accessibility Quick Filter */}
      <div className="mt-6 p-4 rounded-lg border border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={selectedAmenityFilters.includes('accessible')}
            onChange={() => toggleAmenityFilter('accessible')}
            className="h-5 w-5 rounded border-blue-300 text-blue-600 focus:ring-blue-500"
          />
          <div className="flex items-center gap-2">
            <Accessibility className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <div>
              <span className="text-sm font-medium text-blue-800 dark:text-blue-200">
                Show ADA Accessible Resources Only
              </span>
              <p className="text-xs text-blue-600 dark:text-blue-400">
                Filter to show resources with wheelchair accessibility, accessible pathways, and ADA-compliant facilities
              </p>
            </div>
          </div>
        </label>
      </div>

      {/* Amenity Filter */}
      <div className="mt-4">
        <button
          type="button"
          onClick={() => setShowAmenityFilter(!showAmenityFilter)}
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
        >
          <Filter className="h-4 w-4" />
          Filter by other amenities
          {selectedAmenityFilters.filter(f => f !== 'accessible').length > 0 && (
            <span className="ml-1 inline-flex items-center justify-center rounded-full bg-[var(--org-primary)] text-white text-xs px-2 py-0.5">
              {selectedAmenityFilters.filter(f => f !== 'accessible').length}
            </span>
          )}
        </button>

        {showAmenityFilter && (
          <div className="mt-3 p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Select amenities to filter</span>
              {selectedAmenityFilters.length > 0 && (
                <button
                  type="button"
                  onClick={clearAmenityFilters}
                  className="text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                >
                  Clear all
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {availableAmenities.filter(a => a.enabled).map((amenity) => {
                const IconComponent = amenityIconMap[amenity.icon] || Wifi;
                const isActive = selectedAmenityFilters.includes(amenity.id);
                return (
                  <button
                    key={amenity.id}
                    type="button"
                    onClick={() => toggleAmenityFilter(amenity.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-[var(--org-primary)] text-white'
                        : 'bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <IconComponent className="h-3.5 w-3.5" />
                    {amenity.name}
                  </button>
                );
              })}
            </div>
            {selectedAmenityFilters.length > 0 && (
              <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                Showing {filteredResources.length} of {availableResources.length} resources
              </p>
            )}
          </div>
        )}
      </div>

      {/* Any Available Option */}
      <div className="mt-8">
        <button
          type="button"
          onClick={() => handleSelectResource(null, true)}
          className={`group w-full rounded-xl border-2 p-5 text-left transition-all hover:shadow-md ${
            bookingState.anyAvailable
              ? 'border-[var(--org-primary)] bg-[var(--org-primary)]/5'
              : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600'
          }`}
          aria-pressed={bookingState.anyAvailable}
        >
          <div className="flex items-start gap-4">
            <div
              className="rounded-lg p-3"
              style={{
                backgroundColor: bookingState.anyAvailable ? `${config.primaryColor}20` : '#f3f4f6',
                color: bookingState.anyAvailable ? config.primaryColor : '#6b7280',
              }}
            >
              <Sparkles className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Any Available {config.labels.resourceSingular}
                </h3>
                <span className="rounded-full bg-amber-100 dark:bg-amber-900/50 px-2 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-400">
                  Recommended
                </span>
              </div>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                We&apos;ll assign the best available {config.labels.resourceSingular.toLowerCase()} based on your preferences.
                You may be upgraded at no extra cost!
              </p>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-lg font-semibold text-gray-900 dark:text-white">
                  From ${selectedType?.basePrice}
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400">/night</span>
              </div>
            </div>
            {bookingState.anyAvailable && (
              <div
                className="flex h-6 w-6 items-center justify-center rounded-full text-white"
                style={{ backgroundColor: config.primaryColor }}
              >
                <Check className="h-4 w-4" />
              </div>
            )}
          </div>
        </button>
      </div>

      {/* Resource Cards */}
      <div className="mt-6">
        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
          Or choose a specific {config.labels.resourceSingular.toLowerCase()}
          {selectedAmenityFilters.length > 0 && (
            <span className="ml-2 text-xs font-normal">
              ({filteredResources.length} of {availableResources.length} match)
            </span>
          )}
        </h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {filteredResources.map((resource) => {
            const isSelected = bookingState.resourceId === resource.id && !bookingState.anyAvailable;
            const isDisabled = !resource.isAvailable;
            const pricing = calculatePrice(resource.basePrice);

            return (
              <button
                key={resource.id}
                type="button"
                onClick={() => !isDisabled && handleSelectResource(resource.id, false)}
                disabled={isDisabled}
                className={`relative flex flex-col rounded-xl border-2 p-5 text-left transition-all ${
                  isDisabled
                    ? 'cursor-not-allowed border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 opacity-60'
                    : isSelected
                    ? 'border-[var(--org-primary)] bg-[var(--org-primary)]/5 hover:shadow-md'
                    : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600 hover:shadow-md'
                }`}
                aria-pressed={isSelected}
                aria-disabled={isDisabled}
              >
                {/* Selected Indicator */}
                {isSelected && (
                  <div
                    className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full text-white"
                    style={{ backgroundColor: config.primaryColor }}
                  >
                    <Check className="h-4 w-4" />
                  </div>
                )}

                {/* Unavailable Badge */}
                {isDisabled && (
                  <div className="absolute -right-2 -top-2 rounded-full bg-gray-400 px-2 py-0.5 text-xs font-medium text-white">
                    Unavailable
                  </div>
                )}

                {/* Photo Thumbnails */}
                {resource.photos && resource.photos.length > 0 && (
                  <div className="mb-4 -mx-5 -mt-5">
                    <div
                      className="relative h-32 w-full cursor-pointer overflow-hidden rounded-t-xl"
                      onClick={(e) => {
                        e.stopPropagation();
                        openLightbox(resource, 0);
                      }}
                    >
                      <img
                        src={resource.photos.find(p => p.isPrimary)?.url || resource.photos[0]?.url || ''}
                        alt={resource.name}
                        className="h-full w-full object-cover transition-transform hover:scale-105"
                      />
                      {/* Photo count badge */}
                      {resource.photos.length > 1 && (
                        <div className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-xs text-white">
                          <Camera className="h-3 w-3" />
                          {resource.photos.length}
                        </div>
                      )}
                      {/* View Gallery overlay on hover */}
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 hover:opacity-100 transition-opacity">
                        <span className="text-white text-sm font-medium">View Gallery</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Resource Header */}
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white">{resource.name}</h4>
                    <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                      {getAttributeDisplay(resource)}
                    </p>
                  </div>
                </div>

                {/* ADA Accessible Badge - Prominent display for accessibility */}
                {resource.amenities?.includes('accessible') && (
                  <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-sm font-medium border border-blue-200 dark:border-blue-800">
                    <Accessibility className="h-4 w-4" />
                    <span>ADA Accessible</span>
                  </div>
                )}

                {/* Capacity */}
                <div className="mt-3 flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                  <Users className="h-4 w-4" />
                  <span>Up to {resource.capacity} {config.labels.guestPlural.toLowerCase()}</span>
                </div>

                {/* Amenities */}
                {resource.amenities && resource.amenities.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {resource.amenities.slice(0, 5).map(amenityId => {
                      const amenity = availableAmenities.find(a => a.id === amenityId);
                      if (!amenity) return null;
                      const IconComponent = amenityIconMap[amenity.icon] || Wifi;
                      return (
                        <span
                          key={amenityId}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs"
                          title={amenity.name}
                        >
                          <IconComponent className="h-3 w-3" />
                          <span className="hidden sm:inline">{amenity.name}</span>
                        </span>
                      );
                    })}
                    {resource.amenities.length > 5 && (
                      <span className="text-xs text-gray-400">
                        +{resource.amenities.length - 5} more
                      </span>
                    )}
                  </div>
                )}

                {/* Pricing */}
                <div className="mt-4 border-t border-gray-100 dark:border-gray-700 pt-4">
                  {/* Seasonal pricing indicator */}
                  {pricing.hasSeasonalPricing && pricing.season && (
                    <div
                      className="mb-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
                      style={{ backgroundColor: pricing.season.color + '20', color: pricing.season.color }}
                    >
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: pricing.season.color }} />
                      {pricing.season.name} ({pricing.seasonMultiplier > 1 ? '+' : ''}{((pricing.seasonMultiplier - 1) * 100).toFixed(0)}%)
                    </div>
                  )}
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-lg font-semibold text-gray-900 dark:text-white">
                        ${pricing.perNight.toFixed(0)}
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-400">/night</span>
                      {pricing.hasSeasonalPricing && (
                        <span className="ml-1 text-xs text-gray-400 line-through">${pricing.basePerNight}</span>
                      )}
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        ${pricing.total.toFixed(2)}
                      </span>
                      <span className="block text-xs text-gray-500 dark:text-gray-400">total</span>
                    </div>
                  </div>
                </div>

                {/* Price Breakdown (shown on selection) */}
                {isSelected && (
                  <div className="mt-3 space-y-1 border-t border-gray-100 dark:border-gray-700 pt-3 text-xs text-gray-500 dark:text-gray-400">
                    {pricing.hasSeasonalPricing && pricing.season && (
                      <div className="flex justify-between text-gray-600 dark:text-gray-300">
                        <span>Base price</span>
                        <span>${pricing.basePerNight}/night</span>
                      </div>
                    )}
                    {pricing.hasSeasonalPricing && pricing.season && (
                      <div className="flex justify-between" style={{ color: pricing.season.color }}>
                        <span>{pricing.season.name} ({pricing.seasonMultiplier > 1 ? '+' : ''}{((pricing.seasonMultiplier - 1) * 100).toFixed(0)}%)</span>
                        <span>${pricing.perNight.toFixed(0)}/night</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>${pricing.perNight.toFixed(0)} x {nights} nights</span>
                      <span>${pricing.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Taxes & fees (8%)</span>
                      <span>${pricing.tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-medium text-gray-900 dark:text-white">
                      <span>Total</span>
                      <span>${pricing.total.toFixed(2)}</span>
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* No Resources Available */}
      {allResources.length === 0 && (
        <div className="mt-8 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 p-8 text-center">
          <MapPin className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-4 font-semibold text-gray-900 dark:text-white">No {config.labels.resourcePlural.toLowerCase()} available</h3>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Sorry, there are no {config.labels.resourcePlural.toLowerCase()} available for your selected dates.
            Please try different dates or a different {config.labels.resourceSingular.toLowerCase()} type.
          </p>
        </div>
      )}

      {/* Photo Lightbox */}
      {lightboxOpen && lightboxPhotos.length > 0 && (
        <PhotoLightbox
          photos={lightboxPhotos}
          initialIndex={lightboxIndex}
          onClose={() => setLightboxOpen(false)}
          resourceName={lightboxResourceName}
        />
      )}
    </div>
  );
}

// Export mock resources for other components
export { mockResources };
