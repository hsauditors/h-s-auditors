'use client';

import React from 'react';
import {
  Factory,
  Store,
  HardHat,
  Heart,
  Utensils,
  Truck,
  Laptop,
  GraduationCap,
  Scissors,
  Sprout,
  Briefcase,
  Landmark,
  ArrowRight,
} from 'lucide-react';
import { Industry } from '@/types';
import { openConsultationModal } from './ConsultationModal';

interface IndustriesSectionProps {
  industries?: Industry[];
}

const DEFAULT_INDUSTRIES: Industry[] = [
  { id: '1', title: 'Manufacturing & MSME', slug: 'manufacturing-msme', description: '', image_url: null, icon_name: 'Factory', display_order: 1, is_active: true, created_at: '', updated_at: '' },
  { id: '2', title: 'Retail & Trading', slug: 'retail-trading', description: '', image_url: null, icon_name: 'Store', display_order: 2, is_active: true, created_at: '', updated_at: '' },
  { id: '3', title: 'Construction & Real Estate', slug: 'construction-real-estate', description: '', image_url: null, icon_name: 'HardHat', display_order: 3, is_active: true, created_at: '', updated_at: '' },
  { id: '4', title: 'Healthcare & Hospitals', slug: 'healthcare-hospitals', description: '', image_url: null, icon_name: 'Heart', display_order: 4, is_active: true, created_at: '', updated_at: '' },
  { id: '5', title: 'Hotels & Restaurants', slug: 'hotels-restaurants', description: '', image_url: null, icon_name: 'Utensils', display_order: 5, is_active: true, created_at: '', updated_at: '' },
  { id: '6', title: 'Logistics & Transport', slug: 'logistics-transport', description: '', image_url: null, icon_name: 'Truck', display_order: 6, is_active: true, created_at: '', updated_at: '' },
  { id: '7', title: 'IT & Software Exports', slug: 'it-software-exports', description: '', image_url: null, icon_name: 'Laptop', display_order: 7, is_active: true, created_at: '', updated_at: '' },
  { id: '8', title: 'Education & Trusts', slug: 'education-trusts', description: '', image_url: null, icon_name: 'GraduationCap', display_order: 8, is_active: true, created_at: '', updated_at: '' },
  { id: '9', title: 'Textiles & Apparel', slug: 'textiles-apparel', description: '', image_url: null, icon_name: 'Scissors', display_order: 9, is_active: true, created_at: '', updated_at: '' },
  { id: '10', title: 'Agriculture & Commodities', slug: 'agriculture-commodities', description: '', image_url: null, icon_name: 'Sprout', display_order: 10, is_active: true, created_at: '', updated_at: '' },
  { id: '11', title: 'Professional Services', slug: 'professional-services', description: '', image_url: null, icon_name: 'Briefcase', display_order: 11, is_active: true, created_at: '', updated_at: '' },
  { id: '12', title: 'NBFC & Co-operative Societies', slug: 'nbfc-cooperative-societies', description: '', image_url: null, icon_name: 'Landmark', display_order: 12, is_active: true, created_at: '', updated_at: '' },
];

function getIconForIndustry(title: string) {
  const norm = (title || '').toLowerCase();
  if (norm.includes('manufacturing')) return Factory;
  if (norm.includes('retail') || norm.includes('trading')) return Store;
  if (norm.includes('construction') || norm.includes('real estate')) return HardHat;
  if (norm.includes('health') || norm.includes('hospital')) return Heart;
  if (norm.includes('hotel') || norm.includes('restaurant') || norm.includes('hospitality')) return Utensils;
  if (norm.includes('logistics') || norm.includes('transport')) return Truck;
  if (norm.includes('it') || norm.includes('software')) return Laptop;
  if (norm.includes('education') || norm.includes('trust')) return GraduationCap;
  if (norm.includes('textile') || norm.includes('apparel')) return Scissors;
  if (norm.includes('agri') || norm.includes('commodity')) return Sprout;
  if (norm.includes('professional') || norm.includes('consultant')) return Briefcase;
  if (norm.includes('nbfc') || norm.includes('society') || norm.includes('bank')) return Landmark;
  return Factory;
}

