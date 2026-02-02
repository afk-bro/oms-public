'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
  Package,
  Plus,
  Search,
  Edit2,
  Trash2,
  Bell,
  CheckCircle2,
  Clock,
  Archive,
  AlertTriangle,
  X,
  Shirt,
  Smartphone,
  Key,
  FileText,
  Briefcase,
  Puzzle,
  TrendingUp,
  BarChart3,
  Settings,
  Gift,
  Save,
} from 'lucide-react';
import {
  getLostFoundItems,
  saveLostFoundItem,
  deleteLostFoundItem,
  getLostFoundSettings,
  saveLostFoundSettings,
  getLostFoundStats,
  getItemsForDisposal,
  markItemAsNotified,
  markItemAsClaimed,
  markItemAsDisposed,
  getCategoryLabel,
  getStatusColor,
  getStatusLabel,
  generateItemId,
  type LostFoundItem,
  type LostFoundSettings,
  type ItemStatus,
  type ItemCategory,
} from '@/lib/data/lost-found-store';

const CATEGORIES: ItemCategory[] = ['clothing', 'electronics', 'jewelry', 'documents', 'keys', 'bags', 'sporting', 'toys', 'other'];

function getCategoryIconComponent(category: ItemCategory) {
  switch (category) {
    case 'clothing': return <Shirt className="h-4 w-4" />;
    case 'electronics': return <Smartphone className="h-4 w-4" />;
    case 'keys': return <Key className="h-4 w-4" />;
    case 'documents': return <FileText className="h-4 w-4" />;
    case 'bags': return <Briefcase className="h-4 w-4" />;
    case 'toys': return <Puzzle className="h-4 w-4" />;
    default: return <Package className="h-4 w-4" />;
  }
}

