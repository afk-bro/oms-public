'use client';

// Emergency Broadcast Messaging Store
// Manages urgent communications to active guests

export type BroadcastChannel = 'email' | 'sms' | 'both';
export type BroadcastScope = 'all_guests' | 'specific_area' | 'specific_resource_type';
export type BroadcastStatus = 'draft' | 'sending' | 'sent' | 'failed';
export type BroadcastType = 'emergency' | 'weather' | 'maintenance' | 'info' | 'safety';

export interface EmergencyBroadcast {
  id: string;
  organizationSlug: string;
  type: BroadcastType;
  title: string;
  message: string;
  scope: BroadcastScope;
  scopeValue?: string; // Area name or resource type ID
  channel: BroadcastChannel;
  status: BroadcastStatus;
  priority: 'low' | 'medium' | 'high' | 'critical';
  recipientCount: number;
  deliveredCount: number;
  failedCount: number;
  createdBy: string;
  createdAt: string;
  sentAt?: string;
  expiresAt?: string;
  showAsBanner: boolean;
  bannerDismissible: boolean;
  safetyInstructions?: string;
  auditLog: BroadcastAuditEntry[];
}

export interface BroadcastAuditEntry {
  id: string;
  action: 'created' | 'sent' | 'delivered' | 'failed' | 'dismissed' | 'expired';
  timestamp: string;
  performedBy?: string;
  details?: string;
  recipientEmail?: string;
}

export interface BroadcastRecipient {
  id: string;
  broadcastId: string;
  bookingId: string;
  confirmationNumber: string;
  guestName: string;
  guestEmail: string;
  guestPhone?: string;
  resourceName: string;
  resourceArea?: string;
  deliveryStatus: 'pending' | 'delivered' | 'failed' | 'read';
  deliveredAt?: string;
  readAt?: string;
  failureReason?: string;
}

export interface BroadcastSettings {
  organizationSlug: string;
  enabled: boolean;
  defaultChannel: BroadcastChannel;
  requireApproval: boolean;
  approverEmails: string[];
  sendTestFirst: boolean;
  maxRecipientsPerBroadcast: number;
  showBannerInPortal: boolean;
  bannerExpireHours: number;
  smsEnabled: boolean;
  smsFromNumber?: string;
  emergencyContactEmail?: string;
  emergencyContactPhone?: string;
}

const BROADCASTS_KEY = 'oms_emergency_broadcasts';
const BROADCAST_RECIPIENTS_KEY = 'oms_broadcast_recipients';
const BROADCAST_SETTINGS_KEY = 'oms_broadcast_settings';

