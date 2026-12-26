import type { StreetStudy } from '../streetStudies'

// Hills Road by the mouth of Rathmore Road. This service crossing leads
// towards the west lodges. The houses here all face the main road on
// the east. No changes to the crossing or the Hills Road cycleways.
// City appraisal 2012, gault, slate and taller fronts north of Rathmore.
// https://www.greatercambridgeplanning.org/media/3q2l5vvm/suburbs-and-approaches-hills-road.pdf
// EA regional survey, 16 December 2026 OSM. Match the party wall where
// the northern half of the last pair has no roof fit. Colours, sashes,
// bays, garden openings and rear roof shapes are estimates. No. 175 on
// the corner has its own model in places/hillsRoadCorners.
// Extend paths to the nearer of the modelled pavement and cycle strip.
// Crossings vary with the estimated verge width south of the junction.
const road = 'w566807933'
const red = 'brick:#984f3c'
export default {
  homes: [
    {
      type: 'battlementVilla',
      road,
      footway: 8.48,
      crossing: 6.13,
      edge: 7,
      eaves: 8.5,
      ridge: 10.5,
      depth: 9.51,
      rear: [6.02, 8.11, 'gable'],
      floors: 3,
      stack: 'both',
      stackIn: 0.82,
      bay: { at: 0.782, twin: true, wide: 3.41, top: 'parapet', out: 0.84, lights: 2 },
      heads: [2.56, 5.25],
      tall: [1.67, 1.54],
      bandAt: [2.94, 5.81],
      upperWindows: [
        [0.212, 2.02, 2],
        [0.5, 1.08, 1],
        [0.788, 2.02, 2],
      ],
      porch: 'round',
      doorStyle: 'fan',
      sideLight: true,
      glazing: 'sash',
      drive: 'front',
      paving: 'gravel',
      garden: 'rail',
      piers: 'cap',
      homes: [['w172139884', 'C', { paint: '#313c47' }]],
    },
    {
      type: 'gabledVilla',
      road,
      footway: 8.48,
      crossing: 6.13,
      edge: 5,
      eaves: 6.5,
      ridge: 10.1,
      depth: 10.65,
      rear: [
        [6.91, [5.61, 7.51, 'shed']],
        [4.11, 2.79],
      ],
      heads: [2.76, 5.69],
      tall: [1.79, 1.74],
      doorStyle: 'stained',
      gables: [
        {
          at: 0.689,
          wide: 3.53,
          out: 0.37,
          wall: 'render:#e5dcc5',
          timber: '#443528',
          window: [1.33, 2, 1.09],
        },
      ],
      bay: { at: 0.689, wide: 2.89, lights: 2, top: 'hip', pier: 0.15 },
      band: red,
      stack: 'door',
      stackBand: red,
      dentil: red,
      glazing: 'sash',
      upperWindows: [[0.157, 1.02, 1]],
      garden: 'privet',
      drive: 'none',
      piers: 'cap',
      paving: 'tiles',
      homes: [
        ['w172139889', 'R', { paint: '#375144' }],
        ['w174446930', 'L', { paint: '#633536', garden: 'wall' }],
      ],
    },
    // Pair of freestanding houses south of Rathmore. Keep the lower hip
    // by the side road, then a taller gault frontage with a low stone bay.
    {
      type: 'tiledSemi',
      road,
      footway: 8.38,
      crossing: 6.27,
      edge: 5,
      eaves: 5.6,
      ridge: 7.4,
      depth: 9.68,
      rear: [4.53, 5.32, 'lean'],
      roof: 'hip',
      bay: { at: 0.746, wide: 3.17, out: 0.73, lights: 3 },
      door: 1.88,
      upperWindows: [
        [0.19, 1.28, 2],
        [0.42, 1.09, 1],
      ],
      lower: [[0.427, 1.13, 1]],
      garden: 'privet',
      drive: 'front',
      paving: 'block',
      homes: [['w172152126', 'L', { paint: '#3c5047' }]],
    },
    {
      type: 'battlementVilla',
      road,
      footway: 8.38,
      crossing: 6.15,
      edge: 3,
      eaves: 6.7,
      ridge: 8.8,
      depth: 10.1,
      roof: 'hip',
      stack: 'both',
      stackWall: 'gault:#b19672',
      bay: { at: 0.746, twin: true, wide: 3.24, lights: 2, top: 'hip', out: 0.79 },
      tall: [1.81, 1.71],
      heads: [2.82, 5.92],
      upperWindows: [
        [0.25, 1.81, 2],
        [0.5, 0.98, 1],
        [0.75, 1.81, 2],
      ],
      garden: 'wall',
      drive: 'front',
      paving: 'gravel',
      piers: 'cap',
      homes: [['w172152132', 'C', { paint: '#414446' }]],
    },
  ],
} satisfies StreetStudy
