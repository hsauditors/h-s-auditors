'use client';

import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  Sparkles,
  FileText,
  HelpCircle,
  Calendar,
  BookOpen,
  Table,
  ListChecks,
  Compass,
  Bell,
  Search,
  CheckCircle2,
  Users,
} from 'lucide-react';
import {
  RichServiceContent,
  HighlightCard,
  DecisionItem,
  KeyFigure,
  DueDateItem,
  ProcessStepItem,
  FAQItem,
  LatestUpdateItem,
  KeyTermItem,
} from '@/types';

interface ServiceRichContentEditorProps {
  value: RichServiceContent;
  onChange: (updated: RichServiceContent) => void;
}

type SectionKey =
  | 'hero'
  | 'highlights'
  | 'what_we_do'
  | 'who_needs_it'
  | 'decision'
  | 'figures'
  | 'dates'
  | 'process'
  | 'faqs'
  | 'updates'
  | 'terms'
  | 'seo';

export function ServiceRichContentEditor({
  value,
  onChange,
}: ServiceRichContentEditorProps) {
  const [openSection, setOpenSection] = useState<SectionKey | null>('hero');

  const toggle = (key: SectionKey) => {
    setOpenSection((prev) => (prev === key ? null : key));
  };

  const highlights = value.highlight_cards || [];
  const whatWeDo = value.what_we_do || [];
  const whoNeedsIt = value.who_needs_it || [];
  const decisions = value.decision_guide || [];
  const figures = value.key_figures || [];
  const dueDates = value.due_dates || [];
  const steps = value.process_steps || [];
  const faqs = value.faqs || [];
  const updates = value.latest_updates || [];
  const terms = value.key_terms || [];

  const updateField = <K extends keyof RichServiceContent>(
    key: K,
    val: RichServiceContent[K]
  ) => {
    onChange({ ...value, [key]: val });
  };

  const SectionHeader = ({
    id,
    title,
    count,
    icon: Icon,
  }: {
    id: SectionKey;
    title: string;
    count?: number;
    icon: React.ComponentType<{ className?: string }>;
  }) => {
    const isOpen = openSection === id;
    return (
      <button
        type="button"
        onClick={() => toggle(id)}
        className="w-full flex items-center justify-between px-3.5 py-2.5 bg-slate-50 hover:bg-slate-100/80 transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          <Icon className="w-3.5 h-3.5 text-[#2b2d54]" />
          <span className="text-xs font-bold text-[#0B192C]">{title}</span>
          {typeof count === 'number' && (
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
              {count}
            </span>
          )}
        </div>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-slate-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400" />
        )}
      </button>
    );
  };

  return (
    <div className="space-y-2.5 pt-2">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Detail Page CMS Sections (Optional)
        </span>
        <span className="text-[10px] text-slate-400">
          Only populated sections appear on the live page
        </span>
      </div>

      {/* 1. HERO & OVERVIEW */}
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
        <SectionHeader id="hero" title="1. Hero & Overview Content" icon={FileText} />
        {openSection === 'hero' && (
          <div className="p-3.5 space-y-3 border-t border-slate-100">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Badge Text
                </label>
                <input
                  type="text"
                  placeholder="e.g. Taxation"
                  value={value.badge_text || ''}
                  onChange={(e) => updateField('badge_text', e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-600 outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Custom Hero Headline
                </label>
                <input
                  type="text"
                  placeholder="Defaults to service title if blank"
                  value={value.hero_headline || ''}
                  onChange={(e) => updateField('hero_headline', e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-600 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Hero Subtitle
              </label>
              <textarea
                rows={2}
                placeholder="Defaults to short description if blank"
                value={value.hero_subtitle || ''}
                onChange={(e) => updateField('hero_subtitle', e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-600 outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                Overview Content (Use blank lines for paragraphs)
              </label>
              <textarea
                rows={4}
                placeholder="Detailed overview paragraphs..."
                value={value.overview_content || ''}
                onChange={(e) => updateField('overview_content', e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-600 outline-none resize-y"
              />
            </div>
          </div>
        )}
      </div>

      {/* 2. HIGHLIGHT STAT CARDS */}
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
        <SectionHeader
          id="highlights"
          title="2. Highlight Metric Cards (Up to 4)"
          count={highlights.length}
          icon={Sparkles}
        />
        {openSection === 'highlights' && (
          <div className="p-3.5 space-y-2.5 border-t border-slate-100">
            {highlights.map((card, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold text-slate-500">Card #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateField(
                        'highlight_cards',
                        highlights.filter((_, i) => i !== idx)
                      )
                    }
                    className="text-rose-500 hover:text-rose-700 p-0.5"
                    title="Remove card"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Value (e.g. Income-tax Act, 2025)"
                    value={card.value}
                    onChange={(e) => {
                      const next = [...highlights];
                      next[idx] = { ...card, value: e.target.value };
                      updateField('highlight_cards', next);
                    }}
                    className="text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Label (e.g. New tax law)"
                    value={card.label}
                    onChange={(e) => {
                      const next = [...highlights];
                      next[idx] = { ...card, label: e.target.value };
                      updateField('highlight_cards', next);
                    }}
                    className="text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white outline-none"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Subtext (optional, e.g. In force from 1 April 2026)"
                  value={card.subtext || ''}
                  onChange={(e) => {
                    const next = [...highlights];
                    next[idx] = { ...card, subtext: e.target.value };
                    updateField('highlight_cards', next);
                  }}
                  className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white outline-none"
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                updateField('highlight_cards', [
                  ...highlights,
                  { value: '', label: '', subtext: '' } as HighlightCard,
                ])
              }
              className="inline-flex items-center gap-1 text-xs font-bold text-[#2b2d54] hover:text-blue-700"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Highlight Card</span>
            </button>
          </div>
        )}
      </div>

      {/* 3. WHAT WE DO */}
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
        <SectionHeader
          id="what_we_do"
          title="What We Do (Checklist)"
          count={whatWeDo.length}
          icon={CheckCircle2}
        />
        {openSection === 'what_we_do' && (
          <div className="p-3.5 space-y-2 border-t border-slate-100">
            {whatWeDo.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="e.g. Choosing the correct ITR form (ITR-1 to ITR-7) and the better tax regime"
                  value={item}
                  onChange={(e) => {
                    const next = [...whatWeDo];
                    next[idx] = e.target.value;
                    updateField('what_we_do', next);
                  }}
                  className="flex-grow text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateField(
                      'what_we_do',
                      whatWeDo.filter((_, i) => i !== idx)
                    )
                  }
                  className="text-rose-500 hover:text-rose-700 p-1"
                  title="Remove item"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => updateField('what_we_do', [...whatWeDo, ''])}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#2b2d54] hover:text-blue-700 pt-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add What We Do Item</span>
            </button>
          </div>
        )}
      </div>

      {/* 4. WHO NEEDS IT */}
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
        <SectionHeader
          id="who_needs_it"
          title="Who Needs It (Eligibility Checklist)"
          count={whoNeedsIt.length}
          icon={Users}
        />
        {openSection === 'who_needs_it' && (
          <div className="p-3.5 space-y-2 border-t border-slate-100">
            {whoNeedsIt.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="e.g. Mandatory if gross total income exceeds the basic exemption limit"
                  value={item}
                  onChange={(e) => {
                    const next = [...whoNeedsIt];
                    next[idx] = e.target.value;
                    updateField('who_needs_it', next);
                  }}
                  className="flex-grow text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateField(
                      'who_needs_it',
                      whoNeedsIt.filter((_, i) => i !== idx)
                    )
                  }
                  className="text-rose-500 hover:text-rose-700 p-1"
                  title="Remove item"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => updateField('who_needs_it', [...whoNeedsIt, ''])}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#2b2d54] hover:text-blue-700 pt-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Who Needs It Item</span>
            </button>
          </div>
        )}
      </div>

      {/* 3. DECISION GUIDE */}
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
        <SectionHeader
          id="decision"
          title="3. Which Service Do You Need? (Decision Guide)"
          count={decisions.length}
          icon={Compass}
        />
        {openSection === 'decision' && (
          <div className="p-3.5 space-y-2.5 border-t border-slate-100">
            {decisions.map((item, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-500">Row #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateField(
                        'decision_guide',
                        decisions.filter((_, i) => i !== idx)
                      )
                    }
                    className="text-rose-500 hover:text-rose-700 p-0.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Client situation (e.g. You earn a salary and want your ITR filed)"
                  value={item.situation}
                  onChange={(e) => {
                    const next = [...decisions];
                    next[idx] = { ...item, situation: e.target.value };
                    updateField('decision_guide', next);
                  }}
                  className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white outline-none"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Recommended service (e.g. Income Tax Filing)"
                    value={item.recommendation}
                    onChange={(e) => {
                      const next = [...decisions];
                      next[idx] = { ...item, recommendation: e.target.value };
                      updateField('decision_guide', next);
                    }}
                    className="text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Link URL (optional, e.g. /services/taxation/itr)"
                    value={item.link || ''}
                    onChange={(e) => {
                      const next = [...decisions];
                      next[idx] = { ...item, link: e.target.value };
                      updateField('decision_guide', next);
                    }}
                    className="text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white outline-none"
                  />
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                updateField('decision_guide', [
                  ...decisions,
                  { situation: '', recommendation: '', link: '' } as DecisionItem,
                ])
              }
              className="inline-flex items-center gap-1 text-xs font-bold text-[#2b2d54] hover:text-blue-700"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Decision Row</span>
            </button>
          </div>
        )}
      </div>

      {/* 4. KEY FIGURES & DATA */}
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
        <SectionHeader
          id="figures"
          title="4. Key Figures & Data Table"
          count={figures.length}
          icon={Table}
        />
        {openSection === 'figures' && (
          <div className="p-3.5 space-y-2.5 border-t border-slate-100">
            {figures.map((row, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-500">Row #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateField(
                        'key_figures',
                        figures.filter((_, i) => i !== idx)
                      )
                    }
                    className="text-rose-500 hover:text-rose-700 p-0.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Period / Column 1"
                    value={row.period}
                    onChange={(e) => {
                      const next = [...figures];
                      next[idx] = { ...row, period: e.target.value };
                      updateField('key_figures', next);
                    }}
                    className="text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Governing Law / Column 2"
                    value={row.governing_law}
                    onChange={(e) => {
                      const next = [...figures];
                      next[idx] = { ...row, governing_law: e.target.value };
                      updateField('key_figures', next);
                    }}
                    className="text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Terminology / Column 3"
                    value={row.terminology}
                    onChange={(e) => {
                      const next = [...figures];
                      next[idx] = { ...row, terminology: e.target.value };
                      updateField('key_figures', next);
                    }}
                    className="text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white outline-none"
                  />
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                updateField('key_figures', [
                  ...figures,
                  { period: '', governing_law: '', terminology: '' } as KeyFigure,
                ])
              }
              className="inline-flex items-center gap-1 text-xs font-bold text-[#2b2d54] hover:text-blue-700"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Table Row</span>
            </button>
          </div>
        )}
      </div>

      {/* 5. KEY DUE DATES */}
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
        <SectionHeader
          id="dates"
          title="5. Key Due Dates"
          count={dueDates.length}
          icon={Calendar}
        />
        {openSection === 'dates' && (
          <div className="p-3.5 space-y-2.5 border-t border-slate-100">
            {dueDates.map((item, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-500">Due Date #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateField(
                        'due_dates',
                        dueDates.filter((_, i) => i !== idx)
                      )
                    }
                    className="text-rose-500 hover:text-rose-700 p-0.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Date (e.g. 31 March 2027)"
                    value={item.date}
                    onChange={(e) => {
                      const next = [...dueDates];
                      next[idx] = { ...item, date: e.target.value };
                      updateField('due_dates', next);
                    }}
                    className="text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Title (e.g. Revised ITR AY 2026-27)"
                    value={item.title}
                    onChange={(e) => {
                      const next = [...dueDates];
                      next[idx] = { ...item, title: e.target.value };
                      updateField('due_dates', next);
                    }}
                    className="text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white outline-none"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Description (e.g. Taxpayers who need to correct a filed return)"
                  value={item.description}
                  onChange={(e) => {
                    const next = [...dueDates];
                    next[idx] = { ...item, description: e.target.value };
                    updateField('due_dates', next);
                  }}
                  className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white outline-none"
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                updateField('due_dates', [
                  ...dueDates,
                  { date: '', title: '', description: '' } as DueDateItem,
                ])
              }
              className="inline-flex items-center gap-1 text-xs font-bold text-[#2b2d54] hover:text-blue-700"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Due Date</span>
            </button>
          </div>
        )}
      </div>

      {/* 6. HOW WE WORK */}
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
        <SectionHeader
          id="process"
          title="6. How We Work (Process Steps)"
          count={steps.length}
          icon={ListChecks}
        />
        {openSection === 'process' && (
          <div className="p-3.5 space-y-2.5 border-t border-slate-100">
            {steps.map((st, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-500">Step #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateField(
                        'process_steps',
                        steps.filter((_, i) => i !== idx)
                      )
                    }
                    className="text-rose-500 hover:text-rose-700 p-0.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Step Title (e.g. Tax Review)"
                  value={st.title}
                  onChange={(e) => {
                    const next = [...steps];
                    next[idx] = { ...st, step: idx + 1, title: e.target.value };
                    updateField('process_steps', next);
                  }}
                  className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white outline-none"
                />
                <textarea
                  rows={2}
                  placeholder="Step Description"
                  value={st.description}
                  onChange={(e) => {
                    const next = [...steps];
                    next[idx] = { ...st, step: idx + 1, description: e.target.value };
                    updateField('process_steps', next);
                  }}
                  className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white outline-none resize-none"
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                updateField('process_steps', [
                  ...steps,
                  { step: steps.length + 1, title: '', description: '' } as ProcessStepItem,
                ])
              }
              className="inline-flex items-center gap-1 text-xs font-bold text-[#2b2d54] hover:text-blue-700"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Process Step</span>
            </button>
          </div>
        )}
      </div>

      {/* 7. FAQs */}
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
        <SectionHeader
          id="faqs"
          title="7. Frequently Asked Questions (FAQs)"
          count={faqs.length}
          icon={HelpCircle}
        />
        {openSection === 'faqs' && (
          <div className="p-3.5 space-y-2.5 border-t border-slate-100">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-500">FAQ #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateField(
                        'faqs',
                        faqs.filter((_, i) => i !== idx)
                      )
                    }
                    className="text-rose-500 hover:text-rose-700 p-0.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Question"
                  value={faq.q}
                  onChange={(e) => {
                    const next = [...faqs];
                    next[idx] = { ...faq, q: e.target.value };
                    updateField('faqs', next);
                  }}
                  className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white outline-none"
                />
                <textarea
                  rows={2}
                  placeholder="Answer"
                  value={faq.a}
                  onChange={(e) => {
                    const next = [...faqs];
                    next[idx] = { ...faq, a: e.target.value };
                    updateField('faqs', next);
                  }}
                  className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white outline-none resize-none"
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                updateField('faqs', [...faqs, { q: '', a: '' } as FAQItem])
              }
              className="inline-flex items-center gap-1 text-xs font-bold text-[#2b2d54] hover:text-blue-700"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add FAQ</span>
            </button>
          </div>
        )}
      </div>

      {/* 8. LATEST UPDATES */}
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
        <SectionHeader
          id="updates"
          title="8. Latest Updates"
          count={updates.length}
          icon={Bell}
        />
        {openSection === 'updates' && (
          <div className="p-3.5 space-y-2.5 border-t border-slate-100">
            {updates.map((upd, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-500">Update #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateField(
                        'latest_updates',
                        updates.filter((_, i) => i !== idx)
                      )
                    }
                    className="text-rose-500 hover:text-rose-700 p-0.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Date (e.g. 10 Nov 2026)"
                    value={upd.date}
                    onChange={(e) => {
                      const next = [...updates];
                      next[idx] = { ...upd, date: e.target.value };
                      updateField('latest_updates', next);
                    }}
                    className="text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Update Headline"
                    value={upd.title}
                    onChange={(e) => {
                      const next = [...updates];
                      next[idx] = { ...upd, title: e.target.value };
                      updateField('latest_updates', next);
                    }}
                    className="sm:col-span-2 text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white outline-none"
                  />
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                updateField('latest_updates', [
                  ...updates,
                  { date: '', title: '', link: '' } as LatestUpdateItem,
                ])
              }
              className="inline-flex items-center gap-1 text-xs font-bold text-[#2b2d54] hover:text-blue-700"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Update</span>
            </button>
          </div>
        )}
      </div>

      {/* 9. KEY TERMS */}
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
        <SectionHeader
          id="terms"
          title="9. Key Terms (Glossary)"
          count={terms.length}
          icon={BookOpen}
        />
        {openSection === 'terms' && (
          <div className="p-3.5 space-y-2.5 border-t border-slate-100">
            {terms.map((item, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-500">Term #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateField(
                        'key_terms',
                        terms.filter((_, i) => i !== idx)
                      )
                    }
                    className="text-rose-500 hover:text-rose-700 p-0.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Term (e.g. Tax year)"
                  value={item.term}
                  onChange={(e) => {
                    const next = [...terms];
                    next[idx] = { ...item, term: e.target.value };
                    updateField('key_terms', next);
                  }}
                  className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white outline-none"
                />
                <textarea
                  rows={2}
                  placeholder="Definition"
                  value={item.definition}
                  onChange={(e) => {
                    const next = [...terms];
                    next[idx] = { ...item, definition: e.target.value };
                    updateField('key_terms', next);
                  }}
                  className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white outline-none resize-none"
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                updateField('key_terms', [
                  ...terms,
                  { term: '', definition: '' } as KeyTermItem,
                ])
              }
              className="inline-flex items-center gap-1 text-xs font-bold text-[#2b2d54] hover:text-blue-700"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Key Term</span>
            </button>
          </div>
        )}
      </div>

      {/* 10. SEO SETTINGS */}
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
        <SectionHeader id="seo" title="10. SEO Metadata (Optional)" icon={Search} />
        {openSection === 'seo' && (
          <div className="p-3.5 space-y-2.5 border-t border-slate-100">
            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                SEO Title
              </label>
              <input
                type="text"
                placeholder="Custom <title> tag"
                value={value.seo_title || ''}
                onChange={(e) => updateField('seo_title', e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-lg border border-gray-300 outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                SEO Description
              </label>
              <textarea
                rows={2}
                placeholder="Custom meta description"
                value={value.seo_description || ''}
                onChange={(e) => updateField('seo_description', e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-lg border border-gray-300 outline-none resize-none"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
