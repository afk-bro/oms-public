-- ============================================================================
-- Outdoor Management System - Initial Schema
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- Organizations Table
-- ============================================================================

CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    config JSONB NOT NULL DEFAULT '{}',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for slug lookups
CREATE INDEX idx_organizations_slug ON organizations(slug);

-- ============================================================================
-- User Organizations (Mapping users to orgs with roles)
-- ============================================================================

CREATE TABLE user_organizations (
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('owner', 'admin', 'member')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, organization_id)
);

-- Index for looking up user's organizations
CREATE INDEX idx_user_organizations_user ON user_organizations(user_id);
CREATE INDEX idx_user_organizations_org ON user_organizations(organization_id);

-- ============================================================================
-- Resource Types Table
-- ============================================================================

CREATE TABLE resource_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    code TEXT NOT NULL,
    description TEXT,
    icon TEXT,
    color TEXT NOT NULL DEFAULT '#3b82f6',
    field_schema JSONB NOT NULL DEFAULT '[]',
    booking_field_schema JSONB NOT NULL DEFAULT '[]',
    constraints JSONB NOT NULL DEFAULT '{}',
    booking_constraints JSONB NOT NULL DEFAULT '{}',
    ui_config JSONB NOT NULL DEFAULT '{"duration_unit": "night", "calendar_display": "bar", "show_capacity": true}',
    is_active BOOLEAN NOT NULL DEFAULT true,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (organization_id, code)
);

-- Index for org lookups
CREATE INDEX idx_resource_types_org ON resource_types(organization_id);
CREATE INDEX idx_resource_types_active ON resource_types(organization_id, is_active);

-- ============================================================================
-- Resources Table
-- ============================================================================

CREATE TABLE resources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    resource_type_id UUID NOT NULL REFERENCES resource_types(id) ON DELETE RESTRICT,
    name TEXT NOT NULL,
    code TEXT NOT NULL,
    capacity INTEGER NOT NULL DEFAULT 1,
    base_price DECIMAL(10, 2) NOT NULL DEFAULT 0,
    attributes JSONB NOT NULL DEFAULT '{}',
    policy_overrides JSONB,
    external_ref TEXT,
    image_url TEXT,
    notes TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (organization_id, code)
);

-- Indexes for resource lookups
CREATE INDEX idx_resources_org ON resources(organization_id);
CREATE INDEX idx_resources_type ON resources(organization_id, resource_type_id);
CREATE INDEX idx_resources_active ON resources(organization_id, resource_type_id, is_active);

-- ============================================================================
-- Bookings Table
-- ============================================================================

CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    confirmation_number TEXT NOT NULL,
    start_at TIMESTAMPTZ NOT NULL,
    end_at TIMESTAMPTZ NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('draft', 'pending', 'confirmed', 'active', 'completed', 'cancelled', 'no_show')),
    guest_first_name TEXT NOT NULL,
    guest_last_name TEXT NOT NULL,
    guest_email TEXT NOT NULL,
    guest_phone TEXT,
    guest_address JSONB,
    guest_count_adults INTEGER NOT NULL DEFAULT 1,
    guest_count_children INTEGER NOT NULL DEFAULT 0,
    attributes JSONB NOT NULL DEFAULT '{}',
    notes TEXT,
    admin_notes TEXT,
    total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
    amount_paid DECIMAL(10, 2) NOT NULL DEFAULT 0,
    balance_due DECIMAL(10, 2) GENERATED ALWAYS AS (total_amount - amount_paid) STORED,
    payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'deposit_paid', 'paid', 'refunded', 'pay_on_arrival')),
    policy_snapshot JSONB,
    price_breakdown JSONB NOT NULL DEFAULT '{}',
    stripe_payment_intent_id TEXT,
    session_id TEXT,
    public_edit_token_hash TEXT,
    email_sent_at TIMESTAMPTZ,
    archived_at TIMESTAMPTZ,
    archived_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (organization_id, confirmation_number),
    CHECK (end_at > start_at)
);