// Sample broadcasts
const defaultBroadcasts: EmergencyBroadcast[] = [
  {
    id: 'broadcast-001',
    organizationSlug: 'demo-campground',
    type: 'weather',
    title: 'Severe Thunderstorm Warning',
    message: 'A severe thunderstorm warning has been issued for our area. All guests are advised to seek shelter in their cabins or the main clubhouse immediately. Stay away from windows and avoid outdoor activities until the all-clear is given.',
    scope: 'all_guests',
    channel: 'both',
    status: 'sent',
    priority: 'critical',
    recipientCount: 45,
    deliveredCount: 43,
    failedCount: 2,
    createdBy: 'Admin User',
    createdAt: '2026-01-02T14:30:00Z',
    sentAt: '2026-01-02T14:32:00Z',
    showAsBanner: true,
    bannerDismissible: false,
    safetyInstructions: '1. Stay indoors\n2. Avoid windows\n3. Do not use electrical equipment\n4. If in a tent, seek the clubhouse shelter\n5. Call the emergency line at ext. 911 if assistance is needed',
    auditLog: [
      { id: 'log-1', action: 'created', timestamp: '2026-01-02T14:30:00Z', performedBy: 'Admin User' },
      { id: 'log-2', action: 'sent', timestamp: '2026-01-02T14:32:00Z', performedBy: 'Admin User', details: '45 recipients targeted' },
      { id: 'log-3', action: 'delivered', timestamp: '2026-01-02T14:33:00Z', details: '43 emails delivered' },
      { id: 'log-4', action: 'failed', timestamp: '2026-01-02T14:33:00Z', details: '2 deliveries failed' },
    ],
  },
  {
    id: 'broadcast-002',
    organizationSlug: 'demo-campground',
    type: 'maintenance',
    title: 'Water System Maintenance',
    message: 'Please be advised that water service will be temporarily interrupted from 10:00 AM to 2:00 PM today for scheduled maintenance. Bottled water is available at the camp store.',
    scope: 'specific_area',
    scopeValue: 'Section A',
    channel: 'email',
    status: 'sent',
    priority: 'medium',
    recipientCount: 15,
    deliveredCount: 15,
    failedCount: 0,
    createdBy: 'Admin User',
    createdAt: '2026-01-01T08:00:00Z',
    sentAt: '2026-01-01T08:05:00Z',
    showAsBanner: false,
    bannerDismissible: true,
    auditLog: [
      { id: 'log-1', action: 'created', timestamp: '2026-01-01T08:00:00Z', performedBy: 'Admin User' },
      { id: 'log-2', action: 'sent', timestamp: '2026-01-01T08:05:00Z', performedBy: 'Admin User' },
    ],
  },
  {
    id: 'broadcast-003',
    organizationSlug: 'demo-campground',
    type: 'safety',
    title: 'Bear Sighting Alert',
    message: 'A black bear has been spotted near the lake area. All guests should secure food items and dispose of trash properly. Do not approach or feed wildlife. Report any sightings to the front desk immediately.',
    scope: 'all_guests',
    channel: 'both',
    status: 'sent',
    priority: 'high',
    recipientCount: 45,
    deliveredCount: 45,
    failedCount: 0,
    createdBy: 'Admin User',
    createdAt: '2025-12-28T16:00:00Z',
    sentAt: '2025-12-28T16:02:00Z',
    showAsBanner: true,
    bannerDismissible: true,
    safetyInstructions: '1. Never approach wildlife\n2. Store food in bear-proof containers\n3. Dispose of garbage in designated bins\n4. Make noise while hiking\n5. Travel in groups',
    auditLog: [
      { id: 'log-1', action: 'created', timestamp: '2025-12-28T16:00:00Z', performedBy: 'Admin User' },
      { id: 'log-2', action: 'sent', timestamp: '2025-12-28T16:02:00Z', performedBy: 'Admin User' },
    ],
  },
];

// Sample recipients
const defaultRecipients: BroadcastRecipient[] = [
  {
    id: 'rec-001',
    broadcastId: 'broadcast-001',
    bookingId: 'bk-101',
    confirmationNumber: 'PVC-2025-0101',
    guestName: 'John Smith',
    guestEmail: 'john.smith@email.com',
    guestPhone: '+1-555-0101',
    resourceName: 'RV Site #5',
    resourceArea: 'Section A',
    deliveryStatus: 'read',
    deliveredAt: '2026-01-02T14:33:00Z',
    readAt: '2026-01-02T14:35:00Z',
  },
  {
    id: 'rec-002',
    broadcastId: 'broadcast-001',
    bookingId: 'bk-102',
    confirmationNumber: 'PVC-2025-0102',
    guestName: 'Sarah Johnson',
    guestEmail: 'sarah.j@email.com',
    resourceName: 'Cabin A',
    resourceArea: 'Section B',
    deliveryStatus: 'delivered',
    deliveredAt: '2026-01-02T14:33:00Z',
  },
  {
    id: 'rec-003',
    broadcastId: 'broadcast-001',
    bookingId: 'bk-103',
    confirmationNumber: 'PVC-2025-0103',
    guestName: 'Mike Williams',
    guestEmail: 'mike.w@email.com',
    resourceName: 'Tent Site #1',
    resourceArea: 'Section C',
    deliveryStatus: 'failed',
    failureReason: 'Email bounced - invalid address',
  },
];

