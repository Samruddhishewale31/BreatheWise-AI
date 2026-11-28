import { useState } from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { AqiStatusTag } from '../components/AqiBadge';
import { useAppContext } from '../context/AppContext';
import type { HouseholdProfileType } from '../shared/types';

interface ProfileAdvice {
  label: string;
  summary: string;
  outdoorPrecautions: string;
  indoorAlternatives: string;
  exerciseGuidance: string;
  ventilationAdvice: string;
  filtrationAdvice: string;
  publicHealthReminder: string;
}

function getProfileGuidance(
  profile: HouseholdProfileType,
  usAqi: number | null
): ProfileAdvice {
  const high = usAqi !== null && usAqi > 150;
  const moderate = usAqi !== null && usAqi > 100 && usAqi <= 150;

  if (profile === 'children') {
    return {
      label: 'Children & Teens',
      summary:
        'Children breathe faster relative to body weight and spend active time outdoors, making them more sensitive to PM2.5 and ozone.',
      outdoorPrecautions: high
        ? 'Avoid outdoor playground play and school sports fields today. Keep travel brief and away from idling school pickup lines.'
        : moderate
        ? 'Shorten vigorous sports practices and schedule outdoor play away from peak traffic.'
        : 'Normal outdoor play is appropriate; encourage hydration and clean-air park areas.',
      indoorAlternatives:
        'Set up indoor obstacle games, reading corners, dance/stretching sessions, or quiet crafts during smog episodes.',
      exerciseGuidance: high
        ? 'Replace running and soccer with indoor bodyweight play or calm yoga.'
        : 'Keep outdoor PE breaks shorter if kids feel throat dryness or fatigue.',
      ventilationAdvice:
        'Keep nursery and kids’ bedroom windows closed during high-AQI morning/evening inversions; ventilate briefly only if outdoor AQI improves.',
      filtrationAdvice:
        'Prioritize running a properly sized HEPA purifier in children’s bedrooms overnight with doors closed.',
      publicHealthReminder:
        'Do not rely on adult-sized loose masks for small children; consult a pediatrician promptly if a child experiences persistent coughing or wheezing.',
    };
  }

  if (profile === 'elderly') {
    return {
      label: 'Elderly Household Members',
      summary:
        'Older adults face higher cardiovascular and respiratory stress during winter smog inversions and cold-air pollution.',
      outdoorPrecautions: high
        ? 'Postpone morning walks during dense smog; choose mid-day errands only if necessary and wear a well-fitted N95/KN95.'
        : moderate
        ? 'Prefer slow, flat walks in green parks mid-afternoon rather than early-morning roadside walks.'
        : 'Enjoy regular outdoor walks at comfortable temperatures.',
      indoorAlternatives:
        'Gentle indoor hallway walks, chair mobility exercises, and sunlit seated stretching near closed windows.',
      exerciseGuidance:
        'Avoid strenuous outdoor exertion when US AQI exceeds 100; pace breathing and stay warm indoors.',
      ventilationAdvice:
        'Seal window gaps against cold smoggy drafts and avoid burning incense or wood smoke indoors.',
      filtrationAdvice:
        'Run a quiet HEPA purifier on medium/low continuously in the main bedroom and sitting room.',
      publicHealthReminder:
        'This is general environmental guidance, not medical care. Seek prompt medical attention for shortness of breath, chest tightness, or dizziness.',
    };
  }

  if (profile === 'respiratory') {
    return {
      label: 'Respiratory Sensitivity',
      summary:
        'Individuals sensitive to smoke, dust, or fine particulates benefit from proactive exposure reduction even at Moderate AQI levels.',
      outdoorPrecautions:
        usAqi !== null && usAqi > 100
          ? 'Limit outdoor exposure, avoid congested roadways and cooking/trash smoke, and wear a well-fitted N95/FFP2 respirator outdoors.'
          : 'Keep outdoor routes along low-traffic corridors and monitor symptoms closely.',
      indoorAlternatives:
        'Stay in a clean-air room with closed windows during smog spikes or dust storms.',
      exerciseGuidance:
        usAqi !== null && usAqi > 100
          ? 'Shift all cardio workouts indoors.'
          : 'Warm up gradually and avoid high-pollen or roadside exercise routes.',
      ventilationAdvice:
        'Never burn candles or incense; use kitchen exhaust hoods whenever cooking and damp-dust surfaces regularly.',
      filtrationAdvice:
        'Check HEPA filter seals and replace clogged pre-filters on schedule; ensure purifier CADR matches room area.',
      publicHealthReminder:
        'Keep prescribed rescue inhalers or physician action plans handy. BreatheWise AI does not provide medical advice or diagnoses—consult your doctor for symptom management.',
    };
  }

  return {
    label: 'General Household',
    summary:
      'Practical day-to-day adjustments protect your whole household while reducing neighborhood pollution sources.',
    outdoorPrecautions: high
      ? 'Minimize prolonged outdoor exertion and avoid exercising alongside heavy traffic.'
      : moderate
      ? 'Most household members can go outdoors; watch for irritation if sensitive.'
      : 'Outdoor routines, errands, and active travel are safe for most people.',
    indoorAlternatives:
      'Use high-AQI hours for indoor hobbies, meal prep with exhaust ventilation, or light home workouts.',
    exerciseGuidance: high
      ? 'Move high-intensity cardio indoors until AQI drops below 150.'
      : 'Enjoy outdoor walking or cycling away from busy intersections.',
    ventilationAdvice:
      'Open windows for cross-ventilation when outdoor AQI is Good/Moderate; close them during smog peaks.',
    filtrationAdvice:
      'Clean AC intake screens monthly and size HEPA purifiers to the bedroom first for overnight recovery.',
    publicHealthReminder:
      'Follow local municipal smog advisories and seek medical guidance if anyone develops persistent respiratory symptoms.',
  };
}