-- Indexes for booking lookups
CREATE INDEX idx_bookings_org ON bookings(organization_id);
CREATE INDEX idx_bookings_dates ON bookings(organization_id, start_at, end_at);
CREATE INDEX idx_bookings_status ON bookings(organization_id, status);
CREATE INDEX idx_bookings_confirmation ON bookings(organization_id, confirmation_number);
CREATE INDEX idx_bookings_guest_email ON bookings(organization_id, guest_email);
CREATE INDEX idx_bookings_payment_intent ON bookings(stripe_payment_intent_id);

-- ============================================================================
-- Booking Resources (Junction table for bookings to resources)
-- ============================================================================

CREATE TABLE booking_resources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    resource_id UUID NOT NULL REFERENCES resources(id) ON DELETE RESTRICT,
    start_at TIMESTAMPTZ,
    end_at TIMESTAMPTZ,
    quantity INTEGER NOT NULL DEFAULT 1,
    CHECK (start_at IS NULL OR end_at IS NULL OR end_at > start_at)
);

-- Indexes for booking resource lookups
CREATE INDEX idx_booking_resources_org ON booking_resources(organization_id);
CREATE INDEX idx_booking_resources_booking ON booking_resources(booking_id);
CREATE INDEX idx_booking_resources_resource ON booking_resources(organization_id, resource_id, start_at, end_at);

-- ============================================================================
-- Blocks Table
-- ============================================================================

CREATE TABLE blocks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    resource_id UUID REFERENCES resources(id) ON DELETE CASCADE,
    resource_type_id UUID REFERENCES resource_types(id) ON DELETE CASCADE,
    start_at TIMESTAMPTZ NOT NULL,
    end_at TIMESTAMPTZ NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('maintenance', 'closure', 'private_hold', 'buffer', 'overbooking_prevention')),
    reason_code TEXT,
    notes TEXT,
    is_system_generated BOOLEAN NOT NULL DEFAULT false,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (end_at > start_at)
);

-- Indexes for block lookups
CREATE INDEX idx_blocks_org ON blocks(organization_id);
CREATE INDEX idx_blocks_resource ON blocks(organization_id, resource_id, start_at, end_at);
CREATE INDEX idx_blocks_type ON blocks(organization_id, resource_type_id, start_at, end_at);
CREATE INDEX idx_blocks_dates ON blocks(organization_id, start_at, end_at);

-- ============================================================================
-- Extras Table
-- ============================================================================

