'use client';

import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Users,
  Calendar,
  BarChart3,
  Plus,
  Edit,
  Trash2,
  RefreshCw,
  Clock,
  X,
  Mail,
  Phone,
  CheckCircle,
  AlertCircle,
  User,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  getStaffMembers,
  createStaffMember,
  updateStaffMember,
  deleteStaffMember,
  getStaffAssignments,
  createStaffAssignment,
  deleteStaffAssignment,
  completeAssignment,
  getStaffWorkloadReport,
  getRoleDisplayName,
  getTaskTypeDisplayName,
  type StaffMember,
  type StaffAssignment,
  type StaffWorkloadReport,
} from '@/lib/data/staff-schedule-store';
import { useCurrentOrganization } from '@/lib/hooks/useCurrentOrganization';

type TabType = 'staff' | 'schedule' | 'report';

// Demo resources
const demoResources = [
  { id: 'cabin-1', name: 'Cabin 1', typeId: 'cabin', typeName: 'Rustic Cabin' },
  { id: 'cabin-2', name: 'Cabin 2', typeId: 'cabin', typeName: 'Rustic Cabin' },
  { id: 'rv-1', name: 'RV Site 1', typeId: 'rv', typeName: 'RV Site' },
  { id: 'rv-2', name: 'RV Site 2', typeId: 'rv', typeName: 'RV Site' },
  { id: 'tent-a1', name: 'Site A1', typeId: 'tent', typeName: 'Tent Campsite' },
  { id: 'tent-a2', name: 'Site A2', typeId: 'tent', typeName: 'Tent Campsite' },
];

