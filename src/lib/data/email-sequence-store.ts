/**
 * Email Sequence Store
 * Pre-arrival communication sequences and marketing automation
 */

export type EmailSequenceType = 'pre-arrival' | 'post-stay' | 'anniversary' | 'abandoned-cart' | 'custom';

export interface EmailTouchpoint {
  id: string;
  name: string;
  timing: {
    value: number;
    unit: 'hours' | 'days' | 'weeks';
    relative: 'before' | 'after';
    event: 'check-in' | 'check-out' | 'booking' | 'anniversary';
  };
  subject: string;
  previewText: string;
  content: {
    heading: string;
    body: string;
    callToAction?: string;
    ctaUrl?: string;
  };
  includeCheckinInstructions: boolean;
  includePolicies: boolean;
  includeLocalTips: boolean;
  includeWeather: boolean;
  enabled: boolean;
}

export interface EmailSequence {
  id: string;
  name: string;
  type: EmailSequenceType;
  description: string;
  enabled: boolean;
  touchpoints: EmailTouchpoint[];
  stopOnCancellation: boolean;
  trackOpens: boolean;
  trackClicks: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ScheduledEmail {
  id: string;
  sequenceId: string;
  touchpointId: string;
  bookingId: string;
  guestName: string;
  guestEmail: string;
  scheduledFor: Date;
  status: 'pending' | 'sent' | 'failed' | 'cancelled';
  sentAt?: Date;
  openedAt?: Date;
  clickedAt?: Date;
  error?: string;
}

export interface EmailStats {
  totalSent: number;
  openRate: number;
  clickRate: number;
  unsubscribeRate: number;
  bySequence: {
    sequenceId: string;
    name: string;
    sent: number;
    opened: number;
    clicked: number;
  }[];
}

const EMAIL_SEQUENCES_KEY = 'oms_email_sequences';
const SCHEDULED_EMAILS_KEY = 'oms_scheduled_emails';

// Default pre-arrival sequence
const defaultPreArrivalSequence: EmailSequence = {
  id: 'seq-pre-arrival-default',
  name: 'Pre-Arrival Welcome Series',
  type: 'pre-arrival',
  description: 'Automated emails sent before guest arrival with important information',
  enabled: true,
  stopOnCancellation: true,
  trackOpens: true,
  trackClicks: true,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date(),
  touchpoints: [
    {
      id: 'tp-7days',
      name: '7 Days Before',
      timing: { value: 7, unit: 'days', relative: 'before', event: 'check-in' },
      subject: 'Your Stay at Pine Valley Campground is Coming Up!',
      previewText: 'Everything you need to know for your upcoming adventure',
      content: {
        heading: 'Your Adventure Awaits!',
        body: `We're excited to welcome you to Pine Valley Campground in just one week! Here's what you need to know to make your stay unforgettable.`,
        callToAction: 'View My Reservation',
        ctaUrl: '/my-booking',
      },
      includeCheckinInstructions: false,
      includePolicies: true,
      includeLocalTips: true,
      includeWeather: false,
      enabled: true,
    },
    {
      id: 'tp-3days',
      name: '3 Days Before',
      timing: { value: 3, unit: 'days', relative: 'before', event: 'check-in' },
      subject: 'Get Ready for Your Pine Valley Adventure!',
      previewText: 'Check-in details and what to bring',
      content: {
        heading: 'Almost Time!',
        body: `Your stay is just 3 days away! We've put together everything you need for a smooth arrival.`,
        callToAction: 'Check-in Instructions',
        ctaUrl: '/my-booking/checkin',
      },
      includeCheckinInstructions: true,
      includePolicies: false,
      includeLocalTips: true,
      includeWeather: true,
      enabled: true,
    },
    {
      id: 'tp-1day',
      name: '1 Day Before',
      timing: { value: 1, unit: 'days', relative: 'before', event: 'check-in' },
      subject: 'See You Tomorrow! Final Check-in Reminder',
      previewText: 'Last-minute details for your arrival',
      content: {
        heading: 'See You Tomorrow!',
        body: `We can't wait to welcome you! Here are your final check-in details.`,
        callToAction: 'Get Directions',
        ctaUrl: '/directions',
      },
      includeCheckinInstructions: true,
      includePolicies: false,
      includeLocalTips: false,
      includeWeather: true,
      enabled: true,
    },
  ],
};

// Default post-stay sequence
const defaultPostStaySequence: EmailSequence = {
  id: 'seq-post-stay-default',
  name: 'Post-Stay Follow-up',
  type: 'post-stay',
  description: 'Thank guests and request reviews after their stay',
  enabled: true,
  stopOnCancellation: true,
  trackOpens: true,
  trackClicks: true,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date(),
  touchpoints: [
    {
      id: 'tp-checkout',
      name: 'Check-out Day',
      timing: { value: 4, unit: 'hours', relative: 'after', event: 'check-out' },
      subject: 'Thank You for Staying at Pine Valley!',
      previewText: 'We hope you had a wonderful stay',
      content: {
        heading: 'Thank You!',
        body: `We hope you had an amazing time at Pine Valley Campground. We'd love to hear about your experience!`,
        callToAction: 'Leave a Review',
        ctaUrl: '/review',
      },
      includeCheckinInstructions: false,
      includePolicies: false,
      includeLocalTips: false,
      includeWeather: false,
      enabled: true,
    },
  ],
};

// Default anniversary campaign
const defaultAnniversarySequence: EmailSequence = {
  id: 'seq-anniversary-default',
  name: 'Anniversary Campaign',
  type: 'anniversary',
  description: 'Re-engage guests on their stay anniversary with special offers',
  enabled: true,
  stopOnCancellation: false,
  trackOpens: true,
  trackClicks: true,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date(),
  touchpoints: [
    {
      id: 'tp-anniversary-week',
      name: 'Week Before Anniversary',
      timing: { value: 7, unit: 'days', relative: 'before', event: 'anniversary' },
      subject: "It's Been a Year! Celebrate with 15% Off",
      previewText: 'A special offer just for you',
      content: {
        heading: 'Happy Anniversary!',
        body: `Can you believe it's been a year since your stay? We'd love to welcome you back with a special 15% discount.`,
        callToAction: 'Book Now & Save 15%',
        ctaUrl: '/book?promo=ANNIVERSARY15',
      },
      includeCheckinInstructions: false,
      includePolicies: false,
      includeLocalTips: false,
      includeWeather: false,
      enabled: true,
    },
  ],
};

const defaultSequences = [defaultPreArrivalSequence, defaultPostStaySequence, defaultAnniversarySequence];

// Mock scheduled emails
const mockScheduledEmails: ScheduledEmail[] = [
  {
    id: 'sched-1',
    sequenceId: 'seq-pre-arrival-default',
    touchpointId: 'tp-7days',
    bookingId: 'BK-2024-001',
    guestName: 'John Smith',
    guestEmail: 'john@example.com',
    scheduledFor: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
    status: 'pending',
  },
  {
    id: 'sched-2',
    sequenceId: 'seq-pre-arrival-default',
    touchpointId: 'tp-3days',
    bookingId: 'BK-2024-002',
    guestName: 'Maria Garcia',
    guestEmail: 'maria@example.com',
    scheduledFor: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
    status: 'sent',
    sentAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    openedAt: new Date(Date.now() - 20 * 60 * 60 * 1000), // 20 hours ago
  },
  {
    id: 'sched-3',
    sequenceId: 'seq-pre-arrival-default',
    touchpointId: 'tp-1day',
    bookingId: 'BK-2024-003',
    guestName: 'James Wilson',
    guestEmail: 'james@example.com',
    scheduledFor: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    status: 'sent',
    sentAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    openedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000),
    clickedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 90 * 60 * 1000),
  },
  {
    id: 'sched-4',
    sequenceId: 'seq-post-stay-default',
    touchpointId: 'tp-checkout',
    bookingId: 'BK-2024-004',
    guestName: 'Lisa Chen',
    guestEmail: 'lisa@example.com',
    scheduledFor: new Date(Date.now() + 4 * 60 * 60 * 1000), // 4 hours from now
    status: 'pending',
  },
  {
    id: 'sched-5',
    sequenceId: 'seq-pre-arrival-default',
    touchpointId: 'tp-7days',
    bookingId: 'BK-2024-005',
    guestName: 'Robert Brown',
    guestEmail: 'robert@example.com',
    scheduledFor: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    status: 'cancelled',
  },
];

