/**
 * AgroDost 2.0 — Weather & Field Operation Advisory
 * Real Open-Meteo API + Browser GPS Geolocation + Offline Cache + Honest Source Labeling
 * Syncs live/cached weather directly to AppContext for Dashboard & Daily Farm Plan.
 */

import React, { useState, useCallback } from 'react';
import {
  CloudSun,
  Sun,
  CloudRain,
  Wind,
  Droplets,
  Share2,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  Calendar,
  Check,
  LocateFixed,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEFAULT_WEATHER_DATA } from '../../data/agriData';
import { WeatherData } from '../../types';
import { shareOrCopy } from '../../utils/shareUtils';
import { getCachedWeather, saveCachedWeather } from '../../utils/offlineCache';
import { PageHeader, StatusBadge } from '../ui/AgroUI';

interface LiveCoords {
  lat: number;
  lng: number;
  accuracy: number;
  altitude?: number | null;
  timestamp: number;
}

const REGIONAL_WEATHER_DATA: Record<'pune' | 'ludhiana' | 'varanasi', WeatherData> = {
  pune: { ...DEFAULT_WEATHER_DATA, source: 'reference' },
  ludhiana: {
    city: 'Ludhiana & Central Punjab',
    state: 'Punjab',
    temp: 22,
    feelsLike: 23,
    condition: 'Hazy Sunshine / Crisp Winter',
    humidity: 48,
    windSpeedKmH: 8,
    rainfallProbability: 5,
    uvIndex: 5,
    source: 'reference',
    forecast: [
      { day: 'Today', tempMax: 24, tempMin: 12, condition: 'Clear Sky', rainProb: 5 },
      { day: 'Tomorrow', tempMax: 24, tempMin: 11, condition: 'Sunny', rainProb: 0 },
      { day: 'Day 3', tempMax: 25, tempMin: 12, condition: 'Clear Sky', rainProb: 0 },
      { day: 'Day 4', tempMax: 23, tempMin: 10, condition: 'Hazy Sun', rainProb: 10 },
      { day: 'Day 5', tempMax: 22, tempMin: 11, condition: 'Partly Cloudy', rainProb: 20 },
    ],
    farmingAdvisory: [
      { category: 'Sowing', status: 'Favorable', message: 'Ideal soil temperature window for HD-3086 and PBW-550 wheat sowing.' },
      { category: 'Spraying', status: 'Favorable', message: 'Calm morning winds (<10 km/h) are favorable for pre-emergence sprays.' },
      { category: 'Irrigation', status: 'Favorable', message: 'Proceed with pre-sowing rauni irrigation without rain disruption.' },
    ],
  },
  varanasi: {
    city: 'Varanasi & Eastern UP',
    state: 'Uttar Pradesh',
    temp: 26,
    feelsLike: 27,
    condition: 'Clear Sky / Sunny',
    humidity: 62,
    windSpeedKmH: 10,
    rainfallProbability: 10,
    uvIndex: 6,
    source: 'reference',
    forecast: [
      { day: 'Today', tempMax: 28, tempMin: 16, condition: 'Sunny', rainProb: 10 },
      { day: 'Tomorrow', tempMax: 29, tempMin: 16, condition: 'Clear Sky', rainProb: 5 },
      { day: 'Day 3', tempMax: 28, tempMin: 15, condition: 'Sunny', rainProb: 5 },
      { day: 'Day 4', tempMax: 27, tempMin: 15, condition: 'Partly Cloudy', rainProb: 15 },
      { day: 'Day 5', tempMax: 26, tempMin: 14, condition: 'Clear Sky', rainProb: 10 },
    ],
    farmingAdvisory: [
      { category: 'Harvesting', status: 'Favorable', message: 'Dry weather enables smooth combine harvesting of late paddy.' },
      { category: 'Spraying', status: 'Favorable', message: 'Low dew drying time after 9 AM supports safe foliar spraying.' },
      { category: 'Protection', status: 'Caution', message: 'Monitor potato plots for early blight as nighttime humidity rises.' },
    ],
  },
};

