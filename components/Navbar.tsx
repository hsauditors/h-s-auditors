'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { NavigationItem, SiteSettings } from '@/types';
import { BrandLogo } from './BrandLogo';
import { MobileMenu } from './MobileMenu';
import { DynamicIcon } from './ui/DynamicIcon';
import { WhatsAppIcon } from './ui/WhatsAppIcon';
import { DEFAULT_TAX_CALCULATORS } from '@/lib/calculators/defaults';

export interface MenuServiceItem {
  id: string;
  title: string;
  slug: string;
  icon?: string;
  sub_services: Array<{
    id: string;
    title: string;
    slug: string;
  }>;
}

interface NavbarProps {
  navItems: NavigationItem[];
  settings: SiteSettings | null;
  services?: MenuServiceItem[];
}

// Module-level cache so client-side navigation across pages doesn't re-fetch
let cachedMenuServices: MenuServiceItem[] | null = null;

export function Navbar({ navItems = [], settings, services }: NavbarProps) {
  const pathname = usePathname();
  const [menuServices, setMenuServices] = useState<MenuServiceItem[]>(
    services || cachedMenuServices || []
  );
  const [servicesMenuOpen, setServicesMenuOpen] = useState(false);
  const [calcMenuOpen, setCalcMenuOpen] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const calcCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (services && services.length > 0) {
      cachedMenuServices = services;
      setMenuServices(services);
      return;
    }
    if (cachedMenuServices) {
      setMenuServices(cachedMenuServices);
      return;
    }

    let cancelled = false;
    fetch('/api/services/menu')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!cancelled && Array.isArray(data)) {
          cachedMenuServices = data;
          setMenuServices(data);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [services]);

  // Close dropdown on route change
  useEffect(() => {
    setServicesMenuOpen(false);
    setCalcMenuOpen(false);
  }, [pathname]);

  const openServicesMenu = () => {
    setCalcMenuOpen(false);
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setServicesMenuOpen(true);
  };

  const scheduleCloseServicesMenu = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setServicesMenuOpen(false);
    }, 150);
  };

  const openCalcMenu = () => {
    setServicesMenuOpen(false);
    if (calcCloseTimerRef.current) {
      clearTimeout(calcCloseTimerRef.current);
      calcCloseTimerRef.current = null;
    }
    setCalcMenuOpen(true);
  };

  const scheduleCloseCalcMenu = () => {
    if (calcCloseTimerRef.current) clearTimeout(calcCloseTimerRef.current);
    calcCloseTimerRef.current = setTimeout(() => {
      setCalcMenuOpen(false);
    }, 150);
  };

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

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md shadow-[0_4px_20px_rgba(10,19,34,0.04)] transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[68px] sm:h-[80px] relative">
          {/* Left: Brand Logo Lockup */}
          <div className="flex-shrink-0">
            <BrandLogo size="md" logoSrc="/logo/logo.png" />
          </div>

          {/* Center: Desktop Nav Links */}
          <nav className="hidden lg:flex items-center space-x-1 xl:space-x-2">
            {regularLinks.map((item) => {
              const itemPath = (item.href || '/').replace(/\/+$/, '') || '/';
              const currentPath = (pathname || '/').replace(/\/+$/, '') || '/';
              const isActive =
                itemPath === '/'
                  ? currentPath === '/'
                  : currentPath === itemPath || currentPath.startsWith(`${itemPath}/`);

              const isServicesItem =
                itemPath === '/services' || item.label?.toLowerCase() === 'services';

              if (isServicesItem && menuServices.length > 0) {
                return (
                  <div
                    key={item.id}
                    className="relative"
                    onMouseEnter={openServicesMenu}
                    onMouseLeave={scheduleCloseServicesMenu}
                  >
                    <Link
                      href={item.href}
                      aria-current={isActive ? 'page' : undefined}
                      aria-expanded={servicesMenuOpen}
                      onClick={() => setServicesMenuOpen(false)}
                      className={`inline-flex items-center gap-1 px-3.5 py-1.5 text-[13px] sm:text-[13.5px] tracking-tight transition-all duration-150 relative rounded-lg ${
                        isActive || servicesMenuOpen
                          ? 'text-[#2b2d54] font-bold bg-[#2b2d54]/5 after:absolute after:-bottom-1 after:left-3 after:right-3 after:h-[2.5px] after:bg-[#fcdd5e] after:rounded-full'
                          : 'text-slate-600 font-medium hover:text-[#2b2d54] hover:bg-stone-100/60'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          servicesMenuOpen ? 'rotate-180 text-[#2b2d54]' : 'text-slate-400'
                        }`}
                      />
                    </Link>

                    {/* Mega Menu Dropdown */}
                    {servicesMenuOpen && (
                      <div
                        onMouseEnter={openServicesMenu}
                        onMouseLeave={scheduleCloseServicesMenu}
                        className="fixed left-1/2 -translate-x-1/2 top-[76px] w-[min(92vw,780px)] bg-white rounded-2xl shadow-[0_20px_50px_rgba(10,19,34,0.14)] border border-stone-200/80 p-6 sm:p-7 z-50"
                      >
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-7 gap-y-6">
                          {menuServices.map((srv) => (
                            <div key={srv.id} className="space-y-2.5">
                              {/* Main Service Header Link */}
                              <Link
                                href={`/services/${srv.slug}`}
                                onClick={() => setServicesMenuOpen(false)}
                                className="flex items-center gap-2 group"
                              >
                                <span className="w-6 h-6 rounded-lg bg-[#FAF9F6] border border-stone-200/80 flex items-center justify-center text-[#2b2d54] group-hover:bg-[#2b2d54] group-hover:text-[#fcdd5e] transition-colors flex-shrink-0">
                                  <DynamicIcon
                                    name={srv.icon || 'FileText'}
                                    className="w-3.5 h-3.5"
                                  />
                                </span>
                                <span className="text-[13px] font-bold text-[#2b2d54] group-hover:text-[#e6c645] transition-colors leading-snug">
                                  {srv.title}
                                </span>
                              </Link>

                              {/* Sub-Services Links */}
                              {srv.sub_services && srv.sub_services.length > 0 && (
                                <ul className="space-y-1.5 pl-8">
                                  {srv.sub_services.map((sub) => (
                                    <li key={sub.id}>
                                      <Link
                                        href={`/services/${srv.slug}/${sub.slug}`}
                                        onClick={() => setServicesMenuOpen(false)}
                                        className="block text-[12px] text-slate-600 hover:text-[#2b2d54] hover:font-semibold transition-colors leading-snug"
                                      >
                                        {sub.title}
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          ))}
                        </div>

                        {/* Bottom Bar */}
                        <div className="mt-6 pt-4 border-t border-stone-100 flex items-center justify-between">
                          <Link
                            href="/services"
                            onClick={() => setServicesMenuOpen(false)}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2b2d54] hover:text-[#e6c645] transition-colors group"
                          >
                            <span>View all services</span>
                            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                          </Link>
                          <span className="text-[11px] text-slate-400">
                            {menuServices.length} Practice Areas
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              if (itemPath === '/tax-calculators') {
                return (
                  <div
                    key={item.id}
                    className="relative"
                    onMouseEnter={openCalcMenu}
                    onMouseLeave={scheduleCloseCalcMenu}
                  >
                    <Link
                      href="/tax-calculators"
                      aria-current={pathname?.startsWith('/tax-calculators') ? 'page' : undefined}
                      onClick={() => setCalcMenuOpen(false)}
                      className={`inline-flex items-center gap-1 px-3.5 py-1.5 text-[13px] sm:text-[13.5px] tracking-tight transition-all duration-150 relative rounded-lg ${
                        pathname?.startsWith('/tax-calculators') || calcMenuOpen
                          ? 'text-[#2b2d54] font-bold bg-[#2b2d54]/5 after:absolute after:-bottom-1 after:left-3 after:right-3 after:h-[2.5px] after:bg-[#fcdd5e] after:rounded-full'
                          : 'text-slate-600 font-medium hover:text-[#2b2d54] hover:bg-stone-100/60'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          calcMenuOpen ? 'rotate-180 text-[#2b2d54]' : 'text-slate-400'
                        }`}
                      />
                    </Link>

                    {calcMenuOpen && (
                      <div
                        onMouseEnter={openCalcMenu}
                        onMouseLeave={scheduleCloseCalcMenu}
                        className="absolute left-0 top-[44px] w-[300px] bg-white rounded-2xl shadow-[0_20px_50px_rgba(10,19,34,0.14)] border border-stone-200/80 p-3 z-50"
                      >
                        <div className="space-y-1">
                          {DEFAULT_TAX_CALCULATORS.map((calc) => (
                            <Link
                              key={calc.slug}
                              href={`/tax-calculators/${calc.slug}`}
                              onClick={() => setCalcMenuOpen(false)}
                              className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#FAF9F6] transition-colors group"
                            >
                              <span className="w-7 h-7 rounded-lg bg-[#FAF9F6] border border-stone-200/80 flex items-center justify-center text-[#2b2d54] group-hover:bg-[#2b2d54] group-hover:text-[#fcdd5e] transition-colors flex-shrink-0">
                                <DynamicIcon name={calc.icon} className="w-3.5 h-3.5" />
                              </span>
                              <span className="text-[12.5px] font-semibold text-[#2b2d54] truncate">
                                {calc.title}
                              </span>
                            </Link>
                          ))}
                        </div>
                        <div className="mt-2 pt-2.5 border-t border-stone-100 px-2">
                          <Link
                            href="/tax-calculators"
                            onClick={() => setCalcMenuOpen(false)}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2b2d54] hover:text-[#e6c645] transition-colors group"
                          >
                            <span>View all calculators</span>
                            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-3.5 py-1.5 text-[13px] sm:text-[13.5px] tracking-tight transition-all duration-150 relative rounded-lg ${
                    isActive
                      ? 'text-[#2b2d54] font-bold bg-[#2b2d54]/5 after:absolute after:-bottom-1 after:left-3 after:right-3 after:h-[2.5px] after:bg-[#fcdd5e] after:rounded-full'
                      : 'text-slate-600 font-medium hover:text-[#2b2d54] hover:bg-stone-100/60'
                  }`}
                >
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right: Bespoke CTA Button -> WhatsApp */}
          <div className="hidden lg:flex items-center">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#2b2d54] hover:bg-[#222443] text-white px-5 py-3 rounded-xl font-semibold text-xs sm:text-[13px] tracking-wide shadow-sm hover:shadow-md transition-all duration-200 group cursor-pointer"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
              <span>{ctaItem?.label || 'Talk to an Expert'}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#fcdd5e] transition-transform duration-200 group-hover:translate-x-1" />
            </a>
          </div>

          {/* Mobile Menu trigger */}
          <MobileMenu navItems={navItems} settings={settings} menuServices={menuServices} />
        </div>
      </div>
    </header>
  );
}
