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