export function IndustriesSection({ industries = [] }: IndustriesSectionProps) {
  const source =
    industries && industries.length > 0
      ? industries.filter((ind) => ind.is_active !== false)
      : DEFAULT_INDUSTRIES;

  const midPoint = Math.ceil(source.length / 2);
  const row1Base = source.slice(0, midPoint);
  const row2Base = source.slice(midPoint);

  // Duplicate each half so the marquee loops seamlessly with -50% translateX
  const buildLoop = (items: Industry[]) => {
    if (items.length === 0) return [];
    let list = [...items];
    while (list.length < 6) {
      list = [...list, ...items];
    }
    return [...list, ...list];
  };

  const row1Items = buildLoop(row1Base);
  const row2Items = buildLoop(row2Base);

  const renderCard = (ind: Industry, key: string) => {
    const Icon = getIconForIndustry(ind.title);
    return (
      <button
        key={key}
        type="button"
        onClick={() => openConsultationModal(`Sector Advisory: ${ind.title}`)}
        className="group w-[230px] sm:w-[260px] flex-shrink-0 flex items-center justify-between gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-3 sm:py-3.5 rounded-2xl bg-[#FAF9F6] border border-stone-200/60 hover:bg-white hover:border-[#fcdd5e] hover:shadow-lg transition-all duration-300 text-left cursor-pointer"
      >
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          {/* Icon Badge */}
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#fcdd5e]/25 flex items-center justify-center flex-shrink-0 text-[#2b2d54] group-hover:bg-[#2b2d54] group-hover:text-[#fcdd5e] transition-all duration-200">
            <Icon className="w-4 h-4 sm:w-5 sm:h-5 stroke-[1.85]" />
          </div>

          {/* Title */}
          <span className="text-[12px] sm:text-[13px] font-semibold text-[#2b2d54] group-hover:text-[#2b2d54] leading-snug line-clamp-2">
            {ind.title}
          </span>
        </div>

        {/* Arrow Badge */}
        <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-stone-100 group-hover:bg-[#2b2d54] flex items-center justify-center text-slate-400 group-hover:text-[#fcdd5e] transition-all duration-200 flex-shrink-0">
          <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform duration-200" />
        </div>
      </button>
    );
  };

  return (
    <section className="w-full bg-[#FFFFFF] py-12 sm:py-16 lg:py-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Eyebrow, Heading, Description & CTA */}
          <div data-animate="slide-left" className="lg:col-span-4 lg:pr-4">
            <div className="flex items-center gap-2 mb-2 sm:mb-3">
              <span className="text-[10.5px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#2b2d54]/80">
                SECTORS WE ADVISE
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-[40px] font-bold text-[#2b2d54] tracking-tight leading-[1.18] mb-3 sm:mb-4">
              Domain expertise across <span className="text-[#2b2d54]">industries</span>
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal mb-5 sm:mb-7">
              We work with enterprises across key economic sectors, providing tailored statutory compliance, tax advisory, and strategic financial management.
            </p>

            <div>
              <button
                type="button"
                onClick={() => openConsultationModal('Industry & Sector Advisory')}
                className="inline-flex items-center gap-2 bg-[#2b2d54] hover:bg-[#222443] text-white text-xs sm:text-sm font-semibold px-6 py-3 rounded-xl shadow-xs transition-colors group cursor-pointer"
              >
                <span>Consult Our Specialists</span>
                <ArrowRight className="w-4 h-4 text-[#fcdd5e] group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* Right Column: Dual Marquee Rows */}
          <div className="lg:col-span-8 relative overflow-hidden py-2">
            {/* Left & Right gradient edge fade masks */}
            <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-12 sm:w-20 bg-gradient-to-r from-white via-white/80 to-transparent z-10" />
            <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-12 sm:w-20 bg-gradient-to-l from-white via-white/80 to-transparent z-10" />

            <div className="flex flex-col gap-3 sm:gap-3.5 overflow-hidden">
              {/* Row 1: Leftward Scrolling Marquee */}
              <div className="overflow-hidden">
                <div className="animate-marquee-left flex gap-3 sm:gap-3.5 hover:[animation-play-state:paused] py-1">
                  {row1Items.map((ind, idx) => renderCard(ind, `r1-${idx}`))}
                </div>
              </div>

              {/* Row 2: Rightward Scrolling Marquee */}
              <div className="overflow-hidden">
                <div className="animate-marquee-right flex gap-3 sm:gap-3.5 hover:[animation-play-state:paused] py-1">
                  {row2Items.map((ind, idx) => renderCard(ind, `r2-${idx}`))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
