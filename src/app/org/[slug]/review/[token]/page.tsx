'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import {
  Star,
  Send,
  CheckCircle,
  ChevronLeft,
  Loader2,
  AlertCircle,
  User,
  Calendar,
  MapPin,
} from 'lucide-react';
import Link from 'next/link';

// Mock booking data for the review
const mockBookingData = {
  'review-token-123': {
    guestName: 'John Smith',
    guestEmail: 'john@example.com',
    resourceName: 'Site A1 - Tent Campsite',
    resourceType: 'Tent Campsite',
    checkIn: '2025-12-15',
    checkOut: '2025-12-18',
    confirmationNumber: 'BK-2025-001234',
    organizationName: 'Pine Valley Campground',
    organizationSlug: 'demo-campground',
    alreadyReviewed: false,
  },
  'review-token-456': {
    guestName: 'Sarah Johnson',
    guestEmail: 'sarah@example.com',
    resourceName: 'Cabin 3 - Rustic Cabin',
    resourceType: 'Rustic Cabin',
    checkIn: '2025-11-20',
    checkOut: '2025-11-23',
    confirmationNumber: 'BK-2025-005678',
    organizationName: 'Pine Valley Campground',
    organizationSlug: 'demo-campground',
    alreadyReviewed: true,
  },
};

// Review categories
const reviewCategories = [
  { id: 'cleanliness', name: 'Cleanliness', enabled: true },
  { id: 'location', name: 'Location', enabled: true },
  { id: 'value', name: 'Value', enabled: true },
  { id: 'staff', name: 'Staff', enabled: true },
  { id: 'amenities', name: 'Amenities', enabled: true },
];

interface StarRatingProps {
  rating: number;
  onRatingChange: (rating: number) => void;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

function StarRating({ rating, onRatingChange, size = 'md', label }: StarRatingProps) {
  const [hoverRating, setHoverRating] = useState(0);

  const sizeClasses = {
    sm: 'h-5 w-5',
    md: 'h-8 w-8',
    lg: 'h-10 w-10',
  };

  return (
    <div className="flex flex-col items-center gap-2">
      {label && <span className="text-sm text-gray-600">{label}</span>}
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onRatingChange(star)}
            onMouseEnter={() => setHoverRating(star)}
            onMouseLeave={() => setHoverRating(0)}
            className="transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:ring-offset-2 rounded"
          >
            <Star
              className={`${sizeClasses[size]} transition-colors ${
                star <= (hoverRating || rating)
                  ? 'fill-yellow-400 text-yellow-400'
                  : 'fill-gray-200 text-gray-200'
              }`}
            />
          </button>
        ))}
      </div>
      {size === 'lg' && (
        <span className="text-sm text-gray-500">
          {rating === 0 ? 'Click to rate' : `${rating} out of 5 stars`}
        </span>
      )}
    </div>
  );
}

