export type AqiScale = 'US_EPA' | 'CPCB_INDICATIVE';

export type AqiSeverityLevel =
  | 'good'
  | 'moderate'
  | 'sensitive'
  | 'unhealthy'
  | 'very_unhealthy'
  | 'hazardous'
  | 'unavailable';

export interface GeoLocation {
  id: number;
  name: string;
  country: string;
  countryCode?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
  population?: number;
}

export interface PollutantReading {
  key: 'pm2_5' | 'pm10' | 'co' | 'no2' | 'o3' | 'so2';
  label: string;
  formula: string;
  value: number | null;
  unit: string;
  whoGuideline?: string;
  simpleExplanation: string;
  healthNote: string;
  isModelEstimate: boolean;
}

export interface HourlyAirPoint {
  time: string;
  hourLabel: string;
  usAqi: number | null;
  pm25: number | null;
  pm10: number | null;
  no2: number | null;
  o3: number | null;
  isForecast: boolean;
}

export interface CpcbIndicativeResult {
  value: number | null;
  category: string;
  severity: AqiSeverityLevel;
  dominantPollutant: string | null;
  isIndicative: true;
  availableSubIndices: Record<string, number>;
  missingRequiredPollutants: string[];
  note: string;
}

export interface AirQualityPayload {
  location: {
    name: string;
    country: string;
    admin1?: string;
    latitude: number;
    longitude: number;
    timezone: string;
  };
  fetchedAt: string;
  observationTime: string | null;
  source: string;
  waqiStation?: {
    stationName: string;
    measuredAqi: number;
    time: string;
  } | null;
  dataType: 'model_assimilated_and_forecast' | 'ground_station_and_model';
  isCachedFallback: boolean;
  cachedAt?: string;
  usAqi: number | null;
  europeanAqi: number | null;
  cpcbIndicative: CpcbIndicativeResult;
  pollutants: PollutantReading[];
  hourly: HourlyAirPoint[];
  uvIndex: number | null;
  dust: number | null;
  limitations: string[];
}

export type HouseholdProfileType = 'general' | 'children' | 'elderly' | 'respiratory';

export interface UserPreferences {
  familySize: number;
  hasChildren: boolean;
  hasElderly: boolean;
  hasRespiratorySensitivity: boolean;
  workSchedule: 'standard_day' | 'flexible_remote' | 'student' | 'shift_early';
  transportPreference: string;
  budget: 'low' | 'moderate' | 'flexible';
  hasAirPurifier: boolean;
  remindersEnabled: boolean;
  filterReminderDays: number;
}

export interface AssistantActionItem {
  action: string;
  reason: string;
  benefit: string;
  costEffort: string;
}

export interface AssistantStructuredResponse {
  summary: string;
  currentSituation: string;
  recommendedActions: AssistantActionItem[];
  confidenceAndAssumptions: string;
  followUpQuestions: string[];
  safetyDisclaimer: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  structured?: AssistantStructuredResponse;
  timestamp: string;
  error?: string;
}

export interface RoutineTask {
  id: string;
  title: string;
  action: string;
  reason: string;
  effort: 'Low' | 'Medium' | 'High';
  costCategory: 'Free' | 'Low Cost' | 'Moderate';
  potentialBenefit: string;
}

export interface DailyRoutineResponse {
  locationLabel: string;
  aqiContext: string;
  generatedAt: string;
  morning: RoutineTask[];
  afternoon: RoutineTask[];
  evening: RoutineTask[];
  night: RoutineTask[];
  keyAssumptions: string;
}

export interface IndoorCategoryAdvice {
  priority: 'High' | 'Medium' | 'Low';
  cost: 'Free' | 'Low' | 'Moderate' | 'Higher';
  effort: 'Low' | 'Medium' | 'High';
  explanation: string;
  expectedBenefit: string;
  checklist: string[];
}

export interface IndoorOptimizationResponse {
  assessmentDisclaimer: string;
  prioritySummary: string;
  categories: {
    ventilation: IndoorCategoryAdvice;
    airFiltration: IndoorCategoryAdvice;
    cleaning: IndoorCategoryAdvice;
    cooking: IndoorCategoryAdvice;
    householdSources: IndoorCategoryAdvice;
    bedroom: IndoorCategoryAdvice;
  };
}

export type TransportModeId =
  | 'petrol_car'
  | 'diesel_car'
  | 'hybrid_car'
  | 'two_wheeler'
  | 'carpool'
  | 'bus'
  | 'metro'
  | 'electric_car'
  | 'ebike'
  | 'cycling'
  | 'walking';

export interface ImpactCalculationInput {
  dailyDistanceKm: number;
  baselineMode: TransportModeId;
  alternativeMode: TransportModeId;
  baselineOccupancy: number;
  alternativeOccupancy: number;
  commuteDaysPerWeek: number;
  electricityKwhSavedPerWeek: number;
  ambientPm25?: number | null;
  householdsInSimulation: number;
}

export interface ImpactCalculationResult {
  assumptions: {
    baselineFactorKgCo2PerKm: number;
    alternativeFactorKgCo2PerKm: number;
    gridFactorKgCo2PerKwh: number;
    methodologyNote: string;
  };
  individual: {
    baselineWeeklyCo2Kg: number;
    alternativeWeeklyCo2Kg: number;
    transportWeeklyCo2SavingsKg: number;
    electricityWeeklyCo2SavingsKg: number;
    weeklyCo2SavingsKg: number;
    monthlyCo2SavingsKg: number;
    annualCo2SavingsKg: number;
    weeklyNoxReductionGrams: number;
    weeklyLocalPm25ReductionGrams: number;
    annualLocalPm25ReductionGrams: number;
  };
  exposureContext: {
    relativeExposureNote: string;
    distinctionNotice: string;
  };
  communitySimulation: {
    households: number;
    annualCo2SavingsTonnes: number;
    annualLocalPm25ReductionKg: number;
    simulationDisclaimer: string;
  };
}

export interface ChallengeItem {
  id: string;
  title: string;
  category: 'Transport' | 'Energy' | 'Indoor Air' | 'Lifestyle' | 'Community';
  description: string;
  durationDays: number;
  difficulty: 'Easy' | 'Moderate' | 'Committed';
  estimatedWeeklyCo2Kg: number;
  impactNote: string;
  checklist: string[];
}

export interface ChallengeProgressMap {
  [challengeId: string]: {
    joined: boolean;
    completedSteps: number[];
    completedAt?: string;
  };
}
