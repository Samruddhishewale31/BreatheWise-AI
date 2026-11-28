import React, { useEffect, useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Activity,
  Award,
  Bell,
  Calculator,
  CalendarCheck,
  Home,
  Leaf,
  MapPin,
  Menu,
  MessageSquareText,
  Moon,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Wind,
  X,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { AqiStatusTag } from './AqiBadge';
import { LocationSelectorModal } from './LocationSelectorModal';
import { NotificationsDrawer } from './NotificationsDrawer';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/dashboard', label: 'Air Quality', icon: Activity },
  { to: '/assistant', label: 'BreatheWise AI', icon: MessageSquareText },
  { to: '/planner', label: 'Daily Planner', icon: CalendarCheck },
  { to: '/indoor', label: 'Indoor Optimizer', icon: Wind },
  { to: '/alternatives', label: 'Alternatives', icon: Leaf },
  { to: '/calculator', label: 'Impact Calculator', icon: Calculator },
  { to: '/challenges', label: 'Challenges', icon: Award },
  { to: '/family', label: 'Family Guide', icon: ShieldCheck },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function AppShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const {
    theme,
    toggleTheme,
    selectedLocation,
    airQuality,
    setLocationModalOpen,
    notifications,
  } = useAppContext();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const navContent = (
    <nav aria-label="Primary navigation" className="flex-1 space-y-1 px-3 py-4">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-emerald-900 text-white dark:bg-emerald-700 dark:text-white'
                  : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-950 dark:text-slate-300 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-100'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAF8] text-slate-900 dark:bg-[#0B1210] dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex dark:border-slate-800 dark:bg-[#101915]">
        <div className="flex h-16 items-center border-b border-slate-100 px-5 dark:border-slate-800">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-base font-bold tracking-tight text-emerald-950 dark:text-emerald-100 whitespace-nowrap"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-800 text-white dark:bg-emerald-600">
              <Wind className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>BreatheWise AI</span>
          </Link>
        </div>

        {navContent}

        <div className="border-t border-slate-100 p-4 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setLocationModalOpen(true)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-left transition-colors hover:border-emerald-500 dark:border-slate-800 dark:bg-slate-900/50"
          >
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                Active city
              </span>
              <SlidersHorizontal className="h-3 w-3" />
            </div>
            <p className="mt-1 truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
              {selectedLocation?.name ?? 'Select city'}
            </p>
            <div className="mt-2">
              <AqiStatusTag aqi={airQuality?.usAqi} compact />
            </div>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col bg-white shadow-xl dark:bg-[#101915]">
            <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5 dark:border-slate-800">
              <span className="flex items-center gap-2 font-bold text-emerald-950 dark:text-emerald-100">
                <Wind className="h-5 w-5 text-emerald-700" />
                BreatheWise AI
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{navContent}</div>
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur-sm sm:px-6 dark:border-slate-800 dark:bg-[#101915]/90">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base font-semibold text-slate-900 sm:text-lg dark:text-slate-100">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden truncate text-xs text-slate-500 sm:block dark:text-slate-400">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setLocationModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 transition-colors hover:border-emerald-500 hover:bg-emerald-50/40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-emerald-600 whitespace-nowrap"
            >
              <MapPin className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
              <span className="max-w-[120px] truncate">
                {selectedLocation?.name ?? 'Choose City'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              aria-label="Open insights and reminders"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-emerald-700 px-1 font-mono text-[10px] font-semibold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-lg border border-slate-200 bg-white p-2 text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              aria-label={
                theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'
              }
            >
              {theme === 'light' ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )}
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>

      <LocationSelectorModal />
      <NotificationsDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}
