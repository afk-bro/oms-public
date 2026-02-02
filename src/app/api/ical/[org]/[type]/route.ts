/**
 * iCal Feed API Route
 * GET /api/ical/[org]/[type] - Generate iCal feed for bookings
 *
 * Types:
 * - "all" - All bookings for the organization
 * - "resource/[id]" - Bookings for a specific resource
 *
 * Query params:
 * - token: Security token for authentication
 */

import { NextRequest, NextResponse } from 'next/server';

// Helper to get date string in YYYY-MM-DD format
function getDateString(daysFromNow: number): string {
  const date = new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000);
  return date.toISOString().slice(0, 10);
}

// Booking type
interface Booking {
  id: string;
  confirmationNumber: string;
  resourceId: string;
  resourceName: string;
  guestName: string;
  startDate: string;
  endDate: string;
  status: string;
  organizationSlug: string;
}

// Mock bookings data - in production this would come from database
const mockBookings: Booking[] = [
  {
    id: 'BK-001',
    confirmationNumber: 'CONF-ABC123',
    resourceId: '1',
    resourceName: 'Riverside Site A1',
    guestName: 'John Smith',
    startDate: getDateString(2),
    endDate: getDateString(5),
    status: 'confirmed',
    organizationSlug: 'demo-campground',
  },
  {
    id: 'BK-002',
    confirmationNumber: 'CONF-DEF456',
    resourceId: '2',
    resourceName: 'Lakefront Site B2',
    guestName: 'Jane Doe',
    startDate: getDateString(7),
    endDate: getDateString(10),
    status: 'confirmed',
    organizationSlug: 'demo-campground',
  },
  {
    id: 'BK-003',
    confirmationNumber: 'CONF-GHI789',
    resourceId: '1',
    resourceName: 'Riverside Site A1',
    guestName: 'Bob Johnson',
    startDate: getDateString(14),
    endDate: getDateString(17),
    status: 'confirmed',
    organizationSlug: 'demo-campground',
  },
  {
    id: 'BK-004',
    confirmationNumber: 'CONF-JKL012',
    resourceId: '3',
    resourceName: 'Forest View C3',
    guestName: 'Alice Williams',
    startDate: getDateString(21),
    endDate: getDateString(24),
    status: 'pending',
    organizationSlug: 'demo-campground',
  },
];

// Mock settings - in production this would come from database
const mockSettings = {
  'demo-campground': {
    icalFeedSecret: 'abc123xyz789',
    icalFeedsEnabled: true,
    icalExportEnabled: true,
    icalIncludeBookingDetails: true,
    icalIncludeGuestNames: false,
    name: 'Pine Valley Campground',
  },
};

// Format date to iCal format (YYYYMMDD for all-day events)
function formatICalDate(dateStr: string): string {
  return dateStr.replace(/-/g, '');
}

// Generate unique ID for iCal event
function generateEventUID(bookingId: string, org: string): string {
  return `${bookingId}@${org}.oms.local`;
}

// Escape special characters for iCal
function escapeICalText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

// Generate iCal content
function generateICalFeed(
  bookings: Booking[],
  orgSettings: typeof mockSettings['demo-campground'],
  orgSlug: string
): string {
  const now = new Date();
  const timestamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

  let icalContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//OMS//Booking Calendar//EN
CALSCALE:GREGORIAN
METHOD:PUBLISH
X-WR-CALNAME:${escapeICalText(orgSettings.name)} - Bookings
X-WR-TIMEZONE:UTC
`;

  for (const booking of bookings) {
    const summary = orgSettings.icalIncludeGuestNames
      ? `${booking.resourceName} - ${booking.guestName}`
      : `${booking.resourceName} - Booked`;

    let description = '';
    if (orgSettings.icalIncludeBookingDetails) {
      description = `Confirmation: ${booking.confirmationNumber}\\nStatus: ${booking.status}`;
      if (orgSettings.icalIncludeGuestNames) {
        description += `\\nGuest: ${booking.guestName}`;
      }
    }

    icalContent += `BEGIN:VEVENT
UID:${generateEventUID(booking.id, orgSlug)}
DTSTAMP:${timestamp}
DTSTART;VALUE=DATE:${formatICalDate(booking.startDate)}
DTEND;VALUE=DATE:${formatICalDate(booking.endDate)}
SUMMARY:${escapeICalText(summary)}
DESCRIPTION:${description}
STATUS:${booking.status === 'confirmed' ? 'CONFIRMED' : 'TENTATIVE'}
TRANSP:OPAQUE
END:VEVENT
`;
  }

  icalContent += 'END:VCALENDAR';
  return icalContent;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ org: string; type: string }> }
) {
  const { org, type } = await params;
  const searchParams = request.nextUrl.searchParams;
  const token = searchParams.get('token');

  // Get organization settings
  const orgSettings = mockSettings[org as keyof typeof mockSettings];

  if (!orgSettings) {
    return NextResponse.json(
      { error: 'Organization not found' },
      { status: 404 }
    );
  }

  // Check if iCal feeds are enabled
  if (!orgSettings.icalFeedsEnabled || !orgSettings.icalExportEnabled) {
    return NextResponse.json(
      { error: 'iCal feeds are disabled for this organization' },
      { status: 403 }
    );
  }

  // Validate token
  if (!token || token !== orgSettings.icalFeedSecret) {
    return NextResponse.json(
      { error: 'Invalid or missing token' },
      { status: 401 }
    );
  }

  // Get bookings based on type
  let bookings = mockBookings.filter(b => b.organizationSlug === org);

  if (type.startsWith('resource/')) {
    const resourceId = type.split('/')[1];
    bookings = bookings.filter(b => b.resourceId === resourceId);
  } else if (type !== 'all') {
    return NextResponse.json(
      { error: 'Invalid feed type. Use "all" or "resource/[id]"' },
      { status: 400 }
    );
  }

  // Generate iCal content
  const icalContent = generateICalFeed(bookings, orgSettings, org);

  // Return iCal file
  return new NextResponse(icalContent, {
    status: 200,
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `attachment; filename="${org}-${type.replace('/', '-')}.ics"`,
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    },
  });
}
