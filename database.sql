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
    languages JSONB DEFAULT '[]'::jsonb, -- Array of language codes for all participants
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Note: Messages are stored in Firebase Firestore for real-time functionality
-- No need to duplicate in PostgreSQL

-- Table for Audit Logs to track significant actions within an organization.
CREATE TYPE audit_log_action AS ENUM (
    'organization.created',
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

-- First, add the new username column
ALTER TABLE users
ADD COLUMN username TEXT UNIQUE;

-- Next, add the privacy setting column
ALTER TABLE users
ADD COLUMN is_discoverable BOOLEAN DEFAULT true;

-- =================================================================
-- DISCOVERABLE USER INDEXES
-- =================================================================

-- Create index for discoverable users (for user discovery queries)
CREATE INDEX idx_users_is_discoverable ON users(is_discoverable);

-- Create composite index for discoverable users by organization (for org-based discovery)
CREATE INDEX idx_users_discoverable_org ON users(is_discoverable, organization_id) 
WHERE is_discoverable = true;

-- Create composite index for discoverable users by language (for language-based discovery)
CREATE INDEX idx_users_discoverable_language ON users(is_discoverable, preferred_language) 
WHERE is_discoverable = true;

-- Create a table to manage user connections.
CREATE TABLE connections (
    user_id_a TEXT REFERENCES users(id) ON DELETE CASCADE,
    user_id_b TEXT REFERENCES users(id) ON DELETE CASCADE,
    status TEXT NOT NULL CHECK (status IN ('pending', 'accepted', 'blocked')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id_a, user_id_b)
);

-- Create indexes for connections table
CREATE INDEX idx_connections_user_id_a ON connections(user_id_a);
CREATE INDEX idx_connections_user_id_b ON connections(user_id_b);
CREATE INDEX idx_connections_status ON connections(status);

-- Table for direct conversations between connected users
CREATE TABLE conversations (
    id TEXT PRIMARY KEY, -- Format: direct_userId1_userId2 (sorted)
    user_id_a TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    user_id_b TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    UNIQUE(user_id_a, user_id_b)
);

-- Create indexes for conversations table
CREATE INDEX idx_conversations_user_id_a ON conversations(user_id_a);
CREATE INDEX idx_conversations_user_id_b ON conversations(user_id_b);
CREATE INDEX idx_conversations_active ON conversations(is_active);

-- =================================================================
--  GROUP CHAT TABLES (Corrected)
-- =================================================================

-- Stores the core information about each group chat
CREATE TABLE "groups" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "name" VARCHAR(100) NOT NULL,
  -- This now correctly matches the TEXT type of the users.id column
  "created_by" TEXT NOT NULL REFERENCES "users"("id"),
  "created_at" TIMESTAMPTZ DEFAULT NOW()
);

-- A join table to link users and groups (many-to-many relationship)
CREATE TABLE "group_members" (
  "group_id" UUID NOT NULL REFERENCES "groups"("id") ON DELETE CASCADE,
  -- This also correctly matches the TEXT type of the users.id column
  "user_id" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "joined_at" TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY ("group_id", "user_id") -- Ensures a user can only be in a group once
);

-- First, add the new username column
ALTER TABLE users
ADD COLUMN username TEXT UNIQUE;

-- Next, add the privacy setting column
ALTER TABLE users
ADD COLUMN is_discoverable BOOLEAN DEFAULT true;

-- =================================================================
-- DISCOVERABLE USER INDEXES
-- =================================================================

-- Create index for discoverable users (for user discovery queries)
CREATE INDEX idx_users_is_discoverable ON users(is_discoverable);

-- Create composite index for discoverable users by organization (for org-based discovery)
CREATE INDEX idx_users_discoverable_org ON users(is_discoverable, organization_id) 
WHERE is_discoverable = true;

-- Create composite index for discoverable users by language (for language-based discovery)
CREATE INDEX idx_users_discoverable_language ON users(is_discoverable, preferred_language) 
WHERE is_discoverable = true;


-- 1. ALTER the existing users table to remove the direct link to an organization.
ALTER TABLE users DROP COLUMN organization_id;

-- 2. CREATE a new table to manage the many-to-many relationship.
CREATE TABLE organization_members (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    role user_role NOT NULL DEFAULT 'member',
    PRIMARY KEY (user_id, organization_id) -- Ensures a user can join a workspace only once.
);

-- 3. CREATE indexes on the new table for faster queries.
CREATE INDEX idx_organization_members_user_id ON organization_members(user_id);
CREATE INDEX idx_organization_members_organization_id ON organization_members(organization_id);

ALTER TABLE groups
ADD COLUMN organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE;

ALTER TABLE guest_chat_rooms
ADD COLUMN organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE;

CREATE INDEX idx_groups_organization_id ON groups(organization_id);
CREATE INDEX idx_guest_chat_rooms_organization_id ON guest_chat_rooms(organization_id);