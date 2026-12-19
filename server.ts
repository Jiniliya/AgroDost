/**
 * AgroDost 2.0 Full-Stack Server
 * Express entry point with Vite middleware in development, Gemini 4 AI Chatbot,
 * Multimodal Leaf Image Diagnosis (/api/leaf-scan), and Official Mandi API Proxy.
 */

import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { ALL_SUPPORTED_LANGUAGES } from './src/data/languagesData.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const app = express();

app.use(express.json({ limit: '10mb' }));

// Lightweight security headers
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Simple per-IP in-memory rate limiter for AI routes (30 req / minute)
const aiRateLimitMap = new Map<string, { count: number; resetAt: number }>();
function aiRateLimiter(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const windowMs = 60_000;
  const maxRequests = 30;
  const record = aiRateLimitMap.get(ip);

  if (!record || now > record.resetAt) {
    aiRateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
    next();
    return;
  }

  if (record.count >= maxRequests) {
    res.status(429).json({
      success: false,
      error: 'Too many AI requests. Please wait a minute before trying again.',
    });
    return;
  }

  record.count += 1;
  next();
}

// Initialize Google GenAI client (server-side only)
let ai: GoogleGenAI | null = null;
const GEMINI_MODEL = 'gemini-3.1-flash-lite';

if (process.env.GEMINI_API_KEY) {
  try {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  } catch (initErr) {
    console.warn('GenAI initialization note:', initErr);
  }
}

/**
 * Robust Multilingual Agricultural Knowledge Generator (Fallback Engine)
 * Generates accurate agronomic responses in the user's chosen language
 * when Gemini API key is unconfigured or experiences rate limits.
 */
