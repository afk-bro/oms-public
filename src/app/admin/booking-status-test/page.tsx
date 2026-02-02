'use client';

import { useState, useEffect } from 'react';
import {
  ArrowRight,
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
  User,
  AlertTriangle,
  RefreshCw,
  Plus,
  FileText,
} from 'lucide-react';

// Types
interface Booking {
  id: string;
  status: string;
  payment_status: string;
  start_at: string;
  end_at: string;
  guest_name: string;
  confirmation_number: string;
}

interface AuditLog {
  id: string;
  booking_id: string;
  from_status: string | null;
  to_status: string;
  changed_at: string;
  changed_by: string;
  reason?: string;
}

interface TransitionResult {
  success: boolean;
  booking_id: string;
  previous_status: string;
  new_status: string;
  message: string;
  audit_log?: AuditLog;
}

const STATUS_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  draft: { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-300' },
  pending: { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-300' },
  confirmed: { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-300' },
  active: { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-300' },
  completed: { bg: 'bg-gray-100', text: 'text-gray-600', border: 'border-gray-300' },
  cancelled: { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-300' },
  no_show: { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-300' },
};

const STATUS_DESCRIPTIONS: Record<string, string> = {
  draft: 'Booking is being created',
  pending: 'Awaiting payment or confirmation',
  confirmed: 'Payment received, awaiting check-in',
  active: 'Guest has checked in',
  completed: 'Guest has checked out',
  cancelled: 'Booking was cancelled',
  no_show: 'Guest did not arrive',
};

const VALID_TRANSITIONS: Record<string, string[]> = {
  draft: ['pending', 'cancelled'],
  pending: ['confirmed', 'cancelled'],
  confirmed: ['active', 'cancelled', 'no_show'],
  active: ['completed'],
  completed: [],
  cancelled: [],
  no_show: [],
};

export default function BookingStatusTestPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TransitionResult | null>(null);

  // Fetch bookings on mount
  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/bookings');
      const data = await response.json();
      if (data.error) {
        setError(data.error.message);
      } else {
        setBookings(data.data.bookings);
        setAuditLogs(data.data.audit_logs || []);
      }
    } catch (err) {
      setError('Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  const createNewBooking = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guest_name: `Test Guest ${Date.now()}`,
          start_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          end_at: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
        }),
      });
      const data = await response.json();
      if (data.error) {
        setError(data.error.message);
      } else {
        await fetchBookings();
        setSelectedBooking(data.data);
        setResult({
          success: true,
          booking_id: data.data.id,
          previous_status: 'none',
          new_status: 'pending',
          message: 'New booking created with status: pending',
        });
      }
    } catch (err) {
      setError('Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  const transitionStatus = async (
    bookingId: string,
    newStatus: string,
    paymentStatus?: string
  ) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await fetch('/api/bookings/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          booking_id: bookingId,
          new_status: newStatus,
          user_id: 'admin',
          reason: `Test transition to ${newStatus}`,
          payment_status: paymentStatus,
        }),
      });
      const data = await response.json();
      if (data.error) {
        setError(data.error.message);
        setResult({
          success: false,
          booking_id: bookingId,
          previous_status: selectedBooking?.status || '',
          new_status: newStatus,
          message: data.error.message,
        });
      } else {
        await fetchBookings();
        setResult(data.data);
        // Update selected booking
        if (selectedBooking) {
          setSelectedBooking({
            ...selectedBooking,
            status: data.data.new_status,
          });
        }
      }
    } catch (err) {
      setError('Failed to transition status');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    return STATUS_COLORS[status] || STATUS_COLORS.draft;
  };

  const getValidNextStatuses = (status: string) => {
    return VALID_TRANSITIONS[status] || [];
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Booking Status Lifecycle Test
        </h1>
        <p className="text-gray-600">
          Test the booking status state machine and transitions (Test #36)
        </p>
      </div>

      {/* State Machine Diagram */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-6">
        <h2 className="text-lg font-semibold text-purple-900 mb-3 flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Status State Machine
        </h2>
        <div className="grid grid-cols-7 gap-2 text-center">
          {['draft', 'pending', 'confirmed', 'active', 'completed', 'cancelled', 'no_show'].map(
            (status) => {
              const colors = getStatusColor(status) || { bg: 'bg-gray-100', text: 'text-gray-800', border: 'border-gray-300' };
              return (
                <div
                  key={status}
                  className={`${colors.bg} ${colors.text} ${colors.border} border rounded-lg p-2`}
                >
                  <div className="font-medium capitalize text-sm">{status.replace('_', ' ')}</div>
                  <div className="text-xs mt-1 opacity-75">
                    {STATUS_DESCRIPTIONS[status]}
                  </div>
                </div>
              );
            }
          )}
        </div>
        <div className="mt-4 text-sm text-purple-800">
          <strong>Valid Transitions:</strong>
          <ul className="mt-2 space-y-1 text-xs">
            <li>draft → pending, cancelled</li>
            <li>pending → confirmed (requires payment), cancelled</li>
            <li>confirmed → active (check-in), cancelled, no_show</li>
            <li>active → completed (check-out)</li>
            <li className="text-gray-500">completed, cancelled, no_show → (terminal states)</li>
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bookings List */}
        <div className="bg-white border rounded-lg p-6 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Bookings
            </h2>
            <div className="flex gap-2">
              <button
                onClick={fetchBookings}
                disabled={loading}
                className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
              <button
                onClick={createNewBooking}
                disabled={loading}
                className="flex items-center gap-1 px-3 py-1 bg-green-700 text-white rounded-lg hover:bg-green-800 text-sm"
              >
                <Plus className="w-4 h-4" />
                New Booking
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {bookings.map((booking) => {
              const colors = getStatusColor(booking.status) || { bg: 'bg-gray-100', text: 'text-gray-800', border: 'border-gray-300' };
              const isSelected = selectedBooking?.id === booking.id;
              return (
                <button
                  key={booking.id}
                  onClick={() => setSelectedBooking(booking)}
                  className={`w-full text-left p-3 rounded-lg border transition-all ${
                    isSelected
                      ? 'ring-2 ring-green-500 border-green-500'
                      : 'hover:border-gray-400'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-medium text-gray-900 flex items-center gap-2">
                        <User className="w-4 h-4" />
                        {booking.guest_name}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {booking.confirmation_number}
                      </div>
                    </div>
                    <span
                      className={`${colors.bg} ${colors.text} ${colors.border} border px-2 py-1 rounded text-xs font-medium capitalize`}
                    >
                      {booking.status.replace('_', ' ')}
                    </span>
                  </div>
                </button>
              );
            })}
            {bookings.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No bookings. Click &quot;New Booking&quot; to create one.
              </div>
            )}
          </div>
        </div>

        {/* Selected Booking Actions */}
        <div className="bg-white border rounded-lg p-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <ArrowRight className="w-5 h-5" />
            Status Transitions
          </h2>

          {selectedBooking ? (
            <div>
              <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-medium">{selectedBooking.guest_name}</div>
                    <div className="text-sm text-gray-500">
                      {selectedBooking.confirmation_number}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      <Clock className="w-3 h-3 inline mr-1" />
                      {new Date(selectedBooking.start_at).toLocaleDateString()} -{' '}
                      {new Date(selectedBooking.end_at).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`${(getStatusColor(selectedBooking.status) || { bg: 'bg-gray-100', text: 'text-gray-800' }).bg} ${
                        (getStatusColor(selectedBooking.status) || { bg: 'bg-gray-100', text: 'text-gray-800' }).text
                      } px-3 py-1 rounded text-sm font-medium capitalize`}
                    >
                      {selectedBooking.status.replace('_', ' ')}
                    </span>
                    <div className="text-xs text-gray-500 mt-1">
                      Payment: {selectedBooking.payment_status}
                    </div>
                  </div>
                </div>
              </div>

              {/* Available Transitions */}
              <div className="mb-4">
                <div className="text-sm font-medium text-gray-700 mb-2">
                  Available Transitions:
                </div>
                <div className="flex flex-wrap gap-2">
                  {getValidNextStatuses(selectedBooking.status).length > 0 ? (
                    getValidNextStatuses(selectedBooking.status).map((nextStatus) => {
                      const colors = getStatusColor(nextStatus) || { bg: 'bg-gray-100', text: 'text-gray-800', border: 'border-gray-300' };
                      return (
                        <button
                          key={nextStatus}
                          onClick={() => {
                            if (
                              nextStatus === 'confirmed' &&
                              selectedBooking.payment_status === 'pending'
                            ) {
                              // Need to process payment first
                              transitionStatus(selectedBooking.id, nextStatus, 'paid');
                            } else {
                              transitionStatus(selectedBooking.id, nextStatus);
                            }
                          }}
                          disabled={loading}
                          className={`${colors.bg} ${colors.text} ${colors.border} border px-4 py-2 rounded-lg hover:opacity-80 transition-all capitalize disabled:opacity-50`}
                        >
                          → {nextStatus.replace('_', ' ')}
                          {nextStatus === 'confirmed' &&
                            selectedBooking.payment_status === 'pending' && (
                              <span className="text-xs ml-1">(+ payment)</span>
                            )}
                        </button>
                      );
                    })
                  ) : (
                    <div className="text-gray-500 text-sm italic">
                      No transitions available (terminal state)
                    </div>
                  )}
                </div>
              </div>

              {/* Test Invalid Transition */}
              {selectedBooking.status !== 'pending' && (
                <div className="mt-4 p-3 bg-red-50 rounded-lg">
                  <div className="text-sm font-medium text-red-700 mb-2">
                    Test Invalid Transition:
                  </div>
                  <button
                    onClick={() => transitionStatus(selectedBooking.id, 'pending')}
                    disabled={loading}
                    className="bg-red-100 text-red-700 border border-red-300 px-4 py-2 rounded-lg hover:bg-red-200 transition-all text-sm disabled:opacity-50"
                  >
                    Try: → pending (should fail)
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              Select a booking to manage its status
            </div>
          )}
        </div>
      </div>

      {/* Result Display */}
      {(result || error) && (
        <div className="mt-6">
          {result && (
            <div
              className={`border rounded-lg p-4 ${
                result.success
                  ? 'bg-green-50 border-green-200'
                  : 'bg-red-50 border-red-200'
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                {result.success ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-600" />
                )}
                <span
                  className={`font-medium ${
                    result.success ? 'text-green-900' : 'text-red-900'
                  }`}
                >
                  {result.success ? 'Transition Successful' : 'Transition Failed'}
                </span>
              </div>
              <div
                className={`text-sm ${
                  result.success ? 'text-green-700' : 'text-red-700'
                }`}
              >
                {result.message}
              </div>
              {result.success && (
                <div className="mt-2 text-sm text-green-600">
                  {result.previous_status} → {result.new_status}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Audit Log */}
      <div className="mt-6 bg-white border rounded-lg p-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5" />
          Audit Log
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left p-2 font-medium">Time</th>
                <th className="text-left p-2 font-medium">Booking</th>
                <th className="text-left p-2 font-medium">From</th>
                <th className="text-left p-2 font-medium">To</th>
                <th className="text-left p-2 font-medium">By</th>
                <th className="text-left p-2 font-medium">Reason</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.slice(0, 20).map((log) => (
                <tr key={log.id} className="border-t">
                  <td className="p-2 text-gray-600">
                    {new Date(log.changed_at).toLocaleTimeString()}
                  </td>
                  <td className="p-2 font-mono text-xs">{log.booking_id.slice(-8)}</td>
                  <td className="p-2">
                    {log.from_status ? (
                      <span
                        className={`${(getStatusColor(log.from_status) || { bg: 'bg-gray-100', text: 'text-gray-800' }).bg} ${
                          (getStatusColor(log.from_status) || { bg: 'bg-gray-100', text: 'text-gray-800' }).text
                        } px-2 py-0.5 rounded text-xs capitalize`}
                      >
                        {log.from_status}
                      </span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="p-2">
                    <span
                      className={`${(getStatusColor(log.to_status) || { bg: 'bg-gray-100', text: 'text-gray-800' }).bg} ${
                        (getStatusColor(log.to_status) || { bg: 'bg-gray-100', text: 'text-gray-800' }).text
                      } px-2 py-0.5 rounded text-xs capitalize`}
                    >
                      {log.to_status}
                    </span>
                  </td>
                  <td className="p-2 text-gray-600">{log.changed_by}</td>
                  <td className="p-2 text-gray-600">{log.reason || '-'}</td>
                </tr>
              ))}
              {auditLogs.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-4 text-center text-gray-500">
                    No audit log entries yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Test Scenarios */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h2 className="text-lg font-semibold text-blue-900 mb-3">Test Scenarios</h2>
        <ol className="list-decimal list-inside space-y-2 text-sm text-blue-800">
          <li>Create a new booking → Initial status is &apos;pending&apos;</li>
          <li>Process payment → Status changes to &apos;confirmed&apos;</li>
          <li>Check in (when check-in date arrives) → Status changes to &apos;active&apos;</li>
          <li>Check out → Status changes to &apos;completed&apos;</li>
          <li>Try invalid transition (e.g., completed → pending) → Should fail with error</li>
          <li>Create booking and mark as &apos;no_show&apos;</li>
          <li>Verify all transitions are logged in audit log</li>
        </ol>
      </div>
    </div>
  );
}
