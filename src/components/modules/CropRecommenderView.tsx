/**
 * AgroDost 2.0 — Crop Recommendation & Agro-Suitability Engine
 * Offline-ready deterministic crop suitability ranking based on soil, season, climate & pH.
 */

import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { CROPS_DATA } from '../../data/agriData';
import { recommendCrops } from '../../utils/agriCalculators';
import { SoilType, AgriSeason, CropRecommendationResult } from '../../types';
import {
  getCachedCalculatorState,
  saveCachedCalculatorState,
  saveCalculationSnapshot,
} from '../../utils/offlineCache';
import { Compass, Sprout, CheckCircle2, AlertCircle, Droplets, Clock, BookmarkCheck, ArrowRight } from 'lucide-react';
import { PageHeader, StatusBadge } from '../ui/AgroUI';

export const CropRecommenderView: React.FC = () => {
  const { setActiveTab, addToast } = useApp();

  const cached = getCachedCalculatorState('crop-recommender', {
    soilType: 'Alluvial' as SoilType,
    season: 'Rabi' as AgriSeason,
    temperature: 22,
    rainfall: 65,
    soilPh: 7.0,
  });

  const [soilType, setSoilType] = useState<SoilType>(cached.soilType);
  const [season, setSeason] = useState<AgriSeason>(cached.season);
  const [temperature, setTemperature] = useState<number>(cached.temperature);
  const [rainfall, setRainfall] = useState<number>(cached.rainfall);
  const [soilPh, setSoilPh] = useState<number>(cached.soilPh);

  const [results, setResults] = useState<CropRecommendationResult[]>(() =>
    recommendCrops(
      {
        soilType: cached.soilType,
        season: cached.season,
        temperature: cached.temperature,
        rainfall: cached.rainfall,
        ph: cached.soilPh,
      },
      CROPS_DATA
    )
  );

  useEffect(() => {
    saveCachedCalculatorState('crop-recommender', {
      soilType,
      season,
      temperature,
      rainfall,
      soilPh,
    });
  }, [soilType, season, temperature, rainfall, soilPh]);

  const handleRecommend = (e: React.FormEvent) => {
    e.preventDefault();
    setResults(recommendCrops({ soilType, season, temperature, rainfall, ph: soilPh }, CROPS_DATA));
  };

  const handleSaveOffline = () => {
    const top = results[0];
    saveCalculationSnapshot({
      calculator: 'crop-recommender',
      title: `Crop Recommendation: ${season} · ${soilType}`,
      summary: top ? `Top Pick: ${top.crop.name} (${top.suitabilityScore}% match)` : 'Saved crop profile',
      details: results
        .slice(0, 3)
        .map(
          (r, i) =>
            `#${i + 1} ${r.crop.name} (${r.suitabilityScore}% match) — ${r.crop.averageYieldQuintalPerAcre[0]}–${r.crop.averageYieldQuintalPerAcre[1]} Qtl/acre`
        ),
    });
    addToast('Saved for Offline Use', 'Crop recommendation stored in your Offline Vault.', 'success');
  };

  const setPreset = (preset: 'wheat-rabi' | 'cotton-kharif' | 'soybean-kharif' | 'tomato-zaid') => {
    const map = {
      'wheat-rabi': { soilType: 'Alluvial' as SoilType, season: 'Rabi' as AgriSeason, temperature: 20, rainfall: 50, ph: 6.8 },
      'cotton-kharif': { soilType: 'Black (Regur)' as SoilType, season: 'Kharif' as AgriSeason, temperature: 28, rainfall: 85, ph: 7.6 },
      'soybean-kharif': { soilType: 'Clayey Loam' as SoilType, season: 'Kharif' as AgriSeason, temperature: 27, rainfall: 90, ph: 7.2 },
      'tomato-zaid': { soilType: 'Sandy Loam' as SoilType, season: 'Zaid' as AgriSeason, temperature: 30, rainfall: 40, ph: 6.5 },
    }[preset];
    setSoilType(map.soilType);
    setSeason(map.season);
    setTemperature(map.temperature);
    setRainfall(map.rainfall);
    setSoilPh(map.ph);
    setResults(recommendCrops(map, CROPS_DATA));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        category="Decision Support · Offline Ready"
        title="Crop Recommendation Engine"
        subtitle="Match your soil texture, season, temperature, rainfall, and soil pH to rank well-suited Indian crops."
        icon={<Compass className="w-5 h-5" />}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={handleSaveOffline} className="agro-btn-primary text-xs">
              <BookmarkCheck className="w-4 h-4 text-[#B5D957]" />
              <span>Save Offline</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('fertilizer-calc')}
              className="agro-btn-secondary text-xs"
            >
              <span>Fertilizer Calculator</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        }
      />

      {/* Quick Presets */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-[#778477] font-semibold">Sample Presets:</span>
        {([
          { id: 'wheat-rabi', label: 'Punjab/UP Wheat (Rabi)' },
          { id: 'cotton-kharif', label: 'Vidarbha Cotton (Kharif)' },
          { id: 'soybean-kharif', label: 'Malwa Soybean (Kharif)' },
          { id: 'tomato-zaid', label: 'Summer Vegetables (Zaid)' },
        ] as const).map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPreset(p.id)}
            className="px-3 py-1.5 rounded-xl bg-white border border-[#E5EAE2] hover:border-[#176B45] text-[#202820] font-medium transition-colors cursor-pointer"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleRecommend} className="agro-card p-5 space-y-4 h-fit">
          <div className="flex items-center gap-2 pb-2 border-b border-[#E5EAE2]">
            <Sprout className="w-4 h-4 text-[#176B45]" />
            <h2 className="text-sm font-bold text-[#202820]">Soil & Climate Inputs</h2>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#516051] mb-1">Soil Type</label>
            <select
              value={soilType}
              onChange={(e) => setSoilType(e.target.value as SoilType)}
              className="agro-input"
            >
              <option value="Alluvial">Alluvial (जलोढ़)</option>
              <option value="Black (Regur)">Black / Regur (काली)</option>
              <option value="Clayey Loam">Clayey Loam (चिकनी दोमट)</option>
              <option value="Sandy Loam">Sandy Loam (बलुई दोमट)</option>
              <option value="Red & Yellow">Red & Yellow (लाल-पीली)</option>
              <option value="Laterite">Laterite (लेटराइट)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#516051] mb-1">Season</label>
            <select
              value={season}
              onChange={(e) => setSeason(e.target.value as AgriSeason)}
              className="agro-input"
            >
              <option value="Rabi">Rabi (Winter · Oct – Mar)</option>
              <option value="Kharif">Kharif (Monsoon · Jun – Oct)</option>
              <option value="Zaid">Zaid (Summer · Mar – Jun)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#516051] mb-1">
                Temp: <strong className="tabular-nums text-[#123D2A]">{temperature}°C</strong>
              </label>
              <input
                type="range"
                min="10"
                max="42"
                value={temperature}
                onChange={(e) => setTemperature(parseInt(e.target.value, 10))}
                className="w-full accent-[#176B45]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#516051] mb-1">
                Rain: <strong className="tabular-nums text-[#123D2A]">{rainfall} mm</strong>
              </label>
              <input
                type="range"
                min="20"
                max="300"
                step="5"
                value={rainfall}
                onChange={(e) => setRainfall(parseInt(e.target.value, 10))}
                className="w-full accent-[#176B45]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#516051] mb-1">
              Soil pH: <strong className="tabular-nums text-[#123D2A]">{soilPh}</strong>
            </label>
            <input
              type="range"
              min="4.5"
              max="9.0"
              step="0.1"
              value={soilPh}
              onChange={(e) => setSoilPh(parseFloat(e.target.value))}
              className="w-full accent-[#176B45]"
            />
            <div className="flex justify-between text-[10px] text-[#778477] mt-1">
              <span>Acidic (4.5)</span>
              <span>Neutral (7.0)</span>
              <span>Alkaline (9.0)</span>
            </div>
          </div>

          <button type="submit" className="agro-btn-primary w-full">
            Run Suitability Analysis
          </button>
        </form>

        <div className="lg:col-span-2 space-y-3.5">
          {results.slice(0, 5).map((item, idx) => (
            <div
              key={item.crop.id}
              className={`agro-card p-5 space-y-3 ${
                idx === 0 ? 'border-[#176B45] ring-1 ring-[#176B45]/20' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-[#202820]">{item.crop.name}</h3>
                    <span className="text-xs text-[#778477]">{item.crop.localName}</span>
                    {idx === 0 && <StatusBadge variant="success">Best Match</StatusBadge>}
                  </div>
                  <p className="text-xs text-[#516051] mt-1 leading-relaxed">{item.crop.description}</p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-2xl font-extrabold text-[#123D2A] tabular-nums">
                    {item.suitabilityScore}%
                  </div>
                  <div className="text-[10px] font-semibold uppercase text-[#778477]">Match</div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-[#E5EAE2] text-xs text-[#516051]">
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-[#778477]" />
                  {item.crop.durationDays[0]}–{item.crop.durationDays[1]} days
                </span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Droplets className="w-3.5 h-3.5 text-[#0E5E7C]" />
                  {item.crop.waterRequirementMm} mm
                </span>
                <span className="tabular-nums">
                  Yield: <strong className="text-[#202820]">{item.crop.averageYieldQuintalPerAcre[0]}–{item.crop.averageYieldQuintalPerAcre[1]} Qtl/ac</strong>
                </span>
                <span className="tabular-nums">
                  Ref: <strong className="text-[#202820]">₹{item.crop.estimatedMarketPriceQuintal}/Qtl</strong>
                </span>
              </div>

              <div className="space-y-1">
                {item.reasons.map((r, i) => (
                  <p key={i} className="text-xs text-[#176B45] flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{r}</span>
                  </p>
                ))}
                {item.tips.map((tip, i) => (
                  <p key={i} className="text-xs text-[#516051] flex items-start gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-[#F28C38] shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
