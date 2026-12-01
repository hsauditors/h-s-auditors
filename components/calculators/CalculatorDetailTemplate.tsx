'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ChevronDown,
  Phone,
} from 'lucide-react';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';
import { TaxCalculatorItem, TaxYearConfig, SiteSettings } from '@/types';
import { CalculatorWidget } from './CalculatorWidgets';

interface CalculatorDetailTemplateProps {
  calculator: TaxCalculatorItem;
  allCalculators: TaxCalculatorItem[];
  yearConfigs: TaxYearConfig[];
  settings?: SiteSettings | null;
}

export function CalculatorDetailTemplate({
  calculator,
  allCalculators,
  yearConfigs,
  settings,
}: CalculatorDetailTemplateProps) {
  const [activeSection, setActiveSection] = useState('how-it-works');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const phone = settings?.phone || settings?.landline || '+91 94970 82725';
  const whatsappNumber = phone.replace(/[^0-9]/g, '');
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    `Hello H&S Auditors, I have a question about ${calculator.title}.`
  )}`;

  const hasHowItWorks = Boolean(calculator.how_it_works?.trim());
  const hasRates = Boolean(calculator.rates_and_limits && calculator.rates_and_limits.length > 0);
  const hasWorkedExample = Boolean(
    calculator.worked_example &&
      (calculator.worked_example.description?.trim() ||
        (calculator.worked_example.rows && calculator.worked_example.rows.length > 0))
  );
  const hasLeavesOut = Boolean(calculator.leaves_out && calculator.leaves_out.length > 0);
  const hasFaqs = Boolean(calculator.faqs && calculator.faqs.length > 0);
  const hasKeyTerms = Boolean(calculator.key_terms && calculator.key_terms.length > 0);

  const tocSections = [
    { id: 'how-it-works', label: '01 How the calculation works', show: hasHowItWorks },
    { id: 'rates-limits', label: '02 Rates and limits', show: hasRates },
    { id: 'worked-example', label: '03 Worked example', show: hasWorkedExample },
    { id: 'leaves-out', label: '04 What this calculator leaves out', show: hasLeavesOut },
    { id: 'faqs', label: '05 Frequently asked questions', show: hasFaqs },
    { id: 'key-terms', label: '06 Key terms', show: hasKeyTerms },
  ].filter((s) => s.show);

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

  const otherCalculators = allCalculators.filter((c) => c.slug !== calculator.slug);

  return (
    <div className="w-full bg-[#FAF9F6] text-[#2b2d54] pb-20">
      {/* ========================================================================= */}
      {/* 1. HERO HEADER & INTERACTIVE CALCULATOR WIDGET                            */}
      {/* ========================================================================= */}
      <section className="w-full bg-gradient-to-b from-white via-white to-[#FAF9F6] pt-6 pb-10 sm:pb-12 border-b border-stone-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-2 text-xs text-slate-500 mb-5 font-medium flex-wrap">
            <Link href="/" className="hover:text-[#2b2d54] transition-colors">
              Home
            </Link>
            <span>&gt;</span>
            <Link href="/tax-calculators" className="hover:text-[#2b2d54] transition-colors">
              Tax Calculators
            </Link>
            <span>&gt;</span>
            <span className="text-[#2b2d54] font-semibold">{calculator.title}</span>
          </nav>

          {/* Headline & Intro */}
          <div className="max-w-3xl mb-8">
            <h1 className="text-2xl sm:text-4xl lg:text-[40px] font-extrabold text-[#2b2d54] tracking-tight leading-[1.18] mb-3">
              {calculator.hero_headline || calculator.title}
            </h1>
            {(calculator.hero_subtitle || calculator.short_description) && (
              <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed font-normal">
                {calculator.hero_subtitle || calculator.short_description}
              </p>
            )}
          </div>

          {/* Interactive Calculator Card */}
          <CalculatorWidget
            slug={calculator.slug}
            title={calculator.title}
            yearConfigs={yearConfigs}
            whatsappUrl={whatsappUrl}
          />
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. CMS EXPLANATIONS & STICKY SIDEBAR                                      */}
      {/* ========================================================================= */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* LEFT 8 COLUMNS: CMS CONTENT */}
          <main className="lg:col-span-8 space-y-12">
            {/* 01. HOW THE CALCULATION WORKS */}
            {hasHowItWorks && (
              <section id="how-it-works" className="scroll-mt-28">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-1.5 h-6 bg-[#2b2d54] rounded-full" />
                  <h2 className="text-xl sm:text-2xl font-bold text-[#2b2d54] tracking-tight">
                    How the calculation works
                  </h2>
                </div>
                <div className="bg-white rounded-2xl border border-stone-200/70 p-5 sm:p-7 shadow-xs">
                  <div className="prose prose-slate max-w-none text-xs sm:text-sm text-slate-600 leading-relaxed space-y-3 font-normal">
                    {calculator.how_it_works!.split('\n\n').map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* 02. RATES AND LIMITS */}
            {hasRates && (
              <section id="rates-limits" className="scroll-mt-28">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-1.5 h-6 bg-[#2b2d54] rounded-full" />
                  <h2 className="text-xl sm:text-2xl font-bold text-[#2b2d54] tracking-tight">
                    Rates and limits
                  </h2>
                </div>
                <div className="bg-white rounded-2xl border border-stone-200/70 overflow-hidden shadow-xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <tbody className="divide-y divide-stone-100 text-slate-700">
                        {calculator.rates_and_limits!.map((row, idx) => (
                          <tr
                            key={idx}
                            className={
                              idx === 0
                                ? 'bg-[#FAF9F6] text-[#2b2d54] font-bold uppercase tracking-wider text-[10.5px]'
                                : 'hover:bg-stone-50/60 transition-colors'
                            }
                          >
                            <td className="py-3 px-4 sm:px-5 font-semibold text-[#2b2d54]">
                              {row.col1}
                            </td>
                            <td className="py-3 px-4 sm:px-5">{row.col2}</td>
                            <td className="py-3 px-4 sm:px-5">{row.col3}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            )}

            {/* 03. WORKED EXAMPLE */}
            {hasWorkedExample && (
              <section id="worked-example" className="scroll-mt-28">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-1.5 h-6 bg-[#2b2d54] rounded-full" />
                  <h2 className="text-xl sm:text-2xl font-bold text-[#2b2d54] tracking-tight">
                    Worked example
                  </h2>
                </div>
                <div className="space-y-4">
                  {calculator.worked_example?.description && (
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {calculator.worked_example.description}
                    </p>
                  )}
                  {calculator.worked_example?.rows &&
                    calculator.worked_example.rows.length > 0 && (
                      <div className="bg-white rounded-2xl border border-stone-200/70 overflow-hidden shadow-xs">
                        {calculator.worked_example.title && (
                          <div className="px-5 py-3 bg-[#FAF9F6] border-b border-stone-200/70 text-xs font-bold text-[#2b2d54]">
                            {calculator.worked_example.title}
                          </div>
                        )}
                        <div className="divide-y divide-stone-100">
                          {calculator.worked_example.rows.map((r, idx) => (
                            <div
                              key={idx}
                              className={`px-5 py-3 flex items-center justify-between gap-4 text-xs ${
                                r.is_total
                                  ? 'font-extrabold text-[#2b2d54] bg-[#FAF9F6]/60'
                                  : 'text-slate-700'
                              }`}
                            >
                              <span>{r.label}</span>
                              <span className="font-semibold text-[#2b2d54] whitespace-nowrap">
                                {r.value}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                </div>
              </section>
            )}

            {/* 04. WHAT THIS CALCULATOR LEAVES OUT */}
            {hasLeavesOut && (
              <section id="leaves-out" className="scroll-mt-28">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-1.5 h-6 bg-[#2b2d54] rounded-full" />
                  <h2 className="text-xl sm:text-2xl font-bold text-[#2b2d54] tracking-tight">
                    What this calculator leaves out
                  </h2>
                </div>
                <div className="bg-white rounded-2xl border border-stone-200/70 p-5 sm:p-7 shadow-xs">
                  <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600 list-disc pl-5 leading-relaxed">
                    {calculator.leaves_out!.map((point, idx) => (
                      <li key={idx}>{point}</li>
                    ))}
                  </ul>
                </div>
              </section>
            )}

            {/* 05. FREQUENTLY ASKED QUESTIONS */}
            {hasFaqs && (
              <section id="faqs" className="scroll-mt-28">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-1.5 h-6 bg-[#2b2d54] rounded-full" />
                  <h2 className="text-xl sm:text-2xl font-bold text-[#2b2d54] tracking-tight">
                    Frequently asked questions
                  </h2>
                </div>
                <div className="bg-white rounded-2xl border border-stone-200/70 overflow-hidden shadow-xs divide-y divide-stone-100">
                  {calculator.faqs!.map((faq, idx) => {
                    const isOpen = openFaqIndex === idx;
                    return (
                      <div key={idx}>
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

            {/* 06. KEY TERMS */}
            {hasKeyTerms && (
              <section id="key-terms" className="scroll-mt-28">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-1.5 h-6 bg-[#2b2d54] rounded-full" />
                  <h2 className="text-xl sm:text-2xl font-bold text-[#2b2d54] tracking-tight">
                    Key terms
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  {calculator.key_terms!.map((term, idx) => (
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
          </main>

          {/* RIGHT 4 COLUMNS: STICKY SIDEBAR */}
          <aside className="lg:col-span-4">
            <div className="sticky top-28 space-y-6">
              {/* ON THIS PAGE */}
              {tocSections.length > 0 && (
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
              )}

              {/* TALK TO A CA */}
              <div className="bg-white rounded-2xl border border-stone-200/70 p-5 shadow-xs space-y-3">
                <div>
                  <div className="text-xs font-bold text-[#2b2d54] mb-0.5">Talk to a CA</div>
                  <div className="text-[11px] text-slate-500">
                    A Chartered Accountant usually replies the same working day.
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

              {/* OTHER TAX CALCULATORS */}
              {otherCalculators.length > 0 && (
                <div className="bg-white rounded-2xl border border-stone-200/70 p-5 shadow-xs">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3 px-2">
                    OTHER TAX CALCULATORS
                  </div>
                  <div className="space-y-1">
                    {otherCalculators.map((calc) => (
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
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
