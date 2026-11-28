import {
  buildPollutantReadings,
  calculateIndicativeCpcbAqi,
} from '../../src/shared/aqi.ts';
import type {
  AirQualityPayload,
  GeoLocation,
  HourlyAirPoint,
} from '../../src/shared/types.ts';

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
  cachedAt: string;
}

const geocodeCache = new Map<string, CacheEntry<GeoLocation[]>>();
const aqCache = new Map<string, CacheEntry<AirQualityPayload>>();

const GEOCODE_TTL_MS = 15 * 60 * 1000;
const AQ_TTL_MS = 10 * 60 * 1000;
const EXTERNAL_TIMEOUT_MS = 8000;
const MAX_CACHE_ENTRIES = 250;

function setBoundedCache<T>(map: Map<string, CacheEntry<T>>, key: string, entry: CacheEntry<T>) {
  if (map.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = map.keys().next().value;
    if (oldestKey !== undefined) {
      map.delete(oldestKey);
    }
  }
  map.set(key, entry);
}

async function fetchWithTimeout(url: string, timeoutMs = EXTERNAL_TIMEOUT_MS): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'BreatheWiseAI/1.0',
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

export async function searchLocations(query: string): Promise<{
  results: GeoLocation[];
  cached: boolean;
}> {
  const key = query.toLowerCase().trim();
  const now = Date.now();
  const existing = geocodeCache.get(key);
  if (existing && existing.expiresAt > now) {
    return { results: existing.data, cached: true };
  }

  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
  url.searchParams.set('name', query);
  url.searchParams.set('count', '8');
  url.searchParams.set('language', 'en');
  url.searchParams.set('format', 'json');

  const response = await fetchWithTimeout(url.toString());
  if (!response.ok) {
    throw new Error(`Geocoding provider responded with status ${response.status}`);
  }

  const json = (await response.json()) as {
    results?: Array<{
      id: number;
      name: string;
      country?: string;
      country_code?: string;
      admin1?: string;
      latitude: number;
      longitude: number;
      timezone?: string;
      population?: number;
    }>;
  };

  const results: GeoLocation[] = (Array.isArray(json.results) ? json.results : []).map((item) => ({
    id: item.id,
    name: item.name,
    country: item.country ?? 'Unknown',
    countryCode: item.country_code,
    admin1: item.admin1,
    latitude: item.latitude,
    longitude: item.longitude,
    timezone: item.timezone,
    population: item.population,
  }));

  setBoundedCache(geocodeCache, key, {
    data: results,
    expiresAt: now + GEOCODE_TTL_MS,
    cachedAt: new Date().toISOString(),
  });

  return { results, cached: false };
}

