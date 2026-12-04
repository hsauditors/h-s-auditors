import { createClient } from './supabase/server';
import { slugifyTitle } from './utils';
import {
  DEFAULT_TAX_CALCULATORS,
  DEFAULT_TAX_YEAR_CONFIGS,
} from './calculators/defaults';
import {
  SiteSettings,
  NavigationItem,
  HomepageSection,
  HomepageStat,
  Service,
  ServicesBannerData,
  ComplianceDeadline,
  WhyChooseItem,
  AboutContent,
  AboutFeature,
  ValueItem,
  Industry,
  TeamMember,
  Testimonial,
  Career,
  SubServiceEntity,
  UnifiedServiceDetailData,
  HighlightCard,
  DecisionItem,
  KeyFigure,
  DueDateItem,
  ProcessStepItem,
  FAQItem,
  LatestUpdateItem,
  KeyTermItem,
  TaxYearConfig,
  TaxCalculatorItem,
} from '@/types';

export async function getSiteSettings(): Promise<SiteSettings | null> {
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from('site_settings')
      .select('*')
      .limit(1)
      .maybeSingle();

    return data as SiteSettings | null;
  } catch (err) {
    console.warn('Error fetching site_settings from Supabase:', err);
    return null;
  }
}

export async function getNavigationItems(): Promise<NavigationItem[]> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('navigation_items')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    if (error || !data) return [];
    return (data as NavigationItem[])
      .filter((item) => item.href !== '/industries' && item.label?.toLowerCase() !== 'industries')
      .map((item) => (item.label === 'Our Team' ? { ...item, label: 'Team' } : item));
  } catch {
    return [];
  }
}

export async function getHomepageSection(sectionKey: string): Promise<HomepageSection | null> {
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from('homepage_sections')
      .select('*')
      .eq('section_key', sectionKey)
      .eq('is_active', true)
      .limit(1)
      .maybeSingle();

    return data as HomepageSection | null;
  } catch {
    return null;
  }
}

export async function getServicesBanner(): Promise<ServicesBannerData> {
  const defaultBanner: ServicesBannerData = {
    eyebrow: 'OUR SERVICES',
    headline: 'Accounting, Audit & Advisory Services',
    description: 'Explore our core domains below. Each service is delivered with expertise, accuracy and a deep understanding of regulatory requirements to support your business goals.',
    image_url: '/images/service-accounting.jpg',
  };

  try {
    const supabase = createClient();
    const { data } = await supabase
      .from('homepage_sections')
      .select('*')
      .eq('section_key', 'services_banner')
      .eq('is_active', true)
      .limit(1)
      .maybeSingle();

    if (data) {
      return {
        eyebrow: data.eyebrow || defaultBanner.eyebrow,
        headline: data.headline || defaultBanner.headline,
        description: data.description || defaultBanner.description,
        image_url: data.desktop_image_url || data.mobile_image_url || defaultBanner.image_url,
      };
    }
  } catch {}

  return defaultBanner;
}

export async function getHomepageStats(): Promise<HomepageStat[]> {
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from('homepage_stats')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    return (data as HomepageStat[]) || [];
  } catch {
    return [];
  }
}

export async function getServices(): Promise<Service[]> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    if (error || !data) {
      console.warn('Error fetching services from Supabase:', error?.message);
      return [];
    }

    return (data as Service[]) || [];
  } catch (err) {
    console.warn('Failed to query services:', err);
    return [];
  }
}

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  const all = await getServices();
  const direct = all.find((s) => s.slug === slug || s.id === slug);
  if (direct) return direct;

  if (slug === 'gst-filing') return all.find((s) => s.slug === 'gst-compliance') || null;
  if (slug === 'bookkeeping-accounting' || slug === 'bookkeeping-and-accounting') {
    return all.find((s) => s.slug === 'accounting-payroll') || null;
  }
  if (slug === 'business-registration' || slug === 'company-secretarial') {
    return all.find((s) => s.slug === 'business-setup-roc' || s.slug === 'business-set-up-roc') || null;
  }

  return null;
}

export async function getComplianceDeadlines(): Promise<ComplianceDeadline[]> {
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from('compliance_deadlines')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    return (data as ComplianceDeadline[]) || [];
  } catch {
    return [];
  }
}

export async function getWhyChooseItems(): Promise<WhyChooseItem[]> {
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from('why_choose_items')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    return (data as WhyChooseItem[]) || [];
  } catch {
    return [];
  }
}

