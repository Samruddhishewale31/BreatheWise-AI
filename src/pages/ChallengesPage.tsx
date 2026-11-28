import { Award, CheckCircle2, Circle, Info } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useAppContext } from '../context/AppContext';
import { COMMUNITY_CHALLENGES } from '../shared/challenges';

export default function ChallengesPage() {
  const { challengeProgress, updateChallengeProgress } = useAppContext();

  const toggleJoin = async (challengeId: string) => {
    const cur = challengeProgress[challengeId] ?? {
      joined: false,
      completedSteps: [],
    };
    await updateChallengeProgress(challengeId, !cur.joined, cur.completedSteps);
  };

  const toggleStep = async (challengeId: string, stepIdx: number) => {
    const cur = challengeProgress[challengeId] ?? {
      joined: true,
      completedSteps: [],
    };
    const nextSteps = cur.completedSteps.includes(stepIdx)
      ? cur.completedSteps.filter((i) => i !== stepIdx)
      : [...cur.completedSteps, stepIdx];
    await updateChallengeProgress(challengeId, true, nextSteps);
  };

  const stats = COMMUNITY_CHALLENGES.reduce(
    (acc, ch) => {
      const state = challengeProgress[ch.id];
      if (!state) return acc;
      const doneSteps = state.completedSteps.length;
      const totalSteps = ch.checklist.length;
      const isComplete = doneSteps === totalSteps && totalSteps > 0;
      if (isComplete) acc.completed += 1;
      else if (state.joined) acc.active += 1;
      acc.actionsCompleted += doneSteps;
      if (totalSteps > 0) {
        acc.estimatedCo2SavedKg +=
          (ch.estimatedWeeklyCo2Kg * doneSteps) / totalSteps;
      }
      return acc;
    },
    { completed: 0, active: 0, actionsCompleted: 0, estimatedCo2SavedKg: 0 }
  );

  return (
    <AppShell
      title="Community Challenges"
      subtitle="Join practical 7-day and 14-day clean-air challenges and track your own progress"
    >
      {/* Transparency Note */}
      <div className="mb-6 flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#121C18] dark:text-slate-300">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
        <p>
          <strong>Personal & demonstration tracking:</strong> Your joined challenges and
          checklist progress are saved locally and synced for this session without requiring
          an account. Impact numbers are illustrative estimates—we do not display fabricated
          participant counts or unverified neighborhood totals.
        </p>
      </div>

      {/* Summary KPIs */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#121C18]">
          <p className="text-xs text-slate-500 dark:text-slate-400">Active Challenges</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white">
            {stats.active}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#121C18]">
          <p className="text-xs text-slate-500 dark:text-slate-400">Completed</p>
          <p className="mt-1 font-mono text-2xl font-bold text-emerald-800 dark:text-emerald-300">
            {stats.completed}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#121C18]">
          <p className="text-xs text-slate-500 dark:text-slate-400">Actions Completed</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white">
            {stats.actionsCompleted}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#121C18]">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Est. CO₂e Savings
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-emerald-800 dark:text-emerald-300">
            {stats.estimatedCo2SavedKg.toFixed(1)} kg
          </p>
        </div>
      </div>

      {/* 7 Challenge Cards */}
      <div className="grid gap-5 lg:grid-cols-2">
        {COMMUNITY_CHALLENGES.map((ch) => {
          const state = challengeProgress[ch.id] ?? {
            joined: false,
            completedSteps: [],
          };
          const pct = Math.round(
            (state.completedSteps.length / ch.checklist.length) * 100
          );
          const isComplete = pct === 100;

          return (
            <article
              key={ch.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#121C18]"
            >
              <div>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {ch.category} · {ch.durationDays} days · {ch.difficulty}
                    </p>
                    <h2 className="mt-1 font-display text-base font-semibold text-slate-900 dark:text-white">
                      {ch.title}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => void toggleJoin(ch.id)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      isComplete
                        ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200'
                        : state.joined
                        ? 'border border-emerald-700 bg-emerald-50 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-200'
                        : 'bg-emerald-800 text-white hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500'
                    }`}
                  >
                    {isComplete
                      ? 'Completed'
                      : state.joined
                      ? 'Joined (Leave)'
                      : 'Join Challenge'}
                  </button>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {ch.description}
                </p>

                {/* Progress Bar */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400">
                      Progress: {state.completedSteps.length}/{ch.checklist.length} steps
                    </span>
                    <span className="font-mono font-semibold text-emerald-800 dark:text-emerald-300">
                      {pct}%
                    </span>
                  </div>
                  <div
                    className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
                    role="progressbar"
                    aria-valuenow={pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${ch.title} completion progress`}
                  >
                    <div
                      className="h-full rounded-full bg-emerald-700 transition-all dark:bg-emerald-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {/* Checklist */}
                <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                  {ch.checklist.map((step, idx) => {
                    const checked = state.completedSteps.includes(idx);
                    return (
                      <li key={idx}>
                        <button
                          type="button"
                          aria-pressed={checked}
                          onClick={() => void toggleStep(ch.id, idx)}
                          className="flex w-full items-start gap-2.5 text-left text-xs text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                        >
                          {checked ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                          ) : (
                            <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                          )}
                          <span className={checked ? 'line-through opacity-60' : ''}>
                            {step}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <Award className="h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                <span>
                  Est. {ch.estimatedWeeklyCo2Kg} kg CO₂e/wk · {ch.impactNote}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </AppShell>
  );
}
