import { useMemo, useState } from 'react';
import { Leaf } from 'lucide-react';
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
import {
  getPerPassengerCo2Factor,
  TRANSPORT_FACTORS,
} from '../shared/emissions';
import type { TransportModeId } from '../shared/types';

const COMMUTE_IMG = '/src/assets/images/sustainable_commute_1795851497508.jpg';

const HOUSEHOLD_OPTIONS = [
  {
    habit: 'Standard incandescent / halogen bulbs (6 hrs/day)',
    alternative: 'ENERGY STAR LED bulbs across main living rooms',
    cost: 'Low upfront (~$2–$4 per bulb), pays back in months',
    convenience: 'Identical brightness & instant switch-on',
    estimatedEmissions: '~45 kg CO₂e/year per 5-bulb home baseline',
    potentialSavings: '~34 kg CO₂e/year saved (~75% lighting energy drop)',
    assumptions: 'Assumes 5 bulbs × 50W replaced by 9W LEDs, 4h/day, 0.45 kg CO₂e/kWh.',
  },
  {
    habit: 'Always-on desktop PC, router & TV standby strips',
    alternative: 'Smart power strip or manual overnight switch-off',
    cost: 'Free (manual) or ~$15 power strip',
    convenience: 'One switch before bed',
    estimatedEmissions: '~110 kg CO₂e/year standby load',
    potentialSavings: '~75 kg CO₂e/year + lower peak grid strain',
    assumptions: 'Assumes ~45W continuous phantom load trimmed for 10 hrs/night.',
  },
  {
    habit: 'High-efficiency AC set to 20°C with unsealed windows',
    alternative: 'Set cooling to 24–25°C with ceiling fan & weatherstripping',
    cost: 'Low ($10–$20 weatherstrip tape)',
    convenience: 'Comfortable indoor breeze with lower dryness',
    estimatedEmissions: '~600–900 kg CO₂e/cooling season',
    potentialSavings: '~15–22% cooling electricity reduction',
    assumptions: 'Each 1°C higher cooling setpoint typically saves 3–5% compressor energy.',
  },
];

const LIFESTYLE_OPTIONS = [
  {
    habit: 'Daily single-use plastic bags, cups, and split deliveries',
    alternative: 'Reusable tote, insulated bottle & weekly consolidated orders',
    cost: 'Free / saves bag & delivery surcharges',
    convenience: 'Requires keeping a foldable tote by the door',
    estimatedEmissions: 'Varies by packaging & courier routing',
    potentialSavings: 'Fewer urban last-mile van stops and less municipal waste',
    assumptions: 'Avoids open-waste-burning pressure and redundant delivery trips.',
  },
  {
    habit: 'Mixed kitchen organics & dry packaging in one bin',
    alternative: 'Two-bin source segregation + apartment leaf/kitchen composting',
    cost: 'Low (countertop caddy)',
    convenience: 'Takes ~2 minutes/day once bins are labeled',
    estimatedEmissions: 'Prevents landfill methane & dry-leaf burning smoke',
    potentialSavings: 'Direct neighborhood smoke reduction when leaf burning stops',
    assumptions: 'Especially impactful in communities where yard trimmings are burned.',
  },
  {
    habit: 'Unvented high-smoke frying or burning incense indoors',
    alternative: 'Lidded simmering, range hood exhaust & clean damp mopping',
    cost: 'Free',
    convenience: 'Immediate improvement in indoor odor & haze',
    estimatedEmissions: 'Indoor exposure metric (not CO₂)',
    potentialSavings: 'Substantially lowers indoor PM2.5 and NO₂ spikes',
    assumptions: 'Based on indoor aerosol source-control studies.',
  },
];

