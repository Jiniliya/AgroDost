/**
 * AgroDost 2.0 — Clean ChatGPT-Inspired Multilingual Kisan AI Assistant
 * Supports 30+ Indian & global languages, voice input/TTS, offline advice cache,
 * and optional user-approved sharing of My Farm profile & active crop context.
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  Send,
  Globe,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Trash2,
  Sprout,
  Sparkles,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ALL_SUPPORTED_LANGUAGES, SupportedLanguage } from '../../data/languagesData';
import {
  CACHE_KEYS,
  safeReadJSON,
  safeWriteJSON,
  cacheAdviceResponse,
  generateClientOfflineAdvice,
} from '../../utils/offlineCache';
import { PageHeader, StatusBadge } from '../ui/AgroUI';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  source?: string;
}

export const AiChatbotView: React.FC = () => {
  const { language: appLanguage, farmProfile, farmCrops, latestWeather } = useApp();

  const [selectedLang, setSelectedLang] = useState<SupportedLanguage>(
    () => ALL_SUPPORTED_LANGUAGES.find((l) => l.code === appLanguage) || ALL_SUPPORTED_LANGUAGES[0]
  );
  const [shareFarmContext, setShareFarmContext] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    safeReadJSON<ChatMessage[]>(CACHE_KEYS.CHAT_HISTORY, [
      {
        id: 'welcome-1',
        role: 'model',
        text: (
          ALL_SUPPORTED_LANGUAGES.find((l) => l.code === appLanguage) || ALL_SUPPORTED_LANGUAGES[0]
        ).sampleGreeting,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        source: 'AgroDost AI',
      },
    ])
  );
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const endRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const matched = ALL_SUPPORTED_LANGUAGES.find((l) => l.code === appLanguage);
    if (matched) setSelectedLang(matched);
  }, [appLanguage]);

  useEffect(() => {
    safeWriteJSON(CACHE_KEYS.CHAT_HISTORY, messages.slice(-40));
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const toggleVoiceInput = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {}
      setIsListening(false);
      return;
    }

    try {
      const rec = new SpeechRecognition();
      rec.lang = selectedLang.speechCode || 'en-IN';
      rec.continuous = false;
      rec.interimResults = false;
      rec.onstart = () => setIsListening(true);
      rec.onresult = (ev: any) => {
        const transcript = ev.results?.[0]?.[0]?.transcript;
        if (transcript) {
          setInput(transcript);
          handleSend(transcript);
        }
        setIsListening(false);
      };
      rec.onerror = () => setIsListening(false);
      rec.onend = () => setIsListening(false);
      recognitionRef.current = rec;
      rec.start();
    } catch {
      setIsListening(false);
    }
  };

  const toggleSpeak = (id: string, text: string) => {
    if (!('speechSynthesis' in window)) return;
    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[*#_`]/g, ''));
    u.lang = selectedLang.speechCode || 'en-IN';
    u.onend = () => setSpeakingId(null);
    u.onerror = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(u);
  };

  const handleSend = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || isLoading) return;

    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      timestamp: nowTime,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    if (!navigator.onLine) {
      const offline = generateClientOfflineAdvice(
        text,
        `${selectedLang.name} (${selectedLang.nativeName})`,
        selectedLang.code
      );
      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: 'model',
          text: offline.reply,
          timestamp: nowTime,
          source: 'Offline Cache',
        },
      ]);
      setIsLoading(false);
      return;
    }

    const farmContext = shareFarmContext
      ? {
          state: farmProfile.state,
          district: farmProfile.district,
          soilType: farmProfile.soilType,
          irrigationMethod: farmProfile.irrigationMethod,
          landArea: `${farmProfile.totalLandArea || 0} ${farmProfile.landAreaUnit}`,
          activeCrops: farmCrops.map((c) => `${c.cropName} (${c.currentStage})`),
          weatherSummary: latestWeather
            ? `${latestWeather.temp}°C, ${latestWeather.condition}, rain ${latestWeather.rainfallProbability}%, wind ${latestWeather.windSpeedKmH} km/h`
            : undefined,
        }
      : null;

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
          language: `${selectedLang.name} (${selectedLang.nativeName})`,
          languageCode: selectedLang.code,
          farmContext,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const reply = data.reply || 'Advisory generated.';

      cacheAdviceResponse({
        question: text,
        reply,
        language: selectedLang.name,
        languageCode: selectedLang.code,
        modelSource: data.model || 'gemini-4-hydrogen',
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: 'model',
          text: reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          source: data.source === 'gemini-api' ? 'AgroDost AI' : 'Agronomy Reference',
        },
      ]);
    } catch {
      const offline = generateClientOfflineAdvice(
        text,
        `${selectedLang.name} (${selectedLang.nativeName})`,
        selectedLang.code
      );
      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: 'model',
          text: offline.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          source: 'Offline Fallback',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearHistory = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'model',
        text: selectedLang.sampleGreeting,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        source: 'AgroDost AI',
      },
    ]);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        category="Multilingual Kisan AI"
        title="AgroDost AI Agronomist"
        subtitle="Ask crop, soil, pest, fertilizer, or subsidy questions in 30+ languages with optional farm-context awareness."
        icon={<Bot className="w-5 h-5" />}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-[#E5EAE2] bg-[#F7F8EF] text-xs font-semibold text-[#123D2A] cursor-pointer">
              <input
                type="checkbox"
                checked={shareFarmContext}
                onChange={(e) => setShareFarmContext(e.target.checked)}
                className="accent-[#176B45] w-3.5 h-3.5"
              />
              <Sprout className="w-3.5 h-3.5 text-[#176B45]" />
              <span>Use My Farm Context</span>
            </label>
            <button
              type="button"
              onClick={clearHistory}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E5EAE2] bg-white hover:bg-[#F7F8EF] text-xs font-semibold text-[#516051] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          </div>
        }
      />

      {/* Chat Workspace Card */}
      <div className="agro-card overflow-hidden flex flex-col h-[620px] max-h-[74vh]">
        {/* Language & Context Toolbar */}
        <div className="px-4 sm:px-5 py-3 border-b border-[#E5EAE2] bg-[#F7F8EF]/70 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#176B45]" />
            <label htmlFor="chat-lang" className="text-xs font-semibold text-[#516051]">
              Response Language:
            </label>
            <select
              id="chat-lang"
              value={selectedLang.code}
              onChange={(e) => {
                const found = ALL_SUPPORTED_LANGUAGES.find((l) => l.code === e.target.value);
                if (found) setSelectedLang(found);
              }}
              className="agro-input py-1.5 text-xs w-auto min-w-[170px]"
            >
              {ALL_SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name} ({lang.nativeName})
                </option>
              ))}
            </select>
          </div>
          {shareFarmContext && (
            <StatusBadge variant="success">
              Context: {farmProfile.district || farmProfile.state} · {farmCrops.length} crops
            </StatusBadge>
          )}
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-white">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.role === 'model' && (
                <div className="w-8 h-8 rounded-xl bg-[#123D2A] text-[#B5D957] flex items-center justify-center shrink-0 mt-0.5">
                  <Sparkles className="w-4 h-4" />
                </div>
              )}

              <div className={`max-w-[82%] sm:max-w-[74%] space-y-1 ${m.role === 'user' ? 'items-end flex flex-col' : ''}`}>
                <div
                  className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-[#123D2A] text-white rounded-tr-sm'
                      : 'bg-[#F7F8EF] border border-[#E5EAE2] text-[#202820] rounded-tl-sm'
                  }`}
                >
                  {m.text}
                </div>

                <div className="flex items-center gap-2.5 px-1 text-[11px] text-[#778477]">
                  <span>{m.timestamp}</span>
                  {m.source && <span>· {m.source}</span>}
                  {m.role === 'model' && (
                    <button
                      type="button"
                      onClick={() => toggleSpeak(m.id, m.text)}
                      className="inline-flex items-center gap-1 font-semibold text-[#176B45] hover:underline cursor-pointer"
                    >
                      {speakingId === m.id ? (
                        <>
                          <VolumeX className="w-3 h-3 text-[#B42318]" />
                          <span className="text-[#B42318]">Stop</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3 h-3" />
                          <span>Listen</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {m.role === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-[#E6F0DF] text-[#123D2A] flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#123D2A] text-[#B5D957] flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div className="rounded-2xl bg-[#F7F8EF] border border-[#E5EAE2] px-4 py-3 text-xs text-[#516051]">
                Preparing agricultural advice in {selectedLang.name}...
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Sample Prompts Strip */}
        {selectedLang.samplePrompts && selectedLang.samplePrompts.length > 0 && (
          <div className="px-4 py-2 bg-[#F7F8EF]/80 border-t border-[#E5EAE2] flex items-center gap-2 overflow-x-auto">
            {selectedLang.samplePrompts.slice(0, 3).map((prompt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSend(prompt)}
                className="px-3 py-1.5 rounded-xl bg-white border border-[#E5EAE2] hover:border-[#176B45] text-xs font-medium text-[#202820] shrink-0 transition-colors cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-3.5 sm:p-4 bg-white border-t border-[#E5EAE2] flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              isListening
                ? 'Listening to your voice...'
                : `Ask AgroDost AI in ${selectedLang.nativeName}...`
            }
            className="agro-input flex-1"
          />
          <button
            type="button"
            onClick={toggleVoiceInput}
            aria-label="Voice input"
            className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
              isListening
                ? 'bg-[#B42318] text-white border-[#B42318]'
                : 'bg-[#F7F8EF] text-[#123D2A] border-[#E5EAE2] hover:bg-[#E6F0DF]'
            }`}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="agro-btn-primary px-4 py-2.5 disabled:opacity-45"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
