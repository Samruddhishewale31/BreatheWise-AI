import { useEffect, useState } from 'react';
import { LocateFixed, MapPin, Search, X } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import type { GeoLocation } from '../shared/types';

const POPULAR_CITIES: GeoLocation[] = [
  {
    id: 1273294,
    name: 'New Delhi',
    country: 'India',
    admin1: 'Delhi',
    latitude: 28.6139,
    longitude: 77.209,
    timezone: 'Asia/Kolkata',
  },
  {
    id: 1275339,
    name: 'Mumbai',
    country: 'India',
    admin1: 'Maharashtra',
    latitude: 19.076,
    longitude: 72.8777,
    timezone: 'Asia/Kolkata',
  },
  {
    id: 2643743,
    name: 'London',
    country: 'United Kingdom',
    admin1: 'England',
    latitude: 51.5074,
    longitude: -0.1278,
    timezone: 'Europe/London',
  },
  {
    id: 5391959,
    name: 'San Francisco',
    country: 'United States',
    admin1: 'California',
    latitude: 37.7749,
    longitude: -122.4194,
    timezone: 'America/Los_Angeles',
  },
  {
    id: 1850147,
    name: 'Tokyo',
    country: 'Japan',
    admin1: 'Tokyo',
    latitude: 35.6762,
    longitude: 139.6503,
    timezone: 'Asia/Tokyo',
  },
  {
    id: 1816670,
    name: 'Beijing',
    country: 'China',
    admin1: 'Beijing',
    latitude: 39.9042,
    longitude: 116.4074,
    timezone: 'Asia/Shanghai',
  },
];

export function LocationSelectorModal() {
  const {
    locationModalOpen,
    setLocationModalOpen,
    selectLocation,
    selectedLocation,
    useBrowserGeolocation,
    geoLoading,
    geoError,
  } = useAppContext();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeoLocation[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  useEffect(() => {
    if (!locationModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLocationModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [locationModalOpen, setLocationModalOpen]);

  useEffect(() => {
    if (!locationModalOpen) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearchError(null);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      setSearchError(null);
      try {
        const res = await fetch(
          `/api/geocode?q=${encodeURIComponent(trimmed)}`
        );
        const json = (await res.json()) as {
          ok: boolean;
          results?: GeoLocation[];
          error?: string;
        };
        if (!res.ok || !json.ok) {
          throw new Error(json.error ?? 'City search failed');
        }
        setResults(json.results ?? []);
      } catch (err) {
        setSearchError(
          err instanceof Error ? err.message : 'Unable to search cities right now.'
        );
      } finally {
        setSearching(false);
      }
    }, 320);

    return () => clearTimeout(timer);
  }, [query, locationModalOpen]);

  if (!locationModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="location-modal-title"
      onClick={() => setLocationModalOpen(false)}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#121C18]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2
              id="location-modal-title"
              className="text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              Select City or Coordinates
            </h2>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
              Powered by Open-Meteo Geocoding
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLocationModalOpen(false)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-emerald-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            aria-label="Close location selector"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div className="relative">
            <label htmlFor="city-search-input" className="sr-only">
              Search city name
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="city-search-input"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search city (e.g., Delhi, Pune, Chicago, Lahore)..."
              autoFocus
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <button
            type="button"
            onClick={() => void useBrowserGeolocation()}
            disabled={geoLoading}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-700/30 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-900 transition-colors hover:bg-emerald-100 disabled:opacity-60 dark:border-emerald-700/50 dark:bg-emerald-950/40 dark:text-emerald-200 dark:hover:bg-emerald-950/70"
          >
            <LocateFixed className="h-4 w-4" aria-hidden="true" />
            <span>{geoLoading ? 'Detecting location...' : 'Use Browser Geolocation'}</span>
          </button>

          {geoError && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
              {geoError}
            </p>
          )}

          {searchError && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200">
              {searchError}
            </p>
          )}

          {searching && (
            <div className="space-y-2 py-2">
              <div className="h-10 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
              <div className="h-10 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
            </div>
          )}

          {!searching && query.trim().length >= 2 && results.length === 0 && !searchError && (
            <p className="py-4 text-center text-sm text-slate-500 dark:text-slate-400">
              No matching cities found for “{query}”. Try another spelling.
            </p>
          )}

          {results.length > 0 && (
            <div className="max-h-56 space-y-1.5 overflow-y-auto">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Search results
              </p>
              {results.map((loc) => (
                <button
                  key={`${loc.id}-${loc.latitude}`}
                  type="button"
                  onClick={() => void selectLocation(loc)}
                  className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-3 py-2.5 text-left text-sm transition-colors hover:border-emerald-500 hover:bg-emerald-50/50 dark:border-slate-800 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/30"
                >
                  <div className="flex items-center gap-2.5">
                    <MapPin className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                    <div>
                      <div className="font-medium text-slate-900 dark:text-slate-100">
                        {loc.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {[loc.admin1, loc.country].filter(Boolean).join(' · ')}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {loc.latitude.toFixed(2)}, {loc.longitude.toFixed(2)}
                  </span>
                </button>
              ))}
            </div>
          )}

          {query.trim().length < 2 && (
            <div>
              <p className="mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                Quick-select cities
              </p>
              <div className="grid grid-cols-2 gap-2">
                {POPULAR_CITIES.map((city) => {
                  const isActive = selectedLocation?.name === city.name;
                  return (
                    <button
                      key={city.id}
                      type="button"
                      onClick={() => void selectLocation(city)}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                        isActive
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-100'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <span className="truncate font-medium">{city.name}</span>
                      <span className="ml-2 shrink-0 text-xs text-slate-500 dark:text-slate-400">
                        {city.countryCode ?? city.country.slice(0, 3)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