export default function AlternativesPage() {
  const { theme } = useAppContext();
  const [tab, setTab] = useState<'transport' | 'household' | 'lifestyle'>('transport');
  const [distanceKm, setDistanceKm] = useState(12);
  const [baselineMode, setBaselineMode] = useState<TransportModeId>('petrol_car');
  const [occupancy, setOccupancy] = useState(1);
  const [imgError, setImgError] = useState(false);

  const candidateModes: TransportModeId[] = [
    'bus',
    'carpool',
    'metro',
    'electric_car',
    'ebike',
    'cycling',
    'walking',
  ];

  const comparisonRows = useMemo(() => {
    const baseFactor = getPerPassengerCo2Factor(baselineMode, occupancy);
    const baseDailyKg = distanceKm * baseFactor;

    return candidateModes.map((modeId) => {
      const spec = TRANSPORT_FACTORS[modeId];
      const altOcc = modeId === 'carpool' ? 3 : 1;
      const altFactor = getPerPassengerCo2Factor(modeId, altOcc);
      const altDailyKg = distanceKm * altFactor;
      const dailySavingsKg = baseDailyKg - altDailyKg;
      const annualSavingsKg = dailySavingsKg * 260;

      return {
        modeId,
        label: modeId === 'carpool' ? 'Carpool (3 riders)' : spec.label,
        dailyCo2Kg: Math.round(altDailyKg * 100) / 100,
        dailySavingsKg: Math.round(dailySavingsKg * 100) / 100,
        annualSavingsKg: Math.round(annualSavingsKg),
        cost: spec.costEstimateLabel,
        convenience: spec.convenienceLabel,
        assumptions: spec.sourceNote,
        exposureNote: spec.exposureNote,
      };
    });
  }, [distanceKm, baselineMode, occupancy]);

  const baseDailyKg =
    Math.round(distanceKm * getPerPassengerCo2Factor(baselineMode, occupancy) * 100) / 100;

  const chartData = [
    {
      name: `Current: ${TRANSPORT_FACTORS[baselineMode].label}`,
      co2Kg: baseDailyKg,
    },
    ...comparisonRows.map((r) => ({
      name: r.label,
      co2Kg: r.dailyCo2Kg,
    })),
  ];

  return (
    <AppShell
      title="Sustainable Alternatives"
      subtitle="Compare transport, household energy, and lifestyle choices with transparent assumptions"
    >
      {/* Category Tabs */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-[#121C18]">
          {[
            { id: 'transport', label: 'Transport' },
            { id: 'household', label: 'Household Energy' },
            { id: 'lifestyle', label: 'Lifestyle' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                tab === t.id
                  ? 'bg-emerald-800 text-white dark:bg-emerald-600'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'transport' && (
        <div className="space-y-6">
          {/* Interactive Controls + Image */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-[#121C18]">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Customize Your Commute Comparison
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="alt-distance"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Daily Distance (km)
                  </label>
                  <input
                    id="alt-distance"
                    type="number"
                    min={1}
                    max={200}
                    value={distanceKm}
                    onChange={(e) => setDistanceKm(Math.max(1, Number(e.target.value) || 1))}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor="alt-vehicle"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Current Habit
                  </label>
                  <select
                    id="alt-vehicle"
                    value={baselineMode}
                    onChange={(e) => setBaselineMode(e.target.value as TransportModeId)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value="petrol_car">Petrol Car</option>
                    <option value="diesel_car">Diesel Car</option>
                    <option value="hybrid_car">Hybrid Car</option>
                    <option value="two_wheeler">Petrol Two-Wheeler</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="alt-occupancy"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Occupancy (people)
                  </label>
                  <input
                    id="alt-occupancy"
                    type="number"
                    min={1}
                    max={7}
                    value={occupancy}
                    onChange={(e) =>
                      setOccupancy(Math.max(1, Math.min(7, Number(e.target.value) || 1)))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-slate-50 p-4 text-xs text-slate-700 dark:bg-slate-900/60 dark:text-slate-300">
                Current baseline:{' '}
                <strong className="font-mono text-slate-900 dark:text-white">
                  {baseDailyKg} kg CO₂e/day
                </strong>{' '}
                for {distanceKm} km by {TRANSPORT_FACTORS[baselineMode].label} ({occupancy}{' '}
                occupant{occupancy > 1 ? 's' : ''}).
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white lg:col-span-5 dark:border-slate-800 dark:bg-[#121C18]">
              {!imgError ? (
                <img
                  src={COMMUTE_IMG}
                  alt="Urban cycling greenway alongside an electric transit tram"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full min-h-[180px] w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[180px] items-center justify-center bg-emerald-950 text-white">
                  <Leaf className="h-10 w-10 text-emerald-300" />
                </div>
              )}
            </div>
          </div>

          {/* Comparison Chart */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#121C18]">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Daily Commute Emissions Comparison ({distanceKm} km/day)
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Estimated kg CO₂e per person per day using documented DEFRA/IEA factors
            </p>
            <div className="mt-4 h-72 w-full" role="img" aria-label="Transport emissions comparison bar chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ left: 30, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.35} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} unit=" kg" />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={145}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: theme === 'dark' ? '#121C18' : '#ffffff',
                      borderColor: theme === 'dark' ? '#334155' : '#e2e8f0',
                      color: theme === 'dark' ? '#f8fafc' : '#0f172a',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                    formatter={(v) => [`${Number(v).toFixed(2)} kg CO₂e/day`, 'Emissions']}
                  />
                  <Bar dataKey="co2Kg" fill="#059669" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Detailed Comparison Cards */}
          <div className="grid gap-4 md:grid-cols-2">
            {comparisonRows.map((row) => (
              <article
                key={row.modeId}
                className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121C18]"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {row.label}
                  </h3>
                  <span className="font-mono text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                    {row.dailySavingsKg >= 0
                      ? `Saves ${row.dailySavingsKg} kg/day (~${row.annualSavingsKg} kg/yr)`
                      : `+${Math.abs(row.dailySavingsKg)} kg/day`}
                  </span>
                </div>
                <dl className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  <div>
                    <dt className="inline font-semibold text-slate-800 dark:text-slate-200">
                      Estimated emissions:{' '}
                    </dt>
                    <dd className="inline font-mono">{row.dailyCo2Kg} kg CO₂e/day</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold text-slate-800 dark:text-slate-200">
                      Cost:{' '}
                    </dt>
                    <dd className="inline">{row.cost}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold text-slate-800 dark:text-slate-200">
                      Convenience:{' '}
                    </dt>
                    <dd className="inline">{row.convenience}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold text-slate-800 dark:text-slate-200">
                      Exposure note:{' '}
                    </dt>
                    <dd className="inline">{row.exposureNote}</dd>
                  </div>
                </dl>
                <p className="mt-2.5 border-t border-slate-100 pt-2 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  Assumption: {row.assumptions}
                </p>
              </article>
            ))}
          </div>
        </div>
      )}

      {tab !== 'transport' && (
        <div className="grid gap-4 md:grid-cols-3">
          {(tab === 'household' ? HOUSEHOLD_OPTIONS : LIFESTYLE_OPTIONS).map((item) => (
            <article
              key={item.alternative}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121C18]"
            >
              <div className="space-y-2.5">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Existing: {item.habit}
                </p>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {item.alternative}
                </h3>
                <div className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                  <p>
                    <strong>Cost:</strong> {item.cost}
                  </p>
                  <p>
                    <strong>Convenience:</strong> {item.convenience}
                  </p>
                  <p>
                    <strong>Baseline:</strong> {item.estimatedEmissions}
                  </p>
                  <p className="font-medium text-emerald-800 dark:text-emerald-300">
                    <strong>Potential savings:</strong> {item.potentialSavings}
                  </p>
                </div>
              </div>
              <p className="mt-3 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                Assumptions: {item.assumptions}
              </p>
            </article>
          ))}
        </div>
      )}
    </AppShell>
  );
}
