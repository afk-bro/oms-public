'use client';

import { useState, useEffect } from 'react';
import { notFound, useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Calendar,
  MapPin,
  Users,
  Mail,
  Phone,
  Copy,
  CheckCircle,
  ExternalLink,
  Download,
  AlertTriangle,
  XCircle,
  Clock,
  CreditCard,
  ArrowLeft,
  FileText,
  ClipboardCheck,
  Smartphone,
  Bell,
  BellOff,
  Sunrise,
  Sunset,
  Paperclip,
  Upload,
  File,
  Maximize2,
  Trash2,
  ChevronDown,
  MessageSquare,
  Edit3,
  CalendarRange,
  Home,
  UserPlus,
} from 'lucide-react';
import { getOrganizationBySlug, OrganizationConfig } from '@/lib/data/mock-organizations';
import {
  ModificationRequest,
  ModificationType,
  getModificationRequestsByBooking,
  createModificationRequest,
  canRequestModification,
  formatModificationType,
} from '@/lib/data/modification-request-store';

// Mock booking data type
interface BookingData {
  confirmationNumber: string;
  status: 'pending' | 'confirmed' | 'hold' | 'tentative' | 'active' | 'completed' | 'cancelled';
  paymentStatus: 'pending' | 'deposit_paid' | 'paid' | 'refunded' | 'pay_on_arrival';
  checkInDate: string;
  checkOutDate: string;
  guestFirstName: string;
  guestLastName: string;
  guestEmail: string;
  guestPhone: string;
  guestAddress?: string;
  adults: number;
  children: number;
  resourceType: string;
  resourceName: string | null;
  totalAmount: number;
  amountPaid: number;
  extras: Array<{ name: string; quantity: number; price: number }>;
  createdAt: string;
  notes?: string;
}

// Flex time request type
interface FlexTimeRequest {
  id: string;
  bookingId: string;
  confirmationNumber: string;
  guestName: string;
  guestEmail: string;
  type: 'early-check-in' | 'late-checkout';
  requestedTime: string;
  fee: number;
  status: 'pending' | 'approved' | 'rejected';
  requestDate: string;
  processedDate?: string;
  processedBy?: string;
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
  dataUrl: string;
}

const ATTACHMENTS_STORAGE_KEY = 'oms-booking-attachments';
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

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

// Mock booking database - in production this would come from Supabase
const mockBookings: Record<string, BookingData> = {
  'BK-2025-001234': {
    confirmationNumber: 'BK-2025-001234',
    status: 'confirmed',
    paymentStatus: 'paid',
    checkInDate: '2025-01-15',
    checkOutDate: '2025-01-18',
    guestFirstName: 'John',
    guestLastName: 'Smith',
    guestEmail: 'john.smith@example.com',
    guestPhone: '(555) 123-4567',
    guestAddress: '123 Main St, Anytown, USA 12345',
    adults: 2,
    children: 1,
    resourceType: 'Tent Campsite',
    resourceName: 'Site A1 - Lakefront',
    totalAmount: 162.00,
    amountPaid: 162.00,
    extras: [
      { name: 'Firewood Bundle', quantity: 2, price: 8.00 },
      { name: "S'mores Kit", quantity: 1, price: 10.00 },
    ],
    createdAt: '2024-12-28T10:30:00Z',
    notes: 'Arriving after 6pm',
  },
  'BK-2025-001235': {
    confirmationNumber: 'BK-2025-001235',
    status: 'pending',
    paymentStatus: 'deposit_paid',
    checkInDate: '2025-02-10',
    checkOutDate: '2025-02-14',
    guestFirstName: 'Sarah',
    guestLastName: 'Johnson',
    guestEmail: 'sarah.j@example.com',
    guestPhone: '(555) 987-6543',
    adults: 4,
    children: 0,
    resourceType: 'RV Site',
    resourceName: 'RV-05 Full Hookup',
    totalAmount: 280.00,
    amountPaid: 84.00,
    extras: [],
    createdAt: '2024-12-30T14:15:00Z',
  },
};

// Function to look up booking by confirmation number
function getBookingByConfirmation(confirmationNumber: string): BookingData | null {
  // First try direct lookup
  if (mockBookings[confirmationNumber]) {
    return mockBookings[confirmationNumber];
  }

  // Also try case-insensitive search
  const upper = confirmationNumber.toUpperCase();
  for (const [key, booking] of Object.entries(mockBookings)) {
    if (key.toUpperCase() === upper) {
      return booking;
    }
  }

  return null;
}