export async function getAboutContent(): Promise<AboutContent | null> {
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from('about_content')
      .select('*')
      .limit(1)
      .maybeSingle();

    return data as AboutContent | null;
  } catch {
    return null;
  }
}

export async function getAboutFeatures(): Promise<AboutFeature[]> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('about_features')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    if (error || !data) return [];
    return data as AboutFeature[];
  } catch {
    return [];
  }
}

export async function getValues(): Promise<ValueItem[]> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('values')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    if (error || !data) return [];
    return data as ValueItem[];
  } catch {
    return [];
  }
}

export async function getIndustries(): Promise<Industry[]> {
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from('industries')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    return (data as Industry[]) || [];
  } catch {
    return [];
  }
}

export async function getIndustryBySlug(slug: string): Promise<Industry | null> {
  const all = await getIndustries();
  return all.find((ind) => ind.slug === slug || ind.id === slug) || null;
}

export async function getTeamMembers(): Promise<TeamMember[]> {
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from('team_members')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    return (data as TeamMember[]) || [];
  } catch {
    return [];
  }
}

export async function getTestimonials(): Promise<Testimonial[]> {
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from('testimonials')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    return (data as Testimonial[]) || [];
  } catch {
    return [];
  }
}

export async function getCareers(): Promise<Career[]> {
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from('careers')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    return (data as Career[]) || [];
  } catch {
    return [];
  }
}

export interface CareerSettings {
  heading: string;
  description: string;
  button_text: string;
  email?: string;
  is_active?: boolean;
}

export async function getCareerSettings(): Promise<CareerSettings> {
  const defaults: CareerSettings = {
    heading: "Don't see your role above?",
    description: "We are always looking for driven CA finalists, semi-qualified accountants, and tax interns to join our talent pool.",
    button_text: "Send Your CV to info@hsauditors.com",
    email: "info@hsauditors.com",
    is_active: true,
  };

  try {
    const supabase = createClient();
    const { data } = await supabase
      .from('homepage_sections')
      .select('*')
      .eq('section_key', 'talent_pool')
      .limit(1)
      .maybeSingle();

    if (data) {
      return {
        heading: data.headline || defaults.heading,
        description: data.description || defaults.description,
        button_text: data.primary_cta_text || defaults.button_text,
        email: defaults.email,
        is_active: data.is_active ?? true,
      };
    }
  } catch {}

  return defaults;
}

export { slugifyTitle } from './utils';

export async function getSubServices(serviceId?: string): Promise<SubServiceEntity[]> {
  try {
    const supabase = createClient();
    let query = supabase
      .from('sub_services')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    if (serviceId) {
      query = query.eq('service_id', serviceId);
    }

    const { data, error } = await query;
    if (!error && data && data.length > 0) {
      return data as SubServiceEntity[];
    }
  } catch {}

  // Fallback: extract from parent service sub_services json
  if (serviceId) {
    const allServices = await getServices();
    const parent = allServices.find((s) => s.id === serviceId);
    if (parent && Array.isArray((parent as any).sub_services)) {
      return ((parent as any).sub_services as any[]).map((sub: any, idx: number) => ({
        id: sub.id || `sub_${idx}`,
        service_id: parent.id,
        title: sub.title,
        slug: sub.slug || slugifyTitle(sub.title) || sub.id,
        short_description: sub.description || '',
        overview_content: sub.overview_content || sub.description || '',
        badge_text: sub.badge_text || '',
        hero_headline: sub.hero_headline || '',
        hero_subtitle: sub.hero_subtitle || '',
        image_url: sub.image_url || parent.image_url || '',
        highlight_cards: Array.isArray(sub.highlight_cards) ? sub.highlight_cards : [],
        what_we_do: Array.isArray(sub.what_we_do) ? sub.what_we_do : [],
        who_needs_it: Array.isArray(sub.who_needs_it) ? sub.who_needs_it : [],
        decision_guide: Array.isArray(sub.decision_guide) ? sub.decision_guide : [],
        key_figures: Array.isArray(sub.key_figures) ? sub.key_figures : [],
        due_dates: Array.isArray(sub.due_dates) ? sub.due_dates : [],
        process_steps: Array.isArray(sub.process_steps) ? sub.process_steps : [],
        faqs: Array.isArray(sub.faqs) ? sub.faqs : [],
        latest_updates: Array.isArray(sub.latest_updates) ? sub.latest_updates : [],
        key_terms: Array.isArray(sub.key_terms) ? sub.key_terms : [],
        seo_title: sub.seo_title || '',
        seo_description: sub.seo_description || '',
        display_order: idx + 1,
        is_active: true,
      }));
    }
  }

  return [];
}

