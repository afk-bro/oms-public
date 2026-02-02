// Refund Approval Workflow Store
// Manages refund requests that require manager approval

export interface RefundSettings {
  approvalThreshold: number; // Refunds above this amount require approval
  autoApproveBelow: boolean; // Auto-approve refunds below threshold
  requireNotesAboveThreshold: boolean; // Require notes for large refunds
  notifyOnPending: boolean; // Send notification when refund pending
  notifyOnApproved: boolean; // Send notification when approved
  notifyOnRejected: boolean; // Send notification when rejected
  approvers: ApproverUser[];
}

export interface ApproverUser {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'manager' | 'admin';
}

export interface RefundRequest {
  id: string;
  organizationId: string;
  bookingId: string;
  confirmationNumber: string;
  guestName: string;
  guestEmail: string;
  requestedAmount: number;
  originalAmount: number;
  reason: string;
  notes: string;
  status: RefundStatus;
  requestedBy: {
    id: string;
    name: string;
    email: string;
  };
  requestedAt: string;
  reviewedBy?: {
    id: string;
    name: string;
    email: string;
  };
  reviewedAt?: string;
  reviewNotes?: string;
  processedAt?: string;
  refundType: 'full' | 'partial';
  bookingDates: {
    start: string;
    end: string;
  };
  resourceName: string;
}

export type RefundStatus = 'pending' | 'approved' | 'rejected' | 'processed';

// Default refund settings
const defaultSettings: RefundSettings = {
  approvalThreshold: 100,
  autoApproveBelow: true,
  requireNotesAboveThreshold: true,
  notifyOnPending: true,
  notifyOnApproved: true,
  notifyOnRejected: true,
  approvers: [
    { id: 'user-1', name: 'Admin User', email: 'admin@example.com', role: 'owner' },
    { id: 'user-2', name: 'Sarah Manager', email: 'sarah@example.com', role: 'manager' },
  ],
};

// Sample refund requests
const sampleRefundRequests: RefundRequest[] = [
  {
    id: 'refund-001',
    organizationId: 'org-1',
    bookingId: 'bk-2024-001',
    confirmationNumber: 'BK-2024-001',
    guestName: 'John Smith',
    guestEmail: 'john.smith@email.com',
    requestedAmount: 250.00,
    originalAmount: 350.00,
    reason: 'Medical emergency',
    notes: 'Guest had to cancel due to family medical emergency. Provided documentation.',
    status: 'pending',
    requestedBy: {
      id: 'staff-1',
      name: 'Mike Staff',
      email: 'mike@campground.com',
    },
    requestedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    refundType: 'partial',
    bookingDates: {
      start: '2026-01-15',
      end: '2026-01-18',
    },
    resourceName: 'Lakeside Cabin #3',
  },
  {
    id: 'refund-002',
    organizationId: 'org-1',
    bookingId: 'bk-2024-002',
    confirmationNumber: 'BK-2024-002',
    guestName: 'Emily Davis',
    guestEmail: 'emily.davis@email.com',
    requestedAmount: 175.00,
    originalAmount: 175.00,
    reason: 'Weather cancellation',
    notes: 'Severe weather forecast for booking dates. Guest requested full refund.',
    status: 'pending',
    requestedBy: {
      id: 'staff-1',
      name: 'Mike Staff',
      email: 'mike@campground.com',
    },
    requestedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    refundType: 'full',
    bookingDates: {
      start: '2026-01-20',
      end: '2026-01-22',
    },
    resourceName: 'RV Site #12',
  },
  {
    id: 'refund-003',
    organizationId: 'org-1',
    bookingId: 'bk-2024-003',
    confirmationNumber: 'BK-2024-003',
    guestName: 'Robert Wilson',
    guestEmail: 'rwilson@email.com',
    requestedAmount: 425.00,
    originalAmount: 500.00,
    reason: 'Early departure',
    notes: 'Guest left 2 nights early due to work emergency. Requesting partial refund for unused nights.',
    status: 'approved',
    requestedBy: {
      id: 'staff-2',
      name: 'Lisa Front Desk',
      email: 'lisa@campground.com',
    },
    requestedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
    reviewedBy: {
      id: 'user-1',
      name: 'Admin User',
      email: 'admin@example.com',
    },
    reviewedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    reviewNotes: 'Verified work emergency. Approved for unused nights only.',
    refundType: 'partial',
    bookingDates: {
      start: '2025-12-28',
      end: '2026-01-02',
    },
    resourceName: 'Premium Tent Site #5',
  },
  {
    id: 'refund-004',
    organizationId: 'org-1',
    bookingId: 'bk-2024-004',
    confirmationNumber: 'BK-2024-004',
    guestName: 'Amanda Brown',
    guestEmail: 'amanda.b@email.com',
    requestedAmount: 150.00,
    originalAmount: 150.00,
    reason: 'Duplicate booking',
    notes: 'Guest accidentally booked twice. This is the duplicate.',
    status: 'processed',
    requestedBy: {
      id: 'staff-1',
      name: 'Mike Staff',
      email: 'mike@campground.com',
    },
    requestedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    reviewedBy: {
      id: 'user-2',
      name: 'Sarah Manager',
      email: 'sarah@example.com',
    },
    reviewedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    reviewNotes: 'Confirmed duplicate booking. Full refund approved.',
    processedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    refundType: 'full',
    bookingDates: {
      start: '2026-02-01',
      end: '2026-02-03',
    },
    resourceName: 'Tent Site #8',
  },
  {
    id: 'refund-005',
    organizationId: 'org-1',
    bookingId: 'bk-2024-005',
    confirmationNumber: 'BK-2024-005',
    guestName: 'David Lee',
    guestEmail: 'david.lee@email.com',
    requestedAmount: 85.00,
    originalAmount: 200.00,
    reason: 'Dissatisfied with accommodations',
    notes: 'Guest complained about cleanliness. Requested partial refund.',
    status: 'rejected',
    requestedBy: {
      id: 'staff-2',
      name: 'Lisa Front Desk',
      email: 'lisa@campground.com',
    },
    requestedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    reviewedBy: {
      id: 'user-1',
      name: 'Admin User',
      email: 'admin@example.com',
    },
    reviewedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    reviewNotes: 'Investigation found no issues with cleanliness. Guest used entire stay. Refund denied per policy.',
    refundType: 'partial',
    bookingDates: {
      start: '2025-12-20',
      end: '2025-12-23',
    },
    resourceName: 'Cabin #7',
  },
];

