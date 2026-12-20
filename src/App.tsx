
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * AgroDost 2.0 - Smart Agriculture & Farmer Advisory Platform
 */

import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { SimpleLoginPortal } from './components/SimpleLoginPortal';
import { DashboardOverview } from './components/DashboardOverview';
import { MobileBottomNav } from './components/MobileBottomNav';
import { FloatingChatWidget } from './components/common/FloatingChatWidget';
import { GlobalLanguageModal } from './components/common/GlobalLanguageModal';
import { OfflineStatusIndicator } from './components/common/OfflineStatusIndicator';
import { findLanguage } from './data/languagesData';
import { Globe } from 'lucide-react';

// Existing Modules
import { MyFarmView } from './components/modules/MyFarmView';
import { AiChatbotView } from './components/modules/AiChatbotView';
import { SoilAndCropsView } from './components/modules/SoilAndCropsView';
import { LeafScannerView } from './components/modules/LeafScannerView';
import { CropRecommenderView } from './components/modules/CropRecommenderView';
import { FertilizerCalcView } from './components/modules/FertilizerCalcView';
import { DiseaseDiagnosticView } from './components/modules/DiseaseDiagnosticView';
import { WeatherAdvisoryView } from './components/modules/WeatherAdvisoryView';
import { MandiPricesView } from './components/modules/MandiPricesView';
import { SeedCalcView } from './components/modules/SeedCalcView';
import { IrrigationCalcView } from './components/modules/IrrigationCalcView';
import { GovtSchemesView } from './components/modules/GovtSchemesView';
import { FarmLedgerView } from './components/modules/FarmLedgerView';
import { SoilHealthCardView } from './components/modules/SoilHealthCardView';
import { CropCalendarView } from './components/modules/CropCalendarView';
import { OrganicFormulasView } from './components/modules/OrganicFormulasView';
import { EquipmentRentalView } from './components/modules/EquipmentRentalView';
import { ColdStorageView } from './components/modules/ColdStorageView';

// New Community Modules
import FarmLabourView from './components/modules/FarmLabourView';
import CropWasteView from './components/modules/CropWasteView';

const MainContent: React.FC = () => {
  const { activeTab, setActiveTab, isAuthenticated, language, t } = useApp();

  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isLangModalOpen, setIsLangModalOpen] = useState(false);

  if (!isAuthenticated) {
    return (
      <>
        <SimpleLoginPortal />
        <OfflineStatusIndicator />
      </>
    );
  }

  const renderActiveModule = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardOverview />;

      case 'my-farm':
        return <MyFarmView />;

      case 'ai-chatbot':
        return <AiChatbotView />;

      case 'login-portal':
        return (
          <SimpleLoginPortal
            onBackToDashboard={() => setActiveTab('dashboard')}
          />
        );

      case 'soil-and-crops':
        return <SoilAndCropsView />;

      case 'leaf-scanner':
        return <LeafScannerView />;

      case 'crop-recommender':
        return <CropRecommenderView />;

      case 'fertilizer-calc':
        return <FertilizerCalcView />;

      case 'disease-diagnostic':
        return <DiseaseDiagnosticView />;

      case 'weather-advisory':
        return <WeatherAdvisoryView />;

      case 'mandi-prices':
        return <MandiPricesView />;

      case 'seed-calc':
        return <SeedCalcView />;

      case 'irrigation-calc':
        return <IrrigationCalcView />;

      case 'govt-schemes':
        return <GovtSchemesView />;

      case 'farm-ledger':
        return <FarmLedgerView />;

      case 'soil-health':
        return <SoilHealthCardView />;

      case 'crop-calendar':
        return <CropCalendarView />;

      case 'organic-formulas':
        return <OrganicFormulasView />;

      case 'equipment-rental':
        return <EquipmentRentalView />;

      case 'cold-storage':
        return <ColdStorageView />;

      // Farm Labour Connect
      case 'farm-labour':
        return <FarmLabourView />;

      // Crop Waste Exchange
      case 'crop-waste':
        return <CropWasteView />;

      default:
        return <DashboardOverview />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8EF] text-[#202820] flex font-sans selection:bg-[#E6F0DF] selection:text-[#123D2A]">

      {/* Left Sidebar */}
      <Sidebar
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
      />

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">

        <Navbar
          isMobileNavOpen={isMobileNavOpen}
          onToggleMobileNav={() =>
            setIsMobileNavOpen(!isMobileNavOpen)
          }
        />

        <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 pb-24 lg:pb-10">
          {renderActiveModule()}
        </main>

        {/* Footer */}
        <footer className="bg-white border-t border-[#E5EAE2] py-5 mt-auto mb-16 lg:mb-0 text-xs text-[#778477]">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">

            <div>
              <strong className="text-[#123D2A] font-bold">
                {t.brandName || 'AgroDost'}
              </strong>
              {' — '}
              {t.tagline}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('my-farm')}
                className="hover:text-[#176B45] transition-colors font-medium cursor-pointer"
              >
                My Farm
              </button>

              <span aria-hidden="true">·</span>

              <button
                type="button"
                onClick={() => setActiveTab('organic-formulas')}
                className="hover:text-[#176B45] transition-colors font-medium cursor-pointer"
              >
                Research Sources
              </button>

              <span aria-hidden="true">·</span>

              <button
                type="button"
                onClick={() => setIsLangModalOpen(true)}
                className="inline-flex items-center gap-1 hover:text-[#176B45] transition-colors font-medium cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-[#176B45]" />
                <span>{findLanguage(language).nativeName}</span>
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Mobile Navigation */}
      <MobileBottomNav
        isDrawerOpen={isMobileNavOpen}
        onOpenDrawer={() =>
          setIsMobileNavOpen(!isMobileNavOpen)
        }
      />

      {/* Floating AI Assistant */}
      <FloatingChatWidget />

      {/* Offline Status */}
      <OfflineStatusIndicator />

      {/* Language Modal */}
      <GlobalLanguageModal
        isOpen={isLangModalOpen}
        onClose={() => setIsLangModalOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
