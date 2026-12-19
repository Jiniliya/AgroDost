/**
 * Module 6: Seed Quantity & Plant Population Calculator
 */

import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { calculateSeedRequirement, SEED_DATABASE } from '../../utils/agriCalculators';
import {
  getCachedCalculatorState,
  saveCachedCalculatorState,
  saveCalculationSnapshot,
} from '../../utils/offlineCache';
import { PageHeader, StatCard } from '../ui/AgroUI';
import { Boxes, CheckCircle2, Shield, BookmarkCheck, ArrowRight, Sprout } from 'lucide-react';

export const SeedCalcView: React.FC = () => {
  const { setActiveTab, addToast } = useApp();

  const cached = getCachedCalculatorState('seed', {
    cropId: 'wheat',
    area: 2.0,
    areaUnit: 'Acres' as 'Acres' | 'Hectares' | 'Guntha',
    germinationPct: 85,
    seedPurityPct: 95,
    rowSpacingCm: SEED_DATABASE['wheat'].rowSpacingCm,
    plantSpacingCm: SEED_DATABASE['wheat'].plantSpacingCm,
  });

  const [cropId, setCropId] = useState<string>(cached.cropId);
  const [area, setArea] = useState<number>(cached.area);
  const [areaUnit, setAreaUnit] = useState<'Acres' | 'Hectares' | 'Guntha'>(cached.areaUnit);
  const [germinationPct, setGerminationPct] = useState<number>(cached.germinationPct);
  const [seedPurityPct, setSeedPurityPct] = useState<number>(cached.seedPurityPct);
  const [rowSpacingCm, setRowSpacingCm] = useState<number>(cached.rowSpacingCm);
  const [plantSpacingCm, setPlantSpacingCm] = useState<number>(cached.plantSpacingCm);

  useEffect(() => {
    saveCachedCalculatorState('seed', {
      cropId,
      area,
      areaUnit,
      germinationPct,
      seedPurityPct,
      rowSpacingCm,
      plantSpacingCm,
    });
  }, [cropId, area, areaUnit, germinationPct, seedPurityPct, rowSpacingCm, plantSpacingCm]);

  const handleCropChange = (newCropId: string) => {
    setCropId(newCropId);
    const d = SEED_DATABASE[newCropId] || SEED_DATABASE['wheat'];
    setRowSpacingCm(d.rowSpacingCm);
    setPlantSpacingCm(d.plantSpacingCm);
  };

  const result = calculateSeedRequirement({
    cropId,
    area: Math.max(0.1, area || 1),
    areaUnit,
    germinationPct,
    seedPurityPct,
    rowSpacingCm,
    plantSpacingCm,
  });

  const handleSaveOffline = () => {
    saveCalculationSnapshot({
      calculator: 'seed',
      title: `Seed Requirement: ${result.cropName} (${area} ${areaUnit})`,
      summary: `${result.totalSeedKg} kg seed required (${result.seedBags10kg} bags × 10 kg)`,
      details: [
        `Germination: ${germinationPct}% · Purity: ${seedPurityPct}%`,
        `Spacing: ${result.spacingRecommended} · Target Plants: ${result.estimatedPlantPopulation.toLocaleString()}`,
        ...result.treatmentAdvice.slice(0, 1),
      ],
    });
    addToast('Saved for Offline Use', 'Seed plan stored in your Offline Vault.', 'success');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        category="Seed Agronomy & Population Density · Offline Ready"
        title="Seed Quantity & Plant Spacing Calculator"
        subtitle="Compute certified seed weight, bag counts, target plant stand, and pre-sowing seed treatment protocols adjusted for germination and purity."
        icon={<Boxes className="w-5 h-5" />}
        actions={
          <>
            <button
              type="button"
              onClick={handleSaveOffline}
              className="agro-btn-primary text-xs px-3.5 py-2 flex items-center gap-1.5"
            >
              <BookmarkCheck className="w-4 h-4" />
              <span>Save for Offline</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('fertilizer-calc')}
              className="agro-btn-secondary text-xs px-3.5 py-2 flex items-center gap-1.5"
            >
              <span>Fertilizer Calculator</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Inputs */}
        <div className="agro-card p-5 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#E5EAE2]">
            <div className="w-8 h-8 rounded-lg bg-[#E6F0DF] text-[#123D2A] flex items-center justify-center">
              <Boxes className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#202820]">Seed &amp; Spacing Inputs</h2>
              <p className="text-xs text-[#778477]">Auto-saved locally for offline access</p>
            </div>
          </div>

          <div>
            <label htmlFor="seed-crop" className="block text-xs font-semibold text-[#202820] mb-1.5">
              Target Crop
            </label>
            <select
              id="seed-crop"
              value={cropId}
              onChange={(e) => handleCropChange(e.target.value)}
              className="agro-input w-full text-sm"
            >
              {Object.entries(SEED_DATABASE).map(([key, val]) => (
                <option key={key} value={key}>
                  {val.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="seed-area" className="block text-xs font-semibold text-[#202820] mb-1.5">
                Land Area
              </label>
              <input
                id="seed-area"
                type="number"
                min="0.1"
                step="0.1"
                value={area}
                onChange={(e) => setArea(parseFloat(e.target.value) || 0)}
                className="agro-input w-full text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="seed-unit" className="block text-xs font-semibold text-[#202820] mb-1.5">
                Area Unit
              </label>
              <select
                id="seed-unit"
                value={areaUnit}
                onChange={(e) => setAreaUnit(e.target.value as 'Acres' | 'Hectares' | 'Guntha')}
                className="agro-input w-full text-sm"
              >
                <option value="Acres">Acres (एकड़)</option>
                <option value="Hectares">Hectares (हेक्टेयर)</option>
                <option value="Guntha">Guntha (गुंठा)</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="seed-germination" className="text-xs font-semibold text-[#202820]">
                Certified Germination Rate
              </label>
              <span className="text-xs font-bold text-[#176B45] tabular-nums">{germinationPct}%</span>
            </div>
            <input
              id="seed-germination"
              type="range"
              min="50"
              max="100"
              value={germinationPct}
              onChange={(e) => setGerminationPct(parseInt(e.target.value, 10))}
              className="w-full accent-[#176B45] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="seed-purity" className="text-xs font-semibold text-[#202820]">
                Physical Seed Purity
              </label>
              <span className="text-xs font-bold text-[#176B45] tabular-nums">{seedPurityPct}%</span>
            </div>
            <input
              id="seed-purity"
              type="range"
              min="70"
              max="100"
              value={seedPurityPct}
              onChange={(e) => setSeedPurityPct(parseInt(e.target.value, 10))}
              className="w-full accent-[#176B45] cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="seed-row-spacing" className="block text-xs font-semibold text-[#202820] mb-1.5">
                Row Spacing (cm)
              </label>
              <input
                id="seed-row-spacing"
                type="number"
                min="5"
                max="200"
                value={rowSpacingCm}
                onChange={(e) => setRowSpacingCm(parseFloat(e.target.value) || 20)}
                className="agro-input w-full text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="seed-plant-spacing" className="block text-xs font-semibold text-[#202820] mb-1.5">
                Plant Spacing (cm)
              </label>
              <input
                id="seed-plant-spacing"
                type="number"
                min="2"
                max="100"
                value={plantSpacingCm}
                onChange={(e) => setPlantSpacingCm(parseFloat(e.target.value) || 10)}
                className="agro-input w-full text-sm tabular-nums"
              />
            </div>
          </div>
        </div>

        {/* Calculation Output Cards */}
        <div className="lg:col-span-2 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <StatCard
              label="Total Seed Requirement"
              value={`${result.totalSeedKg} kg`}
              sublabel={`Approx. ${result.seedBags10kg} bags (10 kg each) · Adjusted for ${germinationPct}% germination`}
              icon={<Boxes className="w-4 h-4" />}
              tone="forest"
            />
            <StatCard
              label="Estimated Plant Stand Population"
              value={result.estimatedPlantPopulation.toLocaleString()}
              sublabel={`Optimal Spacing: ${result.spacingRecommended}`}
              icon={<Sprout className="w-4 h-4" />}
              tone="green"
            />
          </div>

          {/* Seed Coating & Treatment Guidelines */}
          <div className="agro-card p-5">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#E5EAE2]">
              <div className="w-8 h-8 rounded-lg bg-[#E6F0DF] text-[#176B45] flex items-center justify-center">
                <Shield className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#202820]">
                  Seed Treatment &amp; Pre-Sowing Protocol (बीजोपचार विधि)
                </h3>
                <p className="text-xs text-[#778477]">
                  Recommended bio-treatment &amp; fungicide sequence for {result.cropName}
                </p>
              </div>
            </div>
            <ul className="space-y-2.5 mt-4 text-sm text-[#202820]">
              {result.treatmentAdvice.map((adv, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#176B45] shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{adv}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
