import type {
  ImpactCalculationInput,
  ImpactCalculationResult,
  TransportModeId,
} from './types';

export interface EmissionFactorSpec {
  id: TransportModeId;
  label: string;
  /** kg CO2e per vehicle-km (or per passenger-km when sharedMode=true) */
  kgCo2PerKm: number;
  /** Whether dividing by user occupancy applies (private car / carpool) */
  dividesByOccupancy: boolean;
  /** Typical local tailpipe + non-exhaust NOx in grams per passenger-km */
  localNoxGramsPerPkm: number;
  /** Typical local tailpipe + brake/tire PM2.5 in grams per passenger-km */
  localPm25GramsPerPkm: number;
  /** Relative personal inhalation exposure factor compared to enclosed car cabin */
  exposureNote: string;
  costEstimateLabel: string;
  convenienceLabel: string;
  sourceNote: string;
}

/**
 * Documented transport emission benchmarks adapted from UK DEFRA GHG Conversion Factors,
 * US EPA emission inventories, and IEA urban mobility averages.
 */
export const TRANSPORT_FACTORS: Record<TransportModeId, EmissionFactorSpec> = {
  petrol_car: {
    id: 'petrol_car',
    label: 'Petrol Car',
    kgCo2PerKm: 0.171,
    dividesByOccupancy: true,
    localNoxGramsPerPkm: 0.22,
    localPm25GramsPerPkm: 0.028,
    exposureNote: 'Moderate-to-high in-cabin concentration in traffic queues unless cabin recirculation & filter are active.',
    costEstimateLabel: 'High fuel & parking cost',
    convenienceLabel: 'High door-to-door flexibility',
    sourceNote: 'Average medium petrol passenger car (~0.171 kg CO2e/vehicle-km, DEFRA benchmark).',
  },
  diesel_car: {
    id: 'diesel_car',
    label: 'Diesel Car',
    kgCo2PerKm: 0.168,
    dividesByOccupancy: true,
    localNoxGramsPerPkm: 0.48,
    localPm25GramsPerPkm: 0.042,
    exposureNote: 'Higher local NOx emissions contribution to roadside air around commuters.',
    costEstimateLabel: 'High fuel & maintenance cost',
    convenienceLabel: 'High door-to-door flexibility',
    sourceNote: 'Average diesel car (~0.168 kg CO2e/vehicle-km, higher urban NOx/PM profile).',
  },
  hybrid_car: {
    id: 'hybrid_car',
    label: 'Hybrid Car',
    kgCo2PerKm: 0.115,
    dividesByOccupancy: true,
    localNoxGramsPerPkm: 0.10,
    localPm25GramsPerPkm: 0.020,
    exposureNote: 'Lower exhaust idle emissions in congestion; cabin filtration protects occupants.',
    costEstimateLabel: 'Moderate fuel cost',
    convenienceLabel: 'High flexibility',
    sourceNote: 'Self-charging hybrid passenger car (~0.115 kg CO2e/vehicle-km).',
  },
  two_wheeler: {
    id: 'two_wheeler',
    label: 'Petrol Two-Wheeler',
    kgCo2PerKm: 0.082,
    dividesByOccupancy: true,
    localNoxGramsPerPkm: 0.16,
    localPm25GramsPerPkm: 0.024,
    exposureNote: 'High personal exposure in traffic corridors because rider is unenclosed; N95/pollution mask helps.',
    costEstimateLabel: 'Low-to-moderate fuel cost',
    convenienceLabel: 'High urban maneuverability',
    sourceNote: 'Average urban petrol scooter/motorcycle (~0.082 kg CO2e/km).',
  },
  carpool: {
    id: 'carpool',
    label: 'Carpool (Shared Car)',
    kgCo2PerKm: 0.171,
    dividesByOccupancy: true,
    localNoxGramsPerPkm: 0.09,
    localPm25GramsPerPkm: 0.011,
    exposureNote: 'Same cabin environment as private car, while cutting per-person vehicle trips.',
    costEstimateLabel: 'Shared fuel & parking (50–75% lower)',
    convenienceLabel: 'Moderate (requires schedule alignment)',
    sourceNote: 'Medium petrol vehicle emissions divided by carpool occupancy.',
  },
  bus: {
    id: 'bus',
    label: 'City Bus',
    kgCo2PerKm: 0.089,
    dividesByOccupancy: false,
    localNoxGramsPerPkm: 0.14,
    localPm25GramsPerPkm: 0.012,
    exposureNote: 'Moderate exposure; roadside bus stops can have elevated traffic fumes during peak hours.',
    costEstimateLabel: 'Low fare / transit pass',
    convenienceLabel: 'Moderate (fixed routes & stops)',
    sourceNote: 'Average urban diesel/CNG transit bus per passenger-km (~0.089 kg CO2e/pkm).',
  },
  metro: {
    id: 'metro',
    label: 'Metro / Electric Rail',
    kgCo2PerKm: 0.028,
    dividesByOccupancy: false,
    localNoxGramsPerPkm: 0.002,
    localPm25GramsPerPkm: 0.002,
    exposureNote: 'Avoids surface road traffic exhaust; underground stations may still accumulate brake dust.',
    costEstimateLabel: 'Low fare / monthly pass',
    convenienceLabel: 'High speed along fixed corridors',
    sourceNote: 'Electric urban rail per passenger-km (~0.028 kg CO2e/pkm, grid-dependent).',
  },
  electric_car: {
    id: 'electric_car',
    label: 'Electric Car (BEV)',
    kgCo2PerKm: 0.053,
    dividesByOccupancy: true,
    localNoxGramsPerPkm: 0.0,
    localPm25GramsPerPkm: 0.018,
    exposureNote: 'Zero tailpipe exhaust; non-exhaust brake/tire dust remains (~0.018 g/km).',
    costEstimateLabel: 'Low charging cost, higher purchase price',
    convenienceLabel: 'High flexibility (charging dependent)',
    sourceNote: 'Grid-average BEV lifecycle electricity (~0.053 kg CO2e/vehicle-km).',
  },
  ebike: {
    id: 'ebike',
    label: 'Electric Bicycle (E-Bike)',
    kgCo2PerKm: 0.008,
    dividesByOccupancy: false,
    localNoxGramsPerPkm: 0.0,
    localPm25GramsPerPkm: 0.001,
    exposureNote: 'Direct ambient exposure; avoid high-AQI days or heavy traffic corridors and use side-street bike lanes.',
    costEstimateLabel: 'Very low operating cost',
    convenienceLabel: 'High for 2–12 km urban trips',
    sourceNote: 'Battery charging ~0.008 kg CO2e/km, near-zero local emissions.',
  },
  cycling: {
    id: 'cycling',
    label: 'Bicycle',
    kgCo2PerKm: 0,
    dividesByOccupancy: false,
    localNoxGramsPerPkm: 0,
    localPm25GramsPerPkm: 0,
    exposureNote: 'Higher breathing rate increases personal pollutant inhalation when AQI > 100; best on low-AQI days & greenways.',
    costEstimateLabel: 'Minimal maintenance only',
    convenienceLabel: 'High for 1–8 km trips',
    sourceNote: 'Zero direct tailpipe or electricity emissions.',
  },
  walking: {
    id: 'walking',
    label: 'Walking',
    kgCo2PerKm: 0,
    dividesByOccupancy: false,
    localNoxGramsPerPkm: 0,
    localPm25GramsPerPkm: 0,
    exposureNote: 'Zero emissions; choose shaded/park sidewalks away from idling traffic when AQI is elevated.',
    costEstimateLabel: 'Free',
    convenienceLabel: 'Best for trips under 3 km',
    sourceNote: 'Zero direct emissions.',
  },
};

