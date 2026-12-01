'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, ArrowRight, ChevronDown } from 'lucide-react';
import { NavigationItem, SiteSettings } from '@/types';
import { WhatsAppIcon } from './ui/WhatsAppIcon';
import type { MenuServiceItem } from './Navbar';
import { DEFAULT_TAX_CALCULATORS } from '@/lib/calculators/defaults';

interface MobileMenuProps {
  navItems: NavigationItem[];
  settings: SiteSettings | null;
  menuServices?: MenuServiceItem[];
}

export function MobileMenu({ navItems = [], settings, menuServices = [] }: MobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [servicesExpanded, setServicesExpanded] = useState(false);
  const [calcExpanded, setCalcExpanded] = useState(false);
  const pathname = usePathname();

  // Close drawer on navigation
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Lock body scroll when drawer is open & handle Escape key
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const NAV_ORDER: Record<string, number> = {
    '/': 1,
    '/about': 2,
    '/services': 3,
    '/tax-calculators': 4,
    '/our-team': 5,
    '/careers': 6,
    '/contact': 7,
  };

  const baseLinks = (navItems || [])
    .filter((i) => !i.is_cta && i.is_active !== false && i.href !== '/industries' && i.label?.toLowerCase() !== 'industries')
    .map((i) => (i.label === 'Our Team' ? { ...i, label: 'Team' } : i));

  const hasCalculators = baseLinks.some((i) => i.href === '/tax-calculators');
  const regularLinks = (
    hasCalculators
      ? baseLinks
      : [
          ...baseLinks,
          {
            id: 'nav-calculators',
            label: 'Calculators',
            href: '/tax-calculators',
            display_order: 4,
            is_active: true,
            is_cta: false,
            created_at: '',
          },
        ]
  ).sort((a, b) => {
    const pA = (a.href || '/').replace(/\/+$/, '') || '/';
    const pB = (b.href || '/').replace(/\/+$/, '') || '/';
    return (NAV_ORDER[pA] ?? 99) - (NAV_ORDER[pB] ?? 99);
  });

  const ctaItem = (navItems || []).find((i) => i.is_cta && i.is_active !== false);

  const phone = settings?.phone || settings?.landline || '+91 94970 82725';
  const whatsappNumber = phone.replace(/[^0-9]/g, '');
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    'Hello H&S Auditors, I would like to speak with an expert regarding your accounting, tax, or compliance services.'
  )}`;

  const normalizePath = (p: string) => (p || '/').replace(/\/+$/, '') || '/';
  const currentPath = normalizePath(pathname || '/');

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-xl text-brand-deepNavy hover:bg-stone-100 active:scale-95 focus:outline-none transition-all duration-200 cursor-pointer"
        aria-label="Toggle navigation menu"
        aria-expanded={isOpen}
      >
        <div className="relative w-6 h-6">
          <Menu
            className={`w-6 h-6 absolute inset-0 transition-all duration-300 transform ${
              isOpen ? 'opacity-0 rotate-90 scale-75' : 'opacity-100 rotate-0 scale-100'
            }`}
          />
          <X
            className={`w-6 h-6 absolute inset-0 transition-all duration-300 transform ${
              isOpen ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-75'
            }`}
          />
        </div>
      </button>

      {/* Mobile Drawer with Smooth Animations */}
      <div
        className={`fixed inset-0 top-[68px] sm:top-[72px] z-50 transition-all duration-300 ease-in-out ${
          isOpen
            ? 'opacity-100 pointer-events-auto visible'
            : 'opacity-0 pointer-events-none invisible'
        }`}
        aria-hidden={!isOpen}
      >
        {/* Backdrop Overlay */}
        <div
          className={`absolute inset-0 bg-[#2b2d54]/70 backdrop-blur-sm transition-opacity duration-300 ease-in-out ${
            isOpen ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={() => setIsOpen(false)}
        />

        {/* Drawer Panel Sliding Smoothly */}
        <div
          className={`relative z-10 bg-white px-5 py-5 sm:px-6 sm:py-6 shadow-2xl flex flex-col space-y-4 max-h-[85vh] overflow-y-auto rounded-b-2xl transition-all duration-300 ease-out transform ${
            isOpen
              ? 'translate-y-0 opacity-100 scale-100'
              : '-translate-y-4 opacity-0 scale-[0.98]'
          }`}
        >
          <nav className="flex flex-col space-y-1">
            {regularLinks.map((item) => {
              const itemPath = normalizePath(item.href || '/');
              const isActive =
                itemPath === '/'
                  ? currentPath === '/'
                  : currentPath === itemPath || currentPath.startsWith(`${itemPath}/`);

              const isServicesItem =
                itemPath === '/services' || item.label?.toLowerCase() === 'services';

              if (isServicesItem && menuServices.length > 0) {
                return (
                  <div key={item.id} className="flex flex-col">
                    <div className="flex items-center justify-between">
                      <Link
                        href={item.href}
                        onClick={() => setIsOpen(false)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex-grow flex items-center px-3.5 py-2.5 text-base transition-all duration-150 ${
                          isActive
                            ? 'bg-[#2b2d54]/8 text-[#2b2d54] font-bold border-l-4 border-[#fcdd5e] pl-3 rounded-r-xl rounded-l-none'
                            : 'text-slate-700 font-medium hover:text-[#2b2d54] hover:bg-stone-50 rounded-xl'
                        }`}
                      >
                        <span>{item.label}</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => setServicesExpanded((prev) => !prev)}
                        aria-label="Toggle services submenu"
                        className="p-2.5 text-slate-500 hover:text-[#2b2d54] rounded-xl cursor-pointer"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-200 ${
                            servicesExpanded ? 'rotate-180 text-[#2b2d54]' : ''
                          }`}
                        />
                      </button>
                    </div>

                    {servicesExpanded && (
                      <div className="mt-1 mb-2 ml-4 pl-3 border-l-2 border-stone-200 space-y-3">
                        {menuServices.map((srv) => (
                          <div key={srv.id} className="space-y-1">
                            <Link
                              href={`/services/${srv.slug}`}
                              onClick={() => setIsOpen(false)}
                              className="block text-xs font-bold text-[#2b2d54] py-0.5"
                            >
                              {srv.title}
                            </Link>
                            {srv.sub_services && srv.sub_services.length > 0 && (
                              <div className="pl-2.5 space-y-1">
                                {srv.sub_services.map((sub) => (
                                  <Link
                                    key={sub.id}
                                    href={`/services/${srv.slug}/${sub.slug}`}
                                    onClick={() => setIsOpen(false)}
                                    className="block text-xs text-slate-600 hover:text-[#2b2d54] py-0.5"
                                  >
                                    {sub.title}
                                  </Link>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              if (itemPath === '/tax-calculators') {
                return (
                  <div key={item.id} className="flex flex-col">
                    <div className="flex items-center justify-between">
                      <Link
                        href="/tax-calculators"
                        onClick={() => setIsOpen(false)}
                        className={`flex-grow flex items-center px-3.5 py-2.5 text-base transition-all duration-150 ${
                          currentPath.startsWith('/tax-calculators')
                            ? 'bg-[#2b2d54]/8 text-[#2b2d54] font-bold border-l-4 border-[#fcdd5e] pl-3 rounded-r-xl rounded-l-none'
                            : 'text-slate-700 font-medium hover:text-[#2b2d54] hover:bg-stone-50 rounded-xl'
                        }`}
                      >
                        <span>{item.label}</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => setCalcExpanded((prev) => !prev)}
                        aria-label="Toggle calculators submenu"
                        className="p-2.5 text-slate-500 hover:text-[#2b2d54] rounded-xl cursor-pointer"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-200 ${
                            calcExpanded ? 'rotate-180 text-[#2b2d54]' : ''
                          }`}
                        />
                      </button>
                    </div>
                    {calcExpanded && (
                      <div className="mt-1 mb-2 ml-4 pl-3 border-l-2 border-stone-200 space-y-1">
                        {DEFAULT_TAX_CALCULATORS.map((calc) => (
                          <Link
                            key={calc.slug}
                            href={`/tax-calculators/${calc.slug}`}
                            onClick={() => setIsOpen(false)}
                            className="block text-xs text-slate-600 hover:text-[#2b2d54] py-1"
                          >
                            {calc.title}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center px-3.5 py-2.5 text-base transition-all duration-150 ${
                    isActive
                      ? 'bg-[#2b2d54]/8 text-[#2b2d54] font-bold border-l-4 border-[#fcdd5e] pl-3 rounded-r-xl rounded-l-none'
                      : 'text-slate-700 font-medium hover:text-[#2b2d54] hover:bg-stone-50 rounded-xl'
                  }`}
                >
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="pt-4">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsOpen(false)}
              className="w-full flex items-center justify-center gap-2 bg-[#2b2d54] hover:bg-[#222443] text-white px-5 py-3 rounded-xl font-semibold text-sm shadow transition-colors cursor-pointer"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
              <span>{ctaItem?.label || 'Talk to an Expert'}</span>
              <ArrowRight className="w-4 h-4 text-[#fcdd5e]" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