// Sequence Management
export function getEmailSequences(): EmailSequence[] {
  if (typeof window === 'undefined') return defaultSequences;

  const stored = localStorage.getItem(EMAIL_SEQUENCES_KEY);
  if (!stored) return defaultSequences;

  try {
    const sequences = JSON.parse(stored);
    return sequences.map((s: EmailSequence) => ({
      ...s,
      createdAt: new Date(s.createdAt),
      updatedAt: new Date(s.updatedAt),
    }));
  } catch {
    return defaultSequences;
  }
}

export function getEmailSequence(id: string): EmailSequence | null {
  const sequences = getEmailSequences();
  return sequences.find(s => s.id === id) || null;
}

export function saveEmailSequence(sequence: EmailSequence): void {
  if (typeof window === 'undefined') return;

  const sequences = getEmailSequences();
  const index = sequences.findIndex(s => s.id === sequence.id);

  if (index !== -1) {
    sequences[index] = { ...sequence, updatedAt: new Date() };
  } else {
    sequences.push({ ...sequence, createdAt: new Date(), updatedAt: new Date() });
  }

  localStorage.setItem(EMAIL_SEQUENCES_KEY, JSON.stringify(sequences));
}

export function deleteEmailSequence(id: string): void {
  if (typeof window === 'undefined') return;

  const sequences = getEmailSequences().filter(s => s.id !== id);
  localStorage.setItem(EMAIL_SEQUENCES_KEY, JSON.stringify(sequences));
}