CREATE TABLE extras (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL DEFAULT 0,
    category TEXT,
    resource_type_ids UUID[],
    image_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for extras lookups
CREATE INDEX idx_extras_org ON extras(organization_id);
CREATE INDEX idx_extras_active ON extras(organization_id, is_active);

-- ============================================================================
-- Booking Extras (Junction table)
-- ============================================================================

CREATE TABLE booking_extras (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    extra_id UUID NOT NULL REFERENCES extras(id) ON DELETE RESTRICT,
    quantity INTEGER NOT NULL DEFAULT 1,
    price_at_booking DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for booking extras lookups
CREATE INDEX idx_booking_extras_booking ON booking_extras(booking_id);

-- ============================================================================
-- Pricing Rules Table
-- ============================================================================

CREATE TABLE pricing_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    resource_id UUID REFERENCES resources(id) ON DELETE CASCADE,
    resource_type_id UUID REFERENCES resource_types(id) ON DELETE CASCADE,
    rate_type TEXT NOT NULL CHECK (rate_type IN ('per_night', 'per_hour', 'per_person', 'flat')),
    base_rate DECIMAL(10, 2) NOT NULL,
    start_month INTEGER CHECK (start_month >= 1 AND start_month <= 12),
    end_month INTEGER CHECK (end_month >= 1 AND end_month <= 12),
    weekend_multiplier DECIMAL(4, 2) DEFAULT 1.0,
    min_nights_for_discount INTEGER,
    discount_percent DECIMAL(5, 2),
    extra_guest_fee DECIMAL(10, 2),
    priority INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for pricing rule lookups
CREATE INDEX idx_pricing_rules_org ON pricing_rules(organization_id);
CREATE INDEX idx_pricing_rules_resource ON pricing_rules(organization_id, resource_id);
CREATE INDEX idx_pricing_rules_type ON pricing_rules(organization_id, resource_type_id);

-- ============================================================================
-- Booking Policies Table
-- ============================================================================

CREATE TABLE booking_policies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    resource_id UUID REFERENCES resources(id) ON DELETE CASCADE,
    resource_type_id UUID REFERENCES resource_types(id) ON DELETE CASCADE,
    deposit_type TEXT NOT NULL CHECK (deposit_type IN ('full', 'percent', 'fixed')),
    deposit_value DECIMAL(10, 2) NOT NULL,
    due_days_before_start INTEGER,
    cancellation_windows JSONB NOT NULL DEFAULT '[]',
    modification_allowed BOOLEAN NOT NULL DEFAULT true,
    modification_fee DECIMAL(10, 2),
    priority INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for policy lookups
CREATE INDEX idx_booking_policies_org ON booking_policies(organization_id);
CREATE INDEX idx_booking_policies_resource ON booking_policies(organization_id, resource_id);
CREATE INDEX idx_booking_policies_type ON booking_policies(organization_id, resource_type_id);

-- ============================================================================
-- Availability Rules Table
-- ============================================================================

CREATE TABLE availability_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    resource_id UUID REFERENCES resources(id) ON DELETE CASCADE,
    resource_type_id UUID REFERENCES resource_types(id) ON DELETE CASCADE,
    min_duration INTEGER,
    max_duration INTEGER,
    lead_time_hours INTEGER,
    buffer_duration INTEGER,
    allowed_start_days INTEGER[],
    allowed_end_days INTEGER[],
    start_month INTEGER CHECK (start_month >= 1 AND start_month <= 12),
    end_month INTEGER CHECK (end_month >= 1 AND end_month <= 12),
    priority INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for availability rule lookups
CREATE INDEX idx_availability_rules_org ON availability_rules(organization_id);
CREATE INDEX idx_availability_rules_resource ON availability_rules(organization_id, resource_id);
CREATE INDEX idx_availability_rules_type ON availability_rules(organization_id, resource_type_id);

-- ============================================================================
-- Payment Transactions Table
-- ============================================================================

CREATE TABLE payment_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    amount DECIMAL(10, 2) NOT NULL,
    currency TEXT NOT NULL DEFAULT 'USD',
    type TEXT NOT NULL CHECK (type IN ('charge', 'refund', 'adjustment')),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'succeeded', 'failed')),
    stripe_payment_intent_id TEXT,
    stripe_charge_id TEXT,
    error_message TEXT,
    metadata JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for payment transaction lookups
CREATE INDEX idx_payment_transactions_org ON payment_transactions(organization_id);
CREATE INDEX idx_payment_transactions_booking ON payment_transactions(booking_id);
CREATE INDEX idx_payment_transactions_stripe ON payment_transactions(stripe_payment_intent_id);

-- ============================================================================
-- Audit Logs Table
-- ============================================================================

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    old_data JSONB,
    new_data JSONB,
    changed_by UUID REFERENCES auth.users(id),
    ip_address TEXT,
    user_agent TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for audit log lookups
CREATE INDEX idx_audit_logs_org ON audit_logs(organization_id);
CREATE INDEX idx_audit_logs_entity ON audit_logs(organization_id, entity_type, entity_id);
CREATE INDEX idx_audit_logs_date ON audit_logs(organization_id, created_at DESC);

-- ============================================================================
-- Functions
-- ============================================================================

