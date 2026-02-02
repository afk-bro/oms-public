/**
 * Pricing API Route
 * POST /api/pricing - Calculate pricing for a booking
 */

import { NextRequest, NextResponse } from 'next/server';
import { calculatePricing } from '@/lib/engines/pricing';
import type { PricingCalculationInput } from '@/types/engines';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate required fields
    const { organization_id, resource_id, start_at, end_at, guest_count_adults } = body as PricingCalculationInput;

    if (!organization_id || !resource_id || !start_at || !end_at || guest_count_adults === undefined) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Missing required fields: organization_id, resource_id, start_at, end_at, guest_count_adults' } },
        { status: 400 }
      );
    }

    // Validate date formats
    if (isNaN(Date.parse(start_at)) || isNaN(Date.parse(end_at))) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Invalid date format. Use ISO 8601 format.' } },
        { status: 400 }
      );
    }

    // Check that end is after start
    if (new Date(end_at) <= new Date(start_at)) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'end_at must be after start_at' } },
        { status: 400 }
      );
    }

    // Calculate pricing
    const result = calculatePricing(body as PricingCalculationInput);

    return NextResponse.json({ data: result });
  } catch (error) {
    console.error('Pricing calculation error:', error);
    return NextResponse.json(
      { error: { code: 'SERVER_ERROR', message: 'Internal server error' } },
      { status: 500 }
    );
  }
}
