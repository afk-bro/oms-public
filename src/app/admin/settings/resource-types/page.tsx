'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Plus,
  Edit,
  Trash2,
  Tent,
  Truck,
  Home,
  Anchor,
  TreePine,
  Building,
  Mountain,
  Warehouse,
  GripVertical,
  X,
  Check,
  ChevronDown,
  ChevronUp,
  Type,
  Hash,
  ToggleLeft,
  List,
  AlignLeft,
  AlertCircle,
  Save,
  ShieldAlert,
} from 'lucide-react';
import { useUserRole } from '@/lib/hooks/useUserRole';
import { toast } from 'sonner';

// Icon options for resource types
const iconOptions = [
  { id: 'tent', icon: Tent, name: 'Tent' },
  { id: 'truck', icon: Truck, name: 'RV/Truck' },
  { id: 'home', icon: Home, name: 'Cabin/Home' },
  { id: 'anchor', icon: Anchor, name: 'Marina/Boat' },
  { id: 'tree', icon: TreePine, name: 'Tree/Nature' },
  { id: 'building', icon: Building, name: 'Building' },
  { id: 'mountain', icon: Mountain, name: 'Mountain' },
  { id: 'warehouse', icon: Warehouse, name: 'Storage' },
];

// Color options for resource types
const colorOptions = [
  { id: 'green', value: '#22c55e', name: 'Green' },
  { id: 'blue', value: '#3b82f6', name: 'Blue' },
  { id: 'amber', value: '#f59e0b', name: 'Amber' },
  { id: 'red', value: '#ef4444', name: 'Red' },
  { id: 'purple', value: '#a855f7', name: 'Purple' },
  { id: 'teal', value: '#14b8a6', name: 'Teal' },
  { id: 'pink', value: '#ec4899', name: 'Pink' },
  { id: 'indigo', value: '#6366f1', name: 'Indigo' },
];

// Field type options
const fieldTypes = [
  { id: 'text', icon: Type, name: 'Text', description: 'Single line text input' },
  { id: 'number', icon: Hash, name: 'Number', description: 'Numeric input with min/max' },
  { id: 'checkbox', icon: ToggleLeft, name: 'Checkbox', description: 'Boolean toggle' },
  { id: 'select', icon: List, name: 'Select', description: 'Dropdown with options' },
  { id: 'textarea', icon: AlignLeft, name: 'Textarea', description: 'Multi-line text' },
];

// Field schema type
interface FieldSchema {
  id: string;
  name: string;
  key: string;
  type: 'text' | 'number' | 'checkbox' | 'select' | 'textarea';
  required: boolean;
  helpText?: string;
  placeholder?: string;
  options?: string[]; // For select type
  min?: number; // For number type
  max?: number; // For number type
}

// Resource type interface
interface ResourceType {
  id: string;
  name: string;
  code: string;
  icon: string;
  color: string;
  description: string;
  isActive: boolean;
  fieldSchema: FieldSchema[];
  bookingFieldSchema: FieldSchema[];
  createdAt: string;
}

