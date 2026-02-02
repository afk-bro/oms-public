/**
 * Email Services
 *
 * Export all email-related functionality
 */

export {
  sendConfirmationEmail,
  getSentEmails,
  clearSentEmails,
  sentEmails,
  type BookingEmailData,
  type EmailResult,
} from './confirmation-email';

export {
  sendReminderEmail,
  scheduleReminder,
  processDueReminders,
  getScheduledReminders,
  getSentReminders,
  clearAllReminders,
  cancelReminder,
  wasReminderSent,
  scheduledReminders,
  sentReminders,
  type ReminderEmailData,
  type ScheduledReminder,
  type ReminderResult,
} from './reminder-email';
