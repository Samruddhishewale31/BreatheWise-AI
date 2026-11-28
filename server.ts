import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  getAirQualityForCoordinates,
  searchLocations,
} from './server/services/airQualityService.ts';
import {
  GeminiUnavailableError,
  generateAssistantChatResponse,
  generateDailyRoutine,
  generateIndoorOptimization,
} from './server/services/geminiService.ts';
import { calculateImpact } from './src/shared/emissions.ts';
import { COMMUNITY_CHALLENGES } from './src/shared/challenges.ts';
import {
  airQualityQuerySchema,
  assistantChatSchema,
  challengeProgressSchema,
  geocodeQuerySchema,
  impactRequestSchema,
  indoorRequestSchema,
  routineRequestSchema,
} from './src/shared/validation.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT ?? 3000);
const isProduction = process.env.NODE_ENV === 'production';

// In-memory challenge progress store (non-PII session/demo tracking paired with client localStorage)
const serverChallengeProgress = new Map<
  string,
  { joined: boolean; completedSteps: number[]; updatedAt: string }
>();

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'geolocation=(self)');
    next();
  });

  // Strict request-aware CORS origin validation (blocks unrelated external origins from calling AI endpoints)
  app.use(
    cors((req, callback) => {
      const origin = req.header('Origin');
      if (!origin) {
        return callback(null, { origin: false });
      }
      try {
        const originUrl = new URL(origin);
        const appUrl = process.env.APP_URL;
        const requestHost = req.header('x-forwarded-host') || req.header('host');
        const isSameHost = Boolean(requestHost && originUrl.host === requestHost);
        const isLocalDev =
          originUrl.hostname === 'localhost' || originUrl.hostname === '127.0.0.1';
        const isConfiguredApp = Boolean(appUrl && origin === new URL(appUrl).origin);
        const isAiStudioHost = originUrl.hostname.endsWith('.aistudio.google.com');

        if (isSameHost || isLocalDev || isConfiguredApp || isAiStudioHost) {
          return callback(null, {
            origin: true,
            methods: ['GET', 'POST'],
            maxAge: 600,
          });
        }
      } catch {
        // Invalid Origin URL
      }
      return callback(new Error('Origin not allowed by CORS policy'));
    })
  );

  // Restrict request body sizes
  app.use(express.json({ limit: '64kb' }));

  // AI endpoint rate limiting
  const aiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      ok: false,
      error: 'Too many AI requests. Please wait a minute before sending another request.',
      code: 'RATE_LIMITED',
    },
  });

  const apiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.use('/api', apiLimiter);
  app.use('/api/assistant', aiLimiter);

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    const geminiConfigured = Boolean(
      process.env.GEMINI_API_KEY &&
        process.env.GEMINI_API_KEY.trim() !== '' &&
        process.env.GEMINI_API_KEY.trim() !== 'MY_GEMINI_API_KEY'
    );
    const waqiConfigured = Boolean(
      process.env.WAQI_API_TOKEN && process.env.WAQI_API_TOKEN.trim() !== ''
    );
    res.json({
      ok: true,
      service: 'breathewise-ai',
      timestamp: new Date().toISOString(),
      capabilities: {
        geminiConfigured,
        openMeteoEnabled: true,
        waqiConfigured,
      },
    });
  });

  // Geocoding
  app.get('/api/geocode', async (req, res, next) => {
    try {
      const parsed = geocodeQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        res.status(400).json({
          ok: false,
          error: parsed.error.issues[0]?.message ?? 'Invalid search query',
        });
        return;
      }
      const data = await searchLocations(parsed.data.q);
      res.json({ ok: true, ...data });
    } catch (err) {
      next(err);
    }
  });

  // Live Air Quality
  app.get('/api/air-quality', async (req, res, next) => {
    try {
      const parsed = airQualityQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        res.status(400).json({
          ok: false,
          error: 'Valid latitude and longitude coordinates are required.',
        });
        return;
      }
      const payload = await getAirQualityForCoordinates(parsed.data);
      res.json({ ok: true, data: payload });
    } catch (err) {
      next(err);
    }
  });

  // Gemini Conversational Assistant
  app.post('/api/assistant/chat', async (req, res, next) => {
    try {
      const parsed = assistantChatSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          ok: false,
          error: parsed.error.issues[0]?.message ?? 'Invalid assistant request payload.',
        });
        return;
      }
      const result = await generateAssistantChatResponse(parsed.data);
      res.json({ ok: true, data: result });
    } catch (err) {
      next(err);
    }
  });

  // Gemini Personalized Daily Routine
  app.post('/api/assistant/routine', async (req, res, next) => {
    try {
      const parsed = routineRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          ok: false,
          error: parsed.error.issues[0]?.message ?? 'Invalid routine request payload.',
        });
        return;
      }
      const result = await generateDailyRoutine(parsed.data);
      res.json({ ok: true, data: result });
    } catch (err) {
      next(err);
    }
  });

  // Gemini Indoor Air Optimizer
  app.post('/api/assistant/indoor', async (req, res, next) => {
    try {
      const parsed = indoorRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          ok: false,
          error: parsed.error.issues[0]?.message ?? 'Invalid indoor optimizer payload.',
        });
        return;
      }
      const result = await generateIndoorOptimization(parsed.data);
      res.json({ ok: true, data: result });
    } catch (err) {
      next(err);
    }
  });

  // Environmental Impact Calculator
  app.post('/api/impact/calculate', (req, res) => {
    const parsed = impactRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        ok: false,
        error: parsed.error.issues[0]?.message ?? 'Invalid calculator inputs.',
      });
      return;
    }
    const result = calculateImpact(parsed.data);
    res.json({ ok: true, data: result });
  });

  // Community Challenges
  app.get('/api/challenges', (_req, res) => {
    res.json({
      ok: true,
      challenges: COMMUNITY_CHALLENGES,
      progress: Object.fromEntries(serverChallengeProgress.entries()),
      notice:
        'Challenge participation and progress are tracked locally without mandatory login. No synthetic participant counts are displayed.',
    });
  });

  app.post('/api/challenges/progress', (req, res) => {
    const parsed = challengeProgressSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        ok: false,
        error: 'Invalid challenge progress update.',
      });
      return;
    }
    const exists = COMMUNITY_CHALLENGES.some(
      (c) => c.id === parsed.data.challengeId
    );
    if (!exists) {
      res.status(404).json({ ok: false, error: 'Challenge not found.' });
      return;
    }
    const state = {
      joined: parsed.data.joined,
      completedSteps: parsed.data.completedSteps,
      updatedAt: new Date().toISOString(),
    };
    serverChallengeProgress.set(parsed.data.challengeId, state);
    res.json({
      ok: true,
      challengeId: parsed.data.challengeId,
      state,
    });
  });

  // Sanitized API error handler — never exposes internal stack traces
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof GeminiUnavailableError) {
      res.status(err.statusCode).json({
        ok: false,
        error: err.message,
        code: err.code,
      });
      return;
    }

    const message =
      err instanceof Error && err.message.includes('provider')
        ? 'External air quality data provider is temporarily unreachable.'
        : 'An unexpected server error occurred while processing your request.';

    res.status(502).json({
      ok: false,
      error: message,
      code: 'SERVER_ERROR',
    });
  });

  return app;
}

async function startServer() {
  const app = createApp();

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BreatheWise AI server running on http://0.0.0.0:${PORT}`);
  });
}

// Start HTTP server only when executed directly (not when imported by Vitest)
const isDirectRun =
  process.argv[1] &&
  (process.argv[1].endsWith('server.ts') || process.argv[1].endsWith('server.js'));

if (isDirectRun) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
