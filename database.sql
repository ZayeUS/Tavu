-- First, define a custom type for user roles to ensure data consistency.
CREATE TYPE user_role AS ENUM ('admin', 'member');

-- Table for Organizations (the "B" in B2B). Each company or team is an organization.
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(), -- A unique ID for the organization.
    name VARCHAR(255) NOT NULL,                    -- The name of the company or team.
    plan VARCHAR(50) DEFAULT 'free',               -- Subscription plan: 'free', 'pro', etc.
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Table for Users. Each user belongs to one organization.
CREATE TABLE users (
    id TEXT PRIMARY KEY,                           -- The Firebase UID.
    full_name VARCHAR(255),
    email VARCHAR(255) UNIQUE NOT NULL,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE, -- Links user to their org.
    role user_role NOT NULL DEFAULT 'member',     -- The user's role within the organization.
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Table for inviting new users to an organization.
CREATE TABLE invitations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'member',
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    invited_by_user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
    token TEXT UNIQUE NOT NULL, -- A secure, unique token for the invite link.
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for frequently queried columns to improve performance.
CREATE INDEX idx_users_organization_id ON users(organization_id);
CREATE INDEX idx_invitations_organization_id ON invitations(organization_id);

ALTER TABLE organizations
ADD COLUMN stripe_customer_id TEXT UNIQUE,
ADD COLUMN stripe_subscription_id TEXT UNIQUE,
ADD COLUMN stripe_price_id TEXT,
ADD COLUMN stripe_current_period_end TIMESTAMP WITH TIME ZONE;

ALTER TABLE users
ADD COLUMN onboarding_completed BOOLEAN DEFAULT FALSE,
ADD COLUMN profile_url TEXT;

ALTER TABLE organizations
ADD CONSTRAINT organizations_name_unique UNIQUE (name);

-- First, create a custom type for the different actions that can be logged.
-- This keeps your data clean and consistent.
CREATE TYPE audit_log_action AS ENUM (
    'organization.name.updated',
    'user.invited',
    'user.role.updated',
    'user.removed',
    'user.profile.updated',
    'user.password.changed'
    -- You can add more actions here as your application grows
);

-- Now, create the main table to store the audit logs.
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    actor_id TEXT REFERENCES users(id) ON DELETE SET NULL, -- The user who performed the action. SET NULL keeps the log even if the user is deleted.
    actor_email VARCHAR(255) NOT NULL, -- Stored for easy display without needing a JOIN.
    action audit_log_action NOT NULL, -- The specific action that was performed.
    details JSONB, -- A flexible field to store extra details, like the old vs. new name.
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Add an index on organization_id for fast querying.
CREATE INDEX idx_audit_logs_organization_id ON audit_logs(organization_id);

ALTER TABLE users ALTER COLUMN email DROP NOT NULL;
ALTER TABLE users ALTER COLUMN organization_id DROP NOT NULL;

