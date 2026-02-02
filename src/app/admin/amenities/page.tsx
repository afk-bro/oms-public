'use client';

import { useState, useEffect } from 'react';
import {
  Waves,
  Flame,
  Home,
  Dumbbell,
  Ship,
  Bike,
  Baby,
  Shirt,
  Gamepad2,
  Package,
  Plus,
  Search,
  Filter,
  Calendar,
  Clock,
  Users,
  DollarSign,
  Edit2,
  Trash2,
  X,
  Check,
  AlertCircle,
  Settings,
  MapPin,
} from 'lucide-react';
import {
  Amenity,
  AmenityReservation,
  AmenitySettings,
  getAmenities,
  getActiveAmenities,
  getAmenityReservations,
  getAmenityStats,
  getAmenitySettings,
  saveAmenity,
  deleteAmenity,
  saveAmenityReservation,
  cancelAmenityReservation,
  completeAmenityReservation,
  markReservationNoShow,
  saveAmenitySettings,
  formatTimeDisplay,
  getAmenityTypeLabel,
  getUsageByAmenityType,
  checkSlotAvailability,
} from '@/lib/data/amenity-store';

// Icon component mapping
const amenityIcons: Record<Amenity['type'], React.ComponentType<{ className?: string }>> = {
  pool: Waves,
  bbq: Flame,
  pavilion: Home,
  playground: Baby,
  laundry: Shirt,
  fitness: Dumbbell,
  game_room: Gamepad2,
  kayak: Ship,
  bike: Bike,
  other: Package,
};

