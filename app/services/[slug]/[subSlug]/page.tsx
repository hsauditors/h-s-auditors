import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getUnifiedServiceData, getNavigationItems, getSiteSettings } from '@/lib/data';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ServiceDetailTemplate } from '@/components/ServiceDetailTemplate';

interface SubServicePageProps {
  params: Promise<{ slug: string; subSlug: string }>;
}

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({ params }: SubServicePageProps): Promise<Metadata> {
  const { slug, subSlug } = await params;
  const data = await getUnifiedServiceData(slug, subSlug);

  if (!data) {
    return {
      title: 'Sub-Service Not Found | H&S Auditors',
    };
  }

  return {
    title: data.seo_title || `${data.title} | ${data.parentService?.title || 'Services'} | H&S Auditors`,
    description: data.seo_description || data.short_description || data.hero_subtitle,
  };
}

export default async function SubServiceDetailPage({ params }: SubServicePageProps) {
  const { slug, subSlug } = await params;
  const [data, navItems, settings] = await Promise.all([
    getUnifiedServiceData(slug, subSlug),
    getNavigationItems(),
    getSiteSettings(),
  ]);

  if (!data) {
    notFound();
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF9F6]">
      <Navbar navItems={navItems} settings={settings} />
      <main className="flex-grow">
        <ServiceDetailTemplate data={data} settings={settings} />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
