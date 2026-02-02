'use client';

import { useState, useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import Link from 'next/link';
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Clock,
  Calendar,
  Users,
  Activity,
  Plus,
  Edit2,
  Trash2,
  Save,
  X,
  ChevronRight,
  Sun,
  PartyPopper,
  Zap,
  BarChart3,
} from 'lucide-react';
import { useCurrentOrganization } from '@/lib/hooks/useCurrentOrganization';
import {
  getDynamicPricingConfig,
  updateDynamicPricingConfig,
  addOccupancyThreshold,
  updateOccupancyThreshold,
  deleteOccupancyThreshold,
  addLeadTimeAdjustment,
  updateLeadTimeAdjustment,
  deleteLeadTimeAdjustment,
  addDemandSignal,
  updateDemandSignal,
  deleteDemandSignal,
  calculateDynamicPriceAdjustment,
  OccupancyThreshold,
  LeadTimeAdjustment,
  DemandSignal,
} from '@/lib/data/dynamic-pricing-store';

// Demo: Mock occupancy data for preview
function getMockOccupancy(): number {
  return Math.floor(Math.random() * 40) + 50; // 50-90%
}

export default function DynamicPricingSettingsPage() {
  const org = useCurrentOrganization();
  const organizationId = org.id;

  const [config, setConfig] = useState(() => getDynamicPricingConfig(organizationId));
  const [isEnabled, setIsEnabled] = useState(config.isEnabled);
  const [minBound, setMinBound] = useState(config.minPriceMultiplier * 100);
  const [maxBound, setMaxBound] = useState(config.maxPriceMultiplier * 100);
  const [hasChanges, setHasChanges] = useState(false);

  // Modal states
  const [editingThreshold, setEditingThreshold] = useState<OccupancyThreshold | null>(null);
  const [editingLeadTime, setEditingLeadTime] = useState<LeadTimeAdjustment | null>(null);
  const [editingDemandSignal, setEditingDemandSignal] = useState<DemandSignal | null>(null);
  const [showNewThreshold, setShowNewThreshold] = useState(false);
  const [showNewLeadTime, setShowNewLeadTime] = useState(false);
  const [showNewDemandSignal, setShowNewDemandSignal] = useState(false);

  // Preview state
  const [previewDate, setPreviewDate] = useState(() => {
    const date = new Date().toISOString().split('T')[0];
    return date ?? new Date().toISOString().substring(0, 10);
  });
  const [previewBasePrice, setPreviewBasePrice] = useState(100);
  const [previewOccupancy, setPreviewOccupancy] = useState(getMockOccupancy());

  // Reload config from store
  const reloadConfig = () => {
    const newConfig = getDynamicPricingConfig(organizationId);
    setConfig(newConfig);
    setIsEnabled(newConfig.isEnabled);
    setMinBound(newConfig.minPriceMultiplier * 100);
    setMaxBound(newConfig.maxPriceMultiplier * 100);
  };

  // Calculate preview
  const pricePreview = useMemo(() => {
    return calculateDynamicPriceAdjustment(
      organizationId,
      previewBasePrice,
      new Date(previewDate),
      previewOccupancy
    );
  }, [organizationId, previewBasePrice, previewDate, previewOccupancy]);

  // Save main settings
  const saveSettings = () => {
    updateDynamicPricingConfig(organizationId, {
      isEnabled,
      minPriceMultiplier: minBound / 100,
      maxPriceMultiplier: maxBound / 100,
    });
    reloadConfig();
    setHasChanges(false);
    toast.success('Dynamic pricing settings saved');
  };

  // Track changes
  useEffect(() => {
    const changed =
      isEnabled !== config.isEnabled ||
      minBound !== config.minPriceMultiplier * 100 ||
      maxBound !== config.maxPriceMultiplier * 100;
    setHasChanges(changed);
  }, [isEnabled, minBound, maxBound, config]);

  // Handle threshold operations
  const handleSaveThreshold = (threshold: OccupancyThreshold, isNew: boolean) => {
    if (isNew) {
      addOccupancyThreshold(organizationId, threshold);
    } else {
      updateOccupancyThreshold(organizationId, threshold.id, threshold);
    }
    reloadConfig();
    setEditingThreshold(null);
    setShowNewThreshold(false);
    toast.success(isNew ? 'Threshold added' : 'Threshold updated');
  };

  const handleDeleteThreshold = (id: string) => {
    deleteOccupancyThreshold(organizationId, id);
    reloadConfig();
    toast.success('Threshold deleted');
  };

  // Handle lead time operations
  const handleSaveLeadTime = (adjustment: LeadTimeAdjustment, isNew: boolean) => {
    if (isNew) {
      addLeadTimeAdjustment(organizationId, adjustment);
    } else {
      updateLeadTimeAdjustment(organizationId, adjustment.id, adjustment);
    }
    reloadConfig();
    setEditingLeadTime(null);
    setShowNewLeadTime(false);
    toast.success(isNew ? 'Lead time rule added' : 'Lead time rule updated');
  };

  const handleDeleteLeadTime = (id: string) => {
    deleteLeadTimeAdjustment(organizationId, id);
    reloadConfig();
    toast.success('Lead time rule deleted');
  };

  // Handle demand signal operations
  const handleSaveDemandSignal = (signal: DemandSignal, isNew: boolean) => {
    if (isNew) {
      addDemandSignal(organizationId, signal);
    } else {
      updateDemandSignal(organizationId, signal.id, signal);
    }
    reloadConfig();
    setEditingDemandSignal(null);
    setShowNewDemandSignal(false);
    toast.success(isNew ? 'Demand signal added' : 'Demand signal updated');
  };

  const handleDeleteDemandSignal = (id: string) => {
    deleteDemandSignal(organizationId, id);
    reloadConfig();
    toast.success('Demand signal deleted');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <Link
              href="/admin/settings"
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <ArrowLeft className="h-5 w-5 text-gray-500 dark:text-gray-400" />
            </Link>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                <Activity className="h-7 w-7 text-primary" />
                Dynamic Pricing
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Automatically adjust prices based on occupancy, lead time, and demand
              </p>
            </div>
            {hasChanges && (
              <button
                onClick={saveSettings}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
              >
                <Save className="h-4 w-4" />
                Save Changes
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Enable/Disable Toggle */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div
                  className={`p-3 rounded-full ${
                    isEnabled
                      ? 'bg-green-100 dark:bg-green-900/30'
                      : 'bg-gray-100 dark:bg-gray-700'
                  }`}
                >
                  <Zap
                    className={`h-6 w-6 ${
                      isEnabled ? 'text-green-600 dark:text-green-400' : 'text-gray-400'
                    }`}
                  />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Dynamic Pricing
                  </h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {isEnabled
                      ? 'Prices are being automatically adjusted based on your rules'
                      : 'Enable to automatically adjust prices based on demand'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsEnabled(!isEnabled)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  isEnabled ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    isEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Price Bounds */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-primary" />
              Price Bounds
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              Set minimum and maximum price limits as a percentage of the base price.
              Dynamic adjustments will never exceed these bounds.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Minimum Price (% of base)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="30"
                    max="100"
                    value={minBound}
                    onChange={(e) => setMinBound(Number(e.target.value))}
                    className="flex-1"
                  />
                  <span className="w-16 text-center font-medium text-gray-900 dark:text-white">
                    {minBound}%
                  </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Prices will never drop below {minBound}% of the base price
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Maximum Price (% of base)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="100"
                    max="300"
                    value={maxBound}
                    onChange={(e) => setMaxBound(Number(e.target.value))}
                    className="flex-1"
                  />
                  <span className="w-16 text-center font-medium text-gray-900 dark:text-white">
                    {maxBound}%
                  </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Prices will never exceed {maxBound}% of the base price
                </p>
              </div>
            </div>
          </div>

          {/* Occupancy Thresholds */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  Occupancy Thresholds
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Adjust prices based on current occupancy levels
                </p>
              </div>
              <button
                onClick={() => setShowNewThreshold(true)}
                className="flex items-center gap-2 px-3 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm"
              >
                <Plus className="h-4 w-4" />
                Add Threshold
              </button>
            </div>

            <div className="space-y-3">
              {config.occupancyThresholds.map((threshold) => (
                <div
                  key={threshold.id}
                  className={`flex items-center justify-between p-4 rounded-lg border ${
                    threshold.isActive
                      ? 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'
                      : 'border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50 opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`p-2 rounded-full ${
                        threshold.adjustmentValue >= 0
                          ? 'bg-green-100 dark:bg-green-900/30'
                          : 'bg-red-100 dark:bg-red-900/30'
                      }`}
                    >
                      {threshold.adjustmentValue >= 0 ? (
                        <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
                      ) : (
                        <TrendingDown className="h-5 w-5 text-red-600 dark:text-red-400" />
                      )}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">
                        {threshold.minOccupancy}% - {threshold.maxOccupancy}% Occupancy
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {threshold.adjustmentValue >= 0 ? '+' : ''}
                        {threshold.adjustmentValue}% price adjustment
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setEditingThreshold(threshold)}
                      className="p-2 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
                    >
                      <Edit2 className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                    </button>
                    <button
                      onClick={() => handleDeleteThreshold(threshold.id)}
                      className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </button>
                  </div>
                </div>
              ))}

              {config.occupancyThresholds.length === 0 && (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  No occupancy thresholds configured. Add one to get started.
                </div>
              )}
            </div>
          </div>

          {/* Lead Time Adjustments */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <Clock className="h-5 w-5 text-primary" />
                  Lead Time Adjustments
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Adjust prices based on how far in advance guests book
                </p>
              </div>
              <button
                onClick={() => setShowNewLeadTime(true)}
                className="flex items-center gap-2 px-3 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm"
              >
                <Plus className="h-4 w-4" />
                Add Rule
              </button>
            </div>

            <div className="space-y-3">
              {config.leadTimeAdjustments.map((adjustment) => (
                <div
                  key={adjustment.id}
                  className={`flex items-center justify-between p-4 rounded-lg border ${
                    adjustment.isActive
                      ? 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'
                      : 'border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50 opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`p-2 rounded-full ${
                        adjustment.adjustmentValue >= 0
                          ? 'bg-green-100 dark:bg-green-900/30'
                          : 'bg-blue-100 dark:bg-blue-900/30'
                      }`}
                    >
                      <Clock
                        className={`h-5 w-5 ${
                          adjustment.adjustmentValue >= 0
                            ? 'text-green-600 dark:text-green-400'
                            : 'text-blue-600 dark:text-blue-400'
                        }`}
                      />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">
                        {adjustment.minDays === 0
                          ? 'Last minute'
                          : `${adjustment.minDays} - ${adjustment.maxDays} days before`}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {adjustment.adjustmentValue >= 0 ? '+' : ''}
                        {adjustment.adjustmentValue}% price adjustment
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setEditingLeadTime(adjustment)}
                      className="p-2 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
                    >
                      <Edit2 className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                    </button>
                    <button
                      onClick={() => handleDeleteLeadTime(adjustment.id)}
                      className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </button>
                  </div>
                </div>
              ))}

              {config.leadTimeAdjustments.length === 0 && (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  No lead time rules configured. Add one to get started.
                </div>
              )}
            </div>
          </div>

          {/* Demand Signals */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-primary" />
                  Demand Signals
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Configure price adjustments for weekends, holidays, and events
                </p>
              </div>
              <button
                onClick={() => setShowNewDemandSignal(true)}
                className="flex items-center gap-2 px-3 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm"
              >
                <Plus className="h-4 w-4" />
                Add Signal
              </button>
            </div>

            <div className="space-y-3">
              {config.demandSignals.map((signal) => (
                <div
                  key={signal.id}
                  className={`flex items-center justify-between p-4 rounded-lg border ${
                    signal.isActive
                      ? 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'
                      : 'border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50 opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-full bg-amber-100 dark:bg-amber-900/30">
                      {signal.type === 'weekend' ? (
                        <Sun className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                      ) : signal.type === 'holiday' ? (
                        <PartyPopper className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                      ) : (
                        <Calendar className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                      )}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">
                        {signal.name}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {signal.type === 'weekend'
                          ? 'Every weekend'
                          : signal.startDate && signal.endDate
                          ? `${signal.startDate} to ${signal.endDate}`
                          : signal.type}
                        {' - '}
                        {signal.adjustmentValue >= 0 ? '+' : ''}
                        {signal.adjustmentValue}%
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        signal.type === 'weekend'
                          ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300'
                          : signal.type === 'holiday'
                          ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300'
                          : signal.type === 'season'
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                          : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                      }`}
                    >
                      {signal.type}
                    </span>
                    <button
                      onClick={() => setEditingDemandSignal(signal)}
                      className="p-2 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
                    >
                      <Edit2 className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                    </button>
                    <button
                      onClick={() => handleDeleteDemandSignal(signal.id)}
                      className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </button>
                  </div>
                </div>
              ))}

              {config.demandSignals.length === 0 && (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  No demand signals configured. Add one to get started.
                </div>
              )}
            </div>
          </div>

          {/* Price Preview */}
          <div className="bg-gradient-to-br from-primary/5 to-primary/10 dark:from-primary/10 dark:to-primary/20 rounded-xl shadow-sm border border-primary/20 p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              Price Preview
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
              See how dynamic pricing would adjust a sample booking
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Check-in Date
                </label>
                <input
                  type="date"
                  value={previewDate}
                  onChange={(e) => setPreviewDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Base Price ($)
                </label>
                <input
                  type="number"
                  value={previewBasePrice}
                  onChange={(e) => setPreviewBasePrice(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Occupancy (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={previewOccupancy}
                  onChange={(e) => setPreviewOccupancy(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
            </div>

            {/* Preview Results */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Base Price</div>
                  <div className="text-xl font-semibold text-gray-900 dark:text-white">
                    ${previewBasePrice.toFixed(2)}
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-gray-400" />
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Dynamic Price</div>
                  <div className="text-xl font-bold text-primary">
                    ${pricePreview.finalPrice.toFixed(2)}
                  </div>
                </div>
                <div
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    pricePreview.totalAdjustmentPercent > 0
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                      : pricePreview.totalAdjustmentPercent < 0
                      ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                      : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                  }`}
                >
                  {pricePreview.totalAdjustmentPercent >= 0 ? '+' : ''}
                  {pricePreview.totalAdjustmentPercent}%
                </div>
              </div>

              {pricePreview.adjustments.length > 0 ? (
                <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                  <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Applied Adjustments:
                  </div>
                  <div className="space-y-2">
                    {pricePreview.adjustments.map((adj, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="text-gray-600 dark:text-gray-400">{adj.name}</span>
                        <span
                          className={
                            adj.value >= 0
                              ? 'text-green-600 dark:text-green-400'
                              : 'text-red-600 dark:text-red-400'
                          }
                        >
                          {adj.value >= 0 ? '+' : ''}
                          {adj.value}% (${adj.amount.toFixed(2)})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center text-sm text-gray-500 dark:text-gray-400 py-2">
                  {isEnabled
                    ? 'No adjustments apply to this scenario'
                    : 'Enable dynamic pricing to see adjustments'}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Threshold Modal */}
      {(showNewThreshold || editingThreshold) && (
        <ThresholdModal
          threshold={editingThreshold}
          onSave={(t) => handleSaveThreshold(t, !editingThreshold)}
          onClose={() => {
            setShowNewThreshold(false);
            setEditingThreshold(null);
          }}
        />
      )}

      {/* Lead Time Modal */}
      {(showNewLeadTime || editingLeadTime) && (
        <LeadTimeModal
          adjustment={editingLeadTime}
          onSave={(a) => handleSaveLeadTime(a, !editingLeadTime)}
          onClose={() => {
            setShowNewLeadTime(false);
            setEditingLeadTime(null);
          }}
        />
      )}

      {/* Demand Signal Modal */}
      {(showNewDemandSignal || editingDemandSignal) && (
        <DemandSignalModal
          signal={editingDemandSignal}
          onSave={(s) => handleSaveDemandSignal(s, !editingDemandSignal)}
          onClose={() => {
            setShowNewDemandSignal(false);
            setEditingDemandSignal(null);
          }}
        />
      )}
    </div>
  );
}

// Threshold Modal Component
function ThresholdModal({
  threshold,
  onSave,
  onClose,
}: {
  threshold: OccupancyThreshold | null;
  onSave: (t: OccupancyThreshold) => void;
  onClose: () => void;
}) {
  const [minOccupancy, setMinOccupancy] = useState(threshold?.minOccupancy ?? 0);
  const [maxOccupancy, setMaxOccupancy] = useState(threshold?.maxOccupancy ?? 100);
  const [adjustmentValue, setAdjustmentValue] = useState(threshold?.adjustmentValue ?? 10);
  const [isActive, setIsActive] = useState(threshold?.isActive ?? true);

  const handleSave = () => {
    onSave({
      id: threshold?.id ?? '',
      minOccupancy,
      maxOccupancy,
      adjustmentType: 'percentage',
      adjustmentValue,
      isActive,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full mx-4 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {threshold ? 'Edit Threshold' : 'Add Threshold'}
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Min Occupancy (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={minOccupancy}
                onChange={(e) => setMinOccupancy(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Max Occupancy (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={maxOccupancy}
                onChange={(e) => setMaxOccupancy(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Price Adjustment (%)
            </label>
            <input
              type="number"
              value={adjustmentValue}
              onChange={(e) => setAdjustmentValue(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Positive values increase price, negative values decrease
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsActive(!isActive)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                isActive ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isActive ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
            <span className="text-sm text-gray-700 dark:text-gray-300">Active</span>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

// Lead Time Modal Component
function LeadTimeModal({
  adjustment,
  onSave,
  onClose,
}: {
  adjustment: LeadTimeAdjustment | null;
  onSave: (a: LeadTimeAdjustment) => void;
  onClose: () => void;
}) {
  const [minDays, setMinDays] = useState(adjustment?.minDays ?? 0);
  const [maxDays, setMaxDays] = useState(adjustment?.maxDays ?? 7);
  const [adjustmentValue, setAdjustmentValue] = useState(adjustment?.adjustmentValue ?? 10);
  const [isActive, setIsActive] = useState(adjustment?.isActive ?? true);

  const handleSave = () => {
    onSave({
      id: adjustment?.id ?? '',
      minDays,
      maxDays,
      adjustmentType: 'percentage',
      adjustmentValue,
      isActive,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full mx-4 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {adjustment ? 'Edit Lead Time Rule' : 'Add Lead Time Rule'}
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Min Days Before
              </label>
              <input
                type="number"
                min="0"
                value={minDays}
                onChange={(e) => setMinDays(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Max Days Before
              </label>
              <input
                type="number"
                min="0"
                value={maxDays}
                onChange={(e) => setMaxDays(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Price Adjustment (%)
            </label>
            <input
              type="number"
              value={adjustmentValue}
              onChange={(e) => setAdjustmentValue(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Positive for last-minute premium, negative for early bird discount
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsActive(!isActive)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                isActive ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isActive ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
            <span className="text-sm text-gray-700 dark:text-gray-300">Active</span>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

// Demand Signal Modal Component
function DemandSignalModal({
  signal,
  onSave,
  onClose,
}: {
  signal: DemandSignal | null;
  onSave: (s: DemandSignal) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(signal?.name ?? '');
  const [type, setType] = useState<DemandSignal['type']>(signal?.type ?? 'event');
  const [startDate, setStartDate] = useState(signal?.startDate ?? '');
  const [endDate, setEndDate] = useState(signal?.endDate ?? '');
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>(signal?.daysOfWeek ?? [5, 6]);
  const [adjustmentValue, setAdjustmentValue] = useState(signal?.adjustmentValue ?? 15);
  const [isActive, setIsActive] = useState(signal?.isActive ?? true);

  const handleSave = () => {
    onSave({
      id: signal?.id ?? '',
      name,
      type,
      startDate: type !== 'weekend' ? startDate : undefined,
      endDate: type !== 'weekend' ? endDate : undefined,
      daysOfWeek: type === 'weekend' ? daysOfWeek : undefined,
      adjustmentType: 'percentage',
      adjustmentValue,
      isActive,
    });
  };

  const toggleDay = (day: number) => {
    setDaysOfWeek((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full mx-4 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {signal ? 'Edit Demand Signal' : 'Add Demand Signal'}
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Weekend Premium, Holiday Rate"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as DemandSignal['type'])}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="weekend">Weekend</option>
              <option value="holiday">Holiday</option>
              <option value="event">Event</option>
              <option value="season">Season</option>
            </select>
          </div>

          {type === 'weekend' ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Days of Week
              </label>
              <div className="flex gap-2">
                {dayNames.map((day, index) => (
                  <button
                    key={day}
                    onClick={() => toggleDay(index)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      daysOfWeek.includes(index)
                        ? 'bg-primary text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Price Adjustment (%)
            </label>
            <input
              type="number"
              value={adjustmentValue}
              onChange={(e) => setAdjustmentValue(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsActive(!isActive)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                isActive ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isActive ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
            <span className="text-sm text-gray-700 dark:text-gray-300">Active</span>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
