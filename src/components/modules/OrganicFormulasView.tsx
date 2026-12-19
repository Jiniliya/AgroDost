/**
 * AgroDost 2.0 — Organic Farming & Bio-Formulation Hub
 * Preserves all traditional organic preparation protocols AND the verified
 * Scientific References & Research Sources section immediately below.
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ORGANIC_RECIPES_DATA } from '../../data/agriData';
import { OrganicRecipe } from '../../types';
import { Leaf, Clock, ShieldCheck, Droplets, Sparkles, Stethoscope } from 'lucide-react';
import { VISUAL_ASSETS } from '../../data/visualAssets';
import { PageHeader, StatusBadge } from '../ui/AgroUI';
import { OrganicResearchSection } from './OrganicResearchSection';

export const OrganicFormulasView: React.FC = () => {
  const { setActiveTab } = useApp();
  const [selectedRecipe, setSelectedRecipe] = useState<OrganicRecipe>(ORGANIC_RECIPES_DATA[0]);

  return (
    <div className="space-y-6">
      <PageHeader
        category="Natural Farming & Bio-Enhancers"
        title="Organic Farming & Bio-Formulation Hub"
        subtitle="Traditional on-farm bio-fertilizers, seed treatments, and natural pest deterrents paired with verified ICAR & university research references."
        icon={<Leaf className="w-5 h-5" />}
        image={VISUAL_ASSETS.organicSoil}
        imageAlt="Rich fertile organic compost soil with fresh green seedlings"
        actions={
          <button
            type="button"
            onClick={() => setActiveTab('disease-diagnostic')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs font-semibold backdrop-blur-xs cursor-pointer"
          >
            <Stethoscope className="w-4 h-4 text-[#B5D957]" />
            <span>Check Crop Diseases</span>
          </button>
        }
      />

      {/* Recipe Selector Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {ORGANIC_RECIPES_DATA.map((recipe) => {
          const isSelected = selectedRecipe.id === recipe.id;
          return (
            <button
              key={recipe.id}
              type="button"
              onClick={() => setSelectedRecipe(recipe)}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#123D2A] text-white border-[#123D2A] shadow-sm'
                  : 'bg-white text-[#202820] border-[#E5EAE2] hover:border-[#176B45]'
              }`}
            >
              <div
                className={`text-[10px] font-semibold uppercase tracking-wider ${
                  isSelected ? 'text-[#B5D957]' : 'text-[#778477]'
                }`}
              >
                {recipe.type}
              </div>
              <div className="text-xs sm:text-sm font-bold mt-1 leading-snug">{recipe.name}</div>
            </button>
          );
        })}
      </div>

      {/* Selected Formulation Protocol */}
      <div className="agro-card p-5 sm:p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E5EAE2]">
          <div>
            <p className="text-xs font-semibold text-[#176B45] flex items-center gap-1.5">
              <Leaf className="w-4 h-4" />
              <span>Natural Bio-Preparation Protocol</span>
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#202820] mt-1">
              {selectedRecipe.name}
            </h2>
            <p className="text-xs sm:text-sm text-[#516051] mt-1 leading-relaxed max-w-2xl">
              <strong>Agronomic Target:</strong> {selectedRecipe.targetPestsOrNutrients}
            </p>
          </div>
          <div className="flex flex-row md:flex-col items-center md:items-end gap-2 shrink-0">
            <StatusBadge variant="success">
              <Clock className="w-3.5 h-3.5" />
              <span>Fermentation: {selectedRecipe.preparationTimeDays} Days</span>
            </StatusBadge>
            <span className="text-xs text-[#778477]">{selectedRecipe.shelfLife}</span>
          </div>
        </div>

        {/* Ingredients */}
        <div>
          <h3 className="text-sm font-bold text-[#202820] mb-3 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#176B45]" />
            Required Natural Ingredients (घटक सामग्री)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {selectedRecipe.ingredients.map((ing, i) => (
              <div
                key={i}
                className="p-3.5 bg-[#F7F8EF] rounded-xl border border-[#E5EAE2] flex items-center justify-between gap-2"
              >
                <span className="text-xs text-[#202820] font-medium">{ing.item}</span>
                <span className="text-xs font-bold tabular-nums text-[#123D2A] bg-white px-2.5 py-1 rounded-lg border border-[#E5EAE2] shrink-0">
                  {ing.quantity}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Step-by-Step Preparation */}
        <div>
          <h3 className="text-sm font-bold text-[#202820] mb-3">
            Step-by-Step Fermentation Process (बनाने की विधि)
          </h3>
          <ol className="space-y-2.5 text-xs sm:text-sm text-[#202820]">
            {selectedRecipe.stepByStepPreparation.map((step, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 p-3 rounded-xl bg-[#F7F8EF]/75 border border-[#E5EAE2]"
              >
                <span className="w-6 h-6 rounded-lg bg-[#123D2A] text-[#B5D957] font-bold text-xs flex items-center justify-center shrink-0 tabular-nums">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Dosage & Precautions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#E5EAE2]">
          <div className="p-4 rounded-2xl bg-[#E6F0DF]/65 border border-[#C7D8C2]">
            <div className="text-xs font-bold text-[#123D2A] flex items-center gap-1.5 mb-1.5">
              <Droplets className="w-4 h-4 text-[#176B45]" />
              Application Dosage & Method
            </div>
            <p className="text-xs sm:text-sm text-[#202820] leading-relaxed">
              {selectedRecipe.applicationDosageAndMethod}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#FFF5D9]/65 border border-[#F3D895]">
            <div className="text-xs font-bold text-[#6B4400] flex items-center gap-1.5 mb-1.5">
              <ShieldCheck className="w-4 h-4 text-[#8F5900]" />
              Safety & Handling Precautions
            </div>
            <ul className="space-y-1 text-xs sm:text-sm text-[#5A3D00]">
              {selectedRecipe.precautions.map((prec, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="font-bold">•</span>
                  <span>{prec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Verified Scientific References & Research Sources (Preserved Intact) */}
      <OrganicResearchSection />
    </div>
  );
};
