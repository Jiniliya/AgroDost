/**
 * AgroDost Offline LocalStorage Cache & Client-Side Advisory Engine
 * Guarantees core farm calculators, weather bulletins, and previously loaded
 * AI/agronomic advice remain accessible offline across all devices and OSes.
 */

import { WeatherData } from '../types';

export const CACHE_KEYS = {
  WEATHER: 'agrodost_cache_weather_v1',
  CHAT_HISTORY: 'agrodost_cache_chat_history_v1',
  FLOATING_CHAT: 'agrodost_cache_floating_chat_v1',
  ADVICE_QA: 'agrodost_cache_advice_qa_v1',
  CALC_STATE_PREFIX: 'agrodost_cache_calc_state_v1_',
  CALC_SNAPSHOTS: 'agrodost_cache_calc_snapshots_v1',
  MANDI_SYNC: 'agrodost_cache_mandi_sync_v1',
  LEAF_SCANS: 'agrodost_cache_leaf_scans_v1',
} as const;

export function safeReadJSON<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function safeWriteJSON<T>(key: string, value: T): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent('agrodost-cache-updated', { detail: { key } }));
    return true;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// 1. Weather Forecast Cache
// ---------------------------------------------------------------------------

export interface CachedWeatherPayload {
  weather: WeatherData;
  locationName: string;
  elevation: number | null;
  coords: {
    lat: number;
    lng: number;
    accuracy: number;
    altitude?: number | null;
    timestamp: number;
  } | null;
  regionKey: 'pune' | 'ludhiana' | 'varanasi' | 'custom';
  cachedAt: string;
  cachedAtIso: string;
}

export function getCachedWeather(): CachedWeatherPayload | null {
  return safeReadJSON<CachedWeatherPayload | null>(CACHE_KEYS.WEATHER, null);
}

export function saveCachedWeather(payload: Omit<CachedWeatherPayload, 'cachedAtIso'>): void {
  safeWriteJSON<CachedWeatherPayload>(CACHE_KEYS.WEATHER, {
    ...payload,
    cachedAtIso: new Date().toISOString(),
  });
}

// ---------------------------------------------------------------------------
// 2. Previously Loaded AI Advice & Offline Agronomist Fallback
// ---------------------------------------------------------------------------

export interface CachedAdviceItem {
  id: string;
  question: string;
  reply: string;
  language: string;
  languageCode: string;
  modelSource: string;
  cachedAt: string;
}

export function getCachedAdviceList(): CachedAdviceItem[] {
  return safeReadJSON<CachedAdviceItem[]>(CACHE_KEYS.ADVICE_QA, []);
}

