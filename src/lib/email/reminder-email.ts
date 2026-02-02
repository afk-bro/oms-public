/**
 * Reminder Email Service
 *
 * Schedules and sends booking reminder emails based on organization settings.
 * Default is to send reminders 2 days before check-in.
 *
 * Features:
 * - Configurable reminder days before check-in
 * - Tracks sent reminders to avoid duplicates
 * - Includes check-in instructions
 */

import { OrganizationConfig } from '@/lib/data/mock-organizations';

export interface ReminderEmailData {
  confirmationNumber: string;
  guestFirstName: string;
  guestLastName: string;
  guestEmail: string;
  checkInDate: string;
  checkOutDate: string;
  resourceType: string;
  resourceName: string | null;
  adults: number;
  children: number;
  organizationSlug: string;
}

export interface ScheduledReminder {
  id: string;
  bookingConfirmationNumber: string;
  guestEmail: string;
  scheduledFor: Date;
  sentAt: Date | null;
  status: 'scheduled' | 'sent' | 'cancelled';
}

export interface ReminderResult {
  success: boolean;
  messageId?: string;
  error?: string;
  reminderContent?: {
    subject: string;
    htmlBody: string;
    textBody: string;
    guestPortalLink: string;
  };
}

// Storage for scheduled and sent reminders
export const scheduledReminders: ScheduledReminder[] = [];
export const sentReminders: ReminderResult[] = [];

/**
 * Calculate the date when reminder should be sent
 */
function calculateReminderDate(checkInDate: string, daysBefore: number): Date {
  const checkIn = new Date(checkInDate + 'T00:00:00');
  const reminderDate = new Date(checkIn);
  reminderDate.setDate(reminderDate.getDate() - daysBefore);
  return reminderDate;
}

/**
 * Format date for email display
 */
