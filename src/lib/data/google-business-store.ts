// Google Business Profile Integration Store
// In-memory store for Google Business Profile integration (reviews, availability sync)

export interface GoogleBusinessSettings {
  id: string;
  organizationId: string;
  isConnected: boolean;
  profileId?: string;
  profileName?: string;
  profileUrl?: string;
  accessToken?: string;
  refreshToken?: string;
  availabilitySyncEnabled: boolean;
  reviewRequestEnabled: boolean;
  reviewRequestDelay: number; // hours after checkout
  autoRespondEnabled: boolean;
  lastSyncAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GoogleReview {
  id: string;
  organizationId: string;
  googleReviewId: string;
  reviewerName: string;
  reviewerPhotoUrl?: string;
  rating: number; // 1-5
  comment: string;
  reviewDate: string;
  response?: string;
  respondedAt?: string;
  bookingId?: string;
  isNew: boolean;
  createdAt: string;
}

export interface ReviewRequest {
  id: string;
  organizationId: string;
  bookingId: string;
  guestName: string;
  guestEmail: string;
  checkOutDate: string;
  status: 'scheduled' | 'sent' | 'clicked' | 'reviewed';
  scheduledFor: string;
  sentAt?: string;
  clickedAt?: string;
  reviewId?: string;
}

export interface RatingStats {
  totalReviews: number;
  averageRating: number;
  ratingDistribution: { [key: number]: number };
  ratingOverTime: { month: string; rating: number; count: number }[];
  responseRate: number;
}

// Demo data stores
const settingsStore = new Map<string, GoogleBusinessSettings>();
const reviewsStore = new Map<string, GoogleReview[]>();
const requestsStore = new Map<string, ReviewRequest[]>();

// Initialize demo data
function initializeDemoData(organizationId: string): void {
  if (!settingsStore.has(organizationId)) {
    settingsStore.set(organizationId, {
      id: `gb-settings-${organizationId}`,
      organizationId,
      isConnected: true,
      profileId: 'accounts/123456789/locations/987654321',
      profileName: 'Pine Valley Campground',
      profileUrl: 'https://business.google.com/dashboard/l/987654321',
      availabilitySyncEnabled: true,
      reviewRequestEnabled: true,
      reviewRequestDelay: 24,
      autoRespondEnabled: false,
      lastSyncAt: new Date(Date.now() - 30 * 60000).toISOString(),
      createdAt: new Date(Date.now() - 90 * 24 * 60 * 60000).toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }

  if (!reviewsStore.has(organizationId)) {
    const now = new Date();
    reviewsStore.set(organizationId, [
      {
        id: 'rev-1',
        organizationId,
        googleReviewId: 'G-REV-001',
        reviewerName: 'Sarah M.',
        rating: 5,
        comment: 'Absolutely beautiful campground! The cabins were spotless and the staff was incredibly friendly. We\'ll definitely be back next summer!',
        reviewDate: new Date(now.getTime() - 2 * 24 * 60 * 60000).toISOString(),
        response: 'Thank you so much for your kind words, Sarah! We\'re thrilled you enjoyed your stay and look forward to welcoming you back!',
        respondedAt: new Date(now.getTime() - 1 * 24 * 60 * 60000).toISOString(),
        bookingId: 'BK-2026-115',
        isNew: false,
        createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60000).toISOString(),
      },
      {
        id: 'rev-2',
        organizationId,
        googleReviewId: 'G-REV-002',
        reviewerName: 'Mike R.',
        rating: 4,
        comment: 'Great location and facilities. The RV sites have full hookups and good spacing. Only minor issue was the WiFi could be stronger.',
        reviewDate: new Date(now.getTime() - 5 * 24 * 60 * 60000).toISOString(),
        response: 'Thanks for the feedback, Mike! We\'re glad you enjoyed the facilities. We\'re actually upgrading our WiFi infrastructure next month!',
        respondedAt: new Date(now.getTime() - 4 * 24 * 60 * 60000).toISOString(),
        bookingId: 'BK-2026-110',
        isNew: false,
        createdAt: new Date(now.getTime() - 5 * 24 * 60 * 60000).toISOString(),
      },
      {
        id: 'rev-3',
        organizationId,
        googleReviewId: 'G-REV-003',
        reviewerName: 'Jennifer L.',
        rating: 5,
        comment: 'Perfect weekend getaway! The tent sites were clean, the bathrooms were well-maintained, and the hiking trails nearby were amazing.',
        reviewDate: new Date(now.getTime() - 8 * 24 * 60 * 60000).toISOString(),
        isNew: false,
        createdAt: new Date(now.getTime() - 8 * 24 * 60 * 60000).toISOString(),
      },
      {
        id: 'rev-4',
        organizationId,
        googleReviewId: 'G-REV-004',
        reviewerName: 'David K.',
        rating: 5,
        comment: 'We stayed in Cabin 2 and it exceeded our expectations. Beautiful views, cozy interior, and the fire pit was a nice touch!',
        reviewDate: new Date(now.getTime() - 12 * 24 * 60 * 60000).toISOString(),
        response: 'Thank you David! Cabin 2 is definitely one of our favorites too. The mountain views from there are spectacular!',
        respondedAt: new Date(now.getTime() - 11 * 24 * 60 * 60000).toISOString(),
        isNew: false,
        createdAt: new Date(now.getTime() - 12 * 24 * 60 * 60000).toISOString(),
      },
      {
        id: 'rev-5',
        organizationId,
        googleReviewId: 'G-REV-005',
        reviewerName: 'Amanda C.',
        rating: 3,
        comment: 'Nice campground but it was pretty crowded during our visit. The noise from neighbors was a bit much at night.',
        reviewDate: new Date(now.getTime() - 1 * 24 * 60 * 60000).toISOString(),
        isNew: true,
        createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60000).toISOString(),
      },
    ]);
  }

  if (!requestsStore.has(organizationId)) {
    const now = new Date();
    requestsStore.set(organizationId, [
      {
        id: 'req-1',
        organizationId,
        bookingId: 'BK-2026-120',
        guestName: 'Chris Taylor',
        guestEmail: 'chris.t@email.com',
        checkOutDate: new Date(now.getTime() - 1 * 24 * 60 * 60000).toISOString(),
        status: 'sent',
        scheduledFor: new Date(now.getTime() - 1 * 24 * 60 * 60000 + 24 * 60 * 60000).toISOString(),
        sentAt: new Date(now.getTime()).toISOString(),
      },
      {
        id: 'req-2',
        organizationId,
        bookingId: 'BK-2026-119',
        guestName: 'Pat Johnson',
        guestEmail: 'pat.j@email.com',
        checkOutDate: new Date(now.getTime() - 2 * 24 * 60 * 60000).toISOString(),
        status: 'clicked',
        scheduledFor: new Date(now.getTime() - 1 * 24 * 60 * 60000).toISOString(),
        sentAt: new Date(now.getTime() - 1 * 24 * 60 * 60000).toISOString(),
        clickedAt: new Date(now.getTime() - 12 * 60 * 60000).toISOString(),
      },
      {
        id: 'req-3',
        organizationId,
        bookingId: 'BK-2026-115',
        guestName: 'Sarah Miller',
        guestEmail: 'sarah.m@email.com',
        checkOutDate: new Date(now.getTime() - 3 * 24 * 60 * 60000).toISOString(),
        status: 'reviewed',
        scheduledFor: new Date(now.getTime() - 2 * 24 * 60 * 60000).toISOString(),
        sentAt: new Date(now.getTime() - 2 * 24 * 60 * 60000).toISOString(),
        clickedAt: new Date(now.getTime() - 2 * 24 * 60 * 60000 + 4 * 60 * 60000).toISOString(),
        reviewId: 'rev-1',
      },
    ]);
  }
}

// Get Google Business settings
export function getGoogleBusinessSettings(organizationId: string): GoogleBusinessSettings | null {
  initializeDemoData(organizationId);
  return settingsStore.get(organizationId) || null;
}

// Save Google Business settings
export function saveGoogleBusinessSettings(organizationId: string, settings: Partial<GoogleBusinessSettings>): GoogleBusinessSettings {
  initializeDemoData(organizationId);
  const existing = settingsStore.get(organizationId)!;
  const updated = {
    ...existing,
    ...settings,
    updatedAt: new Date().toISOString(),
  };
  settingsStore.set(organizationId, updated);
  return updated;
}

// Connect Google Business
export function connectGoogleBusiness(organizationId: string): GoogleBusinessSettings {
  return saveGoogleBusinessSettings(organizationId, {
    isConnected: true,
    profileId: 'accounts/' + Math.random().toString().substring(2, 11) + '/locations/' + Math.random().toString().substring(2, 11),
    profileName: 'Connected Business',
    accessToken: 'demo-token-' + Date.now(),
    lastSyncAt: new Date().toISOString(),
  });
}

// Disconnect Google Business
export function disconnectGoogleBusiness(organizationId: string): GoogleBusinessSettings {
  return saveGoogleBusinessSettings(organizationId, {
    isConnected: false,
    profileId: undefined,
    profileName: undefined,
    accessToken: undefined,
    refreshToken: undefined,
  });
}

// Get reviews
export function getGoogleReviews(organizationId: string, options?: {
  isNew?: boolean;
  limit?: number;
}): GoogleReview[] {
  initializeDemoData(organizationId);
  let reviews = reviewsStore.get(organizationId) || [];

  if (options?.isNew !== undefined) {
    reviews = reviews.filter(r => r.isNew === options.isNew);
  }

  reviews = [...reviews].sort((a, b) =>
    new Date(b.reviewDate).getTime() - new Date(a.reviewDate).getTime()
  );

  if (options?.limit) {
    reviews = reviews.slice(0, options.limit);
  }

  return reviews;
}

// Respond to review
export function respondToReview(organizationId: string, reviewId: string, response: string): GoogleReview | null {
  initializeDemoData(organizationId);
  const reviews = reviewsStore.get(organizationId) || [];
  const index = reviews.findIndex(r => r.id === reviewId);

  if (index >= 0) {
    const current = reviews[index];
    if (!current) return null;

    const updated = {
      ...current,
      response,
      respondedAt: new Date().toISOString(),
      isNew: false,
    };
    reviews[index] = updated;
    reviewsStore.set(organizationId, reviews);
    return updated;
  }

  return null;
}

// Get review requests
export function getReviewRequests(organizationId: string, options?: {
  status?: ReviewRequest['status'];
  limit?: number;
}): ReviewRequest[] {
  initializeDemoData(organizationId);
  let requests = requestsStore.get(organizationId) || [];

  if (options?.status) {
    requests = requests.filter(r => r.status === options.status);
  }

  requests = [...requests].sort((a, b) =>
    new Date(b.scheduledFor).getTime() - new Date(a.scheduledFor).getTime()
  );

  if (options?.limit) {
    requests = requests.slice(0, options.limit);
  }

  return requests;
}

// Get rating stats
export function getRatingStats(organizationId: string): RatingStats {
  initializeDemoData(organizationId);
  const reviews = reviewsStore.get(organizationId) || [];

  const totalReviews = reviews.length;
  const averageRating = totalReviews > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews
    : 0;

  const ratingDistribution: { [key: number]: number } = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  reviews.forEach(r => {
    ratingDistribution[r.rating] = (ratingDistribution[r.rating] || 0) + 1;
  });

  const reviewsWithResponse = reviews.filter(r => r.response).length;
  const responseRate = totalReviews > 0 ? (reviewsWithResponse / totalReviews) * 100 : 0;

  // Calculate rating over time (last 6 months)
  const ratingOverTime: { month: string; rating: number; count: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const date = new Date();
    date.setMonth(date.getMonth() - i);
    const monthStr = date.toLocaleString('default', { month: 'short', year: '2-digit' });
    const monthReviews = reviews.filter(r => {
      const reviewDate = new Date(r.reviewDate);
      return reviewDate.getMonth() === date.getMonth() && reviewDate.getFullYear() === date.getFullYear();
    });
    const monthRating = monthReviews.length > 0
      ? monthReviews.reduce((sum, r) => sum + r.rating, 0) / monthReviews.length
      : null;
    ratingOverTime.push({
      month: monthStr,
      rating: monthRating !== null ? Number(monthRating.toFixed(1)) : 0,
      count: monthReviews.length,
    });
  }

  return {
    totalReviews,
    averageRating: Number(averageRating.toFixed(1)),
    ratingDistribution,
    ratingOverTime,
    responseRate: Number(responseRate.toFixed(0)),
  };
}
