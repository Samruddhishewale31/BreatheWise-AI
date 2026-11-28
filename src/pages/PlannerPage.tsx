import { useState } from 'react';
import {
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  Circle,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useAppContext } from '../context/AppContext';
import type { DailyRoutineResponse, RoutineTask } from '../shared/types';

export default function PlannerPage() {
  const {
    airQuality,
    selectedLocation,
    preferences,
    updatePreferences,
    routine,
    setRoutine,
    routineCompletedIds,
    toggleRoutineTask,
  } = useAppContext();

  const [focusNote, setFocusNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateRoutine = async () => {
    setLoading(true);
    setError(null);
    try {
      const pm25 = airQuality?.pollutants.find((p) => p.key === 'pm2_5')?.value ?? null;
      const pm10 = airQuality?.pollutants.find((p) => p.key === 'pm10')?.value ?? null;
      const no2 = airQuality?.pollutants.find((p) => p.key === 'no2')?.value ?? null;
      const o3 = airQuality?.pollutants.find((p) => p.key === 'o3')?.value ?? null;

      const res = await fetch('/api/assistant/routine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          airContext: {
            locationName:
              airQuality?.location.name ?? selectedLocation?.name ?? 'Selected City',
            usAqi: airQuality?.usAqi ?? null,
            cpcbIndicative: airQuality?.cpcbIndicative.value ?? null,
            dominantPollutant: airQuality?.cpcbIndicative.dominantPollutant ?? null,
            pm25,
            pm10,
            no2,
            o3,
            observationTime: airQuality?.observationTime ?? null,
          },
          preferences,
          focusNote: focusNote.trim() || undefined,
        }),
      });

      const json = (await res.json()) as {
        ok: boolean;
        data?: DailyRoutineResponse;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.data) {
        throw new Error(json.error ?? 'Failed to generate daily routine.');
      }
      setRoutine(json.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to generate routine right now.'
      );
    } finally {
      setLoading(false);
    }
  };

  const allTasks: RoutineTask[] = routine
    ? [
        ...routine.morning,
        ...routine.afternoon,
        ...routine.evening,
        ...routine.night,
      ]
    : [];
  const totalCount = allTasks.length;
  const completedCount = allTasks.filter((t) =>
    routineCompletedIds.includes(t.id)
  ).length;
  const completionPct =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const sections: Array<{ key: keyof Pick<DailyRoutineResponse, 'morning' | 'afternoon' | 'evening' | 'night'>; label: string; focus: string }> = [
    { key: 'morning', label: 'Morning', focus: 'Air check, exercise, ventilation, commute & energy saving' },
    { key: 'afternoon', label: 'Afternoon', focus: 'Travel, indoor routines, exposure reduction & sustainable habits' },
    { key: 'evening', label: 'Evening', focus: 'Outdoor vs. indoor activity & cleaner return commute' },
    { key: 'night', label: 'Night', focus: 'Bedroom air quality, dust management & filtration' },
  ];

  return (
    <AppShell
      title="Smart Daily Planner"
      subtitle="Gemini-generated pollution-aware routines synchronized to your city’s live AQI"
    >
      {/* Controls Card */}
      <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#121C18]">
        <div className="grid gap-4 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-3">
            <label
              htmlFor="planner-schedule"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Schedule Type
            </label>
            <select
              id="planner-schedule"
              value={preferences.workSchedule}
              onChange={(e) =>
                updatePreferences({
                  workSchedule: e.target.value as typeof preferences.workSchedule,
                })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="standard_day">Working Professional</option>
              <option value="student">Student / College</option>
              <option value="flexible_remote">Remote / Family Caregiver</option>
              <option value="shift_early">Early Morning Shift</option>
            </select>
          </div>

          <div className="lg:col-span-3">
            <label
              htmlFor="planner-budget"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Budget Preference
            </label>
            <select
              id="planner-budget"
              value={preferences.budget}
              onChange={(e) =>
                updatePreferences({
                  budget: e.target.value as typeof preferences.budget,
                })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="low">Zero / Low Cost</option>
              <option value="moderate">Moderate</option>
              <option value="flexible">Flexible</option>
            </select>
          </div>

          <div className="lg:col-span-4">
            <label
              htmlFor="planner-focus"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Optional Day Focus
            </label>
            <input
              id="planner-focus"
              type="text"
              value={focusNote}
              onChange={(e) => setFocusNote(e.target.value)}
              placeholder="e.g., 10 km college commute, elderly parent at home"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <div className="lg:col-span-2">
            <button
              type="button"
              onClick={() => void generateRoutine()}
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-900 disabled:opacity-60 whitespace-nowrap dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              {loading ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>{routine ? 'Regenerate' : 'Generate Plan'}</span>
            </button>
          </div>
        </div>

        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          Tailored for{' '}
          <strong>
            {airQuality?.location.name ?? selectedLocation?.name ?? 'your city'}
          </strong>{' '}
          ({airQuality?.usAqi !== null && airQuality?.usAqi !== undefined
            ? `${airQuality.usAqi} US AQI`
            : 'AQI unavailable'}
          ) · Saved automatically in your browser.
        </p>
      </section>

      {error && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">Could not generate daily routine</p>
            <p className="mt-1 text-xs">{error}</p>
          </div>
        </div>
      )}

      {!routine && !loading ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-[#121C18]">
          <CalendarCheck className="mx-auto h-10 w-10 text-emerald-700 dark:text-emerald-400" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
            Create your pollution-aware routine
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
            Click Generate Plan to build a Morning, Afternoon, Evening, and Night schedule
            adapted to current pollutant conditions in{' '}
            {airQuality?.location.name ?? selectedLocation?.name ?? 'your city'}.
          </p>
        </div>
      ) : loading && !routine ? (
        <div className="grid gap-6 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-64 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800/70"
            />
          ))}
        </div>
      ) : routine ? (
        <div className="space-y-6">
          {selectedLocation &&
            !routine.locationLabel
              .toLowerCase()
              .includes(selectedLocation.name.toLowerCase()) && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
                <span>
                  Your active city changed to <strong>{selectedLocation.name}</strong>.
                  This routine was generated for {routine.locationLabel}.
                </span>
                <button
                  type="button"
                  onClick={() => void generateRoutine()}
                  disabled={loading}
                  className="rounded-md bg-amber-800 px-3 py-1 font-semibold text-white hover:bg-amber-900 dark:bg-amber-700"
                >
                  Update for {selectedLocation.name}
                </button>
              </div>
            )}

          {/* Progress Header */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121C18]">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {routine.locationLabel} · {routine.aqiContext}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Generated {new Date(routine.generatedAt).toLocaleString()}
                </p>
              </div>
              <div className="text-right">
                <span className="font-mono text-2xl font-bold text-emerald-800 dark:text-emerald-300">
                  {completionPct}%
                </span>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {completedCount} of {totalCount} actions completed
                </p>
              </div>
            </div>
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-emerald-700 transition-all dark:bg-emerald-500"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>

          {/* 4 Time Blocks */}
          <div className="grid gap-6 lg:grid-cols-2">
            {sections.map((sec) => {
              const items = routine[sec.key];
              return (
                <section
                  key={sec.key}
                  className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#121C18]"
                >
                  <div className="border-b border-slate-100 pb-3 dark:border-slate-800">
                    <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                      {sec.label}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {sec.focus}
                    </p>
                  </div>

                  <div className="mt-4 space-y-3">
                    {items.map((task) => {
                      const done = routineCompletedIds.includes(task.id);
                      return (
                        <div
                          key={task.id}
                          className={`rounded-xl border p-4 transition-colors ${
                            done
                              ? 'border-emerald-200 bg-emerald-50/40 dark:border-emerald-900 dark:bg-emerald-950/20'
                              : 'border-slate-200 bg-[#F8FAF8] dark:border-slate-800 dark:bg-slate-900/50'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <button
                              type="button"
                              onClick={() => toggleRoutineTask(task.id)}
                              aria-label={
                                done
                                  ? `Mark ${task.title} incomplete`
                                  : `Mark ${task.title} complete`
                              }
                              className="mt-0.5 shrink-0 text-emerald-700 dark:text-emerald-400"
                            >
                              {done ? (
                                <CheckCircle2 className="h-5 w-5" />
                              ) : (
                                <Circle className="h-5 w-5 text-slate-400" />
                              )}
                            </button>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <h3
                                  className={`text-sm font-semibold ${
                                    done
                                      ? 'line-through text-slate-500 dark:text-slate-400'
                                      : 'text-slate-900 dark:text-white'
                                  }`}
                                >
                                  {task.title}
                                </h3>
                                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                  {task.effort} effort · {task.costCategory}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                                {task.action}
                              </p>
                              <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                                <strong>Reason:</strong> {task.reason} ·{' '}
                                <strong>Benefit:</strong> {task.potentialBenefit}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            <strong>Assumptions:</strong> {routine.keyAssumptions}
          </p>
        </div>
      ) : null}
    </AppShell>
  );
}
