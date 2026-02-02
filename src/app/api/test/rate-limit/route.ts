/**
 * Test Rate Limit API Route
 * GET /api/test/rate-limit - Test endpoint with low rate limit for demonstration
 *
 * This endpoint has a rate limit of 3 requests per minute to easily demonstrate
 * the 429 response with Retry-After header.
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  checkRateLimit,
  addRateLimitHeaders,
  createRateLimitedResponse,
  RateLimitConfig,
} from '@/lib/api/rate-limit';

export async function GET(request: NextRequest) {
  // Get client identifier (IP or forwarded IP)
  const clientId = request.headers.get('x-forwarded-for') ||
                   request.headers.get('x-real-ip') ||
                   'test-client';

  const rateLimitResult = checkRateLimit(clientId, 'TEST');

  if (!rateLimitResult.allowed) {
    return createRateLimitedResponse(rateLimitResult.retryAfterSeconds!, 'TEST');
  }

  const config = RateLimitConfig.TEST;
  const response = NextResponse.json({
    success: true,
    message: `Request successful. ${rateLimitResult.remaining} requests remaining in current window.`,
    rate_limit: {
      limit: config.limit,
      remaining: rateLimitResult.remaining,
      window: '1 minute'
    }
  });

  return addRateLimitHeaders(response, rateLimitResult, 'TEST');
}
