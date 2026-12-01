'use client';

import React, { useState, useMemo } from 'react';
import { ChevronDown, ArrowRight } from 'lucide-react';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';
import { TaxYearConfig } from '@/types';
import { formatINR } from '@/lib/calculators/defaults';
import { calculateIncomeTax } from '@/lib/calculators/incomeTax';
import { calculateAdvanceTax } from '@/lib/calculators/advanceTax';
import { calculateHra } from '@/lib/calculators/hra';
import { calculateCapitalGains } from '@/lib/calculators/capitalGains';
import { calculateGst } from '@/lib/calculators/gst';
import { calculateGratuity } from '@/lib/calculators/gratuity';
import { openConsultationModal } from '../ConsultationModal';

interface WidgetProps {
  slug: string;
  title: string;
  yearConfigs: TaxYearConfig[];
  whatsappUrl: string;
}

function ResultCardShell({
  title,
  whatsappUrl,
  children,
}: {
  title: string;
  whatsappUrl: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-[#FAF9F6] border border-stone-200/80 rounded-2xl p-5 sm:p-6 flex flex-col justify-between space-y-5">
      <div>
        <div className="text-[10.5px] font-bold uppercase tracking-widest text-slate-400 mb-2">
          YOUR RESULT
        </div>
        {children}
      </div>

      <div className="pt-4 border-t border-stone-200/70 space-y-2.5">
        <p className="text-[11px] text-slate-500 leading-relaxed">
          An estimate to help you plan, using the rates configured on this page. It doesn&apos;t replace a computation for your return; check with us before you file or decide.
        </p>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
        >
          <WhatsAppIcon variant="white" className="w-4 h-4" />
          <span>Ask a CA about {title.toLowerCase()}</span>
        </a>
        <button
          type="button"
          onClick={() => openConsultationModal(title)}
          className="w-full inline-flex items-center justify-center gap-1.5 bg-[#2b2d54] hover:bg-[#222443] text-white px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer"
        >
          <span>Book a Consultation</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#fcdd5e]" />
        </button>
      </div>
    </div>
  );
}

function CurrencyInput({
  label,
  value,
  onChange,
  helper,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  helper?: string;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-[#2b2d54] mb-1.5">
        {label}
      </label>
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
          ₹
        </span>
        <input
          type="number"
          min={0}
          value={value === 0 ? '' : value}
          placeholder="0"
          onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
          className="w-full pl-8 pr-3.5 py-2.5 text-sm font-medium text-[#2b2d54] bg-white rounded-xl border border-stone-300 focus:border-[#2b2d54] focus:ring-1 focus:ring-[#2b2d54] outline-none"
        />
      </div>
      {helper && <p className="text-[11px] text-slate-500 mt-1">{helper}</p>}
    </div>
  );
}

export function CalculatorWidget({ slug, title, yearConfigs, whatsappUrl }: WidgetProps) {
  const defaultYear = yearConfigs.find((y) => y.is_default) || yearConfigs[0];
  const [selectedYearKey, setSelectedYearKey] = useState(defaultYear?.year_key || '2026-27');
  const activeConfig =
    yearConfigs.find((y) => y.year_key === selectedYearKey) || defaultYear;

  if (slug === 'income-tax') {
    return (
      <IncomeTaxWidget
        yearConfigs={yearConfigs}
        selectedYearKey={selectedYearKey}
        onYearChange={setSelectedYearKey}
        activeConfig={activeConfig}
        whatsappUrl={whatsappUrl}
      />
    );
  }
  if (slug === 'advance-tax') {
    return (
      <AdvanceTaxWidget
        yearConfigs={yearConfigs}
        selectedYearKey={selectedYearKey}
        onYearChange={setSelectedYearKey}
        activeConfig={activeConfig}
        whatsappUrl={whatsappUrl}
      />
    );
  }
  if (slug === 'hra') {
    return <HraWidget whatsappUrl={whatsappUrl} />;
  }
  if (slug === 'capital-gains') {
    return (
      <CapitalGainsWidget
        yearConfigs={yearConfigs}
        selectedYearKey={selectedYearKey}
        onYearChange={setSelectedYearKey}
        activeConfig={activeConfig}
        whatsappUrl={whatsappUrl}
      />
    );
  }
  if (slug === 'gst') {
    return <GstWidget activeConfig={activeConfig} whatsappUrl={whatsappUrl} />;
  }
  if (slug === 'gratuity') {
    return <GratuityWidget activeConfig={activeConfig} whatsappUrl={whatsappUrl} />;
  }

  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-6 text-xs text-slate-500">
      Calculator widget for &ldquo;{title}&rdquo; is not configured.
    </div>
  );
}

/* ========================================================================= */
/* 1. INCOME TAX CALCULATOR                                                  */
/* ========================================================================= */
function IncomeTaxWidget({
  yearConfigs,
  selectedYearKey,
  onYearChange,
  activeConfig,
  whatsappUrl,
}: {
  yearConfigs: TaxYearConfig[];
  selectedYearKey: string;
  onYearChange: (k: string) => void;
  activeConfig: TaxYearConfig;
  whatsappUrl: string;
}) {
  const [grossIncome, setGrossIncome] = useState(0);
  const [isSalaried, setIsSalaried] = useState(true);
  const [ageGroup, setAgeGroup] = useState<'under60' | '60to80' | 'over80'>('under60');
  const [deductionsOld, setDeductionsOld] = useState(0);
  const [npsEmployerNew, setNpsEmployerNew] = useState(0);

  const result = useMemo(
    () =>
      calculateIncomeTax(
        { grossIncome, isSalaried, ageGroup, deductionsOld, npsEmployerNew },
        activeConfig.config
      ),
    [grossIncome, isSalaried, ageGroup, deductionsOld, npsEmployerNew, activeConfig]
  );

  return (
    <div className="bg-white rounded-2xl border border-stone-200/80 border-t-4 border-t-[#2b2d54] p-5 sm:p-7 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
      <div className="lg:col-span-7 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#2b2d54] mb-1.5">
              Tax Year
            </label>
            <select
              value={selectedYearKey}
              onChange={(e) => onYearChange(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-medium text-[#2b2d54] bg-white rounded-xl border border-stone-300 focus:border-[#2b2d54] outline-none"
            >
              {yearConfigs.map((y) => (
                <option key={y.year_key} value={y.year_key}>
                  {y.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2b2d54] mb-1.5">
              Age Category
            </label>
            <select
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value as any)}
              className="w-full px-3.5 py-2.5 text-sm font-medium text-[#2b2d54] bg-white rounded-xl border border-stone-300 focus:border-[#2b2d54] outline-none"
            >
              <option value="under60">Below 60 years</option>
              <option value="60to80">Senior Citizen (60–80)</option>
              <option value="over80">Super Senior (80+)</option>
            </select>
          </div>
        </div>

        <CurrencyInput
          label="Gross Annual Income"
          value={grossIncome}
          onChange={setGrossIncome}
          helper="Total salary, business/professional profit, interest, and other income."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <CurrencyInput
            label="Old Regime Deductions (80C, 80D, HRA, etc.)"
            value={deductionsOld}
            onChange={setDeductionsOld}
          />
          <CurrencyInput
            label="Employer NPS u/s 80CCD(2)"
            value={npsEmployerNew}
            onChange={setNpsEmployerNew}
            helper="Allowed in both New & Old regimes."
          />
        </div>

        <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={isSalaried}
            onChange={(e) => setIsSalaried(e.target.checked)}
            className="w-4 h-4 rounded border-stone-300 text-[#2b2d54] focus:ring-[#2b2d54]"
          />
          <span>
            I earn salaried / pension income (Standard Deduction:{' '}
            {formatINR(activeConfig.config.new_regime_std_deduction)} New /{' '}
            {formatINR(activeConfig.config.old_regime_std_deduction)} Old)
          </span>
        </label>
      </div>

      <div className="lg:col-span-5">
        <ResultCardShell title="Income Tax" whatsappUrl={whatsappUrl}>
          {grossIncome <= 0 ? (
            <div className="py-2">
              <div className="text-base font-bold text-[#2b2d54]">
                Enter your figures to see the result.
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div
                  className={`p-3 rounded-xl border ${
                    result.recommended === 'new'
                      ? 'bg-white border-[#fcdd5e] shadow-xs'
                      : 'bg-white/60 border-stone-200'
                  }`}
                >
                  <div className="text-[10px] font-bold uppercase text-slate-400">
                    New Regime
                  </div>
                  <div className="text-lg font-extrabold text-[#2b2d54] mt-0.5">
                    {formatINR(result.newRegime.totalTax)}
                  </div>
                  <div className="text-[10.5px] text-slate-500 mt-0.5">
                    Effective: {result.newRegime.effectiveRate}%
                  </div>
                </div>

                <div
                  className={`p-3 rounded-xl border ${
                    result.recommended === 'old'
                      ? 'bg-white border-[#fcdd5e] shadow-xs'
                      : 'bg-white/60 border-stone-200'
                  }`}
                >
                  <div className="text-[10px] font-bold uppercase text-slate-400">
                    Old Regime
                  </div>
                  <div className="text-lg font-extrabold text-[#2b2d54] mt-0.5">
                    {formatINR(result.oldRegime.totalTax)}
                  </div>
                  <div className="text-[10.5px] text-slate-500 mt-0.5">
                    Effective: {result.oldRegime.effectiveRate}%
                  </div>
                </div>
              </div>

              {result.recommended !== 'equal' ? (
                <div className="p-2.5 rounded-xl bg-[#2b2d54] text-white text-xs font-semibold flex items-center justify-between">
                  <span>
                    {result.recommended === 'new' ? 'New Regime' : 'Old Regime'} saves you
                  </span>
                  <span className="text-[#fcdd5e] font-extrabold">
                    {formatINR(result.savings)}
                  </span>
                </div>
              ) : (
                <div className="p-2.5 rounded-xl bg-stone-200/60 text-[#2b2d54] text-xs font-semibold text-center">
                  Both regimes result in the same tax.
                </div>
              )}

              <div className="text-[11px] text-slate-600 space-y-1 pt-1">
                <div className="flex justify-between">
                  <span>New Regime Taxable Income:</span>
                  <span className="font-semibold">{formatINR(result.newRegime.taxableIncome)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Old Regime Taxable Income:</span>
                  <span className="font-semibold">{formatINR(result.oldRegime.taxableIncome)}</span>
                </div>
                <div className="flex justify-between">
                  <span>87A Rebate (New / Old):</span>
                  <span className="font-semibold">
                    {formatINR(result.newRegime.rebate87A)} / {formatINR(result.oldRegime.rebate87A)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </ResultCardShell>
      </div>
    </div>
  );
}

/* ========================================================================= */
/* 2. ADVANCE TAX CALCULATOR (Matches Reference Screenshots)                 */
/* ========================================================================= */
function AdvanceTaxWidget({
  yearConfigs,
  selectedYearKey,
  onYearChange,
  activeConfig,
  whatsappUrl,
}: {
  yearConfigs: TaxYearConfig[];
  selectedYearKey: string;
  onYearChange: (k: string) => void;
  activeConfig: TaxYearConfig;
  whatsappUrl: string;
}) {
  const [expectedTax, setExpectedTax] = useState(0);
  const [tdsTcs, setTdsTcs] = useState(0);
  const [isPresumptive, setIsPresumptive] = useState(false);
  const [isSeniorNoBusiness, setIsSeniorNoBusiness] = useState(false);
  const [showInterestInputs, setShowInterestInputs] = useState(false);
  const [paidJun, setPaidJun] = useState(0);
  const [paidSep, setPaidSep] = useState(0);
  const [paidDec, setPaidDec] = useState(0);
  const [paidMar, setPaidMar] = useState(0);
  const [monthsAfterMarch, setMonthsAfterMarch] = useState(0);

  const result = useMemo(
    () =>
      calculateAdvanceTax(
        {
          yearKey: selectedYearKey,
          expectedTax,
          tdsTcs,
          isPresumptive,
          isSeniorNoBusiness,
          paidJun,
          paidSep,
          paidDec,
          paidMar,
          monthsAfterMarch,
        },
        activeConfig.config.advance_tax_threshold
      ),
    [
      selectedYearKey,
      expectedTax,
      tdsTcs,
      isPresumptive,
      isSeniorNoBusiness,
      paidJun,
      paidSep,
      paidDec,
      paidMar,
      monthsAfterMarch,
      activeConfig,
    ]
  );

  return (
    <div className="bg-white rounded-2xl border border-stone-200/80 border-t-4 border-t-[#2b2d54] p-5 sm:p-7 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
      <div className="lg:col-span-7 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#2b2d54] mb-1.5">
              Year
            </label>
            <select
              value={selectedYearKey}
              onChange={(e) => onYearChange(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-medium text-[#2b2d54] bg-white rounded-xl border border-stone-300 focus:border-[#2b2d54] outline-none"
            >
              {yearConfigs.map((y) => (
                <option key={y.year_key} value={y.year_key}>
                  {y.label}
                </option>
              ))}
            </select>
          </div>

          <CurrencyInput
            label="Tax for the year"
            value={expectedTax}
            onChange={setExpectedTax}
            helper="Including cess. Work it out with the income tax calculator."
          />
        </div>

        <CurrencyInput
          label="TDS and TCS for the year"
          value={tdsTcs}
          onChange={setTdsTcs}
          helper="From your salary, bank interest and other payments."
        />

        <div className="space-y-2 pt-1">
          <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isPresumptive}
              onChange={(e) => setIsPresumptive(e.target.checked)}
              className="w-4 h-4 rounded border-stone-300 text-[#2b2d54] focus:ring-[#2b2d54]"
            />
            <span>My business or professional income is presumptive (section 44AD or 44ADA)</span>
          </label>

          <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isSeniorNoBusiness}
              onChange={(e) => setIsSeniorNoBusiness(e.target.checked)}
              className="w-4 h-4 rounded border-stone-300 text-[#2b2d54] focus:ring-[#2b2d54]"
            />
            <span>I am a resident aged 60 or over with no business or professional income</span>
          </label>
        </div>

        {/* Expandable Interest Inputs */}
        <div className="border border-stone-200 rounded-xl overflow-hidden bg-[#FAF9F6]/60">
          <button
            type="button"
            onClick={() => setShowInterestInputs((p) => !p)}
            className="w-full flex items-center justify-between px-4 py-3 text-xs font-bold text-[#2b2d54] hover:bg-stone-100/70 transition-colors cursor-pointer"
          >
            <span>Already paid some? Work out the interest</span>
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-200 ${
                showInterestInputs ? 'rotate-180' : ''
              }`}
            />
          </button>

          {showInterestInputs && (
            <div className="p-4 pt-2 border-t border-stone-200/70 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <CurrencyInput label="Paid by 15 June" value={paidJun} onChange={setPaidJun} />
              <CurrencyInput label="Paid 16 Jun – 15 Sep" value={paidSep} onChange={setPaidSep} />
              <CurrencyInput label="Paid 16 Sep – 15 Dec" value={paidDec} onChange={setPaidDec} />
              <CurrencyInput label="Paid 16 Dec – 15 Mar" value={paidMar} onChange={setPaidMar} />
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#2b2d54] mb-1">
                  Months unpaid after 31 March (for Sec 234B interest)
                </label>
                <input
                  type="number"
                  min={0}
                  max={12}
                  value={monthsAfterMarch === 0 ? '' : monthsAfterMarch}
                  placeholder="0"
                  onChange={(e) => setMonthsAfterMarch(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3.5 py-2 text-sm text-[#2b2d54] bg-white rounded-xl border border-stone-300 outline-none"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-5">
        <ResultCardShell title="Advance Tax" whatsappUrl={whatsappUrl}>
          {expectedTax <= 0 && !isSeniorNoBusiness ? (
            <div className="py-2">
              <div className="text-base font-bold text-[#2b2d54]">
                Enter your figures to see the result.
              </div>
            </div>
          ) : result.isExempt ? (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs leading-relaxed font-medium">
              {result.exemptReason}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-baseline justify-between pb-2 border-b border-stone-200">
                <span className="text-xs font-semibold text-slate-600">Net Advance Tax</span>
                <span className="text-xl font-extrabold text-[#2b2d54]">
                  {formatINR(result.netAdvanceTax)}
                </span>
              </div>

              <div className="space-y-2">
                {result.instalments.map((inst, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between text-xs bg-white px-3 py-2 rounded-xl border border-stone-200/70"
                  >
                    <div>
                      <div className="font-bold text-[#2b2d54]">{inst.dueDate}</div>
                      <div className="text-[10.5px] text-slate-500">
                        {inst.label} (Cum: {formatINR(inst.cumulativeRequired)})
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-[#2b2d54]">
                        {formatINR(inst.incrementalDue)}
                      </div>
                      {inst.interest234C > 0 && (
                        <div className="text-[10px] text-rose-600 font-semibold">
                          Int: {formatINR(inst.interest234C)}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {result.totalInterest > 0 && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex justify-between font-bold">
                  <span>Estimated Interest (234B + 234C)</span>
                  <span>{formatINR(result.totalInterest)}</span>
                </div>
              )}
            </div>
          )}
        </ResultCardShell>
      </div>
    </div>
  );
}

/* ========================================================================= */
/* 3. HRA EXEMPTION CALCULATOR                                               */
/* ========================================================================= */
function HraWidget({ whatsappUrl }: { whatsappUrl: string }) {
  const [basicSalary, setBasicSalary] = useState(0);
  const [da, setDa] = useState(0);
  const [hraReceived, setHraReceived] = useState(0);
  const [rentPaid, setRentPaid] = useState(0);
  const [isMetro, setIsMetro] = useState(true);

  const result = useMemo(
    () => calculateHra({ basicSalary, da, hraReceived, rentPaid, isMetro }),
    [basicSalary, da, hraReceived, rentPaid, isMetro]
  );

  return (
    <div className="bg-white rounded-2xl border border-stone-200/80 border-t-4 border-t-[#2b2d54] p-5 sm:p-7 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
      <div className="lg:col-span-7 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <CurrencyInput label="Basic Salary (Annual)" value={basicSalary} onChange={setBasicSalary} />
          <CurrencyInput label="Dearness Allowance (Annual)" value={da} onChange={setDa} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <CurrencyInput label="HRA Received (Annual)" value={hraReceived} onChange={setHraReceived} />
          <CurrencyInput label="Total Rent Paid (Annual)" value={rentPaid} onChange={setRentPaid} />
        </div>
        <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={isMetro}
            onChange={(e) => setIsMetro(e.target.checked)}
            className="w-4 h-4 rounded border-stone-300 text-[#2b2d54]"
          />
          <span>I live in a Metro city (Delhi, Mumbai, Kolkata, or Chennai — 50% limit)</span>
        </label>
      </div>

      <div className="lg:col-span-5">
        <ResultCardShell title="HRA Exemption" whatsappUrl={whatsappUrl}>
          {basicSalary <= 0 ? (
            <div className="text-base font-bold text-[#2b2d54]">
              Enter your figures to see the result.
            </div>
          ) : (
            <div className="space-y-3">
              <div className="p-3.5 rounded-xl bg-[#2b2d54] text-white flex justify-between items-center">
                <span className="text-xs font-semibold">Exempt HRA</span>
                <span className="text-xl font-extrabold text-[#fcdd5e]">
                  {formatINR(result.exemptHra)}
                </span>
              </div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 px-1">
                <span>Taxable HRA:</span>
                <span>{formatINR(result.taxableHra)}</span>
              </div>
              <div className="pt-2 border-t border-stone-200 text-[11px] text-slate-500 space-y-1">
                <div className="flex justify-between">
                  <span>1. Actual HRA received:</span>
                  <span>{formatINR(result.actualHra)}</span>
                </div>
                <div className="flex justify-between">
                  <span>2. {isMetro ? '50%' : '40%'} of Basic + DA:</span>
                  <span>{formatINR(result.percentOfSalary)}</span>
                </div>
                <div className="flex justify-between">
                  <span>3. Rent paid − 10% of Basic + DA:</span>
                  <span>{formatINR(result.rentMinusTenPercent)}</span>
                </div>
              </div>
            </div>
          )}
        </ResultCardShell>
      </div>
    </div>
  );
}

/* ========================================================================= */
/* 4. CAPITAL GAINS TAX CALCULATOR                                           */
/* ========================================================================= */
function CapitalGainsWidget({
  yearConfigs,
  selectedYearKey,
  onYearChange,
  activeConfig,
  whatsappUrl,
}: {
  yearConfigs: TaxYearConfig[];
  selectedYearKey: string;
  onYearChange: (k: string) => void;
  activeConfig: TaxYearConfig;
  whatsappUrl: string;
}) {
  const [assetType, setAssetType] = useState<'equity' | 'property_other'>('equity');
  const [holdingTerm, setHoldingTerm] = useState<'short' | 'long'>('long');
  const [saleValue, setSaleValue] = useState(0);
  const [purchaseValue, setPurchaseValue] = useState(0);
  const [transferExpenses, setTransferExpenses] = useState(0);
  const [slabRateForOtherStcg, setSlabRateForOtherStcg] = useState(30);

  const result = useMemo(
    () =>
      calculateCapitalGains(
        { assetType, holdingTerm, saleValue, purchaseValue, transferExpenses, slabRateForOtherStcg },
        activeConfig.config
      ),
    [assetType, holdingTerm, saleValue, purchaseValue, transferExpenses, slabRateForOtherStcg, activeConfig]
  );

  return (
    <div className="bg-white rounded-2xl border border-stone-200/80 border-t-4 border-t-[#2b2d54] p-5 sm:p-7 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
      <div className="lg:col-span-7 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#2b2d54] mb-1.5">Year</label>
            <select
              value={selectedYearKey}
              onChange={(e) => onYearChange(e.target.value)}
              className="w-full px-3 py-2.5 text-xs font-medium text-[#2b2d54] bg-white rounded-xl border border-stone-300 outline-none"
            >
              {yearConfigs.map((y) => (
                <option key={y.year_key} value={y.year_key}>
                  {y.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#2b2d54] mb-1.5">Asset Type</label>
            <select
              value={assetType}
              onChange={(e) => setAssetType(e.target.value as any)}
              className="w-full px-3 py-2.5 text-xs font-medium text-[#2b2d54] bg-white rounded-xl border border-stone-300 outline-none"
            >
              <option value="equity">Listed Equity / Equity MF</option>
              <option value="property_other">Real Estate / Gold / Other</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#2b2d54] mb-1.5">Holding Term</label>
            <select
              value={holdingTerm}
              onChange={(e) => setHoldingTerm(e.target.value as any)}
              className="w-full px-3 py-2.5 text-xs font-medium text-[#2b2d54] bg-white rounded-xl border border-stone-300 outline-none"
            >
              <option value="long">Long-Term (LTCG)</option>
              <option value="short">Short-Term (STCG)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <CurrencyInput label="Total Sale Value" value={saleValue} onChange={setSaleValue} />
          <CurrencyInput label="Purchase / Cost Value" value={purchaseValue} onChange={setPurchaseValue} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <CurrencyInput label="Transfer / Brokerage Expenses" value={transferExpenses} onChange={setTransferExpenses} />
          {assetType === 'property_other' && holdingTerm === 'short' && (
            <div>
              <label className="block text-xs font-semibold text-[#2b2d54] mb-1.5">
                Applicable Income Slab (%)
              </label>
              <select
                value={slabRateForOtherStcg}
                onChange={(e) => setSlabRateForOtherStcg(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-sm font-medium text-[#2b2d54] bg-white rounded-xl border border-stone-300 outline-none"
              >
                <option value={5}>5%</option>
                <option value={10}>10%</option>
                <option value={15}>15%</option>
                <option value={20}>20%</option>
                <option value={30}>30%</option>
              </select>
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-5">
        <ResultCardShell title="Capital Gains" whatsappUrl={whatsappUrl}>
          {saleValue <= 0 ? (
            <div className="text-base font-bold text-[#2b2d54]">
              Enter your figures to see the result.
            </div>
          ) : (
            <div className="space-y-2.5 text-xs">
              <div className="p-3.5 rounded-xl bg-[#2b2d54] text-white flex justify-between items-center">
                <span className="font-semibold">Total Tax (incl. Cess)</span>
                <span className="text-xl font-extrabold text-[#fcdd5e]">
                  {formatINR(result.totalTax)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Capital Gain:</span>
                <span className="font-bold text-[#2b2d54]">{formatINR(result.grossGain)}</span>
              </div>
              {result.exemptionApplied > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Exemption u/s 112A:</span>
                  <span className="font-bold">− {formatINR(result.exemptionApplied)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Taxable Gain (@ {result.taxRatePercent}%):</span>
                <span className="font-bold text-[#2b2d54]">{formatINR(result.taxableGain)}</span>
              </div>
              <div className="flex justify-between text-slate-600 pt-1 border-t border-stone-200">
                <span>Net Proceeds After Tax:</span>
                <span className="font-bold text-[#2b2d54]">{formatINR(result.netProceedsAfterTax)}</span>
              </div>
            </div>
          )}
        </ResultCardShell>
      </div>
    </div>
  );
}

/* ========================================================================= */
/* 5. GST CALCULATOR                                                         */
/* ========================================================================= */
function GstWidget({
  activeConfig,
  whatsappUrl,
}: {
  activeConfig: TaxYearConfig;
  whatsappUrl: string;
}) {
  const gstRates = activeConfig?.config?.gst_rates?.length
    ? activeConfig.config.gst_rates
    : [5, 12, 18, 28];

  const [amount, setAmount] = useState(0);
  const [ratePercent, setRatePercent] = useState(gstRates.includes(18) ? 18 : gstRates[0]);
  const [mode, setMode] = useState<'exclusive' | 'inclusive'>('exclusive');
  const [supplyType, setSupplyType] = useState<'intra' | 'inter'>('intra');

  const result = useMemo(
    () => calculateGst({ amount, ratePercent, mode, supplyType }),
    [amount, ratePercent, mode, supplyType]
  );

  return (
    <div className="bg-white rounded-2xl border border-stone-200/80 border-t-4 border-t-[#2b2d54] p-5 sm:p-7 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
      <div className="lg:col-span-7 space-y-4">
        <CurrencyInput
          label={mode === 'exclusive' ? 'Base Amount (Excluding GST)' : 'Total Amount (Including GST)'}
          value={amount}
          onChange={setAmount}
        />

        <div>
          <label className="block text-xs font-semibold text-[#2b2d54] mb-1.5">
            GST Slab Rate
          </label>
          <div className="flex flex-wrap gap-2">
            {gstRates.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRatePercent(r)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  ratePercent === r
                    ? 'bg-[#2b2d54] text-[#fcdd5e] border-[#2b2d54]'
                    : 'bg-white text-[#2b2d54] border-stone-300 hover:bg-stone-50'
                }`}
              >
                {r}%
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#2b2d54] mb-1.5">Calculation Mode</label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as any)}
              className="w-full px-3.5 py-2.5 text-xs font-medium text-[#2b2d54] bg-white rounded-xl border border-stone-300 outline-none"
            >
              <option value="exclusive">Add GST (Exclusive)</option>
              <option value="inclusive">Remove GST (Inclusive)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2b2d54] mb-1.5">Supply Type</label>
            <select
              value={supplyType}
              onChange={(e) => setSupplyType(e.target.value as any)}
              className="w-full px-3.5 py-2.5 text-xs font-medium text-[#2b2d54] bg-white rounded-xl border border-stone-300 outline-none"
            >
              <option value="intra">Intra-State (CGST + SGST)</option>
              <option value="inter">Inter-State (IGST)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5">
        <ResultCardShell title="GST" whatsappUrl={whatsappUrl}>
          {amount <= 0 ? (
            <div className="text-base font-bold text-[#2b2d54]">
              Enter your figures to see the result.
            </div>
          ) : (
            <div className="space-y-2.5 text-xs">
              <div className="p-3.5 rounded-xl bg-[#2b2d54] text-white flex justify-between items-center">
                <span className="font-semibold">Total Invoice Value</span>
                <span className="text-xl font-extrabold text-[#fcdd5e]">
                  {formatINR(result.totalAmount)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Base Taxable Value:</span>
                <span className="font-bold text-[#2b2d54]">{formatINR(result.baseAmount)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Total GST ({ratePercent}%):</span>
                <span className="font-bold text-[#2b2d54]">{formatINR(result.totalGst)}</span>
              </div>
              {supplyType === 'intra' ? (
                <>
                  <div className="flex justify-between text-slate-500">
                    <span>CGST ({ratePercent / 2}%):</span>
                    <span>{formatINR(result.cgst)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>SGST ({ratePercent / 2}%):</span>
                    <span>{formatINR(result.sgst)}</span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between text-slate-500">
                  <span>IGST ({ratePercent}%):</span>
                  <span>{formatINR(result.igst)}</span>
                </div>
              )}
            </div>
          )}
        </ResultCardShell>
      </div>
    </div>
  );
}

/* ========================================================================= */
/* 6. GRATUITY CALCULATOR                                                    */
/* ========================================================================= */
function GratuityWidget({
  activeConfig,
  whatsappUrl,
}: {
  activeConfig: TaxYearConfig;
  whatsappUrl: string;
}) {
  const [monthlyBasicPlusDa, setMonthlyBasicPlusDa] = useState(0);
  const [yearsOfService, setYearsOfService] = useState(5);
  const [monthsExtra, setMonthsExtra] = useState(0);
  const [isCoveredUnderAct, setIsCoveredUnderAct] = useState(true);

  const exemptLimit = activeConfig?.config?.gratuity_exempt_limit || 2000000;
  const result = useMemo(
    () =>
      calculateGratuity(
        { monthlyBasicPlusDa, yearsOfService, monthsExtra, isCoveredUnderAct },
        exemptLimit
      ),
    [monthlyBasicPlusDa, yearsOfService, monthsExtra, isCoveredUnderAct, exemptLimit]
  );

  return (
    <div className="bg-white rounded-2xl border border-stone-200/80 border-t-4 border-t-[#2b2d54] p-5 sm:p-7 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
      <div className="lg:col-span-7 space-y-4">
        <CurrencyInput
          label="Last Drawn Monthly Salary (Basic + DA)"
          value={monthlyBasicPlusDa}
          onChange={setMonthlyBasicPlusDa}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#2b2d54] mb-1.5">
              Completed Years of Service
            </label>
            <input
              type="number"
              min={0}
              value={yearsOfService}
              onChange={(e) => setYearsOfService(Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-3.5 py-2.5 text-sm font-medium text-[#2b2d54] bg-white rounded-xl border border-stone-300 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#2b2d54] mb-1.5">
              Additional Months (0–11)
            </label>
            <input
              type="number"
              min={0}
              max={11}
              value={monthsExtra}
              onChange={(e) => setMonthsExtra(Math.min(11, Math.max(0, Number(e.target.value) || 0)))}
              className="w-full px-3.5 py-2.5 text-sm font-medium text-[#2b2d54] bg-white rounded-xl border border-stone-300 outline-none"
            />
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={isCoveredUnderAct}
            onChange={(e) => setIsCoveredUnderAct(e.target.checked)}
            className="w-4 h-4 rounded border-stone-300 text-[#2b2d54]"
          />
          <span>Employer is covered under the Payment of Gratuity Act, 1972 (15/26 formula)</span>
        </label>
      </div>

      <div className="lg:col-span-5">
        <ResultCardShell title="Gratuity" whatsappUrl={whatsappUrl}>
          {monthlyBasicPlusDa <= 0 ? (
            <div className="text-base font-bold text-[#2b2d54]">
              Enter your figures to see the result.
            </div>
          ) : (
            <div className="space-y-2.5 text-xs">
              <div className="p-3.5 rounded-xl bg-[#2b2d54] text-white flex justify-between items-center">
                <span className="font-semibold">Eligible Gratuity</span>
                <span className="text-xl font-extrabold text-[#fcdd5e]">
                  {formatINR(result.gratuityAmount)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Years Counted:</span>
                <span className="font-bold text-[#2b2d54]">{result.countedYears} years</span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span>Tax-Exempt Gratuity:</span>
                <span className="font-bold">{formatINR(result.exemptGratuity)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Taxable Gratuity:</span>
                <span className="font-bold text-[#2b2d54]">{formatINR(result.taxableGratuity)}</span>
              </div>
            </div>
          )}
        </ResultCardShell>
      </div>
    </div>
  );
}
