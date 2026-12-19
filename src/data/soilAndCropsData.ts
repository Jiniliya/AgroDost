/**
 * AgroDost - Soils & Crops Encyclopedia with Visual Picture Profiles
 */

export interface SoilProfile {
  id: string;
  nameEn: string;
  nameHi: string;
  nameMr: string;
  color: string;
  texture: string;
  phRange: string;
  waterHoldingCapacity: string;
  drainageRate: string;
  predominantMinerals: string[];
  deficientMinerals: string[];
  suitableCrops: string[];
  geographicalRegions: string;
  managementTips: string[];
  visualStyle: {
    bgGradient: string;
    textureClass: string;
    accentColor: string;
  };
}

export interface CropEncyclopediaItem {
  id: string;
  nameEn: string;
  nameHi: string;
  nameMr: string;
  botanicalName: string;
  category: string;
  season: 'Kharif' | 'Rabi' | 'Zaid';
  durationDays: string;
  optimalTemperature: string;
  annualRainfall: string;
  bestSoilType: string;
  optimalPh: string;
  averageYield: string;
  keyFeatures: string[];
  nutritionalValue: string;
  visualColor: string;
}

export const SOIL_PROFILES: SoilProfile[] = [
  {
    id: 'soil-alluvial',
    nameEn: 'Alluvial Soil',
    nameHi: 'जलोढ़ मिट्टी',
    nameMr: 'गाळाची माती',
    color: 'Light Grey to Ash Brown',
    texture: 'Loamy to Silty Clay, porous and friable',
    phRange: '6.5 - 8.0 (Neutral to Mildly Alkaline)',
    waterHoldingCapacity: 'Moderate to High',
    drainageRate: 'Well Drained',
    predominantMinerals: ['Potash (K2O)', 'Phosphoric Acid', 'Lime (CaO)', 'Humus'],
    deficientMinerals: ['Nitrogen', 'Available Phosphorus'],
    suitableCrops: ['Wheat', 'Paddy / Rice', 'Sugarcane', 'Maize', 'Mustard', 'Jute', 'Vegetables'],
    geographicalRegions: 'Indo-Gangetic-Brahmaputra plains (Punjab, Haryana, UP, Bihar, West Bengal), Coastal deltas of Mahanadi, Godavari, Krishna.',
    managementTips: [
      'Incorporate green manure (Dhaincha/Sunhemp) before Kharif to sustain nitrogen availability.',
      'Adopt micro-irrigation to prevent nutrient leaching in light sandy alluvial tracts.',
      'Apply balanced NPK fertilization with secondary sulphur supplementation.',
    ],
    visualStyle: {
      bgGradient: 'from-amber-100 via-stone-200 to-amber-200',
      textureClass: 'border-amber-300',
      accentColor: '#B45309',
    },
  },
  {
    id: 'soil-black',
    nameEn: 'Black Cotton Soil (Regur)',
    nameHi: 'काली मिट्टी (रेगुर)',
    nameMr: 'काळी कापसाची माती (रेगूर)',
    color: 'Deep Black to Chestnut Brown',
    texture: 'Clayey (Montmorillonite clay), sticky when wet, deep fissures when dry',
    phRange: '7.5 - 8.5 (Mildly to Moderately Alkaline)',
    waterHoldingCapacity: 'Exceptionally High',
    drainageRate: 'Slow / Poor Internal Drainage',
    predominantMinerals: ['Calcium Carbonate', 'Magnesium Carbonate', 'Potash', 'Iron Oxide', 'Alumina'],
    deficientMinerals: ['Nitrogen', 'Phosphorus', 'Organic Matter'],
    suitableCrops: ['Bt Cotton', 'Soybean', 'Chickpea (Gram)', 'Wheat', 'Sorghum (Jowar)', 'Sunflower'],
    geographicalRegions: 'Deccan Lava Plateau (Maharashtra, Madhya Pradesh, Gujarat, Northern Karnataka, Telangana, Andhra Pradesh).',
    managementTips: [
      'Avoid flood irrigation which causes water stagnation and root asphyxiation.',
      'Undertake deep summer ploughing to eradicate deep-rooted weeds and aerate soil fissures.',
      'Apply Agricultural Gypsum if exchangeable sodium percentage exceeds 8%.',
    ],
    visualStyle: {
      bgGradient: 'from-stone-800 via-stone-900 to-neutral-900',
      textureClass: 'border-stone-700',
      accentColor: '#1C1917',
    },
  },
  {
    id: 'soil-red-yellow',
    nameEn: 'Red & Yellow Soil',
    nameHi: 'लाल और पीली मिट्टी',
    nameMr: 'तांबडी आणि पिवळी माती',
    color: 'Red due to ferric oxide diffusion; Yellow when hydrated',
    texture: 'Sandy Loam on uplands to Clayey Loam in lowlands',
    phRange: '5.5 - 6.8 (Slightly Acidic to Neutral)',
    waterHoldingCapacity: 'Low to Moderate',
    drainageRate: 'High / Rapid Drainage',
    predominantMinerals: ['Iron (Ferric oxides)', 'Aluminium', 'Silica'],
    deficientMinerals: ['Nitrogen', 'Phosphorus', 'Potassium', 'Humus', 'Lime'],
    suitableCrops: ['Groundnut', 'Millets (Ragi, Bajra)', 'Tobacco', 'Pulses', 'Oilseeds', 'Potato'],
    geographicalRegions: 'Eastern & Southern Deccan Plateau (Tamil Nadu, Karnataka, Southern Odisha, Jharkhand, Chhota Nagpur).',
    managementTips: [
      'Heavy application of Farm Yard Manure (FYM) or Vermicompost (4-5 tonnes/acre) to improve water retention.',
      'Apply Agricultural Lime or Dolomite if soil pH falls below 5.8 to unlock phosphorus.',
      'Adopt contour bunding to arrest erosion on undulating slopes.',
    ],
    visualStyle: {
      bgGradient: 'from-orange-100 via-rose-100 to-amber-200',
      textureClass: 'border-rose-300',
      accentColor: '#BE123C',
    },
  },
  {
    id: 'soil-laterite',
    nameEn: 'Laterite Soil',
    nameHi: 'लेटराइट मिट्टी',
    nameMr: 'जांभी माती (लॅटराइट)',
    color: 'Rusty Reddish Brown (brick-like)',
    texture: 'Coarse, vesicular, hardens permanently on exposure to air',
    phRange: '4.5 - 5.5 (Acidic to Strongly Acidic)',
    waterHoldingCapacity: 'Very Low',
    drainageRate: 'Excessive / Leached',
    predominantMinerals: ['Iron Hydroxide', 'Bauxite Aluminium Residues'],
    deficientMinerals: ['Lime', 'Magnesium', 'Potash', 'Nitrogen', 'Phosphorus'],
    suitableCrops: ['Cashew Nut', 'Tea', 'Coffee', 'Rubber', 'Coconut', 'Arecanut', 'Tapioca'],
    geographicalRegions: 'High rainfall summit areas of Western Ghats (Konkan, Kerala, Karnataka, Goa), Meghalaya plateau.',
    managementTips: [
      'Mandatory liming (1.5 - 2 tonnes/acre) to neutralize aluminum toxicity and unlock phosphates.',
      'Maintain continuous vegetative mulch or cover crops to prevent surface crusting.',
      'Supplement with Rock Phosphate and slow-release organic fertilizers.',
    ],
    visualStyle: {
      bgGradient: 'from-red-200 via-amber-200 to-stone-200',
      textureClass: 'border-red-300',
      accentColor: '#B91C1C',
    },
  },
  {
    id: 'soil-clayey-loam',
    nameEn: 'Clayey Loam Soil',
    nameHi: 'चिकनी दोमट मिट्टी',
    nameMr: 'गाळाची चिकणमाती',
    color: 'Dark Brown to Greyish Loam',
    texture: 'Balanced clay (28-40%), silt, and sand particles',
    phRange: '6.5 - 7.5 (Optimal Neutral)',
    waterHoldingCapacity: 'High',
    drainageRate: 'Moderate',
    predominantMinerals: ['Available Nitrogen', 'Humus', 'Potassium', 'Calcium'],
    deficientMinerals: ['Zinc (in intensive cereal cropping)', 'Boron'],
    suitableCrops: ['Paddy / Rice', 'Wheat', 'Sugarcane', 'Soybean', 'Cotton', 'Vegetables'],
    geographicalRegions: 'River valleys, floodplains, and irrigated agricultural canal command areas across India.',
    managementTips: [
      'Maintain crumb soil structure by avoiding heavy tractor tillage when moisture is near saturation.',
      'Apply Zinc Sulphate (21%) @ 10 kg/acre to prevent Khaira disease in rice-wheat rotations.',
    ],
    visualStyle: {
      bgGradient: 'from-stone-200 via-amber-100 to-stone-300',
      textureClass: 'border-stone-400',
      accentColor: '#57534E',
    },
  },
  {
    id: 'soil-sandy-loam',
    nameEn: 'Sandy Loam Soil',
    nameHi: 'बलुई दोमट मिट्टी',
    nameMr: 'वाळूयुक्त पोयटा माती',
    color: 'Light Brown to Golden Sand',
    texture: 'Coarse sand grains (50-70%) mixed with silt and clay',
    phRange: '6.0 - 7.2 (Near Neutral)',
    waterHoldingCapacity: 'Low',
    drainageRate: 'Rapid',
    predominantMinerals: ['Silica Quartz', 'Potassium Feldspar'],
    deficientMinerals: ['Nitrogen', 'Organic Carbon', 'Micronutrients'],
    suitableCrops: ['Potato', 'Groundnut', 'Carrot', 'Radish', 'Watermelon', 'Maize', 'Mustard'],
    geographicalRegions: 'Semi-arid tracts of Rajasthan, Northern Gujarat, Southern Punjab, Haryana, Coastal sandy plains.',
    managementTips: [
      'Use Drip Irrigation with fertigation to deliver water and nutrients in frequent micro-doses.',
      'Apply organic mulch (straw/plastic mulch) to suppress evaporative moisture loss.',
      'Incorporate biochar or pressmud to build stable soil organic carbon.',
    ],
    visualStyle: {
      bgGradient: 'from-amber-50 via-yellow-100 to-amber-200',
      textureClass: 'border-amber-200',
      accentColor: '#D97706',
    },
  },
];

