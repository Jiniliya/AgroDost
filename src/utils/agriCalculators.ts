/**
 * KrushiMitra - Pure Agricultural Mathematics & Decision Logic
 * Designed for pure deterministic unit testing and runtime accuracy.
 */

import {
  SoilType,
  AgriSeason,
  FertilizerInput,
  FertilizerResult,
  SeedCalcInput,
  SeedCalcResult,
  IrrigationInput,
  IrrigationResult,
  SoilTestInput,
  SoilHealthResult,
  SoilNutrientRating,
  CropRecommendationInput,
  CropRecommendationResult,
  CropInfo,
  LedgerEntry,
} from '../types';

/**
 * Standard unit converter to Acres
 * 1 Hectare = 2.47105 Acres
 * 1 Guntha = 0.025 Acres (40 Gunthas = 1 Acre)
 */
export function convertToAcres(value: number, unit: 'Acres' | 'Hectares' | 'Guntha'): number {
  if (value <= 0) return 0;
  switch (unit) {
    case 'Hectares':
      return Number((value * 2.47105).toFixed(2));
    case 'Guntha':
      return Number((value * 0.025).toFixed(2));
    case 'Acres':
    default:
      return Number(value.toFixed(2));
  }
}

/**
 * Standard NPK requirements for major crops (in kg per hectare)
 */
export const CROP_NUTRIENT_DATABASE: Record<
  string,
  { name: string; nKgHa: number; pKgHa: number; kKgHa: number; splits: string }
> = {
  wheat: { name: 'Wheat', nKgHa: 120, pKgHa: 60, kKgHa: 40, splits: '1/3 basal + 1/3 tillering + 1/3 heading' },
  paddy: { name: 'Paddy / Rice', nKgHa: 100, pKgHa: 50, kKgHa: 50, splits: '50% basal + 25% active tillering + 25% panicle initiation' },
  cotton: { name: 'Bt Cotton', nKgHa: 120, pKgHa: 60, kKgHa: 60, splits: '20% basal + 40% square formation + 40% boll formation' },
  sugarcane: { name: 'Sugarcane', nKgHa: 250, pKgHa: 115, kKgHa: 115, splits: '10% planting + 40% at 45 days + 50% earthing up' },
  maize: { name: 'Maize', nKgHa: 120, pKgHa: 60, kKgHa: 40, splits: '1/3 basal + 1/3 knee-high + 1/3 tasseling' },
  soybean: { name: 'Soybean', nKgHa: 30, pKgHa: 60, kKgHa: 40, splits: '100% basal (Legume fixes own nitrogen)' },
  mustard: { name: 'Mustard', nKgHa: 80, pKgHa: 40, kKgHa: 40, splits: '50% basal + 50% at first irrigation (30 DAS)' },
  tomato: { name: 'Tomato', nKgHa: 150, pKgHa: 100, kKgHa: 100, splits: '1/3 basal + 1/3 vegetative + 1/3 fruiting' },
  potato: { name: 'Potato', nKgHa: 150, pKgHa: 80, kKgHa: 100, splits: '50% N + 100% PK basal + 50% N earthing up' },
  groundnut: { name: 'Groundnut', nKgHa: 25, pKgHa: 50, kKgHa: 40, splits: '100% basal with Gypsum at pegging' },
  chickpea: { name: 'Gram / Chickpea', nKgHa: 20, pKgHa: 50, kKgHa: 20, splits: '100% basal at sowing' },
  onion: { name: 'Onion', nKgHa: 100, pKgHa: 50, kKgHa: 80, splits: '50% basal + 25% 30 DAT + 25% 45 DAT' },
};

/**
 * Calculates commercial fertilizer bags (Urea, DAP, MOP)
 * 1 bag = 50 kg
 * DAP contains: 18% N and 46% P2O5
 * Urea contains: 46% N
 * MOP contains: 60% K2O
 */
