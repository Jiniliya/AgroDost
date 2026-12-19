/**
 * AgroDost 2.0 — Split-Screen Farmer Login & Account Portal (PDF Page 2 Style)
 * Immersive agricultural landscape presentation on desktop + clean single-column mobile card.
 * Preserves instant farmer login, registration, guest exploration, and 30+ language selector.
 */

import React, { useState } from 'react';
import {
  Leaf,
  ArrowRight,
  Globe,
  ShieldCheck,
  WifiOff,
  BookOpen,
  UserCheck,
  LogOut,
  ArrowLeft,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { findLanguage } from '../data/languagesData';
import { GlobalLanguageModal } from './common/GlobalLanguageModal';
import { VISUAL_ASSETS } from '../data/visualAssets';

interface SimpleLoginPortalProps {
  onBackToDashboard?: () => void;
}

export const SimpleLoginPortal: React.FC<SimpleLoginPortalProps> = ({ onBackToDashboard }) => {
const {
  loginUser,
  logoutUser,
  signInUser,
  registerUser,
  currentUser,
  language,
  t,
} = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [identifier, setIdentifier] = useState(currentUser?.email || '');
  const [password, setPassword] = useState('');
  const [farmerName, setFarmerName] = useState(currentUser?.name || '');
  const [landArea, setLandArea] = useState(String(currentUser?.landAreaAcres || '4.5'));
  const [errorMsg, setErrorMsg] = useState('');
  const [isLangOpen, setIsLangOpen] = useState(false);

  const activeLang = findLanguage(language);


const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  const trimmed = identifier.trim();

  if (!trimmed || !trimmed.includes('@')) {
    setErrorMsg('Please enter a valid email address.');
    return;
  }

  if (!password.trim()) {
    setErrorMsg('Please enter your password.');
    return;
  }

  setErrorMsg('');

  try {
    if (mode === 'register') {
      if (!farmerName.trim()) {
        setErrorMsg('Please enter your name.');
        return;
      }

      const accountCreated = await registerUser(
        trimmed,
        password,
        farmerName.trim(),
        Number(landArea) || 4.5
      );

      if (!accountCreated) {
        setErrorMsg('Please confirm your email before signing in.');
        return;
      }
    } else {
      await signInUser(trimmed, password);
    }

    if (onBackToDashboard) {
      onBackToDashboard();
    }
  } catch (error) {
    setErrorMsg(
      error instanceof Error
        ? error.message
        : 'Authentication failed. Please try again.'
    );
  }
};


  const handleGuestAccess = () => {
  setErrorMsg('');
  setPassword('');
  loginUser('guest.farmer@agrodost.in', 'Ramesh Patel', 4.5);

  if (onBackToDashboard) {
    onBackToDashboard();
  }
};

  // Account management view when accessed from sidebar while logged in
  if (onBackToDashboard && currentUser) {
    return (
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="agro-card p-6 sm:p-7 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBackToDashboard}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#176B45] hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </button>
            <button
              type="button"
              onClick={() => setIsLangOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E5EAE2] text-xs font-semibold text-[#202820] hover:bg-[#F7F8EF] cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#176B45]" />
              <span>{activeLang.nativeName}</span>
            </button>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#F7F8EF] border border-[#E5EAE2]">
            <div className="w-12 h-12 rounded-2xl bg-[#123D2A] text-[#B5D957] flex items-center justify-center font-bold text-base">
              {currentUser.name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#202820]">{currentUser.name}</h1>
              <p className="text-xs text-[#516051]">{currentUser.email}</p>
              <p className="text-xs text-[#778477] mt-0.5">
                {currentUser.location}, {currentUser.state}
              </p>
            </div>
          </div>

          
<form
  onSubmit={async (e) => {
    e.preventDefault();

    const email = identifier.trim();

    if (!email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    if (!password.trim()) {
      setErrorMsg('Please enter your password.');
      return;
    }

    setErrorMsg('');

    try {
      await signInUser(email, password);
      setPassword('');
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : 'Unable to switch account. Please try again.'
      );
    }
  }}
  className="space-y-4"
>
  <h2 className="text-sm font-bold text-[#202820]">
    Switch Farmer Account
  </h2>

  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
    <div>
      <label className="block text-xs font-semibold text-[#516051] mb-1">
        Email Address
      </label>
      <input
        type="email"
        value={identifier}
        onChange={(e) => setIdentifier(e.target.value)}
        placeholder="farmer@email.com"
        className="agro-input"
      />
    </div>

    <div>
      <label className="block text-xs font-semibold text-[#516051] mb-1">
        Password
      </label>
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Enter your password"
        className="agro-input"
        autoComplete="current-password"
      />
    </div>
  </div>

  {errorMsg && (
    <p className="text-xs font-medium text-[#B42318]">
      {errorMsg}
    </p>
  )}

  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
    <button
      type="button"
      onClick={logoutUser}
      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#F3C5C5] bg-[#FDECEC] text-[#B42318] text-xs font-bold hover:bg-[#FADADA] cursor-pointer"
    >
      <LogOut className="w-4 h-4" />
      <span>Sign Out</span>
    </button>

    <button type="submit" className="agro-btn-primary text-xs">
      <UserCheck className="w-4 h-4" />
      <span>Update & Switch Account</span>
    </button>
  </div>
</form>

        </div>

        <GlobalLanguageModal isOpen={isLangOpen} onClose={() => setIsLangOpen(false)} />
      </div>
    );
  }

  // Full Split-Screen Welcome & Sign-In Experience
  return (
    <div className="min-h-screen bg-[#F7F8EF] flex flex-col lg:flex-row">
      {/* Left Photographic Editorial Panel */}
      <div className="relative lg:w-1/2 min-h-[260px] lg:min-h-screen flex flex-col justify-between p-6 sm:p-10 lg:p-14 overflow-hidden">
        <img
          src={VISUAL_ASSETS.heroFarmland}
          alt="Indian agricultural fields at sunrise"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#123D2A]/95 via-[#123D2A]/82 to-[#176B45]/55" />

        {/* Brand Header */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#B5D957] text-[#123D2A] flex items-center justify-center shadow-sm">
              <Leaf className="w-5 h-5 stroke-[2.4]" />
            </div>
            <div>
              <div className="text-xl font-extrabold text-white tracking-tight">
                {t.brandName || 'AgroDost'}
              </div>
              <div className="text-[11px] font-medium text-[#B5D957]">
                Smart Agriculture Platform
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsLangOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/15 border border-white/25 text-white text-xs font-semibold backdrop-blur-xs cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-[#B5D957]" />
            <span>{activeLang.nativeName}</span>
          </button>
        </div>

        {/* Hero Copy */}
        <div className="relative z-10 my-8 lg:my-0 max-w-lg">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B5D957] mb-3">
            Built for Indian Farmers
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-white leading-[1.12] tracking-tight">
            Practical farm intelligence for every crop season.
          </h1>
          <p className="text-sm sm:text-base text-[#E6F0DF]/90 mt-4 leading-relaxed">
            Scan crop leaves, calculate exact fertilizer and seed rates, check local weather windows, track farm profits, and read ICAR-referenced organic formulations.
          </p>
        </div>

        {/* Clean Trust Row */}
        <div className="relative z-10 hidden sm:grid grid-cols-3 gap-4 pt-6 border-t border-white/15 text-xs text-[#E6F0DF]">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#B5D957] shrink-0" />
            <span>30+ Indian Languages</span>
          </div>
          <div className="flex items-center gap-2">
            <WifiOff className="w-4 h-4 text-[#B5D957] shrink-0" />
            <span>Offline Calculators</span>
          </div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#B5D957] shrink-0" />
            <span>ICAR Research Links</span>
          </div>
        </div>
      </div>

      {/* Right Authentication Card Panel */}
      <div className="flex-1 flex flex-col justify-center items-center p-5 sm:p-10 lg:p-14 bg-[#F7F8EF]">
        <div className="w-full max-w-md space-y-5">
          <div className="hidden lg:flex justify-end">
            <button
              type="button"
              onClick={() => setIsLangOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#E5EAE2] text-xs font-semibold text-[#202820] hover:bg-[#E6F0DF]/50 transition-colors cursor-pointer"
            >
              <Globe className="w-4 h-4 text-[#176B45]" />
              <span>Language: {activeLang.nativeName}</span>
            </button>
          </div>

          <div className="agro-card p-6 sm:p-8 bg-white">
            {/* Mode Switcher */}
            <div className="grid grid-cols-2 p-1 rounded-xl bg-[#F7F8EF] border border-[#E5EAE2] mb-6">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-[#123D2A] text-[#B5D957]'
                    : 'text-[#516051] hover:text-[#202820]'
                }`}
              >
                Farmer Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  mode === 'register'
                    ? 'bg-[#123D2A] text-[#B5D957]'
                    : 'text-[#516051] hover:text-[#202820]'
                }`}
              >
                New Farm Setup
              </button>
            </div>

            <div className="mb-5">
              <h2 className="text-xl font-extrabold text-[#202820] tracking-tight">
                {mode === 'login' ? 'Welcome back to AgroDost' : 'Create your farmer workspace'}
              </h2>
              <p className="text-xs sm:text-sm text-[#778477] mt-1">
                {mode === 'login'
                  ? 'Enter your mobile number or email to open your farm dashboard.'
                  : 'Your farm profile and ledger are saved privately on your device.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#202820] mb-1.5">
                  Mobile Number or Email
                </label>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g., 9822144551 or ramesh@farm.in"
                  className="agro-input"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#202820] mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="agro-input"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
              </div>


              <div>
                <label className="block text-xs font-semibold text-[#202820] mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="agro-input"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#202820] mb-1.5">
                  Farmer Name {mode === 'login' ? '(Optional)' : ''}
                </label>
                <input
                  type="text"
                  value={farmerName}
                  onChange={(e) => setFarmerName(e.target.value)}
                  placeholder="e.g., Ramesh Patel"
                  className="agro-input"
                />
              </div>

              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-[#202820] mb-1.5">
                    Approximate Farmland (Acres)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={landArea}
                    onChange={(e) => setLandArea(e.target.value)}
                    className="agro-input"
                  />
                </div>
              )}

              {errorMsg && (
                <p className="text-xs font-semibold text-[#B42318] bg-[#FDECEC] px-3 py-2 rounded-lg">
                  {errorMsg}
                </p>
              )}

              <button type="submit" className="agro-btn-primary w-full py-3 text-sm">
                <span>{mode === 'login' ? 'Enter Farm Dashboard' : 'Start My Farm Workspace'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="relative my-5 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#E5EAE2]" />
              </div>
              <span className="relative bg-white px-3 text-[11px] font-medium text-[#778477]">
                Or explore immediately
              </span>
            </div>

            <button
              type="button"
              onClick={handleGuestAccess}
              className="agro-btn-secondary w-full py-2.5 text-xs sm:text-sm"
            >
              <span>Continue with Demo Farm Profile</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-[#778477]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#176B45]" />
              <span>Works offline after first load · Saved locally on your device</span>
            </p>
          </div>
        </div>
      </div>

      <GlobalLanguageModal isOpen={isLangOpen} onClose={() => setIsLangOpen(false)} />
    </div>
  );
};
