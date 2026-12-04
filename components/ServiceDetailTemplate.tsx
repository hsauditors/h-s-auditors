'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  Phone,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Calendar,
  CheckCircle2,
  FileText,
  Clock,
  Sparkles,
  HelpCircle,
  BookOpen,
} from 'lucide-react';
import { WhatsAppIcon } from './ui/WhatsAppIcon';
import { UnifiedServiceDetailData, SiteSettings } from '@/types';
import { openConsultationModal } from './ConsultationModal';
import { DEFAULT_TAX_CALCULATORS } from '@/lib/calculators/defaults';

interface ServiceDetailTemplateProps {
  data: UnifiedServiceDetailData;
  settings?: SiteSettings | null;
}

export function ServiceDetailTemplate({ data, settings }: ServiceDetailTemplateProps) {
  const [activeSection, setActiveSection] = useState('overview');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [isCarouselPaused, setIsCarouselPaused] = useState(false);

  const otherItems = data.otherServices || [];
  const visibleCount = 3;
  const maxCarouselIndex = Math.max(0, otherItems.length - visibleCount);

  useEffect(() => {
    setCarouselIndex(0);
  }, [data.id]);

  useEffect(() => {
    if (otherItems.length <= visibleCount || isCarouselPaused) return;
    const timer = setInterval(() => {
      setCarouselIndex((prev) => (prev >= maxCarouselIndex ? 0 : prev + 1));
    }, 3500);
    return () => clearInterval(timer);
  }, [otherItems.length, maxCarouselIndex, isCarouselPaused]);

  const phone = settings?.phone || settings?.landline || '+91 94970 82725';
  const whatsappNumber = phone.replace(/[^0-9]/g, '');
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    `Hello H&S Auditors, I would like to consult about ${data.title}.`
  )}`;

  // Table of Contents sections available on this page (numbered dynamically)
  const hasOverview = Boolean(data.overview_content?.trim() || data.short_description?.trim());
  const whatWeDoItems = (data.what_we_do || []).filter((item) => item?.trim());
  const whoNeedsItItems = (data.who_needs_it || []).filter((item) => item?.trim());

  const tocSections = [
    { id: 'overview', title: 'Overview', show: hasOverview },
    { id: 'what-we-do', title: 'What we do', show: whatWeDoItems.length > 0 },
    { id: 'who-needs-it', title: 'Who needs it', show: whoNeedsItItems.length > 0 },
    {
      id: 'sub-services',
      title: `Our ${data.title} Services`,
      show: Boolean(data.sub_services && data.sub_services.length > 0),
    },
    {
      id: 'decision-guide',
      title: 'Which service do you need?',
      show: Boolean(data.decision_guide && data.decision_guide.length > 0),
    },
    {
      id: 'key-figures',
      title: 'Key figures & data',
      show: Boolean(data.key_figures && data.key_figures.length > 0),
    },
    {
      id: 'due-dates',
      title: 'Key due dates',
      show: Boolean(data.due_dates && data.due_dates.length > 0),
    },
    {
      id: 'how-we-work',
      title: 'How we work',
      show: Boolean(data.process_steps && data.process_steps.length > 0),
    },
    {
      id: 'faqs',
      title: 'Frequently asked questions',
      show: Boolean(data.faqs && data.faqs.length > 0),
    },
    {
      id: 'latest-updates',
      title: 'Latest updates',
      show: Boolean(data.latest_updates && data.latest_updates.length > 0),
    },
    {
      id: 'key-terms',
      title: 'Key terms',
      show: Boolean(data.key_terms && data.key_terms.length > 0),
    },
  ]
    .filter((s) => s.show)
    .map((s, idx) => ({
      ...s,
      label: `${String(idx + 1).padStart(2, '0')} ${s.title}`,
    }));

  // Intersection observer to track active section while scrolling
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      for (const section of tocSections) {
        const el = document.getElementById(section.id);
        if (el) {
          const top = el.offsetTop - 140;
          const height = el.offsetHeight;
          if (scrollY >= top && scrollY < top + height) {
            setActiveSection(section.id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [tocSections]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const y = el.getBoundingClientRect().top + window.pageYOffset - 110;
      window.scrollTo({ top: y, behavior: 'smooth' });
      setActiveSection(id);
    }
  };

  return (
    <div className="w-full bg-[#FAF9F6] text-[#2b2d54] pb-20">
      {/* ========================================================================= */}
      {/* 1. HERO & HIGHLIGHTS SECTION */}
      {/* ========================================================================= */}
      <section className="w-full bg-white border-b border-stone-200/70 pt-6 pb-12 sm:pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-2 text-xs text-slate-500 mb-6 font-medium flex-wrap">
            <Link href="/" className="hover:text-[#2b2d54] transition-colors">
              Home
            </Link>
            <span>&gt;</span>
            <Link href="/services" className="hover:text-[#2b2d54] transition-colors">
              Services
            </Link>
            {data.parentService && (
              <>
                <span>&gt;</span>
                <Link
                  href={`/services/${data.parentService.slug}`}
                  className="hover:text-[#2b2d54] transition-colors"
                >
                  {data.parentService.title}
                </Link>
              </>
            )}
            <span>&gt;</span>
            <span className="text-[#2b2d54] font-semibold">{data.title}</span>
          </nav>

          {/* Top Hero Layout: Text on Left, Photography on Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mb-10 sm:mb-12">
            <div className="lg:col-span-7">
              {/* Badge */}
              {data.badge_text && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-wider bg-[#fcdd5e]/25 text-[#2b2d54] mb-3">
                  <Sparkles className="w-3.5 h-3.5 text-[#2b2d54]" />
                  <span>{data.badge_text}</span>
                </div>
              )}

              {/* Headline */}
              <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-[#2b2d54] tracking-tight leading-[1.18] mb-4">
                {data.hero_headline || data.title}
              </h1>

              {/* Subtitle */}
              {data.hero_subtitle && (
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal mb-7 max-w-2xl">
                  {data.hero_subtitle}
                </p>
              )}

              {/* CTA Buttons */}
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white px-5 py-3 rounded-xl text-xs sm:text-sm font-bold shadow-xs hover:shadow-md transition-all cursor-pointer"
                >
                  <WhatsAppIcon variant="white" className="w-4 h-4" />
                  <span>WhatsApp us about {data.title}</span>
                </a>

                <button
                  type="button"
                  onClick={() => openConsultationModal(data.title)}
                  className="inline-flex items-center gap-2 bg-[#2b2d54] hover:bg-[#222443] text-white px-5 py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer"
                >
                  <span>Book a Consultation</span>
                  <ArrowRight className="w-4 h-4 text-[#fcdd5e]" />
                </button>
              </div>
            </div>

            {/* Right Hero Image Card */}
            <div className="lg:col-span-5">
              <div className="relative aspect-[16/10] sm:aspect-[4/3] w-full rounded-2xl overflow-hidden shadow-xl border border-stone-200/80 bg-stone-100 group">
                {data.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={data.image_url}
                    alt={data.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full bg-[#2b2d54] flex items-center justify-center text-white/50">
                    <FileText className="w-16 h-16 stroke-1" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#2b2d54]/30 via-transparent to-transparent pointer-events-none" />
              </div>
            </div>
          </div>

          {/* 4 Highlight Stat Cards Under Hero */}
          {data.highlight_cards && data.highlight_cards.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 pt-4">
              {data.highlight_cards.slice(0, 4).map((card, idx) => (
                <div
                  key={idx}
                  className="bg-[#FAF9F6] border border-stone-200/80 rounded-2xl p-4 sm:p-5 flex flex-col justify-between hover:shadow-md hover:border-[#fcdd5e] transition-all duration-200"
                >
                  <div>
                    <div className="text-[14px] sm:text-[17px] font-bold text-[#2b2d54] tracking-tight leading-tight mb-1">
                      {card.value}
                    </div>
                    <div className="text-[11.5px] sm:text-xs font-semibold text-slate-700 leading-snug mb-1">
                      {card.label}
                    </div>
                  </div>
                  {card.subtext && (
                    <div className="text-[10px] sm:text-[11px] text-slate-500 leading-normal line-clamp-2 mt-1">
                      {card.subtext}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. MAIN SPLIT CONTENT AREA: 8 COLS CONTENT, 4 COLS STICKY SIDEBAR */}
      {/* ========================================================================= */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          
          {/* ===================================================================== */}
          {/* LEFT 8 COLUMNS: ALL CONTENT SECTIONS */}
          {/* ===================================================================== */}
          <main className="lg:col-span-8 space-y-12 sm:space-y-16">
            
            {/* SECTION 01: OVERVIEW */}
            {hasOverview && (
              <section id="overview" className="scroll-mt-28">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-1.5 h-6 bg-[#2b2d54] rounded-full" />
                  <h2 className="text-xl sm:text-2xl font-bold text-[#2b2d54] tracking-tight">
                    Overview
                  </h2>
                </div>
                <div className="bg-white rounded-2xl border border-stone-200/70 p-5 sm:p-7 shadow-xs">
                  <div className="prose prose-slate max-w-none text-xs sm:text-sm text-slate-600 leading-relaxed space-y-3 font-normal">
                    {data.overview_content ? (
                      data.overview_content.split('\n\n').map((paragraph, i) => (
                        <p key={i}>{paragraph}</p>
                      ))
                    ) : (
                      <p>{data.short_description}</p>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* SECTION: WHAT WE DO */}
            {whatWeDoItems.length > 0 && (
              <section id="what-we-do" className="scroll-mt-28">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-1.5 h-6 bg-[#2b2d54] rounded-full" />
                  <h2 className="text-xl sm:text-2xl font-bold text-[#2b2d54] tracking-tight">
                    What we do
                  </h2>
                </div>
                <div className="bg-white rounded-2xl border border-stone-200/70 shadow-xs divide-y divide-stone-100">
                  {whatWeDoItems.map((item, idx) => (
                    <div key={idx} className="px-5 py-3.5 sm:px-6 sm:py-4 flex items-start gap-3">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                      <span className="text-xs sm:text-[13.5px] text-slate-700 leading-relaxed font-normal">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* SECTION: WHO NEEDS IT */}
            {whoNeedsItItems.length > 0 && (
              <section id="who-needs-it" className="scroll-mt-28">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-1.5 h-6 bg-[#2b2d54] rounded-full" />
                  <h2 className="text-xl sm:text-2xl font-bold text-[#2b2d54] tracking-tight">
                    Who needs it
                  </h2>
                </div>
                <div className="bg-white rounded-2xl border border-stone-200/70 shadow-xs divide-y divide-stone-100">
                  {whoNeedsItItems.map((item, idx) => (
                    <div key={idx} className="px-5 py-3.5 sm:px-6 sm:py-4 flex items-start gap-3">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                      <span className="text-xs sm:text-[13.5px] text-slate-700 leading-relaxed font-normal">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* SECTION 02: SUB-SERVICES (If main service page) */}
            {data.sub_services && data.sub_services.length > 0 && (
              <section id="sub-services" className="scroll-mt-28">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-1.5 h-6 bg-[#2b2d54] rounded-full" />
                  <h2 className="text-xl sm:text-2xl font-bold text-[#2b2d54] tracking-tight">
                    Our {data.title} Services
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  {data.sub_services.map((sub) => (
                    <Link
                      key={sub.id}
                      href={sub.href}
                      className="group bg-white rounded-2xl border border-stone-200/70 p-5 shadow-xs hover:shadow-lg hover:border-[#fcdd5e] transition-all duration-200 flex flex-col justify-between"
                    >
                      <div>
                        {sub.image_url && (
                          <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden mb-3 bg-stone-100">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={sub.image_url}
                              alt={sub.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                        )}
                        <h3 className="text-sm sm:text-base font-bold text-[#2b2d54] group-hover:text-[#2b2d54] mb-1.5">
                          {sub.title}
                        </h3>
                        {sub.description && (
                          <p className="text-xs text-slate-500 leading-relaxed line-clamp-3 mb-4">
                            {sub.description}
                          </p>
                        )}
                      </div>
                      <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2b2d54] group-hover:text-[#e6c645] transition-colors mt-2">
                        <span>Learn more</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* SECTION 03: WHICH SERVICE DO YOU NEED? */}
            {data.decision_guide && data.decision_guide.length > 0 && (
              <section id="decision-guide" className="scroll-mt-28">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-1.5 h-6 bg-[#2b2d54] rounded-full" />
                  <h2 className="text-xl sm:text-2xl font-bold text-[#2b2d54] tracking-tight">
                    Which service do you need?
                  </h2>
                </div>
                <div className="bg-white rounded-2xl border border-stone-200/70 overflow-hidden shadow-xs divide-y divide-stone-100">
                  {data.decision_guide.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAF9F6] transition-colors"
                    >
                      <div className="text-xs sm:text-[13px] text-slate-700 font-medium">
                        {item.situation}
                      </div>
                      <div className="flex-shrink-0">
                        {item.link ? (
                          <Link
                            href={item.link}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2b2d54] hover:text-[#e6c645] transition-colors"
                          >
                            <span>{item.recommendation}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openConsultationModal(item.recommendation)}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2b2d54] hover:text-[#e6c645] transition-colors cursor-pointer"
                          >
                            <span>{item.recommendation}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* SECTION 04: KEY FIGURES & DATA */}
            {data.key_figures && data.key_figures.length > 0 && (
              <section id="key-figures" className="scroll-mt-28">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-1.5 h-6 bg-[#2b2d54] rounded-full" />
                  <h2 className="text-xl sm:text-2xl font-bold text-[#2b2d54] tracking-tight">
                    Key figures &amp; data
                  </h2>
                </div>
                <div className="bg-white rounded-2xl border border-stone-200/70 overflow-hidden shadow-xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#FAF9F6] border-b border-stone-200 text-[#2b2d54] font-bold uppercase tracking-wider text-[10.5px]">
                        <tr>
                          <th className="py-3 px-4 sm:px-5">Period</th>
                          <th className="py-3 px-4 sm:px-5">Governing Law</th>
                          <th className="py-3 px-4 sm:px-5">Terminology</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100 font-normal text-slate-700">
                        {data.key_figures.map((row, idx) => (
                          <tr key={idx} className="hover:bg-stone-50/60 transition-colors">
                            <td className="py-3.5 px-4 sm:px-5 font-semibold text-[#2b2d54]">
                              {row.period}
                            </td>
                            <td className="py-3.5 px-4 sm:px-5">{row.governing_law}</td>
                            <td className="py-3.5 px-4 sm:px-5">{row.terminology}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            )}

            {/* SECTION 05: KEY DUE DATES */}
            {data.due_dates && data.due_dates.length > 0 && (
              <section id="due-dates" className="scroll-mt-28">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-1.5 h-6 bg-[#2b2d54] rounded-full" />
                  <h2 className="text-xl sm:text-2xl font-bold text-[#2b2d54] tracking-tight">
                    Key due dates
                  </h2>
                </div>
                <div className="space-y-3">
                  {data.due_dates.map((item, idx) => (
                    <div
                      key={idx}
                      className="bg-white border border-stone-200/70 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 shadow-xs hover:border-[#fcdd5e] transition-colors"
                    >
                      <div className="flex-shrink-0">
                        <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#2b2d54] text-white">
                          <Calendar className="w-3.5 h-3.5 text-[#fcdd5e]" />
                          <span>{item.date}</span>
                        </span>
                      </div>
                      <div className="flex-grow">
                        <div className="text-xs sm:text-[13px] font-bold text-[#2b2d54] mb-0.5">
                          {item.title}
                        </div>
                        <div className="text-[11px] sm:text-xs text-slate-500">
                          {item.description}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* SECTION 06: HOW WE WORK */}
            {data.process_steps && data.process_steps.length > 0 && (
              <section id="how-we-work" className="scroll-mt-28">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-1.5 h-6 bg-[#2b2d54] rounded-full" />
                  <h2 className="text-xl sm:text-2xl font-bold text-[#2b2d54] tracking-tight">
                    How we work
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  {data.process_steps.map((st, idx) => (
                    <div
                      key={idx}
                      className="bg-white border border-stone-200/70 rounded-2xl p-5 shadow-xs flex items-start gap-3.5 hover:shadow-md transition-all duration-200"
                    >
                      <div className="w-8 h-8 rounded-full bg-[#2b2d54] text-[#fcdd5e] font-extrabold text-xs flex items-center justify-center flex-shrink-0">
                        {st.step || idx + 1}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#2b2d54] mb-1">{st.title}</h3>
                        <p className="text-xs text-slate-500 leading-relaxed font-normal">
                          {st.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* SECTION 07: FAQS */}
            {data.faqs && data.faqs.length > 0 && (
              <section id="faqs" className="scroll-mt-28">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-1.5 h-6 bg-[#2b2d54] rounded-full" />
                  <h2 className="text-xl sm:text-2xl font-bold text-[#2b2d54] tracking-tight">
                    Frequently asked questions
                  </h2>
                </div>
                <div className="bg-white rounded-2xl border border-stone-200/70 overflow-hidden shadow-xs divide-y divide-stone-100">
                  {data.faqs.map((faq, idx) => {
                    const isOpen = openFaqIndex === idx;
                    return (
                      <div key={idx} className="transition-colors">
                        <button
                          type="button"
                          onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                          className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 font-bold text-xs sm:text-sm text-[#2b2d54] hover:bg-[#FAF9F6] transition-colors cursor-pointer"
                        >
                          <span>{faq.q}</span>
                          <ChevronDown
                            className={`w-4 h-4 text-slate-400 flex-shrink-0 transition-transform duration-200 ${
                              isOpen ? 'rotate-180 text-[#2b2d54]' : ''
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <div className="px-4 sm:px-5 pb-5 text-xs sm:text-[13px] text-slate-600 leading-relaxed font-normal border-t border-stone-50">
                            {faq.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* SECTION 08: LATEST UPDATES */}
            {data.latest_updates && data.latest_updates.length > 0 && (
              <section id="latest-updates" className="scroll-mt-28">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-1.5 h-6 bg-[#2b2d54] rounded-full" />
                  <h2 className="text-xl sm:text-2xl font-bold text-[#2b2d54] tracking-tight">
                    Latest updates
                  </h2>
                </div>
                <div className="bg-white rounded-2xl border border-stone-200/70 overflow-hidden shadow-xs divide-y divide-stone-100">
                  {data.latest_updates.map((upd, idx) => (
                    <div
                      key={idx}
                      className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 hover:bg-[#FAF9F6] transition-colors"
                    >
                      <div className="text-[11px] font-bold text-slate-400 whitespace-nowrap">
                        {upd.date}
                      </div>
                      <div className="text-xs sm:text-[13px] font-semibold text-[#2b2d54] flex-grow">
                        {upd.title}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* SECTION 09: KEY TERMS */}
            {data.key_terms && data.key_terms.length > 0 && (
              <section id="key-terms" className="scroll-mt-28">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-1.5 h-6 bg-[#2b2d54] rounded-full" />
                  <h2 className="text-xl sm:text-2xl font-bold text-[#2b2d54] tracking-tight">
                    Key terms
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  {data.key_terms.map((term, idx) => (
                    <div
                      key={idx}
                      className="bg-white border border-stone-200/70 rounded-2xl p-5 shadow-xs"
                    >
                      <div className="text-xs sm:text-sm font-bold text-[#2b2d54] mb-1">
                        {term.term}
                      </div>
                      <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed font-normal">
                        {term.definition}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* BOTTOM CTA BANNER */}
            <div className="bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-8 shadow-md flex flex-col sm:flex-row items-center justify-between gap-6">
              <div>
                <h3 className="text-lg sm:text-xl font-extrabold text-[#2b2d54] mb-1">
                  Talk to a CA about {data.title}
                </h3>
                <p className="text-xs text-slate-500 max-w-md">
                  Send us your question directly on WhatsApp. A Chartered Accountant typically replies the same business day.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white px-5 py-3 rounded-xl text-xs font-bold shadow-xs hover:shadow-md transition-all cursor-pointer"
                >
                  <WhatsAppIcon variant="white" className="w-4 h-4" />
                  <span>WhatsApp Us</span>
                </a>
                <a
                  href={`tel:${phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-2 bg-[#FAF9F6] border border-stone-300 hover:bg-stone-100 text-[#2b2d54] px-5 py-3 rounded-xl text-xs font-bold transition-all"
                >
                  <Phone className="w-3.5 h-3.5 text-[#2b2d54]" />
                  <span>Call {phone}</span>
                </a>
              </div>
            </div>

            {/* OTHER THINGS WE DO / MORE SUB-SERVICES CAROUSEL */}
            {otherItems.length > 0 && (
              <section
                className="pt-4"
                onMouseEnter={() => setIsCarouselPaused(true)}
                onMouseLeave={() => setIsCarouselPaused(false)}
              >
                <div className="flex items-end justify-between gap-4 mb-6">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-1">
                      {data.parentService
                        ? `MORE IN ${data.parentService.title.toUpperCase()}`
                        : 'MORE SERVICES'}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#2b2d54]">
                      {data.parentService
                        ? `Other ${data.parentService.title} services`
                        : 'Other things we do'}
                    </h2>
                  </div>

                  {otherItems.length > visibleCount && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setCarouselIndex((prev) => (prev <= 0 ? maxCarouselIndex : prev - 1))
                        }
                        aria-label="Previous services"
                        className="w-8 h-8 rounded-full bg-white border border-stone-200 hover:border-[#2b2d54] text-[#2b2d54] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setCarouselIndex((prev) => (prev >= maxCarouselIndex ? 0 : prev + 1))
                        }
                        aria-label="Next services"
                        className="w-8 h-8 rounded-full bg-white border border-stone-200 hover:border-[#2b2d54] text-[#2b2d54] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Desktop/Tablet 3-Card Auto-Slide Track */}
                <div className="overflow-hidden hidden sm:block">
                  <div
                    className="flex transition-transform duration-500 ease-out"
                    style={{
                      transform: `translateX(-${carouselIndex * (100 / 3)}%)`,
                    }}
                  >
                    {otherItems.map((item) => (
                      <div key={item.id} className="w-1/3 flex-shrink-0 px-2">
                        <Link
                          href={item.href}
                          className="group h-full bg-white rounded-2xl border border-stone-200/70 p-5 shadow-xs hover:shadow-lg hover:border-[#fcdd5e] transition-all duration-200 flex flex-col justify-between"
                        >
                          <div>
                            {item.image_url && (
                              <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden mb-3 bg-stone-100">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={item.image_url}
                                  alt={item.title}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                              </div>
                            )}
                            <h3 className="text-sm font-bold text-[#2b2d54] mb-1 line-clamp-1">
                              {item.title}
                            </h3>
                            <p className="text-xs text-slate-500 leading-relaxed line-clamp-3 mb-3">
                              {item.description}
                            </p>
                          </div>
                          <div className="inline-flex items-center gap-1 text-xs font-bold text-[#2b2d54] group-hover:text-[#e6c645] transition-colors">
                            <span>Learn more</span>
                            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                          </div>
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Mobile Horizontal Scroll Cards */}
                <div className="sm:hidden flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory">
                  {otherItems.map((item) => (
                    <Link
                      key={item.id}
                      href={item.href}
                      className="w-[78%] flex-shrink-0 snap-start group bg-white rounded-2xl border border-stone-200/70 p-4 shadow-xs flex flex-col justify-between"
                    >
                      <div>
                        {item.image_url && (
                          <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden mb-3 bg-stone-100">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.image_url}
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <h3 className="text-sm font-bold text-[#2b2d54] mb-1">{item.title}</h3>
                        <p className="text-xs text-slate-500 leading-relaxed line-clamp-3 mb-3">
                          {item.description}
                        </p>
                      </div>
                      <div className="inline-flex items-center gap-1 text-xs font-bold text-[#2b2d54]">
                        <span>Learn more</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </Link>
                  ))}
                </div>

                {/* Carousel Dots (Desktop) */}
                {otherItems.length > visibleCount && (
                  <div className="hidden sm:flex items-center justify-center gap-1.5 mt-4">
                    {Array.from({ length: maxCarouselIndex + 1 }).map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setCarouselIndex(idx)}
                        aria-label={`Slide ${idx + 1}`}
                        className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                          carouselIndex === idx
                            ? 'w-5 bg-[#2b2d54]'
                            : 'w-1.5 bg-stone-300 hover:bg-stone-400'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </section>
            )}
          </main>

          {/* ===================================================================== */}
          {/* RIGHT 4 COLUMNS: STICKY NAVIGATION & QUICK ACTION SIDEBAR */}
          {/* ===================================================================== */}
          <aside className="lg:col-span-4">
            <div className="sticky top-28 space-y-6">
              
              {/* CARD A: ON THIS PAGE (TABLE OF CONTENTS) */}
              <div className="bg-white rounded-2xl border border-stone-200/70 p-5 shadow-xs">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3 px-2">
                  ON THIS PAGE
                </div>
                <nav className="space-y-1">
                  {tocSections.map((sec) => {
                    const isActive = activeSection === sec.id;
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => scrollToSection(sec.id)}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer ${
                          isActive
                            ? 'bg-[#2b2d54] text-[#fcdd5e] shadow-xs'
                            : 'text-slate-600 hover:text-[#2b2d54] hover:bg-stone-50'
                        }`}
                      >
                        {sec.label}
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* CARD B: TALK TO A CA */}
              <div className="bg-white rounded-2xl border border-stone-200/70 p-5 shadow-xs space-y-3">
                <div>
                  <div className="text-xs font-bold text-[#2b2d54] mb-0.5">Talk to a CA</div>
                  <div className="text-[11px] text-slate-500">
                    A Chartered Accountant usually replies the same business day.
                  </div>
                </div>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
                >
                  <WhatsAppIcon variant="white" className="w-4 h-4" />
                  <span>WhatsApp Us</span>
                </a>

                <a
                  href={`tel:${phone.replace(/\s+/g, '')}`}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#FAF9F6] border border-stone-200 hover:bg-stone-100 text-[#2b2d54] px-4 py-2 rounded-xl text-xs font-bold transition-all"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{phone}</span>
                </a>
              </div>

              {/* CARD C: SIBLING SUB-SERVICES / SERVICES MENU */}
              {data.siblingServices && data.siblingServices.length > 0 && (
                <div className="bg-white rounded-2xl border border-stone-200/70 p-5 shadow-xs">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3 px-2">
                    {data.parentService ? data.parentService.title : data.title}
                  </div>
                  <div className="space-y-1">
                    {data.siblingServices.map((item) => (
                      <Link
                        key={item.id}
                        href={item.href}
                        className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors ${
                          item.isActive
                            ? 'bg-[#2b2d54]/5 text-[#2b2d54] font-bold border-l-2 border-[#2b2d54]'
                            : 'text-slate-600 hover:text-[#2b2d54] hover:bg-stone-50 font-medium'
                        }`}
                      >
                        <span className="truncate pr-2">{item.title}</span>
                        <ArrowRight className="w-3 h-3 text-slate-400 flex-shrink-0" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* CARD D: WORK IT OUT FIRST (TAX CALCULATORS) */}
              <div className="bg-white rounded-2xl border border-stone-200/70 p-5 shadow-xs">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3 px-2">
                  Work it out first
                </div>
                <div className="space-y-1">
                  {DEFAULT_TAX_CALCULATORS.map((calc) => (
                    <Link
                      key={calc.slug}
                      href={`/tax-calculators/${calc.slug}`}
                      className="flex items-center justify-between px-3 py-2 rounded-xl text-xs text-slate-600 hover:text-[#2b2d54] hover:bg-stone-50 font-medium transition-colors"
                    >
                      <span className="truncate pr-2">{calc.title}</span>
                      <ArrowRight className="w-3 h-3 text-slate-400 flex-shrink-0" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