export default function FamilyGuidePage() {
  const { airQuality, selectedLocation } = useAppContext();
  const [profile, setProfile] = useState<HouseholdProfileType>('general');

  const advice = getProfileGuidance(profile, airQuality?.usAqi ?? null);

  return (
    <AppShell
      title="Family Protection Guide"
      subtitle="Clear, age-appropriate precautions tailored to your city’s current air quality"
    >
      {/* Privacy & Non-Medical Banner */}
      <div className="mb-6 flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#121C18] dark:text-slate-300">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
        <p>
          Select a household profile below to view general environmental precautions for{' '}
          <strong>{airQuality?.location.name ?? selectedLocation?.name ?? 'your city'}</strong>.
          No personal medical records or health diagnoses are collected or stored.
        </p>
      </div>

      {/* Profile Selector + Live AQI Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121C18]">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'general', label: 'General Household' },
              { id: 'children', label: 'Children' },
              { id: 'elderly', label: 'Elderly Members' },
              { id: 'respiratory', label: 'Respiratory Sensitivity' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setProfile(item.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                profile === item.id
                  ? 'bg-emerald-800 text-white dark:bg-emerald-600'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <AqiStatusTag aqi={airQuality?.usAqi} />
      </div>

      {/* Guidance Grid */}
      <div className="space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#121C18]">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            {advice.label}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {advice.summary}
          </p>
        </section>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[
            { title: 'Outdoor Activity Precautions', text: advice.outdoorPrecautions },
            { title: 'Indoor Alternatives', text: advice.indoorAlternatives },
            { title: 'Exercise Recommendations', text: advice.exerciseGuidance },
            { title: 'Ventilation Guidance', text: advice.ventilationAdvice },
            { title: 'Filtration Advice', text: advice.filtrationAdvice },
          ].map((card) => (
            <article
              key={card.title}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121C18]"
            >
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                {card.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {card.text}
              </p>
            </article>
          ))}

          <article className="rounded-xl border border-amber-200 bg-amber-50/50 p-5 dark:border-amber-800 dark:bg-amber-950/30">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-amber-950 dark:text-amber-100">
              <ShieldAlert className="h-4 w-4 text-amber-700 dark:text-amber-300" />
              <span>Public Health Advisory Reminder</span>
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
              {advice.publicHealthReminder}
            </p>
          </article>
        </div>
      </div>
    </AppShell>
  );
}
