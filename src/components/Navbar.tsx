/**
 * AgroDost 2.0 — Clean Top Navigation Header
 * Crisp white workspace header with current module context, voice command trigger,
 * multilingual picker (30+ languages), notification center, PWA install, and farmer profile.
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Mic,
  Globe,
  Bell,
  X,
  Leaf,
  Sprout,
  ChevronRight,
  Bot,
} from 'lucide-react';
import { NavTabId, useApp } from '../context/AppContext';
import { findLanguage } from '../data/languagesData';
import { GlobalLanguageModal } from './common/GlobalLanguageModal';
import { VoiceCommandModal } from './common/VoiceCommandModal';
import { PWAInstallButton } from './common/PWAInstallButton';

interface NavbarProps {
  isMobileNavOpen: boolean;
  onToggleMobileNav: () => void;
}

const TAB_TITLES: Record<NavTabId, { title: string; group: string }> = {
  dashboard: { title: 'Farm Command Centre', group: 'Overview' },
  'my-farm': { title: 'My Farm & Intelligence', group: 'Overview' },
  'ai-chatbot': { title: 'AgroDost AI Assistant', group: 'Overview' },
  'soil-and-crops': { title: 'Soil & Crop Encyclopedia', group: 'Crop Care' },
  'leaf-scanner': { title: 'AI Leaf Scanner', group: 'Crop Care' },
  'disease-diagnostic': { title: 'Disease Diagnostics', group: 'Crop Care' },
  'crop-recommender': { title: 'Crop Recommender', group: 'Crop Care' },
  'organic-formulas': { title: 'Organic Formulations & Research', group: 'Crop Care' },
  'weather-advisory': { title: 'Weather & Spray Advisory', group: 'Farm Tools' },
  'fertilizer-calc': { title: 'Fertilizer Calculator', group: 'Farm Tools' },
  'seed-calc': { title: 'Seed Rate Calculator', group: 'Farm Tools' },
  'irrigation-calc': { title: 'Irrigation Planner', group: 'Farm Tools' },
  'soil-health': { title: 'Soil Health Card Analyzer', group: 'Farm Tools' },
  'crop-calendar': { title: 'Crop Activity Calendar', group: 'Farm Tools' },
  'mandi-prices': { title: 'APMC Mandi Prices', group: 'Markets & Finance' },
  'farm-ledger': { title: 'Farm Financial Ledger', group: 'Markets & Finance' },
  'equipment-rental': { title: 'Equipment Rental', group: 'Markets & Finance' },
  'cold-storage': { title: 'Cold Storage Network', group: 'Markets & Finance' },
  'govt-schemes': { title: 'Government Schemes', group: 'Support' },
  'login-portal': { title: 'Farmer Profile & Account', group: 'Support' },
  'farm-labour': {
  title: 'Farm Labour Connect',
  group: 'Farmer Community & Resource Exchange',
},
'crop-waste': {
  title: 'Crop Waste Exchange',
  group: 'Farmer Community & Resource Exchange',
},
};

export const Navbar: React.FC<NavbarProps> = ({ isMobileNavOpen, onToggleMobileNav }) => {
  const {
    activeTab,
    setActiveTab,
    language,
    currentUser,
    farmProfile,
    notifications,
    dismissNotification,
    t,
  } = useApp();

  const [showNotifs, setShowNotifs] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const currentMeta = TAB_TITLES[activeTab] || TAB_TITLES.dashboard;
  const activeLang = findLanguage(language);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifs(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initials = (currentUser?.name || farmProfile.preferredName || 'Farmer')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E5EAE2]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Left: Mobile Drawer Button + Breadcrumb / Page Title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onToggleMobileNav}
              aria-label={isMobileNavOpen ? 'Close menu' : 'Open menu'}
              className="lg:hidden p-2 rounded-xl border border-[#E5EAE2] text-[#123D2A] hover:bg-[#E6F0DF]/60 cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className="lg:hidden flex items-center gap-2 shrink-0 cursor-pointer"
            >
              <div className="w-8 h-8 rounded-lg bg-[#123D2A] text-[#B5D957] flex items-center justify-center">
                <Leaf className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-[#123D2A] text-base tracking-tight">
                {t.brandName || 'AgroDost'}
              </span>
            </button>

            <div className="hidden lg:flex items-center gap-2 text-sm min-w-0">
              <span className="text-[#778477] font-medium">{currentMeta.group}</span>
              <ChevronRight className="w-4 h-4 text-[#B5C2B5] shrink-0" />
              <span className="font-bold text-[#202820] truncate">{currentMeta.title}</span>
            </div>
          </div>

          {/* Right: Action Controls */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Quick AI Shortcut */}
            <button
              type="button"
              onClick={() => setActiveTab('ai-chatbot')}
              className={`hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'ai-chatbot'
                  ? 'bg-[#123D2A] text-[#B5D957]'
                  : 'bg-[#F3F0FF] text-[#5B3CC4] hover:bg-[#EAE4FF]'
              }`}
            >
              <Bot className="w-3.5 h-3.5" />
              <span>Ask AI</span>
            </button>

            {/* Voice Command Button */}
            <button
              type="button"
              onClick={() => setIsVoiceOpen(true)}
              title="Voice Command Assistant"
              aria-label="Open voice command assistant"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border border-[#E5EAE2] bg-[#F7F8EF] hover:bg-[#E6F0DF] text-[#123D2A] text-xs font-semibold transition-colors cursor-pointer"
            >
              <Mic className="w-4 h-4 text-[#176B45]" />
              <span className="hidden sm:inline">Voice</span>
            </button>

            {/* Language Selector */}
            <button
              type="button"
              onClick={() => setIsLangOpen(true)}
              title="Switch Website Language"
              aria-label="Switch website language"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border border-[#E5EAE2] bg-white hover:bg-[#F7F8EF] text-[#202820] text-xs font-semibold transition-colors cursor-pointer"
            >
              <Globe className="w-4 h-4 text-[#176B45]" />
              <span className="hidden sm:inline max-w-[96px] truncate">{activeLang.nativeName}</span>
            </button>

            {/* PWA Install Button */}
            <div className="hidden xl:block">
              <PWAInstallButton />
            </div>

            {/* Notifications Dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setShowNotifs((v) => !v)}
                aria-label="Notifications"
                className="relative p-2 rounded-xl border border-[#E5EAE2] bg-white hover:bg-[#F7F8EF] text-[#202820] transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#176B45] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {notifications.length > 9 ? '9+' : notifications.length}
                  </span>
                )}
              </button>

              {showNotifs && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-[#E5EAE2] shadow-xl overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-[#E5EAE2] flex items-center justify-between bg-[#F7F8EF]/70">
                    <span className="text-xs font-bold text-[#202820]">
                      Farm Alerts & Updates ({notifications.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowNotifs(false)}
                      className="p-1 text-[#778477] hover:text-[#202820] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-[#E5EAE2]">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-[#778477]">
                        No new alerts right now.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div key={n.id} className="p-3.5 flex items-start justify-between gap-3 hover:bg-[#F7F8EF]/50">
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#202820]">{n.title}</p>
                            <p className="text-xs text-[#516051] mt-0.5 leading-relaxed">{n.message}</p>
                            <p className="text-[11px] text-[#778477] mt-1">{n.timestamp}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => dismissNotification(n.id)}
                            aria-label="Dismiss notification"
                            className="p-1 text-[#778477] hover:text-[#202820] shrink-0 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Farmer Profile Pill */}
            <button
              type="button"
              onClick={() => setActiveTab('my-farm')}
              className="hidden sm:flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-xl border border-[#E5EAE2] bg-white hover:bg-[#E6F0DF]/50 transition-colors cursor-pointer"
              title="Open My Farm Profile"
            >
              <div className="w-7 h-7 rounded-lg bg-[#123D2A] text-[#B5D957] text-xs font-bold flex items-center justify-center">
                {initials}
              </div>
              <div className="text-left leading-tight">
                <div className="text-xs font-bold text-[#202820] max-w-[110px] truncate">
                  {currentUser?.name || farmProfile.preferredName}
                </div>
                <div className="text-[10px] text-[#778477] flex items-center gap-1">
                  <Sprout className="w-2.5 h-2.5 text-[#176B45]" />
                  <span>My Farm</span>
                </div>
              </div>
            </button>
          </div>
        </div>
      </header>

      <GlobalLanguageModal isOpen={isLangOpen} onClose={() => setIsLangOpen(false)} />
      <VoiceCommandModal isOpen={isVoiceOpen} onClose={() => setIsVoiceOpen(false)} />
    </>
  );
};
