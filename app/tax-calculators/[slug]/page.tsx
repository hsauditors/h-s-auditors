import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getTaxCalculatorBySlug,
  getTaxCalculators,
  getTaxYearConfigs,
  getNavigationItems,
  getSiteSettings,
} from '@/lib/data';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CalculatorDetailTemplate } from '@/components/calculators/CalculatorDetailTemplate';

interface CalculatorPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({ params }: CalculatorPageProps): Promise<Metadata> {
  const { slug } = await params;
  const calc = await getTaxCalculatorBySlug(slug);

  if (!calc) {
    return { title: 'Calculator Not Found | H&S Auditors' };
  }

  return {
    title: calc.seo_title || `${calc.title} | H&S Auditors`,
    description: calc.seo_description || calc.short_description,
  };
}

export default async function TaxCalculatorDetailPage({ params }: CalculatorPageProps) {
  const { slug } = await params;
  const [calculator, allCalculators, yearConfigs, navItems, settings] = await Promise.all([
    getTaxCalculatorBySlug(slug),
    getTaxCalculators(),
    getTaxYearConfigs(),
    getNavigationItems(),
    getSiteSettings(),
  ]);

  if (!calculator) {
    notFound();
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF9F6]">
      <Navbar navItems={navItems} settings={settings} />
      <main className="flex-grow">
        <CalculatorDetailTemplate
          calculator={calculator}
          allCalculators={allCalculators}
          yearConfigs={yearConfigs}
          settings={settings}
        />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
