/**
 * AgroDost 2.0 — Deep Forest Green Vertical Sidebar (PDF Page 3 Primary Desktop Layout)
 * Expandable navigation groups, quick module filter, lime active states, and farmer profile footer.
 */

import React, { useState, useMemo } from 'react';
import {
  LayoutDashboard,
  Sprout,
  Bot,
  Camera,
  Stethoscope,
  Compass,
  FlaskConical,
  Calculator,
  Wheat,
  Droplets,
  ClipboardCheck,
  CalendarDays,
  TrendingUp,
  Wallet,
  Tractor,
  Warehouse,
  Landmark,
  UserCircle,
  BookOpen,
  Search,
  ChevronDown,
  ChevronRight,
  LogOut,
  X,
  Leaf,
  Users,
 Recycle,
} from 'lucide-react';
import { NavTabId, useApp } from '../context/AppContext';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NavItem {
  id: NavTabId;
  label: string;
  icon: React.FC<{ className?: string }>;
  keywords?: string;
}

interface NavGroup {
  id: string;
  title: string;
  items: NavItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { activeTab, setActiveTab, t, currentUser, farmProfile, logoutUser } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const navGroups: NavGroup[] = useMemo(
    () => [
      {
        id: 'overview',
        title: 'Overview',
        items: [
          { id: 'dashboard', label: t.dashboard || 'Dashboard', icon: LayoutDashboard, keywords: 'home overview summary analytics' },
          { id: 'my-farm', label: 'My Farm', icon: Sprout, keywords: 'profile crops memory daily plan fields' },
          { id: 'ai-chatbot', label: t.aiChatbot || 'AgroDost AI', icon: Bot, keywords: 'kisan ai chat assistant voice' },
        ],
      },
      {
        id: 'crop-care',
        title: 'Crop Care',
        items: [
          { id: 'soil-and-crops', label: t.soilAndCrops || 'Soil & Crops', icon: BookOpen, keywords: 'encyclopedia guide varieties' },
          { id: 'leaf-scanner', label: t.leafScanner || 'Leaf Scanner', icon: Camera, keywords: 'camera photo scan disease leaf' },
          { id: 'disease-diagnostic', label: t.diseaseDiagnostic || 'Disease Diagnostics', icon: Stethoscope, keywords: 'pest symptoms cure treatment' },
          { id: 'crop-recommender', label: t.cropAdvisory || 'Crop Recommender', icon: Compass, keywords: 'recommend season soil ph' },
          { id: 'organic-formulas', label: t.organicFormulas || 'Organic Formulations', icon: FlaskConical, keywords: 'jeevamrita panchagavya research natural' },
        ],
      },
      {
        id: 'farm-tools',
        title: 'Farm Tools',
        items: [
          { id: 'weather-advisory', label: t.weatherAdvisory || 'Weather Advisory', icon: Droplets, keywords: 'rain wind forecast spray' },
          { id: 'fertilizer-calc', label: t.fertilizerCalc || 'Fertilizer Calculator', icon: Calculator, keywords: 'npk urea dap mop dosage' },
          { id: 'seed-calc', label: t.seedCalc || 'Seed Calculator', icon: Wheat, keywords: 'seed rate spacing germination' },
          { id: 'irrigation-calc', label: t.irrigationCalc || 'Irrigation Calculator', icon: Droplets, keywords: 'drip sprinkler water pump' },
          { id: 'soil-health', label: t.soilHealth || 'Soil Health Card', icon: ClipboardCheck, keywords: 'soil test ph carbon zinc' },
          { id: 'crop-calendar', label: t.cropCalendar || 'Crop Calendar', icon: CalendarDays, keywords: 'schedule tasks sowing harvest' },
        ],
      },
      {
        id: 'markets-finance',
        title: 'Markets & Finance',
        items: [
          { id: 'mandi-prices', label: t.mandiPrices || 'Mandi Prices', icon: TrendingUp, keywords: 'apmc market rate commodity selling' },
          { id: 'farm-ledger', label: t.farmLedger || 'Farm Ledger', icon: Wallet, keywords: 'expense income profit accounts' },
          { id: 'equipment-rental', label: t.equipmentRental || 'Equipment Rental', icon: Tractor, keywords: 'tractor rotavator harvester rent' },
          { id: 'cold-storage', label: t.coldStorage || 'Cold Storage', icon: Warehouse, keywords: 'warehouse preservation storage' },
        ],
      },
      {
        id: 'support',
        title: 'Support',
        items: [
          { id: 'govt-schemes', label: t.govtSchemes || 'Government Schemes', icon: Landmark, keywords: 'pm kisan subsidy insurance kcc' },
          { id: 'login-portal', label: 'Farmer Account', icon: UserCircle, keywords: 'profile login switch user' },
        ],
      },
      {
         id: 'farmer-community',
         title: 'Farmer Community & Resource Exchange',
         items: [
     {
          id: 'farm-labour',
      label: 'Farm Labour Connect',
      icon: Users,
      keywords: 'labour worker job wages hiring daily work',
    },
    {
      id: 'crop-waste',
      label: 'Crop Waste Exchange',
      icon: Recycle,
      keywords: 'crop residue straw waste byproduct compost sale reuse',
    },
  ],
     },
    ],
    [t]
  );

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return navGroups;
    return navGroups
      .map((group) => ({
        ...group,
        items: group.items.filter(
          (item) =>
            item.label.toLowerCase().includes(q) ||
            (item.keywords && item.keywords.toLowerCase().includes(q))
        ),
      }))
      .filter((group) => group.items.length > 0);
  }, [navGroups, searchQuery]);

  const toggleGroup = (id: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSelect = (id: NavTabId) => {
    setActiveTab(id);
    onClose();
  };

  const initials = (currentUser?.name || farmProfile.preferredName || 'Farmer')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const sidebarContent = (
    <div className="h-full flex flex-col bg-[#123D2A] text-white select-none">
      {/* Brand Header */}
      <div className="px-5 pt-5 pb-4 flex items-center justify-between border-b border-white/10">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-3 text-left cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-[#B5D957] text-[#123D2A] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <Leaf className="w-5 h-5 stroke-[2.4]" />
          </div>
          <div>
            <div className="text-lg font-extrabold tracking-tight text-white leading-tight">
              {t.brandName || 'AgroDost'}
            </div>
            <div className="text-[11px] font-medium text-[#B5D957]/90 tracking-wide">
              Smart Farm Platform
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation drawer"
          className="lg:hidden p-2 rounded-lg text-white/75 hover:text-white hover:bg-white/10 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Quick Sidebar Search */}
      <div className="px-4 pt-4 pb-2">
        <div className="relative">
          <Search className="w-4 h-4 text-[#A7C4B3] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Find tool or module..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/10 border border-white/10 text-xs text-white placeholder:text-[#A7C4B3] focus:bg-white/15 focus:border-[#B5D957] focus:outline-none transition-colors"
          />
        </div>
      </div>

      {/* Scrollable Navigation Groups */}
      <nav aria-label="Primary sidebar navigation" className="flex-1 overflow-y-auto px-3 py-2 space-y-4">
        {filteredGroups.map((group) => {
          const isCollapsed = collapsedGroups[group.id] && !searchQuery.trim();
          return (
            <div key={group.id}>
              <button
                type="button"
                onClick={() => toggleGroup(group.id)}
                className="w-full px-2.5 py-1 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9BBBA9] hover:text-white transition-colors cursor-pointer"
              >
                <span>{group.title}</span>
                {isCollapsed ? (
                  <ChevronRight className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>

              {!isCollapsed && (
                <ul className="mt-1 space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => handleSelect(item.id)}
                          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all cursor-pointer ${
                            isActive
                              ? 'bg-[#B5D957] text-[#123D2A] font-bold shadow-sm'
                              : 'text-[#DCECE2] hover:bg-white/10 hover:text-white font-medium'
                          }`}
                        >
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive ? 'text-[#123D2A]' : 'text-[#9BBBA9]'
                            }`}
                          />
                          <span className="truncate">{item.label}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      {/* Bottom Farmer Profile Strip */}
      <div className="p-3.5 border-t border-white/10 bg-[#0E3122]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleSelect('my-farm')}
            className="flex items-center gap-3 flex-1 min-w-0 text-left hover:opacity-90 cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-[#176B45] border border-[#B5D957]/40 text-[#B5D957] font-bold text-xs flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">
                {currentUser?.name || farmProfile.preferredName}
              </div>
              <div className="text-[11px] text-[#A7C4B3] truncate">
                {[farmProfile.village, farmProfile.district].filter(Boolean).join(', ') ||
                  farmProfile.state}
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={logoutUser}
            title="Sign out"
            aria-label="Sign out"
            className="p-2 rounded-lg text-[#A7C4B3] hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Forest Sidebar */}
      <aside className="hidden lg:block w-[268px] shrink-0 h-screen sticky top-0 border-r border-[#0E3122]">
        {sidebarContent}
      </aside>

      {/* Mobile / Tablet Slide-Over Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0B2419]/60 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="relative w-[280px] max-w-[84vw] h-full shadow-2xl z-10">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