function formatDateForEmail(dateString: string): string {
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Generate guest portal URL
 */
function generateGuestPortalUrl(booking: ReminderEmailData, baseUrl: string): string {
  return `${baseUrl}/org/${booking.organizationSlug}/booking/${booking.confirmationNumber}`;
}

/**
 * Check if reminder was already sent for this booking
 */
export function wasReminderSent(confirmationNumber: string): boolean {
  return scheduledReminders.some(
    r => r.bookingConfirmationNumber === confirmationNumber && r.status === 'sent'
  );
}

/**
 * Schedule a reminder email
 */
export function scheduleReminder(
  booking: ReminderEmailData,
  daysBefore: number = 2
): ScheduledReminder | null {
  // Check if already scheduled
  const existing = scheduledReminders.find(
    r => r.bookingConfirmationNumber === booking.confirmationNumber
  );
  if (existing) {
    return existing;
  }

  const reminderDate = calculateReminderDate(booking.checkInDate, daysBefore);
  const now = new Date();

  // Don't schedule if check-in has passed or reminder date is in the past
  if (reminderDate < now) {
    console.log(`[Reminder] Not scheduling - reminder date ${reminderDate.toISOString()} is in the past`);
    return null;
  }

  const reminder: ScheduledReminder = {
    id: `rem-${Date.now()}-${Math.random().toString(36).substring(7)}`,
    bookingConfirmationNumber: booking.confirmationNumber,
    guestEmail: booking.guestEmail,
    scheduledFor: reminderDate,
    sentAt: null,
    status: 'scheduled',
  };

  scheduledReminders.push(reminder);
  console.log(`[Reminder] Scheduled reminder for ${booking.confirmationNumber} on ${reminderDate.toISOString()}`);

  return reminder;
}

/**
 * Generate HTML reminder email
 */
function generateHtmlBody(
  booking: ReminderEmailData,
  config: OrganizationConfig,
  guestPortalLink: string
): string {
  const daysUntilCheckIn = Math.ceil(
    (new Date(booking.checkInDate + 'T00:00:00').getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reminder: Your Stay is Coming Up - ${config.name}</title>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f5f5f5;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
    <!-- Header -->
    <tr>
      <td style="background-color: ${config.primaryColor}; padding: 30px; text-align: center;">
        <h1 style="color: #ffffff; margin: 0; font-size: 24px;">${config.name}</h1>
      </td>
    </tr>

    <!-- Reminder Banner -->
    <tr>
      <td style="padding: 30px; text-align: center; background-color: #fef3c7;">
        <div style="font-size: 40px; margin-bottom: 10px;">🏕️</div>
        <h2 style="margin: 0 0 10px; color: #92400e; font-size: 22px;">Your Stay is Almost Here!</h2>
        <p style="margin: 0; color: #b45309; font-size: 16px; font-weight: bold;">
          ${daysUntilCheckIn} day${daysUntilCheckIn !== 1 ? 's' : ''} until ${config.labels.checkInLabel.toLowerCase()}
        </p>
      </td>
    </tr>

    <!-- Confirmation Number -->
    <tr>
      <td style="padding: 20px 30px; text-align: center; border-bottom: 1px solid #e5e7eb;">
        <p style="margin: 0 0 5px; color: #6b7280; font-size: 12px; text-transform: uppercase;">Confirmation Number</p>
        <p style="margin: 0; color: ${config.primaryColor}; font-size: 24px; font-weight: bold; font-family: monospace; letter-spacing: 2px;">
          ${booking.confirmationNumber}
        </p>
      </td>
    </tr>

    <!-- Booking Details -->
    <tr>
      <td style="padding: 30px;">
        <h3 style="margin: 0 0 20px; color: #1f2937; font-size: 16px;">Reservation Details</h3>

        <table width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6;">
              <span style="color: #6b7280; font-size: 14px;">📍 Location</span><br>
              <span style="color: #1f2937; font-size: 15px; font-weight: 500;">${booking.resourceName || 'Any Available'} - ${booking.resourceType}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6;">
              <span style="color: #6b7280; font-size: 14px;">📅 ${config.labels.checkInLabel}</span><br>
              <span style="color: #1f2937; font-size: 15px; font-weight: 500;">${formatDateForEmail(booking.checkInDate)}</span><br>
              <span style="color: #6b7280; font-size: 13px;">After ${config.checkInTime}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6;">
              <span style="color: #6b7280; font-size: 14px;">📅 ${config.labels.checkOutLabel}</span><br>
              <span style="color: #1f2937; font-size: 15px; font-weight: 500;">${formatDateForEmail(booking.checkOutDate)}</span><br>
              <span style="color: #6b7280; font-size: 13px;">By ${config.checkOutTime}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 10px 0;">
              <span style="color: #6b7280; font-size: 14px;">👥 Guests</span><br>
              <span style="color: #1f2937; font-size: 15px; font-weight: 500;">
                ${booking.adults} adult${booking.adults !== 1 ? 's' : ''}${booking.children > 0 ? `, ${booking.children} child${booking.children !== 1 ? 'ren' : ''}` : ''}
              </span>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Check-in Instructions -->
    <tr>
      <td style="padding: 0 30px 30px;">
        <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 20px;">
          <h4 style="margin: 0 0 10px; color: #166534; font-size: 14px;">✓ ${config.labels.checkInLabel} Instructions</h4>
          <ul style="margin: 0; padding-left: 20px; color: #15803d; font-size: 14px; line-height: 1.6;">
            <li>${config.labels.checkInLabel} time is after ${config.checkInTime}</li>
            <li>Please check in at the main office upon arrival</li>
            <li>Have your confirmation number ready: <strong>${booking.confirmationNumber}</strong></li>
            <li>Photo ID required for all guests</li>
          </ul>
        </div>
      </td>
    </tr>

    <!-- View Booking Button -->
    <tr>
      <td style="padding: 0 30px 30px;">
        <a href="${guestPortalLink}" style="display: block; background-color: ${config.primaryColor}; color: #ffffff; text-decoration: none; padding: 15px 30px; text-align: center; border-radius: 8px; font-weight: 600; font-size: 16px;">
          View Your Booking
        </a>
      </td>
    </tr>

    <!-- Contact Info -->
    <tr>
      <td style="padding: 30px; border-top: 1px solid #e5e7eb;">
        <p style="margin: 0 0 10px; color: #374151; font-size: 14px; font-weight: 600;">Questions? We're here to help!</p>
        <p style="margin: 0; color: #6b7280; font-size: 14px;">
          Contact us at <a href="mailto:${config.email}" style="color: ${config.primaryColor};">${config.email}</a>
          ${config.phone ? ` or <a href="tel:${config.phone}" style="color: ${config.primaryColor};">${config.phone}</a>` : ''}
        </p>
      </td>
    </tr>

    <!-- Footer -->
    <tr>
      <td style="padding: 20px 30px; background-color: #f9fafb; border-top: 1px solid #e5e7eb; text-align: center;">
        <p style="margin: 0; color: #9ca3af; font-size: 12px;">
          ${config.name}<br>
          This reminder was sent to ${booking.guestEmail}
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Generate plain text reminder email
 */
function generateTextBody(
  booking: ReminderEmailData,
  config: OrganizationConfig,
  guestPortalLink: string
): string {
  const daysUntilCheckIn = Math.ceil(
    (new Date(booking.checkInDate + 'T00:00:00').getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );

  return `
YOUR STAY IS ALMOST HERE - ${config.name}
==========================================

Hi ${booking.guestFirstName}!

Your reservation is coming up in ${daysUntilCheckIn} day${daysUntilCheckIn !== 1 ? 's' : ''}!

CONFIRMATION NUMBER: ${booking.confirmationNumber}

RESERVATION DETAILS
-------------------
Location: ${booking.resourceName || 'Any Available'} - ${booking.resourceType}
${config.labels.checkInLabel}: ${formatDateForEmail(booking.checkInDate)} (After ${config.checkInTime})
${config.labels.checkOutLabel}: ${formatDateForEmail(booking.checkOutDate)} (By ${config.checkOutTime})
Guests: ${booking.adults} adult${booking.adults !== 1 ? 's' : ''}${booking.children > 0 ? `, ${booking.children} child${booking.children !== 1 ? 'ren' : ''}` : ''}

${config.labels.checkInLabel.toUpperCase()} INSTRUCTIONS
--------------------------
- ${config.labels.checkInLabel} time is after ${config.checkInTime}
- Please check in at the main office upon arrival
- Have your confirmation number ready: ${booking.confirmationNumber}
- Photo ID required for all guests

VIEW YOUR BOOKING
-----------------
${guestPortalLink}

QUESTIONS?
----------
Email: ${config.email}
${config.phone ? `Phone: ${config.phone}` : ''}

---
${config.name}
This reminder was sent to ${booking.guestEmail}
`.trim();
}

/**
 * Send reminder email
 */
export async function sendReminderEmail(
  booking: ReminderEmailData,
  config: OrganizationConfig,
  baseUrl: string = 'http://localhost:3000'
): Promise<ReminderResult> {
  try {
    // Check if reminder was already sent
    if (wasReminderSent(booking.confirmationNumber)) {
      console.log(`[Reminder] Already sent for ${booking.confirmationNumber}, skipping`);
      return {
        success: false,
        error: 'Reminder already sent for this booking',
      };
    }

    const guestPortalLink = generateGuestPortalUrl(booking, baseUrl);
    const subject = `Reminder: Your Stay at ${config.name} is Coming Up! (${booking.confirmationNumber})`;
    const htmlBody = generateHtmlBody(booking, config, guestPortalLink);
    const textBody = generateTextBody(booking, config, guestPortalLink);

    // In production, this would send via email service
    const result: ReminderResult = {
      success: true,
      messageId: `rem-msg-${Date.now()}-${Math.random().toString(36).substring(7)}`,
      reminderContent: {
        subject,
        htmlBody,
        textBody,
        guestPortalLink,
      },
    };

    // Mark reminder as sent
    const scheduledReminder = scheduledReminders.find(
      r => r.bookingConfirmationNumber === booking.confirmationNumber
    );
    if (scheduledReminder) {
      scheduledReminder.status = 'sent';
      scheduledReminder.sentAt = new Date();
    }

    // Store sent reminder
    sentReminders.push(result);

    console.log(`[Reminder] Email sent to ${booking.guestEmail} for booking ${booking.confirmationNumber}`);

    return result;
  } catch (error) {
    console.error('[Reminder] Error sending reminder email:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Process due reminders (called by cron job or scheduler)
 * Returns list of bookings that received reminders
 */
export function processDueReminders(): string[] {
  const now = new Date();
  const sentConfirmationNumbers: string[] = [];

  for (const reminder of scheduledReminders) {
    if (reminder.status === 'scheduled' && reminder.scheduledFor <= now) {
      // Mark as sent (in production, this would trigger the actual email send)
      reminder.status = 'sent';
      reminder.sentAt = now;
      sentConfirmationNumbers.push(reminder.bookingConfirmationNumber);
      console.log(`[Reminder] Processed due reminder for ${reminder.bookingConfirmationNumber}`);
    }
  }

  return sentConfirmationNumbers;
}

/**
 * Get scheduled reminders for testing/debugging
 */
export function getScheduledReminders(): ScheduledReminder[] {
  return [...scheduledReminders];
}

/**
 * Get sent reminder results for testing
 */
export function getSentReminders(): ReminderResult[] {
  return [...sentReminders];
}

/**
 * Clear all reminders (for testing)
 */
export function clearAllReminders(): void {
  scheduledReminders.length = 0;
  sentReminders.length = 0;
}

/**
 * Cancel a scheduled reminder
 */
export function cancelReminder(confirmationNumber: string): boolean {
  const reminder = scheduledReminders.find(
    r => r.bookingConfirmationNumber === confirmationNumber && r.status === 'scheduled'
  );
  if (reminder) {
    reminder.status = 'cancelled';
    return true;
  }
  return false;
}
