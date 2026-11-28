import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { Server } from 'http';
import { createApp } from '../server';

let server: Server;
let baseUrl = '';
const originalGeminiKey = process.env.GEMINI_API_KEY;

describe('Express REST API & Validation', () => {
  beforeAll(async () => {
    const app = createApp();
    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        if (addr && typeof addr === 'object') {
          baseUrl = `http://127.0.0.1:${addr.port}`;
        }
        resolve();
      });
    });
  });

  afterEach(() => {
    if (originalGeminiKey === undefined) {
      delete process.env.GEMINI_API_KEY;
    } else {
      process.env.GEMINI_API_KEY = originalGeminiKey;
    }
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => {
      server.close(() => resolve());
    });
  });

  it('GET /api/health returns service status and capabilities', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    expect(res.status).toBe(200);
    const json = (await res.json()) as {
      ok: boolean;
      service: string;
      capabilities: { openMeteoEnabled: boolean };
    };
    expect(json.ok).toBe(true);
    expect(json.service).toBe('breathewise-ai');
    expect(json.capabilities.openMeteoEnabled).toBe(true);
  });

  it('GET /api/geocode validates query length', async () => {
    const res = await fetch(`${baseUrl}/api/geocode?q=a`);
    expect(res.status).toBe(400);
    const json = (await res.json()) as { ok: boolean; error: string };
    expect(json.ok).toBe(false);
  });

  it('GET /api/air-quality rejects out-of-range coordinates', async () => {
    const res = await fetch(`${baseUrl}/api/air-quality?lat=200&lon=10`);
    expect(res.status).toBe(400);
  });

  it('POST /api/impact/calculate computes baseline, alternative, and 100-household projection', async () => {
    const res = await fetch(`${baseUrl}/api/impact/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dailyDistanceKm: 12,
        baselineMode: 'petrol_car',
        alternativeMode: 'bus',
        baselineOccupancy: 1,
        alternativeOccupancy: 1,
        commuteDaysPerWeek: 5,
        electricityKwhSavedPerWeek: 10,
        householdsInSimulation: 100,
      }),
    });
    expect(res.status).toBe(200);
    const json = (await res.json()) as {
      ok: boolean;
      data: {
        individual: { weeklyCo2SavingsKg: number };
        communitySimulation: { households: number; annualCo2SavingsTonnes: number };
      };
    };
    expect(json.ok).toBe(true);
    expect(json.data.individual.weeklyCo2SavingsKg).toBeGreaterThan(5);
    expect(json.data.communitySimulation.households).toBe(100);
    expect(json.data.communitySimulation.annualCo2SavingsTonnes).toBeGreaterThan(10);
  });

  it('GET /api/challenges and POST /api/challenges/progress track challenge steps', async () => {
    const listRes = await fetch(`${baseUrl}/api/challenges`);
    expect(listRes.status).toBe(200);
    const listJson = (await listRes.json()) as {
      ok: boolean;
      challenges: Array<{ id: string }>;
    };
    expect(listJson.challenges).toHaveLength(7);

    const progRes = await fetch(`${baseUrl}/api/challenges/progress`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        challengeId: 'cleaner-commute-7d',
        joined: true,
        completedSteps: [0, 1],
      }),
    });
    expect(progRes.status).toBe(200);
  });

  it('POST /api/assistant/* validates payloads and rejects invalid schemas with 400', async () => {
    const badChat = await fetch(`${baseUrl}/api/assistant/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: '' }),
    });
    expect(badChat.status).toBe(400);

    const badRoutine = await fetch(`${baseUrl}/api/assistant/routine`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ airContext: { locationName: '' } }),
    });
    expect(badRoutine.status).toBe(400);

    const badIndoor = await fetch(`${baseUrl}/api/assistant/indoor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ homeProfile: { roomSizeSqFt: 5 } }),
    });
    expect(badIndoor.status).toBe(400);
  });

  it('returns HTTP 503 GEMINI_KEY_MISSING with no fabricated AI text when GEMINI_API_KEY is absent', async () => {
    delete process.env.GEMINI_API_KEY;

    const chatRes = await fetch(`${baseUrl}/api/assistant/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'What should my family do when PM2.5 is high?',
      }),
    });
    expect(chatRes.status).toBe(503);
    const chatJson = (await chatRes.json()) as { ok: boolean; code: string; data?: unknown };
    expect(chatJson.ok).toBe(false);
    expect(chatJson.code).toBe('GEMINI_KEY_MISSING');
    expect(chatJson.data).toBeUndefined();

    const routineRes = await fetch(`${baseUrl}/api/assistant/routine`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        airContext: { locationName: 'Delhi', usAqi: 190 },
      }),
    });
    expect(routineRes.status).toBe(503);

    const indoorRes = await fetch(`${baseUrl}/api/assistant/indoor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        airContext: { locationName: 'Delhi', usAqi: 190 },
        homeProfile: {
          roomType: 'Bedroom',
          roomSizeSqFt: 180,
          ventilationType: 'Operable windows',
          cookingFuel: 'LPG',
          cookingFrequency: 'Twice daily',
          dustLevel: 'moderate',
          hasPets: false,
          smokingExposure: false,
          hasPurifier: false,
          budget: 'low',
        },
      }),
    });
    expect(indoorRes.status).toBe(503);
  });

  it('blocks unrelated third-party Cloud Run origins via strict CORS while allowing localhost', async () => {
    const blockedRes = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://untrusted-attacker.run.app' },
    });
    expect(blockedRes.status).toBe(502);
    expect(blockedRes.headers.get('access-control-allow-origin')).toBeNull();

    const allowedRes = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'http://localhost:3000' },
    });
    expect(allowedRes.status).toBe(200);
    expect(allowedRes.headers.get('access-control-allow-origin')).toBe(
      'http://localhost:3000'
    );
  });
});