function normalizeProcessSteps(raw: any): ProcessStepItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((st: any, i: number) => ({
      step: st?.step || i + 1,
      title: typeof st === 'string' ? st : st?.title || '',
      description: typeof st === 'string' ? '' : st?.description || '',
    }))
    .filter((st) => st.title.trim() !== '' || st.description.trim() !== '');
}

export async function getUnifiedServiceData(
  serviceSlug: string,
  subSlug?: string
): Promise<UnifiedServiceDetailData | null> {
  const allServices = await getServices();
  const parentService = await getServiceBySlug(serviceSlug);

  if (!parentService) return null;

  // Extract raw sub-services from database table or JSON column
  const dbSubServices = await getSubServices(parentService.id);
  const jsonSubs: any[] = Array.isArray((parentService as any).sub_services)
    ? (parentService as any).sub_services
    : [];

  const normalizedSubs: SubServiceEntity[] =
    dbSubServices.length > 0
      ? dbSubServices
      : jsonSubs.map((sub: any, idx: number) => ({
          id: sub.id || `sub_${idx}`,
          service_id: parentService.id,
          title: sub.title,
          slug: sub.slug || slugifyTitle(sub.title) || sub.id,
          short_description: sub.description || '',
          overview_content: sub.overview_content || sub.description || '',
          badge_text: sub.badge_text || '',
          hero_headline: sub.hero_headline || '',
          hero_subtitle: sub.hero_subtitle || '',
          image_url: sub.image_url || parentService.image_url || '',
          highlight_cards: Array.isArray(sub.highlight_cards) ? sub.highlight_cards : [],
          decision_guide: Array.isArray(sub.decision_guide) ? sub.decision_guide : [],
          key_figures: Array.isArray(sub.key_figures) ? sub.key_figures : [],
          due_dates: Array.isArray(sub.due_dates) ? sub.due_dates : [],
          process_steps: Array.isArray(sub.process_steps) ? sub.process_steps : [],
          faqs: Array.isArray(sub.faqs) ? sub.faqs : [],
          latest_updates: Array.isArray(sub.latest_updates) ? sub.latest_updates : [],
          key_terms: Array.isArray(sub.key_terms) ? sub.key_terms : [],
          seo_title: sub.seo_title || '',
          seo_description: sub.seo_description || '',
          display_order: idx + 1,
          is_active: true,
        }));

  // Sibling and other services for navigation
  const otherServices = allServices
    .filter((s) => s.id !== parentService.id)
    .map((s) => ({
      id: s.id,
      title: s.title,
      slug: s.slug,
      description: s.short_description || '',
      image_url: s.image_url || undefined,
      href: `/services/${s.slug}`,
    }));

  // Case 1: SUB-SERVICE PAGE
  if (subSlug) {
    const sub = normalizedSubs.find(
      (s) => s.slug === subSlug || s.id === subSlug || slugifyTitle(s.title) === subSlug
    );

    if (!sub) return null;

    const siblingServices = normalizedSubs.map((s) => ({
      id: s.id,
      title: s.title,
      slug: s.slug,
      href: `/services/${parentService.slug}/${s.slug}`,
      isActive: s.id === sub.id,
    }));

    const otherSubServices = normalizedSubs
      .filter((s) => s.id !== sub.id)
      .map((s) => ({
        id: s.id,
        title: s.title,
        slug: s.slug,
        description: s.short_description || '',
        image_url: s.image_url || parentService.image_url || undefined,
        href: `/services/${parentService.slug}/${s.slug}`,
      }));

    return {
      id: sub.id,
      title: sub.title,
      slug: sub.slug,
      parentService: {
        id: parentService.id,
        title: parentService.title,
        slug: parentService.slug,
      },
      badge_text: sub.badge_text || '',
      hero_headline: sub.hero_headline || sub.title,
      hero_subtitle: sub.hero_subtitle || sub.short_description || '',
      image_url: sub.image_url || parentService.image_url || undefined,
      short_description: sub.short_description || '',
      overview_content: sub.overview_content || sub.short_description || '',
      highlight_cards: Array.isArray(sub.highlight_cards) ? sub.highlight_cards : [],
      what_we_do: Array.isArray((sub as any).what_we_do) ? (sub as any).what_we_do : [],
      who_needs_it: Array.isArray((sub as any).who_needs_it) ? (sub as any).who_needs_it : [],
      sub_services: [],
      decision_guide: Array.isArray(sub.decision_guide) ? sub.decision_guide : [],
      key_figures: Array.isArray(sub.key_figures) ? sub.key_figures : [],
      due_dates: Array.isArray(sub.due_dates) ? sub.due_dates : [],
      process_steps: normalizeProcessSteps(sub.process_steps),
      faqs: Array.isArray(sub.faqs) ? sub.faqs : [],
      latest_updates: Array.isArray(sub.latest_updates) ? sub.latest_updates : [],
      key_terms: Array.isArray(sub.key_terms) ? sub.key_terms : [],
      siblingServices,
      otherServices: otherSubServices,
      seo_title: sub.seo_title || `${sub.title} | ${parentService.title} | H&S Auditors`,
      seo_description: sub.seo_description || sub.short_description || parentService.short_description,
    };
  }

  // Case 2: MAIN SERVICE PAGE
  const subServicesList = normalizedSubs.map((s) => ({
    id: s.id,
    title: s.title,
    slug: s.slug,
    description: s.short_description || '',
    image_url: s.image_url || undefined,
    href: `/services/${parentService.slug}/${s.slug}`,
  }));

  const siblingServices = allServices.map((s) => ({
    id: s.id,
    title: s.title,
    slug: s.slug,
    href: `/services/${s.slug}`,
    isActive: s.id === parentService.id,
  }));

  return {
    id: parentService.id,
    title: parentService.title,
    slug: parentService.slug,
    parentService: null,
    badge_text: (parentService as any).badge_text || '',
    hero_headline: (parentService as any).hero_headline || parentService.title,
    hero_subtitle: (parentService as any).hero_subtitle || parentService.short_description || '',
    image_url: parentService.image_url || undefined,
    short_description: parentService.short_description || '',
    overview_content: parentService.long_description || parentService.short_description || '',
    highlight_cards: Array.isArray((parentService as any).highlight_cards)
      ? (parentService as any).highlight_cards
      : [],
    what_we_do: Array.isArray((parentService as any).what_we_do)
      ? (parentService as any).what_we_do
      : [],
    who_needs_it: Array.isArray((parentService as any).who_needs_it)
      ? (parentService as any).who_needs_it
      : [],
    sub_services: subServicesList,
    decision_guide: Array.isArray((parentService as any).decision_guide)
      ? (parentService as any).decision_guide
      : [],
    key_figures: Array.isArray((parentService as any).key_figures)
      ? (parentService as any).key_figures
      : [],
    due_dates: Array.isArray((parentService as any).due_dates)
      ? (parentService as any).due_dates
      : [],
    process_steps: normalizeProcessSteps((parentService as any).process_steps),
    faqs: Array.isArray((parentService as any).faqs) ? (parentService as any).faqs : [],
    latest_updates: Array.isArray((parentService as any).latest_updates)
      ? (parentService as any).latest_updates
      : [],
    key_terms: Array.isArray((parentService as any).key_terms)
      ? (parentService as any).key_terms
      : [],
    siblingServices,
    otherServices,
    seo_title: parentService.seo_title || `${parentService.title} | H&S Auditors`,
    seo_description: parentService.seo_description || parentService.short_description,
  };
}

