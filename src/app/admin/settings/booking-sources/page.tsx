'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Plus,
  Edit2,
  Trash2,
  Check,
  Globe,
  Search,
  Mail,
  Phone,
  Users,
  Share2,
  Target,
  ShieldAlert,
  Lock,
} from 'lucide-react';
import Link from 'next/link';
import {
  getAllBookingSources,
  createBookingSource,
  updateBookingSource,
  deleteBookingSource,
  type BookingSource,
} from '@/lib/data/booking-sources-store';
import { useUserRole } from '@/lib/hooks/useUserRole';

// Predefined colors for sources
const sourceColors = [
  '#3b82f6', // Blue
  '#22c55e', // Green
  '#f59e0b', // Amber
  '#ef4444', // Red
  '#8b5cf6', // Purple
  '#ec4899', // Pink
  '#06b6d4', // Cyan
  '#f97316', // Orange
  '#84cc16', // Lime
  '#14b8a6', // Teal
];

// Icon mapping for common sources
function SourceIcon({ code }: { code: string }) {
  switch (code) {
    case 'google':
      return <Search className="h-4 w-4" />;
    case 'facebook':
      return <Share2 className="h-4 w-4" />;
    case 'email':
      return <Mail className="h-4 w-4" />;
    case 'referral':
      return <Users className="h-4 w-4" />;
    case 'phone':
      return <Phone className="h-4 w-4" />;
    case 'website':
    case 'direct':
      return <Globe className="h-4 w-4" />;
    default:
      return <Target className="h-4 w-4" />;
  }
}