export default function ReviewPage() {
  const params = useParams();
  const token = params.token as string;
  const slug = params.slug as string;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookingData, setBookingData] = useState<typeof mockBookingData['review-token-123'] | null>(null);

  // Review form state
  const [overallRating, setOverallRating] = useState(0);
  const [categoryRatings, setCategoryRatings] = useState<Record<string, number>>({});
  const [reviewText, setReviewText] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);

  const minCharacters = 50;
  const maxCharacters = 1000;

  useEffect(() => {
    // Simulate loading booking data
    setTimeout(() => {
      const data = mockBookingData[token as keyof typeof mockBookingData];
      if (data) {
        setBookingData(data);
        setDisplayName(data.guestName);
        if (data.alreadyReviewed) {
          setSubmitted(true);
        }
      } else {
        setError('Invalid or expired review link. Please check your email for the correct link.');
      }
      setLoading(false);
    }, 500);
  }, [token]);

  const handleCategoryRating = (categoryId: string, rating: number) => {
    setCategoryRatings((prev) => ({ ...prev, [categoryId]: rating }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (overallRating === 0) {
      setError('Please provide an overall rating');
      return;
    }

    if (reviewText.length < minCharacters) {
      setError(`Your review must be at least ${minCharacters} characters`);
      return;
    }

    setError(null);
    setSubmitting(true);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));

    setSubmitting(false);
    setSubmitted(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#06251c] to-[#0a3d2e] flex items-center justify-center">
        <div className="flex items-center gap-3 text-white">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading...</span>
        </div>
      </div>
    );
  }

  if (error && !bookingData) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#06251c] to-[#0a3d2e] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full text-center" style={{ maxWidth: '28rem' }}>
          <div className="mx-auto h-16 w-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
            <AlertCircle className="h-8 w-8 text-red-600" />
          </div>
          <h1 className="text-xl font-semibold text-gray-900 mb-2">Invalid Review Link</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <Link
            href={`/org/${slug}`}
            className="inline-flex items-center gap-2 text-[#06251c] hover:underline"
          >
            <ChevronLeft className="h-4 w-4" />
            Return to homepage
          </Link>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#06251c] to-[#0a3d2e] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full text-center" style={{ maxWidth: '28rem' }}>
          <div className="mx-auto h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <h1 className="text-xl font-semibold text-gray-900 mb-2">Thank You for Your Review!</h1>
          <p className="text-gray-600 mb-6">
            Your feedback helps us improve and helps other guests make informed decisions.
            {bookingData && !bookingData.alreadyReviewed && (
              <span className="block mt-2 text-sm">
                Your review will be published after approval.
              </span>
            )}
          </p>
          <div className="flex items-center justify-center gap-1 mb-6">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`h-6 w-6 ${
                  star <= overallRating
                    ? 'fill-yellow-400 text-yellow-400'
                    : 'fill-gray-200 text-gray-200'
                }`}
              />
            ))}
          </div>
          <Link
            href={`/org/${slug}`}
            className="inline-flex items-center justify-center gap-2 bg-[#06251c] text-white px-6 py-3 rounded-lg hover:bg-[#0a3d2e] transition-colors"
          >
            Back to {bookingData?.organizationName}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#06251c] to-[#0a3d2e]">
      {/* Header */}
      <header className="py-6 px-4">
        <div className="w-full max-w-[672px] mx-auto">
          <Link
            href={`/org/${slug}`}
            className="inline-flex items-center gap-2 text-white/80 hover:text-white transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to {bookingData?.organizationName}
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="pb-12 px-4">
        <div className="w-full max-w-[672px] mx-auto">
          {/* Booking Summary Card */}
          <div className="bg-white/10 backdrop-blur rounded-xl p-6 mb-6 text-white">
            <h2 className="text-lg font-medium mb-4">Your Stay</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-white/60" />
                <div>
                  <p className="text-sm text-white/60">Resource</p>
                  <p className="font-medium">{bookingData?.resourceName}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-white/60" />
                <div>
                  <p className="text-sm text-white/60">Dates</p>
                  <p className="font-medium">
                    {bookingData?.checkIn && new Date(bookingData.checkIn).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    {' - '}
                    {bookingData?.checkOut && new Date(bookingData.checkOut).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-white/60" />
                <div>
                  <p className="text-sm text-white/60">Guest</p>
                  <p className="font-medium">{bookingData?.guestName}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="h-5 w-5 text-white/60 text-center font-mono text-sm">#</span>
                <div>
                  <p className="text-sm text-white/60">Confirmation</p>
                  <p className="font-medium">{bookingData?.confirmationNumber}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Review Form */}
          <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8">
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">Share Your Experience</h1>
            <p className="text-gray-600 mb-8">
              How was your stay at {bookingData?.organizationName}? Your feedback helps us improve.
            </p>

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Overall Rating */}
              <div className="text-center p-6 bg-gray-50 rounded-xl">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Overall Rating</h3>
                <StarRating
                  rating={overallRating}
                  onRatingChange={setOverallRating}
                  size="lg"
                />
              </div>

              {/* Category Ratings */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Rate by Category</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  {reviewCategories
                    .filter((cat) => cat.enabled)
                    .map((category) => (
                      <div
                        key={category.id}
                        className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
                      >
                        <span className="text-gray-700 font-medium">{category.name}</span>
                        <StarRating
                          rating={categoryRatings[category.id] || 0}
                          onRatingChange={(rating) => handleCategoryRating(category.id, rating)}
                          size="sm"
                        />
                      </div>
                    ))}
                </div>
              </div>

              {/* Written Review */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Your Review</h3>
                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Tell us about your experience. What did you enjoy? What could be improved?"
                  rows={5}
                  maxLength={maxCharacters}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-500 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] resize-none"
                />
                <div className="flex justify-between mt-2">
                  <p className={`text-sm ${reviewText.length < minCharacters ? 'text-amber-600' : 'text-gray-500'}`}>
                    {reviewText.length < minCharacters
                      ? `${minCharacters - reviewText.length} more characters needed`
                      : `${reviewText.length} / ${maxCharacters} characters`}
                  </p>
                </div>
              </div>

              {/* Display Name */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Your Name</h3>
                <div className="space-y-3">
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Name to display with your review"
                    disabled={isAnonymous}
                    className={`w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-500 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] ${
                      isAnonymous ? 'bg-gray-100 opacity-60' : ''
                    }`}
                  />
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                    />
                    <span className="text-sm text-gray-600">Post anonymously</span>
                  </label>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                  <AlertCircle className="h-5 w-5 flex-shrink-0" />
                  <p>{error}</p>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting || overallRating === 0}
                className="w-full flex items-center justify-center gap-2 bg-[#06251c] text-white px-6 py-4 rounded-lg font-medium hover:bg-[#0a3d2e] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-5 w-5" />
                    Submit Review
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
