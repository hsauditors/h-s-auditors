import React from 'react';
import Image from 'next/image';
import { ShieldCheck } from 'lucide-react';

export function MemberFirmStrip() {
  return (
    <section
      aria-label="Member Firm"
      className="w-full bg-[#FAF9F6] pb-8 sm:pb-10 pt-1"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          data-animate="fade-up"
          className="relative overflow-hidden rounded-2xl bg-white border border-[#2b2d54]/10 shadow-sm hover:shadow-md transition-shadow duration-300"
        >
          {/* Subtle top gold-to-navy accent line */}
          <div className="h-1 w-full bg-gradient-to-r from-[#2b2d54] via-[#fcdd5e] to-[#2b2d54]" />

          <div className="px-5 py-5 sm:px-8 sm:py-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
            {/* Left: CA India Logo + Firm Identity */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
              {/* Official CA India Logo in crisp white container */}
              <div className="flex-shrink-0 bg-white border border-slate-200/90 rounded-xl px-3.5 py-2.5 shadow-2xs flex items-center justify-center">
                <Image
                  src="/images/ca-india-logo.jpg"
                  alt="CA India - Institute of Chartered Accountants of India"
                  width={96}
                  height={68}
                  className="h-11 sm:h-12 w-auto object-contain"
                  priority={false}
                />
              </div>

              {/* Divider on sm+ */}
              <div className="hidden sm:block h-12 w-px bg-slate-200 flex-shrink-0" />

              {/* Firm Details */}
              <div>
                <div className="inline-flex items-center gap-2 mb-1">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#fcdd5e] ring-2 ring-[#2b2d54]/15" />
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#2b2d54]/70">
                    Member Firm
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-[#2b2d54] tracking-tight leading-snug">
                  Srikanth &amp; Haseeb{' '}
                  <span className="font-semibold text-[#2b2d54]/85">
                    Chartered Accountants
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">
                  Registered Chartered Accountancy practice supporting statutory audit, attestation &amp; assurance engagements.
                </p>
              </div>
            </div>

            {/* Right: Dignified Practice Credential Pill */}
            <div className="flex items-center gap-2.5 self-start md:self-center flex-shrink-0 bg-[#FAF9F6] border border-[#2b2d54]/10 rounded-xl px-4 py-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#fcdd5e]/20 flex items-center justify-center text-[#2b2d54] flex-shrink-0">
                <ShieldCheck className="w-4 h-4 stroke-[2]" />
              </div>
              <div className="leading-tight">
                <div className="text-xs font-bold text-[#2b2d54]">
                  Chartered Accountants
                </div>
                <div className="text-[11px] text-slate-500">
                  Audit &amp; Assurance Practice
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
