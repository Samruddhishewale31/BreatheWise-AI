import type {
  AqiSeverityLevel,
  CpcbIndicativeResult,
  PollutantReading,
} from './types';

export interface AqiCategoryInfo {
  severity: AqiSeverityLevel;
  label: string;
  rangeLabel: string;
  symbolText: string;
  healthInterpretation: string;
  badgeBgClass: string;
  badgeTextClass: string;
  borderClass: string;
  accentHex: string;
}

export function getUsAqiCategory(aqi: number | null | undefined): AqiCategoryInfo {
  if (aqi === null || aqi === undefined || Number.isNaN(aqi)) {
    return {
      severity: 'unavailable',
      label: 'Unavailable',
      rangeLabel: 'No live value',
      symbolText: '?',
      healthInterpretation:
        'Air quality readings are currently unavailable for this location.',
      badgeBgClass: 'bg-slate-100 dark:bg-slate-800',
      badgeTextClass: 'text-slate-700 dark:text-slate-300',
      borderClass: 'border-slate-200 dark:border-slate-700',
      accentHex: '#64748B',
    };
  }

  if (aqi <= 50) {
    return {
      severity: 'good',
      label: 'Good',
      rangeLabel: '0–50 US AQI',
      symbolText: 'LOW RISK',
      healthInterpretation:
        'Air quality is satisfactory and poses little or no risk for most people.',
      badgeBgClass: 'bg-emerald-50 dark:bg-emerald-950/50',
      badgeTextClass: 'text-emerald-800 dark:text-emerald-300',
      borderClass: 'border-emerald-200 dark:border-emerald-800',
      accentHex: '#059669',
    };
  }
  if (aqi <= 100) {
    return {
      severity: 'moderate',
      label: 'Moderate',
      rangeLabel: '51–100 US AQI',
      symbolText: 'MODERATE',
      healthInterpretation:
        'Acceptable for most people, though unusually sensitive individuals may experience mild symptoms during prolonged exertion.',
      badgeBgClass: 'bg-amber-50 dark:bg-amber-950/40',
      badgeTextClass: 'text-amber-800 dark:text-amber-300',
      borderClass: 'border-amber-200 dark:border-amber-800',
      accentHex: '#D97706',
    };
  }
  if (aqi <= 150) {
    return {
      severity: 'sensitive',
      label: 'Unhealthy for Sensitive Groups',
      rangeLabel: '101–150 US AQI',
      symbolText: 'SENSITIVE CAUTION',
      healthInterpretation:
        'Children, older adults, and people with asthma or heart/lung conditions should reduce prolonged or heavy outdoor exertion.',
      badgeBgClass: 'bg-orange-50 dark:bg-orange-950/40',
      badgeTextClass: 'text-orange-800 dark:text-orange-300',
      borderClass: 'border-orange-200 dark:border-orange-800',
      accentHex: '#EA580C',
    };
  }
  if (aqi <= 200) {
    return {
      severity: 'unhealthy',
      label: 'Unhealthy',
      rangeLabel: '151–200 US AQI',
      symbolText: 'HIGH RISK',
      healthInterpretation:
        'Everyone may begin to experience health effects. Sensitive groups should avoid outdoor exertion; others should shorten outdoor workouts.',
      badgeBgClass: 'bg-red-50 dark:bg-red-950/40',
      badgeTextClass: 'text-red-800 dark:text-red-300',
      borderClass: 'border-red-200 dark:border-red-800',
      accentHex: '#DC2626',
    };
  }
  if (aqi <= 300) {
    return {
      severity: 'very_unhealthy',
      label: 'Very Unhealthy',
      rangeLabel: '201–300 US AQI',
      symbolText: 'VERY HIGH RISK',
      healthInterpretation:
        'Health alert: risk increases for everyone. Move exercise indoors, seal drafts, and run HEPA filtration if available.',
      badgeBgClass: 'bg-rose-100 dark:bg-rose-950/60',
      badgeTextClass: 'text-rose-900 dark:text-rose-200',
      borderClass: 'border-rose-300 dark:border-rose-800',
      accentHex: '#9F1239',
    };
  }
  return {
    severity: 'hazardous',
    label: 'Hazardous',
    rangeLabel: '301+ US AQI',
    symbolText: 'SEVERE ALERT',
    healthInterpretation:
      'Emergency conditions: everyone is likely to be affected. Avoid outdoor activity, keep windows closed, and wear a well-fitted N95/KN95 outdoors.',
    badgeBgClass: 'bg-fuchsia-100 dark:bg-fuchsia-950/60',
    badgeTextClass: 'text-fuchsia-950 dark:text-fuchsia-200',
    borderClass: 'border-fuchsia-300 dark:border-fuchsia-800',
    accentHex: '#701A75',
  };
}

