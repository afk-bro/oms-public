/**
 * Email Test API Route
 * POST /api/email/test - Send a test confirmation email
 * GET /api/email/test - Get all sent emails (for testing/demo)
 *
 * This is a demo/test endpoint for verifying email functionality.
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  sendConfirmationEmail,
  getSentEmails,
  clearSentEmails,
  type BookingEmailData,
} from '@/lib/email';
import { getOrganizationBySlug } from '@/lib/data/mock-organizations';

export async function GET() {
  try {
    const emails = getSentEmails();

    return NextResponse.json({
      data: {
        emails,
        count: emails.length,
      },
    });
  } catch (error) {
    console.error('Error getting sent emails:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      confirmationNumber = 'BK-TEST-001',
      guestFirstName = 'Test',
      guestLastName = 'User',
      guestEmail = 'test@example.com',
      checkInDate = '2026-02-01',
      checkOutDate = '2026-02-05',
      resourceType = 'Tent Campsite',
      resourceName = 'Site A1',
      adults = 2,
      children = 0,
      totalAmount = 150,
      organizationSlug = 'demo-campground',
      clearPrevious = false,
    } = body;

    // Get organization config
    const org = getOrganizationBySlug(organizationSlug);
    if (!org) {
      return NextResponse.json(
        { error: `Organization not found: ${organizationSlug}` },
        { status: 404 }
      );
    }

    // Clear previous emails if requested
    if (clearPrevious) {
      clearSentEmails();
    }

    // Build booking email data
    const bookingData: BookingEmailData = {
      confirmationNumber,
      guestFirstName,
      guestLastName,
      guestEmail,
      checkInDate,
      checkOutDate,
      resourceType,
      resourceName,
      adults,
      children,
      totalAmount,
      organizationSlug,
    };

    // Get base URL from request
    const baseUrl = `${request.headers.get('x-forwarded-proto') || 'http'}://${request.headers.get('host')}`;

    // Send confirmation email
    const result = await sendConfirmationEmail(bookingData, org.config, baseUrl);

    if (result.success) {
      return NextResponse.json({
        data: {
          success: true,
          messageId: result.messageId,
          emailContent: result.emailContent,
          booking: bookingData,
          links: {
            guestPortal: result.emailContent?.guestPortalLink,
            googleCalendar: result.emailContent?.googleCalendarLink,
          },
        },
      });
    } else {
      return NextResponse.json(
        { error: result.error || 'Failed to send email' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Error sending test email:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    clearSentEmails();
    return NextResponse.json({
      data: {
        success: true,
        message: 'All sent emails cleared',
      },
    });
  } catch (error) {
    console.error('Error clearing sent emails:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
