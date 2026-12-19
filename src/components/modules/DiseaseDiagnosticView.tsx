/**
 * AgroDost 2.0 — Plant Disease Diagnostic & Crop Health Guide
 * Offline symptom-based crop pathology directory with organic & chemical guidance
 * and direct link to the real multimodal AI Leaf Scanner.
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PLANT_DISEASES_DATA } from '../../data/agriData';
import { Stethoscope, ShieldAlert, Check, Leaf, Camera, ArrowRight } from 'lucide-react';
import { EmptyState, PageHeader, SearchToolbar, StatusBadge } from '../ui/AgroUI';

export const DiseaseDiagnosticView: React.FC = () => {
  const { setActiveTab } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCrop, setSelectedCrop] = useState<string>('all');
  const [selectedPart, setSelectedPart] = useState<string>('all');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');

  const cropsList = Array.from(new Set(PLANT_DISEASES_DATA.map((d) => d.cropName)));

  const filteredDiseases = PLANT_DISEASES_DATA.filter((d) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      d.name.toLowerCase().includes(q) ||
      d.cropName.toLowerCase().includes(q) ||
      d.symptoms.some((s) => s.toLowerCase().includes(q));
    const matchesCrop = selectedCrop === 'all' || d.cropName === selectedCrop;
    const matchesPart = selectedPart === 'all' || d.affectedParts.includes(selectedPart as any);
    const matchesSeverity = selectedSeverity === 'all' || d.severity === selectedSeverity;
    return matchesSearch && matchesCrop && matchesPart && matchesSeverity;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        category="Plant Pathology & IPM · Offline Ready"
        title="Plant Disease Diagnostic Guide"
        subtitle="Match visible field symptoms by crop, affected plant part, and severity to compare organic bio-controls and standard treatments."
        icon={<Stethoscope className="w-5 h-5" />}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('leaf-scanner')}
              className="agro-btn-primary text-xs"
            >
              <Camera className="w-4 h-4 text-[#B5D957]" />
              <span>Scan Leaf Photo</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('organic-formulas')}
              className="agro-btn-secondary text-xs"
            >
              <span>Organic Recipes</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        }
      />

      {/* Filter & Search Toolbar */}
      <SearchToolbar
        value={searchQuery}
        onChange={setSearchQuery}
        placeholder="Search symptoms (yellow powder, concentric rings, curling, boll damage)..."
      >
        <select
          value={selectedCrop}
          onChange={(e) => setSelectedCrop(e.target.value)}
          className="agro-input py-2 text-xs w-auto"
        >
          <option value="all">All Crops ({cropsList.length})</option>
          {cropsList.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={selectedPart}
          onChange={(e) => setSelectedPart(e.target.value)}
          className="agro-input py-2 text-xs w-auto"
        >
          <option value="all">All Parts</option>
          <option value="Leaves">Leaves</option>
          <option value="Stem">Stem / Stalk</option>
          <option value="Fruit/Pods">Fruit / Pods / Bolls</option>
          <option value="Flowers">Flowers</option>
        </select>

        <select
          value={selectedSeverity}
          onChange={(e) => setSelectedSeverity(e.target.value)}
          className="agro-input py-2 text-xs w-auto"
        >
          <option value="all">All Severities</option>
          <option value="Severe">Severe</option>
          <option value="Moderate">Moderate</option>
          <option value="Low">Low</option>
        </select>
      </SearchToolbar>

      {/* Disease Cards */}
      {filteredDiseases.length === 0 ? (
        <EmptyState
          icon={<Stethoscope className="w-6 h-6" />}
          title="No matching crop conditions found"
          description="Reset your filters or upload a leaf photograph in AI Leaf Scanner for visual screening."
          action={
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCrop('all');
                setSelectedPart('all');
                setSelectedSeverity('all');
              }}
              className="agro-btn-secondary text-xs"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredDiseases.map((disease) => (
            <div key={disease.id} className="agro-card p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#E5EAE2]">
                  <div>
                    <p className="text-xs font-semibold text-[#176B45]">
                      {disease.cropName} · {disease.type}
                    </p>
                    <h3 className="text-base font-bold text-[#202820] mt-0.5">{disease.name}</h3>
                  </div>
                  <StatusBadge
                    variant={
                      disease.severity === 'Severe'
                        ? 'danger'
                        : disease.severity === 'Moderate'
                        ? 'warning'
                        : 'success'
                    }
                  >
                    {disease.severity}
                  </StatusBadge>
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#778477] mb-1.5">
                    Field Symptoms
                  </p>
                  <ul className="space-y-1 text-xs text-[#202820]">
                    {disease.symptoms.map((s, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-[#F28C38] font-bold">•</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="text-xs text-[#516051] bg-[#F7F8EF] p-3 rounded-xl border border-[#E5EAE2]">
                  <strong>Favorable Weather:</strong> {disease.favorableConditions}
                </div>
              </div>

              <div className="pt-3 border-t border-[#E5EAE2] space-y-3">
                <div>
                  <p className="text-[11px] font-bold text-[#176B45] flex items-center gap-1.5 mb-1">
                    <Leaf className="w-3.5 h-3.5" />
                    <span>Organic & Bio-Control Options</span>
                  </p>
                  <ul className="text-xs text-[#202820] space-y-1">
                    {disease.organicTreatment.map((ot, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <Check className="w-3.5 h-3.5 text-[#176B45] shrink-0 mt-0.5" />
                        <span>{ot}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-[11px] font-bold text-[#B42318] flex items-center gap-1.5 mb-1">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>Standard Chemical Reference (Verify Label / KVK)</span>
                  </p>
                  <ul className="text-xs text-[#202820] space-y-1">
                    {disease.chemicalControl.map((cc, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-[#B42318] font-bold">•</span>
                        <span>{cc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