// In-memory store
let refundSettings: RefundSettings = { ...defaultSettings };
let refundRequests: RefundRequest[] = [...sampleRefundRequests];

// Settings functions
export function getRefundSettings(): RefundSettings {
  return { ...refundSettings };
}

export function saveRefundSettings(settings: RefundSettings): void {
  refundSettings = { ...settings };
}

// Refund request functions
export function getRefundRequests(organizationId: string = 'org-1'): RefundRequest[] {
  return refundRequests.filter(r => r.organizationId === organizationId);
}

export function getPendingRefundRequests(organizationId: string = 'org-1'): RefundRequest[] {
  return refundRequests.filter(r => r.organizationId === organizationId && r.status === 'pending');
}

export function getRefundRequestById(id: string): RefundRequest | undefined {
  return refundRequests.find(r => r.id === id);
}

export function createRefundRequest(request: Omit<RefundRequest, 'id' | 'status' | 'requestedAt'>): RefundRequest {
  const newRequest: RefundRequest = {
    ...request,
    id: `refund-${Date.now()}`,
    status: request.requestedAmount <= refundSettings.approvalThreshold && refundSettings.autoApproveBelow
      ? 'approved'
      : 'pending',
    requestedAt: new Date().toISOString(),
  };
  refundRequests.push(newRequest);
  return newRequest;
}

export function approveRefundRequest(
  id: string,
  reviewedBy: { id: string; name: string; email: string },
  reviewNotes: string
): RefundRequest | undefined {
  const request = refundRequests.find(r => r.id === id);
  if (request && request.status === 'pending') {
    request.status = 'approved';
    request.reviewedBy = reviewedBy;
    request.reviewedAt = new Date().toISOString();
    request.reviewNotes = reviewNotes;
    return request;
  }
  return undefined;
}

export function rejectRefundRequest(
  id: string,
  reviewedBy: { id: string; name: string; email: string },
  reviewNotes: string
): RefundRequest | undefined {
  const request = refundRequests.find(r => r.id === id);
  if (request && request.status === 'pending') {
    request.status = 'rejected';
    request.reviewedBy = reviewedBy;
    request.reviewedAt = new Date().toISOString();
    request.reviewNotes = reviewNotes;
    return request;
  }
  return undefined;
}

export function processRefund(id: string): RefundRequest | undefined {
  const request = refundRequests.find(r => r.id === id);
  if (request && request.status === 'approved') {
    request.status = 'processed';
    request.processedAt = new Date().toISOString();
    return request;
  }
  return undefined;
}

// Statistics
export function getRefundStats(organizationId: string = 'org-1') {
  const orgRequests = refundRequests.filter(r => r.organizationId === organizationId);
  const pending = orgRequests.filter(r => r.status === 'pending');
  const approved = orgRequests.filter(r => r.status === 'approved' || r.status === 'processed');
  const rejected = orgRequests.filter(r => r.status === 'rejected');
  const processed = orgRequests.filter(r => r.status === 'processed');

  const totalRefundedAmount = processed.reduce((sum, r) => sum + r.requestedAmount, 0);
  const avgRefundAmount = processed.length > 0 ? totalRefundedAmount / processed.length : 0;

  return {
    total: orgRequests.length,
    pending: pending.length,
    approved: approved.length,
    rejected: rejected.length,
    processed: processed.length,
    totalRefundedAmount,
    avgRefundAmount,
    approvalRate: orgRequests.length > 0
      ? Math.round((approved.length / (approved.length + rejected.length)) * 100) || 0
      : 0,
    pendingAmount: pending.reduce((sum, r) => sum + r.requestedAmount, 0),
  };
}

// Format helpers
export function formatRefundStatus(status: RefundStatus): string {
  const statusLabels: Record<RefundStatus, string> = {
    pending: 'Pending Approval',
    approved: 'Approved',
    rejected: 'Rejected',
    processed: 'Processed',
  };
  return statusLabels[status];
}

export function getRefundStatusColor(status: RefundStatus): string {
  const colors: Record<RefundStatus, string> = {
    pending: 'bg-amber-100 text-amber-800',
    approved: 'bg-blue-100 text-blue-800',
    rejected: 'bg-red-100 text-red-800',
    processed: 'bg-green-100 text-green-800',
  };
  return colors[status];
}
