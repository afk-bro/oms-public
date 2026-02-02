'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  DollarSign,
  AlertTriangle,
  ChevronRight,
  Clock,
  MapPin,
  CalendarPlus,
  Square,
  Search,
  X,
  FileText,
  User,
  MapPinned,
  Settings2,
  GripVertical,
  Eye,
  EyeOff,
  RotateCcw,
  Check,
  Maximize2,
  Minimize2,
  Zap,
  CalendarDays,
  Tag,
  Percent,
  Star,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useOrgSettings } from '@/lib/context/org-settings';
import { formatDateInTimezone, getTimezoneDisplay } from '@/lib/utils';
import { useCurrentOrganization } from '@/lib/hooks/useCurrentOrganization';
import {
  getResourcesByOrganization,
  getResourceTypesByOrganization,
  getBookingsByOrganization,
  getBlocksByOrganization,
  getGapsForOrganization,
  getPromotedGaps,
  promoteGap,
  getGapFillStats,
  type GapNight,
  type PromotedGap,
} from '@/lib/data/mock-data';
import {
  getSurveyResponses,
  calculateNPS,
  getNPSBreakdown,
  getAverageRating,
  getResponseRate,
  getRecentResponses,
  getNPSCategory,
  type SurveyResponse,
} from '@/lib/data/survey-store';
import { getPendingOverbookingCount } from '@/lib/data/overbooking-store';

// Helper function to generate organization-specific stats
function generateOrgStats(orgId: string) {
  const resources = getResourcesByOrganization(orgId);
  const resourceTypes = getResourceTypesByOrganization(orgId);
  const bookings = getBookingsByOrganization(orgId);
  const blocks = getBlocksByOrganization(orgId);

  // Calculate occupancy by resource type
  const byType = resourceTypes.map(type => {
    const typeResources = resources.filter(r => r.typeId === type.id);
    const typeBookings = bookings.filter(b => {
      const resource = resources.find(r => r.id === b.resourceId);
      return resource && resource.typeId === type.id &&
             (b.status === 'confirmed' || b.status === 'active');
    });
    const total = typeResources.length;
    const occupied = Math.min(typeBookings.length, total);
    const occupancy = total > 0 ? Math.round((occupied / total) * 100) : 0;
    return { name: type.name, occupancy, total, occupied };
  });

  // Calculate overall occupancy
  const totalResources = resources.length;
  const totalOccupied = byType.reduce((sum, t) => sum + t.occupied, 0);
  const currentOccupancy = totalResources > 0 ? Math.round((totalOccupied / totalResources) * 100) : 0;

  // Calculate revenue from bookings
  const totalRevenue = bookings
    .filter(b => b.status !== 'cancelled')
    .reduce((sum, b) => sum + (b.totalAmount || 0), 0);

  // Recent activity from bookings
  const recentActivity = bookings.slice(0, 5).map((b, i) => ({
    id: i + 1,
    action: 'Booking created',
    entity: `#${b.confirmationNumber}`,
    user: b.guestName,
    time: `${(i + 1) * 5} min ago`,
  }));

  // Pending bookings
  const pendingBookings = bookings.filter(b => b.status === 'pending').length;
  const activeBookings = bookings.filter(b => b.status === 'active' || b.status === 'confirmed').length;
  const upcomingBlocks = blocks.length;

  return {
    today: {
      checkIns: Math.min(activeBookings, 4),
      checkOuts: Math.min(Math.floor(activeBookings / 2), 2),
      active: activeBookings,
      newBookings: Math.min(bookings.length, 3),
    },
    occupancy: {
      current: currentOccupancy,
      change: 5.2,
      byType,
    },
    revenue: {
      today: Math.round(totalRevenue / 7),
      week: Math.round(totalRevenue / 4),
      month: totalRevenue,
      outstanding: Math.round(totalRevenue * 0.1),
      change: 12.5,
    },
    pendingActions: [
      { type: 'pending', count: pendingBookings, label: 'Pending Bookings' },
      { type: 'unassigned', count: Math.max(0, pendingBookings - 1), label: 'Unassigned Bookings' },
      { type: 'overbooking', count: getPendingOverbookingCount(orgId), label: 'Overbooked - Pending', href: '/admin/settings/overbooking?tab=pending' },
      { type: 'payment', count: Math.min(1, pendingBookings), label: 'Payment Failures' },
      { type: 'blocks', count: upcomingBlocks, label: 'Upcoming Blocks' },
      { type: 'turnovers', count: Math.max(1, Math.floor(activeBookings / 4)), label: 'Pending Turnovers' },
    ],
    recentActivity: recentActivity.length > 0 ? recentActivity : [
      { id: 1, action: 'No recent activity', entity: '', user: 'System', time: 'Just now' },
    ],
    forecast: [
      { day: 'Mon', occupancy: Math.min(100, currentOccupancy - 5) },
      { day: 'Tue', occupancy: Math.min(100, currentOccupancy) },
      { day: 'Wed', occupancy: Math.min(100, currentOccupancy + 5) },
      { day: 'Thu', occupancy: Math.min(100, currentOccupancy + 10) },
      { day: 'Fri', occupancy: Math.min(100, currentOccupancy + 15) },
      { day: 'Sat', occupancy: Math.min(100, currentOccupancy + 20) },
      { day: 'Sun', occupancy: Math.min(100, currentOccupancy + 10) },
    ],
  };
}

// Widget configuration type
interface WidgetConfig {
  id: string;
  name: string;
  visible: boolean;
  size: 'normal' | 'wide'; // wide = spans 2 columns
  order: number;
}