export default function AmenitiesPage() {
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [reservations, setReservations] = useState<AmenityReservation[]>([]);
  const [settings, setSettings] = useState<AmenitySettings | null>(null);
  const [stats, setStats] = useState<ReturnType<typeof getAmenityStats> | null>(null);
  const [usageByType, setUsageByType] = useState<ReturnType<typeof getUsageByAmenityType>>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'amenities' | 'reservations' | 'schedule' | 'statistics'>('amenities');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  // Modal states
  const [showAmenityModal, setShowAmenityModal] = useState(false);
  const [showReservationModal, setShowReservationModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [editingAmenity, setEditingAmenity] = useState<Amenity | null>(null);
  const [editingReservation, setEditingReservation] = useState<AmenityReservation | null>(null);

  // Form state for amenity
  const [amenityForm, setAmenityForm] = useState<Partial<Amenity>>({
    name: '',
    description: '',
    type: 'pool',
    capacity: 10,
    location: '',
    isFreeWithStay: true,
    hourlyRate: 0,
    isActive: true,
    availableDays: [0, 1, 2, 3, 4, 5, 6],
    timeSlots: [],
    minDurationMinutes: 60,
    maxDurationMinutes: 120,
    maxBookingsPerGuest: 1,
    requiresDeposit: false,
    depositAmount: 0,
    advanceBookingHours: 24,
    cancellationHours: 2,
    instructions: '',
  });

  // Form state for reservation
  const [reservationForm, setReservationForm] = useState<Partial<AmenityReservation>>({
    amenityId: '',
    amenityName: '',
    bookingId: '',
    bookingConfirmation: '',
    guestName: '',
    guestEmail: '',
    resourceName: '',
    date: new Date().toISOString().split('T')[0],
    startTime: '',
    endTime: '',
    partySize: 1,
    status: 'confirmed',
    fee: 0,
    depositPaid: false,
    notes: '',
  });

  // Load data
  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setAmenities(getAmenities());
    setReservations(getAmenityReservations());
    setSettings(getAmenitySettings());
    setStats(getAmenityStats());
    setUsageByType(getUsageByAmenityType());
  };

  // Filter amenities
  const filteredAmenities = amenities.filter(a => {
    const matchesSearch = a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || a.type === filterType;
    return matchesSearch && matchesType;
  });

  // Filter reservations
  const filteredReservations = reservations.filter(r => {
    const matchesSearch = r.guestName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.amenityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.bookingConfirmation.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  // Get today's reservations
  const todayReservations = reservations.filter(r => r.date === selectedDate);

  // Handle save amenity
  const handleSaveAmenity = () => {
    const amenity: Amenity = {
      ...amenityForm as Amenity,
      id: editingAmenity?.id || '',
      organizationSlug: 'demo-campground',
      createdAt: editingAmenity?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    saveAmenity(amenity);
    loadData();
    setShowAmenityModal(false);
    setEditingAmenity(null);
    resetAmenityForm();
  };

  // Handle delete amenity
  const handleDeleteAmenity = (amenityId: string) => {
    if (confirm('Are you sure you want to delete this amenity? All reservations will also be affected.')) {
      deleteAmenity(amenityId);
      loadData();
    }
  };

  // Handle save reservation
  const handleSaveReservation = () => {
    const reservation: AmenityReservation = {
      ...reservationForm as AmenityReservation,
      id: editingReservation?.id || '',
      organizationSlug: 'demo-campground',
      createdAt: editingReservation?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    saveAmenityReservation(reservation);
    loadData();
    setShowReservationModal(false);
    setEditingReservation(null);
    resetReservationForm();
  };

  // Handle cancel reservation
  const handleCancelReservation = (reservationId: string) => {
    const reason = prompt('Please enter a reason for cancellation (optional):');
    cancelAmenityReservation(reservationId, 'Admin', reason || undefined);
    loadData();
  };

  // Handle complete reservation
  const handleCompleteReservation = (reservationId: string) => {
    completeAmenityReservation(reservationId);
    loadData();
  };

  // Handle no-show
  const handleNoShow = (reservationId: string) => {
    markReservationNoShow(reservationId);
    loadData();
  };

  // Handle save settings
  const handleSaveSettings = () => {
    if (settings) {
      saveAmenitySettings(settings);
      loadData();
      setShowSettingsModal(false);
    }
  };

  // Reset forms
  const resetAmenityForm = () => {
    setAmenityForm({
      name: '',
      description: '',
      type: 'pool',
      capacity: 10,
      location: '',
      isFreeWithStay: true,
      hourlyRate: 0,
      isActive: true,
      availableDays: [0, 1, 2, 3, 4, 5, 6],
      timeSlots: [],
      minDurationMinutes: 60,
      maxDurationMinutes: 120,
      maxBookingsPerGuest: 1,
      requiresDeposit: false,
      depositAmount: 0,
      advanceBookingHours: 24,
      cancellationHours: 2,
      instructions: '',
    });
  };

  const resetReservationForm = () => {
    setReservationForm({
      amenityId: '',
      amenityName: '',
      bookingId: '',
      bookingConfirmation: '',
      guestName: '',
      guestEmail: '',
      resourceName: '',
      date: new Date().toISOString().split('T')[0],
      startTime: '',
      endTime: '',
      partySize: 1,
      status: 'confirmed',
      fee: 0,
      depositPaid: false,
      notes: '',
    });
  };

  // Edit amenity
  const handleEditAmenity = (amenity: Amenity) => {
    setEditingAmenity(amenity);
    setAmenityForm(amenity);
    setShowAmenityModal(true);
  };

  // Edit reservation
  const handleEditReservation = (reservation: AmenityReservation) => {
    setEditingReservation(reservation);
    setReservationForm(reservation);
    setShowReservationModal(true);
  };

  // Open new amenity modal
  const openNewAmenityModal = () => {
    setEditingAmenity(null);
    resetAmenityForm();
    setShowAmenityModal(true);
  };

  // Open new reservation modal
  const openNewReservationModal = () => {
    setEditingReservation(null);
    resetReservationForm();
    setShowReservationModal(true);
  };

  // Status badge
  const getStatusBadge = (status: AmenityReservation['status']) => {
    const styles: Record<string, string> = {
      confirmed: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      completed: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      no_show: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
    };
    const labels: Record<string, string> = {
      confirmed: 'Confirmed',
      completed: 'Completed',
      cancelled: 'Cancelled',
      no_show: 'No Show',
    };
    return (
      <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  // Day of week labels
  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-gray-900 dark:text-white">
            Amenities
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage bookable amenities and reservations
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowSettingsModal(true)}
            className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            <Settings className="h-4 w-4" />
            Settings
          </button>
          <button
            onClick={activeTab === 'amenities' ? openNewAmenityModal : openNewReservationModal}
            className="flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0a3d2e] dark:bg-[#c8a75a] dark:text-gray-900 dark:hover:bg-[#d4b86a]"
          >
            <Plus className="h-4 w-4" />
            {activeTab === 'amenities' ? 'New Amenity' : 'New Reservation'}
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
                <Package className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.activeAmenities}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Active Amenities</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
                <Calendar className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.todayReservations}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Today&apos;s Reservations</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30">
                <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.upcomingReservations}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Upcoming</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30">
                <DollarSign className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">${stats.totalRevenue}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Revenue</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="-mb-px flex gap-6">
          {(['amenities', 'reservations', 'schedule', 'statistics'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`border-b-2 pb-3 text-sm font-medium capitalize transition-colors ${
                activeTab === tab
                  ? 'border-[#06251c] text-[#06251c] dark:border-[#c8a75a] dark:text-[#c8a75a]'
                  : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      {/* Search and Filter */}
      {(activeTab === 'amenities' || activeTab === 'reservations') && (
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder={activeTab === 'amenities' ? 'Search amenities...' : 'Search reservations...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
            />
          </div>
          {activeTab === 'amenities' && (
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-400" />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="rounded-lg border border-gray-300 py-2 pl-3 pr-8 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              >
                <option value="all">All Types</option>
                <option value="pool">Pool</option>
                <option value="bbq">BBQ Area</option>
                <option value="pavilion">Pavilion</option>
                <option value="fitness">Fitness</option>
                <option value="kayak">Kayak</option>
                <option value="bike">Bike</option>
                <option value="other">Other</option>
              </select>
            </div>
          )}
        </div>
      )}

      {/* Amenities Tab */}
      {activeTab === 'amenities' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAmenities.map((amenity) => {
            const IconComponent = amenityIcons[amenity.type];
            return (
              <div
                key={amenity.id}
                className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${
                      amenity.isActive
                        ? 'bg-[#06251c]/10 dark:bg-[#c8a75a]/20'
                        : 'bg-gray-100 dark:bg-gray-700'
                    }`}>
                      <IconComponent className={`h-6 w-6 ${
                        amenity.isActive
                          ? 'text-[#06251c] dark:text-[#c8a75a]'
                          : 'text-gray-400'
                      }`} />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white">{amenity.name}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {getAmenityTypeLabel(amenity.type)}
                      </p>
                    </div>
                  </div>
                  <span className={`rounded-full px-2 py-1 text-xs font-medium ${
                    amenity.isActive
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                      : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                  }`}>
                    {amenity.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <p className="mt-3 line-clamp-2 text-sm text-gray-600 dark:text-gray-400">
                  {amenity.description}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                  <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                    <Users className="h-4 w-4" />
                    <span>Capacity: {amenity.capacity}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                    <DollarSign className="h-4 w-4" />
                    <span>{amenity.isFreeWithStay ? 'Free' : `$${amenity.hourlyRate}/hr`}</span>
                  </div>
                  {amenity.location && (
                    <div className="col-span-2 flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                      <MapPin className="h-4 w-4" />
                      <span>{amenity.location}</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => handleEditAmenity(amenity)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-gray-300 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                  >
                    <Edit2 className="h-4 w-4" />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteAmenity(amenity.id)}
                    className="flex items-center justify-center rounded-lg border border-red-300 px-3 py-2 text-red-600 transition-colors hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}

          {filteredAmenities.length === 0 && (
            <div className="col-span-full py-12 text-center">
              <Package className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" />
              <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-white">No amenities found</h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {searchQuery ? 'Try a different search term' : 'Get started by creating a new amenity'}
              </p>
              <button
                onClick={openNewAmenityModal}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] dark:bg-[#c8a75a] dark:text-gray-900"
              >
                <Plus className="h-4 w-4" />
                New Amenity
              </button>
            </div>
          )}
        </div>
      )}

      {/* Reservations Tab */}
      {activeTab === 'reservations' && (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900">
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">Amenity</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">Guest</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">Date & Time</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">Party Size</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">Fee</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">Status</th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredReservations.map((reservation) => (
                  <tr key={reservation.id} className="hover:bg-gray-50 dark:hover:bg-gray-900/50">
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="font-medium text-gray-900 dark:text-white">{reservation.amenityName}</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">{reservation.bookingConfirmation}</div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="text-gray-900 dark:text-white">{reservation.guestName}</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">{reservation.resourceName}</div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="text-gray-900 dark:text-white">{reservation.date}</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {formatTimeDisplay(reservation.startTime)} - {formatTimeDisplay(reservation.endTime)}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-gray-900 dark:text-white">
                      {reservation.partySize}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-gray-900 dark:text-white">
                      {reservation.fee > 0 ? `$${reservation.fee}` : 'Free'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {getStatusBadge(reservation.status)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        {reservation.status === 'confirmed' && (
                          <>
                            <button
                              onClick={() => handleCompleteReservation(reservation.id)}
                              className="rounded p-1.5 text-green-600 hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-900/20"
                              title="Mark Complete"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleNoShow(reservation.id)}
                              className="rounded p-1.5 text-amber-600 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-900/20"
                              title="Mark No-Show"
                            >
                              <AlertCircle className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleCancelReservation(reservation.id)}
                              className="rounded p-1.5 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                              title="Cancel"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => handleEditReservation(reservation)}
                          className="rounded p-1.5 text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
                          title="Edit"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredReservations.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center">
                      <Calendar className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" />
                      <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-white">No reservations found</h3>
                      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Reservations will appear here when guests book amenities
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Schedule Tab */}
      {activeTab === 'schedule' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              Schedule for {new Date(selectedDate || new Date()).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </h3>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-800 dark:text-white"
            />
          </div>

          <div className="space-y-4">
            {getActiveAmenities().map((amenity) => {
              const IconComponent = amenityIcons[amenity.type];
              const dayReservations = todayReservations.filter(r => r.amenityId === amenity.id && r.status === 'confirmed');

              return (
                <div key={amenity.id} className="rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
                  <div className="flex items-center gap-3 border-b border-gray-200 p-4 dark:border-gray-700">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#06251c]/10 dark:bg-[#c8a75a]/20">
                      <IconComponent className="h-5 w-5 text-[#06251c] dark:text-[#c8a75a]" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">{amenity.name}</h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{amenity.location}</p>
                    </div>
                  </div>

                  <div className="divide-y divide-gray-100 dark:divide-gray-700">
                    {amenity.timeSlots.map((slot) => {
                      const slotReservations = dayReservations.filter(
                        r => r.startTime === slot.startTime && r.endTime === slot.endTime
                      );
                      const availability = checkSlotAvailability(amenity.id, selectedDate || '', slot.startTime, slot.endTime);

                      return (
                        <div key={slot.id} className="flex items-center justify-between p-4">
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">{slot.label}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              {formatTimeDisplay(slot.startTime)} - {formatTimeDisplay(slot.endTime)}
                            </p>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <p className={`text-sm font-medium ${
                                availability.available
                                  ? 'text-green-600 dark:text-green-400'
                                  : 'text-red-600 dark:text-red-400'
                              }`}>
                                {availability.currentBookings}/{availability.maxBookings} booked
                              </p>
                              {slotReservations.length > 0 && (
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                  {slotReservations.map(r => r.guestName).join(', ')}
                                </p>
                              )}
                            </div>
                            <span className={`rounded-full px-2 py-1 text-xs font-medium ${
                              availability.available
                                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                            }`}>
                              {availability.available ? 'Available' : 'Full'}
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

      {/* Statistics Tab */}
      {activeTab === 'statistics' && stats && (
        <div className="space-y-6">
          {/* Summary Stats */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
              <div className="text-sm text-gray-500 dark:text-gray-400">Total Reservations</div>
              <div className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
                {stats.completedReservations + stats.upcomingReservations + stats.todayReservations}
              </div>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
              <div className="text-sm text-gray-500 dark:text-gray-400">Completed</div>
              <div className="mt-1 text-2xl font-bold text-green-600 dark:text-green-400">
                {stats.completedReservations}
              </div>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
              <div className="text-sm text-gray-500 dark:text-gray-400">Cancelled</div>
              <div className="mt-1 text-2xl font-bold text-red-600 dark:text-red-400">
                {stats.cancelledReservations}
              </div>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
              <div className="text-sm text-gray-500 dark:text-gray-400">Utilization Rate</div>
              <div className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
                {stats.utilizationRate.toFixed(1)}%
              </div>
            </div>
          </div>

          {/* Usage by Type */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
            <h3 className="mb-4 text-lg font-medium text-gray-900 dark:text-white">Usage by Amenity Type</h3>
            <div className="space-y-4">
              {usageByType.map((item) => {
                const maxCount = Math.max(...usageByType.map(u => u.count), 1);
                const percentage = (item.count / maxCount) * 100;

                return (
                  <div key={item.type}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="font-medium capitalize text-gray-900 dark:text-white">
                        {getAmenityTypeLabel(item.type as Amenity['type'])}
                      </span>
                      <span className="text-gray-500 dark:text-gray-400">
                        {item.count} reservations - ${item.revenue}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                      <div
                        className="h-full rounded-full bg-[#06251c] dark:bg-[#c8a75a]"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
              {usageByType.length === 0 && (
                <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                  No usage data available yet
                </p>
              )}
            </div>
          </div>

          {/* Revenue Summary */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
            <h3 className="mb-4 text-lg font-medium text-gray-900 dark:text-white">Revenue Summary</h3>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">${stats.totalRevenue}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total amenity revenue</p>
              </div>
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                <DollarSign className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Amenity Modal */}
      {showAmenityModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white dark:bg-gray-800">
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {editingAmenity ? 'Edit Amenity' : 'New Amenity'}
              </h2>
              <button
                onClick={() => { setShowAmenityModal(false); setEditingAmenity(null); }}
                className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
                  <input
                    type="text"
                    value={amenityForm.name}
                    onChange={(e) => setAmenityForm({ ...amenityForm, name: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Type</label>
                  <select
                    value={amenityForm.type}
                    onChange={(e) => setAmenityForm({ ...amenityForm, type: e.target.value as Amenity['type'] })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  >
                    <option value="pool">Pool</option>
                    <option value="bbq">BBQ Area</option>
                    <option value="pavilion">Pavilion</option>
                    <option value="playground">Playground</option>
                    <option value="laundry">Laundry</option>
                    <option value="fitness">Fitness Center</option>
                    <option value="game_room">Game Room</option>
                    <option value="kayak">Kayak Rental</option>
                    <option value="bike">Bike Rental</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Capacity</label>
                  <input
                    type="number"
                    value={amenityForm.capacity}
                    onChange={(e) => setAmenityForm({ ...amenityForm, capacity: parseInt(e.target.value) })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Location</label>
                  <input
                    type="text"
                    value={amenityForm.location}
                    onChange={(e) => setAmenityForm({ ...amenityForm, location: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                  <textarea
                    value={amenityForm.description}
                    onChange={(e) => setAmenityForm({ ...amenityForm, description: e.target.value })}
                    rows={3}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={amenityForm.isFreeWithStay}
                      onChange={(e) => setAmenityForm({ ...amenityForm, isFreeWithStay: e.target.checked })}
                      className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Free with stay</span>
                  </label>
                </div>

                {!amenityForm.isFreeWithStay && (
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Hourly Rate ($)</label>
                    <input
                      type="number"
                      value={amenityForm.hourlyRate}
                      onChange={(e) => setAmenityForm({ ...amenityForm, hourlyRate: parseFloat(e.target.value) })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                )}

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Available Days</label>
                  <div className="flex flex-wrap gap-2">
                    {dayLabels.map((day, index) => (
                      <button
                        key={day}
                        type="button"
                        onClick={() => {
                          const days = amenityForm.availableDays || [];
                          const newDays = days.includes(index)
                            ? days.filter(d => d !== index)
                            : [...days, index].sort();
                          setAmenityForm({ ...amenityForm, availableDays: newDays });
                        }}
                        className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                          amenityForm.availableDays?.includes(index)
                            ? 'bg-[#06251c] text-white dark:bg-[#c8a75a] dark:text-gray-900'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-400'
                        }`}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={amenityForm.requiresDeposit}
                      onChange={(e) => setAmenityForm({ ...amenityForm, requiresDeposit: e.target.checked })}
                      className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Requires deposit</span>
                  </label>
                </div>

                {amenityForm.requiresDeposit && (
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Deposit Amount ($)</label>
                    <input
                      type="number"
                      value={amenityForm.depositAmount}
                      onChange={(e) => setAmenityForm({ ...amenityForm, depositAmount: parseFloat(e.target.value) })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                )}

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Instructions</label>
                  <textarea
                    value={amenityForm.instructions}
                    onChange={(e) => setAmenityForm({ ...amenityForm, instructions: e.target.value })}
                    rows={2}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={amenityForm.isActive}
                      onChange={(e) => setAmenityForm({ ...amenityForm, isActive: e.target.checked })}
                      className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Active</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-gray-200 p-4 dark:border-gray-700">
              <button
                onClick={() => { setShowAmenityModal(false); setEditingAmenity(null); }}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveAmenity}
                className="rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] dark:bg-[#c8a75a] dark:text-gray-900 dark:hover:bg-[#d4b86a]"
              >
                {editingAmenity ? 'Save Changes' : 'Create Amenity'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reservation Modal */}
      {showReservationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white dark:bg-gray-800">
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {editingReservation ? 'Edit Reservation' : 'New Reservation'}
              </h2>
              <button
                onClick={() => { setShowReservationModal(false); setEditingReservation(null); }}
                className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Amenity</label>
                <select
                  value={reservationForm.amenityId}
                  onChange={(e) => {
                    const amenity = amenities.find(a => a.id === e.target.value);
                    setReservationForm({
                      ...reservationForm,
                      amenityId: e.target.value,
                      amenityName: amenity?.name || '',
                      fee: amenity?.isFreeWithStay ? 0 : (amenity?.hourlyRate || 0),
                    });
                  }}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                >
                  <option value="">Select amenity...</option>
                  {getActiveAmenities().map((a) => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Guest Name</label>
                <input
                  type="text"
                  value={reservationForm.guestName}
                  onChange={(e) => setReservationForm({ ...reservationForm, guestName: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Guest Email</label>
                <input
                  type="email"
                  value={reservationForm.guestEmail}
                  onChange={(e) => setReservationForm({ ...reservationForm, guestEmail: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Booking Confirmation #</label>
                <input
                  type="text"
                  value={reservationForm.bookingConfirmation}
                  onChange={(e) => setReservationForm({ ...reservationForm, bookingConfirmation: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Date</label>
                <input
                  type="date"
                  value={reservationForm.date}
                  onChange={(e) => setReservationForm({ ...reservationForm, date: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Start Time</label>
                  <input
                    type="time"
                    value={reservationForm.startTime}
                    onChange={(e) => setReservationForm({ ...reservationForm, startTime: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">End Time</label>
                  <input
                    type="time"
                    value={reservationForm.endTime}
                    onChange={(e) => setReservationForm({ ...reservationForm, endTime: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Party Size</label>
                  <input
                    type="number"
                    value={reservationForm.partySize}
                    onChange={(e) => setReservationForm({ ...reservationForm, partySize: parseInt(e.target.value) })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Fee ($)</label>
                  <input
                    type="number"
                    value={reservationForm.fee}
                    onChange={(e) => setReservationForm({ ...reservationForm, fee: parseFloat(e.target.value) })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Notes</label>
                <textarea
                  value={reservationForm.notes}
                  onChange={(e) => setReservationForm({ ...reservationForm, notes: e.target.value })}
                  rows={2}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-gray-200 p-4 dark:border-gray-700">
              <button
                onClick={() => { setShowReservationModal(false); setEditingReservation(null); }}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveReservation}
                className="rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] dark:bg-[#c8a75a] dark:text-gray-900 dark:hover:bg-[#d4b86a]"
              >
                {editingReservation ? 'Save Changes' : 'Create Reservation'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettingsModal && settings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white dark:bg-gray-800">
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Amenity Settings</h2>
              <button
                onClick={() => setShowSettingsModal(false)}
                className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-4">
              <div className="space-y-3">
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={settings.enabled}
                    onChange={(e) => setSettings({ ...settings, enabled: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                  />
                  <div>
                    <span className="font-medium text-gray-900 dark:text-white">Enable Amenity Reservations</span>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Allow guests to book amenities</p>
                  </div>
                </label>

                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={settings.requireActiveBooking}
                    onChange={(e) => setSettings({ ...settings, requireActiveBooking: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                  />
                  <div>
                    <span className="font-medium text-gray-900 dark:text-white">Require Active Booking</span>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Only guests with accommodation bookings can reserve</p>
                  </div>
                </label>

                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={settings.allowDayVisitors}
                    onChange={(e) => setSettings({ ...settings, allowDayVisitors: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                  />
                  <div>
                    <span className="font-medium text-gray-900 dark:text-white">Allow Day Visitors</span>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Non-guests can book amenities for a fee</p>
                  </div>
                </label>

                {settings.allowDayVisitors && (
                  <div className="ml-7">
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Day Visitor Fee ($)</label>
                    <input
                      type="number"
                      value={settings.dayVisitorFee}
                      onChange={(e) => setSettings({ ...settings, dayVisitorFee: parseFloat(e.target.value) })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                )}

                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={settings.sendConfirmationEmail}
                    onChange={(e) => setSettings({ ...settings, sendConfirmationEmail: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                  />
                  <div>
                    <span className="font-medium text-gray-900 dark:text-white">Send Confirmation Email</span>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Email guests when reservation is confirmed</p>
                  </div>
                </label>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Send Reminder (hours before)</label>
                  <input
                    type="number"
                    value={settings.sendReminderHoursBefore}
                    onChange={(e) => setSettings({ ...settings, sendReminderHoursBefore: parseInt(e.target.value) })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>

                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={settings.showInGuestPortal}
                    onChange={(e) => setSettings({ ...settings, showInGuestPortal: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                  />
                  <div>
                    <span className="font-medium text-gray-900 dark:text-white">Show in Guest Portal</span>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Display amenity booking in guest self-service portal</p>
                  </div>
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-gray-200 p-4 dark:border-gray-700">
              <button
                onClick={() => setShowSettingsModal(false)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveSettings}
                className="rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] dark:bg-[#c8a75a] dark:text-gray-900 dark:hover:bg-[#d4b86a]"
              >
                Save Settings
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
