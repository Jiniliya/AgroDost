/**
 * AgroDost Universal Voice & Audio Command System
 * Enables hands-free voice commands in all languages for navigating, calculating,
 * querying market prices, diagnosing crops, and asking the AI agronomist.
 */

import React, { useState, useEffect, useRef } from 'react';
import { useApp, NavTabId } from '../../context/AppContext';
import { findLanguage, ALL_SUPPORTED_LANGUAGES } from '../../data/languagesData';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  X,
  ChevronRight,
  Command,
  Navigation,
  Radio,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Layers,
  ScanLine,
  TrendingUp,
  CloudSun,
  Calculator,
  Bot,
  Globe,
} from 'lucide-react';

interface VoiceCommandModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Tone generator for audio sensory feedback
function playChime(type: 'start' | 'success' | 'error') {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'start') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    } else if (type === 'success') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime);
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(260, ctx.currentTime);
      osc.frequency.setValueAtTime(180, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    }
  } catch (e) {
    // Non-blocking if audio context blocked
  }
}

export const VoiceCommandModal: React.FC<VoiceCommandModalProps> = ({ isOpen, onClose }) => {
  const { setActiveTab, setLanguage, language, addToast, t } = useApp();

  const currentLang = findLanguage(language);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [recognizedAction, setRecognizedAction] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const recognitionRef = useRef<any>(null);

  // Stop listening when modal closes
  useEffect(() => {
    if (!isOpen) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {}
      }
      setIsListening(false);
      setTranscript('');
      setRecognizedAction(null);
      setErrorMessage(null);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } else {
      // Auto-start listening on modal open
      startListening();
    }
  }, [isOpen]);

  // Text to speech helper
  const speakResponse = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = currentLang.speechCode || 'en-IN';
      utterance.rate = 1.0;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      setIsSpeaking(false);
    }
  };

  // Start speech recognition
  const startListening = () => {
    setErrorMessage(null);
    setRecognizedAction(null);
    setTranscript('');

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setErrorMessage(
        'Speech recognition is not natively supported in this browser. You can click any voice command below to test hands-free audio execution!'
      );
      return;
    }

    try {
      // Request mic permission if mediaDevices is available
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices
          .getUserMedia({ audio: true })
          .then((stream) => {
            // Stop tracks immediately, permission granted
            stream.getTracks().forEach((track) => track.stop());
            launchRecognition(SpeechRecognition);
          })
          .catch((permErr) => {
            console.warn('Microphone permission query note:', permErr);
            // Try launching anyway, browser will prompt
            launchRecognition(SpeechRecognition);
          });
      } else {
        launchRecognition(SpeechRecognition);
      }
    } catch (err: any) {
      console.warn('Error starting speech recognition:', err);
      launchRecognition(SpeechRecognition);
    }
  };

  const launchRecognition = (SpeechRecognition: any) => {
    try {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {}
      }

      const recognition = new SpeechRecognition();
      recognition.lang = currentLang.speechCode || 'en-IN';
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 3;

      recognition.onstart = () => {
        setIsListening(true);
        playChime('start');
      };

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript(currentTranscript);

        if (event.results[0].isFinal) {
          processVoiceCommand(currentTranscript);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
        playChime('error');
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setErrorMessage(
            'Microphone access was blocked. Please click the lock/settings icon in your browser address bar and allow Microphone permission.'
          );
        } else if (event.error === 'no-speech') {
          setErrorMessage('No voice detected. Please speak clearly into your microphone.');
        } else {
          setErrorMessage(`Voice recognition note: ${event.error}. You can also use the preset commands below.`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      console.warn('Failed to start recognition instance:', err);
      setIsListening(false);
      setErrorMessage('Could not initialize microphone. Please check your system settings.');
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
    setIsListening(false);
  };

  // Process and execute spoken voice command
  const processVoiceCommand = async (rawCommand: string) => {
    const cmd = rawCommand.toLowerCase().trim();
    if (!cmd) return;

    setIsProcessing(true);
    playChime('success');

    // 1. Language Change Commands
    if (cmd.includes('hindi') || cmd.includes('हिंदी') || cmd.includes('हिन्दी')) {
      setLanguage('hi');
      setRecognizedAction('Switching website language to Hindi (हिन्दी)');
      speakResponse('भाषा बदलकर हिन्दी कर दी गई है।');
      setTimeout(() => onClose(), 1500);
      setIsProcessing(false);
      return;
    }
    if (cmd.includes('marathi') || cmd.includes('मराठी')) {
      setLanguage('mr');
      setRecognizedAction('Switching website language to Marathi (मराठी)');
      speakResponse('भाषा मराठी मध्ये बदलली आहे.');
      setTimeout(() => onClose(), 1500);
      setIsProcessing(false);
      return;
    }
    if (cmd.includes('english') || cmd.includes('अंग्रेजी') || cmd.includes('इंग्रजी')) {
      setLanguage('en');
      setRecognizedAction('Switching website language to English');
      speakResponse('Language switched to English.');
      setTimeout(() => onClose(), 1500);
      setIsProcessing(false);
      return;
    }
    if (cmd.includes('punjabi') || cmd.includes('पंजाबी') || cmd.includes('ਪੰਜਾਬੀ')) {
      setLanguage('pa');
      setRecognizedAction('Switching website language to Punjabi (ਪੰਜਾਬੀ)');
      speakResponse('ਭਾਸ਼ਾ ਪੰਜਾਬੀ ਵਿੱਚ ਬਦਲ ਦਿੱਤੀ ਗਈ ਹੈ।');
      setTimeout(() => onClose(), 1500);
      setIsProcessing(false);
      return;
    }
    if (cmd.includes('telugu') || cmd.includes('तेलुगु') || cmd.includes('తెలుగు')) {
      setLanguage('te');
      setRecognizedAction('Switching website language to Telugu (తెలుగు)');
      speakResponse('భాష తెలుగులోకి మార్చబడింది.');
      setTimeout(() => onClose(), 1500);
      setIsProcessing(false);
      return;
    }

    // 2. Navigation Commands
    // Weather
    if (
      cmd.includes('weather') ||
      cmd.includes('मौसम') ||
      cmd.includes('हवामान') ||
      cmd.includes('बारिश') ||
      cmd.includes('rain') ||
      cmd.includes('forecast')
    ) {
      setRecognizedAction('Opening Weather Forecast & Advisory');
      speakResponse('Opening Weather Advisory and live forecast.');
      setActiveTab('weather-advisory');
      setTimeout(() => onClose(), 1200);
      setIsProcessing(false);
      return;
    }

    // Mandi / Market Prices
    if (
      cmd.includes('mandi') ||
      cmd.includes('मंडी') ||
      cmd.includes('मार्केट') ||
      cmd.includes('भाव') ||
      cmd.includes('rate') ||
      cmd.includes('market') ||
      cmd.includes('बाजार')
    ) {
      setRecognizedAction('Navigating to Mandi Market Prices');
      speakResponse('Opening live APMC Mandi market rates.');
      setActiveTab('mandi-prices');
      setTimeout(() => onClose(), 1200);
      setIsProcessing(false);
      return;
    }

    // Leaf Scanner
    if (
      cmd.includes('leaf') ||
      cmd.includes('scanner') ||
      cmd.includes('स्कैनर') ||
      cmd.includes('पत्ती') ||
      cmd.includes('पान') ||
      cmd.includes('camera') ||
      cmd.includes('disease')
    ) {
      setRecognizedAction('Opening Optical Leaf Health Scanner');
      speakResponse('Opening leaf health diagnostic scanner.');
      setActiveTab('leaf-scanner');
      setTimeout(() => onClose(), 1200);
      setIsProcessing(false);
      return;
    }

    // Fertilizer Calculator
    if (
      cmd.includes('fertilizer') ||
      cmd.includes('खाद') ||
      cmd.includes('खत') ||
      cmd.includes('urea') ||
      cmd.includes('dap') ||
      cmd.includes('यूरिया') ||
      cmd.includes('डीएपी')
    ) {
      setRecognizedAction('Opening Fertilizer NPK Dosage Calculator');
      speakResponse('Opening Fertilizer Dosage Calculator.');
      setActiveTab('fertilizer-calc');
      setTimeout(() => onClose(), 1200);
      setIsProcessing(false);
      return;
    }

    // Soils & Crops
    if (
      cmd.includes('soil') ||
      cmd.includes('मिट्टी') ||
      cmd.includes('माती') ||
      cmd.includes('crop') ||
      cmd.includes('फसल') ||
      cmd.includes('पिके')
    ) {
      setRecognizedAction('Opening Illustrated Soils & Crops Guide');
      speakResponse('Opening Soils and Crops guide.');
      setActiveTab('soil-and-crops');
      setTimeout(() => onClose(), 1200);
      setIsProcessing(false);
      return;
    }

    // Government Schemes
    if (
      cmd.includes('scheme') ||
      cmd.includes('योजना') ||
      cmd.includes('subsidy') ||
      cmd.includes('pm kisan') ||
      cmd.includes('अनुदान')
    ) {
      setRecognizedAction('Opening Government Agricultural Schemes');
      speakResponse('Opening Government Schemes portal.');
      setActiveTab('govt-schemes');
      setTimeout(() => onClose(), 1200);
      setIsProcessing(false);
      return;
    }

    // Cold Storage
    if (cmd.includes('cold storage') || cmd.includes('कोल्ड स्टोरेज') || cmd.includes('गोदाम') || cmd.includes('storage')) {
      setRecognizedAction('Opening Cold Storage Locator & Inquiries');
      speakResponse('Opening Cold Storage directory and inquiries.');
      setActiveTab('cold-storage');
      setTimeout(() => onClose(), 1200);
      setIsProcessing(false);
      return;
    }

    // Farm Ledger
    if (cmd.includes('ledger') || cmd.includes('khata') || cmd.includes('खाता') || cmd.includes('हिशोब') || cmd.includes('profit')) {
      setRecognizedAction('Opening Farm Ledger (Khata)');
      speakResponse('Opening Farm Ledger and income expenses.');
      setActiveTab('farm-ledger');
      setTimeout(() => onClose(), 1200);
      setIsProcessing(false);
      return;
    }

    // 3. Fallback: Agricultural Query -> Send to Kisan AI Chatbot (or offline cache if disconnected)
    setRecognizedAction(`Asking Kisan AI: "${rawCommand}"`);
    const langLabel = `${currentLang.name} (${currentLang.nativeName})`;

    if (!navigator.onLine) {
      const { generateClientOfflineAdvice } = await import('../../utils/offlineCache');
      const offline = generateClientOfflineAdvice(rawCommand, langLabel, currentLang.code);
      const cleanReply = offline.reply.replace(/[*#_`]/g, '').slice(0, 180);
      speakResponse(cleanReply);
      addToast('Offline Advice Ready', cleanReply, 'info');
      setActiveTab('ai-chatbot');
      setIsProcessing(false);
      setTimeout(() => onClose(), 1800);
      return;
    }

    try {
      const { cacheAdviceResponse, generateClientOfflineAdvice } = await import('../../utils/offlineCache');
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: rawCommand,
          language: langLabel,
          languageCode: currentLang.code,
        }),
      });
      if (!res.ok) throw new Error('Network response failed');
      const data = await res.json();
      const reply = data.reply || 'Consulted agronomist engine.';

      cacheAdviceResponse({
        question: rawCommand,
        reply,
        language: currentLang.name,
        languageCode: currentLang.code,
        modelSource: data.model || 'gemini-3.8-flash',
      });

      const cleanReply = reply.replace(/[*#_`]/g, '').slice(0, 180);
      speakResponse(cleanReply);
      addToast('Kisan AI Answered', cleanReply, 'success');
      setActiveTab('ai-chatbot');
      setTimeout(() => onClose(), 1800);
    } catch (e) {
      const { generateClientOfflineAdvice } = await import('../../utils/offlineCache');
      const offline = generateClientOfflineAdvice(rawCommand, langLabel, currentLang.code);
      const cleanReply = offline.reply.replace(/[*#_`]/g, '').slice(0, 180);
      speakResponse(cleanReply);
      addToast('Offline Advice Ready', cleanReply, 'info');
      setActiveTab('ai-chatbot');
      setTimeout(() => onClose(), 1800);
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/70 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-150">
      <div
        className="bg-white rounded-3xl shadow-2xl border border-stone-200 w-full max-w-lg overflow-hidden flex flex-col relative"
        role="dialog"
        aria-modal="true"
        aria-labelledby="voice-modal-title"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-950 via-emerald-900 to-stone-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-800 text-emerald-200 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h2 id="voice-modal-title" className="text-sm sm:text-base font-extrabold text-white flex items-center gap-1.5">
                <span>AgroDost Voice Assistant</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              </h2>
              <p className="text-[11px] text-emerald-200/80">
                Listening in <strong className="text-white font-bold">{currentLang.name} ({currentLang.nativeName})</strong>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close voice assistant"
            className="p-1.5 rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Central Listening State & Waveform Animation */}
        <div className="p-6 sm:p-8 flex flex-col items-center justify-center text-center bg-stone-50/50">
          <div className="relative mb-6">
            {isListening && (
              <>
                <div className="absolute inset-0 rounded-full bg-emerald-400/20 animate-ping scale-150" />
                <div className="absolute inset-0 rounded-full bg-emerald-500/30 animate-pulse scale-125" />
              </>
            )}
            <button
              onClick={isListening ? stopListening : startListening}
              className={`relative z-10 w-24 h-24 rounded-full flex items-center justify-center shadow-xl transition-all cursor-pointer ${
                isListening
                  ? 'bg-red-600 hover:bg-red-700 text-white animate-bounce'
                  : 'bg-emerald-800 hover:bg-emerald-900 text-white hover:scale-105'
              }`}
              title={isListening ? 'Tap to stop listening' : 'Tap to speak'}
            >
              {isListening ? <Mic className="w-10 h-10" /> : <MicOff className="w-10 h-10 text-emerald-200" />}
            </button>
          </div>

          <div className="space-y-1 max-w-sm">
            <div className="text-sm font-extrabold text-stone-900">
              {isListening
                ? `Listening in ${currentLang.nativeName}... Speak now!`
                : isProcessing
                ? 'Processing command...'
                : 'Microphone Paused'}
            </div>
            <p className="text-xs text-stone-500">
              {isListening
                ? 'Speak any command like "Show Mandi Rates", "Open Weather", or ask any crop question.'
                : 'Tap the green microphone above or select any preset command below.'}
            </p>
          </div>

          {/* Live Transcript Bubble */}
          {transcript && (
            <div className="mt-5 w-full bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 text-xs text-emerald-950 font-medium animate-in fade-in">
              <div className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider mb-1 flex items-center justify-center gap-1">
                <Radio className="w-3 h-3 text-emerald-600 animate-pulse" />
                <span>Captured Audio:</span>
              </div>
              "{transcript}"
            </div>
          )}

          {/* Recognized Action Badge */}
          {recognizedAction && (
            <div className="mt-3 w-full bg-stone-900 text-white rounded-xl p-2.5 text-xs font-semibold flex items-center justify-center gap-2 animate-in slide-in-from-bottom-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="truncate">{recognizedAction}</span>
            </div>
          )}

          {/* Error Message with Clear Advice */}
          {errorMessage && (
            <div className="mt-4 w-full bg-amber-50 border border-amber-200 rounded-xl p-3 text-left text-xs text-amber-900 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-[11px] leading-relaxed">
                {errorMessage}
              </div>
            </div>
          )}
        </div>

        {/* Quick Voice Command Presets (Always Workable on Every OS / Browser) */}
        <div className="p-4 sm:p-5 border-t border-stone-200 bg-white">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-[11px] font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1">
              <Command className="w-3.5 h-3.5 text-emerald-800" />
              <span>Or Tap to Execute Voice Command:</span>
            </span>
            <span className="text-[10px] text-stone-400 font-mono">1-Tap Direct</span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              onClick={() => processVoiceCommand('Check Weather')}
              className="p-2.5 rounded-xl border border-stone-200 hover:border-emerald-600 hover:bg-emerald-50 text-left transition-colors flex items-center gap-2 group cursor-pointer"
            >
              <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                <CloudSun className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-stone-900 truncate">Weather Forecast</div>
                <div className="text-[10px] text-stone-500 truncate">"मौसम की जानकारी"</div>
              </div>
            </button>

            <button
              onClick={() => processVoiceCommand('Show Mandi Rates')}
              className="p-2.5 rounded-xl border border-stone-200 hover:border-emerald-600 hover:bg-emerald-50 text-left transition-colors flex items-center gap-2 group cursor-pointer"
            >
              <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center shrink-0">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-stone-900 truncate">Mandi Rates</div>
                <div className="text-[10px] text-stone-500 truncate">"मंडी भाव दिखाओ"</div>
              </div>
            </button>

            <button
              onClick={() => processVoiceCommand('Open Leaf Scanner')}
              className="p-2.5 rounded-xl border border-stone-200 hover:border-emerald-600 hover:bg-emerald-50 text-left transition-colors flex items-center gap-2 group cursor-pointer"
            >
              <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                <ScanLine className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-stone-900 truncate">Scan Leaf Disease</div>
                <div className="text-[10px] text-stone-500 truncate">"पत्ती रोग स्कैनर"</div>
              </div>
            </button>

            <button
              onClick={() => processVoiceCommand('Fertilizer Dosage Calculator')}
              className="p-2.5 rounded-xl border border-stone-200 hover:border-emerald-600 hover:bg-emerald-50 text-left transition-colors flex items-center gap-2 group cursor-pointer"
            >
              <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center shrink-0">
                <Calculator className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-stone-900 truncate">Fertilizer Doses</div>
                <div className="text-[10px] text-stone-500 truncate">"खाद की मात्रा"</div>
              </div>
            </button>

            <button
              onClick={() => processVoiceCommand('Wheat yellow rust disease treatment')}
              className="col-span-2 p-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100 text-left transition-colors flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-emerald-800 text-white flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-emerald-950 truncate">Ask AI: "Wheat disease cure"</div>
                  <div className="text-[10px] text-emerald-800 truncate">"गेहूं में पीला रतुआ का इलाज क्या है?"</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-emerald-800 group-hover:translate-x-1 transition-transform shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