// Mock resource types data
const initialResourceTypes: ResourceType[] = [
  {
    id: 'rt-1',
    name: 'Tent Campsite',
    code: 'tent-site',
    icon: 'tent',
    color: '#22c55e',
    description: 'Standard tent camping sites with basic amenities',
    isActive: true,
    fieldSchema: [
      { id: 'f1', name: 'Location', key: 'location', type: 'select', required: false, options: ['Lakefront', 'Forest', 'Meadow', 'Hillside'] },
      { id: 'f2', name: 'Shade Level', key: 'shade', type: 'select', required: false, options: ['Full', 'Partial', 'None'] },
      { id: 'f3', name: 'Has Fire Pit', key: 'has_fire_pit', type: 'checkbox', required: false },
      { id: 'f4', name: 'Has Picnic Table', key: 'has_picnic_table', type: 'checkbox', required: false },
    ],
    bookingFieldSchema: [
      { id: 'bf1', name: 'Tent Size', key: 'tent_size', type: 'select', required: true, options: ['Small (1-2 person)', 'Medium (3-4 person)', 'Large (5+ person)'] },
      { id: 'bf2', name: 'Number of Tents', key: 'num_tents', type: 'number', required: true, min: 1, max: 3 },
      { id: 'bf3', name: 'Need Firewood Delivery', key: 'firewood', type: 'checkbox', required: false },
    ],
    createdAt: '2024-01-15',
  },
  {
    id: 'rt-2',
    name: 'RV Site',
    code: 'rv-site',
    icon: 'truck',
    color: '#3b82f6',
    description: 'Full hookup RV sites with power and water',
    isActive: true,
    fieldSchema: [
      { id: 'f5', name: 'Max RV Length', key: 'max_length', type: 'number', required: true, min: 20, max: 50 },
      { id: 'f6', name: 'Electric Service', key: 'electric', type: 'select', required: true, options: ['30 Amp', '50 Amp', 'Both'] },
      { id: 'f7', name: 'Has Sewer Hookup', key: 'has_sewer', type: 'checkbox', required: false },
      { id: 'f8', name: 'Has Water Hookup', key: 'has_water', type: 'checkbox', required: false },
      { id: 'f9', name: 'Pull-Through', key: 'pull_through', type: 'checkbox', required: false },
    ],
    bookingFieldSchema: [
      { id: 'bf4', name: 'RV Length (ft)', key: 'rv_length', type: 'number', required: true, min: 15, max: 45, helpText: 'Total length including tow vehicle' },
      { id: 'bf5', name: 'Electric Service Needed', key: 'electric_service', type: 'select', required: true, options: ['30 Amp', '50 Amp'] },
      { id: 'bf6', name: 'Has Slide-outs', key: 'has_slideouts', type: 'checkbox', required: false },
      { id: 'bf7', name: 'Special Requests', key: 'special_requests', type: 'textarea', required: false, placeholder: 'Any special requirements or requests...' },
    ],
    createdAt: '2024-01-15',
  },
  {
    id: 'rt-3',
    name: 'Rustic Cabin',
    code: 'cabin',
    icon: 'home',
    color: '#f59e0b',
    description: 'Cozy cabins with basic furnishings',
    isActive: true,
    fieldSchema: [
      { id: 'f10', name: 'Bedrooms', key: 'bedrooms', type: 'number', required: true, min: 1, max: 4 },
      { id: 'f11', name: 'Has Kitchen', key: 'has_kitchen', type: 'checkbox', required: false },
      { id: 'f12', name: 'Has Bathroom', key: 'has_bathroom', type: 'checkbox', required: false },
      { id: 'f13', name: 'Has Heat', key: 'has_heat', type: 'checkbox', required: false },
      { id: 'f14', name: 'View Type', key: 'view', type: 'select', required: false, options: ['Lake', 'Forest', 'Mountain', 'None'] },
    ],
    bookingFieldSchema: [
      { id: 'bf8', name: 'Arrival Time', key: 'arrival_time', type: 'select', required: false, options: ['Early (before noon)', 'Afternoon (12-4pm)', 'Evening (4-7pm)', 'Late (after 7pm)'] },
      { id: 'bf9', name: 'Need Bedding/Linens', key: 'need_linens', type: 'checkbox', required: false },
    ],
    createdAt: '2024-01-15',
  },
];

