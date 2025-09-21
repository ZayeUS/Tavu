-- Migration: Add languages field to guest_chat_rooms table
-- This migration adds a JSONB field to store participant languages

-- Add the languages column with a default empty array
ALTER TABLE guest_chat_rooms 
ADD COLUMN IF NOT EXISTS languages JSONB DEFAULT '[]'::jsonb;

-- Update existing rooms to have the host's language
-- This is a best-effort update since we don't have historical data
UPDATE guest_chat_rooms 
SET languages = jsonb_build_array('en')
WHERE languages IS NULL OR languages = '[]'::jsonb;

-- Add a comment to document the field
COMMENT ON COLUMN guest_chat_rooms.languages IS 'Array of language codes for all participants in the chat room';
