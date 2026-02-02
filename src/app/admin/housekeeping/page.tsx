'use client';

import { useState, useRef } from 'react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import {
  Sparkles,
  Clock,
  CheckCircle2,
  AlertCircle,
  Camera,
  MapPin,
  User,
  Calendar,
  Search,
  ChevronDown,
  X,
  CircleDot,
  FileImage,
} from 'lucide-react';
import { useOrgSettings } from '@/lib/context/org-settings';

// Task status types
type TaskStatus = 'pending' | 'in_progress' | 'completed';

// Task interface
interface HousekeepingTask {
  id: string;
  resourceId: string;
  resourceName: string;
  resourceType: string;
  bookingId: string;
  confirmationNumber: string;
  guestName: string;
  checkoutDate: Date;
  status: TaskStatus;
  priority: 'normal' | 'urgent';
  checklist: Array<{ id: string; label: string; required: boolean; completed: boolean }>;
  assignedTo?: string;
  completedAt?: Date;
  completedBy?: string;
  completionPhotoUrl?: string;
  notes?: string;
  createdAt: Date;
}

// Mock housekeeping tasks
const mockTasks: HousekeepingTask[] = [
  {
    id: 'task-1',
    resourceId: 'res-1',
    resourceName: 'Tent Site A1',
    resourceType: 'Tent Campsite',
    bookingId: 'bk-1',
    confirmationNumber: 'BK-2026-001',
    guestName: 'John Smith',
    checkoutDate: new Date(2026, 0, 2, 11, 0),
    status: 'pending',
    priority: 'urgent',
    checklist: [
      { id: '1', label: 'Clean bathroom/restroom', required: true, completed: false },
      { id: '2', label: 'Change linens and towels', required: true, completed: false },
      { id: '3', label: 'Empty trash and recycling', required: true, completed: false },
      { id: '4', label: 'Vacuum/sweep floors', required: true, completed: false },
      { id: '5', label: 'Wipe down surfaces', required: true, completed: false },
      { id: '6', label: 'Restock supplies', required: false, completed: false },
      { id: '7', label: 'Check for damages', required: true, completed: false },
      { id: '8', label: 'Test appliances/utilities', required: false, completed: false },
    ],
    createdAt: new Date(2026, 0, 2, 11, 5),
  },
  {
    id: 'task-2',
    resourceId: 'res-2',
    resourceName: 'RV Site B3',
    resourceType: 'RV Site',
    bookingId: 'bk-2',
    confirmationNumber: 'BK-2026-002',
    guestName: 'Sarah Johnson',
    checkoutDate: new Date(2026, 0, 2, 11, 0),
    status: 'in_progress',
    priority: 'normal',
    checklist: [
      { id: '1', label: 'Clean bathroom/restroom', required: true, completed: true },
      { id: '2', label: 'Change linens and towels', required: true, completed: true },
      { id: '3', label: 'Empty trash and recycling', required: true, completed: true },
      { id: '4', label: 'Vacuum/sweep floors', required: true, completed: false },
      { id: '5', label: 'Wipe down surfaces', required: true, completed: false },
      { id: '6', label: 'Restock supplies', required: false, completed: false },
      { id: '7', label: 'Check for damages', required: true, completed: false },
      { id: '8', label: 'Test appliances/utilities', required: false, completed: false },
    ],
    assignedTo: 'Mike Wilson',
    createdAt: new Date(2026, 0, 2, 11, 10),
  },
  {
    id: 'task-3',
    resourceId: 'res-3',
    resourceName: 'Rustic Cabin C1',
    resourceType: 'Rustic Cabin',
    bookingId: 'bk-3',
    confirmationNumber: 'BK-2026-003',
    guestName: 'Emma Davis',
    checkoutDate: new Date(2026, 0, 1, 11, 0),
    status: 'completed',
    priority: 'normal',
    checklist: [
      { id: '1', label: 'Clean bathroom/restroom', required: true, completed: true },
      { id: '2', label: 'Change linens and towels', required: true, completed: true },
      { id: '3', label: 'Empty trash and recycling', required: true, completed: true },
      { id: '4', label: 'Vacuum/sweep floors', required: true, completed: true },
      { id: '5', label: 'Wipe down surfaces', required: true, completed: true },
      { id: '6', label: 'Restock supplies', required: false, completed: true },
      { id: '7', label: 'Check for damages', required: true, completed: true },
      { id: '8', label: 'Test appliances/utilities', required: false, completed: true },
    ],
    assignedTo: 'Lisa Brown',
    completedAt: new Date(2026, 0, 1, 13, 30),
    completedBy: 'Lisa Brown',
    completionPhotoUrl: '/placeholder-completion.jpg',
    createdAt: new Date(2026, 0, 1, 11, 5),
  },
];

