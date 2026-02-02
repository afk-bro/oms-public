'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  MapPin,
  Users,
  DollarSign,
  CheckCircle,
  XCircle,
  Tent,
  Truck,
  Home,
  Upload,
  Download,
  FileText,
  AlertTriangle,
  X,
  Anchor,
  Image as ImageIcon,
  GripVertical,
  Star,
  Camera,
  Wifi,
  Zap,
  Droplets,
  ParkingCircle,
  Flame,
  TreePine,
  Dog,
  Waves,
  Mountain,
  Utensils,
  ShowerHead,
  Bike,
  Accessibility,
  Calendar,
  Copy,
  Link2,
  Sun,
} from 'lucide-react';
import { toast } from 'sonner';
import { useCurrentOrganization } from '@/lib/hooks/useCurrentOrganization';
import {
  getResourcesByOrganization,
  ORG_PINE_VALLEY,
  ORG_SUNSET_MARINA,
} from '@/lib/data/mock-data';

// Helper to get resource types with icons for all organizations
const allResourceTypes = [
  // Pine Valley Campground
  { id: 'tent', organizationId: ORG_PINE_VALLEY, name: 'Tent Campsite', icon: 'tent', color: '#22c55e' },
  { id: 'rv', organizationId: ORG_PINE_VALLEY, name: 'RV Site', icon: 'rv', color: '#3b82f6' },
  { id: 'cabin', organizationId: ORG_PINE_VALLEY, name: 'Rustic Cabin', icon: 'cabin', color: '#f59e0b' },
  // Sunset Marina
  { id: 'slip-small', organizationId: ORG_SUNSET_MARINA, name: 'Small Slip (under 30ft)', icon: 'slip', color: '#06b6d4' },
  { id: 'slip-medium', organizationId: ORG_SUNSET_MARINA, name: 'Medium Slip (30-50ft)', icon: 'slip', color: '#8b5cf6' },
  { id: 'slip-large', organizationId: ORG_SUNSET_MARINA, name: 'Large Slip (50ft+)', icon: 'slip', color: '#ec4899' },
];

// Mock resources data - now unused, using organization-filtered data from mock-data.ts
// @ts-expect-error - keeping for reference
const _initialResources = [
  {
    id: 'r1',
    name: 'Site A1 - Lakefront',
    code: 'A1',
    typeId: 'tent',
    typeName: 'Tent Campsite',
    capacity: 6,
    basePrice: 35,
    attributes: { location: 'lakefront', shade: 'partial', firepit: true },
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'r2',
    name: 'Site A2 - Forest',
    code: 'A2',
    typeId: 'tent',
    typeName: 'Tent Campsite',
    capacity: 4,
    basePrice: 30,
    attributes: { location: 'forest', shade: 'full', firepit: true },
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'r3',
    name: 'Site A3 - Meadow',
    code: 'A3',
    typeId: 'tent',
    typeName: 'Tent Campsite',
    capacity: 6,
    basePrice: 32,
    attributes: { location: 'meadow', shade: 'none', firepit: true },
    isActive: false,
    sortOrder: 3,
  },
  {
    id: 'r4',
    name: 'RV-01 Pull-Through',
    code: 'RV01',
    typeId: 'rv',
    typeName: 'RV Site',
    capacity: 8,
    basePrice: 55,
    attributes: { hookups: '50amp', length: 45, pullThrough: true },
    isActive: true,
    sortOrder: 4,
  },
  {
    id: 'r5',
    name: 'RV-02 Back-In',
    code: 'RV02',
    typeId: 'rv',
    typeName: 'RV Site',
    capacity: 6,
    basePrice: 50,
    attributes: { hookups: '30amp', length: 35, pullThrough: false },
    isActive: true,
    sortOrder: 5,
  },
  {
    id: 'r6',
    name: 'RV-05 Full Hookup',
    code: 'RV05',
    typeId: 'rv',
    typeName: 'RV Site',
    capacity: 8,
    basePrice: 60,
    attributes: { hookups: '50amp', length: 50, pullThrough: true, sewer: true },
    isActive: true,
    sortOrder: 6,
  },
  {
    id: 'r7',
    name: 'Pine Cabin',
    code: 'CAB1',
    typeId: 'cabin',
    typeName: 'Rustic Cabin',
    capacity: 4,
    basePrice: 120,
    attributes: { beds: 2, bathroom: true, kitchen: false },
    isActive: true,
    sortOrder: 7,
  },
  {
    id: 'r8',
    name: 'Oak Cabin',
    code: 'CAB2',
    typeId: 'cabin',
    typeName: 'Rustic Cabin',
    capacity: 6,
    basePrice: 150,
    attributes: { beds: 3, bathroom: true, kitchen: true },
    isActive: true,
    sortOrder: 8,
  },
];

// Resource type icon component
function ResourceTypeIcon({ type, className = 'h-5 w-5' }: { type: string; className?: string }) {
  switch (type) {
    case 'tent':
      return <Tent className={className} />;
    case 'rv':
      return <Truck className={className} />;
    case 'cabin':
      return <Home className={className} />;
    case 'slip':
    case 'slip-small':
    case 'slip-medium':
    case 'slip-large':
      return <Anchor className={className} />;
    default:
      return <MapPin className={className} />;
  }
}

interface ResourcePhoto {
  id: string;
  url: string;
  caption: string;
  isPrimary: boolean;
  sortOrder: number;
}

interface Amenity {
  id: string;
  name: string;
  icon: string;
  enabled: boolean;
}

interface SeasonPriceOverride {
  seasonId: string;
  seasonName: string;
  overrideEnabled: boolean;
  customMultiplier?: number;
}

interface Resource {
  id: string;
  name: string;
  code: string;
  typeId: string;
  typeName: string;
  capacity: number;
  basePrice: number;
  attributes: Record<string, unknown>;
  isActive: boolean;
  sortOrder: number;
  photos?: ResourcePhoto[];
  amenities?: string[]; // Array of amenity IDs
  seasonPriceOverrides?: SeasonPriceOverride[]; // Override seasonal pricing per resource
}

// CSV Import types
interface ImportRow {
  rowNumber: number;
  data: {
    name: string;
    code: string;
    typeName: string;
    capacity: string;
    basePrice: string;
    isActive: string;
  };
  errors: string[];
  isValid: boolean;
}