interface Breakpoint {
  cLow: number;
  cHigh: number;
  iLow: number;
  iHigh: number;
}

// Indian CPCB National Air Quality Index (NAQI) official concentration breakpoints
// PM2.5 (ug/m3, 24h), PM10 (ug/m3, 24h), NO2 (ug/m3, 24h), SO2 (ug/m3, 24h), CO (mg/m3, 8h), O3 (ug/m3, 8h)
const CPCB_BREAKPOINTS: Record<string, Breakpoint[]> = {
  pm2_5: [
    { cLow: 0, cHigh: 30, iLow: 0, iHigh: 50 },
    { cLow: 30, cHigh: 60, iLow: 51, iHigh: 100 },
    { cLow: 60, cHigh: 90, iLow: 101, iHigh: 200 },
    { cLow: 90, cHigh: 120, iLow: 201, iHigh: 300 },
    { cLow: 120, cHigh: 250, iLow: 301, iHigh: 400 },
    { cLow: 250, cHigh: 500, iLow: 401, iHigh: 500 },
  ],
  pm10: [
    { cLow: 0, cHigh: 50, iLow: 0, iHigh: 50 },
    { cLow: 50, cHigh: 100, iLow: 51, iHigh: 100 },
    { cLow: 100, cHigh: 250, iLow: 101, iHigh: 200 },
    { cLow: 250, cHigh: 350, iLow: 201, iHigh: 300 },
    { cLow: 350, cHigh: 430, iLow: 301, iHigh: 400 },
    { cLow: 430, cHigh: 600, iLow: 401, iHigh: 500 },
  ],
  no2: [
    { cLow: 0, cHigh: 40, iLow: 0, iHigh: 50 },
    { cLow: 40, cHigh: 80, iLow: 51, iHigh: 100 },
    { cLow: 80, cHigh: 180, iLow: 101, iHigh: 200 },
    { cLow: 180, cHigh: 280, iLow: 201, iHigh: 300 },
    { cLow: 280, cHigh: 400, iLow: 301, iHigh: 400 },
    { cLow: 400, cHigh: 800, iLow: 401, iHigh: 500 },
  ],
  so2: [
    { cLow: 0, cHigh: 40, iLow: 0, iHigh: 50 },
    { cLow: 40, cHigh: 80, iLow: 51, iHigh: 100 },
    { cLow: 80, cHigh: 380, iLow: 101, iHigh: 200 },
    { cLow: 380, cHigh: 800, iLow: 201, iHigh: 300 },
    { cLow: 800, cHigh: 1600, iLow: 301, iHigh: 400 },
    { cLow: 1600, cHigh: 2400, iLow: 401, iHigh: 500 },
  ],
  co_mg: [
    { cLow: 0, cHigh: 1.0, iLow: 0, iHigh: 50 },
    { cLow: 1.0, cHigh: 2.0, iLow: 51, iHigh: 100 },
    { cLow: 2.0, cHigh: 10.0, iLow: 101, iHigh: 200 },
    { cLow: 10.0, cHigh: 17.0, iLow: 201, iHigh: 300 },
    { cLow: 17.0, cHigh: 34.0, iLow: 301, iHigh: 400 },
    { cLow: 34.0, cHigh: 50.0, iLow: 401, iHigh: 500 },
  ],
  o3: [
    { cLow: 0, cHigh: 50, iLow: 0, iHigh: 50 },
    { cLow: 50, cHigh: 100, iLow: 51, iHigh: 100 },
    { cLow: 100, cHigh: 168, iLow: 101, iHigh: 200 },
    { cLow: 168, cHigh: 208, iLow: 201, iHigh: 300 },
    { cLow: 208, cHigh: 748, iLow: 301, iHigh: 400 },
    { cLow: 748, cHigh: 1000, iLow: 401, iHigh: 500 },
  ],
};

