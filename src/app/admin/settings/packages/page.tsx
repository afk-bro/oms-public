'use client';

import { useState } from 'react';
import { useCurrentOrganization } from '@/lib/hooks/useCurrentOrganization';
import {
  Package as PackageIcon,
  Plus,
  Edit2,
  Trash2,
  Star,
  StarOff,
  Eye,
  EyeOff,
  Gift,
  DollarSign,
  Calendar,
  ArrowUp,
  ArrowDown,
  Tag,
  X,
} from 'lucide-react';
import {
  getPackages,
  createPackage,
  updatePackage,
  deletePackage,
  togglePackageActive,
  togglePackageFeatured,
  getPackageSalesStats,
  type Package,
  type PackageExtra,
} from '@/lib/data/package-store';
import { mockResourceTypes, type MockResourceType } from '@/lib/data/mock-data';

// Define ResourceType and Extra interfaces inline (matching codebase patterns)
type ResourceType = MockResourceType;

interface Extra {
  id: string;
  name: string;
  description?: string;
  price: number;
  pricingType: 'per_booking' | 'per_night' | 'per_person' | 'per_person_per_night';
  category: string;
  isActive: boolean;
  trackInventory: boolean;
  totalQuantity: number;
  lowStockThreshold: number;
}

// Default extras if none in localStorage
const defaultExtras: Extra[] = [
  {
    id: 'extra-1',
    name: 'Kayak Rental',
    description: 'Single kayak rental with paddle and life jacket',
    price: 35,
    pricingType: 'per_night',
    category: 'equipment',
    isActive: true,
    trackInventory: true,
    totalQuantity: 5,
    lowStockThreshold: 1,
  },
  {
    id: 'extra-2',
    name: 'Firewood Bundle',
    description: 'Pre-cut firewood bundle for campfires',
    price: 12,
    pricingType: 'per_booking',
    category: 'supplies',
    isActive: true,
    trackInventory: true,
    totalQuantity: 50,
    lowStockThreshold: 10,
  },
  {
    id: 'extra-3',
    name: 'Early Check-in',
    description: 'Arrive before standard check-in time',
    price: 25,
    pricingType: 'per_booking',
    category: 'services',
    isActive: true,
    trackInventory: false,
    totalQuantity: 0,
    lowStockThreshold: 0,
  },
  {
    id: 'extra-4',
    name: 'Late Check-out',
    description: 'Extended stay past standard check-out time',
    price: 25,
    pricingType: 'per_booking',
    category: 'services',
    isActive: true,
    trackInventory: false,
    totalQuantity: 0,
    lowStockThreshold: 0,
  },
  {
    id: 'extra-5',
    name: 'Bike Rental',
    description: 'Mountain bike rental for exploring trails',
    price: 20,
    pricingType: 'per_night',
    category: 'equipment',
    isActive: true,
    trackInventory: true,
    totalQuantity: 8,
    lowStockThreshold: 2,
  },
  {
    id: 'extra-6',
    name: "S'mores Kit",
    description: 'Everything you need for campfire s\'mores',
    price: 15,
    pricingType: 'per_booking',
    category: 'supplies',
    isActive: true,
    trackInventory: true,
    totalQuantity: 30,
    lowStockThreshold: 5,
  },
];

// Get extras from localStorage or use defaults
function getExtras(): Extra[] {
  if (typeof window === 'undefined') return defaultExtras;
  const stored = localStorage.getItem('oms_extras');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return defaultExtras;
    }
  }
  return defaultExtras;
}

// Get resource types for the organization
function getResourceTypes(organizationId: string): ResourceType[] {
  return mockResourceTypes.filter(rt => rt.organizationId === organizationId);
}

// Days of week for scheduling
const DAYS_OF_WEEK = [
  { value: 0, label: 'Sunday', short: 'Sun' },
  { value: 1, label: 'Monday', short: 'Mon' },
  { value: 2, label: 'Tuesday', short: 'Tue' },
  { value: 3, label: 'Wednesday', short: 'Wed' },
  { value: 4, label: 'Thursday', short: 'Thu' },
  { value: 5, label: 'Friday', short: 'Fri' },
  { value: 6, label: 'Saturday', short: 'Sat' },
];