export async function getTaxYearConfigs(): Promise<TaxYearConfig[]> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('tax_year_configs')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    if (!error && data && data.length > 0) {
      return data as TaxYearConfig[];
    }
  } catch {}

  return DEFAULT_TAX_YEAR_CONFIGS;
}

export async function getTaxCalculators(): Promise<TaxCalculatorItem[]> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('tax_calculators')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    if (!error && data && data.length > 0) {
      const dbMap = new Map((data as TaxCalculatorItem[]).map((c) => [c.slug, c]));
      // Merge DB overrides with default calculator definitions so all 6 slugs remain available
      const mergedDefaults = DEFAULT_TAX_CALCULATORS.map((def) => dbMap.get(def.slug) || def);
      const extraDb = (data as TaxCalculatorItem[]).filter(
        (c) => !DEFAULT_TAX_CALCULATORS.some((def) => def.slug === c.slug)
      );
      return [...mergedDefaults, ...extraDb].sort(
        (a, b) => (a.display_order || 0) - (b.display_order || 0)
      );
    }
  } catch {}

  return DEFAULT_TAX_CALCULATORS;
}

export async function getTaxCalculatorBySlug(slug: string): Promise<TaxCalculatorItem | null> {
  const all = await getTaxCalculators();
  return all.find((c) => c.slug === slug) || null;
}
