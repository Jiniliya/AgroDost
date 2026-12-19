/**
 * AgroDost 2.0 - Pure Farm Intelligence & Financial Analytics Engine
 * Deterministic, testable calculations strictly grounded in real farmer inputs.
 * Never fabricates missing data.
 */

import {
  CropCalendarTask,
  CropGrowthStage,
  FarmCropCycle,
  FarmDecisionItem,
  FarmerFarmProfile,
  LedgerEntry,
  WeatherData,
} from '../types';

export const CROP_STAGE_ORDER: CropGrowthStage[] = [
  'Land Preparation',
  'Sowing / Nursery',
  'Germination / Emergence',
  'Vegetative Growth',
  'Flowering / Pollination',
  'Fruiting / Grain Filling',
  'Maturity / Ready for Harvest',
  'Harvested',
];

export function getStageProgressPct(stage: CropGrowthStage): number {
  const idx = CROP_STAGE_ORDER.indexOf(stage);
  if (idx <= 0) return 10;
  return Math.round(((idx + 1) / CROP_STAGE_ORDER.length) * 100);
}

export function getDaysSinceSowing(sowingDateIso: string, referenceDate: Date = new Date()): number | null {
  if (!sowingDateIso) return null;
  const parsed = new Date(sowingDateIso);
  if (Number.isNaN(parsed.getTime())) return null;
  const diffMs = referenceDate.getTime() - parsed.getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

export interface CropFinancialSummary {
  crop: string;
  income: number;
  expense: number;
  netProfit: number;
  areaAcres: number | null;
  costPerAcre: number | null;
  revenuePerAcre: number | null;
  recordedQuintals: number;
  breakEvenPricePerQtl: number | null;
}

export interface MonthlyCashflowPoint {
  monthKey: string;
  label: string;
  income: number;
  expense: number;
  net: number;
}

export interface ExpenseCategoryBreakdown {
  category: string;
  amount: number;
  percentage: number;
}

export interface FarmFinancialAnalytics {
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
  profitMarginPct: number | null;
  costPerAcreOverall: number | null;
  revenuePerAcreOverall: number | null;
  cropBreakdown: CropFinancialSummary[];
  monthlyCashflow: MonthlyCashflowPoint[];
  expenseCategories: ExpenseCategoryBreakdown[];
}

function toAcres(area: number, unit: FarmCropCycle['areaUnit']): number {
  if (!Number.isFinite(area) || area <= 0) return 0;
  if (unit === 'Hectares') return area * 2.47105;
  if (unit === 'Guntha') return area / 40;
  if (unit === 'Bigha') return area * 0.625;
  return area;
}

export function calculateFarmFinancialAnalytics(
  entries: LedgerEntry[],
  crops: FarmCropCycle[],
  totalFarmAcres?: number
): FarmFinancialAnalytics {
  const totalIncome = entries
    .filter((e) => e.type === 'income')
    .reduce((sum, e) => sum + (Number.isFinite(e.amount) ? e.amount : 0), 0);

  const totalExpense = entries
    .filter((e) => e.type === 'expense')
    .reduce((sum, e) => sum + (Number.isFinite(e.amount) ? e.amount : 0), 0);

  const netProfit = totalIncome - totalExpense;
  const profitMarginPct =
    totalIncome > 0 ? Math.round((netProfit / totalIncome) * 1000) / 10 : null;

  const validFarmAcres =
    totalFarmAcres && Number.isFinite(totalFarmAcres) && totalFarmAcres > 0
      ? totalFarmAcres
      : null;

  const costPerAcreOverall = validFarmAcres
    ? Math.round(totalExpense / validFarmAcres)
    : null;
  const revenuePerAcreOverall = validFarmAcres
    ? Math.round(totalIncome / validFarmAcres)
    : null;

  // Map crop areas from active crop cycles
  const cropAreaMap = new Map<string, number>();
  crops.forEach((c) => {
    const key = c.cropName.trim().toLowerCase();
    const acres = toAcres(c.cultivatedArea, c.areaUnit);
    if (acres > 0) {
      cropAreaMap.set(key, (cropAreaMap.get(key) || 0) + acres);
    }
  });

  // Group entries by crop
  const cropMap = new Map<
    string,
    { label: string; income: number; expense: number; quintals: number }
  >();

  entries.forEach((e) => {
    const cropLabel = (e.crop || 'General Farm').trim();
    const key = cropLabel.toLowerCase();
    const current = cropMap.get(key) || {
      label: cropLabel,
      income: 0,
      expense: 0,
      quintals: 0,
    };
    if (e.type === 'income') {
      current.income += e.amount;
    } else {
      current.expense += e.amount;
    }
    if (e.quantityQuintals && e.quantityQuintals > 0) {
      current.quintals += e.quantityQuintals;
    } else if (e.quantity) {
      const match = e.quantity.match(/(\d+(?:\.\d+)?)\s*(?:qtl|quintal)/i);
      if (match) {
        current.quintals += Number(match[1]);
      }
    }
    cropMap.set(key, current);
  });

  const cropBreakdown: CropFinancialSummary[] = Array.from(cropMap.entries())
    .map(([key, item]) => {
      const area = cropAreaMap.get(key) || null;
      return {
        crop: item.label,
        income: Math.round(item.income),
        expense: Math.round(item.expense),
        netProfit: Math.round(item.income - item.expense),
        areaAcres: area ? Math.round(area * 100) / 100 : null,
        costPerAcre: area && area > 0 ? Math.round(item.expense / area) : null,
        revenuePerAcre: area && area > 0 ? Math.round(item.income / area) : null,
        recordedQuintals: Math.round(item.quintals * 100) / 100,
        breakEvenPricePerQtl:
          item.quintals > 0 && item.expense > 0
            ? Math.round(item.expense / item.quintals)
            : null,
      };
    })
    .sort((a, b) => b.income + b.expense - (a.income + a.expense));

  // Monthly cashflow trend
  const monthMap = new Map<string, { income: number; expense: number }>();
  entries.forEach((e) => {
    const monthKey = /^\d{4}-\d{2}/.test(e.date) ? e.date.slice(0, 7) : 'Other';
    const current = monthMap.get(monthKey) || { income: 0, expense: 0 };
    if (e.type === 'income') current.income += e.amount;
    else current.expense += e.amount;
    monthMap.set(monthKey, current);
  });

  const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyCashflow: MonthlyCashflowPoint[] = Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([monthKey, val]) => {
      let label = monthKey;
      if (/^\d{4}-\d{2}$/.test(monthKey)) {
        const [yr, mo] = monthKey.split('-');
        const moIdx = Number(mo) - 1;
        label = `${MONTH_NAMES[moIdx] || mo} ${yr.slice(2)}`;
      }
      return {
        monthKey,
        label,
        income: Math.round(val.income),
        expense: Math.round(val.expense),
        net: Math.round(val.income - val.expense),
      };
    });

  // Expense categories
  const catMap = new Map<string, number>();
  entries
    .filter((e) => e.type === 'expense')
    .forEach((e) => {
      catMap.set(e.category, (catMap.get(e.category) || 0) + e.amount);
    });

  const expenseCategories: ExpenseCategoryBreakdown[] = Array.from(catMap.entries())
    .map(([category, amount]) => ({
      category,
      amount: Math.round(amount),
      percentage: totalExpense > 0 ? Math.round((amount / totalExpense) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  return {
    totalIncome: Math.round(totalIncome),
    totalExpense: Math.round(totalExpense),
    netProfit: Math.round(netProfit),
    profitMarginPct,
    costPerAcreOverall,
    revenuePerAcreOverall,
    cropBreakdown,
    monthlyCashflow,
    expenseCategories,
  };
}

export interface NetMandiSellingResult {
  grossRevenue: number;
  totalDeductions: number;
  netRealization: number;
  effectiveRatePerQtl: number;
}

export function calculateNetMandiSellingValue(
  modalPricePerQtl: number,
  quantityQtl: number,
  transportCostInr: number,
  otherCostsInr: number = 0
): NetMandiSellingResult {
  const safePrice = Math.max(0, Number.isFinite(modalPricePerQtl) ? modalPricePerQtl : 0);
  const safeQty = Math.max(0, Number.isFinite(quantityQtl) ? quantityQtl : 0);
  const safeTransport = Math.max(0, Number.isFinite(transportCostInr) ? transportCostInr : 0);
  const safeOther = Math.max(0, Number.isFinite(otherCostsInr) ? otherCostsInr : 0);

  const grossRevenue = Math.round(safePrice * safeQty);
  const totalDeductions = Math.round(safeTransport + safeOther);
  const netRealization = grossRevenue - totalDeductions;
  const effectiveRatePerQtl = safeQty > 0 ? Math.round(netRealization / safeQty) : 0;

  return {
    grossRevenue,
    totalDeductions,
    netRealization,
    effectiveRatePerQtl,
  };
}

export function generateDailyFarmPlan(params: {
  profile: FarmerFarmProfile;
  crops: FarmCropCycle[];
  weather: WeatherData | null;
  tasks: CropCalendarTask[];
  ledgerEntries: LedgerEntry[];
  now?: Date;
}): FarmDecisionItem[] {
  const { profile, crops, weather, tasks, ledgerEntries, now = new Date() } = params;
  const items: FarmDecisionItem[] = [];
  const generatedAt = now.toISOString();

  // 1. Weather-grounded advisories (only when weather data actually exists)
  if (weather) {
    const weatherSource =
      weather.source === 'live-open-meteo'
        ? 'Live Open-Meteo Forecast'
        : weather.source === 'cached-open-meteo'
        ? 'Cached Weather Forecast'
        : 'Regional Reference Weather';

    if (weather.rainfallProbability >= 50) {
      items.push({
        id: 'dec-weather-rain',
        recommendation: 'Hold foliar spraying and open-field fertilizer broadcasting today.',
        reason: `Rainfall probability is ${weather.rainfallProbability}% in ${weather.city}, which can wash away sprays and leach surface nutrients.`,
        relevantCrop: crops[0]?.cropName || 'All Active Fields',
        priority: 'High',
        category: 'Weather',
        supportingInfo: `Temp ${weather.temp}°C · Humidity ${weather.humidity}% · Wind ${weather.windSpeedKmH} km/h`,
        source: weatherSource,
        generatedAt,
        actionTab: 'weather-advisory',
      });
    } else if (weather.windSpeedKmH >= 16) {
      items.push({
        id: 'dec-weather-wind',
        recommendation: 'Delay pesticide/foliar spraying until early morning calm winds.',
        reason: `Wind speed is ${weather.windSpeedKmH} km/h, which increases spray drift and reduces leaf coverage.`,
        relevantCrop: crops[0]?.cropName || 'All Active Fields',
        priority: 'Medium',
        category: 'Weather',
        supportingInfo: `Target spraying window: wind under 12 km/h and rain probability under 30%.`,
        source: weatherSource,
        generatedAt,
        actionTab: 'weather-advisory',
      });
    } else if (weather.temp >= 35 && weather.rainfallProbability < 25) {
      items.push({
        id: 'dec-weather-heat',
        recommendation: 'Schedule light evening irrigation to reduce crop heat stress.',
        reason: `High daytime temperature (${weather.temp}°C) with low rain probability (${weather.rainfallProbability}%) accelerates soil evaporation.`,
        relevantCrop: crops[0]?.cropName || 'Standing Crops',
        priority: 'High',
        category: 'Weather',
        supportingInfo: `Irrigation method: ${profile.irrigationMethod || 'Not specified'}`,
        source: weatherSource,
        generatedAt,
        actionTab: 'irrigation-calc',
      });
    } else {
      items.push({
        id: 'dec-weather-clear',
        recommendation: 'Weather window is favorable for scheduled field scouting and timely sprays.',
        reason: `Moderate temperature (${weather.temp}°C), wind ${weather.windSpeedKmH} km/h, and low rain chance (${weather.rainfallProbability}%).`,
        relevantCrop: crops[0]?.cropName || 'Active Plots',
        priority: 'Routine',
        category: 'Weather',
        supportingInfo: `Location: ${weather.city}, ${weather.state}`,
        source: weatherSource,
        generatedAt,
        actionTab: 'weather-advisory',
      });
    }
  } else {
    items.push({
      id: 'dec-weather-missing',
      recommendation: 'Fetch local weather in Weather Advisory to unlock weather-aware spray & irrigation checks.',
      reason: 'No live or cached forecast is loaded yet for your village or district.',
      relevantCrop: 'Whole Farm',
      priority: 'Medium',
      category: 'Reminder',
      supportingInfo: 'Open Weather Advisory and tap GPS or select your region.',
      source: 'Profile Check',
      generatedAt,
      actionTab: 'weather-advisory',
    });
  }

  // 2. Active crop stage-based recommendations
  const activeCrops = crops.filter((c) => c.currentStage !== 'Harvested');
  if (activeCrops.length === 0) {
    items.push({
      id: 'dec-add-crops',
      recommendation: 'Add your active crop cycles in My Farm for stage-specific tracking.',
      reason: 'No active crop records are saved yet, so stage-based reminders cannot be tailored.',
      relevantCrop: 'My Farm Setup',
      priority: 'Medium',
      category: 'Reminder',
      supportingInfo: 'Record crop name, sowing date, area, and growth stage.',
      source: 'Farm Profile State',
      generatedAt,
      actionTab: 'my-farm',
    });
  } else {
    activeCrops.slice(0, 2).forEach((crop) => {
      const das = getDaysSinceSowing(crop.sowingDate, now);
      const dasText = das !== null ? `${das} days after sowing` : 'Sowing date not set';

      if (crop.currentStage === 'Flowering / Pollination' || crop.currentStage === 'Fruiting / Grain Filling') {
        items.push({
          id: `dec-crop-${crop.id}`,
          recommendation: `Maintain uniform soil moisture and inspect ${crop.cropName} for pest/fungal pressure.`,
          reason: `${crop.currentStage} is highly sensitive to water stress and sucking pests.`,
          relevantCrop: crop.cropName,
          priority: 'High',
          category: 'Monitoring',
          supportingInfo: `${crop.cultivatedArea} ${crop.areaUnit} · ${dasText}`,
          source: 'Active Crop Cycle',
          generatedAt,
          actionTab: 'leaf-scanner',
        });
      } else if (crop.currentStage === 'Maturity / Ready for Harvest') {
        items.push({
          id: `dec-crop-${crop.id}`,
          recommendation: `Compare nearby APMC mandi rates and plan harvest logistics for ${crop.cropName}.`,
          reason: `Crop is marked at Maturity / Ready for Harvest (${dasText}).`,
          relevantCrop: crop.cropName,
          priority: 'High',
          category: 'Activity',
          supportingInfo: `${crop.cultivatedArea} ${crop.areaUnit}${crop.expectedHarvestDate ? ` · Target harvest ${crop.expectedHarvestDate}` : ''}`,
          source: 'Active Crop Cycle',
          generatedAt,
          actionTab: 'mandi-prices',
        });
      } else {
        items.push({
          id: `dec-crop-${crop.id}`,
          recommendation: `Inspect ${crop.cropName} stand vigor and check scheduled nutrient dosage.`,
          reason: `Currently in ${crop.currentStage} (${dasText}). Early scouting prevents yield loss.`,
          relevantCrop: crop.cropName,
          priority: 'Medium',
          category: 'Activity',
          supportingInfo: `${crop.cultivatedArea} ${crop.areaUnit} · Soil: ${profile.soilType || 'Not set'}`,
          source: 'Active Crop Cycle',
          generatedAt,
          actionTab: 'fertilizer-calc',
        });
      }
    });
  }

  // 3. Pending Crop Calendar task reminder
  const pendingTasks = tasks.filter((t) => !t.completed);
  if (pendingTasks.length > 0) {
    const nextTask = pendingTasks[0];
    items.push({
      id: `dec-task-${nextTask.id}`,
      recommendation: `Next scheduled activity: ${nextTask.activity}`,
      reason: `${nextTask.stageName} (${nextTask.daysAfterSowing}) is still pending in your Crop Calendar.`,
      relevantCrop: nextTask.crop,
      priority: 'Medium',
      category: 'Reminder',
      supportingInfo: nextTask.details,
      source: 'Crop Calendar',
      generatedAt,
      actionTab: 'crop-calendar',
    });
  }

  // 4. Financial awareness from actual Farm Ledger
  if (ledgerEntries.length > 0) {
    const fin = calculateFarmFinancialAnalytics(ledgerEntries, crops, profile.totalLandArea);
    if (fin.netProfit < 0) {
      items.push({
        id: 'dec-finance-alert',
        recommendation: 'Review seasonal input expenditure against expected harvest value.',
        reason: `Recorded expenses (₹${fin.totalExpense.toLocaleString('en-IN')}) currently exceed recorded income (₹${fin.totalIncome.toLocaleString('en-IN')}).`,
        relevantCrop: fin.cropBreakdown[0]?.crop || 'Farm Ledger',
        priority: 'Medium',
        category: 'Finance',
        supportingInfo: 'Log upcoming sales or subsidy credits to track season break-even accurately.',
        source: 'Farm Ledger Records',
        generatedAt,
        actionTab: 'farm-ledger',
      });
    }
  }

  return items;
}