-- Function to get user's organization ID for RLS
CREATE OR REPLACE FUNCTION get_user_organization()
RETURNS UUID AS $$
BEGIN
    RETURN (
        SELECT organization_id
        FROM user_organizations
        WHERE user_id = auth.uid()
        LIMIT 1
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to generate confirmation number
CREATE OR REPLACE FUNCTION generate_confirmation_number(org_id UUID)
RETURNS TEXT AS $$
DECLARE
    new_number TEXT;
    counter INTEGER;
BEGIN
    -- Get count of bookings for this org today
    SELECT COUNT(*) + 1 INTO counter
    FROM bookings
    WHERE organization_id = org_id
    AND DATE(created_at) = CURRENT_DATE;

    -- Generate number: ORG-YYYYMMDD-NNN
    new_number := 'OMS-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(counter::TEXT, 4, '0');

    RETURN new_number;
END;
$$ LANGUAGE plpgsql;

-- Function to check booking overlap
CREATE OR REPLACE FUNCTION check_booking_overlap(
    p_org_id UUID,
    p_resource_id UUID,
    p_start_at TIMESTAMPTZ,
    p_end_at TIMESTAMPTZ,
    p_exclude_booking_id UUID DEFAULT NULL
)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1
        FROM booking_resources br
        JOIN bookings b ON b.id = br.booking_id
        WHERE br.organization_id = p_org_id
        AND br.resource_id = p_resource_id
        AND b.status NOT IN ('cancelled', 'no_show')
        AND (p_exclude_booking_id IS NULL OR b.id != p_exclude_booking_id)
        AND (
            (COALESCE(br.start_at, b.start_at) < p_end_at)
            AND (COALESCE(br.end_at, b.end_at) > p_start_at)
        )
    );
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- Triggers
-- ============================================================================

-- Trigger function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to all relevant tables
CREATE TRIGGER update_organizations_updated_at
    BEFORE UPDATE ON organizations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_resource_types_updated_at
    BEFORE UPDATE ON resource_types
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_resources_updated_at
    BEFORE UPDATE ON resources
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_bookings_updated_at
    BEFORE UPDATE ON bookings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_blocks_updated_at
    BEFORE UPDATE ON blocks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_extras_updated_at
    BEFORE UPDATE ON extras
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_pricing_rules_updated_at
    BEFORE UPDATE ON pricing_rules
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_booking_policies_updated_at
    BEFORE UPDATE ON booking_policies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_availability_rules_updated_at
    BEFORE UPDATE ON availability_rules
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_payment_transactions_updated_at
    BEFORE UPDATE ON payment_transactions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================================
-- Row Level Security (RLS) Policies
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE resource_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE extras ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_extras ENABLE ROW LEVEL SECURITY;
ALTER TABLE pricing_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE availability_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Organizations: Users can only access orgs they belong to
CREATE POLICY "Users can view their organizations"
    ON organizations FOR SELECT
    USING (id IN (SELECT organization_id FROM user_organizations WHERE user_id = auth.uid()));

-- User Organizations: Users can see their own memberships
CREATE POLICY "Users can view their organization memberships"
    ON user_organizations FOR SELECT
    USING (user_id = auth.uid());

-- Resource Types: Users can access resource types in their org
CREATE POLICY "Users can view resource types in their org"
    ON resource_types FOR SELECT
    USING (organization_id IN (SELECT organization_id FROM user_organizations WHERE user_id = auth.uid()));

CREATE POLICY "Admins can manage resource types"
    ON resource_types FOR ALL
    USING (organization_id IN (
        SELECT organization_id FROM user_organizations
        WHERE user_id = auth.uid() AND role IN ('owner', 'admin')
    ));

-- Resources: Users can access resources in their org
CREATE POLICY "Users can view resources in their org"
    ON resources FOR SELECT
    USING (organization_id IN (SELECT organization_id FROM user_organizations WHERE user_id = auth.uid()));

CREATE POLICY "Admins can manage resources"
    ON resources FOR ALL
    USING (organization_id IN (
        SELECT organization_id FROM user_organizations
        WHERE user_id = auth.uid() AND role IN ('owner', 'admin')
    ));

-- Bookings: Users can access bookings in their org
CREATE POLICY "Users can view bookings in their org"
    ON bookings FOR SELECT
    USING (organization_id IN (SELECT organization_id FROM user_organizations WHERE user_id = auth.uid()));

