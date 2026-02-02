/**
 * Stripe Webhook Handler
 * POST /api/webhooks/stripe
 *
 * Handles Stripe webhook events for payment processing:
 * - payment_intent.succeeded: Mark booking as paid
 * - payment_intent.payment_failed: Record payment failure
 * - charge.refunded: Record refund
 *
 * Verifies Stripe webhook signatures in production.
 * Dev bypass available via STRIPE_WEBHOOK_DEV_BYPASS=true (non-production only).
 */

import { NextRequest, NextResponse } from 'next/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import {
  mockBookings,
  createPaymentTransaction,
  updateBookingPayment,
  getBookingByPaymentIntent,
} from '@/lib/data/mock-data';

// Stripe event types we handle
type StripeEventType =
  | 'payment_intent.succeeded'
  | 'payment_intent.payment_failed'
  | 'charge.refunded';

interface StripeEvent {
  id: string;
  type: StripeEventType;
  data: {
    object: {
      id: string;
      amount?: number;
      currency?: string;
      payment_intent?: string;
      metadata?: {
        booking_id?: string;
        organization_id?: string;
      };
      last_payment_error?: {
        message?: string;
      };
    };
  };
  created: number;
}

/**
 * Dev bypass: only allowed when STRIPE_WEBHOOK_DEV_BYPASS=true AND NODE_ENV !== 'production'
 */
const isDevBypass =
  process.env.STRIPE_WEBHOOK_DEV_BYPASS === 'true' &&
  process.env.NODE_ENV !== 'production';

/**
 * Verify Stripe webhook signature.
 * Production: always verifies. Fails closed if secret is missing.
 * Dev: bypasses only with explicit STRIPE_WEBHOOK_DEV_BYPASS=true.
 */
async function verifyStripeSignature(
  request: NextRequest,
  body: string
): Promise<{ valid: boolean; error?: string }> {
  if (isDevBypass) {
    console.warn('[stripe-webhook] Dev bypass active — signature verification skipped');
    return { valid: true };
  }

  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    return { valid: false, error: 'STRIPE_WEBHOOK_SECRET is not configured — webhook rejected' };
  }

  const signature = request.headers.get('stripe-signature');
  if (!signature) {
    return { valid: false, error: 'Missing stripe-signature header' };
  }

  try {
    const stripe = new (await import('stripe')).default(process.env.STRIPE_SECRET_KEY!);
    stripe.webhooks.constructEvent(body, signature, secret);
    return { valid: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid signature';
    return { valid: false, error: message };
  }
}

/**
 * Handle payment_intent.succeeded event
 */
