/**
 * AgroDost 2.0 — Mobile Bottom Navigation Bar (PDF Pages 1 & 4)
 * Prioritized one-thumb access: Home, My Farm, Leaf Scan (prominent), Weather, Markets, and Menu.
 */

import React from 'react';
import {
  LayoutDashboard,
  Sprout,
  Camera,
  CloudSun,
  TrendingUp,
  Menu,
} from 'lucide-react';
import { NavTabId, useApp } from '../context/AppContext';

interface MobileBottomNavProps {
  isDrawerOpen: boolean;
  onOpenDrawer: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  isDrawerOpen,
  onOpenDrawer,
}) => {
  const { activeTab, setActiveTab } = useApp();

  const items: { id: NavTabId | 'menu'; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'my-farm', label: 'Farm', icon: Sprout },
    { id: 'leaf-scanner', label: 'Scan', icon: Camera },
    { id: 'weather-advisory', label: 'Weather', icon: CloudSun },
    { id: 'mandi-prices', label: 'Markets', icon: TrendingUp },
    { id: 'menu', label: 'More', icon: Menu },
  ];

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white/95 backdrop-blur-md border-t border-[#E5EAE2] shadow-[0_-4px_18px_rgba(18,61,42,0.06)] pb-[env(safe-area-inset-bottom,0px)]"
    >
      <div className="grid grid-cols-6 items-center h-16 px-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isMenu = item.id === 'menu';
          const isActive = isMenu ? isDrawerOpen : activeTab === item.id;
          const isScan = item.id === 'leaf-scanner';

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.id === 'menu') onOpenDrawer();
                else setActiveTab(item.id);
              }}
              className={`flex flex-col items-center justify-center gap-0.5 h-full rounded-xl transition-colors cursor-pointer ${
                isActive ? 'text-[#123D2A]' : 'text-[#778477]'
              }`}
            >
              <div
                className={`w-9 h-7 rounded-xl flex items-center justify-center transition-colors ${
                  isScan
                    ? isActive
                      ? 'bg-[#123D2A] text-[#B5D957]'
                      : 'bg-[#176B45] text-white'
                    : isActive
                    ? 'bg-[#E6F0DF] text-[#123D2A]'
                    : 'bg-transparent'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span className={`text-[10px] leading-none ${isActive ? 'font-bold' : 'font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
