import { cream, doors, red, white, yellow } from '../canterburyParts'
import type { StreetStudy } from '../streetStudies'

// The north-east side of Huntingdon Road, from Westfield Road to Richmond
// Road. The axial views are along the main road, even where the nearest edge
// is hard against the side street. These sit behind separately mapped paths.
// The council's Huntingdon Road survey, pp. 15–16, identifies the hipped pair
// with tall bays, the five gabled fronts and the smaller end cottage.
// https://files.cambridge.gov.uk/public/ldf/coredocs/RD-NE/RD-NE-180/HUNTINGDON%20SAS.pdf
// Also in the April 2009 committee report, pp. 16–17:
// https://democracy.cambridge.gov.uk/Data/West%20Central%20Area%20Committee/20090430/Agenda/Item%208%20-%20PRO-ACTIVE%20CONSERVATION_1.pdf
// OSM outlines, EA composite ranges where available. Nos. 100 and 106–116
// have no height fit, so allow a storey less than the tall pair. Gable
// timbers, sash divisions, individual colours and garden details are estimates.

const east = 'w128541167'
// Carry the paving 35 cm beyond the skirt to the separate Huntingdon Road
// footways. The pair and the corner cottage need more at the bends.
const footpath = 5.78
export default {
  homes: [
    // The line of shorter fronts between Priory Street and Westfield Road.
    {
      type: 'stoneBayRow',
      road: east,
      edge: 7,
      wall: 'gault:#b3a17e',
      paving: 'tiles',
      gardenWall: yellow,
      panes: [2, 1],
      outrigger: false,
      bay: { wide: 2.25, lights: 2, roundels: true },
      rear: [
        [3.05, [4.8, 5.85, 'gable']],
        [4, [2.45, 3.1, 'lean']],
      ],
      homes: [
        [
          'w158288690',
          'RLRLRL',
          {
            depth: 8.6,
            eaves: 5.7,
            ridge: 8.5,
            each: {
              0: { garden: 'privet', paint: doors[1], crossing: footpath },
              1: { coat: white, paint: doors[0], crossing: footpath },
              2: { garden: 'rail', paint: doors[3], loft: ['box'], crossing: footpath },
              3: {
                paint: doors[2],
                loft: ['light'],
                garden: 'open',
                door: 1.42,
                bay: { out: 0.51, wide: 2.1 },
              },
              4: { coat: cream, paint: doors[5] },
              5: { garden: 'beds', paint: doors[1] },
            },
          },
        ],
        [
          'w158287644',
          'LR',
          {
            depth: 9.35,
            eaves: 6.8,
            ridge: 8.8,
            heads: [2.75, 5.85],
            raise: 0.32,
            cellar: [[0.68, 0.91]],
            upperWindows: [
              [0.17, 0.95, 1],
              [0.66, 1.57, 2],
            ],
            bay: { wide: 2.75, at: 0.66 },
            band: red,
            bandAt: [3.1],
            each: {
              0: { garden: 'privet', paint: doors[0] },
              1: { garden: 'rail', paint: doors[3] },
            },
          },
        ],
      ],
    },

    // Cottage standing back at the east side of Halifax Road. The narrower
    // street elevation and the hedged plot belong on Huntingdon Road.
    {
      type: 'lintelRow',
      crossing: footpath,
      road: east,
      edge: 5,
      depth: 8.2,
      eaves: 5.65,
      ridge: 7.9,
      rear: [4.8, 5.65, 'gable'],
      wall: 'gault:#bba983',
      stack: 'both',
      panes: [2, 1],
      lower: [
        [0.22, 1.22, 1],
        [0.78, 1.22, 1],
      ],
      upperWindows: [
        [0.22, 1.1, 1],
        [0.5, 0.91, 1],
        [0.78, 1.1, 1],
      ],
      garden: 'privet',
      gardenWall: yellow,
      drive: 'side',
      paving: 'gravel',
      homes: [['w158286345', 'C', { paint: doors[3] }]],
    },

    // 102 and 104 share one hip. The partly exposed basement is represented
    // by the raised door, steps and low lights rather than a sunken yard.
    {
      type: 'tallTownRow',
      crossing: footpath,
      road: east,
      edge: 3,
      eaves: 11.65,
      ridge: 14.2,
      wall: 'gault:#ab9d83',
      roof: 'hip',
      stack: 'far',
      stackIn: 3.5,
      stackHead: 'corbel',
      bay: {
        shape: 'canted',
        top: 'flat',
        storeys: 2,
        wide: 3.16,
        out: 1.12,
        at: 0.65,
        lights: 2,
        paint: '#d7cdb9',
        base: 'render:#e9decc',
        apron: 'render:#dfd5c0',
      },
      raise: 0.78,
      cellar: [[0.69, 1.4]],
      heads: [3.55, 7.2],
      tall: [2.1, 1.9],
      lower: [],
      upperWindows: [
        [0.18, 1.15, 1],
        [0.69, 1.47, 2],
      ],
      porch: 'round',
      keystone: true,
      door: 1.55,
      band: 'render:#d9d1bf',
      bandAt: [4.2, 8.1],
      garden: 'privet',
      drive: 'side',
      paving: 'gravel',
      gardenWall: 'gault:#ae9d7e',
      piers: 'cap',
      outrigger: false,
      homes: [
        [
          'w158280924',
          'RL',
          {
            each: {
              0: { paint: doors[1] },
              1: { paint: doors[0], frame: '#e2dfd4', crossing: 5.7 },
            },
          },
        ],
      ],
    },
    // The five gables are above double-height bays. The slotted rear outline
    // already locates the narrow wings, so no additional yard extensions.
    {
      type: 'gabledVilla',
      crossing: footpath,
      road: east,
      edge: 11,
      eaves: 6.85,
      ridge: 10.45,
      depth: 12.5,
      wall: 'gault:#b7a480',
      bay: { wide: 2.98, at: 0.68, lights: 2 },
      door: 1.12,
      gables: [{ wide: 3.65, wall: 'render:#e0d8c7', timber: '#514033', window: [1.2, 2] }],
      piers: 'cap',
      garden: 'privet',
      drive: 'front',
      paving: 'gravel',
      rear: [5.3, 6.35, 'gable'],
      homes: [
        [
          'w158285898',
          'RLRLL',
          {
            each: {
              0: { paint: doors[1], garden: 'wall' },
              1: { paint: doors[3], drive: 'none' },
              2: { paint: doors[2], frame: '#e6dfcf', garden: 'rail' },
              3: { paint: doors[0], drive: 'none' },
              4: { paint: doors[3], garden: 'wall', loft: ['box'] },
            },
          },
        ],
      ],
    },
    {
      type: 'cottage',
      edge: 3,
      // The mapped end wall leaves only 42 cm beyond the Richmond Road
      // kerb. Fit it to the back of the 1.65 m footway. An estimated
      // brick's setback gives the corner its own collision outline.
      stretch: [-1.25, 0],
      setBack: 0.22,
      crossing: 5.24,
      eaves: 5.35,
      ridge: 7.75,
      depth: 9.2,
      wall: 'gault:#b5a786',
      garden: 'open',
      drive: 'side',
      paving: 'gravel',
      roof: 'hip',
      stack: 'both',
      stackIn: 3,
      glazing: 'sash',
      panes: [2, 2],
      lower: [
        [0.15, 1.23, 2],
        [0.34, 1.24, 2],
        [0.66, 1.24, 2],
        [0.85, 1.23, 2],
      ],
      upperWindows: [
        [0.15, 1.05, 2],
        [0.34, 1.12, 2],
        [0.66, 1.12, 2],
        [0.85, 1.05, 2],
      ],
      homes: [['w158284473', 'C', { paint: doors[0] }]],
    },
  ],
} satisfies StreetStudy
