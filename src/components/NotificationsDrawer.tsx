import { useEffect } from 'react';
import { BellOff, Check, X } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export function NotificationsDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const {
    notifications,
    markAllNotificationsRead,
    preferences,
    updatePreferences,
  } = useAppContext();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="In-app insights and reminders"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-[#121C18]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Insights & Reminders
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              In-app updates triggered by refreshed AQI checks and local settings
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            aria-label="Close insights panel"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/50">
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              In-app reminders
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Browser push alerts are not enabled; reminders appear here.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={preferences.remindersEnabled}
            aria-label="Toggle in-app reminders"
            onClick={() =>
              updatePreferences({ remindersEnabled: !preferences.remindersEnabled })
            }
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
              preferences.remindersEnabled
                ? 'bg-emerald-700'
                : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition ${
                preferences.remindersEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {notifications.length} notification{notifications.length === 1 ? '' : 's'}
          </span>
          {notifications.some((n) => !n.read) && (
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
            >
              <Check className="h-3.5 w-3.5" />
              Mark all read
            </button>
          )}
        </div>

        <div className="mt-3 flex-1 space-y-3 overflow-y-auto pr-1">
          {!preferences.remindersEnabled ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 p-8 text-center dark:border-slate-800">
              <BellOff className="h-8 w-8 text-slate-400" />
              <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-300">
                In-app reminders paused
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Toggle reminders above to receive AQI shift insights and filter maintenance alerts.
              </p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center dark:border-slate-800">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                No new alerts yet
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Alerts appear when refreshed AQI readings shift significantly or when maintenance reminders are due.
              </p>
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`rounded-xl border p-3.5 ${
                  n.read
                    ? 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/40'
                    : 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/30'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {n.title}
                  </p>
                  <span className="shrink-0 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {new Date(n.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {n.body}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
