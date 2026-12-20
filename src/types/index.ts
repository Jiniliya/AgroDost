/**
 * AgroDost 2.0 - Smart Agriculture & Farmer Advisory Platform
 * Core Type Definitions
 */

export type UserRole = 'farmer' | 'student' | 'evaluator' | 'guest';

export type LandAreaUnit = 'Acres' | 'Hectares' | 'Guntha' | 'Bigha';
export type IrrigationMethodType = 'Drip Irrigation' | 'Sprinkler System' | 'Canal / Surface' | 'Borewell / Tubewell' | 'Rainfed';
export type WaterAvailabilityType = 'Abundant' | 'Moderate' | 'Scarce / Seasonal' | 'Unknown';
export type FarmingType = 'Conventional' | 'Organic / Natural' | 'Integrated (Mixed)' | 'Protected / Polyhouse';
export type CropGrowthStage =
  | 'Land Preparation'
  | 'Sowing / Nursery'
  | 'Germination / Emergence'
  | 'Vegetative Growth'
  | 'Flowering / Pollination'
  | 'Fruiting / Grain Filling'
  | 'Maturity / Ready for Harvest'
  | 'Harvested';

export interface FarmCropCycle {
  id: string;
  cropName: string;
  variety?: string;
  sowingDate: string; // YYYY-MM-DD
  cultivatedArea: number;
  areaUnit: LandAreaUnit;
  currentStage: CropGrowthStage;
  expectedHarvestDate?: string; // YYYY-MM-DD
  notes?: string;
}

export interface FarmerFarmProfile {
  preferredName: string;
  state: string;
  district: string;
  village: string;
  preferredLanguage: string;
  coordinates?: {
    lat: number;
    lng: number;
    updatedAt: string;
  };
  totalLandArea?: number;
  landAreaUnit: LandAreaUnit;
  soilType?: SoilType | 'Unknown';
  irrigationMethod?: IrrigationMethodType;
  waterAvailability?: WaterAvailabilityType;
  farmingType?: FarmingType;
  mainCrops: string[];
  updatedAt?: string;
}

export type FarmMemoryCategory =
  | 'Sowing'
  | 'Irrigation'
  | 'Fertilizer Application'
  | 'Crop Observation'
  | 'Disease Symptom'
  | 'Treatment Recorded'
  | 'Harvest Detail'
  | 'Expense Note'
  | 'Important Decision';

export interface FarmMemoryRecord {
  id: string;
  date: string; // YYYY-MM-DD
  category: FarmMemoryCategory;
  cropName: string;
  title: string;
  details: string;
  quantityOrDosage?: string;
  costInr?: number;
  sourceModule?: 'Farm Memory' | 'Leaf Scanner' | 'Farm Ledger' | 'Voice Note';
  createdAt: string;
  updatedAt?: string;
}

export interface FarmDecisionItem {
  id: string;
  recommendation: string;
  reason: string;
  relevantCrop: string;
  priority: 'High' | 'Medium' | 'Routine';
  category: 'Activity' | 'Weather' | 'Monitoring' | 'Reminder' | 'Alert' | 'Finance';
  supportingInfo: string;
  source: string;
  generatedAt: string;
  actionTab?: string;
}

export interface LeafScanResult {
  isClearPlantImage: boolean;
  imageQualityNote: string;
  identifiedCrop: string;
  possibleCondition: string;
  visibleSymptoms: string[];
  alternativeExplanations: string[];
  severityAssessment: 'Not Applicable / Unclear' | 'Low / Early' | 'Moderate' | 'Severe / Urgent';
  suggestedNextSteps: string[];
  preventiveMeasures: string[];
  whenToConsultExpert: string;
  uncertaintyNote: string;
  analyzedAt: string;
  modelUsed: string;
  disclaimer: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  location: string;
  state: string;
  district?: string;
  village?: string;
  landAreaAcres?: number;
  primaryCrops?: string[];
  avatar?: string;
  isGuest?: boolean;
}

export type SoilType =
  | 'Alluvial'
  | 'Black (Regur)'
  | 'Red & Yellow'
  | 'Laterite'
  | 'Clayey Loam'
  | 'Sandy Loam';

export type AgriSeason = 'Kharif' | 'Rabi' | 'Zaid';

export interface CropInfo {
  id: string;
  name: string;
  localName: string;
  category: 'Cereal' | 'Pulse' | 'Cash Crop' | 'Oilseed' | 'Vegetable' | 'Horticulture';
  suitableSoils: SoilType[];
  suitableSeasons: AgriSeason[];
  tempRange: [number, number];
  rainfallRange: [number, number];
  optimalPh: [number, number];
  nitrogenReq: number;
  phosphorusReq: number;
  potassiumReq: number;
  durationDays: [number, number];
  averageYieldQuintalPerAcre: [number, number];
  estimatedMarketPriceQuintal: number;
  waterRequirementMm: number;
  seedRateKgPerAcre: number;
  rowSpacingCm: number;
  plantSpacingCm: number;
  description: string;
}

