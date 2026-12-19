/**
 * Module 10: Soil Health Card & Testing Guide
 */

import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { calculateSoilHealthStatus } from '../../utils/agriCalculators';
import {
  getCachedCalculatorState,
  saveCachedCalculatorState,
  saveCalculationSnapshot,
} from '../../utils/offlineCache';
import { PageHeader } from '../ui/AgroUI';
import { FlaskConical, CheckCircle2, Shield, BookmarkCheck, ArrowRight } from 'lucide-react';

export const SoilHealthCardView: React.FC = () => {
  const { setActiveTab, addToast } = useApp();

  const cached = getCachedCalculatorState('soil-health', {
    ph: 7.1,
    ec: 0.55,
    oc: 0.68,
    nitrogen: 340,
    phosphorus: 32,
    potassium: 220,
  });

  const [ph, setPh] = useState<number>(cached.ph);
  const [ec, setEc] = useState<number>(cached.ec);
  const [oc, setOc] = useState<number>(cached.oc);
  const [nitrogen, setNitrogen] = useState<number>(cached.nitrogen);
  const [phosphorus, setPhosphorus] = useState<number>(cached.phosphorus);
  const [potassium, setPotassium] = useState<number>(cached.potassium);

  useEffect(() => {
    saveCachedCalculatorState('soil-health', {
      ph,
      ec,
      oc,
      nitrogen,
      phosphorus,
      potassium,
    });
  }, [ph, ec, oc, nitrogen, phosphorus, potassium]);

  const healthResult = calculateSoilHealthStatus({
    ph,
    electricalConductivity: ec,
    organicCarbonPct: oc,
    nitrogenKgHa: nitrogen,
    phosphorusKgHa: phosphorus,
    potassiumKgHa: potassium,
  });

  const handleSaveOffline = () => {
    saveCalculationSnapshot({
      calculator: 'soil-health',
      title: `Soil Health Report (pH ${ph} · Score ${healthResult.overallHealthScore}/100)`,
      summary: `${healthResult.phStatus} · Organic Carbon: ${healthResult.organicCarbonStatus}`,
      details: [
        `NPK (kg/ha): N ${nitrogen} · P ${phosphorus} · K ${potassium}`,
        `EC: ${ec} dS/m · Organic Carbon: ${oc}%`,
        ...healthResult.soilAmendments.slice(0, 2),
      ],
    });
    addToast('Saved for Offline Use', 'Soil Health analysis stored in your Offline Vault.', 'success');
  };

  const loadPreset = (type: 'optimal' | 'acidic' | 'alkaline') => {
    if (type === 'optimal') {
      setPh(7.0);
      setEc(0.45);
      setOc(0.8);
      setNitrogen(360);
      setPhosphorus(38);
      setPotassium(240);
    } else if (type === 'acidic') {
      setPh(5.2);
      setEc(0.5);
      setOc(0.4);
      setNitrogen(210);
      setPhosphorus(15);
      setPotassium(130);
    } else {
      setPh(8.7);
      setEc(1.85);
      setOc(0.42);
      setNitrogen(260);
      setPhosphorus(45);
      setPotassium(320);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        category="Government Soil Health Card Standard · Offline Ready"
        title="Soil Health Card & Lab Report Interpreter"
        subtitle="Enter soil lab readings (pH, EC, Organic Carbon, N-P-K) to get a composite fertility score and targeted soil rehabilitation plan."
        icon={<FlaskConical className="w-5 h-5" />}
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
              <span>Adjust NPK Dosage</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </>
        }
      />

      {/* Preset Selector Bar */}
      <div className="agro-card p-3.5 flex flex-wrap items-center gap-2 text-xs">
        <span className="text-[#778477] font-semibold mr-1">Sample Lab Presets:</span>
        <button
          type="button"
          onClick={() => loadPreset('optimal')}
          className="px-3 py-1.5 rounded-lg border border-[#E5EAE2] bg-[#F7F8EF] hover:border-[#176B45] hover:bg-[#E6F0DF] text-[#202820] font-medium transition-colors cursor-pointer"
        >
          Optimal Fertile Loam
        </button>
        <button
          type="button"
          onClick={() => loadPreset('acidic')}
          className="px-3 py-1.5 rounded-lg border border-[#E5EAE2] bg-[#F7F8EF] hover:border-[#176B45] hover:bg-[#E6F0DF] text-[#202820] font-medium transition-colors cursor-pointer"
        >
          Acidic Low-Carbon Soil (Lime Needed)
        </button>
        <button
          type="button"
          onClick={() => loadPreset('alkaline')}
          className="px-3 py-1.5 rounded-lg border border-[#E5EAE2] bg-[#F7F8EF] hover:border-[#176B45] hover:bg-[#E6F0DF] text-[#202820] font-medium transition-colors cursor-pointer"
        >
          Saline Alkaline Soil (Gypsum Needed)
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Lab Inputs */}
        <div className="agro-card p-5 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#E5EAE2]">
            <div className="w-8 h-8 rounded-lg bg-[#E6F0DF] text-[#123D2A] flex items-center justify-center">
              <FlaskConical className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#202820]">Lab Test Measurements</h2>
              <p className="text-xs text-[#778477]">Slide to match your Soil Health Card</p>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="soil-ph" className="text-xs font-semibold text-[#202820]">
                Soil Reaction pH
              </label>
              <span className="text-xs font-bold text-[#176B45] tabular-nums">{ph}</span>
            </div>
            <input
              id="soil-ph"
              type="range"
              min="4.5"
              max="9.5"
              step="0.1"
              value={ph}
              onChange={(e) => setPh(parseFloat(e.target.value))}
              className="w-full accent-[#176B45] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="soil-ec" className="text-xs font-semibold text-[#202820]">
                Electrical Conductivity (EC dS/m)
              </label>
              <span className="text-xs font-bold text-[#176B45] tabular-nums">{ec}</span>
            </div>
            <input
              id="soil-ec"
              type="range"
              min="0.1"
              max="3.0"
              step="0.05"
              value={ec}
              onChange={(e) => setEc(parseFloat(e.target.value))}
              className="w-full accent-[#176B45] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="soil-oc" className="text-xs font-semibold text-[#202820]">
                Organic Carbon (OC %)
              </label>
              <span className="text-xs font-bold text-[#176B45] tabular-nums">{oc}%</span>
            </div>
            <input
              id="soil-oc"
              type="range"
              min="0.1"
              max="1.5"
              step="0.05"
              value={oc}
              onChange={(e) => setOc(parseFloat(e.target.value))}
              className="w-full accent-[#176B45] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="soil-n" className="text-xs font-semibold text-[#202820]">
                Available Nitrogen (N kg/ha)
              </label>
              <span className="text-xs font-bold text-[#176B45] tabular-nums">{nitrogen}</span>
            </div>
            <input
              id="soil-n"
              type="range"
              min="100"
              max="650"
              step="10"
              value={nitrogen}
              onChange={(e) => setNitrogen(parseInt(e.target.value, 10))}
              className="w-full accent-[#176B45] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="soil-p" className="text-xs font-semibold text-[#202820]">
                Available Phosphorus (P kg/ha)
              </label>
              <span className="text-xs font-bold text-[#176B45] tabular-nums">{phosphorus}</span>
            </div>
            <input
              id="soil-p"
              type="range"
              min="5"
              max="80"
              step="1"
              value={phosphorus}
              onChange={(e) => setPhosphorus(parseInt(e.target.value, 10))}
              className="w-full accent-[#176B45] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="soil-k" className="text-xs font-semibold text-[#202820]">
                Available Potassium (K kg/ha)
              </label>
              <span className="text-xs font-bold text-[#176B45] tabular-nums">{potassium}</span>
            </div>
            <input
              id="soil-k"
              type="range"
              min="50"
              max="450"
              step="10"
              value={potassium}
              onChange={(e) => setPotassium(parseInt(e.target.value, 10))}
              className="w-full accent-[#176B45] cursor-pointer"
            />
          </div>
        </div>

        {/* Results & Amendments */}
        <div className="lg:col-span-2 space-y-5">
          {/* Health Index Score Card */}
          <div className="agro-card p-5 sm:p-6 bg-gradient-to-br from-[#123D2A] to-[#176B45] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-none">
            <div>
              <span className="text-[11px] font-semibold text-[#B5D957] uppercase tracking-[0.12em] block">
                Overall Soil Health Index
              </span>
              <div className="flex flex-wrap items-baseline gap-3 mt-1.5">
                <span className="text-3xl sm:text-4xl font-extrabold tabular-nums">
                  {healthResult.overallHealthScore} / 100
                </span>
                <span className="text-xs text-[#E6F0DF]">
                  Reaction: <strong className="text-white">{healthResult.phStatus}</strong>
                </span>
              </div>
              <p className="text-xs text-[#E6F0DF]/90 mt-1.5 leading-relaxed">
                Organic Carbon status:{' '}
                <strong className="text-white">{healthResult.organicCarbonStatus}</strong>
              </p>
            </div>
            <div className="w-20 h-20 rounded-2xl bg-white/12 border border-white/20 flex flex-col items-center justify-center shrink-0">
              <span className="text-2xl font-extrabold tabular-nums text-[#B5D957]">
                {healthResult.overallHealthScore}%
              </span>
              <span className="text-[10px] uppercase tracking-wider text-[#E6F0DF]">Index</span>
            </div>
          </div>

          {/* Nutrients Status Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
            {healthResult.nutrients.map((n, i) => (
              <div key={i} className="agro-card p-4">
                <div className="text-xs font-semibold text-[#778477] truncate">{n.nutrient}</div>
                <div className="text-lg font-bold text-[#202820] tabular-nums mt-1">
                  {n.value}{' '}
                  <span className="text-xs font-normal text-[#778477]">{n.unit}</span>
                </div>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#E5EAE2] text-[11px]">
                  <span className={`font-semibold ${n.color}`}>{n.status}</span>
                  <span className="text-[#778477] tabular-nums">Opt: {n.idealRange}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Recommended Soil Amendments */}
          <div className="agro-card p-5 space-y-3">
            <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#E5EAE2]">
              <div className="w-8 h-8 rounded-lg bg-[#E6F0DF] text-[#176B45] flex items-center justify-center">
                <Shield className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-[#202820]">
                Targeted Soil Amendments &amp; Rehabilitation Plan
              </h3>
            </div>
            <ul className="space-y-2 text-sm text-[#202820]">
              {healthResult.soilAmendments.map((am, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#176B45] shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{am}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
