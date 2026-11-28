import { useState } from 'react';
import { Check, Moon, Sun, Trash2 } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useAppContext } from '../context/AppContext';

export default function SettingsPage() {
  const {
    theme,
    toggleTheme,
    preferences,
    updatePreferences,
    clearAllLocalData,
  } = useAppContext();

  const [cleared, setCleared] = useState(false);

  const handleClear = () => {
    clearAllLocalData();
    setCleared(true);
    setTimeout(() => setCleared(false), 2500);
  };

  return (
    <AppShell
      title="Settings"
      subtitle="Manage household defaults, in-app reminders, appearance, and local browser storage"
    >
      <div className="max-w-3xl space-y-6">
        {/* Appearance */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#121C18]">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Appearance
          </h2>
          <div className="mt-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Color Theme
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Switch between warm light mode and low-glare dark mode.
              </p>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="h-4 w-4" />
                  <span>Switch to Dark</span>
                </>
              ) : (
                <>
                  <Sun className="h-4 w-4" />
                  <span>Switch to Light</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Household Preferences */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#121C18]">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Household & Commute Preferences
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="set-family-size"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Household Size
              </label>
              <input
                id="set-family-size"
                type="number"
                min={1}
                max={20}
                value={preferences.familySize}
                onChange={(e) =>
                  updatePreferences({ familySize: Math.max(1, Number(e.target.value) || 1) })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="set-budget"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Budget Preference
              </label>
              <select
                id="set-budget"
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

            <div>
              <label
                htmlFor="set-schedule"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Work / Study Schedule
              </label>
              <select
                id="set-schedule"
                value={preferences.workSchedule}
                onChange={(e) =>
                  updatePreferences({
                    workSchedule: e.target.value as typeof preferences.workSchedule,
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="standard_day">Standard Daytime</option>
                <option value="student">Student / Campus</option>
                <option value="flexible_remote">Flexible / Remote</option>
                <option value="shift_early">Early Morning Shift</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="set-transport"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Default Commute Mode
              </label>
              <input
                id="set-transport"
                type="text"
                value={preferences.transportPreference}
                onChange={(e) =>
                  updatePreferences({ transportPreference: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={preferences.hasChildren}
                onChange={(e) => updatePreferences({ hasChildren: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-emerald-700"
              />
              <span>Children in household</span>
            </label>
            <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={preferences.hasElderly}
                onChange={(e) => updatePreferences({ hasElderly: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-emerald-700"
              />
              <span>Elderly family members</span>
            </label>
            <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={preferences.hasRespiratorySensitivity}
                onChange={(e) =>
                  updatePreferences({ hasRespiratorySensitivity: e.target.checked })
                }
                className="h-4 w-4 rounded border-slate-300 text-emerald-700"
              />
              <span>Respiratory sensitivity</span>
            </label>
            <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={preferences.hasAirPurifier}
                onChange={(e) => updatePreferences({ hasAirPurifier: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-emerald-700"
              />
              <span>HEPA air purifier at home</span>
            </label>
          </div>
        </section>

        {/* Reminders */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#121C18]">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            In-App Reminders
          </h2>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Enable in-app insights & filter reminders
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Shown in the Insights panel when air quality updates or filter maintenance is due.
              </p>
            </div>
            <input
              type="checkbox"
              aria-label="Enable in-app reminders"
              checked={preferences.remindersEnabled}
              onChange={(e) =>
                updatePreferences({ remindersEnabled: e.target.checked })
              }
              className="h-5 w-5 rounded border-slate-300 text-emerald-700"
            />
          </div>

          <div className="mt-4 max-w-xs">
            <label
              htmlFor="set-filter-days"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              HEPA Filter Check Interval (days)
            </label>
            <input
              id="set-filter-days"
              type="number"
              min={14}
              max={365}
              value={preferences.filterReminderDays}
              onChange={(e) =>
                updatePreferences({
                  filterReminderDays: Math.max(14, Number(e.target.value) || 90),
                })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          </div>
        </section>

        {/* Privacy & Data Reset */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#121C18]">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Local Data & Privacy
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            All preferences, daily routine check-offs, and challenge progress are stored solely
            in your browser’s local storage. No mandatory login or personal health records are
            collected.
          </p>
          <div className="mt-4 flex items-center gap-3">
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-2 rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-xs font-semibold text-red-900 hover:bg-red-100 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
            >
              <Trash2 className="h-4 w-4" />
              <span>Reset Local Preferences & Progress</span>
            </button>
            {cleared && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                <Check className="h-4 w-4" />
                <span>Local data cleared</span>
              </span>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
