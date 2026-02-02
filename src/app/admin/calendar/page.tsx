'use client';

import { useState, useMemo, Suspense, useEffect, useCallback, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Search,
  Filter,
  Plus,
  LayoutGrid,
  List,
  Clock,
  X,
  User,
  Mail,
  Phone,
  Users,
  Loader2,
  CheckCircle,
  Move,
  AlertCircle,
  GripVertical,
  Eye,
  Edit3,
  XCircle,
  Link2,
  CheckSquare,
  PlayCircle,
  Ban,
  GanttChart,
  Map,
  MapPin,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Wrench,
  Camera,
  ArrowUp,
  ArrowDown,
  Minus,
  AlertTriangle,
} from 'lucide-react';
import { useLabels, useOrgSettings } from '@/lib/context/org-settings';
import { getTimezoneDisplay } from '@/lib/utils';
import { useCurrentOrganization } from '@/lib/hooks/useCurrentOrganization';
import {
  getResourcesByOrganization,
  getResourceTypesByOrganization,
  getBookingsByOrganization,
  getBlocksByOrganization,
} from '@/lib/data/mock-data';

const statusColors: Record<string, { bg: string; text: string; border: string }> = {
  confirmed: { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-300' },
  pending: { bg: 'bg-amber-100', text: 'text-amber-800', border: 'border-amber-300' },
  hold: { bg: 'bg-purple-100', text: 'text-purple-800', border: 'border-purple-300 border-dashed' },
  tentative: { bg: 'bg-indigo-100', text: 'text-indigo-800', border: 'border-indigo-300 border-dashed' },
  active: { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-300' },
  cancelled: { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-300' },
  completed: { bg: 'bg-gray-100', text: 'text-gray-800', border: 'border-gray-300' },
  checked_in_online: { bg: 'bg-teal-100', text: 'text-teal-800', border: 'border-teal-300' },
};

// Season configuration for calendar indicators
interface Season {
  id: string;
  name: string;
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
  priceMultiplier: number;
  color: string;
}

const seasons: Season[] = [
  { id: '1', name: 'Peak Season', startMonth: 6, startDay: 1, endMonth: 8, endDay: 31, priceMultiplier: 1.5, color: '#ef4444' },
  { id: '2', name: 'Off Season', startMonth: 11, startDay: 1, endMonth: 3, endDay: 31, priceMultiplier: 0.8, color: '#3b82f6' },
  { id: '3', name: 'Shoulder Season', startMonth: 4, startDay: 1, endMonth: 5, endDay: 31, priceMultiplier: 1.0, color: '#f59e0b' },
  { id: '4', name: 'Fall Season', startMonth: 9, startDay: 1, endMonth: 10, endDay: 31, priceMultiplier: 1.1, color: '#d97706' },
];

// Get the season for a given date
function getSeasonForDate(date: Date): Season | null {
  const month = date.getMonth() + 1; // JavaScript months are 0-indexed
  const day = date.getDate();

  for (const season of seasons) {
    // Handle wrap-around seasons (e.g., Nov-Mar)
    if (season.startMonth <= season.endMonth) {
      // Normal range (e.g., Jun-Aug)
      if (
        (month > season.startMonth || (month === season.startMonth && day >= season.startDay)) &&
        (month < season.endMonth || (month === season.endMonth && day <= season.endDay))
      ) {
        return season;
      }
    } else {
      // Wrap-around range (e.g., Nov-Mar)
      if (
        (month > season.startMonth || (month === season.startMonth && day >= season.startDay)) ||
        (month < season.endMonth || (month === season.endMonth && day <= season.endDay))
      ) {
        return season;
      }
    }
  }

  return null;
}

function CalendarPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Get current organization for multi-tenancy
  const currentOrg = useCurrentOrganization();

  // Get organization-specific data
  const orgResources = useMemo(() =>
    getResourcesByOrganization(currentOrg.id).map(r => ({
      id: r.id,
      name: r.name,
      typeId: r.typeId,
      typeName: r.typeName,
      color: r.color,
    })),
    [currentOrg.id]
  );

  const orgResourceTypes = useMemo(() => {
    const types = getResourceTypesByOrganization(currentOrg.id);
    return [
      { id: 'all', name: 'All Types' },
      ...types.map(t => ({ id: t.id, name: t.name })),
    ];
  }, [currentOrg.id]);

  const orgBookings = useMemo(() =>
    getBookingsByOrganization(currentOrg.id).map(b => ({
      id: b.id,
      resourceId: b.resourceId,
      guestName: b.guestName,
      startDate: b.startDate,
      endDate: b.endDate,
      status: b.status,
      confirmationNumber: b.confirmationNumber,
      groupId: b.groupId,
      isGroupBooking: b.isGroupBooking,
    })),
    [currentOrg.id]
  );

  const orgBlocks = useMemo(() =>
    getBlocksByOrganization(currentOrg.id).map(bl => ({
      id: bl.id,
      resourceId: bl.resourceId,
      startDate: bl.startDate,
      endDate: bl.endDate,
      type: bl.type,
      reason: bl.reason,
    })),
    [currentOrg.id]
  );

  // Get UI labels from context
  const labels = useLabels();

  // Get organization settings including timezone
  const { settings: orgSettings } = useOrgSettings();
  const timezone = orgSettings.timezone;
  const timezoneInfo = getTimezoneDisplay(timezone);

  // Get view mode from URL or default to month
  const urlViewMode = searchParams.get('view') as 'month' | 'week' | 'day' | 'timeline' | 'map' | null;
  const [viewMode, setViewModeState] = useState<'month' | 'week' | 'day' | 'timeline' | 'map'>(urlViewMode || 'month');

  // Timeline zoom level state
  const [timelineZoom, setTimelineZoom] = useState<'day' | 'week' | 'month'>('week');

  // Map view state
  const [mapZoom, setMapZoom] = useState(1);
  const [mapPosition, setMapPosition] = useState({ x: 0, y: 0 });
  const [isDraggingMap, setIsDraggingMap] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [selectedMarker, setSelectedMarker] = useState<string | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedResourceType, setSelectedResourceType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<string | null>(null);
  const [showDetailPanel, setShowDetailPanel] = useState(false);

  // Bookings state (initialized with org-specific data, can be added to)
  const [bookings, setBookings] = useState(orgBookings);

  // Update bookings when organization changes
  useEffect(() => {
    setBookings(orgBookings);
  }, [orgBookings]);

  // Create booking modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createBookingData, setCreateBookingData] = useState<{
    resourceId: string;
    startDate: Date;
  } | null>(null);

  // New booking form state
  const [newBookingForm, setNewBookingForm] = useState({
    guestFirstName: '',
    guestLastName: '',
    guestEmail: '',
    guestPhone: '',
    endDate: '',
    adults: 1,
    children: 0,
  });
  const [isCreatingBooking, setIsCreatingBooking] = useState(false);
  const [bookingCreatedSuccess, setBookingCreatedSuccess] = useState(false);
  const [newlyCreatedBookingId, setNewlyCreatedBookingId] = useState<string | null>(null);

  // Drag and drop state
  const [draggedBooking, setDraggedBooking] = useState<string | null>(null);
  const [dragOverCell, setDragOverCell] = useState<{ resourceId: string; date: Date } | null>(null);
  const [showMoveConfirmation, setShowMoveConfirmation] = useState(false);
  const [moveTarget, setMoveTarget] = useState<{
    bookingId: string;
    targetResourceId: string;
    targetDate: Date;
    originalResourceId: string;
    originalStartDate: Date;
    daysDiff: number;
  } | null>(null);
  const [isMovingBooking, setIsMovingBooking] = useState(false);

  // Resize state
  const [resizingBooking, setResizingBooking] = useState<string | null>(null);
  const [resizeStartX, setResizeStartX] = useState<number>(0);
  const [resizeOriginalEnd, setResizeOriginalEnd] = useState<Date | null>(null);
  const [resizePreviewDays, setResizePreviewDays] = useState<number>(0);
  const [showResizeConfirmation, setShowResizeConfirmation] = useState(false);
  const [resizeTarget, setResizeTarget] = useState<{
    bookingId: string;
    originalEndDate: Date;
    newEndDate: Date;
    daysDiff: number;
  } | null>(null);
  const [isResizingBooking, setIsResizingBooking] = useState(false);

  // Context menu state
  const [contextMenu, setContextMenu] = useState<{
    bookingId: string;
    x: number;
    y: number;
  } | null>(null);
  const [showCancelConfirmation, setShowCancelConfirmation] = useState(false);
  const [cancellingBookingId, setCancellingBookingId] = useState<string | null>(null);
  const [isCancellingBooking, setIsCancellingBooking] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Resource context menu state
  const [resourceContextMenu, setResourceContextMenu] = useState<{
    resourceId: string;
    resourceName: string;
    x: number;
    y: number;
  } | null>(null);

  // Maintenance issue modal state
  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
  const [maintenanceResource, setMaintenanceResource] = useState<{
    resourceId: string;
    resourceName: string;
  } | null>(null);
  const [maintenanceForm, setMaintenanceForm] = useState({
    title: '',
    description: '',
    priority: 'medium' as 'low' | 'medium' | 'high' | 'urgent',
  });
  const [isSubmittingMaintenance, setIsSubmittingMaintenance] = useState(false);

  // Block error toast state
  const [blockError, setBlockError] = useState<{
    show: boolean;
    resourceName: string;
    blockType: string;
    blockReason: string;
  } | null>(null);

  // Keyboard navigation state
  const [focusedCell, setFocusedCell] = useState<{
    resourceIndex: number;
    dayIndex: number;
  } | null>(null);
  const [isCalendarFocused, setIsCalendarFocused] = useState(false);
  const calendarGridRef = useRef<HTMLDivElement>(null);

  // Update URL when view mode changes
  const setViewMode = (mode: 'month' | 'week' | 'day' | 'timeline' | 'map') => {
    setViewModeState(mode);
    const params = new URLSearchParams(searchParams.toString());
    params.set('view', mode);
    router.push(`/admin/calendar?${params.toString()}`, { scroll: false });
  };

  // Map view handlers
  const handleMapZoomIn = () => {
    setMapZoom((prev) => Math.min(prev * 1.2, 3));
  };

  const handleMapZoomOut = () => {
    setMapZoom((prev) => Math.max(prev / 1.2, 0.5));
  };

  const handleMapResetZoom = () => {
    setMapZoom(1);
    setMapPosition({ x: 0, y: 0 });
  };

  const handleMapMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0) { // Left mouse button
      setIsDraggingMap(true);
      setDragStart({ x: e.clientX - mapPosition.x, y: e.clientY - mapPosition.y });
    }
  };

  const handleMapMouseMove = (e: React.MouseEvent) => {
    if (isDraggingMap) {
      setMapPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMapMouseUp = () => {
    setIsDraggingMap(false);
  };

  const handleMapTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1 && e.touches[0]) {
      setIsDraggingMap(true);
      setDragStart({
        x: e.touches[0].clientX - mapPosition.x,
        y: e.touches[0].clientY - mapPosition.y
      });
    }
  };

  const handleMapTouchMove = (e: React.TouchEvent) => {
    if (isDraggingMap && e.touches.length === 1 && e.touches[0]) {
      setMapPosition({
        x: e.touches[0].clientX - dragStart.x,
        y: e.touches[0].clientY - dragStart.y,
      });
    }
  };

  const handleMapTouchEnd = () => {
    setIsDraggingMap(false);
  };

  // Get resource availability status for map view
  const getResourceAvailability = (resourceId: string) => {
    const today = new Date();
    const resourceBookings = bookings.filter(
      (b) => b.resourceId === resourceId &&
        new Date(b.startDate) <= today &&
        new Date(b.endDate) >= today &&
        !['cancelled', 'completed'].includes(b.status)
    );
    const resourceBlocks = orgBlocks.filter(
      (bl) => bl.resourceId === resourceId &&
        new Date(bl.startDate) <= today &&
        new Date(bl.endDate) >= today
    );

    if (resourceBlocks.length > 0) return 'blocked';
    if (resourceBookings.length > 0) return 'occupied';
    return 'available';
  };

  // Calculate days for week view (7 days starting from Sunday of current week)
  const daysInWeek = useMemo(() => {
    const startOfWeek = new Date(currentDate);
    const dayOfWeek = startOfWeek.getDay();
    startOfWeek.setDate(startOfWeek.getDate() - dayOfWeek);

    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(day.getDate() + i);
      days.push(day);
    }
    return days;
  }, [currentDate]);

  // Calculate days in month
  const daysInMonth = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days: Date[] = [];

    for (let d = new Date(firstDay); d <= lastDay; d.setDate(d.getDate() + 1)) {
      days.push(new Date(d));
    }

    return days;
  }, [currentDate]);

  // Filter resources by type
  const filteredResources = useMemo(() => {
    return orgResources.filter((resource) => {
      if (selectedResourceType !== 'all' && resource.typeId !== selectedResourceType) {
        return false;
      }
      return true;
    });
  }, [selectedResourceType]);

  // Resource markers for map view (with availability)
  const resourceMarkers = useMemo(() => {
    const markers = [
      { resourceId: '1', x: 25, y: 30, label: 'Site A1' },
      { resourceId: '2', x: 35, y: 30, label: 'Site A2' },
      { resourceId: '3', x: 45, y: 30, label: 'Site A3' },
      { resourceId: '4', x: 25, y: 50, label: 'RV Site 1' },
      { resourceId: '5', x: 35, y: 50, label: 'RV Site 2' },
      { resourceId: '6', x: 55, y: 65, label: 'Lakeside Cabin' },
      { resourceId: '7', x: 70, y: 45, label: 'Mountain View Cabin' },
    ];

    return markers.map((marker) => {
      const resource = filteredResources.find((r) => r.id === marker.resourceId);
      const availability = getResourceAvailability(marker.resourceId);
      return {
        ...marker,
        resourceName: resource?.name || marker.label,
        resourceType: resource?.typeName || 'Unknown',
        availability,
      };
    });
  }, [filteredResources, bookings, orgBlocks]);

  // Filter bookings by search query
  const filteredBookings = useMemo(() => {
    if (!searchQuery) return bookings;
    const query = searchQuery.toLowerCase();
    return bookings.filter(
      (booking) =>
        booking.guestName.toLowerCase().includes(query) ||
        booking.confirmationNumber.toLowerCase().includes(query)
    );
  }, [searchQuery, bookings]);

  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  // Get display title based on view mode
  const getDisplayTitle = () => {
    if (viewMode === 'month') {
      return monthName;
    } else if (viewMode === 'week') {
      const startOfWeek = daysInWeek[0];
      const endOfWeek = daysInWeek[6];
      if (!startOfWeek || !endOfWeek) return '';
      const startStr = startOfWeek.toLocaleDateString('default', { month: 'short', day: 'numeric' });
      const endStr = endOfWeek.toLocaleDateString('default', { month: 'short', day: 'numeric', year: 'numeric' });
      return `${startStr} - ${endStr}`;
    } else {
      return currentDate.toLocaleDateString('default', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    }
  };

  const goToPrevious = () => {
    if (viewMode === 'month') {
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    } else if (viewMode === 'week') {
      const newDate = new Date(currentDate);
      newDate.setDate(newDate.getDate() - 7);
      setCurrentDate(newDate);
    } else {
      const newDate = new Date(currentDate);
      newDate.setDate(newDate.getDate() - 1);
      setCurrentDate(newDate);
    }
  };

  const goToNext = () => {
    if (viewMode === 'month') {
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    } else if (viewMode === 'week') {
      const newDate = new Date(currentDate);
      newDate.setDate(newDate.getDate() + 7);
      setCurrentDate(newDate);
    } else {
      const newDate = new Date(currentDate);
      newDate.setDate(newDate.getDate() + 1);
      setCurrentDate(newDate);
    }
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  // Handle booking click to show detail panel
  const handleBookingClick = (bookingId: string) => {
    setSelectedBooking(bookingId);
    setShowDetailPanel(true);
  };

  // Get selected booking details
  const selectedBookingData = useMemo(() => {
    if (!selectedBooking) return null;
    return bookings.find(b => b.id === selectedBooking);
  }, [selectedBooking, bookings]);

  // Get resource for selected booking
  const selectedBookingResource = useMemo(() => {
    if (!selectedBookingData) return null;
    return orgResources.find(r => r.id === selectedBookingData.resourceId);
  }, [selectedBookingData]);

  // Handle clicking an empty cell to create a booking
  const handleCellClick = (resourceId: string, date: Date) => {
    // Check if there's already a booking for this resource on this date
    const hasBooking = bookings.some(booking => {
      return (
        booking.resourceId === resourceId &&
        booking.startDate <= date &&
        booking.endDate >= date
      );
    });

    // Check if there's a block
    const blockingBlock = orgBlocks.find(block => {
      return (
        block.resourceId === resourceId &&
        block.startDate <= date &&
        block.endDate >= date
      );
    });

    if (blockingBlock) {
      // Show error message explaining the block
      const resource = orgResources.find(r => r.id === resourceId);
      setBlockError({
        show: true,
        resourceName: resource?.name || 'Unknown Resource',
        blockType: blockingBlock.type,
        blockReason: blockingBlock.reason,
      });
      // Auto-hide after 5 seconds
      setTimeout(() => setBlockError(null), 5000);
      return;
    }

    if (!hasBooking) {
      setCreateBookingData({ resourceId, startDate: date });
      // Set default end date to next day
      const nextDay = new Date(date);
      nextDay.setDate(nextDay.getDate() + 1);
      const endDateStr = nextDay.toISOString().split('T')[0] ?? '';
      setNewBookingForm(prev => ({
        ...prev,
        endDate: endDateStr,
      }));
      setShowCreateModal(true);
      setBookingCreatedSuccess(false);
      setNewlyCreatedBookingId(null);
    }
  };

  // Generate confirmation number
  const generateConfirmationNumber = () => {
    const year = new Date().getFullYear();
    const num = String(bookings.length + 1).padStart(3, '0');
    return `BK-${year}-${num}`;
  };

  // Handle form submission to create booking
  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createBookingData) return;

    setIsCreatingBooking(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800));

    // Resource lookup used for validation (currently mock data)
    orgResources.find(r => r.id === createBookingData.resourceId);
    const newBooking = {
      id: `b${Date.now()}`,
      resourceId: createBookingData.resourceId,
      guestName: `${newBookingForm.guestFirstName} ${newBookingForm.guestLastName}`.trim(),
      startDate: createBookingData.startDate,
      endDate: new Date(newBookingForm.endDate),
      status: 'confirmed' as const,
      confirmationNumber: generateConfirmationNumber(),
      groupId: undefined,
      isGroupBooking: undefined,
    };

    setBookings(prev => [...prev, newBooking]);
    setNewlyCreatedBookingId(newBooking.id);
    setIsCreatingBooking(false);
    setBookingCreatedSuccess(true);

    // Reset form after short delay to show success
    setTimeout(() => {
      setShowCreateModal(false);
      setCreateBookingData(null);
      setNewBookingForm({
        guestFirstName: '',
        guestLastName: '',
        guestEmail: '',
        guestPhone: '',
        endDate: '',
        adults: 1,
        children: 0,
      });
      setBookingCreatedSuccess(false);
    }, 2000);
  };

  // Get resource for create modal
  const createModalResource = useMemo(() => {
    if (!createBookingData) return null;
    return orgResources.find(r => r.id === createBookingData.resourceId);
  }, [createBookingData]);

  // Get current days array based on view mode
  const currentDays = useMemo(() => {
    if (viewMode === 'month') return daysInMonth;
    if (viewMode === 'week') return daysInWeek;
    return [currentDate]; // day view
  }, [viewMode, daysInMonth, daysInWeek, currentDate]);

  // Handle keyboard navigation in calendar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Escape key handling
      if (e.key === 'Escape') {
        // Close detail panel and return focus to calendar
        if (showDetailPanel) {
          setShowDetailPanel(false);
          setSelectedBooking(null);
          setIsCalendarFocused(true);
          calendarGridRef.current?.focus();
          return;
        }
        // Close create modal and return focus to calendar
        if (showCreateModal) {
          setShowCreateModal(false);
          setCreateBookingData(null);
          setIsCalendarFocused(true);
          calendarGridRef.current?.focus();
          return;
        }
        if (draggedBooking) {
          setDraggedBooking(null);
          setDragOverCell(null);
        }
        if (showMoveConfirmation) {
          setShowMoveConfirmation(false);
          setMoveTarget(null);
        }
        if (resizingBooking) {
          setResizingBooking(null);
          setResizeOriginalEnd(null);
          setResizePreviewDays(0);
        }
        if (showResizeConfirmation) {
          setShowResizeConfirmation(false);
          setResizeTarget(null);
        }
        return;
      }

      // Only handle keyboard navigation when calendar is focused
      if (!isCalendarFocused) return;

      const totalResources = filteredResources.length;
      const totalDays = currentDays.length;

      // Initialize focus if not set
      if (!focusedCell && (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ')) {
        setFocusedCell({ resourceIndex: 0, dayIndex: 0 });
        e.preventDefault();
        return;
      }

      if (!focusedCell) return;

      const { resourceIndex, dayIndex } = focusedCell;

      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault();
          if (resourceIndex > 0) {
            setFocusedCell({ resourceIndex: resourceIndex - 1, dayIndex });
          }
          break;
        case 'ArrowDown':
          e.preventDefault();
          if (resourceIndex < totalResources - 1) {
            setFocusedCell({ resourceIndex: resourceIndex + 1, dayIndex });
          }
          break;
        case 'ArrowLeft':
          e.preventDefault();
          if (dayIndex > 0) {
            setFocusedCell({ resourceIndex, dayIndex: dayIndex - 1 });
          }
          break;
        case 'ArrowRight':
          e.preventDefault();
          if (dayIndex < totalDays - 1) {
            setFocusedCell({ resourceIndex, dayIndex: dayIndex + 1 });
          }
          break;
        case 'Enter':
        case ' ':
          e.preventDefault();
          // Check if there's a booking on this cell
          const focusedResource = filteredResources[resourceIndex];
          const focusedDay = currentDays[dayIndex];
          if (focusedResource && focusedDay) {
            const bookingOnCell = filteredBookings.find(booking => {
              return (
                booking.resourceId === focusedResource.id &&
                booking.startDate <= focusedDay &&
                booking.endDate >= focusedDay
              );
            });

            if (bookingOnCell) {
              // Open booking detail panel
              handleBookingClick(bookingOnCell.id);
            } else {
              // Create new booking
              handleCellClick(focusedResource.id, focusedDay);
            }
          }
          break;
        case 'Tab':
          // Let Tab key work normally to exit calendar focus
          setIsCalendarFocused(false);
          setFocusedCell(null);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    draggedBooking,
    showMoveConfirmation,
    resizingBooking,
    showResizeConfirmation,
    isCalendarFocused,
    focusedCell,
    filteredResources,
    currentDays,
    filteredBookings,
    showDetailPanel,
    showCreateModal,
  ]);

  // Drag start handler
  const handleDragStart = useCallback((e: React.DragEvent, bookingId: string) => {
    e.stopPropagation();
    setDraggedBooking(bookingId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', bookingId);
    // Add custom drag image class
    const target = e.target as HTMLElement;
    target.classList.add('opacity-50');
  }, []);

  // Drag end handler
  const handleDragEnd = useCallback((e: React.DragEvent) => {
    const target = e.target as HTMLElement;
    target.classList.remove('opacity-50');
    setDraggedBooking(null);
    setDragOverCell(null);
  }, []);

  // Drag over handler for cells
  const handleDragOver = useCallback((e: React.DragEvent, resourceId: string, date: Date) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
    setDragOverCell({ resourceId, date });
  }, []);

  // Drag leave handler
  const handleDragLeave = useCallback(() => {
    setDragOverCell(null);
  }, []);

  // Drop handler
  const handleDrop = useCallback((e: React.DragEvent, targetResourceId: string, targetDate: Date) => {
    e.preventDefault();
    e.stopPropagation();

    const bookingId = e.dataTransfer.getData('text/plain');
    if (!bookingId) return;

    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) return;

    // Calculate days difference for the move
    const daysDiff = Math.floor(
      (targetDate.getTime() - booking.startDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    // Check if it's actually a move (different resource or different date)
    if (targetResourceId === booking.resourceId && daysDiff === 0) {
      setDraggedBooking(null);
      setDragOverCell(null);
      return;
    }

    // Check for conflicts (other bookings or blocks on the target)
    const bookingDuration = Math.ceil(
      (booking.endDate.getTime() - booking.startDate.getTime()) / (1000 * 60 * 60 * 24)
    );
    const newEndDate = new Date(targetDate);
    newEndDate.setDate(newEndDate.getDate() + bookingDuration);

    const hasConflict = bookings.some(b => {
      if (b.id === bookingId) return false;
      if (b.resourceId !== targetResourceId) return false;
      // Check date overlap
      return targetDate < b.endDate && newEndDate > b.startDate;
    });

    const hasBlockConflict = orgBlocks.some(block => {
      if (block.resourceId !== targetResourceId) return false;
      return targetDate < block.endDate && newEndDate > block.startDate;
    });

    if (hasConflict || hasBlockConflict) {
      // Show conflict warning instead of confirmation
      alert('Cannot move booking: conflict with existing booking or block');
      setDraggedBooking(null);
      setDragOverCell(null);
      return;
    }

    // Show confirmation dialog
    setMoveTarget({
      bookingId,
      targetResourceId,
      targetDate,
      originalResourceId: booking.resourceId,
      originalStartDate: booking.startDate,
      daysDiff,
    });
    setShowMoveConfirmation(true);
    setDraggedBooking(null);
    setDragOverCell(null);
  }, [bookings]);

  // Confirm move handler
  const handleConfirmMove = async () => {
    if (!moveTarget) return;

    setIsMovingBooking(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));

    setBookings(prev => prev.map(booking => {
      if (booking.id !== moveTarget.bookingId) return booking;

      const bookingDuration = Math.ceil(
        (booking.endDate.getTime() - booking.startDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      const newEndDate = new Date(moveTarget.targetDate);
      newEndDate.setDate(newEndDate.getDate() + bookingDuration);

      return {
        ...booking,
        resourceId: moveTarget.targetResourceId,
        startDate: moveTarget.targetDate,
        endDate: newEndDate,
      };
    }));

    setIsMovingBooking(false);
    setShowMoveConfirmation(false);
    setMoveTarget(null);
  };

  // Cancel move handler
  const handleCancelMove = () => {
    setShowMoveConfirmation(false);
    setMoveTarget(null);
  };

  // Resize handlers
  const handleResizeStart = useCallback((e: React.MouseEvent, bookingId: string) => {
    e.preventDefault();
    e.stopPropagation();

    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) return;

    setResizingBooking(bookingId);
    setResizeStartX(e.clientX);
    setResizeOriginalEnd(booking.endDate);
    setResizePreviewDays(0);
  }, [bookings]);

  // Handle mouse move during resize
  useEffect(() => {
    if (!resizingBooking) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - resizeStartX;
      // Approximate 40px per day in the calendar (based on minWidth)
      const daysDelta = Math.round(deltaX / 40);
      setResizePreviewDays(daysDelta);
    };

    const handleMouseUp = () => {
      if (resizingBooking && resizeOriginalEnd && resizePreviewDays !== 0) {
        const booking = bookings.find(b => b.id === resizingBooking);
        if (booking) {
          const newEndDate = new Date(resizeOriginalEnd);
          newEndDate.setDate(newEndDate.getDate() + resizePreviewDays);

          // Validate: new end date must be after start date
          if (newEndDate <= booking.startDate) {
            alert('End date must be after start date');
            setResizingBooking(null);
            setResizeOriginalEnd(null);
            setResizePreviewDays(0);
            return;
          }

          // Check for conflicts with other bookings
          const hasConflict = bookings.some(b => {
            if (b.id === resizingBooking) return false;
            if (b.resourceId !== booking.resourceId) return false;
            // Check if extended portion overlaps with another booking
            return resizePreviewDays > 0 &&
              resizeOriginalEnd < b.endDate &&
              newEndDate > b.startDate;
          });

          // Check for conflicts with blocks
          const hasBlockConflict = orgBlocks.some(block => {
            if (block.resourceId !== booking.resourceId) return false;
            return resizePreviewDays > 0 &&
              resizeOriginalEnd < block.endDate &&
              newEndDate > block.startDate;
          });

          if (hasConflict || hasBlockConflict) {
            alert('Cannot extend booking: conflict with existing booking or block');
            setResizingBooking(null);
            setResizeOriginalEnd(null);
            setResizePreviewDays(0);
            return;
          }

          // Show confirmation dialog
          setResizeTarget({
            bookingId: resizingBooking,
            originalEndDate: resizeOriginalEnd,
            newEndDate,
            daysDiff: resizePreviewDays,
          });
          setShowResizeConfirmation(true);
        }
      }

      setResizingBooking(null);
      setResizeOriginalEnd(null);
      setResizePreviewDays(0);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [resizingBooking, resizeStartX, resizeOriginalEnd, resizePreviewDays, bookings]);

  // Confirm resize handler
  const handleConfirmResize = async () => {
    if (!resizeTarget) return;

    setIsResizingBooking(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));

    setBookings(prev => prev.map(booking => {
      if (booking.id !== resizeTarget.bookingId) return booking;
      return {
        ...booking,
        endDate: resizeTarget.newEndDate,
      };
    }));

    setIsResizingBooking(false);
    setShowResizeConfirmation(false);
    setResizeTarget(null);
  };

  // Cancel resize handler
  const handleCancelResize = () => {
    setShowResizeConfirmation(false);
    setResizeTarget(null);
  };

  // Get resize target booking details
  const resizeBookingData = useMemo(() => {
    if (!resizeTarget) return null;
    return bookings.find(b => b.id === resizeTarget.bookingId);
  }, [resizeTarget, bookings]);

  const resizeBookingResource = useMemo(() => {
    if (!resizeBookingData) return null;
    return orgResources.find(r => r.id === resizeBookingData.resourceId);
  }, [resizeBookingData]);

  // Context menu handlers
  const handleContextMenu = useCallback((e: React.MouseEvent, bookingId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({
      bookingId,
      x: e.clientX,
      y: e.clientY,
    });
  }, []);

  // Close context menu on click outside
  useEffect(() => {
    if (!contextMenu) return;

    const handleClick = () => setContextMenu(null);
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setContextMenu(null);
    };

    window.addEventListener('click', handleClick);
    window.addEventListener('keydown', handleEscape);
    return () => {
      window.removeEventListener('click', handleClick);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [contextMenu]);

  // Context menu actions
  const handleViewDetails = useCallback(() => {
    if (!contextMenu) return;
    setSelectedBooking(contextMenu.bookingId);
    setContextMenu(null);
  }, [contextMenu]);

  const handleEditBooking = useCallback(() => {
    if (!contextMenu) return;
    // Navigate to edit page
    router.push(`/admin/bookings/${contextMenu.bookingId}/edit`);
    setContextMenu(null);
  }, [contextMenu, router]);

  const handleCopyLink = useCallback(async () => {
    if (!contextMenu) return;
    const booking = bookings.find(b => b.id === contextMenu.bookingId);
    if (!booking) return;

    const link = `${window.location.origin}/admin/bookings/${booking.id}`;
    await navigator.clipboard.writeText(link);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
    setContextMenu(null);
  }, [contextMenu, bookings]);

  const handleInitiateCancel = useCallback(() => {
    if (!contextMenu) return;
    setCancellingBookingId(contextMenu.bookingId);
    setShowCancelConfirmation(true);
    setContextMenu(null);
  }, [contextMenu]);

  const handleConfirmCancel = async () => {
    if (!cancellingBookingId) return;

    setIsCancellingBooking(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));

    setBookings(prev => prev.map(booking => {
      if (booking.id !== cancellingBookingId) return booking;
      return {
        ...booking,
        status: 'cancelled' as const,
      };
    }));

    setIsCancellingBooking(false);
    setShowCancelConfirmation(false);
    setCancellingBookingId(null);
  };

  const handleCancelCancelFlow = () => {
    setShowCancelConfirmation(false);
    setCancellingBookingId(null);
  };

  const handleChangeStatus = useCallback((newStatus: string) => {
    if (!contextMenu) return;

    setBookings(prev => prev.map(booking => {
      if (booking.id !== contextMenu.bookingId) return booking;
      return {
        ...booking,
        status: newStatus as 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled',
      };
    }));

    setContextMenu(null);
  }, [contextMenu]);

  // Get booking data for context menu
  const contextMenuBooking = useMemo(() => {
    if (!contextMenu) return null;
    return bookings.find(b => b.id === contextMenu.bookingId);
  }, [contextMenu, bookings]);

  const contextMenuResource = useMemo(() => {
    if (!contextMenuBooking) return null;
    return orgResources.find(r => r.id === contextMenuBooking.resourceId);
  }, [contextMenuBooking]);

  // Resource context menu handlers
  const handleResourceContextMenu = useCallback((e: React.MouseEvent, resourceId: string, resourceName: string) => {
    e.preventDefault();
    e.stopPropagation();
    setResourceContextMenu({
      resourceId,
      resourceName,
      x: e.clientX,
      y: e.clientY,
    });
  }, []);

  // Close resource context menu on click outside
  useEffect(() => {
    if (!resourceContextMenu) return;

    const handleClick = () => setResourceContextMenu(null);
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setResourceContextMenu(null);
    };

    window.addEventListener('click', handleClick);
    window.addEventListener('keydown', handleEscape);
    return () => {
      window.removeEventListener('click', handleClick);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [resourceContextMenu]);

  // Handle report maintenance issue
  const handleReportMaintenanceIssue = useCallback(() => {
    if (!resourceContextMenu) return;
    // Store resource info before closing context menu
    setMaintenanceResource({
      resourceId: resourceContextMenu.resourceId,
      resourceName: resourceContextMenu.resourceName,
    });
    setShowMaintenanceModal(true);
    setResourceContextMenu(null);
  }, [resourceContextMenu]);

  // Submit maintenance ticket
  const handleSubmitMaintenance = useCallback(async () => {
    if (!maintenanceResource) return;
    if (!maintenanceForm.title) return;

    setIsSubmittingMaintenance(true);

    // Get existing tickets or create empty array
    const existingTickets = localStorage.getItem('oms-maintenance-tickets');
    const tickets = existingTickets ? JSON.parse(existingTickets) : [];

    // Create new ticket
    const newTicket = {
      id: `ticket-${Date.now()}`,
      resourceId: maintenanceResource.resourceId,
      resourceName: maintenanceResource.resourceName,
      title: maintenanceForm.title,
      description: maintenanceForm.description,
      priority: maintenanceForm.priority,
      status: 'open',
      assignedTo: null,
      assignedToName: null,
      reportedBy: 'Admin User',
      reportedAt: new Date().toISOString(),
      resolvedAt: null,
      photos: [],
      notes: [],
      hasBlock: maintenanceForm.priority === 'urgent', // Auto-create block for urgent tickets
    };

    // Add to tickets
    tickets.unshift(newTicket);
    localStorage.setItem('oms-maintenance-tickets', JSON.stringify(tickets));

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));

    setIsSubmittingMaintenance(false);
    setShowMaintenanceModal(false);
    setMaintenanceResource(null);
    setMaintenanceForm({
      title: '',
      description: '',
      priority: 'medium',
    });

    // Navigate to maintenance page
    router.push('/admin/maintenance');
  }, [maintenanceResource, maintenanceForm, router]);

  // Get booking data for cancel confirmation
  const cancellingBookingData = useMemo(() => {
    if (!cancellingBookingId) return null;
    return bookings.find(b => b.id === cancellingBookingId);
  }, [cancellingBookingId, bookings]);

  const cancellingBookingResource = useMemo(() => {
    if (!cancellingBookingData) return null;
    return orgResources.find(r => r.id === cancellingBookingData.resourceId);
  }, [cancellingBookingData]);

  // Get move target resource and booking details
  const moveTargetResource = useMemo(() => {
    if (!moveTarget) return null;
    return orgResources.find(r => r.id === moveTarget.targetResourceId);
  }, [moveTarget]);

  const moveSourceResource = useMemo(() => {
    if (!moveTarget) return null;
    return orgResources.find(r => r.id === moveTarget.originalResourceId);
  }, [moveTarget]);

  const moveBookingData = useMemo(() => {
    if (!moveTarget) return null;
    return bookings.find(b => b.id === moveTarget.bookingId);
  }, [moveTarget, bookings]);

  // Calculate booking position and width
  const getBookingStyle = (booking: (typeof bookings)[number], days: Date[]) => {
    const monthStart = days[0];
    const monthEnd = days[days.length - 1];

    if (!monthStart || !monthEnd) return null;

    // Clamp booking dates to month boundaries
    const effectiveStart = new Date(Math.max(booking.startDate.getTime(), monthStart.getTime()));
    const effectiveEnd = new Date(Math.min(booking.endDate.getTime(), monthEnd.getTime()));

    // Check if booking is visible in this month
    if (effectiveStart > monthEnd || effectiveEnd < monthStart) {
      return null;
    }

    // Calculate start column (1-indexed for grid)
    const startCol = Math.floor(
      (effectiveStart.getTime() - monthStart.getTime()) / (1000 * 60 * 60 * 24)
    ) + 1;

    // Calculate span (number of days)
    const span = Math.floor(
      (effectiveEnd.getTime() - effectiveStart.getTime()) / (1000 * 60 * 60 * 24)
    ) + 1;

    return {
      gridColumnStart: startCol,
      gridColumnEnd: `span ${span}`,
    };
  };

  // Calculate block position and width
  const getBlockStyle = (block: typeof orgBlocks[0], days: Date[]) => {
    const monthStart = days[0];
    const monthEnd = days[days.length - 1];

    if (!monthStart || !monthEnd) return null;

    const effectiveStart = new Date(Math.max(block.startDate.getTime(), monthStart.getTime()));
    const effectiveEnd = new Date(Math.min(block.endDate.getTime(), monthEnd.getTime()));

    if (effectiveStart > monthEnd || effectiveEnd < monthStart) {
      return null;
    }

    const startCol = Math.floor(
      (effectiveStart.getTime() - monthStart.getTime()) / (1000 * 60 * 60 * 24)
    ) + 1;

    const span = Math.floor(
      (effectiveEnd.getTime() - effectiveStart.getTime()) / (1000 * 60 * 60 * 24)
    ) + 1;

    return {
      gridColumnStart: startCol,
      gridColumnEnd: `span ${span}`,
    };
  };

  return (
    <div className="h-full">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Calendar</h1>
          <div className="flex items-center gap-3">
            <p className="text-sm text-gray-500">View and manage bookings across all resources</p>
            <span className="inline-flex items-center gap-1 rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600" title={`All times displayed in ${timezoneInfo.name}`}>
              <Clock className="h-3 w-3" />
              {timezoneInfo.abbr}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0a3d2e]">
            <Plus className="h-4 w-4" />
            New Booking
          </button>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="mb-4 flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Navigation */}
        <div className="flex items-center gap-2">
          <button
            onClick={goToPrevious}
            className="rounded-lg border border-gray-200 p-2 hover:bg-gray-50"
            aria-label={`Previous ${viewMode}`}
          >
            <ChevronLeft className="h-5 w-5 text-gray-600" />
          </button>

          <button
            onClick={goToToday}
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Today
          </button>

          <button
            onClick={goToNext}
            className="rounded-lg border border-gray-200 p-2 hover:bg-gray-50"
            aria-label={`Next ${viewMode}`}
          >
            <ChevronRight className="h-5 w-5 text-gray-600" />
          </button>

          <h2 className="ml-4 text-lg font-semibold text-gray-900">{getDisplayTitle()}</h2>
        </div>

        {/* Center: View Mode Toggle */}
        <div className="flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 p-1">
          <button
            onClick={() => setViewMode('month')}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              viewMode === 'month'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span className="hidden sm:inline">Month</span>
            <LayoutGrid className="h-4 w-4 sm:hidden" />
          </button>
          <button
            onClick={() => setViewMode('week')}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              viewMode === 'week'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span className="hidden sm:inline">Week</span>
            <CalendarIcon className="h-4 w-4 sm:hidden" />
          </button>
          <button
            onClick={() => setViewMode('day')}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              viewMode === 'day'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span className="hidden sm:inline">Day</span>
            <List className="h-4 w-4 sm:hidden" />
          </button>
          <button
            onClick={() => setViewMode('timeline')}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              viewMode === 'timeline'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span className="hidden sm:inline">Timeline</span>
            <GanttChart className="h-4 w-4 sm:hidden" />
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              viewMode === 'map'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span className="hidden sm:inline">Map</span>
            <Map className="h-4 w-4 sm:hidden" />
          </button>
        </div>

        {/* Right: Filters and Search */}
        <div className="flex items-center gap-2">
          {/* Resource Type Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <select
              value={selectedResourceType}
              onChange={(e) => setSelectedResourceType(e.target.value)}
              className="appearance-none rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-8 text-sm text-gray-700 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
            >
              {orgResourceTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search bookings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="rounded-lg border border-gray-200 py-2 pl-9 pr-4 text-sm placeholder:text-gray-400 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
              style={{ width: '200px' }}
            />
          </div>
        </div>
      </div>

      {/* Calendar Grid - Month View */}
      {viewMode === 'month' && (
        <div
          ref={calendarGridRef}
          tabIndex={0}
          role="grid"
          aria-label="Calendar grid for booking management"
          className={`overflow-hidden rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${isCalendarFocused ? 'ring-2 ring-[#06251c] ring-offset-2' : ''}`}
          onFocus={() => {
            setIsCalendarFocused(true);
            if (!focusedCell) {
              setFocusedCell({ resourceIndex: 0, dayIndex: 0 });
            }
          }}
          onBlur={(e) => {
            // Only lose focus if clicking outside the calendar
            if (!e.currentTarget.contains(e.relatedTarget as Node)) {
              setIsCalendarFocused(false);
              setFocusedCell(null);
            }
          }}
        >
          {/* Scrollable container */}
          <div className="overflow-x-auto">
            <div style={{ minWidth: `${daysInMonth.length * 40 + 150}px` }}>
              {/* Header Row - Dates */}
              <div
                className="grid border-b border-gray-200 bg-gray-50"
                style={{
                  gridTemplateColumns: `150px repeat(${daysInMonth.length}, minmax(40px, 1fr))`,
                }}
              >
                {/* Resource column header */}
                <div className="sticky left-0 z-10 border-r border-gray-200 bg-gray-50 px-3 py-2">
                  <span className="text-xs font-medium uppercase tracking-wide text-gray-500">
                    Resources
                  </span>
                </div>

                {/* Date headers */}
                {daysInMonth.map((day, index) => {
                  const dayOfWeek = day.toLocaleDateString('en-US', { weekday: 'short' });
                  const dayNum = day.getDate();
                  const today = isToday(day);
                  const season = getSeasonForDate(day);

                  return (
                    <div
                      key={index}
                      className={`border-r border-gray-100 px-1 py-2 text-center relative ${
                        today ? 'bg-[#06251c]/5' : ''
                      }`}
                      title={season ? `${season.name} (${season.priceMultiplier}x)` : undefined}
                    >
                      {/* Season indicator bar at top */}
                      {season && (
                        <div
                          className="absolute top-0 left-0 right-0 h-1"
                          style={{ backgroundColor: season.color }}
                        />
                      )}
                      <div className="text-xs text-gray-500 mt-1">{dayOfWeek}</div>
                      <div
                        className={`text-sm font-medium ${
                          today
                            ? 'flex h-6 w-6 mx-auto items-center justify-center rounded-full bg-[#06251c] text-white'
                            : 'text-gray-900'
                        }`}
                      >
                        {dayNum}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Resource Rows */}
              {filteredResources.map((resource, resourceIndex) => {
                const resourceBookings = filteredBookings.filter(
                  (b) => b.resourceId === resource.id
                );
                const resourceBlocks = orgBlocks.filter((b) => b.resourceId === resource.id);

                return (
                  <div
                    key={resource.id}
                    className="grid border-b border-gray-100"
                    style={{
                      gridTemplateColumns: `150px repeat(${daysInMonth.length}, minmax(40px, 1fr))`,
                    }}
                    role="row"
                  >
                    {/* Resource name cell */}
                    <div
                      className="sticky left-0 z-10 flex items-center gap-2 border-r border-gray-200 bg-white px-3 py-3 cursor-context-menu hover:bg-gray-50 dark:bg-gray-800 dark:hover:bg-gray-700"
                      role="rowheader"
                      onContextMenu={(e) => handleResourceContextMenu(e, resource.id, resource.name)}
                      title="Right-click for options"
                    >
                      <div
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: resource.color }}
                      />
                      <div>
                        <div className="text-sm font-medium text-gray-900 dark:text-white">{resource.name}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{resource.typeName}</div>
                      </div>
                    </div>

                    {/* Calendar cells - relative container for bookings */}
                    <div
                      className="relative col-span-full col-start-2 grid"
                      style={{
                        gridTemplateColumns: `repeat(${daysInMonth.length}, minmax(40px, 1fr))`,
                      }}
                    >
                      {/* Day cells */}
                      {daysInMonth.map((day, dayIndex) => {
                        const isDragOver = dragOverCell?.resourceId === resource.id &&
                          dragOverCell?.date.getTime() === day.getTime();
                        const isFocused = isCalendarFocused &&
                          focusedCell?.resourceIndex === resourceIndex &&
                          focusedCell?.dayIndex === dayIndex;
                        return (
                          <div
                            key={dayIndex}
                            role="gridcell"
                            aria-label={`${resource.name}, ${day.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`}
                            className={`h-16 border-r border-gray-100 ${
                              isToday(day) ? 'bg-[#06251c]/5' : ''
                            } ${isDragOver ? 'bg-blue-100 ring-2 ring-blue-400 ring-inset' : ''} ${
                              isFocused ? 'bg-blue-50 ring-2 ring-[#06251c] ring-inset z-10' : 'hover:bg-gray-50'
                            } cursor-pointer transition-colors`}
                            onClick={() => handleCellClick(resource.id, day)}
                            onDragOver={(e) => handleDragOver(e, resource.id, day)}
                            onDragLeave={handleDragLeave}
                            onDrop={(e) => handleDrop(e, resource.id, day)}
                          />
                        );
                      })}

                      {/* Booking bars */}
                      <div
                        className="absolute inset-0 grid pointer-events-none"
                        style={{
                          gridTemplateColumns: `repeat(${daysInMonth.length}, minmax(40px, 1fr))`,
                        }}
                      >
                        {resourceBookings.map((booking) => {
                          const style = getBookingStyle(booking, daysInMonth);
                          if (!style) return null;

                          const colors = statusColors[booking.status] || statusColors['confirmed'] || { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-300' };
                          const isDragging = draggedBooking === booking.id;
                          const isResizing = resizingBooking === booking.id;

                          // Calculate preview style if this booking is being resized
                          let previewStyle = style;
                          if (isResizing && resizePreviewDays !== 0) {
                            const originalSpan = parseInt(String(style.gridColumnEnd).replace('span ', ''));
                            const newSpan = Math.max(1, originalSpan + resizePreviewDays);
                            previewStyle = {
                              ...style,
                              gridColumnEnd: `span ${newSpan}`,
                            };
                          }

                          return (
                            <div
                              key={booking.id}
                              draggable={!isResizing}
                              onDragStart={(e) => !isResizing && handleDragStart(e, booking.id)}
                              onDragEnd={handleDragEnd}
                              onContextMenu={(e) => handleContextMenu(e, booking.id)}
                              className={`group pointer-events-auto relative flex items-center m-1 rounded-md border px-2 py-1 text-xs font-medium cursor-grab truncate ${colors.bg} ${colors.text} ${colors.border} ${
                                selectedBooking === booking.id ? 'ring-2 ring-[#06251c]' : ''
                              } ${isDragging ? 'opacity-50 cursor-grabbing' : ''} ${isResizing ? 'ring-2 ring-blue-500 cursor-ew-resize' : ''} hover:shadow-md transition-shadow`}
                              style={previewStyle}
                              onClick={() => !isResizing && handleBookingClick(booking.id)}
                              title={`${booking.guestName} - ${booking.confirmationNumber}${booking.isGroupBooking ? ' (Group Booking)' : ''} (Right-click for options)`}
                            >
                              <Move className="h-3 w-3 mr-1 flex-shrink-0 opacity-50" />
                              {booking.isGroupBooking && (
                                <span title="Group Booking"><Link2 className="h-3 w-3 mr-1 flex-shrink-0 text-blue-600" /></span>
                              )}
                              <span className="truncate flex-1">{booking.guestName}</span>
                              {/* Resize handle on the right edge */}
                              <div
                                className="absolute right-0 top-0 bottom-0 w-3 flex items-center justify-center cursor-ew-resize opacity-0 group-hover:opacity-100 hover:!opacity-100 transition-opacity"
                                onMouseDown={(e) => handleResizeStart(e, booking.id)}
                                title="Drag to resize"
                              >
                                <GripVertical className="h-4 w-4 text-gray-500" />
                              </div>
                              {/* Resize preview indicator */}
                              {isResizing && resizePreviewDays !== 0 && (
                                <div className="absolute -top-6 right-0 rounded bg-blue-600 px-2 py-0.5 text-xs text-white whitespace-nowrap">
                                  {resizePreviewDays > 0 ? '+' : ''}{resizePreviewDays} day{Math.abs(resizePreviewDays) !== 1 ? 's' : ''}
                                </div>
                              )}
                            </div>
                          );
                        })}

                        {/* Block bars */}
                        {resourceBlocks.map((block) => {
                          const style = getBlockStyle(block, daysInMonth);
                          if (!style) return null;

                          return (
                            <div
                              key={block.id}
                              className="pointer-events-auto flex items-center m-1 rounded-md border border-dashed border-gray-400 bg-gray-200/50 px-2 py-1 text-xs font-medium text-gray-600 cursor-pointer truncate"
                              style={{
                                ...style,
                                backgroundImage:
                                  'repeating-linear-gradient(45deg, transparent, transparent 5px, rgba(0,0,0,0.05) 5px, rgba(0,0,0,0.05) 10px)',
                              }}
                              title={`${block.type}: ${block.reason}`}
                              onClick={() => {
                                setBlockError({
                                  show: true,
                                  resourceName: resource.name,
                                  blockType: block.type,
                                  blockReason: block.reason,
                                });
                                setTimeout(() => setBlockError(null), 5000);
                              }}
                            >
                              <span className="truncate">{block.type}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Calendar Grid - Week View */}
      {viewMode === 'week' && (
        <div
          ref={calendarGridRef}
          tabIndex={0}
          role="grid"
          aria-label="Calendar grid for booking management"
          className={`overflow-hidden rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${isCalendarFocused ? 'ring-2 ring-[#06251c] ring-offset-2' : ''}`}
          onFocus={() => {
            setIsCalendarFocused(true);
            if (!focusedCell) {
              setFocusedCell({ resourceIndex: 0, dayIndex: 0 });
            }
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) {
              setIsCalendarFocused(false);
              setFocusedCell(null);
            }
          }}
        >
          {/* Scrollable container */}
          <div className="overflow-x-auto">
            <div style={{ minWidth: `${7 * 120 + 150}px` }}>
              {/* Header Row - Days of the week */}
              <div
                className="grid border-b border-gray-200 bg-gray-50"
                style={{
                  gridTemplateColumns: `150px repeat(7, minmax(120px, 1fr))`,
                }}
              >
                {/* Resource column header */}
                <div className="sticky left-0 z-10 border-r border-gray-200 bg-gray-50 px-3 py-2">
                  <span className="text-xs font-medium uppercase tracking-wide text-gray-500">
                    Resources
                  </span>
                </div>

                {/* Date headers */}
                {daysInWeek.map((day, index) => {
                  const dayOfWeek = day.toLocaleDateString('en-US', { weekday: 'short' });
                  const dayNum = day.getDate();
                  const monthName = day.toLocaleDateString('en-US', { month: 'short' });
                  const today = isToday(day);
                  const season = getSeasonForDate(day);

                  return (
                    <div
                      key={index}
                      className={`border-r border-gray-100 px-2 py-2 text-center relative ${
                        today ? 'bg-[#06251c]/5' : ''
                      }`}
                      title={season ? `${season.name} (${season.priceMultiplier}x)` : undefined}
                    >
                      {/* Season indicator bar at top */}
                      {season && (
                        <div
                          className="absolute top-0 left-0 right-0 h-1"
                          style={{ backgroundColor: season.color }}
                        />
                      )}
                      <div className="text-xs text-gray-500 mt-1">{dayOfWeek}</div>
                      <div
                        className={`text-sm font-medium ${
                          today
                            ? 'flex h-7 w-7 mx-auto items-center justify-center rounded-full bg-[#06251c] text-white'
                            : 'text-gray-900'
                        }`}
                      >
                        {dayNum}
                      </div>
                      <div className="text-xs text-gray-400">{monthName}</div>
                      {/* Season badge for weekly view */}
                      {season && (
                        <div
                          className="mt-1 text-[9px] font-medium px-1 py-0.5 rounded mx-auto max-w-full truncate"
                          style={{ backgroundColor: season.color + '20', color: season.color }}
                        >
                          {season.priceMultiplier > 1 ? '+' : ''}{((season.priceMultiplier - 1) * 100).toFixed(0)}%
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Resource Rows */}
              {filteredResources.map((resource, resourceIndex) => {
                const resourceBookings = filteredBookings.filter(
                  (b) => b.resourceId === resource.id
                );
                const resourceBlocks = orgBlocks.filter((b) => b.resourceId === resource.id);

                return (
                  <div
                    key={resource.id}
                    className="grid border-b border-gray-100"
                    style={{
                      gridTemplateColumns: `150px repeat(7, minmax(120px, 1fr))`,
                    }}
                    role="row"
                  >
                    {/* Resource name cell */}
                    <div
                      className="sticky left-0 z-10 flex items-center gap-2 border-r border-gray-200 bg-white px-3 py-3 cursor-context-menu hover:bg-gray-50 dark:bg-gray-800 dark:hover:bg-gray-700"
                      role="rowheader"
                      onContextMenu={(e) => handleResourceContextMenu(e, resource.id, resource.name)}
                      title="Right-click for options"
                    >
                      <div
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: resource.color }}
                      />
                      <div>
                        <div className="text-sm font-medium text-gray-900 dark:text-white">{resource.name}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{resource.typeName}</div>
                      </div>
                    </div>

                    {/* Calendar cells - relative container for bookings */}
                    <div
                      className="relative col-span-full col-start-2 grid"
                      style={{
                        gridTemplateColumns: `repeat(7, minmax(120px, 1fr))`,
                      }}
                    >
                      {/* Day cells */}
                      {daysInWeek.map((day, dayIndex) => {
                        const isDragOver = dragOverCell?.resourceId === resource.id &&
                          dragOverCell?.date.getTime() === day.getTime();
                        const isFocused = isCalendarFocused &&
                          focusedCell?.resourceIndex === resourceIndex &&
                          focusedCell?.dayIndex === dayIndex;
                        return (
                          <div
                            key={dayIndex}
                            role="gridcell"
                            aria-label={`${resource.name}, ${day.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`}
                            className={`h-20 border-r border-gray-100 ${
                              isToday(day) ? 'bg-[#06251c]/5' : ''
                            } ${isDragOver ? 'bg-blue-100 ring-2 ring-blue-400 ring-inset' : ''} ${
                              isFocused ? 'bg-blue-50 ring-2 ring-[#06251c] ring-inset z-10' : 'hover:bg-gray-50'
                            } cursor-pointer transition-colors`}
                            onClick={() => handleCellClick(resource.id, day)}
                            onDragOver={(e) => handleDragOver(e, resource.id, day)}
                            onDragLeave={handleDragLeave}
                            onDrop={(e) => handleDrop(e, resource.id, day)}
                          />
                        );
                      })}

                      {/* Booking bars */}
                      <div
                        className="absolute inset-0 grid pointer-events-none"
                        style={{
                          gridTemplateColumns: `repeat(7, minmax(120px, 1fr))`,
                        }}
                      >
                        {resourceBookings.map((booking) => {
                          const style = getBookingStyle(booking, daysInWeek);
                          if (!style) return null;

                          const colors = statusColors[booking.status] || statusColors['confirmed'] || { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-300' };
                          const isDragging = draggedBooking === booking.id;
                          const isResizing = resizingBooking === booking.id;

                          // Calculate preview style if this booking is being resized
                          let previewStyle = style;
                          if (isResizing && resizePreviewDays !== 0) {
                            const originalSpan = parseInt(String(style.gridColumnEnd).replace('span ', ''));
                            const newSpan = Math.max(1, originalSpan + resizePreviewDays);
                            previewStyle = {
                              ...style,
                              gridColumnEnd: `span ${newSpan}`,
                            };
                          }

                          return (
                            <div
                              key={booking.id}
                              draggable={!isResizing}
                              onDragStart={(e) => !isResizing && handleDragStart(e, booking.id)}
                              onDragEnd={handleDragEnd}
                              onContextMenu={(e) => handleContextMenu(e, booking.id)}
                              className={`group pointer-events-auto relative flex items-center m-1 rounded-md border px-2 py-1 text-xs font-medium cursor-grab truncate ${colors.bg} ${colors.text} ${colors.border} ${
                                selectedBooking === booking.id ? 'ring-2 ring-[#06251c]' : ''
                              } ${isDragging ? 'opacity-50 cursor-grabbing' : ''} ${isResizing ? 'ring-2 ring-blue-500 cursor-ew-resize' : ''} hover:shadow-md transition-shadow`}
                              style={previewStyle}
                              onClick={() => !isResizing && handleBookingClick(booking.id)}
                              title={`${booking.guestName} - ${booking.confirmationNumber}${booking.isGroupBooking ? ' (Group Booking)' : ''} (Right-click for options)`}
                            >
                              <Move className="h-3 w-3 mr-1 flex-shrink-0 opacity-50" />
                              {booking.isGroupBooking && (
                                <span title="Group Booking"><Link2 className="h-3 w-3 mr-1 flex-shrink-0 text-blue-600" /></span>
                              )}
                              <span className="truncate flex-1">{booking.guestName}</span>
                              {/* Resize handle on the right edge */}
                              <div
                                className="absolute right-0 top-0 bottom-0 w-3 flex items-center justify-center cursor-ew-resize opacity-0 group-hover:opacity-100 hover:!opacity-100 transition-opacity"
                                onMouseDown={(e) => handleResizeStart(e, booking.id)}
                                title="Drag to resize"
                              >
                                <GripVertical className="h-4 w-4 text-gray-500" />
                              </div>
                              {/* Resize preview indicator */}
                              {isResizing && resizePreviewDays !== 0 && (
                                <div className="absolute -top-6 right-0 rounded bg-blue-600 px-2 py-0.5 text-xs text-white whitespace-nowrap">
                                  {resizePreviewDays > 0 ? '+' : ''}{resizePreviewDays} day{Math.abs(resizePreviewDays) !== 1 ? 's' : ''}
                                </div>
                              )}
                            </div>
                          );
                        })}

                        {/* Block bars */}
                        {resourceBlocks.map((block) => {
                          const style = getBlockStyle(block, daysInWeek);
                          if (!style) return null;

                          return (
                            <div
                              key={block.id}
                              className="pointer-events-auto flex items-center m-1 rounded-md border border-dashed border-gray-400 bg-gray-200/50 px-2 py-1 text-xs font-medium text-gray-600 cursor-pointer truncate"
                              style={{
                                ...style,
                                backgroundImage:
                                  'repeating-linear-gradient(45deg, transparent, transparent 5px, rgba(0,0,0,0.05) 5px, rgba(0,0,0,0.05) 10px)',
                              }}
                              title={`${block.type}: ${block.reason}`}
                              onClick={() => {
                                setBlockError({
                                  show: true,
                                  resourceName: resource.name,
                                  blockType: block.type,
                                  blockReason: block.reason,
                                });
                                setTimeout(() => setBlockError(null), 5000);
                              }}
                            >
                              <span className="truncate">{block.type}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Calendar Grid - Day View */}
      {viewMode === 'day' && (
        <div
          ref={calendarGridRef}
          tabIndex={0}
          role="grid"
          aria-label="Calendar grid for booking management"
          className={`overflow-hidden rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${isCalendarFocused ? 'ring-2 ring-[#06251c] ring-offset-2' : ''}`}
          onFocus={() => {
            setIsCalendarFocused(true);
            if (!focusedCell) {
              setFocusedCell({ resourceIndex: 0, dayIndex: 0 });
            }
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) {
              setIsCalendarFocused(false);
              setFocusedCell(null);
            }
          }}
        >
          {/* Header Row */}
          <div
            className="grid border-b border-gray-200 bg-gray-50"
            style={{
              gridTemplateColumns: '150px 1fr',
            }}
          >
            {/* Resource column header */}
            <div className="sticky left-0 z-10 border-r border-gray-200 bg-gray-50 px-3 py-2">
              <span className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Resources
              </span>
            </div>

            {/* Time slots header */}
            <div className="flex items-center gap-2 px-4 py-2">
              <Clock className="h-4 w-4 text-gray-500" />
              <span className="text-xs font-medium uppercase tracking-wide text-gray-500">
                {isToday(currentDate) ? "Today's Schedule" : currentDate.toLocaleDateString('default', { weekday: 'long', month: 'long', day: 'numeric' })}
              </span>
            </div>
          </div>

          {/* Resource Rows */}
          {filteredResources.map((resource, resourceIndex) => {
            // Find bookings that overlap with this day
            const resourceBookings = filteredBookings.filter((booking) => {
              const startOfDay = new Date(currentDate);
              startOfDay.setHours(0, 0, 0, 0);
              const endOfDay = new Date(currentDate);
              endOfDay.setHours(23, 59, 59, 999);

              return (
                booking.resourceId === resource.id &&
                booking.startDate <= endOfDay &&
                booking.endDate >= startOfDay
              );
            });

            const resourceBlocks = orgBlocks.filter((block) => {
              const startOfDay = new Date(currentDate);
              startOfDay.setHours(0, 0, 0, 0);
              const endOfDay = new Date(currentDate);
              endOfDay.setHours(23, 59, 59, 999);

              return (
                block.resourceId === resource.id &&
                block.startDate <= endOfDay &&
                block.endDate >= startOfDay
              );
            });

            const isFocused = isCalendarFocused &&
              focusedCell?.resourceIndex === resourceIndex &&
              focusedCell?.dayIndex === 0; // Day view only has one day column

            return (
              <div
                key={resource.id}
                className="grid border-b border-gray-100"
                style={{
                  gridTemplateColumns: '150px 1fr',
                }}
                role="row"
              >
                {/* Resource name cell */}
                <div
                  className="sticky left-0 z-10 flex items-center gap-2 border-r border-gray-200 bg-white px-3 py-4 cursor-context-menu hover:bg-gray-50 dark:bg-gray-800 dark:hover:bg-gray-700"
                  role="rowheader"
                  onContextMenu={(e) => handleResourceContextMenu(e, resource.id, resource.name)}
                  title="Right-click for options"
                >
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: resource.color }}
                  />
                  <div>
                    <div className="text-sm font-medium text-gray-900 dark:text-white">{resource.name}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{resource.typeName}</div>
                  </div>
                </div>

                {/* Day content */}
                <div
                  role="gridcell"
                  aria-label={`${resource.name}, ${currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`}
                  className={`relative min-h-[80px] p-2 cursor-pointer transition-colors ${isToday(currentDate) ? 'bg-[#06251c]/5' : ''} ${
                    isFocused ? 'bg-blue-50 ring-2 ring-[#06251c] ring-inset z-10' : 'hover:bg-gray-50'
                  }`}
                  onClick={() => handleCellClick(resource.id, currentDate)}
                >
                  {resourceBookings.length === 0 && resourceBlocks.length === 0 && (
                    <div className="flex h-full items-center justify-center text-sm text-gray-400">
                      Available
                    </div>
                  )}

                  {/* Booking cards for day view */}
                  <div className="space-y-2">
                    {resourceBookings.map((booking) => {
                      const colors = statusColors[booking.status] || statusColors['confirmed'] || { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-300' };
                      const startStr = booking.startDate.toLocaleDateString('default', { month: 'short', day: 'numeric' });
                      const endStr = booking.endDate.toLocaleDateString('default', { month: 'short', day: 'numeric' });

                      return (
                        <div
                          key={booking.id}
                          className={`rounded-lg border p-3 cursor-pointer transition-shadow hover:shadow-md ${colors.bg} ${colors.border} ${
                            selectedBooking === booking.id ? 'ring-2 ring-[#06251c]' : ''
                          }`}
                          onClick={() => handleBookingClick(booking.id)}
                        >
                          <div className={`font-medium ${colors.text} flex items-center gap-2`}>
                            {booking.isGroupBooking && (
                              <span title="Group Booking"><Link2 className="h-4 w-4 text-blue-600" /></span>
                            )}
                            {booking.guestName}
                          </div>
                          <div className="mt-1 flex items-center gap-2 text-xs text-gray-600">
                            <span>{startStr} - {endStr}</span>
                            <span className="text-gray-400">•</span>
                            <span className="uppercase">{booking.status}</span>
                            {booking.isGroupBooking && (
                              <>
                                <span className="text-gray-400">•</span>
                                <span className="text-blue-600 font-medium">GROUP</span>
                              </>
                            )}
                          </div>
                          <div className="mt-1 text-xs text-gray-500">
                            {booking.confirmationNumber}
                          </div>
                        </div>
                      );
                    })}

                    {/* Block cards for day view */}
                    {resourceBlocks.map((block) => (
                      <div
                        key={block.id}
                        className="rounded-lg border border-dashed border-gray-400 bg-gray-100 p-3 cursor-pointer hover:bg-gray-200 transition-colors"
                        style={{
                          backgroundImage:
                            'repeating-linear-gradient(45deg, transparent, transparent 5px, rgba(0,0,0,0.03) 5px, rgba(0,0,0,0.03) 10px)',
                        }}
                        onClick={() => {
                          setBlockError({
                            show: true,
                            resourceName: resource.name,
                            blockType: block.type,
                            blockReason: block.reason,
                          });
                          setTimeout(() => setBlockError(null), 5000);
                        }}
                      >
                        <div className="font-medium capitalize text-gray-700">
                          {block.type}
                        </div>
                        <div className="mt-1 text-xs text-gray-500">
                          {block.reason}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Calendar Grid - Timeline/Gantt View */}
      {viewMode === 'timeline' && (
        <div
          ref={calendarGridRef}
          tabIndex={0}
          role="grid"
          aria-label="Timeline view for resource utilization"
          className={`overflow-hidden rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${isCalendarFocused ? 'ring-2 ring-[#06251c] ring-offset-2' : ''}`}
        >
          {/* Timeline Controls */}
          <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50 px-4 py-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Zoom Level:
              </span>
              <div className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white p-0.5">
                <button
                  onClick={() => setTimelineZoom('day')}
                  className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                    timelineZoom === 'day'
                      ? 'bg-[#06251c] text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Day
                </button>
                <button
                  onClick={() => setTimelineZoom('week')}
                  className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                    timelineZoom === 'week'
                      ? 'bg-[#06251c] text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Week
                </button>
                <button
                  onClick={() => setTimelineZoom('month')}
                  className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                    timelineZoom === 'month'
                      ? 'bg-[#06251c] text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Month
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <GanttChart className="h-4 w-4" />
              <span>Timeline View</span>
            </div>
          </div>

          {/* Timeline Header - Date columns */}
          <div
            className="grid border-b border-gray-200 bg-gray-50 overflow-x-auto"
            style={{
              gridTemplateColumns: `150px repeat(${timelineZoom === 'day' ? 24 : timelineZoom === 'week' ? 7 : daysInMonth.length}, minmax(${timelineZoom === 'day' ? '40px' : timelineZoom === 'week' ? '100px' : '40px'}, 1fr))`,
            }}
          >
            {/* Resource column header */}
            <div className="sticky left-0 z-10 border-r border-gray-200 bg-gray-50 px-3 py-3">
              <span className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Resources
              </span>
            </div>

            {/* Time/Date columns */}
            {timelineZoom === 'day' && (
              // Hours for day zoom
              Array.from({ length: 24 }, (_, i) => (
                <div key={i} className="border-r border-gray-100 px-1 py-3 text-center">
                  <span className="text-xs font-medium text-gray-500">
                    {i === 0 ? '12am' : i < 12 ? `${i}am` : i === 12 ? '12pm' : `${i - 12}pm`}
                  </span>
                </div>
              ))
            )}
            {timelineZoom === 'week' && (
              // Days for week zoom
              daysInWeek.map((day, i) => (
                <div
                  key={i}
                  className={`border-r border-gray-100 px-2 py-2 text-center ${
                    isToday(day) ? 'bg-[#06251c]/10' : ''
                  }`}
                >
                  <div className="text-xs font-medium text-gray-500">
                    {day.toLocaleDateString('default', { weekday: 'short' })}
                  </div>
                  <div className={`text-sm font-semibold ${isToday(day) ? 'text-[#06251c]' : 'text-gray-700'}`}>
                    {day.getDate()}
                  </div>
                </div>
              ))
            )}
            {timelineZoom === 'month' && (
              // Days for month zoom
              daysInMonth.map((day, i) => (
                <div
                  key={i}
                  className={`border-r border-gray-100 px-0.5 py-2 text-center ${
                    isToday(day) ? 'bg-[#06251c]/10' : ''
                  }`}
                >
                  <div className="text-[10px] text-gray-400">
                    {day.toLocaleDateString('default', { weekday: 'narrow' })}
                  </div>
                  <div className={`text-xs font-medium ${isToday(day) ? 'text-[#06251c] font-bold' : 'text-gray-600'}`}>
                    {day.getDate()}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Resource Rows with Booking Bars */}
          <div className="overflow-x-auto">
            {filteredResources.map((resource) => {
              const resourceBookings = filteredBookings.filter(b => b.resourceId === resource.id);
              const resourceBlocks = orgBlocks.filter(bl => bl.resourceId === resource.id);

              // Calculate the date range based on zoom level
              const getTimelineStart = () => {
                if (timelineZoom === 'day') {
                  const start = new Date(currentDate);
                  start.setHours(0, 0, 0, 0);
                  return start;
                } else if (timelineZoom === 'week') {
                  return daysInWeek[0];
                } else {
                  return daysInMonth[0];
                }
              };

              const getTimelineEnd = () => {
                if (timelineZoom === 'day') {
                  const end = new Date(currentDate);
                  end.setHours(23, 59, 59, 999);
                  return end;
                } else if (timelineZoom === 'week') {
                  return daysInWeek[6];
                } else {
                  return daysInMonth[daysInMonth.length - 1];
                }
              };

              const timelineStart = getTimelineStart();
              const timelineEnd = getTimelineEnd();
              const totalColumns = timelineZoom === 'day' ? 24 : timelineZoom === 'week' ? 7 : daysInMonth.length;

              // Calculate utilization percentage
              let totalBookedTime = 0;
              if (timelineStart && timelineEnd) {
                resourceBookings.forEach(booking => {
                  const bookingStart = Math.max(booking.startDate.getTime(), timelineStart.getTime());
                  const bookingEnd = Math.min(booking.endDate.getTime(), timelineEnd.getTime());
                  if (bookingEnd > bookingStart) {
                    totalBookedTime += bookingEnd - bookingStart;
                  }
                });
              }
              const totalTime = timelineStart && timelineEnd ? timelineEnd.getTime() - timelineStart.getTime() : 1;
              const utilization = Math.round((totalBookedTime / totalTime) * 100);

              return (
                <div
                  key={resource.id}
                  className="grid border-b border-gray-100"
                  style={{
                    gridTemplateColumns: `150px repeat(${totalColumns}, minmax(${timelineZoom === 'day' ? '40px' : timelineZoom === 'week' ? '100px' : '40px'}, 1fr))`,
                  }}
                  role="row"
                >
                  {/* Resource name cell */}
                  <div
                    className="sticky left-0 z-10 flex items-center justify-between gap-2 border-r border-gray-200 bg-white px-3 py-3 cursor-context-menu hover:bg-gray-50 dark:bg-gray-800 dark:hover:bg-gray-700"
                    role="rowheader"
                    onContextMenu={(e) => handleResourceContextMenu(e, resource.id, resource.name)}
                    title="Right-click for options"
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: resource.color }}
                      />
                      <div>
                        <div className="text-sm font-medium text-gray-900 dark:text-white">{resource.name}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{resource.typeName}</div>
                      </div>
                    </div>
                    {/* Utilization indicator */}
                    <div className="flex flex-col items-end">
                      <span className={`text-xs font-medium ${
                        utilization >= 80 ? 'text-green-600' :
                        utilization >= 50 ? 'text-amber-600' :
                        'text-gray-400'
                      }`}>
                        {utilization}%
                      </span>
                      <div className="mt-0.5 h-1 w-8 overflow-hidden rounded-full bg-gray-200">
                        <div
                          className={`h-full transition-all ${
                            utilization >= 80 ? 'bg-green-500' :
                            utilization >= 50 ? 'bg-amber-500' :
                            'bg-gray-400'
                          }`}
                          style={{ width: `${utilization}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Timeline cells with booking bars */}
                  <div
                    className="relative col-span-full"
                    style={{
                      gridColumn: `2 / -1`,
                      minHeight: '60px',
                    }}
                  >
                    {/* Background grid lines */}
                    <div
                      className="absolute inset-0 grid"
                      style={{
                        gridTemplateColumns: `repeat(${totalColumns}, 1fr)`,
                      }}
                    >
                      {Array.from({ length: totalColumns }, (_, i) => (
                        <div
                          key={i}
                          className={`border-r border-gray-100 ${
                            timelineZoom === 'day' && i === new Date().getHours() ? 'bg-[#06251c]/5' :
                            timelineZoom === 'week' && daysInWeek[i] && isToday(daysInWeek[i]!) ? 'bg-[#06251c]/5' :
                            timelineZoom === 'month' && daysInMonth[i] && isToday(daysInMonth[i]!) ? 'bg-[#06251c]/5' : ''
                          }`}
                        />
                      ))}
                    </div>

                    {/* Block bars */}
                    {timelineStart && timelineEnd && resourceBlocks.map((block) => {
                      const blockStart = Math.max(block.startDate.getTime(), timelineStart.getTime());
                      const blockEnd = Math.min(block.endDate.getTime(), timelineEnd.getTime());

                      if (blockEnd <= blockStart) return null;

                      const startPercent = ((blockStart - timelineStart.getTime()) / (timelineEnd.getTime() - timelineStart.getTime())) * 100;
                      const widthPercent = ((blockEnd - blockStart) / (timelineEnd.getTime() - timelineStart.getTime())) * 100;

                      return (
                        <div
                          key={block.id}
                          className="absolute top-1 z-10 h-[calc(100%-8px)] rounded border border-dashed border-gray-400 cursor-pointer"
                          style={{
                            left: `${startPercent}%`,
                            width: `${widthPercent}%`,
                            minWidth: '8px',
                            backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(0,0,0,0.05) 4px, rgba(0,0,0,0.05) 8px)',
                            backgroundColor: 'rgba(156, 163, 175, 0.3)',
                          }}
                          title={`${block.type}: ${block.reason}`}
                          onClick={() => {
                            setBlockError({
                              show: true,
                              resourceName: resource.name,
                              blockType: block.type,
                              blockReason: block.reason,
                            });
                            setTimeout(() => setBlockError(null), 5000);
                          }}
                        >
                          {widthPercent > 10 && (
                            <span className="truncate px-1 text-xs font-medium text-gray-600 capitalize">
                              {block.type}
                            </span>
                          )}
                        </div>
                      );
                    })}

                    {/* Booking bars */}
                    {timelineStart && timelineEnd && resourceBookings.map((booking) => {
                      const bookingStart = Math.max(booking.startDate.getTime(), timelineStart.getTime());
                      const bookingEnd = Math.min(booking.endDate.getTime(), timelineEnd.getTime());

                      if (bookingEnd <= bookingStart) return null;

                      const startPercent = ((bookingStart - timelineStart.getTime()) / (timelineEnd.getTime() - timelineStart.getTime())) * 100;
                      const widthPercent = ((bookingEnd - bookingStart) / (timelineEnd.getTime() - timelineStart.getTime())) * 100;

                      const colors = statusColors[booking.status] ?? statusColors['confirmed']!;

                      return (
                        <div
                          key={booking.id}
                          className={`absolute top-2 z-20 flex h-[calc(100%-16px)] cursor-pointer items-center rounded-md border px-2 transition-shadow hover:shadow-md ${colors?.bg || ''} ${colors?.border || ''} ${
                            selectedBooking === booking.id ? 'ring-2 ring-[#06251c] shadow-lg' : ''
                          }`}
                          style={{
                            left: `${startPercent}%`,
                            width: `${widthPercent}%`,
                            minWidth: '24px',
                          }}
                          onClick={() => handleBookingClick(booking.id)}
                          onContextMenu={(e) => handleContextMenu(e, booking.id)}
                          draggable
                          onDragStart={(e) => handleDragStart(e, booking.id)}
                          title={`${booking.guestName} - ${booking.confirmationNumber}${booking.isGroupBooking ? ' (Group Booking)' : ''}`}
                        >
                          <div className="flex items-center gap-1 overflow-hidden">
                            <GripVertical className="h-3 w-3 flex-shrink-0 text-gray-400" />
                            {booking.isGroupBooking && (
                              <span title="Group Booking"><Link2 className="h-3 w-3 flex-shrink-0 text-blue-600" /></span>
                            )}
                            <span className={`truncate text-xs font-medium ${colors?.text || ''}`}>
                              {booking.guestName}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Map View */}
      {viewMode === 'map' && (
        <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
          {/* Map Controls */}
          <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 bg-gray-50">
            <div className="flex items-center gap-2">
              <Map className="h-5 w-5 text-gray-600" />
              <span className="font-medium text-gray-900">Property Map</span>
              <span className="text-sm text-gray-500">• Click markers to view details</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleMapZoomOut}
                className="rounded-lg border border-gray-200 p-2 hover:bg-gray-100 transition-colors"
                title="Zoom Out"
              >
                <ZoomOut className="h-4 w-4 text-gray-600" />
              </button>
              <span className="text-sm text-gray-600 min-w-[3rem] text-center">{Math.round(mapZoom * 100)}%</span>
              <button
                onClick={handleMapZoomIn}
                className="rounded-lg border border-gray-200 p-2 hover:bg-gray-100 transition-colors"
                title="Zoom In"
              >
                <ZoomIn className="h-4 w-4 text-gray-600" />
              </button>
              <button
                onClick={handleMapResetZoom}
                className="rounded-lg border border-gray-200 p-2 hover:bg-gray-100 transition-colors"
                title="Reset View"
              >
                <Maximize2 className="h-4 w-4 text-gray-600" />
              </button>
            </div>
          </div>

          {/* Map Container */}
          <div
            ref={mapContainerRef}
            className="relative overflow-hidden bg-gray-100"
            style={{ height: '600px' }}
            onMouseDown={handleMapMouseDown}
            onMouseMove={handleMapMouseMove}
            onMouseUp={handleMapMouseUp}
            onMouseLeave={handleMapMouseUp}
            onTouchStart={handleMapTouchStart}
            onTouchMove={handleMapTouchMove}
            onTouchEnd={handleMapTouchEnd}
          >
            {/* Map Content */}
            <div
              className="absolute inset-0 origin-center transition-transform duration-100"
              style={{
                transform: `translate(${mapPosition.x}px, ${mapPosition.y}px) scale(${mapZoom})`,
                cursor: isDraggingMap ? 'grabbing' : 'grab',
              }}
            >
              {/* Map Background SVG */}
              <svg viewBox="0 0 100 100" className="w-full h-full">
                {/* Background terrain */}
                <rect x="0" y="0" width="100" height="100" fill="#86efac" />
                {/* Forest areas */}
                <ellipse cx="10" cy="20" rx="15" ry="20" fill="#166534" opacity="0.6" />
                <ellipse cx="85" cy="80" rx="20" ry="15" fill="#166534" opacity="0.6" />
                <ellipse cx="90" cy="20" rx="12" ry="18" fill="#166534" opacity="0.5" />
                {/* Lake */}
                <ellipse cx="60" cy="75" rx="25" ry="15" fill="#60a5fa" />
                <text x="60" y="78" textAnchor="middle" fill="#1e40af" fontSize="3" fontWeight="bold">Lake</text>
                {/* Roads */}
                <path d="M 0 50 Q 30 45, 50 50 T 100 48" stroke="#a16207" strokeWidth="2" fill="none" />
                <path d="M 50 50 Q 48 30, 50 10" stroke="#a16207" strokeWidth="1.5" fill="none" />
                <path d="M 50 50 Q 52 70, 55 85" stroke="#a16207" strokeWidth="1.5" fill="none" />
                {/* Entrance */}
                <rect x="0" y="48" width="5" height="4" fill="#78350f" />
                <text x="2" y="56" textAnchor="middle" fill="#78350f" fontSize="2">Entrance</text>
                {/* Facilities */}
                <rect x="48" y="42" width="6" height="5" fill="#f59e0b" rx="0.5" />
                <text x="51" y="40" textAnchor="middle" fill="#78350f" fontSize="2">Office</text>
                {/* Legend Label */}
                <text x="50" y="97" textAnchor="middle" fill="#166534" fontSize="2.5" fontWeight="bold">Pine Valley Campground</text>
              </svg>

              {/* Resource Markers */}
              {resourceMarkers.map((marker) => {
                const availabilityColors = {
                  available: '#22c55e',
                  occupied: '#ef4444',
                  blocked: '#6b7280',
                };
                const markerColor = availabilityColors[marker.availability as keyof typeof availabilityColors] || '#06251c';
                const isSelected = selectedMarker === marker.resourceId;

                return (
                  <div
                    key={marker.resourceId}
                    className={`absolute transform -translate-x-1/2 -translate-y-full cursor-pointer transition-all duration-200 ${
                      isSelected ? 'z-20 scale-125' : 'z-10 hover:scale-110'
                    }`}
                    style={{
                      left: `${marker.x}%`,
                      top: `${marker.y}%`,
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedMarker(isSelected ? null : marker.resourceId);
                    }}
                  >
                    <div className="relative" style={{ width: 32, height: 32 }}>
                      <MapPin
                        className="w-full h-full drop-shadow-lg"
                        style={{ color: markerColor }}
                        fill={markerColor}
                      />
                    </div>

                    {/* Marker Tooltip/Popup */}
                    {isSelected && (
                      <div
                        className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-64 bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="p-4">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold text-gray-900">{marker.resourceName}</h4>
                            <button
                              onClick={() => setSelectedMarker(null)}
                              className="text-gray-400 hover:text-gray-600"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                          <p className="text-sm text-gray-500 mb-3">{marker.resourceType}</p>

                          {/* Availability Status */}
                          <div className="flex items-center gap-2 mb-3">
                            <div
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: markerColor }}
                            />
                            <span className="text-sm font-medium capitalize" style={{ color: markerColor }}>
                              {marker.availability}
                            </span>
                          </div>

                          {/* Current Booking Info if occupied */}
                          {marker.availability === 'occupied' && (
                            <div className="text-sm text-gray-600 mb-3 p-2 bg-red-50 rounded">
                              <p className="font-medium">Currently occupied</p>
                              <p className="text-xs text-gray-500">Check booking details for more info</p>
                            </div>
                          )}

                          {/* Actions */}
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                // Navigate to booking creation for this resource
                                setSelectedMarker(null);
                                // Find the resource and trigger booking creation
                                const resource = filteredResources.find(r => r.id === marker.resourceId);
                                if (resource) {
                                  setCreateBookingData({
                                    resourceId: resource.id,
                                    startDate: new Date(),
                                  });
                                  setShowCreateModal(true);
                                }
                              }}
                              className="flex-1 px-3 py-1.5 bg-[#06251c] text-white text-sm rounded-lg hover:bg-[#0a3d2e] transition-colors"
                            >
                              New Booking
                            </button>
                            <button
                              onClick={() => {
                                // View resource details
                                setSelectedMarker(null);
                                setViewMode('month');
                              }}
                              className="px-3 py-1.5 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition-colors"
                            >
                              View Calendar
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Map Legend */}
            <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur rounded-lg shadow-lg border border-gray-200 p-3">
              <h5 className="text-xs font-medium text-gray-700 mb-2">Availability</h5>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#22c55e]" />
                  <span className="text-xs text-gray-600">Available</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#ef4444]" />
                  <span className="text-xs text-gray-600">Occupied</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#6b7280]" />
                  <span className="text-xs text-gray-600">Blocked</span>
                </div>
              </div>
            </div>

            {/* Resource List Panel */}
            <div className="absolute top-4 right-4 bg-white/95 backdrop-blur rounded-lg shadow-lg border border-gray-200 p-3 max-h-[calc(100%-2rem)] overflow-y-auto w-48">
              <h5 className="text-xs font-medium text-gray-700 mb-2">{labels.resourcePlural}</h5>
              <div className="space-y-1">
                {resourceMarkers.map((marker) => {
                  const availabilityColors = {
                    available: '#22c55e',
                    occupied: '#ef4444',
                    blocked: '#6b7280',
                  };
                  return (
                    <button
                      key={marker.resourceId}
                      onClick={() => setSelectedMarker(marker.resourceId)}
                      className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-left hover:bg-gray-100 transition-colors ${
                        selectedMarker === marker.resourceId ? 'bg-gray-100' : ''
                      }`}
                    >
                      <div
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: availabilityColors[marker.availability as keyof typeof availabilityColors] }}
                      />
                      <span className="text-xs text-gray-700 truncate">{marker.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
        <span className="font-medium text-gray-700">Status:</span>
        <div className="flex items-center gap-1">
          <div className="h-3 w-3 rounded-sm bg-green-100 border border-green-300" />
          <span className="text-gray-600">Confirmed</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="h-3 w-3 rounded-sm bg-amber-100 border border-amber-300" />
          <span className="text-gray-600">Pending</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="h-3 w-3 rounded-sm bg-blue-100 border border-blue-300" />
          <span className="text-gray-600">Active</span>
        </div>
        <div className="flex items-center gap-1">
          <div
            className="h-3 w-3 rounded-sm border border-dashed border-gray-400 bg-gray-200"
            style={{
              backgroundImage:
                'repeating-linear-gradient(45deg, transparent, transparent 2px, rgba(0,0,0,0.1) 2px, rgba(0,0,0,0.1) 4px)',
            }}
          />
          <span className="text-gray-600">Block</span>
        </div>
      </div>

      {/* Booking Detail Panel */}
      {showDetailPanel && selectedBookingData && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/30"
            onClick={() => {
              setShowDetailPanel(false);
              setSelectedBooking(null);
            }}
          />

          {/* Panel */}
          <div className="relative w-full bg-white shadow-xl sm:w-[400px] overflow-y-auto">
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Booking Details</h3>
                <p className="text-sm text-gray-500">{selectedBookingData.confirmationNumber}</p>
              </div>
              <button
                onClick={() => {
                  setShowDetailPanel(false);
                  setSelectedBooking(null);
                }}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Status Badge */}
              <div>
                <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium capitalize ${statusColors[selectedBookingData.status]?.bg || 'bg-gray-100'} ${statusColors[selectedBookingData.status]?.text || 'text-gray-800'}`}>
                  {selectedBookingData.status}
                </span>
              </div>

              {/* Guest Information */}
              <div>
                <h4 className="text-xs font-medium uppercase tracking-wide text-gray-500 mb-2">Guest</h4>
                <p className="text-lg font-medium text-gray-900">{selectedBookingData.guestName}</p>
              </div>

              {/* Resource */}
              <div>
                <h4 className="text-xs font-medium uppercase tracking-wide text-gray-500 mb-2">Resource</h4>
                {selectedBookingResource && (
                  <div className="flex items-center gap-2">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: selectedBookingResource.color }}
                    />
                    <span className="font-medium text-gray-900">{selectedBookingResource.name}</span>
                    <span className="text-gray-500">•</span>
                    <span className="text-gray-600">{selectedBookingResource.typeName}</span>
                  </div>
                )}
              </div>

              {/* Dates */}
              <div>
                <h4 className="text-xs font-medium uppercase tracking-wide text-gray-500 mb-2">Dates</h4>
                <div className="flex items-center gap-4">
                  <div>
                    <p className="text-xs text-gray-500">{labels.checkInLabel}</p>
                    <p className="font-medium text-gray-900">
                      {selectedBookingData.startDate.toLocaleDateString('default', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                  <div className="text-gray-300">→</div>
                  <div>
                    <p className="text-xs text-gray-500">{labels.checkOutLabel}</p>
                    <p className="font-medium text-gray-900">
                      {selectedBookingData.endDate.toLocaleDateString('default', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
                <p className="mt-2 text-sm text-gray-600">
                  {Math.ceil((selectedBookingData.endDate.getTime() - selectedBookingData.startDate.getTime()) / (1000 * 60 * 60 * 24))} nights
                </p>
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-gray-200 space-y-3">
                <button className="w-full rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e]">
                  View Full Details
                </button>
                <button className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                  Edit Booking
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Booking Modal */}
      {showCreateModal && createBookingData && createModalResource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" role="presentation">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => {
              if (!isCreatingBooking && !bookingCreatedSuccess) {
                setShowCreateModal(false);
                setCreateBookingData(null);
              }
            }}
            aria-hidden="true"
          />

          {/* Modal */}
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-booking-title"
            aria-describedby="create-booking-description"
            className="relative w-full bg-white rounded-xl shadow-2xl sm:w-[500px] max-h-[90vh] overflow-y-auto m-4"
          >
            {/* Success State */}
            {bookingCreatedSuccess ? (
              <div className="p-8 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Booking Created!</h3>
                <p className="text-gray-600 mb-4">
                  Confirmation: <span className="font-mono font-semibold">{bookings.find(b => b.id === newlyCreatedBookingId)?.confirmationNumber}</span>
                </p>
                <p className="text-sm text-gray-500">
                  The booking has been added to the calendar.
                </p>
              </div>
            ) : (
              <>
                {/* Header */}
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4 rounded-t-xl">
                  <div>
                    <h3 id="create-booking-title" className="text-lg font-semibold text-gray-900">Create Booking</h3>
                    <p id="create-booking-description" className="text-sm text-gray-500">Fill in the details to create a new booking</p>
                  </div>
                  <button
                    onClick={() => {
                      setShowCreateModal(false);
                      setCreateBookingData(null);
                    }}
                    className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                    aria-label="Close dialog"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>

                {/* Form */}
                <form onSubmit={handleCreateBooking} className="p-6 space-y-6">
                  {/* Pre-selected Resource and Date */}
                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 space-y-3">
                    <div>
                      <label className="text-xs font-medium uppercase tracking-wide text-gray-500">Resource</label>
                      <div className="mt-1 flex items-center gap-2">
                        <div
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: createModalResource.color }}
                        />
                        <span className="font-medium text-gray-900">{createModalResource.name}</span>
                        <span className="text-gray-500">•</span>
                        <span className="text-gray-600">{createModalResource.typeName}</span>
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-medium uppercase tracking-wide text-gray-500">Start Date</label>
                      <p className="mt-1 font-medium text-gray-900">
                        {createBookingData.startDate.toLocaleDateString('default', {
                          weekday: 'long',
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>

                  {/* End Date */}
                  <div>
                    <label htmlFor="endDate" className="block text-sm font-medium text-gray-700">
                      End Date ({labels.checkOutLabel}) *
                    </label>
                    <input
                      type="date"
                      id="endDate"
                      required
                      value={newBookingForm.endDate}
                      onChange={(e) => setNewBookingForm(prev => ({ ...prev, endDate: e.target.value }))}
                      min={createBookingData.startDate.toISOString().split('T')[0]}
                      className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                    />
                  </div>

                  {/* Guest Information */}
                  <div className="space-y-4">
                    <h4 className="text-sm font-medium text-gray-900 flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Guest Information
                    </h4>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">
                          First Name *
                        </label>
                        <input
                          type="text"
                          id="firstName"
                          required
                          value={newBookingForm.guestFirstName}
                          onChange={(e) => setNewBookingForm(prev => ({ ...prev, guestFirstName: e.target.value }))}
                          placeholder="John"
                          className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 placeholder:text-gray-400 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                        />
                      </div>
                      <div>
                        <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">
                          Last Name *
                        </label>
                        <input
                          type="text"
                          id="lastName"
                          required
                          value={newBookingForm.guestLastName}
                          onChange={(e) => setNewBookingForm(prev => ({ ...prev, guestLastName: e.target.value }))}
                          placeholder="Smith"
                          className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 placeholder:text-gray-400 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                        <span className="flex items-center gap-1">
                          <Mail className="h-3.5 w-3.5" />
                          Email
                        </span>
                      </label>
                      <input
                        type="email"
                        id="email"
                        value={newBookingForm.guestEmail}
                        onChange={(e) => setNewBookingForm(prev => ({ ...prev, guestEmail: e.target.value }))}
                        placeholder="john@example.com"
                        className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 placeholder:text-gray-400 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                      />
                    </div>

                    <div>
                      <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                        <span className="flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5" />
                          Phone
                        </span>
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        value={newBookingForm.guestPhone}
                        onChange={(e) => setNewBookingForm(prev => ({ ...prev, guestPhone: e.target.value }))}
                        placeholder="(555) 123-4567"
                        className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 placeholder:text-gray-400 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                      />
                    </div>
                  </div>

                  {/* Guest Count */}
                  <div className="space-y-4">
                    <h4 className="text-sm font-medium text-gray-900 flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Guest Count
                    </h4>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="adults" className="block text-sm font-medium text-gray-700">
                          Adults *
                        </label>
                        <input
                          type="number"
                          id="adults"
                          required
                          min={1}
                          value={newBookingForm.adults}
                          onChange={(e) => setNewBookingForm(prev => ({ ...prev, adults: parseInt(e.target.value) || 1 }))}
                          className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                        />
                      </div>
                      <div>
                        <label htmlFor="children" className="block text-sm font-medium text-gray-700">
                          Children
                        </label>
                        <input
                          type="number"
                          id="children"
                          min={0}
                          value={newBookingForm.children}
                          onChange={(e) => setNewBookingForm(prev => ({ ...prev, children: parseInt(e.target.value) || 0 }))}
                          className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 pt-4 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={() => {
                        setShowCreateModal(false);
                        setCreateBookingData(null);
                      }}
                      className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isCreatingBooking}
                      className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-[#06251c] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0a3d2e] disabled:opacity-70"
                    >
                      {isCreatingBooking ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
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
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {/* Move Confirmation Modal */}
      {showMoveConfirmation && moveTarget && moveBookingData && moveTargetResource && moveSourceResource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={handleCancelMove}
          />

          {/* Modal */}
          <div className="relative w-full bg-white rounded-xl shadow-2xl sm:w-[450px] max-h-[90vh] overflow-y-auto m-4">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                  <Move className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Move Booking</h3>
                  <p className="text-sm text-gray-500">Confirm booking move</p>
                </div>
              </div>
              <button
                onClick={handleCancelMove}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Booking Info */}
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                <p className="font-medium text-gray-900">{moveBookingData.guestName}</p>
                <p className="text-sm text-gray-500">{moveBookingData.confirmationNumber}</p>
              </div>

              {/* Move Details */}
              <div className="space-y-4">
                {/* From */}
                <div>
                  <label className="text-xs font-medium uppercase tracking-wide text-gray-500">From</label>
                  <div className="mt-1 flex items-center gap-2">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: moveSourceResource.color }}
                    />
                    <span className="font-medium text-gray-900">{moveSourceResource.name}</span>
                  </div>
                  <p className="mt-1 text-sm text-gray-600">
                    {moveTarget.originalStartDate.toLocaleDateString('default', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </p>
                </div>

                {/* Arrow */}
                <div className="flex justify-center">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100">
                    <ChevronRight className="h-5 w-5 text-gray-500 rotate-90" />
                  </div>
                </div>

                {/* To */}
                <div>
                  <label className="text-xs font-medium uppercase tracking-wide text-gray-500">To</label>
                  <div className="mt-1 flex items-center gap-2">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: moveTargetResource.color }}
                    />
                    <span className="font-medium text-gray-900">{moveTargetResource.name}</span>
                    {moveTarget.targetResourceId !== moveTarget.originalResourceId && (
                      <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                        Changed
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-gray-600">
                    {moveTarget.targetDate.toLocaleDateString('default', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                    {moveTarget.daysDiff !== 0 && (
                      <span className="ml-2 text-blue-600">
                        ({moveTarget.daysDiff > 0 ? '+' : ''}{moveTarget.daysDiff} days)
                      </span>
                    )}
                  </p>
                </div>
              </div>

              {/* Info Note */}
              <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3">
                <AlertCircle className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-amber-800">
                  This action will update the booking dates and resource assignment. The change will be recorded in the audit log.
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 border-t border-gray-200 px-6 py-4">
              <button
                onClick={handleCancelMove}
                disabled={isMovingBooking}
                className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmMove}
                disabled={isMovingBooking}
                className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-[#06251c] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0a3d2e] disabled:opacity-70"
              >
                {isMovingBooking ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Moving...
                  </>
                ) : (
                  <>
                    <Move className="h-4 w-4" />
                    Confirm Move
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Resize Confirmation Modal */}
      {showResizeConfirmation && resizeTarget && resizeBookingData && resizeBookingResource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={handleCancelResize}
          />

          {/* Modal */}
          <div className="relative w-full bg-white rounded-xl shadow-2xl sm:w-[450px] max-h-[90vh] overflow-y-auto m-4">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                  <GripVertical className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Resize Booking</h3>
                  <p className="text-sm text-gray-500">Confirm duration change</p>
                </div>
              </div>
              <button
                onClick={handleCancelResize}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Booking Info */}
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                <p className="font-medium text-gray-900">{resizeBookingData.guestName}</p>
                <p className="text-sm text-gray-500">{resizeBookingData.confirmationNumber}</p>
                <div className="mt-2 flex items-center gap-2">
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: resizeBookingResource.color }}
                  />
                  <span className="text-sm text-gray-600">{resizeBookingResource.name}</span>
                </div>
              </div>

              {/* Duration Change Details */}
              <div className="space-y-4">
                {/* Original Duration */}
                <div>
                  <label className="text-xs font-medium uppercase tracking-wide text-gray-500">Original {labels.checkOutLabel}</label>
                  <p className="mt-1 font-medium text-gray-900">
                    {resizeTarget.originalEndDate.toLocaleDateString('default', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </p>
                  <p className="text-sm text-gray-600">
                    {Math.ceil((resizeTarget.originalEndDate.getTime() - resizeBookingData.startDate.getTime()) / (1000 * 60 * 60 * 24))} nights
                  </p>
                </div>

                {/* Arrow */}
                <div className="flex justify-center">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100">
                    <ChevronRight className="h-5 w-5 text-gray-500 rotate-90" />
                  </div>
                </div>

                {/* New Duration */}
                <div>
                  <label className="text-xs font-medium uppercase tracking-wide text-gray-500">New {labels.checkOutLabel}</label>
                  <p className="mt-1 font-medium text-gray-900">
                    {resizeTarget.newEndDate.toLocaleDateString('default', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                    <span className="ml-2 text-blue-600">
                      ({resizeTarget.daysDiff > 0 ? '+' : ''}{resizeTarget.daysDiff} day{Math.abs(resizeTarget.daysDiff) !== 1 ? 's' : ''})
                    </span>
                  </p>
                  <p className="text-sm text-gray-600">
                    {Math.ceil((resizeTarget.newEndDate.getTime() - resizeBookingData.startDate.getTime()) / (1000 * 60 * 60 * 24))} nights
                  </p>
                </div>
              </div>

              {/* Info Note */}
              <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3">
                <AlertCircle className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-amber-800">
                  This action will {resizeTarget.daysDiff > 0 ? 'extend' : 'shorten'} the booking duration.
                  {resizeTarget.daysDiff > 0 ? ' Additional charges may apply.' : ' Refund policies may apply.'}
                  The change will be recorded in the audit log.
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 border-t border-gray-200 px-6 py-4">
              <button
                onClick={handleCancelResize}
                disabled={isResizingBooking}
                className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmResize}
                disabled={isResizingBooking}
                className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-[#06251c] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0a3d2e] disabled:opacity-70"
              >
                {isResizingBooking ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <GripVertical className="h-4 w-4" />
                    Confirm Resize
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Context Menu */}
      {contextMenu && contextMenuBooking && contextMenuResource && (
        <div
          className="fixed z-50 min-w-48 bg-white rounded-lg shadow-xl border border-gray-200 py-1 animate-in fade-in zoom-in-95 duration-150"
          style={{
            left: Math.min(contextMenu.x, window.innerWidth - 200),
            top: Math.min(contextMenu.y, window.innerHeight - 300),
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Booking Info Header */}
          <div className="px-3 py-2 border-b border-gray-100">
            <p className="font-medium text-sm text-gray-900">{contextMenuBooking.guestName}</p>
            <p className="text-xs text-gray-500">{contextMenuBooking.confirmationNumber}</p>
            <div className="flex items-center gap-1 mt-1">
              <div
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: contextMenuResource.color }}
              />
              <span className="text-xs text-gray-500">{contextMenuResource.name}</span>
            </div>
          </div>

          {/* Menu Items */}
          <div className="py-1">
            <button
              onClick={handleViewDetails}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <Eye className="h-4 w-4 text-gray-500" />
              View Details
            </button>
            <button
              onClick={handleEditBooking}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <Edit3 className="h-4 w-4 text-gray-500" />
              Edit Booking
            </button>
            <button
              onClick={handleCopyLink}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <Link2 className="h-4 w-4 text-gray-500" />
              {copiedLink ? 'Link Copied!' : 'Copy Link'}
            </button>
          </div>

          {/* Status Change Section */}
          <div className="border-t border-gray-100 py-1">
            <div className="px-3 py-1.5">
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Change Status</span>
            </div>
            {contextMenuBooking.status !== 'confirmed' && (
              <button
                onClick={() => handleChangeStatus('confirmed')}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <CheckSquare className="h-4 w-4 text-green-600" />
                Confirm
              </button>
            )}
            {contextMenuBooking.status !== 'active' && contextMenuBooking.status !== 'cancelled' && (
              <button
                onClick={() => handleChangeStatus('active')}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <PlayCircle className="h-4 w-4 text-blue-600" />
                Check In
              </button>
            )}
            {contextMenuBooking.status === 'active' && (
              <button
                onClick={() => handleChangeStatus('completed')}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <CheckCircle className="h-4 w-4 text-purple-600" />
                Check Out
              </button>
            )}
          </div>

          {/* Cancel Section */}
          {contextMenuBooking.status !== 'cancelled' && contextMenuBooking.status !== 'completed' && (
            <div className="border-t border-gray-100 py-1">
              <button
                onClick={handleInitiateCancel}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                <XCircle className="h-4 w-4" />
                Cancel Booking
              </button>
            </div>
          )}
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {showCancelConfirmation && cancellingBookingData && cancellingBookingResource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={handleCancelCancelFlow}
          />

          {/* Modal */}
          <div className="relative w-full bg-white rounded-xl shadow-2xl sm:w-[450px] max-h-[90vh] overflow-y-auto m-4">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
                  <XCircle className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Cancel Booking</h3>
                  <p className="text-sm text-gray-500">This action cannot be undone</p>
                </div>
              </div>
              <button
                onClick={handleCancelCancelFlow}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Booking Info */}
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                <p className="font-medium text-gray-900">{cancellingBookingData.guestName}</p>
                <p className="text-sm text-gray-500">{cancellingBookingData.confirmationNumber}</p>
                <div className="mt-2 flex items-center gap-2">
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: cancellingBookingResource.color }}
                  />
                  <span className="text-sm text-gray-600">{cancellingBookingResource.name}</span>
                </div>
                <p className="mt-2 text-sm text-gray-600">
                  {cancellingBookingData.startDate.toLocaleDateString('default', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                  })} - {cancellingBookingData.endDate.toLocaleDateString('default', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                  })}
                </p>
              </div>

              {/* Warning */}
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3">
                <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-red-800">
                  <p className="font-medium">Are you sure you want to cancel this booking?</p>
                  <p className="mt-1">This will free up the resource and notify the guest. Refund policies may apply based on your settings.</p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 border-t border-gray-200 px-6 py-4">
              <button
                onClick={handleCancelCancelFlow}
                disabled={isCancellingBooking}
                className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Keep Booking
              </button>
              <button
                onClick={handleConfirmCancel}
                disabled={isCancellingBooking}
                className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-70"
              >
                {isCancellingBooking ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Cancelling...
                  </>
                ) : (
                  <>
                    <Ban className="h-4 w-4" />
                    Cancel Booking
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Block Error Toast */}
      {/* Resource Context Menu */}
      {resourceContextMenu && (
        <div
          className="fixed z-50 min-w-48 bg-white rounded-lg shadow-xl border border-gray-200 py-1 animate-in fade-in zoom-in-95 duration-150 dark:bg-gray-800 dark:border-gray-700"
          style={{
            left: Math.min(resourceContextMenu.x, window.innerWidth - 200),
            top: Math.min(resourceContextMenu.y, window.innerHeight - 200),
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Resource Info Header */}
          <div className="px-3 py-2 border-b border-gray-100 dark:border-gray-700">
            <p className="font-medium text-sm text-gray-900 dark:text-white">{resourceContextMenu.resourceName}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Resource Options</p>
          </div>

          {/* Menu Items */}
          <div className="py-1">
            <button
              onClick={handleReportMaintenanceIssue}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors dark:text-gray-300 dark:hover:bg-gray-700"
            >
              <Wrench className="h-4 w-4 text-orange-500" />
              Report Maintenance Issue
            </button>
            <button
              onClick={() => {
                router.push(`/admin/resources/${resourceContextMenu.resourceId}`);
                setResourceContextMenu(null);
              }}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors dark:text-gray-300 dark:hover:bg-gray-700"
            >
              <Eye className="h-4 w-4 text-gray-500" />
              View Resource
            </button>
            <button
              onClick={() => {
                router.push(`/admin/blocks?resource=${resourceContextMenu.resourceId}`);
                setResourceContextMenu(null);
              }}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors dark:text-gray-300 dark:hover:bg-gray-700"
            >
              <Ban className="h-4 w-4 text-gray-500" />
              Manage Blocks
            </button>
          </div>
        </div>
      )}

      {/* Maintenance Issue Modal */}
      {showMaintenanceModal && maintenanceResource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => {
              setShowMaintenanceModal(false);
              setMaintenanceResource(null);
              setMaintenanceForm({ title: '', description: '', priority: 'medium' });
            }}
          />

          {/* Modal */}
          <div className="relative w-full bg-white rounded-xl shadow-2xl sm:w-[500px] max-h-[90vh] overflow-y-auto m-4 dark:bg-gray-800">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 dark:bg-orange-900/30">
                  <Wrench className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Report Maintenance Issue</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{maintenanceResource.resourceName}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowMaintenanceModal(false);
                  setMaintenanceResource(null);
                  setMaintenanceForm({ title: '', description: '', priority: 'medium' });
                }}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              {/* Issue Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Issue Title *
                </label>
                <input
                  type="text"
                  value={maintenanceForm.title}
                  onChange={(e) => setMaintenanceForm(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Brief description of the issue"
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Description
                </label>
                <textarea
                  value={maintenanceForm.description}
                  onChange={(e) => setMaintenanceForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Detailed description of the issue..."
                  rows={3}
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
                />
              </div>

              {/* Priority */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Priority *
                </label>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {(['low', 'medium', 'high', 'urgent'] as const).map(priority => {
                    const priorityIcons = {
                      low: ArrowDown,
                      medium: Minus,
                      high: ArrowUp,
                      urgent: AlertTriangle,
                    };
                    const priorityLabels = {
                      low: 'Low',
                      medium: 'Medium',
                      high: 'High',
                      urgent: 'Urgent',
                    };
                    const Icon = priorityIcons[priority];
                    return (
                      <button
                        key={priority}
                        type="button"
                        onClick={() => setMaintenanceForm(prev => ({ ...prev, priority }))}
                        className={`flex flex-col items-center gap-1 rounded-lg border-2 p-2 transition-colors ${
                          maintenanceForm.priority === priority
                            ? 'border-[#06251c] bg-[#06251c]/5 dark:border-[#c8a75a] dark:bg-[#c8a75a]/10'
                            : 'border-gray-200 hover:border-gray-300 dark:border-gray-600 dark:hover:border-gray-500'
                        }`}
                      >
                        <Icon className={`h-4 w-4 ${maintenanceForm.priority === priority ? 'text-[#06251c] dark:text-[#c8a75a]' : 'text-gray-500'}`} />
                        <span className={`text-xs font-medium ${maintenanceForm.priority === priority ? 'text-[#06251c] dark:text-[#c8a75a]' : 'text-gray-600 dark:text-gray-400'}`}>
                          {priorityLabels[priority]}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {maintenanceForm.priority === 'urgent' && (
                  <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                    Urgent tickets will automatically create a block on this resource
                  </p>
                )}
              </div>

              {/* Photo Upload Placeholder */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Photo (optional)
                </label>
                <div className="mt-2 flex items-center justify-center rounded-lg border-2 border-dashed border-gray-200 p-6 dark:border-gray-600">
                  <div className="text-center">
                    <Camera className="mx-auto h-8 w-8 text-gray-400" />
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                      Click to upload or drag and drop
                    </p>
                    <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                      PNG, JPG up to 10MB
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4 dark:border-gray-700">
              <button
                onClick={() => {
                  setShowMaintenanceModal(false);
                  setMaintenanceResource(null);
                  setMaintenanceForm({ title: '', description: '', priority: 'medium' });
                }}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitMaintenance}
                disabled={!maintenanceForm.title || isSubmittingMaintenance}
                className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0a3d2e] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#c8a75a] dark:text-gray-900 dark:hover:bg-[#d4b86a]"
              >
                {isSubmittingMaintenance && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit Ticket
              </button>
            </div>
          </div>
        </div>
      )}

      {blockError && blockError.show && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 fade-in duration-300">
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 shadow-lg" style={{ maxWidth: '400px' }}>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100 flex-shrink-0">
              <AlertCircle className="h-4 w-4 text-red-600" />
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-red-800">Cannot Create Booking</h4>
              <p className="mt-1 text-sm text-red-700">
                <span className="font-medium">{blockError.resourceName}</span> is blocked for{' '}
                <span className="font-medium">{blockError.blockType}</span>
              </p>
              <p className="mt-1 text-sm text-red-600">
                Reason: {blockError.blockReason}
              </p>
              <p className="mt-2 text-xs text-red-500">
                Remove the block from the Blocks page to allow bookings.
              </p>
            </div>
            <button
              onClick={() => setBlockError(null)}
              className="text-red-400 hover:text-red-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CalendarPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    }>
      <CalendarPageContent />
    </Suspense>
  );
}