export default function GuestPortalPage() {
  const params = useParams();
  const slug = params.slug as string;
  const confirmationNumber = params.confirmationNumber as string;

  const [booking, setBooking] = useState<BookingData | null>(null);
  const [org, setOrg] = useState<{ config: OrganizationConfig } | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [smsOptedOut, setSmsOptedOut] = useState(false);
  const [togglingSmsPref, setTogglingSmsPref] = useState(false);
  const [showEarlyCheckInModal, setShowEarlyCheckInModal] = useState(false);
  const [showLateCheckoutModal, setShowLateCheckoutModal] = useState(false);
  const [selectedTime, setSelectedTime] = useState('');
  const [submittingRequest, setSubmittingRequest] = useState(false);
  const [existingRequests, setExistingRequests] = useState<FlexTimeRequest[]>([]);
  const [requestSubmitted, setRequestSubmitted] = useState<'early-check-in' | 'late-checkout' | null>(null);

  // Attachments state
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [showAttachments, setShowAttachments] = useState(false);
  const [isUploadingAttachment, setIsUploadingAttachment] = useState(false);
  const [previewAttachment, setPreviewAttachment] = useState<Attachment | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  // Messaging state
  const [messages, setMessages] = useState<Message[]>([]);
  const [showMessages, setShowMessages] = useState(false);
  const [newMessageContent, setNewMessageContent] = useState('');
  const [isSendingMessage, setIsSendingMessage] = useState(false);

  // Modification request state
  const [modificationRequests, setModificationRequests] = useState<ModificationRequest[]>([]);
  const [showModificationModal, setShowModificationModal] = useState(false);
  const [modificationSubmitting, setModificationSubmitting] = useState(false);
  const [modificationSuccess, setModificationSuccess] = useState(false);
  const [modificationForm, setModificationForm] = useState<{
    type: ModificationType;
    requestedValue: string;
    reason: string;
    newCheckIn?: string;
    newCheckOut?: string;
    newAdults?: number;
    newChildren?: number;
  }>({
    type: 'dates',
    requestedValue: '',
    reason: '',
  });

  useEffect(() => {
    // Load organization
    const organization = getOrganizationBySlug(slug);
    if (organization) {
      setOrg(organization);
    }

    // Load booking
    const bookingData = getBookingByConfirmation(confirmationNumber);
    if (bookingData) {
      setBooking(bookingData);
    }

    // Load existing flex time requests from localStorage
    try {
      const storedRequests = localStorage.getItem('oms-flex-time-requests');
      if (storedRequests) {
        const allRequests: FlexTimeRequest[] = JSON.parse(storedRequests);
        const bookingRequests = allRequests.filter(
          (req) => req.confirmationNumber === confirmationNumber
        );
        setExistingRequests(bookingRequests);
      }
    } catch {
      console.error('Failed to load flex time requests');
    }

    // Load attachments for this booking
    const bookingAttachments = getAttachmentsByBookingId(`booking-${confirmationNumber}`);
    setAttachments(bookingAttachments);

    // Load messages for this booking
    const bookingMessages = getMessagesByBookingId(`booking-${confirmationNumber}`);
    setMessages(bookingMessages);
    // Mark admin messages as read when guest views
    markMessagesAsRead(`booking-${confirmationNumber}`, 'guest');

    // Load modification requests for this booking
    const modRequests = getModificationRequestsByBooking(confirmationNumber);
    setModificationRequests(modRequests);

    setLoading(false);
  }, [slug, confirmationNumber]);

  // Handle file upload
  const handleGuestFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0 || !booking) return;

    const file = files[0];
    if (!file) return;

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      alert(`File too large. Maximum size is ${formatFileSize(MAX_FILE_SIZE)}`);
      return;
    }

    // Validate file type
    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      alert('Invalid file type. Allowed: JPG, PNG, GIF, PDF, DOC, DOCX');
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
        bookingId: `booking-${booking.confirmationNumber}`,
        name: file.name,
        type: getFileType(file.type),
        size: file.size,
        uploadedBy: 'guest',
        uploadedAt: new Date(),
        dataUrl,
      };

      saveAttachment(newAttachment);
      setAttachments((prev) => [...prev, newAttachment]);
      setUploadSuccess(true);
      setTimeout(() => setUploadSuccess(false), 3000);
    } catch {
      alert('Failed to upload file');
    } finally {
      setIsUploadingAttachment(false);
      // Reset input
      event.target.value = '';
    }
  };

  // Handle attachment delete
  const handleGuestDeleteAttachment = (attachment: Attachment) => {
    if (attachment.uploadedBy !== 'guest') {
      alert('You can only delete files you uploaded');
      return;
    }
    deleteAttachmentById(attachment.id);
    setAttachments((prev) => prev.filter((a) => a.id !== attachment.id));
  };

  // Handle attachment download
  const handleGuestDownloadAttachment = (attachment: Attachment) => {
    const link = document.createElement('a');
    link.href = attachment.dataUrl;
    link.download = attachment.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Handle sending a message from guest
  const handleGuestSendMessage = () => {
    if (!booking || !newMessageContent.trim()) return;

    setIsSendingMessage(true);

    try {
      const newMessage: Message = {
        id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        bookingId: `booking-${confirmationNumber}`,
        content: newMessageContent.trim(),
        sender: 'guest',
        senderName: `${booking.guestFirstName} ${booking.guestLastName}`,
        createdAt: new Date(),
        read: false,
      };

      saveMessage(newMessage);
      setMessages((prev) => [...prev, newMessage]);
      setNewMessageContent('');
    } catch {
      alert('Failed to send message. Please try again.');
    } finally {
      setIsSendingMessage(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!org) {
    notFound();
  }

  if (!booking) {
    return (
      <div
        className="min-h-screen"
        style={{
          '--org-primary': org.config.primaryColor,
          '--org-accent': org.config.accentColor,
        } as React.CSSProperties}
      >
        {/* Header */}
        <header
          className="py-6"
          style={{ backgroundColor: org.config.primaryColor }}
        >
          <div className="mx-auto px-4 sm:px-6 lg:px-8" style={{ maxWidth: '80rem' }}>
            <Link
              href={`/org/${slug}`}
              className="text-white/80 hover:text-white flex items-center gap-2 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              <span className="font-medium">{org.config.name}</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto px-4 py-16 sm:px-6 lg:px-8" style={{ maxWidth: '32rem' }}>
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
            <h1 className="mt-6 font-serif text-2xl font-bold text-gray-900">
              Booking Not Found
            </h1>
            <p className="mt-2 text-gray-600">
              We couldn&apos;t find a booking with confirmation number <strong>{confirmationNumber}</strong>.
              Please check the number and try again.
            </p>
            <div className="mt-8">
              <Link
                href={`/org/${slug}`}
                className="inline-flex items-center gap-2 rounded-xl px-6 py-3 font-semibold text-white transition-all hover:opacity-90"
                style={{ backgroundColor: org.config.primaryColor }}
              >
                Return to {org.config.name}
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const config = org.config;

  // Calculate number of nights
  const checkInDate = new Date(booking.checkInDate + 'T00:00:00');
  const checkOutDate = new Date(booking.checkOutDate + 'T00:00:00');
  const nights = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));

  // Format dates
  const formatDate = (date: Date) =>
    date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  const formatShortDate = (date: Date) =>
    date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  // Copy confirmation number
  const handleCopy = () => {
    navigator.clipboard.writeText(booking.confirmationNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Generate Google Calendar URL
  const getGoogleCalendarUrl = () => {
    const title = encodeURIComponent(`Reservation at ${config.name}`);
    const details = encodeURIComponent(
      `Confirmation #: ${booking.confirmationNumber}\n${booking.resourceType} - ${booking.resourceName || 'Any Available'}\n${booking.adults} adult${booking.adults !== 1 ? 's' : ''}${booking.children > 0 ? `, ${booking.children} child${booking.children !== 1 ? 'ren' : ''}` : ''}`
    );
    const location = encodeURIComponent(config.name);
    const startDate = booking.checkInDate.replace(/-/g, '');
    const endDate = booking.checkOutDate.replace(/-/g, '');

    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&location=${location}&dates=${startDate}/${endDate}`;
  };

  // Generate ICS file content
  const generateIcsContent = () => {
    const startDate = booking.checkInDate.replace(/-/g, '');
    const endDate = booking.checkOutDate.replace(/-/g, '');

    return `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//OMS//Booking//EN
BEGIN:VEVENT
UID:${booking.confirmationNumber}@oms
DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z
DTSTART;VALUE=DATE:${startDate}
DTEND;VALUE=DATE:${endDate}
SUMMARY:Reservation at ${config.name}
DESCRIPTION:Confirmation #: ${booking.confirmationNumber}\\n${booking.resourceType} - ${booking.resourceName || 'Any Available'}\\n${booking.adults} adult${booking.adults !== 1 ? 's' : ''}${booking.children > 0 ? `, ${booking.children} child${booking.children !== 1 ? 'ren' : ''}` : ''}
LOCATION:${config.name}
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;
  };

  // Download ICS file
  const downloadIcs = () => {
    const icsContent = generateIcsContent();
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `reservation-${booking.confirmationNumber}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Handle cancellation
  const handleCancelBooking = async () => {
    setCancelling(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Update booking status (in production this would be an API call)
    setBooking(prev => prev ? { ...prev, status: 'cancelled' } : null);
    setShowCancelModal(false);
    setCancelling(false);
  };

  // Handle flex time request submission
  const handleSubmitFlexTimeRequest = async (type: 'early-check-in' | 'late-checkout') => {
    if (!booking || !selectedTime) return;

    setSubmittingRequest(true);
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Determine fee based on type
    const fee = type === 'early-check-in' ? 25 : 30; // Default fees from settings

    const newRequest: FlexTimeRequest = {
      id: `flex-${Date.now()}`,
      bookingId: booking.confirmationNumber,
      confirmationNumber: booking.confirmationNumber,
      guestName: `${booking.guestFirstName} ${booking.guestLastName}`,
      guestEmail: booking.guestEmail,
      type,
      requestedTime: selectedTime,
      fee,
      status: 'pending',
      requestDate: new Date().toISOString(),
    };

    // Save to localStorage
    try {
      const storedRequests = localStorage.getItem('oms-flex-time-requests');
      const allRequests: FlexTimeRequest[] = storedRequests ? JSON.parse(storedRequests) : [];
      allRequests.push(newRequest);
      localStorage.setItem('oms-flex-time-requests', JSON.stringify(allRequests));
      setExistingRequests([...existingRequests, newRequest]);
    } catch {
      console.error('Failed to save flex time request');
    }

    setSubmittingRequest(false);
    setShowEarlyCheckInModal(false);
    setShowLateCheckoutModal(false);
    setSelectedTime('');
    setRequestSubmitted(type);

    // Clear success message after 5 seconds
    setTimeout(() => setRequestSubmitted(null), 5000);
  };

  // Get existing request status for a type
  const getExistingRequest = (type: 'early-check-in' | 'late-checkout'): FlexTimeRequest | undefined => {
    return existingRequests.find(req => req.type === type);
  };

  const earlyCheckInRequest = getExistingRequest('early-check-in');
  const lateCheckoutRequest = getExistingRequest('late-checkout');

  // Generate time options for early check-in (before standard check-in time)
  const generateEarlyCheckInTimes = () => {
    // Standard check-in is usually 3:00 PM, offer options starting from 10:00 AM
    return ['10:00 AM', '11:00 AM', '12:00 PM', '1:00 PM', '2:00 PM'];
  };

  // Generate time options for late checkout (after standard checkout time)
  const generateLateCheckoutTimes = () => {
    // Standard checkout is usually 11:00 AM, offer options up to 4:00 PM
    return ['12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM'];
  };

  // Status display helpers
  const getStatusBadge = (status: string) => {
    const statusStyles: Record<string, { bg: string; text: string; icon: React.ReactNode }> = {
      pending: { bg: 'bg-amber-100', text: 'text-amber-800', icon: <Clock className="h-4 w-4" /> },
      confirmed: { bg: 'bg-green-100', text: 'text-green-800', icon: <CheckCircle className="h-4 w-4" /> },
      hold: { bg: 'bg-purple-100', text: 'text-purple-800', icon: <Clock className="h-4 w-4" /> },
      tentative: { bg: 'bg-indigo-100', text: 'text-indigo-800', icon: <Clock className="h-4 w-4" /> },
      active: { bg: 'bg-blue-100', text: 'text-blue-800', icon: <CheckCircle className="h-4 w-4" /> },
      completed: { bg: 'bg-gray-100', text: 'text-gray-800', icon: <CheckCircle className="h-4 w-4" /> },
      cancelled: { bg: 'bg-red-100', text: 'text-red-800', icon: <XCircle className="h-4 w-4" /> },
    };
    const style = statusStyles[status] ?? statusStyles.pending;
    return (
      <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium ${style?.bg ?? 'bg-gray-100'} ${style?.text ?? 'text-gray-800'}`}>
        {style?.icon}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getPaymentStatusText = (status: string) => {
    const statusTexts: Record<string, string> = {
      pending: 'Payment Pending',
      deposit_paid: 'Deposit Paid',
      paid: 'Paid in Full',
      refunded: 'Refunded',
      pay_on_arrival: 'Pay on Arrival',
    };
    return statusTexts[status] || status;
  };

  // Check if booking can be cancelled
  const canCancel = ['pending', 'confirmed'].includes(booking.status);

  // Calculate days until check-in
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysUntilCheckIn = Math.ceil((checkInDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  // Calculate refund (mock policy: 100% if >7 days, 50% if 3-7 days, 0% if <3 days)
  const calculateRefund = () => {
    if (booking.paymentStatus === 'pay_on_arrival') return 0;
    if (daysUntilCheckIn > 7) return booking.amountPaid;
    if (daysUntilCheckIn >= 3) return booking.amountPaid * 0.5;
    return 0;
  };

  const refundAmount = calculateRefund();

  return (
    <div
      className="min-h-screen bg-gray-50"
      style={{
        '--org-primary': config.primaryColor,
        '--org-accent': config.accentColor,
      } as React.CSSProperties}
    >
      {/* Header */}
      <header
        className="py-6"
        style={{ backgroundColor: config.primaryColor }}
      >
        <div className="mx-auto px-4 sm:px-6 lg:px-8" style={{ maxWidth: '80rem' }}>
          <div className="flex items-center justify-between">
            <Link
              href={`/org/${slug}`}
              className="text-white/80 hover:text-white flex items-center gap-2 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              <span className="font-medium">{config.name}</span>
            </Link>
            <span className="text-white/60 text-sm">Guest Portal</span>
          </div>
        </div>
      </header>

      <main className="mx-auto px-4 py-8 sm:px-6 lg:px-8" style={{ maxWidth: '48rem' }}>
        {/* Booking Status Banner */}
        {booking.status === 'cancelled' && (
          <div className="mb-6 rounded-xl bg-red-50 border border-red-200 p-4">
            <div className="flex items-start gap-3">
              <XCircle className="h-6 w-6 text-red-600 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-red-800">Booking Cancelled</h3>
                <p className="text-sm text-red-700 mt-1">
                  This reservation has been cancelled. If you have any questions, please contact us.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Header Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <p className="text-sm text-gray-500">Confirmation Number</p>
              <div className="mt-1 flex items-center gap-2">
                <span
                  className="font-mono text-xl font-bold tracking-wide"
                  style={{ color: config.primaryColor }}
                >
                  {booking.confirmationNumber}
                </span>
                <button
                  onClick={handleCopy}
                  className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                  title="Copy confirmation number"
                >
                  {copied ? (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {getStatusBadge(booking.status)}
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-100">
            <h1 className="font-serif text-2xl font-bold text-gray-900">
              {booking.resourceName || 'Any Available'} - {booking.resourceType}
            </h1>
            <p className="mt-1 text-gray-600 flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              {config.name}
            </p>
          </div>
        </div>

        {/* Dates & Guests */}
        <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Reservation Details</h2>

          <div className="grid gap-6 sm:grid-cols-2">
            {/* Check-in */}
            <div className="flex items-start gap-3">
              <div
                className="rounded-lg p-2"
                style={{ backgroundColor: `${config.primaryColor}15` }}
              >
                <Calendar className="h-5 w-5" style={{ color: config.primaryColor }} />
              </div>
              <div>
                <p className="text-sm text-gray-500">{config.labels.checkInLabel}</p>
                <p className="font-medium text-gray-900">{formatDate(checkInDate)}</p>
                <p className="text-sm text-gray-500">After {config.checkInTime}</p>
              </div>
            </div>

            {/* Check-out */}
            <div className="flex items-start gap-3">
              <div
                className="rounded-lg p-2"
                style={{ backgroundColor: `${config.primaryColor}15` }}
              >
                <Calendar className="h-5 w-5" style={{ color: config.primaryColor }} />
              </div>
              <div>
                <p className="text-sm text-gray-500">{config.labels.checkOutLabel}</p>
                <p className="font-medium text-gray-900">{formatDate(checkOutDate)}</p>
                <p className="text-sm text-gray-500">By {config.checkOutTime}</p>
              </div>
            </div>

            {/* Duration */}
            <div className="flex items-start gap-3">
              <div
                className="rounded-lg p-2"
                style={{ backgroundColor: `${config.primaryColor}15` }}
              >
                <Clock className="h-5 w-5" style={{ color: config.primaryColor }} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Duration</p>
                <p className="font-medium text-gray-900">{nights} night{nights !== 1 ? 's' : ''}</p>
              </div>
            </div>

            {/* Guests */}
            <div className="flex items-start gap-3">
              <div
                className="rounded-lg p-2"
                style={{ backgroundColor: `${config.primaryColor}15` }}
              >
                <Users className="h-5 w-5" style={{ color: config.primaryColor }} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Guests</p>
                <p className="font-medium text-gray-900">
                  {booking.adults} adult{booking.adults !== 1 ? 's' : ''}
                  {booking.children > 0 && `, ${booking.children} child${booking.children !== 1 ? 'ren' : ''}`}
                </p>
              </div>
            </div>
          </div>

          {/* Notes */}
          {booking.notes && (
            <div className="mt-6 pt-6 border-t border-gray-100">
              <div className="flex items-start gap-3">
                <FileText className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Special Requests</p>
                  <p className="text-gray-700">{booking.notes}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Payment Information */}
        <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Payment Summary</h2>

          <div className="space-y-3">
            {/* Extras */}
            {booking.extras.length > 0 && (
              <>
                {booking.extras.map((extra, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      {extra.name} x {extra.quantity}
                    </span>
                    <span className="text-gray-900">${(extra.price * extra.quantity).toFixed(2)}</span>
                  </div>
                ))}
                <div className="border-t border-gray-100 pt-3"></div>
              </>
            )}

            {/* Total */}
            <div className="flex justify-between text-base font-medium">
              <span className="text-gray-900">Total</span>
              <span style={{ color: config.primaryColor }}>${booking.totalAmount.toFixed(2)}</span>
            </div>

            {/* Payment Status */}
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Amount Paid</span>
              <span className="text-gray-900">${booking.amountPaid.toFixed(2)}</span>
            </div>

            {booking.amountPaid < booking.totalAmount && booking.status !== 'cancelled' && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Balance Due</span>
                <span className="text-amber-600 font-medium">
                  ${(booking.totalAmount - booking.amountPaid).toFixed(2)}
                </span>
              </div>
            )}

            {/* Payment Status Badge */}
            <div className="pt-3 border-t border-gray-100">
              <div className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-600">{getPaymentStatusText(booking.paymentStatus)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Guest Information</h2>

          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-500">Name</p>
              <p className="font-medium text-gray-900">{booking.guestFirstName} {booking.guestLastName}</p>
            </div>

            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-gray-400" />
              <span className="text-gray-700">{booking.guestEmail}</span>
            </div>

            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-gray-400" />
              <span className="text-gray-700">{booking.guestPhone}</span>
            </div>

            {booking.guestAddress && (
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                <span className="text-gray-700">{booking.guestAddress}</span>
              </div>
            )}
          </div>
        </div>

        {/* Add to Calendar */}
        {booking.status !== 'cancelled' && (
          <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Add to Calendar</h2>

            <div className="flex flex-wrap gap-3">
              <a
                href={getGoogleCalendarUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition-colors"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Google Calendar
                <ExternalLink className="h-3 w-3" />
              </a>

              <button
                onClick={downloadIcs}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition-colors"
              >
                <Download className="h-4 w-4" />
                Apple / Outlook (.ics)
              </button>
            </div>
          </div>
        )}

        {/* Flexible Check-In/Checkout Options */}
        {booking.status !== 'cancelled' && ['pending', 'confirmed'].includes(booking.status) && (
          <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-gray-400" />
              Flexible Check-In/Checkout
            </h2>

            {/* Success Message */}
            {requestSubmitted && (
              <div className="mb-4 rounded-lg bg-green-50 border border-green-200 p-4">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <p className="text-sm font-medium text-green-800">
                    Your {requestSubmitted === 'early-check-in' ? 'early check-in' : 'late checkout'} request has been submitted!
                  </p>
                </div>
                <p className="mt-1 text-sm text-green-700 ml-7">
                  You&apos;ll receive a notification once it&apos;s been reviewed.
                </p>
              </div>
            )}

            <div className="space-y-4">
              {/* Early Check-In */}
              <div className="flex items-center justify-between p-4 rounded-lg border border-gray-200 bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-amber-100">
                    <Sunrise className="h-5 w-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Early Check-In</p>
                    <p className="text-sm text-gray-500">
                      {earlyCheckInRequest ? (
                        earlyCheckInRequest.status === 'approved' ? (
                          <span className="text-green-600">Approved for {earlyCheckInRequest.requestedTime}</span>
                        ) : earlyCheckInRequest.status === 'rejected' ? (
                          <span className="text-red-600">Request not available</span>
                        ) : (
                          <span className="text-amber-600">Request pending - {earlyCheckInRequest.requestedTime}</span>
                        )
                      ) : (
                        `Arrive before ${config.checkInTime} for an additional fee of $25`
                      )}
                    </p>
                  </div>
                </div>
                {!earlyCheckInRequest ? (
                  <button
                    onClick={() => setShowEarlyCheckInModal(true)}
                    className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    style={{ backgroundColor: config.primaryColor, color: 'white' }}
                  >
                    Request
                  </button>
                ) : earlyCheckInRequest.status === 'approved' ? (
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                    Approved - ${earlyCheckInRequest.fee}
                  </span>
                ) : earlyCheckInRequest.status === 'pending' ? (
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                    Pending
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                    Denied
                  </span>
                )}
              </div>

              {/* Late Checkout */}
              <div className="flex items-center justify-between p-4 rounded-lg border border-gray-200 bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-purple-100">
                    <Sunset className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Late Checkout</p>
                    <p className="text-sm text-gray-500">
                      {lateCheckoutRequest ? (
                        lateCheckoutRequest.status === 'approved' ? (
                          <span className="text-green-600">Approved for {lateCheckoutRequest.requestedTime}</span>
                        ) : lateCheckoutRequest.status === 'rejected' ? (
                          <span className="text-red-600">Request not available</span>
                        ) : (
                          <span className="text-amber-600">Request pending - {lateCheckoutRequest.requestedTime}</span>
                        )
                      ) : (
                        `Depart after ${config.checkOutTime} for an additional fee of $30`
                      )}
                    </p>
                  </div>
                </div>
                {!lateCheckoutRequest ? (
                  <button
                    onClick={() => setShowLateCheckoutModal(true)}
                    className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    style={{ backgroundColor: config.primaryColor, color: 'white' }}
                  >
                    Request
                  </button>
                ) : lateCheckoutRequest.status === 'approved' ? (
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                    Approved - ${lateCheckoutRequest.fee}
                  </span>
                ) : lateCheckoutRequest.status === 'pending' ? (
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                    Pending
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                    Denied
                  </span>
                )}
              </div>
            </div>

            <p className="mt-4 text-xs text-gray-500">
              Flexible check-in/checkout requests are subject to availability and approval.
              Additional fees will be charged upon approval.
            </p>
          </div>
        )}

        {/* Online Check-In */}
        {['confirmed', 'pending'].includes(booking.status) && daysUntilCheckIn <= 1 && daysUntilCheckIn >= 0 && (
          <div className="mt-6 bg-green-50 rounded-xl border border-green-200 p-6">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                  <ClipboardCheck className="h-5 w-5 text-green-600" />
                </div>
              </div>
              <div className="flex-1">
                <h2 className="font-semibold text-green-900">Online Check-In Available</h2>
                <p className="mt-1 text-sm text-green-700">
                  Save time on arrival! Complete your check-in online now and skip the paperwork when you arrive.
                </p>
                <Link
                  href={`/org/${slug}/check-in/${booking.confirmationNumber}`}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white transition-all hover:opacity-90"
                  style={{ backgroundColor: config.primaryColor }}
                >
                  <ClipboardCheck className="h-4 w-4" />
                  Check In Online
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Request Modification Section */}
        {booking.status !== 'cancelled' && ['pending', 'confirmed'].includes(booking.status) && (
          <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Edit3 className="h-5 w-5 text-gray-400" />
              Request Modification
            </h2>

            {/* Success message */}
            {modificationSuccess && (
              <div className="mb-4 rounded-lg bg-green-50 border border-green-200 p-4">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <p className="text-sm font-medium text-green-800">
                    Your modification request has been submitted!
                  </p>
                </div>
                <p className="mt-1 text-sm text-green-700 ml-7">
                  You&apos;ll receive a notification once it&apos;s been reviewed.
                </p>
              </div>
            )}

            {/* Existing modification requests */}
            {modificationRequests.length > 0 && (
              <div className="mb-4 space-y-2">
                <p className="text-sm font-medium text-gray-700">Your Requests</p>
                {modificationRequests.map((req) => (
                  <div
                    key={req.id}
                    className={`flex items-center justify-between p-3 rounded-lg border ${
                      req.status === 'pending'
                        ? 'border-amber-200 bg-amber-50'
                        : req.status === 'approved'
                        ? 'border-green-200 bg-green-50'
                        : 'border-red-200 bg-red-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${
                        req.type === 'dates' ? 'bg-blue-100' :
                        req.type === 'resource' ? 'bg-purple-100' :
                        req.type === 'guests' ? 'bg-green-100' : 'bg-gray-100'
                      }`}>
                        {req.type === 'dates' && <CalendarRange className="h-4 w-4 text-blue-600" />}
                        {req.type === 'resource' && <Home className="h-4 w-4 text-purple-600" />}
                        {req.type === 'guests' && <UserPlus className="h-4 w-4 text-green-600" />}
                        {req.type === 'extras' && <FileText className="h-4 w-4 text-gray-600" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{formatModificationType(req.type)}</p>
                        <p className="text-xs text-gray-500">{req.currentValue} → {req.requestedValue}</p>
                      </div>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      req.status === 'pending'
                        ? 'bg-amber-100 text-amber-700'
                        : req.status === 'approved'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {req.status.charAt(0).toUpperCase() + req.status.slice(1)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Request modification button */}
            {canRequestModification(confirmationNumber, slug) ? (
              <button
                onClick={() => setShowModificationModal(true)}
                className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors hover:opacity-90"
                style={{ backgroundColor: config.primaryColor }}
              >
                <Edit3 className="h-4 w-4" />
                Request a Change
              </button>
            ) : (
              <p className="text-sm text-gray-500">
                Maximum pending requests reached. Please wait for your current requests to be processed.
              </p>
            )}

            <p className="mt-3 text-xs text-gray-500">
              Request changes to your dates, resource assignment, or guest count. All modifications require approval and may affect pricing.
            </p>
          </div>
        )}

        {/* Actions */}
        {canCancel && (
          <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Manage Booking</h2>

            <button
              onClick={() => setShowCancelModal(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 shadow-sm hover:bg-red-50 transition-colors"
            >
              <XCircle className="h-4 w-4" />
              Cancel Booking
            </button>

            <p className="mt-3 text-sm text-gray-500">
              {daysUntilCheckIn > 7 && 'Full refund available - cancelling more than 7 days before check-in.'}
              {daysUntilCheckIn >= 3 && daysUntilCheckIn <= 7 && '50% refund available - cancelling 3-7 days before check-in.'}
              {daysUntilCheckIn < 3 && daysUntilCheckIn >= 0 && 'No refund available - cancelling within 3 days of check-in.'}
              {daysUntilCheckIn < 0 && 'Check-in date has passed.'}
            </p>
          </div>
        )}

        {/* Notification Preferences */}
        {booking.status !== 'cancelled' && (
          <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Bell className="h-5 w-5 text-gray-400" />
              Notification Preferences
            </h2>

            <div className="space-y-4">
              {/* SMS Notifications Toggle */}
              <div className="flex items-center justify-between p-4 rounded-lg border border-gray-200 bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${smsOptedOut ? 'bg-gray-200' : 'bg-green-100'}`}>
                    {smsOptedOut ? (
                      <BellOff className="h-5 w-5 text-gray-500" />
                    ) : (
                      <Smartphone className="h-5 w-5 text-green-600" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">SMS Notifications</p>
                    <p className="text-sm text-gray-500">
                      {smsOptedOut
                        ? 'You will not receive SMS reminders'
                        : 'Receive booking confirmations and reminders via text'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={!smsOptedOut}
                  onClick={() => {
                    setTogglingSmsPref(true);
                    setTimeout(() => {
                      setSmsOptedOut(!smsOptedOut);
                      setTogglingSmsPref(false);
                    }, 500);
                  }}
                  disabled={togglingSmsPref}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 ${
                    !smsOptedOut ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                  style={!smsOptedOut ? { backgroundColor: config.primaryColor } : undefined}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      !smsOptedOut ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Info about SMS */}
              <p className="text-xs text-gray-500">
                We use SMS to send you important updates about your reservation, including booking confirmations
                and check-in reminders. You can opt out at any time or reply STOP to any message.
              </p>
            </div>
          </div>
        )}

        {/* Attachments Section */}
        <div className="mt-6 bg-white border border-gray-200 rounded-xl overflow-hidden">
          <button
            onClick={() => setShowAttachments(!showAttachments)}
            className="w-full flex items-center justify-between p-4"
          >
            <div className="flex items-center gap-2">
              <Paperclip className="h-5 w-5 text-gray-500" />
              <span className="font-semibold text-gray-900">Documents & Attachments</span>
              {attachments.length > 0 && (
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                  {attachments.length}
                </span>
              )}
            </div>
            <ChevronDown className={`h-5 w-5 text-gray-400 transition-transform ${showAttachments ? 'rotate-180' : ''}`} />
          </button>

          {showAttachments && (
            <div className="border-t border-gray-200 p-4 space-y-4">
              {/* Upload Button */}
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-200 bg-gray-50 px-4 py-4 text-sm text-gray-600 hover:border-gray-400 hover:bg-gray-100 transition-colors">
                <Upload className="h-5 w-5" />
                {isUploadingAttachment ? 'Uploading...' : 'Upload a File'}
                <input
                  type="file"
                  className="hidden"
                  accept=".jpg,.jpeg,.png,.gif,.pdf,.doc,.docx"
                  onChange={handleGuestFileUpload}
                  disabled={isUploadingAttachment}
                />
              </label>
              <p className="text-xs text-gray-500 text-center">
                Max {formatFileSize(MAX_FILE_SIZE)} • JPG, PNG, GIF, PDF, DOC, DOCX
              </p>

              {/* Upload Success Message */}
              {uploadSuccess && (
                <div className="flex items-center gap-2 rounded-lg bg-green-50 border border-green-200 p-3 text-sm text-green-700">
                  <CheckCircle className="h-4 w-4" />
                  File uploaded successfully!
                </div>
              )}

              {/* Attachments List */}
              {attachments.length === 0 ? (
                <p className="text-center text-sm text-gray-500 py-2">
                  No documents attached yet. Upload files like ID, vehicle registration, or other documents required for your stay.
                </p>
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
                          <div className="h-12 w-12 rounded overflow-hidden bg-gray-200">
                            <img
                              src={attachment.dataUrl}
                              alt={attachment.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                        ) : attachment.type === 'pdf' ? (
                          <div className="flex h-12 w-12 items-center justify-center rounded bg-red-100">
                            <FileText className="h-6 w-6 text-red-600" />
                          </div>
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded bg-blue-100">
                            <File className="h-6 w-6 text-blue-600" />
                          </div>
                        )}
                      </div>

                      {/* File Info */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{attachment.name}</p>
                        <p className="text-xs text-gray-500">
                          {formatFileSize(attachment.size)} • {attachment.uploadedBy === 'guest' ? 'Uploaded by you' : 'From staff'}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1">
                        {attachment.type === 'image' && (
                          <button
                            onClick={() => setPreviewAttachment(attachment)}
                            className="rounded p-2 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
                            title="Preview"
                          >
                            <Maximize2 className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleGuestDownloadAttachment(attachment)}
                          className="rounded p-2 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
                          title="Download"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        {attachment.uploadedBy === 'guest' && (
                          <button
                            onClick={() => handleGuestDeleteAttachment(attachment)}
                            className="rounded p-2 text-gray-400 hover:bg-red-100 hover:text-red-600"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Messages Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 mt-6">
          <button
            onClick={() => setShowMessages(!showMessages)}
            className="flex w-full items-center justify-between"
          >
            <h2 className="font-semibold text-gray-900 flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Messages with Property
              {messages.length > 0 && (
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                  {messages.length}
                </span>
              )}
              {getUnreadMessageCount(`booking-${confirmationNumber}`, 'guest') > 0 && (
                <span className="rounded-full bg-blue-600 px-2 py-0.5 text-xs font-medium text-white">
                  {getUnreadMessageCount(`booking-${confirmationNumber}`, 'guest')} new
                </span>
              )}
            </h2>
            <ChevronDown className={`h-5 w-5 text-gray-400 transition-transform ${showMessages ? 'rotate-180' : ''}`} />
          </button>

          {showMessages && (
            <div className="mt-4 space-y-4">
              {/* Message Thread */}
              <div className="max-h-64 overflow-y-auto space-y-3 border border-gray-100 rounded-lg p-4 bg-gray-50">
                {messages.length === 0 ? (
                  <p className="text-center text-sm text-gray-500 py-4">
                    No messages yet. Send a message to the property!
                  </p>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${msg.sender === 'guest' ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-lg px-3 py-2 ${
                          msg.sender === 'guest'
                            ? 'text-white'
                            : 'bg-white border border-gray-200 text-gray-900'
                        }`}
                        style={msg.sender === 'guest' ? { backgroundColor: config.primaryColor } : {}}
                      >
                        <p className="text-sm">{msg.content}</p>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        {msg.sender === 'guest' ? 'You' : 'Property'} • {msg.createdAt.toLocaleString('en-US', {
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
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleGuestSendMessage()}
                  placeholder="Type a message..."
                  className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-500 focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900"
                  disabled={isSendingMessage}
                />
                <button
                  onClick={handleGuestSendMessage}
                  disabled={!newMessageContent.trim() || isSendingMessage}
                  className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ backgroundColor: config.primaryColor }}
                >
                  {isSendingMessage ? 'Sending...' : 'Send'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Contact Support */}
        <div className="mt-6 bg-gray-100 rounded-xl p-6">
          <h2 className="font-semibold text-gray-900 mb-2">Need Help?</h2>
          <p className="text-sm text-gray-600 mb-4">
            If you have questions about your reservation, please contact us.
          </p>
          <div className="flex flex-wrap gap-4">
            <a
              href={`mailto:${config.email}`}
              className="inline-flex items-center gap-2 text-sm font-medium"
              style={{ color: config.primaryColor }}
            >
              <Mail className="h-4 w-4" />
              {config.email}
            </a>
            {config.phone && (
              <a
                href={`tel:${config.phone}`}
                className="inline-flex items-center gap-2 text-sm font-medium"
                style={{ color: config.primaryColor }}
              >
                <Phone className="h-4 w-4" />
                {config.phone}
              </a>
            )}
          </div>
        </div>

        {/* Back to Home */}
        <div className="mt-8 text-center">
          <Link
            href={`/org/${slug}`}
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to {config.name}
          </Link>
        </div>
      </main>

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-xl mx-4 w-full" style={{ maxWidth: '28rem' }}>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="rounded-full bg-red-100 p-2">
                  <AlertTriangle className="h-6 w-6 text-red-600" />
                </div>
                <h3 className="font-semibold text-lg text-gray-900">Cancel Reservation?</h3>
              </div>

              <p className="text-gray-600 mb-4">
                Are you sure you want to cancel your reservation at {config.name}?
              </p>

              {/* Refund Info */}
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Check-in:</strong> {formatShortDate(checkInDate)} ({daysUntilCheckIn} days away)
                </p>
                <p className="text-sm font-medium">
                  <strong>Refund Amount:</strong>{' '}
                  <span style={{ color: refundAmount > 0 ? 'green' : 'red' }}>
                    ${refundAmount.toFixed(2)}
                  </span>
                  {refundAmount < booking.amountPaid && refundAmount > 0 && (
                    <span className="text-gray-500"> (50% refund)</span>
                  )}
                  {refundAmount === 0 && booking.amountPaid > 0 && (
                    <span className="text-gray-500"> (No refund - within 3 days)</span>
                  )}
                </p>
              </div>

              {/* Reason Input */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Reason for cancellation (optional)
                </label>
                <textarea
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
                  rows={3}
                  placeholder="Please let us know why you're cancelling..."
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => setShowCancelModal(false)}
                  disabled={cancelling}
                  className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  Keep Reservation
                </button>
                <button
                  onClick={handleCancelBooking}
                  disabled={cancelling}
                  className="flex-1 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition-colors disabled:opacity-50"
                >
                  {cancelling ? 'Cancelling...' : 'Yes, Cancel'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Early Check-In Modal */}
      {showEarlyCheckInModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-xl mx-4 w-full" style={{ maxWidth: '28rem' }}>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="rounded-full bg-amber-100 p-2">
                  <Sunrise className="h-6 w-6 text-amber-600" />
                </div>
                <h3 className="font-semibold text-lg text-gray-900">Request Early Check-In</h3>
              </div>

              <p className="text-gray-600 mb-4">
                Request to check in before the standard time of {config.checkInTime}.
                An additional fee of <strong>$25</strong> will apply if approved.
              </p>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Preferred Check-In Time
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {generateEarlyCheckInTimes().map((time) => (
                    <button
                      key={time}
                      onClick={() => setSelectedTime(time)}
                      className={`px-4 py-3 rounded-lg border text-sm font-medium transition-colors ${
                        selectedTime === time
                          ? 'border-amber-500 bg-amber-50 text-amber-700'
                          : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-amber-50 rounded-lg p-3 mb-4">
                <p className="text-sm text-amber-800">
                  <strong>Note:</strong> Approval depends on resource availability.
                  You&apos;ll be notified of the decision via email.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowEarlyCheckInModal(false);
                    setSelectedTime('');
                  }}
                  disabled={submittingRequest}
                  className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleSubmitFlexTimeRequest('early-check-in')}
                  disabled={submittingRequest || !selectedTime}
                  className="flex-1 rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors disabled:opacity-50"
                  style={{ backgroundColor: config.primaryColor }}
                >
                  {submittingRequest ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Late Checkout Modal */}
      {showLateCheckoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-xl mx-4 w-full" style={{ maxWidth: '28rem' }}>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="rounded-full bg-purple-100 p-2">
                  <Sunset className="h-6 w-6 text-purple-600" />
                </div>
                <h3 className="font-semibold text-lg text-gray-900">Request Late Checkout</h3>
              </div>

              <p className="text-gray-600 mb-4">
                Request to check out after the standard time of {config.checkOutTime}.
                An additional fee of <strong>$30</strong> will apply if approved.
              </p>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Preferred Checkout Time
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {generateLateCheckoutTimes().map((time) => (
                    <button
                      key={time}
                      onClick={() => setSelectedTime(time)}
                      className={`px-4 py-3 rounded-lg border text-sm font-medium transition-colors ${
                        selectedTime === time
                          ? 'border-purple-500 bg-purple-50 text-purple-700'
                          : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-purple-50 rounded-lg p-3 mb-4">
                <p className="text-sm text-purple-800">
                  <strong>Note:</strong> Approval depends on resource availability.
                  You&apos;ll be notified of the decision via email.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowLateCheckoutModal(false);
                    setSelectedTime('');
                  }}
                  disabled={submittingRequest}
                  className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleSubmitFlexTimeRequest('late-checkout')}
                  disabled={submittingRequest || !selectedTime}
                  className="flex-1 rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors disabled:opacity-50"
                  style={{ backgroundColor: config.primaryColor }}
                >
                  {submittingRequest ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modification Request Modal */}
      {showModificationModal && booking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-xl mx-4 w-full" style={{ maxWidth: '32rem' }}>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="rounded-full bg-blue-100 p-2">
                  <Edit3 className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="font-semibold text-lg text-gray-900">Request Modification</h3>
              </div>

              <p className="text-gray-600 mb-4">
                What would you like to change about your booking?
              </p>

              {/* Modification Type Selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type of Change
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setModificationForm({ ...modificationForm, type: 'dates', requestedValue: '' })}
                    className={`p-3 rounded-lg border text-sm font-medium transition-colors flex flex-col items-center gap-1 ${
                      modificationForm.type === 'dates'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <CalendarRange className="h-5 w-5" />
                    Dates
                  </button>
                  <button
                    onClick={() => setModificationForm({ ...modificationForm, type: 'resource', requestedValue: '' })}
                    className={`p-3 rounded-lg border text-sm font-medium transition-colors flex flex-col items-center gap-1 ${
                      modificationForm.type === 'resource'
                        ? 'border-purple-500 bg-purple-50 text-purple-700'
                        : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Home className="h-5 w-5" />
                    Resource
                  </button>
                  <button
                    onClick={() => setModificationForm({ ...modificationForm, type: 'guests', requestedValue: '' })}
                    className={`p-3 rounded-lg border text-sm font-medium transition-colors flex flex-col items-center gap-1 ${
                      modificationForm.type === 'guests'
                        ? 'border-green-500 bg-green-50 text-green-700'
                        : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <UserPlus className="h-5 w-5" />
                    Guests
                  </button>
                </div>
              </div>

              {/* Date Change Fields */}
              {modificationForm.type === 'dates' && (
                <div className="mb-4 space-y-3">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500 mb-1">Current Dates</p>
                    <p className="text-sm font-medium text-gray-900">
                      {new Date(booking.checkInDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(booking.checkOutDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">New Check-in</label>
                      <input
                        type="date"
                        value={modificationForm.newCheckIn || ''}
                        onChange={(e) => setModificationForm({ ...modificationForm, newCheckIn: e.target.value })}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">New Check-out</label>
                      <input
                        type="date"
                        value={modificationForm.newCheckOut || ''}
                        onChange={(e) => setModificationForm({ ...modificationForm, newCheckOut: e.target.value })}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Resource Change Fields */}
              {modificationForm.type === 'resource' && (
                <div className="mb-4 space-y-3">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500 mb-1">Current Resource</p>
                    <p className="text-sm font-medium text-gray-900">
                      {booking.resourceName || 'Any Available'} ({booking.resourceType})
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Resource</label>
                    <input
                      type="text"
                      value={modificationForm.requestedValue}
                      onChange={(e) => setModificationForm({ ...modificationForm, requestedValue: e.target.value })}
                      placeholder="e.g., Site A1 - Lakefront"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500"
                    />
                  </div>
                </div>
              )}

              {/* Guest Count Fields */}
              {modificationForm.type === 'guests' && (
                <div className="mb-4 space-y-3">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500 mb-1">Current Guest Count</p>
                    <p className="text-sm font-medium text-gray-900">
                      {booking.adults} adult{booking.adults !== 1 ? 's' : ''}{booking.children > 0 ? `, ${booking.children} child${booking.children !== 1 ? 'ren' : ''}` : ''}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Adults</label>
                      <input
                        type="number"
                        min="1"
                        max="20"
                        value={modificationForm.newAdults || booking.adults}
                        onChange={(e) => setModificationForm({ ...modificationForm, newAdults: parseInt(e.target.value) })}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Children</label>
                      <input
                        type="number"
                        min="0"
                        max="20"
                        value={modificationForm.newChildren ?? booking.children}
                        onChange={(e) => setModificationForm({ ...modificationForm, newChildren: parseInt(e.target.value) })}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Reason Input */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Reason for Change <span className="text-gray-400">(required)</span>
                </label>
                <textarea
                  value={modificationForm.reason}
                  onChange={(e) => setModificationForm({ ...modificationForm, reason: e.target.value })}
                  rows={3}
                  placeholder="Please explain why you need this change..."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900"
                />
              </div>

              <div className="bg-amber-50 rounded-lg p-3 mb-4">
                <p className="text-sm text-amber-800">
                  <strong>Note:</strong> Modifications may affect pricing. You&apos;ll be notified of any price changes when your request is reviewed.
                </p>
              </div>

              {/* Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowModificationModal(false);
                    setModificationForm({ type: 'dates', requestedValue: '', reason: '' });
                  }}
                  disabled={modificationSubmitting}
                  className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    // Validate form
                    if (!modificationForm.reason.trim()) {
                      alert('Please provide a reason for your change request.');
                      return;
                    }

                    let currentValue = '';
                    let requestedValue = '';

                    if (modificationForm.type === 'dates') {
                      if (!modificationForm.newCheckIn || !modificationForm.newCheckOut) {
                        alert('Please select new check-in and check-out dates.');
                        return;
                      }
                      currentValue = `${new Date(booking.checkInDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${new Date(booking.checkOutDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
                      requestedValue = `${new Date(modificationForm.newCheckIn + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${new Date(modificationForm.newCheckOut + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
                    } else if (modificationForm.type === 'resource') {
                      if (!modificationForm.requestedValue.trim()) {
                        alert('Please enter your preferred resource.');
                        return;
                      }
                      currentValue = booking.resourceName || 'Any Available';
                      requestedValue = modificationForm.requestedValue;
                    } else if (modificationForm.type === 'guests') {
                      const newAdults = modificationForm.newAdults || booking.adults;
                      const newChildren = modificationForm.newChildren ?? booking.children;
                      currentValue = `${booking.adults} adult${booking.adults !== 1 ? 's' : ''}${booking.children > 0 ? `, ${booking.children} child${booking.children !== 1 ? 'ren' : ''}` : ''}`;
                      requestedValue = `${newAdults} adult${newAdults !== 1 ? 's' : ''}${newChildren > 0 ? `, ${newChildren} child${newChildren !== 1 ? 'ren' : ''}` : ''}`;
                    }

                    setModificationSubmitting(true);

                    // Create the modification request
                    const newRequest = createModificationRequest({
                      bookingId: booking.confirmationNumber,
                      confirmationNumber: booking.confirmationNumber,
                      organizationSlug: slug,
                      guestName: `${booking.guestFirstName} ${booking.guestLastName}`,
                      guestEmail: booking.guestEmail,
                      type: modificationForm.type,
                      currentValue,
                      requestedValue,
                      reason: modificationForm.reason,
                    });

                    // Update local state
                    setModificationRequests([...modificationRequests, newRequest]);
                    setModificationSubmitting(false);
                    setShowModificationModal(false);
                    setModificationForm({ type: 'dates', requestedValue: '', reason: '' });
                    setModificationSuccess(true);

                    // Clear success message after 5 seconds
                    setTimeout(() => setModificationSuccess(false), 5000);
                  }}
                  disabled={modificationSubmitting || !modificationForm.reason.trim()}
                  className="flex-1 rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors disabled:opacity-50"
                  style={{ backgroundColor: config.primaryColor }}
                >
                  {modificationSubmitting ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Attachment Preview Modal */}
      {previewAttachment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
          <div className="relative bg-white rounded-xl shadow-xl overflow-hidden mx-4" style={{ maxWidth: '56rem', maxHeight: '90vh' }}>
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <h2 className="text-lg font-semibold text-gray-900 truncate">
                {previewAttachment.name}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleGuestDownloadAttachment(previewAttachment)}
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
                  <XCircle className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Preview Content */}
            <div className="p-4 flex items-center justify-center bg-gray-50" style={{ maxHeight: 'calc(90vh - 80px)', overflow: 'auto' }}>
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
                  className="w-full"
                  style={{ height: '70vh' }}
                />
              ) : (
                <div className="flex flex-col items-center gap-4 py-12">
                  <File className="h-16 w-16 text-gray-400" />
                  <p className="text-gray-500">Preview not available for this file type</p>
                  <button
                    onClick={() => handleGuestDownloadAttachment(previewAttachment)}
                    className="rounded-lg px-4 py-2 text-sm font-medium text-white"
                    style={{ backgroundColor: config.primaryColor }}
                  >
                    Download File
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
