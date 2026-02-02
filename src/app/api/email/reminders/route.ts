/**
 * Reminder Email API Route
 * POST /api/email/reminders - Schedule a reminder email
 * POST /api/email/reminders?action=process - Process due reminders
 * POST /api/email/reminders?action=send - Send a reminder immediately
 * GET /api/email/reminders - Get all scheduled reminders
 * DELETE /api/email/reminders - Clear all reminders
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  scheduleReminder,
  sendReminderEmail,
  processDueReminders,
  getScheduledReminders,
  getSentReminders,
  clearAllReminders,
  type ReminderEmailData,
} from '@/lib/email';
import { getOrganizationBySlug } from '@/lib/data/mock-organizations';

export async function GET() {
  try {
    const scheduled = getScheduledReminders();
    const sent = getSentReminders();

    return NextResponse.json({
      data: {
        scheduled,
        sent,
        scheduledCount: scheduled.length,
        sentCount: sent.length,
      },
    });
  } catch (error) {
    console.error('Error getting reminders:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const action = request.nextUrl.searchParams.get('action');
    const body = await request.json();

    // Process due reminders (cron job simulation)
    if (action === 'process') {
      const processed = processDueReminders();
      return NextResponse.json({
        data: {
          processed,
          count: processed.length,
          message: `Processed ${processed.length} due reminders`,
        },
      });
    }

    // Send a reminder immediately
    if (action === 'send') {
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
        organizationSlug = 'demo-campground',
      } = body;

      const org = getOrganizationBySlug(organizationSlug);
      if (!org) {
        return NextResponse.json(
          { error: `Organization not found: ${organizationSlug}` },
          { status: 404 }
        );
      }

      const bookingData: ReminderEmailData = {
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
        organizationSlug,
      };

      const baseUrl = `${request.headers.get('x-forwarded-proto') || 'http'}://${request.headers.get('host')}`;
      const result = await sendReminderEmail(bookingData, org.config, baseUrl);

      if (result.success) {
        return NextResponse.json({
          data: {
            success: true,
            messageId: result.messageId,
            reminderContent: result.reminderContent,
            booking: bookingData,
          },
        });
      } else {
        return NextResponse.json(
          { error: result.error || 'Failed to send reminder' },
          { status: result.error === 'Reminder already sent for this booking' ? 409 : 500 }
        );
      }
    }

    // Schedule a reminder
    const {
      confirmationNumber,
      guestFirstName,
      guestLastName,
      guestEmail,
      checkInDate,
      checkOutDate,
      resourceType,
      resourceName,
      adults = 2,
      children = 0,
      organizationSlug = 'demo-campground',
      daysBefore = 2,
    } = body;

    if (!confirmationNumber || !guestEmail || !checkInDate) {
      return NextResponse.json(
        { error: 'Missing required fields: confirmationNumber, guestEmail, checkInDate' },
        { status: 400 }
      );
    }

    const bookingData: ReminderEmailData = {
      confirmationNumber,
      guestFirstName: guestFirstName || 'Guest',
      guestLastName: guestLastName || '',
      guestEmail,
      checkInDate,
      checkOutDate: checkOutDate || checkInDate,
      resourceType: resourceType || 'Site',
      resourceName: resourceName || null,
      adults,
      children,
      organizationSlug,
    };

    const scheduled = scheduleReminder(bookingData, daysBefore);

    if (scheduled) {
      return NextResponse.json({
        data: {
          success: true,
          reminder: scheduled,
          message: `Reminder scheduled for ${scheduled.scheduledFor.toISOString()}`,
        },
      });
    } else {
      return NextResponse.json({
        data: {
          success: false,
          message: 'Could not schedule reminder - check-in may be too soon',
        },
      });
    }
  } catch (error) {
    console.error('Error processing reminder request:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    clearAllReminders();
    return NextResponse.json({
      data: {
        success: true,
        message: 'All reminders cleared',
      },
    });
  } catch (error) {
    console.error('Error clearing reminders:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
