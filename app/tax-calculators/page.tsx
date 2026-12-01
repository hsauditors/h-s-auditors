import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getTaxCalculators, getNavigationItems, getSiteSettings } from '@/lib/data';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { DynamicIcon } from '@/components/ui/DynamicIcon';

export const metadata: Metadata = {
  title: 'Tax & Financial Calculators | H&S Auditors',
  description:
    'Free Indian tax and compliance calculators: Income Tax (New vs Old Regime), Advance Tax & Interest, HRA Exemption, Capital Gains, GST, and Gratuity.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function TaxCalculatorsHubPage() {
  const [calculators, navItems, settings] = await Promise.all([
    getTaxCalculators(),
    getNavigationItems(),
    getSiteSettings(),
  ]);

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF9F6]">
      <Navbar navItems={navItems} settings={settings} />

      <main className="flex-grow py-12 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Header */}
          <div className="max-w-3xl">
            <nav className="flex items-center gap-2 text-xs text-slate-500 mb-4 font-medium">
              <Link href="/" className="hover:text-[#2b2d54] transition-colors">
                Home
              </Link>
              <span>&gt;</span>
              <span className="text-[#2b2d54] font-semibold">Tax Calculators</span>
            </nav>

            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#2b2d54]/70 block mb-2">
              WORK IT OUT FIRST
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#2b2d54] tracking-tight leading-[1.16] mb-4">
              Indian Tax &amp; Compliance Calculators
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
              Quick, practical estimates for Income Tax, Advance Tax instalments, HRA, Capital Gains, GST, and Gratuity — updated with current statutory rates.
            </p>
          </div>

          {/* 3-Column Calculators Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {calculators.map((calc) => (
              <Link
                key={calc.slug}
                href={`/tax-calculators/${calc.slug}`}
                className="group bg-white rounded-2xl border border-stone-200/80 p-6 shadow-xs hover:shadow-xl hover:border-[#fcdd5e] hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-[#fcdd5e]/25 text-[#2b2d54] group-hover:bg-[#2b2d54] group-hover:text-[#fcdd5e] flex items-center justify-center mb-4 transition-colors">
                    <DynamicIcon name={calc.icon || 'Calculator'} className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg font-bold text-[#2b2d54] mb-2 leading-snug">
                    {calc.title}
                  </h2>
                  <p className="text-xs sm:text-[13px] text-slate-500 leading-relaxed font-normal mb-5">
                    {calc.short_description}
                  </p>
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2b2d54] group-hover:text-[#e6c645] transition-colors pt-3 border-t border-stone-100">
                  <span>Open Calculator</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>

      <Footer settings={settings} />
    </div>
  );
}