// Available amenities (would come from settings in production)
const availableAmenities: Amenity[] = [
  { id: 'wifi', name: 'WiFi', icon: 'Wifi', enabled: true },
  { id: 'electric', name: 'Electric Hookup', icon: 'Zap', enabled: true },
  { id: 'water', name: 'Water Hookup', icon: 'Droplets', enabled: true },
  { id: 'parking', name: 'Parking', icon: 'ParkingCircle', enabled: true },
  { id: 'fire-pit', name: 'Fire Pit', icon: 'Flame', enabled: true },
  { id: 'shade', name: 'Shaded Area', icon: 'TreePine', enabled: true },
  { id: 'pet-friendly', name: 'Pet Friendly', icon: 'Dog', enabled: true },
  { id: 'waterfront', name: 'Waterfront', icon: 'Waves', enabled: true },
  { id: 'mountain-view', name: 'Mountain View', icon: 'Mountain', enabled: true },
  { id: 'picnic-table', name: 'Picnic Table', icon: 'Utensils', enabled: true },
  { id: 'restrooms', name: 'Nearby Restrooms', icon: 'ShowerHead', enabled: true },
  { id: 'bike-trails', name: 'Bike Trails Access', icon: 'Bike', enabled: true },
  { id: 'accessible', name: 'ADA Accessible', icon: 'Accessibility', enabled: true },
];

// Icon mapping for amenities
const amenityIconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Wifi, Zap, Droplets, ParkingCircle, Flame, TreePine, Dog, Waves, Mountain, Utensils, ShowerHead, Bike, Accessibility,
};

// Sample amenities by resource ID (for demo data)
const sampleAmenitiesByResourceId: Record<string, string[]> = {
  '1': ['electric', 'water', 'fire-pit', 'picnic-table', 'restrooms', 'waterfront'], // Site A1
  '2': ['electric', 'water', 'fire-pit', 'picnic-table', 'shade', 'pet-friendly'], // Site A2
  '3': ['fire-pit', 'picnic-table', 'mountain-view'], // Site A3
  '4': ['wifi', 'electric', 'water', 'parking', 'accessible'], // RV-01
  '5': ['wifi', 'electric', 'water', 'parking'], // RV-02
  '6': ['wifi', 'electric', 'water', 'parking', 'accessible'], // RV-05
  '7': ['wifi', 'parking', 'pet-friendly', 'accessible', 'restrooms'], // Pine Cabin
};

