'use client';

import { useState, useEffect } from 'react';
import { useCurrentOrganization } from '@/lib/hooks/useCurrentOrganization';
import {
  FileText,
  Settings,
  ClipboardCheck,
  Printer,
  PenLine,
  CheckCircle2,
  Clock,
  Archive,
  Calendar,
  Search,
  Filter,
  ChevronRight,
  X,
  Shield,
  Save,
  RefreshCw,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  getRegistrationCardSettings,
  saveRegistrationCardSettings,
  getRegistrationCards,
  getRegistrationCardStats,
  completeRegistrationCard,
  archiveOldCards,
  generatePrintableCard,
  type RegistrationCardSettings,
  type RegistrationCard,
} from '@/lib/data/registration-card-store';

type Tab = 'cards' | 'settings' | 'archive';
type CardFilter = 'all' | 'pending' | 'completed';

const ID_TYPE_LABELS: Record<string, string> = {
  passport: 'Passport',
  drivers_license: "Driver's License",
  national_id: 'National ID Card',
  military_id: 'Military ID',
  other: 'Other',
};

export default function CompliancePage() {
  const org = useCurrentOrganization();
  const organizationSlug = org.slug;

  const [activeTab, setActiveTab] = useState<Tab>('cards');
  const [settings, setSettings] = useState<RegistrationCardSettings | null>(null);
  const [cards, setCards] = useState<RegistrationCard[]>([]);
  const [stats, setStats] = useState<ReturnType<typeof getRegistrationCardStats> | null>(null);
  const [cardFilter, setCardFilter] = useState<CardFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [showCardModal, setShowCardModal] = useState(false);
  const [selectedCard, setSelectedCard] = useState<RegistrationCard | null>(null);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Load data
  useEffect(() => {
    const loadedSettings = getRegistrationCardSettings(organizationSlug);
    setSettings(loadedSettings);
    loadCards();
  }, [organizationSlug]);

  const loadCards = () => {
    const allCards = getRegistrationCards(organizationSlug);
    setCards(allCards);
    setStats(getRegistrationCardStats(organizationSlug));
  };

  // Filter cards
  const filteredCards = cards.filter(card => {
    // Tab filter
    if (activeTab === 'archive' && card.status !== 'archived') return false;
    if (activeTab === 'cards' && card.status === 'archived') return false;

    // Status filter
    if (cardFilter === 'pending' && card.status !== 'pending') return false;
    if (cardFilter === 'completed' && card.status !== 'completed') return false;

    // Search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        card.guestName.toLowerCase().includes(query) ||
        card.confirmationNumber.toLowerCase().includes(query) ||
        card.guestEmail.toLowerCase().includes(query)
      );
    }

    return true;
  });

  // Save settings
  const handleSaveSettings = () => {
    if (!settings) return;
    setIsSaving(true);

    setTimeout(() => {
      saveRegistrationCardSettings(settings);
      setIsSaving(false);
      toast.success('Settings saved successfully');
    }, 500);
  };

  // Toggle required field
  const toggleRequiredField = (field: keyof RegistrationCardSettings['requiredFields']) => {
    if (!settings) return;
    setSettings({
      ...settings,
      requiredFields: {
        ...settings.requiredFields,
        [field]: !settings.requiredFields[field],
      },
    });
  };

  // Toggle accepted ID type
  const toggleIdType = (idType: string) => {
    if (!settings) return;
    const types = settings.acceptedIdTypes as string[];
    const newTypes = types.includes(idType)
      ? types.filter(t => t !== idType)
      : [...types, idType];
    setSettings({
      ...settings,
      acceptedIdTypes: newTypes as RegistrationCardSettings['acceptedIdTypes'],
    });
  };

  // Archive old cards
  const handleArchiveOld = () => {
    if (!settings) return;
    const count = archiveOldCards(organizationSlug, settings.retentionDays);
    loadCards();
    toast.success(`Archived ${count} old registration cards`);
  };

  // Print card
  const handlePrintCard = (card: RegistrationCard) => {
    const printContent = generatePrintableCard(card);
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Registration Card - ${card.confirmationNumber}</title>
            <style>
              body { font-family: monospace; padding: 20px; white-space: pre-wrap; }
            </style>
          </head>
          <body>${printContent}</body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  // Batch print
  const handleBatchPrint = () => {
    const completedCards = cards.filter(c => c.status === 'completed');
    const printContent = completedCards.map(card => generatePrintableCard(card)).join('\n\n==========\n\n');

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Registration Cards Batch Print</title>
            <style>
              body { font-family: monospace; padding: 20px; white-space: pre-wrap; }
            </style>
          </head>
          <body>${printContent}</body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  // Simulate signature completion
  const handleCompleteSignature = () => {
    if (!selectedCard) return;

    const dummySignature = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    completeRegistrationCard(selectedCard.id, dummySignature, '192.168.1.1');
    loadCards();
    setShowSignatureModal(false);
    setSelectedCard(null);
    toast.success('Registration card completed with signature');
  };

  if (!settings) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Compliance</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Guest registration cards and compliance documentation
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleBatchPrint}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            <Printer className="w-4 h-4" />
            Batch Print
          </button>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Cards</p>
                <p className="text-xl font-semibold dark:text-white">{stats.total}</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Pending Today</p>
                <p className="text-xl font-semibold dark:text-white">{stats.pendingToday}</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Completed Today</p>
                <p className="text-xl font-semibold dark:text-white">{stats.completedToday}</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <PenLine className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">With Signature</p>
                <p className="text-xl font-semibold dark:text-white">{stats.completionRate}%</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex gap-6">
          {[
            { id: 'cards', label: 'Registration Cards', icon: ClipboardCheck },
            { id: 'settings', label: 'Configuration', icon: Settings },
            { id: 'archive', label: 'Archive', icon: Archive },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              className={`flex items-center gap-2 px-1 py-3 border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Registration Cards Tab */}
      {activeTab === 'cards' && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap gap-4">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by guest name, confirmation number..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <select
                value={cardFilter}
                onChange={(e) => setCardFilter(e.target.value as CardFilter)}
                className="border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          {/* Cards List */}
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
              <h3 className="font-semibold text-gray-900 dark:text-white">
                Registration Cards
                <span className="text-gray-500 dark:text-gray-400 font-normal ml-2">
                  ({filteredCards.length})
                </span>
              </h3>
            </div>

            {filteredCards.length === 0 ? (
              <div className="p-12 text-center">
                <ClipboardCheck className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                <p className="text-gray-500 dark:text-gray-400">No registration cards found</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredCards.map(card => (
                  <div
                    key={card.id}
                    className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer"
                    onClick={() => {
                      setSelectedCard(card);
                      setShowCardModal(true);
                    }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div className={`p-2 rounded-lg ${
                          card.status === 'completed'
                            ? 'bg-green-100 dark:bg-green-900/30'
                            : 'bg-amber-100 dark:bg-amber-900/30'
                        }`}>
                          {card.status === 'completed' ? (
                            <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
                          ) : (
                            <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                          )}
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium text-gray-900 dark:text-white">
                              {card.guestName}
                            </h4>
                            <span className={`text-xs px-2 py-0.5 rounded-full ${
                              card.status === 'completed'
                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                            }`}>
                              {card.status}
                            </span>
                          </div>

                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {card.confirmationNumber} • {card.resourceName}
                          </p>

                          <div className="flex items-center gap-4 mt-1 text-sm text-gray-500 dark:text-gray-400">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {card.checkInDate}
                            </span>
                            {card.signedAt && (
                              <span className="flex items-center gap-1 text-green-600 dark:text-green-400">
                                <PenLine className="w-4 h-4" />
                                Signed
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {card.status === 'pending' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedCard(card);
                              setShowSignatureModal(true);
                            }}
                            className="p-2 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg"
                            title="Complete Registration"
                          >
                            <PenLine className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePrintCard(card);
                          }}
                          className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                          title="Print Card"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && (
        <div className="space-y-6">
          {/* General Settings */}
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">General Settings</h3>

            <div className="space-y-4">
              <label className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Enable Registration Cards
                  </span>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Require guests to complete registration during check-in
                  </p>
                </div>
                <button
                  onClick={() => setSettings({ ...settings, enabled: !settings.enabled })}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.enabled ? 'bg-emerald-600' : 'bg-gray-200 dark:bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.enabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </label>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Jurisdiction Name
                  </label>
                  <input
                    type="text"
                    value={settings.jurisdictionName}
                    onChange={(e) => setSettings({ ...settings, jurisdictionName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Retention Period (days)
                  </label>
                  <input
                    type="number"
                    value={settings.retentionDays}
                    onChange={(e) => setSettings({ ...settings, retentionDays: parseInt(e.target.value) || 365 })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <label className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Require Digital Signature
                  </span>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Guests must sign digitally to complete registration
                  </p>
                </div>
                <button
                  onClick={() => setSettings({ ...settings, requireDigitalSignature: !settings.requireDigitalSignature })}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.requireDigitalSignature ? 'bg-emerald-600' : 'bg-gray-200 dark:bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.requireDigitalSignature ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </label>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Compliance Notes
                </label>
                <textarea
                  value={settings.complianceNotes}
                  onChange={(e) => setSettings({ ...settings, complianceNotes: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500"
                  placeholder="Enter any compliance notes or regulatory requirements..."
                />
              </div>
            </div>
          </div>

          {/* Required Fields */}
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Required Fields</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Select which fields are required on the registration card
            </p>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {Object.entries(settings.requiredFields).map(([field, required]) => (
                <label
                  key={field}
                  className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-colors ${
                    required
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                      : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={required}
                    onChange={() => toggleRequiredField(field as keyof RegistrationCardSettings['requiredFields'])}
                    className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">
                    {field.replace(/([A-Z])/g, ' $1').trim()}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Accepted ID Types */}
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Accepted ID Types</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Select which identification types are accepted
            </p>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {Object.entries(ID_TYPE_LABELS).map(([id, label]) => (
                <label
                  key={id}
                  className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-colors ${
                    (settings.acceptedIdTypes as string[]).includes(id)
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                      : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={(settings.acceptedIdTypes as string[]).includes(id)}
                    onChange={() => toggleIdType(id)}
                    className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">{label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end">
            <button
              onClick={handleSaveSettings}
              disabled={isSaving}
              className="flex items-center gap-2 px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50"
            >
              {isSaving ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              Save Settings
            </button>
          </div>
        </div>
      )}

      {/* Archive Tab */}
      {activeTab === 'archive' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Archived Registration Cards</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Cards retained for {settings.retentionDays} days per regulation
                </p>
              </div>

              <button
                onClick={handleArchiveOld}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                <Archive className="w-4 h-4" />
                Archive Old Cards
              </button>
            </div>

            {filteredCards.length === 0 ? (
              <div className="p-12 text-center">
                <Archive className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                <p className="text-gray-500 dark:text-gray-400">No archived cards</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredCards.map(card => (
                  <div key={card.id} className="py-3 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{card.guestName}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {card.confirmationNumber} • {card.checkInDate} - {card.checkOutDate}
                      </p>
                    </div>
                    <button
                      onClick={() => handlePrintCard(card)}
                      className="p-2 text-gray-400 hover:text-gray-600"
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Card Detail Modal */}
      {showCardModal && selectedCard && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between sticky top-0 bg-white dark:bg-gray-800">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Registration Card - {selectedCard.confirmationNumber}
              </h3>
              <button
                onClick={() => {
                  setShowCardModal(false);
                  setSelectedCard(null);
                }}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Status */}
              <div className="flex items-center justify-between">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${
                  selectedCard.status === 'completed'
                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                    : selectedCard.status === 'archived'
                    ? 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                    : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                }`}>
                  {selectedCard.status === 'completed' ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : selectedCard.status === 'archived' ? (
                    <Archive className="w-4 h-4" />
                  ) : (
                    <Clock className="w-4 h-4" />
                  )}
                  {selectedCard.status.charAt(0).toUpperCase() + selectedCard.status.slice(1)}
                </span>

                <div className="flex gap-2">
                  {selectedCard.status === 'pending' && (
                    <button
                      onClick={() => {
                        setShowCardModal(false);
                        setShowSignatureModal(true);
                      }}
                      className="flex items-center gap-2 px-3 py-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                    >
                      <PenLine className="w-4 h-4" />
                      Complete
                    </button>
                  )}
                  <button
                    onClick={() => handlePrintCard(selectedCard)}
                    className="flex items-center gap-2 px-3 py-1.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    <Printer className="w-4 h-4" />
                    Print
                  </button>
                </div>
              </div>

              {/* Booking Info */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Resource</p>
                  <p className="font-medium text-gray-900 dark:text-white">{selectedCard.resourceName}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Stay Dates</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {selectedCard.checkInDate} - {selectedCard.checkOutDate}
                  </p>
                </div>
              </div>

              {/* Guest Information */}
              <div>
                <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                  Guest Information
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Full Name</p>
                    <p className="text-gray-900 dark:text-white">{selectedCard.fullName || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Email</p>
                    <p className="text-gray-900 dark:text-white">{selectedCard.email || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Phone</p>
                    <p className="text-gray-900 dark:text-white">{selectedCard.phone || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Address</p>
                    <p className="text-gray-900 dark:text-white">{selectedCard.address || '-'}</p>
                  </div>
                </div>
              </div>

              {/* Identification */}
              <div>
                <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                  Identification
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">ID Type</p>
                    <p className="text-gray-900 dark:text-white">
                      {ID_TYPE_LABELS[selectedCard.idType] || selectedCard.idType || '-'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">ID Number</p>
                    <p className="text-gray-900 dark:text-white">{selectedCard.idNumber || '-'}</p>
                  </div>
                  {selectedCard.dateOfBirth && (
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Date of Birth</p>
                      <p className="text-gray-900 dark:text-white">{selectedCard.dateOfBirth}</p>
                    </div>
                  )}
                  {selectedCard.nationality && (
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Nationality</p>
                      <p className="text-gray-900 dark:text-white">{selectedCard.nationality}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Signature */}
              {selectedCard.signatureData && (
                <div>
                  <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                    Digital Signature
                  </h4>
                  <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="h-20 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded flex items-center justify-center">
                      <span className="text-sm text-gray-500 dark:text-gray-400 italic">
                        [Signature Captured]
                      </span>
                    </div>
                    {selectedCard.signedAt && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                        Signed: {new Date(selectedCard.signedAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Signature Modal */}
      {showSignatureModal && selectedCard && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <PenLine className="w-5 h-5" />
                Digital Signature
              </h3>
              <button
                onClick={() => {
                  setShowSignatureModal(false);
                  setSelectedCard(null);
                }}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <strong>{selectedCard.guestName}</strong> - {selectedCard.confirmationNumber}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {selectedCard.resourceName} • {selectedCard.checkInDate}
                </p>
              </div>

              {/* Signature Pad Placeholder */}
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg h-40 flex items-center justify-center">
                <div className="text-center">
                  <PenLine className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Sign here with finger or stylus
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <Shield className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  By signing, the guest confirms the information provided is accurate and agrees to the property rules.
                </p>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowSignatureModal(false);
                  setSelectedCard(null);
                }}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleCompleteSignature}
                className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
              >
                Complete Registration
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
