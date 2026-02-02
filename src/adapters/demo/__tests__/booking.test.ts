import { describe, it, expect, beforeEach } from 'vitest';
import {
  VALID_TRANSITIONS,
  STATUS_DESCRIPTIONS,
  STATUS_COLORS,
  isValidTransition,
  getValidNextStatuses,
  canConfirm,
  canCheckIn,
  canCheckOut,
  canCancel,
  canMarkNoShow,
  transitionStatus,
  processPayment,
  getAuditLog,
  getAllAuditLogs,
  clearAuditLog,
  getBooking,
  getAllBookings,
  createBooking,
} from '../booking';
import type { BookingForStatus } from '../booking';

describe('Demo Booking Adapter', () => {
  beforeEach(() => {
    clearAuditLog();
  });

  describe('state machine constants', () => {
    it('defines transitions for all statuses', () => {
      const statuses = ['draft', 'pending', 'confirmed', 'active', 'completed', 'cancelled', 'no_show'];
      for (const status of statuses) {
        expect(VALID_TRANSITIONS[status as keyof typeof VALID_TRANSITIONS]).toBeDefined();
      }
    });

    it('has terminal states with no transitions', () => {
      expect(VALID_TRANSITIONS.completed).toEqual([]);
      expect(VALID_TRANSITIONS.cancelled).toEqual([]);
      expect(VALID_TRANSITIONS.no_show).toEqual([]);
    });

    it('has descriptions for all statuses', () => {
      expect(Object.keys(STATUS_DESCRIPTIONS).length).toBe(7);
    });

    it('has colors for all statuses', () => {
      expect(Object.keys(STATUS_COLORS).length).toBe(7);
      for (const color of Object.values(STATUS_COLORS)) {
        expect(color.bg).toBeDefined();
        expect(color.text).toBeDefined();
        expect(color.border).toBeDefined();
      }
    });
  });

  describe('isValidTransition', () => {
    it('allows pending -> confirmed', () => {
      expect(isValidTransition('pending', 'confirmed')).toBe(true);
    });

    it('rejects completed -> pending', () => {
      expect(isValidTransition('completed', 'pending')).toBe(false);
    });

    it('allows confirmed -> cancelled', () => {
      expect(isValidTransition('confirmed', 'cancelled')).toBe(true);
    });
  });

  describe('getValidNextStatuses', () => {
    it('returns correct transitions for pending', () => {
      expect(getValidNextStatuses('pending')).toEqual(['confirmed', 'cancelled']);
    });

    it('returns empty array for terminal states', () => {
      expect(getValidNextStatuses('completed')).toEqual([]);
    });
  });

  describe('validation guards', () => {
    const pendingBooking: BookingForStatus = {
      id: 'test-1',
      status: 'pending',
      payment_status: 'pending',
      start_at: '2026-01-15T14:00:00Z',
      end_at: '2026-01-18T11:00:00Z',
      guest_name: 'Test Guest',
      confirmation_number: 'BK-TEST-001',
    };

    it('canConfirm requires payment', () => {
      expect(canConfirm(pendingBooking).allowed).toBe(false);
      expect(canConfirm({ ...pendingBooking, payment_status: 'paid' }).allowed).toBe(true);
    });

    it('canCheckIn requires confirmed status', () => {
      expect(canCheckIn(pendingBooking).allowed).toBe(false);
      expect(canCheckIn({ ...pendingBooking, status: 'confirmed' }).allowed).toBe(true);
    });

    it('canCheckOut requires active status', () => {
      expect(canCheckOut(pendingBooking).allowed).toBe(false);
      expect(canCheckOut({ ...pendingBooking, status: 'active' }).allowed).toBe(true);
    });

    it('canCancel allows draft/pending/confirmed', () => {
      expect(canCancel({ ...pendingBooking, status: 'draft' }).allowed).toBe(true);
      expect(canCancel({ ...pendingBooking, status: 'pending' }).allowed).toBe(true);
      expect(canCancel({ ...pendingBooking, status: 'confirmed' }).allowed).toBe(true);
      expect(canCancel({ ...pendingBooking, status: 'active' }).allowed).toBe(false);
    });

    it('canMarkNoShow requires confirmed status', () => {
      expect(canMarkNoShow(pendingBooking).allowed).toBe(false);
      expect(canMarkNoShow({ ...pendingBooking, status: 'confirmed' }).allowed).toBe(true);
    });
  });

  describe('transitionStatus', () => {
    it('succeeds for valid transition', () => {
      const booking: BookingForStatus = {
        id: 'test-2',
        status: 'pending',
        payment_status: 'paid',
        start_at: '2026-01-15T14:00:00Z',
        end_at: '2026-01-18T11:00:00Z',
        guest_name: 'Test Guest',
        confirmation_number: 'BK-TEST-002',
      };

      const result = transitionStatus(booking, 'confirmed', 'admin-1');
      expect(result.success).toBe(true);
      expect(result.new_status).toBe('confirmed');
      expect(result.audit_log).toBeDefined();
      expect(result.audit_log!.from_status).toBe('pending');
      expect(result.audit_log!.to_status).toBe('confirmed');
    });

    it('fails for invalid transition', () => {
      const booking: BookingForStatus = {
        id: 'test-3',
        status: 'completed',
        payment_status: 'paid',
        start_at: '2026-01-01T14:00:00Z',
        end_at: '2026-01-03T11:00:00Z',
        guest_name: 'Test Guest',
        confirmation_number: 'BK-TEST-003',
      };

      const result = transitionStatus(booking, 'active', 'admin-1');
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('processPayment', () => {
    it('confirms booking after payment', () => {
      const booking: BookingForStatus = {
        id: 'test-4',
        status: 'pending',
        payment_status: 'pending',
        start_at: '2026-01-15T14:00:00Z',
        end_at: '2026-01-18T11:00:00Z',
        guest_name: 'Test Guest',
        confirmation_number: 'BK-TEST-004',
      };

      const result = processPayment(booking, 'paid', 'system');
      expect(result.success).toBe(true);
      expect(result.new_status).toBe('confirmed');
      expect(booking.payment_status).toBe('paid');
    });

    it('rejects payment for non-pending booking', () => {
      const booking: BookingForStatus = {
        id: 'test-5',
        status: 'confirmed',
        payment_status: 'paid',
        start_at: '2026-01-15T14:00:00Z',
        end_at: '2026-01-18T11:00:00Z',
        guest_name: 'Test Guest',
        confirmation_number: 'BK-TEST-005',
      };

      const result = processPayment(booking, 'paid', 'system');
      expect(result.success).toBe(false);
    });
  });

  describe('audit log', () => {
    it('records transitions', () => {
      const booking: BookingForStatus = {
        id: 'test-audit',
        status: 'pending',
        payment_status: 'paid',
        start_at: '2026-01-15T14:00:00Z',
        end_at: '2026-01-18T11:00:00Z',
        guest_name: 'Test Guest',
        confirmation_number: 'BK-TEST-AUDIT',
      };

      transitionStatus(booking, 'confirmed', 'admin-1', 'Payment received');

      const log = getAuditLog('test-audit');
      expect(log.length).toBe(1);
      expect(log[0]!.reason).toBe('Payment received');
    });

    it('getAllAuditLogs returns sorted entries', () => {
      const booking: BookingForStatus = {
        id: 'test-audit-2',
        status: 'pending',
        payment_status: 'paid',
        start_at: '2026-01-15T14:00:00Z',
        end_at: '2026-01-18T11:00:00Z',
        guest_name: 'Test Guest',
        confirmation_number: 'BK-TEST-AUDIT2',
      };

      transitionStatus(booking, 'confirmed', 'admin-1');
      const allLogs = getAllAuditLogs();
      expect(allLogs.length).toBeGreaterThan(0);
    });

    it('clearAuditLog empties the log', () => {
      clearAuditLog();
      expect(getAllAuditLogs().length).toBe(0);
    });
  });

  describe('booking CRUD', () => {
    it('getBooking returns mock booking', () => {
      const booking = getBooking('booking-demo-1');
      expect(booking).toBeDefined();
      expect(booking!.guest_name).toBe('John Smith');
    });

    it('getAllBookings returns all bookings', () => {
      const bookings = getAllBookings();
      expect(bookings.length).toBeGreaterThanOrEqual(3);
    });

    it('createBooking adds new booking and logs it', () => {
      const newBooking = createBooking({
        guest_name: 'New Guest',
        start_at: '2026-02-01T14:00:00Z',
        end_at: '2026-02-03T11:00:00Z',
      });

      expect(newBooking.status).toBe('pending');
      expect(newBooking.guest_name).toBe('New Guest');

      const log = getAuditLog(newBooking.id);
      expect(log.length).toBe(1);
      expect(log[0]!.to_status).toBe('pending');
    });
  });
});