function mapWmoCodeToCondition(code: number): { text: string; icon: 'sun' | 'cloud-sun' | 'rain' } {
  if (code === 0) return { text: 'Clear Sky (Sunny)', icon: 'sun' };
  if (code === 1 || code === 2) return { text: 'Mainly Clear / Fair', icon: 'cloud-sun' };
  if (code === 3) return { text: 'Overcast / Cloud Cover', icon: 'cloud-sun' };
  if (code >= 45 && code <= 48) return { text: 'Morning Fog / Haze', icon: 'cloud-sun' };
  if (code >= 51 && code <= 55) return { text: 'Light Drizzle', icon: 'rain' };
  if (code >= 61 && code <= 65) return { text: 'Rain Showers', icon: 'rain' };
  if (code >= 71 && code <= 77) return { text: 'Hail / Flurries', icon: 'rain' };
  if (code >= 80 && code <= 82) return { text: 'Heavy Rain Showers', icon: 'rain' };
  if (code >= 95) return { text: 'Thunderstorms', icon: 'rain' };
  return { text: 'Partly Cloudy', icon: 'cloud-sun' };
}

function generateLocalizedAdvisories(
  temp: number,
  humidity: number,
  windSpeed: number,
  rainProb: number
): WeatherData['farmingAdvisory'] {
  const advisories: WeatherData['farmingAdvisory'] = [];
  if (windSpeed > 15) {
    advisories.push({
      category: 'Spraying',
      status: 'Caution',
      message: `High wind (${windSpeed} km/h) creates spray drift risk. Postpone foliar sprays until calm morning hours.`,
    });
  } else if (rainProb > 45) {
    advisories.push({
      category: 'Spraying',
      status: 'Caution',
      message: `Rain probability is high (${rainProb}%). Delay foliar sprays by 24 hours to prevent wash-off.`,
    });
  } else {
    advisories.push({
      category: 'Spraying',
      status: 'Favorable',
      message: `Calm wind (${windSpeed} km/h) and low rain chance (${rainProb}%) support safe foliar spraying.`,
    });
  }

  if (rainProb > 40) {
    advisories.push({
      category: 'Irrigation',
      status: 'Caution',
      message: `Rainfall probability (${rainProb}%) suggests pausing scheduled flood/tubewell irrigation to prevent waterlogging.`,
    });
  } else if (temp > 32 || (humidity < 40 && temp > 28)) {
    advisories.push({
      category: 'Irrigation',
      status: 'Favorable',
      message: `Elevated temperature (${temp}°C) increases evapotranspiration. Light evening drip/sprinkler irrigation helps crop turgidity.`,
    });
  } else {
    advisories.push({
      category: 'Irrigation',
      status: 'Favorable',
      message: `Moderate conditions. Continue standard irrigation schedule for your crop stage.`,
    });
  }

  if (humidity > 70 && temp >= 18 && temp <= 28) {
    advisories.push({
      category: 'Protection',
      status: 'Caution',
      message: `High humidity (${humidity}%) at ${temp}°C favors fungal blight/rust spores. Inspect lower leaves.`,
    });
  } else {
    advisories.push({
      category: 'Protection',
      status: 'Favorable',
      message: `Balanced atmospheric conditions. Maintain routine field scouting.`,
    });
  }

  return advisories;
}

