'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Plus,
  Play,
  Save,
  Download,
  Edit,
  Trash2,
  BarChart3,
  Table,
  FileText,
  Eye,
  X,
} from 'lucide-react';
import { getBookingsByOrganization, getResourcesByOrganization } from '@/lib/data/mock-data';
import { useCurrentOrganization } from '@/lib/hooks/useCurrentOrganization';

// Report definition interface
interface ReportDefinition {
  id: string;
  name: string;
  description: string;
  dataSource: 'bookings' | 'resources' | 'payments' | 'guests';
  fields: string[];
  filters: {
    field: string;
    operator: 'equals' | 'contains' | 'greater' | 'less' | 'between' | 'in';
    value: string;
  }[];
  groupBy: string | null;
  sortBy: string | null;
  sortOrder: 'asc' | 'desc';
  createdAt: string;
  updatedAt: string;
  schedule?: {
    enabled: boolean;
    frequency: 'daily' | 'weekly' | 'monthly';
    dayOfWeek?: number;
    dayOfMonth?: number;
    email: string;
  };
}

// Available fields per data source
const dataSourceFields: Record<string, { id: string; label: string; type: string }[]> = {
  bookings: [
    { id: 'confirmationNumber', label: 'Confirmation Number', type: 'text' },
    { id: 'guestName', label: 'Guest Name', type: 'text' },
    { id: 'guestEmail', label: 'Guest Email', type: 'text' },
    { id: 'resourceName', label: 'Resource Name', type: 'text' },
    { id: 'resourceType', label: 'Resource Type', type: 'text' },
    { id: 'startDate', label: 'Check-in Date', type: 'date' },
    { id: 'endDate', label: 'Check-out Date', type: 'date' },
    { id: 'status', label: 'Booking Status', type: 'text' },
    { id: 'paymentStatus', label: 'Payment Status', type: 'text' },
    { id: 'totalAmount', label: 'Total Amount', type: 'number' },
    { id: 'amountPaid', label: 'Amount Paid', type: 'number' },
    { id: 'guestCount', label: 'Guest Count', type: 'number' },
    { id: 'createdAt', label: 'Created Date', type: 'date' },
  ],
  resources: [
    { id: 'name', label: 'Resource Name', type: 'text' },
    { id: 'type', label: 'Resource Type', type: 'text' },
    { id: 'status', label: 'Status', type: 'text' },
    { id: 'maxGuests', label: 'Max Guests', type: 'number' },
    { id: 'basePrice', label: 'Base Price', type: 'number' },
  ],
  payments: [
    { id: 'date', label: 'Payment Date', type: 'date' },
    { id: 'amount', label: 'Amount', type: 'number' },
    { id: 'method', label: 'Payment Method', type: 'text' },
    { id: 'status', label: 'Status', type: 'text' },
    { id: 'bookingId', label: 'Booking ID', type: 'text' },
  ],
  guests: [
    { id: 'name', label: 'Guest Name', type: 'text' },
    { id: 'email', label: 'Email', type: 'text' },
    { id: 'phone', label: 'Phone', type: 'text' },
    { id: 'totalBookings', label: 'Total Bookings', type: 'number' },
    { id: 'totalSpent', label: 'Total Spent', type: 'number' },
  ],
};

const CUSTOM_REPORTS_KEY = 'oms-custom-reports';

