'use client';

import { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  Search,
  Filter,
  Plus,
  MoreHorizontal,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Eye,
  Edit,
  X as XIcon,
  Calendar,
  Download,
  CheckSquare,
  User,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  Clock,
  FileText,
  DollarSign,
  AlertCircle,
  CheckCircle,
  History,
  Package,
  MessageSquare,
  Copy,
  Trash2,
  MailIcon,
  Paperclip,
  Upload,
  File,
  Maximize2,
  HeartPulse,
  ShieldAlert,
  Check,
  Unlock,
  RotateCcw,
  Ban,
  RefreshCw,
} from 'lucide-react';
import { useLabels, useOrgSettings } from '@/lib/context/org-settings';
import { formatDateInTimezone, getTimezoneDisplay } from '@/lib/utils';
import { useCurrentOrganization } from '@/lib/hooks/useCurrentOrganization';
import { getBookingsByOrganization, getResourcesByOrganization } from '@/lib/data/mock-data';
import {
  createInvoice,
  getInvoicesByBookingId,
  getInvoiceSettings,
  sendInvoice,
  formatInvoiceCurrency,
  formatInvoiceDate,
  downloadInvoicePDF,
  type Invoice,
  type InvoiceLineItem,
} from '@/lib/data/invoice-store';
import { getActiveBookingSources } from '@/lib/data/booking-sources-store';
import { getBookingPets, getBookingsWithPets, type BookingPets } from '@/lib/data/pet-store';
import { getBookingVehicles, getBookingsWithVehicles, getVehicleTypeDisplayName, type BookingVehicles } from '@/lib/data/vehicle-store';
import { getBookingEmergencyContacts, type BookingEmergencyContacts } from '@/lib/data/emergency-contact-store';
import {
  getSecurityDeposit,
  getSecurityDepositSettings,
  releaseSecurityDeposit,
  captureSecurityDeposit,
  formatDepositStatus,
  type SecurityDeposit,
} from '@/lib/data/security-deposit-store';
import {
  getFailedPaymentsByBooking,
  getPaymentRetrySettings,
  triggerManualRetry,
  cancelFailedPayment,
  markAsResolved,
  formatRetryStatus,
  getRetryStatusColor,
  formatErrorCode,
  type FailedPayment,
} from '@/lib/data/payment-retry-store';

// Helper to get deposit settings from localStorage
function getDepositSettings() {
  if (typeof window === 'undefined') {
    return { requireDeposit: true, depositType: 'percent', depositPercent: 50, depositFixedAmount: 100, balanceDueDays: 7 };
  }

  try {
    const stored = localStorage.getItem('oms_org_settings');
    if (stored) {
      const parsed = JSON.parse(stored);
      return {
        requireDeposit: parsed.requireDeposit ?? true,
        depositType: parsed.depositType ?? 'percent',
        depositPercent: parsed.depositPercent ?? 50,
        depositFixedAmount: parsed.depositFixedAmount ?? 100,
        balanceDueDays: parsed.balanceDueDays ?? 7,
      };
    }
  } catch {
    // Ignore errors
  }
  return { requireDeposit: true, depositType: 'percent', depositPercent: 50, depositFixedAmount: 100, balanceDueDays: 7 };
}

// Calculate balance due date based on check-in date and settings
function getBalanceDueDate(checkInDate: Date, balanceDueDays: number): Date {
  const dueDate = new Date(checkInDate);
  dueDate.setDate(dueDate.getDate() - balanceDueDays);
  return dueDate;
}

// Extended booking type for detail view
interface Booking {
  id: string;
  confirmationNumber: string;
  guestFirstName: string;
  guestLastName: string;
  guestEmail: string;
  guestPhone: string;
  guestAddress?: string;
  resourceId: string;
  resourceName: string;
  resourceTypeName: string;
  startDate: Date;
  endDate: Date;
  status: string;
  paymentStatus: string;
  totalAmount: number;
  amountPaid: number;
  guestCount: number;
  adults: number;
  children: number;
  createdAt: Date;
  extras?: { name: string; quantity: number; price: number }[];
  guestNotes?: string;
  adminNotes?: string;
  payments?: { id: string; date: Date; amount: number; method: string; status: string }[];
  auditHistory?: { action: string; timestamp: Date; user: string; details: string }[];
  holdExpiresAt?: Date; // When hold/tentative booking expires
}

// Attachment interface for booking file uploads
interface Attachment {
  id: string;
  bookingId: string;
  name: string;
  type: 'image' | 'pdf' | 'document';
  size: number;
  uploadedBy: 'guest' | 'admin';
  uploadedAt: Date;
  dataUrl: string; // Base64 data URL for storage
}

const ATTACHMENTS_STORAGE_KEY = 'oms-booking-attachments';
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

// Helper functions for attachment storage
function getAttachmentsByBookingId(bookingId: string): Attachment[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(ATTACHMENTS_STORAGE_KEY);
    if (stored) {
      const all = JSON.parse(stored) as Attachment[];
      return all
        .filter((a: Attachment) => a.bookingId === bookingId)
        .map((a: Attachment) => ({ ...a, uploadedAt: new Date(a.uploadedAt) }));
    }
  } catch {
    // Ignore errors
  }
  return [];
}

function saveAttachment(attachment: Attachment): void {
  if (typeof window === 'undefined') return;
  try {
    const stored = localStorage.getItem(ATTACHMENTS_STORAGE_KEY);
    const all = stored ? JSON.parse(stored) : [];
    all.push(attachment);
    localStorage.setItem(ATTACHMENTS_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Ignore errors
  }
}

function deleteAttachmentById(attachmentId: string): void {
  if (typeof window === 'undefined') return;
  try {
    const stored = localStorage.getItem(ATTACHMENTS_STORAGE_KEY);
    if (stored) {
      const all = JSON.parse(stored) as Attachment[];
      const filtered = all.filter((a: Attachment) => a.id !== attachmentId);
      localStorage.setItem(ATTACHMENTS_STORAGE_KEY, JSON.stringify(filtered));
    }
  } catch {
    // Ignore errors
  }
}

function getFileType(mimeType: string): 'image' | 'pdf' | 'document' {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType === 'application/pdf') return 'pdf';
  return 'document';
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// Message interface for booking communication
interface Message {
  id: string;
  bookingId: string;
  content: string;
  sender: 'admin' | 'guest';
  senderName: string;
  createdAt: Date;
  read: boolean;
}

const MESSAGES_STORAGE_KEY = 'oms-booking-messages';

// Helper functions for message storage
function getMessagesByBookingId(bookingId: string): Message[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(MESSAGES_STORAGE_KEY);
    if (stored) {
      const all = JSON.parse(stored) as Message[];
      return all
        .filter((m: Message) => m.bookingId === bookingId)
        .map((m: Message) => ({ ...m, createdAt: new Date(m.createdAt) }))
        .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    }
  } catch {
    // Ignore errors
  }
  return [];
}

function saveMessage(message: Message): void {
  if (typeof window === 'undefined') return;
  try {
    const stored = localStorage.getItem(MESSAGES_STORAGE_KEY);
    const all = stored ? JSON.parse(stored) : [];
    all.push(message);
    localStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Ignore errors
  }
}

function markMessagesAsRead(bookingId: string, sender: 'admin' | 'guest'): void {
  if (typeof window === 'undefined') return;
  try {
    const stored = localStorage.getItem(MESSAGES_STORAGE_KEY);
    if (stored) {
      const all = JSON.parse(stored) as Message[];
      const updated = all.map((m: Message) =>
        m.bookingId === bookingId && m.sender !== sender ? { ...m, read: true } : m
      );
      localStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(updated));
    }
  } catch {
    // Ignore errors
  }
}

function getUnreadMessageCount(bookingId: string, forSender: 'admin' | 'guest'): number {
  if (typeof window === 'undefined') return 0;
  try {
    const stored = localStorage.getItem(MESSAGES_STORAGE_KEY);
    if (stored) {
      const all = JSON.parse(stored) as Message[];
      return all.filter((m: Message) => m.bookingId === bookingId && m.sender !== forSender && !m.read).length;
    }
  } catch {
    // Ignore errors
  }
  return 0;
}

// Mock bookings data - now unused, using organization-filtered data from mock-data.ts
// Kept for reference of expected data structure
// @ts-expect-error - keeping for reference
const _mockBookings: Booking[] = [
  {
    id: 'b1',
    confirmationNumber: 'BK-2024-001',
    guestFirstName: 'John',
    guestLastName: 'Smith',
    guestEmail: 'john.smith@email.com',
    guestPhone: '(555) 123-4567',
    guestAddress: '123 Main Street, Portland, OR 97201',
    resourceId: '1',
    resourceName: 'Site A1',
    resourceTypeName: 'Tent Campsite',
    startDate: new Date(2025, 11, 28),
    endDate: new Date(2026, 0, 2),
    status: 'confirmed',
    paymentStatus: 'paid',
    totalAmount: 450,
    amountPaid: 450,
    guestCount: 4,
    adults: 2,
    children: 2,
    createdAt: new Date(2025, 11, 15),
    extras: [
      { name: 'Firewood Bundle', quantity: 3, price: 24 },
      { name: 'Late Checkout (2pm)', quantity: 1, price: 30 },
    ],
    guestNotes: 'Celebrating our anniversary! Would love a lakefront spot if possible.',
    adminNotes: 'VIP guest - returning customer, 3rd visit',
    payments: [
      { id: 'p1', date: new Date(2025, 11, 15), amount: 225, method: 'Credit Card', status: 'completed' },
      { id: 'p2', date: new Date(2025, 11, 20), amount: 225, method: 'Credit Card', status: 'completed' },
    ],
    auditHistory: [
      { action: 'created', timestamp: new Date(2025, 11, 15, 10, 30), user: 'System', details: 'Booking created via online wizard' },
      { action: 'payment', timestamp: new Date(2025, 11, 15, 10, 31), user: 'System', details: 'Deposit payment of $225.00 received' },
      { action: 'confirmed', timestamp: new Date(2025, 11, 15, 10, 32), user: 'System', details: 'Booking auto-confirmed after deposit' },
      { action: 'payment', timestamp: new Date(2025, 11, 20, 14, 15), user: 'Admin User', details: 'Final payment of $225.00 received' },
      { action: 'note', timestamp: new Date(2025, 11, 21, 9, 0), user: 'Admin User', details: 'Added admin note about VIP status' },
    ],
  },
  {
    id: 'b2',
    confirmationNumber: 'BK-2024-002',
    guestFirstName: 'Sarah',
    guestLastName: 'Johnson',
    guestEmail: 'sarah.j@email.com',
    guestPhone: '(555) 234-5678',
    resourceId: '2',
    resourceName: 'Site A2',
    resourceTypeName: 'Tent Campsite',
    startDate: new Date(2025, 11, 30),
    endDate: new Date(2026, 0, 4),
    status: 'confirmed',
    paymentStatus: 'paid',
    totalAmount: 550,
    amountPaid: 550,
    guestCount: 3,
    adults: 2,
    children: 1,
    createdAt: new Date(2025, 11, 18),
    extras: [
      { name: 'S\'mores Kit', quantity: 2, price: 20 },
    ],
    payments: [
      { id: 'p3', date: new Date(2025, 11, 18), amount: 550, method: 'Credit Card', status: 'completed' },
    ],
  },
  {
    id: 'b3',
    confirmationNumber: 'BK-2024-003',
    guestFirstName: 'Mike',
    guestLastName: 'Wilson',
    guestEmail: 'mike.w@email.com',
    guestPhone: '(555) 345-6789',
    guestAddress: '456 Oak Ave, Seattle, WA 98101',
    resourceId: '4',
    resourceName: 'RV Site 1',
    resourceTypeName: 'RV Site',
    startDate: new Date(2026, 0, 1),
    endDate: new Date(2026, 0, 5),
    status: 'pending',
    paymentStatus: 'deposit_paid',
    totalAmount: 320,
    amountPaid: 160,
    guestCount: 2,
    adults: 2,
    children: 0,
    createdAt: new Date(2025, 11, 20),
    guestNotes: 'Will be arriving late (after 8pm). Please hold our spot.',
    payments: [
      { id: 'p4', date: new Date(2025, 11, 20), amount: 160, method: 'Credit Card', status: 'completed' },
    ],
    auditHistory: [
      { action: 'created', timestamp: new Date(2025, 11, 20, 16, 45), user: 'System', details: 'Booking created via online wizard' },
      { action: 'payment', timestamp: new Date(2025, 11, 20, 16, 46), user: 'System', details: 'Deposit payment of $160.00 received' },
    ],
  },
  {
    id: 'b4',
    confirmationNumber: 'BK-2024-004',
    guestFirstName: 'Emma',
    guestLastName: 'Davis',
    guestEmail: 'emma.davis@email.com',
    guestPhone: '(555) 456-7890',
    resourceId: '6',
    resourceName: 'Cabin 1',
    resourceTypeName: 'Rustic Cabin',
    startDate: new Date(2025, 11, 25),
    endDate: new Date(2025, 11, 30),
    status: 'active',
    paymentStatus: 'paid',
    totalAmount: 750,
    amountPaid: 750,
    guestCount: 6,
    adults: 4,
    children: 2,
    createdAt: new Date(2025, 11, 10),
    extras: [
      { name: 'Premium Bedding Package', quantity: 2, price: 70 },
      { name: 'Breakfast Basket', quantity: 3, price: 75 },
    ],
    payments: [
      { id: 'p5', date: new Date(2025, 11, 10), amount: 750, method: 'Credit Card', status: 'completed' },
    ],
  },
  {
    id: 'b5',
    confirmationNumber: 'BK-2024-005',
    guestFirstName: 'David',
    guestLastName: 'Brown',
    guestEmail: 'david.b@email.com',
    guestPhone: '(555) 567-8901',
    resourceId: '3',
    resourceName: 'Site A3',
    resourceTypeName: 'Tent Campsite',
    startDate: new Date(2026, 0, 10),
    endDate: new Date(2026, 0, 15),
    status: 'confirmed',
    paymentStatus: 'paid',
    totalAmount: 500,
    amountPaid: 500,
    guestCount: 4,
    adults: 2,
    children: 2,
    createdAt: new Date(2025, 11, 22),
    payments: [
      { id: 'p6', date: new Date(2025, 11, 22), amount: 500, method: 'Credit Card', status: 'completed' },
    ],
  },
  {
    id: 'b6',
    confirmationNumber: 'BK-2024-006',
    guestFirstName: 'Lisa',
    guestLastName: 'Anderson',
    guestEmail: 'lisa.a@email.com',
    guestPhone: '(555) 678-9012',
    resourceId: '5',
    resourceName: 'RV Site 2',
    resourceTypeName: 'RV Site',
    startDate: new Date(2026, 0, 8),
    endDate: new Date(2026, 0, 12),
    status: 'confirmed',
    paymentStatus: 'paid',
    totalAmount: 280,
    amountPaid: 280,
    guestCount: 2,
    adults: 2,
    children: 0,
    createdAt: new Date(2025, 11, 25),
    payments: [
      { id: 'p7', date: new Date(2025, 11, 25), amount: 280, method: 'Cash', status: 'completed' },
    ],
  },
  {
    id: 'b7',
    confirmationNumber: 'BK-2024-007',
    guestFirstName: 'Robert',
    guestLastName: 'Taylor',
    guestEmail: 'robert.t@email.com',
    guestPhone: '(555) 789-0123',
    resourceId: '7',
    resourceName: 'Cabin 2',
    resourceTypeName: 'Rustic Cabin',
    startDate: new Date(2026, 0, 3),
    endDate: new Date(2026, 0, 7),
    status: 'pending',
    paymentStatus: 'pending',
    totalAmount: 600,
    amountPaid: 0,
    guestCount: 5,
    adults: 3,
    children: 2,
    createdAt: new Date(2025, 11, 28),
    adminNotes: 'Waiting for payment - follow up if not received by Dec 30',
  },
  {
    id: 'b8',
    confirmationNumber: 'BK-2024-008',
    guestFirstName: 'Jennifer',
    guestLastName: 'Martinez',
    guestEmail: 'jennifer.m@email.com',
    guestPhone: '(555) 890-1234',
    resourceId: '1',
    resourceName: 'Site A1',
    resourceTypeName: 'Tent Campsite',
    startDate: new Date(2025, 11, 20),
    endDate: new Date(2025, 11, 24),
    status: 'completed',
    paymentStatus: 'paid',
    totalAmount: 400,
    amountPaid: 400,
    guestCount: 3,
    adults: 2,
    children: 1,
    createdAt: new Date(2025, 11, 5),
    payments: [
      { id: 'p8', date: new Date(2025, 11, 5), amount: 400, method: 'Credit Card', status: 'completed' },
    ],
    auditHistory: [
      { action: 'created', timestamp: new Date(2025, 11, 5, 11, 0), user: 'System', details: 'Booking created via online wizard' },
      { action: 'payment', timestamp: new Date(2025, 11, 5, 11, 1), user: 'System', details: 'Full payment of $400.00 received' },
      { action: 'confirmed', timestamp: new Date(2025, 11, 5, 11, 1), user: 'System', details: 'Booking auto-confirmed after payment' },
      { action: 'checked_in', timestamp: new Date(2025, 11, 20, 15, 30), user: 'Admin User', details: 'Guest checked in' },
      { action: 'checked_out', timestamp: new Date(2025, 11, 24, 10, 45), user: 'Admin User', details: 'Guest checked out - no issues' },
    ],
  },
  {
    id: 'b9',
    confirmationNumber: 'BK-2024-009',
    guestFirstName: 'William',
    guestLastName: 'Garcia',
    guestEmail: 'william.g@email.com',
    guestPhone: '(555) 901-2345',
    resourceId: '4',
    resourceName: 'RV Site 1',
    resourceTypeName: 'RV Site',
    startDate: new Date(2025, 11, 15),
    endDate: new Date(2025, 11, 18),
    status: 'cancelled',
    paymentStatus: 'refunded',
    totalAmount: 240,
    amountPaid: 0,
    guestCount: 2,
    adults: 2,
    children: 0,
    createdAt: new Date(2025, 11, 1),
    payments: [
      { id: 'p9', date: new Date(2025, 11, 1), amount: 240, method: 'Credit Card', status: 'refunded' },
    ],
    auditHistory: [
      { action: 'created', timestamp: new Date(2025, 11, 1, 9, 0), user: 'System', details: 'Booking created via online wizard' },
      { action: 'payment', timestamp: new Date(2025, 11, 1, 9, 1), user: 'System', details: 'Full payment of $240.00 received' },
      { action: 'cancelled', timestamp: new Date(2025, 11, 10, 14, 0), user: 'Guest', details: 'Cancelled by guest - emergency' },
      { action: 'refund', timestamp: new Date(2025, 11, 10, 14, 5), user: 'System', details: 'Full refund of $240.00 processed' },
    ],
  },
  {
    id: 'b10',
    confirmationNumber: 'BK-2024-010',
    guestFirstName: 'Amanda',
    guestLastName: 'Thompson',
    guestEmail: 'amanda.t@email.com',
    guestPhone: '(555) 012-3456',
    guestAddress: '789 Pine St, Denver, CO 80201',
    resourceId: '6',
    resourceName: 'Cabin 1',
    resourceTypeName: 'Rustic Cabin',
    startDate: new Date(2026, 0, 15),
    endDate: new Date(2026, 0, 20),
    status: 'confirmed',
    paymentStatus: 'deposit_paid',
    totalAmount: 875,
    amountPaid: 437.50,
    guestCount: 4,
    adults: 2,
    children: 2,
    createdAt: new Date(2025, 11, 29),
    extras: [
      { name: 'Early Check-in (11am)', quantity: 1, price: 30 },
      { name: 'Kayak Rental (per day)', quantity: 5, price: 225 },
    ],
    guestNotes: 'Kids are excited for the kayaks! Looking forward to it.',
    payments: [
      { id: 'p10', date: new Date(2025, 11, 29), amount: 437.50, method: 'Credit Card', status: 'completed' },
    ],
    auditHistory: [
      { action: 'created', timestamp: new Date(2025, 11, 29, 20, 15), user: 'System', details: 'Booking created via online wizard' },
      { action: 'payment', timestamp: new Date(2025, 11, 29, 20, 16), user: 'System', details: 'Deposit payment of $437.50 received' },
      { action: 'confirmed', timestamp: new Date(2025, 11, 29, 20, 16), user: 'System', details: 'Booking auto-confirmed after deposit' },
    ],
  },
  // Additional mock bookings for pagination testing
  ...generateAdditionalBookings(),
];