export function computeSubIndex(value: number, breakpoints: Breakpoint[]): number {
  if (value <= 0) return 0;
  for (const bp of breakpoints) {
    if (value <= bp.cHigh) {
      const sub =
        ((bp.iHigh - bp.iLow) / (bp.cHigh - bp.cLow)) * (value - bp.cLow) +
        bp.iLow;
      return Math.round(sub);
    }
  }
  return 500;
}

export function getCpcbCategory(val: number | null): {
  category: string;
  severity: AqiSeverityLevel;
} {
  if (val === null) return { category: 'Unavailable', severity: 'unavailable' };
  if (val <= 50) return { category: 'Good', severity: 'good' };
  if (val <= 100) return { category: 'Satisfactory', severity: 'moderate' };
  if (val <= 200) return { category: 'Moderate', severity: 'sensitive' };
  if (val <= 300) return { category: 'Poor', severity: 'unhealthy' };
  if (val <= 400) return { category: 'Very Poor', severity: 'very_unhealthy' };
  return { category: 'Severe', severity: 'hazardous' };
}

/**
 * Calculates an indicative Indian CPCB National AQI from available hourly/current concentrations.
 * Official CPCB NAQI requires 24-hr averages for PM2.5/PM10/NO2/SO2 and 8-hr for CO/O3,
 * plus at least 3 pollutants with one being PM2.5 or PM10.
 * Therefore this always sets `isIndicative: true` and documents missing requirements transparently.
 */
export function calculateIndicativeCpcbAqi(inputs: {
  pm2_5?: number | null;
  pm10?: number | null;
  no2?: number | null;
  so2?: number | null;
  coUgM3?: number | null; // Open-Meteo returns CO in ug/m3
  o3?: number | null;
}): CpcbIndicativeResult {
  const availableSubIndices: Record<string, number> = {};
  const missingRequiredPollutants: string[] = [];

  if (typeof inputs.pm2_5 === 'number' && !Number.isNaN(inputs.pm2_5)) {
    availableSubIndices['PM2.5'] = computeSubIndex(inputs.pm2_5, CPCB_BREAKPOINTS.pm2_5);
  } else {
    missingRequiredPollutants.push('PM2.5');
  }

  if (typeof inputs.pm10 === 'number' && !Number.isNaN(inputs.pm10)) {
    availableSubIndices['PM10'] = computeSubIndex(inputs.pm10, CPCB_BREAKPOINTS.pm10);
  } else {
    missingRequiredPollutants.push('PM10');
  }

  if (typeof inputs.no2 === 'number' && !Number.isNaN(inputs.no2)) {
    availableSubIndices['NO2'] = computeSubIndex(inputs.no2, CPCB_BREAKPOINTS.no2);
  } else {
    missingRequiredPollutants.push('NO2');
  }

  if (typeof inputs.so2 === 'number' && !Number.isNaN(inputs.so2)) {
    availableSubIndices['SO2'] = computeSubIndex(inputs.so2, CPCB_BREAKPOINTS.so2);
  } else {
    missingRequiredPollutants.push('SO2');
  }

  if (typeof inputs.coUgM3 === 'number' && !Number.isNaN(inputs.coUgM3)) {
    // Convert ug/m3 to mg/m3 for CPCB CO breakpoints
    availableSubIndices['CO'] = computeSubIndex(inputs.coUgM3 / 1000, CPCB_BREAKPOINTS.co_mg);
  } else {
    missingRequiredPollutants.push('CO');
  }

  if (typeof inputs.o3 === 'number' && !Number.isNaN(inputs.o3)) {
    availableSubIndices['O3'] = computeSubIndex(inputs.o3, CPCB_BREAKPOINTS.o3);
  } else {
    missingRequiredPollutants.push('O3');
  }

  const entries = Object.entries(availableSubIndices);
  const hasParticulate = 'PM2.5' in availableSubIndices || 'PM10' in availableSubIndices;

  if (entries.length === 0 || !hasParticulate) {
    return {
      value: null,
      category: 'Unavailable',
      severity: 'unavailable',
      dominantPollutant: null,
      isIndicative: true,
      availableSubIndices,
      missingRequiredPollutants,
      note: 'Indicative CPCB AQI cannot be estimated without PM2.5 or PM10 readings.',
    };
  }

  let maxVal = -1;
  let dominant: string | null = null;
  for (const [name, sub] of entries) {
    if (sub > maxVal) {
      maxVal = sub;
      dominant = name;
    }
  }

  const { category, severity } = getCpcbCategory(maxVal);

  return {
    value: maxVal,
    category,
    severity,
    dominantPollutant: dominant,
    isIndicative: true,
    availableSubIndices,
    missingRequiredPollutants,
    note:
      entries.length < 3
        ? 'Indicative estimate from fewer than 3 pollutants using instantaneous model concentrations (official CPCB NAQI uses 8h/24h averages).'
        : 'Indicative CPCB NAQI calculated from instantaneous concentrations using official CPCB breakpoints (official CPCB reporting uses 8h/24h rolling averages).',
  };
}

