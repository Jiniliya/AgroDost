/**
 * AgroDost In-App PWA Install Button
 * Prompts native Chromium installation or displays iOS Safari Home Screen guide.
 * Automatically hides when already running in installed standalone mode.
 */
import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // Hide when already installed in standalone mode
  if (isInstalled) {
    return null;
  }

  // Chromium / Android / Desktop install flow
  if (isInstallable) {
    return (
      <button
        onClick={install}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold shadow-xs transition-all cursor-pointer active:scale-95 shrink-0"
        title="Install AgroDost App for Offline Access"
        aria-label="Install AgroDost App"
      >
        <Download className="w-3.5 h-3.5 text-emerald-200" />
        <span className="hidden md:inline">Install App</span>
      </button>
    );
  }

  // iOS Safari guided flow
  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-bold transition-colors cursor-pointer shrink-0"
          title="Install AgroDost on iPhone / iPad"
        >
          <Smartphone className="w-3.5 h-3.5 text-emerald-700" />
          <span className="hidden sm:inline">Install App</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-xs p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl border border-stone-200">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                <h3 className="text-sm font-extrabold text-stone-900">
                  Install AgroDost on iPhone / iPad
                </h3>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1 text-stone-400 hover:text-stone-700 rounded-lg"
                  aria-label="Close guide"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="mt-3 text-xs text-stone-600 leading-relaxed space-y-2">
                <span className="block">
                  1. Tap the <strong>Share</strong> icon in Safari&apos;s toolbar.
                </span>
                <span className="block">
                  2. Scroll down and tap <strong>Add to Home Screen</strong>.
                </span>
                <span className="block text-emerald-800 font-medium">
                  Core calculators & cached advice will remain available offline!
                </span>
              </p>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full rounded-xl bg-emerald-800 hover:bg-emerald-900 py-2 text-xs font-bold text-white transition-colors cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
