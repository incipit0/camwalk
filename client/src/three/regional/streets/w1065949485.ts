import type { WallPlan } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Oxford Road at the Windsor Road junction. The study belongs with the
// short junction link, all these doors face Oxford Road (w4076081).
// Council appraisal, pp. 27–28 (2012 with 2013 addendum), gault, limestone
// bays, slate and low garden walls:
// https://www.greatercambridgeplanning.org/media/4eqbltno/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
// January 2003 report for the three infill houses opposite the bungalow,
// and September 2006 confirmation that the three were built:
// https://democracy.cambridge.gov.uk/Data/Planning/20030122/Agenda/C021071FP%20Land%20to%20rear%20of%2045-47%20Windsor.pdf
// https://democracy.cambridge.gov.uk/Data/West%20Central%20Area%20Committee/20060928/Agenda/Item%208.1%20-%2045%20Windsor%20Road%20%28Castle%29.pdf
// Ground plans and common roof ranges from OSM and EA at 60b48e4c.
// Individual paint, rear roof steps, window sizes and paths estimated.
const oxford = 'w4076081'
const pale = 'gault:#c9b48d'
const returnWindows: WallPlan = {
  lower: [
    [0.32, 1.15, 2],
    [0.72, 1.05, 2],
  ],
  upper: [
    [0.33, 0.82, 1],
    [0.73, 0.78, 1],
  ],
}

export default {
  tarmac: true,
  footway: 2.1,
  homes: [
    // North-west. One centred light above each bay. A slightly darker brick
    // panel stands for the blind light above the door in the submitted design.
    {
      type: 'gardenHip',
      road: oxford,
      edge: 0,
      depth: 10.1,
      eaves: 6.1,
      ridge: 7.9,
      roof: 'gable',
      rear: [2.6, 3.35, 'lean'],
      cover: 'slate:#5d6165',
      wall: pale,
      stack: 'none',
      garden: 'wall',
      gardenWall: pale,
      drive: 'none',
      paving: 'flags',
      bay: { at: 0.66, wide: 2.3, out: 0.72 },
      upperWindows: [[0.66, 1.25, 2]],
      patches: [[0.19, 0.85, 3.68, 5.03, 'gault:#bda47e']],
      flatBacks: true,
      homes: [
        ['w1354963648', 'L', { paint: '#325552', walls: { left: returnWindows } }],
        ['w161649926', 'R', { paint: '#453936', garden: 'privet' }],
        ['w1354963630', 'L', { paint: '#314554', walls: { right: returnWindows } }],
      ],
    },
    // The single-storey exception stands well forward of the terrace.
    {
      type: 'lowBungalow',
      road: oxford,
      edge: 2,
      depth: 10.9,
      eaves: 3.25,
      ridge: 4.7,
      wall: 'gault:#b6a182',
      cover: 'concrete:#5b514c',
      roof: 'hip',
      porch: 'hood',
      garden: 'beds',
      drive: 'none',
      paving: 'flags',
      glazing: 'top',
      lower: [
        [0.1, 2.4, 3],
        [0.3, 2.25, 3],
        [0.64, 1.5, 2],
        [0.79, 1.35, 2],
        [0.92, 1.25, 2],
      ],
      homes: [['w161650022', 'C', { paint: '#374149', plot: 1.35, garden: 'open' }]],
    },
    // South-east. The changes of width and of the side occupied by
    // the two-storey back rooms follow the individual OSM plans.
    {
      type: 'stoneBayRow',
      road: oxford,
      edge: 4,
      depth: 7.95,
      eaves: 6.05,
      ridge: 8.15,
      wall: 'gault:#b8a57e',
      garden: 'wall',
      gardenWall: 'gault:#ac966e',
      paving: 'tiles',
      outrigger: false,
      rear: [5.1, 6.3, 'shed'],
      scraper: true,
      homes: [
        [
          'w1419723499',
          'L',
          {
            edge: 2,
            paint: '#344d45',
            garden: 'privet',
            rear: [
              [2.85, [5, 6.1, 'shed']],
              [2.1, [2.45, 3.1, 'lean']],
            ],
          },
        ],
        ['w1419723498', 'R', { paint: '#723330' }],
        ['w1419723497', 'L', { paint: '#314453', loft: ['light'] }],
        ['w161650110', 'R', { paint: '#373836', garden: 'hedge', paving: 'flags' }],
        ['w1419723496', 'L', { paint: '#496569', coat: 'painted:#e0dacd' }],
      ],
    },
    {
      type: 'bandedRow',
      road: oxford,
      edge: 2,
      depth: 8,
      eaves: 6.05,
      ridge: 8.15,
      garden: 'wall',
      paving: 'flags',
      outrigger: false,
      rear: [
        [2.6, [4.95, 6, 'shed']],
        [2.1, 2.7],
      ],
      homes: [
        ['w1419723495', 'R', { paint: '#67302b', upperWindows: [[0.63, 1.02, 1]] }],
        ['w161650195', 'L', { paint: '#273e44', garden: 'privet', loft: ['lights'] }],
      ],
    },
  ],
} satisfies StreetStudy