export interface CropRecommendationInput {
  soilType: SoilType;
  season: AgriSeason;
  rainfall: number;
  temperature: number;
  ph: number;
  nitrogen?: number;
  phosphorus?: number;
  potassium?: number;
}

export interface CropRecommendationResult {
  crop: CropInfo;
  suitabilityScore: number;
  reasons: string[];
  tips: string[];
}

export interface FertilizerInput {
  cropId: string;
  area: number;
  areaUnit: 'Acres' | 'Hectares' | 'Guntha';
  soilType: SoilType;
  applicationMethod: 'Basal & Split' | 'Fertigation (Drip)' | 'Foliar';
}

export interface FertilizerResult {
  cropName: string;
  areaAcres: number;
  nutrientRequirementKg: {
    n: number;
    p: number;
    k: number;
  };
  commercialFertilizersBags: {
    ureaBags: number;
    dapBags: number;
    mopBags: number;
    sspBags?: number;
  };
  applicationSchedule: {
    stage: string;
    timing: string;
    ureaKg: number;
    dapKg: number;
    mopKg: number;
    instructions: string;
  }[];
  micronutrientAdvice: string[];
}

export interface PlantDisease {
  id: string;
  name: string;
  cropName: string;
  type: 'Fungal' | 'Bacterial' | 'Viral' | 'Pest Infestation' | 'Nutritional Deficiency';
  affectedParts: ('Leaves' | 'Stem' | 'Roots' | 'Fruit/Pods' | 'Flowers')[];
  symptoms: string[];
  favorableConditions: string;
  organicTreatment: string[];
  chemicalControl: string[];
  preventiveMeasures: string[];
  severity: 'Low' | 'Moderate' | 'Severe';
}

export interface WeatherData {
  city: string;
  state: string;
  temp: number;
  feelsLike: number;
  condition: string;
  humidity: number;
  windSpeedKmH: number;
  rainfallProbability: number;
  precipitationMm?: number;
  uvIndex: number;
  source?: 'live-open-meteo' | 'cached-open-meteo' | 'reference';
  lastUpdatedIso?: string;
  forecast: {
    day: string;
    tempMax: number;
    tempMin: number;
    condition: string;
    rainProb: number;
  }[];
  farmingAdvisory: {
    category: 'Spraying' | 'Irrigation' | 'Harvesting' | 'Sowing' | 'Protection';
    status: 'Favorable' | 'Caution' | 'Unfavorable';
    message: string;
  }[];
}

export interface MandiPriceRecord {
  id: string;
  commodity: string;
  localName: string;
  marketName: string;
  district: string;
  state: string;
  variety: string;
  minPrice: number; // ₹/quintal
  maxPrice: number; // ₹/quintal
  modalPrice: number; // ₹/quintal
  prevPrice: number;
  changePct: number;
  arrivalDate: string;
  trend: 'up' | 'down' | 'stable';
  priceUnit?: string;
  source?: string;
}

export interface SeedCalcInput {
  cropId: string;
  area: number;
  areaUnit: 'Acres' | 'Hectares' | 'Guntha';
  germinationPct: number;
  seedPurityPct: number;
  rowSpacingCm?: number;
  plantSpacingCm?: number;
}

export interface SeedCalcResult {
  cropName: string;
  totalSeedKg: number;
  seedBags10kg: number;
  estimatedPlantPopulation: number;
  spacingRecommended: string;
  treatmentAdvice: string[];
}

export interface IrrigationInput {
  cropId: string;
  area: number;
  soilType: SoilType;
  growthStage: 'Initial / Germination' | 'Vegetative' | 'Flowering / Pod Development' | 'Maturity / Ripening';
  irrigationMethod: 'Drip Irrigation' | 'Sprinkler System' | 'Surface / Furrow / Flood';
  pumpMotorHp: number;
}

export interface IrrigationResult {
  waterRequiredLitersPerDay: number;
  waterRequiredMm: number;
  efficiencyPct: number;
  waterSavedVsFloodLiters: number;
  recommendedPumpHours: number;
  scheduleFrequencyDays: number;
  soilMoistureTip: string;
}

export interface GovtScheme {
  id: string;
  name: string;
  shortName: string;
  category: 'Direct Financial Aid' | 'Crop Insurance' | 'Irrigation Subsidy' | 'Equipment & Solar' | 'Soil & Organic' | 'Credit & Loan';
  sponsoringBody: 'Central Government' | 'State Government / NABARD';
  eligibility: string[];
  subsidyBenefit: string;
  documentsRequired: string[];
  applicationPortal: string;
  description: string;
  applicationProcess?: string[];
  lastVerifiedDate?: string;
}

export type LedgerEntryType = 'income' | 'expense';

