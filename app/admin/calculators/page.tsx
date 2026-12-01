'use client';

import React, { useState, useEffect } from 'react';
import {
  Calculator,
  Edit,
  Plus,
  Trash2,
  Save,
  RefreshCw,
  ExternalLink,
  X,
  Calendar,
  FileText,
  Table,
  HelpCircle,
  BookOpen,
  ListChecks,
  AlertCircle,
  Search,
} from 'lucide-react';
import {
  TaxCalculatorItem,
  TaxYearConfig,
  RateLimitRow,
  WorkedExampleRow,
  FAQItem,
  KeyTermItem,
} from '@/types';
import {
  DEFAULT_TAX_CALCULATORS,
  DEFAULT_TAX_YEAR_CONFIGS,
} from '@/lib/calculators/defaults';
import { AdminToast } from '@/components/admin/AdminToast';
import { DeleteConfirmModal } from '@/components/admin/DeleteConfirmModal';
import { useBodyScrollLock } from '@/lib/hooks/useBodyScrollLock';

export default function AdminCalculatorsPage() {
  const [activeTab, setActiveTab] = useState<'pages' | 'years'>('pages');
  const [calculators, setCalculators] = useState<TaxCalculatorItem[]>([]);
  const [yearConfigs, setYearConfigs] = useState<TaxYearConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Edit Calculator Content Modal
  const [editingCalc, setEditingCalc] = useState<TaxCalculatorItem | null>(null);
  const [isCalcModalOpen, setIsCalcModalOpen] = useState(false);

  // Edit Tax Year Config Modal
  const [editingYear, setEditingYear] = useState<TaxYearConfig | null>(null);
  const [isYearModalOpen, setIsYearModalOpen] = useState(false);
  const [gstRatesText, setGstRatesText] = useState('5, 12, 18, 28, 40');

  // Delete Confirmation
  const [deleteYearId, setDeleteYearId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useBodyScrollLock(isCalcModalOpen || isYearModalOpen);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [calcRes, yearRes] = await Promise.all([
        fetch('/api/admin/content/save?table=tax_calculators'),
        fetch('/api/admin/content/save?table=tax_year_configs'),
      ]);

      let loadedCalcs: TaxCalculatorItem[] = [];
      if (calcRes.ok) {
        const data = await calcRes.json();
        if (Array.isArray(data) && data.length > 0) {
          const dbMap = new Map((data as TaxCalculatorItem[]).map((c) => [c.slug, c]));
          loadedCalcs = DEFAULT_TAX_CALCULATORS.map((def) => dbMap.get(def.slug) || def);
        }
      }
      setCalculators(loadedCalcs.length > 0 ? loadedCalcs : DEFAULT_TAX_CALCULATORS);

      let loadedYears: TaxYearConfig[] = [];
      if (yearRes.ok) {
        const yData = await yearRes.json();
        if (Array.isArray(yData) && yData.length > 0) {
          loadedYears = yData;
        }
      }
      setYearConfigs(loadedYears.length > 0 ? loadedYears : DEFAULT_TAX_YEAR_CONFIGS);
    } catch {
      setCalculators(DEFAULT_TAX_CALCULATORS);
      setYearConfigs(DEFAULT_TAX_YEAR_CONFIGS);
    } finally {
      setLoading(false);
    }
  };

  // =========================================================================
  // Calculator Page Content Handlers
  // =========================================================================
  const handleEditCalc = (calc: TaxCalculatorItem) => {
    setEditingCalc({
      ...calc,
      rates_and_limits: Array.isArray(calc.rates_and_limits) ? calc.rates_and_limits : [],
      worked_example: calc.worked_example || { title: '', description: '', rows: [] },
      leaves_out: Array.isArray(calc.leaves_out) ? calc.leaves_out : [],
      faqs: Array.isArray(calc.faqs) ? calc.faqs : [],
      key_terms: Array.isArray(calc.key_terms) ? calc.key_terms : [],
    });
    setIsCalcModalOpen(true);
  };

  const handleSaveCalc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCalc) return;
    setSaving(true);
    setMessage(null);

    try {
      const payload = {
        ...editingCalc,
        updated_at: new Date().toISOString(),
      };
      // If id is a non-UUID placeholder like "calc-income-tax", let route.ts generate UUID & match by slug
      const isPlaceholderId = !/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(payload.id || '');
      if (isPlaceholderId) {
        delete (payload as any).id;
      }

      const res = await fetch('/api/admin/content/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          table: 'tax_calculators',
          matchKey: 'slug',
          matchValue: editingCalc.slug,
          data: payload,
        }),
      });

      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || 'Failed to save calculator content');

      setIsCalcModalOpen(false);
      setMessage({ type: 'success', text: `${editingCalc.title} content saved!` });
      fetchData();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Error saving calculator' });
    } finally {
      setSaving(false);
    }
  };

  // =========================================================================
  // Tax Year Config Handlers
  // =========================================================================
  const handleAddYear = () => {
    const base = yearConfigs[0] || DEFAULT_TAX_YEAR_CONFIGS[0];
    setEditingYear({
      id: '',
      year_key: '',
      label: '',
      is_default: false,
      is_active: true,
      display_order: yearConfigs.length + 1,
      config: JSON.parse(JSON.stringify(base.config)),
    });
    setGstRatesText((base.config.gst_rates || [5, 12, 18, 28]).join(', '));
    setIsYearModalOpen(true);
  };

  const handleEditYear = (yr: TaxYearConfig) => {
    setEditingYear(JSON.parse(JSON.stringify(yr)));
    setGstRatesText((yr.config?.gst_rates || [5, 12, 18, 28]).join(', '));
    setIsYearModalOpen(true);
  };

  const handleSaveYear = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingYear) return;
    setSaving(true);
    setMessage(null);

    try {
      const parsedGst = gstRatesText
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => !isNaN(n) && n >= 0);

      const payload: any = {
        ...editingYear,
        config: {
          ...editingYear.config,
          gst_rates: parsedGst.length > 0 ? parsedGst : [5, 12, 18, 28],
        },
        updated_at: new Date().toISOString(),
      };
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(payload.id || '')) {
        delete payload.id;
      }

      const res = await fetch('/api/admin/content/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          table: 'tax_year_configs',
          matchKey: 'year_key',
          matchValue: editingYear.year_key,
          data: payload,
        }),
      });

      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || 'Failed to save tax year config');

      setIsYearModalOpen(false);
      setMessage({ type: 'success', text: `Tax year "${editingYear.label}" saved!` });
      fetchData();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Error saving tax year' });
    } finally {
      setSaving(false);
    }
  };

  const executeDeleteYear = async () => {
    if (!deleteYearId) return;
    setDeleting(true);
    try {
      const res = await fetch('/api/admin/content/save', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ table: 'tax_year_configs', id: deleteYearId }),
      });
      if (!res.ok) throw new Error('Failed to delete tax year');
      setMessage({ type: 'success', text: 'Tax year removed' });
      fetchData();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Error deleting tax year' });
    } finally {
      setDeleting(false);
      setDeleteYearId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-16">
        <RefreshCw className="w-6 h-6 animate-spin text-brand-blue" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-brand-deepNavy flex items-center gap-2">
            <Calculator className="w-5 h-5 text-brand-gold" />
            <span>Tax Calculators CMS</span>
          </h1>
          <p className="text-xs text-brand-muted">
            Manage calculator explanations, rates, worked examples, FAQs, and yearly Budget slabs
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="/tax-calculators"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 text-xs font-semibold px-3.5 py-2 rounded-xl shadow-xs transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Calculators</span>
          </a>
          {activeTab === 'years' && (
            <button
              type="button"
              onClick={handleAddYear}
              className="inline-flex items-center gap-1.5 bg-[#2b2d54] hover:bg-[#222443] text-white text-xs font-bold px-4 py-2 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#fcdd5e]" />
              <span>Add Tax Year</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-200 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('pages')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            activeTab === 'pages'
              ? 'bg-[#2b2d54] text-[#fcdd5e]'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Calculator Pages CMS ({calculators.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('years')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            activeTab === 'years'
              ? 'bg-[#2b2d54] text-[#fcdd54]'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Tax Year Rates &amp; Slabs ({yearConfigs.length})
        </button>
      </div>

      <AdminToast message={message} onClose={() => setMessage(null)} />

      {/* ===================================================================== */}
      {/* TAB 1: CALCULATOR PAGES CMS                                           */}
      {/* ===================================================================== */}
      {activeTab === 'pages' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {calculators.map((calc) => (
            <div
              key={calc.slug}
              className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex flex-col justify-between hover:border-blue-200 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h2 className="text-sm font-bold text-[#0B192C]">{calc.title}</h2>
                  <a
                    href={`/tax-calculators/${calc.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                    title="Open live calculator"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
                <p className="text-xs text-gray-500 leading-relaxed line-clamp-2 mb-4">
                  {calc.short_description}
                </p>

                <div className="flex flex-wrap gap-1.5 text-[10px] font-semibold text-slate-500 mb-4">
                  <span className="px-2 py-0.5 rounded-md bg-slate-100">
                    FAQs: {calc.faqs?.length || 0}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100">
                    Rates: {calc.rates_and_limits?.length || 0}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100">
                    Terms: {calc.key_terms?.length || 0}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleEditCalc(calc)}
                className="w-full inline-flex items-center justify-center gap-1.5 bg-[#FAF9F6] hover:bg-[#2b2d54] hover:text-white border border-gray-200 text-[#2b2d54] text-xs font-bold py-2.5 rounded-xl transition-colors cursor-pointer"
              >
                <Edit className="w-3.5 h-3.5" />
                <span>Edit Page Content</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: TAX YEAR RATES & SLABS                                         */}
      {/* ===================================================================== */}
      {activeTab === 'years' && (
        <div className="space-y-4">
          {yearConfigs.map((yr) => (
            <div
              key={yr.year_key}
              className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#2b2d54]" />
                  <h3 className="text-sm font-bold text-[#0B192C]">{yr.label}</h3>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                    {yr.year_key}
                  </span>
                  {yr.is_default && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Default
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  New Regime Std Ded: ₹{yr.config.new_regime_std_deduction.toLocaleString('en-IN')} ·
                  87A Rebate: ₹{yr.config.new_regime_rebate_limit.toLocaleString('en-IN')} ·
                  Cess: {yr.config.cess_percent}% ·
                  GST Slabs: {(yr.config.gst_rates || []).join('%, ')}%
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleEditYear(yr)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-[#FAF9F6] hover:bg-blue-50 text-[#2b2d54] border border-gray-200 rounded-xl transition-colors cursor-pointer"
                >
                  <Edit className="w-3.5 h-3.5" />
                  <span>Edit Rates &amp; Slabs</span>
                </button>
                {!yr.is_default && /^[0-9a-f]{8}-/i.test(yr.id || '') && (
                  <button
                    type="button"
                    onClick={() => setDeleteYearId(yr.id)}
                    className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                    title="Delete tax year"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 1: EDIT CALCULATOR PAGE CONTENT                                 */}
      {/* ===================================================================== */}
      {isCalcModalOpen && editingCalc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 shadow-xl border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-base font-bold text-[#0B192C]">
                Edit {editingCalc.title} Content
              </h3>
              <button
                type="button"
                onClick={() => setIsCalcModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCalc} className="space-y-4 pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Calculator Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingCalc.title}
                    onChange={(e) => setEditingCalc({ ...editingCalc, title: e.target.value })}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-gray-300 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Hero Headline
                  </label>
                  <input
                    type="text"
                    value={editingCalc.hero_headline || ''}
                    onChange={(e) =>
                      setEditingCalc({ ...editingCalc, hero_headline: e.target.value })
                    }
                    className="w-full text-xs px-3 py-2 rounded-xl border border-gray-300 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Hero Intro Subtitle
                </label>
                <textarea
                  rows={2}
                  value={editingCalc.hero_subtitle || ''}
                  onChange={(e) =>
                    setEditingCalc({ ...editingCalc, hero_subtitle: e.target.value })
                  }
                  className="w-full text-xs px-3 py-2 rounded-xl border border-gray-300 outline-none resize-none"
                />
              </div>

              {/* 01. HOW IT WORKS */}
              <div className="p-3.5 bg-slate-50/70 rounded-xl border border-slate-200 space-y-2">
                <label className="flex items-center gap-1.5 text-xs font-bold text-[#0B192C]">
                  <FileText className="w-3.5 h-3.5" />
                  <span>01. How the calculation works</span>
                </label>
                <textarea
                  rows={4}
                  placeholder="Explain the rules, thresholds, and formulas (separate paragraphs with blank lines)..."
                  value={editingCalc.how_it_works || ''}
                  onChange={(e) =>
                    setEditingCalc({ ...editingCalc, how_it_works: e.target.value })
                  }
                  className="w-full text-xs px-3 py-2 rounded-lg border border-gray-300 bg-white outline-none resize-y"
                />
              </div>

              {/* 02. RATES AND LIMITS */}
              <div className="p-3.5 bg-slate-50/70 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-1.5 text-xs font-bold text-[#0B192C]">
                    <Table className="w-3.5 h-3.5" />
                    <span>02. Rates and limits table (Row 1 = Table Header)</span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingCalc({
                        ...editingCalc,
                        rates_and_limits: [
                          ...(editingCalc.rates_and_limits || []),
                          { col1: '', col2: '', col3: '' } as RateLimitRow,
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#2b2d54]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Row</span>
                  </button>
                </div>
                {(editingCalc.rates_and_limits || []).map((row, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      placeholder="Col 1"
                      value={row.col1}
                      onChange={(e) => {
                        const next = [...(editingCalc.rates_and_limits || [])];
                        next[idx] = { ...row, col1: e.target.value };
                        setEditingCalc({ ...editingCalc, rates_and_limits: next });
                      }}
                      className="col-span-4 text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Col 2"
                      value={row.col2}
                      onChange={(e) => {
                        const next = [...(editingCalc.rates_and_limits || [])];
                        next[idx] = { ...row, col2: e.target.value };
                        setEditingCalc({ ...editingCalc, rates_and_limits: next });
                      }}
                      className="col-span-4 text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Col 3"
                      value={row.col3}
                      onChange={(e) => {
                        const next = [...(editingCalc.rates_and_limits || [])];
                        next[idx] = { ...row, col3: e.target.value };
                        setEditingCalc({ ...editingCalc, rates_and_limits: next });
                      }}
                      className="col-span-3 text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEditingCalc({
                          ...editingCalc,
                          rates_and_limits: (editingCalc.rates_and_limits || []).filter(
                            (_, i) => i !== idx
                          ),
                        })
                      }
                      className="col-span-1 text-rose-500 hover:text-rose-700 flex justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* 03. WORKED EXAMPLE */}
              <div className="p-3.5 bg-slate-50/70 rounded-xl border border-slate-200 space-y-2.5">
                <label className="flex items-center gap-1.5 text-xs font-bold text-[#0B192C]">
                  <ListChecks className="w-3.5 h-3.5" />
                  <span>03. Worked example</span>
                </label>
                <input
                  type="text"
                  placeholder="Example Card Title (e.g. Tax year 2026-27: ₹2.4 lakh tax with ₹40,000 TDS)"
                  value={editingCalc.worked_example?.title || ''}
                  onChange={(e) =>
                    setEditingCalc({
                      ...editingCalc,
                      worked_example: {
                        ...(editingCalc.worked_example || {}),
                        title: e.target.value,
                      },
                    })
                  }
                  className="w-full text-xs px-3 py-1.5 rounded-lg border border-gray-300 bg-white outline-none"
                />
                <textarea
                  rows={2}
                  placeholder="Scenario description..."
                  value={editingCalc.worked_example?.description || ''}
                  onChange={(e) =>
                    setEditingCalc({
                      ...editingCalc,
                      worked_example: {
                        ...(editingCalc.worked_example || {}),
                        description: e.target.value,
                      },
                    })
                  }
                  className="w-full text-xs px-3 py-1.5 rounded-lg border border-gray-300 bg-white outline-none resize-none"
                />
                {(editingCalc.worked_example?.rows || []).map((row, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      placeholder="Line item label"
                      value={row.label}
                      onChange={(e) => {
                        const rows = [...(editingCalc.worked_example?.rows || [])];
                        rows[idx] = { ...row, label: e.target.value };
                        setEditingCalc({
                          ...editingCalc,
                          worked_example: { ...(editingCalc.worked_example || {}), rows },
                        });
                      }}
                      className="col-span-6 text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Value (e.g. ₹2,00,000)"
                      value={row.value}
                      onChange={(e) => {
                        const rows = [...(editingCalc.worked_example?.rows || [])];
                        rows[idx] = { ...row, value: e.target.value };
                        setEditingCalc({
                          ...editingCalc,
                          worked_example: { ...(editingCalc.worked_example || {}), rows },
                        });
                      }}
                      className="col-span-3 text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white outline-none"
                    />
                    <label className="col-span-2 flex items-center gap-1 text-[10px] text-slate-600">
                      <input
                        type="checkbox"
                        checked={Boolean(row.is_total)}
                        onChange={(e) => {
                          const rows = [...(editingCalc.worked_example?.rows || [])];
                          rows[idx] = { ...row, is_total: e.target.checked };
                          setEditingCalc({
                            ...editingCalc,
                            worked_example: { ...(editingCalc.worked_example || {}), rows },
                          });
                        }}
                      />
                      <span>Bold</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const rows = (editingCalc.worked_example?.rows || []).filter(
                          (_, i) => i !== idx
                        );
                        setEditingCalc({
                          ...editingCalc,
                          worked_example: { ...(editingCalc.worked_example || {}), rows },
                        });
                      }}
                      className="col-span-1 text-rose-500 hover:text-rose-700 flex justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setEditingCalc({
                      ...editingCalc,
                      worked_example: {
                        ...(editingCalc.worked_example || {}),
                        rows: [
                          ...(editingCalc.worked_example?.rows || []),
                          { label: '', value: '', is_total: false } as WorkedExampleRow,
                        ],
                      },
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#2b2d54]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Example Row</span>
                </button>
              </div>

              {/* 04. WHAT THIS CALCULATOR LEAVES OUT */}
              <div className="p-3.5 bg-slate-50/70 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-1.5 text-xs font-bold text-[#0B192C]">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>04. What this calculator leaves out (Bullet points)</span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingCalc({
                        ...editingCalc,
                        leaves_out: [...(editingCalc.leaves_out || []), ''],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#2b2d54]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Point</span>
                  </button>
                </div>
                {(editingCalc.leaves_out || []).map((pt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Disclaimer or edge-case note..."
                      value={pt}
                      onChange={(e) => {
                        const next = [...(editingCalc.leaves_out || [])];
                        next[idx] = e.target.value;
                        setEditingCalc({ ...editingCalc, leaves_out: next });
                      }}
                      className="flex-grow text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEditingCalc({
                          ...editingCalc,
                          leaves_out: (editingCalc.leaves_out || []).filter((_, i) => i !== idx),
                        })
                      }
                      className="text-rose-500 hover:text-rose-700 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* 05. FAQs */}
              <div className="p-3.5 bg-slate-50/70 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-1.5 text-xs font-bold text-[#0B192C]">
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>05. Frequently asked questions</span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingCalc({
                        ...editingCalc,
                        faqs: [...(editingCalc.faqs || []), { q: '', a: '' } as FAQItem],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#2b2d54]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add FAQ</span>
                  </button>
                </div>
                {(editingCalc.faqs || []).map((faq, idx) => (
                  <div key={idx} className="p-2.5 bg-white rounded-lg border border-slate-200 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Question"
                        value={faq.q}
                        onChange={(e) => {
                          const next = [...(editingCalc.faqs || [])];
                          next[idx] = { ...faq, q: e.target.value };
                          setEditingCalc({ ...editingCalc, faqs: next });
                        }}
                        className="flex-grow text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingCalc({
                            ...editingCalc,
                            faqs: (editingCalc.faqs || []).filter((_, i) => i !== idx),
                          })
                        }
                        className="text-rose-500 hover:text-rose-700 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Answer"
                      value={faq.a}
                      onChange={(e) => {
                        const next = [...(editingCalc.faqs || [])];
                        next[idx] = { ...faq, a: e.target.value };
                        setEditingCalc({ ...editingCalc, faqs: next });
                      }}
                      className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 outline-none resize-none"
                    />
                  </div>
                ))}
              </div>

              {/* 06. KEY TERMS */}
              <div className="p-3.5 bg-slate-50/70 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-1.5 text-xs font-bold text-[#0B192C]">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>06. Key terms</span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingCalc({
                        ...editingCalc,
                        key_terms: [
                          ...(editingCalc.key_terms || []),
                          { term: '', definition: '' } as KeyTermItem,
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#2b2d54]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Term</span>
                  </button>
                </div>
                {(editingCalc.key_terms || []).map((t, idx) => (
                  <div key={idx} className="p-2.5 bg-white rounded-lg border border-slate-200 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Term"
                        value={t.term}
                        onChange={(e) => {
                          const next = [...(editingCalc.key_terms || [])];
                          next[idx] = { ...t, term: e.target.value };
                          setEditingCalc({ ...editingCalc, key_terms: next });
                        }}
                        className="flex-grow text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingCalc({
                            ...editingCalc,
                            key_terms: (editingCalc.key_terms || []).filter((_, i) => i !== idx),
                          })
                        }
                        className="text-rose-500 hover:text-rose-700 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Definition"
                      value={t.definition}
                      onChange={(e) => {
                        const next = [...(editingCalc.key_terms || [])];
                        next[idx] = { ...t, definition: e.target.value };
                        setEditingCalc({ ...editingCalc, key_terms: next });
                      }}
                      className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 outline-none resize-none"
                    />
                  </div>
                ))}
              </div>

              {/* SEO */}
              <div className="p-3.5 bg-slate-50/70 rounded-xl border border-slate-200 space-y-2">
                <label className="flex items-center gap-1.5 text-xs font-bold text-[#0B192C]">
                  <Search className="w-3.5 h-3.5" />
                  <span>SEO Metadata (Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="SEO Title"
                  value={editingCalc.seo_title || ''}
                  onChange={(e) => setEditingCalc({ ...editingCalc, seo_title: e.target.value })}
                  className="w-full text-xs px-3 py-1.5 rounded-lg border border-gray-300 bg-white outline-none"
                />
                <textarea
                  rows={2}
                  placeholder="SEO Description"
                  value={editingCalc.seo_description || ''}
                  onChange={(e) =>
                    setEditingCalc({ ...editingCalc, seo_description: e.target.value })
                  }
                  className="w-full text-xs px-3 py-1.5 rounded-lg border border-gray-300 bg-white outline-none resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsCalcModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:text-gray-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#2b2d54] hover:bg-[#222443] text-white rounded-xl shadow-xs disabled:opacity-50 cursor-pointer"
                >
                  {saving ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5 text-[#fcdd5e]" />
                  )}
                  <span>Save Calculator Content</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 2: EDIT TAX YEAR RATES & SLABS                                  */}
      {/* ===================================================================== */}
      {isYearModalOpen && editingYear && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 shadow-xl border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-base font-bold text-[#0B192C]">
                {editingYear.id ? `Edit ${editingYear.label}` : 'Add Tax Year Config'}
              </h3>
              <button
                type="button"
                onClick={() => setIsYearModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveYear} className="space-y-4 pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Year Key * (e.g. 2027-28)
                  </label>
                  <input
                    type="text"
                    required
                    value={editingYear.year_key}
                    onChange={(e) =>
                      setEditingYear({ ...editingYear, year_key: e.target.value })
                    }
                    className="w-full text-xs px-3 py-2 rounded-xl border border-gray-300 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Display Label * (e.g. Tax year 2027-28)
                  </label>
                  <input
                    type="text"
                    required
                    value={editingYear.label}
                    onChange={(e) => setEditingYear({ ...editingYear, label: e.target.value })}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-gray-300 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    New Regime Std Ded (₹)
                  </label>
                  <input
                    type="number"
                    value={editingYear.config.new_regime_std_deduction}
                    onChange={(e) =>
                      setEditingYear({
                        ...editingYear,
                        config: {
                          ...editingYear.config,
                          new_regime_std_deduction: Number(e.target.value) || 0,
                        },
                      })
                    }
                    className="w-full text-xs px-3 py-2 rounded-lg border border-gray-300 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    New Regime 87A Limit (₹)
                  </label>
                  <input
                    type="number"
                    value={editingYear.config.new_regime_rebate_limit}
                    onChange={(e) =>
                      setEditingYear({
                        ...editingYear,
                        config: {
                          ...editingYear.config,
                          new_regime_rebate_limit: Number(e.target.value) || 0,
                        },
                      })
                    }
                    className="w-full text-xs px-3 py-2 rounded-lg border border-gray-300 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Old Regime Std Ded (₹)
                  </label>
                  <input
                    type="number"
                    value={editingYear.config.old_regime_std_deduction}
                    onChange={(e) =>
                      setEditingYear({
                        ...editingYear,
                        config: {
                          ...editingYear.config,
                          old_regime_std_deduction: Number(e.target.value) || 0,
                        },
                      })
                    }
                    className="w-full text-xs px-3 py-2 rounded-lg border border-gray-300 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Cess (%)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={editingYear.config.cess_percent}
                    onChange={(e) =>
                      setEditingYear({
                        ...editingYear,
                        config: {
                          ...editingYear.config,
                          cess_percent: Number(e.target.value) || 0,
                        },
                      })
                    }
                    className="w-full text-xs px-3 py-2 rounded-lg border border-gray-300 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    LTCG Equity Exemption (₹)
                  </label>
                  <input
                    type="number"
                    value={editingYear.config.ltcg_equity_exemption}
                    onChange={(e) =>
                      setEditingYear({
                        ...editingYear,
                        config: {
                          ...editingYear.config,
                          ltcg_equity_exemption: Number(e.target.value) || 0,
                        },
                      })
                    }
                    className="w-full text-xs px-3 py-2 rounded-lg border border-gray-300 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Gratuity Exempt Cap (₹)
                  </label>
                  <input
                    type="number"
                    value={editingYear.config.gratuity_exempt_limit}
                    onChange={(e) =>
                      setEditingYear({
                        ...editingYear,
                        config: {
                          ...editingYear.config,
                          gratuity_exempt_limit: Number(e.target.value) || 0,
                        },
                      })
                    }
                    className="w-full text-xs px-3 py-2 rounded-lg border border-gray-300 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  GST Rate Slabs (comma-separated %)
                </label>
                <input
                  type="text"
                  value={gstRatesText}
                  onChange={(e) => setGstRatesText(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-gray-300 outline-none"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingYear.is_default}
                  onChange={(e) =>
                    setEditingYear({ ...editingYear, is_default: e.target.checked })
                  }
                />
                <span>Set as default Tax Year</span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsYearModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:text-gray-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#2b2d54] hover:bg-[#222443] text-white rounded-xl shadow-xs disabled:opacity-50 cursor-pointer"
                >
                  {saving ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5 text-[#fcdd5e]" />
                  )}
                  <span>Save Tax Year</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <DeleteConfirmModal
        isOpen={Boolean(deleteYearId)}
        title="Delete Tax Year"
        message="Are you sure you want to remove this tax year configuration?"
        loading={deleting}
        onCancel={() => setDeleteYearId(null)}
        onConfirm={executeDeleteYear}
      />
    </div>
  );
}