// Generate additional bookings for pagination testing
function generateAdditionalBookings(): Booking[] {
  const firstNames = ['Michael', 'Sarah', 'James', 'Emily', 'Daniel', 'Jessica', 'Matthew', 'Ashley', 'Christopher', 'Brittany', 'Andrew', 'Samantha', 'Joshua', 'Lauren', 'David', 'Nicole', 'Ryan', 'Stephanie', 'Brandon', 'Megan', 'Justin', 'Rachel', 'Kevin', 'Jennifer', 'Tyler', 'Amanda', 'Nicholas', 'Elizabeth', 'Eric', 'Rebecca', 'Jacob', 'Heather', 'Anthony', 'Michelle', 'Steven', 'Amber', 'Jonathan', 'Melissa', 'Aaron', 'Kayla', 'Brian', 'Christina', 'Jason', 'Tiffany', 'Adam'];
  const lastNames = ['Williams', 'Jones', 'Brown', 'Miller', 'Wilson', 'Moore', 'Taylor', 'Anderson', 'Thomas', 'Jackson', 'White', 'Harris', 'Martin', 'Thompson', 'Garcia', 'Martinez', 'Robinson', 'Clark', 'Rodriguez', 'Lewis', 'Lee', 'Walker', 'Hall', 'Allen', 'Young', 'King', 'Wright', 'Scott', 'Green', 'Baker', 'Adams', 'Nelson', 'Hill', 'Campbell', 'Mitchell', 'Roberts', 'Carter', 'Phillips', 'Evans', 'Turner', 'Torres', 'Parker', 'Collins', 'Edwards', 'Stewart'];
  const statuses = ['confirmed', 'pending', 'active', 'completed', 'cancelled'];
  const paymentStatuses = ['paid', 'deposit_paid', 'pending', 'refunded'];
  const resourceTypes = [
    { name: 'Site A1', typeName: 'Tent Campsite', basePrice: 35 },
    { name: 'Site A2', typeName: 'Tent Campsite', basePrice: 30 },
    { name: 'RV Site 1', typeName: 'RV Site', basePrice: 55 },
    { name: 'RV Site 2', typeName: 'RV Site', basePrice: 60 },
    { name: 'Cabin 1', typeName: 'Rustic Cabin', basePrice: 125 },
    { name: 'Cabin 2', typeName: 'Rustic Cabin', basePrice: 150 },
  ];

  const bookings: Booking[] = [];

  for (let i = 11; i <= 55; i++) {
    const firstName = firstNames[(i - 11) % firstNames.length]!;
    const lastName = lastNames[(i - 11) % lastNames.length]!;
    const resourceIndex = (i - 11) % resourceTypes.length;
    const resource = resourceTypes[resourceIndex]!; // Non-null assertion - array has 6 elements
    const status = statuses[i % statuses.length]!;
    const paymentStatus = status === 'cancelled' ? 'refunded' : paymentStatuses[i % paymentStatuses.length]!;

    const startDay = (i % 28) + 1;
    const month = i < 30 ? 0 : 1; // January or February 2026
    const nights = (i % 5) + 2; // 2-6 nights
    const startDate = new Date(2026, month, startDay);
    const endDate = new Date(2026, month, startDay + nights);

    const adults = (i % 3) + 1;
    const children = i % 4;
    const totalAmount = resource.basePrice * nights;
    const amountPaid = paymentStatus === 'paid' ? totalAmount : paymentStatus === 'deposit_paid' ? totalAmount * 0.5 : 0;

    bookings.push({
      id: `b${i}`,
      confirmationNumber: `BK-2024-0${i.toString().padStart(2, '0')}`,
      guestFirstName: firstName,
      guestLastName: lastName,
      guestEmail: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@email.com`,
      guestPhone: `(555) ${(100 + i).toString()}-${(1000 + i).toString()}`,
      resourceId: `${(i % 6) + 1}`,
      resourceName: resource.name,
      resourceTypeName: resource.typeName,
      startDate: startDate,
      endDate: endDate,
      status: status,
      paymentStatus: paymentStatus,
      totalAmount: totalAmount,
      amountPaid: amountPaid,
      guestCount: adults + children,
      adults: adults,
      children: children,
      createdAt: new Date(2025, 11, 10 + (i % 20)),
    });
  }

  return bookings;
}

const statusOptions = [
  { value: 'all', label: 'All Statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'hold', label: 'Hold' },
  { value: 'tentative', label: 'Tentative' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const resourceTypeOptions = [
  { value: 'all', label: 'All Types' },
  { value: 'Tent Campsite', label: 'Tent Campsite' },
  { value: 'RV Site', label: 'RV Site' },
  { value: 'Rustic Cabin', label: 'Rustic Cabin' },
];

const paymentStatusColors: Record<string, { bg: string; text: string }> = {
  paid: { bg: 'bg-green-100', text: 'text-green-800' },
  deposit_paid: { bg: 'bg-blue-100', text: 'text-blue-800' },
  pending: { bg: 'bg-amber-100', text: 'text-amber-800' },
  refunded: { bg: 'bg-gray-100', text: 'text-gray-800' },
};

const bookingStatusColors: Record<string, { bg: string; text: string }> = {
  pending: { bg: 'bg-amber-100', text: 'text-amber-800' },
  confirmed: { bg: 'bg-green-100', text: 'text-green-800' },
  hold: { bg: 'bg-purple-100', text: 'text-purple-800' },
  tentative: { bg: 'bg-indigo-100', text: 'text-indigo-800' },
  active: { bg: 'bg-blue-100', text: 'text-blue-800' },
  completed: { bg: 'bg-gray-100', text: 'text-gray-800' },
  cancelled: { bg: 'bg-red-100', text: 'text-red-800' },
  checked_in_online: { bg: 'bg-teal-100', text: 'text-teal-800' },
};

// formatDate now uses timezone from component context - see useOrgSettings in component

// Format status for display (e.g., "checked_in_online" -> "Checked In Online")
function formatStatus(status: string): string {
  return status
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

// Helper function for audit action icons
function getAuditActionIcon(action: string) {
  switch (action) {
    case 'created':
      return <FileText className="h-4 w-4 text-blue-500" />;
    case 'payment':
      return <DollarSign className="h-4 w-4 text-green-500" />;
    case 'confirmed':
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    case 'cancelled':
      return <XIcon className="h-4 w-4 text-red-500" />;
    case 'refund':
      return <CreditCard className="h-4 w-4 text-amber-500" />;
    case 'checked_in':
      return <CheckCircle className="h-4 w-4 text-blue-500" />;
    case 'checked_out':
      return <CheckCircle className="h-4 w-4 text-gray-500" />;
    case 'note':
      return <MessageSquare className="h-4 w-4 text-purple-500" />;
    default:
      return <History className="h-4 w-4 text-gray-500" />;
  }
}

// Resource types for new booking modal
const resourceTypes = [
  { id: 'tent', name: 'Tent Campsite', basePrice: 35 },
  { id: 'rv', name: 'RV Site', basePrice: 55 },
  { id: 'cabin', name: 'Rustic Cabin', basePrice: 125 },
];

// Resources for new booking modal
const resources = [
  { id: '1', name: 'Site A1', code: 'A1', typeId: 'tent', typeName: 'Tent Campsite' },
  { id: '2', name: 'Site A2', code: 'A2', typeId: 'tent', typeName: 'Tent Campsite' },
  { id: '3', name: 'Site A3', code: 'A3', typeId: 'tent', typeName: 'Tent Campsite' },
  { id: '4', name: 'RV Site 1', code: 'RV01', typeId: 'rv', typeName: 'RV Site' },
  { id: '5', name: 'RV Site 2', code: 'RV02', typeId: 'rv', typeName: 'RV Site' },
  { id: '6', name: 'Cabin 1', code: 'CAB1', typeId: 'cabin', typeName: 'Rustic Cabin' },
  { id: '7', name: 'Cabin 2', code: 'CAB2', typeId: 'cabin', typeName: 'Rustic Cabin' },
];

// Initial new booking form state
const initialNewBookingState = {
  resourceTypeId: '',
  resourceId: '',
  startDate: '',
  endDate: '',
  guestFirstName: '',
  guestLastName: '',
  guestEmail: '',
  guestPhone: '',
  paymentStatus: 'pending',
  adminNotes: '',
  bookingSource: 'phone', // Default to phone for admin-created bookings
  status: 'confirmed', // Default status
  holdExpiresAt: '', // For hold/tentative bookings - ISO date string
  holdExpirationHours: '24', // Default to 24 hours
};

export default function BookingsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Get current organization from session for multi-tenancy
  const currentOrg = useCurrentOrganization();

  // Get UI labels from context
  const labels = useLabels();

  // Get organization settings including timezone
  const { settings: orgSettings } = useOrgSettings();
  const timezone = orgSettings.timezone;
  const timezoneInfo = getTimezoneDisplay(timezone);

  // Get organization-filtered bookings
  const orgBookings = useMemo(() => {
    const mockOrgBookings = getBookingsByOrganization(currentOrg.id);
    const orgResources = getResourcesByOrganization(currentOrg.id);

    // Convert mock bookings to the Booking interface format
    return mockOrgBookings.map(b => {
      const resource = orgResources.find(r => r.id === b.resourceId);
      const [firstName, ...lastNameParts] = b.guestName.split(' ');
      return {
        id: b.id,
        confirmationNumber: b.confirmationNumber,
        guestFirstName: firstName,
        guestLastName: lastNameParts.join(' ') || 'Guest',
        guestEmail: b.guestEmail,
        guestPhone: '(555) 000-0000',
        resourceId: b.resourceId,
        resourceName: resource?.name || 'Unknown',
        resourceTypeName: resource?.typeName || 'Unknown',
        startDate: new Date(b.startDate),
        endDate: new Date(b.endDate),
        status: b.status,
        paymentStatus: b.paymentStatus || (b.status === 'confirmed' || b.status === 'active' ? 'paid' : 'deposit_paid'),
        totalAmount: b.totalAmount || 0,
        amountPaid: b.amountPaid ?? b.totalAmount ?? 0,
        guestCount: 2,
        adults: 2,
        children: 0,
        createdAt: new Date(b.startDate.getTime() - 7 * 24 * 60 * 60 * 1000), // 7 days before start
      } as Booking;
    });
  }, [currentOrg.id]);

  // Timezone-aware date formatter
  const formatDate = (date: Date): string => {
    return formatDateInTimezone(date, timezone, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [resourceTypeFilter, setResourceTypeFilter] = useState('all');
  const [hasPetsFilter, setHasPetsFilter] = useState<'all' | 'yes' | 'no'>('all');
  const [hasVehiclesFilter, setHasVehiclesFilter] = useState<'all' | 'yes' | 'no'>('all');
  const [licensePlateSearch, setLicensePlateSearch] = useState('');
  const [selectedBookings, setSelectedBookings] = useState<string[]>([]);
  const [sortField, _setSortField] = useState<string>('createdAt');
  const [sortDirection, _setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showAuditHistory, setShowAuditHistory] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);

  // New booking modal state
  const [showNewBookingModal, setShowNewBookingModal] = useState(false);

  // Action menu state (for dropdown menu on each booking row)
  const [actionMenuBooking, setActionMenuBooking] = useState<string | null>(null);

  // Copy booking modal state
  const [copyBookingModal, setCopyBookingModal] = useState<Booking | null>(null);
  const [copyBookingForm, setCopyBookingForm] = useState({
    startDate: '',
    endDate: '',
    guestFirstName: '',
    guestLastName: '',
    guestEmail: '',
    guestPhone: '',
    resourceId: '',
    adults: 1,
    children: 0,
    extras: [] as { name: string; quantity: number; price: number }[],
    guestNotes: '',
  });

  // Open modal when action=new is in URL
  useEffect(() => {
    if (searchParams.get('action') === 'new') {
      setShowNewBookingModal(true);
      // Clean up URL
      router.replace('/admin/bookings', { scroll: false });
    }
  }, [searchParams, router]);
  const [newBookingForm, setNewBookingForm] = useState(initialNewBookingState);
  const [newBookingErrors, setNewBookingErrors] = useState<Record<string, string>>({});
  const [isCreatingBooking, setIsCreatingBooking] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);

  // Initialize bookings when organization changes
  useEffect(() => {
    setBookings(orgBookings);
  }, [orgBookings]);

  // Bulk status change state
  const [showBulkStatusDropdown, setShowBulkStatusDropdown] = useState(false);
  const [showBulkStatusConfirm, setShowBulkStatusConfirm] = useState(false);
  const [bulkStatusTarget, setBulkStatusTarget] = useState<string>('');
  const [isUpdatingBulkStatus, setIsUpdatingBulkStatus] = useState(false);

  // Cancel booking state
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancellingBooking, setCancellingBooking] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);

  // Attachments state
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isUploadingAttachment, setIsUploadingAttachment] = useState(false);
  const [previewAttachment, setPreviewAttachment] = useState<Attachment | null>(null);
  const [showAttachments, setShowAttachments] = useState(false);

  // Messaging state
  const [messages, setMessages] = useState<Message[]>([]);
  const [showMessages, setShowMessages] = useState(false);
  const [newMessageContent, setNewMessageContent] = useState('');
  const [isSendingMessage, setIsSendingMessage] = useState(false);

  // Load attachments and messages when selectedBooking changes
  useEffect(() => {
    if (selectedBooking) {
      setAttachments(getAttachmentsByBookingId(selectedBooking.id));
      setMessages(getMessagesByBookingId(selectedBooking.id));
      // Mark guest messages as read when admin views
      markMessagesAsRead(selectedBooking.id, 'admin');
    } else {
      setAttachments([]);
      setMessages([]);
    }
  }, [selectedBooking]);

  // Handle file upload
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0 || !selectedBooking) return;

    const file = files[0];
    if (!file) return;

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      toast.error(`File too large. Maximum size is ${formatFileSize(MAX_FILE_SIZE)}`);
      return;
    }

    // Validate file type
    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      toast.error('Invalid file type. Allowed: JPG, PNG, GIF, PDF, DOC, DOCX');
      return;
    }

    setIsUploadingAttachment(true);

    try {
      // Convert file to base64 data URL
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const newAttachment: Attachment = {
        id: `att-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        bookingId: selectedBooking.id,
        name: file.name,
        type: getFileType(file.type),
        size: file.size,
        uploadedBy: 'admin',
        uploadedAt: new Date(),
        dataUrl,
      };

      saveAttachment(newAttachment);
      setAttachments((prev) => [...prev, newAttachment]);
      toast.success(`${file.name} uploaded successfully`);
    } catch {
      toast.error('Failed to upload file');
    } finally {
      setIsUploadingAttachment(false);
      // Reset input
      event.target.value = '';
    }
  };

  // Handle attachment delete
  const handleDeleteAttachment = (attachment: Attachment) => {
    deleteAttachmentById(attachment.id);
    setAttachments((prev) => prev.filter((a) => a.id !== attachment.id));
    toast.success(`${attachment.name} deleted`);
  };

  // Handle attachment download
  const handleDownloadAttachment = (attachment: Attachment) => {
    const link = document.createElement('a');
    link.href = attachment.dataUrl;
    link.download = attachment.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Handle sending a message
  const handleSendMessage = async () => {
    if (!selectedBooking || !newMessageContent.trim()) return;

    setIsSendingMessage(true);

    try {
      const newMessage: Message = {
        id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        bookingId: selectedBooking.id,
        content: newMessageContent.trim(),
        sender: 'admin',
        senderName: 'Admin',
        createdAt: new Date(),
        read: false,
      };

      saveMessage(newMessage);
      setMessages((prev) => [...prev, newMessage]);
      setNewMessageContent('');

      // Simulate email notification to guest
      toast.success(`Message sent to ${selectedBooking.guestFirstName}. Email notification sent.`);
    } catch {
      toast.error('Failed to send message');
    } finally {
      setIsSendingMessage(false);
    }
  };

  // Context menu state
  const [contextMenu, setContextMenu] = useState<{
    booking: Booking;
    x: number;
    y: number;
  } | null>(null);

  // Handle right-click context menu
  const handleContextMenu = (e: React.MouseEvent, booking: Booking) => {
    e.preventDefault();
    setContextMenu({
      booking,
      x: e.clientX,
      y: e.clientY,
    });
  };

  // Close context menu on click outside
  useEffect(() => {
    if (!contextMenu) return;

    const handleClickOutside = () => setContextMenu(null);
    document.addEventListener('click', handleClickOutside);
    document.addEventListener('contextmenu', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('contextmenu', handleClickOutside);
    };
  }, [contextMenu]);

  // Record payment modal state
  const [showRecordPaymentModal, setShowRecordPaymentModal] = useState(false);
  const [recordPaymentBooking, setRecordPaymentBooking] = useState<Booking | null>(null);
  const [recordPaymentAmount, setRecordPaymentAmount] = useState('');
  const [recordPaymentMethod, setRecordPaymentMethod] = useState('cash');
  const [recordPaymentNotes, setRecordPaymentNotes] = useState('');
  const [isRecordingPayment, setIsRecordingPayment] = useState(false);

  // Invoice modal state
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [invoiceBooking, setInvoiceBooking] = useState<Booking | null>(null);
  const [generatedInvoice, setGeneratedInvoice] = useState<Invoice | null>(null);
  const [isGeneratingInvoice, setIsGeneratingInvoice] = useState(false);
  const [isSendingInvoice, setIsSendingInvoice] = useState(false);

  // Get deposit settings
  const [depositSettings, setDepositSettings] = useState(getDepositSettings);
  useEffect(() => {
    setDepositSettings(getDepositSettings());
  }, []);

  // Get filtered resources based on selected resource type
  const filteredResources = useMemo(() => {
    if (!newBookingForm.resourceTypeId) return [];
    return resources.filter(r => r.typeId === newBookingForm.resourceTypeId);
  }, [newBookingForm.resourceTypeId]);

  // Validate new booking form
  const validateNewBookingForm = () => {
    const errors: Record<string, string> = {};

    if (!newBookingForm.resourceTypeId) errors.resourceTypeId = 'Please select a resource type';
    if (!newBookingForm.resourceId) errors.resourceId = 'Please select a resource';
    if (!newBookingForm.startDate) errors.startDate = 'Please select a check-in date';
    if (!newBookingForm.endDate) errors.endDate = 'Please select a check-out date';
    if (!newBookingForm.guestFirstName) errors.guestFirstName = 'First name is required';
    if (!newBookingForm.guestLastName) errors.guestLastName = 'Last name is required';
    if (!newBookingForm.guestEmail) errors.guestEmail = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newBookingForm.guestEmail)) {
      errors.guestEmail = 'Please enter a valid email address';
    }
    if (!newBookingForm.guestPhone) errors.guestPhone = 'Phone is required';

    // Check dates
    if (newBookingForm.startDate && newBookingForm.endDate) {
      if (new Date(newBookingForm.endDate) <= new Date(newBookingForm.startDate)) {
        errors.endDate = 'Check-out must be after check-in';
      }
    }

    setNewBookingErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle new booking form changes
  const handleNewBookingChange = (field: string, value: string) => {
    setNewBookingForm(prev => ({ ...prev, [field]: value }));
    // Clear error when field is updated
    if (newBookingErrors[field]) {
      setNewBookingErrors(prev => {
        const updated = { ...prev };
        delete updated[field];
        return updated;
      });
    }
    // Reset resource when type changes
    if (field === 'resourceTypeId') {
      setNewBookingForm(prev => ({ ...prev, resourceId: '' }));
    }
  };

  // Create new booking
  const handleCreateBooking = async () => {
    if (!validateNewBookingForm()) {
      toast.error('Please fix the form errors before creating the booking');
      return;
    }

    setIsCreatingBooking(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Get selected resource
    const selectedResource = resources.find(r => r.id === newBookingForm.resourceId);
    const selectedType = resourceTypes.find(t => t.id === newBookingForm.resourceTypeId);

    // Calculate nights and price
    const startDate = new Date(newBookingForm.startDate);
    const endDate = new Date(newBookingForm.endDate);
    const nights = Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    const basePrice = selectedType?.basePrice || 0;
    const totalAmount = basePrice * nights;

    // Generate confirmation number
    const year = new Date().getFullYear();
    const num = String(bookings.length + 11).padStart(3, '0');
    const confirmationNumber = `BK-${year}-${num}`;

    // Calculate hold expiration if applicable
    let holdExpiresAt: Date | undefined;
    if (newBookingForm.status === 'hold' || newBookingForm.status === 'tentative') {
      const hoursToAdd = parseInt(newBookingForm.holdExpirationHours) || 24;
      holdExpiresAt = new Date();
      holdExpiresAt.setHours(holdExpiresAt.getHours() + hoursToAdd);
    }

    // Create new booking
    const newBooking: Booking = {
      id: `b${Date.now()}`,
      confirmationNumber,
      guestFirstName: newBookingForm.guestFirstName,
      guestLastName: newBookingForm.guestLastName,
      guestEmail: newBookingForm.guestEmail,
      guestPhone: newBookingForm.guestPhone,
      resourceId: newBookingForm.resourceId,
      resourceName: selectedResource?.name || '',
      resourceTypeName: selectedResource?.typeName || '',
      startDate,
      endDate,
      status: newBookingForm.status,
      paymentStatus: newBookingForm.paymentStatus,
      totalAmount,
      amountPaid: newBookingForm.paymentStatus === 'pay_on_arrival' ? 0 : totalAmount,
      guestCount: 2,
      adults: 2,
      children: 0,
      createdAt: new Date(),
      adminNotes: newBookingForm.adminNotes || undefined,
      holdExpiresAt,
      auditHistory: [
        {
          action: 'created',
          timestamp: new Date(),
          user: 'Admin User',
          details: newBookingForm.status === 'hold' || newBookingForm.status === 'tentative'
            ? `Booking created with ${newBookingForm.status} status - expires ${holdExpiresAt?.toLocaleString()}`
            : 'Booking created via admin panel'
        }
      ]
    };

    setBookings(prev => [newBooking, ...prev]);
    setIsCreatingBooking(false);
    setShowNewBookingModal(false);
    setNewBookingForm(initialNewBookingState);

    // Show success toast
    toast.success(`Booking ${confirmationNumber} created successfully`, {
      description: `${newBooking.guestFirstName} ${newBooking.guestLastName} - ${selectedResource?.name}`,
    });

    // Show the newly created booking in detail view
    setSelectedBooking(newBooking);
  };

  // Open copy booking modal with pre-filled data from original booking
  const handleOpenCopyBooking = (booking: Booking) => {
    setCopyBookingModal(booking);
    setCopyBookingForm({
      startDate: '', // Dates are cleared - require new selection
      endDate: '',
      guestFirstName: booking.guestFirstName,
      guestLastName: booking.guestLastName,
      guestEmail: booking.guestEmail,
      guestPhone: booking.guestPhone,
      resourceId: booking.resourceId,
      adults: booking.adults,
      children: booking.children,
      extras: booking.extras ? [...booking.extras] : [],
      guestNotes: booking.guestNotes || '',
    });
    setActionMenuBooking(null); // Close action menu
  };

  // Create copied booking
  const handleCreateCopiedBooking = async () => {
    if (!copyBookingModal) return;
    if (!copyBookingForm.startDate || !copyBookingForm.endDate) {
      toast.error('Please select new dates for the booking');
      return;
    }

    // Get selected resource
    const selectedResource = resources.find(r => r.id === copyBookingForm.resourceId);
    const selectedType = selectedResource
      ? resourceTypes.find(t => t.id === selectedResource.typeId)
      : null;

    // Calculate nights and price
    const startDate = new Date(copyBookingForm.startDate);
    const endDate = new Date(copyBookingForm.endDate);
    const nights = Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    const basePrice = selectedType?.basePrice || 75;
    const extrasTotal = copyBookingForm.extras.reduce((sum, e) => sum + e.price * e.quantity, 0);
    const totalAmount = basePrice * nights + extrasTotal;

    // Generate new confirmation number
    const year = new Date().getFullYear();
    const num = String(bookings.length + 11).padStart(3, '0');
    const confirmationNumber = `BK-${year}-${num}`;

    // Create the copied booking
    const newBooking: Booking = {
      id: `b${Date.now()}`,
      confirmationNumber,
      guestFirstName: copyBookingForm.guestFirstName,
      guestLastName: copyBookingForm.guestLastName,
      guestEmail: copyBookingForm.guestEmail,
      guestPhone: copyBookingForm.guestPhone,
      resourceId: copyBookingForm.resourceId,
      resourceName: selectedResource?.name || copyBookingModal.resourceName,
      resourceTypeName: selectedResource?.typeName || copyBookingModal.resourceTypeName,
      startDate,
      endDate,
      status: 'pending',
      paymentStatus: 'unpaid',
      totalAmount,
      amountPaid: 0,
      guestCount: copyBookingForm.adults + copyBookingForm.children,
      adults: copyBookingForm.adults,
      children: copyBookingForm.children,
      createdAt: new Date(),
      extras: copyBookingForm.extras.length > 0 ? copyBookingForm.extras : undefined,
      guestNotes: copyBookingForm.guestNotes || undefined,
      adminNotes: `Copied from booking ${copyBookingModal.confirmationNumber}`,
      auditHistory: [
        {
          action: 'created',
          timestamp: new Date(),
          user: 'Admin User',
          details: `Booking copied from ${copyBookingModal.confirmationNumber}`
        }
      ]
    };

    setBookings(prev => [newBooking, ...prev]);
    setCopyBookingModal(null);

    // Show success toast
    toast.success(`Booking ${confirmationNumber} created successfully`, {
      description: `Copied from ${copyBookingModal.confirmationNumber}`,
    });

    // Show the newly created booking in detail view
    setSelectedBooking(newBooking);
  };

  // Generate Invoice for a booking
  const handleGenerateInvoice = async (booking: Booking) => {
    setInvoiceBooking(booking);
    setShowInvoiceModal(true);
    setIsGeneratingInvoice(true);

    // Check if invoice already exists for this booking
    const existingInvoices = getInvoicesByBookingId(booking.id);
    if (existingInvoices.length > 0 && existingInvoices[0]) {
      // Show existing invoice
      setGeneratedInvoice(existingInvoices[0]);
      setIsGeneratingInvoice(false);
      return;
    }

    // Calculate nights
    const nights = Math.round((booking.endDate.getTime() - booking.startDate.getTime()) / (1000 * 60 * 60 * 24));
    const nightlyRate = Math.round((booking.totalAmount - (booking.extras?.reduce((sum, e) => sum + e.price, 0) || 0)) / nights);

    // Build line items
    const lineItems: InvoiceLineItem[] = [
      {
        description: `${booking.resourceName} - ${nights} night${nights !== 1 ? 's' : ''}`,
        quantity: nights,
        unitPrice: nightlyRate,
        total: nightlyRate * nights,
      },
    ];

    // Add extras
    if (booking.extras && booking.extras.length > 0) {
      booking.extras.forEach(extra => {
        lineItems.push({
          description: extra.name,
          quantity: extra.quantity,
          unitPrice: extra.price / extra.quantity,
          total: extra.price,
        });
      });
    }

    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));

    try {
      const invoice = createInvoice({
        organizationId: currentOrg.id,
        bookingId: booking.id,
        confirmationNumber: booking.confirmationNumber,
        guestName: `${booking.guestFirstName} ${booking.guestLastName}`,
        guestEmail: booking.guestEmail,
        guestPhone: booking.guestPhone,
        guestAddress: booking.guestAddress,
        lineItems,
        resourceName: booking.resourceName,
        checkInDate: booking.startDate,
        checkOutDate: booking.endDate,
        amountPaid: booking.amountPaid,
      });

      setGeneratedInvoice(invoice);
      toast.success('Invoice generated successfully');
    } catch {
      toast.error('Failed to generate invoice');
    } finally {
      setIsGeneratingInvoice(false);
    }
  };

  // Send invoice by email
  const handleSendInvoice = async () => {
    if (!generatedInvoice) return;

    setIsSendingInvoice(true);

    // Simulate sending email
    await new Promise(resolve => setTimeout(resolve, 1000));

    try {
      sendInvoice(generatedInvoice.id);
      setGeneratedInvoice({ ...generatedInvoice, status: 'sent', sentAt: new Date() });
      toast.success(`Invoice sent to ${generatedInvoice.guestEmail}`);
    } catch {
      toast.error('Failed to send invoice');
    } finally {
      setIsSendingInvoice(false);
    }
  };

  // Download invoice as PDF with professional styling
  const handleDownloadInvoice = () => {
    if (!generatedInvoice) return;

    const invoiceSettings = getInvoiceSettings(currentOrg.id);
    downloadInvoicePDF(generatedInvoice, invoiceSettings);
    toast.success('Invoice PDF generated - use browser print dialog to save as PDF');
  };

  // Filter and search bookings
  const filteredBookings = useMemo(() => {
    let result = [...bookings];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (booking) =>
          booking.guestFirstName.toLowerCase().includes(query) ||
          booking.guestLastName.toLowerCase().includes(query) ||
          booking.guestEmail.toLowerCase().includes(query) ||
          booking.confirmationNumber.toLowerCase().includes(query) ||
          booking.guestPhone.includes(query)
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      result = result.filter((booking) => booking.status === statusFilter);
    }

    // Resource type filter
    if (resourceTypeFilter !== 'all') {
      result = result.filter((booking) => booking.resourceTypeName === resourceTypeFilter);
    }

    // Has pets filter
    if (hasPetsFilter !== 'all') {
      const bookingsWithPets = getBookingsWithPets('demo-campground');
      if (hasPetsFilter === 'yes') {
        result = result.filter((booking) => bookingsWithPets.includes(booking.confirmationNumber));
      } else {
        result = result.filter((booking) => !bookingsWithPets.includes(booking.confirmationNumber));
      }
    }

    // Has vehicles filter
    if (hasVehiclesFilter !== 'all') {
      const bookingsWithVehicles = getBookingsWithVehicles('demo-campground');
      if (hasVehiclesFilter === 'yes') {
        result = result.filter((booking) => bookingsWithVehicles.includes(booking.confirmationNumber));
      } else {
        result = result.filter((booking) => !bookingsWithVehicles.includes(booking.confirmationNumber));
      }
    }

    // License plate search
    if (licensePlateSearch.trim()) {
      const searchTerm = licensePlateSearch.toLowerCase().replace(/[-\s]/g, '');
      result = result.filter((booking) => {
        const vehicleInfo = getBookingVehicles(booking.confirmationNumber);
        if (!vehicleInfo) return false;
        return vehicleInfo.vehicles.some(v => {
          const plate = v.licensePlate.toLowerCase().replace(/[-\s]/g, '');
          return plate.includes(searchTerm);
        }) || vehicleInfo.vehicles.some(v =>
          v.towedVehicle?.licensePlate.toLowerCase().replace(/[-\s]/g, '').includes(searchTerm)
        );
      });
    }

    // Sort
    result.sort((a, b) => {
      let aVal: string | number | Date = a[sortField as keyof typeof a] as string | number | Date;
      let bVal: string | number | Date = b[sortField as keyof typeof b] as string | number | Date;

      if (aVal instanceof Date && bVal instanceof Date) {
        aVal = aVal.getTime();
        bVal = bVal.getTime();
      }

      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }

      return sortDirection === 'asc'
        ? (aVal as number) - (bVal as number)
        : (bVal as number) - (aVal as number);
    });

    return result;
  }, [bookings, searchQuery, statusFilter, resourceTypeFilter, hasPetsFilter, hasVehiclesFilter, licensePlateSearch, sortField, sortDirection]);

  // Calculate paginated bookings
  const totalFilteredCount = filteredBookings.length;
  const totalPages = Math.ceil(totalFilteredCount / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedBookings = filteredBookings.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, resourceTypeFilter, hasPetsFilter, hasVehiclesFilter, licensePlateSearch]);

  // Pagination handlers
  const handlePreviousPage = () => {
    setCurrentPage((prev) => Math.max(1, prev - 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(totalPages, prev + 1));
  };

  const handleFirstPage = () => {
    setCurrentPage(1);
  };

  const handleLastPage = () => {
    setCurrentPage(totalPages);
  };

  const handleItemsPerPageChange = (newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1); // Reset to first page when changing items per page
  };

  const toggleBookingSelection = (bookingId: string) => {
    setSelectedBookings((prev) =>
      prev.includes(bookingId) ? prev.filter((id) => id !== bookingId) : [...prev, bookingId]
    );
  };

  const toggleAllSelections = () => {
    if (selectedBookings.length === filteredBookings.length) {
      setSelectedBookings([]);
    } else {
      setSelectedBookings(filteredBookings.map((b) => b.id));
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setResourceTypeFilter('all');
    setHasPetsFilter('all');
    setHasVehiclesFilter('all');
    setLicensePlateSearch('');
  };

  const hasActiveFilters = searchQuery || statusFilter !== 'all' || resourceTypeFilter !== 'all' || hasPetsFilter !== 'all' || hasVehiclesFilter !== 'all' || licensePlateSearch;

  // Handle bulk status change
  const handleBulkStatusChange = async () => {
    if (!bulkStatusTarget || selectedBookings.length === 0) return;

    setIsUpdatingBulkStatus(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800));

    // Update the bookings
    setBookings(prev => prev.map(booking => {
      if (selectedBookings.includes(booking.id)) {
        return {
          ...booking,
          status: bulkStatusTarget,
          auditHistory: [
            ...(booking.auditHistory || []),
            {
              action: bulkStatusTarget,
              timestamp: new Date(),
              user: 'Admin User',
              details: `Status changed to ${bulkStatusTarget} (bulk operation)`
            }
          ]
        };
      }
      return booking;
    }));

    // Reset state
    setIsUpdatingBulkStatus(false);
    setShowBulkStatusConfirm(false);
    setBulkStatusTarget('');
    setSelectedBookings([]);
  };

  // Available statuses for bulk change
  const bulkStatusOptions = [
    { value: 'pending', label: 'Pending' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'active', label: 'Active' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
  ];

  // Calculate refund based on cancellation policy
  const calculateRefund = (booking: Booking): { refundAmount: number; refundPercent: number; policyMessage: string } => {
    const now = new Date();
    const checkIn = new Date(booking.startDate);
    const daysUntilCheckIn = Math.ceil((checkIn.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    // Cancellation policy:
    // - 7+ days before check-in: 100% refund
    // - 3-6 days before check-in: 50% refund
    // - 1-2 days before check-in: 25% refund
    // - Same day or after check-in: No refund

    let refundPercent = 0;
    let policyMessage = '';

    if (daysUntilCheckIn >= 7) {
      refundPercent = 100;
      policyMessage = `Full refund - ${daysUntilCheckIn} days until check-in`;
    } else if (daysUntilCheckIn >= 3) {
      refundPercent = 50;
      policyMessage = `50% refund - ${daysUntilCheckIn} days until check-in`;
    } else if (daysUntilCheckIn >= 1) {
      refundPercent = 25;
      policyMessage = `25% refund - ${daysUntilCheckIn} day${daysUntilCheckIn > 1 ? 's' : ''} until check-in`;
    } else {
      refundPercent = 0;
      policyMessage = 'No refund - check-in date has passed or is today';
    }

    const refundAmount = (booking.amountPaid * refundPercent) / 100;

    return { refundAmount, refundPercent, policyMessage };
  };

  // Export bookings to CSV
  const exportToCSV = () => {
    // Use filtered bookings (respects current filters)
    const dataToExport = filteredBookings;

    if (dataToExport.length === 0) {
      toast.error('No bookings to export');
      return;
    }

    // Define CSV headers matching test requirements
    const headers = [
      'Confirmation Number',
      'Guest First Name',
      'Guest Last Name',
      'Guest Email',
      'Guest Phone',
      'Resource Name',
      'Resource Type',
      'Check-In Date',
      'Check-Out Date',
      'Number of Nights',
      'Adults',
      'Children',
      'Total Guests',
      'Status',
      'Payment Status',
      'Total Amount',
      'Amount Paid',
      'Balance Due',
      'Created Date'
    ];

    // Format date for CSV (YYYY-MM-DD)
    const formatDate = (date: Date) => {
      const d = new Date(date);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };

    // Calculate nights
    const calculateNights = (start: Date, end: Date) => {
      const startDate = new Date(start);
      const endDate = new Date(end);
      return Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    };

    // Build CSV rows
    const rows = dataToExport.map(booking => [
      booking.confirmationNumber,
      booking.guestFirstName,
      booking.guestLastName,
      booking.guestEmail,
      booking.guestPhone,
      booking.resourceName,
      booking.resourceTypeName,
      formatDate(booking.startDate),
      formatDate(booking.endDate),
      calculateNights(booking.startDate, booking.endDate),
      booking.adults,
      booking.children,
      booking.guestCount,
      formatStatus(booking.status),
      formatStatus(booking.paymentStatus),
      booking.totalAmount.toFixed(2),
      booking.amountPaid.toFixed(2),
      (booking.totalAmount - booking.amountPaid).toFixed(2),
      formatDate(booking.createdAt)
    ]);

    // Escape CSV values
    const escapeCSV = (value: string | number) => {
      const str = String(value);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    // Build CSV content
    const csvContent = [
      headers.map(escapeCSV).join(','),
      ...rows.map(row => row.map(escapeCSV).join(','))
    ].join('\n');

    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    // Generate filename with date
    const now = new Date();
    const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
    const filename = `bookings_export_${dateStr}.csv`;

    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success(`Exported ${dataToExport.length} bookings to ${filename}`);
  };

  // Open cancel booking modal
  const openCancelModal = (booking: Booking) => {
    setCancellingBooking(booking);
    setCancelReason('');
    setShowCancelModal(true);
  };

  // Handle booking cancellation
  const handleCancelBooking = async () => {
    if (!cancellingBooking) return;

    setIsCancelling(true);

    // Simulate API call for cancellation and refund processing
    await new Promise(resolve => setTimeout(resolve, 1500));

    const { refundAmount, refundPercent } = calculateRefund(cancellingBooking);

    // Update the booking
    setBookings(prev => prev.map(booking => {
      if (booking.id === cancellingBooking.id) {
        const updatedPayments = [
          ...(booking.payments || []),
        ];

        // Add refund payment record if there's a refund
        if (refundAmount > 0) {
          updatedPayments.push({
            id: `refund-${Date.now()}`,
            date: new Date(),
            amount: -refundAmount,
            method: 'Refund',
            status: 'refunded'
          });
        }

        return {
          ...booking,
          status: 'cancelled',
          paymentStatus: refundAmount > 0 ? 'refunded' : booking.paymentStatus,
          amountPaid: booking.amountPaid - refundAmount,
          payments: updatedPayments,
          auditHistory: [
            ...(booking.auditHistory || []),
            {
              action: 'cancelled',
              timestamp: new Date(),
              user: 'Admin User',
              details: cancelReason ? `Cancelled: ${cancelReason}` : 'Booking cancelled by admin'
            },
            ...(refundAmount > 0 ? [{
              action: 'refund',
              timestamp: new Date(),
              user: 'System',
              details: `Refund of ${formatCurrency(refundAmount)} (${refundPercent}%) processed via Stripe`
            }] : [])
          ]
        };
      }
      return booking;
    }));

    // Close modals and reset state
    setIsCancelling(false);
    setShowCancelModal(false);
    setCancellingBooking(null);
    setCancelReason('');
    setSelectedBooking(null);
  };

  // Open record payment modal
  const openRecordPaymentModal = (booking: Booking) => {
    const balanceDue = booking.totalAmount - booking.amountPaid;
    setRecordPaymentBooking(booking);
    setRecordPaymentAmount(balanceDue.toFixed(2));
    setRecordPaymentMethod('cash');
    setRecordPaymentNotes('');
    setShowRecordPaymentModal(true);
  };

  // Handle record payment
  const handleRecordPayment = async () => {
    if (!recordPaymentBooking) return;

    const amount = parseFloat(recordPaymentAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid payment amount');
      return;
    }

    const balanceDue = recordPaymentBooking.totalAmount - recordPaymentBooking.amountPaid;
    if (amount > balanceDue + 0.01) {
      toast.error(`Payment amount cannot exceed balance due of ${formatCurrency(balanceDue)}`);
      return;
    }

    setIsRecordingPayment(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800));

    // Update the booking
    setBookings(prev => prev.map(booking => {
      if (booking.id === recordPaymentBooking.id) {
        const newAmountPaid = booking.amountPaid + amount;
        const isPaidInFull = newAmountPaid >= booking.totalAmount - 0.01;

        const newPayment = {
          id: `payment-${Date.now()}`,
          date: new Date(),
          amount: amount,
          method: recordPaymentMethod === 'cash' ? 'Cash' : recordPaymentMethod === 'card' ? 'Credit Card' : recordPaymentMethod === 'check' ? 'Check' : 'Bank Transfer',
          status: 'completed' as const
        };

        return {
          ...booking,
          amountPaid: newAmountPaid,
          paymentStatus: isPaidInFull ? 'paid' : 'deposit_paid',
          payments: [...(booking.payments || []), newPayment],
          auditHistory: [
            ...(booking.auditHistory || []),
            {
              action: 'payment',
              timestamp: new Date(),
              user: 'Admin User',
              details: `${isPaidInFull ? 'Final payment' : 'Partial payment'} of ${formatCurrency(amount)} recorded (${newPayment.method})${recordPaymentNotes ? ` - ${recordPaymentNotes}` : ''}`
            }
          ]
        };
      }
      return booking;
    }));

    // Update selected booking if it's the same one
    if (selectedBooking && selectedBooking.id === recordPaymentBooking.id) {
      const newAmountPaid = selectedBooking.amountPaid + amount;
      const isPaidInFull = newAmountPaid >= selectedBooking.totalAmount - 0.01;
      setSelectedBooking({
        ...selectedBooking,
        amountPaid: newAmountPaid,
        paymentStatus: isPaidInFull ? 'paid' : 'deposit_paid',
        payments: [
          ...(selectedBooking.payments || []),
          {
            id: `payment-${Date.now()}`,
            date: new Date(),
            amount: amount,
            method: recordPaymentMethod === 'cash' ? 'Cash' : recordPaymentMethod === 'card' ? 'Credit Card' : recordPaymentMethod === 'check' ? 'Check' : 'Bank Transfer',
            status: 'completed'
          }
        ]
      });
    }

    // Close modal and reset state
    setIsRecordingPayment(false);
    setShowRecordPaymentModal(false);
    setRecordPaymentBooking(null);
    setRecordPaymentAmount('');
    setRecordPaymentNotes('');

    toast.success('Payment recorded successfully', {
      description: `${formatCurrency(amount)} recorded for ${recordPaymentBooking.confirmationNumber}`
    });
  };

  return (
    <div className="h-full">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bookings</h1>
          <div className="flex items-center gap-3">
            <p className="text-sm text-gray-500">
              Manage all reservations ({filteredBookings.length} of {bookings.length})
            </p>
            <span className="inline-flex items-center gap-1 rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600" title={`All times displayed in ${timezoneInfo.name}`}>
              <Clock className="h-3 w-3" />
              {timezoneInfo.abbr}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={exportToCSV}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
          >
            <Download className="h-4 w-4" />
            Export
          </button>
          <button
            onClick={() => setShowNewBookingModal(true)}
            className="flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0a3d2e]"
          >
            <Plus className="h-4 w-4" />
            New Booking
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="mb-4 flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Search */}
        <div className="relative flex-1" style={{ maxWidth: '400px' }}>
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, email, phone, or confirmation #..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-gray-200 py-2 pl-9 pr-4 text-sm placeholder:text-gray-400 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Status Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="appearance-none rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-8 text-sm text-gray-700 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>

          {/* Resource Type Filter */}
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <select
              value={resourceTypeFilter}
              onChange={(e) => setResourceTypeFilter(e.target.value)}
              className="appearance-none rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-8 text-sm text-gray-700 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
            >
              {resourceTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>

          {/* Has Pets Filter */}
          <div className="relative">
            <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            <select
              value={hasPetsFilter}
              onChange={(e) => setHasPetsFilter(e.target.value as 'all' | 'yes' | 'no')}
              className="appearance-none rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-8 text-sm text-gray-700 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
            >
              <option value="all">All (Pets)</option>
              <option value="yes">Has Pets</option>
              <option value="no">No Pets</option>
            </select>
            <ChevronDown className="absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>

          {/* Has Vehicles Filter */}
          <div className="relative">
            <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
            </svg>
            <select
              value={hasVehiclesFilter}
              onChange={(e) => setHasVehiclesFilter(e.target.value as 'all' | 'yes' | 'no')}
              className="appearance-none rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-8 text-sm text-gray-700 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
            >
              <option value="all">All (Vehicles)</option>
              <option value="yes">Has Vehicles</option>
              <option value="no">No Vehicles</option>
            </select>
            <ChevronDown className="absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>

          {/* License Plate Search */}
          <div className="relative">
            <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
            <input
              type="text"
              value={licensePlateSearch}
              onChange={(e) => setLicensePlateSearch(e.target.value.toUpperCase())}
              placeholder="License Plate..."
              className="w-32 rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
            />
          </div>

          {/* Clear Filters */}
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
            >
              <XIcon className="h-4 w-4" />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Bulk Actions Bar */}
      {selectedBookings.length > 0 && (
        <div className="mb-4 flex items-center gap-4 rounded-lg border border-blue-200 bg-blue-50 p-3">
          <span className="text-sm font-medium text-blue-800">
            {selectedBookings.length} booking{selectedBookings.length > 1 ? 's' : ''} selected
          </span>
          <div className="relative">
            <button
              onClick={() => setShowBulkStatusDropdown(!showBulkStatusDropdown)}
              className="flex items-center gap-1 text-sm font-medium text-blue-700 hover:text-blue-900"
            >
              Change Status
              <ChevronDown className="h-4 w-4" />
            </button>
            {showBulkStatusDropdown && (
              <div className="absolute left-0 top-full z-20 mt-1 w-40 rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
                {bulkStatusOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => {
                      setBulkStatusTarget(option.value);
                      setShowBulkStatusDropdown(false);
                      setShowBulkStatusConfirm(true);
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button className="text-sm font-medium text-blue-700 hover:text-blue-900">
            Export Selected
          </button>
          <button
            onClick={() => setSelectedBookings([])}
            className="ml-auto text-sm text-blue-600 hover:text-blue-800"
          >
            Clear selection
          </button>
        </div>
      )}

      {/* Bookings Table */}
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={
                      selectedBookings.length === paginatedBookings.length &&
                      paginatedBookings.length > 0
                    }
                    onChange={toggleAllSelections}
                    className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                  />
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                  Confirmation #
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                  Guest
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                  Resource
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                  Dates
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                  Payment
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wide text-gray-500">
                  Amount
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wide text-gray-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {paginatedBookings.map((booking) => {
                const statusColors = bookingStatusColors[booking.status] || { bg: 'bg-gray-100', text: 'text-gray-800' };
                const paymentColors = paymentStatusColors[booking.paymentStatus] || { bg: 'bg-gray-100', text: 'text-gray-800' };

                return (
                  <tr
                    key={booking.id}
                    className={`hover:bg-gray-50 cursor-context-menu ${
                      selectedBookings.includes(booking.id) ? 'bg-blue-50' : ''
                    }`}
                    onContextMenu={(e) => handleContextMenu(e, booking)}
                  >
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedBookings.includes(booking.id)}
                        onChange={() => toggleBookingSelection(booking.id)}
                        className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-sm font-medium text-gray-900">
                        {booking.confirmationNumber}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <div className="font-medium text-gray-900">
                          {booking.guestFirstName} {booking.guestLastName}
                        </div>
                        <div className="text-sm text-gray-500">{booking.guestEmail}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <div className="font-medium text-gray-900">{booking.resourceName}</div>
                        <div className="text-sm text-gray-500">{booking.resourceTypeName}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm">
                        <div className="text-gray-900">{formatDate(booking.startDate)}</div>
                        <div className="text-gray-500">to {formatDate(booking.endDate)}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${statusColors.bg} ${statusColors.text}`}
                        role="status"
                        aria-label={`Booking status: ${booking.status}`}
                      >
                        {formatStatus(booking.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${paymentColors.bg} ${paymentColors.text}`}
                        role="status"
                        aria-label={`Payment status: ${booking.paymentStatus === 'deposit_paid' ? 'Deposit paid' : booking.paymentStatus === 'paid' ? 'Paid in full' : booking.paymentStatus}`}
                      >
                        {booking.paymentStatus === 'paid'
                          ? 'Paid'
                          : booking.paymentStatus === 'deposit_paid'
                          ? 'Deposit'
                          : booking.paymentStatus.charAt(0).toUpperCase() +
                            booking.paymentStatus.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="text-sm">
                        <div className="font-medium text-gray-900">
                          {formatCurrency(booking.totalAmount)}
                        </div>
                        {booking.amountPaid < booking.totalAmount && (
                          <div className="text-gray-500">
                            Paid: {formatCurrency(booking.amountPaid)}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setSelectedBooking(booking)}
                          className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                          aria-label={`View details for booking ${booking.confirmationNumber}`}
                        >
                          <Eye className="h-4 w-4" aria-hidden="true" />
                          <span className="sr-only">View details</span>
                        </button>
                        <button
                          className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                          aria-label={`Edit booking ${booking.confirmationNumber}`}
                        >
                          <Edit className="h-4 w-4" aria-hidden="true" />
                          <span className="sr-only">Edit</span>
                        </button>
                        <div className="relative">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActionMenuBooking(actionMenuBooking === booking.id ? null : booking.id);
                            }}
                            className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                            aria-label={`More actions for booking ${booking.confirmationNumber}`}
                            aria-haspopup="true"
                            aria-expanded={actionMenuBooking === booking.id}
                          >
                            <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                            <span className="sr-only">More actions</span>
                          </button>

                          {/* Action Menu Dropdown */}
                          {actionMenuBooking === booking.id && (
                            <div
                              className="absolute right-0 top-full z-50 mt-1 w-48 rounded-lg border border-gray-200 bg-white py-1 shadow-lg"
                              role="menu"
                              aria-orientation="vertical"
                              onMouseLeave={() => setActionMenuBooking(null)}
                            >
                              <button
                                onClick={() => handleOpenCopyBooking(booking)}
                                className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                                role="menuitem"
                              >
                                <Copy className="h-4 w-4" aria-hidden="true" />
                                Copy Booking
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedBooking(booking);
                                  setActionMenuBooking(null);
                                }}
                                className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                                role="menuitem"
                              >
                                <Eye className="h-4 w-4" aria-hidden="true" />
                                View Details
                              </button>
                              <button
                                onClick={() => {
                                  // Email guest functionality
                                  window.location.href = `mailto:${booking.guestEmail}?subject=Regarding your booking ${booking.confirmationNumber}`;
                                  setActionMenuBooking(null);
                                }}
                                className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                                role="menuitem"
                              >
                                <MailIcon className="h-4 w-4" aria-hidden="true" />
                                Email Guest
                              </button>
                              {booking.status !== 'cancelled' && (
                                <>
                                  <div className="my-1 border-t border-gray-100" />
                                  <button
                                    onClick={() => {
                                      openCancelModal(booking);
                                      setActionMenuBooking(null);
                                    }}
                                    className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                                    role="menuitem"
                                  >
                                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                                    Cancel Booking
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredBookings.length === 0 && (
            <div className="py-12 text-center">
              <CheckSquare className="mx-auto h-12 w-12 text-gray-300" />
              <h3 className="mt-4 text-sm font-medium text-gray-900">No bookings found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {hasActiveFilters
                  ? 'Try adjusting your search or filters'
                  : 'Get started by creating a new booking'}
              </p>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="mt-4 text-sm font-medium text-[#06251c] hover:underline"
                >
                  Clear all filters
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Pagination */}
      {totalFilteredCount > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Showing {startIndex + 1}-{Math.min(endIndex, totalFilteredCount)} of {totalFilteredCount} bookings
            </p>
            {/* Items per page selector */}
            <div className="flex items-center gap-2">
              <label htmlFor="itemsPerPage" className="text-sm text-gray-500 dark:text-gray-400">
                Per page:
              </label>
              <select
                id="itemsPerPage"
                value={itemsPerPage}
                onChange={(e) => handleItemsPerPageChange(Number(e.target.value))}
                className="rounded-lg border border-gray-200 bg-white px-2 py-1 text-sm text-gray-700 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {/* First page button */}
            <button
              onClick={handleFirstPage}
              disabled={currentPage === 1}
              className="rounded-lg border border-gray-200 p-1.5 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              aria-label="Go to first page"
            >
              <ChevronsLeft className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">First page</span>
            </button>
            {/* Previous page button */}
            <button
              onClick={handlePreviousPage}
              disabled={currentPage === 1}
              className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              aria-label={`Go to previous page (page ${Math.max(1, currentPage - 1)})`}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Previous
            </button>
            {/* Page indicator */}
            <nav aria-label="Pagination" className="flex items-center gap-1 px-2">
              <span className="text-sm text-gray-600 dark:text-gray-300" aria-current="page">
                Page{' '}
                <span className="font-medium text-gray-900 dark:text-white">{currentPage}</span>
                {' '}of{' '}
                <span className="font-medium text-gray-900 dark:text-white">{totalPages}</span>
              </span>
            </nav>
            {/* Next page button */}
            <button
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
              className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              aria-label={`Go to next page (page ${Math.min(totalPages, currentPage + 1)})`}
            >
              Next
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
            {/* Last page button */}
            <button
              onClick={handleLastPage}
              disabled={currentPage === totalPages}
              className="rounded-lg border border-gray-200 p-1.5 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              aria-label={`Go to last page (page ${totalPages})`}
            >
              <ChevronsRight className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">Last page</span>
            </button>
          </div>
        </div>
      )}

      {/* Context Menu */}
      {contextMenu && (
        <div
          className="fixed z-[100] bg-white rounded-lg shadow-lg border border-gray-200 py-1 min-w-[180px]"
          style={{
            left: `${contextMenu.x}px`,
            top: `${contextMenu.y}px`,
          }}
          role="menu"
          aria-label="Booking context menu"
        >
          <button
            onClick={() => {
              handleOpenCopyBooking(contextMenu.booking);
              setContextMenu(null);
            }}
            className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            role="menuitem"
          >
            <Copy className="h-4 w-4" />
            Copy Booking
          </button>
          <button
            onClick={() => {
              setSelectedBooking(contextMenu.booking);
              setContextMenu(null);
            }}
            className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            role="menuitem"
          >
            <Eye className="h-4 w-4" />
            View Details
          </button>
          <button
            onClick={() => {
              // Simulate sending email to guest
              toast.success(`Email sent to ${contextMenu.booking.guestEmail}`);
              setContextMenu(null);
            }}
            className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            role="menuitem"
          >
            <Mail className="h-4 w-4" />
            Email Guest
          </button>
          <div className="my-1 border-t border-gray-100" />
          <button
            onClick={() => {
              setCancellingBooking(contextMenu.booking);
              setShowCancelModal(true);
              setContextMenu(null);
            }}
            className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
            role="menuitem"
          >
            <Trash2 className="h-4 w-4" />
            Cancel Booking
          </button>
        </div>
      )}

      {/* Booking Detail Panel */}
      {selectedBooking && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40 bg-black/30"
            aria-hidden="true"
            onClick={() => {
              setSelectedBooking(null);
              setShowAuditHistory(false);
            }}
          />

          {/* Detail Panel */}
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-detail-title"
            aria-describedby="booking-detail-description"
            className="fixed inset-y-0 right-0 z-50 overflow-y-auto bg-white shadow-xl"
            style={{ width: '576px', maxWidth: '100vw' }}
          >
            {/* Panel Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 id="booking-detail-title" className="text-lg font-semibold text-gray-900">
                    {selectedBooking.confirmationNumber}
                  </h2>
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                      bookingStatusColors[selectedBooking.status]?.bg || 'bg-gray-100'
                    } ${bookingStatusColors[selectedBooking.status]?.text || 'text-gray-800'}`}
                    role="status"
                    aria-label={`Booking status: ${selectedBooking.status}`}
                  >
                    {formatStatus(selectedBooking.status)}
                  </span>
                </div>
                <p id="booking-detail-description" className="text-sm text-gray-500">Booking Details</p>
                {/* Hold Expiration Warning */}
                {(selectedBooking.status === 'hold' || selectedBooking.status === 'tentative') && selectedBooking.holdExpiresAt && (
                  <div className={`mt-2 flex items-center gap-2 text-xs ${
                    new Date(selectedBooking.holdExpiresAt) < new Date()
                      ? 'text-red-600'
                      : 'text-amber-600'
                  }`}>
                    <Clock className="h-3 w-3" />
                    {new Date(selectedBooking.holdExpiresAt) < new Date() ? (
                      <span>Hold expired - awaiting release or confirmation</span>
                    ) : (
                      <span>
                        Expires: {new Date(selectedBooking.holdExpiresAt).toLocaleString()}
                      </span>
                    )}
                  </div>
                )}
              </div>
              <button
                onClick={() => {
                  setSelectedBooking(null);
                  setShowAuditHistory(false);
                }}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                aria-label="Close booking details"
              >
                <XIcon className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Guest Information */}
              <div className="rounded-lg border border-gray-200 bg-white p-4">
                <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900">
                  <User className="h-4 w-4 text-gray-500" />
                  Guest Information
                </h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#06251c] text-white font-medium">
                      {selectedBooking.guestFirstName.charAt(0)}{selectedBooking.guestLastName.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {selectedBooking.guestFirstName} {selectedBooking.guestLastName}
                      </p>
                      <p className="text-sm text-gray-500">
                        {selectedBooking.adults} adult{selectedBooking.adults !== 1 ? 's' : ''}
                        {selectedBooking.children > 0 && `, ${selectedBooking.children} child${selectedBooking.children !== 1 ? 'ren' : ''}`}
                      </p>
                    </div>
                  </div>
                  <div className="grid gap-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Mail className="h-4 w-4" />
                      <a href={`mailto:${selectedBooking.guestEmail}`} className="hover:text-[#06251c] hover:underline">
                        {selectedBooking.guestEmail}
                      </a>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Phone className="h-4 w-4" />
                      <a href={`tel:${selectedBooking.guestPhone}`} className="hover:text-[#06251c] hover:underline">
                        {selectedBooking.guestPhone}
                      </a>
                    </div>
                    {selectedBooking.guestAddress && (
                      <div className="flex items-start gap-2 text-gray-600">
                        <MapPin className="h-4 w-4 mt-0.5" />
                        <span>{selectedBooking.guestAddress}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Pet Information */}
              <BookingPetInfo confirmationNumber={selectedBooking.confirmationNumber} />

              {/* Vehicle Information */}
              <BookingVehicleInfo confirmationNumber={selectedBooking.confirmationNumber} />

              {/* Emergency Contact Information */}
              <BookingEmergencyContactInfo confirmationNumber={selectedBooking.confirmationNumber} />

              {/* Security Deposit Information */}
              <BookingSecurityDepositInfo confirmationNumber={selectedBooking.confirmationNumber} />

              {/* Payment Retry Information */}
              <BookingPaymentRetryInfo bookingId={selectedBooking.id} />

              {/* Resource & Dates */}
              <div className="rounded-lg border border-gray-200 bg-white p-4">
                <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  Reservation Details
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Resource</span>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">{selectedBooking.resourceName}</p>
                      <p className="text-gray-500">{selectedBooking.resourceTypeName}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">{labels.checkInLabel}</span>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">{formatDate(selectedBooking.startDate)}</p>
                      <p className="text-gray-500">After 3:00 PM</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">{labels.checkOutLabel}</span>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">{formatDate(selectedBooking.endDate)}</p>
                      <p className="text-gray-500">By 11:00 AM</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Duration</span>
                    <p className="font-medium text-gray-900">
                      {Math.round((selectedBooking.endDate.getTime() - selectedBooking.startDate.getTime()) / (1000 * 60 * 60 * 24))} nights
                    </p>
                  </div>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="rounded-lg border border-gray-200 bg-white p-4">
                <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900">
                  <DollarSign className="h-4 w-4 text-gray-500" />
                  Price Breakdown
                </h3>
                <div className="space-y-2 text-sm">
                  {selectedBooking.extras && selectedBooking.extras.length > 0 ? (
                    <>
                      <div className="flex items-center justify-between text-gray-600">
                        <span>Stay cost</span>
                        <span>{formatCurrency(selectedBooking.totalAmount - selectedBooking.extras.reduce((sum, e) => sum + e.price, 0))}</span>
                      </div>
                      {selectedBooking.extras.map((extra, idx) => (
                        <div key={idx} className="flex items-center justify-between text-gray-600">
                          <span className="flex items-center gap-1">
                            <Package className="h-3 w-3" />
                            {extra.name} {extra.quantity > 1 && `(×${extra.quantity})`}
                          </span>
                          <span>{formatCurrency(extra.price)}</span>
                        </div>
                      ))}
                    </>
                  ) : (
                    <div className="flex items-center justify-between text-gray-600">
                      <span>Stay cost</span>
                      <span>{formatCurrency(selectedBooking.totalAmount)}</span>
                    </div>
                  )}
                  <div className="border-t border-gray-100 pt-2 mt-2">
                    <div className="flex items-center justify-between font-medium text-gray-900">
                      <span>Total</span>
                      <span>{formatCurrency(selectedBooking.totalAmount)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Status */}
              <div className="rounded-lg border border-gray-200 bg-white p-4">
                <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900">
                  <CreditCard className="h-4 w-4 text-gray-500" />
                  Payment Information
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Payment Status</span>
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                        paymentStatusColors[selectedBooking.paymentStatus]?.bg || 'bg-gray-100'
                      } ${paymentStatusColors[selectedBooking.paymentStatus]?.text || 'text-gray-800'}`}
                    >
                      {selectedBooking.paymentStatus === 'paid'
                        ? 'Paid in Full'
                        : selectedBooking.paymentStatus === 'deposit_paid'
                        ? 'Deposit Paid'
                        : selectedBooking.paymentStatus.charAt(0).toUpperCase() + selectedBooking.paymentStatus.slice(1)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Amount Paid</span>
                    <span className="font-medium text-green-600">{formatCurrency(selectedBooking.amountPaid)}</span>
                  </div>
                  {selectedBooking.amountPaid < selectedBooking.totalAmount && (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-500">Balance Due</span>
                        <span className="font-medium text-amber-600">
                          {formatCurrency(selectedBooking.totalAmount - selectedBooking.amountPaid)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-500">Due By</span>
                        <span className="font-medium text-gray-900">
                          {depositSettings.balanceDueDays === 0
                            ? 'At check-in'
                            : formatDate(getBalanceDueDate(selectedBooking.startDate, depositSettings.balanceDueDays))}
                        </span>
                      </div>
                      {/* Late Fee Indicator */}
                      {(() => {
                        const dueDate = getBalanceDueDate(selectedBooking.startDate, depositSettings.balanceDueDays);
                        const isOverdue = new Date() > dueDate && selectedBooking.amountPaid < selectedBooking.totalAmount;
                        const gracePeriodDays = 7; // Default grace period
                        const gracePeriodEnd = new Date(dueDate);
                        gracePeriodEnd.setDate(gracePeriodEnd.getDate() + gracePeriodDays);
                        const isPastGracePeriod = new Date() > gracePeriodEnd;

                        if (isOverdue) {
                          return (
                            <div className={`mt-2 rounded-lg p-2 ${isPastGracePeriod ? 'bg-red-50 border border-red-200' : 'bg-amber-50 border border-amber-200'}`}>
                              <div className="flex items-center gap-2">
                                <Clock className={`h-4 w-4 ${isPastGracePeriod ? 'text-red-500' : 'text-amber-500'}`} />
                                <div className="flex-1">
                                  <p className={`text-xs font-medium ${isPastGracePeriod ? 'text-red-700' : 'text-amber-700'}`}>
                                    {isPastGracePeriod ? 'Late Fee Applied' : 'Payment Overdue'}
                                  </p>
                                  <p className={`text-xs ${isPastGracePeriod ? 'text-red-600' : 'text-amber-600'}`}>
                                    {isPastGracePeriod
                                      ? `Grace period ended ${formatDate(gracePeriodEnd)}`
                                      : `Grace period ends ${formatDate(gracePeriodEnd)}`
                                    }
                                  </p>
                                </div>
                                {isPastGracePeriod && (
                                  <span className="text-xs font-semibold text-red-600">
                                    +{formatCurrency((selectedBooking.totalAmount - selectedBooking.amountPaid) * 0.05)}
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        }
                        return null;
                      })()}
                      {/* Record Payment Button */}
                      <button
                        onClick={() => openRecordPaymentModal(selectedBooking)}
                        className="mt-2 w-full rounded-lg border border-green-200 bg-green-50 px-4 py-2 text-sm font-medium text-green-700 hover:bg-green-100 hover:border-green-300 transition-colors flex items-center justify-center gap-2"
                      >
                        <DollarSign className="h-4 w-4" />
                        Record Payment
                      </button>
                    </>
                  )}

                  {/* Payment Transactions */}
                  {selectedBooking.payments && selectedBooking.payments.length > 0 && (
                    <div className="mt-4 border-t border-gray-100 pt-4">
                      <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">Transaction History</p>
                      <div className="space-y-2">
                        {selectedBooking.payments.map((payment) => (
                          <div key={payment.id} className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2">
                            <div>
                              <p className="text-sm font-medium text-gray-900">{formatCurrency(payment.amount)}</p>
                              <p className="text-xs text-gray-500">{payment.method} • {formatDate(payment.date)}</p>
                            </div>
                            <span className={`text-xs font-medium ${
                              payment.status === 'completed' ? 'text-green-600' :
                              payment.status === 'refunded' ? 'text-amber-600' : 'text-gray-600'
                            }`}>
                              {payment.status === 'completed' ? (
                                <span className="flex items-center gap-1">
                                  <CheckCircle className="h-3 w-3" />
                                  Completed
                                </span>
                              ) : payment.status === 'refunded' ? (
                                <span className="flex items-center gap-1">
                                  <AlertCircle className="h-3 w-3" />
                                  Refunded
                                </span>
                              ) : (
                                payment.status
                              )}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Notes Section */}
              {(selectedBooking.guestNotes || selectedBooking.adminNotes) && (
                <div className="rounded-lg border border-gray-200 bg-white p-4">
                  <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900">
                    <MessageSquare className="h-4 w-4 text-gray-500" />
                    Notes
                  </h3>
                  <div className="space-y-3">
                    {selectedBooking.guestNotes && (
                      <div className="rounded-lg bg-blue-50 p-3">
                        <p className="text-xs font-medium text-blue-800 mb-1">Guest Notes</p>
                        <p className="text-sm text-blue-900">{selectedBooking.guestNotes}</p>
                      </div>
                    )}
                    {selectedBooking.adminNotes && (
                      <div className="rounded-lg bg-amber-50 p-3">
                        <p className="text-xs font-medium text-amber-800 mb-1">Admin Notes</p>
                        <p className="text-sm text-amber-900">{selectedBooking.adminNotes}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Attachments Section */}
              <div className="rounded-lg border border-gray-200 bg-white p-4">
                <button
                  onClick={() => setShowAttachments(!showAttachments)}
                  className="flex w-full items-center justify-between"
                >
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                    <Paperclip className="h-4 w-4 text-gray-500" />
                    Attachments
                    {attachments.length > 0 && (
                      <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                        {attachments.length}
                      </span>
                    )}
                  </h3>
                  <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${showAttachments ? 'rotate-180' : ''}`} />
                </button>

                {showAttachments && (
                  <div className="mt-4 space-y-3">
                    {/* Upload Button */}
                    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-600 hover:border-[#06251c] hover:bg-gray-100 transition-colors">
                      <Upload className="h-4 w-4" />
                      {isUploadingAttachment ? 'Uploading...' : 'Upload File'}
                      <input
                        type="file"
                        className="hidden"
                        accept=".jpg,.jpeg,.png,.gif,.pdf,.doc,.docx"
                        onChange={handleFileUpload}
                        disabled={isUploadingAttachment}
                      />
                    </label>
                    <p className="text-xs text-gray-500 text-center">
                      Max {formatFileSize(MAX_FILE_SIZE)} • JPG, PNG, GIF, PDF, DOC, DOCX
                    </p>

                    {/* Attachments List */}
                    {attachments.length === 0 ? (
                      <p className="text-center text-sm text-gray-500 py-2">No attachments yet</p>
                    ) : (
                      <div className="space-y-2">
                        {attachments.map((attachment) => (
                          <div
                            key={attachment.id}
                            className="flex items-center gap-3 rounded-lg border border-gray-100 bg-gray-50 p-3"
                          >
                            {/* File Icon/Thumbnail */}
                            <div className="flex-shrink-0">
                              {attachment.type === 'image' ? (
                                <div className="h-10 w-10 rounded overflow-hidden bg-gray-200">
                                  <img
                                    src={attachment.dataUrl}
                                    alt={attachment.name}
                                    className="h-full w-full object-cover"
                                  />
                                </div>
                              ) : attachment.type === 'pdf' ? (
                                <div className="flex h-10 w-10 items-center justify-center rounded bg-red-100">
                                  <FileText className="h-5 w-5 text-red-600" />
                                </div>
                              ) : (
                                <div className="flex h-10 w-10 items-center justify-center rounded bg-blue-100">
                                  <File className="h-5 w-5 text-blue-600" />
                                </div>
                              )}
                            </div>

                            {/* File Info */}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900 truncate">{attachment.name}</p>
                              <p className="text-xs text-gray-500">
                                {formatFileSize(attachment.size)} • {attachment.uploadedBy === 'guest' ? 'Guest' : 'Admin'} • {formatDate(attachment.uploadedAt)}
                              </p>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-1">
                              {attachment.type === 'image' && (
                                <button
                                  onClick={() => setPreviewAttachment(attachment)}
                                  className="rounded p-1.5 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
                                  title="Preview"
                                >
                                  <Maximize2 className="h-4 w-4" />
                                </button>
                              )}
                              <button
                                onClick={() => handleDownloadAttachment(attachment)}
                                className="rounded p-1.5 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
                                title="Download"
                              >
                                <Download className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteAttachment(attachment)}
                                className="rounded p-1.5 text-gray-400 hover:bg-red-100 hover:text-red-600"
                                title="Delete"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Messages Section */}
              <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
                <button
                  onClick={() => setShowMessages(!showMessages)}
                  className="flex w-full items-center justify-between"
                >
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
                    <MessageSquare className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                    Messages
                    {messages.length > 0 && (
                      <span className="rounded-full bg-gray-100 dark:bg-gray-700 px-2 py-0.5 text-xs font-medium text-gray-600 dark:text-gray-300">
                        {messages.length}
                      </span>
                    )}
                    {getUnreadMessageCount(selectedBooking.id, 'admin') > 0 && (
                      <span className="rounded-full bg-blue-600 px-2 py-0.5 text-xs font-medium text-white">
                        {getUnreadMessageCount(selectedBooking.id, 'admin')} new
                      </span>
                    )}
                  </h3>
                  <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${showMessages ? 'rotate-180' : ''}`} />
                </button>

                {showMessages && (
                  <div className="mt-4 space-y-4">
                    {/* Message Thread */}
                    <div className="max-h-64 overflow-y-auto space-y-3 border border-gray-100 dark:border-gray-700 rounded-lg p-3 bg-gray-50 dark:bg-gray-900">
                      {messages.length === 0 ? (
                        <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-4">
                          No messages yet. Start the conversation!
                        </p>
                      ) : (
                        messages.map((msg) => (
                          <div
                            key={msg.id}
                            className={`flex flex-col ${msg.sender === 'admin' ? 'items-end' : 'items-start'}`}
                          >
                            <div
                              className={`max-w-[85%] rounded-lg px-3 py-2 ${
                                msg.sender === 'admin'
                                  ? 'bg-[#06251c] text-white'
                                  : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-gray-100'
                              }`}
                            >
                              <p className="text-sm">{msg.content}</p>
                            </div>
                            <p className={`text-xs mt-1 ${msg.sender === 'admin' ? 'text-gray-500' : 'text-gray-400'}`}>
                              {msg.senderName} • {msg.createdAt.toLocaleString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                hour: 'numeric',
                                minute: '2-digit',
                                hour12: true,
                              })}
                            </p>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Send Message Input */}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newMessageContent}
                        onChange={(e) => setNewMessageContent(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                        placeholder="Type a message..."
                        className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                        disabled={isSendingMessage}
                      />
                      <button
                        onClick={handleSendMessage}
                        disabled={!newMessageContent.trim() || isSendingMessage}
                        className="flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#06251c]/90 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isSendingMessage ? (
                          'Sending...'
                        ) : (
                          <>
                            <Mail className="h-4 w-4" />
                            Send
                          </>
                        )}
                      </button>
                    </div>

                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Guest will receive an email notification with your message.
                    </p>
                  </div>
                )}
              </div>

              {/* Audit History */}
              {selectedBooking.auditHistory && selectedBooking.auditHistory.length > 0 && (
                <div className="rounded-lg border border-gray-200 bg-white p-4">
                  <button
                    onClick={() => setShowAuditHistory(!showAuditHistory)}
                    className="flex w-full items-center justify-between"
                  >
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                      <History className="h-4 w-4 text-gray-500" />
                      Audit History
                      <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                        {selectedBooking.auditHistory.length}
                      </span>
                    </h3>
                    <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${showAuditHistory ? 'rotate-180' : ''}`} />
                  </button>

                  {showAuditHistory && (
                    <div className="mt-4 space-y-3">
                      {selectedBooking.auditHistory.map((entry, idx) => (
                        <div key={idx} className="flex gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100">
                            {getAuditActionIcon(entry.action)}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm text-gray-900">{entry.details}</p>
                            <p className="text-xs text-gray-500">
                              {entry.user} • {entry.timestamp.toLocaleString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                                hour: 'numeric',
                                minute: '2-digit',
                                hour12: true,
                              })}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Booking Meta */}
              <div className="rounded-lg bg-gray-50 p-4">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Clock className="h-4 w-4" />
                  <span>Created {formatDate(selectedBooking.createdAt)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-3">
                <div className="flex gap-3">
                  <button className="flex-1 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">
                    Edit Booking
                  </button>
                  <button className="flex-1 rounded-lg bg-[#06251c] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0a3d2e]">
                    Send Confirmation
                  </button>
                </div>
                <button
                  onClick={() => handleGenerateInvoice(selectedBooking)}
                  className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center justify-center gap-2"
                >
                  <FileText className="h-4 w-4" />
                  Generate Invoice
                </button>
                {selectedBooking.status !== 'cancelled' && selectedBooking.status !== 'completed' && (
                  <button
                    onClick={() => openCancelModal(selectedBooking)}
                    className="w-full rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700 hover:bg-red-100 hover:border-red-300 transition-colors"
                  >
                    Cancel Booking
                  </button>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Attachment Preview Modal */}
      {previewAttachment && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-60 bg-black/70"
            aria-hidden="true"
            onClick={() => setPreviewAttachment(null)}
          />

          {/* Preview Modal */}
          <div className="fixed inset-0 z-70 flex items-center justify-center p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="preview-modal-title"
              className="relative bg-white rounded-xl shadow-xl overflow-hidden max-w-4xl max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                <h2 id="preview-modal-title" className="text-lg font-semibold text-gray-900 truncate">
                  {previewAttachment.name}
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleDownloadAttachment(previewAttachment)}
                    className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                    title="Download"
                  >
                    <Download className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => setPreviewAttachment(null)}
                    className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                    aria-label="Close preview"
                  >
                    <XIcon className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Preview Content */}
              <div className="p-4 flex items-center justify-center bg-gray-50">
                {previewAttachment.type === 'image' ? (
                  <img
                    src={previewAttachment.dataUrl}
                    alt={previewAttachment.name}
                    className="max-w-full max-h-[70vh] object-contain"
                  />
                ) : previewAttachment.type === 'pdf' ? (
                  <iframe
                    src={previewAttachment.dataUrl}
                    title={previewAttachment.name}
                    className="w-full h-[70vh]"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-4 py-12">
                    <File className="h-16 w-16 text-gray-400" />
                    <p className="text-gray-500">Preview not available for this file type</p>
                    <button
                      onClick={() => handleDownloadAttachment(previewAttachment)}
                      className="rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e]"
                    >
                      Download File
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* New Booking Modal */}
      {showNewBookingModal && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40 bg-black/30"
            aria-hidden="true"
            onClick={() => {
              if (!isCreatingBooking) {
                setShowNewBookingModal(false);
                setNewBookingForm(initialNewBookingState);
                setNewBookingErrors({});
              }
            }}
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="new-booking-modal-title"
              aria-describedby="new-booking-modal-description"
              className="w-full bg-white rounded-xl shadow-xl overflow-hidden"
              style={{ maxWidth: '600px', maxHeight: '90vh' }}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                <div>
                  <h2 id="new-booking-modal-title" className="text-lg font-semibold text-gray-900">New Booking</h2>
                  <p id="new-booking-modal-description" className="text-sm text-gray-500">Create a new reservation</p>
                </div>
                <button
                  onClick={() => {
                    if (!isCreatingBooking) {
                      setShowNewBookingModal(false);
                      setNewBookingForm(initialNewBookingState);
                      setNewBookingErrors({});
                    }
                  }}
                  className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                  disabled={isCreatingBooking}
                  aria-label="Close new booking modal"
                >
                  <XIcon className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="overflow-y-auto px-6 py-4" style={{ maxHeight: 'calc(90vh - 140px)' }}>
                <div className="space-y-6">
                  {/* Resource Type Selection */}
                  <div>
                    <label htmlFor="new-booking-resource-type" className="block text-sm font-medium text-gray-700 mb-1">
                      Resource Type <span className="text-red-500" aria-hidden="true">*</span>
                      <span className="sr-only">(required)</span>
                    </label>
                    <select
                      id="new-booking-resource-type"
                      value={newBookingForm.resourceTypeId}
                      onChange={(e) => handleNewBookingChange('resourceTypeId', e.target.value)}
                      aria-required="true"
                      aria-invalid={!!newBookingErrors.resourceTypeId}
                      aria-describedby={newBookingErrors.resourceTypeId ? 'resource-type-error' : undefined}
                      className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                        newBookingErrors.resourceTypeId
                          ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                          : 'border-gray-200 focus:border-[#06251c] focus:ring-[#06251c]'
                      }`}
                    >
                      <option value="">Select resource type...</option>
                      {resourceTypes.map((type) => (
                        <option key={type.id} value={type.id}>
                          {type.name} - ${type.basePrice}/night
                        </option>
                      ))}
                    </select>
                    {newBookingErrors.resourceTypeId && (
                      <p id="resource-type-error" className="mt-1 text-xs text-red-600" role="alert">{newBookingErrors.resourceTypeId}</p>
                    )}
                  </div>

                  {/* Resource Selection */}
                  <div>
                    <label htmlFor="new-booking-resource" className="block text-sm font-medium text-gray-700 mb-1">
                      Resource <span className="text-red-500" aria-hidden="true">*</span>
                      <span className="sr-only">(required)</span>
                    </label>
                    <select
                      id="new-booking-resource"
                      value={newBookingForm.resourceId}
                      onChange={(e) => handleNewBookingChange('resourceId', e.target.value)}
                      disabled={!newBookingForm.resourceTypeId}
                      aria-required="true"
                      aria-invalid={!!newBookingErrors.resourceId}
                      aria-describedby={newBookingErrors.resourceId ? 'resource-error' : undefined}
                      className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1 disabled:bg-gray-100 disabled:cursor-not-allowed ${
                        newBookingErrors.resourceId
                          ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                          : 'border-gray-200 focus:border-[#06251c] focus:ring-[#06251c]'
                      }`}
                    >
                      <option value="">
                        {newBookingForm.resourceTypeId ? 'Select resource...' : 'Select type first'}
                      </option>
                      {filteredResources.map((resource) => (
                        <option key={resource.id} value={resource.id}>
                          {resource.name} ({resource.code})
                        </option>
                      ))}
                    </select>
                    {newBookingErrors.resourceId && (
                      <p id="resource-error" className="mt-1 text-xs text-red-600" role="alert">{newBookingErrors.resourceId}</p>
                    )}
                  </div>

                  {/* Date Selection */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="new-booking-start-date" className="block text-sm font-medium text-gray-700 mb-1">
                        {labels.checkInLabel} Date <span className="text-red-500" aria-hidden="true">*</span>
                        <span className="sr-only">(required)</span>
                      </label>
                      <input
                        id="new-booking-start-date"
                        type="date"
                        value={newBookingForm.startDate}
                        onChange={(e) => handleNewBookingChange('startDate', e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                        aria-required="true"
                        aria-invalid={!!newBookingErrors.startDate}
                        aria-describedby={newBookingErrors.startDate ? 'start-date-error' : undefined}
                        className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                          newBookingErrors.startDate
                            ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                            : 'border-gray-200 focus:border-[#06251c] focus:ring-[#06251c]'
                        }`}
                      />
                      {newBookingErrors.startDate && (
                        <p id="start-date-error" className="mt-1 text-xs text-red-600" role="alert">{newBookingErrors.startDate}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="new-booking-end-date" className="block text-sm font-medium text-gray-700 mb-1">
                        {labels.checkOutLabel} Date <span className="text-red-500" aria-hidden="true">*</span>
                        <span className="sr-only">(required)</span>
                      </label>
                      <input
                        id="new-booking-end-date"
                        type="date"
                        value={newBookingForm.endDate}
                        onChange={(e) => handleNewBookingChange('endDate', e.target.value)}
                        min={newBookingForm.startDate || new Date().toISOString().split('T')[0]}
                        aria-required="true"
                        aria-invalid={!!newBookingErrors.endDate}
                        aria-describedby={newBookingErrors.endDate ? 'end-date-error' : undefined}
                        className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                          newBookingErrors.endDate
                            ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                            : 'border-gray-200 focus:border-[#06251c] focus:ring-[#06251c]'
                        }`}
                      />
                      {newBookingErrors.endDate && (
                        <p id="end-date-error" className="mt-1 text-xs text-red-600" role="alert">{newBookingErrors.endDate}</p>
                      )}
                    </div>
                  </div>

                  {/* Guest Details */}
                  <div className="border-t border-gray-200 pt-4">
                    <h3 className="text-sm font-medium text-gray-900 mb-3">Guest Information</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="new-booking-first-name" className="block text-sm font-medium text-gray-700 mb-1">
                          First Name <span className="text-red-500" aria-hidden="true">*</span>
                          <span className="sr-only">(required)</span>
                        </label>
                        <input
                          id="new-booking-first-name"
                          type="text"
                          value={newBookingForm.guestFirstName}
                          onChange={(e) => handleNewBookingChange('guestFirstName', e.target.value)}
                          placeholder="John"
                          aria-required="true"
                          aria-invalid={!!newBookingErrors.guestFirstName}
                          aria-describedby={newBookingErrors.guestFirstName ? 'first-name-error' : undefined}
                          className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                            newBookingErrors.guestFirstName
                              ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                              : 'border-gray-200 focus:border-[#06251c] focus:ring-[#06251c]'
                          }`}
                        />
                        {newBookingErrors.guestFirstName && (
                          <p id="first-name-error" className="mt-1 text-xs text-red-600" role="alert">{newBookingErrors.guestFirstName}</p>
                        )}
                      </div>
                      <div>
                        <label htmlFor="new-booking-last-name" className="block text-sm font-medium text-gray-700 mb-1">
                          Last Name <span className="text-red-500" aria-hidden="true">*</span>
                          <span className="sr-only">(required)</span>
                        </label>
                        <input
                          id="new-booking-last-name"
                          type="text"
                          value={newBookingForm.guestLastName}
                          onChange={(e) => handleNewBookingChange('guestLastName', e.target.value)}
                          placeholder="Doe"
                          aria-required="true"
                          aria-invalid={!!newBookingErrors.guestLastName}
                          aria-describedby={newBookingErrors.guestLastName ? 'last-name-error' : undefined}
                          className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                            newBookingErrors.guestLastName
                              ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                              : 'border-gray-200 focus:border-[#06251c] focus:ring-[#06251c]'
                          }`}
                        />
                        {newBookingErrors.guestLastName && (
                          <p id="last-name-error" className="mt-1 text-xs text-red-600" role="alert">{newBookingErrors.guestLastName}</p>
                        )}
                      </div>
                    </div>
                    <div className="mt-4">
                      <label htmlFor="new-booking-email" className="block text-sm font-medium text-gray-700 mb-1">
                        Email <span className="text-red-500" aria-hidden="true">*</span>
                        <span className="sr-only">(required)</span>
                      </label>
                      <input
                        id="new-booking-email"
                        type="email"
                        value={newBookingForm.guestEmail}
                        onChange={(e) => handleNewBookingChange('guestEmail', e.target.value)}
                        placeholder="john.doe@example.com"
                        aria-required="true"
                        aria-invalid={!!newBookingErrors.guestEmail}
                        aria-describedby={newBookingErrors.guestEmail ? 'email-error' : undefined}
                        className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                          newBookingErrors.guestEmail
                            ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                            : 'border-gray-200 focus:border-[#06251c] focus:ring-[#06251c]'
                        }`}
                      />
                      {newBookingErrors.guestEmail && (
                        <p id="email-error" className="mt-1 text-xs text-red-600" role="alert">{newBookingErrors.guestEmail}</p>
                      )}
                    </div>
                    <div className="mt-4">
                      <label htmlFor="new-booking-phone" className="block text-sm font-medium text-gray-700 mb-1">
                        Phone <span className="text-red-500" aria-hidden="true">*</span>
                        <span className="sr-only">(required)</span>
                      </label>
                      <input
                        id="new-booking-phone"
                        type="tel"
                        value={newBookingForm.guestPhone}
                        onChange={(e) => handleNewBookingChange('guestPhone', e.target.value)}
                        placeholder="(555) 123-4567"
                        aria-required="true"
                        aria-invalid={!!newBookingErrors.guestPhone}
                        aria-describedby={newBookingErrors.guestPhone ? 'phone-error' : undefined}
                        className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                          newBookingErrors.guestPhone
                            ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                            : 'border-gray-200 focus:border-[#06251c] focus:ring-[#06251c]'
                        }`}
                      />
                      {newBookingErrors.guestPhone && (
                        <p id="phone-error" className="mt-1 text-xs text-red-600" role="alert">{newBookingErrors.guestPhone}</p>
                      )}
                    </div>
                  </div>

                  {/* Payment Status */}
                  <div className="border-t border-gray-200 pt-4">
                    <h3 className="text-sm font-medium text-gray-900 mb-3">Payment Options</h3>
                    <div className="space-y-2">
                      <label className="flex items-center gap-3 rounded-lg border border-gray-200 p-3 cursor-pointer hover:bg-gray-50">
                        <input
                          type="radio"
                          name="paymentStatus"
                          value="pending"
                          checked={newBookingForm.paymentStatus === 'pending'}
                          onChange={(e) => handleNewBookingChange('paymentStatus', e.target.value)}
                          className="h-4 w-4 text-[#06251c] focus:ring-[#06251c]"
                        />
                        <div>
                          <p className="text-sm font-medium text-gray-900">Send Payment Link</p>
                          <p className="text-xs text-gray-500">Guest will receive an email to complete payment</p>
                        </div>
                      </label>
                      <label className="flex items-center gap-3 rounded-lg border border-gray-200 p-3 cursor-pointer hover:bg-gray-50">
                        <input
                          type="radio"
                          name="paymentStatus"
                          value="pay_on_arrival"
                          checked={newBookingForm.paymentStatus === 'pay_on_arrival'}
                          onChange={(e) => handleNewBookingChange('paymentStatus', e.target.value)}
                          className="h-4 w-4 text-[#06251c] focus:ring-[#06251c]"
                        />
                        <div>
                          <p className="text-sm font-medium text-gray-900">Pay on Arrival</p>
                          <p className="text-xs text-gray-500">Guest will pay at check-in (bypass online payment)</p>
                        </div>
                      </label>
                      <label className="flex items-center gap-3 rounded-lg border border-gray-200 p-3 cursor-pointer hover:bg-gray-50">
                        <input
                          type="radio"
                          name="paymentStatus"
                          value="paid"
                          checked={newBookingForm.paymentStatus === 'paid'}
                          onChange={(e) => handleNewBookingChange('paymentStatus', e.target.value)}
                          className="h-4 w-4 text-[#06251c] focus:ring-[#06251c]"
                        />
                        <div>
                          <p className="text-sm font-medium text-gray-900">Mark as Paid</p>
                          <p className="text-xs text-gray-500">Payment was collected externally (cash, check, etc.)</p>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Booking Status */}
                  <div className="border-t border-gray-200 pt-4">
                    <h3 className="text-sm font-medium text-gray-900 mb-3">Booking Status</h3>
                    <div className="space-y-2">
                      <label className="flex items-center gap-3 rounded-lg border border-gray-200 p-3 cursor-pointer hover:bg-gray-50">
                        <input
                          type="radio"
                          name="bookingStatus"
                          value="confirmed"
                          checked={newBookingForm.status === 'confirmed'}
                          onChange={(e) => handleNewBookingChange('status', e.target.value)}
                          className="h-4 w-4 text-[#06251c] focus:ring-[#06251c]"
                        />
                        <div>
                          <p className="text-sm font-medium text-gray-900">Confirmed</p>
                          <p className="text-xs text-gray-500">Standard confirmed booking</p>
                        </div>
                      </label>
                      <label className="flex items-center gap-3 rounded-lg border border-purple-200 p-3 cursor-pointer hover:bg-purple-50">
                        <input
                          type="radio"
                          name="bookingStatus"
                          value="hold"
                          checked={newBookingForm.status === 'hold'}
                          onChange={(e) => handleNewBookingChange('status', e.target.value)}
                          className="h-4 w-4 text-purple-600 focus:ring-purple-600"
                        />
                        <div>
                          <p className="text-sm font-medium text-purple-900">Hold</p>
                          <p className="text-xs text-purple-700">Temporary hold that blocks the resource and expires automatically</p>
                        </div>
                      </label>
                      <label className="flex items-center gap-3 rounded-lg border border-indigo-200 p-3 cursor-pointer hover:bg-indigo-50">
                        <input
                          type="radio"
                          name="bookingStatus"
                          value="tentative"
                          checked={newBookingForm.status === 'tentative'}
                          onChange={(e) => handleNewBookingChange('status', e.target.value)}
                          className="h-4 w-4 text-indigo-600 focus:ring-indigo-600"
                        />
                        <div>
                          <p className="text-sm font-medium text-indigo-900">Tentative</p>
                          <p className="text-xs text-indigo-700">Pending confirmation, blocks the resource until confirmed or expires</p>
                        </div>
                      </label>
                    </div>

                    {/* Hold Expiration Time */}
                    {(newBookingForm.status === 'hold' || newBookingForm.status === 'tentative') && (
                      <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200">
                        <label htmlFor="hold-expiration" className="block text-sm font-medium text-amber-900 mb-2">
                          <Clock className="inline-block h-4 w-4 mr-1" />
                          Hold Expiration Time
                        </label>
                        <select
                          id="hold-expiration"
                          value={newBookingForm.holdExpirationHours}
                          onChange={(e) => handleNewBookingChange('holdExpirationHours', e.target.value)}
                          className="w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                        >
                          <option value="1">1 hour</option>
                          <option value="2">2 hours</option>
                          <option value="4">4 hours</option>
                          <option value="8">8 hours</option>
                          <option value="12">12 hours</option>
                          <option value="24">24 hours (Default)</option>
                          <option value="48">48 hours</option>
                          <option value="72">72 hours (3 days)</option>
                          <option value="168">168 hours (7 days)</option>
                        </select>
                        <p className="mt-2 text-xs text-amber-700">
                          The booking will automatically release after this time if not confirmed. The resource will become available again.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Booking Source */}
                  <div className="border-t border-gray-200 pt-4">
                    <label htmlFor="new-booking-source" className="block text-sm font-medium text-gray-700 mb-1">
                      Booking Source
                    </label>
                    <select
                      id="new-booking-source"
                      value={newBookingForm.bookingSource}
                      onChange={(e) => handleNewBookingChange('bookingSource', e.target.value)}
                      className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                    >
                      {getActiveBookingSources().map((source) => (
                        <option key={source.id} value={source.code}>
                          {source.name}
                        </option>
                      ))}
                    </select>
                    <p className="mt-1 text-xs text-gray-500">How did this guest find you?</p>
                  </div>

                  {/* Admin Notes */}
                  <div className="border-t border-gray-200 pt-4">
                    <label htmlFor="new-booking-admin-notes" className="block text-sm font-medium text-gray-700 mb-1">
                      Admin Notes
                    </label>
                    <textarea
                      id="new-booking-admin-notes"
                      value={newBookingForm.adminNotes}
                      onChange={(e) => handleNewBookingChange('adminNotes', e.target.value)}
                      placeholder="Internal notes about this booking..."
                      rows={3}
                      aria-describedby="admin-notes-description"
                      className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                    />
                    <p id="admin-notes-description" className="mt-1 text-xs text-gray-500">These notes are only visible to staff</p>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4">
                <button
                  onClick={() => {
                    setShowNewBookingModal(false);
                    setNewBookingForm(initialNewBookingState);
                    setNewBookingErrors({});
                  }}
                  disabled={isCreatingBooking}
                  className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateBooking}
                  disabled={isCreatingBooking}
                  className="flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] disabled:opacity-50"
                >
                  {isCreatingBooking ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      Create Booking
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Bulk Status Change Confirmation Modal */}
      {showBulkStatusConfirm && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-50 bg-black/50"
            onClick={() => {
              if (!isUpdatingBulkStatus) {
                setShowBulkStatusConfirm(false);
                setBulkStatusTarget('');
              }
            }}
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
              <div className="p-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                  <CheckSquare className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Change Status to {bulkStatusTarget.charAt(0).toUpperCase() + bulkStatusTarget.slice(1)}
                </h3>
                <p className="mt-2 text-sm text-gray-600">
                  Are you sure you want to change the status of {selectedBookings.length} booking{selectedBookings.length > 1 ? 's' : ''} to &ldquo;{bulkStatusTarget}&rdquo;?
                </p>
                <p className="mt-2 text-xs text-gray-500">
                  This action will be recorded in the audit log.
                </p>
              </div>
              <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4">
                <button
                  onClick={() => {
                    setShowBulkStatusConfirm(false);
                    setBulkStatusTarget('');
                  }}
                  disabled={isUpdatingBulkStatus}
                  className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleBulkStatusChange}
                  disabled={isUpdatingBulkStatus}
                  className="flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] disabled:opacity-50"
                >
                  {isUpdatingBulkStatus ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Updating...
                    </>
                  ) : (
                    'Confirm'
                  )}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Copy Booking Modal */}
      {copyBookingModal && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40 bg-black/30"
            aria-hidden="true"
            onClick={() => setCopyBookingModal(null)}
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="copy-booking-modal-title"
              aria-describedby="copy-booking-modal-description"
              className="w-full bg-white rounded-xl shadow-xl overflow-hidden"
              style={{ maxWidth: '600px', maxHeight: '90vh' }}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                <div>
                  <h2 id="copy-booking-modal-title" className="text-lg font-semibold text-gray-900">
                    Copy Booking
                  </h2>
                  <p id="copy-booking-modal-description" className="text-sm text-gray-500">
                    Create a new booking based on {copyBookingModal.confirmationNumber}
                  </p>
                </div>
                <button
                  onClick={() => setCopyBookingModal(null)}
                  className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                  aria-label="Close copy booking modal"
                >
                  <XIcon className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="overflow-y-auto px-6 py-4" style={{ maxHeight: 'calc(90vh - 140px)' }}>
                <div className="space-y-6">
                  {/* Original Booking Info */}
                  <div className="rounded-lg bg-blue-50 p-4">
                    <div className="flex items-center gap-2 text-blue-700">
                      <Copy className="h-4 w-4" />
                      <span className="text-sm font-medium">Copying from: {copyBookingModal.confirmationNumber}</span>
                    </div>
                    <p className="mt-1 text-xs text-blue-600">
                      Original: {copyBookingModal.resourceName} • {formatDate(copyBookingModal.startDate)} - {formatDate(copyBookingModal.endDate)}
                    </p>
                  </div>

                  {/* Date Selection (Required) */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="copy-booking-start-date" className="block text-sm font-medium text-gray-700 mb-1">
                        New {labels.checkInLabel} Date <span className="text-red-500" aria-hidden="true">*</span>
                        <span className="sr-only">(required)</span>
                      </label>
                      <input
                        id="copy-booking-start-date"
                        type="date"
                        value={copyBookingForm.startDate}
                        onChange={(e) => setCopyBookingForm(prev => ({ ...prev, startDate: e.target.value }))}
                        min={new Date().toISOString().split('T')[0]}
                        aria-required="true"
                        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                      />
                    </div>
                    <div>
                      <label htmlFor="copy-booking-end-date" className="block text-sm font-medium text-gray-700 mb-1">
                        New {labels.checkOutLabel} Date <span className="text-red-500" aria-hidden="true">*</span>
                        <span className="sr-only">(required)</span>
                      </label>
                      <input
                        id="copy-booking-end-date"
                        type="date"
                        value={copyBookingForm.endDate}
                        onChange={(e) => setCopyBookingForm(prev => ({ ...prev, endDate: e.target.value }))}
                        min={copyBookingForm.startDate || new Date().toISOString().split('T')[0]}
                        aria-required="true"
                        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                      />
                    </div>
                  </div>

                  {/* Resource Selection (Pre-filled) */}
                  <div>
                    <label htmlFor="copy-booking-resource" className="block text-sm font-medium text-gray-700 mb-1">
                      Resource
                    </label>
                    <select
                      id="copy-booking-resource"
                      value={copyBookingForm.resourceId}
                      onChange={(e) => setCopyBookingForm(prev => ({ ...prev, resourceId: e.target.value }))}
                      className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                    >
                      {resources.map((resource) => (
                        <option key={resource.id} value={resource.id}>
                          {resource.name} ({resource.typeName})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Guest Details (Pre-filled) */}
                  <div className="border-t border-gray-200 pt-4">
                    <h3 className="text-sm font-medium text-gray-900 mb-3">Guest Information (Pre-filled)</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="copy-booking-first-name" className="block text-sm font-medium text-gray-700 mb-1">
                          First Name
                        </label>
                        <input
                          id="copy-booking-first-name"
                          type="text"
                          value={copyBookingForm.guestFirstName}
                          onChange={(e) => setCopyBookingForm(prev => ({ ...prev, guestFirstName: e.target.value }))}
                          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                        />
                      </div>
                      <div>
                        <label htmlFor="copy-booking-last-name" className="block text-sm font-medium text-gray-700 mb-1">
                          Last Name
                        </label>
                        <input
                          id="copy-booking-last-name"
                          type="text"
                          value={copyBookingForm.guestLastName}
                          onChange={(e) => setCopyBookingForm(prev => ({ ...prev, guestLastName: e.target.value }))}
                          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 mt-4">
                      <div>
                        <label htmlFor="copy-booking-email" className="block text-sm font-medium text-gray-700 mb-1">
                          Email
                        </label>
                        <input
                          id="copy-booking-email"
                          type="email"
                          value={copyBookingForm.guestEmail}
                          onChange={(e) => setCopyBookingForm(prev => ({ ...prev, guestEmail: e.target.value }))}
                          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                        />
                      </div>
                      <div>
                        <label htmlFor="copy-booking-phone" className="block text-sm font-medium text-gray-700 mb-1">
                          Phone
                        </label>
                        <input
                          id="copy-booking-phone"
                          type="tel"
                          value={copyBookingForm.guestPhone}
                          onChange={(e) => setCopyBookingForm(prev => ({ ...prev, guestPhone: e.target.value }))}
                          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Guest Count */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="copy-booking-adults" className="block text-sm font-medium text-gray-700 mb-1">
                        Adults
                      </label>
                      <input
                        id="copy-booking-adults"
                        type="number"
                        min="1"
                        max="20"
                        value={copyBookingForm.adults}
                        onChange={(e) => setCopyBookingForm(prev => ({ ...prev, adults: parseInt(e.target.value) || 1 }))}
                        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                      />
                    </div>
                    <div>
                      <label htmlFor="copy-booking-children" className="block text-sm font-medium text-gray-700 mb-1">
                        Children
                      </label>
                      <input
                        id="copy-booking-children"
                        type="number"
                        min="0"
                        max="20"
                        value={copyBookingForm.children}
                        onChange={(e) => setCopyBookingForm(prev => ({ ...prev, children: parseInt(e.target.value) || 0 }))}
                        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                      />
                    </div>
                  </div>

                  {/* Extras (Pre-filled) */}
                  {copyBookingForm.extras.length > 0 && (
                    <div className="border-t border-gray-200 pt-4">
                      <h3 className="text-sm font-medium text-gray-900 mb-3">Extras (Copied)</h3>
                      <div className="space-y-2">
                        {copyBookingForm.extras.map((extra, idx) => (
                          <div key={idx} className="flex items-center justify-between rounded-lg border border-gray-200 px-3 py-2">
                            <span className="text-sm text-gray-700">
                              {extra.name} × {extra.quantity}
                            </span>
                            <span className="text-sm font-medium text-gray-900">
                              {formatCurrency(extra.price * extra.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Guest Notes */}
                  {copyBookingForm.guestNotes && (
                    <div>
                      <label htmlFor="copy-booking-notes" className="block text-sm font-medium text-gray-700 mb-1">
                        Guest Notes (Copied)
                      </label>
                      <textarea
                        id="copy-booking-notes"
                        value={copyBookingForm.guestNotes}
                        onChange={(e) => setCopyBookingForm(prev => ({ ...prev, guestNotes: e.target.value }))}
                        rows={2}
                        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4">
                <button
                  onClick={() => setCopyBookingModal(null)}
                  className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateCopiedBooking}
                  disabled={!copyBookingForm.startDate || !copyBookingForm.endDate}
                  className="rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#06251c]/90 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Copy className="mr-2 inline-block h-4 w-4" />
                  Create Copy
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Cancel Booking Modal */}
      {showCancelModal && cancellingBooking && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-[60] bg-black/50"
            onClick={() => {
              if (!isCancelling) {
                setShowCancelModal(false);
                setCancellingBooking(null);
                setCancelReason('');
              }
            }}
          />

          {/* Modal */}
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-xl overflow-y-auto" style={{ width: '512px', maxWidth: '100%', maxHeight: '90vh' }}>
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 sticky top-0 bg-white">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
                    <AlertCircle className="h-5 w-5 text-red-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">Cancel Booking</h2>
                    <p className="text-sm text-gray-500">{cancellingBooking.confirmationNumber}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    if (!isCancelling) {
                      setShowCancelModal(false);
                      setCancellingBooking(null);
                      setCancelReason('');
                    }
                  }}
                  disabled={isCancelling}
                  className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                >
                  <XIcon className="h-5 w-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="px-6 py-4 space-y-4">
                {/* Booking Summary */}
                <div className="rounded-lg bg-gray-50 p-4">
                  <h3 className="text-sm font-medium text-gray-900 mb-2">Booking Details</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-gray-500">Guest:</span>
                      <span className="ml-2 text-gray-900">{cancellingBooking.guestFirstName} {cancellingBooking.guestLastName}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Resource:</span>
                      <span className="ml-2 text-gray-900">{cancellingBooking.resourceName}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Dates:</span>
                      <span className="ml-2 text-gray-900">{formatDate(cancellingBooking.startDate)} - {formatDate(cancellingBooking.endDate)}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Amount Paid:</span>
                      <span className="ml-2 text-gray-900">{formatCurrency(cancellingBooking.amountPaid)}</span>
                    </div>
                  </div>
                </div>

                {/* Refund Policy */}
                {(() => {
                  const { refundAmount, refundPercent, policyMessage } = calculateRefund(cancellingBooking);
                  return (
                    <div className={`rounded-lg p-4 ${
                      refundPercent === 100 ? 'bg-green-50 border border-green-200' :
                      refundPercent > 0 ? 'bg-amber-50 border border-amber-200' :
                      'bg-red-50 border border-red-200'
                    }`}>
                      <h3 className="text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
                        <CreditCard className="h-4 w-4" />
                        Refund Policy
                      </h3>
                      <div className="space-y-2">
                        <p className={`text-sm ${
                          refundPercent === 100 ? 'text-green-700' :
                          refundPercent > 0 ? 'text-amber-700' :
                          'text-red-700'
                        }`}>
                          {policyMessage}
                        </p>
                        <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                          <span className="text-sm font-medium text-gray-700">Refund Amount:</span>
                          <span className={`text-lg font-bold ${
                            refundAmount > 0 ? 'text-green-600' : 'text-gray-500'
                          }`}>
                            {formatCurrency(refundAmount)}
                          </span>
                        </div>
                        {refundAmount < cancellingBooking.amountPaid && (
                          <p className="text-xs text-gray-500">
                            {formatCurrency(cancellingBooking.amountPaid - refundAmount)} will be retained as per cancellation policy
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* Cancellation Policy Info */}
                <div className="rounded-lg bg-blue-50 border border-blue-100 p-4">
                  <h4 className="text-xs font-semibold text-blue-800 uppercase tracking-wide mb-2">Cancellation Policy</h4>
                  <ul className="text-xs text-blue-700 space-y-1">
                    <li>• 7+ days before check-in: <strong>100% refund</strong></li>
                    <li>• 3-6 days before check-in: <strong>50% refund</strong></li>
                    <li>• 1-2 days before check-in: <strong>25% refund</strong></li>
                    <li>• Same day or after check-in: <strong>No refund</strong></li>
                  </ul>
                </div>

                {/* Cancellation Reason */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Cancellation Reason
                  </label>
                  <textarea
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    placeholder="Enter the reason for cancellation..."
                    rows={3}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                  />
                  <p className="mt-1 text-xs text-gray-500">This will be recorded in the booking history</p>
                </div>

                {/* Warning */}
                <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-100 p-3">
                  <AlertCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <div className="text-xs text-red-700">
                    <p className="font-medium">This action cannot be undone.</p>
                    <p>The booking will be marked as cancelled and the resource will become available for other bookings.</p>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4">
                <button
                  onClick={() => {
                    setShowCancelModal(false);
                    setCancellingBooking(null);
                    setCancelReason('');
                  }}
                  disabled={isCancelling}
                  className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Keep Booking
                </button>
                <button
                  onClick={handleCancelBooking}
                  disabled={isCancelling}
                  className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {isCancelling ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <XIcon className="h-4 w-4" />
                      Cancel Booking & Process Refund
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Invoice Modal */}
      {showInvoiceModal && invoiceBooking && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-[60] bg-black/50"
            onClick={() => {
              if (!isGeneratingInvoice && !isSendingInvoice) {
                setShowInvoiceModal(false);
                setInvoiceBooking(null);
                setGeneratedInvoice(null);
              }
            }}
          />

          {/* Modal */}
          <div className="fixed inset-0 z-[61] flex items-center justify-center p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="invoice-modal-title"
              className="w-full bg-white rounded-xl shadow-xl overflow-hidden"
              style={{ maxWidth: '700px', maxHeight: '90vh' }}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 bg-gray-50">
                <div>
                  <h2 id="invoice-modal-title" className="text-lg font-semibold text-gray-900">
                    {generatedInvoice ? `Invoice ${generatedInvoice.invoiceNumber}` : 'Generate Invoice'}
                  </h2>
                  <p className="text-sm text-gray-500">
                    {invoiceBooking.confirmationNumber} - {invoiceBooking.guestFirstName} {invoiceBooking.guestLastName}
                  </p>
                </div>
                <button
                  onClick={() => {
                    if (!isGeneratingInvoice && !isSendingInvoice) {
                      setShowInvoiceModal(false);
                      setInvoiceBooking(null);
                      setGeneratedInvoice(null);
                    }
                  }}
                  className="rounded-lg p-2 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
                  disabled={isGeneratingInvoice || isSendingInvoice}
                  aria-label="Close invoice modal"
                >
                  <XIcon className="h-5 w-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="overflow-y-auto" style={{ maxHeight: 'calc(90vh - 200px)' }}>
                {isGeneratingInvoice ? (
                  <div className="flex flex-col items-center justify-center py-16">
                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#06251c] border-t-transparent mb-4" />
                    <p className="text-gray-600">Generating invoice...</p>
                  </div>
                ) : generatedInvoice ? (
                  <div className="p-6">
                    {/* Invoice Status Badge */}
                    <div className="flex items-center justify-between mb-4">
                      <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-medium ${
                        generatedInvoice.status === 'paid' ? 'bg-green-100 text-green-800' :
                        generatedInvoice.status === 'sent' ? 'bg-blue-100 text-blue-800' :
                        generatedInvoice.status === 'overdue' ? 'bg-red-100 text-red-800' :
                        generatedInvoice.status === 'cancelled' ? 'bg-gray-100 text-gray-800' :
                        'bg-amber-100 text-amber-800'
                      }`}>
                        {generatedInvoice.status === 'paid' && <CheckCircle className="h-4 w-4" />}
                        {generatedInvoice.status === 'overdue' && <AlertCircle className="h-4 w-4" />}
                        {generatedInvoice.status.charAt(0).toUpperCase() + generatedInvoice.status.slice(1)}
                      </span>
                      {generatedInvoice.sentAt && (
                        <span className="text-xs text-gray-500">
                          Sent on {formatInvoiceDate(generatedInvoice.sentAt)}
                        </span>
                      )}
                    </div>

                    {/* Invoice Preview */}
                    <div className="border border-gray-200 rounded-lg p-6 bg-gray-50">
                      {/* Header */}
                      <div className="flex justify-between mb-6">
                        <div>
                          <h3 className="text-lg font-bold text-[#06251c]">INVOICE</h3>
                          <p className="text-sm text-gray-600">{generatedInvoice.invoiceNumber}</p>
                        </div>
                        <div className="text-right text-sm">
                          <p><span className="text-gray-500">Date:</span> {formatInvoiceDate(generatedInvoice.issueDate)}</p>
                          <p><span className="text-gray-500">Due:</span> {formatInvoiceDate(generatedInvoice.dueDate)}</p>
                        </div>
                      </div>

                      {/* Bill To */}
                      <div className="mb-4 p-3 bg-white rounded border border-gray-200">
                        <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Bill To</p>
                        <p className="font-medium text-gray-900">{generatedInvoice.guestName}</p>
                        <p className="text-sm text-gray-600">{generatedInvoice.guestEmail}</p>
                        {generatedInvoice.guestAddress && (
                          <p className="text-sm text-gray-600">{generatedInvoice.guestAddress}</p>
                        )}
                      </div>

                      {/* Booking Reference */}
                      <div className="mb-4 p-3 bg-white rounded border border-gray-200">
                        <p className="text-sm">
                          <span className="text-gray-500">Booking:</span> {generatedInvoice.confirmationNumber} | {generatedInvoice.resourceName}
                        </p>
                        <p className="text-sm text-gray-500">
                          {formatInvoiceDate(generatedInvoice.checkInDate)} - {formatInvoiceDate(generatedInvoice.checkOutDate)}
                        </p>
                      </div>

                      {/* Line Items */}
                      <table className="w-full mb-4 text-sm">
                        <thead>
                          <tr className="border-b border-gray-300">
                            <th className="text-left py-2 font-semibold text-gray-600">Description</th>
                            <th className="text-right py-2 font-semibold text-gray-600">Qty</th>
                            <th className="text-right py-2 font-semibold text-gray-600">Price</th>
                            <th className="text-right py-2 font-semibold text-gray-600">Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {generatedInvoice.lineItems.map((item, idx) => (
                            <tr key={idx} className="border-b border-gray-200">
                              <td className="py-2 text-gray-900">{item.description}</td>
                              <td className="py-2 text-right text-gray-600">{item.quantity}</td>
                              <td className="py-2 text-right text-gray-600">{formatInvoiceCurrency(item.unitPrice)}</td>
                              <td className="py-2 text-right text-gray-900">{formatInvoiceCurrency(item.total)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      {/* Totals */}
                      <div className="border-t border-gray-300 pt-3">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-500">Subtotal</span>
                          <span className="text-gray-900">{formatInvoiceCurrency(generatedInvoice.subtotal)}</span>
                        </div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-500">Tax ({generatedInvoice.taxRate}%)</span>
                          <span className="text-gray-900">{formatInvoiceCurrency(generatedInvoice.taxAmount)}</span>
                        </div>
                        <div className="flex justify-between font-bold text-lg mt-2 pt-2 border-t border-gray-300">
                          <span>Total</span>
                          <span className="text-[#06251c]">{formatInvoiceCurrency(generatedInvoice.total)}</span>
                        </div>
                        {generatedInvoice.amountPaid > 0 && (
                          <>
                            <div className="flex justify-between text-sm mt-2 text-green-600">
                              <span>Amount Paid</span>
                              <span>-{formatInvoiceCurrency(generatedInvoice.amountPaid)}</span>
                            </div>
                            <div className="flex justify-between font-bold mt-1">
                              <span>Balance Due</span>
                              <span className={generatedInvoice.balance > 0 ? 'text-amber-600' : 'text-green-600'}>
                                {formatInvoiceCurrency(generatedInvoice.balance)}
                              </span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Modal Footer */}
              {generatedInvoice && (
                <div className="flex items-center justify-between border-t border-gray-200 px-6 py-4 bg-gray-50">
                  <button
                    onClick={() => {
                      setShowInvoiceModal(false);
                      setInvoiceBooking(null);
                      setGeneratedInvoice(null);
                    }}
                    className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    disabled={isSendingInvoice}
                  >
                    Close
                  </button>
                  <div className="flex gap-3">
                    <button
                      onClick={handleDownloadInvoice}
                      className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                      disabled={isSendingInvoice}
                    >
                      <Download className="h-4 w-4" />
                      Download PDF
                    </button>
                    {generatedInvoice.status === 'draft' && (
                      <button
                        onClick={handleSendInvoice}
                        disabled={isSendingInvoice}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] disabled:bg-gray-400 disabled:cursor-not-allowed"
                      >
                        {isSendingInvoice ? (
                          <>
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                            Sending...
                          </>
                        ) : (
                          <>
                            <MailIcon className="h-4 w-4" />
                            Send Invoice
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Record Payment Modal */}
      {showRecordPaymentModal && recordPaymentBooking && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-[60] bg-black/50"
            onClick={() => {
              if (!isRecordingPayment) {
                setShowRecordPaymentModal(false);
                setRecordPaymentBooking(null);
                setRecordPaymentAmount('');
                setRecordPaymentNotes('');
              }
            }}
          />

          {/* Modal */}
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-xl overflow-y-auto" style={{ width: '480px', maxWidth: '100%', maxHeight: '90vh' }}>
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 sticky top-0 bg-white">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
                    <DollarSign className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">Record Payment</h2>
                    <p className="text-sm text-gray-500">{recordPaymentBooking.confirmationNumber}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    if (!isRecordingPayment) {
                      setShowRecordPaymentModal(false);
                      setRecordPaymentBooking(null);
                      setRecordPaymentAmount('');
                      setRecordPaymentNotes('');
                    }
                  }}
                  disabled={isRecordingPayment}
                  className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                >
                  <XIcon className="h-5 w-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="px-6 py-4 space-y-4">
                {/* Booking Summary */}
                <div className="rounded-lg bg-gray-50 p-4">
                  <h3 className="text-sm font-medium text-gray-900 mb-2">Booking Summary</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Guest</span>
                      <span className="text-gray-900">{recordPaymentBooking.guestFirstName} {recordPaymentBooking.guestLastName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Total Amount</span>
                      <span className="text-gray-900">{formatCurrency(recordPaymentBooking.totalAmount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Amount Paid</span>
                      <span className="text-green-600 font-medium">{formatCurrency(recordPaymentBooking.amountPaid)}</span>
                    </div>
                    <div className="flex justify-between border-t border-gray-200 pt-2">
                      <span className="text-gray-700 font-medium">Balance Due</span>
                      <span className="text-amber-600 font-semibold">{formatCurrency(recordPaymentBooking.totalAmount - recordPaymentBooking.amountPaid)}</span>
                    </div>
                  </div>
                </div>

                {/* Payment Amount */}
                <div>
                  <label htmlFor="payment-amount" className="block text-sm font-medium text-gray-700 mb-1">
                    Payment Amount <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                    <input
                      id="payment-amount"
                      type="number"
                      step="0.01"
                      min="0"
                      max={recordPaymentBooking.totalAmount - recordPaymentBooking.amountPaid}
                      value={recordPaymentAmount}
                      onChange={(e) => setRecordPaymentAmount(e.target.value)}
                      className="w-full rounded-lg border border-gray-200 pl-8 pr-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
                      placeholder="0.00"
                    />
                  </div>
                  <p className="mt-1 text-xs text-gray-500">
                    Max: {formatCurrency(recordPaymentBooking.totalAmount - recordPaymentBooking.amountPaid)}
                  </p>
                </div>

                {/* Payment Method */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Method <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'cash', label: 'Cash' },
                      { id: 'card', label: 'Credit Card' },
                      { id: 'check', label: 'Check' },
                      { id: 'transfer', label: 'Bank Transfer' },
                    ].map((method) => (
                      <label
                        key={method.id}
                        className={`flex items-center gap-2 rounded-lg border px-3 py-2 cursor-pointer transition-colors ${
                          recordPaymentMethod === method.id
                            ? 'border-green-500 bg-green-50 text-green-700'
                            : 'border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="payment-method"
                          value={method.id}
                          checked={recordPaymentMethod === method.id}
                          onChange={(e) => setRecordPaymentMethod(e.target.value)}
                          className="sr-only"
                        />
                        <span className="text-sm font-medium">{method.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label htmlFor="payment-notes" className="block text-sm font-medium text-gray-700 mb-1">
                    Notes (Optional)
                  </label>
                  <textarea
                    id="payment-notes"
                    value={recordPaymentNotes}
                    onChange={(e) => setRecordPaymentNotes(e.target.value)}
                    placeholder="Add any notes about this payment..."
                    rows={2}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
                  />
                </div>

                {/* Info notice */}
                {parseFloat(recordPaymentAmount) >= (recordPaymentBooking.totalAmount - recordPaymentBooking.amountPaid - 0.01) && (
                  <div className="flex items-start gap-2 rounded-lg bg-green-50 border border-green-100 p-3">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-green-700">
                      <p className="font-medium">This will mark the booking as Paid in Full</p>
                      <p>The payment status will be updated to &quot;Paid&quot;</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4">
                <button
                  onClick={() => {
                    setShowRecordPaymentModal(false);
                    setRecordPaymentBooking(null);
                    setRecordPaymentAmount('');
                    setRecordPaymentNotes('');
                  }}
                  disabled={isRecordingPayment}
                  className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRecordPayment}
                  disabled={isRecordingPayment || !recordPaymentAmount || parseFloat(recordPaymentAmount) <= 0}
                  className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isRecordingPayment ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4" />
                      Record Payment
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// Pet Information Component for Booking Details
function BookingPetInfo({ confirmationNumber }: { confirmationNumber: string }) {
  const [petInfo, setPetInfo] = useState<BookingPets | null>(null);

  useEffect(() => {
    const pets = getBookingPets(confirmationNumber);
    setPetInfo(pets);
  }, [confirmationNumber]);

  // Don't render if no pets
  if (!petInfo || petInfo.pets.length === 0) {
    return null;
  }

  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900">
        <svg className="h-4 w-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
        </svg>
        Pet Information ({petInfo.pets.length} pet{petInfo.pets.length > 1 ? 's' : ''})
      </h3>
      <div className="space-y-2">
        {petInfo.pets.map((pet, index) => (
          <div key={pet.id || index} className="flex items-center justify-between rounded-lg bg-white p-3 border border-amber-100">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100">
                <svg className="h-4 w-4 text-amber-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">{pet.name}</p>
                <p className="text-xs text-gray-500">
                  {pet.breed} • {pet.weight} {pet.weightUnit} • {pet.type}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {pet.vaccinationVerified && (
                <span className="inline-flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
                  <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Vaccinated
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
      {petInfo.petFeeTotal > 0 && (
        <div className="mt-3 pt-3 border-t border-amber-200 flex items-center justify-between text-sm">
          <span className="text-amber-800">Pet Fee</span>
          <span className="font-medium text-amber-900">${petInfo.petFeeTotal.toFixed(2)}</span>
        </div>
      )}
    </div>
  );
}

// Vehicle Information Component for Booking Details
function BookingVehicleInfo({ confirmationNumber }: { confirmationNumber: string }) {
  const [vehicleInfo, setVehicleInfo] = useState<BookingVehicles | null>(null);

  useEffect(() => {
    const vehicles = getBookingVehicles(confirmationNumber);
    setVehicleInfo(vehicles);
  }, [confirmationNumber]);

  // Don't render if no vehicles
  if (!vehicleInfo || vehicleInfo.vehicles.length === 0) {
    return null;
  }

  return (
    <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900">
        <svg className="h-4 w-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
        Vehicle Information ({vehicleInfo.vehicles.length} vehicle{vehicleInfo.vehicles.length > 1 ? 's' : ''})
      </h3>
      <div className="space-y-2">
        {vehicleInfo.vehicles.map((vehicle, index) => (
          <div key={vehicle.id || index} className="flex items-center justify-between rounded-lg bg-white p-3 border border-blue-100">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100">
                <svg className="h-4 w-4 text-blue-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {vehicle.year && `${vehicle.year} `}{vehicle.make} {vehicle.model}
                </p>
                <p className="text-xs text-gray-500">
                  {getVehicleTypeDisplayName(vehicle.type)} • {vehicle.licensePlate}
                  {vehicle.licensePlateState && ` (${vehicle.licensePlateState})`}
                  {vehicle.color && ` • ${vehicle.color}`}
                  {vehicle.length && ` • ${vehicle.length} ft`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {vehicle.towedVehicle && (
                <span className="inline-flex items-center gap-1 text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                  <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                  +Towed
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
      {vehicleInfo.vehicles.some(v => v.towedVehicle) && (
        <div className="mt-3 pt-3 border-t border-blue-200 text-xs text-blue-700">
          <p className="font-medium mb-1">Towed Vehicles:</p>
          {vehicleInfo.vehicles
            .filter(v => v.towedVehicle)
            .map((v, i) => (
              <p key={i} className="ml-2">
                {v.towedVehicle?.type}: {v.towedVehicle?.make} {v.towedVehicle?.model} ({v.towedVehicle?.licensePlate})
              </p>
            ))}
        </div>
      )}
    </div>
  );
}

// Emergency Contact Information Component for Booking Details
function BookingEmergencyContactInfo({ confirmationNumber }: { confirmationNumber: string }) {
  const [contactInfo, setContactInfo] = useState<BookingEmergencyContacts | null>(null);

  useEffect(() => {
    const contacts = getBookingEmergencyContacts(confirmationNumber);
    setContactInfo(contacts);
  }, [confirmationNumber]);

  // Don't render if no emergency contacts
  if (!contactInfo || contactInfo.contacts.length === 0) {
    return null;
  }

  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-4">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900">
        <HeartPulse className="h-4 w-4 text-red-600" />
        Emergency Contacts ({contactInfo.contacts.length})
      </h3>
      <div className="space-y-2">
        {contactInfo.contacts.map((contact, index) => (
          <div key={contact.id || index} className="flex items-start justify-between rounded-lg bg-white p-3 border border-red-100">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100">
                <User className="h-4 w-4 text-red-700" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">{contact.name}</p>
                <p className="text-xs text-gray-600">{contact.relationship}</p>
                <div className="mt-1 flex flex-wrap gap-2 text-xs text-gray-500">
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3 w-3" />
                    {contact.phone}
                  </span>
                  {contact.alternatePhone && (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      Alt: {contact.alternatePhone}
                    </span>
                  )}
                  {contact.email && (
                    <span className="inline-flex items-center gap-1">
                      <Mail className="h-3 w-3" />
                      {contact.email}
                    </span>
                  )}
                </div>
                {contact.notes && (
                  <p className="mt-1 text-xs text-gray-400 italic">{contact.notes}</p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Security Deposit Information Component for Booking Details
function BookingSecurityDepositInfo({ confirmationNumber }: { confirmationNumber: string }) {
  const [deposit, setDeposit] = useState<SecurityDeposit | null>(null);
  const [showReleaseModal, setShowReleaseModal] = useState(false);
  const [showCaptureModal, setShowCaptureModal] = useState(false);
  const [releaseNotes, setReleaseNotes] = useState('');
  const [captureAmount, setCaptureAmount] = useState(0);
  const [captureReason, setCaptureReason] = useState('');
  const [damageDescription, setDamageDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const depositData = getSecurityDeposit(confirmationNumber);
    setDeposit(depositData);
    if (depositData) {
      setCaptureAmount(depositData.amount);
    }
  }, [confirmationNumber]);

  const handleRelease = () => {
    setIsLoading(true);
    const result = releaseSecurityDeposit(confirmationNumber, 'admin@demo.com', releaseNotes);
    if (result) {
      setDeposit(result);
      toast.success('Security deposit released successfully');
    } else {
      toast.error('Failed to release deposit');
    }
    setShowReleaseModal(false);
    setReleaseNotes('');
    setIsLoading(false);
  };

  const handleCapture = () => {
    setIsLoading(true);
    const result = captureSecurityDeposit(
      confirmationNumber,
      'admin@demo.com',
      captureAmount,
      captureReason,
      damageDescription
    );
    if (result) {
      setDeposit(result);
      toast.success(`$${captureAmount} captured from security deposit`);
    } else {
      toast.error('Failed to capture deposit');
    }
    setShowCaptureModal(false);
    setCaptureReason('');
    setDamageDescription('');
    setIsLoading(false);
  };

  // Get status styling
  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'held':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'released':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'captured':
      case 'partially_captured':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'expired':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Check if deposits are enabled
  const settings = getSecurityDepositSettings('demo-campground');
  if (!settings?.securityDepositsEnabled) {
    return null;
  }

  // Don't render if no deposit exists
  if (!deposit) {
    return null;
  }

  return (
    <>
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900">
          <ShieldAlert className="h-4 w-4 text-amber-600" />
          Security Deposit
        </h3>

        <div className="space-y-3">
          {/* Deposit Amount & Status */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xl font-bold text-gray-900">${deposit.amount.toFixed(2)}</p>
              <p className="text-xs text-gray-500">{deposit.currency}</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusStyle(deposit.status)}`}>
              {formatDepositStatus(deposit.status)}
            </span>
          </div>

          {/* Hold Details */}
          {deposit.holdPlacedAt && (
            <div className="text-xs text-gray-600 space-y-1">
              <p>
                <span className="font-medium">Hold placed:</span>{' '}
                {new Date(deposit.holdPlacedAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
              {deposit.holdExpiresAt && deposit.status === 'held' && (
                <p>
                  <span className="font-medium">Expires:</span>{' '}
                  {new Date(deposit.holdExpiresAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </p>
              )}
            </div>
          )}

          {/* Release Details */}
          {deposit.status === 'released' && deposit.releasedAt && (
            <div className="rounded-lg bg-green-100 border border-green-200 p-3 text-xs">
              <div className="flex items-center gap-2 text-green-800 font-medium mb-1">
                <Check className="h-3.5 w-3.5" />
                Released
              </div>
              <p className="text-green-700">
                {new Date(deposit.releasedAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
                {deposit.releasedBy && ` by ${deposit.releasedBy}`}
              </p>
              {deposit.releaseNotes && (
                <p className="mt-1 text-green-600 italic">&quot;{deposit.releaseNotes}&quot;</p>
              )}
            </div>
          )}

          {/* Capture Details */}
          {(deposit.status === 'captured' || deposit.status === 'partially_captured') && deposit.capturedAt && (
            <div className="rounded-lg bg-red-100 border border-red-200 p-3 text-xs">
              <div className="flex items-center gap-2 text-red-800 font-medium mb-1">
                <AlertCircle className="h-3.5 w-3.5" />
                {deposit.status === 'partially_captured' ? 'Partially Captured' : 'Captured'}
              </div>
              <p className="text-red-700 font-medium">
                ${deposit.capturedAmount?.toFixed(2)} of ${deposit.amount.toFixed(2)}
              </p>
              <p className="text-red-700 mt-1">
                {new Date(deposit.capturedAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                })}
                {deposit.capturedBy && ` by ${deposit.capturedBy}`}
              </p>
              {deposit.captureReason && (
                <p className="mt-1 text-red-600">
                  <span className="font-medium">Reason:</span> {deposit.captureReason}
                </p>
              )}
              {deposit.damageDescription && (
                <p className="mt-1 text-red-600">
                  <span className="font-medium">Details:</span> {deposit.damageDescription}
                </p>
              )}
            </div>
          )}

          {/* Action Buttons - Only show for held deposits */}
          {deposit.status === 'held' && (
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setShowReleaseModal(true)}
                className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-green-600 px-3 py-2 text-xs font-medium text-white hover:bg-green-700 transition-colors"
              >
                <Unlock className="h-3.5 w-3.5" />
                Release Hold
              </button>
              <button
                onClick={() => setShowCaptureModal(true)}
                className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-xs font-medium text-white hover:bg-red-700 transition-colors"
              >
                <DollarSign className="h-3.5 w-3.5" />
                Capture for Damage
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Release Modal */}
      {showReleaseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Unlock className="h-5 w-5 text-green-600" />
              Release Security Deposit
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              This will release the ${deposit.amount.toFixed(2)} hold on the guest&apos;s card.
              They will receive an email notification.
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes (optional)
              </label>
              <textarea
                value={releaseNotes}
                onChange={(e) => setReleaseNotes(e.target.value)}
                placeholder="e.g., Site inspected, no damage found"
                rows={2}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowReleaseModal(false)}
                className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleRelease}
                disabled={isLoading}
                className="flex-1 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
              >
                {isLoading ? 'Releasing...' : 'Release Hold'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Capture Modal */}
      {showCaptureModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-600" />
              Capture Security Deposit
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Capture some or all of the security deposit for damage.
              The guest will be charged and notified.
            </p>

            <div className="space-y-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Amount to Capture (max ${deposit.amount.toFixed(2)})
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                  <input
                    type="number"
                    value={captureAmount}
                    onChange={(e) => setCaptureAmount(Math.min(deposit.amount, parseFloat(e.target.value) || 0))}
                    min={0}
                    max={deposit.amount}
                    step={0.01}
                    className="w-full pl-8 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Reason for Capture *
                </label>
                <input
                  type="text"
                  value={captureReason}
                  onChange={(e) => setCaptureReason(e.target.value)}
                  placeholder="e.g., Damage to picnic table"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Damage Description
                </label>
                <textarea
                  value={damageDescription}
                  onChange={(e) => setDamageDescription(e.target.value)}
                  placeholder="Describe the damage in detail..."
                  rows={3}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowCaptureModal(false)}
                className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleCapture}
                disabled={isLoading || !captureReason || captureAmount <= 0}
                className="flex-1 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                {isLoading ? 'Processing...' : `Capture $${captureAmount.toFixed(2)}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// Payment Retry Information Component for Booking Details
function BookingPaymentRetryInfo({ bookingId }: { bookingId: string }) {
  const [failedPayments, setFailedPayments] = useState<FailedPayment[]>([]);
  const [showRetryModal, setShowRetryModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<FailedPayment | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [resolveNotes, setResolveNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [expandedPaymentId, setExpandedPaymentId] = useState<string | null>(null);

  useEffect(() => {
    const payments = getFailedPaymentsByBooking(bookingId);
    setFailedPayments(payments);
  }, [bookingId]);

  const settings = getPaymentRetrySettings('demo-campground');

  // Handle manual retry
  const handleRetry = () => {
    if (!selectedPayment) return;
    setIsLoading(true);
    const result = triggerManualRetry(selectedPayment.id);
    if (result) {
      setFailedPayments((prev) =>
        prev.map((p) => (p.id === result.id ? result : p))
      );
      if (result.status === 'recovered') {
        toast.success('Payment recovered successfully!');
      } else {
        toast.info('Retry attempted. Check status for result.');
      }
    } else {
      toast.error('Failed to trigger retry');
    }
    setShowRetryModal(false);
    setSelectedPayment(null);
    setIsLoading(false);
  };

  // Handle cancel
  const handleCancel = () => {
    if (!selectedPayment) return;
    setIsLoading(true);
    const result = cancelFailedPayment(selectedPayment.id, cancelReason);
    if (result) {
      setFailedPayments((prev) =>
        prev.map((p) => (p.id === result.id ? result : p))
      );
      toast.success('Payment cancelled successfully');
    } else {
      toast.error('Failed to cancel payment');
    }
    setShowCancelModal(false);
    setSelectedPayment(null);
    setCancelReason('');
    setIsLoading(false);
  };

  // Handle resolve
  const handleResolve = () => {
    if (!selectedPayment) return;
    setIsLoading(true);
    const result = markAsResolved(selectedPayment.id, resolveNotes, 'admin@demo.com');
    if (result) {
      setFailedPayments((prev) =>
        prev.map((p) => (p.id === result.id ? result : p))
      );
      toast.success('Payment marked as resolved');
    } else {
      toast.error('Failed to mark as resolved');
    }
    setShowResolveModal(false);
    setSelectedPayment(null);
    setResolveNotes('');
    setIsLoading(false);
  };

  // Check if payment retry is enabled
  if (!settings?.enabled) {
    return null;
  }

  // Don't render if no failed payments
  if (failedPayments.length === 0) {
    return null;
  }

  return (
    <>
      <div className="rounded-lg border border-red-200 bg-red-50 p-4">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900">
          <RotateCcw className="h-4 w-4 text-red-600" />
          Failed Payments & Retries
        </h3>

        <div className="space-y-3">
          {failedPayments.map((payment) => (
            <div
              key={payment.id}
              className="rounded-lg bg-white border border-red-100 overflow-hidden"
            >
              {/* Payment Summary Row */}
              <div
                className="p-3 cursor-pointer hover:bg-red-50/50 transition-colors"
                onClick={() =>
                  setExpandedPaymentId(
                    expandedPaymentId === payment.id ? null : payment.id
                  )
                }
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-red-500" />
                    <span className="font-medium text-gray-900">
                      ${payment.amount.toFixed(2)}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${getRetryStatusColor(
                        payment.status
                      )}`}
                    >
                      {formatRetryStatus(payment.status)}
                    </span>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 text-gray-400 transition-transform ${
                      expandedPaymentId === payment.id ? 'rotate-180' : ''
                    }`}
                  />
                </div>
                <div className="mt-1 text-xs text-gray-500">
                  Failed on{' '}
                  {new Date(payment.failedAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                  {' • '}
                  {formatErrorCode(payment.originalErrorCode)}
                </div>
              </div>

              {/* Expanded Details */}
              {expandedPaymentId === payment.id && (
                <div className="px-3 pb-3 space-y-3 border-t border-red-100">
                  {/* Error Details */}
                  <div className="pt-3">
                    <p className="text-xs font-medium text-gray-700 mb-1">
                      Error Details
                    </p>
                    <p className="text-xs text-gray-600">
                      {payment.originalErrorMessage || 'Unknown error occurred'}
                    </p>
                  </div>

                  {/* Retry History */}
                  <div>
                    <p className="text-xs font-medium text-gray-700 mb-2">
                      Retry History ({payment.currentAttempt}/{payment.maxAttempts})
                    </p>
                    <div className="space-y-2">
                      {payment.retryAttempts.map((attempt) => (
                        <div
                          key={attempt.id}
                          className={`flex items-center gap-2 text-xs p-2 rounded ${
                            attempt.status === 'succeeded'
                              ? 'bg-green-50'
                              : attempt.status === 'failed'
                              ? 'bg-red-50'
                              : attempt.status === 'cancelled'
                              ? 'bg-gray-50'
                              : 'bg-blue-50'
                          }`}
                        >
                          <span className="w-16 font-medium">
                            Attempt {attempt.attemptNumber}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-xs ${
                              attempt.status === 'succeeded'
                                ? 'bg-green-100 text-green-700'
                                : attempt.status === 'failed'
                                ? 'bg-red-100 text-red-700'
                                : attempt.status === 'cancelled'
                                ? 'bg-gray-100 text-gray-700'
                                : 'bg-blue-100 text-blue-700'
                            }`}
                          >
                            {attempt.status}
                          </span>
                          <span className="text-gray-500">
                            {attempt.attemptedAt
                              ? new Date(attempt.attemptedAt).toLocaleString(
                                  'en-US',
                                  {
                                    month: 'short',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  }
                                )
                              : `Scheduled: ${new Date(
                                  attempt.scheduledAt
                                ).toLocaleString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}`}
                          </span>
                          {attempt.errorMessage && (
                            <span className="text-red-600">
                              - {attempt.errorMessage}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Next Retry Info */}
                  {payment.nextRetryAt &&
                    (payment.status === 'pending_retry' ||
                      payment.status === 'retrying') && (
                      <div className="rounded-lg bg-blue-50 border border-blue-200 p-2 text-xs">
                        <p className="text-blue-800">
                          <span className="font-medium">Next retry:</span>{' '}
                          {new Date(payment.nextRetryAt).toLocaleString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    )}

                  {/* Resolution Info */}
                  {payment.resolvedAt && (
                    <div
                      className={`rounded-lg p-2 text-xs ${
                        payment.status === 'recovered'
                          ? 'bg-green-50 border border-green-200'
                          : 'bg-gray-50 border border-gray-200'
                      }`}
                    >
                      <p
                        className={
                          payment.status === 'recovered'
                            ? 'text-green-800'
                            : 'text-gray-700'
                        }
                      >
                        <span className="font-medium">Resolved:</span>{' '}
                        {new Date(payment.resolvedAt).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                        {payment.resolvedBy && ` by ${payment.resolvedBy}`}
                      </p>
                      {payment.resolutionNotes && (
                        <p
                          className={`mt-1 ${
                            payment.status === 'recovered'
                              ? 'text-green-700'
                              : 'text-gray-600'
                          }`}
                        >
                          {payment.resolutionNotes}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Action Buttons */}
                  {(payment.status === 'pending_retry' ||
                    payment.status === 'retrying' ||
                    payment.status === 'failed_max_attempts' ||
                    payment.status === 'manual_review') && (
                    <div className="flex gap-2 pt-2 border-t border-red-100">
                      {settings?.allowManualRetry && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPayment(payment);
                            setShowRetryModal(true);
                          }}
                          className="flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                        >
                          <RefreshCw className="h-3 w-3" />
                          Retry Now
                        </button>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedPayment(payment);
                          setShowResolveModal(true);
                        }}
                        className="flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-green-700 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
                      >
                        <Check className="h-3 w-3" />
                        Mark Resolved
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedPayment(payment);
                          setShowCancelModal(true);
                        }}
                        className="flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-red-700 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                      >
                        <Ban className="h-3 w-3" />
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Retry Confirmation Modal */}
      {showRetryModal && selectedPayment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          onClick={() => {
            setShowRetryModal(false);
            setSelectedPayment(null);
          }}
        >
          <div
            className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <RefreshCw className="h-5 w-5 text-blue-600" />
              Retry Payment
            </h3>
            <p className="mt-2 text-sm text-gray-600">
              Are you sure you want to manually retry this payment of{' '}
              <strong>${selectedPayment.amount.toFixed(2)}</strong>?
            </p>
            <p className="mt-2 text-xs text-gray-500">
              This will immediately attempt to charge the card on file.
            </p>
            <div className="mt-6 flex gap-3 justify-end">
              <button
                onClick={() => {
                  setShowRetryModal(false);
                  setSelectedPayment(null);
                }}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleRetry}
                disabled={isLoading}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {isLoading ? 'Processing...' : 'Retry Now'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {showCancelModal && selectedPayment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          onClick={() => {
            setShowCancelModal(false);
            setSelectedPayment(null);
            setCancelReason('');
          }}
        >
          <div
            className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Ban className="h-5 w-5 text-red-600" />
              Cancel Payment Retries
            </h3>
            <p className="mt-2 text-sm text-gray-600">
              This will cancel all scheduled retries for this payment. The guest
              will not be charged.
            </p>
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Reason (optional)
              </label>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Why are you cancelling this payment?"
                rows={3}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
              />
            </div>
            <div className="mt-6 flex gap-3 justify-end">
              <button
                onClick={() => {
                  setShowCancelModal(false);
                  setSelectedPayment(null);
                  setCancelReason('');
                }}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Keep Retrying
              </button>
              <button
                onClick={handleCancel}
                disabled={isLoading}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                {isLoading ? 'Cancelling...' : 'Cancel Retries'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Resolve Modal */}
      {showResolveModal && selectedPayment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          onClick={() => {
            setShowResolveModal(false);
            setSelectedPayment(null);
            setResolveNotes('');
          }}
        >
          <div
            className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Check className="h-5 w-5 text-green-600" />
              Mark as Resolved
            </h3>
            <p className="mt-2 text-sm text-gray-600">
              Mark this payment as resolved manually. Use this if payment was
              collected through other means (cash, different card, etc.).
            </p>
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Resolution Notes
              </label>
              <textarea
                value={resolveNotes}
                onChange={(e) => setResolveNotes(e.target.value)}
                placeholder="How was this payment resolved?"
                rows={3}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
              />
            </div>
            <div className="mt-6 flex gap-3 justify-end">
              <button
                onClick={() => {
                  setShowResolveModal(false);
                  setSelectedPayment(null);
                  setResolveNotes('');
                }}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleResolve}
                disabled={isLoading}
                className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
              >
                {isLoading ? 'Saving...' : 'Mark Resolved'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
