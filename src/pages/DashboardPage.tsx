import { useState } from 'react';
import {
  AlertCircle,
  Clock,
  Info,
  LocateFixed,
  MapPin,
  RefreshCw,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppShell } from '../components/AppShell';
import { AqiStatusTag, SeverityIcon } from '../components/AqiBadge';
import { useAppContext } from '../context/AppContext';
import { getActivityGuidance, getUsAqiCategory } from '../shared/aqi';

export default function DashboardPage() {
  const {
    theme,
    selectedLocation,
    airQuality,
    aqLoading,
    aqError,
    refreshAirQuality,
    setLocationModalOpen,
    useBrowserGeolocation,
    geoLoading,
  } = useAppContext();

  const firstForecastHour =
    airQuality?.hourly.find((h) => h.isForecast)?.hourLabel ?? null;
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#121C18' : '#ffffff',
    borderColor: theme === 'dark' ? '#334155' : '#e2e8f0',
    color: theme === 'dark' ? '#f8fafc' : '#0f172a',
    borderRadius: '8px',
    fontSize: '12px',
  };

  const [scaleTab, setScaleTab] = useState<'us_aqi' | 'cpcb'>('us_aqi');
  const [chartMetric, setChartMetric] = useState<'aqi' | 'particulates'>('particulates');

  const usCat = getUsAqiCategory(airQuality?.usAqi);
  const guidance = getActivityGuidance(airQuality?.usAqi ?? null);

  // Determine most elevated pollutant relative to WHO 24h/8h reference
  const elevatedPollutant = (() => {
    if (!airQuality) return null;
    const benchmarks: Record<string, number> = {
      pm2_5: 15,
      pm10: 45,
      no2: 25,
      o3: 100,
      so2: 40,
      co: 4000,
    };
    let top: { formula: string; label: string; ratio: number; value: number; unit: string } | null = null;
    for (const p of airQuality.pollutants) {
      if (p.value === null) continue;
      const ratio = p.value / (benchmarks[p.key] ?? 100);
      if (!top || ratio > top.ratio) {
        top = { formula: p.formula, label: p.label, ratio, value: p.value, unit: p.unit };
      }
    }
    return top;
  })();

  return (
    <AppShell
      title="Air Quality Dashboard"
      subtitle="Live regional pollutant estimates, health guidance, and hourly forecast trends"
    >
      {/* Top Location & Action Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#121C18]">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {airQuality?.location.name ?? selectedLocation?.name ?? 'No location selected'}
              {airQuality?.location.admin1 ? `, ${airQuality.location.admin1}` : ''}
              {airQuality?.location.country ? ` · ${airQuality.location.country}` : ''}
            </p>
            <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
              {selectedLocation
                ? `${selectedLocation.latitude.toFixed(3)}°, ${selectedLocation.longitude.toFixed(3)}°`
                : 'Select coordinates'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setLocationModalOpen(true)}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Search City
          </button>
          <button
            type="button"
            onClick={() => void useBrowserGeolocation()}
            disabled={geoLoading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <LocateFixed className="h-3.5 w-3.5" />
            <span>{geoLoading ? 'Locating...' : 'Use My Location'}</span>
          </button>
          <button
            type="button"
            onClick={() => void refreshAirQuality()}
            disabled={aqLoading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-900 disabled:opacity-60 whitespace-nowrap dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${aqLoading ? 'animate-spin' : ''}`} />
            <span>{aqLoading ? 'Refreshing...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* Cached or Error Banner */}
      {(aqError || airQuality?.isCachedFallback) && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300" />
          <div>
            <p className="font-semibold">
              {airQuality?.isCachedFallback
                ? 'Live provider temporarily unavailable — showing last cached snapshot'
                : 'Live air quality data is currently unavailable'}
            </p>
            <p className="mt-1 text-xs leading-relaxed">
              {aqError ? `${aqError} ` : ''}
              {airQuality?.isCachedFallback && airQuality.cachedAt
                ? `Cached timestamp: ${new Date(airQuality.cachedAt).toLocaleString()}. No live readings have been fabricated.`
                : 'Try refreshing or selecting another city.'}
            </p>
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {aqLoading && !airQuality ? (
        <div className="space-y-6">
          <div className="h-52 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800/70" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-36 animate-pulse rounded-xl bg-slate-200/70 dark:bg-slate-800/70"
              />
            ))}
          </div>
        </div>
      ) : !airQuality ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-[#121C18]">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            Air quality readings unavailable
          </p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Select a city or retry refreshing to fetch Open-Meteo air quality estimates.
          </p>
          <button
            type="button"
            onClick={() => void refreshAirQuality()}
            className="mt-4 rounded-lg bg-emerald-800 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-900"
          >
            Retry Fetch
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {/* A. MAIN AQI CARD + LOCATION INSIGHTS */}
          <div className="grid gap-6 lg:grid-cols-12">
            <section
              aria-labelledby="main-aqi-heading"
              className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-[#121C18]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2
                  id="main-aqi-heading"
                  className="text-sm font-semibold text-slate-600 dark:text-slate-300"
                >
                  Current Air Quality Index
                </h2>
                <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
                  <button
                    type="button"
                    onClick={() => setScaleTab('us_aqi')}
                    className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      scaleTab === 'us_aqi'
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                    }`}
                  >
                    US EPA AQI
                  </button>
                  <button
                    type="button"
                    onClick={() => setScaleTab('cpcb')}
                    className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      scaleTab === 'cpcb'
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                    }`}
                  >
                    Indicative CPCB NAQI
                  </button>
                </div>
              </div>

              {scaleTab === 'us_aqi' ? (
                <div className="mt-5">
                  <div className="flex flex-wrap items-baseline gap-4">
                    <span className="font-mono text-5xl font-bold tracking-tight text-slate-900 dark:text-white">
                      {airQuality.usAqi ?? 'N/A'}
                    </span>
                    <div className="space-y-1">
                      <AqiStatusTag aqi={airQuality.usAqi} />
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {usCat.rangeLabel} · Scale: US EPA (0–500)
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {usCat.healthInterpretation}
                  </p>
                </div>
              ) : (
                <div className="mt-5">
                  <div className="flex flex-wrap items-baseline gap-4">
                    <span className="font-mono text-5xl font-bold tracking-tight text-slate-900 dark:text-white">
                      {airQuality.cpcbIndicative.value ?? 'N/A'}
                    </span>
                    <div className="space-y-1">
                      <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        <SeverityIcon
                          severity={airQuality.cpcbIndicative.severity}
                          className="h-3.5 w-3.5"
                        />
                        <span>
                          {airQuality.cpcbIndicative.category} · Indicative CPCB Sub-Index
                        </span>
                      </span>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Dominant pollutant:{' '}
                        {airQuality.cpcbIndicative.dominantPollutant ?? 'Unavailable'}
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {airQuality.cpcbIndicative.note}
                  </p>
                  {Object.keys(airQuality.cpcbIndicative.availableSubIndices).length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {Object.entries(airQuality.cpcbIndicative.availableSubIndices).map(
                        ([name, sub]) => (
                          <span key={name}>
                            {name}: {sub}
                          </span>
                        )
                      )}
                    </div>
                  )}
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  <span>
                    Updated:{' '}
                    {airQuality.observationTime
                      ? new Date(airQuality.observationTime).toLocaleString()
                      : new Date(airQuality.fetchedAt).toLocaleString()}
                  </span>
                </span>
                <span aria-hidden="true">·</span>
                <span>Source: {airQuality.source}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {airQuality.waqiStation
                    ? 'Ground station + regional model estimate'
                    : 'Regional atmospheric model estimate (not direct ground sensor)'}
                </span>
              </div>
            </section>

            {/* E. LOCATION INSIGHTS */}
            <section
              aria-labelledby="insights-heading"
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-[#121C18]"
            >
              <div>
                <h2
                  id="insights-heading"
                  className="text-sm font-semibold text-slate-900 dark:text-white"
                >
                  Location Insights & Data Transparency
                </h2>

                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-2.5 dark:border-slate-800">
                    <dt className="text-slate-500 dark:text-slate-400">Most elevated pollutant</dt>
                    <dd className="text-right font-medium text-slate-900 dark:text-white">
                      {elevatedPollutant
                        ? `${elevatedPollutant.formula} (${elevatedPollutant.value.toFixed(1)} ${elevatedPollutant.unit})`
                        : 'Unavailable'}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-2.5 dark:border-slate-800">
                    <dt className="text-slate-500 dark:text-slate-400">European AQI</dt>
                    <dd className="font-mono font-medium text-slate-900 dark:text-white">
                      {airQuality.europeanAqi ?? '—'} EAQI
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-2.5 dark:border-slate-800">
                    <dt className="text-slate-500 dark:text-slate-400">Surface Dust / UV</dt>
                    <dd className="font-mono font-medium text-slate-900 dark:text-white">
                      {airQuality.dust !== null ? `${airQuality.dust.toFixed(1)} µg/m³` : '—'} · UV{' '}
                      {airQuality.uvIndex !== null ? airQuality.uvIndex.toFixed(1) : '—'}
                    </dd>
                  </div>
                </dl>

                {airQuality.waqiStation && (
                  <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-200">
                    Nearest WAQI ground station ({airQuality.waqiStation.stationName}):{' '}
                    <strong className="font-mono">{airQuality.waqiStation.measuredAqi}</strong>{' '}
                    measured AQI.
                  </p>
                )}
              </div>

              <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600 dark:bg-slate-900/60 dark:text-slate-300">
                <p className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
                  <Info className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                  <span>Data limitations</span>
                </p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4">
                  {airQuality.limitations.map((lim, idx) => (
                    <li key={idx}>{lim}</li>
                  ))}
                </ul>
              </div>
            </section>
          </div>

          {/* B. POLLUTANTS */}
          <section aria-labelledby="pollutants-heading">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h2
                id="pollutants-heading"
                className="font-display text-lg font-semibold text-slate-900 dark:text-white"
              >
                Pollutant Breakdown
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Modeled regional concentrations vs. WHO 2021 guideline benchmarks
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {airQuality.pollutants.map((p) => (
                <article
                  key={p.key}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121C18]"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        {p.formula} · {p.label}
                      </span>
                      <span className="font-mono text-lg font-bold text-emerald-900 dark:text-emerald-300">
                        {p.value !== null ? `${p.value.toFixed(1)}` : '—'}
                        <span className="ml-1 text-xs font-normal text-slate-500 dark:text-slate-400">
                          {p.unit}
                        </span>
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {p.simpleExplanation}
                    </p>
                  </div>
                  <div className="mt-3 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    {p.whoGuideline}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* D. POLLUTION CHARTS */}
          <section
            aria-labelledby="charts-heading"
            className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#121C18]"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2
                  id="charts-heading"
                  className="font-display text-lg font-semibold text-slate-900 dark:text-white"
                >
                  Hourly Trend & Short-Term Forecast
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Recent 12-hour modeled estimates followed by 24-hour Open-Meteo forecast values
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => setChartMetric('particulates')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                    chartMetric === 'particulates'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  PM2.5 & PM10 (µg/m³)
                </button>
                <button
                  type="button"
                  onClick={() => setChartMetric('aqi')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                    chartMetric === 'aqi'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  US AQI Trend
                </button>
              </div>
            </div>

            {airQuality.hourly.length === 0 ? (
              <div className="mt-6 flex h-56 items-center justify-center rounded-xl border border-dashed border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                Hourly trend and forecast series are currently unavailable for this coordinate.
              </div>
            ) : (
              <div className="mt-6 h-72 w-full" role="img" aria-label="Hourly air quality chart">
                <ResponsiveContainer width="100%" height="100%">
                  {chartMetric === 'particulates' ? (
                    <AreaChart data={airQuality.hourly}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.35} />
                      <XAxis
                        dataKey="hourLabel"
                        tick={{ fontSize: 11, fill: '#64748b' }}
                        minTickGap={24}
                      />
                      <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                      {firstForecastHour && (
                        <ReferenceLine
                          x={firstForecastHour}
                          stroke="#64748b"
                          strokeDasharray="4 4"
                          label={{
                            value: 'Forecast →',
                            position: 'insideTopRight',
                            fill: '#64748b',
                            fontSize: 11,
                          }}
                        />
                      )}
                      <Tooltip
                        contentStyle={tooltipStyle}
                        formatter={(val, name) => [
                          `${Number(val).toFixed(1)} µg/m³`,
                          name === 'pm25' ? 'PM2.5' : 'PM10',
                        ]}
                        labelFormatter={(label, payload) => {
                          const pt = payload?.[0]?.payload as { isForecast?: boolean } | undefined;
                          return `${label} (${pt?.isForecast ? 'Forecast' : 'Recent estimate'})`;
                        }}
                      />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="pm10"
                        name="PM10 (µg/m³)"
                        stroke="#0f766e"
                        fill="#0f766e"
                        fillOpacity={0.12}
                        strokeWidth={2}
                      />
                      <Area
                        type="monotone"
                        dataKey="pm25"
                        name="PM2.5 (µg/m³)"
                        stroke="#059669"
                        fill="#059669"
                        fillOpacity={0.22}
                        strokeWidth={2}
                      />
                    </AreaChart>
                  ) : (
                    <AreaChart data={airQuality.hourly}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.35} />
                      <XAxis
                        dataKey="hourLabel"
                        tick={{ fontSize: 11, fill: '#64748b' }}
                        minTickGap={24}
                      />
                      <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                      {firstForecastHour && (
                        <ReferenceLine
                          x={firstForecastHour}
                          stroke="#64748b"
                          strokeDasharray="4 4"
                          label={{
                            value: 'Forecast →',
                            position: 'insideTopRight',
                            fill: '#64748b',
                            fontSize: 11,
                          }}
                        />
                      )}
                      <Tooltip
                        contentStyle={tooltipStyle}
                        labelFormatter={(label, payload) => {
                          const pt = payload?.[0]?.payload as { isForecast?: boolean } | undefined;
                          return `${label} (${pt?.isForecast ? 'Forecast' : 'Recent estimate'})`;
                        }}
                      />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="usAqi"
                        name="US AQI (Modeled & Forecast)"
                        stroke="#10b981"
                        fill="#10b981"
                        fillOpacity={0.2}
                        strokeWidth={2}
                      />
                    </AreaChart>
                  )}
                </ResponsiveContainer>
              </div>
            )}
          </section>

          {/* C. HEALTH AND ACTIVITY GUIDANCE */}
          <section aria-labelledby="guidance-heading">
            <h2
              id="guidance-heading"
              className="mb-4 font-display text-lg font-semibold text-slate-900 dark:text-white"
            >
              Health & Activity Guidance
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {guidance.map((g) => (
                <div
                  key={g.area}
                  className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121C18]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {g.area}
                    </h3>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-800 dark:text-emerald-300">
                      <SeverityIcon severity={g.severity} className="h-3.5 w-3.5" />
                      <span>{g.statusLabel}</span>
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {g.recommendation}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </AppShell>
  );
}
