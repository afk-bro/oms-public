'use client';

import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Settings2,
  ArrowUpRight,
  BarChart3,
  Check,
  X,
  Edit,
  Plus,
  Trash2,
  RefreshCw,
  Bell,
  Gift,
  DollarSign,
  Percent,
  Calendar,
  Crown,
  ChevronRight,
  TrendingUp,
  CheckCircle,
  XCircle,
  Clock,
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  getUpgradeSettings,
  updateUpgradeSettings,
  getUpgradeRules,
  createUpgradeRule,
  deleteUpgradeRule,
  getUpgradeOffers,
  offerUpgrade,
  getUpgradeReport,
  getAvailablePremiumResources,
  getResourceTypes,
  type UpgradeSettings,
  type UpgradeRule,
  type UpgradeOffer,
  type UpgradeReport,
} from '@/lib/data/upgrade-rules-store';
import { useCurrentOrganization } from '@/lib/hooks/useCurrentOrganization';

type TabType = 'rules' | 'offers' | 'report';

export default function UpgradeRulesPage() {
  const currentOrg = useCurrentOrganization();
  const organizationId = currentOrg?.slug || 'demo-campground';

  const [activeTab, setActiveTab] = useState<TabType>('rules');
  const [isLoading, setIsLoading] = useState(true);

  // Settings state
  const [settings, setSettings] = useState<UpgradeSettings | null>(null);

  // Rules state
  const [rules, setRules] = useState<UpgradeRule[]>([]);
  const [, setEditingRule] = useState<UpgradeRule | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Offers state
  const [pendingOffers, setPendingOffers] = useState<UpgradeOffer[]>([]);
  const [allOffers, setAllOffers] = useState<UpgradeOffer[]>([]);

  // Report state
  const [report, setReport] = useState<UpgradeReport | null>(null);

  // Resource types for dropdowns
  const resourceTypes = getResourceTypes();

  // New rule form state
  const [newRule, setNewRule] = useState<Partial<UpgradeRule>>({
    name: '',
    fromResourceTypeId: '',
    fromResourceTypeName: '',
    toResourceTypeId: '',
    toResourceTypeName: '',
    upgradeType: 'paid',
    fixedPrice: 0,
    percentOfDifference: 50,
    priority: 1,
    isActive: true,
    conditions: {
      minNights: null,
      maxNights: null,
      daysBefore: null,
      loyaltyTierRequired: null,
      onlyIfPremiumEmpty: true,
    },
  });

  useEffect(() => {
    loadData();
  }, [organizationId]);

  const loadData = () => {
    setIsLoading(true);
    try {
      const settingsData = getUpgradeSettings(organizationId);
      const rulesData = getUpgradeRules(organizationId);
      const pendingData = getUpgradeOffers(organizationId, 'pending');
      const allData = getUpgradeOffers(organizationId);
      const reportData = getUpgradeReport(organizationId);

      setSettings(settingsData);
      setRules(rulesData);
      setPendingOffers(pendingData);
      setAllOffers(allData);
      setReport(reportData);
    } catch (error) {
      toast.error('Failed to load upgrade settings');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleEnabled = () => {
    if (!settings) return;
    const updated = updateUpgradeSettings(organizationId, {
      isEnabled: !settings.isEnabled,
    });
    setSettings(updated);
    toast.success(updated.isEnabled ? 'Upgrade system enabled' : 'Upgrade system disabled');
  };

  const handleToggleAutoOffer = () => {
    if (!settings) return;
    const updated = updateUpgradeSettings(organizationId, {
      autoOfferAtCheckIn: !settings.autoOfferAtCheckIn,
    });
    setSettings(updated);
    toast.success(updated.autoOfferAtCheckIn ? 'Auto-offer enabled' : 'Auto-offer disabled');
  };

  const handleCreateRule = () => {
    if (!newRule.name || !newRule.fromResourceTypeId || !newRule.toResourceTypeId) {
      toast.error('Please fill in all required fields');
      return;
    }

    const fromType = resourceTypes.find(rt => rt.id === newRule.fromResourceTypeId);
    const toType = resourceTypes.find(rt => rt.id === newRule.toResourceTypeId);

    const created = createUpgradeRule({
      organizationId,
      name: newRule.name,
      fromResourceTypeId: newRule.fromResourceTypeId,
      fromResourceTypeName: fromType?.name || '',
      toResourceTypeId: newRule.toResourceTypeId,
      toResourceTypeName: toType?.name || '',
      upgradeType: newRule.upgradeType || 'paid',
      fixedPrice: newRule.upgradeType === 'paid' ? newRule.fixedPrice || 0 : null,
      percentOfDifference: newRule.upgradeType === 'dynamic' ? newRule.percentOfDifference || 50 : null,
      priority: newRule.priority || 1,
      isActive: newRule.isActive ?? true,
      conditions: newRule.conditions || {
        minNights: null,
        maxNights: null,
        daysBefore: null,
        loyaltyTierRequired: null,
        onlyIfPremiumEmpty: true,
      },
    });

    setRules([...rules, created]);
    setShowCreateModal(false);
    setNewRule({
      name: '',
      fromResourceTypeId: '',
      fromResourceTypeName: '',
      toResourceTypeId: '',
      toResourceTypeName: '',
      upgradeType: 'paid',
      fixedPrice: 0,
      percentOfDifference: 50,
      priority: 1,
      isActive: true,
      conditions: {
        minNights: null,
        maxNights: null,
        daysBefore: null,
        loyaltyTierRequired: null,
        onlyIfPremiumEmpty: true,
      },
    });
    toast.success('Upgrade rule created');
  };

  const handleDeleteRule = (ruleId: string) => {
    if (confirm('Are you sure you want to delete this rule?')) {
      deleteUpgradeRule(organizationId, ruleId);
      setRules(rules.filter(r => r.id !== ruleId));
      toast.success('Rule deleted');
    }
  };

  const handleOfferUpgrade = (offerId: string) => {
    const offer = pendingOffers.find(o => o.id === offerId);
    if (!offer) return;

    const resources = getAvailablePremiumResources(
      organizationId,
      offer.toResourceTypeId,
      offer.checkInDate,
      offer.checkOutDate
    );

    if (resources.length > 0) {
      const updated = offerUpgrade(
        organizationId,
        offerId,
        'admin@example.com',
        resources[0]?.id ?? '',
        resources[0]?.name ?? ''
      );
      if (updated) {
        loadData();
        toast.success('Upgrade offered to guest');
      }
    }
  };

  const getUpgradeTypeBadge = (type: UpgradeRule['upgradeType']) => {
    const badges = {
      complimentary: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
      paid: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
      dynamic: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
    };
    const labels = {
      complimentary: 'Complimentary',
      paid: 'Fixed Price',
      dynamic: 'Dynamic',
    };
    return (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${badges[type]}`}>
        {labels[type]}
      </span>
    );
  };

  const getOfferStatusBadge = (status: UpgradeOffer['status']) => {
    const badges = {
      pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
      offered: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
      accepted: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
      declined: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
      expired: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300',
    };
    return (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${badges[status]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 dark:bg-gray-800 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link
              href="/admin/settings"
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <ArrowLeft className="h-5 w-5 text-gray-600 dark:text-gray-400" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Upgrade Rules
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Configure automatic upgrades and upsell opportunities
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200 dark:bg-gray-800 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-6">
            <button
              onClick={() => setActiveTab('rules')}
              className={`py-3 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'rules'
                  ? 'border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <Settings2 className="h-4 w-4" />
                Upgrade Rules
              </div>
            </button>
            <button
              onClick={() => setActiveTab('offers')}
              className={`py-3 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'offers'
                  ? 'border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <ArrowUpRight className="h-4 w-4" />
                Upgrade Offers
                {pendingOffers.length > 0 && (
                  <span className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 px-2 py-0.5 rounded-full text-xs">
                    {pendingOffers.length}
                  </span>
                )}
              </div>
            </button>
            <button
              onClick={() => setActiveTab('report')}
              className={`py-3 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'report'
                  ? 'border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Report
              </div>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Rules Tab */}
        {activeTab === 'rules' && settings && (
          <div className="space-y-6">
            {/* Global Settings */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 dark:bg-gray-800 dark:border-gray-700">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-lg ${settings.isEnabled ? 'bg-emerald-100 dark:bg-emerald-900/30' : 'bg-gray-100 dark:bg-gray-700'}`}>
                    <ArrowUpRight className={`h-6 w-6 ${settings.isEnabled ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-400'}`} />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                      Upgrade System
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {settings.isEnabled
                        ? 'Upgrades are enabled. Guests can be offered better resources.'
                        : 'Upgrades are disabled.'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleToggleEnabled}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.isEnabled ? 'bg-emerald-600' : 'bg-gray-200 dark:bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.isEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Bell className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white text-sm">Auto-offer at Check-in</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Automatically present upgrades during check-in</p>
                    </div>
                  </div>
                  <button
                    onClick={handleToggleAutoOffer}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                      settings.autoOfferAtCheckIn ? 'bg-emerald-600' : 'bg-gray-200 dark:bg-gray-600'
                    }`}
                  >
                    <span
                      className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                        settings.autoOfferAtCheckIn ? 'translate-x-5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </label>

                <label className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Gift className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white text-sm">Notify Guest</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Send email when upgrade is available</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const updated = updateUpgradeSettings(organizationId, {
                        notifyGuestOfAvailability: !settings.notifyGuestOfAvailability,
                      });
                      setSettings(updated);
                    }}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                      settings.notifyGuestOfAvailability ? 'bg-emerald-600' : 'bg-gray-200 dark:bg-gray-600'
                    }`}
                  >
                    <span
                      className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                        settings.notifyGuestOfAvailability ? 'translate-x-5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </label>
              </div>
            </div>

            {/* Upgrade Rules List */}
            <div className="bg-white rounded-xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Upgrade Paths
                  </h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Define which resource types can be upgraded and pricing
                  </p>
                </div>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm font-medium"
                >
                  <Plus className="h-4 w-4" />
                  Add Rule
                </button>
              </div>

              {rules.length === 0 ? (
                <div className="p-12 text-center">
                  <ArrowUpRight className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    No Upgrade Rules
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 mb-4">
                    Create your first upgrade rule to start offering upgrades
                  </p>
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm"
                  >
                    Create Rule
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                  {rules.map((rule) => (
                    <div key={rule.id} className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className={`p-2 rounded-lg ${rule.isActive ? 'bg-emerald-100 dark:bg-emerald-900/30' : 'bg-gray-100 dark:bg-gray-700'}`}>
                            <ArrowUpRight className={`h-5 w-5 ${rule.isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-400'}`} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-medium text-gray-900 dark:text-white">
                                {rule.name}
                              </h3>
                              {getUpgradeTypeBadge(rule.upgradeType)}
                              {!rule.isActive && (
                                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400">
                                  Inactive
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                              {rule.fromResourceTypeName} <ChevronRight className="h-3 w-3 inline" /> {rule.toResourceTypeName}
                            </p>
                            <div className="flex items-center gap-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
                              {rule.upgradeType === 'paid' && rule.fixedPrice && (
                                <span className="flex items-center gap-1">
                                  <DollarSign className="h-3 w-3" />
                                  ${rule.fixedPrice} upgrade fee
                                </span>
                              )}
                              {rule.upgradeType === 'dynamic' && rule.percentOfDifference && (
                                <span className="flex items-center gap-1">
                                  <Percent className="h-3 w-3" />
                                  {rule.percentOfDifference}% of price difference
                                </span>
                              )}
                              {rule.upgradeType === 'complimentary' && (
                                <span className="flex items-center gap-1">
                                  <Gift className="h-3 w-3" />
                                  Free upgrade
                                </span>
                              )}
                              {rule.conditions.loyaltyTierRequired && (
                                <span className="flex items-center gap-1">
                                  <Crown className="h-3 w-3" />
                                  {rule.conditions.loyaltyTierRequired} tier required
                                </span>
                              )}
                              {rule.conditions.onlyIfPremiumEmpty && (
                                <span className="flex items-center gap-1">
                                  <Calendar className="h-3 w-3" />
                                  Only if available
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setEditingRule(rule)}
                            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                          >
                            <Edit className="h-4 w-4 text-gray-400" />
                          </button>
                          <button
                            onClick={() => handleDeleteRule(rule.id)}
                            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                          >
                            <Trash2 className="h-4 w-4 text-red-400" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Offers Tab */}
        {activeTab === 'offers' && (
          <div className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl border border-gray-200 p-4 dark:bg-gray-800 dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-100 rounded-lg dark:bg-amber-900/30">
                    <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {pendingOffers.length}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Pending</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-4 dark:bg-gray-800 dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg dark:bg-green-900/30">
                    <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {allOffers.filter(o => o.status === 'accepted').length}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Accepted</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-4 dark:bg-gray-800 dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-100 rounded-lg dark:bg-red-900/30">
                    <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {allOffers.filter(o => o.status === 'declined').length}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Declined</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-4 dark:bg-gray-800 dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg dark:bg-blue-900/30">
                    <TrendingUp className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {allOffers.length}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Total Offers</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Pending Offers */}
            <div className="bg-white rounded-xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Pending Upgrade Opportunities
                </h2>
              </div>
              {pendingOffers.length === 0 ? (
                <div className="p-12 text-center">
                  <Check className="h-12 w-12 text-green-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    All Caught Up!
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400">
                    No pending upgrade opportunities
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                  {pendingOffers.map((offer) => (
                    <div key={offer.id} className="p-6">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-3">
                            <h3 className="font-medium text-gray-900 dark:text-white">
                              {offer.guestName}
                            </h3>
                            {getOfferStatusBadge(offer.status)}
                          </div>
                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            {offer.confirmationNumber} &bull; {offer.guestEmail}
                          </p>
                          <div className="flex items-center gap-2 mt-2 text-sm text-gray-600 dark:text-gray-300">
                            <span>{offer.fromResourceTypeName}</span>
                            <ChevronRight className="h-4 w-4" />
                            <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                              {offer.toResourceTypeName}
                            </span>
                          </div>
                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            {new Date(offer.checkInDate).toLocaleDateString()} - {new Date(offer.checkOutDate).toLocaleDateString()}
                          </p>
                          <p className="text-sm font-medium text-gray-900 dark:text-white mt-2">
                            Upgrade Price: {offer.upgradePrice === 0 ? 'Complimentary' : `$${offer.upgradePrice}`}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleOfferUpgrade(offer.id)}
                            className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm font-medium"
                          >
                            Offer Upgrade
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* All Offers History */}
            <div className="bg-white rounded-xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Upgrade History
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-900/50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Booking
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Guest
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Upgrade Path
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Price
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {allOffers.map((offer) => (
                      <tr key={offer.id} className="hover:bg-gray-50 dark:hover:bg-gray-900/50">
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {offer.confirmationNumber}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {new Date(offer.checkInDate).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900 dark:text-white">
                            {offer.guestName}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {offer.guestEmail}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                          {offer.fromResourceTypeName} → {offer.toResourceTypeName}
                        </td>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                          {offer.upgradePrice === 0 ? 'Free' : `$${offer.upgradePrice}`}
                        </td>
                        <td className="px-6 py-4">{getOfferStatusBadge(offer.status)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Report Tab */}
        {activeTab === 'report' && report && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Upgrade Report
            </h2>

            {/* Report Stats */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="bg-white rounded-xl border border-gray-200 p-4 dark:bg-gray-800 dark:border-gray-700">
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Offered</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                  {report.totalOffered}
                </p>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-4 dark:bg-gray-800 dark:border-gray-700">
                <p className="text-sm text-gray-500 dark:text-gray-400">Accepted</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">
                  {report.totalAccepted}
                </p>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-4 dark:bg-gray-800 dark:border-gray-700">
                <p className="text-sm text-gray-500 dark:text-gray-400">Acceptance Rate</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">
                  {report.acceptanceRate.toFixed(1)}%
                </p>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-4 dark:bg-gray-800 dark:border-gray-700">
                <p className="text-sm text-gray-500 dark:text-gray-400">Revenue</p>
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                  ${report.totalRevenue.toLocaleString()}
                </p>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-4 dark:bg-gray-800 dark:border-gray-700">
                <p className="text-sm text-gray-500 dark:text-gray-400">Complimentary</p>
                <p className="text-2xl font-bold text-purple-600 dark:text-purple-400 mt-1">
                  {report.complimentaryCount}
                </p>
              </div>
            </div>

            {/* By Resource Type */}
            <div className="bg-white rounded-xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Upgrades by Resource Type
                </h3>
              </div>
              {report.byResourceType.length === 0 ? (
                <div className="p-12 text-center">
                  <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">
                    No upgrade data available
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-900/50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                          Upgrade Path
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                          Offered
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                          Accepted
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                          Rate
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                          Revenue
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {report.byResourceType.map((item, index) => (
                        <tr key={index}>
                          <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                            {item.fromType} → {item.toType}
                          </td>
                          <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                            {item.offered}
                          </td>
                          <td className="px-6 py-4 text-green-600 dark:text-green-400">
                            {item.accepted}
                          </td>
                          <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                            {item.offered > 0
                              ? ((item.accepted / item.offered) * 100).toFixed(1)
                              : 0}%
                          </td>
                          <td className="px-6 py-4 text-gray-900 dark:text-white font-medium">
                            ${item.revenue.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Create Rule Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Create Upgrade Rule
                </h3>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg dark:hover:bg-gray-700"
                >
                  <X className="h-5 w-5 text-gray-500" />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Rule Name
                </label>
                <input
                  type="text"
                  value={newRule.name || ''}
                  onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  placeholder="e.g., Tent to Cabin Upgrade"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    From Resource Type
                  </label>
                  <select
                    value={newRule.fromResourceTypeId || ''}
                    onChange={(e) => setNewRule({ ...newRule, fromResourceTypeId: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  >
                    <option value="">Select...</option>
                    {resourceTypes.map((rt) => (
                      <option key={rt.id} value={rt.id}>
                        {rt.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    To Resource Type
                  </label>
                  <select
                    value={newRule.toResourceTypeId || ''}
                    onChange={(e) => setNewRule({ ...newRule, toResourceTypeId: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  >
                    <option value="">Select...</option>
                    {resourceTypes
                      .filter((rt) => rt.id !== newRule.fromResourceTypeId)
                      .map((rt) => (
                        <option key={rt.id} value={rt.id}>
                          {rt.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Upgrade Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['complimentary', 'paid', 'dynamic'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setNewRule({ ...newRule, upgradeType: type })}
                      className={`px-3 py-2 text-sm rounded-lg border ${
                        newRule.upgradeType === type
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-700 dark:bg-emerald-900/30 dark:border-emerald-500 dark:text-emerald-300'
                          : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
                      }`}
                    >
                      {type === 'complimentary' && <Gift className="h-4 w-4 inline mr-1" />}
                      {type === 'paid' && <DollarSign className="h-4 w-4 inline mr-1" />}
                      {type === 'dynamic' && <Percent className="h-4 w-4 inline mr-1" />}
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {newRule.upgradeType === 'paid' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Fixed Upgrade Price ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={newRule.fixedPrice || 0}
                    onChange={(e) => setNewRule({ ...newRule, fixedPrice: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
              )}

              {newRule.upgradeType === 'dynamic' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Percent of Price Difference (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={newRule.percentOfDifference || 50}
                    onChange={(e) => setNewRule({ ...newRule, percentOfDifference: parseInt(e.target.value) || 50 })}
                    className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Conditions
                </label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={newRule.conditions?.onlyIfPremiumEmpty ?? true}
                      onChange={(e) => setNewRule({
                        ...newRule,
                        conditions: { ...newRule.conditions!, onlyIfPremiumEmpty: e.target.checked }
                      })}
                      className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      Only if premium resource would otherwise be empty
                    </span>
                  </label>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateRule}
                  className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                >
                  Create Rule
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
