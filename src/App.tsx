import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const AssistantPage = lazy(() => import('./pages/AssistantPage'));
const PlannerPage = lazy(() => import('./pages/PlannerPage'));
const IndoorPage = lazy(() => import('./pages/IndoorPage'));
const AlternativesPage = lazy(() => import('./pages/AlternativesPage'));
const CalculatorPage = lazy(() => import('./pages/CalculatorPage'));
const ChallengesPage = lazy(() => import('./pages/ChallengesPage'));
const FamilyGuidePage = lazy(() => import('./pages/FamilyGuidePage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));

function RouteLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAF8] dark:bg-[#0B1210]">
      <div className="space-y-2 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-emerald-700 border-t-transparent" />
        <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Loading BreatheWise AI...
        </p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Suspense fallback={<RouteLoader />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/assistant" element={<AssistantPage />} />
            <Route path="/planner" element={<PlannerPage />} />
            <Route path="/indoor" element={<IndoorPage />} />
            <Route path="/alternatives" element={<AlternativesPage />} />
            <Route path="/calculator" element={<CalculatorPage />} />
            <Route path="/challenges" element={<ChallengesPage />} />
            <Route path="/family" element={<FamilyGuidePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AppProvider>
  );
}
