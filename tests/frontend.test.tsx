import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AqiStatusTag } from '../src/components/AqiBadge';
import { AppProvider } from '../src/context/AppContext';
import AssistantPage from '../src/pages/AssistantPage';
import CalculatorPage from '../src/pages/CalculatorPage';
import ChallengesPage from '../src/pages/ChallengesPage';
import DashboardPage from '../src/pages/DashboardPage';
import FamilyGuidePage from '../src/pages/FamilyGuidePage';
import IndoorPage from '../src/pages/IndoorPage';

vi.mock('recharts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('recharts')>();
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
      <div style={{ width: 640, height: 280 }}>{children}</div>
    ),
  };
});

const MOCK_AQ_RESPONSE = {
  ok: true,
  data: {
    location: {
      name: 'New Delhi',
      country: 'India',
      admin1: 'Delhi',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
    },
    fetchedAt: '2026-11-27T12:00:00.000Z',
    observationTime: '2026-11-27T17:00',
    source: 'Open-Meteo Air Quality API',
    waqiStation: null,
    dataType: 'model_assimilated_and_forecast',
    isCachedFallback: false,
    usAqi: 185,
    europeanAqi: 95,
    cpcbIndicative: {
      value: 260,
      category: 'Poor',
      severity: 'unhealthy',
      dominantPollutant: 'PM2.5',
      isIndicative: true,
      availableSubIndices: { 'PM2.5': 260, PM10: 190 },
      missingRequiredPollutants: [],
      note: 'Indicative CPCB estimate',
    },
    pollutants: [
      {
        key: 'pm2_5',
        label: 'Fine Particulate Matter',
        formula: 'PM2.5',
        value: 108.4,
        unit: 'µg/m³',
        simpleExplanation: 'Fine smoke and smog particles.',
        whoGuideline: 'WHO 24-hour guideline: 15 µg/m³',
        isModelEstimate: true,
      },
    ],
    hourly: [
      {
        time: '2026-11-27T16:00',
        hourLabel: '16:00',
        pm25: 102,
        pm10: 180,
        no2: 40,
        o3: 32,
        usAqi: 180,
        isForecast: false,
      },
      {
        time: '2026-11-27T18:00',
        hourLabel: '18:00',
        pm25: 112,
        pm10: 195,
        no2: 44,
        o3: 28,
        usAqi: 190,
        isForecast: true,
      },
    ],
    uvIndex: 1.5,
    dust: 24.0,
    limitations: ['Model estimate only.'],
  },
};

function renderWithApp(ui: React.ReactNode) {
  return render(
    <MemoryRouter>
      <AppProvider>{ui}</AppProvider>
    </MemoryRouter>
  );
}