export function calculateFertilizerDosage(input: FertilizerInput): FertilizerResult {
  const areaAcres = convertToAcres(input.area, input.areaUnit);
  const areaHectares = areaAcres / 2.47105;

  const cropKey = input.cropId.toLowerCase();
  const cropNutrients = CROP_NUTRIENT_DATABASE[cropKey] || {
    name: input.cropId,
    nKgHa: 100,
    pKgHa: 50,
    kKgHa: 40,
    splits: '50% basal + 50% top dress',
  };

  // Total elemental nutrients needed for the land area (in kg)
  const reqN = Number((cropNutrients.nKgHa * areaHectares).toFixed(1));
  const reqP = Number((cropNutrients.pKgHa * areaHectares).toFixed(1));
  const reqK = Number((cropNutrients.kKgHa * areaHectares).toFixed(1));

  // 1. Calculate DAP to meet Phosphorus requirement:
  // 1 kg DAP gives 0.46 kg P2O5
  const dapKgNeeded = Number((reqP / 0.46).toFixed(1));
  // DAP also supplies Nitrogen: 18% of DAP mass
  const nSuppliedByDap = Number((dapKgNeeded * 0.18).toFixed(1));

  // 2. Remaining Nitrogen needed from Urea:
  const remainingN = Math.max(0, reqN - nSuppliedByDap);
  // 1 kg Urea gives 0.46 kg N
  const ureaKgNeeded = Number((remainingN / 0.46).toFixed(1));

  // 3. MOP to meet Potassium requirement:
  // 1 kg MOP gives 0.60 kg K2O
  const mopKgNeeded = Number((reqK / 0.60).toFixed(1));

  // Convert kg into 50kg bags (rounded up to 1 decimal place or whole bags for practicality)
  const dapBags = Math.max(0.1, Number((dapKgNeeded / 50).toFixed(1)));
  const ureaBags = Math.max(0.1, Number((ureaKgNeeded / 50).toFixed(1)));
  const mopBags = Math.max(0.1, Number((mopKgNeeded / 50).toFixed(1)));
  const sspBags = Number(((reqP / 0.16) / 50).toFixed(1)); // Single Super Phosphate alternative

  // Generate split application stages
  const schedule = [
    {
      stage: 'Basal Dose',
      timing: 'At the time of sowing / final land preparation',
      ureaKg: Number((ureaKgNeeded * 0.25).toFixed(1)),
      dapKg: dapKgNeeded, // All P should be applied as basal
      mopKg: Number((mopKgNeeded * 0.5).toFixed(1)),
      instructions: 'Place 5-7 cm below seed furrow. Do not place in direct contact with seeds.',
    },
    {
      stage: 'First Top Dressing',
      timing: '20-30 days after sowing / active vegetative stage',
      ureaKg: Number((ureaKgNeeded * 0.45).toFixed(1)),
      dapKg: 0,
      mopKg: Number((mopKgNeeded * 0.25).toFixed(1)),
      instructions: 'Broadcast evenly when soil has adequate moisture. Avoid wet leaf application.',
    },
    {
      stage: 'Second Top Dressing',
      timing: '45-60 days after sowing / pre-flowering stage',
      ureaKg: Number((ureaKgNeeded * 0.30).toFixed(1)),
      dapKg: 0,
      mopKg: Number((mopKgNeeded * 0.25).toFixed(1)),
      instructions: 'Apply before booting/flowering. Follow with light irrigation.',
    },
  ];

  return {
    cropName: cropNutrients.name,
    areaAcres,
    nutrientRequirementKg: { n: reqN, p: reqP, k: reqK },
    commercialFertilizersBags: {
      ureaBags,
      dapBags,
      mopBags,
      sspBags,
    },
    applicationSchedule: schedule,
    micronutrientAdvice: [
      'Apply Zinc Sulphate (ZnSO4 21%) @ 10 kg/acre if leaf tips show yellowing (Khaira disease prevention).',
      'Add 2 tonnes of well-decomposed Farm Yard Manure (FYM) or Vermicompost per acre to improve microbial activity.',
      'For saline soils, prefer SSP over DAP to provide Sulphur (12%) and Calcium (19%).',
    ],
  };
}

/**
 * Standard seed rates and plant spacing (in cm)
 */
export const SEED_DATABASE: Record<
  string,
  { name: string; rateKgPerAcre: number; rowSpacingCm: number; plantSpacingCm: number }