// Default widget configuration
const DEFAULT_WIDGETS: WidgetConfig[] = [
  { id: 'today-summary', name: 'Today Summary', visible: true, size: 'normal', order: 0 },
  { id: 'occupancy', name: 'Current Occupancy', visible: true, size: 'normal', order: 1 },
  { id: 'revenue', name: 'Revenue', visible: true, size: 'normal', order: 2 },
  { id: 'pending-actions', name: 'Pending Actions', visible: true, size: 'normal', order: 3 },
  { id: 'gap-nights', name: 'Gap Nights', visible: true, size: 'normal', order: 4 },
  { id: 'forecast', name: '7-Day Forecast', visible: true, size: 'wide', order: 5 },
  { id: 'recent-activity', name: 'Recent Activity', visible: true, size: 'normal', order: 6 },
  { id: 'nps-score', name: 'NPS Score', visible: true, size: 'normal', order: 7 },
];

// LocalStorage key for dashboard layout
const DASHBOARD_LAYOUT_KEY = 'oms-dashboard-layout';

// Load saved layout from localStorage
function loadSavedLayout(): WidgetConfig[] {
  if (typeof window === 'undefined') return DEFAULT_WIDGETS;
  try {
    const saved = localStorage.getItem(DASHBOARD_LAYOUT_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      // Merge with defaults to ensure all widgets exist
      return DEFAULT_WIDGETS.map(defaultWidget => {
        const savedWidget = parsed.find((w: WidgetConfig) => w.id === defaultWidget.id);
        return savedWidget ? { ...defaultWidget, ...savedWidget } : defaultWidget;
      });
    }
  } catch {
    console.error('Failed to load dashboard layout');
  }
  return DEFAULT_WIDGETS;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [currentTime, setCurrentTime] = useState(new Date());

  // Dashboard customization state
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [widgets, setWidgets] = useState<WidgetConfig[]>(DEFAULT_WIDGETS);
  const [draggedWidget, setDraggedWidget] = useState<string | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showSavedMessage, setShowSavedMessage] = useState(false);

  // Load saved layout on mount
  useEffect(() => {
    setWidgets(loadSavedLayout());
  }, []);

  // Get current organization for multi-tenancy
  const currentOrg = useCurrentOrganization();

  // Generate organization-specific stats
  const stats = useMemo(() => generateOrgStats(currentOrg.id), [currentOrg.id]);

  // Get organization settings including timezone
  const { settings: orgSettings } = useOrgSettings();
  const timezone = orgSettings.timezone;
  const timezoneInfo = getTimezoneDisplay(timezone);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{
    id: string;
    type: string;
    title: string;
    subtitle: string;
    href: string;
  }[]>([]);
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Organization-specific searchable data
  const searchableBookings = useMemo(() => {
    const orgBookings = getBookingsByOrganization(currentOrg.id);
    const orgResources = getResourcesByOrganization(currentOrg.id);
    return orgBookings.map(b => {
      const resource = orgResources.find(r => r.id === b.resourceId);
      return {
        id: b.id,
        confirmationNumber: b.confirmationNumber,
        guestName: b.guestName,
        email: b.guestEmail,
        phone: '(555) 123-4567', // Placeholder phone
        resource: resource?.name || 'Unknown',
        resourceType: resource?.typeName || 'Unknown',
      };
    });
  }, [currentOrg.id]);

  const searchableResources = useMemo(() => {
    const orgResources = getResourcesByOrganization(currentOrg.id);
    return orgResources.map(r => ({
      id: r.id,
      name: r.name,
      type: r.typeName,
      code: r.name.replace(/\s+/g, '').toUpperCase().slice(0, 4),
    }));
  }, [currentOrg.id]);

  // Gap nights data
  const gapNights = useMemo(() => getGapsForOrganization(currentOrg.id), [currentOrg.id]);
  const promotedGapsData = useMemo(() => getPromotedGaps(currentOrg.id), [currentOrg.id]);
  const gapStats = useMemo(() => getGapFillStats(currentOrg.id), [currentOrg.id]);

  // Gap nights modal state
  const [showGapsModal, setShowGapsModal] = useState(false);
  const [selectedGap, setSelectedGap] = useState<GapNight | null>(null);
  const [promoteDiscount, setPromoteDiscount] = useState(20);
  const [promotedGapsList, setPromotedGapsList] = useState<PromotedGap[]>(promotedGapsData);

  // Handle promoting a gap
  const handlePromoteGap = (gap: GapNight) => {
    const promoted = promoteGap(gap, promoteDiscount);
    setPromotedGapsList([...promotedGapsList, promoted]);
    setSelectedGap(null);
    setPromoteDiscount(gap.suggestedDiscount);
  };

  // Search handler
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }

    const q = query.toLowerCase();
    const results: typeof searchResults = [];

    // Search bookings by confirmation number, guest name, email, phone
    searchableBookings.forEach(booking => {
      if (
        booking.confirmationNumber.toLowerCase().includes(q) ||
        booking.guestName.toLowerCase().includes(q) ||
        booking.email.toLowerCase().includes(q) ||
        booking.phone.includes(q) ||
        booking.resource.toLowerCase().includes(q)
      ) {
        results.push({
          id: booking.id,
          type: 'booking',
          title: `#${booking.confirmationNumber}`,
          subtitle: `${booking.guestName} - ${booking.resource}`,
          href: `/admin/bookings?search=${encodeURIComponent(booking.confirmationNumber)}`,
        });
      }
    });

    // Search resources by name, type, or code
    searchableResources.forEach(resource => {
      if (
        resource.name.toLowerCase().includes(q) ||
        resource.type.toLowerCase().includes(q) ||
        resource.code.toLowerCase().includes(q)
      ) {
        results.push({
          id: resource.id,
          type: 'resource',
          title: resource.name,
          subtitle: resource.type,
          href: '/admin/resources',
        });
      }
    });

    // Also add guest results for unique guests
    const addedGuests = new Set<string>();
    searchableBookings.forEach(booking => {
      if (
        (booking.guestName.toLowerCase().includes(q) ||
         booking.email.toLowerCase().includes(q) ||
         booking.phone.includes(q)) &&
        !addedGuests.has(booking.email)
      ) {
        addedGuests.add(booking.email);
        results.push({
          id: `guest-${booking.id}`,
          type: 'guest',
          title: booking.guestName,
          subtitle: booking.email,
          href: `/admin/bookings?search=${encodeURIComponent(booking.guestName)}`,
        });
      }
    });

    // Limit results to prevent overwhelming UI
    setSearchResults(results.slice(0, 10));
  };

  // Close search on escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowSearch(false);
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowSearch(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Widget customization functions
  const toggleWidgetVisibility = (widgetId: string) => {
    setWidgets(prev => prev.map(w =>
      w.id === widgetId ? { ...w, visible: !w.visible } : w
    ));
    setHasUnsavedChanges(true);
  };

  const toggleWidgetSize = (widgetId: string) => {
    setWidgets(prev => prev.map(w =>
      w.id === widgetId ? { ...w, size: w.size === 'normal' ? 'wide' : 'normal' } : w
    ));
    setHasUnsavedChanges(true);
  };

  const handleDragStart = (widgetId: string) => {
    setDraggedWidget(widgetId);
  };

  const handleDragOver = (e: React.DragEvent, targetWidgetId: string) => {
    e.preventDefault();
    if (!draggedWidget || draggedWidget === targetWidgetId) return;
  };

  const handleDrop = (e: React.DragEvent, targetWidgetId: string) => {
    e.preventDefault();
    if (!draggedWidget || draggedWidget === targetWidgetId) return;

    const currentDraggedWidget = draggedWidget; // Capture the value before async update

    setWidgets(prev => {
      const draggedIndex = prev.findIndex(w => w.id === currentDraggedWidget);
      const targetIndex = prev.findIndex(w => w.id === targetWidgetId);

      if (draggedIndex === -1 || targetIndex === -1) return prev;

      // Swap orders
      const newWidgets = [...prev];
      const srcWidget = newWidgets[draggedIndex];
      const destWidget = newWidgets[targetIndex];

      if (!srcWidget || !destWidget) return prev;

      const srcOrder = srcWidget.order;
      srcWidget.order = destWidget.order;
      destWidget.order = srcOrder;

      return newWidgets.sort((a, b) => a.order - b.order);
    });

    setDraggedWidget(null);
    setHasUnsavedChanges(true);
  };

  const handleDragEnd = () => {
    setDraggedWidget(null);
  };

  const saveLayout = () => {
    localStorage.setItem(DASHBOARD_LAYOUT_KEY, JSON.stringify(widgets));
    setHasUnsavedChanges(false);
    setShowSavedMessage(true);
    setTimeout(() => setShowSavedMessage(false), 2000);
  };

  const resetLayout = () => {
    setWidgets(DEFAULT_WIDGETS);
    localStorage.removeItem(DASHBOARD_LAYOUT_KEY);
    setHasUnsavedChanges(false);
  };

  // Helper to get widget config
  const getWidget = (id: string) => widgets.find(w => w.id === id);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
            Dashboard
          </h1>
          <div className="mt-1 flex items-center gap-3">
            <p className="text-gray-500 dark:text-gray-400">
              {formatDateInTimezone(currentTime, timezone, {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </p>
            <span className="inline-flex items-center gap-1 rounded-md bg-gray-100 dark:bg-gray-700 px-2 py-0.5 text-xs font-medium text-gray-600 dark:text-gray-300" title={`All times displayed in ${timezoneInfo.name}`}>
              <Clock className="h-3 w-3" />
              {timezoneInfo.abbr}
            </span>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex gap-2">
          {!isCustomizing && (
            <>
              <Link
                href="/admin/bookings?action=new"
                className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0a3d2e] dark:bg-[#c8a75a] dark:text-[#06251c] dark:hover:bg-[#b8974a]"
              >
                <CalendarPlus className="h-4 w-4" />
                New Booking
              </Link>
              <Link
                href="/admin/blocks?action=new"
                className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                <Square className="h-4 w-4" />
                New Block
              </Link>
              <button
                onClick={() => setShowSearch(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                <Search className="h-4 w-4" />
                Search
              </button>
            </>
          )}
          <button
            onClick={() => setIsCustomizing(!isCustomizing)}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors ${
              isCustomizing
                ? 'border-blue-500 bg-blue-50 text-blue-700 dark:border-blue-400 dark:bg-blue-900/30 dark:text-blue-300'
                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
            }`}
          >
            <Settings2 className="h-4 w-4" />
            {isCustomizing ? 'Done Customizing' : 'Customize Dashboard'}
          </button>
        </div>
      </div>

      {/* Customization Toolbar */}
      {isCustomizing && (
        <div className="rounded-xl border-2 border-dashed border-blue-300 bg-blue-50 p-4 dark:border-blue-600 dark:bg-blue-900/20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-medium text-blue-900 dark:text-blue-100">Customize Dashboard</h3>
              <p className="text-sm text-blue-700 dark:text-blue-300">
                Drag widgets to reorder, toggle visibility, or resize them
              </p>
            </div>
            <div className="flex items-center gap-2">
              {showSavedMessage && (
                <span className="flex items-center gap-1 text-sm text-green-600 dark:text-green-400">
                  <Check className="h-4 w-4" />
                  Layout saved!
                </span>
              )}
              <button
                onClick={resetLayout}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                <RotateCcw className="h-4 w-4" />
                Reset to Default
              </button>
              <button
                onClick={saveLayout}
                disabled={!hasUnsavedChanges}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Check className="h-4 w-4" />
                Save Layout
              </button>
            </div>
          </div>

          {/* Widget Visibility Controls */}
          <div className="mt-4 flex flex-wrap gap-2">
            {widgets.map(widget => (
              <button
                key={widget.id}
                onClick={() => toggleWidgetVisibility(widget.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  widget.visible
                    ? 'bg-white text-gray-700 border border-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600'
                    : 'bg-gray-200 text-gray-500 dark:bg-gray-800 dark:text-gray-500'
                }`}
              >
                {widget.visible ? (
                  <Eye className="h-3.5 w-3.5" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5" />
                )}
                {widget.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Today Summary */}
        {getWidget('today-summary')?.visible && (
          <div
            draggable={isCustomizing}
            onDragStart={() => handleDragStart('today-summary')}
            onDragOver={(e) => handleDragOver(e, 'today-summary')}
            onDrop={(e) => handleDrop(e, 'today-summary')}
            onDragEnd={handleDragEnd}
            className={`rounded-xl border bg-white p-5 shadow-sm dark:bg-gray-800 ${
              isCustomizing
                ? 'border-blue-300 cursor-move ring-2 ring-blue-200 dark:ring-blue-800'
                : 'border-gray-200 dark:border-gray-700'
            } ${draggedWidget === 'today-summary' ? 'opacity-50' : ''} ${
              getWidget('today-summary')?.size === 'wide' ? 'sm:col-span-2' : ''
            }`}
          >
            {isCustomizing && (
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-blue-200 dark:border-blue-700">
                <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                  <GripVertical className="h-4 w-4" />
                  <span className="text-xs font-medium">Drag to reorder</span>
                </div>
                <button
                  onClick={() => toggleWidgetSize('today-summary')}
                  className="p-1 rounded hover:bg-blue-100 dark:hover:bg-blue-900/50"
                  title={getWidget('today-summary')?.size === 'wide' ? 'Shrink widget' : 'Expand widget'}
                >
                  {getWidget('today-summary')?.size === 'wide' ? (
                    <Minimize2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  ) : (
                    <Maximize2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  )}
                </button>
              </div>
            )}
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Today Summary</h3>
              <Calendar className="h-5 w-5 text-gray-400" />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <Link href="/admin/bookings?filter=check-in-today" className="group">
                <p className="text-2xl font-bold text-gray-900 group-hover:text-[#06251c] dark:text-white dark:group-hover:text-[#c8a75a]">
                  {stats.today.checkIns}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Check-ins</p>
              </Link>
              <Link href="/admin/bookings?filter=check-out-today" className="group">
                <p className="text-2xl font-bold text-gray-900 group-hover:text-[#06251c] dark:text-white dark:group-hover:text-[#c8a75a]">
                  {stats.today.checkOuts}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Check-outs</p>
              </Link>
              <Link href="/admin/bookings?filter=active" className="group">
                <p className="text-2xl font-bold text-gray-900 group-hover:text-[#06251c] dark:text-white dark:group-hover:text-[#c8a75a]">
                  {stats.today.active}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Active</p>
              </Link>
              <Link href="/admin/bookings?filter=new-today" className="group">
                <p className="text-2xl font-bold text-gray-900 group-hover:text-[#06251c] dark:text-white dark:group-hover:text-[#c8a75a]">
                  {stats.today.newBookings}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">New today</p>
              </Link>
            </div>
          </div>
        )}

        {/* Occupancy */}
        {getWidget('occupancy')?.visible && (
          <div
            draggable={isCustomizing}
            onDragStart={() => handleDragStart('occupancy')}
            onDragOver={(e) => handleDragOver(e, 'occupancy')}
            onDrop={(e) => handleDrop(e, 'occupancy')}
            onDragEnd={handleDragEnd}
            className={`rounded-xl border bg-white p-5 shadow-sm dark:bg-gray-800 ${
              isCustomizing
                ? 'border-blue-300 cursor-move ring-2 ring-blue-200 dark:ring-blue-800'
                : 'border-gray-200 dark:border-gray-700'
            } ${draggedWidget === 'occupancy' ? 'opacity-50' : ''} ${
              getWidget('occupancy')?.size === 'wide' ? 'sm:col-span-2' : ''
            }`}
          >
            {isCustomizing && (
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-blue-200 dark:border-blue-700">
                <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                  <GripVertical className="h-4 w-4" />
                  <span className="text-xs font-medium">Drag to reorder</span>
                </div>
                <button
                  onClick={() => toggleWidgetSize('occupancy')}
                  className="p-1 rounded hover:bg-blue-100 dark:hover:bg-blue-900/50"
                  title={getWidget('occupancy')?.size === 'wide' ? 'Shrink widget' : 'Expand widget'}
                >
                  {getWidget('occupancy')?.size === 'wide' ? (
                    <Minimize2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  ) : (
                    <Maximize2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  )}
                </button>
              </div>
            )}
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Current Occupancy</h3>
              <MapPin className="h-5 w-5 text-gray-400" />
            </div>
            <div className="mt-4">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-gray-900 dark:text-white">
                  {stats.occupancy.current}%
                </span>
                <span className={`flex items-center text-sm ${stats.occupancy.change >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                  {stats.occupancy.change >= 0 ? (
                    <ArrowUpRight className="h-4 w-4" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4" />
                  )}
                  {Math.abs(stats.occupancy.change)}%
                </span>
              </div>
              {/* Mini bar chart */}
              <div className="mt-4 space-y-2">
                {stats.occupancy.byType.map((type) => (
                  <div key={type.name} className="text-xs">
                    <div className="flex justify-between text-gray-500 dark:text-gray-400">
                      <span>{type.name}</span>
                      <span>{type.occupied}/{type.total}</span>
                    </div>
                    <div className="mt-1 h-1.5 rounded-full bg-gray-100 dark:bg-gray-700">
                      <div
                        className="h-1.5 rounded-full bg-[#06251c] dark:bg-[#c8a75a]"
                        style={{ width: `${type.occupancy}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Revenue */}
        {getWidget('revenue')?.visible && (
          <div
            draggable={isCustomizing}
            onDragStart={() => handleDragStart('revenue')}
            onDragOver={(e) => handleDragOver(e, 'revenue')}
            onDrop={(e) => handleDrop(e, 'revenue')}
            onDragEnd={handleDragEnd}
            className={`rounded-xl border bg-white p-5 shadow-sm dark:bg-gray-800 ${
              isCustomizing
                ? 'border-blue-300 cursor-move ring-2 ring-blue-200 dark:ring-blue-800'
                : 'border-gray-200 dark:border-gray-700'
            } ${draggedWidget === 'revenue' ? 'opacity-50' : ''} ${
              getWidget('revenue')?.size === 'wide' ? 'sm:col-span-2' : ''
            }`}
          >
            {isCustomizing && (
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-blue-200 dark:border-blue-700">
                <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                  <GripVertical className="h-4 w-4" />
                  <span className="text-xs font-medium">Drag to reorder</span>
                </div>
                <button
                  onClick={() => toggleWidgetSize('revenue')}
                  className="p-1 rounded hover:bg-blue-100 dark:hover:bg-blue-900/50"
                  title={getWidget('revenue')?.size === 'wide' ? 'Shrink widget' : 'Expand widget'}
                >
                  {getWidget('revenue')?.size === 'wide' ? (
                    <Minimize2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  ) : (
                    <Maximize2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  )}
                </button>
              </div>
            )}
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Revenue</h3>
              <DollarSign className="h-5 w-5 text-gray-400" />
            </div>
            <div className="mt-4">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-gray-900 dark:text-white">
                  ${stats.revenue.today.toLocaleString()}
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400">today</span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    ${stats.revenue.week.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">This week</p>
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    ${stats.revenue.month.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">This month</p>
                </div>
              </div>
              <Link
                href="/admin/bookings?filter=outstanding"
                className="mt-4 flex items-center justify-between rounded-lg bg-amber-50 p-2 text-sm text-amber-800 hover:bg-amber-100 dark:bg-amber-900/30 dark:text-amber-300 dark:hover:bg-amber-900/50"
              >
                <span>Outstanding: ${stats.revenue.outstanding.toLocaleString()}</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}

        {/* Pending Actions */}
        {getWidget('pending-actions')?.visible && (
          <div
            draggable={isCustomizing}
            onDragStart={() => handleDragStart('pending-actions')}
            onDragOver={(e) => handleDragOver(e, 'pending-actions')}
            onDrop={(e) => handleDrop(e, 'pending-actions')}
            onDragEnd={handleDragEnd}
            className={`rounded-xl border bg-white p-5 shadow-sm dark:bg-gray-800 ${
              isCustomizing
                ? 'border-blue-300 cursor-move ring-2 ring-blue-200 dark:ring-blue-800'
                : 'border-gray-200 dark:border-gray-700'
            } ${draggedWidget === 'pending-actions' ? 'opacity-50' : ''} ${
              getWidget('pending-actions')?.size === 'wide' ? 'sm:col-span-2' : ''
            }`}
          >
            {isCustomizing && (
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-blue-200 dark:border-blue-700">
                <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                  <GripVertical className="h-4 w-4" />
                  <span className="text-xs font-medium">Drag to reorder</span>
                </div>
                <button
                  onClick={() => toggleWidgetSize('pending-actions')}
                  className="p-1 rounded hover:bg-blue-100 dark:hover:bg-blue-900/50"
                  title={getWidget('pending-actions')?.size === 'wide' ? 'Shrink widget' : 'Expand widget'}
                >
                  {getWidget('pending-actions')?.size === 'wide' ? (
                    <Minimize2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  ) : (
                    <Maximize2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  )}
                </button>
              </div>
            )}
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Pending Actions</h3>
              <AlertTriangle className="h-5 w-5 text-amber-500" />
            </div>
            <div className="mt-4 space-y-3">
              {stats.pendingActions.map((action: { type: string; count: number; label: string; href?: string }) => (
                <Link
                  key={action.type}
                  href={action.href || (action.type === 'turnovers' ? '/admin/housekeeping?filter=pending' : `/admin/bookings?filter=${action.type}`)}
                  className="flex items-center justify-between rounded-lg p-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <span className="text-gray-700 dark:text-gray-300">{action.label}</span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    action.type === 'payment'
                      ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                      : action.type === 'turnovers'
                      ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                      : action.type === 'overbooking'
                      ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                      : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                  }`}>
                    {action.count}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Gap Nights Widget */}
        {getWidget('gap-nights')?.visible && (
          <div
            draggable={isCustomizing}
            onDragStart={() => handleDragStart('gap-nights')}
            onDragOver={(e) => handleDragOver(e, 'gap-nights')}
            onDrop={(e) => handleDrop(e, 'gap-nights')}
            onDragEnd={handleDragEnd}
            className={`rounded-xl border bg-white p-5 shadow-sm dark:bg-gray-800 ${
              isCustomizing
                ? 'border-blue-300 cursor-move ring-2 ring-blue-200 dark:ring-blue-800'
                : 'border-gray-200 dark:border-gray-700'
            } ${draggedWidget === 'gap-nights' ? 'opacity-50' : ''} ${
              getWidget('gap-nights')?.size === 'wide' ? 'sm:col-span-2' : ''
            }`}
          >
            {isCustomizing && (
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-blue-200 dark:border-blue-700">
                <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                  <GripVertical className="h-4 w-4" />
                  <span className="text-xs font-medium">Drag to reorder</span>
                </div>
                <button
                  onClick={() => toggleWidgetSize('gap-nights')}
                  className="p-1 rounded hover:bg-blue-100 dark:hover:bg-blue-900/50"
                  title={getWidget('gap-nights')?.size === 'wide' ? 'Shrink widget' : 'Expand widget'}
                >
                  {getWidget('gap-nights')?.size === 'wide' ? (
                    <Minimize2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  ) : (
                    <Maximize2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  )}
                </button>
              </div>
            )}
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Gap Nights</h3>
              <Zap className="h-5 w-5 text-orange-500" />
            </div>
            <div className="mt-4">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-gray-900 dark:text-white">
                  {gapNights.length}
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400">fillable gaps</span>
              </div>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                {promotedGapsList.length} promoted • {gapStats.fillRate}% fill rate
              </p>
              {gapNights.length > 0 && (
                <div className="mt-4 space-y-2">
                  {gapNights.slice(0, 3).map((gap) => (
                    <div
                      key={gap.id}
                      className="flex items-center justify-between rounded-lg bg-orange-50 p-2 text-sm dark:bg-orange-900/20"
                    >
                      <div className="flex items-center gap-2">
                        <CalendarDays className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                        <span className="text-gray-700 dark:text-gray-300">
                          {gap.resourceName}
                        </span>
                      </div>
                      <span className="text-xs text-orange-600 dark:text-orange-400 font-medium">
                        {gap.gapNights} night{gap.gapNights !== 1 ? 's' : ''}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              <button
                onClick={() => setShowGapsModal(true)}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-orange-100 p-2 text-sm font-medium text-orange-700 hover:bg-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:hover:bg-orange-900/50"
              >
                <Tag className="h-4 w-4" />
                View All Gap Opportunities
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Lower Section */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* 7-Day Forecast */}
        {getWidget('forecast')?.visible && (
          <div
            draggable={isCustomizing}
            onDragStart={() => handleDragStart('forecast')}
            onDragOver={(e) => handleDragOver(e, 'forecast')}
            onDrop={(e) => handleDrop(e, 'forecast')}
            onDragEnd={handleDragEnd}
            className={`lg:col-span-2 rounded-xl border bg-white p-5 shadow-sm dark:bg-gray-800 ${
              isCustomizing
                ? 'border-blue-300 cursor-move ring-2 ring-blue-200 dark:ring-blue-800'
                : 'border-gray-200 dark:border-gray-700'
            } ${draggedWidget === 'forecast' ? 'opacity-50' : ''}`}
          >
            {isCustomizing && (
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-blue-200 dark:border-blue-700">
                <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                  <GripVertical className="h-4 w-4" />
                  <span className="text-xs font-medium">Drag to reorder</span>
                </div>
              </div>
            )}
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-900 dark:text-white">7-Day Occupancy Forecast</h3>
              <Link
                href="/admin/reports/occupancy"
                className="text-sm text-[#06251c] hover:underline dark:text-[#c8a75a]"
              >
                View report
              </Link>
            </div>
            <div className="mt-6 flex h-40 items-end justify-between gap-2">
              {stats.forecast.map((day) => (
                <div key={day.day} className="flex flex-1 flex-col items-center gap-2">
                  <div className="relative w-full">
                    <div
                      className="w-full rounded-t bg-[#06251c] transition-all hover:bg-[#0a3d2e] dark:bg-[#c8a75a] dark:hover:bg-[#b8974a]"
                      style={{ height: `${day.occupancy * 1.4}px` }}
                    />
                  </div>
                  <span className="text-xs text-gray-500 dark:text-gray-400">{day.day}</span>
                  <span className="text-xs font-medium text-gray-900 dark:text-white">{day.occupancy}%</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Activity */}
        {getWidget('recent-activity')?.visible && (
          <div
            draggable={isCustomizing}
            onDragStart={() => handleDragStart('recent-activity')}
            onDragOver={(e) => handleDragOver(e, 'recent-activity')}
            onDrop={(e) => handleDrop(e, 'recent-activity')}
            onDragEnd={handleDragEnd}
            className={`rounded-xl border bg-white p-5 shadow-sm dark:bg-gray-800 ${
              isCustomizing
                ? 'border-blue-300 cursor-move ring-2 ring-blue-200 dark:ring-blue-800'
                : 'border-gray-200 dark:border-gray-700'
            } ${draggedWidget === 'recent-activity' ? 'opacity-50' : ''}`}
          >
            {isCustomizing && (
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-blue-200 dark:border-blue-700">
                <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                  <GripVertical className="h-4 w-4" />
                  <span className="text-xs font-medium">Drag to reorder</span>
                </div>
              </div>
            )}
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-900 dark:text-white">Recent Activity</h3>
              <Link
                href="/admin/audit-log"
                className="text-sm text-[#06251c] hover:underline dark:text-[#c8a75a]"
              >
                View all
              </Link>
            </div>
            <div className="mt-4 space-y-4">
              {stats.recentActivity.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start gap-3 border-b border-gray-100 pb-3 last:border-0 last:pb-0 dark:border-gray-700"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700">
                    <Clock className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900 dark:text-white">
                      {activity.action}{' '}
                      <span className="font-medium text-[#06251c] dark:text-[#c8a75a]">{activity.entity}</span>
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {activity.user} • {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* NPS Score Widget */}
        {getWidget('nps-score')?.visible && (
          <NPSScoreWidget
            isCustomizing={isCustomizing}
            draggedWidget={draggedWidget}
            onDragStart={() => handleDragStart('nps-score')}
            onDragOver={(e: React.DragEvent) => handleDragOver(e, 'nps-score')}
            onDrop={(e: React.DragEvent) => handleDrop(e, 'nps-score')}
            onDragEnd={handleDragEnd}
            orgId={currentOrg.id}
          />
        )}
      </div>

      {/* Search Modal */}
      {showSearch && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-[9998] bg-black/50"
            onClick={() => setShowSearch(false)}
            aria-hidden="true"
          />
          {/* Modal */}
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="search-modal-title"
            className="fixed z-[9999]"
            style={{ left: '50%', top: '15vh', transform: 'translateX(-50%)', width: '100%', maxWidth: '512px', padding: '0 16px' }}
          >
            <div className="rounded-xl bg-white shadow-2xl dark:bg-gray-800">
              <div className="flex items-center gap-3 border-b border-gray-200 px-4 py-3 dark:border-gray-700">
                <Search className="h-5 w-5 text-gray-400" aria-hidden="true" />
                <label htmlFor="global-search" className="sr-only" id="search-modal-title">Search bookings, resources, guests</label>
                <input
                  id="global-search"
                  type="text"
                  placeholder="Search bookings, resources, guests..."
                  className="flex-1 border-0 bg-transparent text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-0 dark:text-white dark:placeholder-gray-500"
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  autoFocus
                  aria-describedby="search-instructions"
                />
                <button
                  onClick={() => setShowSearch(false)}
                  className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300"
                  aria-label="Close search"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="max-h-[60vh] overflow-y-auto p-2">
                {searchQuery.length < 2 ? (
                  <div className="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                    Type at least 2 characters to search
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                    No results found for &quot;{searchQuery}&quot;
                  </div>
                ) : (
                  <div className="space-y-1">
                    {searchResults.map((result) => (
                      <button
                        key={result.id}
                        onClick={() => {
                          setShowSearch(false);
                          router.push(result.href);
                        }}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-700">
                          {result.type === 'booking' && <FileText className="h-4 w-4 text-gray-600 dark:text-gray-400" />}
                          {result.type === 'resource' && <MapPinned className="h-4 w-4 text-gray-600 dark:text-gray-400" />}
                          {result.type === 'guest' && <User className="h-4 w-4 text-gray-600 dark:text-gray-400" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate dark:text-white">
                            {result.title}
                          </p>
                          <p className="text-xs text-gray-500 truncate dark:text-gray-400">
                            {result.subtitle}
                          </p>
                        </div>
                        <span className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-500 capitalize dark:bg-gray-700 dark:text-gray-400">
                          {result.type}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div id="search-instructions" className="flex items-center justify-between border-t border-gray-200 px-4 py-2 text-xs text-gray-400 dark:border-gray-700">
                <span>Press ESC to close</span>
                <span>⌘K to search</span>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Gap Opportunities Modal */}
      {showGapsModal && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-[9998] bg-black/50"
            onClick={() => {
              setShowGapsModal(false);
              setSelectedGap(null);
            }}
            aria-hidden="true"
          />
          {/* Modal */}
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="gaps-modal-title"
            className="fixed z-[9999] inset-4 md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-3xl bg-white dark:bg-gray-800 rounded-xl shadow-2xl flex flex-col max-h-[90vh]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 px-6 py-4">
              <div>
                <h2 id="gaps-modal-title" className="text-lg font-semibold text-gray-900 dark:text-white">
                  Gap Night Opportunities
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {gapNights.length} fillable gaps found • Promote gaps to attract bookings
                </p>
              </div>
              <button
                onClick={() => {
                  setShowGapsModal(false);
                  setSelectedGap(null);
                }}
                className="rounded p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {selectedGap ? (
                /* Promote Gap Form */
                <div className="space-y-6">
                  <button
                    onClick={() => setSelectedGap(null)}
                    className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                  >
                    <ChevronRight className="h-4 w-4 rotate-180" />
                    Back to all gaps
                  </button>

                  <div className="rounded-xl border border-orange-200 bg-orange-50 p-6 dark:border-orange-800 dark:bg-orange-900/20">
                    <h3 className="font-medium text-gray-900 dark:text-white">
                      Promote Gap: {selectedGap.resourceName}
                    </h3>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Dates</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {new Date(selectedGap.gapStartDate).toLocaleDateString()} - {new Date(selectedGap.gapEndDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Duration</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {selectedGap.gapNights} night{selectedGap.gapNights !== 1 ? 's' : ''}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Base Price</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          ${selectedGap.basePrice}/night (${selectedGap.basePrice * selectedGap.gapNights} total)
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Resource Type</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {selectedGap.resourceType}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label htmlFor="discount-percent" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Discount Percentage
                      </label>
                      <div className="mt-1 flex items-center gap-4">
                        <input
                          type="range"
                          id="discount-percent"
                          min="5"
                          max="50"
                          step="5"
                          value={promoteDiscount}
                          onChange={(e) => setPromoteDiscount(Number(e.target.value))}
                          className="flex-1"
                        />
                        <span className="w-16 text-right font-medium text-gray-900 dark:text-white">
                          {promoteDiscount}%
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Suggested discount: {selectedGap.suggestedDiscount}%
                      </p>
                    </div>

                    <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-900">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Original Price:</span>
                        <span className="text-sm line-through text-gray-400">
                          ${selectedGap.basePrice * selectedGap.gapNights}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-sm font-medium text-gray-900 dark:text-white">Discounted Price:</span>
                        <span className="text-lg font-bold text-green-600 dark:text-green-400">
                          ${Math.round(selectedGap.basePrice * selectedGap.gapNights * (1 - promoteDiscount / 100) * 100) / 100}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-gray-500 dark:text-gray-400">Savings:</span>
                        <span className="text-xs font-medium text-orange-600 dark:text-orange-400">
                          ${Math.round(selectedGap.basePrice * selectedGap.gapNights * (promoteDiscount / 100) * 100) / 100}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => setSelectedGap(null)}
                      className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handlePromoteGap(selectedGap)}
                      className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-orange-700"
                    >
                      <Tag className="h-4 w-4" />
                      Create Special Offer
                    </button>
                  </div>
                </div>
              ) : (
                /* Gap List */
                <div className="space-y-4">
                  {/* Stats Summary */}
                  <div className="grid gap-4 sm:grid-cols-4">
                    <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">{gapStats.totalGaps}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Total Gaps</p>
                    </div>
                    <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
                      <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">{gapStats.promotedGaps}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Promoted</p>
                    </div>
                    <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
                      <p className="text-2xl font-bold text-green-600 dark:text-green-400">{gapStats.filledGaps}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Filled</p>
                    </div>
                    <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
                      <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">${gapStats.potentialRevenue}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Potential Revenue</p>
                    </div>
                  </div>

                  {/* Gap List */}
                  {gapNights.length === 0 ? (
                    <div className="py-12 text-center">
                      <CalendarDays className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" />
                      <h3 className="mt-4 text-sm font-medium text-gray-900 dark:text-white">No gap nights found</h3>
                      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        All your resources are fully booked with no fillable gaps.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">All Gap Opportunities</h3>
                      {gapNights.map((gap) => {
                        const isPromoted = promotedGapsList.some(pg => pg.gapId === gap.id);
                        return (
                          <div
                            key={gap.id}
                            className={`rounded-lg border p-4 ${
                              isPromoted
                                ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20'
                                : 'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900'
                            }`}
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex items-start gap-3">
                                <div className={`mt-0.5 rounded-lg p-2 ${
                                  isPromoted
                                    ? 'bg-green-100 dark:bg-green-900/50'
                                    : 'bg-orange-100 dark:bg-orange-900/50'
                                }`}>
                                  {isPromoted ? (
                                    <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
                                  ) : (
                                    <CalendarDays className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                                  )}
                                </div>
                                <div>
                                  <h4 className="font-medium text-gray-900 dark:text-white">
                                    {gap.resourceName}
                                  </h4>
                                  <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {gap.resourceType}
                                  </p>
                                  <div className="mt-2 flex flex-wrap gap-2">
                                    <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                                      <Calendar className="h-3 w-3" />
                                      {new Date(gap.gapStartDate).toLocaleDateString()} - {new Date(gap.gapEndDate).toLocaleDateString()}
                                    </span>
                                    <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5 text-xs text-orange-700 dark:bg-orange-900/50 dark:text-orange-300">
                                      {gap.gapNights} night{gap.gapNights !== 1 ? 's' : ''}
                                    </span>
                                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
                                      <DollarSign className="h-3 w-3" />
                                      ${gap.basePrice * gap.gapNights}
                                    </span>
                                    {isPromoted && (
                                      <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700 dark:bg-green-900/50 dark:text-green-300">
                                        <Percent className="h-3 w-3" />
                                        Promoted
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                              {!isPromoted && (
                                <button
                                  onClick={() => {
                                    setSelectedGap(gap);
                                    setPromoteDiscount(gap.suggestedDiscount);
                                  }}
                                  className="rounded-lg bg-orange-100 px-3 py-1.5 text-sm font-medium text-orange-700 hover:bg-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:hover:bg-orange-900/50"
                                >
                                  Promote
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-gray-200 dark:border-gray-700 px-6 py-4">
              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                <span>Gaps are detected between existing bookings (1-2 nights)</span>
                <Link
                  href="/admin/reports?type=gaps"
                  className="font-medium text-[#06251c] hover:underline dark:text-[#c8a75a]"
                >
                  View Gap Analysis Report →
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// NPS Score Widget Component
function NPSScoreWidget({
  isCustomizing,
  draggedWidget,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  orgId,
}: {
  isCustomizing: boolean;
  draggedWidget: string | null;
  onDragStart: () => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  onDragEnd: () => void;
  orgId: string;
}) {
  const [surveyData, setSurveyData] = useState<{
    npsScore: number;
    avgRating: number;
    responseRate: number;
    breakdown: { promoters: number; passives: number; detractors: number; total: number };
    recentResponses: SurveyResponse[];
  }>({
    npsScore: 0,
    avgRating: 0,
    responseRate: 0,
    breakdown: { promoters: 0, passives: 0, detractors: 0, total: 0 },
    recentResponses: [],
  });

  useEffect(() => {
    const responses = getSurveyResponses(orgId);
    setSurveyData({
      npsScore: calculateNPS(responses),
      avgRating: getAverageRating(responses),
      responseRate: getResponseRate(responses),
      breakdown: getNPSBreakdown(responses),
      recentResponses: getRecentResponses(responses, 3),
    });
  }, [orgId]);

  return (
    <div
      draggable={isCustomizing}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
      className={`rounded-xl border bg-white p-5 shadow-sm dark:bg-gray-800 ${
        isCustomizing
          ? 'border-blue-300 cursor-move ring-2 ring-blue-200 dark:ring-blue-800'
          : 'border-gray-200 dark:border-gray-700'
      } ${draggedWidget === 'nps-score' ? 'opacity-50' : ''}`}
    >
      {isCustomizing && (
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-blue-200 dark:border-blue-700">
          <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
            <GripVertical className="h-4 w-4" />
            <span className="text-xs font-medium">Drag to reorder</span>
          </div>
        </div>
      )}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-900 dark:text-white">NPS Score</h3>
        <Link
          href="/admin/surveys"
          className="text-sm text-[#06251c] hover:underline dark:text-[#c8a75a]"
        >
          View all
        </Link>
      </div>

      <div className="mt-4">
        {/* NPS Score */}
        <div className="flex items-center gap-3 mb-4">
          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-purple-100 dark:bg-purple-900/30">
            <span className={`text-2xl font-bold ${
              surveyData.npsScore >= 50 ? 'text-green-600' :
              surveyData.npsScore >= 0 ? 'text-amber-600' : 'text-red-600'
            }`}>
              {surveyData.npsScore >= 0 ? '+' : ''}{surveyData.npsScore}
            </span>
          </div>
          <div>
            <div className="flex items-center gap-1 mb-1">
              <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
              <span className="font-medium text-gray-900 dark:text-white">{surveyData.avgRating.toFixed(1)}</span>
              <span className="text-xs text-gray-500 dark:text-gray-400">avg rating</span>
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {surveyData.responseRate}% response rate ({surveyData.breakdown.total} responses)
            </div>
          </div>
        </div>

        {/* Breakdown */}
        <div className="flex gap-2 text-xs mb-4">
          <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded">
            {surveyData.breakdown.promoters} Promoters
          </span>
          <span className="px-2 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded">
            {surveyData.breakdown.passives} Passives
          </span>
          <span className="px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded">
            {surveyData.breakdown.detractors} Detractors
          </span>
        </div>

        {/* Recent Feedback */}
        {surveyData.recentResponses.length > 0 && (
          <div className="space-y-2 border-t border-gray-100 dark:border-gray-700 pt-3">
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Recent Feedback</p>
            {surveyData.recentResponses.slice(0, 2).map((response) => {
              const npsCategory = response.npsScore !== null ? getNPSCategory(response.npsScore) : null;
              return (
                <div key={response.id} className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                    npsCategory?.bgColor || 'bg-gray-100'
                  } ${npsCategory?.color || 'text-gray-600'}`}>
                    {response.npsScore ?? '-'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900 dark:text-gray-100 truncate">{response.guestName}</p>
                    {response.comments && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">&quot;{response.comments}&quot;</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