// Status badge component
function StatusBadge({ status }: { status: TaskStatus }) {
  const styles = {
    pending: 'bg-amber-100 text-amber-700',
    in_progress: 'bg-blue-100 text-blue-700',
    completed: 'bg-green-100 text-green-700',
  };

  const labels = {
    pending: 'Pending',
    in_progress: 'In Progress',
    completed: 'Completed',
  };

  const icons = {
    pending: <Clock className="h-3.5 w-3.5" />,
    in_progress: <CircleDot className="h-3.5 w-3.5" />,
    completed: <CheckCircle2 className="h-3.5 w-3.5" />,
  };

  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${styles[status]}`}>
      {icons[status]}
      {labels[status]}
    </span>
  );
}

export default function HousekeepingPage() {
  useOrgSettings(); // Hook for future settings integration
  const [tasks, setTasks] = useState<HousekeepingTask[]>(mockTasks);
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTask, setSelectedTask] = useState<HousekeepingTask | null>(null);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [uploadedPhoto, setUploadedPhoto] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Check if a task is overdue (checkout date has passed and not completed)
  const isTaskOverdue = (task: HousekeepingTask) => {
    if (task.status === 'completed') return false;
    const now = new Date();
    return task.checkoutDate < now;
  };

  // Filter and sort tasks by priority (urgent first, then overdue, then by checkout time)
  const filteredTasks = tasks
    .filter(task => {
      if (statusFilter !== 'all' && task.status !== statusFilter) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          task.resourceName.toLowerCase().includes(query) ||
          task.guestName.toLowerCase().includes(query) ||
          task.confirmationNumber.toLowerCase().includes(query)
        );
      }
      return true;
    })
    .sort((a, b) => {
      // Sort by priority: urgent first, then overdue, then normal
      const aIsOverdue = isTaskOverdue(a);
      const bIsOverdue = isTaskOverdue(b);

      // Urgent tasks always come first
      if (a.priority === 'urgent' && b.priority !== 'urgent') return -1;
      if (b.priority === 'urgent' && a.priority !== 'urgent') return 1;

      // Then overdue tasks
      if (aIsOverdue && !bIsOverdue) return -1;
      if (bIsOverdue && !aIsOverdue) return 1;

      // Then by checkout date (earliest first)
      return a.checkoutDate.getTime() - b.checkoutDate.getTime();
    });

  // Count by status
  const statusCounts = {
    pending: tasks.filter(t => t.status === 'pending').length,
    in_progress: tasks.filter(t => t.status === 'in_progress').length,
    completed: tasks.filter(t => t.status === 'completed').length,
  };

  // Handle task click
  const handleTaskClick = (task: HousekeepingTask) => {
    setSelectedTask(task);
    setShowTaskModal(true);
    setUploadedPhoto(task.completionPhotoUrl || null);
  };

  // Handle checklist item toggle
  const handleChecklistToggle = (itemId: string) => {
    if (!selectedTask) return;

    const updatedChecklist = selectedTask.checklist.map(item =>
      item.id === itemId ? { ...item, completed: !item.completed } : item
    );

    const updatedTask = { ...selectedTask, checklist: updatedChecklist };

    // Auto-update status based on checklist progress
    const completedCount = updatedChecklist.filter(i => i.completed).length;
    if (completedCount === 0) {
      updatedTask.status = 'pending';
    } else if (completedCount < updatedChecklist.length) {
      updatedTask.status = 'in_progress';
    }

    setSelectedTask(updatedTask);
    setTasks(tasks.map(t => t.id === selectedTask.id ? updatedTask : t));
  };

  // Handle photo upload
  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Create a preview URL for the uploaded file
      const previewUrl = URL.createObjectURL(file);
      setUploadedPhoto(previewUrl);
      toast.success('Photo uploaded successfully');
    }
  };

  // Handle task completion
  const handleCompleteTask = () => {
    if (!selectedTask) return;

    // Check if all required items are completed
    const requiredItems = selectedTask.checklist.filter(i => i.required);
    const allRequiredComplete = requiredItems.every(i => i.completed);

    if (!allRequiredComplete) {
      toast.error('Please complete all required checklist items');
      return;
    }

    // Check if photo is required but not uploaded
    if (!uploadedPhoto) {
      toast.error('Please upload a completion photo');
      return;
    }

    const completedTask: HousekeepingTask = {
      ...selectedTask,
      status: 'completed',
      completedAt: new Date(),
      completedBy: 'Current User', // Would come from auth context
      completionPhotoUrl: uploadedPhoto,
      checklist: selectedTask.checklist.map(item => ({ ...item, completed: true })),
    };

    setTasks(tasks.map(t => t.id === selectedTask.id ? completedTask : t));
    setSelectedTask(completedTask);
    toast.success('Task marked as complete! Resource is now ready.');
    setShowTaskModal(false);
  };

  // Calculate checklist progress
  const getChecklistProgress = (checklist: HousekeepingTask['checklist']) => {
    const completed = checklist.filter(i => i.completed).length;
    return { completed, total: checklist.length, percent: Math.round((completed / checklist.length) * 100) };
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">Housekeeping</h1>
          <p className="mt-1 text-gray-600">
            Manage turnover tasks and site readiness
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-3 mb-6">
        <div
          onClick={() => setStatusFilter(statusFilter === 'pending' ? 'all' : 'pending')}
          className={`rounded-xl border p-4 cursor-pointer transition-all ${
            statusFilter === 'pending' ? 'border-amber-500 bg-amber-50 ring-2 ring-amber-200' : 'border-gray-200 bg-white hover:border-gray-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{statusCounts.pending}</p>
                <p className="text-sm text-gray-500">Pending</p>
              </div>
            </div>
            {statusCounts.pending > 0 && (
              <AlertCircle className="h-5 w-5 text-amber-500" />
            )}
          </div>
        </div>

        <div
          onClick={() => setStatusFilter(statusFilter === 'in_progress' ? 'all' : 'in_progress')}
          className={`rounded-xl border p-4 cursor-pointer transition-all ${
            statusFilter === 'in_progress' ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200' : 'border-gray-200 bg-white hover:border-gray-300'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
              <CircleDot className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{statusCounts.in_progress}</p>
              <p className="text-sm text-gray-500">In Progress</p>
            </div>
          </div>
        </div>

        <div
          onClick={() => setStatusFilter(statusFilter === 'completed' ? 'all' : 'completed')}
          className={`rounded-xl border p-4 cursor-pointer transition-all ${
            statusFilter === 'completed' ? 'border-green-500 bg-green-50 ring-2 ring-green-200' : 'border-gray-200 bg-white hover:border-gray-300'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{statusCounts.completed}</p>
              <p className="text-sm text-gray-500">Completed Today</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by site, guest, or confirmation..."
            className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
          />
        </div>
        {statusFilter !== 'all' && (
          <button
            onClick={() => setStatusFilter('all')}
            className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <X className="h-4 w-4" />
            Clear Filter
          </button>
        )}
      </div>

      {/* Tasks List */}
      <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
        <div className="border-b border-gray-200 bg-gray-50 px-4 py-3">
          <h2 className="font-medium text-gray-900">
            {statusFilter === 'all' ? 'All Tasks' : `${statusFilter.replace('_', ' ')} Tasks`}
            <span className="ml-2 text-sm font-normal text-gray-500">({filteredTasks.length})</span>
          </h2>
        </div>

        {filteredTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4">
            <Sparkles className="h-12 w-12 text-gray-300 mb-4" />
            <p className="text-gray-500 text-center">
              {searchQuery ? 'No tasks match your search' : 'No tasks to display'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredTasks.map((task) => {
              const progress = getChecklistProgress(task.checklist);
              const overdue = isTaskOverdue(task);
              return (
                <div
                  key={task.id}
                  onClick={() => handleTaskClick(task)}
                  className={`flex items-center justify-between p-4 cursor-pointer transition-colors ${
                    overdue
                      ? 'bg-red-50 hover:bg-red-100 border-l-4 border-red-500'
                      : task.priority === 'urgent'
                      ? 'bg-orange-50/50 hover:bg-orange-50'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${
                      overdue
                        ? 'bg-red-200'
                        : task.priority === 'urgent'
                        ? 'bg-red-100'
                        : 'bg-purple-100'
                    }`}>
                      {overdue ? (
                        <AlertCircle className="h-6 w-6 text-red-600" />
                      ) : (
                        <MapPin className={`h-6 w-6 ${
                          task.priority === 'urgent' ? 'text-red-600' : 'text-purple-600'
                        }`} />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-medium text-gray-900 truncate">{task.resourceName}</h3>
                        {overdue && (
                          <span className="inline-flex items-center rounded-full bg-red-600 px-2 py-0.5 text-xs font-medium text-white animate-pulse">
                            Overdue
                          </span>
                        )}
                        {!overdue && task.priority === 'urgent' && (
                          <span className="inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                            Urgent
                          </span>
                        )}
                        <StatusBadge status={task.status} />
                      </div>
                      <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <User className="h-3.5 w-3.5" />
                          {task.guestName}
                        </span>
                        <span className={`flex items-center gap-1 ${overdue ? 'text-red-600 font-medium' : ''}`}>
                          <Calendar className="h-3.5 w-3.5" />
                          {format(task.checkoutDate, 'MMM d, h:mm a')}
                          {overdue && ' (Overdue)'}
                        </span>
                        <span>{task.confirmationNumber}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 ml-4">
                    {task.status !== 'completed' && (
                      <div className="text-right hidden sm:block">
                        <div className="text-sm font-medium text-gray-900">{progress.percent}%</div>
                        <div className="w-24 h-2 bg-gray-200 rounded-full mt-1">
                          <div
                            className={`h-full rounded-full transition-all ${
                              overdue ? 'bg-red-500' : 'bg-[#06251c]'
                            }`}
                            style={{ width: `${progress.percent}%` }}
                          />
                        </div>
                      </div>
                    )}
                    {task.status === 'completed' && (
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-5 w-5 text-green-600" />
                        {task.completionPhotoUrl && (
                          <div className="flex items-center gap-1 text-green-600">
                            <FileImage className="h-4 w-4" />
                          </div>
                        )}
                      </div>
                    )}
                    <ChevronDown className="h-5 w-5 text-gray-400 -rotate-90" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Task Detail Modal */}
      {showTaskModal && selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="mx-4 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-white shadow-xl">
            {/* Modal Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4 rounded-t-xl">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">{selectedTask.resourceName}</h2>
                <p className="text-sm text-gray-500">{selectedTask.resourceType} &bull; {selectedTask.confirmationNumber}</p>
              </div>
              <button
                onClick={() => setShowTaskModal(false)}
                className="rounded-lg p-2 hover:bg-gray-100"
              >
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6">
              {/* Task Info */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">Guest</p>
                  <p className="font-medium text-gray-900">{selectedTask.guestName}</p>
                </div>
                <div>
                  <p className="text-gray-500">Checkout Time</p>
                  <p className="font-medium text-gray-900">{format(selectedTask.checkoutDate, 'MMM d, yyyy h:mm a')}</p>
                </div>
                <div>
                  <p className="text-gray-500">Status</p>
                  <StatusBadge status={selectedTask.status} />
                </div>
                <div>
                  <p className="text-gray-500">Assigned To</p>
                  <p className="font-medium text-gray-900">{selectedTask.assignedTo || 'Unassigned'}</p>
                </div>
              </div>

              {/* Checklist */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium text-gray-900">Turnover Checklist</h3>
                  <span className="text-sm text-gray-500">
                    {selectedTask.checklist.filter(i => i.completed).length}/{selectedTask.checklist.length} completed
                  </span>
                </div>
                <div className="space-y-2">
                  {selectedTask.checklist.map((item) => (
                    <label
                      key={item.id}
                      className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                        item.completed
                          ? 'bg-green-50 border-green-200'
                          : 'bg-white border-gray-200 hover:border-gray-300'
                      } ${selectedTask.status === 'completed' ? 'pointer-events-none' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={item.completed}
                        onChange={() => handleChecklistToggle(item.id)}
                        disabled={selectedTask.status === 'completed'}
                        className="h-5 w-5 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                      />
                      <span className={`flex-1 ${item.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                        {item.label}
                      </span>
                      {item.required && (
                        <span className="text-xs text-red-500 font-medium">Required</span>
                      )}
                    </label>
                  ))}
                </div>
              </div>

              {/* Photo Upload Section */}
              {selectedTask.status !== 'completed' ? (
                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Completion Photo</h3>
                  <p className="text-sm text-gray-500 mb-3">
                    Upload a photo showing the cleaned and ready site
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  {uploadedPhoto ? (
                    <div className="relative">
                      <img
                        src={uploadedPhoto}
                        alt="Completion photo"
                        className="w-full h-48 object-cover rounded-lg"
                      />
                      <button
                        onClick={() => {
                          setUploadedPhoto(null);
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        className="absolute top-2 right-2 rounded-full bg-white p-1.5 shadow-md hover:bg-gray-100"
                      >
                        <X className="h-4 w-4 text-gray-600" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 p-8 hover:border-gray-400 hover:bg-gray-50 transition-colors"
                    >
                      <Camera className="h-8 w-8 text-gray-400" />
                      <span className="text-sm font-medium text-gray-600">Click to upload photo</span>
                      <span className="text-xs text-gray-400">JPG, PNG up to 10MB</span>
                    </button>
                  )}
                </div>
              ) : selectedTask.completionPhotoUrl && (
                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Completion Photo</h3>
                  <div className="relative bg-gray-100 rounded-lg overflow-hidden">
                    <div className="w-full h-48 flex items-center justify-center text-gray-400">
                      <div className="text-center">
                        <FileImage className="h-12 w-12 mx-auto mb-2" />
                        <p className="text-sm">Photo uploaded</p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 text-sm text-gray-500">
                    Completed by {selectedTask.completedBy} on {selectedTask.completedAt && format(selectedTask.completedAt, 'MMM d, yyyy h:mm a')}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            {selectedTask.status !== 'completed' && (
              <div className="sticky bottom-0 border-t border-gray-200 bg-gray-50 px-6 py-4 rounded-b-xl">
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowTaskModal(false)}
                    className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 font-medium text-gray-700 hover:bg-white transition-colors"
                  >
                    Close
                  </button>
                  <button
                    onClick={handleCompleteTask}
                    className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-[#06251c] px-4 py-2.5 font-medium text-white hover:bg-[#0a3d2e] transition-colors"
                  >
                    <CheckCircle2 className="h-5 w-5" />
                    Mark Complete
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
