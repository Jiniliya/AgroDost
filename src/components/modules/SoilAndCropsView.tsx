/**
 * AgroDost 2.0 — Soil & Crop Visual Encyclopedia (PDF Page 5 Inspired)
 * Rich visual cards for Indian soil profiles and major crops with search & season filtering.
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SOIL_PROFILES, CROPS_ENCYCLOPEDIA } from '../../data/soilAndCropsData';
import { SoilVisual, CropVisual } from '../common/AgriVisuals';
import { Layers, Sprout, CheckCircle2 } from 'lucide-react';
import { VISUAL_ASSETS } from '../../data/visualAssets';
import { PageHeader, SearchToolbar, StatusBadge } from '../ui/AgroUI';

export const SoilAndCropsView: React.FC = () => {
  const { language, t } = useApp();

  const [activeGuide, setActiveGuide] = useState<'soils' | 'crops'>('soils');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCropSeason, setSelectedCropSeason] = useState<string>('all');

  const filteredSoils = SOIL_PROFILES.filter((s) => {
    const name = language === 'hi' ? s.nameHi : language === 'mr' ? s.nameMr : s.nameEn;
    const q = searchQuery.toLowerCase();
    return (
      name.toLowerCase().includes(q) ||
      s.texture.toLowerCase().includes(q) ||
      s.suitableCrops.some((c) => c.toLowerCase().includes(q))
    );
  });

  const filteredCrops = CROPS_ENCYCLOPEDIA.filter((c) => {
    const name = language === 'hi' ? c.nameHi : language === 'mr' ? c.nameMr : c.nameEn;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      name.toLowerCase().includes(q) ||
      c.botanicalName.toLowerCase().includes(q) ||
      c.bestSoilType.toLowerCase().includes(q);
    const matchesSeason = selectedCropSeason === 'all' || c.season === selectedCropSeason;
    return matchesSearch && matchesSeason;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        category="Pedology & Crop Science"
        title={t.soilAndCrops || 'Soil & Crop Encyclopedia'}
        subtitle="Visual reference guide to Indian soil profiles, pH ranges, mineral characteristics, and seasonal crop cultivation practices."
        icon={<Sprout className="w-5 h-5" />}
        image={VISUAL_ASSETS.cropFields}
        imageAlt="Indian wheat and paddy crops in natural daylight"
        actions={
          <div className="inline-flex items-center gap-1 p-1 bg-white/15 backdrop-blur-xs border border-white/20 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveGuide('soils')}
              className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeGuide === 'soils'
                  ? 'bg-[#B5D957] text-[#123D2A]'
                  : 'text-white hover:bg-white/10'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Soils ({SOIL_PROFILES.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveGuide('crops')}
              className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeGuide === 'crops'
                  ? 'bg-[#B5D957] text-[#123D2A]'
                  : 'text-white hover:bg-white/10'
              }`}
            >
              <Sprout className="w-3.5 h-3.5" />
              <span>Crops ({CROPS_ENCYCLOPEDIA.length})</span>
            </button>
          </div>
        }
      />

      <SearchToolbar
        value={searchQuery}
        onChange={setSearchQuery}
        placeholder={
          activeGuide === 'soils'
            ? 'Search soils (Alluvial, Black Regur, Red & Yellow, Laterite)...'
            : 'Search crops (Wheat, Paddy, Cotton, Sugarcane, Soybean)...'
        }
      >
        {activeGuide === 'crops' && (
          <select
            value={selectedCropSeason}
            onChange={(e) => setSelectedCropSeason(e.target.value)}
            className="agro-input py-2 text-xs w-auto"
          >
            <option value="all">All Seasons (Kharif, Rabi, Zaid)</option>
            <option value="Kharif">Kharif (Monsoon)</option>
            <option value="Rabi">Rabi (Winter)</option>
            <option value="Zaid">Zaid (Summer)</option>
          </select>
        )}
      </SearchToolbar>

      {activeGuide === 'soils' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredSoils.map((soil) => {
            const soilName = language === 'hi' ? soil.nameHi : language === 'mr' ? soil.nameMr : soil.nameEn;
            return (
              <div key={soil.id} className="agro-card overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="p-4 bg-[#F7F8EF] border-b border-[#E5EAE2]">
                    <SoilVisual soilId={soil.id} className="w-full h-44 object-cover rounded-xl" />
                  </div>
                  <div className="p-5 space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#778477]">
                          Soil Profile
                        </p>
                        <h3 className="text-lg font-extrabold text-[#202820] mt-0.5">{soilName}</h3>
                        <p className="text-xs text-[#516051] mt-1">
                          <strong>Texture:</strong> {soil.texture}
                        </p>
                      </div>
                      <StatusBadge variant="success">pH {soil.phRange}</StatusBadge>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs bg-[#F7F8EF] p-3.5 rounded-xl border border-[#E5EAE2]">
                      <div>
                        <span className="text-[10px] text-[#778477] uppercase block">Water Retention</span>
                        <span className="font-semibold text-[#202820]">{soil.waterHoldingCapacity}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#778477] uppercase block">Drainage</span>
                        <span className="font-semibold text-[#202820]">{soil.drainageRate}</span>
                      </div>
                    </div>

                    <div className="text-xs text-[#202820]">
                      <span className="font-semibold text-[#778477] uppercase text-[11px] block mb-1">
                        Suitable Crops
                      </span>
                      <p className="font-medium text-[#123D2A]">{soil.suitableCrops.join(' · ')}</p>
                    </div>

                    <div className="text-xs text-[#516051] space-y-1">
                      <p>
                        <strong className="text-[#176B45]">Rich in:</strong> {soil.predominantMinerals.join(', ')}
                      </p>
                      <p>
                        <strong className="text-[#B42318]">Often Low in:</strong> {soil.deficientMinerals.join(', ')}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#E5EAE2] text-xs text-[#516051]">
                      <strong className="text-[#202820]">Field Management:</strong>
                      <ul className="mt-1.5 space-y-1">
                        {soil.managementTips.map((tip, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#176B45] shrink-0 mt-0.5" />
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
                <div className="px-5 py-3 bg-[#F7F8EF] border-t border-[#E5EAE2] text-xs text-[#516051]">
                  <strong>Major Regions:</strong> {soil.geographicalRegions}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredCrops.map((crop) => {
            const cropName = language === 'hi' ? crop.nameHi : language === 'mr' ? crop.nameMr : crop.nameEn;
            return (
              <div key={crop.id} className="agro-card overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="p-4 bg-[#F7F8EF] border-b border-[#E5EAE2]">
                    <CropVisual cropId={crop.id} className="w-full h-44 object-cover rounded-xl" />
                  </div>
                  <div className="p-5 space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] italic text-[#778477]">{crop.botanicalName}</p>
                        <h3 className="text-lg font-extrabold text-[#202820] mt-0.5">{cropName}</h3>
                        <p className="text-xs text-[#778477]">{crop.category}</p>
                      </div>
                      <StatusBadge variant="success">{crop.season}</StatusBadge>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 text-xs bg-[#F7F8EF] p-3.5 rounded-xl border border-[#E5EAE2]">
                      <div>
                        <span className="text-[10px] text-[#778477] uppercase block">Duration</span>
                        <span className="font-semibold text-[#202820]">{crop.durationDays}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#778477] uppercase block">Temp</span>
                        <span className="font-semibold text-[#202820]">{crop.optimalTemperature}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#778477] uppercase block">Avg Yield</span>
                        <span className="font-bold text-[#176B45]">{crop.averageYield}</span>
                      </div>
                    </div>

                    <div className="text-xs text-[#516051] space-y-1">
                      <p>
                        <strong className="text-[#202820]">Best Soil:</strong> {crop.bestSoilType} (pH {crop.optimalPh})
                      </p>
                      <p>
                        <strong className="text-[#202820]">Moisture:</strong> {crop.annualRainfall}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#E5EAE2]">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#778477] mb-1.5">
                        Key Cultivation Practices
                      </p>
                      <ul className="text-xs text-[#202820] space-y-1.5">
                        {crop.keyFeatures.map((feat, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#176B45] shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
                <div className="px-5 py-3 bg-[#F7F8EF] border-t border-[#E5EAE2] text-xs text-[#516051]">
                  <strong>Commercial Value:</strong> {crop.nutritionalValue}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