export function buildPollutantReadings(raw: {
  pm2_5?: number | null;
  pm10?: number | null;
  co?: number | null;
  no2?: number | null;
  o3?: number | null;
  so2?: number | null;
}): PollutantReading[] {
  return [
    {
      key: 'pm2_5',
      label: 'Fine Particulate Matter',
      formula: 'PM2.5',
      value: raw.pm2_5 ?? null,
      unit: 'µg/m³',
      whoGuideline: 'WHO 24h guideline: 15 µg/m³',
      simpleExplanation:
        'Microscopic airborne particles smaller than 2.5 microns from vehicle exhaust, biomass burning, industrial smoke, and winter smog.',
      healthNote:
        'Small enough to penetrate deep into the lungs and bloodstream, irritating airways during exertion.',
      isModelEstimate: true,
    },
    {
      key: 'pm10',
      label: 'Coarse Particulate Matter',
      formula: 'PM10',
      value: raw.pm10 ?? null,
      unit: 'µg/m³',
      whoGuideline: 'WHO 24h guideline: 45 µg/m³',
      simpleExplanation:
        'Inhalable dust, road particles, construction debris, and pollen smaller than 10 microns.',
      healthNote:
        'Can irritate the eyes, nose, throat, and upper respiratory tract.',
      isModelEstimate: true,
    },
    {
      key: 'no2',
      label: 'Nitrogen Dioxide',
      formula: 'NO₂',
      value: raw.no2 ?? null,
      unit: 'µg/m³',
      whoGuideline: 'WHO 24h guideline: 25 µg/m³',
      simpleExplanation:
        'Traffic-linked gas produced by fuel combustion in cars, trucks, buses, and gas stoves.',
      healthNote:
        'Can inflame airway linings and increase sensitivity to allergens and respiratory infections.',
      isModelEstimate: true,
    },
    {
      key: 'o3',
      label: 'Ground-Level Ozone',
      formula: 'O₃',
      value: raw.o3 ?? null,
      unit: 'µg/m³',
      whoGuideline: 'WHO 8h guideline: 100 µg/m³',
      simpleExplanation:
        'Secondary gas formed when sunlight reacts with vehicle and industrial emissions, often peaking in the afternoon.',
      healthNote:
        'Triggers chest tightness, coughing, and reduced lung function during outdoor workouts.',
      isModelEstimate: true,
    },
    {
      key: 'co',
      label: 'Carbon Monoxide',
      formula: 'CO',
      value: raw.co ?? null,
      unit: 'µg/m³',
      whoGuideline: 'WHO 24h guideline: 4,000 µg/m³',
      simpleExplanation:
        'Colorless, odorless gas from incomplete combustion in traffic congestion, generators, and unvented heaters.',
      healthNote:
        'Reduces oxygen delivery in the bloodstream at elevated concentrations, especially in enclosed spaces.',
      isModelEstimate: true,
    },
    {
      key: 'so2',
      label: 'Sulphur Dioxide',
      formula: 'SO₂',
      value: raw.so2 ?? null,
      unit: 'µg/m³',
      whoGuideline: 'WHO 24h guideline: 40 µg/m³',
      simpleExplanation:
        'Sharp-smelling gas released from coal/oil power generation, shipping fuel, and heavy industrial boilers.',
      healthNote:
        'Can rapidly narrow airways in people with asthma even over short outdoor exposures.',
      isModelEstimate: true,
    },
  ];
}