export type ExpenseCategory =
  | 'Seeds'
  | 'Fertilizers & Manure'
  | 'Crop Protection'
  | 'Pesticides & Bio-control'
  | 'Labor & Wages'
  | 'Irrigation & Electricity'
  | 'Equipment Rental'
  | 'Tractor & Machinery'
  | 'Transportation'
  | 'Transport & Mandi Fee'
  | 'Packaging & Storage'
  | 'Other';

export interface LedgerEntry {
  id: string;
  date: string;
  type: LedgerEntryType;
  crop: string;
  category: ExpenseCategory | 'Crop Harvest Sale' | 'Subsidy Received' | 'Other Income';
  description: string;
  amount: number;
  quantity?: string;
  quantityQuintals?: number;
  season?: AgriSeason;
}

export interface SoilTestInput {
  ph: number;
  electricalConductivity: number;
  organicCarbonPct: number;
  nitrogenKgHa: number;
  phosphorusKgHa: number;
  potassiumKgHa: number;
  zincPpm?: number;
  ironPpm?: number;
}

export interface SoilNutrientRating {
  nutrient: string;
  value: number;
  unit: string;
  status: 'Deficient' | 'Low' | 'Medium / Optimal' | 'High' | 'Excessive';
  idealRange: string;
  color: string;
}

export interface SoilHealthResult {
  phStatus: 'Strongly Acidic' | 'Moderately Acidic' | 'Neutral (Optimal)' | 'Moderately Alkaline' | 'Saline / Alkaline';
  phRecommendation: string;
  organicCarbonStatus: 'Low' | 'Medium' | 'High';
  nutrients: SoilNutrientRating[];
  overallHealthScore: number;
  soilAmendments: string[];
  cropRecommendations: string[];
}

export interface CropCalendarTask {
  id: string;
  crop: string;
  stageName: string;
  daysAfterSowing: string;
  activity: string;
  details: string;
  category: 'Land Prep' | 'Sowing' | 'Nutrition' | 'Irrigation' | 'Protection' | 'Harvest';
  completed: boolean;
}

export interface OrganicRecipe {
  id: string;
  name: string;
  type: 'Bio-fertilizer' | 'Bio-pesticide / Insecticide' | 'Seed Treatment' | 'Soil Conditioner';
  preparationTimeDays: number;
  shelfLife: string;
  targetPestsOrNutrients: string;
  ingredients: { item: string; quantity: string }[];
  stepByStepPreparation: string[];
  applicationDosageAndMethod: string;
  precautions: string[];
}

export interface EquipmentItem {
  id: string;
  name: string;
  category: 'Tractor' | 'Tillage & Rotavator' | 'Sowing & Seeder' | 'Sprayer & Drone' | 'Harvester & Thresher' | 'Post-Harvest';
  hourlyRate: number;
  dailyRate: number;
  ownerName: string;
  villageDistrict: string;
  contactPhone: string;
  specifications: string;
  availability: 'Available' | 'In Use (Book Ahead)';
  rating: number;
}

export interface ColdStorageFacility {
  id: string;
  facilityName: string;
  district: string;
  state: string;
  storageType: 'Multi-Commodity' | 'Potato / Onion Specialized' | 'Grain Silo' | 'Fruits & Vegetables Controlled Atmosphere';
  totalCapacityMT: number;
  availableCapacityMT: number;
  tempRangeCelsius: string;
  ratePerMonthPerBagOrQuintal: number;
  contactPerson: string;
  phone: string;
  fssaiApmcLicensed: boolean;
}

// ============================================
// AGRODOST: FARM LABOUR CONNECT TYPES
// ============================================

// Possible status values for a labour job.
export type LabourJobStatus = 'open' | 'filled' | 'closed';

// Possible status values for a worker's application.
export type LabourApplicationStatus = 'pending' | 'accepted' | 'rejected';

// Information about a labour job posted by a farmer.
export interface LabourJob {
  id: string;
  farmer_id: string;
  work_type: string;
  location: string;
  workers_required: number;
  wage_per_day: number;
  work_date: string;
  duration: string | null;
  details: string | null;
  status: LabourJobStatus;
  created_at: string;
}

// Information about a worker applying for a job.
export interface LabourApplication {
  id: string;
  job_id: string;
  worker_id: string;
  application_status: LabourApplicationStatus;
  applied_at: string;
}


// ============================================
// AGRODOST: CROP WASTE EXCHANGE TYPES
// ============================================

// Possible status values for a crop waste listing.
export type CropWasteStatus = 'available' | 'sold' | 'unavailable';

// Information about agricultural waste listed by a farmer.
export interface CropWasteListing {
  id: string;
  farmer_id: string;
  waste_type: string;
  quantity: number;
  unit: string;
  price: number;
  location: string;
  details: string | null;
  status: CropWasteStatus;
  created_at: string;
}
