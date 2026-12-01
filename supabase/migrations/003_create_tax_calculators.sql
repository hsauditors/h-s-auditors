-- =========================================================================
-- Migration 003: Create tax_year_configs and tax_calculators tables
-- =========================================================================

-- 1. Tax Year Configs (Admin-editable yearly Budget slabs, rates & limits)
CREATE TABLE IF NOT EXISTS tax_year_configs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    year_key TEXT NOT NULL UNIQUE,
    label TEXT NOT NULL,
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    display_order INT NOT NULL DEFAULT 0,
    config JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tax_year_configs_active ON tax_year_configs(is_active);

ALTER TABLE tax_year_configs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read tax_year_configs" ON tax_year_configs;
CREATE POLICY "Public read tax_year_configs" ON tax_year_configs FOR SELECT TO public USING (is_active = TRUE);

DROP POLICY IF EXISTS "Admin manage tax_year_configs" ON tax_year_configs;
CREATE POLICY "Admin manage tax_year_configs" ON tax_year_configs FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());

-- 2. Tax Calculators CMS Content (Page content for each dedicated calculator)
CREATE TABLE IF NOT EXISTS tax_calculators (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    short_description TEXT NOT NULL DEFAULT '',
    hero_headline TEXT,
    hero_subtitle TEXT,
    icon TEXT NOT NULL DEFAULT 'Calculator',
    how_it_works TEXT,
    rates_and_limits JSONB DEFAULT '[]'::jsonb,
    worked_example JSONB DEFAULT '{}'::jsonb,
    leaves_out JSONB DEFAULT '[]'::jsonb,
    faqs JSONB DEFAULT '[]'::jsonb,
    key_terms JSONB DEFAULT '[]'::jsonb,
    display_order INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    seo_title TEXT,
    seo_description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tax_calculators_slug ON tax_calculators(slug);
CREATE INDEX IF NOT EXISTS idx_tax_calculators_active ON tax_calculators(is_active);

ALTER TABLE tax_calculators ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read tax_calculators" ON tax_calculators;
CREATE POLICY "Public read tax_calculators" ON tax_calculators FOR SELECT TO public USING (is_active = TRUE);

DROP POLICY IF EXISTS "Admin manage tax_calculators" ON tax_calculators;
CREATE POLICY "Admin manage tax_calculators" ON tax_calculators FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());