export default function StaffSchedulePage() {
  const currentOrg = useCurrentOrganization();
  const organizationId = currentOrg?.slug || 'demo-campground';

  const [activeTab, setActiveTab] = useState<TabType>('staff');
  const [isLoading, setIsLoading] = useState(true);

  // Staff state
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);
  const [showAddStaffModal, setShowAddStaffModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);

  // Schedule state
  const [assignments, setAssignments] = useState<StaffAssignment[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0] ?? '');
  const [showAddAssignmentModal, setShowAddAssignmentModal] = useState(false);
  const [filterStaffId, setFilterStaffId] = useState<string>('');

  // Report state
  const [report, setReport] = useState<StaffWorkloadReport | null>(null);

  // New staff form
  const [newStaff, setNewStaff] = useState<Partial<StaffMember>>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: 'general',
    isActive: true,
  });

  // New assignment form
  const [newAssignment, setNewAssignment] = useState<Partial<StaffAssignment>>({
    staffId: '',
    resourceId: '',
    date: selectedDate,
    taskType: 'turnover',
    status: 'scheduled',
    notes: '',
    startTime: '09:00',
  });

  useEffect(() => {
    loadData();
  }, [organizationId, selectedDate, filterStaffId]);

  const loadData = () => {
    setIsLoading(true);
    try {
      const staffData = getStaffMembers(organizationId);
      const assignmentData = getStaffAssignments(organizationId, {
        date: selectedDate,
        staffId: filterStaffId || undefined,
      });
      const reportData = getStaffWorkloadReport(organizationId);

      setStaffMembers(staffData);
      setAssignments(assignmentData);
      setReport(reportData);
    } catch (error) {
      toast.error('Failed to load staff data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateStaff = () => {
    if (!newStaff.firstName || !newStaff.lastName || !newStaff.email) {
      toast.error('Please fill in all required fields');
      return;
    }

    const created = createStaffMember({
      organizationId,
      firstName: newStaff.firstName,
      lastName: newStaff.lastName,
      email: newStaff.email,
      phone: newStaff.phone || '',
      role: newStaff.role || 'general',
      isActive: newStaff.isActive ?? true,
    });

    setStaffMembers([...staffMembers, created]);
    setShowAddStaffModal(false);
    setNewStaff({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      role: 'general',
      isActive: true,
    });
    toast.success('Staff member added');
  };

  const handleUpdateStaff = () => {
    if (!editingStaff) return;

    const updated = updateStaffMember(organizationId, editingStaff.id, editingStaff);
    if (updated) {
      setStaffMembers(staffMembers.map(s => (s.id === updated.id ? updated : s)));
      toast.success('Staff member updated');
    }
    setEditingStaff(null);
  };

  const handleDeleteStaff = (staffId: string) => {
    if (confirm('Are you sure you want to delete this staff member?')) {
      deleteStaffMember(organizationId, staffId);
      setStaffMembers(staffMembers.filter(s => s.id !== staffId));
      toast.success('Staff member deleted');
    }
  };

  const handleCreateAssignment = () => {
    if (!newAssignment.staffId || !newAssignment.resourceId) {
      toast.error('Please select staff member and resource');
      return;
    }

    const staff = staffMembers.find(s => s.id === newAssignment.staffId);
    const resource = demoResources.find(r => r.id === newAssignment.resourceId);

    if (!staff || !resource) {
      toast.error('Invalid selection');
      return;
    }

    const assignmentDate = newAssignment.date ?? selectedDate;
    const created = createStaffAssignment({
      organizationId,
      staffId: newAssignment.staffId,
      staffName: `${staff.firstName} ${staff.lastName}`,
      resourceId: newAssignment.resourceId,
      resourceName: resource.name,
      resourceTypeId: resource.typeId,
      resourceTypeName: resource.typeName,
      date: assignmentDate,
      taskType: newAssignment.taskType ?? 'turnover',
      status: 'scheduled',
      bookingId: null,
      confirmationNumber: null,
      notes: newAssignment.notes ?? '',
      startTime: newAssignment.startTime ?? '09:00',
      endTime: null,
      completedAt: null,
      completedBy: null,
    });

    setAssignments([...assignments, created]);
    setShowAddAssignmentModal(false);
    setNewAssignment({
      staffId: '',
      resourceId: '',
      date: selectedDate,
      taskType: 'turnover',
      status: 'scheduled',
      notes: '',
      startTime: '09:00',
    });
    toast.success('Assignment created. Staff member will be notified.');
  };

  const handleCompleteAssignment = (assignmentId: string) => {
    const updated = completeAssignment(organizationId, assignmentId, 'admin@example.com');
    if (updated) {
      setAssignments(assignments.map(a => (a.id === updated.id ? updated : a)));
      toast.success('Assignment marked as completed');
    }
  };

  const handleDeleteAssignment = (assignmentId: string) => {
    if (confirm('Are you sure you want to delete this assignment?')) {
      deleteStaffAssignment(organizationId, assignmentId);
      setAssignments(assignments.filter(a => a.id !== assignmentId));
      toast.success('Assignment deleted');
    }
  };

  const navigateDate = (direction: 'prev' | 'next') => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + (direction === 'next' ? 1 : -1));
    setSelectedDate(current.toISOString().split('T')[0] ?? '');
  };

  const exportSchedule = () => {
    // Create CSV content
    const headers = ['Date', 'Staff', 'Resource', 'Task', 'Status', 'Start Time', 'Notes'];
    const rows = assignments.map(a => [
      a.date,
      a.staffName,
      a.resourceName,
      getTaskTypeDisplayName(a.taskType),
      a.status,
      a.startTime || '',
      a.notes,
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `staff-schedule-${selectedDate}.csv`;
    a.click();
    toast.success('Schedule exported');
  };

  const getRoleBadge = (role: StaffMember['role']) => {
    const colors = {
      housekeeping: 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300',
      maintenance: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
      front_desk: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
      grounds: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
      general: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300',
    };
    return (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[role]}`}>
        {getRoleDisplayName(role)}
      </span>
    );
  };

  const getStatusBadge = (status: StaffAssignment['status']) => {
    const colors = {
      scheduled: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
      in_progress: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
      completed: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
      cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
    };
    const labels = {
      scheduled: 'Scheduled',
      in_progress: 'In Progress',
      completed: 'Completed',
      cancelled: 'Cancelled',
    };
    return (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[status]}`}>
        {labels[status]}
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 dark:bg-gray-800 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link
              href="/admin"
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <ArrowLeft className="h-5 w-5 text-gray-600 dark:text-gray-400" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Staff Management
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Manage staff members and their schedules
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200 dark:bg-gray-800 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-6">
            <button
              onClick={() => setActiveTab('staff')}
              className={`py-3 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'staff'
                  ? 'border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                Staff Members
              </div>
            </button>
            <button
              onClick={() => setActiveTab('schedule')}
              className={`py-3 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'schedule'
                  ? 'border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Schedule
              </div>
            </button>
            <button
              onClick={() => setActiveTab('report')}
              className={`py-3 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'report'
                  ? 'border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Workload Report
              </div>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Staff Tab */}
        {activeTab === 'staff' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Staff Members
                  </h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    {staffMembers.length} team members
                  </p>
                </div>
                <button
                  onClick={() => setShowAddStaffModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm font-medium"
                >
                  <Plus className="h-4 w-4" />
                  Add Staff
                </button>
              </div>

              {staffMembers.length === 0 ? (
                <div className="p-12 text-center">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    No Staff Members
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 mb-4">
                    Add your first staff member to get started
                  </p>
                  <button
                    onClick={() => setShowAddStaffModal(true)}
                    className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm"
                  >
                    Add Staff Member
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                  {staffMembers.map((staff) => (
                    <div key={staff.id} className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="h-12 w-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                            <User className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-medium text-gray-900 dark:text-white">
                                {staff.firstName} {staff.lastName}
                              </h3>
                              {getRoleBadge(staff.role)}
                              {!staff.isActive && (
                                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400">
                                  Inactive
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-4 mt-1 text-sm text-gray-500 dark:text-gray-400">
                              <span className="flex items-center gap-1">
                                <Mail className="h-3 w-3" />
                                {staff.email}
                              </span>
                              {staff.phone && (
                                <span className="flex items-center gap-1">
                                  <Phone className="h-3 w-3" />
                                  {staff.phone}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setEditingStaff(staff)}
                            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                          >
                            <Edit className="h-4 w-4 text-gray-400" />
                          </button>
                          <button
                            onClick={() => handleDeleteStaff(staff.id)}
                            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                          >
                            <Trash2 className="h-4 w-4 text-red-400" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Schedule Tab */}
        {activeTab === 'schedule' && (
          <div className="space-y-6">
            {/* Date Navigation and Filters */}
            <div className="bg-white rounded-xl border border-gray-200 p-4 dark:bg-gray-800 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => navigateDate('prev')}
                    className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <ChevronLeft className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                  </button>
                  <div className="text-center">
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="text-lg font-semibold text-gray-900 dark:text-white bg-transparent border-none focus:ring-0 cursor-pointer"
                    />
                  </div>
                  <button
                    onClick={() => navigateDate('next')}
                    className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <ChevronRight className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                  </button>
                  <button
                    onClick={() => setSelectedDate(new Date().toISOString().split('T')[0] ?? '')}
                    className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg dark:bg-gray-700 dark:hover:bg-gray-600"
                  >
                    Today
                  </button>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-gray-400" />
                    <select
                      value={filterStaffId}
                      onChange={(e) => setFilterStaffId(e.target.value)}
                      className="text-sm border rounded-lg px-3 py-1.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    >
                      <option value="">All Staff</option>
                      {staffMembers.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.firstName} {s.lastName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    onClick={exportSchedule}
                    className="flex items-center gap-2 px-3 py-1.5 text-sm border rounded-lg hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700"
                  >
                    <Download className="h-4 w-4" />
                    Export
                  </button>
                  <button
                    onClick={() => {
                      setNewAssignment({ ...newAssignment, date: selectedDate });
                      setShowAddAssignmentModal(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm font-medium"
                  >
                    <Plus className="h-4 w-4" />
                    Assign Task
                  </button>
                </div>
              </div>
            </div>

            {/* Assignments List */}
            <div className="bg-white rounded-xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Assignments for {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </h2>
              </div>

              {assignments.length === 0 ? (
                <div className="p-12 text-center">
                  <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    No Assignments
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 mb-4">
                    No tasks scheduled for this day
                  </p>
                  <button
                    onClick={() => setShowAddAssignmentModal(true)}
                    className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm"
                  >
                    Create Assignment
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                  {assignments.map((assignment) => (
                    <div key={assignment.id} className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className={`p-2 rounded-lg ${
                            assignment.status === 'completed'
                              ? 'bg-green-100 dark:bg-green-900/30'
                              : assignment.status === 'in_progress'
                              ? 'bg-blue-100 dark:bg-blue-900/30'
                              : 'bg-amber-100 dark:bg-amber-900/30'
                          }`}>
                            {assignment.status === 'completed' ? (
                              <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                            ) : assignment.status === 'in_progress' ? (
                              <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                            ) : (
                              <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-medium text-gray-900 dark:text-white">
                                {assignment.resourceName}
                              </h3>
                              {getStatusBadge(assignment.status)}
                            </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                              {getTaskTypeDisplayName(assignment.taskType)} • {assignment.staffName}
                            </p>
                            <div className="flex items-center gap-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
                              {assignment.startTime && (
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {assignment.startTime}
                                </span>
                              )}
                              {assignment.confirmationNumber && (
                                <span className="flex items-center gap-1">
                                  <Briefcase className="h-3 w-3" />
                                  {assignment.confirmationNumber}
                                </span>
                              )}
                            </div>
                            {assignment.notes && (
                              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 italic">
                                {assignment.notes}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {assignment.status === 'scheduled' && (
                            <button
                              onClick={() => handleCompleteAssignment(assignment.id)}
                              className="px-3 py-1.5 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700"
                            >
                              Complete
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteAssignment(assignment.id)}
                            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                          >
                            <Trash2 className="h-4 w-4 text-red-400" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Report Tab */}
        {activeTab === 'report' && report && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Staff Workload Report
            </h2>

            {/* Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl border border-gray-200 p-4 dark:bg-gray-800 dark:border-gray-700">
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Assignments</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                  {report.totalAssignments}
                </p>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-4 dark:bg-gray-800 dark:border-gray-700">
                <p className="text-sm text-gray-500 dark:text-gray-400">Completion Rate</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">
                  {report.completionRate.toFixed(1)}%
                </p>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-4 dark:bg-gray-800 dark:border-gray-700">
                <p className="text-sm text-gray-500 dark:text-gray-400">Team Size</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">
                  {staffMembers.length}
                </p>
              </div>
            </div>

            {/* Staff Workload Table */}
            <div className="bg-white rounded-xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Assignments per Staff Member
                </h3>
              </div>
              {report.staffWorkload.length === 0 ? (
                <div className="p-12 text-center">
                  <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">
                    No workload data available
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-900/50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                          Staff Member
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                          Role
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                          Total
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                          Completed
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                          In Progress
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                          Scheduled
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                          Hours
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {report.staffWorkload.map((item) => (
                        <tr key={item.staffId}>
                          <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                            {item.staffName}
                          </td>
                          <td className="px-6 py-4">
                            {getRoleBadge(item.role as StaffMember['role'])}
                          </td>
                          <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                            {item.totalAssignments}
                          </td>
                          <td className="px-6 py-4 text-green-600 dark:text-green-400">
                            {item.completed}
                          </td>
                          <td className="px-6 py-4 text-blue-600 dark:text-blue-400">
                            {item.inProgress}
                          </td>
                          <td className="px-6 py-4 text-amber-600 dark:text-amber-400">
                            {item.scheduled}
                          </td>
                          <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                            {item.hoursWorked}h
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* By Task Type */}
            {report.byTaskType.length > 0 && (
              <div className="bg-white rounded-xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    By Task Type
                  </h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6">
                  {report.byTaskType.map((item) => (
                    <div key={item.taskType} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">
                        {getTaskTypeDisplayName(item.taskType as StaffAssignment['taskType'])}
                      </p>
                      <p className="text-xl font-bold text-gray-900 dark:text-white mt-1">
                        {item.count}
                      </p>
                      <p className="text-xs text-green-600 dark:text-green-400">
                        {item.completed} completed
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add Staff Modal */}
      {showAddStaffModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Add Staff Member
                </h3>
                <button
                  onClick={() => setShowAddStaffModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg dark:hover:bg-gray-700"
                >
                  <X className="h-5 w-5 text-gray-500" />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    First Name *
                  </label>
                  <input
                    type="text"
                    value={newStaff.firstName || ''}
                    onChange={(e) => setNewStaff({ ...newStaff, firstName: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    placeholder="First name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    value={newStaff.lastName || ''}
                    onChange={(e) => setNewStaff({ ...newStaff, lastName: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    placeholder="Last name"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  value={newStaff.email || ''}
                  onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  placeholder="email@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Phone
                </label>
                <input
                  type="tel"
                  value={newStaff.phone || ''}
                  onChange={(e) => setNewStaff({ ...newStaff, phone: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  placeholder="555-0100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Role
                </label>
                <select
                  value={newStaff.role || 'general'}
                  onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value as StaffMember['role'] })}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                >
                  <option value="housekeeping">Housekeeping</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="front_desk">Front Desk</option>
                  <option value="grounds">Grounds</option>
                  <option value="general">General</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setShowAddStaffModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateStaff}
                  className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                >
                  Add Staff
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Assignment Modal */}
      {showAddAssignmentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Create Assignment
                </h3>
                <button
                  onClick={() => setShowAddAssignmentModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg dark:hover:bg-gray-700"
                >
                  <X className="h-5 w-5 text-gray-500" />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Staff Member *
                </label>
                <select
                  value={newAssignment.staffId || ''}
                  onChange={(e) => setNewAssignment({ ...newAssignment, staffId: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                >
                  <option value="">Select staff...</option>
                  {staffMembers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.firstName} {s.lastName} ({getRoleDisplayName(s.role)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Resource *
                </label>
                <select
                  value={newAssignment.resourceId || ''}
                  onChange={(e) => setNewAssignment({ ...newAssignment, resourceId: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                >
                  <option value="">Select resource...</option>
                  {demoResources.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.typeName})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={newAssignment.date || selectedDate}
                    onChange={(e) => setNewAssignment({ ...newAssignment, date: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Start Time
                  </label>
                  <input
                    type="time"
                    value={newAssignment.startTime || '09:00'}
                    onChange={(e) => setNewAssignment({ ...newAssignment, startTime: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Task Type
                </label>
                <select
                  value={newAssignment.taskType || 'turnover'}
                  onChange={(e) => setNewAssignment({ ...newAssignment, taskType: e.target.value as StaffAssignment['taskType'] })}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                >
                  <option value="turnover">Turnover</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="inspection">Inspection</option>
                  <option value="deep_clean">Deep Clean</option>
                  <option value="general">General Task</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Notes
                </label>
                <textarea
                  value={newAssignment.notes || ''}
                  onChange={(e) => setNewAssignment({ ...newAssignment, notes: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  placeholder="Additional instructions..."
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setShowAddAssignmentModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateAssignment}
                  className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                >
                  Create & Notify Staff
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Staff Modal */}
      {editingStaff && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Edit Staff Member
                </h3>
                <button
                  onClick={() => setEditingStaff(null)}
                  className="p-2 hover:bg-gray-100 rounded-lg dark:hover:bg-gray-700"
                >
                  <X className="h-5 w-5 text-gray-500" />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    First Name *
                  </label>
                  <input
                    type="text"
                    value={editingStaff.firstName}
                    onChange={(e) => setEditingStaff({ ...editingStaff, firstName: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    value={editingStaff.lastName}
                    onChange={(e) => setEditingStaff({ ...editingStaff, lastName: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  value={editingStaff.email}
                  onChange={(e) => setEditingStaff({ ...editingStaff, email: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Role
                </label>
                <select
                  value={editingStaff.role}
                  onChange={(e) => setEditingStaff({ ...editingStaff, role: e.target.value as StaffMember['role'] })}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                >
                  <option value="housekeeping">Housekeeping</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="front_desk">Front Desk</option>
                  <option value="grounds">Grounds</option>
                  <option value="general">General</option>
                </select>
              </div>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editingStaff.isActive}
                  onChange={(e) => setEditingStaff({ ...editingStaff, isActive: e.target.checked })}
                  className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Active</span>
              </label>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setEditingStaff(null)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateStaff}
                  className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
