/**
 * AgroDost 2.0 — Fertilizer & NPK Dosage Stoichiometric Calculator
 * Offline-ready Urea, DAP, MOP bag calculation with split application timetable.
 */

import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { calculateFertilizerDosage, CROP_NUTRIENT_DATABASE } from '../../utils/agriCalculators';
import { FertilizerInput, SoilType } from '../../types';
import {
  getCachedCalculatorState,
  saveCachedCalculatorState,
  saveCalculationSnapshot,
} from '../../utils/offlineCache';
import { Calculator, Calendar, CheckCircle2, Info, Beaker, BookmarkCheck, ArrowRight } from 'lucide-react';
import { PageHeader } from '../ui/AgroUI';

export const FertilizerCalcView: React.FC = () => {
  const { setActiveTab, addToast } = useApp();

  const cached = getCachedCalculatorState('fertilizer', {
    cropId: 'wheat',
    area: 2.5,
    areaUnit: 'Acres' as 'Acres' | 'Hectares' | 'Guntha',
    soilType: 'Alluvial' as SoilType,
    applicationMethod: 'Basal & Split' as FertilizerInput['applicationMethod'],
  });

  const [cropId, setCropId] = useState<string>(cached.cropId);
  const [area, setArea] = useState<number>(cached.area);
  const [areaUnit, setAreaUnit] = useState<'Acres' | 'Hectares' | 'Guntha'>(cached.areaUnit);
  const [soilType, setSoilType] = useState<SoilType>(cached.soilType);
  const [applicationMethod, setApplicationMethod] = useState<FertilizerInput['applicationMethod']>(
    cached.applicationMethod
  );

  useEffect(() => {
    saveCachedCalculatorState('fertilizer', { cropId, area, areaUnit, soilType, applicationMethod });
  }, [cropId, area, areaUnit, soilType, applicationMethod]);

  const result = calculateFertilizerDosage({
    cropId,
    area: Math.max(0.1, area || 1),
    areaUnit,
    soilType,
    applicationMethod,
  });

  const handleSaveOffline = () => {
    saveCalculationSnapshot({
      calculator: 'fertilizer',
      title: `Fertilizer Plan: ${result.cropName} (${area} ${areaUnit})`,
      summary: `Urea ${result.commercialFertilizersBags.ureaBags} bags · DAP ${result.commercialFertilizersBags.dapBags} bags · MOP ${result.commercialFertilizersBags.mopBags} bags`,
      details: [
        `Total NPK: N ${result.nutrientRequirementKg.n} kg · P ${result.nutrientRequirementKg.p} kg · K ${result.nutrientRequirementKg.k} kg`,
        `Area: ${result.areaAcres} Acres · Soil: ${soilType} · Method: ${applicationMethod}`,
        ...result.micronutrientAdvice.slice(0, 1),
      ],
    });
    addToast('Saved for Offline Use', 'Fertilizer plan stored in your Offline Vault.', 'success');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        category="Nutrient Stoichiometry · Offline Ready"
        title="Fertilizer & NPK Dosage Calculator"
        subtitle="Compute exact 50 kg commercial bags of Urea, DAP, and MOP along with a crop-stage split application schedule."
        icon={<Calculator className="w-5 h-5" />}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={handleSaveOffline} className="agro-btn-primary text-xs">
              <BookmarkCheck className="w-4 h-4 text-[#B5D957]" />
              <span>Save Offline</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('seed-calc')}
              className="agro-btn-secondary text-xs"
            >
              <span>Seed Calculator</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-[#778477] font-semibold">Quick Presets:</span>
        {([
          { cId: 'wheat', a: 2.5, u: 'Acres' as const, label: '2.5 Acres Wheat' },
          { cId: 'cotton', a: 3, u: 'Acres' as const, label: '3 Acres Bt Cotton' },
          { cId: 'sugarcane', a: 1, u: 'Hectares' as const, label: '1 Hectare Sugarcane' },
          { cId: 'tomato', a: 20, u: 'Guntha' as const, label: '20 Guntha Tomato' },
        ]).map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setCropId(p.cId);
              setArea(p.a);
              setAreaUnit(p.u);
            }}
            className="px-3 py-1.5 rounded-xl bg-white border border-[#E5EAE2] hover:border-[#176B45] text-[#202820] font-medium cursor-pointer"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="agro-card p-5 space-y-4 h-fit">
          <div className="flex items-center gap-2 pb-2 border-b border-[#E5EAE2]">
            <Calculator className="w-4 h-4 text-[#176B45]" />
            <h2 className="text-sm font-bold text-[#202820]">Crop & Land Parameters</h2>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#516051] mb-1">Target Crop</label>
            <select value={cropId} onChange={(e) => setCropId(e.target.value)} className="agro-input">
              {Object.entries(CROP_NUTRIENT_DATABASE).map(([key, val]) => (
                <option key={key} value={key}>
                  {val.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#516051] mb-1">Area</label>
              <input
                type="number"
                min="0.1"
                step="0.1"
                value={area}
                onChange={(e) => setArea(parseFloat(e.target.value) || 0)}
                className="agro-input tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#516051] mb-1">Unit</label>
              <select
                value={areaUnit}
                onChange={(e) => setAreaUnit(e.target.value as any)}
                className="agro-input"
              >
                <option value="Acres">Acres (एकड़)</option>
                <option value="Hectares">Hectares (हेक्टेयर)</option>
                <option value="Guntha">Guntha (गुंठा)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#516051] mb-1">Soil Type</label>
            <select
              value={soilType}
              onChange={(e) => setSoilType(e.target.value as SoilType)}
              className="agro-input"
            >
              <option value="Alluvial">Alluvial</option>
              <option value="Black (Regur)">Black / Regur</option>
              <option value="Clayey Loam">Clayey Loam</option>
              <option value="Sandy Loam">Sandy Loam</option>
              <option value="Red & Yellow">Red & Yellow</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#516051] mb-1">Application Method</label>
            <select
              value={applicationMethod}
              onChange={(e) => setApplicationMethod(e.target.value as any)}
              className="agro-input"
            >
              <option value="Basal & Split">Basal + Split Doses</option>
              <option value="Fertigation (Drip)">Fertigation via Drip</option>
              <option value="Foliar">Foliar Supplementation</option>
            </select>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F7F8EF] border border-[#E5EAE2] text-xs text-[#516051] leading-relaxed">
            <p className="font-bold text-[#123D2A] flex items-center gap-1.5 mb-1">
              <Info className="w-3.5 h-3.5 text-[#176B45]" /> Stoichiometric Rule
            </p>
            DAP supplies 18% N + 46% P. Phosphorus is balanced first via DAP, and residual Nitrogen is fulfilled via Urea (46% N).
          </div>
        </div>

        <div className="lg:col-span-2 space-y-5">
          <div className="agro-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5EAE2]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#778477]">
                  Commercial Fertilizers (50 kg Bags)
                </p>
                <p className="text-sm font-bold text-[#202820]">
                  {result.cropName} · {result.areaAcres} Acres
                </p>
              </div>
              <div className="text-right">
                <span className="text-[11px] text-[#778477] block">Elemental N–P–K (kg)</span>
                <span className="text-xs font-bold tabular-nums text-[#123D2A]">
                  {result.nutrientRequirementKg.n} N · {result.nutrientRequirementKg.p} P · {result.nutrientRequirementKg.k} K
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-4">
              <div className="p-4 rounded-2xl bg-[#E6F0DF]/70 border border-[#C7D8C2]">
                <p className="text-xs font-semibold text-[#123D2A]">Urea (46% N)</p>
                <p className="text-2xl font-extrabold tabular-nums text-[#123D2A] mt-1">
                  {result.commercialFertilizersBags.ureaBags}{' '}
                  <span className="text-xs font-normal text-[#516051]">bags</span>
                </p>
                <p className="text-[11px] text-[#516051] tabular-nums mt-1">
                  ~{(result.commercialFertilizersBags.ureaBags * 50).toFixed(0)} kg total
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#E3F4FB]/70 border border-[#C2E3F2]">
                <p className="text-xs font-semibold text-[#0E5E7C]">DAP (18:46:0)</p>
                <p className="text-2xl font-extrabold tabular-nums text-[#0E5E7C] mt-1">
                  {result.commercialFertilizersBags.dapBags}{' '}
                  <span className="text-xs font-normal text-[#516051]">bags</span>
                </p>
                <p className="text-[11px] text-[#516051] tabular-nums mt-1">
                  ~{(result.commercialFertilizersBags.dapBags * 50).toFixed(0)} kg total
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#FFF5D9]/75 border border-[#F3D895]">
                <p className="text-xs font-semibold text-[#8F5900]">MOP (60% K₂O)</p>
                <p className="text-2xl font-extrabold tabular-nums text-[#8F5900] mt-1">
                  {result.commercialFertilizersBags.mopBags}{' '}
                  <span className="text-xs font-normal text-[#516051]">bags</span>
                </p>
                <p className="text-[11px] text-[#516051] tabular-nums mt-1">
                  ~{(result.commercialFertilizersBags.mopBags * 50).toFixed(0)} kg total
                </p>
              </div>
            </div>
          </div>

          <div className="agro-card p-5">
            <div className="flex items-center gap-2 pb-3 border-b border-[#E5EAE2]">
              <Calendar className="w-4 h-4 text-[#176B45]" />
              <h3 className="text-sm font-bold text-[#202820]">Split Application Timetable</h3>
            </div>
            <div className="overflow-x-auto mt-3">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5EAE2] text-[#778477]">
                    <th className="pb-2 font-semibold">Growth Stage</th>
                    <th className="pb-2 font-semibold">Urea</th>
                    <th className="pb-2 font-semibold">DAP</th>
                    <th className="pb-2 font-semibold">MOP</th>
                    <th className="pb-2 font-semibold">Instructions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EAE2]">
                  {result.applicationSchedule.map((s, idx) => (
                    <tr key={idx} className="hover:bg-[#F7F8EF]/60">
                      <td className="py-2.5 pr-3">
                        <div className="font-semibold text-[#202820]">{s.stage}</div>
                        <div className="text-[11px] text-[#778477]">{s.timing}</div>
                      </td>
                      <td className="py-2.5 pr-3 tabular-nums font-bold text-[#176B45]">{s.ureaKg} kg</td>
                      <td className="py-2.5 pr-3 tabular-nums font-bold text-[#0E5E7C]">{s.dapKg} kg</td>
                      <td className="py-2.5 pr-3 tabular-nums font-bold text-[#8F5900]">{s.mopKg} kg</td>
                      <td className="py-2.5 text-[#516051] leading-snug">{s.instructions}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="agro-card p-4 bg-[#F7F8EF]/80">
            <p className="text-xs font-bold text-[#123D2A] flex items-center gap-1.5 mb-2">
              <Beaker className="w-4 h-4 text-[#176B45]" />
              <span>Micronutrient & Soil Conditioning Advice</span>
            </p>
            <ul className="space-y-1.5 text-xs text-[#516051]">
              {result.micronutrientAdvice.map((adv, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#176B45] shrink-0 mt-0.5" />
                  <span>{adv}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
