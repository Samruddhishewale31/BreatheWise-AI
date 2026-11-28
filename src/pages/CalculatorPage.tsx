import { useEffect, useState } from 'react';
import { Info, Users } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppShell } from '../components/AppShell';
import { useAppContext } from '../context/AppContext';
import { calculateImpact, TRANSPORT_FACTORS } from '../shared/emissions';
import type {
  ImpactCalculationInput,
  ImpactCalculationResult,
  TransportModeId,
} from '../shared/types';

export default function CalculatorPage() {
  const { airQuality, theme } = useAppContext();

  const ambientPm25 =
    airQuality?.pollutants.find((p) => p.key === 'pm2_5')?.value ?? null;

  const [input, setInput] = useState<ImpactCalculationInput>({
    dailyDistanceKm: 12,
    baselineMode: 'petrol_car',
    alternativeMode: 'metro',
    baselineOccupancy: 1,
    alternativeOccupancy: 1,
    commuteDaysPerWeek: 5,
    electricityKwhSavedPerWeek: 10,
    ambientPm25,
    householdsInSimulation: 100,
  });

  const [result, setResult] = useState<ImpactCalculationResult>(() =>
    calculateImpact(input)
  );
  const [apiNotice, setApiNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const payload: ImpactCalculationInput = { ...input, ambientPm25 };

    // Immediate deterministic calculation + server validation sync
    setResult(calculateImpact(payload));

    const timer = setTimeout(async () => {
      try {
        const res = await fetch('/api/impact/calculate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const json = (await res.json()) as {
          ok: boolean;
          data?: ImpactCalculationResult;
          error?: string;
        };
        if (active && res.ok && json.ok && json.data) {
          setResult(json.data);
          setApiNotice(null);
        } else if (active && !res.ok) {
          setApiNotice(json.error ?? null);
        }
      } catch {
        // Client deterministic calculation stays active if offline
      }
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [input, ambientPm25]);

  const chartData = [
    {
      label: 'Baseline Weekly',
      co2Kg: result.individual.baselineWeeklyCo2Kg,
    },
    {
      label: 'Alternative Weekly',
      co2Kg: result.individual.alternativeWeeklyCo2Kg,
    },
  ];

  const modes = Object.values(TRANSPORT_FACTORS);

  return (
    <AppShell
      title="Environmental Impact Calculator"
      subtitle="Transparent activity × emission factor math separating CO₂e, local pollutants, and personal exposure"
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Inputs */}
        <form
          onSubmit={(e) => e.preventDefault()}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-[#121C18]"
        >
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Activity & Habit Inputs
          </h2>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="calc-dist"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Daily Commute Distance (km)
              </label>
              <input
                id="calc-dist"
                type="number"
                min={0.5}
                max={500}
                step="0.5"
                value={input.dailyDistanceKm}
                onChange={(e) =>
                  setInput((prev) => ({
                    ...prev,
                    dailyDistanceKm: Math.max(0.5, Number(e.target.value) || 0.5),
                  }))
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="calc-days"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Commute Days / Week
              </label>
              <input
                id="calc-days"
                type="number"
                min={1}
                max={7}
                value={input.commuteDaysPerWeek}
                onChange={(e) =>
                  setInput((prev) => ({
                    ...prev,
                    commuteDaysPerWeek: Math.max(
                      1,
                      Math.min(7, Number(e.target.value) || 1)
                    ),
                  }))
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="calc-base-mode"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Baseline Transport / Fuel
              </label>
              <select
                id="calc-base-mode"
                value={input.baselineMode}
                onChange={(e) =>
                  setInput((prev) => ({
                    ...prev,
                    baselineMode: e.target.value as TransportModeId,
                  }))
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                {modes.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="calc-base-occ"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Baseline Occupancy
              </label>
              <input
                id="calc-base-occ"
                type="number"
                min={1}
                max={7}
                value={input.baselineOccupancy}
                onChange={(e) =>
                  setInput((prev) => ({
                    ...prev,
                    baselineOccupancy: Math.max(
                      1,
                      Math.min(7, Number(e.target.value) || 1)
                    ),
                  }))
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="calc-alt-mode"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Cleaner Alternative
              </label>
              <select
                id="calc-alt-mode"
                value={input.alternativeMode}
                onChange={(e) =>
                  setInput((prev) => ({
                    ...prev,
                    alternativeMode: e.target.value as TransportModeId,
                  }))
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                {modes.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="calc-alt-occ"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Alternative Occupancy
              </label>
              <input
                id="calc-alt-occ"
                type="number"
                min={1}
                max={7}
                value={input.alternativeOccupancy}
                onChange={(e) =>
                  setInput((prev) => ({
                    ...prev,
                    alternativeOccupancy: Math.max(
                      1,
                      Math.min(7, Number(e.target.value) || 1)
                    ),
                  }))
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="calc-elec"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Electricity Saved via Home Habits (kWh / week)
            </label>
            <input
              id="calc-elec"
              type="number"
              min={0}
              max={500}
              value={input.electricityKwhSavedPerWeek}
              onChange={(e) =>
                setInput((prev) => ({
                  ...prev,
                  electricityKwhSavedPerWeek: Math.max(0, Number(e.target.value) || 0),
                }))
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
            <label
              htmlFor="calc-households"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Community Simulator: Households Adopting Action
            </label>
            <input
              id="calc-households"
              type="number"
              min={1}
              max={100000}
              value={input.householdsInSimulation}
              onChange={(e) =>
                setInput((prev) => ({
                  ...prev,
                  householdsInSimulation: Math.max(1, Number(e.target.value) || 1),
                }))
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          {apiNotice && (
            <p className="text-xs text-amber-700 dark:text-amber-300">{apiNotice}</p>
          )}
        </form>

        {/* Results Column */}
        <div className="space-y-6 lg:col-span-7">
          {/* 1. CO2e Metrics */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#121C18]">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                1. Weekly CO₂e Impact
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-emerald-800 dark:text-emerald-300">
                {result.individual.weeklyCo2SavingsKg >= 0
                  ? `${result.individual.weeklyCo2SavingsKg} kg saved`
                  : `+${Math.abs(result.individual.weeklyCo2SavingsKg)} kg increase`}
              </p>
              <p className="mt-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                Transport{' '}
                {result.individual.transportWeeklyCo2SavingsKg >= 0
                  ? `${result.individual.transportWeeklyCo2SavingsKg} kg`
                  : `+${Math.abs(result.individual.transportWeeklyCo2SavingsKg)} kg`}{' '}
                · Home {result.individual.electricityWeeklyCo2SavingsKg} kg
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#121C18]">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Monthly Projection
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white">
                {result.individual.monthlyCo2SavingsKg} kg
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                4.33 weeks/month
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#121C18]">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Annualized CO₂e Estimate
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white">
                {result.individual.annualCo2SavingsKg} kg
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                52 weeks/year
              </p>
            </div>
          </div>

          {/* Chart */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121C18]">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Weekly Transport CO₂e: Baseline vs. Alternative
            </h2>
            <div className="mt-4 h-48 w-full" role="img" aria-label="Baseline versus alternative weekly CO2e chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.35} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} unit=" kg" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: theme === 'dark' ? '#121C18' : '#ffffff',
                      borderColor: theme === 'dark' ? '#334155' : '#e2e8f0',
                      color: theme === 'dark' ? '#f8fafc' : '#0f172a',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                    formatter={(v) => [`${Number(v).toFixed(2)} kg CO₂e`, 'Weekly']}
                  />
                  <Bar dataKey="co2Kg" fill="#059669" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* 2. Local Air Pollutants & 3. Personal Exposure Distinction */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121C18]">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                2. Local Air Pollutant Reductions
              </h3>
              <p className="mt-2 font-mono text-sm text-slate-800 dark:text-slate-200">
                NOx: <strong>{result.individual.weeklyNoxReductionGrams} g/week</strong>
              </p>
              <p className="mt-1 font-mono text-sm text-slate-800 dark:text-slate-200">
                Road PM2.5:{' '}
                <strong>{result.individual.weeklyLocalPm25ReductionGrams} g/week</strong> (
                {result.individual.annualLocalPm25ReductionGrams} g/yr)
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {result.exposureContext.distinctionNotice}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121C18]">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                3. Personal Pollution Exposure
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {result.exposureContext.relativeExposureNote}
              </p>
              <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
                {result.assumptions.methodologyNote}
              </p>
            </div>
          </div>

          {/* 4. Community Impact Simulator */}
          <section className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-6 dark:border-emerald-800 dark:bg-emerald-950/30">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-950 dark:text-emerald-100">
              <Users className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
              <span>
                4. Community Impact Projection ({result.communitySimulation.households}{' '}
                Households)
              </span>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Projected Annual Collective CO₂e Avoided
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-emerald-900 dark:text-emerald-200">
                  {result.communitySimulation.annualCo2SavingsTonnes} tonnes/year
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Projected Annual Local PM2.5 Exhaust/Road Dust Avoided
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-emerald-900 dark:text-emerald-200">
                  {result.communitySimulation.annualLocalPm25ReductionKg} kg/year
                </p>
              </div>
            </div>
            <p className="mt-3 flex items-start gap-1.5 text-xs text-slate-600 dark:text-slate-300">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
              <span>{result.communitySimulation.simulationDisclaimer}</span>
            </p>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
