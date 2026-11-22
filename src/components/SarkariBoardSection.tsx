import { useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Award,
  Briefcase,
  ExternalLink,
  FileBadge2,
  Landmark,
  Loader2,
  Search,
  Sparkles,
} from 'lucide-react';
import type {
  ApiErrorInfo,
  Language,
  SarkariCategory,
  SarkariUpdatesResult,
} from '../types';
import { SARKARI_BOARD_ENTRIES, UI_COPY } from '../data/translations';

interface SarkariBoardSectionProps {
  language: Language;
}

export function SarkariBoardSection({ language }: SarkariBoardSectionProps) {
  const copy = UI_COPY[language].sarkariBoard;
  const scamCopy = UI_COPY[language].scamChecker;

  const [filterText, setFilterText] = useState('');
  const [activeMobileTab, setActiveMobileTab] = useState<SarkariCategory | 'all'>('all');
  const [aiQuery, setAiQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiErrorInfo | null>(null);
  const [aiResult, setAiResult] = useState<SarkariUpdatesResult | null>(null);

  const columns: Array<{
    id: SarkariCategory;
    title: string;
    Icon: typeof Landmark;
  }> = [
    { id: 'schemes', title: copy.columns.schemes, Icon: Landmark },
    { id: 'admit-cards', title: copy.columns['admit-cards'], Icon: FileBadge2 },
    { id: 'jobs', title: copy.columns.jobs, Icon: Briefcase },
    { id: 'results', title: copy.columns.results, Icon: Award },
  ];

  const runLiveLookup = async (queryText: string, category: string = 'all') => {
    const clean = queryText.trim();
    if (clean.length < 2) {
      setError({
        errorCode: 'INVALID_INPUT',
        message:
          language === 'hi'
            ? 'कृपया खोजने के लिए कम से कम 2 अक्षर लिखें (जैसे SSC CGL Admit Card या PM Kisan)।'
            : 'Please enter at least 2 characters to search (e.g., SSC CGL Admit Card or PM Kisan).',
      });
      return;
    }

    setAiQuery(clean);
    setError(null);
    setLoading(true);

    try {
      const response = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'sarkari_updates',
          query: clean,
          category,
          language,
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.ok) {
        setAiResult(null);
        setError({
          errorCode: data?.errorCode || `HTTP_${response.status}`,
          message:
            data?.message ||
            (response.status === 504
              ? language === 'hi'
                ? 'सर्वर से जवाब आने में समय लग रहा है। कृपया पुनः प्रयास करें।'
                : 'Server request timed out. Please try again.'
              : language === 'hi'
              ? 'अभी लाइव अपडेट लोड नहीं हो सका। कृपया पुनः प्रयास करें।'
              : 'Unable to load live updates right now. Please try again.'),
        });
        return;
      }

      setAiResult(data.result as SarkariUpdatesResult);
    } catch {
      setAiResult(null);
      setError({
        errorCode: 'NETWORK_ERROR',
        message:
          language === 'hi'
            ? 'नेटवर्क त्रुटि: सर्वर से संपर्क नहीं हो सका।'
            : 'Network error: Unable to reach the server.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    runLiveLookup(aiQuery || filterText, activeMobileTab);
  };

  const normalizedFilter = filterText.trim().toLowerCase();

  return (
    <section id="sarkari-board" className="py-12 sm:py-16 bg-white border-b border-slate-200">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="max-w-3xl mb-7">
          <p className="text-xs font-mono font-semibold text-[#1E40AF] mb-2">
            02 · SARKARI PORTAL BOARD
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight text-balance">
            {copy.sectionTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
            {copy.sectionSubtitle}
          </p>
        </div>

        {/* Filter + Live AI Update Search Bar */}
        <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 sm:p-5 mb-7 space-y-4">
          <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder={copy.filterPlaceholder}
                aria-label={copy.filterPlaceholder}
                className="w-full min-h-[44px] pl-10 pr-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
              />
            </div>

            <div className="md:col-span-4">
              <input
                type="text"
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                placeholder={copy.aiSearchPlaceholder}
                aria-label={copy.aiSearchPlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
              />
            </div>

            <div className="md:col-span-3">
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:bg-slate-400 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>{copy.aiSearchingBtn}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    <span>{copy.aiSearchBtn}</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveMobileTab('all')}
              className={`px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                activeMobileTab === 'all'
                  ? 'bg-[#0B1F3A] text-white'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {copy.allCategories}
            </button>
            {columns.map((col) => (
              <button
                key={col.id}
                type="button"
                onClick={() => setActiveMobileTab(col.id)}
                className={`px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  activeMobileTab === col.id
                    ? 'bg-[#1D4ED8] text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {col.title}
              </button>
            ))}
          </div>
        </div>

        {/* Live AI Search Error */}
        {error && (
          <div role="alert" className="bg-white border border-red-300 rounded-xl p-5 text-red-950 mb-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h3 className="text-sm font-bold">
                  {error.errorCode === 'MISSING_API_KEY'
                    ? scamCopy.missingKeyTitle
                    : language === 'hi'
                    ? 'लाइव अपडेट खोज विफल रही'
                    : 'Live Update Lookup Failed'}
                </h3>
                <p className="text-sm text-slate-700 mt-1">{error.message}</p>
              </div>
            </div>
          </div>
        )}

        {/* Live AI Search Results */}
        {aiResult && !loading && (
          <div className="mb-8 bg-[#EFF6FF] border border-blue-200 rounded-xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h3 className="text-base sm:text-lg font-bold text-[#0B1F3A]">
                {copy.liveResultsHeading}: {aiQuery}
              </h3>
              <button
                type="button"
                onClick={() => setAiResult(null)}
                className="text-xs font-semibold text-[#1E40AF] hover:underline cursor-pointer"
              >
                {copy.clearLiveResult}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              {aiResult.items.map((item, idx) => (
                <article
                  key={`${item.title}-${idx}`}
                  className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="text-xs font-mono text-[#1E40AF] mb-1">
                      {item.category} · {item.authority}
                    </div>
                    <h4 className="text-sm sm:text-base font-bold text-[#0B1F3A] mb-1.5">
                      {item.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-2">
                      {item.summary}
                    </p>
                    <p className="text-xs text-amber-800 font-medium">{item.statusNote}</p>
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-xs font-mono text-slate-500 truncate">
                      {item.officialUrl}
                    </span>
                    <a
                      href={item.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#0B1F3A] hover:bg-[#122E53] text-white text-xs font-semibold rounded-md whitespace-nowrap shrink-0"
                    >
                      <span>{copy.openPortal}</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              ))}
            </div>

            <p className="text-xs text-slate-700 leading-relaxed">{aiResult.advisory}</p>
          </div>
        )}

        {/* 4-Column Sarkari Result-Style Directory Board */}
        <div
          className={`grid grid-cols-1 ${
            activeMobileTab === 'all' ? 'md:grid-cols-2 xl:grid-cols-4' : 'max-w-2xl'
          } gap-5`}
        >
          {columns
            .filter((col) => activeMobileTab === 'all' || activeMobileTab === col.id)
            .map((col) => {
              const ColIcon = col.Icon;
              const entries = SARKARI_BOARD_ENTRIES.filter((entry) => {
                if (entry.category !== col.id) return false;
                if (!normalizedFilter) return true;
                const haystack = `${entry.title.hi} ${entry.title.en} ${entry.subtitle.hi} ${entry.subtitle.en} ${entry.domainLabel}`.toLowerCase();
                return haystack.includes(normalizedFilter);
              });

              return (
                <div
                  key={col.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
                >
                  {/* Column Header (Classic Sarkari Board Header in Deep Navy) */}
                  <div className="bg-[#0B1F3A] text-white px-4 py-3.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <ColIcon className="w-4 h-4 text-blue-300 shrink-0" aria-hidden="true" />
                      <h3 className="text-sm sm:text-base font-bold truncate">{col.title}</h3>
                    </div>
                    <span className="text-xs font-mono tabular-nums text-slate-300 shrink-0">
                      {entries.length}
                    </span>
                  </div>

                  {/* Entries List */}
                  <ul className="divide-y divide-slate-200 flex-1">
                    {entries.length === 0 ? (
                      <li className="p-5 text-xs text-slate-500 text-center">
                        {copy.noMatches}
                      </li>
                    ) : (
                      entries.map((entry) => (
                        <li
                          key={entry.id}
                          className="p-3.5 hover:bg-[#F8FAFC] transition-colors flex flex-col gap-1.5"
                        >
                          <a
                            href={entry.officialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex items-start justify-between gap-2 text-sm font-semibold text-[#1E40AF] hover:text-[#0B1F3A] leading-snug"
                          >
                            <span className="group-hover:underline">{entry.title[language]}</span>
                            <ExternalLink
                              className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400 group-hover:text-[#1D4ED8]"
                              aria-hidden="true"
                            />
                          </a>

                          <p className="text-xs text-slate-600 leading-snug">
                            {entry.subtitle[language]}
                          </p>

                          <div className="flex items-center justify-between gap-2 pt-1">
                            <span className="text-[11px] font-mono text-slate-500 truncate">
                              {entry.domainLabel}
                            </span>
                            <button
                              type="button"
                              onClick={() => runLiveLookup(entry.searchQuery, entry.category)}
                              className="text-[11px] font-semibold text-[#1D4ED8] hover:text-[#0B1F3A] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {copy.checkLiveBtn}
                            </button>
                          </div>
                        </li>
                      ))
                    )}
                  </ul>
                </div>
              );
            })}
        </div>

        <p className="text-xs text-slate-500 mt-5 leading-relaxed">{copy.boardDisclaimer}</p>
      </div>
    </section>
  );
}