// Default settings
const defaultSettings: BroadcastSettings = {
  organizationSlug: 'demo-campground',
  enabled: true,
  defaultChannel: 'email',
  requireApproval: false,
  approverEmails: ['admin@example.com'],
  sendTestFirst: true,
  maxRecipientsPerBroadcast: 500,
  showBannerInPortal: true,
  bannerExpireHours: 24,
  smsEnabled: false,
  emergencyContactEmail: 'emergency@pinecampground.com',
  emergencyContactPhone: '+1-555-CAMP-911',
};

// Get all broadcasts
export function getBroadcasts(organizationSlug: string = 'demo-campground'): EmergencyBroadcast[] {
  if (typeof window === 'undefined') return defaultBroadcasts;

  const stored = localStorage.getItem(BROADCASTS_KEY);
  if (!stored) {
    localStorage.setItem(BROADCASTS_KEY, JSON.stringify(defaultBroadcasts));
    return defaultBroadcasts.filter(b => b.organizationSlug === organizationSlug);
  }

  const broadcasts: EmergencyBroadcast[] = JSON.parse(stored);
  return broadcasts.filter(b => b.organizationSlug === organizationSlug);
}

// Get broadcast by ID
export function getBroadcastById(broadcastId: string): EmergencyBroadcast | null {
  const broadcasts = getBroadcasts();
  return broadcasts.find(b => b.id === broadcastId) || null;
}

// Get active banners (for guest portal)
export function getActiveBanners(organizationSlug: string = 'demo-campground'): EmergencyBroadcast[] {
  const broadcasts = getBroadcasts(organizationSlug);
  const now = new Date();

  return broadcasts.filter(b => {
    if (b.status !== 'sent') return false;
    if (!b.showAsBanner) return false;
    if (b.expiresAt && new Date(b.expiresAt) < now) return false;
    return true;
  });
}

// Save broadcast
export function saveBroadcast(broadcast: EmergencyBroadcast): EmergencyBroadcast {
  if (typeof window === 'undefined') return broadcast;

  const stored = localStorage.getItem(BROADCASTS_KEY);
  const broadcasts: EmergencyBroadcast[] = stored ? JSON.parse(stored) : defaultBroadcasts;
  const existingIndex = broadcasts.findIndex(b => b.id === broadcast.id);

  if (existingIndex >= 0) {
    broadcasts[existingIndex] = broadcast;
  } else {
    broadcast.id = `broadcast-${Date.now()}`;
    broadcast.createdAt = new Date().toISOString();
    broadcast.auditLog = [
      {
        id: `log-${Date.now()}`,
        action: 'created',
        timestamp: new Date().toISOString(),
        performedBy: broadcast.createdBy,
      },
    ];
    broadcasts.push(broadcast);
  }

  localStorage.setItem(BROADCASTS_KEY, JSON.stringify(broadcasts));
  return broadcast;
}

// Send broadcast (simulated)
export function sendBroadcast(
  broadcastId: string,
  sentBy: string
): { success: boolean; recipientCount: number; deliveredCount: number; failedCount: number } {
  const broadcast = getBroadcastById(broadcastId);
  if (!broadcast) return { success: false, recipientCount: 0, deliveredCount: 0, failedCount: 0 };

  // Simulate sending - in real app, this would call email/SMS APIs
  const recipientCount = Math.floor(Math.random() * 20) + 10; // 10-30 recipients
  const failedCount = Math.floor(Math.random() * 3); // 0-2 failures
  const deliveredCount = recipientCount - failedCount;

  broadcast.status = 'sent';
  broadcast.sentAt = new Date().toISOString();
  broadcast.recipientCount = recipientCount;
  broadcast.deliveredCount = deliveredCount;
  broadcast.failedCount = failedCount;

  // Add audit log entry
  broadcast.auditLog.push({
    id: `log-${Date.now()}`,
    action: 'sent',
    timestamp: new Date().toISOString(),
    performedBy: sentBy,
    details: `${recipientCount} recipients targeted, ${deliveredCount} delivered, ${failedCount} failed`,
  });

  saveBroadcast(broadcast);

  return { success: true, recipientCount, deliveredCount, failedCount };
}

