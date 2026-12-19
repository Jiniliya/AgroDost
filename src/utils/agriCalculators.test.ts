import test from 'node:test';
import assert from 'node:assert/strict';
import {
  convertToAcres,
  calculateFertilizerDosage,
  calculateSeedRequirement,
  calculateIrrigationRequirement,
  calculateSoilHealthStatus,
  calculateLedgerFinancials,
  recommendCrops,
} from './agriCalculators';
import { CropInfo } from '../types';

test('unit conversion accurately converts Hectares and Gunthas to Acres', () => {
  assert.equal(convertToAcres(1, 'Acres'), 1);
  assert.equal(convertToAcres(2, 'Hectares'), 4.94);
  assert.equal(convertToAcres(40, 'Guntha'), 1.0);
  assert.equal(convertToAcres(0, 'Acres'), 0);
});

test('calculateFertilizerDosage calculates Urea, DAP and MOP bags for wheat', () => {
  const result = calculateFertilizerDosage({
    cropId: 'wheat',
    area: 2.5,
    areaUnit: 'Acres',
    soilType: 'Alluvial',
    applicationMethod: 'Basal & Split',
  });

  assert.equal(result.areaAcres, 2.5);
  // Wheat nutrient requirements exist
  assert.ok(result.nutrientRequirementKg.n > 0);
  assert.ok(result.nutrientRequirementKg.p > 0);
  assert.ok(result.nutrientRequirementKg.k > 0);
  // DAP, Urea, and MOP bags calculated and positive
  assert.ok(result.commercialFertilizersBags.dapBags > 0);
  assert.ok(result.commercialFertilizersBags.ureaBags > 0);
  assert.ok(result.commercialFertilizersBags.mopBags > 0);
  // 3-stage schedule returned
  assert.equal(result.applicationSchedule.length, 3);
});

test('calculateSeedRequirement computes total seeds and plant population correctly', () => {
  const result = calculateSeedRequirement({
    cropId: 'wheat',
    area: 1,
    areaUnit: 'Acres',
    germinationPct: 85,
    seedPurityPct: 95,
  });

  assert.equal(result.cropName, 'Wheat');
  assert.ok(result.totalSeedKg > 35 && result.totalSeedKg < 45);
  assert.ok(result.estimatedPlantPopulation > 100000);
  assert.ok(result.seedBags10kg >= 4);
});

test('calculateIrrigationRequirement computes water savings with Drip over Flood', () => {
  const dripResult = calculateIrrigationRequirement({
    cropId: 'cotton',
    area: 2,
    soilType: 'Black (Regur)',
    growthStage: 'Flowering / Pod Development',
    irrigationMethod: 'Drip Irrigation',
    pumpMotorHp: 5,
  });

  const floodResult = calculateIrrigationRequirement({
    cropId: 'cotton',
    area: 2,
    soilType: 'Black (Regur)',
    growthStage: 'Flowering / Pod Development',
    irrigationMethod: 'Surface / Furrow / Flood',
    pumpMotorHp: 5,
  });

  assert.equal(dripResult.efficiencyPct, 90);
  assert.equal(floodResult.efficiencyPct, 45);
  assert.ok(dripResult.waterRequiredLitersPerDay < floodResult.waterRequiredLitersPerDay);
  assert.ok(dripResult.waterSavedVsFloodLiters > 0);
  assert.ok(dripResult.recommendedPumpHours > 0);
});