CREATE POLICY "Users can manage bookings in their org"
    ON bookings FOR ALL
    USING (organization_id IN (SELECT organization_id FROM user_organizations WHERE user_id = auth.uid()));

-- Booking Resources
CREATE POLICY "Users can access booking resources in their org"
    ON booking_resources FOR ALL
    USING (organization_id IN (SELECT organization_id FROM user_organizations WHERE user_id = auth.uid()));

-- Blocks: Users can access blocks in their org
CREATE POLICY "Users can view blocks in their org"
    ON blocks FOR SELECT
    USING (organization_id IN (SELECT organization_id FROM user_organizations WHERE user_id = auth.uid()));

CREATE POLICY "Admins can manage blocks"
    ON blocks FOR ALL
    USING (organization_id IN (
        SELECT organization_id FROM user_organizations
        WHERE user_id = auth.uid() AND role IN ('owner', 'admin')
    ));

-- Extras
CREATE POLICY "Users can view extras in their org"
    ON extras FOR SELECT
    USING (organization_id IN (SELECT organization_id FROM user_organizations WHERE user_id = auth.uid()));

CREATE POLICY "Admins can manage extras"
    ON extras FOR ALL
    USING (organization_id IN (
        SELECT organization_id FROM user_organizations
        WHERE user_id = auth.uid() AND role IN ('owner', 'admin')
    ));

-- Booking Extras
CREATE POLICY "Users can access booking extras in their org"
    ON booking_extras FOR ALL
    USING (organization_id IN (SELECT organization_id FROM user_organizations WHERE user_id = auth.uid()));

-- Pricing Rules
CREATE POLICY "Users can view pricing rules in their org"
    ON pricing_rules FOR SELECT
    USING (organization_id IN (SELECT organization_id FROM user_organizations WHERE user_id = auth.uid()));

CREATE POLICY "Admins can manage pricing rules"
    ON pricing_rules FOR ALL
    USING (organization_id IN (
        SELECT organization_id FROM user_organizations
        WHERE user_id = auth.uid() AND role IN ('owner', 'admin')
    ));

-- Booking Policies
CREATE POLICY "Users can view booking policies in their org"
    ON booking_policies FOR SELECT
    USING (organization_id IN (SELECT organization_id FROM user_organizations WHERE user_id = auth.uid()));

CREATE POLICY "Admins can manage booking policies"
    ON booking_policies FOR ALL
    USING (organization_id IN (
        SELECT organization_id FROM user_organizations
        WHERE user_id = auth.uid() AND role IN ('owner', 'admin')
    ));

-- Availability Rules
CREATE POLICY "Users can view availability rules in their org"
    ON availability_rules FOR SELECT
    USING (organization_id IN (SELECT organization_id FROM user_organizations WHERE user_id = auth.uid()));

CREATE POLICY "Admins can manage availability rules"
    ON availability_rules FOR ALL
    USING (organization_id IN (
        SELECT organization_id FROM user_organizations
        WHERE user_id = auth.uid() AND role IN ('owner', 'admin')
    ));

-- Payment Transactions
CREATE POLICY "Users can view payment transactions in their org"
    ON payment_transactions FOR SELECT
    USING (organization_id IN (SELECT organization_id FROM user_organizations WHERE user_id = auth.uid()));

CREATE POLICY "Admins can manage payment transactions"
    ON payment_transactions FOR ALL
    USING (organization_id IN (
        SELECT organization_id FROM user_organizations
        WHERE user_id = auth.uid() AND role IN ('owner', 'admin')
    ));

-- Audit Logs
CREATE POLICY "Users can view audit logs in their org"
    ON audit_logs FOR SELECT
    USING (organization_id IN (SELECT organization_id FROM user_organizations WHERE user_id = auth.uid()));

CREATE POLICY "System can insert audit logs"
    ON audit_logs FOR INSERT
    WITH CHECK (organization_id IN (SELECT organization_id FROM user_organizations WHERE user_id = auth.uid()));
