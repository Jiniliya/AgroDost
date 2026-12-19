/**
 * AgroDost 2.0 — Flagship Farm Command Centre Dashboard
 * Synthesizes PDF Reference Pages 1–5:
 * - Photographic editorial hero (Pages 2 & 5)
 * - Compact sky/sunshine weather overview card (Pages 1 & 4)
 * - KPI analytics cards, Crop Growth Timeline, and Recharts BarChart (Page 3)
 * - Quick actions, Farm Notes/Activities, and AgroDost AI entry card.
 */

import React, { useMemo } from 'react';
import {
  Sprout,
  Camera,
  CloudSun,
  Wind,
  Droplets,
  MapPin,
  Wallet,
  CalendarDays,
  ArrowRight,
  Stethoscope,
  Compass,
  TrendingUp,
  Calculator,
  FlaskConical,
  Bot,
  CheckCircle2,
  Clock,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { NavTabId, useApp } from '../context/AppContext';
import { VISUAL_ASSETS } from '../data/visualAssets';
import {
  calculateFarmFinancialAnalytics,
  generateDailyFarmPlan,
  getDaysSinceSowing,
  getStageProgressPct,
} from '../utils/farmIntelligence';
import { ChartCard, SectionHeader, StatCard, StatusBadge } from './ui/AgroUI';

export const DashboardOverview: React.FC = () => {
  const {
    currentUser,
    farmProfile,
    farmCrops,
    farmMemory,
    latestWeather,
    ledgerEntries,
    calendarTasks,
    setActiveTab,
    t,
  } = useApp();

  const greeting = useMemo(() => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good morning';
    if (hr < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const todayFormatted = useMemo(
    () =>
      new Date().toLocaleDateString('en-IN', {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    []
  );

  const financials = useMemo(
    () => calculateFarmFinancialAnalytics(ledgerEntries, farmCrops, farmProfile.totalLandArea),
    [ledgerEntries, farmCrops, farmProfile.totalLandArea]
  );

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

  const activeCrops = farmCrops.filter((c) => c.currentStage !== 'Harvested');
  const pendingTasks = calendarTasks.filter((t) => !t.completed);
  const displayName = currentUser?.name || farmProfile.preferredName || 'Farmer';
  const displayLocation =
    [farmProfile.village, farmProfile.district, farmProfile.state].filter(Boolean).join(', ') ||
    currentUser?.location ||
    'India';

  const quickActions: {
    id: NavTabId;
    title: string;
    subtitle: string;
    icon: React.FC<{ className?: string }>;
    iconBg: string;
  }[] = [
    {
      id: 'leaf-scanner',
      title: 'Scan a Leaf',
      subtitle: 'AI photo screening',
      icon: Camera,
      iconBg: 'bg-[#E6F0DF] text-[#176B45]',
    },
    {
      id: 'disease-diagnostic',
      title: 'Disease Guide',
      subtitle: 'Symptom matcher',
      icon: Stethoscope,
      iconBg: 'bg-[#FDECEC] text-[#B42318]',
    },
    {
      id: 'crop-recommender',
      title: 'Crop Planner',
      subtitle: 'Soil & season match',
      icon: Compass,
      iconBg: 'bg-[#E6F0DF] text-[#123D2A]',
    },
    {
      id: 'weather-advisory',
      title: 'Weather & Spray',
      subtitle: 'Open-Meteo forecast',
      icon: CloudSun,
      iconBg: 'bg-[#E3F4FB] text-[#0E5E7C]',
    },
    {
      id: 'mandi-prices',
      title: 'Mandi Prices',
      subtitle: 'Rates & net profit',
      icon: TrendingUp,
      iconBg: 'bg-[#FFF1E2] text-[#B55400]',
    },
    {
      id: 'fertilizer-calc',
      title: 'NPK Calculator',
      subtitle: 'Urea, DAP & MOP bags',
      icon: Calculator,
      iconBg: 'bg-[#FFF5D9] text-[#8F5900]',
    },
    {
      id: 'farm-ledger',
      title: 'Farm Ledger',
      subtitle: 'Income & expenses',
      icon: Wallet,
      iconBg: 'bg-[#E6F0DF] text-[#176B45]',
    },
    {
      id: 'organic-formulas',
      title: 'Organic & ICAR',
      subtitle: 'Research & recipes',
      icon: FlaskConical,
      iconBg: 'bg-[#F3F0FF] text-[#5B3CC4]',
    },
  ];

  const weatherBadgeLabel =
    latestWeather?.source === 'live-open-meteo'
      ? 'Live Open-Meteo'
      : latestWeather?.source === 'cached-open-meteo'
      ? 'Cached Forecast'
      : 'Reference';

  return (
    <div className="space-y-6">
      {/* Row 1: Editorial Farm Hero (8 cols) + Weather Overview Card (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Welcome Hero Card */}
        <section className="lg:col-span-8 relative rounded-[22px] overflow-hidden border border-[#123D2A]/15 shadow-sm min-h-[236px] flex flex-col justify-between p-6 sm:p-7">
          <img
            src={VISUAL_ASSETS.heroFarmland}
            alt="Sunlit Indian agricultural terraced farmland"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#123D2A]/95 via-[#123D2A]/82 to-[#123D2A]/35" />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#DCECE2]">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <MapPin className="w-3.5 h-3.5 text-[#B5D957]" />
              {displayLocation}
            </span>
            <span className="font-medium text-[#E6F0DF]/90">{todayFormatted}</span>
          </div>

          <div className="relative z-10 my-4 max-w-xl">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
              {greeting}, {displayName}
            </h1>
            <p className="text-sm text-[#E6F0DF]/90 mt-2 leading-relaxed">
              Monitor your active crops, check today&apos;s field plan, and track seasonal farm finances in one calm workspace.
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setActiveTab('my-farm')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#B5D957] hover:bg-[#A6CC46] text-[#123D2A] text-sm font-bold transition-colors cursor-pointer"
            >
              <Sprout className="w-4 h-4" />
              <span>Open My Farm</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('leaf-scanner')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 backdrop-blur-xs text-sm font-semibold transition-colors cursor-pointer"
            >
              <Camera className="w-4 h-4 text-[#B5D957]" />
              <span>Scan Crop Leaf</span>
            </button>
          </div>
        </section>

        {/* Weather Overview Card */}
        <section className="lg:col-span-4 rounded-[22px] border border-[#DCEAEF] bg-gradient-to-br from-[#F1FAFD] via-[#FFFFFF] to-[#FFF9E8] p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          {latestWeather ? (
            <>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-[#0E5E7C] uppercase tracking-wider">
                    Local Weather
                  </p>
                  <p className="text-sm font-bold text-[#202820] mt-0.5 truncate">
                    {latestWeather.city}, {latestWeather.state}
                  </p>
                </div>
                <StatusBadge variant={latestWeather.source === 'live-open-meteo' ? 'success' : 'info'}>
                  {weatherBadgeLabel}
                </StatusBadge>
              </div>

              <div className="my-4 flex items-center justify-between">
                <div>
                  <div className="text-4xl font-extrabold text-[#123D2A] tabular-nums tracking-tight">
                    {Math.round(latestWeather.temp)}°C
                  </div>
                  <p className="text-xs font-semibold text-[#516051] mt-1">
                    {latestWeather.condition}
                  </p>
                </div>
                <div className="w-14 h-14 rounded-2xl bg-[#FFD166]/35 border border-[#FFD166]/50 flex items-center justify-center text-[#B37200]">
                  <CloudSun className="w-8 h-8" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#E5EAE2] text-xs">
                <div>
                  <span className="text-[#778477] block text-[11px]">Humidity</span>
                  <span className="font-bold text-[#202820] tabular-nums inline-flex items-center gap-1 mt-0.5">
                    <Droplets className="w-3 h-3 text-[#0E5E7C]" />
                    {latestWeather.humidity}%
                  </span>
                </div>
                <div>
                  <span className="text-[#778477] block text-[11px]">Rain</span>
                  <span className="font-bold text-[#202820] tabular-nums block mt-0.5">
                    {latestWeather.rainfallProbability}%
                  </span>
                </div>
                <div>
                  <span className="text-[#778477] block text-[11px]">Wind</span>
                  <span className="font-bold text-[#202820] tabular-nums inline-flex items-center gap-1 mt-0.5">
                    <Wind className="w-3 h-3 text-[#176B45]" />
                    {latestWeather.windSpeedKmH} km/h
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('weather-advisory')}
                className="mt-4 w-full py-2 rounded-xl bg-[#123D2A] hover:bg-[#176B45] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Open Spray & 5-Day Forecast</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <div className="flex flex-col justify-between h-full">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-[#0E5E7C] uppercase tracking-wider">
                    Live Weather Forecast
                  </p>
                  <p className="text-base font-bold text-[#202820] mt-1">
                    Connect Local Forecast
                  </p>
                </div>
                <div className="w-11 h-11 rounded-2xl bg-[#FFD166]/35 flex items-center justify-center text-[#A46800]">
                  <CloudSun className="w-6 h-6" />
                </div>
              </div>
              <p className="text-xs text-[#516051] leading-relaxed my-4">
                Fetch real-time Open-Meteo temperature, wind speed, and rainfall probability for your village before planning spraying or irrigation.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('weather-advisory')}
                className="w-full py-2.5 rounded-xl bg-[#176B45] hover:bg-[#115335] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Fetch Local Weather</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Row 2: Farm Statistics KPI Grid */}
      <section aria-label="Farm key metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <StatCard
          label="Total Farmland"
          value={`${farmProfile.totalLandArea || 0} ${farmProfile.landAreaUnit}`}
          sublabel={`${farmProfile.soilType || 'Soil not set'} · ${farmProfile.irrigationMethod || 'Irrigation'}`}
          icon={<Sprout className="w-4 h-4" />}
          tone="green"
          onClick={() => setActiveTab('my-farm')}
        />
        <StatCard
          label="Active Crop Cycles"
          value={activeCrops.length}
          sublabel={
            activeCrops.length > 0
              ? activeCrops.map((c) => c.cropName).slice(0, 2).join(', ')
              : 'Add crops in My Farm'
          }
          icon={<BookOpen className="w-4 h-4" />}
          tone="forest"
          onClick={() => setActiveTab('my-farm')}
        />
        <StatCard
          label="Net Farm Balance"
          value={`${financials.netProfit >= 0 ? '' : '-'}₹${Math.abs(financials.netProfit).toLocaleString('en-IN')}`}
          sublabel={`In ₹${financials.totalIncome.toLocaleString('en-IN')} · Out ₹${financials.totalExpense.toLocaleString('en-IN')}`}
          icon={<Wallet className="w-4 h-4" />}
          tone={financials.netProfit >= 0 ? 'green' : 'rose'}
          onClick={() => setActiveTab('farm-ledger')}
        />
        <StatCard
          label="Pending Field Tasks"
          value={pendingTasks.length}
          sublabel={
            pendingTasks[0]
              ? `Next: ${pendingTasks[0].crop} · ${pendingTasks[0].stageName}`
              : 'All scheduled tasks completed'
          }
          icon={<CalendarDays className="w-4 h-4" />}
          tone="amber"
          onClick={() => setActiveTab('crop-calendar')}
        />
      </section>

      {/* Row 3: Crop Growth Timeline (PDF Page 3 Signature Feature) */}
      <section className="agro-card p-5 sm:p-6">
        <SectionHeader
          title="Crop Growth Timeline"
          subtitle="Track sowing dates, current growth stages, and harvest readiness across your plots."
          action={
            <button
              type="button"
              onClick={() => setActiveTab('my-farm')}
              className="text-xs font-bold text-[#176B45] hover:text-[#123D2A] inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Manage Crops</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          }
        />

        {activeCrops.length === 0 ? (
          <div className="rounded-2xl bg-[#F7F8EF] border border-[#E5EAE2] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-[#516051]">
              No active crop cycles recorded yet. Add your sown crops in My Farm to visualize stage progress.
            </p>
            <button
              type="button"
              onClick={() => setActiveTab('my-farm')}
              className="agro-btn-primary text-xs shrink-0"
            >
              Add First Crop
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeCrops.map((crop) => {
              const progress = getStageProgressPct(crop.currentStage);
              const das = getDaysSinceSowing(crop.sowingDate);
              return (
                <div
                  key={crop.id}
                  className="rounded-2xl border border-[#E5EAE2] bg-[#F7F8EF]/65 p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-[#202820]">{crop.cropName}</h3>
                        {crop.variety && (
                          <span className="text-xs text-[#778477]">· {crop.variety}</span>
                        )}
                      </div>
                      <p className="text-xs text-[#516051] mt-0.5 tabular-nums">
                        {crop.cultivatedArea} {crop.areaUnit} · Sown {crop.sowingDate}
                        {das !== null ? ` (${das} DAS)` : ''}
                      </p>
                    </div>
                    <StatusBadge variant="success">{crop.currentStage}</StatusBadge>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#516051] mb-1.5">
                      <span>Cycle Progress</span>
                      <span className="tabular-nums text-[#123D2A]">{progress}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#E5EAE2] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#176B45] to-[#66B84A] transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-[#778477] mt-1.5">
                      <span>Sowing</span>
                      <span>Vegetative</span>
                      <span>Flowering</span>
                      <span>Harvest</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Row 4: Farm Analytics Chart (7 cols) + Today's Farm Plan (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7">
          <ChartCard
            title="Farm Income vs. Expenses"
            subtitle="Monthly cashflow calculated directly from your Farm Ledger entries."
            rightSlot={
              <button
                type="button"
                onClick={() => setActiveTab('farm-ledger')}
                className="text-xs font-bold text-[#176B45] hover:underline cursor-pointer"
              >
                Full Ledger →
              </button>
            }
          >
            {financials.monthlyCashflow.length === 0 ? (
              <div className="h-[240px] flex flex-col items-center justify-center text-center bg-[#F7F8EF] rounded-xl p-4">
                <p className="text-sm font-semibold text-[#202820]">No transactions logged yet</p>
                <p className="text-xs text-[#778477] mt-1">
                  Add seed, fertilizer, labor, or harvest sales in Farm Ledger to unlock cashflow charts.
                </p>
              </div>
            ) : (
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={financials.monthlyCashflow}
                    margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5EAE2" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: '#516051' }}
                      axisLine={{ stroke: '#E5EAE2' }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: '#778477' }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `₹${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`}
                    />
                    <Tooltip
                      formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, '']}
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #E5EAE2',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="income" name="Income" fill="#176B45" radius={[6, 6, 0, 0]} maxBarSize={36} />
                    <Bar dataKey="expense" name="Expenses" fill="#F28C38" radius={[6, 6, 0, 0]} maxBarSize={36} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </ChartCard>
        </div>

        <div className="lg:col-span-5 agro-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2 mb-3.5">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#202820]">
                  Today&apos;s Farm Plan
                </h2>
                <p className="text-xs text-[#778477] mt-0.5">
                  Actionable priorities derived from your farm records.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('my-farm')}
                className="text-xs font-bold text-[#176B45] hover:underline shrink-0 cursor-pointer"
              >
                View All
              </button>
            </div>

            <div className="space-y-2.5">
              {dailyPlan.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#E5EAE2] bg-[#F7F8EF]/70 p-3.5 hover:border-[#C7D8C2] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] font-bold text-[#176B45]">
                      {item.relevantCrop} · {item.source}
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
                      {item.priority}
                    </StatusBadge>
                  </div>
                  <p className="text-xs font-bold text-[#202820] leading-snug">
                    {item.recommendation}
                  </p>
                  <p className="text-[11px] text-[#516051] mt-1 leading-relaxed">{item.reason}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 5: Quick Action Tools Grid */}
      <section>
        <SectionHeader
          title="Quick Farming Tools"
          subtitle="Jump straight into diagnostics, calculators, market analysis, and verified organic research."
        />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                type="button"
                onClick={() => setActiveTab(action.id)}
                className="agro-card-interactive p-4 text-left flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${action.iconBg}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#202820]">{action.title}</div>
                  <div className="text-xs text-[#778477] mt-0.5">{action.subtitle}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Row 6: Recent Farm Notes (7 cols) + AgroDost AI Card (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Farm Notes & Calendar */}
        <section className="lg:col-span-7 agro-card p-5">
          <SectionHeader
            title="Recent Farm Notes & Activities"
            subtitle="Chronological field memory and scheduled operations."
            action={
              <button
                type="button"
                onClick={() => setActiveTab('my-farm')}
                className="text-xs font-bold text-[#176B45] hover:underline cursor-pointer"
              >
                Open Farm Memory →
              </button>
            }
          />

          <div className="space-y-2.5">
            {farmMemory.slice(0, 3).map((note) => (
              <div
                key={note.id}
                className="flex items-start gap-3 p-3 rounded-xl border border-[#E5EAE2] bg-white hover:bg-[#F7F8EF]/60 transition-colors"
              >
                <div className="w-9 h-9 rounded-xl bg-[#E6F0DF] text-[#176B45] flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#202820] truncate">{note.title}</p>
                    <span className="text-[11px] text-[#778477] tabular-nums inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {note.date}
                    </span>
                  </div>
                  <p className="text-xs text-[#516051] mt-0.5 line-clamp-2">{note.details}</p>
                  <p className="text-[11px] font-medium text-[#176B45] mt-1">
                    {note.cropName} · {note.category}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* AgroDost AI Assistant Entry Card */}
        <section className="lg:col-span-5 rounded-[22px] bg-[#123D2A] text-white p-6 flex flex-col justify-between shadow-sm">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-white/10 text-[#B5D957] text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Multilingual Kisan AI</span>
            </div>
            <h2 className="text-xl font-extrabold tracking-tight text-white">
              Ask {t.brandName || 'AgroDost'} AI
            </h2>
            <p className="text-xs sm:text-sm text-[#DCECE2] mt-1.5 leading-relaxed">
              Get instant, farm-aware answers on fertilizer dosages, pest control, irrigation, and government subsidies in 30+ Indian languages.
            </p>

            <div className="mt-4 space-y-2">
              {[
                'What is the right CRI irrigation timing and Urea dose for Wheat?',
                'Organic Jeevamrita & Panchagavya schedule for vegetable plots',
                'How do I check PM-KISAN e-KYC and crop insurance eligibility?',
              ].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => setActiveTab('ai-chatbot')}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-xs text-[#E6F0DF] transition-colors cursor-pointer flex items-center justify-between gap-2"
                >
                  <span className="truncate">{prompt}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#B5D957] shrink-0" />
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('ai-chatbot')}
            className="mt-5 w-full py-3 rounded-xl bg-[#B5D957] hover:bg-[#A6CC46] text-[#123D2A] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Bot className="w-4 h-4" />
            <span>Open Full AI Assistant</span>
          </button>
        </section>
      </div>
    </div>
  );
};
