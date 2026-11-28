import { useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Send,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useAppContext } from '../context/AppContext';
import type {
  AssistantStructuredResponse,
  ChatMessage,
} from '../shared/types';

const SUGGESTED_QUESTIONS = [
  'The AQI in my city is high. What should my family do today?',
  'Can my children play outside during severe smog?',
  'How can I improve the air quality in my bedroom?',
  'I travel 10 km to college daily. What is a sustainable alternative?',
  'Create a pollution-aware daily routine for me.',
  'How can my apartment society reduce pollution?',
  'What is PM2.5 and why is it dangerous?',
  'Should I open my windows when outdoor pollution is high?',
  'How can I reduce pollution exposure without spending much money?',
];

export default function AssistantPage() {
  const { airQuality, selectedLocation, preferences, updatePreferences } =
    useAppContext();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const pm25 =
        airQuality?.pollutants.find((p) => p.key === 'pm2_5')?.value ?? null;
      const pm10 =
        airQuality?.pollutants.find((p) => p.key === 'pm10')?.value ?? null;
      const no2 =
        airQuality?.pollutants.find((p) => p.key === 'no2')?.value ?? null;
      const o3 =
        airQuality?.pollutants.find((p) => p.key === 'o3')?.value ?? null;
      const co =
        airQuality?.pollutants.find((p) => p.key === 'co')?.value ?? null;
      const so2 =
        airQuality?.pollutants.find((p) => p.key === 'so2')?.value ?? null;

      const res = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory.slice(-6).map((m) => ({
            role: m.role,
            content: m.structured ? m.structured.summary : m.content,
          })),
          airContext: {
            locationName:
              airQuality?.location.name ??
              selectedLocation?.name ??
              'Selected City',
            usAqi: airQuality?.usAqi ?? null,
            cpcbIndicative: airQuality?.cpcbIndicative.value ?? null,
            dominantPollutant:
              airQuality?.cpcbIndicative.dominantPollutant ?? null,
            pm25,
            pm10,
            no2,
            o3,
            co,
            so2,
            observationTime: airQuality?.observationTime ?? null,
          },
          preferences,
        }),
      });

      const json = (await res.json()) as {
        ok: boolean;
        data?: AssistantStructuredResponse;
        error?: string;
      };

      if (!res.ok || !json.ok || !json.data) {
        throw new Error(
          json.error ?? 'Unable to generate guidance at this time.'
        );
      }

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: json.data.summary,
        structured: json.data,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      const errorMsg =
        err instanceof Error
          ? err.message
          : 'Gemini AI assistant is temporarily unavailable.';
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          content: '',
          error: errorMsg,
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const copyResponse = async (msg: ChatMessage) => {
    const s = msg.structured;
    const textToCopy = s
      ? [
          s.summary,
          '',
          `Current Situation: ${s.currentSituation}`,
          '',
          'Recommended Actions:',
          ...s.recommendedActions.map(
            (a, idx) =>
              `${idx + 1}. ${a.action} — ${a.reason} (Benefit: ${a.benefit}; Cost/Effort: ${a.costEffort})`
          ),
          '',
          `Assumptions: ${s.confidenceAndAssumptions}`,
          `Disclaimer: ${s.safetyDisclaimer}`,
        ].join('\n')
      : msg.content;

    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedId(msg.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard permission failure
    }
  };

  return (
    <AppShell
      title="BreatheWise AI Assistant"
      subtitle="Personalized environmental guidance powered by Gemini and live city air quality"
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Chat Area */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white lg:col-span-8 dark:border-slate-800 dark:bg-[#121C18]">
          {/* Context strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
            <div className="text-xs text-slate-600 dark:text-slate-300">
              Context:{' '}
              <strong className="text-slate-900 dark:text-white">
                {airQuality?.location.name ?? selectedLocation?.name ?? 'General'}
              </strong>{' '}
              ·{' '}
              <span className="font-mono">
                {airQuality?.usAqi !== null && airQuality?.usAqi !== undefined
                  ? `${airQuality.usAqi} US AQI`
                  : 'AQI unavailable'}
              </span>{' '}
              · Family size {preferences.familySize}
            </div>
            <div className="flex items-center gap-2">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMessages([])}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear chat</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowProfile((p) => !p)}
                aria-expanded={showProfile}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 lg:hidden dark:border-slate-700 dark:text-slate-200"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>{showProfile ? 'Hide Profile' : 'Household Profile'}</span>
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="min-h-[420px] flex-1 space-y-5 overflow-y-auto p-5">
            {messages.length === 0 && (
              <div className="space-y-5 py-4">
                <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/50 p-5 dark:border-emerald-800/60 dark:bg-emerald-950/30">
                  <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-100">
                    Ask practical questions about air quality, family safety, or cleaner habits
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    Responses incorporate your selected city’s latest Open-Meteo readings and
                    optional household profile. Guidance is environmental—not a medical diagnosis.
                  </p>
                </div>

                <div>
                  <p className="mb-2.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                    Suggested questions
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTED_QUESTIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void sendMessage(q)}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-medium text-slate-800 transition-colors hover:border-emerald-500 hover:bg-emerald-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-emerald-700"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {messages.map((msg) =>
              msg.role === 'user' ? (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-xl rounded-2xl bg-emerald-800 px-4 py-3 text-sm text-white dark:bg-emerald-700">
                    {msg.content}
                  </div>
                </div>
              ) : msg.error ? (
                <div
                  key={msg.id}
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <p className="font-semibold">AI Assistant Unavailable</p>
                    <p className="mt-1 text-xs">{msg.error}</p>
                  </div>
                </div>
              ) : (
                <div
                  key={msg.id}
                  className="rounded-2xl border border-slate-200 bg-[#F8FAF8] p-5 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  {msg.structured ? (
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-4">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {msg.structured.summary}
                        </p>
                        <button
                          type="button"
                          onClick={() => void copyResponse(msg)}
                          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          1. Current situation:{' '}
                        </span>
                        {msg.structured.currentSituation}
                      </div>

                      <div>
                        <p className="mb-2 text-xs font-semibold text-slate-900 dark:text-white">
                          2. Recommended actions & expected benefits
                        </p>
                        <div className="space-y-2.5">
                          {msg.structured.recommendedActions.map((act, idx) => (
                            <div
                              key={idx}
                              className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#121C18]"
                            >
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                                  {act.action}
                                </p>
                                <span className="text-[11px] font-medium text-emerald-800 dark:text-emerald-300">
                                  {act.costEffort}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                                <strong>Why it matters:</strong> {act.reason}
                              </p>
                              <p className="mt-1 text-xs text-emerald-800 dark:text-emerald-300">
                                <strong>Expected benefit:</strong> {act.benefit}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1.5 border-t border-slate-200 pt-3 text-[11px] text-slate-600 dark:border-slate-800 dark:text-slate-400">
                        <p>
                          <strong>Confidence & assumptions:</strong>{' '}
                          {msg.structured.confidenceAndAssumptions}
                        </p>
                        <p>{msg.structured.safetyDisclaimer}</p>
                      </div>

                      {msg.structured.followUpQuestions?.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {msg.structured.followUpQuestions.map((fq) => (
                            <button
                              key={fq}
                              type="button"
                              onClick={() => void sendMessage(fq)}
                              className="rounded-lg border border-emerald-700/30 bg-white px-2.5 py-1.5 text-xs font-medium text-emerald-900 hover:bg-emerald-50 dark:border-emerald-700/50 dark:bg-slate-800 dark:text-emerald-200"
                            >
                              {fq}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-700 dark:text-slate-200">
                      {msg.content}
                    </p>
                  )}
                </div>
              )
            )}

            {loading && (
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300">
                <Sparkles className="h-4 w-4 animate-pulse text-emerald-700 dark:text-emerald-400" />
                <span>Analyzing {airQuality?.location.name ?? 'city'} air conditions with Gemini...</span>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="border-t border-slate-100 p-4 dark:border-slate-800"
          >
            <div className="flex gap-2">
              <label htmlFor="assistant-input" className="sr-only">
                Ask BreatheWise AI
              </label>
              <input
                id="assistant-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about outdoor play, window timing, commuting, or indoor air..."
                className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <button
                type="submit"
                disabled={loading || input.trim().length < 2}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-900 disabled:opacity-50 whitespace-nowrap dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                <Send className="h-4 w-4" />
                <span>Send</span>
              </button>
            </div>
          </form>
        </div>

        {/* Optional Household Profile Sidebar */}
        <aside
          className={`order-first rounded-2xl border border-slate-200 bg-white p-5 lg:order-last lg:col-span-4 dark:border-slate-800 dark:bg-[#121C18] ${
            showProfile ? 'block' : 'hidden lg:block'
          }`}
        >
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Optional Household Context
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Tailors AI advice to your family without creating an account.
          </p>

          <div className="mt-4 space-y-4 text-sm">
            <div>
              <label
                htmlFor="pref-family-size"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Household Size
              </label>
              <input
                id="pref-family-size"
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

            <div className="space-y-2">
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
                <span>Elderly members</span>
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
                <span>Respiratory sensitivity (e.g., dust/smoke sensitivity)</span>
              </label>
              <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={preferences.hasAirPurifier}
                  onChange={(e) => updatePreferences({ hasAirPurifier: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-700"
                />
                <span>HEPA air purifier available at home</span>
              </label>
            </div>

            <div>
              <label
                htmlFor="pref-schedule"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Daily Schedule
              </label>
              <select
                id="pref-schedule"
                value={preferences.workSchedule}
                onChange={(e) =>
                  updatePreferences({
                    workSchedule: e.target.value as typeof preferences.workSchedule,
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="standard_day">Standard Daytime Work</option>
                <option value="student">Student / Campus Schedule</option>
                <option value="flexible_remote">Flexible / Work From Home</option>
                <option value="shift_early">Early Morning Commute</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="pref-budget"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Budget Preference
              </label>
              <select
                id="pref-budget"
                value={preferences.budget}
                onChange={(e) =>
                  updatePreferences({
                    budget: e.target.value as typeof preferences.budget,
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="low">Zero / Low Cost Priorities</option>
                <option value="moderate">Moderate Budget</option>
                <option value="flexible">Flexible Investment</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="pref-transport"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Typical Transport
              </label>
              <input
                id="pref-transport"
                type="text"
                value={preferences.transportPreference}
                onChange={(e) =>
                  updatePreferences({ transportPreference: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