> = {
  wheat: { name: 'Wheat', rateKgPerAcre: 40, rowSpacingCm: 22.5, plantSpacingCm: 5 },
  paddy: { name: 'Paddy / Direct Seeded', rateKgPerAcre: 15, rowSpacingCm: 20, plantSpacingCm: 15 },
  cotton: { name: 'Bt Cotton', rateKgPerAcre: 1.5, rowSpacingCm: 90, plantSpacingCm: 60 },
  maize: { name: 'Hybrid Maize', rateKgPerAcre: 8, rowSpacingCm: 60, plantSpacingCm: 20 },
  soybean: { name: 'Soybean', rateKgPerAcre: 30, rowSpacingCm: 45, plantSpacingCm: 10 },
  mustard: { name: 'Mustard', rateKgPerAcre: 2, rowSpacingCm: 30, plantSpacingCm: 10 },
  chickpea: { name: 'Gram / Chickpea', rateKgPerAcre: 30, rowSpacingCm: 30, plantSpacingCm: 10 },
  groundnut: { name: 'Groundnut Kernels', rateKgPerAcre: 45, rowSpacingCm: 30, plantSpacingCm: 10 },
  tomato: { name: 'Tomato Hybrid', rateKgPerAcre: 0.15, rowSpacingCm: 60, plantSpacingCm: 45 },
  potato: { name: 'Potato Tubers', rateKgPerAcre: 800, rowSpacingCm: 60, plantSpacingCm: 20 },
};

/**
 * Calculates Seed Requirement with Germination and Purity Correction
 * Real seed rate = (Standard Seed Rate * 100 * 100) / (Germination% * Purity%)
 */
export function calculateSeedRequirement(input: SeedCalcInput): SeedCalcResult {
  const areaAcres = convertToAcres(input.area, input.areaUnit);
  const cropKey = input.cropId.toLowerCase();
  const seedInfo = SEED_DATABASE[cropKey] || {
    name: input.cropId,
    rateKgPerAcre: 25,
    rowSpacingCm: 30,
    plantSpacingCm: 10,
  };

  const germPct = Math.min(100, Math.max(50, input.germinationPct || 85));
  const purityPct = Math.min(100, Math.max(50, input.seedPurityPct || 95));

  // Adjusted seed rate per acre
  const realValueFactor = (100 * 100) / (germPct * purityPct);
  const adjustedRatePerAcre = seedInfo.rateKgPerAcre * (realValueFactor / ( (100 * 100) / (85 * 95) ));
  const totalSeedKg = Number((adjustedRatePerAcre * areaAcres).toFixed(2));

  // 1 Acre = 4,046.86 sq meters = 40,468,600 sq cm
  const rowCm = input.rowSpacingCm || seedInfo.rowSpacingCm;
  const plantCm = input.plantSpacingCm || seedInfo.plantSpacingCm;
  const areaPerPlantSqCm = rowCm * plantCm;
  const estimatedPlantsPerAcre = Math.round(40468600 / areaPerPlantSqCm);

  return {
    cropName: seedInfo.name,
    totalSeedKg,
    seedBags10kg: Math.ceil(totalSeedKg / 10),
    estimatedPlantPopulation: Math.round(estimatedPlantsPerAcre * areaAcres),
    spacingRecommended: `${rowCm} cm (Row) × ${plantCm} cm (Plant)`,
    treatmentAdvice: [
      'Fungicide Seed Treatment: Treat seeds with Trichoderma viride @ 4g/kg or Carbendazim @ 2g/kg.',
      'Biofertilizer Coating: Inoculate legumes with Rhizobium culture and cereals with Azotobacter / PSB @ 20g/kg seed.',
      'Soak high-coat seeds in water for 6-8 hours prior to sowing to accelerate uniform emergence.',
    ],
  };
}

/**
 * Irrigation Water Requirement Estimator
 * Factors crop coefficient (Kc), reference evapotranspiration (ET0 = 4-6 mm/day),
 * method efficiency (Drip 90%, Sprinkler 75%, Flood 45%), and motor HP.
 */
