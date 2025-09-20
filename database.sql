-- First, define custom types for user roles and organization types to ensure data consistency.
CREATE TYPE user_role AS ENUM ('admin', 'member');
CREATE TYPE organization_type AS ENUM ('business', 'personal');

-- Table for Organizations. Each workspace, whether a business or a personal group, is an organization.
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL UNIQUE,
    type organization_type NOT NULL DEFAULT 'business', -- Differentiates between B2B and B2C users.
    plan VARCHAR(50) DEFAULT 'free',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    stripe_customer_id TEXT UNIQUE,
    stripe_subscription_id TEXT UNIQUE,
    stripe_price_id TEXT,
    stripe_current_period_end TIMESTAMP WITH TIME ZONE
);

-- Table for Users. Each user belongs to one organization.
CREATE TABLE users (
    id TEXT PRIMARY KEY,                           -- The Firebase UID.
    full_name VARCHAR(255),
    email VARCHAR(255) UNIQUE, -- Kept unique for direct logins.
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    role user_role NOT NULL DEFAULT 'member',
    onboarding_completed BOOLEAN DEFAULT FALSE,
    profile_url TEXT,
    preferred_language VARCHAR(10), -- Stores the user's primary language (e.g., 'en-US', 'es-MX').
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Table for inviting new users to an organization.
CREATE TABLE invitations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'member',
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    invited_by_user_id TEXT REFERENCES users(id) ON DELETE SET NULL, -- Use SET NULL to keep invite history if inviter is deleted.
    token TEXT UNIQUE NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(organization_id, email) -- Prevents sending multiple pending invites to the same email for the same org.
);

-- Table for Guest Chat Rooms - allows users to create temporary chat rooms for family/friends
CREATE TABLE guest_chat_rooms (
    id TEXT PRIMARY KEY, -- 12-character alphanumeric room ID
    name VARCHAR(255) NOT NULL,
    host_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Note: Messages are stored in Firebase Firestore for real-time functionality
-- No need to duplicate in PostgreSQL

-- Table for Audit Logs to track significant actions within an organization.
CREATE TYPE audit_log_action AS ENUM (
    'organization.name.updated',
    'user.invited',
    'user.role.updated',
    'user.removed',
    'user.profile.updated',
    'guest_chat.created',
    'guest_chat.deactivated',
    'user.password.changed'
    -- More actions can be added here as the application grows.
);

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    actor_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    actor_email VARCHAR(255) NOT NULL,
    action audit_log_action NOT NULL,
    details JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for frequently queried columns to improve performance.
CREATE INDEX idx_users_organization_id ON users(organization_id);
CREATE INDEX idx_invitations_organization_id ON invitations(organization_id);
CREATE INDEX idx_audit_logs_organization_id ON audit_logs(organization_id);