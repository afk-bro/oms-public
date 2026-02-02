'use client';

import React, { useState, useEffect } from 'react';
import {
  Mail,
  Plus,
  Edit,
  Trash2,
  Clock,
  Send,
  Eye,
  MousePointer,
  ChevronDown,
  ChevronRight,
  CheckCircle,
  XCircle,
  AlertCircle,
  ArrowLeft,
  Zap,
  BarChart3,
} from 'lucide-react';
import Link from 'next/link';
import {
  type EmailSequence,
  type EmailTouchpoint,
  type ScheduledEmail,
  getEmailSequences,
  saveEmailSequence,
  deleteEmailSequence,
  toggleSequence,
  addTouchpoint,
  updateTouchpoint,
  deleteTouchpoint,
  getScheduledEmails,
  cancelScheduledEmail,
  getEmailStats,
  formatTiming,
} from '@/lib/data/email-sequence-store';

type TabType = 'sequences' | 'scheduled' | 'statistics';

export default function EmailSequencesPage() {
  const [activeTab, setActiveTab] = useState<TabType>('sequences');
  const [sequences, setSequences] = useState<EmailSequence[]>([]);
  const [scheduledEmails, setScheduledEmails] = useState<ScheduledEmail[]>([]);
  const [expandedSequence, setExpandedSequence] = useState<string | null>(null);
  const [showNewSequenceModal, setShowNewSequenceModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setSequences(getEmailSequences());
    setScheduledEmails(getScheduledEmails());
  };

  const handleToggleSequence = (id: string, enabled: boolean) => {
    toggleSequence(id, enabled);
    loadData();
  };

  const handleDeleteSequence = (id: string) => {
    if (confirm('Are you sure you want to delete this sequence?')) {
      deleteEmailSequence(id);
      loadData();
    }
  };

  const handleCancelEmail = (emailId: string) => {
    cancelScheduledEmail(emailId);
    loadData();
  };

  const stats = getEmailStats();

  const tabs = [
    { id: 'sequences' as TabType, name: 'Email Sequences', icon: Mail },
    { id: 'scheduled' as TabType, name: 'Scheduled Emails', icon: Clock },
    { id: 'statistics' as TabType, name: 'Statistics', icon: BarChart3 },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/settings"
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <ArrowLeft className="h-5 w-5 text-gray-500" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Email Sequences
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Pre-arrival communications and marketing automation
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowNewSequenceModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          New Sequence
        </button>
      </div>

      {/* Quick Stats Banner */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Send className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Sent</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{stats.totalSent}</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <Eye className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Open Rate</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{stats.openRate}%</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <MousePointer className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Click Rate</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{stats.clickRate}%</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
              <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Pending</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {scheduledEmails.filter(e => e.status === 'pending').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex gap-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'sequences' && (
        <SequencesTab
          sequences={sequences}
          expandedSequence={expandedSequence}
          setExpandedSequence={setExpandedSequence}
          onToggle={handleToggleSequence}
          onDelete={handleDeleteSequence}
          onReload={loadData}
        />
      )}

      {activeTab === 'scheduled' && (
        <ScheduledTab
          emails={scheduledEmails}
          sequences={sequences}
          onCancel={handleCancelEmail}
        />
      )}

      {activeTab === 'statistics' && (
        <StatisticsTab stats={stats} />
      )}

      {/* New Sequence Modal */}
      {showNewSequenceModal && (
        <NewSequenceModal
          onClose={() => setShowNewSequenceModal(false)}
          onSave={() => {
            setShowNewSequenceModal(false);
            loadData();
          }}
        />
      )}
    </div>
  );
}

function SequencesTab({
  sequences,
  expandedSequence,
  setExpandedSequence,
  onToggle,
  onDelete,
  onReload,
}: {
  sequences: EmailSequence[];
  expandedSequence: string | null;
  setExpandedSequence: (id: string | null) => void;
  onToggle: (id: string, enabled: boolean) => void;
  onDelete: (id: string) => void;
  onReload: () => void;
}) {
  return (
    <div className="space-y-4">
      {sequences.map((sequence) => (
        <div
          key={sequence.id}
          className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden"
        >
          {/* Sequence Header */}
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setExpandedSequence(
                  expandedSequence === sequence.id ? null : sequence.id
                )}
                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
              >
                {expandedSequence === sequence.id ? (
                  <ChevronDown className="h-5 w-5 text-gray-500" />
                ) : (
                  <ChevronRight className="h-5 w-5 text-gray-500" />
                )}
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {sequence.name}
                  </h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    sequence.type === 'pre-arrival'
                      ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                      : sequence.type === 'post-stay'
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                      : sequence.type === 'anniversary'
                      ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                      : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                  }`}>
                    {sequence.type.replace('-', ' ')}
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {sequence.description}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {sequence.touchpoints.length} touchpoint{sequence.touchpoints.length !== 1 ? 's' : ''}
              </span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={sequence.enabled}
                  onChange={(e) => onToggle(sequence.id, e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
              </label>
              <button
                onClick={() => onDelete(sequence.id)}
                className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Expanded Touchpoints */}
          {expandedSequence === sequence.id && (
            <div className="border-t border-gray-200 dark:border-gray-700 p-4 bg-gray-50 dark:bg-gray-900/50">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-medium text-gray-900 dark:text-white">Touchpoints</h4>
                <button
                  onClick={() => {
                    const newTouchpoint: EmailTouchpoint = {
                      id: `tp-${Date.now()}`,
                      name: 'New Touchpoint',
                      timing: { value: 1, unit: 'days', relative: 'before', event: 'check-in' },
                      subject: 'New Email Subject',
                      previewText: 'Preview text here',
                      content: {
                        heading: 'Heading',
                        body: 'Email body content',
                      },
                      includeCheckinInstructions: false,
                      includePolicies: false,
                      includeLocalTips: false,
                      includeWeather: false,
                      enabled: true,
                    };
                    addTouchpoint(sequence.id, newTouchpoint);
                    onReload();
                  }}
                  className="flex items-center gap-1 text-sm text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <Plus className="h-4 w-4" />
                  Add Touchpoint
                </button>
              </div>

              <div className="space-y-3">
                {sequence.touchpoints.map((touchpoint, index) => (
                  <TouchpointCard
                    key={touchpoint.id}
                    touchpoint={touchpoint}
                    sequenceId={sequence.id}
                    index={index}
                    onReload={onReload}
                  />
                ))}
              </div>

              {/* Sequence Settings */}
              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Sequence Settings
                </h5>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={sequence.stopOnCancellation}
                      readOnly
                      className="rounded border-gray-300"
                    />
                    <span className="text-gray-600 dark:text-gray-400">Stop on cancellation</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={sequence.trackOpens}
                      readOnly
                      className="rounded border-gray-300"
                    />
                    <span className="text-gray-600 dark:text-gray-400">Track opens</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={sequence.trackClicks}
                      readOnly
                      className="rounded border-gray-300"
                    />
                    <span className="text-gray-600 dark:text-gray-400">Track clicks</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function TouchpointCard({
  touchpoint,
  sequenceId,
  index,
  onReload,
}: {
  touchpoint: EmailTouchpoint;
  sequenceId: string;
  index: number;
  onReload: () => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(touchpoint);

  const handleSave = () => {
    updateTouchpoint(sequenceId, editData);
    setIsEditing(false);
    onReload();
  };

  const handleDelete = () => {
    if (confirm('Delete this touchpoint?')) {
      deleteTouchpoint(sequenceId, touchpoint.id);
      onReload();
    }
  };

  if (isEditing) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Touchpoint Name
              </label>
              <input
                type="text"
                value={editData.name}
                onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Subject Line
              </label>
              <input
                type="text"
                value={editData.subject}
                onChange={(e) => setEditData({ ...editData, subject: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700"
              />
            </div>
          </div>

          {/* Timing */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Timing
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={editData.timing.value}
                onChange={(e) => setEditData({
                  ...editData,
                  timing: { ...editData.timing, value: parseInt(e.target.value) || 1 }
                })}
                className="w-20 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700"
              />
              <select
                value={editData.timing.unit}
                onChange={(e) => setEditData({
                  ...editData,
                  timing: { ...editData.timing, unit: e.target.value as 'hours' | 'days' | 'weeks' }
                })}
                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700"
              >
                <option value="hours">hours</option>
                <option value="days">days</option>
                <option value="weeks">weeks</option>
              </select>
              <select
                value={editData.timing.relative}
                onChange={(e) => setEditData({
                  ...editData,
                  timing: { ...editData.timing, relative: e.target.value as 'before' | 'after' }
                })}
                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700"
              >
                <option value="before">before</option>
                <option value="after">after</option>
              </select>
              <select
                value={editData.timing.event}
                onChange={(e) => setEditData({
                  ...editData,
                  timing: { ...editData.timing, event: e.target.value as 'check-in' | 'check-out' | 'booking' | 'anniversary' }
                })}
                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700"
              >
                <option value="check-in">check-in</option>
                <option value="check-out">check-out</option>
                <option value="booking">booking</option>
                <option value="anniversary">anniversary</option>
              </select>
            </div>
          </div>

          {/* Content Includes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Include in Email
            </label>
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editData.includeCheckinInstructions}
                  onChange={(e) => setEditData({ ...editData, includeCheckinInstructions: e.target.checked })}
                  className="rounded border-gray-300"
                />
                <span className="text-sm text-gray-600 dark:text-gray-400">Check-in Instructions</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editData.includePolicies}
                  onChange={(e) => setEditData({ ...editData, includePolicies: e.target.checked })}
                  className="rounded border-gray-300"
                />
                <span className="text-sm text-gray-600 dark:text-gray-400">Policies</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editData.includeLocalTips}
                  onChange={(e) => setEditData({ ...editData, includeLocalTips: e.target.checked })}
                  className="rounded border-gray-300"
                />
                <span className="text-sm text-gray-600 dark:text-gray-400">Local Tips</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editData.includeWeather}
                  onChange={(e) => setEditData({ ...editData, includeWeather: e.target.checked })}
                  className="rounded border-gray-300"
                />
                <span className="text-sm text-gray-600 dark:text-gray-400">Weather Forecast</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              onClick={() => setIsEditing(false)}
              className="px-3 py-1.5 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
          <span className="text-sm font-medium text-blue-600 dark:text-blue-400">{index + 1}</span>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h5 className="font-medium text-gray-900 dark:text-white">{touchpoint.name}</h5>
            {!touchpoint.enabled && (
              <span className="text-xs px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-500 rounded">
                Disabled
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            <Clock className="h-3 w-3 inline mr-1" />
            {formatTiming(touchpoint.timing)}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Subject: {touchpoint.subject}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex gap-1 mr-2">
          {touchpoint.includeCheckinInstructions && (
            <span className="text-xs px-1.5 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded">
              Check-in
            </span>
          )}
          {touchpoint.includeWeather && (
            <span className="text-xs px-1.5 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 rounded">
              Weather
            </span>
          )}
          {touchpoint.includeLocalTips && (
            <span className="text-xs px-1.5 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 rounded">
              Tips
            </span>
          )}
        </div>
        <button
          onClick={() => setIsEditing(true)}
          className="p-1.5 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
        >
          <Edit className="h-4 w-4" />
        </button>
        <button
          onClick={handleDelete}
          className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function ScheduledTab({
  emails,
  sequences,
  onCancel,
}: {
  emails: ScheduledEmail[];
  sequences: EmailSequence[];
  onCancel: (id: string) => void;
}) {
  const getSequenceName = (sequenceId: string) => {
    return sequences.find(s => s.id === sequenceId)?.name || 'Unknown';
  };

  const getTouchpointName = (sequenceId: string, touchpointId: string) => {
    const sequence = sequences.find(s => s.id === sequenceId);
    return sequence?.touchpoints.find(t => t.id === touchpointId)?.name || 'Unknown';
  };

  const getStatusIcon = (status: ScheduledEmail['status']) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4 text-amber-500" />;
      case 'sent':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'cancelled':
        return <XCircle className="h-4 w-4 text-gray-400" />;
    }
  };

  const sortedEmails = [...emails].sort((a, b) =>
    new Date(b.scheduledFor).getTime() - new Date(a.scheduledFor).getTime()
  );

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-900/50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Status
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Guest
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Sequence / Touchpoint
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Scheduled For
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Engagement
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {sortedEmails.map((email) => (
              <tr key={email.id} className="hover:bg-gray-50 dark:hover:bg-gray-900/30">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(email.status)}
                    <span className={`text-sm capitalize ${
                      email.status === 'pending' ? 'text-amber-600' :
                      email.status === 'sent' ? 'text-green-600' :
                      email.status === 'failed' ? 'text-red-600' :
                      'text-gray-400'
                    }`}>
                      {email.status}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {email.guestName}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {email.guestEmail}
                    </p>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div>
                    <p className="text-sm text-gray-900 dark:text-white">
                      {getSequenceName(email.sequenceId)}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {getTouchpointName(email.sequenceId, email.touchpointId)}
                    </p>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div>
                    <p className="text-sm text-gray-900 dark:text-white">
                      {new Date(email.scheduledFor).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {new Date(email.scheduledFor).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </td>
                <td className="px-4 py-3">
                  {email.status === 'sent' ? (
                    <div className="flex items-center gap-3">
                      {email.openedAt && (
                        <div className="flex items-center gap-1 text-green-600">
                          <Eye className="h-3 w-3" />
                          <span className="text-xs">Opened</span>
                        </div>
                      )}
                      {email.clickedAt && (
                        <div className="flex items-center gap-1 text-purple-600">
                          <MousePointer className="h-3 w-3" />
                          <span className="text-xs">Clicked</span>
                        </div>
                      )}
                      {!email.openedAt && !email.clickedAt && (
                        <span className="text-xs text-gray-400">No engagement</span>
                      )}
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400">—</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  {email.status === 'pending' && (
                    <button
                      onClick={() => onCancel(email.id)}
                      className="text-sm text-red-600 hover:text-red-700 dark:text-red-400"
                    >
                      Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatisticsTab({ stats }: { stats: ReturnType<typeof getEmailStats> }) {
  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <Send className="h-8 w-8 text-blue-500" />
            <span className="text-xs text-gray-500">Total</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalSent}</p>
          <p className="text-sm text-gray-600 dark:text-gray-400">Emails Sent</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <Eye className="h-8 w-8 text-green-500" />
            <span className="text-xs text-gray-500">Rate</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.openRate}%</p>
          <p className="text-sm text-gray-600 dark:text-gray-400">Open Rate</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <MousePointer className="h-8 w-8 text-purple-500" />
            <span className="text-xs text-gray-500">Rate</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.clickRate}%</p>
          <p className="text-sm text-gray-600 dark:text-gray-400">Click Rate</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <AlertCircle className="h-8 w-8 text-red-500" />
            <span className="text-xs text-gray-500">Rate</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.unsubscribeRate}%</p>
          <p className="text-sm text-gray-600 dark:text-gray-400">Unsubscribe Rate</p>
        </div>
      </div>

      {/* Performance by Sequence */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="font-semibold text-gray-900 dark:text-white">Performance by Sequence</h3>
        </div>
        <div className="p-4">
          <div className="space-y-4">
            {stats.bySequence.map((seq) => {
              const openRate = seq.sent > 0 ? Math.round((seq.opened / seq.sent) * 100) : 0;
              const clickRate = seq.sent > 0 ? Math.round((seq.clicked / seq.sent) * 100) : 0;

              return (
                <div key={seq.sequenceId} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900 dark:text-white">{seq.name}</span>
                    <span className="text-sm text-gray-500">{seq.sent} sent</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-gray-600 dark:text-gray-400">Open Rate</span>
                        <span className="font-medium text-gray-900 dark:text-white">{openRate}%</span>
                      </div>
                      <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-green-500 rounded-full"
                          style={{ width: `${openRate}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-gray-600 dark:text-gray-400">Click Rate</span>
                        <span className="font-medium text-gray-900 dark:text-white">{clickRate}%</span>
                      </div>
                      <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-purple-500 rounded-full"
                          style={{ width: `${clickRate}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tips */}
      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800">
        <div className="flex items-start gap-3">
          <Zap className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-medium text-blue-800 dark:text-blue-200">Tips to Improve Performance</h4>
            <ul className="mt-2 space-y-1 text-sm text-blue-700 dark:text-blue-300">
              <li>• Test subject lines with A/B testing for higher open rates</li>
              <li>• Send emails at optimal times (typically Tuesday-Thursday, 10am-2pm)</li>
              <li>• Personalize content with guest name and booking details</li>
              <li>• Keep emails concise and mobile-friendly</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function NewSequenceModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: () => void;
}) {
  const [name, setName] = useState('');
  const [type, setType] = useState<EmailSequence['type']>('pre-arrival');
  const [description, setDescription] = useState('');

  const handleCreate = () => {
    const newSequence: EmailSequence = {
      id: `seq-${Date.now()}`,
      name,
      type,
      description,
      enabled: true,
      touchpoints: [],
      stopOnCancellation: true,
      trackOpens: true,
      trackClicks: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    saveEmailSequence(newSequence);
    onSave();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-md">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          Create New Sequence
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Sequence Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., VIP Guest Welcome"
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Sequence Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as EmailSequence['type'])}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700"
            >
              <option value="pre-arrival">Pre-Arrival</option>
              <option value="post-stay">Post-Stay</option>
              <option value="anniversary">Anniversary</option>
              <option value="abandoned-cart">Abandoned Cart</option>
              <option value="custom">Custom</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the purpose of this sequence"
              rows={3}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700"
            />
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={!name}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            Create Sequence
          </button>
        </div>
      </div>
    </div>
  );
}