export default function PackagesSettingsPage() {
  const org = useCurrentOrganization();
  const organizationId = org.id;

  // Data
  const [packages, setPackages] = useState<Package[]>(() => getPackages(organizationId));
  const [resourceTypes] = useState<ResourceType[]>(() => getResourceTypes(organizationId));
  const [extras] = useState<Extra[]>(() => getExtras());
  const [stats] = useState(() => getPackageSalesStats(organizationId));

  // UI State
  const [isEditing, setIsEditing] = useState(false);
  const [editingPackage, setEditingPackage] = useState<Partial<Package> | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  // Form state for extras in package
  const [selectedExtras, setSelectedExtras] = useState<PackageExtra[]>([]);

  // Refresh data
  const refreshData = () => {
    setPackages(getPackages(organizationId));
  };

  // Open editor for new package
  const handleNewPackage = () => {
    const maxSortOrder = packages.reduce((max, p) => Math.max(max, p.sortOrder), 0);
    setEditingPackage({
      name: '',
      description: '',
      resourceTypeId: resourceTypes[0]?.id ?? '',
      resourceTypeName: resourceTypes[0]?.name ?? '',
      includedExtras: [],
      basePrice: 0,
      packagePrice: 0,
      discountPercent: 0,
      startDate: null,
      endDate: null,
      daysOfWeek: null,
      minNights: 1,
      maxNights: null,
      imageUrl: null,
      featured: false,
      isActive: true,
      sortOrder: maxSortOrder + 1,
    });
    setSelectedExtras([]);
    setIsEditing(true);
  };

  // Open editor for existing package
  const handleEditPackage = (pkg: Package) => {
    setEditingPackage({ ...pkg });
    setSelectedExtras([...pkg.includedExtras]);
    setIsEditing(true);
  };

  // Calculate prices based on selected extras
  const calculatePrices = () => {
    if (!editingPackage) return;

    // Get resource type base price (simplified - use defaults based on type name)
    const resourceType = resourceTypes.find((rt) => rt.id === editingPackage.resourceTypeId);
    // Use defaults based on resource type name
    const basePrices: Record<string, number> = {
      'cabin': 125,
      'tent': 35,
      'rv': 55,
      'yurt': 95,
    };
    const typeName = resourceType?.name.toLowerCase() ?? '';
    const baseNightPrice = basePrices[typeName] ?? 100;
    const minNights = editingPackage.minNights ?? 1;

    // Calculate base price
    let totalBase = baseNightPrice * minNights;
    for (const extra of selectedExtras) {
      totalBase += extra.originalPrice * extra.quantity;
    }

    setEditingPackage((prev) => ({
      ...prev,
      basePrice: totalBase,
    }));
  };

  // Update discount when package price changes
  const updateDiscount = (packagePrice: number) => {
    if (!editingPackage || !editingPackage.basePrice) return;
    const discount = Math.round(((editingPackage.basePrice - packagePrice) / editingPackage.basePrice) * 100);
    setEditingPackage((prev) => ({
      ...prev,
      packagePrice,
      discountPercent: Math.max(0, discount),
    }));
  };

  // Add extra to package
  const handleAddExtra = (extraId: string) => {
    const extra = extras.find((e) => e.id === extraId);
    if (!extra) return;

    // Check if already added
    if (selectedExtras.some((se) => se.extraId === extraId)) return;

    setSelectedExtras((prev) => [
      ...prev,
      {
        extraId: extra.id,
        extraName: extra.name,
        quantity: 1,
        originalPrice: extra.price,
      },
    ]);
  };

  // Remove extra from package
  const handleRemoveExtra = (extraId: string) => {
    setSelectedExtras((prev) => prev.filter((e) => e.extraId !== extraId));
  };

  // Update extra quantity
  const handleUpdateExtraQuantity = (extraId: string, quantity: number) => {
    setSelectedExtras((prev) =>
      prev.map((e) => (e.extraId === extraId ? { ...e, quantity: Math.max(1, quantity) } : e))
    );
  };

  // Save package
  const handleSavePackage = () => {
    if (!editingPackage || !editingPackage.name || !editingPackage.resourceTypeId) return;

    const resourceType = resourceTypes.find((rt) => rt.id === editingPackage.resourceTypeId);

    const packageData = {
      name: editingPackage.name,
      description: editingPackage.description ?? '',
      resourceTypeId: editingPackage.resourceTypeId,
      resourceTypeName: resourceType?.name ?? '',
      includedExtras: selectedExtras,
      basePrice: editingPackage.basePrice ?? 0,
      packagePrice: editingPackage.packagePrice ?? 0,
      discountPercent: editingPackage.discountPercent ?? 0,
      startDate: editingPackage.startDate ?? null,
      endDate: editingPackage.endDate ?? null,
      daysOfWeek: editingPackage.daysOfWeek ?? null,
      minNights: editingPackage.minNights ?? 1,
      maxNights: editingPackage.maxNights ?? null,
      imageUrl: editingPackage.imageUrl ?? null,
      featured: editingPackage.featured ?? false,
      isActive: editingPackage.isActive ?? true,
      sortOrder: editingPackage.sortOrder ?? 0,
    };

    if (editingPackage.id) {
      updatePackage(organizationId, editingPackage.id, packageData);
    } else {
      createPackage(organizationId, packageData);
    }

    setIsEditing(false);
    setEditingPackage(null);
    setSelectedExtras([]);
    refreshData();
  };

  // Delete package
  const handleDeletePackage = (packageId: string) => {
    deletePackage(organizationId, packageId);
    setDeleteConfirm(null);
    refreshData();
  };

  // Toggle active
  const handleToggleActive = (packageId: string) => {
    togglePackageActive(organizationId, packageId);
    refreshData();
  };

  // Toggle featured
  const handleToggleFeatured = (packageId: string) => {
    togglePackageFeatured(organizationId, packageId);
    refreshData();
  };

  // Move package up/down in sort order
  const handleMovePackage = (packageId: string, direction: 'up' | 'down') => {
    const sortedPackages = [...packages].sort((a, b) => a.sortOrder - b.sortOrder);
    const currentIndex = sortedPackages.findIndex((p) => p.id === packageId);

    if (currentIndex === -1) return;
    if (direction === 'up' && currentIndex === 0) return;
    if (direction === 'down' && currentIndex === sortedPackages.length - 1) return;

    const swapIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    const currentPkg = sortedPackages[currentIndex];
    const swapPkg = sortedPackages[swapIndex];

    if (currentPkg && swapPkg) {
      const tempSort = currentPkg.sortOrder;
      updatePackage(organizationId, currentPkg.id, { sortOrder: swapPkg.sortOrder });
      updatePackage(organizationId, swapPkg.id, { sortOrder: tempSort });
      refreshData();
    }
  };

  // Toggle day of week
  const handleToggleDay = (dayValue: number) => {
    if (!editingPackage) return;

    const currentDays = editingPackage.daysOfWeek ?? [];

    if (currentDays.includes(dayValue)) {
      const newDays = currentDays.filter((d) => d !== dayValue);
      setEditingPackage((prev) => ({
        ...prev,
        daysOfWeek: newDays.length > 0 ? newDays : null,
      }));
    } else {
      setEditingPackage((prev) => ({
        ...prev,
        daysOfWeek: [...currentDays, dayValue].sort(),
      }));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Packages & Bundles</h2>
          <p className="text-sm text-gray-500 mt-1">
            Create packages that combine accommodations with extras at discounted rates
          </p>
        </div>
        <button
          onClick={handleNewPackage}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          New Package
        </button>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <PackageIcon className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Packages</p>
              <p className="text-xl font-semibold">{packages.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <DollarSign className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Revenue</p>
              <p className="text-xl font-semibold">${stats.totalRevenue.toLocaleString()}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Gift className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Sales</p>
              <p className="text-xl font-semibold">{stats.totalSales}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Tag className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Savings Given</p>
              <p className="text-xl font-semibold">${stats.totalSavingsGiven.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Package List */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-4 py-3 border-b border-gray-200">
          <h3 className="font-medium">Packages</h3>
        </div>

        {packages.length === 0 ? (
          <div className="p-8 text-center">
            <PackageIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No packages created yet</p>
            <button onClick={handleNewPackage} className="mt-4 text-blue-600 hover:text-blue-700 font-medium">
              Create your first package
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {packages
              .sort((a, b) => a.sortOrder - b.sortOrder)
              .map((pkg, index) => (
                <div
                  key={pkg.id}
                  className={`p-4 hover:bg-gray-50 ${!pkg.isActive ? 'opacity-60' : ''}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium text-gray-900">{pkg.name}</h4>
                        {pkg.featured && (
                          <span className="px-2 py-0.5 text-xs font-medium bg-yellow-100 text-yellow-800 rounded">
                            Featured
                          </span>
                        )}
                        {!pkg.isActive && (
                          <span className="px-2 py-0.5 text-xs font-medium bg-gray-100 text-gray-600 rounded">
                            Inactive
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 mt-1">{pkg.description}</p>

                      {/* Package details */}
                      <div className="mt-3 flex flex-wrap gap-4 text-sm">
                        <div className="flex items-center gap-1 text-gray-600">
                          <span className="font-medium">Resource:</span> {pkg.resourceTypeName}
                        </div>
                        <div className="flex items-center gap-1 text-gray-600">
                          <span className="font-medium">Extras:</span> {pkg.includedExtras.length} included
                        </div>
                        <div className="flex items-center gap-1 text-gray-600">
                          <span className="font-medium">Min Nights:</span> {pkg.minNights}
                          {pkg.maxNights && ` - ${pkg.maxNights}`}
                        </div>
                        {pkg.daysOfWeek && (
                          <div className="flex items-center gap-1 text-gray-600">
                            <Calendar className="w-4 h-4" />
                            {pkg.daysOfWeek
                              .map((d) => DAYS_OF_WEEK.find((dow) => dow.value === d)?.short)
                              .join(', ')}
                          </div>
                        )}
                      </div>

                      {/* Pricing */}
                      <div className="mt-3 flex items-center gap-4">
                        <div className="text-gray-400 line-through">${pkg.basePrice}</div>
                        <div className="text-lg font-semibold text-green-600">${pkg.packagePrice}</div>
                        <div className="px-2 py-0.5 text-xs font-medium bg-green-100 text-green-800 rounded">
                          Save {pkg.discountPercent}%
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleMovePackage(pkg.id, 'up')}
                        disabled={index === 0}
                        className="p-1.5 text-gray-400 hover:text-gray-600 disabled:opacity-30"
                        title="Move up"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleMovePackage(pkg.id, 'down')}
                        disabled={index === packages.length - 1}
                        className="p-1.5 text-gray-400 hover:text-gray-600 disabled:opacity-30"
                        title="Move down"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleToggleFeatured(pkg.id)}
                        className={`p-1.5 ${
                          pkg.featured ? 'text-yellow-500 hover:text-yellow-600' : 'text-gray-400 hover:text-gray-600'
                        }`}
                        title={pkg.featured ? 'Remove from featured' : 'Mark as featured'}
                      >
                        {pkg.featured ? <Star className="w-4 h-4 fill-current" /> : <StarOff className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => handleToggleActive(pkg.id)}
                        className={`p-1.5 ${
                          pkg.isActive ? 'text-green-500 hover:text-green-600' : 'text-gray-400 hover:text-gray-600'
                        }`}
                        title={pkg.isActive ? 'Deactivate' : 'Activate'}
                      >
                        {pkg.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => handleEditPackage(pkg)}
                        className="p-1.5 text-gray-400 hover:text-blue-600"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(pkg.id)}
                        className="p-1.5 text-gray-400 hover:text-red-600"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Delete confirmation */}
                  {deleteConfirm === pkg.id && (
                    <div className="mt-3 p-3 bg-red-50 rounded-lg border border-red-200">
                      <p className="text-sm text-red-700">
                        Are you sure you want to delete this package? This cannot be undone.
                      </p>
                      <div className="mt-2 flex gap-2">
                        <button
                          onClick={() => handleDeletePackage(pkg.id)}
                          className="px-3 py-1.5 text-sm bg-red-600 text-white rounded hover:bg-red-700"
                        >
                          Delete
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(null)}
                          className="px-3 py-1.5 text-sm bg-white border border-gray-300 rounded hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {isEditing && editingPackage && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white">
              <h3 className="text-lg font-semibold">
                {editingPackage.id ? 'Edit Package' : 'Create Package'}
              </h3>
              <button
                onClick={() => {
                  setIsEditing(false);
                  setEditingPackage(null);
                  setSelectedExtras([]);
                }}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Basic Info */}
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Basic Information</h4>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Package Name</label>
                  <input
                    type="text"
                    value={editingPackage.name ?? ''}
                    onChange={(e) => setEditingPackage((prev) => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Family Adventure Weekend"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={editingPackage.description ?? ''}
                    onChange={(e) => setEditingPackage((prev) => ({ ...prev, description: e.target.value }))}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Describe what's included in this package..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Resource Type</label>
                  <select
                    value={editingPackage.resourceTypeId ?? ''}
                    onChange={(e) => {
                      const rt = resourceTypes.find((r) => r.id === e.target.value);
                      setEditingPackage((prev) => ({
                        ...prev,
                        resourceTypeId: e.target.value,
                        resourceTypeName: rt?.name ?? '',
                      }));
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    {resourceTypes.map((rt) => (
                      <option key={rt.id} value={rt.id}>
                        {rt.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Included Extras */}
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Included Extras</h4>

                {selectedExtras.length > 0 && (
                  <div className="space-y-2">
                    {selectedExtras.map((extra) => (
                      <div
                        key={extra.extraId}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex-1">
                          <span className="font-medium">{extra.extraName}</span>
                          <span className="text-gray-500 ml-2">${extra.originalPrice} each</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <label className="text-sm text-gray-600">Qty:</label>
                          <input
                            type="number"
                            min="1"
                            value={extra.quantity}
                            onChange={(e) =>
                              handleUpdateExtraQuantity(extra.extraId, parseInt(e.target.value) || 1)
                            }
                            className="w-16 px-2 py-1 border border-gray-300 rounded text-center"
                          />
                          <button
                            onClick={() => handleRemoveExtra(extra.extraId)}
                            className="p-1 text-gray-400 hover:text-red-600"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Add Extra</label>
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) handleAddExtra(e.target.value);
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select an extra to add...</option>
                    {extras
                      .filter((e) => e.isActive && !selectedExtras.some((se) => se.extraId === e.id))
                      .map((extra) => (
                        <option key={extra.id} value={extra.id}>
                          {extra.name} - ${extra.price}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              {/* Pricing */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-gray-900">Pricing</h4>
                  <button
                    onClick={calculatePrices}
                    className="text-sm text-blue-600 hover:text-blue-700"
                  >
                    Auto-calculate base price
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Base Price (Regular Total)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2 text-gray-500">$</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={editingPackage.basePrice ?? 0}
                        onChange={(e) =>
                          setEditingPackage((prev) => ({ ...prev, basePrice: parseFloat(e.target.value) || 0 }))
                        }
                        className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Package Price</label>
                    <div className="relative">
                      <span className="absolute left-3 top-2 text-gray-500">$</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={editingPackage.packagePrice ?? 0}
                        onChange={(e) => updateDiscount(parseFloat(e.target.value) || 0)}
                        className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Discount</label>
                    <div className="px-3 py-2 bg-green-50 border border-green-200 rounded-lg text-green-700 font-medium">
                      {editingPackage.discountPercent ?? 0}% off
                    </div>
                  </div>
                </div>
              </div>

              {/* Availability */}
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Availability</h4>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Min Nights</label>
                    <input
                      type="number"
                      min="1"
                      value={editingPackage.minNights ?? 1}
                      onChange={(e) =>
                        setEditingPackage((prev) => ({ ...prev, minNights: parseInt(e.target.value) || 1 }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Max Nights (optional)</label>
                    <input
                      type="number"
                      min="1"
                      value={editingPackage.maxNights ?? ''}
                      onChange={(e) =>
                        setEditingPackage((prev) => ({
                          ...prev,
                          maxNights: e.target.value ? parseInt(e.target.value) : null,
                        }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="No limit"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Date (optional)</label>
                    <input
                      type="date"
                      value={editingPackage.startDate ?? ''}
                      onChange={(e) =>
                        setEditingPackage((prev) => ({
                          ...prev,
                          startDate: e.target.value || null,
                        }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">End Date (optional)</label>
                    <input
                      type="date"
                      value={editingPackage.endDate ?? ''}
                      onChange={(e) =>
                        setEditingPackage((prev) => ({
                          ...prev,
                          endDate: e.target.value || null,
                        }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Check-in Days (optional - leave empty for any day)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {DAYS_OF_WEEK.map((day) => (
                      <button
                        key={day.value}
                        onClick={() => handleToggleDay(day.value)}
                        className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                          editingPackage.daysOfWeek?.includes(day.value)
                            ? 'bg-blue-100 border-blue-300 text-blue-700'
                            : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        {day.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Display Options */}
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Display Options</h4>

                <div className="flex items-center gap-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingPackage.isActive ?? true}
                      onChange={(e) => setEditingPackage((prev) => ({ ...prev, isActive: e.target.checked }))}
                      className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Active</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingPackage.featured ?? false}
                      onChange={(e) => setEditingPackage((prev) => ({ ...prev, featured: e.target.checked }))}
                      className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Featured</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3 sticky bottom-0 bg-white">
              <button
                onClick={() => {
                  setIsEditing(false);
                  setEditingPackage(null);
                  setSelectedExtras([]);
                }}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSavePackage}
                disabled={!editingPackage.name || !editingPackage.resourceTypeId}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {editingPackage.id ? 'Save Changes' : 'Create Package'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
