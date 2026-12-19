/**
 * Module 7: Irrigation Water Requirement & Pumping Schedule Estimator
 */

import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { calculateIrrigationRequirement } from '../../utils/agriCalculators';
import { IrrigationInput, SoilType } from '../../types';
import {
  getCachedCalculatorState,
  saveCachedCalculatorState,
  saveCalculationSnapshot,
} from '../../utils/offlineCache';
import { PageHeader, StatCard } from '../ui/AgroUI';
import { Droplets, Clock, Award, Info, BookmarkCheck, ArrowRight } from 'lucide-react';

export const IrrigationCalcView: React.FC = () => {
  const { setActiveTab, addToast } = useApp();

  const cached = getCachedCalculatorState('irrigation', {
    cropId: 'wheat',
    area: 2.5,
    soilType: 'Alluvial' as SoilType,
    growthStage: 'Flowering / Pod Development' as IrrigationInput['growthStage'],
    irrigationMethod: 'Drip Irrigation' as IrrigationInput['irrigationMethod'],
    pumpMotorHp: 5,
  });

  const [cropId, setCropId] = useState<string>(cached.cropId);
  const [area, setArea] = useState<number>(cached.area);
  const [soilType] = useState<SoilType>(cached.soilType);
  const [growthStage, setGrowthStage] = useState<IrrigationInput['growthStage']>(cached.growthStage);
  const [irrigationMethod, setIrrigationMethod] = useState<IrrigationInput['irrigationMethod']>(cached.irrigationMethod);
  const [pumpMotorHp, setPumpMotorHp] = useState<number>(cached.pumpMotorHp);

  useEffect(() => {
    saveCachedCalculatorState('irrigation', {
      cropId,
      area,
      soilType,
      growthStage,
      irrigationMethod,
      pumpMotorHp,
    });
  }, [cropId, area, soilType, growthStage, irrigationMethod, pumpMotorHp]);

  const result = calculateIrrigationRequirement({
    cropId,
    area: Math.max(0.1, area || 1),
    soilType,
    growthStage,
    irrigationMethod,
    pumpMotorHp,
  });

  const handleSaveOffline = () => {
    saveCalculationSnapshot({
      calculator: 'irrigation',
      title: `Irrigation Plan: ${cropId.toUpperCase()} (${area} Acres)`,
      summary: `${result.waterRequiredLitersPerDay.toLocaleString()} L/day · Pump: ${result.recommendedPumpHours} hrs (${irrigationMethod})`,
      details: [
        `Schedule: Every ${result.scheduleFrequencyDays} days · Stage: ${growthStage}`,
        `Pump Motor: ${pumpMotorHp} HP · Efficiency: ${result.efficiencyPct}% · Saved vs Flood: ${result.waterSavedVsFloodLiters.toLocaleString()} L`,
      ],
    });
    addToast('Saved for Offline Use', 'Irrigation schedule stored in your Offline Vault.', 'success');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        category="FAO-56 Evapotranspiration Model · Offline Ready"
        title="Irrigation Water Requirement & Pump Schedule"
        subtitle="Estimate daily crop water depth, motor pumping duration, and groundwater savings across drip, sprinkler, and surface systems."
        icon={<Droplets className="w-5 h-5" />}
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
              onClick={() => setActiveTab('weather-advisory')}
              className="agro-btn-secondary text-xs px-3.5 py-2 flex items-center gap-1.5"
            >
              <span>Check Rain Forecast</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Controls */}
        <div className="agro-card p-5 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#E5EAE2]">
            <div className="w-8 h-8 rounded-lg bg-[#E3F4FB] text-[#106687] flex items-center justify-center">
              <Droplets className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#202820]">Hydraulic &amp; Crop Inputs</h2>
              <p className="text-xs text-[#778477]">Adjust stage &amp; motor capacity</p>
            </div>
          </div>

          <div>
            <label htmlFor="irr-crop" className="block text-xs font-semibold text-[#202820] mb-1.5">
              Crop
            </label>
            <select
              id="irr-crop"
              value={cropId}
              onChange={(e) => setCropId(e.target.value)}
              className="agro-input w-full text-sm"
            >
              <option value="wheat">Wheat (गेहूं)</option>
              <option value="paddy">Paddy / Rice (धान)</option>
              <option value="cotton">Bt Cotton (कपास)</option>
              <option value="sugarcane">Sugarcane (गन्ना)</option>
              <option value="tomato">Tomato (टमाटर)</option>
              <option value="maize">Maize (मक्का)</option>
              <option value="soybean">Soybean (सोयाबीन)</option>
            </select>
          </div>

          <div>
            <label htmlFor="irr-area" className="block text-xs font-semibold text-[#202820] mb-1.5">
              Land Area (Acres)
            </label>
            <input
              id="irr-area"
              type="number"
              min="0.1"
              step="0.1"
              value={area}
              onChange={(e) => setArea(parseFloat(e.target.value) || 0)}
              className="agro-input w-full text-sm tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="irr-stage" className="block text-xs font-semibold text-[#202820] mb-1.5">
              Growth Phenology Stage
            </label>
            <select
              id="irr-stage"
              value={growthStage}
              onChange={(e) => setGrowthStage(e.target.value as IrrigationInput['growthStage'])}
              className="agro-input w-full text-sm"
            >
              <option value="Initial / Germination">Initial / Germination (Kc ~ 0.45)</option>
              <option value="Vegetative">Vegetative Expansion (Kc ~ 0.85)</option>
              <option value="Flowering / Pod Development">Flowering / Peak Pod Set (Kc ~ 1.15)</option>
              <option value="Maturity / Ripening">Maturity / Ripening (Kc ~ 0.60)</option>
            </select>
          </div>

          <div>
            <label htmlFor="irr-method" className="block text-xs font-semibold text-[#202820] mb-1.5">
              Irrigation Method
            </label>
            <select
              id="irr-method"
              value={irrigationMethod}
              onChange={(e) => setIrrigationMethod(e.target.value as IrrigationInput['irrigationMethod'])}
              className="agro-input w-full text-sm"
            >
              <option value="Drip Irrigation">Drip Irrigation (90% Efficiency)</option>
              <option value="Sprinkler System">Sprinkler System (75% Efficiency)</option>
              <option value="Surface / Furrow / Flood">Surface / Flood (45% Efficiency)</option>
            </select>
          </div>

          <div>
            <label htmlFor="irr-motor" className="block text-xs font-semibold text-[#202820] mb-1.5">
              Pump Motor Power (<span className="tabular-nums text-[#176B45]">{pumpMotorHp} HP</span>)
            </label>
            <select
              id="irr-motor"
              value={pumpMotorHp}
              onChange={(e) => setPumpMotorHp(parseFloat(e.target.value))}
              className="agro-input w-full text-sm"
            >
              <option value="3">3 HP Motor (~27,000 L/hr)</option>
              <option value="5">5 HP Motor (~45,000 L/hr)</option>
              <option value="7.5">7.5 HP Motor (~67,500 L/hr)</option>
              <option value="10">10 HP Motor (~90,000 L/hr)</option>
            </select>
          </div>
        </div>

        {/* Calculation Results */}
        <div className="lg:col-span-2 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <StatCard
              label="Daily Water Volume Needed"
              value={`${result.waterRequiredLitersPerDay.toLocaleString()} L/day`}
              sublabel={`Gross Depth: ${result.waterRequiredMm} mm/day · ${result.efficiencyPct}% application efficiency`}
              icon={<Droplets className="w-4 h-4" />}
              tone="sky"
            />
            <StatCard
              label="Recommended Daily Pumping Hours"
              value={`${result.recommendedPumpHours} hrs/day`}
              sublabel={`Schedule Frequency: Every ${result.scheduleFrequencyDays} days`}
              icon={<Clock className="w-4 h-4" />}
              tone="forest"
            />
          </div>

          {/* Water Savings Metric */}
          <div className="agro-card p-5 bg-[#E6F0DF]/70 border-[#CFE2C2]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#123D2A] text-[#B5D957] flex items-center justify-center shrink-0">
                <Award className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-[#123D2A]">Water Conservation Impact</h3>
            </div>
            <p className="text-sm text-[#202820] mt-2.5 leading-relaxed">
              Using <strong className="font-semibold">{irrigationMethod}</strong> instead of conventional flood irrigation conserves approximately{' '}
              <strong className="tabular-nums text-[#176B45] font-bold">
                {result.waterSavedVsFloodLiters.toLocaleString()} liters of groundwater daily
              </strong>
              , reducing pumping electricity costs and helping prevent soil salinization.
            </p>
          </div>

          {/* Soil Moisture Tip */}
          <div className="agro-card p-5">
            <div className="text-sm font-bold text-[#202820] flex items-center gap-2 mb-2">
              <Info className="w-4 h-4 text-[#176B45]" />
              <span>Agronomic Soil Moisture Guidance</span>
            </div>
            <p className="text-sm text-[#516051] leading-relaxed">{result.soilMoistureTip}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
