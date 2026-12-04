-- =========================================================================
-- Migration 004: Add "What we do" & "Who needs it" sections
-- to services and sub_services
-- =========================================================================

ALTER TABLE services ADD COLUMN IF NOT EXISTS what_we_do JSONB DEFAULT '[]'::jsonb;
ALTER TABLE services ADD COLUMN IF NOT EXISTS who_needs_it JSONB DEFAULT '[]'::jsonb;

ALTER TABLE sub_services ADD COLUMN IF NOT EXISTS what_we_do JSONB DEFAULT '[]'::jsonb;
ALTER TABLE sub_services ADD COLUMN IF NOT EXISTS who_needs_it JSONB DEFAULT '[]'::jsonb;

-- Refresh PostgREST schema cache
NOTIFY pgrst, 'reload schema';
