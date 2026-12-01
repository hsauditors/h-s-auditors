-- =========================================================================
-- Migration 002: Create sub_services table and extend services table
-- =========================================================================

-- 1. Extend services table with rich reference-page sections
ALTER TABLE services ADD COLUMN IF NOT EXISTS badge_text TEXT;
ALTER TABLE services ADD COLUMN IF NOT EXISTS hero_headline TEXT;
ALTER TABLE services ADD COLUMN IF NOT EXISTS hero_subtitle TEXT;
ALTER TABLE services ADD COLUMN IF NOT EXISTS highlight_cards JSONB DEFAULT '[]'::jsonb;
ALTER TABLE services ADD COLUMN IF NOT EXISTS decision_guide JSONB DEFAULT '[]'::jsonb;
ALTER TABLE services ADD COLUMN IF NOT EXISTS key_figures JSONB DEFAULT '[]'::jsonb;
ALTER TABLE services ADD COLUMN IF NOT EXISTS due_dates JSONB DEFAULT '[]'::jsonb;
ALTER TABLE services ADD COLUMN IF NOT EXISTS faqs JSONB DEFAULT '[]'::jsonb;
ALTER TABLE services ADD COLUMN IF NOT EXISTS latest_updates JSONB DEFAULT '[]'::jsonb;
ALTER TABLE services ADD COLUMN IF NOT EXISTS key_terms JSONB DEFAULT '[]'::jsonb;

-- 2. Create sub_services table
CREATE TABLE IF NOT EXISTS sub_services (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_id TEXT NOT NULL,
    title TEXT NOT NULL,
    slug TEXT NOT NULL,
    short_description TEXT NOT NULL DEFAULT '',
    overview_content TEXT,
    badge_text TEXT,
    hero_headline TEXT,
    hero_subtitle TEXT,
    image_url TEXT,
    highlight_cards JSONB DEFAULT '[]'::jsonb,
    decision_guide JSONB DEFAULT '[]'::jsonb,
    key_figures JSONB DEFAULT '[]'::jsonb,
    due_dates JSONB DEFAULT '[]'::jsonb,
    process_steps JSONB DEFAULT '[]'::jsonb,
    faqs JSONB DEFAULT '[]'::jsonb,
    latest_updates JSONB DEFAULT '[]'::jsonb,
    key_terms JSONB DEFAULT '[]'::jsonb,
    display_order INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    seo_title TEXT,
    seo_description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_sub_services_service_slug UNIQUE (service_id, slug)
);

-- 3. Indexes for fast lookup
CREATE INDEX IF NOT EXISTS idx_sub_services_service_id ON sub_services(service_id);
CREATE INDEX IF NOT EXISTS idx_sub_services_slug ON sub_services(slug);
CREATE INDEX IF NOT EXISTS idx_sub_services_active ON sub_services(is_active);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE sub_services ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies
DROP POLICY IF EXISTS "Public read sub_services" ON sub_services;
CREATE POLICY "Public read sub_services" ON sub_services FOR SELECT TO public USING (is_active = TRUE);

DROP POLICY IF EXISTS "Admin manage sub_services" ON sub_services;
CREATE POLICY "Admin manage sub_services" ON sub_services FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());
