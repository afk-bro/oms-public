/**
 * Staff Schedule Store
 * Manages staff members, assignments, and scheduling for housekeeping/maintenance
 */

export interface StaffMember {
  id: string;
  organizationId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: 'housekeeping' | 'maintenance' | 'front_desk' | 'grounds' | 'general';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StaffAssignment {
  id: string;
  organizationId: string;
  staffId: string;
  staffName: string;
  resourceId: string;
  resourceName: string;
  resourceTypeId: string;
  resourceTypeName: string;
  date: string;
  taskType: 'turnover' | 'maintenance' | 'inspection' | 'deep_clean' | 'general';
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  bookingId: string | null;
  confirmationNumber: string | null;
  notes: string;
  startTime: string | null;
  endTime: string | null;
  completedAt: string | null;
  completedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StaffWorkloadReport {
  organizationId: string;
  period: string;
  staffWorkload: {
    staffId: string;
    staffName: string;
    role: string;
    totalAssignments: number;
    completed: number;
    inProgress: number;
    scheduled: number;
    hoursWorked: number;
  }[];
  byTaskType: {
    taskType: string;
    count: number;
    completed: number;
  }[];
  totalAssignments: number;
  completionRate: number;
}

// Demo staff members
const demoStaffMembers: StaffMember[] = [
  {
    id: 'staff-1',
    organizationId: 'demo-campground',
    firstName: 'Maria',
    lastName: 'Garcia',
    email: 'maria.g@pinevalley.com',
    phone: '555-0101',
    role: 'housekeeping',
    isActive: true,
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },
  {
    id: 'staff-2',
    organizationId: 'demo-campground',
    firstName: 'James',
    lastName: 'Wilson',
    email: 'james.w@pinevalley.com',
    phone: '555-0102',
    role: 'maintenance',
    isActive: true,
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },
  {
    id: 'staff-3',
    organizationId: 'demo-campground',
    firstName: 'Sarah',
    lastName: 'Johnson',
    email: 'sarah.j@pinevalley.com',
    phone: '555-0103',
    role: 'front_desk',
    isActive: true,
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },
  {
    id: 'staff-4',
    organizationId: 'demo-campground',
    firstName: 'Mike',
    lastName: 'Brown',
    email: 'mike.b@pinevalley.com',
    phone: '555-0104',
    role: 'grounds',
    isActive: true,
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },
];

// Demo assignments
const demoAssignments: StaffAssignment[] = [
  {
    id: 'assign-1',
    organizationId: 'demo-campground',
    staffId: 'staff-1',
    staffName: 'Maria Garcia',
    resourceId: 'cabin-1',
    resourceName: 'Cabin 1',
    resourceTypeId: 'cabin',
    resourceTypeName: 'Rustic Cabin',
    date: '2026-01-09',
    taskType: 'turnover',
    status: 'scheduled',
    bookingId: 'bk-123',
    confirmationNumber: 'BK-2026-123',
    notes: 'Guest checking out at 11am',
    startTime: '11:30',
    endTime: null,
    completedAt: null,
    completedBy: null,
    createdAt: '2026-01-08T10:00:00Z',
    updatedAt: '2026-01-08T10:00:00Z',
  },
  {
    id: 'assign-2',
    organizationId: 'demo-campground',
    staffId: 'staff-2',
    staffName: 'James Wilson',
    resourceId: 'rv-2',
    resourceName: 'RV Site 2',
    resourceTypeId: 'rv',
    resourceTypeName: 'RV Site',
    date: '2026-01-09',
    taskType: 'maintenance',
    status: 'in_progress',
    bookingId: null,
    confirmationNumber: null,
    notes: 'Water hookup repair',
    startTime: '09:00',
    endTime: null,
    completedAt: null,
    completedBy: null,
    createdAt: '2026-01-07T14:00:00Z',
    updatedAt: '2026-01-09T09:05:00Z',
  },
  {
    id: 'assign-3',
    organizationId: 'demo-campground',
    staffId: 'staff-1',
    staffName: 'Maria Garcia',
    resourceId: 'cabin-2',
    resourceName: 'Cabin 2',
    resourceTypeId: 'cabin',
    resourceTypeName: 'Rustic Cabin',
    date: '2026-01-08',
    taskType: 'deep_clean',
    status: 'completed',
    bookingId: null,
    confirmationNumber: null,
    notes: 'Monthly deep clean',
    startTime: '10:00',
    endTime: '14:00',
    completedAt: '2026-01-08T14:15:00Z',
    completedBy: 'staff-1',
    createdAt: '2026-01-05T08:00:00Z',
    updatedAt: '2026-01-08T14:15:00Z',
  },
  {
    id: 'assign-4',
    organizationId: 'demo-campground',
    staffId: 'staff-4',
    staffName: 'Mike Brown',
    resourceId: 'tent-a1',
    resourceName: 'Site A1',
    resourceTypeId: 'tent',
    resourceTypeName: 'Tent Campsite',
    date: '2026-01-09',
    taskType: 'inspection',
    status: 'scheduled',
    bookingId: 'bk-456',
    confirmationNumber: 'BK-2026-456',
    notes: 'Pre-arrival inspection',
    startTime: '14:00',
    endTime: null,
    completedAt: null,
    completedBy: null,
    createdAt: '2026-01-08T16:00:00Z',
    updatedAt: '2026-01-08T16:00:00Z',
  },
];

// In-memory stores
const staffStore: Map<string, StaffMember[]> = new Map();
const assignmentStore: Map<string, StaffAssignment[]> = new Map();

// Initialize demo data
function initializeDemoData(organizationId: string) {
  if (!staffStore.has(organizationId)) {
    staffStore.set(
      organizationId,
      demoStaffMembers.filter(s => s.organizationId === organizationId)
    );
  }

  if (!assignmentStore.has(organizationId)) {
    assignmentStore.set(
      organizationId,
      demoAssignments.filter(a => a.organizationId === organizationId)
    );
  }
}

/**
 * Get all staff members
 */
export function getStaffMembers(organizationId: string): StaffMember[] {
  initializeDemoData(organizationId);
  return staffStore.get(organizationId) || [];
}

/**
 * Get a specific staff member
 */
export function getStaffMember(organizationId: string, staffId: string): StaffMember | null {
  initializeDemoData(organizationId);
  const staff = staffStore.get(organizationId) || [];
  return staff.find(s => s.id === staffId) || null;
}

/**
 * Create a staff member
 */
export function createStaffMember(
  member: Omit<StaffMember, 'id' | 'createdAt' | 'updatedAt'>
): StaffMember {
  initializeDemoData(member.organizationId);
  const id = `staff-${Date.now()}`;
  const now = new Date().toISOString();
  const newMember: StaffMember = {
    ...member,
    id,
    createdAt: now,
    updatedAt: now,
  };
  const staff = staffStore.get(member.organizationId) || [];
  staff.push(newMember);
  staffStore.set(member.organizationId, staff);
  return newMember;
}

/**
 * Update a staff member
 */
export function updateStaffMember(
  organizationId: string,
  staffId: string,
  updates: Partial<StaffMember>
): StaffMember | null {
  initializeDemoData(organizationId);
  const staff = staffStore.get(organizationId) || [];
  const index = staff.findIndex(s => s.id === staffId);
  if (index === -1) return null;

  const current = staff[index];
  if (!current) return null;

  const updated = {
    ...current,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  staff[index] = updated;
  staffStore.set(organizationId, staff);
  return updated;
}

/**
 * Delete a staff member
 */
export function deleteStaffMember(organizationId: string, staffId: string): boolean {
  initializeDemoData(organizationId);
  const staff = staffStore.get(organizationId) || [];
  const index = staff.findIndex(s => s.id === staffId);
  if (index === -1) return false;
  staff.splice(index, 1);
  staffStore.set(organizationId, staff);
  return true;
}

/**
 * Get staff assignments
 */
export function getStaffAssignments(
  organizationId: string,
  filters?: {
    staffId?: string;
    date?: string;
    status?: StaffAssignment['status'];
    resourceId?: string;
  }
): StaffAssignment[] {
  initializeDemoData(organizationId);
  let assignments = assignmentStore.get(organizationId) || [];

  if (filters?.staffId) {
    assignments = assignments.filter(a => a.staffId === filters.staffId);
  }
  if (filters?.date) {
    assignments = assignments.filter(a => a.date === filters.date);
  }
  if (filters?.status) {
    assignments = assignments.filter(a => a.status === filters.status);
  }
  if (filters?.resourceId) {
    assignments = assignments.filter(a => a.resourceId === filters.resourceId);
  }

  return assignments.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    if (a.startTime && b.startTime) return a.startTime.localeCompare(b.startTime);
    return 0;
  });
}

/**
 * Create a staff assignment
 */
export function createStaffAssignment(
  assignment: Omit<StaffAssignment, 'id' | 'createdAt' | 'updatedAt'>
): StaffAssignment {
  initializeDemoData(assignment.organizationId);
  const id = `assign-${Date.now()}`;
  const now = new Date().toISOString();
  const newAssignment: StaffAssignment = {
    ...assignment,
    id,
    createdAt: now,
    updatedAt: now,
  };
  const assignments = assignmentStore.get(assignment.organizationId) || [];
  assignments.push(newAssignment);
  assignmentStore.set(assignment.organizationId, assignments);
  return newAssignment;
}

/**
 * Update a staff assignment
 */
export function updateStaffAssignment(
  organizationId: string,
  assignmentId: string,
  updates: Partial<StaffAssignment>
): StaffAssignment | null {
  initializeDemoData(organizationId);
  const assignments = assignmentStore.get(organizationId) || [];
  const index = assignments.findIndex(a => a.id === assignmentId);
  if (index === -1) return null;

  const current = assignments[index];
  if (!current) return null;

  const updated = {
    ...current,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  assignments[index] = updated;
  assignmentStore.set(organizationId, assignments);
  return updated;
}

/**
 * Delete a staff assignment
 */
export function deleteStaffAssignment(organizationId: string, assignmentId: string): boolean {
  initializeDemoData(organizationId);
  const assignments = assignmentStore.get(organizationId) || [];
  const index = assignments.findIndex(a => a.id === assignmentId);
  if (index === -1) return false;
  assignments.splice(index, 1);
  assignmentStore.set(organizationId, assignments);
  return true;
}

/**
 * Mark an assignment as completed
 */
export function completeAssignment(
  organizationId: string,
  assignmentId: string,
  completedBy: string
): StaffAssignment | null {
  return updateStaffAssignment(organizationId, assignmentId, {
    status: 'completed',
    completedAt: new Date().toISOString(),
    completedBy,
    endTime: new Date().toTimeString().slice(0, 5),
  });
}

/**
 * Get staff workload report
 */
export function getStaffWorkloadReport(organizationId: string): StaffWorkloadReport {
  initializeDemoData(organizationId);
  const staff = staffStore.get(organizationId) || [];
  const assignments = assignmentStore.get(organizationId) || [];

  const staffWorkload = staff.map(s => {
    const staffAssignments = assignments.filter(a => a.staffId === s.id);
    const completed = staffAssignments.filter(a => a.status === 'completed').length;
    const inProgress = staffAssignments.filter(a => a.status === 'in_progress').length;
    const scheduled = staffAssignments.filter(a => a.status === 'scheduled').length;

    // Calculate hours worked (simplified)
    let hoursWorked = 0;
    staffAssignments.forEach(a => {
      if (a.startTime && a.endTime) {
        const [startH = '0', startM = '0'] = a.startTime.split(':');
        const [endH = '0', endM = '0'] = a.endTime.split(':');
        const start = parseInt(startH) + parseInt(startM) / 60;
        const end = parseInt(endH) + parseInt(endM) / 60;
        hoursWorked += end - start;
      } else if (a.status === 'completed') {
        hoursWorked += 2; // Default 2 hours per completed task
      }
    });

    return {
      staffId: s.id,
      staffName: `${s.firstName} ${s.lastName}`,
      role: s.role,
      totalAssignments: staffAssignments.length,
      completed,
      inProgress,
      scheduled,
      hoursWorked: Math.round(hoursWorked * 10) / 10,
    };
  });

  // By task type
  const taskTypes = ['turnover', 'maintenance', 'inspection', 'deep_clean', 'general'];
  const byTaskType = taskTypes.map(type => {
    const typeAssignments = assignments.filter(a => a.taskType === type);
    return {
      taskType: type,
      count: typeAssignments.length,
      completed: typeAssignments.filter(a => a.status === 'completed').length,
    };
  }).filter(t => t.count > 0);

  const totalAssignments = assignments.length;
  const totalCompleted = assignments.filter(a => a.status === 'completed').length;

  return {
    organizationId,
    period: 'All Time',
    staffWorkload,
    byTaskType,
    totalAssignments,
    completionRate: totalAssignments > 0 ? (totalCompleted / totalAssignments) * 100 : 0,
  };
}

/**
 * Get assignments for a date range
 */
export function getAssignmentsForDateRange(
  organizationId: string,
  startDate: string,
  endDate: string
): StaffAssignment[] {
  initializeDemoData(organizationId);
  const assignments = assignmentStore.get(organizationId) || [];
  return assignments.filter(a => a.date >= startDate && a.date <= endDate);
}

/**
 * Get today's assignments count for dashboard
 */
export function getTodayAssignmentsCount(organizationId: string): number {
  initializeDemoData(organizationId);
  const today = new Date().toISOString().split('T')[0];
  const assignments = assignmentStore.get(organizationId) || [];
  return assignments.filter(a => a.date === today).length;
}

/**
 * Get role display name
 */
export function getRoleDisplayName(role: StaffMember['role']): string {
  const names = {
    housekeeping: 'Housekeeping',
    maintenance: 'Maintenance',
    front_desk: 'Front Desk',
    grounds: 'Grounds',
    general: 'General',
  };
  return names[role] || role;
}

/**
 * Get task type display name
 */
export function getTaskTypeDisplayName(taskType: StaffAssignment['taskType']): string {
  const names = {
    turnover: 'Turnover',
    maintenance: 'Maintenance',
    inspection: 'Inspection',
    deep_clean: 'Deep Clean',
    general: 'General Task',
  };
  return names[taskType] || taskType;
}