export default function ResourceTypesPage() {
  // All hooks must be called at the top, unconditionally
  const [resourceTypes, setResourceTypes] = useState<ResourceType[]>(initialResourceTypes);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingType, setEditingType] = useState<ResourceType | null>(null);
  const [expandedType, setExpandedType] = useState<string | null>(null);

  // New resource type form state - moved up to follow hooks rules
  const [formData, setFormData] = useState<Partial<ResourceType>>({
    name: '',
    code: '',
    icon: 'tent',
    color: '#22c55e',
    description: '',
    isActive: true,
    fieldSchema: [],
    bookingFieldSchema: [],
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [activeSchemaTab, setActiveSchemaTab] = useState<'resource' | 'booking'>('resource');
  const [showAddField, setShowAddField] = useState(false);

  // New field form state
  const [newField, setNewField] = useState<Partial<FieldSchema>>({
    name: '',
    key: '',
    type: 'text',
    required: false,
    helpText: '',
    placeholder: '',
    options: [],
    min: undefined,
    max: undefined,
  });
  const [newFieldOptions, setNewFieldOptions] = useState<string>('');

  // Get user role for access control - must be called after all useState hooks
  const { canAccessSettings, canDeleteResourceTypes, isLoading: roleLoading, role } = useUserRole();

  // Get icon component by id
  const getIconComponent = (iconId: string) => {
    const found = iconOptions.find((i) => i.id === iconId);
    return found ? found.icon : Tent;
  };

  // Open create modal
  const handleCreate = () => {
    setFormData({
      name: '',
      code: '',
      icon: 'tent',
      color: '#22c55e',
      description: '',
      isActive: true,
      fieldSchema: [],
      bookingFieldSchema: [],
    });
    setFormErrors({});
    setActiveSchemaTab('resource');
    setShowCreateModal(true);
    setEditingType(null);
  };

  // Open edit modal
  const handleEdit = (type: ResourceType) => {
    setFormData({ ...type });
    setFormErrors({});
    setActiveSchemaTab('resource');
    setShowCreateModal(true);
    setEditingType(type);
  };

  // Validate form
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formData.name?.trim()) errors.name = 'Name is required';
    if (!formData.code?.trim()) errors.code = 'Code is required';
    if (formData.code && !/^[a-z0-9-]+$/.test(formData.code)) {
      errors.code = 'Code must be lowercase letters, numbers, and hyphens only';
    }
    // Check for duplicate code
    const existingType = resourceTypes.find(
      (t) => t.code === formData.code && t.id !== editingType?.id
    );
    if (existingType) errors.code = 'This code is already in use';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Save resource type
  const handleSave = () => {
    if (!validateForm()) return;

    if (editingType) {
      // Update existing
      setResourceTypes(
        resourceTypes.map((t) =>
          t.id === editingType.id
            ? { ...t, ...formData, id: t.id, createdAt: t.createdAt }
            : t
        )
      );
    } else {
      // Create new
      const newType: ResourceType = {
        id: `rt-${Date.now()}`,
        name: formData.name || '',
        code: formData.code || '',
        icon: formData.icon || 'tent',
        color: formData.color || '#22c55e',
        description: formData.description || '',
        isActive: formData.isActive ?? true,
        fieldSchema: formData.fieldSchema || [],
        bookingFieldSchema: formData.bookingFieldSchema || [],
        createdAt: new Date().toISOString().split('T')[0] || new Date().toISOString(),
      };
      setResourceTypes([...resourceTypes, newType]);
    }

    setShowCreateModal(false);
    setEditingType(null);
  };

  // Delete resource type - only owners can delete
  const handleDelete = (id: string) => {
    if (!canDeleteResourceTypes) {
      toast.error('Only owners can delete resource types');
      return;
    }
    if (confirm('Are you sure you want to delete this resource type? This cannot be undone.')) {
      setResourceTypes(resourceTypes.filter((t) => t.id !== id));
      toast.success('Resource type deleted');
    }
  };

  // Add field to schema
  const handleAddField = () => {
    if (!newField.name?.trim() || !newField.key?.trim()) {
      alert('Field name and key are required');
      return;
    }

    const field: FieldSchema = {
      id: `f-${Date.now()}`,
      name: newField.name,
      key: newField.key.toLowerCase().replace(/\s+/g, '_'),
      type: newField.type || 'text',
      required: newField.required || false,
      helpText: newField.helpText,
      placeholder: newField.placeholder,
      options: newField.type === 'select' ? newFieldOptions.split('\n').filter((o) => o.trim()) : undefined,
      min: newField.type === 'number' ? newField.min : undefined,
      max: newField.type === 'number' ? newField.max : undefined,
    };

    if (activeSchemaTab === 'resource') {
      setFormData({
        ...formData,
        fieldSchema: [...(formData.fieldSchema || []), field],
      });
    } else {
      setFormData({
        ...formData,
        bookingFieldSchema: [...(formData.bookingFieldSchema || []), field],
      });
    }

    // Reset new field form
    setNewField({
      name: '',
      key: '',
      type: 'text',
      required: false,
      helpText: '',
      placeholder: '',
      options: [],
    });
    setNewFieldOptions('');
    setShowAddField(false);
  };

  // Remove field from schema
  const handleRemoveField = (fieldId: string) => {
    if (activeSchemaTab === 'resource') {
      setFormData({
        ...formData,
        fieldSchema: formData.fieldSchema?.filter((f) => f.id !== fieldId) || [],
      });
    } else {
      setFormData({
        ...formData,
        bookingFieldSchema: formData.bookingFieldSchema?.filter((f) => f.id !== fieldId) || [],
      });
    }
  };

  // Get current schema based on active tab
  const currentSchema = activeSchemaTab === 'resource' ? formData.fieldSchema : formData.bookingFieldSchema;

  // Access control checks - these must come after all hooks
  // Show loading state while checking role
  if (roleLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#06251c] border-t-transparent" />
      </div>
    );
  }

  // Check access - only admin and owner can access settings (resource types is part of settings)
  if (!canAccessSettings) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-6">
        <div className="text-center max-w-md">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
            <ShieldAlert className="h-8 w-8 text-red-600" />
          </div>
          <h1 className="mb-2 text-2xl font-bold text-gray-900">Access Denied</h1>
          <p className="mb-6 text-gray-600">
            You don&apos;t have permission to access Resource Types settings.
            {role === 'member' && (
              <span className="block mt-2 text-sm">
                Members can view bookings and the calendar, but cannot modify organization settings.
                Please contact an administrator if you need access.
              </span>
            )}
          </p>
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 font-medium text-white transition-colors hover:bg-[#0a3d2e]"
          >
            <ArrowLeft className="h-5 w-5" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/settings"
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold">Resource Types</h1>
            <p className="text-gray-600">Configure resource types with custom fields and attributes</p>
          </div>
        </div>
        <button
          onClick={handleCreate}
          className="px-4 py-2 bg-[#06251c] text-white rounded-lg hover:bg-[#0a3d2e] transition-colors flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          New Resource Type
        </button>
      </div>

      {/* Resource Types List */}
      <div className="space-y-4">
        {resourceTypes.map((type) => {
          const IconComponent = getIconComponent(type.icon);
          const isExpanded = expandedType === type.id;

          return (
            <div
              key={type.id}
              className="bg-white rounded-xl border border-gray-200 overflow-hidden"
            >
              {/* Header Row */}
              <div
                className="p-4 flex items-center justify-between cursor-pointer hover:bg-gray-50"
                onClick={() => setExpandedType(isExpanded ? null : type.id)}
              >
                <div className="flex items-center gap-4">
                  <div
                    className="w-12 h-12 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: type.color + '20' }}
                  >
                    <IconComponent className="w-6 h-6" style={{ color: type.color }} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{type.name}</h3>
                      <span className="text-sm text-gray-500 font-mono">({type.code})</span>
                      {!type.isActive && (
                        <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded">
                          Inactive
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600">{type.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right text-sm text-gray-500">
                    <div>{type.fieldSchema.length} resource fields</div>
                    <div>{type.bookingFieldSchema.length} booking fields</div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEdit(type);
                    }}
                    className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                    title="Edit"
                  >
                    <Edit className="w-5 h-5 text-gray-600" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(type.id);
                    }}
                    className={`p-2 rounded-lg transition-colors ${
                      canDeleteResourceTypes
                        ? 'hover:bg-red-50'
                        : 'opacity-50 cursor-not-allowed'
                    }`}
                    title={canDeleteResourceTypes ? 'Delete' : 'Only owners can delete resource types'}
                    disabled={!canDeleteResourceTypes}
                  >
                    <Trash2 className={`w-5 h-5 ${canDeleteResourceTypes ? 'text-red-500' : 'text-gray-400'}`} />
                  </button>
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  )}
                </div>
              </div>

              {/* Expanded Details */}
              {isExpanded && (
                <div className="border-t border-gray-200 p-4 bg-gray-50">
                  <div className="grid grid-cols-2 gap-6">
                    {/* Resource Fields */}
                    <div>
                      <h4 className="text-sm font-semibold text-gray-700 mb-3">Resource Attributes</h4>
                      {type.fieldSchema.length === 0 ? (
                        <p className="text-sm text-gray-500 italic">No custom fields defined</p>
                      ) : (
                        <div className="space-y-2">
                          {type.fieldSchema.map((field) => (
                            <div
                              key={field.id}
                              className="flex items-center justify-between p-2 bg-white rounded border border-gray-200"
                            >
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium">{field.name}</span>
                                <span className="text-xs text-gray-500 font-mono">({field.key})</span>
                                <span className="px-1.5 py-0.5 text-xs bg-gray-100 text-gray-600 rounded">
                                  {field.type}
                                </span>
                                {field.required && (
                                  <span className="text-red-500 text-xs">*required</span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Booking Fields */}
                    <div>
                      <h4 className="text-sm font-semibold text-gray-700 mb-3">Booking Fields (Guest Input)</h4>
                      {type.bookingFieldSchema.length === 0 ? (
                        <p className="text-sm text-gray-500 italic">No booking fields defined</p>
                      ) : (
                        <div className="space-y-2">
                          {type.bookingFieldSchema.map((field) => (
                            <div
                              key={field.id}
                              className="flex items-center justify-between p-2 bg-white rounded border border-gray-200"
                            >
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium">{field.name}</span>
                                <span className="text-xs text-gray-500 font-mono">({field.key})</span>
                                <span className="px-1.5 py-0.5 text-xs bg-gray-100 text-gray-600 rounded">
                                  {field.type}
                                </span>
                                {field.required && (
                                  <span className="text-red-500 text-xs">*required</span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {resourceTypes.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
            <TreePine className="w-12 h-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Resource Types</h3>
            <p className="text-gray-600 mb-4">Create your first resource type to get started.</p>
            <button
              onClick={handleCreate}
              className="px-4 py-2 bg-[#06251c] text-white rounded-lg hover:bg-[#0a3d2e] transition-colors"
            >
              Create Resource Type
            </button>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-xl font-semibold">
                {editingType ? 'Edit Resource Type' : 'New Resource Type'}
              </h2>
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setEditingType(null);
                }}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className={`w-full px-3 py-2 border rounded-lg ${
                        formErrors.name ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="e.g., Premium Campsite"
                    />
                    {formErrors.name && (
                      <p className="text-sm text-red-500 mt-1">{formErrors.name}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Code <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.code || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, code: e.target.value.toLowerCase().replace(/\s+/g, '-') })
                      }
                      className={`w-full px-3 py-2 border rounded-lg font-mono ${
                        formErrors.code ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="e.g., premium-site"
                    />
                    {formErrors.code && (
                      <p className="text-sm text-red-500 mt-1">{formErrors.code}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={formData.description || ''}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    placeholder="Brief description of this resource type..."
                  />
                </div>

                {/* Icon and Color */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Icon</label>
                    <div className="flex flex-wrap gap-2">
                      {iconOptions.map((opt) => {
                        const Icon = opt.icon;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setFormData({ ...formData, icon: opt.id })}
                            className={`p-2 rounded-lg border-2 transition-colors ${
                              formData.icon === opt.id
                                ? 'border-[#06251c] bg-[#06251c]/5'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                            title={opt.name}
                          >
                            <Icon className="w-6 h-6" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
                    <div className="flex flex-wrap gap-2">
                      {colorOptions.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setFormData({ ...formData, color: opt.value })}
                          className={`w-10 h-10 rounded-lg border-2 transition-colors flex items-center justify-center ${
                            formData.color === opt.value
                              ? 'border-gray-900'
                              : 'border-transparent'
                          }`}
                          style={{ backgroundColor: opt.value }}
                          title={opt.name}
                        >
                          {formData.color === opt.value && (
                            <Check className="w-5 h-5 text-white" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Active Toggle */}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, isActive: !formData.isActive })}
                    className={`relative w-11 h-6 rounded-full transition-colors ${
                      formData.isActive ? 'bg-green-500' : 'bg-gray-300'
                    }`}
                    role="switch"
                    aria-checked={formData.isActive}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                        formData.isActive ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                  <span className="text-sm text-gray-700">
                    {formData.isActive ? 'Active' : 'Inactive'} - Resources of this type{' '}
                    {formData.isActive ? 'can' : 'cannot'} be booked
                  </span>
                </div>

                {/* Field Schema Editor */}
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="flex border-b border-gray-200">
                    <button
                      type="button"
                      onClick={() => setActiveSchemaTab('resource')}
                      className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                        activeSchemaTab === 'resource'
                          ? 'bg-[#06251c] text-white'
                          : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      Resource Attributes ({formData.fieldSchema?.length || 0})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSchemaTab('booking')}
                      className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                        activeSchemaTab === 'booking'
                          ? 'bg-[#06251c] text-white'
                          : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      Booking Fields ({formData.bookingFieldSchema?.length || 0})
                    </button>
                  </div>

                  <div className="p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h4 className="font-medium">
                          {activeSchemaTab === 'resource'
                            ? 'Resource Attributes'
                            : 'Booking Fields (Guest Input)'}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {activeSchemaTab === 'resource'
                            ? 'Fields that describe the resource itself (e.g., location, amenities)'
                            : 'Fields guests fill in when booking (e.g., tent size, arrival time)'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowAddField(true)}
                        className="px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-1"
                      >
                        <Plus className="w-4 h-4" />
                        Add Field
                      </button>
                    </div>

                    {/* Field List */}
                    {currentSchema && currentSchema.length > 0 ? (
                      <div className="space-y-2">
                        {currentSchema.map((field) => {
                          const FieldIcon = fieldTypes.find((t) => t.id === field.type)?.icon || Type;
                          return (
                            <div
                              key={field.id}
                              className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                            >
                              <GripVertical className="w-4 h-4 text-gray-400 cursor-move" />
                              <div
                                className="w-8 h-8 rounded bg-white border border-gray-200 flex items-center justify-center"
                              >
                                <FieldIcon className="w-4 h-4 text-gray-600" />
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">{field.name}</span>
                                  <span className="text-xs text-gray-500 font-mono">({field.key})</span>
                                  {field.required && (
                                    <span className="text-xs text-red-500">*required</span>
                                  )}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {field.type}
                                  {field.type === 'select' && field.options && ` (${field.options.length} options)`}
                                  {field.type === 'number' && field.min !== undefined && ` (min: ${field.min}, max: ${field.max})`}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleRemoveField(field.id)}
                                className="p-1.5 rounded hover:bg-red-100 text-gray-400 hover:text-red-500 transition-colors"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <AlertCircle className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                        <p>No fields defined yet</p>
                        <p className="text-sm">Click &quot;Add Field&quot; to create custom fields</p>
                      </div>
                    )}

                    {/* Add Field Form */}
                    {showAddField && (
                      <div className="mt-4 p-4 border border-gray-200 rounded-lg bg-white">
                        <h5 className="font-medium mb-3">Add New Field</h5>
                        <div className="grid grid-cols-2 gap-4 mb-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Field Name <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              value={newField.name || ''}
                              onChange={(e) => {
                                setNewField({
                                  ...newField,
                                  name: e.target.value,
                                  key: e.target.value.toLowerCase().replace(/\s+/g, '_'),
                                });
                              }}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                              placeholder="e.g., Site Size"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Field Key <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              value={newField.key || ''}
                              onChange={(e) =>
                                setNewField({ ...newField, key: e.target.value.toLowerCase().replace(/\s+/g, '_') })
                              }
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono"
                              placeholder="e.g., site_size"
                            />
                          </div>
                        </div>

                        <div className="mb-4">
                          <label className="block text-sm font-medium text-gray-700 mb-2">Field Type</label>
                          <div className="flex flex-wrap gap-2">
                            {fieldTypes.map((type) => {
                              const TypeIcon = type.icon;
                              return (
                                <button
                                  key={type.id}
                                  type="button"
                                  onClick={() => setNewField({ ...newField, type: type.id as FieldSchema['type'] })}
                                  className={`px-3 py-2 rounded-lg border-2 text-sm flex items-center gap-2 transition-colors ${
                                    newField.type === type.id
                                      ? 'border-[#06251c] bg-[#06251c]/5'
                                      : 'border-gray-200 hover:border-gray-300'
                                  }`}
                                >
                                  <TypeIcon className="w-4 h-4" />
                                  {type.name}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Type-specific options */}
                        {newField.type === 'select' && (
                          <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Options (one per line)
                            </label>
                            <textarea
                              value={newFieldOptions}
                              onChange={(e) => setNewFieldOptions(e.target.value)}
                              rows={3}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                              placeholder="Option 1&#10;Option 2&#10;Option 3"
                            />
                          </div>
                        )}

                        {newField.type === 'number' && (
                          <div className="grid grid-cols-2 gap-4 mb-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Minimum Value
                              </label>
                              <input
                                type="number"
                                value={newField.min ?? ''}
                                onChange={(e) =>
                                  setNewField({ ...newField, min: e.target.value ? Number(e.target.value) : undefined })
                                }
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Maximum Value
                              </label>
                              <input
                                type="number"
                                value={newField.max ?? ''}
                                onChange={(e) =>
                                  setNewField({ ...newField, max: e.target.value ? Number(e.target.value) : undefined })
                                }
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                              />
                            </div>
                          </div>
                        )}

                        <div className="flex items-center gap-4 mb-4">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={newField.required || false}
                              onChange={(e) => setNewField({ ...newField, required: e.target.checked })}
                              className="w-4 h-4 rounded border-gray-300"
                            />
                            <span className="text-sm">Required field</span>
                          </label>
                        </div>

                        <div className="mb-4">
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Help Text (optional)
                          </label>
                          <input
                            type="text"
                            value={newField.helpText || ''}
                            onChange={(e) => setNewField({ ...newField, helpText: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                            placeholder="Instructions or hints for this field"
                          />
                        </div>

                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setShowAddField(false);
                              setNewField({
                                name: '',
                                key: '',
                                type: 'text',
                                required: false,
                              });
                              setNewFieldOptions('');
                            }}
                            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={handleAddField}
                            className="px-4 py-2 bg-[#06251c] text-white rounded-lg hover:bg-[#0a3d2e] transition-colors"
                          >
                            Add Field
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-gray-200 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowCreateModal(false);
                  setEditingType(null);
                }}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="px-4 py-2 bg-[#06251c] text-white rounded-lg hover:bg-[#0a3d2e] transition-colors flex items-center gap-2"
              >
                <Save className="w-5 h-5" />
                {editingType ? 'Save Changes' : 'Create Resource Type'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
