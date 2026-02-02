'use client';

import { useState, useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Plus,
  Search,
  Percent,
  DollarSign,
  Calendar,
  Hash,
  Tag,
  MoreHorizontal,
  Edit,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Copy,
  X as XIcon,
  CheckCircle,
  AlertCircle,
  Clock,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import {
  PromoCode,
  getPromoCodes,
  createPromoCode,
  updatePromoCode,
  deletePromoCode,
  togglePromoCodeActive,
} from '@/lib/data/promo-codes-store';
import { useCurrentOrganization } from '@/lib/hooks/useCurrentOrganization';

export default function PromoCodesPage() {
  const currentOrg = useCurrentOrganization();
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive' | 'expired'>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingCode, setEditingCode] = useState<PromoCode | null>(null);
  const [actionMenuId, setActionMenuId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    discountType: 'percentage' as 'percentage' | 'fixed',
    discountValue: '',
    usageLimit: '',
    validFrom: '',
    validTo: '',
    minBookingAmount: '',
    maxDiscount: '',
    isActive: true,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load promo codes
  useEffect(() => {
    const codes = getPromoCodes(currentOrg.id);
    setPromoCodes(codes);
  }, [currentOrg.id]);

  // Filter promo codes
  const filteredCodes = useMemo(() => {
    let result = [...promoCodes];
    const now = new Date();

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        code =>
          code.code.toLowerCase().includes(query) ||
          code.name.toLowerCase().includes(query)
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      result = result.filter(code => {
        const isExpired = now > new Date(code.validTo);
        if (statusFilter === 'expired') return isExpired;
        if (statusFilter === 'active') return code.isActive && !isExpired;
        if (statusFilter === 'inactive') return !code.isActive && !isExpired;
        return true;
      });
    }

    // Sort by created date (newest first)
    result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return result;
  }, [promoCodes, searchQuery, statusFilter]);

  // Reset form
  const resetForm = () => {
    setFormData({
      code: '',
      name: '',
      discountType: 'percentage',
      discountValue: '',
      usageLimit: '',
      validFrom: '',
      validTo: '',
      minBookingAmount: '',
      maxDiscount: '',
      isActive: true,
    });
    setFormErrors({});
  };

  // Open edit modal
  const openEditModal = (promoCode: PromoCode) => {
    setEditingCode(promoCode);
    setFormData({
      code: promoCode.code,
      name: promoCode.name,
      discountType: promoCode.discountType,
      discountValue: promoCode.discountValue.toString(),
      usageLimit: promoCode.usageLimit?.toString() || '',
      validFrom: new Date(promoCode.validFrom).toISOString().split('T')[0] || '',
      validTo: new Date(promoCode.validTo).toISOString().split('T')[0] || '',
      minBookingAmount: promoCode.minBookingAmount?.toString() || '',
      maxDiscount: promoCode.maxDiscount?.toString() || '',
      isActive: promoCode.isActive,
    });
    setShowCreateModal(true);
    setActionMenuId(null);
  };

  // Validate form
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.code.trim()) {
      errors.code = 'Promo code is required';
    } else if (!/^[A-Z0-9]+$/i.test(formData.code)) {
      errors.code = 'Only letters and numbers allowed';
    }

    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    }

    const discountValue = parseFloat(formData.discountValue);
    if (!formData.discountValue || isNaN(discountValue) || discountValue <= 0) {
      errors.discountValue = 'Valid discount value required';
    } else if (formData.discountType === 'percentage' && discountValue > 100) {
      errors.discountValue = 'Percentage cannot exceed 100%';
    }

    if (!formData.validFrom) {
      errors.validFrom = 'Start date is required';
    }

    if (!formData.validTo) {
      errors.validTo = 'End date is required';
    } else if (formData.validFrom && new Date(formData.validTo) <= new Date(formData.validFrom)) {
      errors.validTo = 'End date must be after start date';
    }

    if (formData.usageLimit && (isNaN(parseInt(formData.usageLimit)) || parseInt(formData.usageLimit) < 1)) {
      errors.usageLimit = 'Must be a positive number';
    }

    if (formData.minBookingAmount && (isNaN(parseFloat(formData.minBookingAmount)) || parseFloat(formData.minBookingAmount) < 0)) {
      errors.minBookingAmount = 'Must be a valid amount';
    }

    if (formData.maxDiscount && (isNaN(parseFloat(formData.maxDiscount)) || parseFloat(formData.maxDiscount) <= 0)) {
      errors.maxDiscount = 'Must be a positive amount';
    }

    // Check for duplicate code (when creating new)
    if (!editingCode) {
      const existingCode = promoCodes.find(
        c => c.code.toUpperCase() === formData.code.toUpperCase()
      );
      if (existingCode) {
        errors.code = 'This code already exists';
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle form submit
  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const promoCodeData = {
      organizationId: currentOrg.id,
      code: formData.code.toUpperCase(),
      name: formData.name,
      discountType: formData.discountType,
      discountValue: parseFloat(formData.discountValue),
      usageLimit: formData.usageLimit ? parseInt(formData.usageLimit) : null,
      validFrom: new Date(formData.validFrom),
      validTo: new Date(formData.validTo),
      minBookingAmount: formData.minBookingAmount ? parseFloat(formData.minBookingAmount) : null,
      maxDiscount: formData.maxDiscount ? parseFloat(formData.maxDiscount) : null,
      applicableResourceTypes: null,
      isActive: formData.isActive,
    };

    if (editingCode) {
      // Update existing
      const updated = updatePromoCode(editingCode.id, promoCodeData);
      if (updated) {
        setPromoCodes(prev =>
          prev.map(c => (c.id === editingCode.id ? updated : c))
        );
        toast.success('Promo code updated successfully');
      }
    } else {
      // Create new
      const newCode = createPromoCode(promoCodeData);
      setPromoCodes(prev => [newCode, ...prev]);
      toast.success('Promo code created successfully');
    }

    setIsSubmitting(false);
    setShowCreateModal(false);
    setEditingCode(null);
    resetForm();
  };

  // Handle toggle active
  const handleToggleActive = (id: string) => {
    const updated = togglePromoCodeActive(id);
    if (updated) {
      setPromoCodes(prev => prev.map(c => (c.id === id ? updated : c)));
      toast.success(`Promo code ${updated.isActive ? 'activated' : 'deactivated'}`);
    }
    setActionMenuId(null);
  };

  // Handle delete
  const handleDelete = (id: string) => {
    const success = deletePromoCode(id);
    if (success) {
      setPromoCodes(prev => prev.filter(c => c.id !== id));
      toast.success('Promo code deleted');
    }
    setDeleteConfirmId(null);
    setActionMenuId(null);
  };

  // Copy code to clipboard
  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success(`Copied "${code}" to clipboard`);
    setActionMenuId(null);
  };

  // Get status badge
  const getStatusBadge = (code: PromoCode) => {
    const now = new Date();
    const isExpired = now > new Date(code.validTo);
    const isUpcoming = now < new Date(code.validFrom);
    const isAtLimit = code.usageLimit !== null && code.usageCount >= code.usageLimit;

    if (isExpired) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
          <Clock className="h-3 w-3" />
          Expired
        </span>
      );
    }

    if (isAtLimit) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
          <AlertCircle className="h-3 w-3" />
          Limit Reached
        </span>
      );
    }

    if (!code.isActive) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
          <ToggleLeft className="h-3 w-3" />
          Inactive
        </span>
      );
    }

    if (isUpcoming) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
          <Calendar className="h-3 w-3" />
          Scheduled
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
        <CheckCircle className="h-3 w-3" />
        Active
      </span>
    );
  };

  // Format date
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="h-full">
      {/* Header */}
      <div className="mb-6">
        <Link
          href="/admin/settings"
          className="mb-4 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Settings
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Promo Codes</h1>
            <p className="text-sm text-gray-500">
              Create and manage discount codes for marketing campaigns
            </p>
          </div>
          <button
            onClick={() => {
              resetForm();
              setEditingCode(null);
              setShowCreateModal(true);
            }}
            className="flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0a3d2e]"
          >
            <Plus className="h-4 w-4" />
            Create Promo Code
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
              <Tag className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {promoCodes.filter(c => c.isActive && new Date() <= new Date(c.validTo)).length}
              </p>
              <p className="text-sm text-gray-500">Active Codes</p>
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
              <Users className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {promoCodes.reduce((sum, c) => sum + c.usageCount, 0)}
              </p>
              <p className="text-sm text-gray-500">Total Uses</p>
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
              <Clock className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {promoCodes.filter(c => new Date() > new Date(c.validTo)).length}
              </p>
              <p className="text-sm text-gray-500">Expired</p>
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
              <Hash className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{promoCodes.length}</p>
              <p className="text-sm text-gray-500">Total Codes</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative" style={{ maxWidth: '300px' }}>
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search codes..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-gray-200 py-2 pl-9 pr-4 text-sm placeholder:text-gray-400 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
          />
        </div>
        <div className="flex items-center gap-2">
          {['all', 'active', 'inactive', 'expired'].map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status as typeof statusFilter)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                statusFilter === status
                  ? 'bg-[#06251c] text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Promo Codes Table */}
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                  Code
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                  Discount
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                  Valid Period
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                  Usage
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                  Status
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wide text-gray-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredCodes.map(code => (
                <tr key={code.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-gray-100 px-2 py-0.5 font-mono text-sm font-semibold text-gray-900">
                          {code.code}
                        </span>
                        <button
                          onClick={() => copyToClipboard(code.code)}
                          className="text-gray-400 hover:text-gray-600"
                          title="Copy code"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="mt-0.5 text-sm text-gray-500">{code.name}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      {code.discountType === 'percentage' ? (
                        <>
                          <Percent className="h-4 w-4 text-green-600" />
                          <span className="font-medium text-green-700">
                            {code.discountValue}% off
                          </span>
                        </>
                      ) : (
                        <>
                          <DollarSign className="h-4 w-4 text-green-600" />
                          <span className="font-medium text-green-700">
                            ${code.discountValue} off
                          </span>
                        </>
                      )}
                    </div>
                    {code.minBookingAmount && (
                      <p className="mt-0.5 text-xs text-gray-500">
                        Min: ${code.minBookingAmount}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm">
                      <p className="text-gray-900">{formatDate(code.validFrom)}</p>
                      <p className="text-gray-500">to {formatDate(code.validTo)}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm">
                      <span className="font-medium text-gray-900">{code.usageCount}</span>
                      <span className="text-gray-500">
                        {code.usageLimit ? ` / ${code.usageLimit}` : ' uses'}
                      </span>
                    </div>
                    {code.usageLimit && (
                      <div className="mt-1 h-1.5 w-20 overflow-hidden rounded-full bg-gray-200">
                        <div
                          className={`h-full rounded-full ${
                            code.usageCount >= code.usageLimit
                              ? 'bg-red-500'
                              : code.usageCount >= code.usageLimit * 0.8
                              ? 'bg-amber-500'
                              : 'bg-green-500'
                          }`}
                          style={{
                            width: `${Math.min(
                              100,
                              (code.usageCount / code.usageLimit) * 100
                            )}%`,
                          }}
                        />
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">{getStatusBadge(code)}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="relative">
                      <button
                        onClick={() =>
                          setActionMenuId(actionMenuId === code.id ? null : code.id)
                        }
                        className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                      >
                        <MoreHorizontal className="h-5 w-5" />
                      </button>

                      {actionMenuId === code.id && (
                        <div
                          className="absolute right-0 top-full z-20 mt-1 w-40 rounded-lg border border-gray-200 bg-white py-1 shadow-lg"
                          onMouseLeave={() => setActionMenuId(null)}
                        >
                          <button
                            onClick={() => openEditModal(code)}
                            className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                          >
                            <Edit className="h-4 w-4" />
                            Edit
                          </button>
                          <button
                            onClick={() => copyToClipboard(code.code)}
                            className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                          >
                            <Copy className="h-4 w-4" />
                            Copy Code
                          </button>
                          <button
                            onClick={() => handleToggleActive(code.id)}
                            className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                          >
                            {code.isActive ? (
                              <>
                                <ToggleLeft className="h-4 w-4" />
                                Deactivate
                              </>
                            ) : (
                              <>
                                <ToggleRight className="h-4 w-4" />
                                Activate
                              </>
                            )}
                          </button>
                          <div className="my-1 border-t border-gray-100" />
                          <button
                            onClick={() => {
                              setDeleteConfirmId(code.id);
                              setActionMenuId(null);
                            }}
                            className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredCodes.length === 0 && (
            <div className="py-12 text-center">
              <Tag className="mx-auto h-12 w-12 text-gray-300" />
              <h3 className="mt-4 text-sm font-medium text-gray-900">No promo codes found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchQuery || statusFilter !== 'all'
                  ? 'Try adjusting your search or filters'
                  : 'Create your first promo code to get started'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Create/Edit Modal */}
      {showCreateModal && (
        <>
          <div
            className="fixed inset-0 z-[60] bg-black/30"
            onClick={() => {
              if (!isSubmitting) {
                setShowCreateModal(false);
                setEditingCode(null);
                resetForm();
              }
            }}
          />
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 overflow-y-auto">
            <div
              className="relative w-full max-w-lg rounded-xl bg-white shadow-xl my-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  {editingCode ? 'Edit Promo Code' : 'Create Promo Code'}
                </h2>
                <button
                  onClick={() => {
                    if (!isSubmitting) {
                      setShowCreateModal(false);
                      setEditingCode(null);
                      resetForm();
                    }
                  }}
                  className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                  disabled={isSubmitting}
                >
                  <XIcon className="h-5 w-5" />
                </button>
              </div>

              <div
                className="overflow-y-auto px-6 py-4"
                style={{ maxHeight: 'calc(90vh - 140px)' }}
              >
                <div className="space-y-4">
                  {/* Code */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Promo Code <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.code}
                      onChange={e =>
                        setFormData({ ...formData, code: e.target.value.toUpperCase() })
                      }
                      placeholder="e.g., SUMMER20"
                      className={`w-full rounded-lg border px-3 py-2 text-sm font-mono uppercase focus:outline-none focus:ring-1 ${
                        formErrors.code
                          ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                          : 'border-gray-200 focus:border-[#06251c] focus:ring-[#06251c]'
                      }`}
                    />
                    {formErrors.code && (
                      <p className="mt-1 text-xs text-red-600">{formErrors.code}</p>
                    )}
                  </div>

                  {/* Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description/Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g., Summer Special - 20% Off"
                      className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                        formErrors.name
                          ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                          : 'border-gray-200 focus:border-[#06251c] focus:ring-[#06251c]'
                      }`}
                    />
                    {formErrors.name && (
                      <p className="mt-1 text-xs text-red-600">{formErrors.name}</p>
                    )}
                  </div>

                  {/* Discount Type & Value */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Discount Type
                      </label>
                      <div className="flex rounded-lg border border-gray-200 p-1">
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, discountType: 'percentage' })}
                          className={`flex flex-1 items-center justify-center gap-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                            formData.discountType === 'percentage'
                              ? 'bg-[#06251c] text-white'
                              : 'text-gray-600 hover:bg-gray-100'
                          }`}
                        >
                          <Percent className="h-4 w-4" />
                          Percent
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, discountType: 'fixed' })}
                          className={`flex flex-1 items-center justify-center gap-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                            formData.discountType === 'fixed'
                              ? 'bg-[#06251c] text-white'
                              : 'text-gray-600 hover:bg-gray-100'
                          }`}
                        >
                          <DollarSign className="h-4 w-4" />
                          Fixed
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Discount Value <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                          {formData.discountType === 'percentage' ? '%' : '$'}
                        </span>
                        <input
                          type="number"
                          value={formData.discountValue}
                          onChange={e =>
                            setFormData({ ...formData, discountValue: e.target.value })
                          }
                          placeholder={formData.discountType === 'percentage' ? '20' : '50'}
                          min="0"
                          max={formData.discountType === 'percentage' ? '100' : undefined}
                          className={`w-full rounded-lg border py-2 pl-8 pr-3 text-sm focus:outline-none focus:ring-1 ${
                            formErrors.discountValue
                              ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                              : 'border-gray-200 focus:border-[#06251c] focus:ring-[#06251c]'
                          }`}
                        />
                      </div>
                      {formErrors.discountValue && (
                        <p className="mt-1 text-xs text-red-600">{formErrors.discountValue}</p>
                      )}
                    </div>
                  </div>

                  {/* Valid Period */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Valid From <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        value={formData.validFrom}
                        onChange={e => setFormData({ ...formData, validFrom: e.target.value })}
                        className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                          formErrors.validFrom
                            ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                            : 'border-gray-200 focus:border-[#06251c] focus:ring-[#06251c]'
                        }`}
                      />
                      {formErrors.validFrom && (
                        <p className="mt-1 text-xs text-red-600">{formErrors.validFrom}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Valid To <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        value={formData.validTo}
                        onChange={e => setFormData({ ...formData, validTo: e.target.value })}
                        min={formData.validFrom}
                        className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                          formErrors.validTo
                            ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                            : 'border-gray-200 focus:border-[#06251c] focus:ring-[#06251c]'
                        }`}
                      />
                      {formErrors.validTo && (
                        <p className="mt-1 text-xs text-red-600">{formErrors.validTo}</p>
                      )}
                    </div>
                  </div>

                  {/* Usage Limit */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Usage Limit
                    </label>
                    <input
                      type="number"
                      value={formData.usageLimit}
                      onChange={e => setFormData({ ...formData, usageLimit: e.target.value })}
                      placeholder="Leave empty for unlimited"
                      min="1"
                      className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                        formErrors.usageLimit
                          ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                          : 'border-gray-200 focus:border-[#06251c] focus:ring-[#06251c]'
                      }`}
                    />
                    <p className="mt-1 text-xs text-gray-500">
                      Maximum number of times this code can be used
                    </p>
                    {formErrors.usageLimit && (
                      <p className="mt-1 text-xs text-red-600">{formErrors.usageLimit}</p>
                    )}
                  </div>

                  {/* Min Booking Amount */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Minimum Booking Amount
                    </label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <input
                        type="number"
                        value={formData.minBookingAmount}
                        onChange={e =>
                          setFormData({ ...formData, minBookingAmount: e.target.value })
                        }
                        placeholder="No minimum"
                        min="0"
                        className={`w-full rounded-lg border py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-1 ${
                          formErrors.minBookingAmount
                            ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                            : 'border-gray-200 focus:border-[#06251c] focus:ring-[#06251c]'
                        }`}
                      />
                    </div>
                    {formErrors.minBookingAmount && (
                      <p className="mt-1 text-xs text-red-600">{formErrors.minBookingAmount}</p>
                    )}
                  </div>

                  {/* Max Discount (for percentage) */}
                  {formData.discountType === 'percentage' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Maximum Discount Amount
                      </label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <input
                          type="number"
                          value={formData.maxDiscount}
                          onChange={e =>
                            setFormData({ ...formData, maxDiscount: e.target.value })
                          }
                          placeholder="No cap"
                          min="0"
                          className={`w-full rounded-lg border py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-1 ${
                            formErrors.maxDiscount
                              ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                              : 'border-gray-200 focus:border-[#06251c] focus:ring-[#06251c]'
                          }`}
                        />
                      </div>
                      <p className="mt-1 text-xs text-gray-500">
                        Cap the discount at this dollar amount
                      </p>
                      {formErrors.maxDiscount && (
                        <p className="mt-1 text-xs text-red-600">{formErrors.maxDiscount}</p>
                      )}
                    </div>
                  )}

                  {/* Active Toggle */}
                  <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
                    <div>
                      <p className="text-sm font-medium text-gray-900">Active</p>
                      <p className="text-xs text-gray-500">
                        Code can be used immediately when active
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, isActive: !formData.isActive })}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        formData.isActive ? 'bg-green-500' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          formData.isActive ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4">
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingCode(null);
                    resetForm();
                  }}
                  disabled={isSubmitting}
                  className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      {editingCode ? 'Updating...' : 'Creating...'}
                    </>
                  ) : (
                    <>
                      {editingCode ? 'Update' : 'Create'} Promo Code
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <>
          <div
            className="fixed inset-0 z-50 bg-black/50"
            onClick={() => setDeleteConfirmId(null)}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
              <div className="p-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                  <Trash2 className="h-6 w-6 text-red-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Delete Promo Code</h3>
                <p className="mt-2 text-sm text-gray-600">
                  Are you sure you want to delete this promo code? This action cannot be undone.
                </p>
              </div>
              <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4">
                <button
                  onClick={() => setDeleteConfirmId(null)}
                  className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirmId)}
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
