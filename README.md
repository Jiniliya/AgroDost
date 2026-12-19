# AgroDost 2.0 — Smart Agriculture Intelligence Platform

AgroDost 2.0 is a full-stack smart agriculture assistance platform designed primarily for Indian farmers. It combines deterministic agronomy calculators, offline-first PWA caching, multimodal AI crop inspection, personalized farm management, financial analytics, and verified ICAR scientific references in a modern, mobile-friendly interface.

## Key Modules & Capabilities

- **Personalized Farm Command Center (`Dashboard` & `My Farm`)**:
  - Active crop cycle tracking with Days After Sowing (DAS) progress.
  - Rule-based **Daily Farm Action Plan** combining live/cached weather, crop phenology, and pending calendar milestones.
  - **Farm Memory Log** storing farmer observations, field notes, and saved AI leaf scans.
  - Farmer profile management with optional browser GPS capture.
- **Multimodal AI Leaf & Crop Scanner**:
  - Upload or capture a crop leaf photo analyzed server-side via Gemini multimodal API (`/api/leaf-scan`).
  - Returns structured observations, likely causes, organic and chemical management options, prevention steps, and explicit uncertainty/KVK verification guidance (never fabricates fake confidence scores).
- **Multilingual AI Krishi Advisor**:
  - Supports 30+ Indian and global languages with voice input and text-to-speech playback.
  - Optional **"Use My Farm Context"** toggle to ground responses in the farmer's soil type, active crops, location, and cached weather.
- **Agronomy Calculators (100% Offline Ready)**:
  - Crop Suitability Recommender, NPK Fertilizer Dosage Calculator, Seed Quantity & Spacing Calculator, FAO-56 Irrigation & Pump Schedule Estimator, and Soil Health Card Interpreter — all auto-cached in `localStorage` with an Offline Vault.
- **Farm Ledger & Financial Analytics**:
  - Track income and expenses per crop with Recharts cashflow charts, expense breakdown, cost-per-acre, break-even yield, and CSV export.
- **Mandi Prices & Net Selling Calculator**:
  - Connects to the official `data.gov.in` Agmarknet dataset when `DATA_GOV_IN_API_KEY` is configured on the server; transparently labels the built-in regional reference dataset otherwise.
  - Calculates net mandi realization after transport, commission, and loading fees.
- **Weather Advisory**:
  - Live Open-Meteo forecasts via GPS or regional coordinates with clear Live / Cached / Reference source badges.
- **Organic Formulations & Verified Scientific References**:
  - Traditional natural farming recipes (Jeevamrita, Beejamrita, Panchagavya, etc.) paired with a dedicated **Scientific References & Research Sources** section featuring verified ICAR & peer-reviewed agricultural publications.
- **Additional Utilities**: Crop Calendar, Soil & Crops Encyclopedia, Disease Diagnostic Guide, Government Schemes Eligibility Screener, Cold Storage Directory, and Equipment Rental Booking.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS 4, Recharts, Lucide Icons
- **Backend**: Node.js, Express (`server.ts`), `@google/genai` SDK
- **Offline & PWA**: Service Worker (`public/sw.js`), Web App Manifest, LocalStorage offline vault

## Environment Variables

Copy `.env.example` to `.env` and configure server-side keys (never expose private API keys in `VITE_*` client variables):

```bash
GEMINI_API_KEY=your_gemini_api_key_here
# Optional: enables live Agmarknet mandi quotes via /api/mandi-prices
DATA_GOV_IN_API_KEY=
```

## Development, Testing & Build

```bash
# Install dependencies
npm install

# Run unit tests for agronomy calculators & farm intelligence engine
npx --yes tsx --test src/utils/agriCalculators.test.ts src/utils/farmIntelligence.test.ts

# Start development server (Express API + Vite middleware on port 3000)
npm run dev

# Lint & type-check
npm run lint

# Production build
npm run build
```

## Transparent Data & Safety Limitations

- **Mandi Prices**: Without a server-side `DATA_GOV_IN_API_KEY`, the Mandi view clearly labels its prices as a built-in regional reference dataset rather than live quotes.
- **AI Leaf Scanner & Advisor**: AI outputs are preliminary informational aids and should not replace local Krishi Vigyan Kendra (KVK) agronomists or certified agricultural officers before applying chemical pesticides.
- **Local Persistence**: Farmer profiles, crops, ledger entries, farm memory notes, and calculator snapshots persist in browser `localStorage` for offline reliability.
