import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateFarmFinancialAnalytics,
  calculateNetMandiSellingValue,
  generateDailyFarmPlan,
  getStageProgressPct,
} from './farmIntelligence.ts';
import type { FarmCropCycle, FarmerFarmProfile, LedgerEntry, WeatherData } from '../types/index.ts';

test('calculateFarmFinancialAnalytics computes crop breakdown, cost per acre, and break-even price accurately', () => {
  const entries: LedgerEntry[] = [
    {
      id: '1',
      date: '2026-10-10',
      type: 'expense',
      crop: 'Wheat',
      category: 'Seeds',
      description: 'Wheat seed',
      amount: 4000,
    },
    {
      id: '2',
      date: '2026-10-15',
      type: 'expense',
      crop: 'Wheat',
      category: 'Fertilizers & Manure',
      description: 'DAP & Urea',
      amount: 6000,
    },
    {
      id: '3',
      date: '2026-11-01',
      type: 'income',
      crop: 'Wheat',
      category: 'Crop Harvest Sale',
      description: 'Mandi sale',
      amount: 50000,
      quantity: '20 Qtl',
      quantityQuintals: 20,
    },
  ];

  const crops: FarmCropCycle[] = [
    {
      id: 'c1',
      cropName: 'Wheat',
      sowingDate: '2026-10-05',
      cultivatedArea: 2,
      areaUnit: 'Acres',
      currentStage: 'Vegetative Growth',
    },
  ];

  const res = calculateFarmFinancialAnalytics(entries, crops, 5);
  assert.equal(res.totalIncome, 50000);
  assert.equal(res.totalExpense, 10000);
  assert.equal(res.netProfit, 40000);
  assert.equal(res.costPerAcreOverall, 2000);
  assert.equal(res.revenuePerAcreOverall, 10000);
  assert.equal(res.cropBreakdown.length, 1);
  assert.equal(res.cropBreakdown[0].costPerAcre, 5000);
  assert.equal(res.cropBreakdown[0].breakEvenPricePerQtl, 500);
  assert.equal(res.monthlyCashflow.length, 2);
  assert.equal(res.expenseCategories.length, 2);
});

test('calculateNetMandiSellingValue subtracts transport and other costs cleanly', () => {
  const res = calculateNetMandiSellingValue(2500, 10, 1200, 300);
  assert.equal(res.grossRevenue, 25000);
  assert.equal(res.totalDeductions, 1500);
  assert.equal(res.netRealization, 23500);
  assert.equal(res.effectiveRatePerQtl, 2350);
});

test('generateDailyFarmPlan adapts to high rainfall weather and active crop stage without fabricating data', () => {
  const profile: FarmerFarmProfile = {
    preferredName: 'Ramesh',
    state: 'Maharashtra',
    district: 'Pune',
    village: 'Baramati',
    preferredLanguage: 'en',
    totalLandArea: 4,
    landAreaUnit: 'Acres',
    soilType: 'Black (Regur)',
    irrigationMethod: 'Drip Irrigation',
    waterAvailability: 'Moderate',
    farmingType: 'Integrated (Mixed)',
    mainCrops: ['Wheat'],
  };

  const crops: FarmCropCycle[] = [
    {
      id: 'c1',
      cropName: 'Wheat',
      sowingDate: '2026-10-15',
      cultivatedArea: 2.5,
      areaUnit: 'Acres',
      currentStage: 'Flowering / Pollination',
    },
  ];

  const rainyWeather: WeatherData = {
    city: 'Pune',
    state: 'Maharashtra',
    temp: 27,
    feelsLike: 28,
    condition: 'Rain Showers',
    humidity: 82,
    windSpeedKmH: 14,
    rainfallProbability: 75,
    uvIndex: 4,
    source: 'live-open-meteo',
    forecast: [],
    farmingAdvisory: [],
  };

  const plan = generateDailyFarmPlan({
    profile,
    crops,
    weather: rainyWeather,
    tasks: [],
    ledgerEntries: [],
    now: new Date('2026-11-25T08:00:00Z'),
  });

  assert.ok(plan.some((item) => item.id === 'dec-weather-rain' && item.priority === 'High'));
  assert.ok(plan.some((item) => item.relevantCrop === 'Wheat' && item.category === 'Monitoring'));
  assert.equal(getStageProgressPct('Harvested'), 100);
});
