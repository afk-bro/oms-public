import { describe, it, expect } from 'vitest';
import { checkAvailability, getAvailabilityCalendar, isResourceAvailable, mockData } from '../availability';

describe('Demo Availability Adapter', () => {
  describe('checkAvailability', () => {
    it('returns available resources for open date range', () => {
      const result = checkAvailability({
        organization_id: 'org-1',
        start_at: '2026-02-01T00:00:00Z',
        end_at: '2026-02-05T00:00:00Z',
      });

      expect(result.available).toBe(true);
      expect(result.available_resources.length).toBeGreaterThan(0);
      expect(result.recommended_resource_id).toBeDefined();
    });

    it('blocks resources with existing bookings', () => {
      // booking-1 is on res-a1 from Jan 5-10
      const result = checkAvailability({
        organization_id: 'org-1',
        start_at: '2026-01-06T00:00:00Z',
        end_at: '2026-01-09T00:00:00Z',
        resource_id: 'res-a1',
      });

      expect(result.available).toBe(false);
      expect(result.blocked_by).toBeDefined();
      expect(result.blocked_by!.some(b => b.type === 'booking')).toBe(true);
    });

    it('blocks resources with maintenance blocks', () => {
      // block-1 is on res-a1 from Jan 20-25
      const result = checkAvailability({
        organization_id: 'org-1',
        start_at: '2026-01-21T00:00:00Z',
        end_at: '2026-01-23T00:00:00Z',
        resource_id: 'res-a1',
      });

      expect(result.available).toBe(false);
      expect(result.blocked_by!.some(b => b.type === 'block')).toBe(true);
    });

    it('filters by resource type', () => {
      const result = checkAvailability({
        organization_id: 'org-1',
        start_at: '2026-03-01T00:00:00Z',
        end_at: '2026-03-05T00:00:00Z',
        resource_type_id: 'type-rv',
      });

      expect(result.available).toBe(true);
      expect(result.available_resources.every(r => r.resource_type_id === 'type-rv')).toBe(true);
    });

    it('filters by guest capacity', () => {
      const result = checkAvailability({
        organization_id: 'org-1',
        start_at: '2026-03-01T00:00:00Z',
        end_at: '2026-03-05T00:00:00Z',
        guest_count: 7,
      });

      // Only res-rv1 (capacity 8) fits 7 guests
      expect(result.available_resources.every(r => r.capacity >= 7)).toBe(true);
    });

    it('enforces minimum stay rule via first-matching-rule', () => {
      // res-a2 is type-tent, should match tent rule (3 nights min)
      const result = checkAvailability({
        organization_id: 'org-1',
        start_at: '2026-03-01T00:00:00Z',
        end_at: '2026-03-02T00:00:00Z', // 1 night
        resource_id: 'res-a2',
      });

      expect(result.available).toBe(false);
      expect(result.blocked_by!.some(b => b.reason.includes('Minimum stay'))).toBe(true);
    });

    it('assigns availability_score of 1.0 for available resources', () => {
      const result = checkAvailability({
        organization_id: 'org-1',
        start_at: '2026-03-01T00:00:00Z',
        end_at: '2026-03-05T00:00:00Z',
      });

      for (const r of result.available_resources) {
        expect(r.availability_score).toBe(1.0);
      }
    });
  });

  describe('getAvailabilityCalendar', () => {
    it('returns day entries for the full month', () => {
      const result = getAvailabilityCalendar({
        organization_id: 'org-1',
        month: 1,
        year: 2026,
      });

      expect(result.days.length).toBe(31);
      expect(result.days[0]!.date).toBe('2026-01-01');
      expect(result.days[30]!.date).toBe('2026-01-31');
    });

    it('shows reduced availability on booked days', () => {
      const result = getAvailabilityCalendar({
        organization_id: 'org-1',
        month: 1,
        year: 2026,
      });

      // Jan 6 has a booking on res-a1
      const jan6 = result.days.find(d => d.date === '2026-01-06')!;
      expect(jan6.available_count).toBeLessThan(jan6.total_count);
    });

    it('includes min_price for available days', () => {
      const result = getAvailabilityCalendar({
        organization_id: 'org-1',
        month: 3,
        year: 2026,
      });

      // March should have no bookings, all resources available
      const mar1 = result.days[0]!;
      expect(mar1.min_price).toBeDefined();
      expect(mar1.min_price!).toBeGreaterThan(0);
    });
  });

  describe('isResourceAvailable', () => {
    it('returns true for available resource', () => {
      const result = isResourceAvailable('res-a2', 'org-1', '2026-03-01T00:00:00Z', '2026-03-05T00:00:00Z');
      expect(result.available).toBe(true);
    });

    it('returns false for booked resource', () => {
      const result = isResourceAvailable('res-a1', 'org-1', '2026-01-06T00:00:00Z', '2026-01-09T00:00:00Z');
      expect(result.available).toBe(false);
      expect(result.blockedBy).toBeDefined();
    });
  });

  describe('mockData', () => {
    it('exports mock data for testing', () => {
      expect(mockData.resources.length).toBeGreaterThan(0);
      expect(mockData.bookings.length).toBeGreaterThan(0);
      expect(mockData.blocks.length).toBeGreaterThan(0);
      expect(mockData.availabilityRules.length).toBeGreaterThan(0);
    });
  });
});