export const CROPS_ENCYCLOPEDIA: CropEncyclopediaItem[] = [
  {
    id: 'crop-wheat',
    nameEn: 'Wheat',
    nameHi: 'गेहूं',
    nameMr: 'गहू',
    botanicalName: 'Triticum aestivum',
    category: 'Cereal / Staple Grain',
    season: 'Rabi',
    durationDays: '110 - 135 Days',
    optimalTemperature: '12°C - 24°C',
    annualRainfall: '50 - 90 cm',
    bestSoilType: 'Alluvial & Clayey Loam',
    optimalPh: '6.0 - 7.5',
    averageYield: '18 - 25 Quintals / Acre',
    keyFeatures: [
      'Staple winter cereal requiring cool nights for vegetative tillering.',
      'Crown Root Initiation (CRI at 21 DAS) is the most critical irrigation stage.',
      'Responds generously to balanced 120:60:40 kg/ha NPK split doses.',
    ],
    nutritionalValue: 'Rich in carbohydrates, dietary fiber, gluten protein, B-vitamins, and minerals.',
    visualColor: '#D97706',
  },
  {
    id: 'crop-paddy',
    nameEn: 'Paddy / Rice',
    nameHi: 'धान (चावल)',
    nameMr: 'भात (धान)',
    botanicalName: 'Oryza sativa',
    category: 'Cereal / Wetland Crop',
    season: 'Kharif',
    durationDays: '115 - 145 Days',
    optimalTemperature: '22°C - 35°C',
    annualRainfall: '100 - 200 cm',
    bestSoilType: 'Clayey Loam & Deep Alluvial',
    optimalPh: '5.5 - 6.8',
    averageYield: '20 - 28 Quintals / Acre',
    keyFeatures: [
      'Requires puddled standing water (3-5 cm) during transplanting and tillering.',
      'System of Rice Intensification (SRI) saves up to 40% water with higher yields.',
      'Susceptible to blast and bacterial blight under heavy nitrogen over-fertilization.',
    ],
    nutritionalValue: 'Primary global caloric source; digestible complex carbohydrates, thiamine, and iron.',
    visualColor: '#059669',
  },
  {
    id: 'crop-cotton',
    nameEn: 'Bt Cotton',
    nameHi: 'कपास',
    nameMr: 'कापूस',
    botanicalName: 'Gossypium hirsutum',
    category: 'Cash Crop / Natural Fiber',
    season: 'Kharif',
    durationDays: '150 - 180 Days',
    optimalTemperature: '21°C - 35°C',
    annualRainfall: '50 - 100 cm',
    bestSoilType: 'Deep Black Cotton Soil (Regur)',
    optimalPh: '6.5 - 8.2',
    averageYield: '10 - 16 Quintals / Acre',
    keyFeatures: [
      'Commercial fiber white gold of Central and Western India.',
      'Requires 90cm × 60cm wide spacing and sunshine during boll burst.',
      'Use pheromone traps to monitor and manage Pink Bollworm.',
    ],
    nutritionalValue: 'Textile fiber; cotton seed cake provides high-protein livestock feed.',
    visualColor: '#0284C7',
  },
  {
    id: 'crop-sugarcane',
    nameEn: 'Sugarcane',
    nameHi: 'गन्ना',
    nameMr: 'ऊस',
    botanicalName: 'Saccharum officinarum',
    category: 'Perennial Cash Crop',
    season: 'Kharif',
    durationDays: '300 - 365 Days',
    optimalTemperature: '20°C - 38°C',
    annualRainfall: '150 - 250 cm',
    bestSoilType: 'Deep Alluvial & Fertile Loam',
    optimalPh: '6.5 - 7.8',
    averageYield: '350 - 500 Quintals / Acre',
    keyFeatures: [
      'Heavy nutrient feeder with high biomass production.',
      'Drip fertigation cuts water consumption by 50% compared to furrow flooding.',
      'High economic returns near cooperative sugar and ethanol manufacturing hubs.',
    ],
    nutritionalValue: 'Direct sucrose source for jaggery and refined sugar; molasses used for bio-ethanol.',
    visualColor: '#16A34A',
  },
  {
    id: 'crop-soybean',
    nameEn: 'Soybean',
    nameHi: 'सोयाबीन',
    nameMr: 'सोयाबीन',
    botanicalName: 'Glycine max',
    category: 'Oilseed & High Protein Pulse',
    season: 'Kharif',
    durationDays: '90 - 105 Days',
    optimalTemperature: '20°C - 32°C',
    annualRainfall: '60 - 95 cm',
    bestSoilType: 'Black Soil & Loamy Soil',
    optimalPh: '6.0 - 7.5',
    averageYield: '8 - 14 Quintals / Acre',
    keyFeatures: [
      'Symbiotic Rhizobium root nodules fix atmospheric nitrogen directly into the soil.',
      'Short duration allows timely rotation with Rabi wheat or chickpea.',
      'Critical moisture stage during pod filling (60-75 DAS).',
    ],
    nutritionalValue: 'Highest plant protein content (40%) and 20% healthy edible oil.',
    visualColor: '#EAB308',
  },
  {
    id: 'crop-tomato',
    nameEn: 'Hybrid Tomato',
    nameHi: 'टमाटर',
    nameMr: 'टोमॅटो',
    botanicalName: 'Solanum lycopersicum',
    category: 'Horticultural Vegetable',
    season: 'Rabi',
    durationDays: '105 - 135 Days',
    optimalTemperature: '18°C - 30°C',
    annualRainfall: '45 - 80 cm',
    bestSoilType: 'Sandy Loam & Well Drained Clay Loam',
    optimalPh: '6.0 - 7.0',
    averageYield: '120 - 200 Quintals / Acre',
    keyFeatures: [
      'Requires staking and silver-black plastic mulching for maximum Grade-A harvest.',
      'Sensitive to water stagnation and frost.',
      'High profitability with regular harvests across 8 to 12 pickings.',
    ],
    nutritionalValue: 'Packed with Lycopene antioxidant, Vitamin C, Vitamin A, and Potassium.',
    visualColor: '#DC2626',
  },
  {
    id: 'crop-mustard',
    nameEn: 'Mustard',
    nameHi: 'सरसों',
    nameMr: 'मोहरी',
    botanicalName: 'Brassica juncea',
    category: 'Edible Oilseed',
    season: 'Rabi',
    durationDays: '100 - 125 Days',
    optimalTemperature: '10°C - 25°C',
    annualRainfall: '30 - 55 cm',
    bestSoilType: 'Alluvial & Sandy Loam',
    optimalPh: '6.0 - 7.5',
    averageYield: '7 - 12 Quintals / Acre',
    keyFeatures: [
      'Low water requirement; thrives on residual moisture with only 1-2 irrigations.',
      'Applying elemental Sulphur (20 kg/acre) significantly increases oil concentration.',
      'Excellent honeybee nectar crop enhancing regional apiculture.',
    ],
    nutritionalValue: 'Rich in pungent allyl isothiocyanate, omega-3 fatty acids, and vitamin E.',
    visualColor: '#CA8A04',
  },
  {
    id: 'crop-potato',
    nameEn: 'Potato',
    nameHi: 'आलू',
    nameMr: 'बटाटा',
    botanicalName: 'Solanum tuberosum',
    category: 'Tuber Vegetable / Food Security',
    season: 'Rabi',
    durationDays: '80 - 110 Days',
    optimalTemperature: '15°C - 23°C',
    annualRainfall: '35 - 60 cm',
    bestSoilType: 'Friable Sandy Loam rich in Humus',
    optimalPh: '5.2 - 6.8',
    averageYield: '100 - 170 Quintals / Acre',
    keyFeatures: [
      'Tuberization requires cool nighttime temperatures below 20°C.',
      'Needs earthing up at 30-35 DAS to prevent green solanine accumulation in tubers.',
      'Demands high potassium (MOP) for starch translocation.',
    ],
    nutritionalValue: 'Dense energy tuber, potassium, vitamin B6, resistant starch.',
    visualColor: '#B45309',
  },
];