export interface ActivityGuidanceItem {
  area: string;
  statusLabel: string;
  recommendation: string;
  severity: AqiSeverityLevel;
}

export function getActivityGuidance(usAqi: number | null): ActivityGuidanceItem[] {
  const cat = getUsAqiCategory(usAqi);
  const val = usAqi ?? -1;

  if (val < 0) {
    return [
      {
        area: 'Outdoor Exercise',
        statusLabel: 'Check local conditions',
        recommendation: 'Live AQI is currently unavailable; verify visual haze and local advisories before vigorous workouts.',
        severity: 'unavailable',
      },
      {
        area: 'Children Outdoors',
        statusLabel: 'Observe air clarity',
        recommendation: 'Monitor local visibility and watch for coughing or eye irritation during play.',
        severity: 'unavailable',
      },
      {
        area: 'Ventilation',
        statusLabel: 'Moderate caution',
        recommendation: 'Ventilate briefly away from busy road traffic peaks.',
        severity: 'unavailable',
      },
    ];
  }

  if (val <= 50) {
    return [
      {
        area: 'Outdoor Exercise',
        statusLabel: 'Recommended',
        recommendation: 'Great conditions for running, cycling, and brisk outdoor training.',
        severity: cat.severity,
      },
      {
        area: 'Walking & Errands',
        statusLabel: 'Ideal',
        recommendation: 'Replace short car trips with walking or cycling today.',
        severity: cat.severity,
      },
      {
        area: 'Commuting',
        statusLabel: 'Active travel friendly',
        recommendation: 'Open-air cycling, walking to transit, or standard commuting is comfortable.',
        severity: cat.severity,
      },
      {
        area: 'Children Outdoors',
        statusLabel: 'Safe for play',
        recommendation: 'Normal outdoor recess, sports, and playground time are appropriate.',
        severity: cat.severity,
      },
      {
        area: 'Ventilation',
        statusLabel: 'Open windows',
        recommendation: 'Cross-ventilate bedrooms and living areas to flush out indoor CO₂ and cooking odors.',
        severity: cat.severity,
      },
      {
        area: 'Indoor Activities',
        statusLabel: 'No restrictions',
        recommendation: 'Standard cleaning and indoor routines without extra filtration demands.',
        severity: cat.severity,
      },
    ];
  }

  if (val <= 100) {
    return [
      {
        area: 'Outdoor Exercise',
        statusLabel: 'Generally acceptable',
        recommendation: 'Most people can exercise outdoors; sensitive individuals should lower intensity or avoid roadside routes.',
        severity: cat.severity,
      },
      {
        area: 'Walking & Errands',
        statusLabel: 'Low-traffic routes',
        recommendation: 'Prefer parks or quiet side streets away from heavy vehicle queues.',
        severity: cat.severity,
      },
      {
        area: 'Commuting',
        statusLabel: 'Prefer transit/carpool',
        recommendation: 'Use metro/bus or keep car ventilation on recirculate in stop-and-go traffic.',
        severity: cat.severity,
      },
      {
        area: 'Children Outdoors',
        statusLabel: 'Normal with breaks',
        recommendation: 'Outdoor play is fine; provide water breaks and watch children with asthma.',
        severity: cat.severity,
      },
      {
        area: 'Ventilation',
        statusLabel: 'Timed ventilation',
        recommendation: 'Open windows during cleaner afternoon or mid-day hours rather than rush hour.',
        severity: cat.severity,
      },
      {
        area: 'Indoor Activities',
        statusLabel: 'Low-dust habits',
        recommendation: 'Use kitchen exhaust while cooking and damp-dust floors.',
        severity: cat.severity,
      },
    ];
  }

  if (val <= 150) {
    return [
      {
        area: 'Outdoor Exercise',
        statusLabel: 'Reduce intensity',
        recommendation: 'Shorten outdoor runs and switch intense workouts indoors, especially for sensitive groups.',
        severity: cat.severity,
      },
      {
        area: 'Walking & Errands',
        statusLabel: 'Keep brief',
        recommendation: 'Combine errands into one trip and avoid peak traffic corridors.',
        severity: cat.severity,
      },
      {
        area: 'Commuting',
        statusLabel: 'Enclosed transit',
        recommendation: 'Use enclosed public transit or car cabin recirculation; consider an N95/KN95 if walking near busy roads.',
        severity: cat.severity,
      },
      {
        area: 'Children Outdoors',
        statusLabel: 'Limit strenuous play',
        recommendation: 'Keep vigorous sports shorter and shift high-exertion activities indoors for kids with asthma.',
        severity: cat.severity,
      },
      {
        area: 'Ventilation',
        statusLabel: 'Limit window opening',
        recommendation: 'Keep windows closed during smog/traffic peaks; ventilate briefly only if outdoor AQI dips.',
        severity: cat.severity,
      },
      {
        area: 'Indoor Activities',
        statusLabel: 'Run HEPA if available',
        recommendation: 'Operate an appropriately sized HEPA purifier and avoid candles, incense, or frying without exhaust.',
        severity: cat.severity,
      },
    ];
  }

  if (val <= 200) {
    return [
      {
        area: 'Outdoor Exercise',
        statusLabel: 'Shift indoors or shorten',
        recommendation:
          'Sensitive groups should avoid outdoor workouts; healthy adults should cut duration and intensity significantly.',
        severity: cat.severity,
      },
      {
        area: 'Walking & Errands',
        statusLabel: 'Limit time outdoors',
        recommendation:
          'Keep walks brief, avoid congested roads, and consider a well-fitted N95/KN95 respirator.',
        severity: cat.severity,
      },
      {
        area: 'Commuting',
        statusLabel: 'Enclosed transit',
        recommendation:
          'Prefer enclosed metro/bus or set vehicle climate control to recirculate air in traffic.',
        severity: cat.severity,
      },
      {
        area: 'Children Outdoors',
        statusLabel: 'Avoid heavy play',
        recommendation:
          'Move PE, recess games, and sports practices indoors, especially for kids with asthma.',
        severity: cat.severity,
      },
      {
        area: 'Ventilation',
        statusLabel: 'Keep windows closed',
        recommendation:
          'Keep windows shut during peak haze hours and rely on damp dusting indoors.',
        severity: cat.severity,
      },
      {
        area: 'Indoor Activities',
        statusLabel: 'Use filtration if available',
        recommendation:
          'Run a HEPA purifier in occupied living/sleeping spaces and avoid frying without an exhaust fan.',
        severity: cat.severity,
      },
    ];
  }

  return [
    {
      area: 'Outdoor Exercise',
      statusLabel: 'Avoid outdoors',
      recommendation:
        'Cancel outdoor jogging, cycling, and sports. Perform gentle mobility or workouts strictly indoors.',
      severity: cat.severity,
    },
    {
      area: 'Walking & Errands',
      statusLabel: 'Essential trips only',
      recommendation:
        'Postpone non-essential outdoor travel; wear a well-fitted N95/KN95 respirator whenever stepping outside.',
      severity: cat.severity,
    },
    {
      area: 'Commuting',
      statusLabel: 'Minimize exposure',
      recommendation:
        'Work or study remotely if permitted; otherwise use enclosed transit, keep car cabin air on recirculate, and avoid waiting near exhaust.',
      severity: cat.severity,
    },
    {
      area: 'Children Outdoors',
      statusLabel: 'Keep strictly indoors',
      recommendation:
        'Keep children indoors away from smog and watch closely for coughing, wheezing, or unusual fatigue.',
      severity: cat.severity,
    },
    {
      area: 'Ventilation',
      statusLabel: 'Seal drafts & shut windows',
      recommendation:
        'Keep all exterior windows and balcony doors closed; use damp mopping instead of dry sweeping.',
      severity: cat.severity,
    },
    {
      area: 'Indoor Activities',
      statusLabel: 'Continuous filtration',
      recommendation:
        'Run HEPA air purifiers continuously in bedrooms/main rooms, avoid candles/incense, and run kitchen exhaust.',
      severity: cat.severity,
    },
  ];
}
