/**
 * AgroDost Floating AI Chatbot Widget
 * Always accessible from any screen for immediate farmer advisory.
 */

import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { ALL_SUPPORTED_LANGUAGES, SupportedLanguage } from '../../data/languagesData';
import {
  Bot,
  Send,
  X,
  Maximize2,
  Globe,
  Sparkles,
  MessageSquare,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
} from 'lucide-react';

import {
  CACHE_KEYS,
  safeReadJSON,
  safeWriteJSON,
  cacheAdviceResponse,
  generateClientOfflineAdvice,
} from '../../utils/offlineCache';

export const FloatingChatWidget: React.FC = () => {
  const { setActiveTab, language: appLanguage, t } = useApp();

  const [isOpen, setIsOpen] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<SupportedLanguage>(() => {
    return (
      ALL_SUPPORTED_LANGUAGES.find((l) => l.code === appLanguage) ||
      ALL_SUPPORTED_LANGUAGES[0]
    );
  });

  const [messages, setMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>(() =>
    safeReadJSON<Array<{ sender: 'user' | 'ai'; text: string }>>(
      CACHE_KEYS.FLOATING_CHAT,
      [
        {
          sender: 'ai',
          text:
            (
              ALL_SUPPORTED_LANGUAGES.find((l) => l.code === appLanguage) ||
              ALL_SUPPORTED_LANGUAGES[0]
            ).sampleGreeting,
        },
      ]
    )
  );
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Persist chat history in localStorage for offline reading
  useEffect(() => {
    safeWriteJSON(CACHE_KEYS.FLOATING_CHAT, messages.slice(-30));
  }, [messages]);

  const toggleListen = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) return;

    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch (e) {}
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = selectedLanguage.speechCode || 'en-IN';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        if (text) {
          setInputText(text);
          handleSend(text);
        }
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      setIsListening(false);
    }
  };

  const speakText = (idx: number, text: string) => {
    if (!('speechSynthesis' in window)) return;
    if (isSpeaking === idx) {
      window.speechSynthesis.cancel();
      setIsSpeaking(null);
      return;
    }
    window.speechSynthesis.cancel();
    const clean = text.replace(/[*#_`]/g, '');
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = selectedLanguage.speechCode || 'en-IN';
    u.onend = () => setIsSpeaking(null);
    u.onerror = () => setIsSpeaking(null);
    setIsSpeaking(idx);
    window.speechSynthesis.speak(u);
  };

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Sync language with main app if changed
  useEffect(() => {
    const matched = ALL_SUPPORTED_LANGUAGES.find((l) => l.code === appLanguage);
    if (matched) setSelectedLanguage(matched);
  }, [appLanguage]);

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isLoading) return;

    setMessages((prev) => [...prev, { sender: 'user', text }]);
    setInputText('');
    setIsLoading(true);

    // Immediate offline fallback check
    if (!navigator.onLine) {
      const offline = generateClientOfflineAdvice(
        text,
        `${selectedLanguage.name} (${selectedLanguage.nativeName})`,
        selectedLanguage.code
      );
      setMessages((prev) => [...prev, { sender: 'ai', text: offline.reply }]);
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          language: `${selectedLanguage.name} (${selectedLanguage.nativeName})`,
          languageCode: selectedLanguage.code,
        }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      const replyText = data.reply || 'Advisory ready.';

      // Cache loaded advice for offline retrieval
      cacheAdviceResponse({
        question: text,
        reply: replyText,
        language: selectedLanguage.name,
        languageCode: selectedLanguage.code,
        modelSource: data.model || 'gemini-3.8-flash',
      });

      setMessages((prev) => [...prev, { sender: 'ai', text: replyText }]);
    } catch (e) {
      // Seamless fallback to previously cached advice or offline knowledge engine
      const offline = generateClientOfflineAdvice(
        text,
        `${selectedLanguage.name} (${selectedLanguage.nativeName})`,
        selectedLanguage.code
      );
      setMessages((prev) => [...prev, { sender: 'ai', text: offline.reply }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Trigger Button in bottom-right corner */}
      <div className="fixed bottom-[76px] lg:bottom-5 right-3.5 sm:right-5 z-40">
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            className="group flex items-center justify-center sm:gap-2 w-12 h-12 sm:w-auto sm:h-auto sm:px-3.5 sm:py-2.5 bg-[#123D2A] hover:bg-[#176B45] active:scale-95 text-white rounded-full shadow-lg transition-all border border-[#B5D957]/40 cursor-pointer"
            aria-label="Open Kisan AI Assistant"
          >
            <Bot className="w-5 h-5 text-[#B5D957] group-hover:scale-105 transition-transform shrink-0" />
            <span className="hidden sm:inline text-xs font-bold tracking-wide">
              Ask AI
            </span>
            <span className="hidden sm:inline text-[10px] bg-white/15 px-1.5 py-0.5 rounded font-mono text-[#B5D957]">
              {selectedLanguage.code.toUpperCase()}
            </span>
          </button>
        )}

        {/* Floating Chat Drawer Window */}
        {isOpen && (
          <div className="w-[90vw] sm:w-96 h-[500px] bg-white rounded-2xl shadow-2xl border border-[#E5EAE2] overflow-hidden flex flex-col z-50">
            {/* Window Header */}
            <div className="px-4 py-3 bg-[#123D2A] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#176B45] flex items-center justify-center">
                  <Bot className="w-4 h-4 text-[#B5D957]" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">
                    {t.kisanAi || 'AgroDost AI Assistant'}
                  </div>
                  <div className="text-[10px] text-[#B5D957] font-medium">
                    Multilingual Agronomist · {selectedLanguage.name}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    setIsOpen(false);
                    setActiveTab('ai-chatbot');
                  }}
                  className="p-1.5 rounded-lg text-[#DCECE2] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  title="Expand to Full Screen"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg text-[#DCECE2] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  title="Close Widget"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Language Strip */}
            <div className="px-3.5 py-1.5 bg-[#0E3122] text-white text-[11px] flex items-center justify-between">
              <div className="flex items-center gap-1.5 truncate">
                <Globe className="w-3 h-3 text-[#B5D957] shrink-0" />
                <span className="truncate">Language: {selectedLanguage.nativeName}</span>
              </div>
              <button
                onClick={() => {
                  setIsOpen(false);
                  setActiveTab('ai-chatbot');
                }}
                className="text-[10px] text-emerald-300 hover:underline shrink-0"
              >
                Change Language →
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-stone-50 text-xs">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed whitespace-pre-wrap ${
                      m.sender === 'user'
                        ? 'bg-emerald-900 text-white rounded-tr-none'
                        : 'bg-white text-stone-800 border border-stone-200 rounded-tl-none shadow-2xs'
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.sender === 'ai' && (
                    <button
                      type="button"
                      onClick={() => speakText(idx, m.text)}
                      className="mt-1 ml-1 inline-flex items-center gap-1 text-[10px] text-stone-500 hover:text-emerald-800 font-medium cursor-pointer"
                      title={isSpeaking === idx ? 'Stop speaking' : 'Read aloud in your language'}
                    >
                      {isSpeaking === idx ? (
                        <>
                          <VolumeX className="w-3 h-3 text-red-600 animate-pulse" />
                          <span className="text-red-600 font-bold">Stop Audio</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3 h-3 text-emerald-700" />
                          <span>Listen</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-stone-200 rounded-2xl rounded-tl-none p-2.5 text-xs text-stone-500 animate-pulse">
                    Consulting agronomist in {selectedLanguage.name}...
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Prompts */}
            {selectedLanguage.samplePrompts && (
              <div className="p-1.5 bg-stone-100 border-t border-stone-200 flex gap-1.5 overflow-x-auto text-[10px]">
                {selectedLanguage.samplePrompts.slice(0, 2).map((p, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(p)}
                    className="px-2 py-0.5 bg-white rounded-full border border-stone-200 text-stone-700 hover:text-emerald-900 truncate shrink-0"
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-2.5 bg-white border-t border-stone-200 flex items-center gap-1.5"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={isListening ? 'Listening to voice...' : `Ask in ${selectedLanguage.nativeName}...`}
                className="flex-1 px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-700"
              />
              <button
                type="button"
                onClick={toggleListen}
                className={`p-2 rounded-xl transition-all cursor-pointer ${
                  isListening
                    ? 'bg-red-600 text-white animate-pulse'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                }`}
                title={isListening ? 'Listening... click to stop' : 'Speak in your language'}
                aria-label="Voice Input"
              >
                {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
              </button>
              <button
                type="submit"
                disabled={!inputText.trim() || isLoading}
                className="p-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl disabled:opacity-40 cursor-pointer"
                aria-label="Send message"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}
      </div>
    </>
  );
};