describe('BreatheWise AI Frontend Components & Journeys', () => {
  beforeEach(() => {
    localStorage.clear();
    globalThis.fetch = vi.fn().mockImplementation((url: string) => {
      if (url.startsWith('/api/air-quality')) {
        return Promise.resolve({
          ok: true,
          json: async () => MOCK_AQ_RESPONSE,
        });
      }
      if (url.startsWith('/api/impact/calculate')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ ok: false }),
        });
      }
      if (url.startsWith('/api/challenges')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ ok: true, progress: {} }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: async () => ({ ok: true }),
      });
    }) as unknown as typeof fetch;
  });

  it('renders AqiStatusTag with both label and AQI value for color-blind accessibility', () => {
    render(<AqiStatusTag aqi={185} />);
    expect(screen.getByText('Unhealthy')).toBeInTheDocument();
    expect(screen.getByText(/185 US AQI/)).toBeInTheDocument();
  });

  it('renders DashboardPage with US EPA AQI, CPCB tab toggle, and transparent limitations', async () => {
    renderWithApp(<DashboardPage />);

    expect(await screen.findByText('185')).toBeInTheDocument();
    expect(screen.getByText(/Model estimate only/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Indicative CPCB NAQI' }));
    expect(screen.getByText('260')).toBeInTheDocument();
    expect(screen.getByText(/Indicative CPCB estimate/i)).toBeInTheDocument();
  });

  it('surfaces explicit error state in AssistantPage instead of fabricating AI answers when API fails', async () => {
    globalThis.fetch = vi.fn().mockImplementation((url: string) => {
      if (url.startsWith('/api/air-quality')) {
        return Promise.resolve({
          ok: true,
          json: async () => MOCK_AQ_RESPONSE,
        });
      }
      if (url.startsWith('/api/assistant/chat')) {
        return Promise.resolve({
          ok: false,
          status: 503,
          json: async () => ({
            ok: false,
            error: 'Gemini AI assistant is not configured: GEMINI_API_KEY is missing.',
          }),
        });
      }
      return Promise.resolve({ ok: true, json: async () => ({ ok: true }) });
    }) as unknown as typeof fetch;

    renderWithApp(<AssistantPage />);
    await waitFor(() => expect(screen.getByText(/185 US AQI/)).toBeInTheDocument());

    fireEvent.click(
      screen.getByRole('button', {
        name: 'What is PM2.5 and why is it dangerous?',
      })
    );

    expect(
      await screen.findByText(/GEMINI_API_KEY is missing/i)
    ).toBeInTheDocument();
  });

  it('generates an indoor air plan and toggles interactive indoor checklist steps', async () => {
    const mockIndoorPlan = {
      ok: true,
      data: {
        prioritySummary: '180 sq ft Bedroom & Living Area assessed against outdoor 185 US AQI.',
        assessmentDisclaimer: 'Recommendation-based assessment without indoor sensors.',
        categories: {
          ventilation: {
            priority: 'High',
            cost: 'Free',
            effort: 'Low',
            explanation: 'Keep windows shut during peak smog.',
            expectedBenefit: 'Reduces PM2.5 infiltration.',
            checklist: ['Seal window gap'],
          },
          airFiltration: {
            priority: 'High',
            cost: 'Moderate',
            effort: 'Low',
            explanation: 'Target 120+ CFM CADR.',
            expectedBenefit: 'Captures fine particulates.',
            checklist: ['Run HEPA on medium'],
          },
          cleaning: {
            priority: 'Medium',
            cost: 'Free',
            effort: 'Low',
            explanation: 'Wet mop daily.',
            expectedBenefit: 'Prevents dust resuspension.',
            checklist: ['Use damp microfiber cloth'],
          },
          cooking: {
            priority: 'High',
            cost: 'Free',
            effort: 'Low',
            explanation: 'LPG NO2 spike risk.',
            expectedBenefit: 'Cuts indoor NO2 peaks.',
            checklist: ['Open hood exhaust'],
          },
          householdSources: {
            priority: 'Medium',
            cost: 'Free',
            effort: 'Low',
            explanation: 'Avoid incense.',
            expectedBenefit: 'Avoids indoor combustion particles.',
            checklist: ['Skip scented candles'],
          },
          bedroom: {
            priority: 'High',
            cost: 'Free',
            effort: 'Low',
            explanation: 'Protect sleeping hours.',
            expectedBenefit: 'Cleaner overnight air.',
            checklist: ['Keep door closed at night'],
          },
        },
      },
    };

    globalThis.fetch = vi.fn().mockImplementation((url: string) => {
      if (url.startsWith('/api/air-quality')) {
        return Promise.resolve({ ok: true, json: async () => MOCK_AQ_RESPONSE });
      }
      if (url.startsWith('/api/assistant/indoor')) {
        return Promise.resolve({ ok: true, json: async () => mockIndoorPlan });
      }
      return Promise.resolve({ ok: true, json: async () => ({ ok: true }) });
    }) as unknown as typeof fetch;

    renderWithApp(<IndoorPage />);
    await waitFor(() => expect(globalThis.fetch).toHaveBeenCalled());

    fireEvent.click(
      screen.getByRole('button', { name: /Generate Indoor Optimization Plan/i })
    );

    const stepBtn = await screen.findByRole('button', { name: /Seal window gap/i });
    expect(stepBtn).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(stepBtn);
    expect(stepBtn).toHaveAttribute('aria-pressed', 'true');
  });

  it('allows joining a community challenge and tracking checklist steps', async () => {
    renderWithApp(<ChallengesPage />);
    await waitFor(() => expect(globalThis.fetch).toHaveBeenCalled());

    const joinButtons = screen.getAllByRole('button', { name: /Join Challenge/i });
    expect(joinButtons.length).toBeGreaterThanOrEqual(7);

    fireEvent.click(joinButtons[0]);
    expect(screen.getByRole('button', { name: /Joined \(Leave\)/i })).toBeInTheDocument();

    const firstStep = screen.getByRole('button', {
      name: /Map out a public transit/i,
    });
    fireEvent.click(firstStep);
    expect(screen.getByText('20%')).toBeInTheDocument();
  });

  it('updates environmental impact calculations interactively when distance changes', async () => {
    renderWithApp(<CalculatorPage />);
    await waitFor(() => expect(globalThis.fetch).toHaveBeenCalled());

    const distInput = screen.getByLabelText(/Daily Commute Distance/i);
    fireEvent.change(distInput, { target: { value: '24' } });

    expect(screen.getByText(/Projection only:/i)).toBeInTheDocument();
    expect(
      screen.getByText(/4\. Community Impact Projection \(100 Households\)/i)
    ).toBeInTheDocument();
  });

  it('switches household profiles in Family Protection Guide without collecting medical records', async () => {
    renderWithApp(<FamilyGuidePage />);
    await waitFor(() => expect(globalThis.fetch).toHaveBeenCalled());

    expect(
      screen.getByText(/No personal medical records or health diagnoses are collected/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Children' }));
    expect(screen.getByText('Children & Teens')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Elderly Members' }));
    expect(screen.getByText('Elderly Household Members')).toBeInTheDocument();
  });
});
