/**
 * Rate Limiting Utility
 * Implements sliding window rate limiting for API endpoints
 * Uses in-memory store for demo (would use Redis/Upstash in production)
 */

import { NextRequest, NextResponse } from 'next/server';
import { rateLimitedError } from './errors';

// Rate limit configurations by endpoint type
export const RateLimitConfig = {
  // Public endpoints
  PUBLIC_AVAILABILITY: { limit: 30, windowMs: 60 * 1000 },  // 30 req/min
  PUBLIC_PAYMENT_INTENT: { limit: 5, windowMs: 60 * 1000 }, // 5 req/min
  PUBLIC_BOOKINGS: { limit: 10, windowMs: 60 * 1000 },      // 10 req/min

  // Admin endpoints
  ADMIN: { limit: 100, windowMs: 60 * 1000 },               // 100 req/min

  // Test endpoint (for demonstration)
  TEST: { limit: 3, windowMs: 60 * 1000 },                   // 3 req/min
} as const;

export type RateLimitType = keyof typeof RateLimitConfig;

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

// In-memory rate limit store
// Key: `${clientId}:${limitType}`
const rateLimitStore = new Map<string, RateLimitEntry>();

// Clean up expired entries periodically (every 5 minutes)
let cleanupInterval: NodeJS.Timeout | null = null;

function startCleanup() {
  if (cleanupInterval) return;
  cleanupInterval = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of rateLimitStore.entries()) {
      if (now > entry.resetTime) {
        rateLimitStore.delete(key);
      }
    }
  }, 5 * 60 * 1000);
}

// Start cleanup on module load
if (typeof window === 'undefined') {
  startCleanup();
}

/**
 * Get client identifier from request
 */
function getClientId(request: NextRequest): string {
  // Try to get real IP from headers (in order of preference)
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    // x-forwarded-for can be comma-separated list
    return forwarded.split(',')[0]?.trim() ?? 'unknown';
  }

  const realIp = request.headers.get('x-real-ip');
  if (realIp) {
    return realIp;
  }

  // For authenticated requests, try to use user ID from auth cookie
  const authCookie = request.cookies.get('oms_auth');
  if (authCookie) {
    try {
      const session = JSON.parse(authCookie.value);
      if (session.user?.email) {
        return `user:${session.user.email}`;
      }
    } catch {
      // Ignore parse errors
    }
  }

  // Fallback to a default (should not happen in production)
  return 'unknown-client';
}

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetTime: number;
  retryAfterSeconds?: number;
}

/**
 * Check if request is within rate limit
 */
export function checkRateLimit(
  clientId: string,
  limitType: RateLimitType
): RateLimitResult {
  const config = RateLimitConfig[limitType];
  const key = `${clientId}:${limitType}`;
  const now = Date.now();

  const existing = rateLimitStore.get(key);

  if (!existing || now > existing.resetTime) {
    // Start new window
    const resetTime = now + config.windowMs;
    rateLimitStore.set(key, { count: 1, resetTime });
    return {
      allowed: true,
      remaining: config.limit - 1,
      resetTime,
    };
  }

  if (existing.count >= config.limit) {
    // Rate limit exceeded
    const retryAfterSeconds = Math.ceil((existing.resetTime - now) / 1000);
    return {
      allowed: false,
      remaining: 0,
      resetTime: existing.resetTime,
      retryAfterSeconds,
    };
  }

  // Increment counter
  existing.count++;
  return {
    allowed: true,
    remaining: config.limit - existing.count,
    resetTime: existing.resetTime,
  };
}

/**
 * Create rate-limited response with proper headers
 */
export function createRateLimitedResponse(
  retryAfterSeconds: number,
  limitType: RateLimitType
): NextResponse {
  const config = RateLimitConfig[limitType];
  return rateLimitedError(
    retryAfterSeconds,
    `Rate limit exceeded. Maximum ${config.limit} requests per minute allowed.`
  );
}

/**
 * Add rate limit headers to a successful response
 */
export function addRateLimitHeaders(
  response: NextResponse,
  result: RateLimitResult,
  limitType: RateLimitType
): NextResponse {
  const config = RateLimitConfig[limitType];
  response.headers.set('X-RateLimit-Limit', String(config.limit));
  response.headers.set('X-RateLimit-Remaining', String(result.remaining));
  response.headers.set('X-RateLimit-Reset', String(Math.floor(result.resetTime / 1000)));
  return response;
}

/**
 * Rate limit middleware for API routes
 * Usage: const rateLimitResult = await rateLimit(request, 'PUBLIC_AVAILABILITY');
 *        if (rateLimitResult) return rateLimitResult; // Rate limited
 */
export function rateLimit(
  request: NextRequest,
  limitType: RateLimitType
): NextResponse | null {
  const clientId = getClientId(request);
  const result = checkRateLimit(clientId, limitType);

  if (!result.allowed) {
    return createRateLimitedResponse(result.retryAfterSeconds!, limitType);
  }

  return null;
}

/**
 * Higher-order function to wrap an API handler with rate limiting
 */
export function withRateLimit<T extends NextRequest>(
  handler: (request: T) => Promise<NextResponse>,
  limitType: RateLimitType
): (request: T) => Promise<NextResponse> {
  return async (request: T): Promise<NextResponse> => {
    const clientId = getClientId(request);
    const result = checkRateLimit(clientId, limitType);

    if (!result.allowed) {
      return createRateLimitedResponse(result.retryAfterSeconds!, limitType);
    }

    // Call the actual handler
    const response = await handler(request);

    // Add rate limit headers to successful responses
    return addRateLimitHeaders(response, result, limitType);
  };
}

/**
 * Reset rate limit for a specific client (useful for testing)
 */
export function resetRateLimit(clientId: string, limitType: RateLimitType): void {
  const key = `${clientId}:${limitType}`;
  rateLimitStore.delete(key);
}

/**
 * Get current rate limit status (useful for debugging/testing)
 */
export function getRateLimitStatus(
  clientId: string,
  limitType: RateLimitType
): { count: number; remaining: number; resetIn: number } | null {
  const config = RateLimitConfig[limitType];
  const key = `${clientId}:${limitType}`;
  const existing = rateLimitStore.get(key);

  if (!existing || Date.now() > existing.resetTime) {
    return null;
  }

  return {
    count: existing.count,
    remaining: config.limit - existing.count,
    resetIn: Math.ceil((existing.resetTime - Date.now()) / 1000),
  };
}
