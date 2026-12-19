/**
 * AgroDost Universal Global Language Selection Modal
 * Allows switching the whole website to ANY official language, regional dialect, or global language.
 */

import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { ALL_SUPPORTED_LANGUAGES, SupportedLanguage, findLanguage } from '../../data/languagesData';
import {
  Globe,
  Search,
  Check,
  X,
  Sparkles,
  MapPin,
  Languages,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

interface GlobalLanguageModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GlobalLanguageModal: React.FC<GlobalLanguageModalProps> = ({ isOpen, onClose }) => {
  const { language, setLanguage, addToast, t } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | 'indian' | 'dialects' | 'global'>('all');
  const [customLanguageName, setCustomLanguageName] = useState('');

  // Categorize languages
  const filteredLanguages = useMemo(() => {
    let list = ALL_SUPPORTED_LANGUAGES;

    // Category filter
    if (activeCategory === 'indian') {
      list = list.filter((l) =>
        ['hi', 'pa', 'te', 'ta', 'gu', 'bn', 'kn', 'ml', 'ur', 'or', 'as', 'mr', 'sa', 'kok', 'sat', 'doi'].includes(
          l.code
        )
      );
    } else if (activeCategory === 'dialects') {
      list = list.filter((l) =>
        ['bho', 'mai', 'mwr', 'bgc', 'ne', 'kok', 'sat', 'doi'].includes(l.code)
      );
    } else if (activeCategory === 'global') {
      list = list.filter((l) =>
        ['en', 'es', 'fr', 'ar', 'pt', 'de', 'ru', 'sw', 'id', 'tr', 'it', 'ja', 'vi'].includes(
          l.code
        )
      );
    }

    // Search query filter
    if (!searchQuery.trim()) return list;

    const q = searchQuery.toLowerCase().trim();
    return list.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.nativeName.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q) ||
        l.region.toLowerCase().includes(q)
    );
  }, [searchQuery, activeCategory]);

  const currentLangObj = useMemo(() => findLanguage(language), [language]);

  const handleSelectLanguage = (lang: SupportedLanguage) => {
    setLanguage(lang.code);
    addToast(
      'Website Language Updated',
      `AgroDost website is now displayed in ${lang.name} (${lang.nativeName}).`,
      'success'
    );
    onClose();
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customLanguageName.trim();
    if (!trimmed) return;

    // Check if it matches an existing language
    const matched = ALL_SUPPORTED_LANGUAGES.find(
      (l) =>
        l.name.toLowerCase() === trimmed.toLowerCase() ||
        l.nativeName.toLowerCase() === trimmed.toLowerCase()
    );

    const langCode = matched ? matched.code : trimmed.toLowerCase();
    setLanguage(langCode);
    addToast(
      'Custom Dialect Selected',
      `AgroDost language switched to ${trimmed} across the whole website!`,
      'success'
    );
    setCustomLanguageName('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div
        className="bg-white rounded-2xl shadow-2xl border border-stone-200 w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
        aria-labelledby="language-modal-title"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-900 to-stone-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-800 text-emerald-200 flex items-center justify-center shadow-xs">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h2 id="language-modal-title" className="text-base sm:text-lg font-bold tracking-tight text-white flex items-center gap-2">
                <span>{t.selectLanguage || 'Choose Language'}</span>
                <span className="text-[11px] bg-emerald-800 text-emerald-200 px-2 py-0.5 rounded-full font-mono font-medium">
                  Whole Website
                </span>
              </h2>
              <p className="text-xs text-emerald-200/80">
                Current: <strong className="text-white font-bold">{currentLangObj.name} ({currentLangObj.nativeName})</strong> · Select from 30+ languages or enter your regional dialect.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close language selector"
            className="p-1.5 rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="p-4 border-b border-stone-200 bg-stone-50 shrink-0 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search language or dialect (e.g. Punjabi, తెలుగు, Marathi, বাংলা, Spanish, French)..."
              className="w-full pl-10 pr-9 py-2 text-xs sm:text-sm bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-700 text-stone-900 placeholder-stone-400 shadow-2xs"
              autoFocus
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 text-xs"
              >
                ✕
              </button>
            )}
          </div>

          {/* Quick Categories */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeCategory === 'all'
                  ? 'bg-emerald-800 text-white shadow-2xs'
                  : 'bg-white text-stone-600 hover:bg-stone-200 border border-stone-200'
              }`}
            >
              All Languages ({ALL_SUPPORTED_LANGUAGES.length})
            </button>
            <button
              onClick={() => setActiveCategory('indian')}
              className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeCategory === 'indian'
                  ? 'bg-emerald-800 text-white shadow-2xs'
                  : 'bg-white text-stone-600 hover:bg-stone-200 border border-stone-200'
              }`}
            >
              Indian National Languages
            </button>
            <button
              onClick={() => setActiveCategory('dialects')}
              className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeCategory === 'dialects'
                  ? 'bg-emerald-800 text-white shadow-2xs'
                  : 'bg-white text-stone-600 hover:bg-stone-200 border border-stone-200'
              }`}
            >
              Regional Dialects (भोजपुरी, मारवाड़ी...)
            </button>
            <button
              onClick={() => setActiveCategory('global')}
              className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeCategory === 'global'
                  ? 'bg-emerald-800 text-white shadow-2xs'
                  : 'bg-white text-stone-600 hover:bg-stone-200 border border-stone-200'
              }`}
            >
              Global Languages
            </button>
          </div>
        </div>

        {/* Scrollable Language Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {filteredLanguages.map((lang) => {
              const isSelected = language.toLowerCase() === lang.code.toLowerCase();
              return (
                <button
                  key={lang.code}
                  onClick={() => handleSelectLanguage(lang)}
                  className={`p-3 rounded-xl border text-left transition-all flex items-start justify-between gap-2 group cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-50 border-emerald-600 shadow-xs'
                      : 'bg-white border-stone-200 hover:border-emerald-600 hover:bg-stone-50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-stone-900 group-hover:text-emerald-800 transition-colors truncate">
                        {lang.nativeName}
                      </span>
                      <span className="text-[10px] bg-stone-100 text-stone-600 px-1.5 py-0.2 rounded font-mono font-semibold">
                        {lang.code.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-xs text-stone-500 truncate mt-0.5 font-medium">
                      {lang.name}
                    </div>
                    <div className="text-[10px] text-stone-400 truncate mt-1 flex items-center gap-1">
                      <MapPin className="w-2.5 h-2.5 text-stone-400 shrink-0" />
                      <span>{lang.region}</span>
                    </div>
                  </div>

                  {isSelected ? (
                    <div className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  ) : (
                    <div className="w-5 h-5 rounded-full border border-stone-300 group-hover:border-emerald-500 shrink-0 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {filteredLanguages.length === 0 && (
            <div className="text-center py-10 bg-stone-50 rounded-xl border border-stone-200 p-6">
              <Languages className="w-10 h-10 text-stone-400 mx-auto mb-2" />
              <h3 className="text-sm font-bold text-stone-900">
                No built-in language found for "{searchQuery}"
              </h3>
              <p className="text-xs text-stone-500 mt-1 max-w-md mx-auto">
                You can add and apply "{searchQuery}" as a custom dialect below! AgroDost supports every language.
              </p>
              <button
                onClick={() => {
                  setCustomLanguageName(searchQuery);
                  setSearchQuery('');
                }}
                className="mt-3 px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <span>Use "{searchQuery}" as Custom Language</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Footer: Custom Dialect Write-In */}
        <div className="p-4 bg-stone-100 border-t border-stone-200 shrink-0">
          <form onSubmit={handleCustomSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="flex-1">
              <label htmlFor="custom-dialect" className="text-[11px] font-semibold text-stone-700 block mb-1">
                Can't find your local dialect? Enter any dialect name:
              </label>
              <input
                id="custom-dialect"
                type="text"
                value={customLanguageName}
                onChange={(e) => setCustomLanguageName(e.target.value)}
                placeholder="e.g. Ahirani, Bundelkhandi, Tulu, Garhwali, Gondi, Sindhi..."
                className="w-full px-3 py-1.5 text-xs bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-700 text-stone-900 shadow-2xs"
              />
            </div>
            <button
              type="submit"
              disabled={!customLanguageName.trim()}
              className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 disabled:opacity-50 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shrink-0 self-end sm:self-auto shadow-2xs"
            >
              Apply to Website
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