function generateAgriculturalResponse(message: string, language: string): string {
  const q = message.toLowerCase();
  const langLower = language.toLowerCase();

  const isHindi = langLower.includes('hindi') || langLower.includes('हिन्दी') || langLower === 'hi';
  const isMarathi = langLower.includes('marathi') || langLower.includes('मराठी') || langLower === 'mr';

  if (q.includes('wheat') || q.includes('गहूं') || q.includes('गहू') || q.includes('ਕਣਕ') || q.includes('गोदूम')) {
    if (isHindi) {
      return `**गेहूं की खेती और उर्वरक प्रबंधन (Wheat Agronomy)**

1. **उर्वरक की सही मात्रा (प्रति एकड़):**
   - **डीएपी (DAP):** 1 बोरी (50 किग्रा) बुवाई के समय बेसल डोज में दें।
   - **यूरिया (Urea):** 2 से 2.5 बोरी (100-125 किग्रा) - इसे तीन भागों में बांटें (1/3 बुवाई पर, 1/3 पहली सिंचाई पर, 1/3 कल्ले फूटते समय)।
   - **एमओपी पोटाश (MOP):** 20-25 किग्रा बुवाई के समय।
   - **जिंक सल्फेट (21%):** 10 किग्रा प्रति एकड़ अवश्य डालें।

2. **सिंचाई के मुख्य चरण (CRI Stage):**
   - पहली सिंचाई बुवाई के **21 दिन बाद** (ताज जड़ बनते समय) सबसे महत्वपूर्ण है।
   - कल्ले फूटते समय (40-45 दिन), गांठ बनते समय (60-65 दिन) और दुग्धावस्था (85-90 दिन)।

3. **पीला रतुआ (Yellow Rust) से बचाव:**
   - लक्षण दिखते ही प्रोपिकोनाज़ोल (Propiconazole 25% EC) 200 मिली प्रति एकड़ 200 लीटर पानी में मिलाकर छिड़काव करें।`;
    }

    if (isMarathi) {
      return `**गहू पीक लागवड आणि खत व्यवस्थापन (Wheat Advisory)**

1. **खतांचे शिफारशीत प्रमाण (प्रति एकर):**
   - **डीएपी (DAP):** 1 गोणी (50 किलो) पेरणीच्या वेळी द्यावे.
   - **युरिया (Urea):** 2 ते 2.5 गोणी (100-125 किलो) - तीन समान हप्त्यांमध्ये विभागून द्या.
   - **पोटॅश (MOP):** 25 किलो पेरणीच्या वेळी आणि झिंक सल्फेट 10 किलो एकरी द्यावे.

2. **पाणी व्यवस्थापनाचे संवेदनशील टप्पे:**
   - **मुकुट मुळे फुटण्याची अवस्था (CRI):** पेरणीनंतर 21 दिवसांनी पहिले पाणी देणे अत्यंत गरजेचे आहे.
   - फुटवे (40-45 दिवस), कांडी (60-65 दिवस) आणि दाणे भरण्याची अवस्था (85-90 दिवस).`;
    }

    return `**Wheat Cultivation & Fertilizer Protocol (Per Acre Guidance)**

1. **Recommended Fertilizer Dosage:**
   - **DAP (Di-Ammonium Phosphate):** 1 bag (50 kg) at basal sowing.
   - **Urea (46% N):** 2 to 2.5 bags (100-125 kg) split into 3 equal doses (1/3 at sowing, 1/3 at 1st Crown Root Irrigation, 1/3 at tillering).
   - **MOP (Muriate of Potash):** 20-25 kg at sowing.
   - **Zinc Sulphate (21%):** 10 kg/acre to prevent zinc chlorosis.

2. **Critical Irrigation Stages:**
   - **Crown Root Initiation (CRI):** 20-22 days after sowing (crucial for tiller formation).
   - **Tillering stage:** 40-45 days.
   - **Jointing & Heading stage:** 60-65 days.
   - **Milking & Dough stage:** 85-95 days.

3. **Yellow Rust Prevention:**
   - Apply Propiconazole 25% EC @ 200 ml in 200 liters of water per acre upon first appearance of linear yellow pustules.`;
  }

  if (q.includes('cotton') || q.includes('कपास') || q.includes('कापूस') || q.includes('bollworm') || q.includes('pest')) {
    if (isHindi) {
      return `**कपास में कीट व गुलाबी सुंडी (Pink Bollworm) प्रबंधन**

1. **जैविक एवं प्राकृतिक नियंत्रण:**
   - खेत में **5 से 8 फेरोमोन ट्रैप** प्रति एकड़ लगाएं।
   - नीम का तेल (Neem Oil 10,000 PPM) 3-4 मिली प्रति लीटर पानी में मिलाकर छिड़कें।
   - ट्राइकोग्रामा मित्र कीट के 50,000 अंडे प्रति एकड़ छोड़ें।

2. **रासायनिक उपाय (यदि प्रकोप 10% से अधिक हो):**
   - **स्पाइनोसैड (Spinosad 45% SC):** 60-75 मिली प्रति एकड़।
   - **एमामेक्टिन बेंजोएट (Emamectin Benzoate 5% SG):** 80-100 ग्राम प्रति 200 लीटर पानी में।`;
    }

    return `**Integrated Pest Management for Cotton (Pink Bollworm & Sucking Pests)**

1. **Biological & Cultural Controls:**
   - Install **6-8 Pheromone Traps** per acre for monitoring male moths.
   - Spray cold-pressed **Neem Oil (10,000 PPM)** @ 3-5 ml per liter of water during vegetative phase.
   - Release *Trichogramma* parasitoid cards @ 50,000 eggs/acre every 10 days.

2. **Chemical Control (When ETL > 10% rosette flowers or boll damage):**
   - **Emamectin Benzoate 5% SG:** 80-100 g per 200 liters of water/acre.
   - **Spinosad 45% SC:** 60-75 ml/acre for advanced bollworm clearance.`;
  }

  if (q.includes('scheme') || q.includes('योजना') || q.includes('pm kisan') || q.includes('subsidy')) {
    if (isHindi) {
      return `**प्रमुख सरकारी कृषि योजनाएं एवं लाभ**

1. **प्रधानमंत्री किसान सम्मान निधि (PM-KISAN):** प्रति वर्ष **₹6,000** की सहायता (₹2,000 की तीन किस्तों में DBT द्वारा)। आधार e-KYC और Land Seeding अनिवार्य है।
2. **प्रधानमंत्री फसल बीमा योजना (PMFBY):** खरीफ पर 2% और रबी पर 1.5% किसान प्रीमियम।
3. **किसान क्रेडिट कार्ड (KCC):** समय पर भुगतान पर 4% प्रभावी ब्याज दर पर ₹3 लाख तक फसल ऋण।`;
    }

    return `**Major Indian Government Agricultural Welfare Schemes**

1. **PM-KISAN:** Direct income support of **₹6,000/year** in 3 installments of ₹2,000 via DBT (requires Aadhaar e-KYC & Land Seeding).
2. **PMFBY Crop Insurance:** Low farmer premium — 2% for Kharif, 1.5% for Rabi, 5% for commercial/horticultural crops.
3. **Kisan Credit Card (KCC):** Short-term crop loans up to ₹3,00,000 at an effective **4% interest rate** with timely repayment.`;
  }

  if (q.includes('tomato') || q.includes('टमाटर') || q.includes('टोमॅटो') || q.includes('blight') || q.includes('झुलसा')) {
    return `**Tomato Crop Health: Early Blight & Leaf Curl Protocol**

1. **Early Blight (*Alternaria solani*) - Target-board concentric rings:**
   - **Organic Treatment:** Foliar spray of *Trichoderma viride* or *Pseudomonas fluorescens* @ 5 g/liter with 1% neem extract.
   - **Chemical Option:** Mancozeb 75% WP @ 2.5 g/L or Azoxystrobin + Difenoconazole @ 1 ml/L (consult local KVK for dosage).

2. **Tomato Leaf Curl Virus (ToLCV):**
   - Vectored by Whitefly (*Bemisia tabaci*). Install 15-20 Yellow Sticky Traps per acre and remove severely infected early seedlings.`;
  }

  if (isHindi) {
    return `**एग्रोदोस्त किसान AI परामर्श**

आपके प्रश्न *"${message}"* के संदर्भ में व्यावहारिक सलाह:

1. **मृदा एवं पोषक तत्व प्रबंधन:** मिट्टी परीक्षण (Soil Health Card) के अनुसार उर्वरक दें और प्रति एकड़ 3-4 टन अच्छी सड़ी हुई गोबर की खाद या वर्मीकम्पोस्ट मिलाएं।
2. **सिंचाई प्रबंधन:** ड्रिप या स्प्रिंकलर सिंचाई अपनाकर 40-50% पानी बचाएं।
3. **मौसम और मंडी:** छिड़काव से पहले हवा की गति (<12 किमी/घंटा) और वर्षा की संभावना जांचें।

*विशिष्ट सलाह के लिए कृपया फसल का नाम, बुवाई की अवस्था और जिला बताएं।*`;
  }

  return `**AgroDost Precision Agricultural Advisory**

Regarding your query: *"${message}"* (Language: **${language}**):

1. **Soil & Balanced Nutrition:** Base fertilizer rates on a recent Soil Health Test and supplement with 3-4 tonnes/acre of well-decomposed FYM or vermicompost.
2. **Water Efficiency:** Micro-irrigation (Drip or Sprinkler) conserves 40-50% water and improves nutrient uptake.
3. **Field Operation Window:** Confirm wind speed is below 12 km/h and rain probability is under 30% before foliar spraying.

*For more specific guidance, share your crop name, growth stage, soil type, and district.*`;
}

