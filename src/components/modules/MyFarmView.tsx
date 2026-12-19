/**
 * AgroDost 2.0 — My Farm Hub
 * Unified workspace for:
 * 1. Daily Farm Plan (Decision Assistant grounded in real records)
 * 2. Active Crops & Growth Stages (Add/Edit/Delete)
 * 3. Farm Memory Journal (Searchable chronological timeline)
 * 4. Farmer & Farm Profile (Location, GPS, Soil, Irrigation, Farming Type)
 */

import React, { useMemo, useState } from 'react';
import {
  Sprout,
  Compass,
  BookMarked,
  UserCheck,
  Plus,
  Trash2,
  MapPin,
  ArrowRight,
  Save,
  Crosshair,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { NavTabId, useApp } from '../../context/AppContext';
import {
  CropGrowthStage,
  FarmMemoryCategory,
  FarmingType,
  IrrigationMethodType,
  LandAreaUnit,
  SoilType,
  WaterAvailabilityType,
} from '../../types';
import {
  CROP_STAGE_ORDER,
  generateDailyFarmPlan,
  getDaysSinceSowing,
  getStageProgressPct,
} from '../../utils/farmIntelligence';
import { VISUAL_ASSETS } from '../../data/visualAssets';
import { EmptyState, PageHeader, SearchToolbar, StatusBadge } from '../ui/AgroUI';

type MyFarmTab = 'plan' | 'crops' | 'memory' | 'profile';

const MEMORY_CATEGORIES: FarmMemoryCategory[] = [
  'Sowing',
  'Irrigation',
  'Fertilizer Application',
  'Crop Observation',
  'Disease Symptom',
  'Treatment Recorded',
  'Harvest Detail',
  'Expense Note',
  'Important Decision',
];

const SOIL_TYPES: (SoilType | 'Unknown')[] = [
  'Alluvial',
  'Black (Regur)',
  'Red & Yellow',
  'Laterite',
  'Clayey Loam',
  'Sandy Loam',
  'Unknown',
];

const IRRIGATION_METHODS: IrrigationMethodType[] = [
  'Drip Irrigation',
  'Sprinkler System',
  'Canal / Surface',
  'Borewell / Tubewell',
  'Rainfed',
];

const WATER_AVAILABILITY: WaterAvailabilityType[] = [
  'Abundant',
  'Moderate',
  'Scarce / Seasonal',
  'Unknown',
];

const FARMING_TYPES: FarmingType[] = [
  'Conventional',
  'Organic / Natural',
  'Integrated (Mixed)',
  'Protected / Polyhouse',
];

export const MyFarmView: React.FC = () => {
  const {
    farmProfile,
    updateFarmProfile,
    farmCrops,
    addFarmCrop,
    updateFarmCrop,
    deleteFarmCrop,
    farmMemory,
    addFarmMemory,
    deleteFarmMemory,
    latestWeather,
    calendarTasks,
    ledgerEntries,
    setActiveTab,
    addToast,
  } = useApp();

  const [subTab, setSubTab] = useState<MyFarmTab>('plan');

  // Profile Draft
  const [profileForm, setProfileForm] = useState(farmProfile);
  const [cropsText, setCropsText] = useState(farmProfile.mainCrops.join(', '));

  // New Crop Form
  const [showCropForm, setShowCropForm] = useState(false);
  const [newCropName, setNewCropName] = useState('');
  const [newCropVariety, setNewCropVariety] = useState('');
  const [newCropSowing, setNewCropSowing] = useState(() => new Date().toISOString().slice(0, 10));
  const [newCropArea, setNewCropArea] = useState('1.5');
  const [newCropUnit, setNewCropUnit] = useState<LandAreaUnit>('Acres');
  const [newCropStage, setNewCropStage] = useState<CropGrowthStage>('Sowing / Nursery');
  const [newCropNotes, setNewCropNotes] = useState('');

  // Farm Memory Search & New Record Form
  const [memSearch, setMemSearch] = useState('');
  const [memCatFilter, setMemCatFilter] = useState<string>('All');
  const [showMemForm, setShowMemForm] = useState(false);
  const [memTitle, setMemTitle] = useState('');
  const [memCrop, setMemCrop] = useState(farmCrops[0]?.cropName || 'Wheat');
  const [memCategory, setMemCategory] = useState<FarmMemoryCategory>('Crop Observation');
  const [memDate, setMemDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [memDetails, setMemDetails] = useState('');
  const [memDosage, setMemDosage] = useState('');

  const dailyPlan = useMemo(
    () =>
      generateDailyFarmPlan({
        profile: farmProfile,
        crops: farmCrops,
        weather: latestWeather,
        tasks: calendarTasks,
        ledgerEntries,
      }),
    [farmProfile, farmCrops, latestWeather, calendarTasks, ledgerEntries]
  );

  const filteredMemory = useMemo(() => {
    const q = memSearch.trim().toLowerCase();
    return farmMemory.filter((m) => {
      const matchesCat = memCatFilter === 'All' || m.category === memCatFilter;
      const matchesQ =
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.details.toLowerCase().includes(q) ||
        m.cropName.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [farmMemory, memSearch, memCatFilter]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedCrops = cropsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    updateFarmProfile({
      ...profileForm,
      mainCrops: parsedCrops,
    });
  };

  const handleCaptureGps = () => {
    if (!navigator.geolocation) {
      addToast('GPS Not Supported', 'Your browser does not support geolocation.', 'warning');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: Math.round(pos.coords.latitude * 10000) / 10000,
          lng: Math.round(pos.coords.longitude * 10000) / 10000,
          updatedAt: new Date().toISOString(),
        };
        setProfileForm((p) => ({ ...p, coordinates: coords }));
        updateFarmProfile({ coordinates: coords });
      },
      () => {
        addToast('Location Permission Needed', 'Allow location permission to save farm GPS coordinates.', 'warning');
      }
    );
  };

  const handleAddCrop = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCropName.trim()) return;
    addFarmCrop({
      cropName: newCropName.trim(),
      variety: newCropVariety.trim() || undefined,
      sowingDate: newCropSowing,
      cultivatedArea: Math.max(0.1, Number(newCropArea) || 1),
      areaUnit: newCropUnit,
      currentStage: newCropStage,
      notes: newCropNotes.trim() || undefined,
    });
    setNewCropName('');
    setNewCropVariety('');
    setNewCropNotes('');
    setShowCropForm(false);
  };

  const handleAddMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memTitle.trim() || !memDetails.trim()) return;
    addFarmMemory({
      date: memDate,
      category: memCategory,
      cropName: memCrop.trim() || 'General Farm',
      title: memTitle.trim(),
      details: memDetails.trim(),
      quantityOrDosage: memDosage.trim() || undefined,
      sourceModule: 'Farm Memory',
    });
    setMemTitle('');
    setMemDetails('');
    setMemDosage('');
    setShowMemForm(false);
  };

  const tabs: { id: MyFarmTab; label: string; icon: React.FC<{ className?: string }>; count?: number }[] = [
    { id: 'plan', label: 'Daily Farm Plan', icon: Compass, count: dailyPlan.length },
    { id: 'crops', label: 'Active Crops', icon: Sprout, count: farmCrops.length },
    { id: 'memory', label: 'Farm Memory', icon: BookMarked, count: farmMemory.length },
    { id: 'profile', label: 'Farm Profile', icon: UserCheck },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        category="Personal Farm Intelligence"
        title="My Farm Workspace"
        subtitle={`${farmProfile.preferredName} · ${[farmProfile.village, farmProfile.district, farmProfile.state].filter(Boolean).join(', ')} · ${farmProfile.totalLandArea || 0} ${farmProfile.landAreaUnit}`}
        icon={<Sprout className="w-5 h-5" />}
        image={VISUAL_ASSETS.smartFarm}
        imageAlt="Modern irrigated farm rows"
      />

      {/* Clean Tab Bar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E5EAE2] pb-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#123D2A] text-[#B5D957] shadow-xs'
                  : 'bg-white border border-[#E5EAE2] text-[#202820] hover:bg-[#E6F0DF]/60'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[11px] tabular-nums ${
                    active ? 'bg-white/15 text-white' : 'bg-[#F7F8EF] text-[#516051]'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: DAILY FARM PLAN */}
      {subTab === 'plan' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dailyPlan.map((item) => (
              <div key={item.id} className="agro-card p-5 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-semibold text-[#176B45]">
                      {item.relevantCrop} · {item.category}
                    </span>
                    <StatusBadge
                      variant={
                        item.priority === 'High'
                          ? 'warning'
                          : item.priority === 'Medium'
                          ? 'info'
                          : 'success'
                      }
                    >
                      {item.priority} Priority
                    </StatusBadge>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-[#202820] leading-snug">
                    {item.recommendation}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#516051] mt-1.5 leading-relaxed">
                    {item.reason}
                  </p>
                  <p className="text-xs text-[#778477] mt-2 pt-2 border-t border-[#E5EAE2]">
                    {item.supportingInfo}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 text-[11px] text-[#778477]">
                  <span>Source: {item.source}</span>
                  {item.actionTab && (
                    <button
                      type="button"
                      onClick={() => setActiveTab(item.actionTab as NavTabId)}
                      className="inline-flex items-center gap-1 font-bold text-[#176B45] hover:underline cursor-pointer"
                    >
                      <span>Open Tool</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: ACTIVE CROPS */}
      {subTab === 'crops' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#202820]">Active Crop Cycles</h2>
              <p className="text-xs text-[#778477]">
                Update growth stages to keep your Daily Farm Plan and Dashboard timeline accurate.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCropForm((v) => !v)}
              className="agro-btn-primary text-xs"
            >
              <Plus className="w-4 h-4" />
              <span>{showCropForm ? 'Close Form' : 'Add Crop Cycle'}</span>
            </button>
          </div>

          {showCropForm && (
            <form onSubmit={handleAddCrop} className="agro-card p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#516051] mb-1">Crop Name *</label>
                <input
                  required
                  type="text"
                  value={newCropName}
                  onChange={(e) => setNewCropName(e.target.value)}
                  placeholder="e.g., Wheat, Tomato, Soybean"
                  className="agro-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#516051] mb-1">Variety (Optional)</label>
                <input
                  type="text"
                  value={newCropVariety}
                  onChange={(e) => setNewCropVariety(e.target.value)}
                  placeholder="e.g., Lokwan, Bhima Super"
                  className="agro-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#516051] mb-1">Sowing Date</label>
                <input
                  type="date"
                  value={newCropSowing}
                  onChange={(e) => setNewCropSowing(e.target.value)}
                  className="agro-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-[#516051] mb-1">Area</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={newCropArea}
                    onChange={(e) => setNewCropArea(e.target.value)}
                    className="agro-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#516051] mb-1">Unit</label>
                  <select
                    value={newCropUnit}
                    onChange={(e) => setNewCropUnit(e.target.value as LandAreaUnit)}
                    className="agro-input"
                  >
                    <option value="Acres">Acres</option>
                    <option value="Hectares">Hectares</option>
                    <option value="Guntha">Guntha</option>
                    <option value="Bigha">Bigha</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#516051] mb-1">Current Growth Stage</label>
                <select
                  value={newCropStage}
                  onChange={(e) => setNewCropStage(e.target.value as CropGrowthStage)}
                  className="agro-input"
                >
                  {CROP_STAGE_ORDER.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#516051] mb-1">Field Notes</label>
                <input
                  type="text"
                  value={newCropNotes}
                  onChange={(e) => setNewCropNotes(e.target.value)}
                  placeholder="Soil prep, spacing, or drip notes"
                  className="agro-input"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
                <button type="submit" className="agro-btn-primary text-xs">
                  <Save className="w-4 h-4" />
                  <span>Save Crop Cycle</span>
                </button>
              </div>
            </form>
          )}

          {farmCrops.length === 0 ? (
            <EmptyState
              icon={<Sprout className="w-6 h-6" />}
              title="No crops added yet"
              description="Record your sown crops to monitor growth timelines and get stage-aware recommendations."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {farmCrops.map((crop) => {
                const pct = getStageProgressPct(crop.currentStage);
                const das = getDaysSinceSowing(crop.sowingDate);
                return (
                  <div key={crop.id} className="agro-card p-5 space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold text-[#202820]">
                          {crop.cropName}
                          {crop.variety ? <span className="font-normal text-[#778477]"> · {crop.variety}</span> : null}
                        </h3>
                        <p className="text-xs text-[#516051] mt-0.5 tabular-nums">
                          {crop.cultivatedArea} {crop.areaUnit} · Sown {crop.sowingDate}
                          {das !== null ? ` (${das} days ago)` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteFarmCrop(crop.id)}
                        aria-label={`Delete ${crop.cropName}`}
                        className="p-1.5 rounded-lg text-[#778477] hover:text-[#B42318] hover:bg-[#FDECEC] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-semibold text-[#516051]">Stage Progress</span>
                        <span className="font-bold text-[#176B45] tabular-nums">{pct}%</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#E5EAE2] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#176B45] to-[#66B84A]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-2 border-t border-[#E5EAE2]">
                      <label className="text-xs font-semibold text-[#516051] shrink-0">Update Stage:</label>
                      <select
                        value={crop.currentStage}
                        onChange={(e) =>
                          updateFarmCrop(crop.id, { currentStage: e.target.value as CropGrowthStage })
                        }
                        className="agro-input py-1.5 text-xs"
                      >
                        {CROP_STAGE_ORDER.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    {crop.notes && (
                      <p className="text-xs text-[#516051] bg-[#F7F8EF] rounded-xl p-3">{crop.notes}</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: FARM MEMORY */}
      {subTab === 'memory' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#202820]">Farm Memory Journal</h2>
              <p className="text-xs text-[#778477]">
                Persistent seasonal log of field observations, inputs, treatments, and harvests.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowMemForm((v) => !v)}
              className="agro-btn-primary text-xs shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{showMemForm ? 'Close Form' : 'Add Farm Note'}</span>
            </button>
          </div>

          {showMemForm && (
            <form onSubmit={handleAddMemory} className="agro-card p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#516051] mb-1">Note Title *</label>
                <input
                  required
                  type="text"
                  value={memTitle}
                  onChange={(e) => setMemTitle(e.target.value)}
                  placeholder="e.g., Foliar neem oil spray on Onion plot"
                  className="agro-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#516051] mb-1">Date</label>
                <input
                  type="date"
                  value={memDate}
                  onChange={(e) => setMemDate(e.target.value)}
                  className="agro-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#516051] mb-1">Category</label>
                <select
                  value={memCategory}
                  onChange={(e) => setMemCategory(e.target.value as FarmMemoryCategory)}
                  className="agro-input"
                >
                  {MEMORY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#516051] mb-1">Crop</label>
                <input
                  type="text"
                  value={memCrop}
                  onChange={(e) => setMemCrop(e.target.value)}
                  placeholder="Wheat, Onion, General"
                  className="agro-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#516051] mb-1">Quantity / Dosage (Optional)</label>
                <input
                  type="text"
                  value={memDosage}
                  onChange={(e) => setMemDosage(e.target.value)}
                  placeholder="e.g., 50 kg DAP / 3 ml per L"
                  className="agro-input"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-semibold text-[#516051] mb-1">Details *</label>
                <textarea
                  required
                  rows={2}
                  value={memDetails}
                  onChange={(e) => setMemDetails(e.target.value)}
                  placeholder="Describe observations, weather, or outcome..."
                  className="agro-input"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
                <button type="submit" className="agro-btn-primary text-xs">
                  <Save className="w-4 h-4" />
                  <span>Save to Farm Memory</span>
                </button>
              </div>
            </form>
          )}

          <SearchToolbar
            value={memSearch}
            onChange={setMemSearch}
            placeholder="Search notes by crop, symptom, or activity..."
          >
            <select
              value={memCatFilter}
              onChange={(e) => setMemCatFilter(e.target.value)}
              className="agro-input py-2 text-xs w-auto min-w-[160px]"
            >
              <option value="All">All Categories</option>
              {MEMORY_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </SearchToolbar>

          {filteredMemory.length === 0 ? (
            <EmptyState
              icon={<BookMarked className="w-6 h-6" />}
              title="No matching farm notes"
              description="Record sowing, irrigation, treatments, and field observations so AgroDost builds your seasonal memory."
            />
          ) : (
            <div className="space-y-3">
              {filteredMemory.map((note) => (
                <div key={note.id} className="agro-card p-4 sm:p-5 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[#E6F0DF] text-[#176B45] flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-[#202820]">{note.title}</h3>
                        <StatusBadge variant="success">{note.category}</StatusBadge>
                      </div>
                      <p className="text-xs sm:text-sm text-[#516051] mt-1 leading-relaxed">
                        {note.details}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-[#778477]">
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="w-3 h-3" />
                          {note.date}
                        </span>
                        <span>· Crop: {note.cropName}</span>
                        {note.quantityOrDosage && <span>· Dose: {note.quantityOrDosage}</span>}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteFarmMemory(note.id)}
                    aria-label="Delete farm note"
                    className="p-1.5 rounded-lg text-[#778477] hover:text-[#B42318] hover:bg-[#FDECEC] shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: FARM PROFILE */}
      {subTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="agro-card p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E5EAE2]">
            <div>
              <h2 className="text-base font-bold text-[#202820]">Farmer & Land Profile</h2>
              <p className="text-xs text-[#778477]">
                Used to personalize calculators, daily plans, and optional AI chatbot context.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCaptureGps}
              className="agro-btn-secondary text-xs shrink-0"
            >
              <Crosshair className="w-4 h-4" />
              <span>Save Optional GPS</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#516051] mb-1">Farmer Name</label>
              <input
                type="text"
                value={profileForm.preferredName}
                onChange={(e) => setProfileForm((p) => ({ ...p, preferredName: e.target.value }))}
                className="agro-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#516051] mb-1">State</label>
              <input
                type="text"
                value={profileForm.state}
                onChange={(e) => setProfileForm((p) => ({ ...p, state: e.target.value }))}
                className="agro-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#516051] mb-1">District</label>
              <input
                type="text"
                value={profileForm.district}
                onChange={(e) => setProfileForm((p) => ({ ...p, district: e.target.value }))}
                className="agro-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#516051] mb-1">Village / Taluka</label>
              <input
                type="text"
                value={profileForm.village}
                onChange={(e) => setProfileForm((p) => ({ ...p, village: e.target.value }))}
                className="agro-input"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-[#516051] mb-1">Total Land</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={profileForm.totalLandArea ?? ''}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, totalLandArea: Number(e.target.value) || 0 }))
                  }
                  className="agro-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#516051] mb-1">Unit</label>
                <select
                  value={profileForm.landAreaUnit}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, landAreaUnit: e.target.value as LandAreaUnit }))
                  }
                  className="agro-input"
                >
                  <option value="Acres">Acres</option>
                  <option value="Hectares">Hectares</option>
                  <option value="Guntha">Guntha</option>
                  <option value="Bigha">Bigha</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#516051] mb-1">Primary Soil Type</label>
              <select
                value={profileForm.soilType || 'Unknown'}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, soilType: e.target.value as SoilType | 'Unknown' }))
                }
                className="agro-input"
              >
                {SOIL_TYPES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#516051] mb-1">Irrigation Method</label>
              <select
                value={profileForm.irrigationMethod || 'Drip Irrigation'}
                onChange={(e) =>
                  setProfileForm((p) => ({
                    ...p,
                    irrigationMethod: e.target.value as IrrigationMethodType,
                  }))
                }
                className="agro-input"
              >
                {IRRIGATION_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#516051] mb-1">Water Availability</label>
              <select
                value={profileForm.waterAvailability || 'Moderate'}
                onChange={(e) =>
                  setProfileForm((p) => ({
                    ...p,
                    waterAvailability: e.target.value as WaterAvailabilityType,
                  }))
                }
                className="agro-input"
              >
                {WATER_AVAILABILITY.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#516051] mb-1">Farming Style</label>
              <select
                value={profileForm.farmingType || 'Integrated (Mixed)'}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, farmingType: e.target.value as FarmingType }))
                }
                className="agro-input"
              >
                {FARMING_TYPES.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-semibold text-[#516051] mb-1">
                Main Crops Grown (comma separated)
              </label>
              <input
                type="text"
                value={cropsText}
                onChange={(e) => setCropsText(e.target.value)}
                placeholder="Wheat, Onion, Soybean, Cotton"
                className="agro-input"
              />
            </div>
          </div>

          {profileForm.coordinates && (
            <div className="inline-flex items-center gap-2 text-xs text-[#176B45] bg-[#E6F0DF] px-3 py-1.5 rounded-lg tabular-nums">
              <MapPin className="w-3.5 h-3.5" />
              <span>
                Saved Farm Coordinates: {profileForm.coordinates.lat}, {profileForm.coordinates.lng}
              </span>
            </div>
          )}

          <div className="flex justify-end pt-2 border-t border-[#E5EAE2]">
            <button type="submit" className="agro-btn-primary">
              <Save className="w-4 h-4" />
              <span>Save Farm Profile</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