// Delete broadcast
export function deleteBroadcast(broadcastId: string): void {
  if (typeof window === 'undefined') return;

  const broadcasts = getBroadcasts();
  const filtered = broadcasts.filter(b => b.id !== broadcastId);
  localStorage.setItem(BROADCASTS_KEY, JSON.stringify(filtered));
}

// Get recipients for a broadcast
export function getBroadcastRecipients(broadcastId: string): BroadcastRecipient[] {
  if (typeof window === 'undefined') return defaultRecipients.filter(r => r.broadcastId === broadcastId);

  const stored = localStorage.getItem(BROADCAST_RECIPIENTS_KEY);
  if (!stored) {
    localStorage.setItem(BROADCAST_RECIPIENTS_KEY, JSON.stringify(defaultRecipients));
    return defaultRecipients.filter(r => r.broadcastId === broadcastId);
  }

  const recipients: BroadcastRecipient[] = JSON.parse(stored);
  return recipients.filter(r => r.broadcastId === broadcastId);
}

// Get settings
export function getBroadcastSettings(organizationSlug: string = 'demo-campground'): BroadcastSettings {
  if (typeof window === 'undefined') return defaultSettings;

  const stored = localStorage.getItem(BROADCAST_SETTINGS_KEY);
  if (!stored) {
    localStorage.setItem(BROADCAST_SETTINGS_KEY, JSON.stringify(defaultSettings));
    return defaultSettings;
  }

  const settings = JSON.parse(stored);
  if (settings.organizationSlug !== organizationSlug) {
    return { ...defaultSettings, organizationSlug };
  }
  return settings;
}

// Save settings
export function saveBroadcastSettings(settings: BroadcastSettings): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(BROADCAST_SETTINGS_KEY, JSON.stringify(settings));
}

// Get broadcast statistics
export function getBroadcastStats(): {
  totalBroadcasts: number;
  sentToday: number;
  totalRecipients: number;
  deliveryRate: number;
  emergencyCount: number;
  weatherCount: number;
  maintenanceCount: number;
} {
  const broadcasts = getBroadcasts();
  const today = new Date().toISOString().split('T')[0];
  const sentBroadcasts = broadcasts.filter(b => b.status === 'sent');

  const totalRecipients = sentBroadcasts.reduce((sum, b) => sum + b.recipientCount, 0);
  const totalDelivered = sentBroadcasts.reduce((sum, b) => sum + b.deliveredCount, 0);

  return {
    totalBroadcasts: broadcasts.length,
    sentToday: broadcasts.filter(b => b.sentAt?.startsWith(today ?? '')).length,
    totalRecipients,
    deliveryRate: totalRecipients > 0 ? (totalDelivered / totalRecipients) * 100 : 0,
    emergencyCount: broadcasts.filter(b => b.type === 'emergency').length,
    weatherCount: broadcasts.filter(b => b.type === 'weather').length,
    maintenanceCount: broadcasts.filter(b => b.type === 'maintenance').length,
  };
}

// Get broadcast type label
export function getBroadcastTypeLabel(type: BroadcastType): string {
  const labels: Record<BroadcastType, string> = {
    emergency: 'Emergency',
    weather: 'Weather Alert',
    maintenance: 'Maintenance',
    info: 'Information',
    safety: 'Safety Notice',
  };
  return labels[type] || type;
}

// Get broadcast type color
export function getBroadcastTypeColor(type: BroadcastType): string {
  const colors: Record<BroadcastType, string> = {
    emergency: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    weather: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
    maintenance: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    info: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
    safety: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
  };
  return colors[type] || colors.info;
}

// Get priority color
export function getPriorityColor(priority: EmergencyBroadcast['priority']): string {
  const colors: Record<string, string> = {
    low: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    medium: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    high: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
    critical: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  };
  return colors[priority] ?? colors.medium ?? '';
}

// Get status color
export function getStatusColor(status: BroadcastStatus): string {
  const colors: Record<BroadcastStatus, string> = {
    draft: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    sending: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    sent: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    failed: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  };
  return colors[status] || colors.draft;
}

// Format date
export function formatBroadcastDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}