async function fetchOptionalWaqiStation(
  lat: number,
  lon: number
): Promise<AirQualityPayload['waqiStation']> {
  const token = process.env.WAQI_API_TOKEN?.trim();
  if (!token || token === 'MY_WAQI_TOKEN') {
    return null;
  }

  try {
    const url = `https://api.waqi.info/feed/geo:${lat.toFixed(4)};${lon.toFixed(4)}/?token=${encodeURIComponent(token)}`;
    const res = await fetchWithTimeout(url, 5000);
    if (!res.ok) return null;
    const json = (await res.json()) as {
      status?: string;
      data?: {
        aqi?: number;
        city?: { name?: string };
        time?: { iso?: string };
      };
    };
    if (
      json.status !== 'ok' ||
      typeof json.data?.aqi !== 'number' ||
      !json.data?.city?.name
    ) {
      return null;
    }
    return {
      stationName: json.data.city.name,
      measuredAqi: json.data.aqi,
      time: json.data.time?.iso ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export async function getAirQualityForCoordinates(params: {
  lat: number;
  lon: number;
  name?: string;
  country?: string;
  admin1?: string;
}): Promise<AirQualityPayload> {
  const cacheKey = `${params.lat.toFixed(2)}:${params.lon.toFixed(2)}`;
  const now = Date.now();
  const cachedEntry = aqCache.get(cacheKey);
  if (cachedEntry && cachedEntry.expiresAt > now) {
    return cachedEntry.data;
  }

  try {
    const url = new URL('https://air-quality-api.open-meteo.com/v1/air-quality');
    url.searchParams.set('latitude', params.lat.toFixed(4));
    url.searchParams.set('longitude', params.lon.toFixed(4));
    url.searchParams.set(
      'current',
      'us_aqi,european_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,dust,uv_index'
    );
    url.searchParams.set(
      'hourly',
      'pm10,pm2_5,us_aqi,nitrogen_dioxide,ozone'
    );
    url.searchParams.set('past_days', '1');
    url.searchParams.set('forecast_days', '2');
    url.searchParams.set('timezone', 'auto');

    const [aqRes, waqiStation] = await Promise.all([
      fetchWithTimeout(url.toString()),
      fetchOptionalWaqiStation(params.lat, params.lon),
    ]);

    if (!aqRes.ok) {
      throw new Error(`Air quality provider responded with status ${aqRes.status}`);
    }

    const raw = (await aqRes.json()) as {
      timezone?: string;
      current?: {
        time?: string;
        us_aqi?: number | null;
        european_aqi?: number | null;
        pm10?: number | null;
        pm2_5?: number | null;
        carbon_monoxide?: number | null;
        nitrogen_dioxide?: number | null;
        sulphur_dioxide?: number | null;
        ozone?: number | null;
        dust?: number | null;
        uv_index?: number | null;
      };
      hourly?: {
        time?: string[];
        pm10?: Array<number | null>;
        pm2_5?: Array<number | null>;
        us_aqi?: Array<number | null>;
        nitrogen_dioxide?: Array<number | null>;
        ozone?: Array<number | null>;
      };
    };

    const current = raw.current ?? {};
    const currentTimeStr = current.time ?? null;
    const currentTimestamp = currentTimeStr ? Date.parse(currentTimeStr) : Date.now();

    const times = raw.hourly?.time ?? [];
    const hourly: HourlyAirPoint[] = [];
    for (let i = 0; i < times.length; i += 1) {
      const t = times[i];
      const parsed = Date.parse(t);
      const isForecast = Number.isFinite(parsed) && parsed > currentTimestamp;
      const dateObj = new Date(t);
      const hourLabel = Number.isNaN(dateObj.getTime())
        ? t.slice(11, 16)
        : dateObj.toLocaleTimeString('en-US', {
            hour: 'numeric',
            hour12: true,
          });

      // Keep a readable ~36h window around now (12h past + 24h forecast)
      if (
        Number.isFinite(parsed) &&
        parsed >= currentTimestamp - 12 * 3600 * 1000 &&
        parsed <= currentTimestamp + 24 * 3600 * 1000
      ) {
        hourly.push({
          time: t,
          hourLabel,
          usAqi: raw.hourly?.us_aqi?.[i] ?? null,
          pm25: raw.hourly?.pm2_5?.[i] ?? null,
          pm10: raw.hourly?.pm10?.[i] ?? null,
          no2: raw.hourly?.nitrogen_dioxide?.[i] ?? null,
          o3: raw.hourly?.ozone?.[i] ?? null,
          isForecast,
        });
      }
    }

    const pollutants = buildPollutantReadings({
      pm2_5: current.pm2_5,
      pm10: current.pm10,
      co: current.carbon_monoxide,
      no2: current.nitrogen_dioxide,
      o3: current.ozone,
      so2: current.sulphur_dioxide,
    });

    const cpcbIndicative = calculateIndicativeCpcbAqi({
      pm2_5: current.pm2_5,
      pm10: current.pm10,
      no2: current.nitrogen_dioxide,
      so2: current.sulphur_dioxide,
      coUgM3: current.carbon_monoxide,
      o3: current.ozone,
    });

    const fetchedAt = new Date().toISOString();
    const payload: AirQualityPayload = {
      location: {
        name: params.name ?? `Coordinates (${params.lat.toFixed(2)}, ${params.lon.toFixed(2)})`,
        country: params.country ?? '',
        admin1: params.admin1,
        latitude: params.lat,
        longitude: params.lon,
        timezone: raw.timezone ?? 'UTC',
      },
      fetchedAt,
      observationTime: currentTimeStr,
      source: waqiStation
        ? 'Open-Meteo Air Quality Model (CAMS/NOAA) + WAQI Ground Station'
        : 'Open-Meteo Air Quality API (CAMS/NOAA assimilated model)',
      waqiStation,
      dataType: waqiStation ? 'ground_station_and_model' : 'model_assimilated_and_forecast',
      isCachedFallback: false,
      usAqi: typeof current.us_aqi === 'number' ? Math.round(current.us_aqi) : null,
      europeanAqi:
        typeof current.european_aqi === 'number'
          ? Math.round(current.european_aqi)
          : null,
      cpcbIndicative,
      pollutants,
      hourly,
      uvIndex: current.uv_index ?? null,
      dust: current.dust ?? null,
      limitations: [
        'Open-Meteo current and hourly concentrations are regional atmospheric model estimates (CAMS/NOAA grid), not direct street-corner sensor readings.',
        'Micro-environments near busy intersections, construction, or indoor cooking may experience higher concentrations than the regional grid.',
        cpcbIndicative.note,
      ],
    };

    setBoundedCache(aqCache, cacheKey, {
      data: payload,
      expiresAt: now + AQ_TTL_MS,
      cachedAt: fetchedAt,
    });

    return payload;
  } catch (err) {
    // Only return previously cached data with original timestamp if available; never fabricate live values.
    if (cachedEntry) {
      return {
        ...cachedEntry.data,
        isCachedFallback: true,
        cachedAt: cachedEntry.cachedAt,
      };
    }
    throw err;
  }
}
