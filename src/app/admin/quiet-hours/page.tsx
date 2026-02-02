'use client';

import { useState, useEffect } from 'react';
import {
  Moon,
  AlertTriangle,
  Clock,
  Users,
  Search,
  Plus,
  Eye,
  Check,
  BarChart3,
  Settings,
  UserX,
  Volume2,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  QuietHoursViolation,
  QuietHoursSettings,
  ViolationSeverity,
  EscalationStatus,
  getQuietHoursSettings,
  saveQuietHoursSettings,
  getQuietHoursViolations,
  saveQuietHoursViolation,
  markViolationAsReviewed,
  getViolationStats,
  getRepeatOffenders,
  getGuestViolationHistory,
  GuestViolationHistory,
} from '@/lib/data/quiet-hours-store';

type TabType = 'violations' | 'pending' | 'offenders' | 'statistics';

export default function QuietHoursPage() {
  const [activeTab, setActiveTab] = useState<TabType>('violations');
  const [violations, setViolations] = useState<QuietHoursViolation[]>([]);
  const [settings, setSettings] = useState<QuietHoursSettings | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState<ViolationSeverity | 'all'>('all');
  const [showViolationModal, setShowViolationModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedViolation, setSelectedViolation] = useState<QuietHoursViolation | null>(null);
  const [selectedGuestHistory, setSelectedGuestHistory] = useState<GuestViolationHistory | null>(null);
  const [stats, setStats] = useState<ReturnType<typeof getViolationStats> | null>(null);
  const [repeatOffenders, setRepeatOffenders] = useState<GuestViolationHistory[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setViolations(getQuietHoursViolations());
    setSettings(getQuietHoursSettings());
    setStats(getViolationStats());
    setRepeatOffenders(getRepeatOffenders());
  };

  const filteredViolations = violations.filter(v => {
    const matchesSearch =
      v.guestName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.resourceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSeverity = severityFilter === 'all' || v.severity === severityFilter;
    return matchesSearch && matchesSeverity;
  });

  const pendingViolations = violations.filter(v => !v.managerReviewed);

  const getSeverityColor = (severity: ViolationSeverity) => {
    switch (severity) {
      case 'warning': return 'bg-yellow-100 text-yellow-800';
      case 'minor': return 'bg-blue-100 text-blue-800';
      case 'major': return 'bg-orange-100 text-orange-800';
      case 'critical': return 'bg-red-100 text-red-800';
    }
  };

  const getEscalationColor = (status: EscalationStatus) => {
    switch (status) {
      case 'none': return 'bg-gray-100 text-gray-800';
      case 'manager_review': return 'bg-yellow-100 text-yellow-800';
      case 'final_warning': return 'bg-orange-100 text-orange-800';
      case 'blacklist_candidate': return 'bg-red-100 text-red-800';
    }
  };

  const getEscalationLabel = (status: EscalationStatus) => {
    switch (status) {
      case 'none': return 'None';
      case 'manager_review': return 'Manager Review';
      case 'final_warning': return 'Final Warning';
      case 'blacklist_candidate': return 'Blacklist Candidate';
    }
  };

  const tabs = [
    { id: 'violations' as TabType, label: 'All Violations', icon: Volume2, count: violations.length },
    { id: 'pending' as TabType, label: 'Pending Review', icon: Clock, count: pendingViolations.length },
    { id: 'offenders' as TabType, label: 'Repeat Offenders', icon: UserX, count: repeatOffenders.length },
    { id: 'statistics' as TabType, label: 'Statistics', icon: BarChart3 },
  ];

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Moon className="w-7 h-7 text-primary" />
            Quiet Hours Violations
          </h1>
          <p className="text-gray-600 mt-1">Track and manage noise complaints and guest violations</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowSettingsModal(true)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <Settings className="w-4 h-4" />
            Settings
          </button>
          <button
            onClick={() => {
              setSelectedViolation(null);
              setShowViolationModal(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
          >
            <Plus className="w-4 h-4" />
            Log Violation
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Volume2 className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.totalViolations}</p>
                <p className="text-sm text-gray-600">Total Violations</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Clock className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.pendingReview}</p>
                <p className="text-sm text-gray-600">Pending Review</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.thisWeek}</p>
                <p className="text-sm text-gray-600">This Week</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <UserX className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.repeatOffenderCount}</p>
                <p className="text-sm text-gray-600">Repeat Offenders</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b mb-6">
        <div className="flex gap-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
              {tab.count !== undefined && (
                <span className={`px-2 py-0.5 text-xs rounded-full ${
                  activeTab === tab.id ? 'bg-primary/10 text-primary' : 'bg-gray-100 text-gray-600'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* All Violations Tab */}
      {activeTab === 'violations' && (
        <div>
          {/* Filters */}
          <div className="flex gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by guest, location, or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg"
              />
            </div>
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as ViolationSeverity | 'all')}
              className="px-4 py-2 border rounded-lg"
            >
              <option value="all">All Severities</option>
              <option value="warning">Warning</option>
              <option value="minor">Minor</option>
              <option value="major">Major</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          {/* Violations Table */}
          <div className="bg-white rounded-lg border overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date/Time</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Guest</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Severity</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredViolations.map((violation) => (
                  <tr key={violation.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{violation.violationDate}</div>
                      <div className="text-sm text-gray-500">{violation.violationTime}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => {
                          const history = getGuestViolationHistory(violation.guestId);
                          if (history) {
                            setSelectedGuestHistory(history);
                            setShowHistoryModal(true);
                          }
                        }}
                        className="text-left hover:text-primary"
                      >
                        <div className="text-sm font-medium text-gray-900">{violation.guestName}</div>
                        <div className="text-sm text-gray-500">{violation.guestEmail}</div>
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{violation.resourceName}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 max-w-xs truncate">{violation.description}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSeverityColor(violation.severity)}`}>
                        {violation.severity.charAt(0).toUpperCase() + violation.severity.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col gap-1">
                        {violation.managerReviewed ? (
                          <span className="flex items-center gap-1 text-xs text-green-600">
                            <Check className="w-3 h-3" /> Reviewed
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-xs text-yellow-600">
                            <Clock className="w-3 h-3" /> Pending
                          </span>
                        )}
                        {violation.escalationStatus !== 'none' && (
                          <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getEscalationColor(violation.escalationStatus)}`}>
                            {getEscalationLabel(violation.escalationStatus)}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setSelectedViolation(violation);
                            setShowViolationModal(true);
                          }}
                          className="p-1 text-gray-400 hover:text-gray-600"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {!violation.managerReviewed && (
                          <button
                            onClick={() => {
                              setSelectedViolation(violation);
                              setShowReviewModal(true);
                            }}
                            className="p-1 text-yellow-500 hover:text-yellow-600"
                            title="Review"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pending Review Tab */}
      {activeTab === 'pending' && (
        <div>
          {pendingViolations.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg border">
              <Check className="w-12 h-12 text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900">All caught up!</h3>
              <p className="text-gray-600">No violations pending manager review</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingViolations.map((violation) => (
                <div key={violation.id} className="bg-white rounded-lg border p-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSeverityColor(violation.severity)}`}>
                          {violation.severity.charAt(0).toUpperCase() + violation.severity.slice(1)}
                        </span>
                        <span className="text-sm text-gray-500">
                          {violation.violationDate} at {violation.violationTime}
                        </span>
                        {violation.escalationStatus !== 'none' && (
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getEscalationColor(violation.escalationStatus)}`}>
                            {getEscalationLabel(violation.escalationStatus)}
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg font-medium text-gray-900">{violation.guestName}</h3>
                      <p className="text-gray-600">{violation.resourceName}</p>
                      <p className="text-gray-800 mt-2">{violation.description}</p>
                      <p className="text-sm text-gray-600 mt-2">
                        <strong>Action Taken:</strong> {violation.actionTaken}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        Reported by: {violation.reportedBy}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedViolation(violation);
                        setShowReviewModal(true);
                      }}
                      className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
                    >
                      Review
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Repeat Offenders Tab */}
      {activeTab === 'offenders' && (
        <div>
          {repeatOffenders.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg border">
              <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900">No Repeat Offenders</h3>
              <p className="text-gray-600">No guests have multiple violations on record</p>
            </div>
          ) : (
            <div className="bg-white rounded-lg border overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Guest</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Violations</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Last Incident</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Escalation Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {repeatOffenders.map((offender) => (
                    <tr key={offender.guestId} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{offender.guestName}</div>
                        <div className="text-sm text-gray-500">{offender.guestEmail}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-lg font-bold text-gray-900">{offender.totalViolations}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{offender.lastViolationDate}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getEscalationColor(offender.escalationStatus)}`}>
                          {getEscalationLabel(offender.escalationStatus)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => {
                            setSelectedGuestHistory(offender);
                            setShowHistoryModal(true);
                          }}
                          className="text-primary hover:text-primary/80"
                        >
                          View History
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Statistics Tab */}
      {activeTab === 'statistics' && stats && (
        <div className="space-y-6">
          {/* Severity Breakdown */}
          <div className="bg-white rounded-lg border p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Violations by Severity</h3>
            <div className="grid grid-cols-4 gap-4">
              {Object.entries(stats.bySeverity).map(([severity, count]) => (
                <div key={severity} className="text-center p-4 bg-gray-50 rounded-lg">
                  <span className={`inline-block px-3 py-1 text-sm font-medium rounded-full mb-2 ${getSeverityColor(severity as ViolationSeverity)}`}>
                    {severity.charAt(0).toUpperCase() + severity.slice(1)}
                  </span>
                  <p className="text-2xl font-bold text-gray-900">{count}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Location Breakdown */}
          <div className="bg-white rounded-lg border p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Violations by Location</h3>
            {stats.byLocation.length === 0 ? (
              <p className="text-gray-500">No data available</p>
            ) : (
              <div className="space-y-3">
                {stats.byLocation.map((loc) => (
                  <div key={loc.location} className="flex items-center gap-4">
                    <div className="w-32 text-sm text-gray-700">{loc.location}</div>
                    <div className="flex-1 bg-gray-200 rounded-full h-4">
                      <div
                        className="bg-primary rounded-full h-4"
                        style={{ width: `${(loc.count / stats.totalViolations) * 100}%` }}
                      />
                    </div>
                    <div className="w-8 text-sm font-medium text-gray-900">{loc.count}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Time Distribution */}
          <div className="bg-white rounded-lg border p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Violations by Hour</h3>
            {stats.byTime.length === 0 ? (
              <p className="text-gray-500">No data available</p>
            ) : (
              <div className="flex items-end gap-2 h-40">
                {Array.from({ length: 24 }).map((_, hour) => {
                  const data = stats.byTime.find(t => t.hour === hour);
                  const count = data?.count || 0;
                  const maxCount = Math.max(...stats.byTime.map(t => t.count));
                  const height = maxCount > 0 ? (count / maxCount) * 100 : 0;
                  const quietStart = parseInt((settings?.quietHoursStart ?? '22:00').split(':')[0] ?? '22');
                  const quietEnd = parseInt((settings?.quietHoursEnd ?? '06:00').split(':')[0] ?? '6');
                  const isQuietHours = settings && (hour >= quietStart || hour < quietEnd);

                  return (
                    <div key={hour} className="flex-1 flex flex-col items-center">
                      <div
                        className={`w-full rounded-t ${isQuietHours ? 'bg-red-400' : 'bg-primary'}`}
                        style={{ height: `${height}%`, minHeight: count > 0 ? '4px' : '0' }}
                        title={`${hour}:00 - ${count} violations`}
                      />
                      <span className="text-xs text-gray-500 mt-1">{hour}</span>
                    </div>
                  );
                })}
              </div>
            )}
            <div className="flex items-center gap-4 mt-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-red-400 rounded" />
                <span className="text-gray-600">Quiet Hours</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-primary rounded" />
                <span className="text-gray-600">Regular Hours</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Violation Modal */}
      {showViolationModal && (
        <ViolationModal
          violation={selectedViolation}
          onClose={() => {
            setShowViolationModal(false);
            setSelectedViolation(null);
          }}
          onSave={(violation) => {
            saveQuietHoursViolation(violation);
            loadData();
            toast.success(selectedViolation ? 'Violation updated' : 'Violation logged');
            setShowViolationModal(false);
            setSelectedViolation(null);
          }}
        />
      )}

      {/* Review Modal */}
      {showReviewModal && selectedViolation && (
        <ReviewModal
          violation={selectedViolation}
          onClose={() => {
            setShowReviewModal(false);
            setSelectedViolation(null);
          }}
          onReview={(notes, escalationStatus) => {
            markViolationAsReviewed(selectedViolation.id, notes, escalationStatus);
            loadData();
            toast.success('Violation reviewed');
            setShowReviewModal(false);
            setSelectedViolation(null);
          }}
        />
      )}

      {/* Settings Modal */}
      {showSettingsModal && settings && (
        <SettingsModal
          settings={settings}
          onClose={() => setShowSettingsModal(false)}
          onSave={(newSettings) => {
            saveQuietHoursSettings(newSettings);
            loadData();
            toast.success('Settings saved');
            setShowSettingsModal(false);
          }}
        />
      )}

      {/* Guest History Modal */}
      {showHistoryModal && selectedGuestHistory && (
        <HistoryModal
          history={selectedGuestHistory}
          onClose={() => {
            setShowHistoryModal(false);
            setSelectedGuestHistory(null);
          }}
        />
      )}
    </div>
  );
}

// Violation Form Modal
function ViolationModal({
  violation,
  onClose,
  onSave,
}: {
  violation: QuietHoursViolation | null;
  onClose: () => void;
  onSave: (violation: QuietHoursViolation) => void;
}) {
  const [formData, setFormData] = useState<Partial<QuietHoursViolation>>(
    violation || {
      organizationSlug: 'demo-campground',
      bookingId: '',
      guestId: '',
      guestName: '',
      guestEmail: '',
      resourceId: '',
      resourceName: '',
      violationDate: new Date().toISOString().split('T')[0],
      violationTime: '',
      description: '',
      severity: 'warning',
      actionTaken: '',
      reportedBy: '',
      guestNotified: true,
      managerReviewed: false,
      escalationStatus: 'none',
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      id: violation?.id || '',
      createdAt: violation?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      reportedAt: violation?.reportedAt || new Date().toISOString(),
    } as QuietHoursViolation);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold">{violation ? 'View Violation' : 'Log Violation'}</h2>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Guest Name *</label>
              <input
                type="text"
                required
                value={formData.guestName || ''}
                onChange={(e) => setFormData({ ...formData, guestName: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Guest Email *</label>
              <input
                type="email"
                required
                value={formData.guestEmail || ''}
                onChange={(e) => setFormData({ ...formData, guestEmail: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Resource/Location *</label>
              <input
                type="text"
                required
                value={formData.resourceName || ''}
                onChange={(e) => setFormData({ ...formData, resourceName: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
                placeholder="e.g., RV Site #5"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Booking ID</label>
              <input
                type="text"
                value={formData.bookingId || ''}
                onChange={(e) => setFormData({ ...formData, bookingId: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
              <input
                type="date"
                required
                value={formData.violationDate || ''}
                onChange={(e) => setFormData({ ...formData, violationDate: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Time *</label>
              <input
                type="time"
                required
                value={formData.violationTime || ''}
                onChange={(e) => setFormData({ ...formData, violationTime: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Severity *</label>
              <select
                required
                value={formData.severity || 'warning'}
                onChange={(e) => setFormData({ ...formData, severity: e.target.value as ViolationSeverity })}
                className="w-full px-3 py-2 border rounded-lg"
              >
                <option value="warning">Warning</option>
                <option value="minor">Minor</option>
                <option value="major">Major</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
            <textarea
              required
              rows={3}
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
              placeholder="Describe what happened..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Action Taken *</label>
            <textarea
              required
              rows={2}
              value={formData.actionTaken || ''}
              onChange={(e) => setFormData({ ...formData, actionTaken: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
              placeholder="What action was taken to address the violation..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Reported By *</label>
            <input
              type="text"
              required
              value={formData.reportedBy || ''}
              onChange={(e) => setFormData({ ...formData, reportedBy: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
              placeholder="Staff name or source of report"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="guestNotified"
              checked={formData.guestNotified || false}
              onChange={(e) => setFormData({ ...formData, guestNotified: e.target.checked })}
              className="rounded"
            />
            <label htmlFor="guestNotified" className="text-sm text-gray-700">Guest has been notified</label>
          </div>

          {violation?.managerNotes && (
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Manager Review Notes</h4>
              <p className="text-gray-600">{violation.managerNotes}</p>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
            >
              {violation ? 'Update' : 'Log Violation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Manager Review Modal
function ReviewModal({
  violation,
  onClose,
  onReview,
}: {
  violation: QuietHoursViolation;
  onClose: () => void;
  onReview: (notes: string, escalationStatus?: EscalationStatus) => void;
}) {
  const [notes, setNotes] = useState('');
  const [escalationStatus, setEscalationStatus] = useState<EscalationStatus>(violation.escalationStatus);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-lg">
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold">Manager Review</h2>
        </div>
        <div className="p-6 space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-medium text-gray-900">{violation.guestName}</span>
              <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                {violation.severity}
              </span>
            </div>
            <p className="text-sm text-gray-600">{violation.description}</p>
            <p className="text-sm text-gray-500 mt-2">
              {violation.violationDate} at {violation.violationTime} - {violation.resourceName}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Escalation Status</label>
            <select
              value={escalationStatus}
              onChange={(e) => setEscalationStatus(e.target.value as EscalationStatus)}
              className="w-full px-3 py-2 border rounded-lg"
            >
              <option value="none">None - No further action</option>
              <option value="manager_review">Manager Review - Monitor closely</option>
              <option value="final_warning">Final Warning - Last chance</option>
              <option value="blacklist_candidate">Blacklist Candidate - Consider banning</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Review Notes *</label>
            <textarea
              required
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg"
              placeholder="Add your review notes and any follow-up actions..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={() => onReview(notes, escalationStatus)}
              disabled={!notes.trim()}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50"
            >
              Complete Review
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Settings Modal
function SettingsModal({
  settings,
  onClose,
  onSave,
}: {
  settings: QuietHoursSettings;
  onClose: () => void;
  onSave: (settings: QuietHoursSettings) => void;
}) {
  const [formData, setFormData] = useState(settings);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-md">
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold">Quiet Hours Settings</h2>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-700">Enable Quiet Hours</label>
            <input
              type="checkbox"
              checked={formData.enabled}
              onChange={(e) => setFormData({ ...formData, enabled: e.target.checked })}
              className="rounded"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
              <input
                type="time"
                value={formData.quietHoursStart}
                onChange={(e) => setFormData({ ...formData, quietHoursStart: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
              <input
                type="time"
                value={formData.quietHoursEnd}
                onChange={(e) => setFormData({ ...formData, quietHoursEnd: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Warning Threshold</label>
              <input
                type="number"
                min={1}
                value={formData.warningThreshold}
                onChange={(e) => setFormData({ ...formData, warningThreshold: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border rounded-lg"
              />
              <p className="text-xs text-gray-500 mt-1">Violations before escalation</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Blacklist Threshold</label>
              <input
                type="number"
                min={1}
                value={formData.blacklistThreshold}
                onChange={(e) => setFormData({ ...formData, blacklistThreshold: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border rounded-lg"
              />
              <p className="text-xs text-gray-500 mt-1">Violations before blacklist</p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="autoNotify"
                checked={formData.autoNotifyGuest}
                onChange={(e) => setFormData({ ...formData, autoNotifyGuest: e.target.checked })}
                className="rounded"
              />
              <label htmlFor="autoNotify" className="text-sm text-gray-700">
                Automatically notify guest when violation logged
              </label>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="autoEscalate"
                checked={formData.autoEscalateToManager}
                onChange={(e) => setFormData({ ...formData, autoEscalateToManager: e.target.checked })}
                className="rounded"
              />
              <label htmlFor="autoEscalate" className="text-sm text-gray-700">
                Auto-escalate to manager after threshold
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={() => onSave(formData)}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
            >
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Guest History Modal
function HistoryModal({
  history,
  onClose,
}: {
  history: GuestViolationHistory;
  onClose: () => void;
}) {
  const getSeverityColor = (severity: ViolationSeverity) => {
    switch (severity) {
      case 'warning': return 'bg-yellow-100 text-yellow-800';
      case 'minor': return 'bg-blue-100 text-blue-800';
      case 'major': return 'bg-orange-100 text-orange-800';
      case 'critical': return 'bg-red-100 text-red-800';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-2xl max-h-[80vh] overflow-hidden">
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold">Guest Violation History</h2>
        </div>
        <div className="p-6 overflow-y-auto max-h-[calc(80vh-140px)]">
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-medium text-gray-900">{history.guestName}</h3>
                <p className="text-gray-600">{history.guestEmail}</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-gray-900">{history.totalViolations}</p>
                <p className="text-sm text-gray-500">Total Violations</p>
              </div>
            </div>
          </div>

          <h4 className="text-sm font-medium text-gray-700 mb-3">Violation Timeline</h4>
          <div className="space-y-4">
            {history.violations.map((v) => (
              <div key={v.id} className="border rounded-lg p-4">
                <div className="flex items-center gap-3 mb-2">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSeverityColor(v.severity)}`}>
                    {v.severity}
                  </span>
                  <span className="text-sm text-gray-500">{v.violationDate} at {v.violationTime}</span>
                  <span className="text-sm text-gray-500">- {v.resourceName}</span>
                </div>
                <p className="text-gray-800">{v.description}</p>
                <p className="text-sm text-gray-600 mt-2"><strong>Action:</strong> {v.actionTaken}</p>
                {v.managerNotes && (
                  <p className="text-sm text-gray-600 mt-1"><strong>Manager Notes:</strong> {v.managerNotes}</p>
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="p-4 border-t">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 border rounded-lg hover:bg-gray-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
