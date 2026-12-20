/**
 * AgroDost 2.0 Application State Context
 * Handles Navigation, Authentication Portal, Multilingual Support,
 * My Farm Profile, Active Crop Cycles, Farm Memory, Farm Ledger,
 * Pending Inquiries, and LocalStorage persistence.
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  UserProfile,
  LedgerEntry,
  CropCalendarTask,
  FarmerFarmProfile,
  FarmCropCycle,
  FarmMemoryRecord,
  WeatherData,
} from '../types';
import { CROP_CALENDAR_DEFAULT_TASKS } from '../data/agriData';
import { AppLanguage, getTranslation, TranslationDictionary } from '../utils/translations';
import { getCachedWeather } from '../utils/offlineCache';
import { supabase } from '../supabase';

export type NavTabId =
  | 'dashboard'
  | 'my-farm'
  | 'ai-chatbot'
  | 'login-portal'
  | 'soil-and-crops'
  | 'leaf-scanner'
  | 'crop-recommender'
  | 'fertilizer-calc'
  | 'disease-diagnostic'
  | 'weather-advisory'
  | 'mandi-prices'
  | 'seed-calc'
  | 'irrigation-calc'
  | 'govt-schemes'
  | 'farm-ledger'
  | 'soil-health'
  | 'crop-calendar'
  | 'organic-formulas'
  | 'equipment-rental'
  | 'cold-storage'
  | 'farm-labour'
  | 'crop-waste';

export interface AppNotification {
  id: string;
  type: 'info' | 'success' | 'warning';
  title: string;
  message: string;
  timestamp: string;
}

export interface EquipmentBooking {
  id: string;
  equipmentId: string;
  equipmentName: string;
  bookingDate: string;
  durationHours: number;
  totalCost: number;
  userName: string;
  phone: string;
  status: 'Confirmed' | 'Pending Confirmation';
}

export interface ColdStorageBooking {
  id: string;
  facilityId: string;
  facilityName: string;
  district: string;
  commodity: string;
  quantityMT: number;
  durationMonths: number;
  estimatedCost: number;
  userName: string;
  phone: string;
  dateSubmitted: string;
  status: 'Pending Confirmation' | 'Under Review';
}

interface AppContextType {
  activeTab: NavTabId;
  setActiveTab: (tab: NavTabId) => void;
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: TranslationDictionary;
   isAuthenticated: boolean;
  isAuthLoading: boolean;
  currentUser: UserProfile | null;

  // Authentication
  signInUser: (email: string, password: string) => Promise<void>;
  registerUser: (
    email: string,
    password: string,
    name: string,
    area: number
  ) => Promise<boolean>;
  loginUser: (identifier: string, name?: string, area?: number) => void;
  logoutUser: () => Promise<void>;
  // My Farm 2.0 State
  farmProfile: FarmerFarmProfile;
  updateFarmProfile: (patch: Partial<FarmerFarmProfile>) => void;
  farmCrops: FarmCropCycle[];
  addFarmCrop: (crop: Omit<FarmCropCycle, 'id'>) => void;
  updateFarmCrop: (id: string, patch: Partial<FarmCropCycle>) => void;
  deleteFarmCrop: (id: string) => void;
  farmMemory: FarmMemoryRecord[];
  addFarmMemory: (record: Omit<FarmMemoryRecord, 'id' | 'createdAt'>) => void;
  updateFarmMemory: (id: string, patch: Partial<FarmMemoryRecord>) => void;
  deleteFarmMemory: (id: string) => void;
  latestWeather: WeatherData | null;
  setLatestWeather: (weather: WeatherData | null) => void;
  // Ledger
  ledgerEntries: LedgerEntry[];
  addLedgerEntry: (entry: Omit<LedgerEntry, 'id'>) => void;
  updateLedgerEntry: (id: string, patch: Partial<LedgerEntry>) => void;
  deleteLedgerEntry: (id: string) => void;
  // Calendar
  calendarTasks: CropCalendarTask[];
  toggleCalendarTask: (id: string) => void;
  addCalendarTask: (task: Omit<CropCalendarTask, 'id' | 'completed'>) => void;
  // Bookings
  equipmentBookings: EquipmentBooking[];
  addEquipmentBooking: (booking: Omit<EquipmentBooking, 'id' | 'status'>) => void;
  coldStorageBookings: ColdStorageBooking[];
  addColdStorageBooking: (booking: Omit<ColdStorageBooking, 'id' | 'status' | 'dateSubmitted'>) => void;
  cancelColdStorageBooking: (id: string) => void;
  // Notifications
  notifications: AppNotification[];
  dismissNotification: (id: string) => void;
  addToast: (title: string, message: string, type?: 'info' | 'success' | 'warning') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const DEFAULT_FARM_PROFILE: FarmerFarmProfile = {
  preferredName: 'Ramesh Patel',
  state: 'Maharashtra',
  district: 'Pune',
  village: 'Baramati',
  preferredLanguage: 'en',
  totalLandArea: 4.5,
  landAreaUnit: 'Acres',
  soilType: 'Black (Regur)',
  irrigationMethod: 'Drip Irrigation',
  waterAvailability: 'Moderate',
  farmingType: 'Integrated (Mixed)',
  mainCrops: ['Wheat', 'Soybean', 'Onion'],
};

const SEED_FARM_CROPS: FarmCropCycle[] = [
  {
    id: 'crop-cyc-1',
    cropName: 'Wheat',
    variety: 'Lokwan (Certified)',
    sowingDate: '2026-10-18',
    cultivatedArea: 2.5,
    areaUnit: 'Acres',
    currentStage: 'Vegetative Growth',
    expectedHarvestDate: '2027-02-20',
    notes: 'CRI irrigation completed on day 21; basal DAP applied.',
  },
  {
    id: 'crop-cyc-2',
    cropName: 'Onion',
    variety: 'Bhima Super (Rabi)',
    sowingDate: '2026-11-02',
    cultivatedArea: 1.5,
    areaUnit: 'Acres',
    currentStage: 'Germination / Emergence',
    expectedHarvestDate: '2027-03-10',
    notes: 'Drip lateral spacing checked; nursery transplanting healthy.',
  },
];

const SEED_FARM_MEMORY: FarmMemoryRecord[] = [
  {
    id: 'mem-1',
    date: '2026-11-08',
    category: 'Irrigation',
    cropName: 'Wheat',
    title: 'Crown Root Initiation (CRI) Irrigation Completed',
    details: 'Applied uniform 3-hour drip cycle across North 2.5 acre wheat plot; soil moisture uniform.',
    quantityOrDosage: '3 hours drip',
    sourceModule: 'Farm Memory',
    createdAt: '2026-11-08T07:30:00.000Z',
  },
  {
    id: 'mem-2',
    date: '2026-10-20',
    category: 'Fertilizer Application',
    cropName: 'Wheat',
    title: 'Basal DAP & Organic Compost Incorporation',
    details: 'Incorporated 3 bags DAP + 2 bags Urea along with 2 trolleys well-decomposed FYM before sowing.',
    quantityOrDosage: '5 bags NPK + 2 trolleys FYM',
    costInr: 5200,
    sourceModule: 'Farm Ledger',
    createdAt: '2026-10-20T09:15:00.000Z',
  },
  {
    id: 'mem-3',
    date: '2026-10-15',
    category: 'Sowing',
    cropName: 'Wheat',
    title: 'Certified Lokwan Seed Sowing',
    details: 'Seed treated with Beejamrita prior to line sowing at 20 cm row spacing.',
    quantityOrDosage: '160 kg seeds',
    costInr: 4400,
    sourceModule: 'Farm Memory',
    createdAt: '2026-10-15T06:45:00.000Z',
  },
];

const INITIAL_STORAGE_INQUIRIES: ColdStorageBooking[] = [
  {
    id: 'cs-inq-101',
    facilityId: 'cs-3',
    facilityName: 'Agra Potato & Tuber Storage Chambers',
    district: 'Agra, Uttar Pradesh',
    commodity: 'Potato (Kufri Bahar)',
    quantityMT: 15,
    durationMonths: 4,
    estimatedCost: 57000,
    userName: 'Ramesh Patel',
    phone: '+91 98221 44551',
    dateSubmitted: '04 Nov 2026',
    status: 'Pending Confirmation',
  },
  {
    id: 'cs-inq-102',
    facilityId: 'cs-1',
    facilityName: 'Sahyadri Agri Cold Chain Logistics',
    district: 'Nashik, Maharashtra',
    commodity: 'Red Onion (Garwa)',
    quantityMT: 8,
    durationMonths: 3,
    estimatedCost: 26400,
    userName: 'Ramesh Patel',
    phone: '+91 98221 44551',
    dateSubmitted: '02 Nov 2026',
    status: 'Under Review',
  },
];

const SEED_LEDGER_ENTRIES: LedgerEntry[] = [
  {
    id: 'led-1',
    date: '2026-10-15',
    type: 'expense',
    crop: 'Wheat',
    category: 'Seeds',
    description: 'Certified Lokwan Wheat Seeds (4 bags @ ₹1,100)',
    amount: 4400,
    quantity: '160 kg',
    season: 'Rabi',
  },
  {
    id: 'led-2',
    date: '2026-10-20',
    type: 'expense',
    crop: 'Wheat',
    category: 'Fertilizers & Manure',
    description: 'DAP (3 bags) + Urea (2 bags) for basal application',
    amount: 5200,
    quantity: '5 bags',
    season: 'Rabi',
  },
  {
    id: 'led-3',
    date: '2026-10-28',
    type: 'income',
    crop: 'Soybean',
    category: 'Crop Harvest Sale',
    description: 'Sold Kharif Soybean at Mandi (35 Quintals @ ₹4,650)',
    amount: 162750,
    quantity: '35 Qtl',
    quantityQuintals: 35,
    season: 'Kharif',
  },
  {
    id: 'led-4',
    date: '2026-11-04',
    type: 'expense',
    crop: 'Onion',
    category: 'Labor & Wages',
    description: 'Nursery bed prep and drip line layout labor (4 workers)',
    amount: 3200,
    quantity: '4 man-days',
    season: 'Rabi',
  },
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<NavTabId>('dashboard');
  const [language, setLanguageState] = useState<AppLanguage>(() => {
    try {
      const saved = localStorage.getItem('agrodost_lang');
      if (saved) return saved;
    } catch {}
    return 'en';
  });

  const setLanguage = (newLang: AppLanguage) => {
    setLanguageState(newLang);
    try {
      localStorage.setItem('agrodost_lang', newLang);
    } catch {}
  };

  const t = getTranslation(language);

  // Simple Authentication (supports ?autostart=1 for automated browser verification)
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('agrodost_user');
      if (saved) return JSON.parse(saved);
      if (typeof window !== 'undefined' && window.location.search.includes('autostart=1')) {
        return {
          id: 'usr-demo-1',
          name: 'Ramesh Patel',
          email: 'ramesh.patel@agrodost.in',
          role: 'farmer',
          location: 'Baramati, Pune',
          state: 'Maharashtra',
          district: 'Pune',
          village: 'Baramati',
          landAreaAcres: 4.5,
          primaryCrops: ['Wheat', 'Onion', 'Soybean'],
          isGuest: true,
        };
      }
    } catch (e) {
      console.warn('Failed to parse user', e);
    }
    return null;
  });

  const isAuthenticated = currentUser !== null;
    // Restore Supabase authentication session
  useEffect(() => {
    let mounted = true;

    const restoreSession = async () => {
      const { data: { session }, error } = await supabase.auth.getSession();

      if (!mounted) return;

      if (error) {
        console.error('Session restoration failed:', error.message);
      }

      if (session?.user) {
        const authUser = session.user;
        const metadata = authUser.user_metadata || {};

        setCurrentUser({
          id: authUser.id,
          name:
            metadata.name ||
            authUser.email?.split('@')[0] ||
            'Farmer',
          email: authUser.email || '',
          role: 'farmer',
          location: metadata.location || 'Baramati, Pune',
          state: metadata.state || 'Maharashtra',
          district: metadata.district || 'Pune',
          village: metadata.village || 'Baramati',
          landAreaAcres: Number(metadata.landAreaAcres) || 4.5,
          primaryCrops: [],
        });
      } else {
        setCurrentUser((previous) =>
          previous?.isGuest ? previous : null
        );
      }

      setIsAuthLoading(false);
    };

    restoreSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;

      if (session?.user) {
        const authUser = session.user;
        const metadata = authUser.user_metadata || {};

        setCurrentUser({
          id: authUser.id,
          name: metadata.name || authUser.email?.split('@')[0] || 'Farmer',
          email: authUser.email || '',
          role: 'farmer',
          location: metadata.location || 'Baramati, Pune',
          state: metadata.state || 'Maharashtra',
          district: metadata.district || 'Pune',
          village: metadata.village || 'Baramati',
          landAreaAcres: Number(metadata.landAreaAcres) || 4.5,
          primaryCrops: [],
        });
      } else {
        setCurrentUser((previous) =>
          previous?.isGuest ? previous : null
        );
      }

      setIsAuthLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);
    const [isAuthLoading, setIsAuthLoading] = useState(true);
    const [isFarmProfileLoading, setIsFarmProfileLoading] = useState(true);
    const [loadedFarmProfileUserId, setLoadedFarmProfileUserId] = useState<string | null>(null);
    const [isFarmerDataLoading, setIsFarmerDataLoading] = useState(true);
    const [loadedFarmerDataUserId, setLoadedFarmerDataUserId] = useState<string | null>(null);
    const [calendarTasks, setCalendarTasks] = useState<CropCalendarTask[]>([]);
    const [isCalendarLoading, setIsCalendarLoading] = useState(true);
// Load calendar tasks belonging to the logged-in farmer
useEffect(() => {
  let mounted = true;

  const loadCalendarTasks = async () => {
    if (isAuthLoading) return;

    if (!currentUser || currentUser.isGuest) {
      setCalendarTasks([]);
      setIsCalendarLoading(false);
      return;
    }

    setIsCalendarLoading(true);

    const { data, error } = await supabase
      .from('calendar_tasks')
      .select('*')
      .eq('user_id', currentUser.id)
      .order('created_at', { ascending: false });

    if (!mounted) return;

    if (error) {
      console.error('Calendar loading failed:', error.message);
      setCalendarTasks([]);
    } else {
      const tasks: CropCalendarTask[] = (data || []).map((row) => ({
        id: row.id,
        crop: row.crop,
        stageName: row.stage_name,
        daysAfterSowing: row.days_after_sowing,
        activity: row.activity,
        details: row.details,
        category: row.category,
        completed: row.completed,
      }));

      setCalendarTasks(tasks);
    }

    setIsCalendarLoading(false);
  };

  loadCalendarTasks();

  return () => {
    mounted = false;
  };
}, [currentUser?.id, currentUser?.isGuest, isAuthLoading]);

useEffect(() => {
  if (isAuthLoading || isCalendarLoading) return;
  if (!currentUser || currentUser.isGuest) return;
const userId = currentUser.id;
  

  saveCalendarTasks();
}, [
  calendarTasks,
  currentUser?.id,
  currentUser?.isGuest,
  isAuthLoading,
  isCalendarLoading,
]);
  // Farm Profile (My Farm 2.0)
  const [farmProfile, setFarmProfile] = useState<FarmerFarmProfile>(() => {
    try {
      const saved = localStorage.getItem('agrodost_farm_profile');
      if (saved) return { ...DEFAULT_FARM_PROFILE, ...JSON.parse(saved) };
    } catch {}
    return DEFAULT_FARM_PROFILE;
  });
    useEffect(() => {
    let mounted = true;

    const loadFarmProfile = async () => {
      if (isAuthLoading) return;

      if (!currentUser || currentUser.isGuest) {
        setIsFarmProfileLoading(false);
        return;
      }

      setIsFarmProfileLoading(true);
      setLoadedFarmProfileUserId(null);

      const { data, error } = await supabase
        .from('farmer_profiles')
        .select('profile')
        .eq('user_id', currentUser.id)
        .maybeSingle();

      if (!mounted) return;

      if (error) {
        console.error('Farm profile loading failed:', error.message);
        setIsFarmProfileLoading(false);
        return;
      }

      setFarmProfile({
        ...DEFAULT_FARM_PROFILE,
        ...(data?.profile || {}),
      });
      setLoadedFarmProfileUserId(currentUser.id);
      setIsFarmProfileLoading(false);
    };

    loadFarmProfile();

    return () => {
      mounted = false;
    };
  }, [currentUser?.id, currentUser?.isGuest, isAuthLoading]);

useEffect(() => {
  if (isAuthLoading || isFarmProfileLoading) return;
  if (!currentUser || currentUser.isGuest) return;
  if (loadedFarmProfileUserId !== currentUser.id) return;

  const saveFarmProfile = async () => {
    const { error } = await supabase
      .from('farmer_profiles')
      .upsert(
        {
          user_id: currentUser.id,
          profile: farmProfile,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );

    if (error) {
      console.error('Farm profile saving failed:', error.message);
    }
  };

  void saveFarmProfile();
}, [
  farmProfile,
  currentUser?.id,
  currentUser?.isGuest,
  isAuthLoading,
  isFarmProfileLoading,
  loadedFarmProfileUserId,
]);


  // Active Farm Crops
  const [farmCrops, setFarmCrops] = useState<FarmCropCycle[]>(() => {
    try {
      const saved = localStorage.getItem('agrodost_farm_crops');
      if (saved) return JSON.parse(saved);
    } catch {}
    return SEED_FARM_CROPS;
  });

  // Farm Memory Journal
  const [farmMemory, setFarmMemory] = useState<FarmMemoryRecord[]>(() => {
    try {
      const saved = localStorage.getItem('agrodost_farm_memory');
      if (saved) return JSON.parse(saved);
    } catch {}
    return SEED_FARM_MEMORY;
  });

  // Latest weather snapshot (loaded from offline cache if present)
  const [latestWeather, setLatestWeather] = useState<WeatherData | null>(() => {
    try {
      const cached = getCachedWeather();
      if (cached?.weather) {
        return {
          ...cached.weather,
          source: cached.weather.source || 'cached-open-meteo',
          lastUpdatedIso: cached.weather.lastUpdatedIso || cached.cachedAt,
        };
      }
    } catch {}
    return null;
  });

  // Farm Ledger State
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>(() => {
    try {
      const saved = localStorage.getItem('agrodost_ledger');
      if (saved) return JSON.parse(saved);
    } catch {}
    return SEED_LEDGER_ENTRIES;
  });

  // Calendar Tasks State


const saveCalendarTasks = async () => {
  if (!currentUser || currentUser.isGuest) return;

  const userId = currentUser.id;

  const rows = calendarTasks.map((task) => ({
    id: task.id,
    user_id: userId,
    crop: task.crop,
    stage_name: task.stageName,
    days_after_sowing: task.daysAfterSowing,
    activity: task.activity,
    details: task.details,
    category: task.category,
    completed: task.completed,
  }));

  if (rows.length === 0) return;

  const { error } = await supabase
    .from('calendar_tasks')
    .upsert(rows, { onConflict: 'user_id,id' });

  if (error) {
    console.log('Calendar save attempted:', rows);
    console.error('Calendar saving failed:', error.message);
  }
};


  // Equipment Bookings
  const [equipmentBookings, setEquipmentBookings] = useState<EquipmentBooking[]>(() => {
    try {
      const saved = localStorage.getItem('agrodost_equipment');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  // Cold Storage Bookings & Pending Inquiries
  const [coldStorageBookings, setColdStorageBookings] = useState<ColdStorageBooking[]>(() => {
    try {
      const saved = localStorage.getItem('agrodost_cold_storage');
      if (saved) return JSON.parse(saved);
    } catch {}
    return INITIAL_STORAGE_INQUIRIES;
  });

  // Load and save farmer-owned app data in Supabase.
  // Guest/demo users continue using LocalStorage only.
  useEffect(() => {
    let mounted = true;

    const loadFarmerAppData = async () => {
      if (isAuthLoading) return;

      if (!currentUser || currentUser.isGuest) {
        setLoadedFarmerDataUserId(null);
        setIsFarmerDataLoading(false);
        return;
      }

      setIsFarmerDataLoading(true);
      setLoadedFarmerDataUserId(null);

      const { data, error } = await supabase
        .from('farmer_app_data')
        .select('data_type, data')
        .eq('user_id', currentUser.id);

      if (!mounted) return;

      if (error) {
        console.error('Farmer app data loading failed:', error.message);
        // Do not enable cloud saving after a failed load. This prevents
        // local data from another account overwriting the farmer's cloud data.
        setIsFarmerDataLoading(false);
        return;
      }

      const getData = <T,>(dataType: string, fallback: T): T => {
        const row = (data || []).find((item) => item.data_type === dataType);
        return (row?.data as T) ?? fallback;
      };

      setFarmCrops(getData<FarmCropCycle[]>('farm_crops', SEED_FARM_CROPS));
      setFarmMemory(getData<FarmMemoryRecord[]>('farm_memory', SEED_FARM_MEMORY));
      setLedgerEntries(getData<LedgerEntry[]>('ledger_entries', SEED_LEDGER_ENTRIES));
      setEquipmentBookings(getData<EquipmentBooking[]>('equipment_bookings', []));
      setColdStorageBookings(
        getData<ColdStorageBooking[]>('cold_storage_bookings', INITIAL_STORAGE_INQUIRIES)
      );

      setLoadedFarmerDataUserId(currentUser.id);
      setIsFarmerDataLoading(false);
    };

    void loadFarmerAppData();

    return () => {
      mounted = false;
    };
  }, [currentUser?.id, currentUser?.isGuest, isAuthLoading]);

  useEffect(() => {
    if (isAuthLoading || isFarmerDataLoading) return;
    if (!currentUser || currentUser.isGuest) return;
    if (loadedFarmerDataUserId !== currentUser.id) return;

    const rows = [
      { data_type: 'farm_crops', data: farmCrops },
      { data_type: 'farm_memory', data: farmMemory },
      { data_type: 'ledger_entries', data: ledgerEntries },
      { data_type: 'equipment_bookings', data: equipmentBookings },
      { data_type: 'cold_storage_bookings', data: coldStorageBookings },
    ].map((item) => ({
      user_id: currentUser.id,
      data_type: item.data_type,
      data: item.data,
      updated_at: new Date().toISOString(),
    }));

    const saveFarmerAppData = async () => {
      const { error } = await supabase
        .from('farmer_app_data')
        .upsert(rows, { onConflict: 'user_id,data_type' });

      if (error) {
        console.error('Farmer app data saving failed:', error.message);
      }
    };

    void saveFarmerAppData();
  }, [
    farmCrops,
    farmMemory,
    ledgerEntries,
    equipmentBookings,
    coldStorageBookings,
    currentUser?.id,
    currentUser?.isGuest,
    isAuthLoading,
    isFarmerDataLoading,
    loadedFarmerDataUserId,
  ]);

  // Notifications
  const [notifications, setNotifications] = useState<AppNotification[]>([
    {
      id: 'notif-1',
      type: 'info',
      title: 'Regional Mandi Reference Updated',
      message: 'Compare reference rates & calculate net transport profit in Mandi Prices.',
      timestamp: 'Today, 06:30 AM',
    },
    {
      id: 'notif-2',
      type: 'warning',
      title: 'Spray Window Reminder',
      message: 'Check live Open-Meteo wind speed (<12 km/h) before foliar spraying.',
      timestamp: 'Today, 07:15 AM',
    },
  ]);

  // Persist to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('agrodost_lang', language);
    } catch {}
  }, [language]);

  useEffect(() => {
    try {
      if (currentUser) localStorage.setItem('agrodost_user', JSON.stringify(currentUser));
      else localStorage.removeItem('agrodost_user');
    } catch {}
  }, [currentUser]);

 

   useEffect(() => {
    try {
      localStorage.setItem('agrodost_farm_crops', JSON.stringify(farmCrops));
    } catch {}
  }, [farmCrops]);

  
useEffect(() => {
  if (isFarmProfileLoading) return;

  try {
    localStorage.setItem(
      'agrodost_farm_profile',
      JSON.stringify(farmProfile)
    );
  } catch {}
}, [farmProfile, isFarmProfileLoading]);

  useEffect(() => {
    try {
      localStorage.setItem('agrodost_farm_memory', JSON.stringify(farmMemory));
    } catch {}
  }, [farmMemory]);

  useEffect(() => {
    try {
      localStorage.setItem('agrodost_ledger', JSON.stringify(ledgerEntries));
    } catch {}
  }, [ledgerEntries]);

  
  useEffect(() => {
    try {
      localStorage.setItem('agrodost_equipment', JSON.stringify(equipmentBookings));
    } catch {}
  }, [equipmentBookings]);

  useEffect(() => {
    try {
      localStorage.setItem('agrodost_cold_storage', JSON.stringify(coldStorageBookings));
    } catch {}
  }, [coldStorageBookings]);

  
  // Real Supabase email/password sign-in
  const signInUser = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      throw new Error(error.message);
    }

    if (data.user) {
      const metadata = data.user.user_metadata || {};

      const signedInUser: UserProfile = {
        id: data.user.id,
        name: metadata.name || data.user.email?.split('@')[0] || 'Farmer',
        email: data.user.email || email,
        role: 'farmer',
        location: metadata.location || 'Baramati, Pune',
        state: metadata.state || 'Maharashtra',
        district: metadata.district || 'Pune',
        village: metadata.village || 'Baramati',
        landAreaAcres: Number(metadata.landAreaAcres) || 4.5,
        primaryCrops: [],
      };

      setCurrentUser(signedInUser);

      addToast(
        'Welcome to AgroDost',
        `Signed in as ${signedInUser.name}`,
        'success'
      );
    }
  };

  // Supabase farmer registration
  const registerUser = async (
    email: string,
    password: string,
    name: string,
    area: number
  ): Promise<boolean> => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          name: name.trim(),
          landAreaAcres: area,
          role: 'farmer',
        },
      },
    });

    if (error) {
      throw new Error(error.message);
    }

    if (data.session && data.user) {
      const newUser: UserProfile = {
        id: data.user.id,
        name: name.trim(),
        email: data.user.email || email,
        role: 'farmer',
        location: 'Baramati, Pune',
        state: 'Maharashtra',
        district: 'Pune',
        village: 'Baramati',
        landAreaAcres: area,
        primaryCrops: [],
      };

      setCurrentUser(newUser);

      addToast('Account Created', 'Welcome to AgroDost!', 'success');

      return true;
    }

    addToast(
      'Check Your Email',
      'Please confirm your email address before signing in.',
      'info'
    );

    return false;
  };

  // Guest/demo access
  const loginUser = (identifier: string, name?: string, area?: number) => {
    const userDisplayName =
      name && name.trim()
        ? name.trim()
        : identifier.includes('@')
          ? identifier.split('@')[0]
          : `Farmer (${identifier})`;

    const newUser: UserProfile = {
      id: `usr-${Date.now()}`,
      name: userDisplayName,
      email: identifier,
      role: 'farmer',
      location: `${farmProfile.village || 'Baramati'}, ${farmProfile.district || 'Pune'}`,
      state: farmProfile.state || 'Maharashtra',
      district: farmProfile.district,
      village: farmProfile.village,
      landAreaAcres: area || farmProfile.totalLandArea || 4.5,
      primaryCrops: farmProfile.mainCrops,
      isGuest: true,
    };

    setCurrentUser(newUser);

    setFarmProfile((prev) => ({
      ...prev,
      preferredName: userDisplayName,
      totalLandArea: area || prev.totalLandArea,
      updatedAt: new Date().toISOString(),
    }));

    addToast(
      'Welcome to AgroDost',
      `Exploring as ${newUser.name}`,
      'success'
    );
  };

  // Sign out
  const logoutUser = async () => {
    if (!currentUser?.isGuest) {
      const { error } = await supabase.auth.signOut();

      if (error) {
        throw new Error(error.message);
      }
    }

    setCurrentUser(null);

    addToast(
      'Signed Out',
      'You have been signed out cleanly.',
      'info'
    );
  };


  // My Farm Profile & Crops Handlers
  const updateFarmProfile = (patch: Partial<FarmerFarmProfile>) => {
    setFarmProfile((prev) => {
      const next = { ...prev, ...patch, updatedAt: new Date().toISOString() };
      if (currentUser) {
        setCurrentUser((u) =>
          u
            ? {
                ...u,
                name: next.preferredName || u.name,
                state: next.state || u.state,
                district: next.district,
                village: next.village,
                location: [next.village, next.district].filter(Boolean).join(', ') || u.location,
                landAreaAcres: next.totalLandArea ?? u.landAreaAcres,
                primaryCrops: next.mainCrops,
              }
            : null
        );
      }
      return next;
    });
    addToast('Farm Profile Saved', 'Your farm details have been updated.', 'success');
  };

  const addFarmCrop = (crop: Omit<FarmCropCycle, 'id'>) => {
    const newCrop: FarmCropCycle = { ...crop, id: `crop-${Date.now()}` };
    setFarmCrops((prev) => [newCrop, ...prev]);
    addToast('Crop Cycle Added', `Tracking ${crop.cropName} (${crop.cultivatedArea} ${crop.areaUnit})`, 'success');
  };

  const updateFarmCrop = (id: string, patch: Partial<FarmCropCycle>) => {
    setFarmCrops((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
    addToast('Crop Updated', 'Crop cycle stage or details saved.', 'success');
  };

  const deleteFarmCrop = (id: string) => {
    setFarmCrops((prev) => prev.filter((c) => c.id !== id));
    addToast('Crop Removed', 'Crop cycle removed from My Farm.', 'info');
  };

  // Farm Memory Handlers
  const addFarmMemory = (record: Omit<FarmMemoryRecord, 'id' | 'createdAt'>) => {
    const newRec: FarmMemoryRecord = {
      ...record,
      id: `mem-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setFarmMemory((prev) => [newRec, ...prev]);
    addToast('Farm Note Saved', `Recorded "${record.title}" in Farm Memory.`, 'success');
  };

  const updateFarmMemory = (id: string, patch: Partial<FarmMemoryRecord>) => {
    setFarmMemory((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...patch, updatedAt: new Date().toISOString() } : m))
    );
    addToast('Farm Note Updated', 'Your farm memory record was updated.', 'success');
  };

  const deleteFarmMemory = (id: string) => {
    setFarmMemory((prev) => prev.filter((m) => m.id !== id));
    addToast('Note Deleted', 'Farm memory entry removed.', 'info');
  };

  // Ledger Handlers
  const addLedgerEntry = (entry: Omit<LedgerEntry, 'id'>) => {
    const newEntry: LedgerEntry = {
      ...entry,
      id: `led-${Date.now()}`,
    };
    setLedgerEntries((prev) => [newEntry, ...prev]);
    addToast(
      'Transaction Recorded',
      `Recorded ${entry.type === 'income' ? 'income' : 'expense'} of ₹${entry.amount.toLocaleString('en-IN')}`,
      'success'
    );
  };

  const updateLedgerEntry = (id: string, patch: Partial<LedgerEntry>) => {
    setLedgerEntries((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
    addToast('Entry Updated', 'Ledger record updated.', 'success');
  };

  const deleteLedgerEntry = (id: string) => {
    setLedgerEntries((prev) => prev.filter((item) => item.id !== id));
    addToast('Entry Deleted', 'Ledger record removed.', 'info');
  };

  // Calendar Handlers
  const toggleCalendarTask = (id: string) => {
    setCalendarTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  };

  const addCalendarTask = (task: Omit<CropCalendarTask, 'id' | 'completed'>) => {
    const newTask: CropCalendarTask = {
      ...task,
      id: `cal-${Date.now()}`,
      completed: false,
    };
    setCalendarTasks((prev) => [newTask, ...prev]);
    addToast('Task Scheduled', `Added "${task.activity}"`, 'success');
  };

  // Bookings Handlers
  const addEquipmentBooking = (booking: Omit<EquipmentBooking, 'id' | 'status'>) => {
    const newBooking: EquipmentBooking = {
      ...booking,
      id: `eq-bk-${Date.now()}`,
      status: 'Confirmed',
    };
    setEquipmentBookings((prev) => [newBooking, ...prev]);
    addToast('Booking Request Confirmed', `Reserved ${booking.equipmentName} (₹${booking.totalCost})`, 'success');
  };

  const addColdStorageBooking = (booking: Omit<ColdStorageBooking, 'id' | 'status' | 'dateSubmitted'>) => {
    const newBooking: ColdStorageBooking = {
      ...booking,
      id: `cs-inq-${Date.now()}`,
      dateSubmitted: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      status: 'Pending Confirmation',
    };
    setColdStorageBookings((prev) => [newBooking, ...prev]);
    addToast(
      'Inquiry Submitted',
      `Inquiry for ${booking.quantityMT} MT at ${booking.facilityName} is pending confirmation.`,
      'success'
    );
  };

  const cancelColdStorageBooking = (id: string) => {
    setColdStorageBookings((prev) => prev.filter((b) => b.id !== id));
    addToast('Inquiry Cancelled', 'The storage inquiry was removed.', 'info');
  };

  const addToast = (title: string, message: string, type: 'info' | 'success' | 'warning' = 'info') => {
    const notif: AppNotification = {
      id: `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      title,
      message,
      timestamp: 'Just now',
    };
    setNotifications((prev) => [notif, ...prev].slice(0, 15));
  };

  const dismissNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        language,
        setLanguage,
        t,
        isAuthenticated,
isAuthLoading,
currentUser,
signInUser,
registerUser,
loginUser,
logoutUser,
        farmProfile,
        updateFarmProfile,
        farmCrops,
        addFarmCrop,
        updateFarmCrop,
        deleteFarmCrop,
        farmMemory,
        addFarmMemory,
        updateFarmMemory,
        deleteFarmMemory,
        latestWeather,
        setLatestWeather,
        ledgerEntries,
        addLedgerEntry,
        updateLedgerEntry,
        deleteLedgerEntry,
        calendarTasks,
        toggleCalendarTask,
        addCalendarTask,
        equipmentBookings,
        addEquipmentBooking,
        coldStorageBookings,
        addColdStorageBooking,
        cancelColdStorageBooking,
        notifications,
        dismissNotification,
        addToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
