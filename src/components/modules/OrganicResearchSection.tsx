/**
 * Scientific References & Research Sources Section for Organic Formulations.
 * Provides searchable, filterable verified research cards, scientific evidence labels,
 * and AgroDost's authenticity methodology.
 */

import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Building2,
  ExternalLink,
  FileText,
  Filter,
  FlaskConical,
  Link2,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  EvidenceLabelType,
  FORMULATION_FILTER_OPTIONS,
  FormulationFilterCategory,
  ORGANIC_RESEARCH_REFERENCES,
  ResearchReference,
  ResearchSourceCategory,
  SCIENTIFIC_EVIDENCE_LABELS,
  SOURCE_FILTER_OPTIONS,
} from '../../data/organicResearchData';

interface EvidenceBadgeStyle {
  container: string;
  iconColor: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const EVIDENCE_STYLES: Record<EvidenceLabelType, EvidenceBadgeStyle> = {
  'Research Supported': {
    container: 'text-emerald-900 bg-emerald-50 border-emerald-200',
    iconColor: 'text-emerald-700',
    Icon: FlaskConical,
  },
  'Institutional Reference': {
    container: 'text-sky-900 bg-sky-50 border-sky-200',
    iconColor: 'text-sky-700',
    Icon: Building2,
  },
  'AI-Generated Explanation': {
    container: 'text-amber-900 bg-amber-50 border-amber-200',
    iconColor: 'text-amber-700',
    Icon: Sparkles,
  },
};

function getSafeExternalUrl(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  return null;
}

function getSafeDoiUrl(doi?: string): string | null {
  if (!doi) return null;
  const trimmed = doi.trim();
  if (!trimmed) return null;
  return `https://doi.org/${encodeURI(trimmed)}`;
}

export const OrganicResearchSection: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFormulation, setSelectedFormulation] = useState<
    FormulationFilterCategory | 'All'
  >('All');
  const [selectedSource, setSelectedSource] = useState<
    ResearchSourceCategory | 'All'
  >('All');

  const filteredReferences = useMemo<ResearchReference[]>(() => {
    const query = searchQuery.trim().toLowerCase();

    return ORGANIC_RESEARCH_REFERENCES.filter((ref) => {
      const matchesQuery =
        !query ||
        ref.title.toLowerCase().includes(query) ||
        (ref.authors && ref.authors.toLowerCase().includes(query)) ||
        ref.journalOrPublisher.toLowerCase().includes(query);

      const matchesFormulation =
        selectedFormulation === 'All' ||
        ref.formulationTags.includes(selectedFormulation);

      const matchesSource =
        selectedSource === 'All' ||
        ref.sourceCategories.includes(selectedSource);

      return matchesQuery && matchesFormulation && matchesSource;
    });
  }, [searchQuery, selectedFormulation, selectedSource]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedFormulation !== 'All' ||
    selectedSource !== 'All';

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedFormulation('All');
    setSelectedSource('All');
  };

  return (
    <section
      aria-labelledby="scientific-references-heading"
      className="space-y-6 pt-2"
    >
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-4 border-b border-stone-200">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-800">
            <BookOpen className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>Peer-Reviewed &amp; Institutional Literature</span>
          </div>
          <h2
            id="scientific-references-heading"
            className="text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight text-balance"
          >
            Scientific References &amp; Research Sources
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 max-w-2xl leading-relaxed">
            Explore the agricultural research and institutional publications supporting traditional organic formulations.
          </p>
        </div>

        <div
          aria-live="polite"
          className="text-xs font-mono tabular-nums text-stone-600 shrink-0"
        >
          Showing <strong className="text-stone-900">{filteredReferences.length}</strong> of{' '}
          <strong className="text-stone-900">{ORGANIC_RESEARCH_REFERENCES.length}</strong> verified publications
        </div>
      </div>

      {/* Scientific Evidence Labels Legend */}
      <div
        aria-labelledby="evidence-labels-heading"
        className="bg-white rounded-xl border border-stone-200 p-5 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-stone-100">
          <h3
            id="evidence-labels-heading"
            className="text-sm font-bold text-stone-900"
          >
            Scientific Evidence Classification
          </h3>
          <span className="text-xs text-stone-500">
            Individual references are labeled strictly by source type — never blanket-applied to entire recipes.
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SCIENTIFIC_EVIDENCE_LABELS.map((item) => {
            const style = EVIDENCE_STYLES[item.label];
            const Icon = style.Icon;
            return (
              <div
                key={item.label}
                className={`p-3.5 rounded-lg border ${style.container} space-y-1.5`}
              >
                <div className="flex items-center gap-2 text-xs font-bold">
                  <Icon className={`w-4 h-4 shrink-0 ${style.iconColor}`} aria-hidden="true" />
                  <span>{item.label}</span>
                </div>
                <p className="text-xs leading-relaxed opacity-90">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div
        role="region"
        aria-label="Search and filter research references"
        className="bg-white rounded-xl border border-stone-200 p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Search Input */}
          <div className="relative flex-1 max-w-xl">
            <Search
              className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="research-search-input" className="sr-only">
              Search research papers by title or author
            </label>
            <input
              id="research-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search research papers by title or author..."
              className="w-full pl-9 pr-9 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-300 rounded-lg text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-700/30 focus:border-emerald-700 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-700 rounded cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        {/* Formulation & Source Filter Groups */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-3 border-t border-stone-100">
          {/* Filter by Formulation */}
          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold text-stone-700 flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
              <span>Filter by Formulation</span>
            </legend>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                aria-pressed={selectedFormulation === 'All'}
                onClick={() => setSelectedFormulation('All')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedFormulation === 'All'
                    ? 'bg-emerald-800 text-white border-emerald-800'
                    : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-emerald-600 hover:text-stone-900'
                }`}
              >
                All Formulations
              </button>
              {FORMULATION_FILTER_OPTIONS.map((formulation) => {
                const isActive = selectedFormulation === formulation;
                return (
                  <button
                    key={formulation}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelectedFormulation(formulation)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-emerald-800 text-white border-emerald-800'
                        : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-emerald-600 hover:text-stone-900'
                    }`}
                  >
                    {formulation}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Filter by Source */}
          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold text-stone-700 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
              <span>Filter by Source</span>
            </legend>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                aria-pressed={selectedSource === 'All'}
                onClick={() => setSelectedSource('All')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedSource === 'All'
                    ? 'bg-emerald-800 text-white border-emerald-800'
                    : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-emerald-600 hover:text-stone-900'
                }`}
              >
                All Sources
              </button>
              {SOURCE_FILTER_OPTIONS.map((source) => {
                const isActive = selectedSource === source;
                return (
                  <button
                    key={source}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelectedSource(source)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-emerald-800 text-white border-emerald-800'
                        : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-emerald-600 hover:text-stone-900'
                    }`}
                  >
                    {source}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>
      </div>

      {/* Research Reference Cards Grid or Empty State */}
      {filteredReferences.length === 0 ? (
        <div
          role="status"
          className="bg-white rounded-xl border border-stone-200 p-8 text-center space-y-3"
        >
          <div className="w-10 h-10 rounded-lg bg-stone-100 text-stone-500 flex items-center justify-center mx-auto">
            <FileText className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-stone-900">
              No matching verified publications found
            </h3>
            <p className="text-xs text-stone-600 max-w-md mx-auto leading-relaxed">
              {selectedSource === 'KVKs'
                ? 'No KVK publications are currently listed in this verified reference library. AgroDost only lists verified publications without fabricating citations.'
                : 'Try adjusting your search keywords or clearing the active formulation and source filters.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Show All Verified Publications</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredReferences.map((ref) => {
            const evidenceStyle = EVIDENCE_STYLES[ref.evidenceLabel];
            const EvidenceIcon = evidenceStyle.Icon;
            const paperUrl = getSafeExternalUrl(ref.url);
            const doiUrl = getSafeDoiUrl(ref.doi);

            return (
              <article
                key={ref.id}
                aria-labelledby={`ref-title-${ref.id}`}
                className="bg-white rounded-xl border border-stone-200 p-5 flex flex-col justify-between gap-4 hover:border-emerald-600/60 transition-colors"
              >
                <div className="space-y-3">
                  {/* Top metadata line: Evidence classification + Year + Type */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-stone-100">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-semibold ${evidenceStyle.container}`}
                    >
                      <EvidenceIcon
                        className={`w-3.5 h-3.5 shrink-0 ${evidenceStyle.iconColor}`}
                        aria-hidden="true"
                      />
                      <span>{ref.evidenceLabel}</span>
                    </span>

                    <div className="flex items-center gap-2 text-xs text-stone-500 font-mono tabular-nums">
                      <span>{ref.year}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans text-[11px]">{ref.publicationType}</span>
                    </div>
                  </div>

                  {/* Research Paper Title */}
                  <h3
                    id={`ref-title-${ref.id}`}
                    className="text-sm sm:text-base font-bold text-stone-900 leading-snug"
                  >
                    {ref.title}
                  </h3>

                  {/* Authors & Journal / Publisher */}
                  <dl className="space-y-1 text-xs text-stone-600">
                    {ref.authors && (
                      <div className="flex flex-wrap gap-x-1.5">
                        <dt className="font-semibold text-stone-800">Authors:</dt>
                        <dd>{ref.authors}</dd>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-x-1.5">
                      <dt className="font-semibold text-stone-800">
                        {ref.publicationType === 'Institutional publication'
                          ? 'Publisher:'
                          : 'Journal:'}
                      </dt>
                      <dd>{ref.journalOrPublisher}</dd>
                    </div>
                    <div className="flex flex-wrap gap-x-1.5">
                      <dt className="font-semibold text-stone-800">DOI:</dt>
                      <dd className="font-mono tabular-nums text-[11px] text-stone-600 break-all">
                        {ref.doi ? ref.doi : 'Not assigned (Institutional publication)'}
                      </dd>
                    </div>
                  </dl>

                  {/* Research Summary */}
                  <p className="text-xs text-stone-700 leading-relaxed">
                    {ref.summary}
                  </p>
                </div>

                {/* Footer: Formulation Tags + External Links */}
                <div className="space-y-3 pt-3 border-t border-stone-100">
                  {/* Clean unboxed formulation metadata line */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-600">
                    <span className="font-semibold text-stone-800">Formulations:</span>
                    {ref.formulationTags.map((tag, index) => (
                      <React.Fragment key={tag}>
                        {index > 0 && (
                          <span className="text-stone-300" aria-hidden="true">
                            ·
                          </span>
                        )}
                        <span className="text-emerald-800 font-medium">{tag}</span>
                      </React.Fragment>
                    ))}
                  </div>

                  {/* Action Links (only rendered when valid URL / DOI exists) */}
                  <div className="flex flex-wrap items-center gap-2">
                    {paperUrl ? (
                      <a
                        href={paperUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Read Research Paper: ${ref.title} (opens in a new tab)`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>Read Research Paper</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="text-xs text-stone-400">
                        Original publication link unavailable
                      </span>
                    )}

                    {doiUrl && (
                      <a
                        href={doiUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`View DOI ${ref.doi} for ${ref.title} (opens in a new tab)`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-stone-800 bg-stone-100 hover:bg-stone-200 border border-stone-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        <Link2 className="w-3.5 h-3.5 text-emerald-800" aria-hidden="true" />
                        <span>View DOI</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Subsection: How We Ensure Authenticity */}
      <div
        aria-labelledby="authenticity-heading"
        className="bg-white rounded-xl border border-stone-200 p-5 sm:p-6 space-y-3"
      >
        <div className="flex items-center gap-2 pb-2.5 border-b border-stone-100">
          <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
          <h3
            id="authenticity-heading"
            className="text-base sm:text-lg font-extrabold text-stone-900 tracking-tight"
          >
            How We Ensure Authenticity
          </h3>
        </div>

        <div className="space-y-3 text-xs sm:text-sm text-stone-700 leading-relaxed max-w-4xl">
          <p>
            AgroDost aims to provide responsible and research-informed agricultural recommendations. Organic formulation information is cross-checked against credible agricultural research papers, ICAR publications, agricultural universities and institutional resources wherever available.
          </p>
          <p>
            We distinguish between scientifically documented findings and AI-generated explanations. AI-generated content is provided to simplify agricultural knowledge and should not automatically be interpreted as scientifically validated advice.
          </p>
          <p>
            We do not label unverified preparation methods, ingredient quantities, dosages or application rates as scientifically established.
          </p>
        </div>
      </div>
    </section>
  );
};
