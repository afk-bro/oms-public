-- ============================================================================
-- OMS Demo Seed Data
-- ============================================================================
-- Run via: supabase db reset (runs seeds as superuser, bypasses RLS)
-- Or paste into Supabase SQL Editor with service_role key
-- Idempotent: safe to run multiple times
-- ============================================================================

-- Fixed UUIDs:
--   Org:            a0000000-0000-0000-0000-000000000001
--   Resource Types:  b0000000-...-00{1,2,3}
--   Resources:       c0000000-...-00{1..6}
--   Bookings:        d0000000-...-00{1,2,3}
--   Booking Res:     e0000000-...-00{1,2,3}
--   Block:           f0000000-...-001

-- 1. Organization
INSERT INTO organizations (id, name, slug, config)
VALUES (
  'a0000000-0000-0000-0000-000000000001',
  'Pine Valley Campground',
  'pine-valley',
  '{
    "timezone": "America/Denver",
    "currency": "USD",
    "check_in_time": "14:00",
    "check_out_time": "11:00",
    "same_day_bookings": false,
    "max_advance_days": 365,
    "theme": { "primary": "#16a34a", "accent": "#f59e0b" },
    "labels": {
      "resource": "Site",
      "resource_plural": "Sites",
      "booking": "Reservation",
      "guest": "Camper"
    }
  }'::jsonb
)
ON CONFLICT (slug) DO NOTHING;

-- 2. Resource Types
INSERT INTO resource_types (id, organization_id, name, code, color, sort_order, ui_config)
VALUES
  ('b0000000-0000-0000-0000-000000000001',
   'a0000000-0000-0000-0000-000000000001',
   'Tent Campsite', 'tent', '#22c55e', 0,
   '{"duration_unit": "night", "calendar_display": "bar", "show_capacity": true}'::jsonb),
  ('b0000000-0000-0000-0000-000000000002',
   'a0000000-0000-0000-0000-000000000001',
   'RV Site', 'rv', '#3b82f6', 1,
   '{"duration_unit": "night", "calendar_display": "bar", "show_capacity": true}'::jsonb),
  ('b0000000-0000-0000-0000-000000000003',
   'a0000000-0000-0000-0000-000000000001',
   'Rustic Cabin', 'cabin', '#f59e0b', 2,
   '{"duration_unit": "night", "calendar_display": "bar", "show_capacity": true}'::jsonb)
ON CONFLICT (organization_id, code) DO NOTHING;

-- 3. Resources (6 sites)
INSERT INTO resources (id, organization_id, resource_type_id, name, code, capacity, base_price, sort_order)
VALUES
  ('c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001',
   'b0000000-0000-0000-0000-000000000001', 'Site A1', 'site-a1', 6, 35.00, 0),
  ('c0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001',
   'b0000000-0000-0000-0000-000000000001', 'Site A2', 'site-a2', 6, 35.00, 1),
  ('c0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001',
   'b0000000-0000-0000-0000-000000000001', 'Site A3', 'site-a3', 4, 30.00, 2),
  ('c0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001',
   'b0000000-0000-0000-0000-000000000002', 'RV Site 1', 'rv-1', 4, 55.00, 3),
  ('c0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000001',
   'b0000000-0000-0000-0000-000000000002', 'RV Site 2', 'rv-2', 4, 55.00, 4),
  ('c0000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000001',
   'b0000000-0000-0000-0000-000000000003', 'Cabin 1', 'cabin-1', 8, 125.00, 5)
ON CONFLICT (organization_id, code) DO NOTHING;

-- 4. Bookings (3) — relative dates so data stays fresh
INSERT INTO bookings (id, organization_id, confirmation_number, start_at, end_at, status,
  guest_first_name, guest_last_name, guest_email, total_amount, payment_status)
VALUES
  ('d0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001',
   'PV-DEMO-001', NOW() + INTERVAL '1 day', NOW() + INTERVAL '4 days',
   'confirmed', 'John', 'Smith', 'john.smith@example.com', 105.00, 'paid'),
  ('d0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001',
   'PV-DEMO-002', NOW() + INTERVAL '7 days', NOW() + INTERVAL '9 days',
   'pending', 'Sarah', 'Johnson', 'sarah.j@example.com', 110.00, 'deposit_paid'),
  ('d0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001',
   'PV-DEMO-003', NOW() + INTERVAL '14 days', NOW() + INTERVAL '19 days',
   'confirmed', 'Emma', 'Davis', 'emma.d@example.com', 625.00, 'paid')
ON CONFLICT (organization_id, confirmation_number) DO NOTHING;

-- 5. Booking Resources (link bookings → resources)
INSERT INTO booking_resources (id, organization_id, booking_id, resource_id, start_at, end_at)
SELECT v.id, v.org, v.booking, v.resource, v.start_at, v.end_at
FROM (VALUES
  ('e0000000-0000-0000-0000-000000000001'::uuid, 'a0000000-0000-0000-0000-000000000001'::uuid,
   'd0000000-0000-0000-0000-000000000001'::uuid, 'c0000000-0000-0000-0000-000000000001'::uuid,
   NOW() + INTERVAL '1 day', NOW() + INTERVAL '4 days'),
  ('e0000000-0000-0000-0000-000000000002'::uuid, 'a0000000-0000-0000-0000-000000000001'::uuid,
   'd0000000-0000-0000-0000-000000000002'::uuid, 'c0000000-0000-0000-0000-000000000004'::uuid,
   NOW() + INTERVAL '7 days', NOW() + INTERVAL '9 days'),
  ('e0000000-0000-0000-0000-000000000003'::uuid, 'a0000000-0000-0000-0000-000000000001'::uuid,
   'd0000000-0000-0000-0000-000000000003'::uuid, 'c0000000-0000-0000-0000-000000000006'::uuid,
   NOW() + INTERVAL '14 days', NOW() + INTERVAL '19 days')
) AS v(id, org, booking, resource, start_at, end_at)
WHERE NOT EXISTS (SELECT 1 FROM booking_resources br WHERE br.id = v.id);

-- 6. Block (maintenance on Site A2)
INSERT INTO blocks (id, organization_id, resource_id, start_at, end_at, type, notes)
VALUES (
  'f0000000-0000-0000-0000-000000000001',
  'a0000000-0000-0000-0000-000000000001',
  'c0000000-0000-0000-0000-000000000002',
  NOW() + INTERVAL '3 days', NOW() + INTERVAL '5 days',
  'maintenance', 'Scheduled site repairs'
)
ON CONFLICT (id) DO NOTHING;
