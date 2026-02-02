'use client';

import { useState, useEffect } from 'react';
import {
  AlertTriangle,
  Search,
  Plus,
  Eye,
  Check,
  Wrench,
  BarChart3,
  Settings,
  Ban,
  CheckCircle,
  AlertCircle,
  Zap,
  Droplets,
  Building,
  Thermometer,
  Bug,
  Sparkles,
  Shield,
  Paintbrush,
  MoreHorizontal,
  Calendar,
  UserPlus,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  ConditionIssue,
  ConditionSeverity,
  ConditionStatus,
  IssueCategory,
  ResourceConditionSettings,
  getConditionIssues,
  saveConditionIssue,
  getConditionSettings,
  saveConditionSettings,
  assignIssue,
  resolveIssue,
  deferIssue,
  getConditionStats,
  getCategoryLabel,
} from '@/lib/data/resource-condition-store';

type TabType = 'all' | 'open' | 'in_progress' | 'resolved' | 'statistics';

export default function ResourceConditionsPage() {
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [issues, setIssues] = useState<ConditionIssue[]>([]);
  const [settings, setSettings] = useState<ResourceConditionSettings | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState<ConditionSeverity | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<IssueCategory | 'all'>('all');
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showDeferModal, setShowDeferModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<ConditionIssue | null>(null);
  const [stats, setStats] = useState<ReturnType<typeof getConditionStats> | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setIssues(getConditionIssues());
    setSettings(getConditionSettings());
    setStats(getConditionStats());
  };

  const getFilteredIssues = () => {
    let filtered = issues;

    // Tab filter
    if (activeTab !== 'all' && activeTab !== 'statistics') {
      filtered = filtered.filter(i => i.status === activeTab);
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(i =>
        i.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        i.resourceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        i.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Severity filter
    if (severityFilter !== 'all') {
      filtered = filtered.filter(i => i.severity === severityFilter);
    }

    // Category filter
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(i => i.category === categoryFilter);
    }

    return filtered;
  };

  const filteredIssues = getFilteredIssues();

  const getSeverityColor = (severity: ConditionSeverity) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'major': return 'bg-orange-100 text-orange-800';
      case 'minor': return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getStatusColor = (status: ConditionStatus) => {
    switch (status) {
      case 'open': return 'bg-red-100 text-red-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'deferred': return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category: IssueCategory) => {
    const icons: Record<IssueCategory, typeof Wrench> = {
      plumbing: Droplets,
      electrical: Zap,
      structural: Building,
      hvac: Thermometer,
      appliance: Wrench,
      pest: Bug,
      cleanliness: Sparkles,
      safety: Shield,
      cosmetic: Paintbrush,
      other: MoreHorizontal,
    };
    return icons[category];
  };

  const tabs = [
    { id: 'all' as TabType, label: 'All Issues', count: issues.length },
    { id: 'open' as TabType, label: 'Open', count: issues.filter(i => i.status === 'open').length },
    { id: 'in_progress' as TabType, label: 'In Progress', count: issues.filter(i => i.status === 'in_progress').length },
    { id: 'resolved' as TabType, label: 'Resolved', count: issues.filter(i => i.status === 'resolved').length },
    { id: 'statistics' as TabType, label: 'Statistics', icon: BarChart3 },
  ];

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <AlertTriangle className="w-7 h-7 text-primary" />
            Resource Conditions
          </h1>
          <p className="text-gray-600 mt-1">Track and manage resource condition issues</p>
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
              setSelectedIssue(null);
              setShowIssueModal(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
          >
            <Plus className="w-4 h-4" />
            Log Issue
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-5 gap-4 mb-6">
          <div className="bg-white rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.critical}</p>
                <p className="text-sm text-gray-600">Critical</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <AlertCircle className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.major}</p>
                <p className="text-sm text-gray-600">Major</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Wrench className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.inProgress}</p>
                <p className="text-sm text-gray-600">In Progress</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Ban className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.blockedResources}</p>
                <p className="text-sm text-gray-600">Blocked</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.resolved}</p>
                <p className="text-sm text-gray-600">Resolved</p>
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
              {tab.icon && <tab.icon className="w-4 h-4" />}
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

      {/* Issues List */}
      {activeTab !== 'statistics' && (
        <div>
          {/* Filters */}
          <div className="flex gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search issues..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg"
              />
            </div>
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as ConditionSeverity | 'all')}
              className="px-4 py-2 border rounded-lg"
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="major">Major</option>
              <option value="minor">Minor</option>
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as IssueCategory | 'all')}
              className="px-4 py-2 border rounded-lg"
            >
              <option value="all">All Categories</option>
              <option value="plumbing">Plumbing</option>
              <option value="electrical">Electrical</option>
              <option value="structural">Structural</option>
              <option value="hvac">HVAC</option>
              <option value="appliance">Appliance</option>
              <option value="pest">Pest Control</option>
              <option value="cleanliness">Cleanliness</option>
              <option value="safety">Safety</option>
              <option value="cosmetic">Cosmetic</option>
              <option value="other">Other</option>
            </select>
          </div>

          {/* Issues Table */}
          <div className="bg-white rounded-lg border overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Issue</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Resource</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Severity</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Assigned</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cost</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredIssues.map((issue) => {
                  const CategoryIcon = getCategoryIcon(issue.category);
                  return (
                    <tr key={issue.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-start gap-3">
                          <div className="p-2 bg-gray-100 rounded-lg">
                            <CategoryIcon className="w-4 h-4 text-gray-600" />
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{issue.title}</div>
                            <div className="text-sm text-gray-500">{getCategoryLabel(issue.category)}</div>
                            {issue.blocksBookings && (
                              <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 text-xs bg-red-100 text-red-700 rounded-full">
                                <Ban className="w-3 h-3" /> Blocks Bookings
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">{issue.resourceName}</div>
                        <div className="text-sm text-gray-500">{issue.resourceType}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${getSeverityColor(issue.severity)}`}>
                          {issue.severity.charAt(0).toUpperCase() + issue.severity.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${getStatusColor(issue.status)}`}>
                          {issue.status === 'in_progress' ? 'In Progress' : issue.status.charAt(0).toUpperCase() + issue.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">{issue.assignedTo || '-'}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">
                          {issue.status === 'resolved'
                            ? `$${issue.actualCost || 0}`
                            : issue.estimatedCost
                              ? `~$${issue.estimatedCost}`
                              : '-'
                          }
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-1">
                          <button
                            onClick={() => {
                              setSelectedIssue(issue);
                              setShowIssueModal(true);
                            }}
                            className="p-1.5 text-gray-400 hover:text-gray-600 rounded"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {issue.status !== 'resolved' && (
                            <>
                              <button
                                onClick={() => {
                                  setSelectedIssue(issue);
                                  setShowAssignModal(true);
                                }}
                                className="p-1.5 text-blue-500 hover:text-blue-600 rounded"
                                title="Assign"
                              >
                                <UserPlus className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedIssue(issue);
                                  setShowResolveModal(true);
                                }}
                                className="p-1.5 text-green-500 hover:text-green-600 rounded"
                                title="Resolve"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedIssue(issue);
                                  setShowDeferModal(true);
                                }}
                                className="p-1.5 text-gray-500 hover:text-gray-600 rounded"
                                title="Defer"
                              >
                                <Calendar className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredIssues.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                      No issues found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Statistics Tab */}
      {activeTab === 'statistics' && stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-6">
            <div className="bg-white rounded-lg border p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Issue Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Issues</span>
                  <span className="font-medium">{stats.totalIssues}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Open</span>
                  <span className="font-medium text-red-600">{stats.openIssues}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">In Progress</span>
                  <span className="font-medium text-blue-600">{stats.inProgress}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Resolved</span>
                  <span className="font-medium text-green-600">{stats.resolved}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Deferred</span>
                  <span className="font-medium text-gray-600">{stats.deferred}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Resolution Metrics</h3>
              <div className="text-center">
                <p className="text-4xl font-bold text-primary">
                  {stats.avgResolutionTime.toFixed(1)}
                </p>
                <p className="text-gray-500 mt-2">Average days to resolve</p>
              </div>
              <div className="mt-4 pt-4 border-t space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Est. Cost (Open)</span>
                  <span className="font-medium">${stats.totalEstimatedCost}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Actual Cost (Resolved)</span>
                  <span className="font-medium">${stats.totalActualCost}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">By Severity (Active)</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSeverityColor('critical')}`}>
                    Critical
                  </span>
                  <div className="flex-1 bg-gray-200 rounded-full h-4">
                    <div
                      className="bg-red-500 rounded-full h-4"
                      style={{ width: `${stats.totalIssues > 0 ? (stats.critical / (stats.critical + stats.major + stats.minor)) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="font-medium">{stats.critical}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSeverityColor('major')}`}>
                    Major
                  </span>
                  <div className="flex-1 bg-gray-200 rounded-full h-4">
                    <div
                      className="bg-orange-500 rounded-full h-4"
                      style={{ width: `${stats.totalIssues > 0 ? (stats.major / (stats.critical + stats.major + stats.minor)) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="font-medium">{stats.major}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSeverityColor('minor')}`}>
                    Minor
                  </span>
                  <div className="flex-1 bg-gray-200 rounded-full h-4">
                    <div
                      className="bg-yellow-500 rounded-full h-4"
                      style={{ width: `${stats.totalIssues > 0 ? (stats.minor / (stats.critical + stats.major + stats.minor)) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="font-medium">{stats.minor}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Issues by Category */}
          <div className="bg-white rounded-lg border p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Issues by Category</h3>
            <div className="grid grid-cols-5 gap-4">
              {stats.byCategory.map(({ category, count }) => {
                const Icon = getCategoryIcon(category);
                return (
                  <div key={category} className="text-center p-4 bg-gray-50 rounded-lg">
                    <Icon className="w-6 h-6 mx-auto text-gray-600 mb-2" />
                    <p className="text-sm text-gray-600">{getCategoryLabel(category)}</p>
                    <p className="text-xl font-bold text-gray-900">{count}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Resources with Issues */}
          {stats.byResource.length > 0 && (
            <div className="bg-white rounded-lg border p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Resources with Active Issues</h3>
              <div className="space-y-3">
                {stats.byResource.slice(0, 10).map(({ resource, count }) => (
                  <div key={resource} className="flex items-center gap-4">
                    <div className="w-32 text-sm text-gray-700">{resource}</div>
                    <div className="flex-1 bg-gray-200 rounded-full h-4">
                      <div
                        className="bg-primary rounded-full h-4"
                        style={{ width: `${(count / (stats.byResource[0]?.count ?? 1)) * 100}%` }}
                      />
                    </div>
                    <div className="w-8 text-sm font-medium text-gray-900">{count}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Issue Modal */}
      {showIssueModal && (
        <IssueModal
          issue={selectedIssue}
          onClose={() => {
            setShowIssueModal(false);
            setSelectedIssue(null);
          }}
          onSave={(issue) => {
            saveConditionIssue(issue);
            loadData();
            toast.success(selectedIssue ? 'Issue updated' : 'Issue logged');
            setShowIssueModal(false);
            setSelectedIssue(null);
          }}
        />
      )}

      {/* Resolve Modal */}
      {showResolveModal && selectedIssue && (
        <ResolveModal
          issue={selectedIssue}
          onClose={() => {
            setShowResolveModal(false);
            setSelectedIssue(null);
          }}
          onResolve={(notes, cost) => {
            resolveIssue(selectedIssue.id, 'Admin User', notes, cost);
            loadData();
            toast.success('Issue resolved');
            setShowResolveModal(false);
            setSelectedIssue(null);
          }}
        />
      )}

      {/* Assign Modal */}
      {showAssignModal && selectedIssue && (
        <AssignModal
          issue={selectedIssue}
          onClose={() => {
            setShowAssignModal(false);
            setSelectedIssue(null);
          }}
          onAssign={(assignee) => {
            assignIssue(selectedIssue.id, assignee);
            loadData();
            toast.success('Issue assigned');
            setShowAssignModal(false);
            setSelectedIssue(null);
          }}
        />
      )}

      {/* Defer Modal */}
      {showDeferModal && selectedIssue && (
        <DeferModal
          issue={selectedIssue}
          onClose={() => {
            setShowDeferModal(false);
            setSelectedIssue(null);
          }}
          onDefer={(reason, until) => {
            deferIssue(selectedIssue.id, reason, until);
            loadData();
            toast.success('Issue deferred');
            setShowDeferModal(false);
            setSelectedIssue(null);
          }}
        />
      )}

      {/* Settings Modal */}
      {showSettingsModal && settings && (
        <SettingsModal
          settings={settings}
          onClose={() => setShowSettingsModal(false)}
          onSave={(newSettings) => {
            saveConditionSettings(newSettings);
            loadData();
            toast.success('Settings saved');
            setShowSettingsModal(false);
          }}
        />
      )}
    </div>
  );
}

// Issue Form Modal
function IssueModal({
  issue,
  onClose,
  onSave,
}: {
  issue: ConditionIssue | null;
  onClose: () => void;
  onSave: (issue: ConditionIssue) => void;
}) {
  const [formData, setFormData] = useState<Partial<ConditionIssue>>(
    issue || {
      organizationSlug: 'demo-campground',
      resourceId: '',
      resourceName: '',
      resourceType: '',
      category: 'other',
      severity: 'minor',
      title: '',
      description: '',
      photoUrls: [],
      reportedBy: '',
      status: 'open',
      blocksBookings: false,
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      id: issue?.id || '',
      reportedAt: issue?.reportedAt || new Date().toISOString(),
      createdAt: issue?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as ConditionIssue);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold">{issue ? 'View Issue' : 'Log New Issue'}</h2>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Resource Name *</label>
              <input
                type="text"
                required
                value={formData.resourceName || ''}
                onChange={(e) => setFormData({ ...formData, resourceName: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
                placeholder="e.g., Cabin A, RV Site #1"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Resource Type</label>
              <input
                type="text"
                value={formData.resourceType || ''}
                onChange={(e) => setFormData({ ...formData, resourceType: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
                placeholder="e.g., Cabin, RV Site"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Issue Title *</label>
            <input
              type="text"
              required
              value={formData.title || ''}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
              placeholder="Brief description of the issue"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
              <select
                required
                value={formData.category || 'other'}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as IssueCategory })}
                className="w-full px-3 py-2 border rounded-lg"
              >
                <option value="plumbing">Plumbing</option>
                <option value="electrical">Electrical</option>
                <option value="structural">Structural</option>
                <option value="hvac">HVAC</option>
                <option value="appliance">Appliance</option>
                <option value="pest">Pest Control</option>
                <option value="cleanliness">Cleanliness</option>
                <option value="safety">Safety</option>
                <option value="cosmetic">Cosmetic</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Severity *</label>
              <select
                required
                value={formData.severity || 'minor'}
                onChange={(e) => setFormData({ ...formData, severity: e.target.value as ConditionSeverity })}
                className="w-full px-3 py-2 border rounded-lg"
              >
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
              placeholder="Detailed description of the issue..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Reported By *</label>
              <input
                type="text"
                required
                value={formData.reportedBy || ''}
                onChange={(e) => setFormData({ ...formData, reportedBy: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Estimated Cost ($)</label>
              <input
                type="number"
                min="0"
                value={formData.estimatedCost || ''}
                onChange={(e) => setFormData({ ...formData, estimatedCost: parseFloat(e.target.value) || undefined })}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="blocksBookings"
              checked={formData.blocksBookings || false}
              onChange={(e) => setFormData({ ...formData, blocksBookings: e.target.checked })}
              className="rounded"
            />
            <label htmlFor="blocksBookings" className="text-sm text-gray-700">
              Block new bookings for this resource
            </label>
          </div>

          {issue?.resolutionNotes && (
            <div className="bg-green-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium text-green-700 mb-2">Resolution</h4>
              <p className="text-green-800">{issue.resolutionNotes}</p>
              <p className="text-sm text-green-600 mt-1">
                Resolved by {issue.resolvedBy} on {new Date(issue.resolvedAt!).toLocaleDateString()}
              </p>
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
              {issue ? 'Update' : 'Log Issue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Resolve Modal
function ResolveModal({
  issue,
  onClose,
  onResolve,
}: {
  issue: ConditionIssue;
  onClose: () => void;
  onResolve: (notes: string, cost?: number) => void;
}) {
  const [notes, setNotes] = useState('');
  const [cost, setCost] = useState(issue.estimatedCost || 0);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-md">
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold">Resolve Issue</h2>
        </div>
        <div className="p-6 space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="font-medium text-gray-900">{issue.title}</p>
            <p className="text-sm text-gray-600">{issue.resourceName}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Resolution Notes *</label>
            <textarea
              required
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg"
              placeholder="Describe what was done to resolve the issue..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Actual Cost ($)</label>
            <input
              type="number"
              min="0"
              value={cost}
              onChange={(e) => setCost(parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 border rounded-lg"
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
              onClick={() => onResolve(notes, cost)}
              disabled={!notes.trim()}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              Mark Resolved
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Assign Modal
function AssignModal({
  issue,
  onClose,
  onAssign,
}: {
  issue: ConditionIssue;
  onClose: () => void;
  onAssign: (assignee: string) => void;
}) {
  const [assignee, setAssignee] = useState(issue.assignedTo || '');

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-md">
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold">Assign Issue</h2>
        </div>
        <div className="p-6 space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="font-medium text-gray-900">{issue.title}</p>
            <p className="text-sm text-gray-600">{issue.resourceName}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Assign To *</label>
            <input
              type="text"
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg"
              placeholder="Staff member name"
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
              onClick={() => onAssign(assignee)}
              disabled={!assignee.trim()}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50"
            >
              Assign
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Defer Modal
function DeferModal({
  issue,
  onClose,
  onDefer,
}: {
  issue: ConditionIssue;
  onClose: () => void;
  onDefer: (reason: string, until?: string) => void;
}) {
  const [reason, setReason] = useState('');
  const [until, setUntil] = useState('');

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-md">
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold">Defer Issue</h2>
        </div>
        <div className="p-6 space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="font-medium text-gray-900">{issue.title}</p>
            <p className="text-sm text-gray-600">{issue.resourceName}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Reason for Deferral *</label>
            <textarea
              required
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg"
              placeholder="Why is this being deferred..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Defer Until (optional)</label>
            <input
              type="date"
              value={until}
              onChange={(e) => setUntil(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg"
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
              onClick={() => onDefer(reason, until || undefined)}
              disabled={!reason.trim()}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50"
            >
              Defer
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
  settings: ResourceConditionSettings;
  onClose: () => void;
  onSave: (settings: ResourceConditionSettings) => void;
}) {
  const [formData, setFormData] = useState(settings);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-md">
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold">Condition Tracking Settings</h2>
        </div>
        <div className="p-6 space-y-4">
          <div className="space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.autoblockOnCritical}
                onChange={(e) => setFormData({ ...formData, autoblockOnCritical: e.target.checked })}
                className="rounded"
              />
              <div>
                <span className="text-sm font-medium text-gray-700">Auto-block on Critical issues</span>
                <p className="text-xs text-gray-500">Automatically block bookings when critical issue is logged</p>
              </div>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.autoblockOnMajor}
                onChange={(e) => setFormData({ ...formData, autoblockOnMajor: e.target.checked })}
                className="rounded"
              />
              <div>
                <span className="text-sm font-medium text-gray-700">Auto-block on Major issues</span>
                <p className="text-xs text-gray-500">Automatically block bookings when major issue is logged</p>
              </div>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.notifyMaintenanceOnNew}
                onChange={(e) => setFormData({ ...formData, notifyMaintenanceOnNew: e.target.checked })}
                className="rounded"
              />
              <div>
                <span className="text-sm font-medium text-gray-700">Notify maintenance on new issues</span>
                <p className="text-xs text-gray-500">Send email to maintenance team for new issues</p>
              </div>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.notifyManagerOnCritical}
                onChange={(e) => setFormData({ ...formData, notifyManagerOnCritical: e.target.checked })}
                className="rounded"
              />
              <div>
                <span className="text-sm font-medium text-gray-700">Notify manager on critical issues</span>
                <p className="text-xs text-gray-500">Send email to manager for critical issues</p>
              </div>
            </label>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Default Assignee</label>
            <input
              type="text"
              value={formData.defaultAssignee || ''}
              onChange={(e) => setFormData({ ...formData, defaultAssignee: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
              placeholder="Default staff member to assign issues to"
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
