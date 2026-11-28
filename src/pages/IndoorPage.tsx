import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Info,
  Sparkles,
  Wind,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useAppContext } from '../context/AppContext';
import type { IndoorOptimizationResponse } from '../shared/types';

const INDOOR_IMG = '/src/assets/images/indoor_air_sanctuary_1795851498628.jpg';

export default function IndoorPage() {
  const { airQuality, selectedLocation, preferences } = useAppContext();

  const [roomType, setRoomType] = useState('Bedroom & Living Area');
  const [roomSizeSqFt, setRoomSizeSqFt] = useState(180);
  const [ventilationType, setVentilationType] = useState('Operable windows only (no central HVAC)');
  const [cookingFuel, setCookingFuel] = useState('Natural gas / LPG stove');
  const [cookingFrequency, setCookingFrequency] = useState('Twice daily');
  const [dustLevel, setDustLevel] = useState<'low' | 'moderate' | 'high'>('moderate');
  const [hasPets, setHasPets] = useState(false);
  const [smokingExposure, setSmokingExposure] = useState(false);
  const [hasPurifier, setHasPurifier] = useState(preferences.hasAirPurifier);
  const [budget, setBudget] = useState<'low' | 'moderate' | 'flexible'>(preferences.budget);

  const [result, setResult] = useState<IndoorOptimizationResponse | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  const toggleStep = (stepKey: string) => {
    setCheckedSteps((prev) =>
      prev.includes(stepKey) ? prev.filter((k) => k !== stepKey) : [...prev, stepKey]
    );
  };

  const runOptimizer = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const pm25 = airQuality?.pollutants.find((p) => p.key === 'pm2_5')?.value ?? null;
      const pm10 = airQuality?.pollutants.find((p) => p.key === 'pm10')?.value ?? null;

      const res = await fetch('/api/assistant/indoor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          airContext: {
            locationName:
              airQuality?.location.name ?? selectedLocation?.name ?? 'Your City',
            usAqi: airQuality?.usAqi ?? null,
            pm25,
            pm10,
            observationTime: airQuality?.observationTime ?? null,
          },
          homeProfile: {
            roomType,
            roomSizeSqFt: Number(roomSizeSqFt) || 180,
            ventilationType,
            cookingFuel,
            cookingFrequency,
            dustLevel,
            hasPets,
            smokingExposure,
            hasPurifier,
            budget,
          },
        }),
      });

      const json = (await res.json()) as {
        ok: boolean;
        data?: IndoorOptimizationResponse;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.data) {
        throw new Error(json.error ?? 'Failed to generate indoor optimization plan.');
      }
      setResult(json.data);
      setCheckedSteps([]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to reach Indoor Air Optimizer.'
      );
    } finally {
      setLoading(false);
    }
  };

  const categoryEntries = result
    ? [
        { key: 'ventilation', title: '01. Ventilation Timing', data: result.categories.ventilation },
        { key: 'airFiltration', title: '02. Air Filtration & CADR', data: result.categories.airFiltration },
        { key: 'cleaning', title: '03. Dust & Wet Cleaning', data: result.categories.cleaning },
        { key: 'cooking', title: '04. Kitchen & Cooking Exhaust', data: result.categories.cooking },
        { key: 'householdSources', title: '05. Household Pollution Sources', data: result.categories.householdSources },
        { key: 'bedroom', title: '06. Bedroom Sleeping Zone', data: result.categories.bedroom },
      ]
    : [];

  return (
    <AppShell
      title="Indoor Air Optimizer"
      subtitle="Recommendation-based home air assessment tailored to outdoor AQI and room setup"
    >
      {/* Honest Non-Sensor Notice */}
      <div className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
        <p className="leading-relaxed">
          <strong>Important note:</strong> BreatheWise AI does not read an indoor hardware air
          sensor. This module provides recommendation-based indoor assessments derived from your
          home profile and current outdoor air conditions.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Questionnaire Form */}
        <form
          onSubmit={runOptimizer}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-[#121C18]"
        >
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Describe Your Home Environment
          </h2>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="indoor-room-type"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Room Type
              </label>
              <select
                id="indoor-room-type"
                value={roomType}
                onChange={(e) => setRoomType(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="Bedroom & Living Area">Bedroom & Living Area</option>
                <option value="Single Bedroom">Single Bedroom</option>
                <option value="Open Kitchen + Living Room">Open Kitchen + Living Room</option>
                <option value="Kids Room / Study">Kids Room / Study</option>
                <option value="Full Apartment">Full Apartment</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="indoor-size"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Room Size (sq ft)
              </label>
              <input
                id="indoor-size"
                type="number"
                min={50}
                max={4000}
                value={roomSizeSqFt}
                onChange={(e) => setRoomSizeSqFt(Number(e.target.value) || 150)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="indoor-vent"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Ventilation Setup
            </label>
            <select
              id="indoor-vent"
              value={ventilationType}
              onChange={(e) => setVentilationType(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="Operable windows only (no central HVAC)">
                Operable windows only
              </option>
              <option value="Split AC + operable windows">Split AC + windows</option>
              <option value="Central HVAC with MERV filter">
                Central HVAC with MERV filter
              </option>
              <option value="Limited cross-ventilation / roadside facing">
                Roadside facing / limited airflow
              </option>
            </select>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="indoor-fuel"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Cooking Fuel
              </label>
              <select
                id="indoor-fuel"
                value={cookingFuel}
                onChange={(e) => setCookingFuel(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="Natural gas / LPG stove">Natural gas / LPG</option>
                <option value="Electric induction">Electric induction</option>
                <option value="Electric coil">Electric coil</option>
                <option value="Solid fuel / biomass">Solid fuel / biomass</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="indoor-cook-freq"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Cooking Frequency
              </label>
              <select
                id="indoor-cook-freq"
                value={cookingFrequency}
                onChange={(e) => setCookingFrequency(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="Light / once daily">Light (once daily)</option>
                <option value="Twice daily">Twice daily</option>
                <option value="Heavy frying / 3+ times daily">
                  Frequent / high-heat frying
                </option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="indoor-dust"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Dust Accumulation
              </label>
              <select
                id="indoor-dust"
                value={dustLevel}
                onChange={(e) =>
                  setDustLevel(e.target.value as 'low' | 'moderate' | 'high')
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="low">Low</option>
                <option value="moderate">Moderate</option>
                <option value="high">High (roadside / dry season)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="indoor-budget"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Budget
              </label>
              <select
                id="indoor-budget"
                value={budget}
                onChange={(e) =>
                  setBudget(e.target.value as 'low' | 'moderate' | 'flexible')
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="low">Free / Low cost</option>
                <option value="moderate">Moderate</option>
                <option value="flexible">Flexible</option>
              </select>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={hasPurifier}
                onChange={(e) => setHasPurifier(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-emerald-700"
              />
              <span>HEPA air purifier currently available</span>
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={hasPets}
                onChange={(e) => setHasPets(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-emerald-700"
              />
              <span>Indoor pets (dander/fur)</span>
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={smokingExposure}
                onChange={(e) => setSmokingExposure(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-emerald-700"
              />
              <span>Indoor tobacco / smoke exposure</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-900 disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            <Sparkles className="h-4 w-4" />
            <span>
              {loading
                ? 'Analyzing home profile...'
                : 'Generate Indoor Optimization Plan'}
            </span>
          </button>
        </form>

        {/* Results Column */}
        <div className="space-y-5 lg:col-span-7">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-semibold">Optimization service error</p>
                <p className="mt-1 text-xs">{error}</p>
              </div>
            </div>
          )}

          {!result && !loading && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#121C18]">
              {!imgError ? (
                <img
                  src={INDOOR_IMG}
                  alt="Sunlit living room with clean timber floors and a cylindrical HEPA air purifier"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-60 w-full object-cover"
                />
              ) : (
                <div className="flex h-48 items-center justify-center bg-emerald-950 text-white">
                  <Wind className="h-10 w-10 text-emerald-300" />
                </div>
              )}
              <div className="p-6">
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  Personalized 6-Category Home Assessment
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  Submit your optional home profile on the left to get Gemini recommendations for
                  ventilation windows, HEPA Clean Air Delivery Rate (CADR) sizing, damp cleaning,
                  kitchen exhaust, source control, and bedroom setup.
                </p>
              </div>
            </div>
          )}

          {loading && (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-36 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800/70"
                />
              ))}
            </div>
          )}

          {result && !loading && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121C18]">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Priority Assessment Summary
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {result.prioritySummary}
                </p>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  {result.assessmentDisclaimer}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {categoryEntries.map(({ key, title, data }) => (
                  <article
                    key={key}
                    className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121C18]"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                        {title}
                      </h3>
                      <span className="text-[11px] font-medium text-emerald-800 dark:text-emerald-300">
                        {data.priority} priority · {data.cost} · {data.effort} effort
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {data.explanation}
                    </p>
                    <p className="mt-2 text-xs font-medium text-emerald-800 dark:text-emerald-300">
                      Expected benefit: {data.expectedBenefit}
                    </p>
                    <ul className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-700 dark:border-slate-800 dark:text-slate-300">
                      {data.checklist.map((step, idx) => {
                        const stepKey = `${key}-${idx}`;
                        const done = checkedSteps.includes(stepKey);
                        return (
                          <li key={idx}>
                            <button
                              type="button"
                              aria-pressed={done}
                              onClick={() => toggleStep(stepKey)}
                              className="flex w-full items-start gap-2 text-left hover:text-slate-950 dark:hover:text-white"
                            >
                              {done ? (
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                              ) : (
                                <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                              )}
                              <span className={done ? 'line-through opacity-60' : ''}>
                                {step}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