async function handlePaymentSucceeded(event: StripeEvent): Promise<{ success: boolean; message: string; already_processed?: boolean }> {
  const paymentIntent = event.data.object;
  const bookingId = paymentIntent.metadata?.booking_id;
  const organizationId = paymentIntent.metadata?.organization_id;
  const amountInDollars = paymentIntent.amount ? paymentIntent.amount / 100 : 0;

  // Supabase path: idempotency check + DB update
  if (isSupabaseConfigured()) {
    const { createAdminClient } = await import('@/lib/supabase/server');
    const supabase = createAdminClient();

    // Idempotency: check if already processed
    const { data: existing } = await supabase
      .from('bookings')
      .select('id, payment_status')
      .eq('stripe_payment_intent_id', paymentIntent.id)
      .single();

    if (existing?.payment_status === 'paid') {
      return { success: true, message: 'Payment already recorded', already_processed: true };
    }

    // Update booking in DB
    const { error } = await supabase
      .from('bookings')
      .update({
        payment_status: 'paid',
        amount_paid: amountInDollars,
        status: 'confirmed',
      })
      .eq('stripe_payment_intent_id', paymentIntent.id);

    if (error) {
      console.error('[Stripe Webhook] Supabase update failed:', error.message);
      return { success: false, message: 'Failed to update booking in database' };
    }

    console.log(`[Stripe Webhook] Payment succeeded (Supabase) for PI ${paymentIntent.id}`);
    return { success: true, message: `Payment recorded for PI ${paymentIntent.id}` };
  }

  // Mock fallback path
  if (!bookingId) {
    const booking = getBookingByPaymentIntent(paymentIntent.id);
    if (!booking) {
      return { success: false, message: 'Booking not found for payment intent' };
    }
  }

  const booking = mockBookings.find(
    b => b.id === bookingId || b.stripePaymentIntentId === paymentIntent.id
  );

  if (!booking) {
    return { success: false, message: 'Booking not found' };
  }

  updateBookingPayment(booking.id, {
    paymentStatus: 'paid',
    amountPaid: amountInDollars || booking.totalAmount || 0,
  });

  createPaymentTransaction({
    id: `pt-${Date.now()}`,
    organizationId: organizationId || booking.organizationId,
    bookingId: booking.id,
    amount: amountInDollars || booking.totalAmount || 0,
    currency: paymentIntent.currency || 'usd',
    type: 'charge',
    status: 'succeeded',
    stripePaymentIntentId: paymentIntent.id,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  console.log(`[Stripe Webhook] Payment succeeded for booking ${booking.id}`);
  return { success: true, message: `Payment recorded for booking ${booking.confirmationNumber}` };
}

/**
 * Handle payment_intent.payment_failed event
 */
async function handlePaymentFailed(event: StripeEvent): Promise<{ success: boolean; message: string }> {
  const paymentIntent = event.data.object;
  const bookingId = paymentIntent.metadata?.booking_id;
  const organizationId = paymentIntent.metadata?.organization_id;
  const errorMessage = paymentIntent.last_payment_error?.message || 'Payment failed';

  // Supabase path: log failure but don't change booking status
  if (isSupabaseConfigured()) {
    console.log(`[Stripe Webhook] Payment failed (Supabase) for PI ${paymentIntent.id}: ${errorMessage}`);
    return { success: true, message: `Payment failure recorded for PI ${paymentIntent.id}` };
  }

  // Mock fallback path
  const booking = mockBookings.find(
    b => b.id === bookingId || b.stripePaymentIntentId === paymentIntent.id
  );

  if (!booking) {
    return { success: false, message: 'Booking not found' };
  }

  createPaymentTransaction({
    id: `pt-${Date.now()}`,
    organizationId: organizationId || booking.organizationId,
    bookingId: booking.id,
    amount: paymentIntent.amount ? paymentIntent.amount / 100 : 0,
    currency: paymentIntent.currency || 'usd',
    type: 'charge',
    status: 'failed',
    stripePaymentIntentId: paymentIntent.id,
    errorMessage,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  console.log(`[Stripe Webhook] Payment failed for booking ${booking.id}: ${errorMessage}`);
  triggerAdminNotification(booking.id, 'payment_failed', errorMessage);

  return { success: true, message: `Payment failure recorded for booking ${booking.confirmationNumber}` };
}

/**
 * Handle charge.refunded event
 */
async function handleChargeRefunded(event: StripeEvent): Promise<{ success: boolean; message: string }> {
  const charge = event.data.object;
  const paymentIntentId = charge.payment_intent;

  if (!paymentIntentId) {
    return { success: false, message: 'No payment intent ID on charge' };
  }

  // Supabase path
  if (isSupabaseConfigured()) {
    const { createAdminClient } = await import('@/lib/supabase/server');
    const supabase = createAdminClient();

    const { error } = await supabase
      .from('bookings')
      .update({
        payment_status: 'refunded',
        amount_paid: 0,
      })
      .eq('stripe_payment_intent_id', paymentIntentId);

    if (error) {
      console.error('[Stripe Webhook] Supabase refund update failed:', error.message);
      return { success: false, message: 'Failed to update refund in database' };
    }

    console.log(`[Stripe Webhook] Refund recorded (Supabase) for PI ${paymentIntentId}`);
    return { success: true, message: `Refund recorded for PI ${paymentIntentId}` };
  }

  // Mock fallback path
  const booking = mockBookings.find(b => b.stripePaymentIntentId === paymentIntentId);

  if (!booking) {
    return { success: false, message: 'Booking not found for charge' };
  }

  updateBookingPayment(booking.id, {
    paymentStatus: 'refunded',
    amountPaid: 0,
  });

  createPaymentTransaction({
    id: `pt-${Date.now()}`,
    organizationId: booking.organizationId,
    bookingId: booking.id,
    amount: charge.amount ? charge.amount / 100 : booking.totalAmount || 0,
    currency: charge.currency || 'usd',
    type: 'refund',
    status: 'succeeded',
    stripeChargeId: charge.id,
    stripePaymentIntentId: paymentIntentId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  console.log(`[Stripe Webhook] Refund recorded for booking ${booking.id}`);
  return { success: true, message: `Refund recorded for booking ${booking.confirmationNumber}` };
}

/**
 * Trigger admin notification (placeholder)
 */
function triggerAdminNotification(bookingId: string, type: string, message: string) {
  // In production, this would:
  // 1. Send email to admin
  // 2. Create in-app notification
  // 3. Maybe send Slack/Discord notification
  console.log(`[Admin Notification] ${type} for booking ${bookingId}: ${message}`);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();

    // Verify webhook signature
    const verification = await verifyStripeSignature(request, body);
    if (!verification.valid) {
      return NextResponse.json(
        { error: verification.error },
        { status: 401 }
      );
    }

    // Parse the event
    let event: StripeEvent;
    try {
      event = JSON.parse(body) as StripeEvent;
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON payload' },
        { status: 400 }
      );
    }

    // Handle the event based on type
    let result: { success: boolean; message: string };

    switch (event.type) {
      case 'payment_intent.succeeded':
        result = await handlePaymentSucceeded(event);
        break;

      case 'payment_intent.payment_failed':
        result = await handlePaymentFailed(event);
        break;

      case 'charge.refunded':
        result = await handleChargeRefunded(event);
        break;

      default:
        // Acknowledge receipt of unhandled events
        console.log(`[Stripe Webhook] Unhandled event type: ${event.type}`);
        return NextResponse.json({ received: true, message: 'Event type not handled' });
    }

    if (!result.success) {
      // Log the error but return 200 to prevent Stripe retries
      console.error(`[Stripe Webhook] Error: ${result.message}`);
    }

    return NextResponse.json({ received: true, ...result });
  } catch (error) {
    console.error('[Stripe Webhook] Error processing webhook:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Note: Handler functions (handlePaymentSucceeded, handlePaymentFailed, handleChargeRefunded)
// are internal to this module. For testing, use integration tests against the POST endpoint.
