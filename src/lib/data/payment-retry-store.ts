'use client';

// Payment Retry Store - manages automatic payment retries for failed payments

export interface PaymentRetryAttempt {
  id: string;
  attemptNumber: number;
  scheduledAt: string;
  attemptedAt?: string;
  status: 'scheduled' | 'processing' | 'succeeded' | 'failed' | 'cancelled';
  stripePaymentIntentId?: string;
  errorCode?: string;
  errorMessage?: string;
  notificationSent: boolean;
  notificationSentAt?: string;
}

export interface FailedPayment {
  id: string;
  bookingId: string;
  confirmationNumber: string;
  organizationSlug: string;
  guestEmail: string;
  guestName: string;
  amount: number;
  currency: string;
  originalPaymentIntentId?: string;
  originalErrorCode?: string;
  originalErrorMessage?: string;
  failedAt: string;
  status: 'pending_retry' | 'retrying' | 'recovered' | 'failed_max_attempts' | 'cancelled' | 'manual_review';
  currentAttempt: number;
  maxAttempts: number;
  retryAttempts: PaymentRetryAttempt[];
  nextRetryAt?: string;
  resolvedAt?: string;
  resolvedBy?: string;
  resolutionNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRetryScheduleItem {
  dayNumber: number; // Days after initial failure
  label: string; // Human-readable label
}

export interface PaymentRetryNotificationTemplate {
  id: string;
  attemptNumber: number; // 0 = initial failure, 1 = first retry, etc.
  subject: string;
  body: string;
}

export interface PaymentRetrySettings {
  organizationSlug: string;
  enabled: boolean;
  maxRetryAttempts: number; // Maximum retry attempts (default: 3)
  retrySchedule: PaymentRetryScheduleItem[]; // Days between retries
  notificationTemplates: PaymentRetryNotificationTemplate[];
  sendNotificationOnFailure: boolean;
  sendNotificationOnRetry: boolean;
  sendNotificationOnRecovery: boolean;
  sendNotificationToAdmin: boolean;
  adminEmail?: string;
  flagForManualReviewAfterMax: boolean;
  allowManualRetry: boolean;
  autoUpdateBookingStatus: boolean; // Update booking status on recovery
  createdAt: string;
  updatedAt: string;
}

const PAYMENT_RETRY_SETTINGS_KEY = 'oms_payment_retry_settings';
const FAILED_PAYMENTS_KEY = 'oms_failed_payments';

// Default retry schedule
const DEFAULT_RETRY_SCHEDULE: PaymentRetryScheduleItem[] = [
  { dayNumber: 1, label: '1 day after failure' },
  { dayNumber: 3, label: '3 days after failure' },
  { dayNumber: 7, label: '7 days after failure' },
];

// Default notification templates
const DEFAULT_NOTIFICATION_TEMPLATES: PaymentRetryNotificationTemplate[] = [
  {
    id: 'initial-failure',
    attemptNumber: 0,
    subject: 'Payment Failed for Your Booking {{confirmationNumber}}',
    body: `Dear {{guestName}},

We were unable to process your payment of {{amount}} for booking {{confirmationNumber}}.

Error: {{errorMessage}}

We will automatically attempt to process your payment again in {{nextRetryDays}} day(s).

If you believe this is an error, please update your payment method in your booking portal or contact us.

Best regards,
{{organizationName}}`,
  },
  {
    id: 'retry-attempt',
    attemptNumber: 1,
    subject: 'Payment Retry Attempt {{attemptNumber}} - Booking {{confirmationNumber}}',
    body: `Dear {{guestName}},

This is attempt {{attemptNumber}} of {{maxAttempts}} to process your payment of {{amount}} for booking {{confirmationNumber}}.

If this attempt fails, we will try again in {{nextRetryDays}} day(s).

Please ensure your payment method is up to date.

Best regards,
{{organizationName}}`,
  },
  {
    id: 'max-attempts-reached',
    attemptNumber: -1, // Special value for max attempts
    subject: 'Action Required: Payment Failed for Booking {{confirmationNumber}}',
    body: `Dear {{guestName}},

After {{maxAttempts}} attempts, we were unable to process your payment of {{amount}} for booking {{confirmationNumber}}.

Your booking is now flagged for manual review. Please contact us immediately to resolve this issue and keep your reservation.

Best regards,
{{organizationName}}`,
  },
  {
    id: 'payment-recovered',
    attemptNumber: -2, // Special value for recovery
    subject: 'Payment Successful - Booking {{confirmationNumber}} Confirmed',
    body: `Dear {{guestName}},

Great news! We have successfully processed your payment of {{amount}} for booking {{confirmationNumber}}.

Your booking is now confirmed. Thank you for your patience.

Best regards,
{{organizationName}}`,
  },
];

// Default settings
function getDefaultPaymentRetrySettings(): PaymentRetrySettings[] {
  return [
    {
      organizationSlug: 'demo-campground',
      enabled: true,
      maxRetryAttempts: 3,
      retrySchedule: DEFAULT_RETRY_SCHEDULE,
      notificationTemplates: DEFAULT_NOTIFICATION_TEMPLATES,
      sendNotificationOnFailure: true,
      sendNotificationOnRetry: true,
      sendNotificationOnRecovery: true,
      sendNotificationToAdmin: true,
      adminEmail: 'admin@pinevalley.com',
      flagForManualReviewAfterMax: true,
      allowManualRetry: true,
      autoUpdateBookingStatus: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      organizationSlug: 'demo',
      enabled: true,
      maxRetryAttempts: 3,
      retrySchedule: DEFAULT_RETRY_SCHEDULE,
      notificationTemplates: DEFAULT_NOTIFICATION_TEMPLATES,
      sendNotificationOnFailure: true,
      sendNotificationOnRetry: true,
      sendNotificationOnRecovery: true,
      sendNotificationToAdmin: true,
      flagForManualReviewAfterMax: true,
      allowManualRetry: true,
      autoUpdateBookingStatus: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];
}

// Default sample failed payments
function getDefaultFailedPayments(): FailedPayment[] {
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const threeDaysAgo = new Date(now);
  threeDaysAgo.setDate(now.getDate() - 3);
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(now.getDate() - 7);

  return [
    {
      id: 'fp-001',
      bookingId: 'bk-001',
      confirmationNumber: 'PVC-2025-0089',
      organizationSlug: 'demo-campground',
      guestEmail: 'john.smith@email.com',
      guestName: 'John Smith',
      amount: 245.00,
      currency: 'USD',
      originalErrorCode: 'card_declined',
      originalErrorMessage: 'Your card was declined. Please try a different payment method.',
      failedAt: yesterday.toISOString(),
      status: 'pending_retry',
      currentAttempt: 0,
      maxAttempts: 3,
      retryAttempts: [
        {
          id: 'ra-001-1',
          attemptNumber: 1,
          scheduledAt: now.toISOString(),
          status: 'scheduled',
          notificationSent: false,
        },
      ],
      nextRetryAt: now.toISOString(),
      createdAt: yesterday.toISOString(),
      updatedAt: yesterday.toISOString(),
    },
    {
      id: 'fp-002',
      bookingId: 'bk-002',
      confirmationNumber: 'PVC-2025-0076',
      organizationSlug: 'demo-campground',
      guestEmail: 'sarah.wilson@email.com',
      guestName: 'Sarah Wilson',
      amount: 380.50,
      currency: 'USD',
      originalErrorCode: 'insufficient_funds',
      originalErrorMessage: 'Insufficient funds in your account.',
      failedAt: threeDaysAgo.toISOString(),
      status: 'retrying',
      currentAttempt: 1,
      maxAttempts: 3,
      retryAttempts: [
        {
          id: 'ra-002-1',
          attemptNumber: 1,
          scheduledAt: new Date(threeDaysAgo.getTime() + 86400000).toISOString(),
          attemptedAt: new Date(threeDaysAgo.getTime() + 86400000).toISOString(),
          status: 'failed',
          errorCode: 'insufficient_funds',
          errorMessage: 'Insufficient funds',
          notificationSent: true,
          notificationSentAt: new Date(threeDaysAgo.getTime() + 86400000).toISOString(),
        },
        {
          id: 'ra-002-2',
          attemptNumber: 2,
          scheduledAt: now.toISOString(),
          status: 'scheduled',
          notificationSent: false,
        },
      ],
      nextRetryAt: now.toISOString(),
      createdAt: threeDaysAgo.toISOString(),
      updatedAt: yesterday.toISOString(),
    },
    {
      id: 'fp-003',
      bookingId: 'bk-003',
      confirmationNumber: 'PVC-2025-0045',
      organizationSlug: 'demo-campground',
      guestEmail: 'mike.johnson@email.com',
      guestName: 'Mike Johnson',
      amount: 520.00,
      currency: 'USD',
      originalErrorCode: 'expired_card',
      originalErrorMessage: 'Your card has expired.',
      failedAt: sevenDaysAgo.toISOString(),
      status: 'failed_max_attempts',
      currentAttempt: 3,
      maxAttempts: 3,
      retryAttempts: [
        {
          id: 'ra-003-1',
          attemptNumber: 1,
          scheduledAt: new Date(sevenDaysAgo.getTime() + 86400000).toISOString(),
          attemptedAt: new Date(sevenDaysAgo.getTime() + 86400000).toISOString(),
          status: 'failed',
          errorCode: 'expired_card',
          errorMessage: 'Card expired',
          notificationSent: true,
          notificationSentAt: new Date(sevenDaysAgo.getTime() + 86400000).toISOString(),
        },
        {
          id: 'ra-003-2',
          attemptNumber: 2,
          scheduledAt: new Date(sevenDaysAgo.getTime() + 259200000).toISOString(),
          attemptedAt: new Date(sevenDaysAgo.getTime() + 259200000).toISOString(),
          status: 'failed',
          errorCode: 'expired_card',
          errorMessage: 'Card expired',
          notificationSent: true,
          notificationSentAt: new Date(sevenDaysAgo.getTime() + 259200000).toISOString(),
        },
        {
          id: 'ra-003-3',
          attemptNumber: 3,
          scheduledAt: new Date(sevenDaysAgo.getTime() + 604800000).toISOString(),
          attemptedAt: new Date(sevenDaysAgo.getTime() + 604800000).toISOString(),
          status: 'failed',
          errorCode: 'expired_card',
          errorMessage: 'Card expired',
          notificationSent: true,
          notificationSentAt: new Date(sevenDaysAgo.getTime() + 604800000).toISOString(),
        },
      ],
      createdAt: sevenDaysAgo.toISOString(),
      updatedAt: now.toISOString(),
    },
  ];
}

// Get settings for an organization
export function getPaymentRetrySettings(organizationSlug: string): PaymentRetrySettings | null {
  if (typeof window === 'undefined') return null;

  try {
    const stored = localStorage.getItem(PAYMENT_RETRY_SETTINGS_KEY);
    if (stored) {
      const allSettings: PaymentRetrySettings[] = JSON.parse(stored);
      return allSettings.find((s) => s.organizationSlug === organizationSlug) || null;
    }
  } catch {
    // Ignore errors
  }

  // Return default settings
  const defaults = getDefaultPaymentRetrySettings();
  const defaultSettings = defaults.find((s) => s.organizationSlug === organizationSlug);

  // Initialize with defaults if not found
  if (defaultSettings) {
    localStorage.setItem(PAYMENT_RETRY_SETTINGS_KEY, JSON.stringify(defaults));
    return defaultSettings;
  }

  return null;
}

// Update settings for an organization
export function updatePaymentRetrySettings(
  organizationSlug: string,
  updates: Partial<PaymentRetrySettings>
): PaymentRetrySettings | null {
  if (typeof window === 'undefined') return null;

  try {
    const stored = localStorage.getItem(PAYMENT_RETRY_SETTINGS_KEY);
    let allSettings: PaymentRetrySettings[] = stored ? JSON.parse(stored) : getDefaultPaymentRetrySettings();

    const index = allSettings.findIndex((s) => s.organizationSlug === organizationSlug);
    if (index >= 0) {
      const currentSettings = allSettings[index]!;
      allSettings[index] = {
        organizationSlug: currentSettings.organizationSlug,
        enabled: updates.enabled ?? currentSettings.enabled,
        maxRetryAttempts: updates.maxRetryAttempts ?? currentSettings.maxRetryAttempts,
        retrySchedule: updates.retrySchedule ?? currentSettings.retrySchedule,
        notificationTemplates: updates.notificationTemplates ?? currentSettings.notificationTemplates,
        sendNotificationOnFailure: updates.sendNotificationOnFailure ?? currentSettings.sendNotificationOnFailure,
        sendNotificationOnRetry: updates.sendNotificationOnRetry ?? currentSettings.sendNotificationOnRetry,
        sendNotificationOnRecovery: updates.sendNotificationOnRecovery ?? currentSettings.sendNotificationOnRecovery,
        sendNotificationToAdmin: updates.sendNotificationToAdmin ?? currentSettings.sendNotificationToAdmin,
        adminEmail: updates.adminEmail ?? currentSettings.adminEmail,
        flagForManualReviewAfterMax: updates.flagForManualReviewAfterMax ?? currentSettings.flagForManualReviewAfterMax,
        allowManualRetry: updates.allowManualRetry ?? currentSettings.allowManualRetry,
        autoUpdateBookingStatus: updates.autoUpdateBookingStatus ?? currentSettings.autoUpdateBookingStatus,
        createdAt: currentSettings.createdAt,
        updatedAt: new Date().toISOString(),
      };
    } else {
      // Create new settings for this org
      allSettings.push({
        organizationSlug,
        enabled: false,
        maxRetryAttempts: 3,
        retrySchedule: DEFAULT_RETRY_SCHEDULE,
        notificationTemplates: DEFAULT_NOTIFICATION_TEMPLATES,
        sendNotificationOnFailure: true,
        sendNotificationOnRetry: true,
        sendNotificationOnRecovery: true,
        sendNotificationToAdmin: true,
        flagForManualReviewAfterMax: true,
        allowManualRetry: true,
        autoUpdateBookingStatus: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...updates,
      });
    }

    localStorage.setItem(PAYMENT_RETRY_SETTINGS_KEY, JSON.stringify(allSettings));
    return allSettings.find((s) => s.organizationSlug === organizationSlug) || null;
  } catch {
    return null;
  }
}

// Get all failed payments for an organization
export function getFailedPayments(organizationSlug: string): FailedPayment[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(FAILED_PAYMENTS_KEY);
    if (stored) {
      const allPayments: FailedPayment[] = JSON.parse(stored);
      return allPayments.filter((p) => p.organizationSlug === organizationSlug);
    }
  } catch {
    // Ignore errors
  }

  // Return default sample data
  const defaults = getDefaultFailedPayments();
  localStorage.setItem(FAILED_PAYMENTS_KEY, JSON.stringify(defaults));
  return defaults.filter((p) => p.organizationSlug === organizationSlug);
}

// Get a specific failed payment
export function getFailedPayment(paymentId: string): FailedPayment | null {
  if (typeof window === 'undefined') return null;

  try {
    const stored = localStorage.getItem(FAILED_PAYMENTS_KEY);
    if (stored) {
      const allPayments: FailedPayment[] = JSON.parse(stored);
      return allPayments.find((p) => p.id === paymentId) || null;
    }
  } catch {
    // Ignore errors
  }

  return null;
}

// Get failed payments by booking ID
export function getFailedPaymentsByBooking(bookingId: string): FailedPayment[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(FAILED_PAYMENTS_KEY);
    if (stored) {
      const allPayments: FailedPayment[] = JSON.parse(stored);
      return allPayments.filter((p) => p.bookingId === bookingId);
    }
  } catch {
    // Ignore errors
  }

