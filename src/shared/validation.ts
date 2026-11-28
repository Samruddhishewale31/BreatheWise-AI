import { z } from 'zod';

/**
 * Strips control characters and common prompt-injection framing tokens
 * before passing user text into Gemini prompts.
 */
export function sanitizeUserText(input: string, maxLen = 1000): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ')
    .replace(/<\/?(system|assistant|developer|instruction|prompt)[^>]*>/gi, '')
    .trim()
    .slice(0, maxLen);
}

export const geocodeQuerySchema = z.object({
  q: z.string().trim().min(2, 'Enter at least 2 characters').max(100),
});

export const airQualityQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lon: z.coerce.number().min(-180).max(180),
  name: z.string().trim().min(1).max(120).optional(),
  country: z.string().trim().max(80).optional(),
  admin1: z.string().trim().max(80).optional(),
});

export const airContextSchema = z.object({
  locationName: z.string().trim().min(1).max(120),
  usAqi: z.number().nullable().optional(),
  cpcbIndicative: z.number().nullable().optional(),
  dominantPollutant: z.string().max(40).nullable().optional(),
  pm25: z.number().nullable().optional(),
  pm10: z.number().nullable().optional(),
  no2: z.number().nullable().optional(),
  o3: z.number().nullable().optional(),
  co: z.number().nullable().optional(),
  so2: z.number().nullable().optional(),
  observationTime: z.string().max(80).nullable().optional(),
});

export const preferencesSchema = z.object({
  familySize: z.number().int().min(1).max(20).optional(),
  hasChildren: z.boolean().optional(),
  hasElderly: z.boolean().optional(),
  hasRespiratorySensitivity: z.boolean().optional(),
  workSchedule: z
    .enum(['standard_day', 'flexible_remote', 'student', 'shift_early'])
    .optional(),
  transportPreference: z.string().max(80).optional(),
  budget: z.enum(['low', 'moderate', 'flexible']).optional(),
  hasAirPurifier: z.boolean().optional(),
});

export const assistantChatSchema = z.object({
  message: z.string().trim().min(2).max(1200),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(1500),
      })
    )
    .max(10)
    .optional(),
  airContext: airContextSchema.optional(),
  preferences: preferencesSchema.optional(),
});

export const routineRequestSchema = z.object({
  airContext: airContextSchema,
  preferences: preferencesSchema.optional(),
  focusNote: z.string().max(300).optional(),
});

export const indoorRequestSchema = z.object({
  airContext: airContextSchema.optional(),
  homeProfile: z.object({
    roomType: z.string().trim().min(1).max(60),
    roomSizeSqFt: z.number().min(40).max(5000),
    ventilationType: z.string().trim().min(1).max(80),
    cookingFuel: z.string().trim().min(1).max(60),
    cookingFrequency: z.string().trim().min(1).max(60),
    dustLevel: z.enum(['low', 'moderate', 'high']),
    hasPets: z.boolean(),
    smokingExposure: z.boolean(),
    hasPurifier: z.boolean(),
    budget: z.enum(['low', 'moderate', 'flexible']),
  }),
});

export const impactRequestSchema = z.object({
  dailyDistanceKm: z.number().min(0.1).max(500),
  baselineMode: z.enum([
    'petrol_car',
    'diesel_car',
    'hybrid_car',
    'two_wheeler',
    'carpool',
    'bus',
    'metro',
    'electric_car',
    'ebike',
    'cycling',
    'walking',
  ]),
  alternativeMode: z.enum([
    'petrol_car',
    'diesel_car',
    'hybrid_car',
    'two_wheeler',
    'carpool',
    'bus',
    'metro',
    'electric_car',
    'ebike',
    'cycling',
    'walking',
  ]),
  baselineOccupancy: z.number().min(1).max(7),
  alternativeOccupancy: z.number().min(1).max(7),
  commuteDaysPerWeek: z.number().int().min(1).max(7),
  electricityKwhSavedPerWeek: z.number().min(0).max(500),
  ambientPm25: z.number().nullable().optional(),
  householdsInSimulation: z.number().int().min(1).max(100000),
});

export const challengeProgressSchema = z.object({
  challengeId: z.string().trim().min(1).max(80),
  joined: z.boolean(),
  completedSteps: z.array(z.number().int().min(0).max(20)).max(20),
});