export default function CustomReportsPage() {
  const organization = useCurrentOrganization();
  const orgBookings = organization ? getBookingsByOrganization(organization.id) : [];
  const orgResources = organization ? getResourcesByOrganization(organization.id) : [];

  // State
  const [savedReports, setSavedReports] = useState<ReportDefinition[]>([]);
  const [isBuilding, setIsBuilding] = useState(false);
  const [editingReport, setEditingReport] = useState<ReportDefinition | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  // Report builder state
  const [reportName, setReportName] = useState('');
  const [reportDescription, setReportDescription] = useState('');
  const [dataSource, setDataSource] = useState<'bookings' | 'resources' | 'payments' | 'guests'>('bookings');
  const [selectedFields, setSelectedFields] = useState<string[]>(['confirmationNumber', 'guestName', 'status', 'totalAmount']);
  const [filters, setFilters] = useState<{ field: string; operator: 'equals' | 'contains' | 'greater' | 'less' | 'between' | 'in'; value: string }[]>([]);
  const [groupBy, setGroupBy] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Schedule state
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [scheduleFrequency, setScheduleFrequency] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [scheduleDay, setScheduleDay] = useState(1);
  const [scheduleEmail, setScheduleEmail] = useState('');

  // Load saved reports
  useEffect(() => {
    const stored = localStorage.getItem(CUSTOM_REPORTS_KEY);
    if (stored) {
      setSavedReports(JSON.parse(stored));
    }
  }, []);

  // Available fields for current data source
  const availableFields = dataSourceFields[dataSource] || [];

  // Generate preview data
  const previewData = useMemo(() => {
    if (!showPreview || selectedFields.length === 0) return [];

    // Create mock data based on selected fields
    const rows: Record<string, string | number>[] = [];

    if (dataSource === 'bookings') {
      orgBookings.slice(0, 10).forEach((booking) => {
        // Find the resource for this booking
        const resource = orgResources.find(r => r.id === booking.resourceId);
        const row: Record<string, string | number> = {};
        selectedFields.forEach((field) => {
          switch (field) {
            case 'confirmationNumber':
              row[field] = booking.confirmationNumber;
              break;
            case 'guestName':
              row[field] = booking.guestName;
              break;
            case 'guestEmail':
              row[field] = booking.guestEmail;
              break;
            case 'resourceName':
              row[field] = resource?.name || 'Unknown';
              break;
            case 'resourceType':
              row[field] = resource?.typeName || 'Unknown';
              break;
            case 'startDate':
              row[field] = booking.startDate.toLocaleDateString();
              break;
            case 'endDate':
              row[field] = booking.endDate.toLocaleDateString();
              break;
            case 'status':
              row[field] = booking.status;
              break;
            case 'paymentStatus':
              row[field] = booking.paymentStatus || 'pending';
              break;
            case 'totalAmount':
              row[field] = booking.totalAmount || 0;
              break;
            case 'amountPaid':
              row[field] = booking.amountPaid || 0;
              break;
            case 'guestCount':
              row[field] = 1; // Default to 1 as guestCount isn't in MockBooking
              break;
            case 'createdAt':
              row[field] = new Date().toLocaleDateString(); // Default as createdAt isn't in MockBooking
              break;
          }
        });
        rows.push(row);
      });
    } else if (dataSource === 'resources') {
      orgResources.slice(0, 10).forEach((resource) => {
        const row: Record<string, string | number> = {};
        selectedFields.forEach((field) => {
          switch (field) {
            case 'name':
              row[field] = resource.name;
              break;
            case 'type':
              row[field] = resource.typeName || 'Unknown';
              break;
            case 'status':
              row[field] = 'active'; // Default status
              break;
            case 'maxGuests':
              row[field] = resource.capacity || 1;
              break;
            case 'basePrice':
              row[field] = resource.basePrice || 0;
              break;
          }
        });
        rows.push(row);
      });
    }

    // Apply filters (simplified)
    let filteredRows = rows;
    filters.forEach((filter) => {
      if (filter.value) {
        filteredRows = filteredRows.filter((row) => {
          const val = String(row[filter.field] || '').toLowerCase();
          const filterVal = filter.value.toLowerCase();
          switch (filter.operator) {
            case 'equals':
              return val === filterVal;
            case 'contains':
              return val.includes(filterVal);
            default:
              return true;
          }
        });
      }
    });

    return filteredRows;
  }, [showPreview, dataSource, selectedFields, filters, orgBookings, orgResources]);

  // Reset builder form
  const resetBuilder = () => {
    setReportName('');
    setReportDescription('');
    setDataSource('bookings');
    setSelectedFields(['confirmationNumber', 'guestName', 'status', 'totalAmount']);
    setFilters([]);
    setGroupBy('');
    setSortBy('createdAt');
    setSortOrder('desc');
    setScheduleEnabled(false);
    setScheduleFrequency('weekly');
    setScheduleDay(1);
    setScheduleEmail('');
    setEditingReport(null);
    setShowPreview(false);
  };

  // Save report
  const handleSaveReport = () => {
    if (!reportName.trim()) {
      toast.error('Please enter a report name');
      return;
    }
    if (selectedFields.length === 0) {
      toast.error('Please select at least one field');
      return;
    }

    const report: ReportDefinition = {
      id: editingReport?.id || `report-${Date.now()}`,
      name: reportName.trim(),
      description: reportDescription.trim(),
      dataSource,
      fields: selectedFields,
      filters: filters.filter((f) => f.value),
      groupBy: groupBy || null,
      sortBy: sortBy || null,
      sortOrder,
      createdAt: editingReport?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      schedule: scheduleEnabled
        ? {
            enabled: true,
            frequency: scheduleFrequency,
            dayOfWeek: scheduleFrequency === 'weekly' ? scheduleDay : undefined,
            dayOfMonth: scheduleFrequency === 'monthly' ? scheduleDay : undefined,
            email: scheduleEmail,
          }
        : undefined,
    };

    let updatedReports: ReportDefinition[];
    if (editingReport) {
      updatedReports = savedReports.map((r) => (r.id === report.id ? report : r));
    } else {
      updatedReports = [...savedReports, report];
    }

    setSavedReports(updatedReports);
    localStorage.setItem(CUSTOM_REPORTS_KEY, JSON.stringify(updatedReports));
    toast.success(editingReport ? 'Report updated' : 'Report saved');
    resetBuilder();
    setIsBuilding(false);
  };

  // Delete report
  const handleDeleteReport = (reportId: string) => {
    const updatedReports = savedReports.filter((r) => r.id !== reportId);
    setSavedReports(updatedReports);
    localStorage.setItem(CUSTOM_REPORTS_KEY, JSON.stringify(updatedReports));
    toast.success('Report deleted');
  };

  // Edit report
  const handleEditReport = (report: ReportDefinition) => {
    setEditingReport(report);
    setReportName(report.name);
    setReportDescription(report.description);
    setDataSource(report.dataSource);
    setSelectedFields(report.fields);
    setFilters(report.filters.map((f) => ({ ...f })));
    setGroupBy(report.groupBy || '');
    setSortBy(report.sortBy || '');
    setSortOrder(report.sortOrder);
    if (report.schedule) {
      setScheduleEnabled(report.schedule.enabled);
      setScheduleFrequency(report.schedule.frequency);
      setScheduleDay(report.schedule.dayOfWeek || report.schedule.dayOfMonth || 1);
      setScheduleEmail(report.schedule.email);
    }
    setIsBuilding(true);
  };

  // Run/load report for preview
  const handleRunReport = (report: ReportDefinition) => {
    setEditingReport(report);
    setReportName(report.name);
    setReportDescription(report.description);
    setDataSource(report.dataSource);
    setSelectedFields(report.fields);
    setFilters(report.filters.map((f) => ({ ...f })));
    setGroupBy(report.groupBy || '');
    setSortBy(report.sortBy || '');
    setSortOrder(report.sortOrder);
    setIsBuilding(true);
    setShowPreview(true);
  };

  // Export to CSV
  const handleExportCSV = () => {
    if (previewData.length === 0) {
      toast.error('No data to export');
      return;
    }

    const headers = selectedFields.map((f) => {
      const field = availableFields.find((af) => af.id === f);
      return field?.label || f;
    });

    const rows = previewData.map((row) => selectedFields.map((f) => String(row[f] || '')));

    const csv = [headers.join(','), ...rows.map((r) => r.map((c) => `"${c}"`).join(','))].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${reportName || 'report'}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Report exported to CSV');
  };

  // Toggle field selection
  const toggleField = (fieldId: string) => {
    setSelectedFields((prev) =>
      prev.includes(fieldId) ? prev.filter((f) => f !== fieldId) : [...prev, fieldId]
    );
  };

  // Add filter
  const addFilter = () => {
    setFilters((prev) => [...prev, { field: availableFields[0]?.id || '', operator: 'contains', value: '' }]);
  };

  // Operator type for type safety
  type FilterOperator = 'equals' | 'contains' | 'greater' | 'less' | 'between' | 'in';

  // Update filter
  const updateFilter = (index: number, updates: Partial<{ field: string; operator: FilterOperator; value: string }>) => {
    setFilters((prev) => prev.map((f, i) => (i === index ? { ...f, ...updates } : f)));
  };

  // Remove filter
  const removeFilter = (index: number) => {
    setFilters((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/reports"
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Custom Reports</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Build and save custom report definitions
            </p>
          </div>
        </div>
        {!isBuilding && (
          <button
            onClick={() => {
              resetBuilder();
              setIsBuilding(true);
            }}
            className="flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e]"
          >
            <Plus className="h-4 w-4" />
            New Report
          </button>
        )}
      </div>

      {/* Report Builder */}
      {isBuilding && (
        <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              {editingReport ? 'Edit Report' : 'New Report'}
            </h2>
            <button
              onClick={() => {
                resetBuilder();
                setIsBuilding(false);
              }}
              className="p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="space-y-6">
            {/* Report Name & Description */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Report Name *
                </label>
                <input
                  type="text"
                  value={reportName}
                  onChange={(e) => setReportName(e.target.value)}
                  placeholder="My Custom Report"
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-gray-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={reportDescription}
                  onChange={(e) => setReportDescription(e.target.value)}
                  placeholder="Optional description..."
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-gray-100"
                />
              </div>
            </div>

            {/* Data Source */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Data Source
              </label>
              <div className="flex flex-wrap gap-2">
                {Object.keys(dataSourceFields).map((source) => (
                  <button
                    key={source}
                    onClick={() => {
                      setDataSource(source as typeof dataSource);
                      setSelectedFields([]);
                      setFilters([]);
                      setGroupBy('');
                      setSortBy('');
                    }}
                    className={`rounded-lg px-4 py-2 text-sm font-medium ${
                      dataSource === source
                        ? 'bg-[#06251c] text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                  >
                    {source.charAt(0).toUpperCase() + source.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Fields Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Fields to Include
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {availableFields.map((field) => (
                  <label
                    key={field.id}
                    className="flex items-center gap-2 rounded-lg border border-gray-200 dark:border-gray-600 p-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    <input
                      type="checkbox"
                      checked={selectedFields.includes(field.id)}
                      onChange={() => toggleField(field.id)}
                      className="h-4 w-4 rounded border-gray-300 text-[#06251c] focus:ring-[#06251c]"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{field.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Filters */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Filters
                </label>
                <button
                  onClick={addFilter}
                  className="text-sm text-[#06251c] dark:text-green-400 hover:underline flex items-center gap-1"
                >
                  <Plus className="h-3 w-3" /> Add Filter
                </button>
              </div>
              {filters.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-gray-400">No filters applied</p>
              ) : (
                <div className="space-y-2">
                  {filters.map((filter, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <select
                        value={filter.field}
                        onChange={(e) => updateFilter(index, { field: e.target.value })}
                        className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-gray-100"
                      >
                        {availableFields.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                      <select
                        value={filter.operator}
                        onChange={(e) => updateFilter(index, { operator: e.target.value as FilterOperator })}
                        className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-gray-100"
                      >
                        <option value="equals">Equals</option>
                        <option value="contains">Contains</option>
                        <option value="greater">Greater than</option>
                        <option value="less">Less than</option>
                      </select>
                      <input
                        type="text"
                        value={filter.value}
                        onChange={(e) => updateFilter(index, { value: e.target.value })}
                        placeholder="Value..."
                        className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-gray-100"
                      />
                      <button
                        onClick={() => removeFilter(index)}
                        className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Grouping */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Group By
              </label>
              <select
                value={groupBy}
                onChange={(e) => setGroupBy(e.target.value)}
                className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-gray-100"
              >
                <option value="">No grouping</option>
                {availableFields.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Sorting */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Sort By
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-gray-100"
                >
                  <option value="">Default</option>
                  {availableFields.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Sort Order
                </label>
                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-gray-100"
                >
                  <option value="asc">Ascending</option>
                  <option value="desc">Descending</option>
                </select>
              </div>
            </div>

            {/* Schedule */}
            <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">Schedule Report</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Automatically send this report via email
                  </p>
                </div>
                <button
                  onClick={() => setScheduleEnabled(!scheduleEnabled)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    scheduleEnabled ? 'bg-[#06251c]' : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      scheduleEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {scheduleEnabled && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Frequency
                    </label>
                    <select
                      value={scheduleFrequency}
                      onChange={(e) => setScheduleFrequency(e.target.value as 'daily' | 'weekly' | 'monthly')}
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-gray-100"
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  </div>
                  {scheduleFrequency === 'weekly' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Day of Week
                      </label>
                      <select
                        value={scheduleDay}
                        onChange={(e) => setScheduleDay(parseInt(e.target.value))}
                        className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-gray-100"
                      >
                        <option value={0}>Sunday</option>
                        <option value={1}>Monday</option>
                        <option value={2}>Tuesday</option>
                        <option value={3}>Wednesday</option>
                        <option value={4}>Thursday</option>
                        <option value={5}>Friday</option>
                        <option value={6}>Saturday</option>
                      </select>
                    </div>
                  )}
                  {scheduleFrequency === 'monthly' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Day of Month
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={28}
                        value={scheduleDay}
                        onChange={(e) => setScheduleDay(parseInt(e.target.value))}
                        className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-gray-100"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={scheduleEmail}
                      onChange={(e) => setScheduleEmail(e.target.value)}
                      placeholder="admin@example.com"
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-gray-100"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between border-t border-gray-200 dark:border-gray-700 pt-6">
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="flex items-center gap-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600"
              >
                <Eye className="h-4 w-4" />
                {showPreview ? 'Hide Preview' : 'Preview Report'}
              </button>
              <div className="flex items-center gap-2">
                {showPreview && previewData.length > 0 && (
                  <button
                    onClick={handleExportCSV}
                    className="flex items-center gap-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600"
                  >
                    <Download className="h-4 w-4" />
                    Export CSV
                  </button>
                )}
                <button
                  onClick={handleSaveReport}
                  className="flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e]"
                >
                  <Save className="h-4 w-4" />
                  Save Report
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Preview */}
      {showPreview && isBuilding && (
        <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Report Preview</h3>
          {previewData.length === 0 ? (
            <div className="text-center py-8">
              <Table className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {selectedFields.length === 0 ? 'Select fields to preview data' : 'No data matches your filters'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    {selectedFields.map((field) => {
                      const fieldDef = availableFields.find((f) => f.id === field);
                      return (
                        <th
                          key={field}
                          className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                        >
                          {fieldDef?.label || field}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {previewData.map((row, idx) => (
                    <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      {selectedFields.map((field) => (
                        <td
                          key={field}
                          className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100 whitespace-nowrap"
                        >
                          {typeof row[field] === 'number' && field.includes('mount')
                            ? `$${row[field].toFixed(2)}`
                            : row[field]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400 text-right">
                Showing {previewData.length} rows
              </p>
            </div>
          )}
        </div>
      )}

      {/* Saved Reports */}
      {!isBuilding && (
        <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Saved Reports</h2>

          {savedReports.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                No custom reports yet
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                Create your first custom report to analyze your data
              </p>
              <button
                onClick={() => {
                  resetBuilder();
                  setIsBuilding(true);
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e]"
              >
                <Plus className="h-4 w-4" />
                Create Report
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {savedReports.map((report) => (
                <div
                  key={report.id}
                  className="flex items-center justify-between p-4 rounded-lg bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                      <BarChart3 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-gray-100">{report.name}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {report.dataSource.charAt(0).toUpperCase() + report.dataSource.slice(1)} •{' '}
                        {report.fields.length} fields
                        {report.schedule?.enabled && (
                          <>
                            {' '}
                            •{' '}
                            <span className="text-green-600 dark:text-green-400">
                              Scheduled {report.schedule.frequency}
                            </span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleRunReport(report)}
                      className="flex items-center gap-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-600 px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-500"
                    >
                      <Play className="h-3 w-3" />
                      Run
                    </button>
                    <button
                      onClick={() => handleEditReport(report)}
                      className="flex items-center gap-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-600 px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-500"
                    >
                      <Edit className="h-3 w-3" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteReport(report.id)}
                      className="rounded-lg bg-red-100 dark:bg-red-900/30 px-3 py-1.5 text-sm font-medium text-red-700 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
