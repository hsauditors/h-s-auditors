import { Database } from './database';

export type SiteSettings = Database['public']['Tables']['site_settings']['Row'];
export type NavigationItem = Database['public']['Tables']['navigation_items']['Row'];
export type HomepageSection = Database['public']['Tables']['homepage_sections']['Row'];
export type HomepageStat = Database['public']['Tables']['homepage_stats']['Row'];
export type Service = Database['public']['Tables']['services']['Row'];
export type ComplianceDeadline = Database['public']['Tables']['compliance_deadlines']['Row'];
export type WhyChooseItem = Database['public']['Tables']['why_choose_items']['Row'];
export type AboutContent = Database['public']['Tables']['about_content']['Row'];
export type AboutFeature = Database['public']['Tables']['about_features']['Row'];
export type ValueItem = Database['public']['Tables']['values']['Row'];
export type Industry = Database['public']['Tables']['industries']['Row'];
export type TeamMember = Database['public']['Tables']['team_members']['Row'];
export type Testimonial = Database['public']['Tables']['testimonials']['Row'];
export type Career = Database['public']['Tables']['careers']['Row'];
export type Enquiry = Database['public']['Tables']['enquiries']['Row'];
export type MediaItem = Database['public']['Tables']['media']['Row'];
export type AdminProfile = Database['public']['Tables']['admin_profiles']['Row'];

export interface SubService {
  id: string;
  title: string;
  description: string;
  image_url?: string;
  slug?: string;
  badge_text?: string;
  hero_headline?: string;
  hero_subtitle?: string;
  overview_content?: string;
  highlight_cards?: HighlightCard[];
  what_we_do?: string[];
  who_needs_it?: string[];
  decision_guide?: DecisionItem[];
  key_figures?: KeyFigure[];
  due_dates?: DueDateItem[];
  process_steps?: ProcessStepItem[];
  faqs?: FAQItem[];
  latest_updates?: LatestUpdateItem[];
  key_terms?: KeyTermItem[];
  seo_title?: string;
  seo_description?: string;
}

export interface RichServiceContent {
  badge_text?: string;
  hero_headline?: string;
  hero_subtitle?: string;
  overview_content?: string;
  highlight_cards?: HighlightCard[];
  what_we_do?: string[];
  who_needs_it?: string[];
  decision_guide?: DecisionItem[];
  key_figures?: KeyFigure[];
  due_dates?: DueDateItem[];
  process_steps?: ProcessStepItem[];
  faqs?: FAQItem[];
  latest_updates?: LatestUpdateItem[];
  key_terms?: KeyTermItem[];
  seo_title?: string;
  seo_description?: string;
}

export interface HighlightCard {
  value: string;
  label: string;
  subtext?: string;
}

export interface DecisionItem {
  situation: string;
  recommendation: string;
  link?: string;
}

export interface KeyFigure {
  period: string;
  governing_law: string;
  terminology: string;
}

export interface DueDateItem {
  date: string;
  status_badge?: string;
  title: string;
  description: string;
}

export interface ProcessStepItem {
  step?: number;
  title: string;
  description: string;
}

export interface FAQItem {
  q: string;
  a: string;
}

export interface LatestUpdateItem {
  date: string;
  title: string;
  link?: string;
}

export interface KeyTermItem {
  term: string;
  definition: string;
}

export interface SubServiceEntity {
  id: string;
  service_id: string;
  title: string;
  slug: string;
  short_description?: string;
  overview_content?: string;
  badge_text?: string;
  hero_headline?: string;
  hero_subtitle?: string;
  image_url?: string;
  highlight_cards?: HighlightCard[];
  what_we_do?: string[];
  who_needs_it?: string[];
  decision_guide?: DecisionItem[];
  key_figures?: KeyFigure[];
  due_dates?: DueDateItem[];
  process_steps?: ProcessStepItem[];
  faqs?: FAQItem[];
  latest_updates?: LatestUpdateItem[];
  key_terms?: KeyTermItem[];
  display_order?: number;
  is_active?: boolean;
  seo_title?: string;
  seo_description?: string;
  created_at?: string;
  updated_at?: string;
}

export interface UnifiedServiceDetailData {
  id: string;
  title: string;
  slug: string;
  parentService?: {
    id: string;
    title: string;
    slug: string;
  } | null;
  badge_text?: string;
  hero_headline?: string;
  hero_subtitle?: string;
  image_url?: string;
  short_description?: string;
  overview_content?: string;
  highlight_cards?: HighlightCard[];
  what_we_do?: string[];
  who_needs_it?: string[];
  sub_services?: Array<{
    id: string;
    title: string;
    slug: string;
    description?: string;
    image_url?: string;
    href: string;
  }>;
  decision_guide?: DecisionItem[];
  key_figures?: KeyFigure[];
  due_dates?: DueDateItem[];
  process_steps?: ProcessStepItem[];
  faqs?: FAQItem[];
  latest_updates?: LatestUpdateItem[];
  key_terms?: KeyTermItem[];
  siblingServices?: Array<{
    id: string;
    title: string;
    slug: string;
    href: string;
    isActive?: boolean;
  }>;
  otherServices?: Array<{
    id: string;
    title: string;
    slug: string;
    description: string;
    image_url?: string;
    href: string;
  }>;
  seo_title?: string;
  seo_description?: string;
}

export interface ServicesBannerData {
  eyebrow?: string;
  headline?: string;
  description?: string;
  image_url?: string;
}

export interface ServiceWithSubServices extends Omit<Service, 'sub_services'> {
  sub_services?: SubService[];
}

export interface ContactFormData {
  name: string;
  email: string;
  phone: string;
  message: string;
}

export interface TaxSlab {
  upto: number | null; // null means no upper limit (infinity)
  rate: number; // percentage e.g. 5, 10, 15, 20, 25, 30
}

export interface TaxYearRates {
  new_regime_slabs: TaxSlab[];
  new_regime_std_deduction: number;
  new_regime_rebate_limit: number;
  old_regime_slabs: TaxSlab[];
  old_regime_senior_slabs: TaxSlab[];
  old_regime_super_senior_slabs: TaxSlab[];
  old_regime_std_deduction: number;
  old_regime_rebate_limit: number;
  cess_percent: number;
  advance_tax_threshold: number;
  stcg_equity_rate: number;
  ltcg_equity_rate: number;
  ltcg_equity_exemption: number;
  ltcg_other_rate: number;
  gst_rates: number[];
  gratuity_exempt_limit: number;
}

export interface TaxYearConfig {
  id: string;
  year_key: string;
  label: string;
  is_default: boolean;
  is_active: boolean;
  display_order: number;
  config: TaxYearRates;
  created_at?: string;
  updated_at?: string;
}

export interface RateLimitRow {
  col1: string;
  col2: string;
  col3: string;
}

export interface WorkedExampleRow {
  label: string;
  value: string;
  is_total?: boolean;
}

export interface WorkedExampleData {
  title?: string;
  description?: string;
  rows?: WorkedExampleRow[];
}

export interface TaxCalculatorItem {
  id: string;
  slug: string;
  title: string;
  short_description: string;
  hero_headline?: string;
  hero_subtitle?: string;
  icon: string;
  how_it_works?: string;
  rates_and_limits?: RateLimitRow[];
  worked_example?: WorkedExampleData;
  leaves_out?: string[];
  faqs?: FAQItem[];
  key_terms?: KeyTermItem[];
  display_order: number;
  is_active: boolean;
  seo_title?: string;
  seo_description?: string;
  created_at?: string;
  updated_at?: string;
}

