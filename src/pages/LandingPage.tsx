import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Calculator,
  CalendarCheck,
  CheckCircle2,
  Leaf,
  Lock,
  MapPin,
  MessageSquareText,
  ShieldCheck,
  Wind,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { AqiStatusTag } from '../components/AqiBadge';
import { getUsAqiCategory } from '../shared/aqi';

const HERO_IMG = '/src/assets/images/hero_clean_city_1795851498093.jpg';

export default function LandingPage() {
  const { airQuality, selectedLocation, setLocationModalOpen } = useAppContext();
  const [imgError, setImgError] = useState(false);

  const aqiCat = getUsAqiCategory(airQuality?.usAqi);

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-slate-900 dark:bg-[#0B1210] dark:text-slate-100">
      {/* 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-[#0B1210]/90">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-emerald-950 whitespace-nowrap shrink-0 dark:text-emerald-100"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-800 text-white dark:bg-emerald-600">
              <Wind className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>BreatheWise AI</span>
          </Link>

          <nav
            aria-label="Landing navigation"
            className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex dark:text-slate-300"
          >
            <Link
              to="/dashboard"
              className="hover:text-emerald-800 hover:underline whitespace-nowrap shrink-0 dark:hover:text-emerald-300"
            >
              Air Quality
            </Link>
            <a
              href="#capabilities"
              className="hover:text-emerald-800 hover:underline whitespace-nowrap shrink-0 dark:hover:text-emerald-300"
            >
              Capabilities
            </a>
            <a
              href="#how-it-works"
              className="hover:text-emerald-800 hover:underline whitespace-nowrap shrink-0 dark:hover:text-emerald-300"
            >
              How It Works
            </a>
            <a
              href="#privacy"
              className="hover:text-emerald-800 hover:underline whitespace-nowrap shrink-0 dark:hover:text-emerald-300"
            >
              Privacy
            </a>
          </nav>

          <div className="shrink-0">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-900 whitespace-nowrap shrink-0 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              <span>Get Started</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Split */}
        <section className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pt-16">
          <div className="grid items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-sm font-medium text-emerald-800 dark:text-emerald-400">
                Breathe Better. Live Smarter. Build Cleaner Communities.
              </p>
              <h1
                className="mt-3 font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                Know Your Air. Protect Your Family. Make Every Breath Count.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                Your intelligent companion for understanding air pollution, creating
                healthier routines and making sustainable choices.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/assistant"
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-900 whitespace-nowrap dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  <span>Get Started</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  <Activity className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                  <span>Explore Air Quality</span>
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                <span>Live Open-Meteo atmospheric data</span>
                <span aria-hidden="true">·</span>
                <span>Gemini AI decision guidance</span>
                <span aria-hidden="true">·</span>
                <span>No mandatory account required</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[300px] overflow-hidden rounded-2xl border border-slate-200 bg-emerald-950 dark:border-slate-800">
                {!imgError ? (
                  <img
                    src={HERO_IMG}
                    alt="Clean green urban neighborhood framed by evergreen trees under crisp morning air"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover lg:h-full"
                  />
                ) : (
                  <div className="flex h-full min-h-[300px] flex-col items-center justify-center bg-gradient-to-br from-emerald-900 to-slate-900 p-8 text-center text-white">
                    <Wind className="h-12 w-12 text-emerald-300" />
                    <p className="mt-3 text-lg font-semibold">BreatheWise AI</p>
                    <p className="mt-1 text-sm text-emerald-100/80">
                      Urban Air Quality & Sustainability Platform
                    </p>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-transparent p-5 text-white">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-emerald-200">
                        Live preview · {selectedLocation?.name ?? 'Select a city'}
                      </p>
                      <p className="mt-0.5 text-sm font-medium">
                        {airQuality?.usAqi !== null && airQuality?.usAqi !== undefined
                          ? `${airQuality.usAqi} US AQI — ${aqiCat.label}`
                          : 'Select your city to inspect regional air quality'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLocationModalOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/25 whitespace-nowrap"
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      <span>Change City</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Live Dashboard Preview Strip */}
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#121C18]">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Live Regional Snapshot · {airQuality?.location.name ?? selectedLocation?.name}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <span className="font-mono text-2xl font-bold text-slate-900 dark:text-white">
                    {airQuality?.usAqi ?? '—'}
                  </span>
                  <AqiStatusTag aqi={airQuality?.usAqi} />
                </div>
              </div>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:underline dark:text-emerald-400"
              >
                <span>Open Full Air Quality Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {['pm2_5', 'pm10', 'no2', 'o3'].map((key) => {
                const reading = airQuality?.pollutants.find((p) => p.key === key);
                return (
                  <div
                    key={key}
                    className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/50"
                  >
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {reading?.formula ?? key.toUpperCase()} · {reading?.label ?? 'Pollutant'}
                    </p>
                    <p className="mt-1 font-mono text-lg font-semibold text-slate-900 dark:text-white">
                      {reading?.value !== null && reading?.value !== undefined
                        ? `${reading.value.toFixed(1)} ${reading.unit}`
                        : '—'}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Core Capabilities */}
        <section
          id="capabilities"
          className="border-t border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-[#101915]"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
                Pollution data turned into everyday family decisions
              </h2>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
                Built specifically for winter smog episodes and urban pollution spikes—linking
                live atmospheric readings with AI routines, indoor air steps, and measurable
                commute alternatives.
              </p>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              <Link
                to="/dashboard"
                className="group rounded-xl border border-slate-200 bg-[#F8FAF8] p-6 transition-colors hover:border-emerald-600 dark:border-slate-800 dark:bg-[#121C18]"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>01. Live Air Quality</span>
                  <Activity className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                </div>
                <h3 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
                  Dual-Scale AQI & Hourly Trends
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Inspect US EPA AQI alongside indicative CPCB sub-indices, six key pollutants,
                  and 36-hour modeled history & forecasts.
                </p>
              </Link>

              <Link
                to="/assistant"
                className="group rounded-xl border border-slate-200 bg-[#F8FAF8] p-6 transition-colors hover:border-emerald-600 dark:border-slate-800 dark:bg-[#121C18]"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>02. BreatheWise AI Assistant</span>
                  <MessageSquareText className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                </div>
                <h3 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
                  Context-Aware Gemini Guidance
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Ask practical questions about outdoor play, window timing, or affordable
                  protection tailored to your city and household profile.
                </p>
              </Link>

              <Link
                to="/planner"
                className="group rounded-xl border border-slate-200 bg-[#F8FAF8] p-6 transition-colors hover:border-emerald-600 dark:border-slate-800 dark:bg-[#121C18]"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>03. Smart Daily Planner</span>
                  <CalendarCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                </div>
                <h3 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
                  Morning-to-Night Routines
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Generate and check off pollution-aware routines covering exercise windows,
                  commuting, ventilation, and bedroom care.
                </p>
              </Link>

              <Link
                to="/indoor"
                className="group rounded-xl border border-slate-200 bg-[#F8FAF8] p-6 transition-colors hover:border-emerald-600 dark:border-slate-800 dark:bg-[#121C18]"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>04. Indoor Air Optimizer</span>
                  <Wind className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                </div>
                <h3 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
                  Room-by-Room Clean Air Plan
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Receive honest, recommendation-based guidance on HEPA CADR sizing, cooking
                  exhaust, wet cleaning, and zero-cost adjustments.
                </p>
              </Link>

              <Link
                to="/calculator"
                className="group rounded-xl border border-slate-200 bg-[#F8FAF8] p-6 transition-colors hover:border-emerald-600 dark:border-slate-800 dark:bg-[#121C18]"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>05. Environmental Impact Engine</span>
                  <Calculator className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                </div>
                <h3 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
                  Transparent Emissions & 100-Home Simulator
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Compare car, bus, metro, carpool, and cycling with documented factors separating
                  CO₂e savings from local NOx and PM2.5.
                </p>
              </Link>

              <Link
                to="/family"
                className="group rounded-xl border border-slate-200 bg-[#F8FAF8] p-6 transition-colors hover:border-emerald-600 dark:border-slate-800 dark:bg-[#121C18]"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>06. Family & Community Protection</span>
                  <ShieldCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                </div>
                <h3 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
                  Vulnerable Groups & 7-Day Challenges
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Tailored precautions for children, older adults, and sensitive airways, paired
                  with interactive community habit checklists.
                </p>
              </Link>
            </div>
          </div>
        </section>

        {/* How It Works + Environmental Impact Transparency */}
        <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                How BreatheWise AI works
              </h2>
              <div className="mt-6 space-y-5">
                {[
                  {
                    step: '01',
                    title: 'Select your neighborhood or city',
                    desc: 'Resolve coordinates via Open-Meteo Geocoding or browser geolocation to fetch modeled hourly pollutant concentrations and forecasts.',
                  },
                  {
                    step: '02',
                    title: 'Personalize without lengthy onboarding',
                    desc: 'Optionally note children, elderly family members, commute preferences, or indoor purifier availability in one click.',
                  },
                  {
                    step: '03',
                    title: 'Act on verified guidance & measure impact',
                    desc: 'Ask Gemini for a tailored daily plan, optimize indoor air, and quantify how shifting travel habits reduces emissions.',
                  },
                ].map((item) => (
                  <div
                    key={item.step}
                    className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121C18]"
                  >
                    <span className="font-mono text-sm font-bold text-emerald-700 dark:text-emerald-400">
                      {item.step}
                    </span>
                    <div>
                      <h3 className="font-semibold text-slate-900 dark:text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#121C18]">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-400">
                <Leaf className="h-4 w-4" />
                <span>Environmental Impact Methodology</span>
              </div>
              <h3 className="mt-2 font-display text-xl font-bold text-slate-900 dark:text-white">
                Personal exposure vs. real emissions reduction
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Many tools conflate staying indoors with solving air pollution. BreatheWise AI
                explicitly separates two complementary goals:
              </p>
              <ul className="mt-5 space-y-3 text-sm text-slate-700 dark:text-slate-300">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                  <span>
                    <strong>Exposure protection:</strong> Timing outdoor walks, closing windows
                    during smog peaks, and running HEPA filtration lower what your lungs inhale.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                  <span>
                    <strong>Emission reduction:</strong> Replacing solo petrol drives with metro,
                    bus, carpooling, or cycling reduces both greenhouse gases (CO₂e) and local
                    roadside NOx and particulate exhaust—without claiming a 1:1 ratio between CO₂
                    and PM2.5.
                  </span>
                </li>
              </ul>
              <div className="mt-6">
                <Link
                  to="/calculator"
                  className="inline-flex items-center gap-2 rounded-lg border border-emerald-700/30 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-900 transition-colors hover:bg-emerald-100 dark:border-emerald-700/50 dark:bg-emerald-950/50 dark:text-emerald-200"
                >
                  <span>Try the Impact Calculator</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Privacy Statement */}
        <section
          id="privacy"
          className="border-t border-slate-200 bg-white py-12 dark:border-slate-800 dark:bg-[#101915]"
        >
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <Lock className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                <span>Privacy-First Architecture</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                BreatheWise AI works without mandatory sign-in. Your household preferences,
                planner check-offs, and challenge progress stay in your browser’s local storage.
                We do not collect medical records or diagnoses, and all Gemini AI requests run
                through secure server-side endpoints.
              </p>
            </div>
            <Link
              to="/settings"
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Manage Local Preferences
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-[#F8FAF8] py-8 text-xs text-slate-500 dark:border-slate-800 dark:bg-[#0B1210] dark:text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <p>BreatheWise AI · Environmental guidance only, not medical advice.</p>
          <p>Air quality data via Open-Meteo Air Quality & Geocoding APIs.</p>
        </div>
      </footer>
    </div>
  );
}