export function cacheAdviceResponse(item: Omit<CachedAdviceItem, 'id' | 'cachedAt'>): void {
  const existing = getCachedAdviceList();
  const normQ = item.question.trim().toLowerCase();

  // Deduplicate by normalized question + languageCode
  const filtered = existing.filter(
    (e) =>
      !(
        e.question.trim().toLowerCase() === normQ &&
        e.languageCode === item.languageCode
      )
  );

  const newEntry: CachedAdviceItem = {
    ...item,
    id: `adv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    cachedAt: new Date().toLocaleString([], {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }),
  };

  // Keep most recent 40 Q&A advice items in localStorage
  safeWriteJSON(CACHE_KEYS.ADVICE_QA, [newEntry, ...filtered].slice(0, 40));
}

export function findCachedAdviceResponse(
  query: string,
  languageCode: string
): CachedAdviceItem | null {
  const list = getCachedAdviceList();
  if (list.length === 0) return null;

  const qNorm = query.trim().toLowerCase();
  const qTokens = qNorm
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 3);

  // Exact match first (prefer same language)
  const exactSameLang = list.find(
    (item) =>
      item.question.trim().toLowerCase() === qNorm &&
      item.languageCode === languageCode
  );
  if (exactSameLang) return exactSameLang;

  const exactAnyLang = list.find(
    (item) => item.question.trim().toLowerCase() === qNorm
  );
  if (exactAnyLang) return exactAnyLang;

  // Fuzzy keyword overlap (>= 2 matching tokens or >= 50% token match)
  if (qTokens.length > 0) {
    let bestMatch: CachedAdviceItem | null = null;
    let bestScore = 0;

    for (const item of list) {
      const itemNorm = item.question.toLowerCase();
      const matched = qTokens.filter((tok) => itemNorm.includes(tok)).length;
      const ratio = matched / qTokens.length;
      const langBonus = item.languageCode === languageCode ? 0.15 : 0;
      const score = ratio + langBonus;

      if (matched >= Math.min(2, qTokens.length) && ratio >= 0.5 && score > bestScore) {
        bestScore = score;
        bestMatch = item;
      }
    }
    return bestMatch;
  }

  return null;
}

/**
 * Offline Agronomic Knowledge Engine (runs cleanly inside the browser when offline)
 */
export function generateClientOfflineAdvice(
  message: string,
  languageLabel: string,
  languageCode: string
): { reply: string; isCachedMatch: boolean; cachedAt?: string } {
  // 1. Check previously loaded advice in localStorage first
  const cachedMatch = findCachedAdviceResponse(message, languageCode);
  if (cachedMatch) {
    return {
      reply: `${cachedMatch.reply}\n\n---\n📦 *Served from Offline Advice Cache (Saved ${cachedMatch.cachedAt})*`,
      isCachedMatch: true,
      cachedAt: cachedMatch.cachedAt,
    };
  }

  // 2. Generate structured offline advice from built-in ICAR knowledge base
  const q = message.toLowerCase();
  const isHindi =
    languageCode === 'hi' || languageLabel.toLowerCase().includes('hindi');
  const isMarathi =
    languageCode === 'mr' || languageLabel.toLowerCase().includes('marathi');

  if (
    q.includes('wheat') ||
    q.includes('गेहूं') ||
    q.includes('गहू') ||
    q.includes('rust') ||
    q.includes('रतुआ')
  ) {
    if (isHindi) {
      return {
        isCachedMatch: false,
        reply: `🌾 **ऑफ़लाइन कृषि सलाह — गेहूं एवं पीला रतुआ प्रबंधन**

1. **उर्वरक (प्रति एकड़):** 1 बोरी DAP (50 किग्रा) बुवाई पर + 2 बोरी यूरिया तीन किस्तों में + 20 किग्रा MOP।
2. **पहली सिंचाई:** बुवाई के **21 दिन बाद (CRI अवस्था)** पर अवश्य करें।
3. **पीला रतुआ इलाज:** लक्षण दिखते ही प्रोपिकोनाज़ोल 25% EC (200 मिली प्रति एकड़, 200 लीटर पानी में) छिड़कें।

*📶 ऑफ़लाइन मोड: यह सलाह AgroDost स्थानीय ज्ञान कोष से दी गई है।*`,
      };
    }
    return {
      isCachedMatch: false,
      reply: `🌾 **Offline Agronomist Advisory — Wheat & Yellow Rust**

1. **NPK Dosage (Per Acre):** 50 kg DAP basal + 100–110 kg Urea in 3 split doses + 20 kg MOP + 10 kg Zinc Sulphate.
2. **Critical Irrigation:** Crown Root Initiation (CRI) at **20–22 days after sowing** is mandatory for tillering.
3. **Yellow Rust Cure:** Spray Propiconazole 25% EC @ 200 ml in 200L water/acre on first yellow leaf stripes.

*📶 Offline Mode: Served from AgroDost built-in ICAR offline database.*`,
    };
  }

  if (
    q.includes('cotton') ||
    q.includes('कपास') ||
    q.includes('कापूस') ||
    q.includes('bollworm') ||
    q.includes('सुंडी')
  ) {
    return {
      isCachedMatch: false,
      reply: `🌱 **Offline Agronomist Advisory — Cotton Pink Bollworm & Sucking Pests**

1. **Biological Control:** Install **6–8 Pheromone Traps/acre** and spray Neem Oil (10,000 PPM) @ 3–5 ml/liter water.
2. **Curative Spray (If >10% damage):** Emamectin Benzoate 5% SG @ 80–100 g/acre or Spinosad 45% SC @ 60–75 ml/acre in 200L water.

*📶 Offline Mode: Served from AgroDost built-in ICAR offline database.*`,
    };
  }

  if (
    q.includes('tomato') ||
    q.includes('टमाटर') ||
    q.includes('टोमॅटो') ||
    q.includes('blight') ||
    q.includes('झुलसा')
  ) {
    return {
      isCachedMatch: false,
      reply: `🍅 **Offline Agronomist Advisory — Tomato Blight & Leaf Curl**

1. **Early Blight Control:** Spray *Trichoderma viride* (5 g/L) organically or Mancozeb 75% WP @ 2.5 g/L / Azoxystrobin + Difenoconazole @ 1 ml/L.
2. **Whitefly / Leaf Curl:** Install 15 Yellow Sticky Traps/acre and apply Thiamethoxam 25% WG @ 0.3 g/L if whiteflies appear.

*📶 Offline Mode: Served from AgroDost built-in ICAR offline database.*`,
    };
  }

  if (
    q.includes('drip') ||
    q.includes('irrigation') ||
    q.includes('सिंचाई') ||
    q.includes('water') ||
    q.includes('fertilizer') ||
    q.includes('खाद')
  ) {
    return {
      isCachedMatch: false,
      reply: `💧 **Offline Agronomist Advisory — Irrigation & Fertilizer Optimization**

- **Drip Scheduling:** Saves **40–50% water** over flood irrigation; run micro-irrigation every 2–3 days during summer vegetative peaks and avoid midday evaporation.
- **Offline Calculators Ready:** Open AgroDost's **Fertilizer Calculator**, **Seed Rate Calculator**, and **Irrigation Calculator** anytime without internet for exact acre/hectare/guntha quantities!

*📶 Offline Mode: Built-in field calculations & ICAR reference active.*`,
    };
  }

  if (isHindi) {
    return {
      isCachedMatch: false,
      reply: `🌾 **AgroDost ऑफ़लाइन किसान परामर्श**

वर्तमान में इंटरनेट कनेक्शन उपलब्ध नहीं है। आपके प्रश्न *"${message}"* के लिए मुख्य कृषि मार्गदर्शन:
1. **सटीक गणना (बिना इंटरनेट):** आप **खाद कैलकुलेटर**, **बीज कैलकुलेटर**, **सिंचाई कैलकुलेटर** और **मृदा स्वास्थ्य कार्ड** का पूरा उपयोग अभी ऑफ़लाइन भी कर सकते हैं।
2. **मृदा एवं फसल सलाह:** बुवाई से पहले प्रति एकड़ 3–4 ट्रॉली गोबर खाद/वर्मीकम्पोस्ट मिलाएं और संतुलित NPK का प्रयोग करें।
3. **पुरानी सलाह:** आपकी पहले लोड की गई सभी चैट सलाह और मौसम रिपोर्ट कैश में सुरक्षित हैं। इंटरनेट आते ही लाइव AI उत्तर स्वतः उपलब्ध होंगे।`,
    };
  }

  if (isMarathi) {
    return {
      isCachedMatch: false,
      reply: `🌾 **AgroDost ऑफलाइन शेतकरी मार्गदर्शन**

सध्या इंटरनेट कनेक्शन उपलब्ध नाही. तुमच्या *"${message}"* या प्रश्नासाठी मार्गदर्शक सूचना:
1. **ऑफलाइन कॅल्क्युलेटर:** **खत प्रमाण**, **बियाणे प्रमाण**, **सिंचन नियोजन** आणि **जमीन आरोग्य कार्ड** ही सर्व साधने इंटरनेटशिवाय अचूक काम करत आहेत.
2. **पूर्वी पाहिलेला सल्ला:** तुम्ही यापूर्वी विचारलेले सर्व AI सल्ले आणि हवामान अहवाल ऑफलाइन कॅशमध्ये सुरक्षित आहेत.`,
    };
  }

  return {
    isCachedMatch: false,
    reply: `🌾 **AgroDost Offline Field Advisory**

You are currently offline. For *"${message}"*:
1. **All Core Calculators Work Offline:** Fertilizer NPK Dosage, Seed Rate & Spacing, Irrigation Water/Pump Schedule, Crop Recommender, and Soil Health Card work 100% locally without internet.
2. **Previously Loaded Advice Saved:** All prior Kisan AI conversations and weather advisories cached earlier remain available here. Once connectivity returns, live Gemini AI responses resume automatically.`,
  };
}

// ---------------------------------------------------------------------------
// 3. Calculator Inputs & Saved Calculation Snapshots
// ---------------------------------------------------------------------------

export type CalculatorKind =
  | 'fertilizer'
  | 'seed'
  | 'irrigation'
  | 'soil-health'
  | 'crop-recommender';

export interface SavedCalculationSnapshot {
  id: string;
  calculator: CalculatorKind;
  title: string;
  summary: string;
  details: string[];
  savedAt: string;
}

export function getCachedCalculatorState<T>(calcId: CalculatorKind, fallback: T): T {
  return safeReadJSON<T>(`${CACHE_KEYS.CALC_STATE_PREFIX}${calcId}`, fallback);
}

export function saveCachedCalculatorState<T>(calcId: CalculatorKind, state: T): void {
  safeWriteJSON<T>(`${CACHE_KEYS.CALC_STATE_PREFIX}${calcId}`, state);
}

export function getSavedCalculations(): SavedCalculationSnapshot[] {
  return safeReadJSON<SavedCalculationSnapshot[]>(CACHE_KEYS.CALC_SNAPSHOTS, []);
}

export function saveCalculationSnapshot(
  snapshot: Omit<SavedCalculationSnapshot, 'id' | 'savedAt'>
): SavedCalculationSnapshot {
  const existing = getSavedCalculations();
  const entry: SavedCalculationSnapshot = {
    ...snapshot,
    id: `calc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    savedAt: new Date().toLocaleString([], {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
  safeWriteJSON(CACHE_KEYS.CALC_SNAPSHOTS, [entry, ...existing].slice(0, 30));
  return entry;
}

export function deleteCalculationSnapshot(id: string): void {
  const existing = getSavedCalculations();
  safeWriteJSON(
    CACHE_KEYS.CALC_SNAPSHOTS,
    existing.filter((item) => item.id !== id)
  );
}

// ---------------------------------------------------------------------------
// 4. Cache Stats & Management
// ---------------------------------------------------------------------------

export interface OfflineCacheStats {
  adviceCount: number;
  savedCalcCount: number;
  hasCachedWeather: boolean;
  weatherCity?: string;
  weatherCachedAt?: string;
  chatMessagesCount: number;
  approxBytes: number;
}

export function getOfflineCacheStats(): OfflineCacheStats {
  const advice = getCachedAdviceList();
  const calcs = getSavedCalculations();
  const weather = getCachedWeather();
  const chatHistory = safeReadJSON<unknown[]>(CACHE_KEYS.CHAT_HISTORY, []);

  let approxBytes = 0;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i);
        if (key && key.startsWith('agrodost_')) {
          const val = window.localStorage.getItem(key) || '';
          approxBytes += key.length + val.length;
        }
      }
    }
  } catch {}

  return {
    adviceCount: advice.length,
    savedCalcCount: calcs.length,
    hasCachedWeather: !!weather,
    weatherCity: weather?.weather?.city,
    weatherCachedAt: weather?.cachedAt,
    chatMessagesCount: chatHistory.length,
    approxBytes,
  };
}

export function clearAdviceAndWeatherCache(): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(CACHE_KEYS.ADVICE_QA);
      window.localStorage.removeItem(CACHE_KEYS.WEATHER);
      window.localStorage.removeItem(CACHE_KEYS.CALC_SNAPSHOTS);
      window.dispatchEvent(new CustomEvent('agrodost-cache-updated', { detail: { key: 'cleared' } }));
    }
  } catch {}
}