export function calculateIrrigationRequirement(input: IrrigationInput): IrrigationResult {
  const areaAcres = convertToAcres(input.area, 'Acres');
  // 1 acre-mm of water = 4,047 Liters approx (1 mm over 4047 sq meters = 4.047 m3 = 4047 L)
  const LITERS_PER_ACRE_MM = 4047;

  // Stage crop coefficient (Kc)
  let kc = 1.0;
  let stageDays = 3;
  switch (input.growthStage) {
    case 'Initial / Germination':
      kc = 0.45;
      stageDays = 4;
      break;
    case 'Vegetative':
      kc = 0.85;
      stageDays = 3;
      break;
    case 'Flowering / Pod Development':
      kc = 1.15; // peak water demand
      stageDays = 2;
      break;
    case 'Maturity / Ripening':
      kc = 0.60;
      stageDays = 5;
      break;
  }

  // Baseline ET0 approx 5 mm/day
  const et0 = 5.0;
  const netDailyWaterMm = et0 * kc;

  // Irrigation system efficiency
  let efficiency = 0.45; // Flood
  if (input.irrigationMethod === 'Drip Irrigation') efficiency = 0.90;
  if (input.irrigationMethod === 'Sprinkler System') efficiency = 0.75;

  // Gross water depth needed per day (mm)
  const grossDailyWaterMm = netDailyWaterMm / efficiency;
  const grossDailyWaterLiters = Math.round(grossDailyWaterMm * LITERS_PER_ACRE_MM * areaAcres);

  // Water needed per flood irrigation equivalent for comparison
  const floodWaterLiters = Math.round((netDailyWaterMm / 0.45) * LITERS_PER_ACRE_MM * areaAcres);
  const waterSavedLiters = Math.max(0, floodWaterLiters - grossDailyWaterLiters);

  // Motor discharge estimation: 1 HP ~ 150 Liters/minute = 9,000 Liters/hour
  const pumpHp = Math.max(1, input.pumpMotorHp || 3);
  const dischargeLitersPerHour = pumpHp * 9000;
  const recommendedPumpHours = Number((grossDailyWaterLiters / dischargeLitersPerHour).toFixed(1));

  let soilMoistureTip = 'Maintain optimum field capacity. Avoid waterlogging during vegetative stages.';
  if (input.soilType.includes('Black')) {
    soilMoistureTip = 'Black cotton soils have high water retention. Extend interval between waterings to prevent root asphyxiation.';
  } else if (input.soilType.includes('Sandy')) {
    soilMoistureTip = 'Sandy soils drain fast. Adopt frequent light irrigations (every 2-3 days) or drip emitters.';
  }

  return {
    waterRequiredLitersPerDay: grossDailyWaterLiters,
    waterRequiredMm: Number(grossDailyWaterMm.toFixed(2)),
    efficiencyPct: Math.round(efficiency * 100),
    waterSavedVsFloodLiters: waterSavedLiters,
    recommendedPumpHours: Math.max(0.5, recommendedPumpHours),
    scheduleFrequencyDays: stageDays,
    soilMoistureTip,
  };
}

/**
 * Soil Health Card Interpreter
 * Evaluates pH, EC, Organic Carbon, N, P, K and provides ratings & soil amendments.
 */