// -------------------------------------------------------------
// API Routes
// -------------------------------------------------------------

// 1. Health & Capability Status Endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    geminiConfigured: Boolean(ai && process.env.GEMINI_API_KEY),
    mandiApiConfigured: Boolean(process.env.DATA_GOV_IN_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

// 2. Language Directory Endpoint
app.get('/api/languages', (_req: Request, res: Response) => {
  res.json({
    success: true,
    languages: ALL_SUPPORTED_LANGUAGES,
    count: ALL_SUPPORTED_LANGUAGES.length,
  });
});

// 3. Context-Aware AI Agricultural Chatbot Endpoint
app.post('/api/chat', aiRateLimiter, async (req: Request, res: Response) => {
  const { message, history = [], language = 'English', farmContext = null } = req.body || {};

  if (!message || typeof message !== 'string' || !message.trim()) {
    res.status(400).json({ success: false, error: 'A valid text message is required.' });
    return;
  }

  if (message.trim().length > 4000) {
    res.status(400).json({ success: false, error: 'Message is too long (maximum 4,000 characters).' });
    return;
  }

  const selectedLanguage = typeof language === 'string' && language.trim() ? language.trim() : 'English';

  // Sanitize optional farmer context if shared by the user
  let contextBlock = '';
  if (farmContext && typeof farmContext === 'object') {
    const safeContext = JSON.stringify(farmContext).slice(0, 2500);
    contextBlock = `

USER FARM CONTEXT (Shared by farmer with permission; use only facts present here and NEVER invent missing facts):
${safeContext}`;
  }

  const systemInstruction = `You are AgroDost AI (Kisan AI), an Indian Agricultural Scientist, Senior Agronomist, and Smart Farming Consultant.
Your mission is to provide accurate, practical, responsible agricultural guidance tailored to farmers in India.

CRITICAL LANGUAGE REQUIREMENT:
Write your ENTIRE response fluently, naturally, and completely in: "${selectedLanguage}".
Only keep universally recognized technical names (e.g., NPK, DAP, Urea, PM-KISAN) when appropriate.

HONESTY & SAFETY RULES:
- Never fabricate live mandi prices, fake weather forecasts, or fake research citations.
- If essential details (crop name, growth stage, district, soil type, symptom photo) are missing, briefly ask for them instead of guessing.
- For chemical pesticides/fungicides, always recommend following label instructions and verifying with a local KVK / agricultural officer.
- Format cleanly with concise headings and bullet points.${contextBlock}`;

  if (ai && process.env.GEMINI_API_KEY) {
    try {
      const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

      if (Array.isArray(history) && history.length > 0) {
        history.slice(-6).forEach((h) => {
          if (h && typeof h.text === 'string' && (h.role === 'user' || h.role === 'model')) {
            contents.push({
              role: h.role,
              parts: [{ text: h.text.slice(0, 2000) }],
            });
          }
        });
      }

      contents.push({
        role: 'user',
        parts: [{ text: message.trim() }],
      });

      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Gemini API call timed out')), 15000)
      );

      const response = await Promise.race([
        ai.models.generateContent({
          model: GEMINI_MODEL,
          contents,
          config: {
            systemInstruction,
          },
        }),
        timeoutPromise,
      ]);

      const replyText = response.text;
      if (replyText && replyText.trim()) {
        res.json({
          success: true,
          reply: replyText.trim(),
          model: GEMINI_MODEL,
          language: selectedLanguage,
          source: 'gemini-api',
        });
        return;
      }
    } catch (apiErr: any) {
      console.warn('Gemini chat call failed, falling back to agronomy knowledge engine:', apiErr?.message);
    }
  }

  const fallbackReply = generateAgriculturalResponse(message.trim(), selectedLanguage);
  res.json({
    success: true,
    reply: fallbackReply,
    model: 'agrodost-agronomy-engine',
    language: selectedLanguage,
    source: 'agrodost-knowledge-base',
  });
});