export const GRID_ELECTRICITY_FACTOR_KG_CO2_PER_KWH = 0.45;

export function getPerPassengerCo2Factor(
  mode: TransportModeId,
  occupancy: number
): number {
  const spec = TRANSPORT_FACTORS[mode];
  const safeOcc = Math.max(1, Math.min(7, occupancy || 1));
  return spec.dividesByOccupancy ? spec.kgCo2PerKm / safeOcc : spec.kgCo2PerKm;
}

export function calculateImpact(input: ImpactCalculationInput): ImpactCalculationResult {
  const baseFactor = getPerPassengerCo2Factor(
    input.baselineMode,
    input.baselineOccupancy
  );
  const altFactor = getPerPassengerCo2Factor(
    input.alternativeMode,
    input.alternativeOccupancy
  );

  const baseSpec = TRANSPORT_FACTORS[input.baselineMode];
  const altSpec = TRANSPORT_FACTORS[input.alternativeMode];

  const weeklyKm = Math.max(0, input.dailyDistanceKm) * Math.max(1, input.commuteDaysPerWeek);

  const baseWeeklyTransportCo2 = weeklyKm * baseFactor;
  const altWeeklyTransportCo2 = weeklyKm * altFactor;

  const electricitySavingsCo2 =
    Math.max(0, input.electricityKwhSavedPerWeek) *
    GRID_ELECTRICITY_FACTOR_KG_CO2_PER_KWH;

  const baselineWeeklyCo2Kg = round2(baseWeeklyTransportCo2);
  const alternativeWeeklyCo2Kg = round2(altWeeklyTransportCo2);
  const transportWeeklyCo2SavingsKg = round2(
    baseWeeklyTransportCo2 - altWeeklyTransportCo2
  );
  const electricityWeeklyCo2SavingsKg = round2(electricitySavingsCo2);
  const weeklyCo2SavingsKg = round2(
    transportWeeklyCo2SavingsKg + electricityWeeklyCo2SavingsKg
  );
  const monthlyCo2SavingsKg = round2(weeklyCo2SavingsKg * 4.33);
  const annualCo2SavingsKg = round2(weeklyCo2SavingsKg * 52);

  const baseOcc = baseSpec.dividesByOccupancy ? Math.max(1, input.baselineOccupancy) : 1;
  const altOcc = altSpec.dividesByOccupancy ? Math.max(1, input.alternativeOccupancy) : 1;

  const baseNoxPerPkm =
    baseSpec.dividesByOccupancy && input.baselineMode !== 'carpool'
      ? baseSpec.localNoxGramsPerPkm / baseOcc
      : baseSpec.localNoxGramsPerPkm;
  const altNoxPerPkm =
    altSpec.dividesByOccupancy && input.alternativeMode !== 'carpool'
      ? altSpec.localNoxGramsPerPkm / altOcc
      : altSpec.localNoxGramsPerPkm;

  const basePmPerPkm =
    baseSpec.dividesByOccupancy && input.baselineMode !== 'carpool'
      ? baseSpec.localPm25GramsPerPkm / baseOcc
      : baseSpec.localPm25GramsPerPkm;
  const altPmPerPkm =
    altSpec.dividesByOccupancy && input.alternativeMode !== 'carpool'
      ? altSpec.localPm25GramsPerPkm / altOcc
      : altSpec.localPm25GramsPerPkm;

  const weeklyNoxReductionGrams = round2(weeklyKm * (baseNoxPerPkm - altNoxPerPkm));
  const weeklyLocalPm25ReductionGrams = round2(weeklyKm * (basePmPerPkm - altPmPerPkm));
  const annualLocalPm25ReductionGrams = round2(weeklyLocalPm25ReductionGrams * 52);

  const households = Math.max(1, Math.min(100000, input.householdsInSimulation || 100));
  const annualCo2SavingsTonnes = round2((annualCo2SavingsKg * households) / 1000);
  const annualLocalPm25ReductionKg = round2(
    (annualLocalPm25ReductionGrams * households) / 1000
  );

  const pmNote =
    typeof input.ambientPm25 === 'number' && input.ambientPm25 > 35
      ? `Current ambient PM2.5 is elevated (${input.ambientPm25.toFixed(1)} µg/m³). If switching to open-air walking or cycling, check AQI first and wear a fitted respirator on smoggy corridors.`
      : altSpec.exposureNote;

  return {
    assumptions: {
      baselineFactorKgCo2PerKm: round3(baseFactor),
      alternativeFactorKgCo2PerKm: round3(altFactor),
      gridFactorKgCo2PerKwh: GRID_ELECTRICITY_FACTOR_KG_CO2_PER_KWH,
      methodologyNote:
        'Estimated emissions = Activity distance × Documented DEFRA/IEA mode factor (divided by occupancy for shared private vehicles) + Grid-average electricity factor (0.45 kg CO2e/kWh).',
    },
    individual: {
      baselineWeeklyCo2Kg,
      alternativeWeeklyCo2Kg,
      transportWeeklyCo2SavingsKg,
      electricityWeeklyCo2SavingsKg,
      weeklyCo2SavingsKg,
      monthlyCo2SavingsKg,
      annualCo2SavingsKg,
      weeklyNoxReductionGrams,
      weeklyLocalPm25ReductionGrams,
      annualLocalPm25ReductionGrams,
    },
    exposureContext: {
      relativeExposureNote: pmNote,
      distinctionNotice:
        'Important distinction: Reducing CO2-equivalent greenhouse gases slows long-term climate warming, whereas reducing local tailpipe NOx and road PM2.5 directly reduces neighborhood smog precursors. They do not scale 1:1.',
    },
    communitySimulation: {
      households,
      annualCo2SavingsTonnes,
      annualLocalPm25ReductionKg,
      simulationDisclaimer: `Projection only: assumes ${households} households maintain this exact weekly shift for 52 weeks with consistent vehicle occupancy and local grid mix. Not a verified measurement of neighborhood air quality change.`,
    },
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}