export const WeatherAdvisoryView: React.FC = () => {
  const { addToast, setLatestWeather, t } = useApp();
  const initialCache = getCachedWeather();

  const [selectedRegion, setSelectedRegion] = useState<'pune' | 'ludhiana' | 'varanasi' | 'custom'>(
    initialCache ? initialCache.regionKey : 'pune'
  );
  const [liveCoords, setLiveCoords] = useState<LiveCoords | null>(initialCache?.coords || null);
  const [isLocating, setIsLocating] = useState(false);
  const [isLoadingWeather, setIsLoadingWeather] = useState(false);
  const [isShared, setIsShared] = useState(false);
  const [elevation, setElevation] = useState<number | null>(initialCache?.elevation ?? null);
  const [localizedWeather, setLocalizedWeather] = useState<WeatherData | null>(
    initialCache?.regionKey === 'custom' ? initialCache.weather : null
  );
  const [lastUpdated, setLastUpdated] = useState<string>(initialCache?.cachedAt || '');
  const [fetchStatusNote, setFetchStatusNote] = useState<string | null>(null);

  const fetchWeatherForCoordinates = useCallback(
    async (lat: number, lng: number, accuracy: number) => {
      setIsLoadingWeather(true);
      setFetchStatusNote(null);
      try {
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(4)}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max&timezone=auto`;
        const res = await fetch(weatherUrl);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const current = data.current;
        const daily = data.daily;

        let resolvedElevation: number | null = null;
        if (data.elevation !== undefined) {
          resolvedElevation = Math.round(data.elevation);
          setElevation(resolvedElevation);
        }

        let detectedCity = `Field Station (${lat.toFixed(3)}°, ${lng.toFixed(3)}°)`;
        let detectedState = 'Local Coordinates';
        try {
          const geoRes = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10`
          );
          if (geoRes.ok) {
            const geoData = await geoRes.json();
            const address = geoData.address || {};
            const town = address.village || address.suburb || address.town || address.city || address.county || '';
            const district = address.state_district || address.state || '';
            if (town || district) {
              detectedCity = town ? `${town}, ${district}` : district;
              detectedState = address.state || 'India';
            }
          }
        } catch {}

        const cond = mapWmoCodeToCondition(current.weather_code);
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const forecastList = (daily.time || []).slice(0, 5).map((dateStr: string, idx: number) => {
          const d = new Date(dateStr);
          const dayLabel = idx === 0 ? 'Today' : idx === 1 ? 'Tomorrow' : dayNames[d.getDay()] || `Day ${idx + 1}`;
          const fcCond = mapWmoCodeToCondition(daily.weather_code[idx] ?? 0);
          return {
            day: dayLabel,
            tempMax: Math.round(daily.temperature_2m_max[idx] ?? current.temperature_2m + 4),
            tempMin: Math.round(daily.temperature_2m_min[idx] ?? current.temperature_2m - 5),
            condition: fcCond.text,
            rainProb: Math.round(daily.precipitation_probability_max[idx] ?? 10),
          };
        });

        const tempVal = Math.round(current.temperature_2m);
        const humidityVal = Math.round(current.relative_humidity_2m);
        const windVal = Math.round(current.wind_speed_10m);
        const rainProbVal = Math.round(daily.precipitation_probability_max?.[0] ?? 10);

        const newWeather: WeatherData = {
          city: detectedCity,
          state: detectedState,
          temp: tempVal,
          feelsLike: Math.round(current.apparent_temperature ?? current.temperature_2m),
          condition: cond.text,
          humidity: humidityVal,
          windSpeedKmH: windVal,
          rainfallProbability: rainProbVal,
          uvIndex: Math.round(daily.uv_index_max?.[0] ?? 6),
          source: 'live-open-meteo',
          lastUpdatedIso: new Date().toISOString(),
          forecast: forecastList,
          farmingAdvisory: generateLocalizedAdvisories(tempVal, humidityVal, windVal, rainProbVal),
        };

        const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        setLocalizedWeather(newWeather);
        setLatestWeather(newWeather);
        setLastUpdated(nowLabel);
        setSelectedRegion('custom');

        saveCachedWeather({
          weather: { ...newWeather, source: 'cached-open-meteo' },
          locationName: detectedCity,
          elevation: resolvedElevation,
          coords: { lat, lng, accuracy, timestamp: Date.now() },
          regionKey: 'custom',
          cachedAt: nowLabel,
        });

        addToast('Live Weather Synced', `Open-Meteo forecast updated for ${detectedCity}.`, 'success');
      } catch {
        const cached = getCachedWeather();
        if (cached?.weather) {
          const cachedW: WeatherData = { ...cached.weather, source: 'cached-open-meteo' };
          setLocalizedWeather(cachedW);
          setLatestWeather(cachedW);
          setLastUpdated(cached.cachedAt);
          setSelectedRegion(cached.regionKey);
          setFetchStatusNote(
            `Live weather service unreachable. Showing cached Open-Meteo forecast from ${cached.cachedAt}.`
          );
        } else {
          setFetchStatusNote(
            'Could not connect to Open-Meteo right now. Showing regional reference weather below (not live).'
          );
        }
      } finally {
        setIsLoadingWeather(false);
      }
    },
    [addToast, setLatestWeather]
  );

  const handleGetLiveLocation = useCallback(() => {
    if (!navigator.geolocation) {
      addToast('GPS Unavailable', 'Browser geolocation is not available. Select a region below.', 'warning');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        const { latitude, longitude, accuracy, altitude } = position.coords;
        setLiveCoords({
          lat: latitude,
          lng: longitude,
          accuracy: Math.round(accuracy),
          altitude: altitude ? Math.round(altitude) : null,
          timestamp: Date.now(),
        });
        fetchWeatherForCoordinates(latitude, longitude, Math.round(accuracy));
      },
      () => {
        setIsLocating(false);
        setFetchStatusNote(
  'Location permission was denied. Please enable location access or select your farm region manually. Showing regional reference weather, not live local weather.'
);
addToast(
  'Location Access Needed',
  'Enable location permission to fetch live weather for your farm.',
  'info'
);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, [addToast, fetchWeatherForCoordinates]);

  const activeWeather: WeatherData =
    selectedRegion === 'custom' && localizedWeather
      ? localizedWeather
      : REGIONAL_WEATHER_DATA[selectedRegion === 'custom' ? 'pune' : selectedRegion];

  const handleShareWeather = async () => {
    await shareOrCopy(
      {
        title: 'AgroDost Weather & Field Advisory',
        text: `AgroDost Weather for ${activeWeather.city}: ${activeWeather.temp}°C (${activeWeather.condition}), Humidity ${activeWeather.humidity}%, Wind ${activeWeather.windSpeedKmH} km/h, Rain ${activeWeather.rainfallProbability}%. Advisory: ${activeWeather.farmingAdvisory[0]?.message || ''}`,
      },
      () => {
        setIsShared(true);
        addToast('Copied to Clipboard', 'Weather summary copied to share.', 'success');
        setTimeout(() => setIsShared(false), 2500);
      },
      () => addToast('Weather Shared', 'Weather report shared successfully.', 'success')
    );
  };

  const sourceBadge =
    activeWeather.source === 'live-open-meteo'
      ? { label: 'Live Open-Meteo', variant: 'success' as const }
      : activeWeather.source === 'cached-open-meteo'
      ? { label: 'Cached Open-Meteo', variant: 'info' as const }
      : { label: 'Regional Reference Model', variant: 'warning' as const };

  return (
    <div className="space-y-6">
      <PageHeader
        category="Meteorology & Field Safety"
        title={t.liveWeather || 'Weather & Spray Advisory'}
        subtitle="Check local temperature, wind speed, rainfall risk, and spraying/irrigation windows via Open-Meteo."
        icon={<CloudSun className="w-5 h-5" />}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleGetLiveLocation}
              disabled={isLocating || isLoadingWeather}
              className="agro-btn-primary text-xs"
            >
              <LocateFixed className={`w-4 h-4 ${isLocating || isLoadingWeather ? 'animate-spin' : ''}`} />
              <span>
                {isLocating ? 'Locating GPS...' : isLoadingWeather ? 'Fetching...' : t.useMyLocation || 'Use My GPS'}
              </span>
            </button>
            <button type="button" onClick={handleShareWeather} className="agro-btn-secondary text-xs">
              {isShared ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
              <span>{t.shareWeather || 'Share'}</span>
            </button>
          </div>
        }
      />

      {fetchStatusNote && (
        <div className="rounded-xl bg-[#FFF5D9] border border-[#F3D895] px-4 py-3 text-xs font-medium text-[#6B4400]">
          {fetchStatusNote}
        </div>
      )}

      {/* Main Weather Card (PDF Pages 1 & 4 style) */}
      <section className="rounded-[22px] bg-gradient-to-br from-[#123D2A] via-[#176B45] to-[#1D7F5C] text-white p-6 sm:p-7 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E6F0DF]">
                <MapPin className="w-4 h-4 text-[#B5D957]" />
                {activeWeather.city} · {activeWeather.state}
              </span>
              <StatusBadge variant={sourceBadge.variant}>{sourceBadge.label}</StatusBadge>
            </div>

            <div className="flex items-baseline gap-4 pt-1">
              <span className="text-5xl sm:text-6xl font-extrabold tabular-nums tracking-tight">
                {activeWeather.temp}°C
              </span>
              <div>
                <p className="text-sm font-semibold text-white">{activeWeather.condition}</p>
                <p className="text-xs text-[#DCECE2]">Feels like {activeWeather.feelsLike}°C</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-[#DCECE2] pt-1">
              {liveCoords && selectedRegion === 'custom' && (
                <span className="tabular-nums">
                  GPS: {liveCoords.lat.toFixed(3)}°N, {liveCoords.lng.toFixed(3)}°E
                </span>
              )}
              {elevation !== null && selectedRegion === 'custom' && <span>· Elev {elevation}m</span>}
              {lastUpdated && selectedRegion === 'custom' && <span>· Updated {lastUpdated}</span>}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white/10 backdrop-blur-xs border border-white/15 rounded-2xl p-4">
            <div>
              <span className="text-[11px] text-[#DCECE2] flex items-center gap-1">
                <Droplets className="w-3.5 h-3.5 text-[#78C8E8]" /> Humidity
              </span>
              <span className="text-xl font-bold tabular-nums block mt-1">{activeWeather.humidity}%</span>
            </div>
            <div>
              <span className="text-[11px] text-[#DCECE2] flex items-center gap-1">
                <Wind className="w-3.5 h-3.5 text-[#B5D957]" /> Wind
              </span>
              <span className="text-xl font-bold tabular-nums block mt-1">{activeWeather.windSpeedKmH} km/h</span>
            </div>
            <div>
              <span className="text-[11px] text-[#DCECE2] flex items-center gap-1">
                <CloudRain className="w-3.5 h-3.5 text-[#78C8E8]" /> Rain Risk
              </span>
              <span className="text-xl font-bold tabular-nums block mt-1">{activeWeather.rainfallProbability}%</span>
            </div>
            <div>
              <span className="text-[11px] text-[#DCECE2] flex items-center gap-1">
                <Sun className="w-3.5 h-3.5 text-[#FFD166]" /> UV Index
              </span>
              <span className="text-xl font-bold tabular-nums block mt-1">{activeWeather.uvIndex}</span>
            </div>
          </div>
        </div>

        {/* Region Quick Switcher */}
        <div className="mt-5 pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-[#DCECE2]">Switch Regional Reference Zone:</span>
          <div className="flex flex-wrap gap-2">
            {([
              { id: 'pune', label: 'Pune (MH)' },
              { id: 'ludhiana', label: 'Ludhiana (PB)' },
              { id: 'varanasi', label: 'Varanasi (UP)' },
            ] as const).map((reg) => (
              <button
                key={reg.id}
                type="button"
                onClick={() => {
                  setSelectedRegion(reg.id);
                  setLatestWeather(REGIONAL_WEATHER_DATA[reg.id]);
                }}
                className={`px-3 py-1.5 rounded-xl font-semibold transition-colors cursor-pointer ${
                  selectedRegion === reg.id
                    ? 'bg-[#B5D957] text-[#123D2A]'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                {reg.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 5-Day Forecast */}
      <section className="agro-card p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#176B45]" />
            <h2 className="text-sm sm:text-base font-bold text-[#202820]">5-Day Agricultural Outlook</h2>
          </div>
          <span className="text-xs text-[#778477]">{sourceBadge.label}</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {activeWeather.forecast.map((fc, idx) => (
            <div
              key={idx}
              className={`rounded-2xl border p-4 text-center ${
                idx === 0
                  ? 'bg-[#E6F0DF]/70 border-[#B8D4B0]'
                  : 'bg-[#F7F8EF]/70 border-[#E5EAE2]'
              }`}
            >
              <p className="text-xs font-bold text-[#202820]">{fc.day}</p>
              <div className="my-3 flex justify-center">
                {fc.rainProb > 40 ? (
                  <CloudRain className="w-6 h-6 text-[#0E5E7C]" />
                ) : fc.condition.toLowerCase().includes('cloud') ? (
                  <CloudSun className="w-6 h-6 text-[#D97706]" />
                ) : (
                  <Sun className="w-6 h-6 text-[#EAB308]" />
                )}
              </div>
              <p className="text-sm font-bold tabular-nums text-[#202820]">
                {fc.tempMax}° <span className="text-[#778477] font-normal">/ {fc.tempMin}°</span>
              </p>
              <p className="text-[11px] text-[#516051] mt-1 truncate">{fc.condition}</p>
              <p className="text-[11px] font-semibold text-[#0E5E7C] mt-1 tabular-nums">{fc.rainProb}% rain</p>
            </div>
          ))}
        </div>
      </section>

      {/* Field Operation Advisories */}
      <section className="agro-card p-5 sm:p-6 space-y-3.5">
        <h2 className="text-sm sm:text-base font-bold text-[#202820]">
          Field Operation Recommendations
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {activeWeather.farmingAdvisory.map((adv, idx) => (
            <div
              key={idx}
              className={`rounded-2xl border p-4 space-y-2 ${
                adv.status === 'Favorable'
                  ? 'bg-[#E6F0DF]/45 border-[#C7D8C2]'
                  : 'bg-[#FFF5D9]/60 border-[#F3D895]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#202820]">
                  {adv.status === 'Favorable' ? (
                    <CheckCircle2 className="w-4 h-4 text-[#176B45]" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-[#8F5900]" />
                  )}
                  {adv.category}
                </span>
                <StatusBadge variant={adv.status === 'Favorable' ? 'success' : 'warning'}>
                  {adv.status}
                </StatusBadge>
              </div>
              <p className="text-xs text-[#516051] leading-relaxed">{adv.message}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