// 4. Real Multimodal Leaf & Crop Image Analysis Endpoint
app.post('/api/leaf-scan', aiRateLimiter, async (req: Request, res: Response) => {
  const { imageBase64, mimeType, cropHint = '', language = 'English' } = req.body || {};

  if (!imageBase64 || typeof imageBase64 !== 'string') {
    res.status(400).json({ success: false, error: 'Please upload or capture a clear plant leaf image.' });
    return;
  }

  // Extract MIME & raw base64 safely
  let cleanMime = typeof mimeType === 'string' ? mimeType.toLowerCase().trim() : '';
  let rawBase64 = imageBase64.trim();

  const dataUrlMatch = rawBase64.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,(.+)$/i);
  if (dataUrlMatch) {
    cleanMime = dataUrlMatch[1].toLowerCase().replace('image/jpg', 'image/jpeg');
    rawBase64 = dataUrlMatch[2];
  } else if (cleanMime === 'image/jpg') {
    cleanMime = 'image/jpeg';
  }

  const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedMimes.includes(cleanMime)) {
    res.status(400).json({
      success: false,
      error: 'Unsupported image format. Please upload a JPG, PNG, or WebP photograph.',
    });
    return;
  }

  // Approximate decoded byte size check (limit 6 MB)
  const approxBytes = Math.ceil((rawBase64.length * 3) / 4);
  if (approxBytes > 6 * 1024 * 1024) {
    res.status(400).json({
      success: false,
      error: 'Image file is larger than 6 MB. Please upload a smaller or clearer cropped photo.',
    });
    return;
  }

  if (!ai || !process.env.GEMINI_API_KEY) {
    res.status(503).json({
      success: false,
      error:
        'AI vision service is currently not configured on this server. Please use the offline Symptom-Based Disease Diagnostic tool or consult your nearest Krishi Vigyan Kendra (KVK).',
      fallbackSuggestion: 'disease-diagnostic',
    });
    return;
  }

  const selectedLanguage = typeof language === 'string' && language.trim() ? language.trim() : 'English';
  const safeCropHint = typeof cropHint === 'string' ? cropHint.trim().slice(0, 80) : '';

  try {
    const prompt = `Analyze this uploaded photograph as an experienced Indian plant pathologist and agronomist.
Respond strictly in valid JSON following the schema. Write all text values naturally in "${selectedLanguage}".
${safeCropHint ? `The farmer mentioned the crop might be: "${safeCropHint}".` : ''}

CRITICAL HONESTY GUIDELINES:
1. First check whether the photo actually shows a clear plant, crop, or leaf. If it is blurry, too dark, or NOT a plant/leaf, set isClearPlantImage to false, severityAssessment to "Not Applicable / Unclear", and honestly ask for a clearer leaf photograph in natural daylight.
2. NEVER invent fake numeric confidence percentages. Always explain uncertainty transparently.
3. Provide alternative explanations (e.g., nutrient deficiency, heat/water stress, or similar fungal/pest issues) because photo-only diagnosis is preliminary.
4. Provide safe, practical next steps (scouting, organic/IPM checks, verifying before spraying) and when to consult a local KVK / agronomist.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        {
          role: 'user',
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: cleanMime,
                data: rawBase64,
              },
            },
          ],
        },
      ],
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isClearPlantImage: { type: Type.BOOLEAN },
            imageQualityNote: { type: Type.STRING },
            identifiedCrop: { type: Type.STRING },
            possibleCondition: { type: Type.STRING },
            visibleSymptoms: { type: Type.ARRAY, items: { type: Type.STRING } },
            alternativeExplanations: { type: Type.ARRAY, items: { type: Type.STRING } },
            severityAssessment: {
              type: Type.STRING,
              enum: ['Not Applicable / Unclear', 'Low / Early', 'Moderate', 'Severe / Urgent'],
            },
            suggestedNextSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
            preventiveMeasures: { type: Type.ARRAY, items: { type: Type.STRING } },
            whenToConsultExpert: { type: Type.STRING },
            uncertaintyNote: { type: Type.STRING },
          },
          required: [
            'isClearPlantImage',
            'imageQualityNote',
            'identifiedCrop',
            'possibleCondition',
            'visibleSymptoms',
            'alternativeExplanations',
            'severityAssessment',
            'suggestedNextSteps',
            'preventiveMeasures',
            'whenToConsultExpert',
            'uncertaintyNote',
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json({
      success: true,
      result: {
        ...parsed,
        analyzedAt: new Date().toISOString(),
        modelUsed: GEMINI_MODEL,
        disclaimer:
          'Preliminary AI visual screening only — not a laboratory confirmation. Verify with your local Krishi Vigyan Kendra (KVK) or agronomist before applying chemical sprays.',
      },
    });
  } catch (err: any) {
    console.error('Leaf scan analysis failed:', err?.message || err);
    res.status(502).json({
      success: false,
      error:
        'Could not complete visual leaf analysis right now. Please try again with a well-lit close-up photo, or use the Symptom-Based Disease Diagnostic tool.',
    });
  }
});

// 5. Transparent APMC Mandi Prices Endpoint (proxies official data.gov.in ONLY when API key exists)
app.get('/api/mandi-prices', async (req: Request, res: Response) => {
  const apiKey = process.env.DATA_GOV_IN_API_KEY;
  if (!apiKey) {
    res.json({
      live: false,
      source: 'reference-dataset',
      fetchedAt: new Date().toISOString(),
      message:
        'Official Agmarknet live API key (DATA_GOV_IN_API_KEY) is not configured. Showing AgroDost regional reference dataset.',
      records: [],
    });
    return;
  }

  try {
    const state = typeof req.query.state === 'string' ? req.query.state.trim() : '';
    const commodity = typeof req.query.commodity === 'string' ? req.query.commodity.trim() : '';
    const url = new URL('https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070');
    url.searchParams.set('api-key', apiKey);
    url.searchParams.set('format', 'json');
    url.searchParams.set('limit', '40');
    if (state && state !== 'All') url.searchParams.set('filters[state]', state);
    if (commodity) url.searchParams.set('filters[commodity]', commodity);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const resp = await fetch(url.toString(), { signal: controller.signal });
    clearTimeout(timer);

    if (!resp.ok) {
      throw new Error(`Agmarknet API HTTP ${resp.status}`);
    }

    const data: any = await resp.json();
    const rawRecords = Array.isArray(data?.records) ? data.records : [];
    const mapped = rawRecords.map((r: any, idx: number) => {
      const minP = Number(r.min_price) || 0;
      const maxP = Number(r.max_price) || 0;
      const modalP = Number(r.modal_price) || Math.round((minP + maxP) / 2);
      return {
        id: `live-agm-${idx}-${Date.now()}`,
        commodity: r.commodity || 'Commodity',
        localName: r.variety || r.commodity || '',
        marketName: r.market || 'APMC Market',
        district: r.district || '',
        state: r.state || '',
        variety: r.variety || 'Standard',
        minPrice: minP,
        maxPrice: maxP,
        modalPrice: modalP,
        prevPrice: modalP,
        changePct: 0,
        arrivalDate: r.arrival_date || new Date().toLocaleDateString('en-IN'),
        trend: 'stable',
        priceUnit: '₹/Quintal',
        source: 'Agmarknet (data.gov.in)',
      };
    });

    res.json({
      live: true,
      source: 'Agmarknet (data.gov.in)',
      fetchedAt: new Date().toISOString(),
      records: mapped,
    });
  } catch (err: any) {
    console.warn('Live Agmarknet fetch failed:', err?.message);
    res.json({
      live: false,
      source: 'reference-dataset',
      fetchedAt: new Date().toISOString(),
      message: 'Live Agmarknet feed is temporarily unreachable. Showing regional reference dataset.',
      records: [],
    });
  }
});

// -------------------------------------------------------------
// Server & Vite Mounting
// -------------------------------------------------------------
async function bootstrap() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[AgroDost Server] Full-Stack AI Agriculture server active at http://0.0.0.0:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
