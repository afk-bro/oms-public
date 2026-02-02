'use client';

import { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Edit,
  X,
  AlertTriangle,
  RefreshCw,
  Moon,
  Sun,
  CalendarRange,
  LogIn,
  LogOut,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  getStayRulesByOrg,
  addStayRule,
  updateStayRule,
  deleteStayRule,
  toggleStayRuleActive,
  StayRule,
  getShortDayName,
  getDayRestrictionRulesByOrg,
  addDayRestrictionRule,
  updateDayRestrictionRule,
  deleteDayRestrictionRule,
  toggleDayRestrictionRuleActive,
  DayRestrictionRule,
} from '@/lib/data/booking-rules-store';
import { useCurrentOrganization } from '@/lib/hooks/useCurrentOrganization';

export default function BookingRulesPage() {
  const currentOrg = useCurrentOrganization();
  const [rules, setRules] = useState<StayRule[]>([]);
  const [dayRestrictionRules, setDayRestrictionRules] = useState<DayRestrictionRule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDayRestrictionModal, setShowDayRestrictionModal] = useState(false);
  const [editingRule, setEditingRule] = useState<StayRule | null>(null);
  const [editingDayRestriction, setEditingDayRestriction] = useState<DayRestrictionRule | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [deleteDayRestrictionConfirm, setDeleteDayRestrictionConfirm] = useState<string | null>(null);

  // Form state for stay rules
  const [formData, setFormData] = useState({
    name: '',
    type: 'minimum' as 'minimum' | 'maximum',
    nights: 2,
    resourceTypeIds: [] as string[],
    seasonStart: '',
    seasonEnd: '',
    daysOfWeek: [] as number[],
    isActive: true,
  });

  // Form state for day restriction rules
  const [dayRestrictionFormData, setDayRestrictionFormData] = useState({
    name: '',
    type: 'arrival' as 'arrival' | 'departure',
    allowedDays: [] as number[],
    resourceTypeIds: [] as string[],
    seasonStart: '',
    seasonEnd: '',
    isActive: true,
  });

  // Load rules
  const loadRules = () => {
    setIsLoading(true);
    const orgSlug = currentOrg?.slug || 'demo-campground';
    const orgRules = getStayRulesByOrg(orgSlug);
    const orgDayRestrictions = getDayRestrictionRulesByOrg(orgSlug);
    setRules(orgRules);
    setDayRestrictionRules(orgDayRestrictions);
    setIsLoading(false);
  };

  useEffect(() => {
    loadRules();
  }, [currentOrg]);

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'minimum',
      nights: 2,
      resourceTypeIds: [],
      seasonStart: '',
      seasonEnd: '',
      daysOfWeek: [],
      isActive: true,
    });
  };

  const handleOpenAdd = () => {
    resetForm();
    setEditingRule(null);
    setShowAddModal(true);
  };

  const handleOpenEdit = (rule: StayRule) => {
    setFormData({
      name: rule.name,
      type: rule.type,
      nights: rule.nights,
      resourceTypeIds: rule.resourceTypeIds,
      seasonStart: rule.seasonStart || '',
      seasonEnd: rule.seasonEnd || '',
      daysOfWeek: rule.daysOfWeek,
      isActive: rule.isActive,
    });
    setEditingRule(rule);
    setShowAddModal(true);
  };

  const handleSaveRule = () => {
    if (!formData.name.trim()) {
      toast.error('Please enter a rule name');
      return;
    }

    if (formData.nights < 1) {
      toast.error('Nights must be at least 1');
      return;
    }

    // Validate seasonal dates
    if ((formData.seasonStart && !formData.seasonEnd) || (!formData.seasonStart && formData.seasonEnd)) {
      toast.error('Please enter both season start and end dates');
      return;
    }

    const ruleData = {
      name: formData.name,
      type: formData.type,
      nights: formData.nights,
      resourceTypeIds: formData.resourceTypeIds,
      seasonStart: formData.seasonStart || undefined,
      seasonEnd: formData.seasonEnd || undefined,
      daysOfWeek: formData.daysOfWeek,
      isActive: formData.isActive,
      organizationSlug: currentOrg?.slug || 'demo-campground',
    };

    if (editingRule) {
      updateStayRule(editingRule.id, ruleData);
      toast.success('Rule updated successfully');
    } else {
      addStayRule(ruleData);
      toast.success('Rule created successfully');
    }

    setShowAddModal(false);
    loadRules();
  };

  const handleDeleteRule = (id: string) => {
    deleteStayRule(id);
    toast.success('Rule deleted');
    setDeleteConfirm(null);
    loadRules();
  };

  const handleToggleActive = (id: string) => {
    toggleStayRuleActive(id);
    loadRules();
  };

  const toggleDayOfWeek = (day: number) => {
    if (formData.daysOfWeek.includes(day)) {
      setFormData({
        ...formData,
        daysOfWeek: formData.daysOfWeek.filter(d => d !== day),
      });
    } else {
      setFormData({
        ...formData,
        daysOfWeek: [...formData.daysOfWeek, day].sort(),
      });
    }
  };

  const getRuleSummary = (rule: StayRule): string => {
    const parts = [];

    if (rule.daysOfWeek.length > 0) {
      if (rule.daysOfWeek.length === 2 && rule.daysOfWeek.includes(5) && rule.daysOfWeek.includes(6)) {
        parts.push('weekends');
      } else if (rule.daysOfWeek.length === 5 && !rule.daysOfWeek.includes(0) && !rule.daysOfWeek.includes(6)) {
        parts.push('weekdays');
      } else {
        parts.push(rule.daysOfWeek.map(d => getShortDayName(d)).join(', '));
      }
    }

    if (rule.seasonStart && rule.seasonEnd) {
      const startMonth = new Date(rule.seasonStart).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const endMonth = new Date(rule.seasonEnd).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      parts.push(`${startMonth} - ${endMonth}`);
    }

    return parts.length > 0 ? parts.join(' • ') : 'All dates';
  };

  // ========== Day Restriction Handlers ==========
  const resetDayRestrictionForm = () => {
    setDayRestrictionFormData({
      name: '',
      type: 'arrival',
      allowedDays: [],
      resourceTypeIds: [],
      seasonStart: '',
      seasonEnd: '',
      isActive: true,
    });
  };

  const handleOpenAddDayRestriction = () => {
    resetDayRestrictionForm();
    setEditingDayRestriction(null);
    setShowDayRestrictionModal(true);
  };

  const handleOpenEditDayRestriction = (rule: DayRestrictionRule) => {
    setDayRestrictionFormData({
      name: rule.name,
      type: rule.type,
      allowedDays: rule.allowedDays,
      resourceTypeIds: rule.resourceTypeIds,
      seasonStart: rule.seasonStart || '',
      seasonEnd: rule.seasonEnd || '',
      isActive: rule.isActive,
    });
    setEditingDayRestriction(rule);
    setShowDayRestrictionModal(true);
  };

  const handleSaveDayRestriction = () => {
    if (!dayRestrictionFormData.name.trim()) {
      toast.error('Please enter a rule name');
      return;
    }

    if (dayRestrictionFormData.allowedDays.length === 0) {
      toast.error('Please select at least one allowed day');
      return;
    }

    // Validate seasonal dates
    if ((dayRestrictionFormData.seasonStart && !dayRestrictionFormData.seasonEnd) || (!dayRestrictionFormData.seasonStart && dayRestrictionFormData.seasonEnd)) {
      toast.error('Please enter both season start and end dates');
      return;
    }

    const ruleData = {
      name: dayRestrictionFormData.name,
      type: dayRestrictionFormData.type,
      allowedDays: dayRestrictionFormData.allowedDays,
      resourceTypeIds: dayRestrictionFormData.resourceTypeIds,
      seasonStart: dayRestrictionFormData.seasonStart || undefined,
      seasonEnd: dayRestrictionFormData.seasonEnd || undefined,
      isActive: dayRestrictionFormData.isActive,
      organizationSlug: currentOrg?.slug || 'demo-campground',
    };

    if (editingDayRestriction) {
      updateDayRestrictionRule(editingDayRestriction.id, ruleData);
      toast.success('Day restriction updated successfully');
    } else {
      addDayRestrictionRule(ruleData);
      toast.success('Day restriction created successfully');
    }

    setShowDayRestrictionModal(false);
    loadRules();
  };

  const handleDeleteDayRestriction = (id: string) => {
    deleteDayRestrictionRule(id);
    toast.success('Day restriction deleted');
    setDeleteDayRestrictionConfirm(null);
    loadRules();
  };

  const handleToggleDayRestrictionActive = (id: string) => {
    toggleDayRestrictionRuleActive(id);
    loadRules();
  };

  const toggleDayRestrictionAllowedDay = (day: number) => {
    if (dayRestrictionFormData.allowedDays.includes(day)) {
      setDayRestrictionFormData({
        ...dayRestrictionFormData,
        allowedDays: dayRestrictionFormData.allowedDays.filter(d => d !== day),
      });
    } else {
      setDayRestrictionFormData({
        ...dayRestrictionFormData,
        allowedDays: [...dayRestrictionFormData.allowedDays, day].sort(),
      });
    }
  };

  const getDayRestrictionSummary = (rule: DayRestrictionRule): string => {
    const parts = [];

    if (rule.allowedDays.length > 0) {
      if (rule.allowedDays.length === 2 && rule.allowedDays.includes(5) && rule.allowedDays.includes(6)) {
        parts.push('Fri, Sat');
      } else if (rule.allowedDays.length === 1 && rule.allowedDays.includes(0)) {
        parts.push('Sun only');
      } else if (rule.allowedDays.length === 5 && !rule.allowedDays.includes(0) && !rule.allowedDays.includes(6)) {
        parts.push('Weekdays');
      } else {
        parts.push(rule.allowedDays.map(d => getShortDayName(d)).join(', '));
      }
    }

    if (rule.seasonStart && rule.seasonEnd) {
      const startMonth = new Date(rule.seasonStart).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const endMonth = new Date(rule.seasonEnd).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      parts.push(`${startMonth} - ${endMonth}`);
    }

    return parts.length > 0 ? parts.join(' • ') : 'Year-round';
  };

  // Separate rules by type
  const minRules = rules.filter(r => r.type === 'minimum');
  const maxRules = rules.filter(r => r.type === 'maximum');
  const arrivalRules = dayRestrictionRules.filter(r => r.type === 'arrival');
  const departureRules = dayRestrictionRules.filter(r => r.type === 'departure');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
            Booking Rules
          </h1>
          <p className="mt-1 text-gray-600 dark:text-gray-400">
            Configure stay requirements and arrival/departure day restrictions
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
          >
            <Plus className="h-4 w-4" />
            Stay Rule
          </button>
          <button
            onClick={handleOpenAddDayRestriction}
            className="inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
          >
            <Plus className="h-4 w-4" />
            Day Restriction
          </button>
        </div>
      </div>

      {/* Info Banner */}
      <div className="rounded-lg border border-blue-200 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-800 p-4">
        <div className="flex gap-3">
          <AlertTriangle className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-800 dark:text-blue-300">
            <p className="font-medium">How Booking Rules Work</p>
            <p className="mt-1 text-blue-700 dark:text-blue-400">
              Minimum stay rules require guests to book at least the specified number of nights.
              Maximum stay rules limit how long a guest can book. Rules can be applied to specific
              days of the week or seasonal date ranges.
            </p>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <RefreshCw className="h-8 w-8 animate-spin text-gray-400" />
        </div>
      ) : (
        <div className="space-y-8">
          {/* Minimum Stay Rules */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Moon className="h-5 w-5 text-indigo-500" />
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Minimum Stay Rules
              </h2>
              <span className="ml-2 rounded-full bg-indigo-100 dark:bg-indigo-900/50 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:text-indigo-300">
                {minRules.length}
              </span>
            </div>

            {minRules.length === 0 ? (
              <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-8 text-center">
                <Moon className="mx-auto h-12 w-12 text-gray-400" />
                <p className="mt-4 font-medium text-gray-900 dark:text-white">No minimum stay rules</p>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Add a rule to require a minimum number of nights for bookings.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {minRules.map((rule) => (
                  <RuleCard
                    key={rule.id}
                    rule={rule}
                    summary={getRuleSummary(rule)}
                    onEdit={() => handleOpenEdit(rule)}
                    onDelete={() => setDeleteConfirm(rule.id)}
                    onToggleActive={() => handleToggleActive(rule.id)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Maximum Stay Rules */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Sun className="h-5 w-5 text-amber-500" />
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Maximum Stay Rules
              </h2>
              <span className="ml-2 rounded-full bg-amber-100 dark:bg-amber-900/50 px-2 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-300">
                {maxRules.length}
              </span>
            </div>

            {maxRules.length === 0 ? (
              <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-8 text-center">
                <Sun className="mx-auto h-12 w-12 text-gray-400" />
                <p className="mt-4 font-medium text-gray-900 dark:text-white">No maximum stay rules</p>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Add a rule to limit the maximum number of nights for bookings.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {maxRules.map((rule) => (
                  <RuleCard
                    key={rule.id}
                    rule={rule}
                    summary={getRuleSummary(rule)}
                    onEdit={() => handleOpenEdit(rule)}
                    onDelete={() => setDeleteConfirm(rule.id)}
                    onToggleActive={() => handleToggleActive(rule.id)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-8">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Arrival & Departure Day Restrictions
              </h2>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                Limit which days of the week guests can check-in or check-out
              </p>
            </div>

            {/* Arrival Day Rules */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-4">
                <LogIn className="h-5 w-5 text-green-500" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Arrival Day Rules
                </h3>
                <span className="ml-2 rounded-full bg-green-100 dark:bg-green-900/50 px-2 py-0.5 text-xs font-medium text-green-700 dark:text-green-300">
                  {arrivalRules.length}
                </span>
              </div>

              {arrivalRules.length === 0 ? (
                <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-8 text-center">
                  <LogIn className="mx-auto h-12 w-12 text-gray-400" />
                  <p className="mt-4 font-medium text-gray-900 dark:text-white">No arrival day restrictions</p>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Add a rule to limit which days guests can check-in.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {arrivalRules.map((rule) => (
                    <DayRestrictionCard
                      key={rule.id}
                      rule={rule}
                      summary={getDayRestrictionSummary(rule)}
                      onEdit={() => handleOpenEditDayRestriction(rule)}
                      onDelete={() => setDeleteDayRestrictionConfirm(rule.id)}
                      onToggleActive={() => handleToggleDayRestrictionActive(rule.id)}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Departure Day Rules */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <LogOut className="h-5 w-5 text-red-500" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Departure Day Rules
                </h3>
                <span className="ml-2 rounded-full bg-red-100 dark:bg-red-900/50 px-2 py-0.5 text-xs font-medium text-red-700 dark:text-red-300">
                  {departureRules.length}
                </span>
              </div>

              {departureRules.length === 0 ? (
                <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-8 text-center">
                  <LogOut className="mx-auto h-12 w-12 text-gray-400" />
                  <p className="mt-4 font-medium text-gray-900 dark:text-white">No departure day restrictions</p>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Add a rule to limit which days guests can check-out.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {departureRules.map((rule) => (
                    <DayRestrictionCard
                      key={rule.id}
                      rule={rule}
                      summary={getDayRestrictionSummary(rule)}
                      onEdit={() => handleOpenEditDayRestriction(rule)}
                      onDelete={() => setDeleteDayRestrictionConfirm(rule.id)}
                      onToggleActive={() => handleToggleDayRestrictionActive(rule.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-gray-800 shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 px-6 py-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {editingRule ? 'Edit Rule' : 'Add Booking Rule'}
              </h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Rule Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Rule Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Weekend Minimum Stay"
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2.5 text-gray-900 dark:text-white placeholder-gray-400 focus:border-green-500 dark:focus:border-green-400 focus:outline-none focus:ring-1 focus:ring-green-500 dark:focus:ring-green-400"
                />
              </div>

              {/* Rule Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Rule Type <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'minimum' })}
                    className={`flex items-center justify-center gap-2 rounded-lg border-2 px-4 py-3 text-sm font-medium transition-colors ${
                      formData.type === 'minimum'
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
                        : 'border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-500'
                    }`}
                  >
                    <Moon className="h-4 w-4" />
                    Minimum Stay
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'maximum' })}
                    className={`flex items-center justify-center gap-2 rounded-lg border-2 px-4 py-3 text-sm font-medium transition-colors ${
                      formData.type === 'maximum'
                        ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300'
                        : 'border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-500'
                    }`}
                  >
                    <Sun className="h-4 w-4" />
                    Maximum Stay
                  </button>
                </div>
              </div>

              {/* Number of Nights */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Number of Nights <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, nights: Math.max(1, formData.nights - 1) })}
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="1"
                    max="365"
                    value={formData.nights}
                    onChange={(e) => setFormData({ ...formData, nights: parseInt(e.target.value) || 1 })}
                    className="w-20 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2 text-center text-lg font-semibold text-gray-900 dark:text-white focus:border-green-500 dark:focus:border-green-400 focus:outline-none focus:ring-1 focus:ring-green-500 dark:focus:ring-green-400"
                  />
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, nights: Math.min(365, formData.nights + 1) })}
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    +
                  </button>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    night{formData.nights !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>

              {/* Days of Week */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Apply to Days (optional)
                </label>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                  Leave empty to apply to all days, or select specific check-in days.
                </p>
                <div className="flex flex-wrap gap-2">
                  {[0, 1, 2, 3, 4, 5, 6].map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDayOfWeek(day)}
                      className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                        formData.daysOfWeek.includes(day)
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                      }`}
                    >
                      {getShortDayName(day)}
                    </button>
                  ))}
                </div>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, daysOfWeek: [5, 6] })}
                    className="text-xs text-green-600 dark:text-green-400 hover:underline"
                  >
                    Weekends only
                  </button>
                  <span className="text-gray-300 dark:text-gray-600">|</span>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, daysOfWeek: [1, 2, 3, 4, 5] })}
                    className="text-xs text-green-600 dark:text-green-400 hover:underline"
                  >
                    Weekdays only
                  </button>
                  <span className="text-gray-300 dark:text-gray-600">|</span>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, daysOfWeek: [] })}
                    className="text-xs text-gray-600 dark:text-gray-400 hover:underline"
                  >
                    Clear
                  </button>
                </div>
              </div>

              {/* Seasonal Dates */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Season Dates (optional)
                </label>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                  Leave empty to apply year-round, or specify a date range.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Start Date</label>
                    <input
                      type="date"
                      value={formData.seasonStart}
                      onChange={(e) => setFormData({ ...formData, seasonStart: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:border-green-500 dark:focus:border-green-400 focus:outline-none focus:ring-1 focus:ring-green-500 dark:focus:ring-green-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">End Date</label>
                    <input
                      type="date"
                      value={formData.seasonEnd}
                      onChange={(e) => setFormData({ ...formData, seasonEnd: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:border-green-500 dark:focus:border-green-400 focus:outline-none focus:ring-1 focus:ring-green-500 dark:focus:ring-green-400"
                    />
                  </div>
                </div>
              </div>

              {/* Active Toggle */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">Rule Active</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Inactive rules won't be applied to bookings
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, isActive: !formData.isActive })}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    formData.isActive ? 'bg-green-600' : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      formData.isActive ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="flex gap-3 border-t border-gray-200 dark:border-gray-700 px-6 py-4">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveRule}
                className="flex-1 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-700"
              >
                {editingRule ? 'Save Changes' : 'Create Rule'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white dark:bg-gray-800 p-6 shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/50">
                <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Delete Rule</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">This action cannot be undone</p>
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
              Are you sure you want to delete this booking rule? Future bookings will no longer be
              affected by this rule.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteRule(deleteConfirm)}
                className="flex-1 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700"
              >
                Delete Rule
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Day Restriction Add/Edit Modal */}
      {showDayRestrictionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-gray-800 shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 px-6 py-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {editingDayRestriction ? 'Edit Day Restriction' : 'Add Day Restriction'}
              </h2>
              <button
                onClick={() => setShowDayRestrictionModal(false)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Rule Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Rule Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={dayRestrictionFormData.name}
                  onChange={(e) => setDayRestrictionFormData({ ...dayRestrictionFormData, name: e.target.value })}
                  placeholder="e.g., Peak Season Arrivals"
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2.5 text-gray-900 dark:text-white placeholder-gray-400 focus:border-purple-500 dark:focus:border-purple-400 focus:outline-none focus:ring-1 focus:ring-purple-500 dark:focus:ring-purple-400"
                />
              </div>

              {/* Restriction Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Restriction Type <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setDayRestrictionFormData({ ...dayRestrictionFormData, type: 'arrival' })}
                    className={`flex items-center justify-center gap-2 rounded-lg border-2 px-4 py-3 text-sm font-medium transition-colors ${
                      dayRestrictionFormData.type === 'arrival'
                        ? 'border-green-500 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                        : 'border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-500'
                    }`}
                  >
                    <LogIn className="h-4 w-4" />
                    Arrival (Check-in)
                  </button>
                  <button
                    type="button"
                    onClick={() => setDayRestrictionFormData({ ...dayRestrictionFormData, type: 'departure' })}
                    className={`flex items-center justify-center gap-2 rounded-lg border-2 px-4 py-3 text-sm font-medium transition-colors ${
                      dayRestrictionFormData.type === 'departure'
                        ? 'border-red-500 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                        : 'border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-500'
                    }`}
                  >
                    <LogOut className="h-4 w-4" />
                    Departure (Check-out)
                  </button>
                </div>
              </div>

              {/* Allowed Days */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Allowed Days <span className="text-red-500">*</span>
                </label>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                  Select the days when {dayRestrictionFormData.type === 'arrival' ? 'check-in' : 'check-out'} is permitted.
                </p>
                <div className="flex flex-wrap gap-2">
                  {[0, 1, 2, 3, 4, 5, 6].map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDayRestrictionAllowedDay(day)}
                      className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                        dayRestrictionFormData.allowedDays.includes(day)
                          ? 'bg-purple-600 text-white'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                      }`}
                    >
                      {getShortDayName(day)}
                    </button>
                  ))}
                </div>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setDayRestrictionFormData({ ...dayRestrictionFormData, allowedDays: [5, 6] })}
                    className="text-xs text-purple-600 dark:text-purple-400 hover:underline"
                  >
                    Fri-Sat only
                  </button>
                  <span className="text-gray-300 dark:text-gray-600">|</span>
                  <button
                    type="button"
                    onClick={() => setDayRestrictionFormData({ ...dayRestrictionFormData, allowedDays: [0] })}
                    className="text-xs text-purple-600 dark:text-purple-400 hover:underline"
                  >
                    Sunday only
                  </button>
                  <span className="text-gray-300 dark:text-gray-600">|</span>
                  <button
                    type="button"
                    onClick={() => setDayRestrictionFormData({ ...dayRestrictionFormData, allowedDays: [0, 1, 2, 3, 4, 5, 6] })}
                    className="text-xs text-purple-600 dark:text-purple-400 hover:underline"
                  >
                    All days
                  </button>
                  <span className="text-gray-300 dark:text-gray-600">|</span>
                  <button
                    type="button"
                    onClick={() => setDayRestrictionFormData({ ...dayRestrictionFormData, allowedDays: [] })}
                    className="text-xs text-gray-600 dark:text-gray-400 hover:underline"
                  >
                    Clear
                  </button>
                </div>
              </div>

              {/* Seasonal Dates */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Season Dates (optional)
                </label>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                  Leave empty to apply year-round, or specify a date range.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Start Date</label>
                    <input
                      type="date"
                      value={dayRestrictionFormData.seasonStart}
                      onChange={(e) => setDayRestrictionFormData({ ...dayRestrictionFormData, seasonStart: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:border-purple-500 dark:focus:border-purple-400 focus:outline-none focus:ring-1 focus:ring-purple-500 dark:focus:ring-purple-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">End Date</label>
                    <input
                      type="date"
                      value={dayRestrictionFormData.seasonEnd}
                      onChange={(e) => setDayRestrictionFormData({ ...dayRestrictionFormData, seasonEnd: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:border-purple-500 dark:focus:border-purple-400 focus:outline-none focus:ring-1 focus:ring-purple-500 dark:focus:ring-purple-400"
                    />
                  </div>
                </div>
              </div>

              {/* Active Toggle */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">Rule Active</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Inactive rules won&apos;t be applied to bookings
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDayRestrictionFormData({ ...dayRestrictionFormData, isActive: !dayRestrictionFormData.isActive })}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    dayRestrictionFormData.isActive ? 'bg-purple-600' : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      dayRestrictionFormData.isActive ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="flex gap-3 border-t border-gray-200 dark:border-gray-700 px-6 py-4">
              <button
                onClick={() => setShowDayRestrictionModal(false)}
                className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveDayRestriction}
                className="flex-1 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-purple-700"
              >
                {editingDayRestriction ? 'Save Changes' : 'Create Rule'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Day Restriction Delete Confirmation Modal */}
      {deleteDayRestrictionConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white dark:bg-gray-800 p-6 shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/50">
                <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Delete Day Restriction</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">This action cannot be undone</p>
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
              Are you sure you want to delete this day restriction? Future bookings will no longer be
              affected by this rule.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteDayRestrictionConfirm(null)}
                className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteDayRestriction(deleteDayRestrictionConfirm)}
                className="flex-1 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700"
              >
                Delete Rule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Rule Card Component
function RuleCard({
  rule,
  summary,
  onEdit,
  onDelete,
  onToggleActive,
}: {
  rule: StayRule;
  summary: string;
  onEdit: () => void;
  onDelete: () => void;
  onToggleActive: () => void;
}) {
  const isMinimum = rule.type === 'minimum';

  return (
    <div
      className={`rounded-xl border bg-white dark:bg-gray-800 p-4 shadow-sm transition-all ${
        rule.isActive
          ? 'border-gray-200 dark:border-gray-700'
          : 'border-gray-200 dark:border-gray-700 opacity-60'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          {/* Icon */}
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-xl ${
              isMinimum
                ? 'bg-indigo-100 dark:bg-indigo-900/50'
                : 'bg-amber-100 dark:bg-amber-900/50'
            }`}
          >
            <span
              className={`text-lg font-bold ${
                isMinimum ? 'text-indigo-600 dark:text-indigo-400' : 'text-amber-600 dark:text-amber-400'
              }`}
            >
              {rule.nights}
            </span>
          </div>

          {/* Details */}
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-gray-900 dark:text-white">{rule.name}</h3>
              {!rule.isActive && (
                <span className="rounded-full bg-gray-100 dark:bg-gray-700 px-2 py-0.5 text-xs text-gray-500 dark:text-gray-400">
                  Inactive
                </span>
              )}
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {isMinimum ? 'Minimum' : 'Maximum'} {rule.nights} night{rule.nights !== 1 ? 's' : ''}
            </p>
            <div className="mt-1 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
              <CalendarRange className="h-3.5 w-3.5" />
              <span>{summary}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleActive}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              rule.isActive ? 'bg-green-600' : 'bg-gray-300 dark:bg-gray-600'
            }`}
            title={rule.isActive ? 'Disable rule' : 'Enable rule'}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                rule.isActive ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
          <button
            onClick={onEdit}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-600 dark:hover:text-gray-300"
            title="Edit rule"
          >
            <Edit className="h-4 w-4" />
          </button>
          <button
            onClick={onDelete}
            className="rounded-lg p-2 text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400"
            title="Delete rule"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

// Day Restriction Card Component
function DayRestrictionCard({
  rule,
  summary,
  onEdit,
  onDelete,
  onToggleActive,
}: {
  rule: DayRestrictionRule;
  summary: string;
  onEdit: () => void;
  onDelete: () => void;
  onToggleActive: () => void;
}) {
  const isArrival = rule.type === 'arrival';

  return (
    <div
      className={`rounded-xl border bg-white dark:bg-gray-800 p-4 shadow-sm transition-all ${
        rule.isActive
          ? 'border-gray-200 dark:border-gray-700'
          : 'border-gray-200 dark:border-gray-700 opacity-60'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          {/* Icon */}
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-xl ${
              isArrival
                ? 'bg-green-100 dark:bg-green-900/50'
                : 'bg-red-100 dark:bg-red-900/50'
            }`}
          >
            {isArrival ? (
              <LogIn className={`h-6 w-6 text-green-600 dark:text-green-400`} />
            ) : (
              <LogOut className={`h-6 w-6 text-red-600 dark:text-red-400`} />
            )}
          </div>

          {/* Details */}
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-gray-900 dark:text-white">{rule.name}</h3>
              {!rule.isActive && (
                <span className="rounded-full bg-gray-100 dark:bg-gray-700 px-2 py-0.5 text-xs text-gray-500 dark:text-gray-400">
                  Inactive
                </span>
              )}
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {isArrival ? 'Check-in' : 'Check-out'} allowed on: {rule.allowedDays.map(d => getShortDayName(d)).join(', ')}
            </p>
            <div className="mt-1 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
              <CalendarRange className="h-3.5 w-3.5" />
              <span>{summary}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleActive}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              rule.isActive ? 'bg-purple-600' : 'bg-gray-300 dark:bg-gray-600'
            }`}
            title={rule.isActive ? 'Disable rule' : 'Enable rule'}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                rule.isActive ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
          <button
            onClick={onEdit}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-600 dark:hover:text-gray-300"
            title="Edit rule"
          >
            <Edit className="h-4 w-4" />
          </button>
          <button
            onClick={onDelete}
            className="rounded-lg p-2 text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400"
            title="Delete rule"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