export function calculateSoilHealthStatus(input: SoilTestInput): SoilHealthResult {
  const nutrients: SoilNutrientRating[] = [];

  // 1. Soil pH evaluation
  let phStatus: SoilHealthResult['phStatus'] = 'Neutral (Optimal)';
  let phRecommendation = 'Soil reaction is ideal for nutrient absorption. Maintain organic matter.';
  if (input.ph < 5.5) {
    phStatus = 'Strongly Acidic';
    phRecommendation = 'Apply Agricultural Lime (CaCO3) @ 1.5 - 2.0 tonnes/acre to neutralize acidity and unlock Phosphorus.';
  } else if (input.ph < 6.5) {
    phStatus = 'Moderately Acidic';
    phRecommendation = 'Apply Dolomite or Wood Ash @ 500 kg/acre and avoid acidic fertilizers like Ammonium Sulphate.';
  } else if (input.ph > 8.5) {
    phStatus = 'Saline / Alkaline';
    phRecommendation = 'Apply Agricultural Gypsum (CaSO4·2H2O) @ 1.5 - 2 tonnes/acre followed by flushing irrigation to leach out sodium.';
  } else if (input.ph > 7.8) {
    phStatus = 'Moderately Alkaline';
    phRecommendation = 'Incorporate green manure (Dhaincha/Sunhemp) and sulfur powder to gradually lower soil pH.';
  }

  // 2. Organic Carbon (OC %)
  let ocStatus: 'Low' | 'Medium' | 'High' = 'Medium';
  if (input.organicCarbonPct < 0.5) ocStatus = 'Low';
  else if (input.organicCarbonPct > 0.75) ocStatus = 'High';

  nutrients.push({
    nutrient: 'Organic Carbon (OC)',
    value: input.organicCarbonPct,
    unit: '%',
    status: ocStatus === 'Low' ? 'Deficient' : ocStatus === 'Medium' ? 'Medium / Optimal' : 'High',
    idealRange: '0.50% - 0.75%',
    color: ocStatus === 'Low' ? 'text-amber-600' : 'text-emerald-600',
  });

  // 3. Available Nitrogen (kg/ha)
  // Low < 280, Medium 280-560, High > 560
  let nStatus: SoilNutrientRating['status'] = 'Medium / Optimal';
  if (input.nitrogenKgHa < 280) nStatus = 'Deficient';
  else if (input.nitrogenKgHa > 560) nStatus = 'High';
  nutrients.push({
    nutrient: 'Available Nitrogen (N)',
    value: input.nitrogenKgHa,
    unit: 'kg/ha',
    status: nStatus,
    idealRange: '280 - 560 kg/ha',
    color: nStatus === 'Deficient' ? 'text-red-600' : nStatus === 'High' ? 'text-blue-600' : 'text-emerald-600',
  });

  // 4. Available Phosphorus (kg/ha)
  // Low < 23, Medium 23-56, High > 56
  let pStatus: SoilNutrientRating['status'] = 'Medium / Optimal';
  if (input.phosphorusKgHa < 23) pStatus = 'Deficient';
  else if (input.phosphorusKgHa > 56) pStatus = 'High';
  nutrients.push({
    nutrient: 'Available Phosphorus (P)',
    value: input.phosphorusKgHa,
    unit: 'kg/ha',
    status: pStatus,
    idealRange: '23 - 56 kg/ha',
    color: pStatus === 'Deficient' ? 'text-red-600' : pStatus === 'High' ? 'text-blue-600' : 'text-emerald-600',
  });

  // 5. Available Potassium (kg/ha)
  // Low < 140, Medium 140-280, High > 280
  let kStatus: SoilNutrientRating['status'] = 'Medium / Optimal';
  if (input.potassiumKgHa < 140) kStatus = 'Deficient';
  else if (input.potassiumKgHa > 280) kStatus = 'High';
  nutrients.push({
    nutrient: 'Available Potassium (K)',
    value: input.potassiumKgHa,
    unit: 'kg/ha',
    status: kStatus,
    idealRange: '140 - 280 kg/ha',
    color: kStatus === 'Deficient' ? 'text-red-600' : kStatus === 'High' ? 'text-blue-600' : 'text-emerald-600',
  });

  // Electrical Conductivity (EC dS/m) - Normal < 1.0, Critical 1.0-2.0, Injurious > 2.0
  nutrients.push({
    nutrient: 'Electrical Conductivity (EC)',
    value: input.electricalConductivity,
    unit: 'dS/m',
    status: input.electricalConductivity < 1.0 ? 'Medium / Optimal' : input.electricalConductivity <= 2.0 ? 'High' : 'Excessive',
    idealRange: '< 1.0 dS/m',
    color: input.electricalConductivity < 1.0 ? 'text-emerald-600' : 'text-amber-600',
  });

  // Calculate Health Score (out of 100)
  let score = 50;
  if (input.ph >= 6.5 && input.ph <= 7.5) score += 20;
  else if (input.ph >= 6.0 && input.ph <= 8.0) score += 10;

  if (ocStatus === 'High') score += 15;
  else if (ocStatus === 'Medium') score += 10;

  if (nStatus === 'Medium / Optimal') score += 5;
  if (pStatus === 'Medium / Optimal') score += 5;
  if (kStatus === 'Medium / Optimal') score += 5;

  const soilAmendments: string[] = [
    phRecommendation,
    ocStatus === 'Low'
      ? 'Apply 4-5 tonnes/acre of well-rotted FYM or grow Dhaincha as green manure crop before Kharif sowing.'
      : 'Maintain organic carbon by incorporating crop residues instead of burning straw.',
  ];

  if (nStatus === 'Deficient') {
    soilAmendments.push('Increase Nitrogen dosage by 25% or apply Neem-Coated Urea in 3 split doses.');
  }
  if (pStatus === 'Deficient') {
    soilAmendments.push('Apply Single Super Phosphate (SSP) along with PSB (Phosphorus Solubilizing Bacteria).');
  }

  const cropRecommendations: string[] = [];
  if (input.ph >= 6.0 && input.ph <= 7.8) {
    cropRecommendations.push('Wheat', 'Paddy', 'Soybean', 'Maize', 'Vegetables');
  } else if (input.ph > 7.8) {
    cropRecommendations.push('Cotton', 'Mustard', 'Barley', 'Sugarbeet');
  } else {
    cropRecommendations.push('Potato', 'Tea', 'Millets', 'Groundnut');
  }

  return {
    phStatus,
    phRecommendation,
    organicCarbonStatus: ocStatus,
    nutrients,
    overallHealthScore: Math.min(100, Math.max(20, score)),
    soilAmendments,
    cropRecommendations,
  };
}

