'use client';

import { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import {
  MapPin,
  ZoomIn,
  ZoomOut,
  Search,
  Tent,
  Truck,
  Home,
  Anchor,
  X,
  Calendar,
  Users,
  DollarSign,
  CheckCircle,
  XCircle,
  Clock,
  ChevronRight,
  Move,
  RotateCcw,
  Layers,
  Link,
  Save,
  Settings,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useCurrentOrganization } from '@/lib/hooks/useCurrentOrganization';
import {
  getResourcesByOrganization,
  getBookingsByOrganization,
  getBlocksByOrganization,
  mockResourceTypes,
  ORG_PINE_VALLEY,
  ORG_SUNSET_MARINA,
} from '@/lib/data/mock-data';
import { format, isWithinInterval } from 'date-fns';

// Resource position type for map layout
interface ResourcePosition {
  id: string;
  x: number; // percentage from left
  y: number; // percentage from top
}

// Adjacency relationship type
interface AdjacencyRelation {
  resourceId1: string;
  resourceId2: string;
}

// Default positions for demo resources (would be configured per org in real app)
const defaultPositions: Record<string, ResourcePosition[]> = {
  [ORG_PINE_VALLEY]: [
    // Tent sites in a cluster near the lake
    { id: '1', x: 20, y: 30 },
    { id: '2', x: 28, y: 35 },
    { id: '3', x: 22, y: 45 },
    // RV sites along the road
    { id: '4', x: 55, y: 25 },
    { id: '5', x: 65, y: 25 },
    // Cabins in the forest
    { id: '6', x: 75, y: 55 },
    { id: '7', x: 85, y: 60 },
  ],
  [ORG_SUNSET_MARINA]: [
    // Slips along the dock
    { id: '101', x: 15, y: 50 },
    { id: '102', x: 25, y: 50 },
    { id: '103', x: 40, y: 50 },
    { id: '104', x: 55, y: 50 },
    { id: '105', x: 75, y: 50 },
  ],
};

// Default adjacency relationships (would be stored in database per org)
const defaultAdjacencies: Record<string, AdjacencyRelation[]> = {
  [ORG_PINE_VALLEY]: [
    // Tent sites near each other
    { resourceId1: '1', resourceId2: '2' },
    { resourceId1: '2', resourceId2: '3' },
    { resourceId1: '1', resourceId2: '3' },
    // RV sites adjacent
    { resourceId1: '4', resourceId2: '5' },
    // Cabins adjacent
    { resourceId1: '6', resourceId2: '7' },
  ],
  [ORG_SUNSET_MARINA]: [
    // Adjacent slips
    { resourceId1: '101', resourceId2: '102' },
    { resourceId1: '102', resourceId2: '103' },
    { resourceId1: '103', resourceId2: '104' },
    { resourceId1: '104', resourceId2: '105' },
  ],
};

// Get icon for resource type
function getResourceIcon(typeId: string) {
  switch (typeId) {
    case 'tent':
      return Tent;
    case 'rv':
      return Truck;
    case 'cabin':
      return Home;
    case 'slip-small':
    case 'slip-medium':
    case 'slip-large':
      return Anchor;
    default:
      return MapPin;
  }
}

// Get resource status for a given date
function getResourceStatus(
  resourceId: string,
  date: Date,
  bookings: ReturnType<typeof getBookingsByOrganization>,
  blocks: ReturnType<typeof getBlocksByOrganization>
): 'available' | 'booked' | 'blocked' | 'pending' {
  // Check for blocks
  const block = blocks.find(
    (b) =>
      b.resourceId === resourceId &&
      isWithinInterval(date, { start: b.startDate, end: b.endDate })
  );
  if (block) return 'blocked';

  // Check for bookings
  const booking = bookings.find(
    (b) =>
      b.resourceId === resourceId &&
      isWithinInterval(date, { start: b.startDate, end: b.endDate })
  );
  if (booking) {
    if (booking.status === 'pending') return 'pending';
    return 'booked';
  }

  return 'available';
}

// Status colors and labels
const statusConfig = {
  available: { color: 'bg-green-500', label: 'Available', textColor: 'text-green-600' },
  booked: { color: 'bg-blue-500', label: 'Booked', textColor: 'text-blue-600' },
  blocked: { color: 'bg-red-500', label: 'Blocked', textColor: 'text-red-600' },
  pending: { color: 'bg-amber-500', label: 'Pending', textColor: 'text-amber-600' },
};

export default function PropertyMapPage() {
  const org = useCurrentOrganization();
  const organizationId = org.id;
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [selectedResource, setSelectedResource] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showLegend, setShowLegend] = useState(true);
  const [showAdjacencyLines, setShowAdjacencyLines] = useState(true);
  const [editAdjacencyMode, setEditAdjacencyMode] = useState(false);
  const [adjacencies, setAdjacencies] = useState<AdjacencyRelation[]>([]);
  const [linkingResource, setLinkingResource] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  // Initialize adjacencies from defaults
  useEffect(() => {
    setAdjacencies(defaultAdjacencies[organizationId] || []);
  }, [organizationId]);

  // Get data for current organization
  const resources = useMemo(
    () => getResourcesByOrganization(organizationId),
    [organizationId]
  );

  const bookings = useMemo(
    () => getBookingsByOrganization(organizationId),
    [organizationId]
  );

  const blocks = useMemo(
    () => getBlocksByOrganization(organizationId),
    [organizationId]
  );

  const resourceTypes = useMemo(
    () => mockResourceTypes.filter((rt) => rt.organizationId === organizationId),
    [organizationId]
  );

  // Get positions for current organization
  const positions = useMemo(
    () => defaultPositions[organizationId] || [],
    [organizationId]
  );

  // Filter resources
  const filteredResources = useMemo(() => {
    return resources.filter((resource) => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        if (
          !resource.name.toLowerCase().includes(query) &&
          !resource.typeName.toLowerCase().includes(query)
        ) {
          return false;
        }
      }

      // Type filter
      if (filterType !== 'all' && resource.typeId !== filterType) {
        return false;
      }

      // Status filter
      if (filterStatus !== 'all') {
        const status = getResourceStatus(resource.id, selectedDate, bookings, blocks);
        if (status !== filterStatus) {
          return false;
        }
      }

      return true;
    });
  }, [resources, searchQuery, filterType, filterStatus, selectedDate, bookings, blocks]);

  // Check if two resources are adjacent
  const areAdjacent = useCallback((id1: string, id2: string) => {
    return adjacencies.some(
      (a) =>
        (a.resourceId1 === id1 && a.resourceId2 === id2) ||
        (a.resourceId1 === id2 && a.resourceId2 === id1)
    );
  }, [adjacencies]);

  // Get all adjacent resources for a given resource
  const getAdjacentResources = useCallback((resourceId: string) => {
    return adjacencies
      .filter((a) => a.resourceId1 === resourceId || a.resourceId2 === resourceId)
      .map((a) => (a.resourceId1 === resourceId ? a.resourceId2 : a.resourceId1));
  }, [adjacencies]);

  // Toggle adjacency between two resources
  const toggleAdjacency = useCallback((id1: string, id2: string) => {
    if (areAdjacent(id1, id2)) {
      // Remove adjacency
      setAdjacencies((prev) =>
        prev.filter(
          (a) =>
            !((a.resourceId1 === id1 && a.resourceId2 === id2) ||
              (a.resourceId1 === id2 && a.resourceId2 === id1))
        )
      );
    } else {
      // Add adjacency
      setAdjacencies((prev) => [...prev, { resourceId1: id1, resourceId2: id2 }]);
    }
  }, [areAdjacent]);

  // Handle click in adjacency edit mode
  const handleAdjacencyClick = useCallback((resourceId: string) => {
    if (!editAdjacencyMode) return;

    if (linkingResource === null) {
      // Start linking from this resource
      setLinkingResource(resourceId);
    } else if (linkingResource === resourceId) {
      // Clicked same resource - cancel linking
      setLinkingResource(null);
    } else {
      // Link/unlink the two resources
      toggleAdjacency(linkingResource, resourceId);
      setLinkingResource(null);
    }
  }, [editAdjacencyMode, linkingResource, toggleAdjacency]);

  // Save adjacency configuration
  const saveAdjacencyConfig = useCallback(() => {
    // In a real app, this would save to the database
    // For demo, we just show a success message
    setSavedMessage('Adjacency configuration saved successfully!');
    setEditAdjacencyMode(false);
    setLinkingResource(null);
    setTimeout(() => setSavedMessage(null), 3000);
  }, []);

  // Cancel adjacency editing
  const cancelAdjacencyEdit = useCallback(() => {
    setAdjacencies(defaultAdjacencies[organizationId] || []);
    setEditAdjacencyMode(false);
    setLinkingResource(null);
  }, [organizationId]);

  // Handle zoom
  const handleZoomIn = () => setZoom((z) => Math.min(z + 0.25, 3));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 0.25, 0.5));
  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Handle panning
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.target === mapRef.current || (e.target as HTMLElement).classList.contains('map-background')) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Handle wheel zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom((z) => Math.min(Math.max(z + delta, 0.5), 3));
  };

  // Touch support
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      const touch = e.touches[0];
      if (touch) {
        setTouchStart({ x: touch.clientX, y: touch.clientY });
      }
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStart && e.touches.length === 1) {
      const touch = e.touches[0];
      if (touch) {
        const deltaX = touch.clientX - touchStart.x;
        const deltaY = touch.clientY - touchStart.y;
        setPan((p) => ({ x: p.x + deltaX, y: p.y + deltaY }));
        setTouchStart({ x: touch.clientX, y: touch.clientY });
      }
    }
  };

  const handleTouchEnd = () => {
    setTouchStart(null);
  };

  // Get selected resource details
  const selectedResourceData = useMemo(() => {
    if (!selectedResource) return null;
    const resource = resources.find((r) => r.id === selectedResource);
    if (!resource) return null;

    const status = getResourceStatus(selectedResource, selectedDate, bookings, blocks);
    const booking = bookings.find(
      (b) =>
        b.resourceId === selectedResource &&
        isWithinInterval(selectedDate, { start: b.startDate, end: b.endDate })
    );
    const block = blocks.find(
      (b) =>
        b.resourceId === selectedResource &&
        isWithinInterval(selectedDate, { start: b.startDate, end: b.endDate })
    );

    return { resource, status, booking, block };
  }, [selectedResource, resources, selectedDate, bookings, blocks]);

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
      {/* Header */}
      <div className="flex-shrink-0 p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <MapPin className="h-6 w-6 text-primary" />
              Property Map
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Interactive map view of all resources
            </p>
          </div>

          {/* Date Selector */}
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-gray-400" />
            <input
              type="date"
              value={format(selectedDate, 'yyyy-MM-dd')}
              onChange={(e) => setSelectedDate(new Date(e.target.value))}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mt-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search resources..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 w-48 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
            />
          </div>

          {/* Type Filter */}
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
          >
            <option value="all">All Types</option>
            {resourceTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
          >
            <option value="all">All Status</option>
            <option value="available">Available</option>
            <option value="booked">Booked</option>
            <option value="blocked">Blocked</option>
            <option value="pending">Pending</option>
          </select>

          {/* Legend Toggle */}
          <button
            onClick={() => setShowLegend(!showLegend)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-colors ${
              showLegend
                ? 'bg-primary text-white border-primary'
                : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600'
            }`}
          >
            <Layers className="h-4 w-4" />
            Legend
          </button>

          {/* Adjacency Lines Toggle */}
          <button
            onClick={() => setShowAdjacencyLines(!showAdjacencyLines)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-colors ${
              showAdjacencyLines
                ? 'bg-purple-600 text-white border-purple-600'
                : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600'
            }`}
          >
            {showAdjacencyLines ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            Adjacencies
          </button>

          {/* Edit Adjacency Mode */}
          {!editAdjacencyMode ? (
            <button
              onClick={() => setEditAdjacencyMode(true)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-colors bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600"
            >
              <Settings className="h-4 w-4" />
              Edit Adjacencies
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={saveAdjacencyConfig}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-green-600 text-white text-sm hover:bg-green-700 transition-colors"
              >
                <Save className="h-4 w-4" />
                Save
              </button>
              <button
                onClick={cancelAdjacencyEdit}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <X className="h-4 w-4" />
                Cancel
              </button>
            </div>
          )}
        </div>

        {/* Edit Mode Banner */}
        {editAdjacencyMode && (
          <div className="mt-4 p-3 bg-purple-50 dark:bg-purple-900/30 rounded-lg border border-purple-200 dark:border-purple-800">
            <div className="flex items-center gap-2 text-purple-800 dark:text-purple-200">
              <Link className="h-5 w-5" />
              <span className="font-medium">Adjacency Edit Mode</span>
            </div>
            <p className="text-sm text-purple-600 dark:text-purple-300 mt-1">
              {linkingResource
                ? `Click another resource to ${areAdjacent(linkingResource, '') ? 'unlink from' : 'link to'} the selected resource, or click the same resource to cancel.`
                : 'Click a resource to start creating or removing adjacency relationships. Adjacent sites are preferred for group bookings.'}
            </p>
          </div>
        )}

        {/* Success Message */}
        {savedMessage && (
          <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/30 rounded-lg border border-green-200 dark:border-green-800">
            <div className="flex items-center gap-2 text-green-800 dark:text-green-200">
              <CheckCircle className="h-5 w-5" />
              <span className="font-medium">{savedMessage}</span>
            </div>
          </div>
        )}
      </div>

      {/* Map Container */}
      <div className="flex-1 relative overflow-hidden bg-gradient-to-br from-green-100 to-blue-100 dark:from-green-900/20 dark:to-blue-900/20">
        {/* Zoom Controls */}
        <div className="absolute top-4 right-4 z-20 flex flex-col gap-2">
          <button
            onClick={handleZoomIn}
            className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            title="Zoom in"
          >
            <ZoomIn className="h-5 w-5 text-gray-700 dark:text-gray-300" />
          </button>
          <button
            onClick={handleZoomOut}
            className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            title="Zoom out"
          >
            <ZoomOut className="h-5 w-5 text-gray-700 dark:text-gray-300" />
          </button>
          <button
            onClick={handleResetView}
            className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            title="Reset view"
          >
            <RotateCcw className="h-5 w-5 text-gray-700 dark:text-gray-300" />
          </button>
          <div className="px-2 py-1 bg-white dark:bg-gray-800 rounded-lg shadow-lg text-xs text-center text-gray-600 dark:text-gray-400">
            {Math.round(zoom * 100)}%
          </div>
        </div>

        {/* Legend */}
        {showLegend && (
          <div className="absolute top-4 left-4 z-20 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <Layers className="h-4 w-4" />
              Legend
            </h3>
            <div className="space-y-2">
              <div className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                Status
              </div>
              {Object.entries(statusConfig).map(([key, config]) => (
                <div key={key} className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${config.color}`} />
                  <span className="text-sm text-gray-700 dark:text-gray-300">{config.label}</span>
                </div>
              ))}
              <div className="border-t border-gray-200 dark:border-gray-700 my-3" />
              <div className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                Resource Types
              </div>
              {resourceTypes.map((type) => {
                const Icon = getResourceIcon(type.id);
                return (
                  <div key={type.id} className="flex items-center gap-2">
                    <Icon className="h-4 w-4" style={{ color: type.color }} />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{type.name}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Map Area */}
        <div
          ref={mapRef}
          className="w-full h-full cursor-grab active:cursor-grabbing map-background"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onWheel={handleWheel}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          style={{
            transform: `scale(${zoom}) translate(${pan.x / zoom}px, ${pan.y / zoom}px)`,
            transformOrigin: 'center',
            transition: isDragging ? 'none' : 'transform 0.1s ease-out',
          }}
        >
          {/* Background decorative elements */}
          <div className="absolute inset-0 pointer-events-none">
            {/* Lake/Water for campground */}
            {organizationId === ORG_PINE_VALLEY && (
              <div className="absolute left-[5%] top-[20%] w-[20%] h-[40%] bg-blue-300/50 dark:bg-blue-600/30 rounded-full blur-sm" />
            )}
            {/* Dock for marina */}
            {organizationId === ORG_SUNSET_MARINA && (
              <div className="absolute left-[10%] right-[10%] top-[45%] h-[15%] bg-amber-600/30 dark:bg-amber-800/30 rounded" />
            )}
            {/* Trees/forest for campground */}
            {organizationId === ORG_PINE_VALLEY && (
              <>
                <div className="absolute right-[10%] top-[40%] w-[25%] h-[30%] bg-green-600/20 dark:bg-green-800/20 rounded-full blur-md" />
                <div className="absolute left-[35%] top-[10%] w-[15%] h-[15%] bg-green-600/20 dark:bg-green-800/20 rounded-full blur-md" />
              </>
            )}
          </div>

          {/* Adjacency Lines SVG */}
          {showAdjacencyLines && (
            <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 5 }}>
              {adjacencies.map((adj, index) => {
                const pos1 = positions.find((p) => p.id === adj.resourceId1);
                const pos2 = positions.find((p) => p.id === adj.resourceId2);
                if (!pos1 || !pos2) return null;

                // Check if both resources are visible in filtered list
                const resource1Visible = filteredResources.some((r) => r.id === adj.resourceId1);
                const resource2Visible = filteredResources.some((r) => r.id === adj.resourceId2);
                if (!resource1Visible || !resource2Visible) return null;

                const isHighlighted = linkingResource === adj.resourceId1 || linkingResource === adj.resourceId2;

                return (
                  <line
                    key={`adjacency-${index}`}
                    x1={`${pos1.x}%`}
                    y1={`${pos1.y}%`}
                    x2={`${pos2.x}%`}
                    y2={`${pos2.y}%`}
                    stroke={isHighlighted ? '#9333ea' : '#8b5cf6'}
                    strokeWidth={isHighlighted ? '3' : '2'}
                    strokeDasharray={editAdjacencyMode ? '8,4' : 'none'}
                    opacity={editAdjacencyMode ? 0.8 : 0.5}
                    className="transition-all duration-200"
                  />
                );
              })}
              {/* Line from linking resource to cursor position - visual feedback */}
              {linkingResource && editAdjacencyMode && (
                <circle
                  cx={`${positions.find((p) => p.id === linkingResource)?.x || 0}%`}
                  cy={`${positions.find((p) => p.id === linkingResource)?.y || 0}%`}
                  r="20"
                  fill="none"
                  stroke="#9333ea"
                  strokeWidth="3"
                  strokeDasharray="4,4"
                  className="animate-pulse"
                />
              )}
            </svg>
          )}

          {/* Resource Markers */}
          {filteredResources.map((resource) => {
            const position = positions.find((p) => p.id === resource.id);
            if (!position) return null;

            const Icon = getResourceIcon(resource.typeId);
            const status = getResourceStatus(resource.id, selectedDate, bookings, blocks);
            const isSelected = selectedResource === resource.id;
            const isLinking = linkingResource === resource.id;
            const isAdjacentToLinking = linkingResource && areAdjacent(linkingResource, resource.id);
            const adjacentResources = getAdjacentResources(resource.id);

            return (
              <div
                key={resource.id}
                className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-200 ${
                  isSelected ? 'z-10 scale-125' : 'hover:scale-110 hover:z-10'
                } ${editAdjacencyMode && isLinking ? 'z-20 scale-125' : ''}`}
                style={{ left: `${position.x}%`, top: `${position.y}%` }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (editAdjacencyMode) {
                    handleAdjacencyClick(resource.id);
                  } else {
                    setSelectedResource(isSelected ? null : resource.id);
                  }
                }}
              >
                {/* Marker */}
                <div
                  className={`relative group ${
                    isSelected && !editAdjacencyMode ? 'ring-4 ring-primary/50' : ''
                  } ${isLinking ? 'ring-4 ring-purple-500' : ''} ${isAdjacentToLinking ? 'ring-4 ring-purple-300' : ''}`}
                >
                  {/* Status ring */}
                  <div
                    className={`absolute inset-0 rounded-full ${isLinking ? 'bg-purple-500' : statusConfig[status].color} opacity-30 animate-ping`}
                    style={{ animationDuration: '2s' }}
                  />

                  {/* Main marker */}
                  <div
                    className={`relative w-12 h-12 rounded-full flex items-center justify-center shadow-lg border-2 ${
                      isLinking
                        ? 'bg-purple-600 border-purple-300'
                        : isAdjacentToLinking
                          ? `${statusConfig[status].color} border-purple-300`
                          : `${statusConfig[status].color} border-white dark:border-gray-800`
                    }`}
                  >
                    <Icon className="h-6 w-6 text-white" />
                  </div>

                  {/* Adjacent count badge */}
                  {adjacentResources.length > 0 && showAdjacencyLines && !editAdjacencyMode && (
                    <div className="absolute -top-1 -right-1 w-5 h-5 bg-purple-600 text-white text-xs rounded-full flex items-center justify-center font-bold shadow">
                      {adjacentResources.length}
                    </div>
                  )}

                  {/* Hover tooltip */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 dark:bg-gray-700 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                    <div className="font-semibold">{resource.name}</div>
                    <div className="text-xs text-gray-300">{resource.typeName}</div>
                    <div className={`text-xs ${statusConfig[status].textColor}`}>
                      {statusConfig[status].label}
                    </div>
                    {adjacentResources.length > 0 && (
                      <div className="text-xs text-purple-300 mt-1">
                        Adjacent to {adjacentResources.length} site{adjacentResources.length > 1 ? 's' : ''}
                      </div>
                    )}
                    {editAdjacencyMode && (
                      <div className="text-xs text-purple-300 mt-1 border-t border-gray-600 pt-1">
                        {isLinking ? 'Click to cancel' : linkingResource ? (isAdjacentToLinking ? 'Click to unlink' : 'Click to link') : 'Click to select'}
                      </div>
                    )}
                    {/* Arrow */}
                    <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900 dark:border-t-gray-700" />
                  </div>

                  {/* Resource name label */}
                  <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 px-2 py-0.5 bg-white dark:bg-gray-800 text-xs font-medium text-gray-700 dark:text-gray-300 rounded shadow-sm whitespace-nowrap">
                    {resource.name}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Detail Panel */}
        {selectedResourceData && (
          <div className="absolute bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-30 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
            {/* Header */}
            <div
              className="p-4 border-b border-gray-200 dark:border-gray-700"
              style={{ backgroundColor: selectedResourceData.resource.color + '20' }}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  {(() => {
                    const Icon = getResourceIcon(selectedResourceData.resource.typeId);
                    return (
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: selectedResourceData.resource.color }}
                      >
                        <Icon className="h-6 w-6 text-white" />
                      </div>
                    );
                  })()}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {selectedResourceData.resource.name}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {selectedResourceData.resource.typeName}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedResource(null)}
                  className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors"
                >
                  <X className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-4 space-y-4">
              {/* Status */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 dark:text-gray-400">Status</span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-sm font-medium ${
                    statusConfig[selectedResourceData.status].color
                  } text-white`}
                >
                  {selectedResourceData.status === 'available' && <CheckCircle className="h-4 w-4" />}
                  {selectedResourceData.status === 'booked' && <Users className="h-4 w-4" />}
                  {selectedResourceData.status === 'blocked' && <XCircle className="h-4 w-4" />}
                  {selectedResourceData.status === 'pending' && <Clock className="h-4 w-4" />}
                  {statusConfig[selectedResourceData.status].label}
                </span>
              </div>

              {/* Resource Info */}
              <div className="grid grid-cols-2 gap-4">
                {selectedResourceData.resource.capacity && (
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      Capacity: {selectedResourceData.resource.capacity}
                    </span>
                  </div>
                )}
                {selectedResourceData.resource.basePrice && (
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      ${selectedResourceData.resource.basePrice}/night
                    </span>
                  </div>
                )}
              </div>

              {/* Adjacent Sites Info */}
              {(() => {
                const adjacentIds = getAdjacentResources(selectedResourceData.resource.id);
                if (adjacentIds.length === 0) return null;
                const adjacentResourceNames = adjacentIds
                  .map((id) => resources.find((r) => r.id === id)?.name)
                  .filter(Boolean);
                return (
                  <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                    <div className="flex items-center gap-2 mb-2">
                      <Link className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                      <span className="text-sm font-medium text-purple-900 dark:text-purple-100">
                        Adjacent Sites ({adjacentIds.length})
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {adjacentResourceNames.map((name, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 bg-purple-100 dark:bg-purple-800/50 text-purple-700 dark:text-purple-200 text-xs rounded"
                        >
                          {name}
                        </span>
                      ))}
                    </div>
                    <p className="text-xs text-purple-600 dark:text-purple-300 mt-2">
                      Adjacent sites are preferred for group bookings
                    </p>
                  </div>
                );
              })()}

              {/* Booking Info */}
              {selectedResourceData.booking && (
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <div className="flex items-center gap-2 mb-2">
                    <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    <span className="text-sm font-medium text-blue-900 dark:text-blue-100">
                      Current Booking
                    </span>
                  </div>
                  <div className="text-sm text-blue-800 dark:text-blue-200">
                    <div className="font-medium">{selectedResourceData.booking.guestName}</div>
                    <div className="text-blue-600 dark:text-blue-300">
                      {format(selectedResourceData.booking.startDate, 'MMM d')} -{' '}
                      {format(selectedResourceData.booking.endDate, 'MMM d, yyyy')}
                    </div>
                    <div className="text-blue-600 dark:text-blue-300">
                      #{selectedResourceData.booking.confirmationNumber}
                    </div>
                  </div>
                </div>
              )}

              {/* Block Info */}
              {selectedResourceData.block && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                  <div className="flex items-center gap-2 mb-2">
                    <XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                    <span className="text-sm font-medium text-red-900 dark:text-red-100">
                      Block: {selectedResourceData.block.type}
                    </span>
                  </div>
                  <div className="text-sm text-red-800 dark:text-red-200">
                    <div>{selectedResourceData.block.reason}</div>
                    <div className="text-red-600 dark:text-red-300">
                      {format(selectedResourceData.block.startDate, 'MMM d')} -{' '}
                      {format(selectedResourceData.block.endDate, 'MMM d, yyyy')}
                    </div>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2 pt-2">
                <button className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium flex items-center justify-center gap-2">
                  <Calendar className="h-4 w-4" />
                  View Calendar
                </button>
                <button className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm font-medium flex items-center justify-center gap-2">
                  <ChevronRight className="h-4 w-4" />
                  Details
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Instructions overlay (shown when no resource selected) */}
        {!selectedResource && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 px-4 py-2 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-lg shadow-lg text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
            <Move className="h-4 w-4" />
            Drag to pan • Scroll to zoom • Click markers for details
          </div>
        )}
      </div>
    </div>
  );
}
