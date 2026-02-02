/**
 * Confirmation Email Service
 *
 * Generates and sends booking confirmation emails with:
 * - Guest portal link for managing booking
 * - Google Calendar link
 * - ICS file attachment link
 * - Booking details summary
 */

import { OrganizationConfig } from '@/lib/data/mock-organizations';

export interface BookingEmailData {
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
  totalAmount: number;
  organizationSlug: string;
}

export interface EmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
  emailContent?: {
    subject: string;
    htmlBody: string;
    textBody: string;
    guestPortalLink: string;
    googleCalendarLink: string;
  };
}

// Sent emails storage for testing/demo
export const sentEmails: EmailResult[] = [];

/**
 * Generate Google Calendar URL for booking
 */
function generateGoogleCalendarUrl(
  booking: BookingEmailData,
  config: OrganizationConfig
): string {
  const title = encodeURIComponent(`Reservation at ${config.name}`);
  const details = encodeURIComponent(
    `Confirmation #: ${booking.confirmationNumber}\n${booking.resourceType} - ${booking.resourceName || 'Any Available'}\n${booking.adults} adult${booking.adults !== 1 ? 's' : ''}${booking.children > 0 ? `, ${booking.children} child${booking.children !== 1 ? 'ren' : ''}` : ''}`
  );
  const location = encodeURIComponent(config.name);
  const startDate = booking.checkInDate.replace(/-/g, '');
  const endDate = booking.checkOutDate.replace(/-/g, '');

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&location=${location}&dates=${startDate}/${endDate}`;
}

/**
 * Generate guest portal URL for managing booking
 */
function generateGuestPortalUrl(
  booking: BookingEmailData,
  baseUrl: string
): string {
  return `${baseUrl}/org/${booking.organizationSlug}/booking/${booking.confirmationNumber}`;
}

/**
 * Generate ICS download URL
 */
function generateIcsUrl(
  booking: BookingEmailData,
  baseUrl: string
): string {
  return `${baseUrl}/api/bookings/ics/${booking.confirmationNumber}`;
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
 * Calculate number of nights
 */
function calculateNights(checkIn: string, checkOut: string): number {
  const start = new Date(checkIn + 'T00:00:00');
  const end = new Date(checkOut + 'T00:00:00');
  return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
}

/**
 * Generate HTML email body
 */
function generateHtmlBody(
  booking: BookingEmailData,
  config: OrganizationConfig,
  links: {
    guestPortal: string;
    googleCalendar: string;
    icsDownload: string;
  }
): string {
  const nights = calculateNights(booking.checkInDate, booking.checkOutDate);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Booking Confirmation - ${config.name}</title>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f5f5f5;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
    <!-- Header -->
    <tr>
      <td style="background-color: ${config.primaryColor}; padding: 30px; text-align: center;">
        <h1 style="color: #ffffff; margin: 0; font-size: 24px;">${config.name}</h1>
      </td>
    </tr>

    <!-- Confirmation Banner -->
    <tr>
      <td style="padding: 30px; text-align: center; background-color: #f0fdf4;">
        <div style="width: 60px; height: 60px; background-color: #22c55e; border-radius: 50%; margin: 0 auto 15px; display: flex; align-items: center; justify-content: center;">
          <span style="color: white; font-size: 30px;">✓</span>
        </div>
        <h2 style="margin: 0 0 10px; color: #166534; font-size: 22px;">Booking Confirmed!</h2>
        <p style="margin: 0; color: #16a34a; font-size: 14px;">Thank you, ${booking.guestFirstName}! Your reservation is confirmed.</p>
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
            <td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6;">
              <span style="color: #6b7280; font-size: 14px;">🌙 Duration</span><br>
              <span style="color: #1f2937; font-size: 15px; font-weight: 500;">${nights} night${nights !== 1 ? 's' : ''}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6;">
              <span style="color: #6b7280; font-size: 14px;">👥 Guests</span><br>
              <span style="color: #1f2937; font-size: 15px; font-weight: 500;">
                ${booking.adults} adult${booking.adults !== 1 ? 's' : ''}${booking.children > 0 ? `, ${booking.children} child${booking.children !== 1 ? 'ren' : ''}` : ''}
              </span>
            </td>
          </tr>
          <tr>
            <td style="padding: 10px 0;">
              <span style="color: #6b7280; font-size: 14px;">💳 Total Paid</span><br>
              <span style="color: ${config.primaryColor}; font-size: 18px; font-weight: bold;">$${booking.totalAmount.toFixed(2)}</span>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Manage Booking Button -->
    <tr>
      <td style="padding: 0 30px 30px;">
        <a href="${links.guestPortal}" style="display: block; background-color: ${config.primaryColor}; color: #ffffff; text-decoration: none; padding: 15px 30px; text-align: center; border-radius: 8px; font-weight: 600; font-size: 16px;">
          View or Manage Your Booking
        </a>
        <p style="margin: 10px 0 0; color: #6b7280; font-size: 12px; text-align: center;">
          Use this link to view details, make changes, or cancel your reservation.
        </p>
      </td>
    </tr>

    <!-- Calendar Links -->
    <tr>
      <td style="padding: 20px 30px; background-color: #f9fafb; border-top: 1px solid #e5e7eb;">
        <p style="margin: 0 0 15px; color: #374151; font-size: 14px; font-weight: 600;">Add to Calendar</p>
        <table cellpadding="0" cellspacing="0">
          <tr>
            <td style="padding-right: 10px;">
              <a href="${links.googleCalendar}" style="display: inline-block; background-color: #ffffff; border: 1px solid #d1d5db; color: #374151; text-decoration: none; padding: 10px 15px; border-radius: 6px; font-size: 13px;">
                📅 Google Calendar
              </a>
            </td>
            <td>
              <a href="${links.icsDownload}" style="display: inline-block; background-color: #ffffff; border: 1px solid #d1d5db; color: #374151; text-decoration: none; padding: 10px 15px; border-radius: 6px; font-size: 13px;">
                📥 Apple/Outlook (.ics)
              </a>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Contact Info -->
    <tr>
      <td style="padding: 30px; border-top: 1px solid #e5e7eb;">
        <p style="margin: 0 0 10px; color: #374151; font-size: 14px; font-weight: 600;">Questions?</p>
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
          This email was sent to ${booking.guestEmail}
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Generate plain text email body
 */
function generateTextBody(
  booking: BookingEmailData,
  config: OrganizationConfig,
  links: {
    guestPortal: string;
    googleCalendar: string;
    icsDownload: string;
  }
): string {
  const nights = calculateNights(booking.checkInDate, booking.checkOutDate);

  return `
BOOKING CONFIRMED - ${config.name}
================================

Thank you, ${booking.guestFirstName}! Your reservation is confirmed.

CONFIRMATION NUMBER: ${booking.confirmationNumber}

RESERVATION DETAILS
-------------------
Location: ${booking.resourceName || 'Any Available'} - ${booking.resourceType}
${config.labels.checkInLabel}: ${formatDateForEmail(booking.checkInDate)} (After ${config.checkInTime})
${config.labels.checkOutLabel}: ${formatDateForEmail(booking.checkOutDate)} (By ${config.checkOutTime})
Duration: ${nights} night${nights !== 1 ? 's' : ''}
Guests: ${booking.adults} adult${booking.adults !== 1 ? 's' : ''}${booking.children > 0 ? `, ${booking.children} child${booking.children !== 1 ? 'ren' : ''}` : ''}
Total Paid: $${booking.totalAmount.toFixed(2)}

MANAGE YOUR BOOKING
-------------------
View or make changes to your reservation:
${links.guestPortal}

ADD TO CALENDAR
---------------
Google Calendar: ${links.googleCalendar}
Download ICS File: ${links.icsDownload}

QUESTIONS?
----------
Email: ${config.email}
${config.phone ? `Phone: ${config.phone}` : ''}

---
${config.name}
This email was sent to ${booking.guestEmail}
`.trim();
}

/**
 * Send booking confirmation email
 */
export async function sendConfirmationEmail(
  booking: BookingEmailData,
  config: OrganizationConfig,
  baseUrl: string = 'http://localhost:3000'
): Promise<EmailResult> {
  try {
    // Generate links
    const links = {
      guestPortal: generateGuestPortalUrl(booking, baseUrl),
      googleCalendar: generateGoogleCalendarUrl(booking, config),
      icsDownload: generateIcsUrl(booking, baseUrl),
    };

    // Generate email content
    const subject = `Booking Confirmed - ${config.name} (${booking.confirmationNumber})`;
    const htmlBody = generateHtmlBody(booking, config, links);
    const textBody = generateTextBody(booking, config, links);

    // In production, this would send via Resend, SendGrid, etc.
    // For demo, we store the email for inspection
    const result: EmailResult = {
      success: true,
      messageId: `msg-${Date.now()}-${Math.random().toString(36).substring(7)}`,
      emailContent: {
        subject,
        htmlBody,
        textBody,
        guestPortalLink: links.guestPortal,
        googleCalendarLink: links.googleCalendar,
      },
    };

    // Store for testing/demo purposes
    sentEmails.push(result);

    console.log(`[Email] Confirmation email sent to ${booking.guestEmail} for booking ${booking.confirmationNumber}`);

    return result;
  } catch (error) {
    console.error('[Email] Error sending confirmation email:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Get sent emails for testing/demo
 */
export function getSentEmails(): EmailResult[] {
  return [...sentEmails];
}

/**
 * Clear sent emails (for testing)
 */
export function clearSentEmails(): void {
  sentEmails.length = 0;
}