  return [];
}

// Get failed payments needing manual review
export function getFailedPaymentsForReview(organizationSlug: string): FailedPayment[] {
  return getFailedPayments(organizationSlug).filter(
    (p) => p.status === 'failed_max_attempts' || p.status === 'manual_review'
  );
}

// Get pending retry payments
export function getPendingRetryPayments(organizationSlug: string): FailedPayment[] {
  return getFailedPayments(organizationSlug).filter(
    (p) => p.status === 'pending_retry' || p.status === 'retrying'
  );
}

// Create a new failed payment record
export function createFailedPayment(
  payment: Omit<FailedPayment, 'id' | 'createdAt' | 'updatedAt' | 'retryAttempts' | 'currentAttempt'>
): FailedPayment {
  if (typeof window === 'undefined') {
    throw new Error('Cannot create failed payment on server');
  }

  const now = new Date().toISOString();
  const settings = getPaymentRetrySettings(payment.organizationSlug);
  const maxAttempts = settings?.maxRetryAttempts || 3;
  const retrySchedule = settings?.retrySchedule || DEFAULT_RETRY_SCHEDULE;

  // Calculate first retry date
  const firstRetryDay = retrySchedule[0]?.dayNumber || 1;
  const nextRetryDate = new Date();
  nextRetryDate.setDate(nextRetryDate.getDate() + firstRetryDay);

  const newPayment: FailedPayment = {
    ...payment,
    id: `fp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    currentAttempt: 0,
    maxAttempts,
    retryAttempts: [
      {
        id: `ra-${Date.now()}-1`,
        attemptNumber: 1,
        scheduledAt: nextRetryDate.toISOString(),
        status: 'scheduled',
        notificationSent: false,
      },
    ],
    nextRetryAt: nextRetryDate.toISOString(),
    createdAt: now,
    updatedAt: now,
  };

  try {
    const stored = localStorage.getItem(FAILED_PAYMENTS_KEY);
    const allPayments: FailedPayment[] = stored ? JSON.parse(stored) : [];
    allPayments.push(newPayment);
    localStorage.setItem(FAILED_PAYMENTS_KEY, JSON.stringify(allPayments));
  } catch {
    // Ignore errors
  }

  return newPayment;
}

// Process a retry attempt (simulated)
export function processRetryAttempt(paymentId: string): FailedPayment | null {
  if (typeof window === 'undefined') return null;

  try {
    const stored = localStorage.getItem(FAILED_PAYMENTS_KEY);
    if (!stored) return null;

    const allPayments: FailedPayment[] = JSON.parse(stored);
    const paymentIndex = allPayments.findIndex((p) => p.id === paymentId);
    if (paymentIndex < 0) return null;

    const payment = allPayments[paymentIndex]!;
    const settings = getPaymentRetrySettings(payment.organizationSlug);
    const now = new Date().toISOString();

    // Find the current scheduled retry attempt
    const currentRetry = payment.retryAttempts.find((a) => a.status === 'scheduled');
    if (!currentRetry) return payment;

    // Simulate payment processing (50% success rate for demo)
    const isSuccess = Math.random() > 0.5;

    currentRetry.attemptedAt = now;
    currentRetry.status = isSuccess ? 'succeeded' : 'failed';
    currentRetry.notificationSent = true;
    currentRetry.notificationSentAt = now;

    if (!isSuccess) {
      currentRetry.errorCode = 'card_declined';
      currentRetry.errorMessage = 'The card was declined. Please try a different payment method.';
    }

    payment.currentAttempt = currentRetry.attemptNumber;
    payment.updatedAt = now;

    if (isSuccess) {
      payment.status = 'recovered';
      payment.resolvedAt = now;
      payment.nextRetryAt = undefined;
    } else if (payment.currentAttempt >= payment.maxAttempts) {
      payment.status = 'failed_max_attempts';
      payment.nextRetryAt = undefined;
    } else {
      payment.status = 'retrying';
      // Schedule next retry
      const retrySchedule = settings?.retrySchedule || DEFAULT_RETRY_SCHEDULE;
      const nextScheduleItem = retrySchedule[payment.currentAttempt];
      if (nextScheduleItem) {
        const nextRetryDate = new Date();
        nextRetryDate.setDate(nextRetryDate.getDate() + (nextScheduleItem.dayNumber - (retrySchedule[payment.currentAttempt - 1]?.dayNumber || 0)));

        payment.retryAttempts.push({
          id: `ra-${Date.now()}-${payment.currentAttempt + 1}`,
          attemptNumber: payment.currentAttempt + 1,
          scheduledAt: nextRetryDate.toISOString(),
          status: 'scheduled',
          notificationSent: false,
        });
        payment.nextRetryAt = nextRetryDate.toISOString();
      }
    }

    allPayments[paymentIndex] = payment;
    localStorage.setItem(FAILED_PAYMENTS_KEY, JSON.stringify(allPayments));
    return payment;
  } catch {
    return null;
  }
}

// Manually trigger a retry
export function triggerManualRetry(paymentId: string): FailedPayment | null {
  if (typeof window === 'undefined') return null;

  try {
    const stored = localStorage.getItem(FAILED_PAYMENTS_KEY);
    if (!stored) return null;

    const allPayments: FailedPayment[] = JSON.parse(stored);
    const paymentIndex = allPayments.findIndex((p) => p.id === paymentId);
    if (paymentIndex < 0) return null;

    const payment = allPayments[paymentIndex]!;
    const now = new Date().toISOString();

    // Add a new manual retry attempt
    const newAttemptNumber = payment.retryAttempts.length + 1;
    payment.retryAttempts.push({
      id: `ra-${Date.now()}-manual`,
      attemptNumber: newAttemptNumber,
      scheduledAt: now,
      status: 'scheduled',
      notificationSent: false,
    });

    payment.status = 'retrying';
    payment.maxAttempts = Math.max(payment.maxAttempts, newAttemptNumber);
    payment.updatedAt = now;

    allPayments[paymentIndex] = payment;
    localStorage.setItem(FAILED_PAYMENTS_KEY, JSON.stringify(allPayments));

    // Process the retry immediately
    return processRetryAttempt(paymentId);
  } catch {
    return null;
  }
}

// Cancel a failed payment (mark as cancelled)
export function cancelFailedPayment(paymentId: string, reason?: string): FailedPayment | null {
  if (typeof window === 'undefined') return null;

  try {
    const stored = localStorage.getItem(FAILED_PAYMENTS_KEY);
    if (!stored) return null;

    const allPayments: FailedPayment[] = JSON.parse(stored);
    const paymentIndex = allPayments.findIndex((p) => p.id === paymentId);
    if (paymentIndex < 0) return null;

    const payment = allPayments[paymentIndex]!;
    const now = new Date().toISOString();

    payment.status = 'cancelled';
    payment.resolvedAt = now;
    payment.resolutionNotes = reason || 'Cancelled by admin';
    payment.updatedAt = now;

    // Cancel any pending retry attempts
    payment.retryAttempts.forEach((attempt) => {
      if (attempt.status === 'scheduled') {
        attempt.status = 'cancelled';
      }
    });
    payment.nextRetryAt = undefined;

    allPayments[paymentIndex] = payment;
    localStorage.setItem(FAILED_PAYMENTS_KEY, JSON.stringify(allPayments));
    return payment;
  } catch {
    return null;
  }
}

// Mark as resolved manually
export function markAsResolved(paymentId: string, notes?: string, resolvedBy?: string): FailedPayment | null {
  if (typeof window === 'undefined') return null;

  try {
    const stored = localStorage.getItem(FAILED_PAYMENTS_KEY);
    if (!stored) return null;

    const allPayments: FailedPayment[] = JSON.parse(stored);
    const paymentIndex = allPayments.findIndex((p) => p.id === paymentId);
    if (paymentIndex < 0) return null;

    const payment = allPayments[paymentIndex]!;
    const now = new Date().toISOString();

    payment.status = 'recovered';
    payment.resolvedAt = now;
    payment.resolvedBy = resolvedBy;
    payment.resolutionNotes = notes;
    payment.updatedAt = now;
    payment.nextRetryAt = undefined;

    // Cancel any pending retry attempts
    payment.retryAttempts.forEach((attempt) => {
      if (attempt.status === 'scheduled') {
        attempt.status = 'cancelled';
      }
    });

    allPayments[paymentIndex] = payment;
    localStorage.setItem(FAILED_PAYMENTS_KEY, JSON.stringify(allPayments));
    return payment;
  } catch {
    return null;
  }
}

// Get retry statistics for an organization
export function getRetryStatistics(organizationSlug: string): {
  totalFailed: number;
  pendingRetry: number;
  recovered: number;
  failedMaxAttempts: number;
  cancelled: number;
  recoveryRate: number;
  totalAmount: number;
  recoveredAmount: number;
  pendingAmount: number;
} {
  const payments = getFailedPayments(organizationSlug);

  const stats = {
    totalFailed: payments.length,
    pendingRetry: payments.filter((p) => p.status === 'pending_retry' || p.status === 'retrying').length,
    recovered: payments.filter((p) => p.status === 'recovered').length,
    failedMaxAttempts: payments.filter((p) => p.status === 'failed_max_attempts' || p.status === 'manual_review').length,
    cancelled: payments.filter((p) => p.status === 'cancelled').length,
    recoveryRate: 0,
    totalAmount: payments.reduce((sum, p) => sum + p.amount, 0),
    recoveredAmount: payments.filter((p) => p.status === 'recovered').reduce((sum, p) => sum + p.amount, 0),
    pendingAmount: payments.filter((p) => p.status === 'pending_retry' || p.status === 'retrying').reduce((sum, p) => sum + p.amount, 0),
  };

  // Calculate recovery rate (recovered / (recovered + failed))
  const completedPayments = stats.recovered + stats.failedMaxAttempts;
  stats.recoveryRate = completedPayments > 0 ? (stats.recovered / completedPayments) * 100 : 0;

  return stats;
}

// Format status for display
export function formatRetryStatus(status: FailedPayment['status']): string {
  switch (status) {
    case 'pending_retry':
      return 'Pending Retry';
    case 'retrying':
      return 'Retrying';
    case 'recovered':
      return 'Recovered';
    case 'failed_max_attempts':
      return 'Max Attempts Reached';
    case 'cancelled':
      return 'Cancelled';
    case 'manual_review':
      return 'Manual Review';
    default:
      return status;
  }
}

// Get status color for display
export function getRetryStatusColor(status: FailedPayment['status']): string {
  switch (status) {
    case 'pending_retry':
      return 'bg-yellow-100 text-yellow-800';
    case 'retrying':
      return 'bg-blue-100 text-blue-800';
    case 'recovered':
      return 'bg-green-100 text-green-800';
    case 'failed_max_attempts':
      return 'bg-red-100 text-red-800';
    case 'cancelled':
      return 'bg-gray-100 text-gray-800';
    case 'manual_review':
      return 'bg-orange-100 text-orange-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

// Format error code for display
export function formatErrorCode(code?: string): string {
  if (!code) return 'Unknown error';

  const errorMessages: Record<string, string> = {
    card_declined: 'Card Declined',
    insufficient_funds: 'Insufficient Funds',
    expired_card: 'Card Expired',
    incorrect_cvc: 'Incorrect CVC',
    processing_error: 'Processing Error',
    lost_card: 'Lost Card',
    stolen_card: 'Stolen Card',
    generic_decline: 'Generic Decline',
  };

  return errorMessages[code] || code;
}