export default function LostFoundPage() {
  const [items, setItems] = useState<LostFoundItem[]>([]);
  const [settings, setSettings] = useState<LostFoundSettings | null>(null);
  const [stats, setStats] = useState<ReturnType<typeof getLostFoundStats> | null>(null);
  const [disposalItems, setDisposalItems] = useState<LostFoundItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<ItemStatus | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<ItemCategory | 'all'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [showDisposeModal, setShowDisposeModal] = useState(false);
  const [editingItem, setEditingItem] = useState<LostFoundItem | null>(null);
  const [selectedItem, setSelectedItem] = useState<LostFoundItem | null>(null);
  const [activeTab, setActiveTab] = useState<'items' | 'disposal' | 'stats'>('items');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const itemList = getLostFoundItems('pine-valley-resort');
    setItems(itemList);
    const settingsData = getLostFoundSettings('pine-valley-resort');
    setSettings(settingsData);
    const statsData = getLostFoundStats('pine-valley-resort');
    setStats(statsData);
    const disposal = getItemsForDisposal('pine-valley-resort');
    setDisposalItems(disposal);
  };

  const filteredItems = items.filter(item => {
    const matchesSearch = searchTerm === '' ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.matchedGuestName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.resourceName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const handleSaveItem = (item: LostFoundItem) => {
    saveLostFoundItem(item);
    loadData();
    setShowAddModal(false);
    setEditingItem(null);
    toast.success(editingItem ? 'Item updated' : 'Item logged successfully');
  };

  const handleDeleteItem = (id: string) => {
    if (confirm('Delete this lost item record? This cannot be undone.')) {
      deleteLostFoundItem(id);
      loadData();
      toast.success('Item deleted');
    }
  };

  const handleNotifyGuest = (item: LostFoundItem) => {
    markItemAsNotified(item.id);
    loadData();
    toast.success(`Notification sent to ${item.matchedGuestName}`);
  };

  const handleClaimItem = (claimedBy: string, notes: string) => {
    if (selectedItem) {
      markItemAsClaimed(selectedItem.id, claimedBy, notes);
      loadData();
      setShowClaimModal(false);
      setSelectedItem(null);
      toast.success('Item marked as claimed');
    }
  };

  const handleDisposeItem = (method: 'disposed' | 'donated' | 'auctioned', notes: string) => {
    if (selectedItem) {
      markItemAsDisposed(selectedItem.id, method, notes);
      loadData();
      setShowDisposeModal(false);
      setSelectedItem(null);
      toast.success(`Item marked as ${method}`);
    }
  };

  const handleSaveSettings = () => {
    if (settings) {
      saveLostFoundSettings(settings);
      toast.success('Settings saved');
      setShowSettingsModal(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-serif text-gray-900">Lost and Found</h1>
          <p className="text-gray-600 mt-1">Track and manage items left by guests</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowSettingsModal(true)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
          >
            <Settings className="h-4 w-4" />
            Settings
          </button>
          <button
            onClick={() => {
              setEditingItem(null);
              setShowAddModal(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            <Plus className="h-4 w-4" />
            Log Found Item
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="text-2xl font-bold text-gray-900">{stats.totalItems}</div>
            <div className="text-sm text-gray-500">Total Items</div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="text-2xl font-bold text-blue-600">{stats.byStatus.matched + stats.byStatus.notified}</div>
            <div className="text-sm text-gray-500">Awaiting Claim</div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="text-2xl font-bold text-green-600">{stats.claimedCount}</div>
            <div className="text-sm text-gray-500">Claimed</div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="text-2xl font-bold text-amber-600">{stats.pendingDisposal}</div>
            <div className="text-sm text-gray-500">Ready for Disposal</div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="text-2xl font-bold text-primary-600">{stats.claimRate.toFixed(0)}%</div>
            <div className="text-sm text-gray-500">Claim Rate</div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab('items')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'items' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Package className="h-4 w-4 inline mr-2" />
          All Items
        </button>
        <button
          onClick={() => setActiveTab('disposal')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'disposal' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Archive className="h-4 w-4 inline mr-2" />
          Disposal Queue
          {disposalItems.length > 0 && (
            <span className="ml-2 px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full text-xs">
              {disposalItems.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('stats')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'stats' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <BarChart3 className="h-4 w-4 inline mr-2" />
          Statistics
        </button>
      </div>

      {/* Items Tab */}
      {activeTab === 'items' && (
        <>
          {/* Filters */}
          <div className="flex flex-wrap gap-4 mb-6">
            <div className="flex-1 min-w-64">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search items, guests, or locations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as ItemStatus | 'all')}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              <option value="all">All Statuses</option>
              <option value="logged">Logged</option>
              <option value="matched">Matched</option>
              <option value="notified">Notified</option>
              <option value="claimed">Claimed</option>
              <option value="disposed">Disposed</option>
              <option value="donated">Donated</option>
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as ItemCategory | 'all')}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{getCategoryLabel(cat)}</option>
              ))}
            </select>
          </div>

          {/* Items Table */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Found</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Guest Match</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredItems.map((item) => {
                  const statusColors = getStatusColor(item.status);
                  return (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-gray-600">
                            {getCategoryIconComponent(item.category)}
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{item.description}</div>
                            <div className="text-sm text-gray-500">
                              {getCategoryLabel(item.category)}
                              {item.brand && ` • ${item.brand}`}
                              {item.color && ` • ${item.color}`}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-sm">
                          <div className="font-medium text-gray-900">{item.resourceName || 'Unknown'}</div>
                          <div className="text-gray-500">{item.locationDetails}</div>
                          <div className="text-xs text-gray-400 mt-1">Storage: {item.storageLocation}</div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-sm">
                          <div className="text-gray-900">{new Date(item.foundDate).toLocaleDateString()}</div>
                          <div className="text-gray-500">{item.foundBy}</div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        {item.matchedGuestName ? (
                          <div className="text-sm">
                            <div className="font-medium text-gray-900">{item.matchedGuestName}</div>
                            <div className="text-gray-500">{item.matchedConfirmationNumber}</div>
                            {item.matchConfidence && (
                              <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium mt-1 ${
                                item.matchConfidence === 'high' ? 'bg-green-100 text-green-700' :
                                item.matchConfidence === 'medium' ? 'bg-amber-100 text-amber-700' :
                                'bg-gray-100 text-gray-700'
                              }`}>
                                {item.matchConfidence} confidence
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-sm text-gray-400">No match</span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${statusColors.bg} ${statusColors.text}`}>
                          {getStatusLabel(item.status)}
                        </span>
                        {item.disposalDate && item.status !== 'claimed' && item.status !== 'disposed' && item.status !== 'donated' && (
                          <div className="text-xs text-gray-500 mt-1">
                            Disposal: {new Date(item.disposalDate).toLocaleDateString()}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1">
                          {item.matchedGuestName && item.status === 'matched' && (
                            <button
                              onClick={() => handleNotifyGuest(item)}
                              className="p-2 text-amber-600 hover:bg-amber-50 rounded"
                              title="Send notification"
                            >
                              <Bell className="h-4 w-4" />
                            </button>
                          )}
                          {(item.status === 'notified' || item.status === 'matched' || item.status === 'logged') && (
                            <button
                              onClick={() => {
                                setSelectedItem(item);
                                setShowClaimModal(true);
                              }}
                              className="p-2 text-green-600 hover:bg-green-50 rounded"
                              title="Mark as claimed"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </button>
                          )}
                          {item.status !== 'claimed' && item.status !== 'disposed' && item.status !== 'donated' && (
                            <button
                              onClick={() => {
                                setSelectedItem(item);
                                setShowDisposeModal(true);
                              }}
                              className="p-2 text-red-600 hover:bg-red-50 rounded"
                              title="Dispose/Donate"
                            >
                              <Archive className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            onClick={() => {
                              setEditingItem(item);
                              setShowAddModal(true);
                            }}
                            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                            title="Edit"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteItem(item.id)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredItems.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                      No items found. Click "Log Found Item" to add one.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Disposal Tab */}
      {activeTab === 'disposal' && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            <h3 className="font-medium text-gray-900">Items Ready for Disposal</h3>
          </div>
          <p className="text-sm text-gray-600 mb-6">
            These items have exceeded their retention period ({settings?.retentionDays || 90} days) and can be disposed of or donated.
          </p>

          {disposalItems.length > 0 ? (
            <div className="space-y-4">
              {disposalItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600">
                      {getCategoryIconComponent(item.category)}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{item.description}</div>
                      <div className="text-sm text-gray-600">
                        Found: {new Date(item.foundDate).toLocaleDateString()} at {item.resourceName}
                      </div>
                      <div className="text-sm text-gray-500">
                        Stored: {item.storageLocation}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setSelectedItem(item);
                        setShowDisposeModal(true);
                      }}
                      className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 text-sm"
                    >
                      Process Disposal
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Archive className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p>No items ready for disposal</p>
            </div>
          )}
        </div>
      )}

      {/* Stats Tab */}
      {activeTab === 'stats' && stats && (
        <div className="space-y-6">
          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{stats.claimRate.toFixed(1)}%</div>
                  <div className="text-sm text-gray-500">Claim Rate</div>
                </div>
              </div>
              <p className="text-sm text-gray-600">
                {stats.claimedCount} of {stats.claimedCount + stats.byStatus.disposed + stats.byStatus.donated} resolved items were claimed by owners.
              </p>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Clock className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{stats.avgDaysToClaimm.toFixed(1)}</div>
                  <div className="text-sm text-gray-500">Avg Days to Claim</div>
                </div>
              </div>
              <p className="text-sm text-gray-600">
                Average time between finding an item and guest claiming it.
              </p>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Gift className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{stats.byStatus.donated}</div>
                  <div className="text-sm text-gray-500">Items Donated</div>
                </div>
              </div>
              <p className="text-sm text-gray-600">
                Unclaimed items donated to charity instead of disposal.
              </p>
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="font-medium text-gray-900 mb-4">Items by Category</h3>
            <div className="grid grid-cols-3 md:grid-cols-5 gap-4">
              {CATEGORIES.map(category => (
                <div key={category} className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="w-10 h-10 mx-auto mb-2 bg-white rounded-lg flex items-center justify-center text-gray-600 shadow-sm">
                    {getCategoryIconComponent(category)}
                  </div>
                  <div className="text-xl font-bold text-gray-900">{stats.byCategory[category]}</div>
                  <div className="text-xs text-gray-500">{getCategoryLabel(category)}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Status Breakdown */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="font-medium text-gray-900 mb-4">Items by Status</h3>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
              {Object.entries(stats.byStatus).map(([status, count]) => {
                const colors = getStatusColor(status as ItemStatus);
                return (
                  <div key={status} className={`text-center p-4 rounded-lg ${colors.bg}`}>
                    <div className={`text-xl font-bold ${colors.text}`}>{count}</div>
                    <div className={`text-xs ${colors.text} opacity-75`}>{getStatusLabel(status as ItemStatus)}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Item Modal */}
      {showAddModal && (
        <ItemFormModal
          item={editingItem}
          settings={settings}
          onSave={handleSaveItem}
          onClose={() => {
            setShowAddModal(false);
            setEditingItem(null);
          }}
        />
      )}

      {/* Claim Modal */}
      {showClaimModal && selectedItem && (
        <ClaimModal
          item={selectedItem}
          onClaim={handleClaimItem}
          onClose={() => {
            setShowClaimModal(false);
            setSelectedItem(null);
          }}
        />
      )}

      {/* Dispose Modal */}
      {showDisposeModal && selectedItem && (
        <DisposeModal
          item={selectedItem}
          onDispose={handleDisposeItem}
          onClose={() => {
            setShowDisposeModal(false);
            setSelectedItem(null);
          }}
        />
      )}

      {/* Settings Modal */}
      {showSettingsModal && settings && (
        <SettingsModal
          settings={settings}
          onSave={(newSettings) => {
            setSettings(newSettings);
            handleSaveSettings();
          }}
          onClose={() => setShowSettingsModal(false)}
        />
      )}
    </div>
  );
}

// Item Form Modal Component
function ItemFormModal({
  item,
  settings,
  onSave,
  onClose,
}: {
  item: LostFoundItem | null;
  settings: LostFoundSettings | null;
  onSave: (item: LostFoundItem) => void;
  onClose: () => void;
}) {
  const [formData, setFormData] = useState<Partial<LostFoundItem>>(
    item || {
      id: generateItemId(),
      organizationSlug: 'pine-valley-resort',
      description: '',
      category: 'other',
      locationDetails: '',
      foundDate: new Date().toISOString().split('T')[0],
      foundBy: '',
      storageLocation: settings?.storageLocations[0] || 'Main Office',
      status: 'logged',
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Calculate disposal date
    const foundDate = new Date(formData.foundDate!);
    const disposalDate = new Date(foundDate);
    disposalDate.setDate(disposalDate.getDate() + (settings?.retentionDays || 90));

    onSave({
      ...formData,
      disposalDate: disposalDate.toISOString().split('T')[0],
    } as LostFoundItem);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              {item ? 'Edit Lost Item' : 'Log Found Item'}
            </h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
              <input
                type="text"
                required
                value={formData.description || ''}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="e.g., Blue North Face jacket, size M"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
              <select
                value={formData.category || 'other'}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as ItemCategory })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{getCategoryLabel(cat)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
              <input
                type="text"
                value={formData.color || ''}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                placeholder="e.g., Blue, Red"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Brand</label>
              <input
                type="text"
                value={formData.brand || ''}
                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                placeholder="e.g., Apple, Nike"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Estimated Value ($)</label>
              <input
                type="number"
                value={formData.estimatedValue || ''}
                onChange={(e) => setFormData({ ...formData, estimatedValue: parseFloat(e.target.value) || undefined })}
                placeholder="e.g., 50"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Resource/Location *</label>
              <input
                type="text"
                value={formData.resourceName || ''}
                onChange={(e) => setFormData({ ...formData, resourceName: e.target.value })}
                placeholder="e.g., RV Site #1, Cabin A"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Specific Location *</label>
              <input
                type="text"
                required
                value={formData.locationDetails || ''}
                onChange={(e) => setFormData({ ...formData, locationDetails: e.target.value })}
                placeholder="e.g., Under bed, Bathroom counter"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date Found *</label>
              <input
                type="date"
                required
                value={formData.foundDate?.split('T')[0] || ''}
                onChange={(e) => setFormData({ ...formData, foundDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Found By *</label>
              <input
                type="text"
                required
                value={formData.foundBy || ''}
                onChange={(e) => setFormData({ ...formData, foundBy: e.target.value })}
                placeholder="e.g., John (Maintenance)"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Storage Location *</label>
              <select
                value={formData.storageLocation || ''}
                onChange={(e) => setFormData({ ...formData, storageLocation: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              >
                {settings?.storageLocations.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea
                value={formData.notes || ''}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={2}
                placeholder="Any additional details..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              {item ? 'Update Item' : 'Log Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Claim Modal Component
function ClaimModal({
  item,
  onClaim,
  onClose,
}: {
  item: LostFoundItem;
  onClaim: (claimedBy: string, notes: string) => void;
  onClose: () => void;
}) {
  const [claimedBy, setClaimedBy] = useState(item.matchedGuestName || '');
  const [notes, setNotes] = useState('');

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Mark Item as Claimed</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="font-medium text-gray-900">{item.description}</div>
            <div className="text-sm text-gray-500">Found: {new Date(item.foundDate).toLocaleDateString()}</div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Claimed By *</label>
            <input
              type="text"
              required
              value={claimedBy}
              onChange={(e) => setClaimedBy(e.target.value)}
              placeholder="Guest name"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Verification Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="How was ownership verified? (e.g., guest described item correctly)"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={() => onClaim(claimedBy, notes)}
              disabled={!claimedBy}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4 inline mr-2" />
              Mark as Claimed
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Dispose Modal Component
function DisposeModal({
  item,
  onDispose,
  onClose,
}: {
  item: LostFoundItem;
  onDispose: (method: 'disposed' | 'donated' | 'auctioned', notes: string) => void;
  onClose: () => void;
}) {
  const [method, setMethod] = useState<'disposed' | 'donated' | 'auctioned'>('disposed');
  const [notes, setNotes] = useState('');

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Process Disposal</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="font-medium text-gray-900">{item.description}</div>
            <div className="text-sm text-gray-600">
              Found: {new Date(item.foundDate).toLocaleDateString()}
              {item.estimatedValue && ` • Est. value: $${item.estimatedValue}`}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Disposal Method *</label>
            <div className="space-y-2">
              <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="method"
                  value="disposed"
                  checked={method === 'disposed'}
                  onChange={() => setMethod('disposed')}
                  className="h-4 w-4 text-primary-600"
                />
                <div>
                  <div className="font-medium">Dispose</div>
                  <div className="text-sm text-gray-500">Discard the item</div>
                </div>
              </label>
              <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="method"
                  value="donated"
                  checked={method === 'donated'}
                  onChange={() => setMethod('donated')}
                  className="h-4 w-4 text-primary-600"
                />
                <div>
                  <div className="font-medium">Donate</div>
                  <div className="text-sm text-gray-500">Give to charity or goodwill</div>
                </div>
              </label>
              <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="method"
                  value="auctioned"
                  checked={method === 'auctioned'}
                  onChange={() => setMethod('auctioned')}
                  className="h-4 w-4 text-primary-600"
                />
                <div>
                  <div className="font-medium">Auction/Sell</div>
                  <div className="text-sm text-gray-500">Sell and donate proceeds</div>
                </div>
              </label>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="Any additional notes about disposal..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={() => onDispose(method, notes)}
              className={`px-4 py-2 text-white rounded-lg ${
                method === 'donated' ? 'bg-purple-600 hover:bg-purple-700' : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              <Archive className="h-4 w-4 inline mr-2" />
              {method === 'donated' ? 'Mark as Donated' : method === 'auctioned' ? 'Mark as Sold' : 'Mark as Disposed'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Settings Modal Component
function SettingsModal({
  settings,
  onSave,
  onClose,
}: {
  settings: LostFoundSettings;
  onSave: (settings: LostFoundSettings) => void;
  onClose: () => void;
}) {
  const [formData, setFormData] = useState(settings);
  const [newLocation, setNewLocation] = useState('');

  const addLocation = () => {
    if (newLocation && !formData.storageLocations.includes(newLocation)) {
      setFormData({
        ...formData,
        storageLocations: [...formData.storageLocations, newLocation],
      });
      setNewLocation('');
    }
  };

  const removeLocation = (loc: string) => {
    setFormData({
      ...formData,
      storageLocations: formData.storageLocations.filter(l => l !== loc),
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Lost and Found Settings</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div className="p-6 space-y-6">
          <div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.enabled}
                onChange={(e) => setFormData({ ...formData, enabled: e.target.checked })}
                className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm font-medium text-gray-700">Enable Lost and Found Tracking</span>
            </label>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Retention Period (days)</label>
            <input
              type="number"
              value={formData.retentionDays}
              onChange={(e) => setFormData({ ...formData, retentionDays: parseInt(e.target.value) || 90 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
            <p className="text-xs text-gray-500 mt-1">Days to keep unclaimed items before disposal</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Match Lookback (days)</label>
            <input
              type="number"
              value={formData.matchLookbackDays}
              onChange={(e) => setFormData({ ...formData, matchLookbackDays: parseInt(e.target.value) || 14 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
            <p className="text-xs text-gray-500 mt-1">Days to look back when matching items to bookings</p>
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.autoMatchEnabled}
                onChange={(e) => setFormData({ ...formData, autoMatchEnabled: e.target.checked })}
                className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-gray-700">Auto-match items to recent bookings</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.autoNotifyEnabled}
                onChange={(e) => setFormData({ ...formData, autoNotifyEnabled: e.target.checked })}
                className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-gray-700">Auto-send notification when matched</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.requirePhotoOnLog}
                onChange={(e) => setFormData({ ...formData, requirePhotoOnLog: e.target.checked })}
                className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-gray-700">Require photo when logging items</span>
            </label>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Storage Locations</label>
            <div className="space-y-2">
              {formData.storageLocations.map((loc) => (
                <div key={loc} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <span className="text-sm">{loc}</span>
                  <button
                    onClick={() => removeLocation(loc)}
                    className="text-gray-400 hover:text-red-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  placeholder="Add new location"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
                <button
                  onClick={addLocation}
                  className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={() => onSave(formData)}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              <Save className="h-4 w-4 inline mr-2" />
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