/**
 * Crop Recommender scoring engine
 */
export function recommendCrops(
  input: CropRecommendationInput,
  cropCatalog: CropInfo[]
): CropRecommendationResult[] {
  const scored = cropCatalog.map((crop) => {
    let score = 30; // base score
    const reasons: string[] = [];
    const tips: string[] = [];

    // 1. Soil match
    const soilMatch = crop.suitableSoils.some((s) => s.toLowerCase().includes(input.soilType.toLowerCase()) || input.soilType.toLowerCase().includes(s.toLowerCase()));
    if (soilMatch) {
      score += 25;
      reasons.push(`Naturally thrives in ${input.soilType} soil with good drainage.`);
    } else {
      score -= 10;
      tips.push(`Requires soil conditioning and organic manure addition for ${input.soilType} soil.`);
    }

    // 2. Season match
    if (crop.suitableSeasons.includes(input.season)) {
      score += 25;
      reasons.push(`Optimal sowing season: ${input.season} climate matches crop vegetative cycle.`);
    } else {
      score -= 20;
      tips.push(`Not standard for ${input.season} season; requires controlled micro-climate or greenhouse.`);
    }

    // 3. Temperature tolerance
    if (input.temperature >= crop.tempRange[0] && input.temperature <= crop.tempRange[1]) {
      score += 10;
      reasons.push(`Temperature ${input.temperature}°C lies in optimum window (${crop.tempRange[0]}-${crop.tempRange[1]}°C).`);
    } else {
      score -= 10;
      tips.push(`Current temperature (${input.temperature}°C) is outside typical window (${crop.tempRange[0]}-${crop.tempRange[1]}°C).`);
    }

    // 4. Rainfall match
    if (input.rainfall >= crop.rainfallRange[0] && input.rainfall <= crop.rainfallRange[1]) {
      score += 10;
      reasons.push(`Rainfall pattern (${input.rainfall} mm) provides adequate moisture.`);
    } else if (input.rainfall < crop.rainfallRange[0]) {
      score -= 5;
      tips.push(`Supplementary irrigation of ~${crop.waterRequirementMm}mm required due to low rainfall.`);
    }

    // Cap between 15 and 98
    const finalScore = Math.min(98, Math.max(15, score));

    return {
      crop,
      suitabilityScore: finalScore,
      reasons,
      tips,
    };
  });

  return scored.sort((a, b) => b.suitabilityScore - a.suitabilityScore);
}

/**
 * Farm Ledger (Krushi Khata) Financial Calculator
 */
export function calculateLedgerFinancials(entries: LedgerEntry[], landAreaAcres: number = 1) {
  let totalIncome = 0;
  let totalExpense = 0;
  const categoryBreakdown: Record<string, number> = {};

  entries.forEach((e) => {
    if (e.type === 'income') {
      totalIncome += e.amount;
    } else {
      totalExpense += e.amount;
      categoryBreakdown[e.category] = (categoryBreakdown[e.category] || 0) + e.amount;
    }
  });

  const netProfit = totalIncome - totalExpense;
  const roiPct = totalExpense > 0 ? Number(((netProfit / totalExpense) * 100).toFixed(1)) : 0;
  const costPerAcre = landAreaAcres > 0 ? Number((totalExpense / landAreaAcres).toFixed(0)) : totalExpense;
  const profitPerAcre = landAreaAcres > 0 ? Number((netProfit / landAreaAcres).toFixed(0)) : netProfit;

  return {
    totalIncome,
    totalExpense,
    netProfit,
    roiPct,
    costPerAcre,
    profitPerAcre,
    categoryBreakdown,
  };
}