export default function BookingSourcesSettingsPage() {
  const [sources, setSources] = useState<BookingSource[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState<{
    name: string;
    code: string;
    description: string;
    color: string;
    isActive: boolean;
  }>({
    name: '',
    code: '',
    description: '',
    color: sourceColors[0] ?? '#3b82f6',
    isActive: true,
  });

  // Get user role for access control
  const { canAccessSettings, isLoading: roleLoading, role } = useUserRole();

  // Load sources on mount
  useEffect(() => {
    setSources(getAllBookingSources());
    setIsLoading(false);
  }, []);

  // Reset form
  const resetForm = () => {
    setFormData({
      name: '',
      code: '',
      description: '',
      color: sourceColors[Math.floor(Math.random() * sourceColors.length)] ?? '#3b82f6',
      isActive: true,
    });
    setShowAddForm(false);
    setEditingId(null);
  };

  // Handle edit
  const handleEdit = (source: BookingSource) => {
    setFormData({
      name: source.name,
      code: source.code,
      description: source.description || '',
      color: source.color,
      isActive: source.isActive,
    });
    setEditingId(source.id);
    setShowAddForm(false);
  };

  // Handle save
  const handleSave = () => {
    if (!formData.name.trim()) {
      toast.error('Source name is required');
      return;
    }

    if (!formData.code.trim()) {
      toast.error('Source code is required');
      return;
    }

    // Generate code from name if not provided
    const code = formData.code.toLowerCase().replace(/[^a-z0-9]/g, '-');

    if (editingId) {
      // Update existing
      const updated = updateBookingSource(editingId, {
        ...formData,
        code,
      });
      if (updated) {
        setSources(getAllBookingSources());
        toast.success('Booking source updated');
        resetForm();
      } else {
        toast.error('Failed to update source');
      }
    } else {
      // Create new
      createBookingSource({
        name: formData.name,
        description: formData.description,
        color: formData.color,
        isActive: formData.isActive,
        code,
      });
      setSources(getAllBookingSources());
      toast.success('Booking source created');
      resetForm();
    }
  };

  // Handle delete
  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this booking source?')) {
      const success = deleteBookingSource(id);
      if (success) {
        setSources(getAllBookingSources());
        toast.success('Booking source deleted');
      } else {
        toast.error('Cannot delete system sources');
      }
    }
  };

  // Handle toggle active
  const handleToggleActive = (source: BookingSource) => {
    const updated = updateBookingSource(source.id, { isActive: !source.isActive });
    if (updated) {
      setSources(getAllBookingSources());
      toast.success(`Source ${updated.isActive ? 'enabled' : 'disabled'}`);
    }
  };

  // Show loading state
  if (roleLoading || isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#06251c] border-t-transparent" />
      </div>
    );
  }

  // Access control check
  if (!canAccessSettings) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-6">
        <div className="text-center max-w-md">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
            <ShieldAlert className="h-8 w-8 text-red-600" />
          </div>
          <h1 className="mb-2 text-2xl font-bold text-gray-900">Access Denied</h1>
          <p className="mb-6 text-gray-600">
            You don&apos;t have permission to access the Booking Sources settings.
            {role === 'member' && (
              <span className="block mt-2 text-sm">
                Please contact an administrator for access.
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
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/admin/settings"
            className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Settings
          </Link>
          <h1 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">
            Booking Sources
          </h1>
          <p className="mt-1 text-gray-600">
            Track where your bookings come from for marketing analysis
          </p>
        </div>
        {!showAddForm && !editingId && (
          <button
            onClick={() => setShowAddForm(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 font-medium text-white shadow-sm transition-colors hover:bg-[#0a3d2e]"
          >
            <Plus className="h-5 w-5" />
            Add Source
          </button>
        )}
      </div>

      {/* Info Box */}
      <div className="mt-6 rounded-lg bg-blue-50 border border-blue-200 p-4">
        <div className="flex items-start gap-3">
          <Target className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-800">
            <p className="font-medium">How Booking Sources Work</p>
            <p className="mt-1">
              Sources are automatically captured from UTM parameters when guests book online.
              For admin-created bookings, staff can select the source manually.
              View source analytics in Reports &gt; Booking Sources.
            </p>
          </div>
        </div>
      </div>

      {/* Add/Edit Form */}
      {(showAddForm || editingId) && (
        <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            {editingId ? 'Edit Booking Source' : 'Add New Booking Source'}
          </h2>

          <div className="grid gap-6 sm:grid-cols-2">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Source Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setFormData({
                    ...formData,
                    name,
                    // Auto-generate code from name if code is empty or was auto-generated
                    code: formData.code === '' || formData.code === formData.name.toLowerCase().replace(/[^a-z0-9]/g, '-')
                      ? name.toLowerCase().replace(/[^a-z0-9]/g, '-')
                      : formData.code,
                  });
                }}
                placeholder="e.g., TripAdvisor"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
              />
            </div>

            {/* Code */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Source Code <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
                placeholder="e.g., tripadvisor"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 font-mono text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
              />
              <p className="mt-1 text-xs text-gray-500">
                Used in UTM parameters: ?utm_source={formData.code || 'code'}
              </p>
            </div>

            {/* Description */}
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Brief description of this booking source"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
              />
            </div>

            {/* Color */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Color
              </label>
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5">
                  {sourceColors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setFormData({ ...formData, color })}
                      className={`h-8 w-8 rounded-full transition-transform ${
                        formData.color === color ? 'scale-110 ring-2 ring-offset-2 ring-gray-400' : 'hover:scale-105'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <input
                  type="color"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="h-8 w-8 cursor-pointer rounded border border-gray-300"
                />
              </div>
            </div>

            {/* Active Toggle */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                role="switch"
                aria-checked={formData.isActive}
                onClick={() => setFormData({ ...formData, isActive: !formData.isActive })}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                  formData.isActive ? 'bg-[#06251c]' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    formData.isActive ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
              <span className="text-sm text-gray-700">
                {formData.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>

          {/* Form Actions */}
          <div className="mt-6 flex justify-end gap-3">
            <button
              onClick={resetForm}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e]"
            >
              <Check className="h-4 w-4" />
              {editingId ? 'Save Changes' : 'Add Source'}
            </button>
          </div>
        </div>
      )}

      {/* Sources List */}
      <div className="mt-6 rounded-xl border border-gray-200 bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="font-medium text-gray-900">All Booking Sources</h2>
          <p className="text-sm text-gray-500">
            {sources.filter(s => s.isActive).length} active sources
          </p>
        </div>

        <div className="divide-y divide-gray-200">
          {sources.map((source) => (
            <div
              key={source.id}
              className={`flex items-center justify-between px-6 py-4 ${
                !source.isActive ? 'bg-gray-50' : ''
              }`}
            >
              <div className="flex items-center gap-4">
                {/* Color indicator */}
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-lg"
                  style={{ backgroundColor: `${source.color}20` }}
                >
                  <SourceIcon code={source.code} />
                </div>

                {/* Source info */}
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900">{source.name}</span>
                    {source.isSystem && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                        <Lock className="h-3 w-3" />
                        System
                      </span>
                    )}
                    {!source.isActive && (
                      <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-600">
                        Inactive
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-xs">
                      {source.code}
                    </code>
                    {source.description && (
                      <>
                        <span>•</span>
                        <span>{source.description}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleToggleActive(source)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    source.isActive
                      ? 'text-amber-600 hover:bg-amber-50'
                      : 'text-green-600 hover:bg-green-50'
                  }`}
                >
                  {source.isActive ? 'Disable' : 'Enable'}
                </button>
                <button
                  onClick={() => handleEdit(source)}
                  className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                {!source.isSystem && (
                  <button
                    onClick={() => handleDelete(source.id)}
                    className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* UTM Guide */}
      <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="font-medium text-gray-900 mb-4">UTM Parameter Guide</h2>
        <p className="text-sm text-gray-600 mb-4">
          Add UTM parameters to your marketing links to automatically track booking sources.
        </p>

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="py-2 pr-4 text-left font-medium text-gray-700">Parameter</th>
                <th className="py-2 px-4 text-left font-medium text-gray-700">Description</th>
                <th className="py-2 pl-4 text-left font-medium text-gray-700">Example</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr>
                <td className="py-2 pr-4">
                  <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-xs">utm_source</code>
                </td>
                <td className="py-2 px-4 text-gray-600">Traffic source (required)</td>
                <td className="py-2 pl-4 text-gray-600">google, facebook, newsletter</td>
              </tr>
              <tr>
                <td className="py-2 pr-4">
                  <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-xs">utm_medium</code>
                </td>
                <td className="py-2 px-4 text-gray-600">Marketing medium</td>
                <td className="py-2 pl-4 text-gray-600">cpc, email, social</td>
              </tr>
              <tr>
                <td className="py-2 pr-4">
                  <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-xs">utm_campaign</code>
                </td>
                <td className="py-2 px-4 text-gray-600">Campaign name</td>
                <td className="py-2 pl-4 text-gray-600">summer-sale, memorial-day</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-4 p-4 rounded-lg bg-gray-50">
          <p className="text-sm font-medium text-gray-700 mb-2">Example Booking Link:</p>
          <code className="block text-xs text-gray-600 break-all bg-white p-2 rounded border border-gray-200">
            https://yoursite.com/org/demo-campground/book?utm_source=google&utm_medium=cpc&utm_campaign=summer-2026
          </code>
        </div>
      </div>
    </div>
  );
}