export function toggleSequence(id: string, enabled: boolean): void {
  const sequence = getEmailSequence(id);
  if (sequence) {
    saveEmailSequence({ ...sequence, enabled });
  }
}

// Touchpoint Management
export function addTouchpoint(sequenceId: string, touchpoint: EmailTouchpoint): void {
  const sequence = getEmailSequence(sequenceId);
  if (sequence) {
    sequence.touchpoints.push(touchpoint);
    saveEmailSequence(sequence);
  }
}

export function updateTouchpoint(sequenceId: string, touchpoint: EmailTouchpoint): void {
  const sequence = getEmailSequence(sequenceId);
  if (sequence) {
    const index = sequence.touchpoints.findIndex(t => t.id === touchpoint.id);
    if (index !== -1) {
      sequence.touchpoints[index] = touchpoint;
      saveEmailSequence(sequence);
    }
  }
}

export function deleteTouchpoint(sequenceId: string, touchpointId: string): void {
  const sequence = getEmailSequence(sequenceId);
  if (sequence) {
    sequence.touchpoints = sequence.touchpoints.filter(t => t.id !== touchpointId);
    saveEmailSequence(sequence);
  }
}

// Scheduled Emails
export function getScheduledEmails(): ScheduledEmail[] {
  if (typeof window === 'undefined') return mockScheduledEmails;

  const stored = localStorage.getItem(SCHEDULED_EMAILS_KEY);
  if (!stored) return mockScheduledEmails;

  try {
    const emails = JSON.parse(stored);
    return emails.map((e: ScheduledEmail) => ({
      ...e,
      scheduledFor: new Date(e.scheduledFor),
      sentAt: e.sentAt ? new Date(e.sentAt) : undefined,
      openedAt: e.openedAt ? new Date(e.openedAt) : undefined,
      clickedAt: e.clickedAt ? new Date(e.clickedAt) : undefined,
    }));
  } catch {
    return mockScheduledEmails;
  }
}

export function getPendingEmails(): ScheduledEmail[] {
  return getScheduledEmails().filter(e => e.status === 'pending');
}

export function cancelScheduledEmail(emailId: string): void {
  if (typeof window === 'undefined') return;

  const emails = getScheduledEmails();
  const index = emails.findIndex(e => e.id === emailId);

  if (index !== -1) {
    const email = emails[index];
    if (!email) return;
    email.status = 'cancelled';
    localStorage.setItem(SCHEDULED_EMAILS_KEY, JSON.stringify(emails));
  }
}

export function cancelEmailsForBooking(bookingId: string): void {
  if (typeof window === 'undefined') return;

  const emails = getScheduledEmails().map(e =>
    e.bookingId === bookingId && e.status === 'pending'
      ? { ...e, status: 'cancelled' as const }
      : e
  );

  localStorage.setItem(SCHEDULED_EMAILS_KEY, JSON.stringify(emails));
}

// Statistics
export function getEmailStats(): EmailStats {
  const emails = getScheduledEmails().filter(e => e.status === 'sent');
  const sequences = getEmailSequences();

  const totalSent = emails.length;
  const totalOpened = emails.filter(e => e.openedAt).length;
  const totalClicked = emails.filter(e => e.clickedAt).length;

  const bySequence = sequences.map(seq => {
    const seqEmails = emails.filter(e => e.sequenceId === seq.id);
    return {
      sequenceId: seq.id,
      name: seq.name,
      sent: seqEmails.length,
      opened: seqEmails.filter(e => e.openedAt).length,
      clicked: seqEmails.filter(e => e.clickedAt).length,
    };
  });

  return {
    totalSent,
    openRate: totalSent > 0 ? Math.round((totalOpened / totalSent) * 100) : 0,
    clickRate: totalSent > 0 ? Math.round((totalClicked / totalSent) * 100) : 0,
    unsubscribeRate: 0.5, // Mock value
    bySequence,
  };
}

export function formatTiming(timing: EmailTouchpoint['timing']): string {
  const { value, unit, relative, event } = timing;
  return `${value} ${unit} ${relative} ${event}`;
}