test('calculateSoilHealthStatus correctly identifies soil acidity and provides amendments', () => {
  const acidicTest = calculateSoilHealthStatus({
    ph: 5.2,
    electricalConductivity: 0.6,
    organicCarbonPct: 0.4,
    nitrogenKgHa: 210,
    phosphorusKgHa: 18,
    potassiumKgHa: 130,
  });

  assert.equal(acidicTest.phStatus, 'Strongly Acidic');
  assert.equal(acidicTest.organicCarbonStatus, 'Low');
  assert.ok(acidicTest.phRecommendation.includes('Lime'));
  assert.ok(acidicTest.overallHealthScore < 70);

  const neutralOptimalTest = calculateSoilHealthStatus({
    ph: 7.0,
    electricalConductivity: 0.5,
    organicCarbonPct: 0.8,
    nitrogenKgHa: 350,
    phosphorusKgHa: 35,
    potassiumKgHa: 220,
  });

  assert.equal(neutralOptimalTest.phStatus, 'Neutral (Optimal)');
  assert.equal(neutralOptimalTest.organicCarbonStatus, 'High');
  assert.ok(neutralOptimalTest.overallHealthScore >= 80);
});

test('calculateLedgerFinancials calculates profit, ROI and expense breakdown', () => {
  const entries = [
    { id: '1', date: '2026-05-10', type: 'expense' as const, crop: 'Wheat', category: 'Seeds' as const, description: 'Certified seeds', amount: 4000 },
    { id: '2', date: '2026-05-15', type: 'expense' as const, crop: 'Wheat', category: 'Fertilizers & Manure' as const, description: 'Urea and DAP', amount: 6000 },
    { id: '3', date: '2026-09-20', type: 'income' as const, crop: 'Wheat', category: 'Crop Harvest Sale' as const, description: 'Sold 25 quintals', amount: 55000 },
  ];

  const financials = calculateLedgerFinancials(entries, 2);

  assert.equal(financials.totalExpense, 10000);
  assert.equal(financials.totalIncome, 55000);
  assert.equal(financials.netProfit, 45000);
  assert.equal(financials.roiPct, 450);
  assert.equal(financials.costPerAcre, 5000);
  assert.equal(financials.profitPerAcre, 22500);
  assert.equal(financials.categoryBreakdown['Seeds'], 4000);
  assert.equal(financials.categoryBreakdown['Fertilizers & Manure'], 6000);
});

test('recommendCrops ranks suitable crops according to soil, season and climate', () => {
  const mockCrops: CropInfo[] = [
    {
      id: 'wheat',
      name: 'Wheat',
      localName: 'गेहूं',
      category: 'Cereal',
      suitableSoils: ['Alluvial', 'Clayey Loam'],
      suitableSeasons: ['Rabi'],
      tempRange: [10, 25],
      rainfallRange: [40, 100],
      optimalPh: [6.0, 7.5],
      nitrogenReq: 120,
      phosphorusReq: 60,
      potassiumReq: 40,
      durationDays: [110, 130],
      averageYieldQuintalPerAcre: [18, 24],
      estimatedMarketPriceQuintal: 2275,
      waterRequirementMm: 450,
      seedRateKgPerAcre: 40,
      rowSpacingCm: 22.5,
      plantSpacingCm: 5,
      description: 'Major staple rabi crop in Indo-Gangetic plains.',
    },
    {
      id: 'rice',
      name: 'Paddy / Rice',
      localName: 'धान',
      category: 'Cereal',
      suitableSoils: ['Clayey Loam', 'Alluvial'],
      suitableSeasons: ['Kharif'],
      tempRange: [22, 35],
      rainfallRange: [100, 200],
      optimalPh: [5.5, 7.0],
      nitrogenReq: 100,
      phosphorusReq: 50,
      potassiumReq: 50,
      durationDays: [120, 150],
      averageYieldQuintalPerAcre: [20, 28],
      estimatedMarketPriceQuintal: 2320,
      waterRequirementMm: 1200,
      seedRateKgPerAcre: 15,
      rowSpacingCm: 20,
      plantSpacingCm: 15,
      description: 'Major kharif staple cereal requiring standing water.',
    },
  ];

  const results = recommendCrops(
    {
      soilType: 'Alluvial',
      season: 'Rabi',
      rainfall: 60,
      temperature: 18,
      ph: 6.8,
    },
    mockCrops
  );

  assert.equal(results[0].crop.id, 'wheat');
  assert.ok(results[0].suitabilityScore > results[1].suitabilityScore);
});