export default function ResourcesPage() {
  // Get current organization from session
  const currentOrg = useCurrentOrganization();

  // Get resource types filtered by organization
  const resourceTypes = useMemo(() => {
    return allResourceTypes.filter(rt => rt.organizationId === currentOrg.id);
  }, [currentOrg.id]);

  // Get initial resources from centralized mock data, filtered by organization
  const orgResources = useMemo(() => {
    const mockResources = getResourcesByOrganization(currentOrg.id);
    return mockResources.map((r, idx) => ({
      id: r.id,
      name: r.name,
      code: r.name.split(' ')[1] || `R${idx + 1}`,
      typeId: r.typeId,
      typeName: r.typeName,
      capacity: r.capacity || 4,
      basePrice: r.basePrice || 50,
      attributes: {},
      isActive: true,
      sortOrder: idx + 1,
      photos: samplePhotosByResourceId[r.id] || [],
      amenities: sampleAmenitiesByResourceId[r.id] || [],
    }));
  }, [currentOrg.id]);

  const [resources, setResources] = useState<Resource[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingResource, setEditingResource] = useState<Resource | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  // Import state
  const [showImportModal, setShowImportModal] = useState(false);
  const [importData, setImportData] = useState<ImportRow[]>([]);
  const [importStep, setImportStep] = useState<'upload' | 'preview'>('upload');

  // iCal feed state
  const [showIcalModal, setShowIcalModal] = useState<string | null>(null);
  const icalSecret = 'abc123xyz789'; // In production, get from settings
  const orgSlug = 'demo-campground'; // In production, get from organization

  // Initialize resources when organization changes
  useEffect(() => {
    setResources(orgResources);
  }, [orgResources]);

  // Filter resources
  const filteredResources = resources.filter((resource) => {
    const matchesSearch =
      searchQuery === '' ||
      resource.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === '' || resource.typeId === typeFilter;
    const matchesStatus =
      statusFilter === '' ||
      (statusFilter === 'active' && resource.isActive) ||
      (statusFilter === 'inactive' && !resource.isActive);
    return matchesSearch && matchesType && matchesStatus;
  });

  // Handle create resource
  const handleCreateResource = (newResource: Omit<Resource, 'id' | 'sortOrder'>) => {
    const resource: Resource = {
      ...newResource,
      id: `r${Date.now()}`,
      sortOrder: resources.length + 1,
    };
    setResources([...resources, resource]);
    setShowCreateModal(false);
  };

  // Handle edit resource
  const handleEditResource = (updatedResource: Resource | Omit<Resource, 'id' | 'sortOrder'>) => {
    if ('id' in updatedResource) {
      setResources(resources.map((r) => (r.id === updatedResource.id ? updatedResource : r)));
    }
    setShowEditModal(false);
    setEditingResource(null);
  };

  // Handle delete/deactivate resource
  const handleDeleteResource = (resourceId: string) => {
    setResources(resources.map((r) => (r.id === resourceId ? { ...r, isActive: false } : r)));
    setShowDeleteConfirm(null);
  };

  // Handle reactivate resource
  const handleReactivateResource = (resourceId: string) => {
    setResources(resources.map((r) => (r.id === resourceId ? { ...r, isActive: true } : r)));
  };

  // Open edit modal
  const openEditModal = (resource: Resource) => {
    setEditingResource(resource);
    setShowEditModal(true);
  };

  // Download CSV template
  const downloadCSVTemplate = () => {
    const headers = ['Name', 'Code', 'Type', 'Capacity', 'Base Price', 'Active'];
    const exampleRows = [
      ['Site B1 - Lakefront', 'B1', 'Tent Campsite', '6', '35.00', 'Yes'],
      ['RV-10 Full Hookup', 'RV10', 'RV Site', '8', '55.00', 'Yes'],
      ['Maple Cabin', 'CAB3', 'Rustic Cabin', '4', '120.00', 'Yes'],
    ];

    const csvContent = [
      headers.join(','),
      ...exampleRows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'resources_import_template.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);

    toast.success('Template downloaded!');
  };

  // Parse CSV file
  const parseCSV = (text: string): ImportRow[] => {
    const lines = text.split('\n').filter(line => line.trim());
    if (lines.length < 2) return [];

    // Skip header row
    const dataRows = lines.slice(1);
    const existingCodes = new Set(resources.map(r => r.code.toLowerCase()));

    return dataRows.map((line, index) => {
      // Parse CSV line handling quoted values
      const values: string[] = [];
      let current = '';
      let inQuotes = false;

      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          values.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      values.push(current.trim());

      const data = {
        name: values[0] || '',
        code: values[1] || '',
        typeName: values[2] || '',
        capacity: values[3] || '',
        basePrice: values[4] || '',
        isActive: values[5] || 'Yes',
      };

      const errors: string[] = [];

      // Validate name
      if (!data.name.trim()) {
        errors.push('Name is required');
      }

      // Validate code
      if (!data.code.trim()) {
        errors.push('Code is required');
      } else if (existingCodes.has(data.code.toLowerCase())) {
        errors.push(`Code "${data.code}" already exists`);
      }

      // Validate type
      const validTypes = resourceTypes.map(t => t.name.toLowerCase());
      if (!data.typeName.trim()) {
        errors.push('Type is required');
      } else if (!validTypes.includes(data.typeName.toLowerCase())) {
        errors.push(`Invalid type. Use: ${resourceTypes.map(t => t.name).join(', ')}`);
      }

      // Validate capacity
      const capacityNum = parseInt(data.capacity);
      if (!data.capacity.trim() || isNaN(capacityNum)) {
        errors.push('Capacity must be a number');
      } else if (capacityNum < 1) {
        errors.push('Capacity must be at least 1');
      }

      // Validate price
      const priceNum = parseFloat(data.basePrice);
      if (!data.basePrice.trim() || isNaN(priceNum)) {
        errors.push('Base Price must be a number');
      } else if (priceNum < 0) {
        errors.push('Base Price cannot be negative');
      }

      return {
        rowNumber: index + 2, // +2 for 1-indexed and header row
        data,
        errors,
        isValid: errors.length === 0,
      };
    });
  };

  // Handle file upload
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      toast.error('Please upload a CSV file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const parsed = parseCSV(text);

      if (parsed.length === 0) {
        toast.error('No data found in CSV file');
        return;
      }

      setImportData(parsed);
      setImportStep('preview');
    };
    reader.readAsText(file);

    // Reset input
    event.target.value = '';
  };

  // Confirm import
  const confirmImport = () => {
    const validRows = importData.filter(row => row.isValid);

    if (validRows.length === 0) {
      toast.error('No valid rows to import');
      return;
    }

    const newResources: Resource[] = validRows.map((row, index) => {
      const matchedType = resourceTypes.find(
        t => t.name.toLowerCase() === row.data.typeName.toLowerCase()
      );

      return {
        id: `r${Date.now()}-${index}`,
        name: row.data.name,
        code: row.data.code.toUpperCase(),
        typeId: matchedType?.id || 'tent',
        typeName: matchedType?.name || 'Tent Campsite',
        capacity: parseInt(row.data.capacity),
        basePrice: parseFloat(row.data.basePrice),
        attributes: {},
        isActive: row.data.isActive.toLowerCase() === 'yes' || row.data.isActive === '1' || row.data.isActive.toLowerCase() === 'true',
        sortOrder: resources.length + index + 1,
      };
    });

    setResources([...resources, ...newResources]);
    setShowImportModal(false);
    setImportData([]);
    setImportStep('upload');

    toast.success(`Successfully imported ${newResources.length} resource${newResources.length === 1 ? '' : 's'}`);
  };

  // Close import modal
  const closeImportModal = () => {
    setShowImportModal(false);
    setImportData([]);
    setImportStep('upload');
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">Resources</h1>
          <p className="mt-1 text-gray-600">
            Manage your bookable resources - campsites, RV sites, cabins, and more
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowImportModal(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition-colors"
          >
            <Upload className="h-5 w-5" />
            Import
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 font-medium text-white shadow-sm hover:bg-[#0a3d2e] transition-colors"
          >
            <Plus className="h-5 w-5" />
            New Resource
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-col gap-4 sm:flex-row">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name or code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-gray-300 pl-10 pr-4 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
          />
        </div>

        {/* Type Filter */}
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="appearance-none rounded-lg border border-gray-300 bg-white pl-10 pr-8 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
          >
            <option value="">All Types</option>
            {resourceTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Resources Table */}
      <div className="mt-6 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Resource
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Capacity
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Base Price
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Status
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {filteredResources.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                  {searchQuery || typeFilter || statusFilter
                    ? 'No resources match your filters'
                    : 'No resources found. Create your first resource to get started.'}
                </td>
              </tr>
            ) : (
              filteredResources.map((resource) => {
                const resourceType = resourceTypes.find((t) => t.id === resource.typeId);
                return (
                  <tr key={resource.id} className={!resource.isActive ? 'bg-gray-50 opacity-60' : ''}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-10 w-10 items-center justify-center rounded-lg"
                          style={{ backgroundColor: `${resourceType?.color || '#888'}20` }}
                        >
                          <ResourceTypeIcon
                            type={resource.typeId}
                            className="h-5 w-5"
                          />
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{resource.name}</div>
                          <div className="text-sm text-gray-500">Code: {resource.code}</div>
                          {/* Amenity Icons */}
                          {resource.amenities && resource.amenities.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {resource.amenities.slice(0, 5).map(amenityId => {
                                const amenity = availableAmenities.find(a => a.id === amenityId);
                                if (!amenity) return null;
                                const IconComponent = amenityIconMap[amenity.icon] || Wifi;
                                return (
                                  <span
                                    key={amenityId}
                                    className="inline-flex items-center justify-center w-5 h-5 rounded bg-gray-100 text-gray-500"
                                    title={amenity.name}
                                  >
                                    <IconComponent className="h-3 w-3" />
                                  </span>
                                );
                              })}
                              {resource.amenities.length > 5 && (
                                <span className="text-xs text-gray-400">
                                  +{resource.amenities.length - 5} more
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
                        style={{
                          backgroundColor: `${resourceType?.color || '#888'}15`,
                          color: resourceType?.color || '#888',
                        }}
                      >
                        <ResourceTypeIcon type={resource.typeId} className="h-3.5 w-3.5" />
                        {resource.typeName}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-1 text-gray-900">
                        <Users className="h-4 w-4 text-gray-400" />
                        {resource.capacity}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-1 text-gray-900">
                        <DollarSign className="h-4 w-4 text-gray-400" />
                        {resource.basePrice.toFixed(2)}/night
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {resource.isActive ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-800">
                          <CheckCircle className="h-3.5 w-3.5" />
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
                          <XCircle className="h-3.5 w-3.5" />
                          Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setShowIcalModal(resource.id)}
                          className="rounded-lg p-2 text-gray-400 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                          title="Get iCal Feed URL"
                        >
                          <Calendar className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => openEditModal(resource)}
                          className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                          title="Edit resource"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        {resource.isActive ? (
                          <button
                            onClick={() => setShowDeleteConfirm(resource.id)}
                            className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                            title="Deactivate resource"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleReactivateResource(resource.id)}
                            className="rounded-lg p-2 text-gray-400 hover:bg-green-50 hover:text-green-600 transition-colors"
                            title="Reactivate resource"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Summary */}
      <div className="mt-4 text-sm text-gray-500">
        Showing {filteredResources.length} of {resources.length} resources
        {filteredResources.filter((r) => r.isActive).length < filteredResources.length && (
          <span>
            {' '}
            ({filteredResources.filter((r) => r.isActive).length} active,{' '}
            {filteredResources.filter((r) => !r.isActive).length} inactive)
          </span>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <ResourceFormModal
          onClose={() => setShowCreateModal(false)}
          onSave={handleCreateResource}
          resourceTypes={resourceTypes}
        />
      )}

      {/* Edit Modal */}
      {showEditModal && editingResource && (
        <ResourceFormModal
          resource={editingResource}
          onClose={() => {
            setShowEditModal(false);
            setEditingResource(null);
          }}
          onSave={handleEditResource}
          resourceTypes={resourceTypes}
        />
      )}

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-xl mx-4 w-full" style={{ maxWidth: '24rem' }}>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="rounded-full bg-red-100 p-2">
                  <Trash2 className="h-6 w-6 text-red-600" />
                </div>
                <h3 className="font-semibold text-lg text-gray-900">Deactivate Resource?</h3>
              </div>

              <p className="text-gray-600 mb-6">
                This resource will be marked as inactive and will no longer be available for new
                bookings. Existing bookings will not be affected. You can reactivate it later.
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeleteResource(showDeleteConfirm)}
                  className="flex-1 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition-colors"
                >
                  Deactivate
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* iCal Feed URL Modal */}
      {showIcalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div
            className="bg-white rounded-xl shadow-xl mx-4 w-full overflow-hidden"
            style={{ maxWidth: '32rem' }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ical-modal-title"
          >
            {/* Header */}
            <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h2 id="ical-modal-title" className="font-semibold text-lg text-gray-900">
                    iCal Feed URL
                  </h2>
                  <p className="text-sm text-gray-500">
                    {resources.find(r => r.id === showIcalModal)?.name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowIcalModal(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content */}
            <div className="px-6 py-4 space-y-4">
              <p className="text-sm text-gray-600">
                Use this URL to subscribe to this resource&apos;s calendar in Google Calendar, Apple Calendar, Outlook, or any app that supports iCal feeds.
              </p>

              <div className="space-y-3">
                <div className="p-3 rounded-lg bg-gray-50 border border-gray-200">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Feed URL</span>
                    <button
                      onClick={() => {
                        const url = `${window.location.origin}/api/ical/${orgSlug}/resource/${showIcalModal}?token=${icalSecret}`;
                        navigator.clipboard.writeText(url);
                        toast.success('URL copied to clipboard');
                      }}
                      className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium"
                    >
                      <Copy className="h-3 w-3" />
                      Copy
                    </button>
                  </div>
                  <code className="text-xs text-gray-700 break-all block">
                    {typeof window !== 'undefined' ? window.location.origin : 'https://example.com'}/api/ical/{orgSlug}/resource/{showIcalModal}?token={icalSecret}
                  </code>
                </div>

                <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
                  <div className="flex gap-2">
                    <Link2 className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div className="text-xs text-blue-800">
                      <p className="font-medium mb-1">How to use:</p>
                      <ul className="list-disc list-inside space-y-0.5 text-blue-700">
                        <li>Google Calendar: Settings → Add calendar → From URL</li>
                        <li>Apple Calendar: File → New Calendar Subscription</li>
                        <li>Outlook: Add calendar → Subscribe from web</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-gray-200 px-6 py-4">
              <button
                onClick={() => setShowIcalModal(null)}
                className="w-full rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div
            className="bg-white rounded-xl shadow-xl mx-4 w-full overflow-hidden"
            style={{ maxWidth: '48rem' }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="import-modal-title"
          >
            {/* Header */}
            <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h2 id="import-modal-title" className="font-semibold text-lg text-gray-900">
                Import Resources from CSV
              </h2>
              <button
                onClick={closeImportModal}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                aria-label="Close import modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content */}
            <div className="px-6 py-4">
              {importStep === 'upload' ? (
                <div className="space-y-6">
                  {/* Instructions */}
                  <div className="rounded-lg bg-blue-50 p-4">
                    <div className="flex gap-3">
                      <FileText className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-medium text-blue-900">CSV Format Requirements</h3>
                        <ul className="mt-2 text-sm text-blue-800 space-y-1 list-disc list-inside">
                          <li>First row must be headers: Name, Code, Type, Capacity, Base Price, Active</li>
                          <li>Type must match exactly: Tent Campsite, RV Site, or Rustic Cabin</li>
                          <li>Active column accepts: Yes, No, 1, 0, true, false</li>
                          <li>Codes must be unique and not already exist in the system</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Download Template */}
                  <div className="flex items-center gap-4">
                    <button
                      onClick={downloadCSVTemplate}
                      className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition-colors"
                    >
                      <Download className="h-4 w-4" />
                      Download Template
                    </button>
                    <span className="text-sm text-gray-500">
                      Download a sample CSV file with the correct format
                    </span>
                  </div>

                  {/* File Upload */}
                  <div>
                    <label
                      htmlFor="csv-upload"
                      className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-8 hover:border-[#06251c] hover:bg-gray-100 transition-colors"
                    >
                      <Upload className="h-12 w-12 text-gray-400 mb-3" />
                      <span className="text-sm font-medium text-gray-700">
                        Click to upload or drag and drop
                      </span>
                      <span className="text-xs text-gray-500 mt-1">
                        CSV files only
                      </span>
                      <input
                        id="csv-upload"
                        type="file"
                        accept=".csv"
                        onChange={handleFileUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Summary */}
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm text-gray-600">
                        {importData.filter(r => r.isValid).length} of {importData.length} rows ready to import
                      </span>
                    </div>
                    {importData.some(r => !r.isValid) && (
                      <div className="flex items-center gap-2 text-amber-600">
                        <AlertTriangle className="h-4 w-4" />
                        <span className="text-sm font-medium">
                          {importData.filter(r => !r.isValid).length} row(s) have errors
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Preview Table */}
                  <div className="max-h-[40vh] overflow-auto rounded-lg border border-gray-200">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50 sticky top-0">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">Row</th>
                          <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">Status</th>
                          <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">Name</th>
                          <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">Code</th>
                          <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">Type</th>
                          <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">Capacity</th>
                          <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">Price</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 bg-white">
                        {importData.map((row) => (
                          <tr
                            key={row.rowNumber}
                            className={row.isValid ? '' : 'bg-red-50'}
                          >
                            <td className="px-4 py-2 text-sm text-gray-500">{row.rowNumber}</td>
                            <td className="px-4 py-2">
                              {row.isValid ? (
                                <CheckCircle className="h-4 w-4 text-green-500" />
                              ) : (
                                <div className="group relative">
                                  <XCircle className="h-4 w-4 text-red-500 cursor-help" />
                                  <div className="invisible group-hover:visible absolute left-0 top-6 z-10 w-64 rounded-lg bg-gray-900 p-2 text-xs text-white shadow-lg">
                                    {row.errors.map((error, i) => (
                                      <div key={i}>{error}</div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-2 text-sm text-gray-900">{row.data.name || '-'}</td>
                            <td className="px-4 py-2 text-sm font-mono text-gray-900">{row.data.code || '-'}</td>
                            <td className="px-4 py-2 text-sm text-gray-900">{row.data.typeName || '-'}</td>
                            <td className="px-4 py-2 text-sm text-gray-900">{row.data.capacity || '-'}</td>
                            <td className="px-4 py-2 text-sm text-gray-900">
                              {row.data.basePrice ? `$${row.data.basePrice}` : '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Back Button */}
                  <button
                    onClick={() => {
                      setImportStep('upload');
                      setImportData([]);
                    }}
                    className="text-sm text-gray-600 hover:text-gray-900 underline"
                  >
                    ← Upload a different file
                  </button>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-gray-200 px-6 py-4 flex gap-3">
              <button
                onClick={closeImportModal}
                className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              {importStep === 'preview' && (
                <button
                  onClick={confirmImport}
                  disabled={!importData.some(r => r.isValid)}
                  className="flex-1 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Import {importData.filter(r => r.isValid).length} Resource{importData.filter(r => r.isValid).length !== 1 ? 's' : ''}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Sample photos for demo resources - keyed by resource ID matching mock-data.ts
const samplePhotosByResourceId: Record<string, ResourcePhoto[]> = {
  // Site A1 (id: '1')
  '1': [
    { id: 'p1', url: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800', caption: 'Lakefront tent site with beautiful views', isPrimary: true, sortOrder: 1 },
    { id: 'p2', url: 'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?w=800', caption: 'Fire pit area for evening gatherings', isPrimary: false, sortOrder: 2 },
    { id: 'p3', url: 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?w=800', caption: 'Morning mist over the lake', isPrimary: false, sortOrder: 3 },
  ],
  // Site A2 (id: '2')
  '2': [
    { id: 'p4', url: 'https://images.unsplash.com/photo-1533873984035-25970ab07461?w=800', caption: 'Shaded forest campsite', isPrimary: true, sortOrder: 1 },
    { id: 'p5', url: 'https://images.unsplash.com/photo-1445308394109-4ec2920981b1?w=800', caption: 'Hiking trail access nearby', isPrimary: false, sortOrder: 2 },
  ],
  // Site A3 (id: '3')
  '3': [
    { id: 'p11', url: 'https://images.unsplash.com/photo-1487730116445-4e6e8e6c44e3?w=800', caption: 'Spacious meadow site', isPrimary: true, sortOrder: 1 },
    { id: 'p12', url: 'https://images.unsplash.com/photo-1517823382935-51bfcb0ec6bc?w=800', caption: 'Picnic table and seating area', isPrimary: false, sortOrder: 2 },
  ],
  // RV Site 1 (id: '4')
  '4': [
    { id: 'p6', url: 'https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?w=800', caption: 'Pull-through RV site with full hookups', isPrimary: true, sortOrder: 1 },
    { id: 'p7', url: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=800', caption: 'Spacious paved pad for large RVs', isPrimary: false, sortOrder: 2 },
  ],
  // RV Site 2 (id: '5')
  '5': [
    { id: 'p13', url: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800', caption: 'Back-in RV site with trees', isPrimary: true, sortOrder: 1 },
  ],
  // Cabin 1 (id: '6')
  '6': [
    { id: 'p8', url: 'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=800', caption: 'Cozy cabin exterior', isPrimary: true, sortOrder: 1 },
    { id: 'p9', url: 'https://images.unsplash.com/photo-1520984032042-162d526883e0?w=800', caption: 'Rustic interior with wood stove', isPrimary: false, sortOrder: 2 },
    { id: 'p10', url: 'https://images.unsplash.com/photo-1542718610-a1d656d1884c?w=800', caption: 'Porch with mountain views', isPrimary: false, sortOrder: 3 },
  ],
  // Cabin 2 (id: '7')
  '7': [
    { id: 'p14', url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800', caption: 'Cabin with forest backdrop', isPrimary: true, sortOrder: 1 },
    { id: 'p15', url: 'https://images.unsplash.com/photo-1475855581690-80accde3ae2b?w=800', caption: 'Comfortable bedroom', isPrimary: false, sortOrder: 2 },
    { id: 'p16', url: 'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=800', caption: 'Outdoor deck area', isPrimary: false, sortOrder: 3 },
  ],
};

// Resource Form Modal Component
function ResourceFormModal({
  resource,
  onClose,
  onSave,
  resourceTypes,
}: {
  resource?: Resource;
  onClose: () => void;
  onSave: (resource: Resource | Omit<Resource, 'id' | 'sortOrder'>) => void;
  resourceTypes: { id: string; name: string; icon: string; color: string }[];
}) {
  const isEdit = !!resource;
  const [activeTab, setActiveTab] = useState<'details' | 'photos' | 'amenities' | 'seasons'>('details');

  // Default seasons from settings (in production, these would come from the org settings context)
  const defaultSeasons = [
    { id: '1', name: 'Peak Season', priceMultiplier: 1.5 },
    { id: '2', name: 'Off Season', priceMultiplier: 0.8 },
    { id: '3', name: 'Shoulder Season', priceMultiplier: 1.0 },
    { id: '4', name: 'Fall Season', priceMultiplier: 1.1 },
  ];

  const getInitialSeasonOverrides = (): SeasonPriceOverride[] => {
    if (resource?.seasonPriceOverrides && resource.seasonPriceOverrides.length > 0) {
      return resource.seasonPriceOverrides;
    }
    // Initialize with default seasons (no overrides enabled)
    return defaultSeasons.map(s => ({
      seasonId: s.id,
      seasonName: s.name,
      overrideEnabled: false,
      customMultiplier: s.priceMultiplier,
    }));
  };

  const [formData, setFormData] = useState({
    name: resource?.name || '',
    code: resource?.code || '',
    typeId: resource?.typeId || resourceTypes[0]?.id || '',
    typeName: resource?.typeName || resourceTypes[0]?.name || '',
    capacity: resource?.capacity || 4,
    basePrice: resource?.basePrice || 50,
    attributes: resource?.attributes || {},
    isActive: resource?.isActive ?? true,
  });

  const [seasonOverrides, setSeasonOverrides] = useState<SeasonPriceOverride[]>(getInitialSeasonOverrides());

  // Get sample photos for this resource
  const getInitialPhotos = (): ResourcePhoto[] => {
    if (resource?.photos && resource.photos.length > 0) {
      return resource.photos;
    }
    // Check for sample photos
    if (resource?.id && samplePhotosByResourceId[resource.id]) {
      return samplePhotosByResourceId[resource.id] || [];
    }
    return [];
  };

  // Get initial amenities for this resource
  const getInitialAmenities = (): string[] => {
    if (resource?.amenities && resource.amenities.length > 0) {
      return resource.amenities;
    }
    // Check for sample amenities
    if (resource?.id && sampleAmenitiesByResourceId[resource.id]) {
      return sampleAmenitiesByResourceId[resource.id] || [];
    }
    return [];
  };

  const [photos, setPhotos] = useState<ResourcePhoto[]>(getInitialPhotos());
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(getInitialAmenities());
  const [draggedPhoto, setDraggedPhoto] = useState<string | null>(null);
  const [editingCaption, setEditingCaption] = useState<string | null>(null);
  const [newCaptionText, setNewCaptionText] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Update typeName when typeId changes
  const handleTypeChange = (typeId: string) => {
    const type = resourceTypes.find((t) => t.id === typeId);
    setFormData({
      ...formData,
      typeId,
      typeName: type?.name || '',
    });
  };

  // Validate form
  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.code.trim()) newErrors.code = 'Code is required';
    if (!formData.typeId) newErrors.typeId = 'Resource type is required';
    if (formData.capacity < 1) newErrors.capacity = 'Capacity must be at least 1';
    if (formData.basePrice < 0) newErrors.basePrice = 'Price cannot be negative';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (isEdit && resource) {
      onSave({
        ...resource,
        ...formData,
        photos: photos,
        amenities: selectedAmenities,
        seasonPriceOverrides: seasonOverrides.filter(s => s.overrideEnabled),
      });
    } else {
      onSave({ ...formData, photos: photos, amenities: selectedAmenities, seasonPriceOverrides: seasonOverrides.filter(s => s.overrideEnabled) });
    }
    toast.success(isEdit ? 'Resource updated successfully' : 'Resource created successfully');
  };

  // Toggle amenity selection
  const toggleAmenity = (amenityId: string) => {
    setSelectedAmenities(prev =>
      prev.includes(amenityId)
        ? prev.filter(id => id !== amenityId)
        : [...prev, amenityId]
    );
  };

  // Photo management functions
  const handleAddPhoto = () => {
    // In a real app, this would open a file picker
    // For demo, we'll add a placeholder
    const newPhoto: ResourcePhoto = {
      id: `p${Date.now()}`,
      url: `https://images.unsplash.com/photo-1517824806704-9040b037703b?w=800&random=${Date.now()}`,
      caption: '',
      isPrimary: photos.length === 0, // First photo is primary
      sortOrder: photos.length + 1,
    };
    setPhotos([...photos, newPhoto]);
    toast.success('Photo added');
  };

  const handleRemovePhoto = (photoId: string) => {
    const photo = photos.find(p => p.id === photoId);
    const newPhotos = photos.filter(p => p.id !== photoId);

    // If we removed the primary photo, make the first remaining photo primary
    if (photo?.isPrimary && newPhotos.length > 0 && newPhotos[0]) {
      newPhotos[0].isPrimary = true;
    }

    // Update sort orders
    newPhotos.forEach((p, idx) => {
      p.sortOrder = idx + 1;
    });

    setPhotos(newPhotos);
    toast.success('Photo removed');
  };

  const handleSetPrimary = (photoId: string) => {
    setPhotos(photos.map(p => ({
      ...p,
      isPrimary: p.id === photoId,
    })));
    toast.success('Primary photo updated');
  };

  const handleDragStart = (photoId: string) => {
    setDraggedPhoto(photoId);
  };

  const handleDragOver = (e: React.DragEvent, targetPhotoId: string) => {
    e.preventDefault();
    if (!draggedPhoto || draggedPhoto === targetPhotoId) return;

    const draggedIdx = photos.findIndex(p => p.id === draggedPhoto);
    const targetIdx = photos.findIndex(p => p.id === targetPhotoId);

    if (draggedIdx === -1 || targetIdx === -1) return;

    // Reorder photos
    const newPhotos = [...photos];
    const [dragged] = newPhotos.splice(draggedIdx, 1);
    if (dragged) {
      newPhotos.splice(targetIdx, 0, dragged);
    }

    // Update sort orders
    newPhotos.forEach((p, idx) => {
      p.sortOrder = idx + 1;
    });

    setPhotos(newPhotos);
  };

  const handleDragEnd = () => {
    setDraggedPhoto(null);
  };

  const handleCaptionEdit = (photoId: string, caption: string) => {
    setEditingCaption(photoId);
    setNewCaptionText(caption);
  };

  const handleCaptionSave = (photoId: string) => {
    setPhotos(photos.map(p =>
      p.id === photoId ? { ...p, caption: newCaptionText } : p
    ));
    setEditingCaption(null);
    setNewCaptionText('');
    toast.success('Caption updated');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div
        className="bg-white rounded-xl shadow-xl mx-4 w-full overflow-hidden"
        style={{ maxWidth: '48rem' }}
      >
        <form onSubmit={handleSubmit}>
          {/* Header */}
          <div className="border-b border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-lg text-gray-900">
                {isEdit ? 'Edit Resource' : 'New Resource'}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {/* Tabs */}
            <div className="flex gap-4 mt-4">
              <button
                type="button"
                onClick={() => setActiveTab('details')}
                className={`pb-2 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'details'
                    ? 'border-[#06251c] text-[#06251c]'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Details
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('photos')}
                className={`pb-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                  activeTab === 'photos'
                    ? 'border-[#06251c] text-[#06251c]'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Camera className="h-4 w-4" />
                Photos
                {photos.length > 0 && (
                  <span className="bg-gray-200 text-gray-600 text-xs px-1.5 py-0.5 rounded-full">
                    {photos.length}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('amenities')}
                className={`pb-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                  activeTab === 'amenities'
                    ? 'border-[#06251c] text-[#06251c]'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Wifi className="h-4 w-4" />
                Amenities
                {selectedAmenities.length > 0 && (
                  <span className="bg-gray-200 text-gray-600 text-xs px-1.5 py-0.5 rounded-full">
                    {selectedAmenities.length}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('seasons')}
                className={`pb-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                  activeTab === 'seasons'
                    ? 'border-[#06251c] text-[#06251c]'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Sun className="h-4 w-4" />
                Seasons
                {seasonOverrides.filter(s => s.overrideEnabled).length > 0 && (
                  <span className="bg-amber-200 text-amber-700 text-xs px-1.5 py-0.5 rounded-full">
                    {seasonOverrides.filter(s => s.overrideEnabled).length}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Details Tab */}
          {activeTab === 'details' && (
            <div className="px-6 py-4 space-y-4 max-h-[60vh] overflow-y-auto">
              {/* Resource Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Resource Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.typeId}
                  onChange={(e) => handleTypeChange(e.target.value)}
                  className={`w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-1 ${
                    errors.typeId
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                      : 'border-gray-300 focus:border-[#06251c] focus:ring-[#06251c]'
                  }`}
                >
                  {resourceTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.name}
                    </option>
                  ))}
                </select>
                {errors.typeId && <p className="mt-1 text-sm text-red-600">{errors.typeId}</p>}
              </div>

              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Site A1 - Lakefront"
                  className={`w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-1 ${
                    errors.name
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                      : 'border-gray-300 focus:border-[#06251c] focus:ring-[#06251c]'
                  }`}
                />
                {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
              </div>

              {/* Code */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Code <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder="e.g., A1"
                  className={`w-full rounded-lg border px-3 py-2 font-mono uppercase focus:outline-none focus:ring-1 ${
                    errors.code
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                      : 'border-gray-300 focus:border-[#06251c] focus:ring-[#06251c]'
                  }`}
                />
                {errors.code && <p className="mt-1 text-sm text-red-600">{errors.code}</p>}
                <p className="mt-1 text-xs text-gray-500">
                  Short unique identifier for this resource
                </p>
              </div>

              {/* Capacity and Price */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Capacity <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      type="number"
                      min="1"
                      value={formData.capacity}
                      onChange={(e) =>
                        setFormData({ ...formData, capacity: parseInt(e.target.value) || 1 })
                      }
                      className={`w-full rounded-lg border pl-9 pr-3 py-2 focus:outline-none focus:ring-1 ${
                        errors.capacity
                          ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                          : 'border-gray-300 focus:border-[#06251c] focus:ring-[#06251c]'
                      }`}
                    />
                  </div>
                  {errors.capacity && <p className="mt-1 text-sm text-red-600">{errors.capacity}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Base Price <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.basePrice}
                      onChange={(e) =>
                        setFormData({ ...formData, basePrice: parseFloat(e.target.value) || 0 })
                      }
                      className={`w-full rounded-lg border pl-9 pr-3 py-2 focus:outline-none focus:ring-1 ${
                        errors.basePrice
                          ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                          : 'border-gray-300 focus:border-[#06251c] focus:ring-[#06251c]'
                      }`}
                    />
                  </div>
                  {errors.basePrice && (
                    <p className="mt-1 text-sm text-red-600">{errors.basePrice}</p>
                  )}
                  <p className="mt-1 text-xs text-gray-500">Per night</p>
                </div>
              </div>

              {/* Active Status (edit only) */}
              {isEdit && (
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                  />
                  <label htmlFor="isActive" className="text-sm text-gray-700">
                    Active (available for booking)
                  </label>
                </div>
              )}
            </div>
          )}

          {/* Photos Tab */}
          {activeTab === 'photos' && (
            <div className="px-6 py-4 max-h-[60vh] overflow-y-auto">
              {/* Add Photo Button */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-medium text-gray-900">Photo Gallery</h3>
                  <p className="text-sm text-gray-500">
                    Drag photos to reorder. First photo is the primary/featured image.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddPhoto}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-3 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  Add Photo
                </button>
              </div>

              {photos.length === 0 ? (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                  <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 font-medium">No photos yet</p>
                  <p className="text-sm text-gray-500 mt-1">
                    Add photos to showcase this resource to guests
                  </p>
                  <button
                    type="button"
                    onClick={handleAddPhoto}
                    className="mt-4 inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <Upload className="h-4 w-4" />
                    Upload Photos
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {photos.map((photo, index) => (
                    <div
                      key={photo.id}
                      draggable
                      onDragStart={() => handleDragStart(photo.id)}
                      onDragOver={(e) => handleDragOver(e, photo.id)}
                      onDragEnd={handleDragEnd}
                      className={`relative group rounded-lg overflow-hidden border-2 transition-all ${
                        photo.isPrimary ? 'border-yellow-400' : 'border-gray-200'
                      } ${draggedPhoto === photo.id ? 'opacity-50 scale-95' : ''}`}
                    >
                      {/* Photo Image */}
                      <div className="aspect-square bg-gray-100">
                        <img
                          src={photo.url}
                          alt={photo.caption || `Photo ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Primary Badge */}
                      {photo.isPrimary && (
                        <div className="absolute top-2 left-2 bg-yellow-400 text-yellow-900 text-xs font-medium px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Star className="h-3 w-3" fill="currentColor" />
                          Primary
                        </div>
                      )}

                      {/* Drag Handle */}
                      <div className="absolute top-2 right-2 bg-black/50 text-white rounded p-1 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab">
                        <GripVertical className="h-4 w-4" />
                      </div>

                      {/* Action Buttons Overlay */}
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        {!photo.isPrimary && (
                          <button
                            type="button"
                            onClick={() => handleSetPrimary(photo.id)}
                            className="bg-yellow-400 text-yellow-900 rounded-lg p-2 hover:bg-yellow-500 transition-colors"
                            title="Set as primary"
                          >
                            <Star className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(photo.id)}
                          className="bg-red-500 text-white rounded-lg p-2 hover:bg-red-600 transition-colors"
                          title="Remove photo"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Caption */}
                      <div className="p-2 bg-white">
                        {editingCaption === photo.id ? (
                          <div className="flex gap-1">
                            <input
                              type="text"
                              value={newCaptionText}
                              onChange={(e) => setNewCaptionText(e.target.value)}
                              className="flex-1 text-xs border border-gray-300 rounded px-2 py-1 focus:outline-none focus:border-[#06251c]"
                              placeholder="Add caption..."
                              autoFocus
                            />
                            <button
                              type="button"
                              onClick={() => handleCaptionSave(photo.id)}
                              className="text-green-600 hover:text-green-700 p-1"
                            >
                              <CheckCircle className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingCaption(null)}
                              className="text-gray-400 hover:text-gray-600 p-1"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleCaptionEdit(photo.id, photo.caption)}
                            className="text-xs text-gray-500 hover:text-gray-700 w-full text-left truncate"
                          >
                            {photo.caption || 'Add caption...'}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Amenities Tab */}
          {activeTab === 'amenities' && (
            <div className="px-6 py-4 max-h-[60vh] overflow-y-auto">
              <div className="mb-4">
                <h3 className="font-medium text-gray-900">Select Amenities</h3>
                <p className="text-sm text-gray-500">
                  Choose the amenities available at this resource. These will be displayed to guests and used for filtering.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {availableAmenities.filter(a => a.enabled).map((amenity) => {
                  const IconComponent = amenityIconMap[amenity.icon] || Wifi;
                  const isSelected = selectedAmenities.includes(amenity.id);

                  return (
                    <button
                      key={amenity.id}
                      type="button"
                      onClick={() => toggleAmenity(amenity.id)}
                      className={`flex items-center gap-3 p-3 rounded-lg border-2 transition-all ${
                        isSelected
                          ? 'border-[#06251c] bg-[#06251c]/5'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className={`flex items-center justify-center w-8 h-8 rounded-lg ${
                        isSelected ? 'bg-[#06251c] text-white' : 'bg-gray-100 text-gray-500'
                      }`}>
                        <IconComponent className="h-4 w-4" />
                      </div>
                      <span className={`text-sm font-medium ${
                        isSelected ? 'text-[#06251c]' : 'text-gray-700'
                      }`}>
                        {amenity.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              {selectedAmenities.length > 0 && (
                <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-2">Selected amenities:</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedAmenities.map(amenityId => {
                      const amenity = availableAmenities.find(a => a.id === amenityId);
                      if (!amenity) return null;
                      const IconComponent = amenityIconMap[amenity.icon] || Wifi;
                      return (
                        <span
                          key={amenityId}
                          className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-[#06251c]/10 text-[#06251c] text-xs font-medium"
                        >
                          <IconComponent className="h-3 w-3" />
                          {amenity.name}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Seasons Tab */}
          {activeTab === 'seasons' && (
            <div className="px-6 py-4 max-h-[60vh] overflow-y-auto">
              <div className="mb-4">
                <h3 className="font-medium text-gray-900">Seasonal Pricing Overrides</h3>
                <p className="text-sm text-gray-500">
                  Override the default seasonal pricing for this specific resource. When not overridden, the organization&apos;s default seasonal rates apply.
                </p>
              </div>

              <div className="space-y-4">
                {seasonOverrides.map((season) => {
                  const defaultSeason = defaultSeasons.find(s => s.id === season.seasonId);
                  const defaultMultiplier = defaultSeason?.priceMultiplier || 1;

                  return (
                    <div
                      key={season.seasonId}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        season.overrideEnabled
                          ? 'border-amber-300 bg-amber-50'
                          : 'border-gray-200 bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <Sun className={`h-5 w-5 ${season.overrideEnabled ? 'text-amber-600' : 'text-gray-400'}`} />
                          <span className="font-medium text-gray-900">{season.seasonName}</span>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-gray-200 text-gray-600">
                            Default: {defaultMultiplier}x ({defaultMultiplier > 1 ? '+' : ''}{((defaultMultiplier - 1) * 100).toFixed(0)}%)
                          </span>
                        </div>
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={season.overrideEnabled}
                            onChange={(e) => {
                              setSeasonOverrides(prev =>
                                prev.map(s =>
                                  s.seasonId === season.seasonId
                                    ? { ...s, overrideEnabled: e.target.checked }
                                    : s
                                )
                              );
                            }}
                            className="h-4 w-4 rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                          />
                          <span className="text-sm text-gray-600">Override</span>
                        </label>
                      </div>

                      {season.overrideEnabled && (
                        <div className="mt-3 pt-3 border-t border-amber-200">
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Custom Price Multiplier for This Resource
                          </label>
                          <div className="flex items-center gap-3">
                            <input
                              type="number"
                              min="0.1"
                              max="10"
                              step="0.1"
                              value={season.customMultiplier || 1}
                              onChange={(e) => {
                                setSeasonOverrides(prev =>
                                  prev.map(s =>
                                    s.seasonId === season.seasonId
                                      ? { ...s, customMultiplier: parseFloat(e.target.value) || 1 }
                                      : s
                                  )
                                );
                              }}
                              className="w-24 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:ring-amber-500"
                            />
                            <span className="text-sm text-gray-600">
                              = {((season.customMultiplier || 1) > 1 ? '+' : '')}{(((season.customMultiplier || 1) - 1) * 100).toFixed(0)}% from base price
                            </span>
                          </div>
                          <div className="mt-2 text-xs text-amber-700">
                            <strong>Preview:</strong> ${formData.basePrice}/night → ${(formData.basePrice * (season.customMultiplier || 1)).toFixed(2)}/night during {season.seasonName}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Note:</strong> Seasonal pricing is calculated on top of the base price. A multiplier of 1.5x means the price is 50% higher during that season.
                  Overrides only affect this resource — other resources will use the organization&apos;s default seasonal rates.
                </p>
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="border-t border-gray-200 px-6 py-4 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] transition-colors"
            >
              {isEdit ? 'Save Changes' : 'Create Resource'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
