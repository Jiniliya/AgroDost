/**
 * AgroDost Offline Status Indicator & Offline Vault Modal
 * Alerts the user immediately when network connectivity drops and provides
 * quick access to cached AI advice, cached weather forecasts, and saved farm calculations.
 */
import React, { useState, useEffect } from 'react';
import {
  WifiOff,
  Wifi,
  HardDrive,
  Calculator,
  Bot,
  CloudSun,
  Trash2,
  X,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { useApp, NavTabId } from '../../context/AppContext';
import {
  getCachedAdviceList,
  getSavedCalculations,
  getCachedWeather,
  getOfflineCacheStats,
  deleteCalculationSnapshot,
  clearAdviceAndWeatherCache,
  CachedAdviceItem,
  SavedCalculationSnapshot,
  CachedWeatherPayload,
} from '../../utils/offlineCache';

export const OfflineStatusIndicator: React.FC = () => {
  const { isOnline, swReady } = useOnlineStatus();
  const { setActiveTab, addToast } = useApp();

  const [isVaultOpen, setIsVaultOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<'calcs' | 'advice' | 'weather'>('calcs');
  const [savedCalcs, setSavedCalcs] = useState<SavedCalculationSnapshot[]>([]);
  const [cachedAdvice, setCachedAdvice] = useState<CachedAdviceItem[]>([]);
  const [cachedWeather, setCachedWeather] = useState<CachedWeatherPayload | null>(null);
  const [stats, setStats] = useState(() => getOfflineCacheStats());

  const refreshVaultData = () => {
    setSavedCalcs(getSavedCalculations());
    setCachedAdvice(getCachedAdviceList());
    setCachedWeather(getCachedWeather());
    setStats(getOfflineCacheStats());
  };

  useEffect(() => {
    refreshVaultData();
    const handleCacheUpdate = () => refreshVaultData();
    window.addEventListener('agrodost-cache-updated', handleCacheUpdate);
    const handleOpenVault = () => {
      refreshVaultData();
      setIsVaultOpen(true);
    };
    window.addEventListener('agrodost-open-offline-vault', handleOpenVault);
    return () => {
      window.removeEventListener('agrodost-cache-updated', handleCacheUpdate);
      window.removeEventListener('agrodost-open-offline-vault', handleOpenVault);
    };
  }, []);

  const navigateToCalc = (calc: SavedCalculationSnapshot['calculator']) => {
    const map: Record<SavedCalculationSnapshot['calculator'], NavTabId> = {
      fertilizer: 'fertilizer-calc',
      seed: 'seed-calc',
      irrigation: 'irrigation-calc',
      'soil-health': 'soil-health',
      'crop-recommender': 'crop-recommender',
    };
    setActiveTab(map[calc]);
    setIsVaultOpen(false);
  };

  return (
    <>
      {/* Persistent Non-Intrusive Offline Banner when Disconnected */}
      {!isOnline && (
        <div className="fixed bottom-20 md:bottom-5 left-4 z-40 flex items-center gap-2.5 rounded-xl bg-amber-600 text-white px-3.5 py-2 text-xs font-bold shadow-xl border border-amber-400/50 animate-in slide-in-from-bottom-3">
          <WifiOff className="w-4 h-4 shrink-0 animate-pulse" />
          <div className="leading-tight">
            <span>Offline Mode — Core Calculators &amp; Cached Advice Active</span>
          </div>
          <button
            onClick={() => {
              refreshVaultData();
              setIsVaultOpen(true);
            }}
            className="ml-1 px-2 py-0.5 rounded-md bg-amber-900/60 hover:bg-amber-900 text-amber-50 text-[11px] font-bold transition-colors cursor-pointer"
          >
            View Saved
          </button>
        </div>
      )}

      {/* Offline Vault Modal */}
      {isVaultOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
          <div
            className="bg-white rounded-2xl shadow-2xl border border-stone-200 w-full max-w-2xl max-h-[88vh] overflow-hidden flex flex-col"
            role="dialog"
            aria-modal="true"
            aria-label="Offline Cache & Saved Data"
          >
            {/* Header */}
            <div className="p-4 sm:p-5 bg-emerald-950 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-800 flex items-center justify-center">
                  <HardDrive className="w-5 h-5 text-emerald-200" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-extrabold flex items-center gap-2">
                    <span>Offline Vault &amp; Cached Advice</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                        isOnline ? 'bg-emerald-700 text-emerald-100' : 'bg-amber-500 text-stone-950 font-bold'
                      }`}
                    >
                      {isOnline ? 'ONLINE' : 'OFFLINE'}
                    </span>
                  </h2>
                  <p className="text-[11px] text-emerald-200/85">
                    Service Worker: {swReady ? 'Ready for offline use' : 'LocalStorage cache active'} ·{' '}
                    {(stats.approxBytes / 1024).toFixed(1)} KB cached locally
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsVaultOpen(false)}
                className="p-1.5 rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-800 transition-colors cursor-pointer"
                aria-label="Close Offline Vault"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Summary KPI Strip */}
            <div className="grid grid-cols-3 gap-2 p-3 bg-stone-50 border-b border-stone-200 text-xs">
              <button
                onClick={() => setActiveSection('calcs')}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  activeSection === 'calcs'
                    ? 'bg-white border-emerald-600 shadow-2xs'
                    : 'bg-stone-100/70 border-stone-200 hover:bg-white'
                }`}
              >
                <div className="flex items-center gap-1.5 text-stone-600 font-semibold text-[11px]">
                  <Calculator className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Saved Calculations</span>
                </div>
                <div className="text-lg font-extrabold font-mono text-stone-900 mt-0.5">
                  {savedCalcs.length}
                </div>
              </button>

              <button
                onClick={() => setActiveSection('advice')}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  activeSection === 'advice'
                    ? 'bg-white border-emerald-600 shadow-2xs'
                    : 'bg-stone-100/70 border-stone-200 hover:bg-white'
                }`}
              >
                <div className="flex items-center gap-1.5 text-stone-600 font-semibold text-[11px]">
                  <Bot className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Cached Advice</span>
                </div>
                <div className="text-lg font-extrabold font-mono text-stone-900 mt-0.5">
                  {cachedAdvice.length}
                </div>
              </button>

              <button
                onClick={() => setActiveSection('weather')}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  activeSection === 'weather'
                    ? 'bg-white border-emerald-600 shadow-2xs'
                    : 'bg-stone-100/70 border-stone-200 hover:bg-white'
                }`}
              >
                <div className="flex items-center gap-1.5 text-stone-600 font-semibold text-[11px]">
                  <CloudSun className="w-3.5 h-3.5 text-amber-600" />
                  <span>Weather Cache</span>
                </div>
                <div className="text-xs font-bold text-stone-900 mt-1.5 truncate">
                  {cachedWeather ? cachedWeather.weather.city : 'Not synced yet'}
                </div>
              </button>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white">
              {activeSection === 'calcs' && (
                <>
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>
                      All core farm calculators (Fertilizer, Seed, Irrigation, Soil Health, Crop Recommender) compute 100% locally and auto-save your latest inputs.
                    </span>
                  </div>
                  {savedCalcs.length === 0 ? (
                    <div className="p-8 text-center text-xs text-stone-500 border border-dashed border-stone-200 rounded-xl">
                      No pinned calculation snapshots yet. Open any calculator and click <strong>Save for Offline</strong> to pin a dosage plan here!
                    </div>
                  ) : (
                    savedCalcs.map((item) => (
                      <div
                        key={item.id}
                        className="p-3.5 rounded-xl border border-stone-200 hover:border-emerald-400 transition-colors bg-stone-50/60"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-xs font-extrabold text-stone-900">{item.title}</div>
                            <div className="text-[11px] text-emerald-800 font-semibold mt-0.5">
                              {item.summary}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={() => navigateToCalc(item.calculator)}
                              className="px-2 py-1 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                            >
                              <span>Open</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => {
                                deleteCalculationSnapshot(item.id);
                                refreshVaultData();
                              }}
                              className="p-1 text-stone-400 hover:text-red-600 rounded-lg cursor-pointer"
                              aria-label="Delete snapshot"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <ul className="mt-2 space-y-0.5 text-[11px] text-stone-600">
                          {item.details.map((d, i) => (
                            <li key={i}>• {d}</li>
                          ))}
                        </ul>
                        <div className="text-[10px] text-stone-400 mt-1.5 font-mono">
                          Saved: {item.savedAt}
                        </div>
                      </div>
                    ))
                  )}
                </>
              )}

              {activeSection === 'advice' && (
                <>
                  {cachedAdvice.length === 0 ? (
                    <div className="p-8 text-center text-xs text-stone-500 border border-dashed border-stone-200 rounded-xl">
                      No cached AI advice yet. Questions asked in <strong>Kisan AI</strong> are automatically saved here for offline reading.
                    </div>
                  ) : (
                    cachedAdvice.map((adv) => (
                      <div
                        key={adv.id}
                        className="p-3.5 rounded-xl border border-stone-200 bg-stone-50/50 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-emerald-950">
                            Q: {adv.question}
                          </span>
                          <span className="text-[10px] font-mono text-stone-400 shrink-0">
                            {adv.cachedAt}
                          </span>
                        </div>
                        <p className="text-xs text-stone-700 whitespace-pre-wrap leading-relaxed line-clamp-6">
                          {adv.reply}
                        </p>
                      </div>
                    ))
                  )}
                </>
              )}

              {activeSection === 'weather' && (
                <>
                  {!cachedWeather ? (
                    <div className="p-8 text-center text-xs text-stone-500 border border-dashed border-stone-200 rounded-xl">
                      No localized weather forecast cached yet. Visit <strong>Weather Advisory</strong> while online to cache local forecasts.
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl border border-stone-200 bg-stone-50 space-y-3 text-xs">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-extrabold text-stone-900 text-sm">
                            {cachedWeather.weather.city}
                          </div>
                          <div className="text-[11px] text-stone-500">
                            Cached at {cachedWeather.cachedAt}
                          </div>
                        </div>
                        <div className="text-2xl font-extrabold font-mono text-emerald-900">
                          {cachedWeather.weather.temp}°C
                        </div>
                      </div>
                      <div className="text-stone-700">
                        Condition: <strong>{cachedWeather.weather.condition}</strong> · Humidity:{' '}
                        <strong>{cachedWeather.weather.humidity}%</strong> · Wind:{' '}
                        <strong>{cachedWeather.weather.windSpeedKmH} km/h</strong>
                      </div>
                      <div className="space-y-1.5 pt-2 border-t border-stone-200">
                        {cachedWeather.weather.farmingAdvisory.map((adv, idx) => (
                          <div key={idx} className="text-[11px] text-stone-700">
                            <strong className="text-emerald-900">{adv.category}:</strong> {adv.message}
                          </div>
                        ))}
                      </div>
                      <button
                        onClick={() => {
                          setActiveTab('weather-advisory');
                          setIsVaultOpen(false);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white font-semibold text-xs cursor-pointer"
                      >
                        Open Weather Advisory →
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Footer */}
            <div className="p-3.5 border-t border-stone-200 bg-stone-50 flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 text-[11px] text-stone-600">
                {isOnline ? (
                  <>
                    <Wifi className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Connected — New advice auto-syncs to cache</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="w-3.5 h-3.5 text-amber-600" />
                    <span>Offline — Running on Service Worker &amp; LocalStorage</span>
                  </>
                )}
              </div>
              <button
                onClick={() => {
                  clearAdviceAndWeatherCache();
                  refreshVaultData();
                  addToast('Offline Cache Cleared', 'Cleared cached weather, snapshots, and AI Q&A history.', 'info');
                }}
                className="px-3 py-1.5 text-xs font-semibold text-stone-600 hover:text-red-700 hover:bg-red-50 rounded-lg border border-stone-200 transition-colors cursor-pointer"
              >
                Clear Advice Cache
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
