import type { StreetStudy } from '../streetStudies'

// West side of Hills Road between Purbeck Road and the old college drive.
// The 6 August 2014 planning report describes the large three-storey
// semis opposite the new college block and the modern houses behind.
// https://democracy.cambridge.gov.uk/documents/b8340/140564FUL%20Hills%20Road%20Report%20and%20Drawings%2006th-Aug-2014%2009.30%20Planning.pdf?T=9
// December 2026 OSM plans and EA regional height survey. Continue the
// southern half's roof over the pair. The large house to the south has
// no height fit. Its hip, the smaller front lodge and all doors, colours,
// gardens and side returns are estimates. Carry the paths to the edge of
// the mapped cycle strip. Keep the lane itself unaltered.
const road = 'w566807933'
const red = 'brick:#965641'
export default {
  homes: [
    {
      type: 'stoneBayVilla',
      road,
      footway: 8.58,
      crossing: 6.7,
      floors: 3,
      eaves: 8,
      ridge: 10.6,
      heads: [2.41, 4.98],
      tall: [1.58, 1.47],
      wall: 'gault:#baa884',
      roof: 'hip',
      depth: 11.65,
      rear: [5.69, 7.58, 'gable'],
      stack: 'both',
      stackWall: 'gault:#b29b78',
      stackBand: red,
      lintel: 'render:#ded5c4',
      bay: { twin: true, at: 0.796, wide: 3.48, out: 0.92, lights: 2, pier: 0.19, storeys: 1, top: 'hip' },
      upperWindows: [
        [0.203, 1.96, 2],
        [0.5, 1.1, 1],
        [0.797, 1.96, 2],
      ],
      lower: [],
      band: red,
      bandAt: [2.83, 5.43],
      porch: 'round',
      doorStyle: 'fan',
      sideLight: true,
      garden: 'privet',
      divider: 'hedge',
      drive: 'front',
      paving: 'gravel',
      piers: 'cap',
      homes: [
        ['w178352224', 'C', { edge: 1, paint: '#5d3b35' }],
        ['w178352225', 'C', { edge: 3, paint: '#2b484b', garden: 'rail', crossing: 6.64 }],
      ],
    },
    // The eastern building stands 12 m in front of the larger one.
    // Retain the beds in the forecourt, with a narrow gravel walk through
    // the gap north of the lodge. Estimate the alignment from both plots.
    {
      type: 'flatFront',
      road,
      edge: 1,
      eaves: 6.98,
      ridge: 9.32,
      depth: 16.19,
      roof: 'hip',
      wall: 'gault:#c1ad86',
      cover: 'slate:#5d6161',
      stack: 'both',
      stackWall: 'gault:#b29872',
      heads: [2.95, 6.06],
      tall: [1.99, 1.94],
      doorStyle: 'fan',
      porch: 'round',
      glazing: 'sash',
      lower: [
        [0.095, 1.47, 1],
        [0.285, 1.47, 1],
        [0.715, 1.47, 1],
        [0.905, 1.47, 1],
      ],
      upperWindows: [
        [0.095, 1.47, 1],
        [0.285, 1.47, 1],
        [0.5, 1.36, 1],
        [0.715, 1.47, 1],
        [0.905, 1.47, 1],
      ],
      lintel: red,
      band: 'gault:#d1bc8e',
      garden: 'beds',
      plot: 8.2,
      footway: 18.78,
      crossing: 6.1,
      drive: 'none',
      paving: 'gravel',
      homes: [['w172139018', 'C', { paint: '#3f4441' }]],
    },
    {
      type: 'flatFront',
      road,
      edge: 1,
      footway: 6.57,
      eaves: 5.7,
      ridge: 7.1,
      roof: 'hip',
      wall: 'gault:#baa475',
      stack: 'far',
      doorStyle: 'panel',
      porch: 'none',
      lintel: red,
      garden: 'paved',
      lower: [
        [0.196, 1.21, 1],
        [0.804, 1.21, 1],
      ],
      upperWindows: [
        [0.196, 1.21, 1],
        [0.5, 1.09, 1],
        [0.804, 1.21, 1],
      ],
      homes: [['w172139060', 'C', { paint: '#394442' }]],
    },
    {
      type: 'bungalow',
      edge: 2,
      depth: 12.74,
      side: [3.12, 4.11, 'cross'],
      roof: 'gable',
      ridges: 'across',
      wall: 'brick:#ab8166',
      cover: 'concrete:#6d5951',
      eaves: 4.3,
      ridge: 5.4,
      lower: [[0.685, 1.85, 3]],
      garden: 'open',
      drive: 'none',
      paving: 'concrete',
      crossing: 2,
      homes: [['w915481008', 'L', { paint: '#364753' }]],
    },
  ],
} satisfies StreetStudy
