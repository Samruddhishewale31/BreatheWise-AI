import type { ChallengeItem } from './types';

export const COMMUNITY_CHALLENGES: ChallengeItem[] = [
  {
    id: 'cleaner-commute-7d',
    title: '7-Day Cleaner Commute Challenge',
    category: 'Transport',
    description:
      'Replace solo fossil-fuel car or scooter trips with public transit, carpooling, walking, or cycling for one full week.',
    durationDays: 7,
    difficulty: 'Moderate',
    estimatedWeeklyCo2Kg: 14.2,
    impactNote:
      'Based on substituting 5 days of a 10 km round-trip solo petrol commute with metro/bus.',
    checklist: [
      'Map out a public transit, bike, or shaded walking route for your daily trip.',
      'Complete 2 commute days without driving solo.',
      'Check morning AQI before any outdoor cycling or walking commute.',
      'Complete 4 commute days using low-emission travel.',
      'Log your estimated weekly fuel & CO2e reduction in the calculator.',
    ],
  },
  {
    id: 'carpool-week',
    title: 'Carpool Week',
    category: 'Transport',
    description:
      'Coordinate shared rides with neighbors, classmates, or coworkers heading along the same corridor.',
    durationDays: 7,
    difficulty: 'Easy',
    estimatedWeeklyCo2Kg: 9.8,
    impactNote:
      'Sharing a 12 km daily commute across 3 riders cuts per-person tailpipe and CO2e footprint by ~67%.',
    checklist: [
      'Identify 1–2 neighbors or colleagues with a matching morning schedule.',
      'Agree on a fixed pickup point to avoid extra idling detours.',
      'Complete 3 shared rides during the work or college week.',
      'Keep cabin air set to recirculate in congested intersections.',
    ],
  },
  {
    id: 'energy-saving-week',
    title: 'Energy-Saving Week',
    category: 'Energy',
    description:
      'Lower household peak electricity demand from fossil-powered grids through thermostat discipline and standby elimination.',
    durationDays: 7,
    difficulty: 'Easy',
    estimatedWeeklyCo2Kg: 6.3,
    impactNote:
      'Saving ~14 kWh/week at a 0.45 kg CO2e/kWh grid average reduces indirect power-plant emissions.',
    checklist: [
      'Turn off standby power strips for entertainment and desktop setups overnight.',
      'Shift laundry and dishwashing cycles off evening peak demand hours.',
      'Adjust HVAC/water-heater setpoints by 1–2°C for efficiency.',
      'Switch remaining high-use halogen/CFL bulbs to high-efficiency LEDs.',
    ],
  },
  {
    id: 'cleaner-cooking-challenge',
    title: 'Cleaner Cooking Challenge',
    category: 'Indoor Air',
    description:
      'Minimize indoor NO₂ and ultrafine cooking aerosols by pairing exhaust ventilation with lower-smoke cooking habits.',
    durationDays: 7,
    difficulty: 'Easy',
    estimatedWeeklyCo2Kg: 2.1,
    impactNote:
      'Primarily reduces personal indoor PM2.5 and NO₂ peak exposure rather than outdoor CO2.',
    checklist: [
      'Switch on the range hood or exhaust fan 5 minutes before lighting the stove.',
      'Use back burners (under the hood capture zone) for high-heat cooking.',
      'Cover pots with lids to shorten boiling time and cut steam/fuel use.',
      'Keep bedroom doors closed while frying or roasting.',
    ],
  },
  {
    id: 'dust-free-home-challenge',
    title: 'Dust-Free Home Challenge',
    category: 'Indoor Air',
    description:
      'Prevent settled winter smog particles and allergens from resuspending indoors with wet cleaning routines.',
    durationDays: 7,
    difficulty: 'Easy',
    estimatedWeeklyCo2Kg: 0.5,
    impactNote:
      'Reduces indoor coarse dust (PM10) and settled fine particle inhalation exposure.',
    checklist: [
      'Switch from dry broom sweeping to damp mopping on hard floors.',
      'Wipe window sills and electronics with a damp microfiber cloth twice this week.',
      'Establish a shoes-off entryway mat to block tracked-in street dust.',
      'Inspect or vacuum HEPA purifier pre-filters and AC intake screens.',
    ],
  },
  {
    id: 'sustainable-shopping-challenge',
    title: 'Sustainable Shopping Challenge',
    category: 'Lifestyle',
    description:
      'Consolidate delivery trips, carry reusable totes, and avoid single-use packaging and waste burning pressure.',
    durationDays: 14,
    difficulty: 'Moderate',
    estimatedWeeklyCo2Kg: 4.4,
    impactNote:
      'Combines fewer courier/errand trips with waste-reduction habits.',
    checklist: [
      'Bundle all weekly errands into one single transit or walking loop.',
      'Choose consolidated shipping instead of split express deliveries.',
      'Use reusable bags, bottles, and food containers all week.',
      'Separate dry recyclables and organic kitchen waste cleanly.',
    ],
  },
  {
    id: 'community-green-initiative',
    title: 'Community Green Initiative',
    category: 'Community',
    description:
      'Organize practical apartment society or campus actions: anti-idling zones, leaf composting instead of burning, and shared AQI updates.',
    durationDays: 14,
    difficulty: 'Committed',
    estimatedWeeklyCo2Kg: 18.5,
    impactNote:
      'Illustrative estimate if 5 neighboring households adopt no-idling & green-waste composting.',
    checklist: [
      'Share an anti-idling reminder for school/apartment pickup gates.',
      'Confirm garden trimmings and dry leaves are composted—never burned.',
      'Post daily morning AQI guidance on the apartment or student notice board.',
      'Start a local carpool or walking-school-bus group with 3 neighbors.',
    ],
  },
];
