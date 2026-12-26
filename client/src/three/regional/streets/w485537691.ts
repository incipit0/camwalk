import type { StreetStudy } from '../streetStudies'
import type { HomeChange } from '../homeTypes'

// Hoadly Road. From the short western arm through the two junctions to the
// cycle link to Windsor Road. The terrace-like line is twelve separate pairs.
// Cambridge City Council, 1 March 2012, 11/1482/FUL, §§1 and 8.22, describes
// the 1930s semis and the side addition to the first house in 1979.
// https://democracy.cambridge.gov.uk/documents/s9153/11.1482.FUL%20-%20Report.pdf
// The council plan for 47 Eachard Road (18 September 2008) puts the bungalow
// at 4 Hoadly opposite, between the long back gardens.
// https://democracy.cambridge.gov.uk/Data/West%20Central%20Area%20Committee/20080918/Agenda/Item%2011.2%20-%2047%20Eachard%20Road.pdf
// The bay, stained glass entrance and rear extension at no. 11 are described at
// https://www.grayandtoynbee.com/property/34213428/cb3/cambridge/hoadly-road/semi-detached-house/4-bedrooms
// (undated, checked 26 December 2026). Verges recorded by the council, 2022
// https://democracy.cambridge.gov.uk/documents/s61170/Environmental%20Improvement%20Programme%20-%20WCAC%202022%20v2.pdf
// Fronts and widths follow OSM. Roofs paired from the EA 2022 regional
// composite, using the higher main eaves where rear rooms lower one sample.
// Bay sections, door colours, back rooms, verges and lamps are estimates.
const red = 'brick:#975e49'
const chalk = 'render:#ede8dc'
const semi = {
  type: 'tallBaySemi',
  edge: 3,
  wall: red,
  quoins: false,
  cover: 'plain:#58483c',
  crest: '#72503f',
  stackWall: 'brick:#895743',
  gutter: '#303232',
  gardenWall: 'brick:#985f4e',
  bay: { wide: 2.62, out: 0.65, top: 'roof' },
  doorStyle: 'stained',
  drive: 'side',
  flatBacks: true,
} as const
// Four OSM pairs bend by 4–6° at their party wall. Centre each ridge on
// that wall and let just one side build the common stack.
const conversion = {
  roof: 'gable',
  loft: ['box', 'light'],
} satisfies HomeChange

export default {
  tarmac: true,
  footway: 2.15,
  verges: [
    [0, -1, 16.5, 19.5, 7.6, 19],
    [0, -1, 32.4, 35.4],
    [0, -1, 48.1, 51.1],
    [0, -1, 64, 67, 8.5],
    [0, -1, 79.8, 82.7],
    [0, 1, 24.2, 32.9],
    [0, 1, 58.7, 70.8, 8.9],
  ],
  posts: [
    [0, -1, 49.5, 'lamp'],
    [0, 1, 74.1, 'pole'],
  ],
  homes: [
    // On w4076078 the first house projects past the blind end of the road.
    {
      ...semi,
      depth: 8,
      ridgeAt: 4,
      eaves: 5.55,
      ridge: 7.5,
      homes: [
        [
          'w169631535',
          'L',
          {
            plot: 5.3,
            door: 3.55,
            lower: [[0.15, 1.56, 2]],
            upperWindows: [
              [0.15, 1.6, 2],
              [0.38, 0.96, 1],
            ],
            upper: chalk,
            drive: 'front',
            garden: 'wall',
            paving: 'block',
          },
        ],
        ['w162152678', 'R', { stack: 'none', garden: 'hedge', paint: '#314c4b', screen: true }],
      ],
    },
    {
      ...semi,
      depth: 7.9,
      eaves: 5.6,
      ridge: 7.5,
      homes: [
        [
          'w169631533',
          'L',
          { garden: 'wall', paving: 'concrete', rear: [2.4, 3.15, 'lean'], bay: { apron: 'tile:#865447' } },
        ],
        ['w162152672', 'R', { garden: 'open', drive: 'front', porch: 'glazed', rear: 2.85, loft: ['lights'] }],
      ],
    },
    {
      ...semi,
      depth: 8,
      eaves: 5.8,
      ridge: 7.7,
      homes: [
        ['w169631540', 'L', { garden: 'hedge', rear: 2.9, paint: '#624135' }],
        // No. 11. A low glazed garden room below the loft conversion.
        [
          'w162152675',
          'R',
          {
            ...conversion,
            garden: 'open',
            drive: 'front',
            paving: 'block',
            rear: { eaves: 2.9, glazed: true },
          },
        ],
      ],
    },
    // The party wall of this pair runs back from the Woodlark junction.
    {
      ...semi,
      depth: 8,
      eaves: 5.8,
      ridge: 7.5,
      homes: [
        ['w169631542', 'L', { garden: 'privet', paint: '#41605e', bay: { apron: chalk } }],
        ['w162152682', 'R', { garden: 'wall', drive: 'front', paving: 'gravel', upper: chalk }],
      ],
    },
    {
      ...semi,
      depth: 7.2,
      ridgeAt: 3.45,
      eaves: 5.8,
      ridge: 7.5,
      wall: 'brick:#a46049',
      homes: [
        ['w169631536', 'L', { garden: 'wall', screen: true, paint: '#403935' }],
        ['w162152681', 'R', { garden: 'hedge', porch: 'glazed', frame: '#ebe4d6', loft: ['light'] }],
      ],
    },
    {
      ...semi,
      depth: 8,
      eaves: 5.65,
      ridge: 7.4,
      cover: 'plain:#64544a',
      homes: [
        ['w169631538', 'L', { garden: 'hedge', paint: '#87503e', drive: 'none' }],
        ['w162152674', 'R', { garden: 'wall', upper: 'dash:#c4b79f', screen: true }],
      ],
    },
    {
      ...semi,
      depth: 8.2,
      eaves: 5.8,
      ridge: 7.4,
      bay: { top: 'flat', apron: 'tile:#854939' },
      homes: [
        ['w169630534', 'L', { garden: 'picket', drive: 'none', paint: '#334e65' }],
        ['w162152680', 'R', { garden: 'privet', upper: chalk, paving: 'gravel', porch: 'recess' }],
      ],
    },
    {
      ...semi,
      depth: 7.95,
      ridgeAt: 3.75,
      eaves: 5.85,
      ridge: 7.6,
      cover: 'plain:#53473c',
      homes: [
        [
          'w169630536',
          'L',
          { garden: 'open', drive: 'front', paint: '#323a37', paving: 'block', loft: ['lights'] },
        ],
        ['w162152676', 'R', { stack: 'none', garden: 'hedge', bay: { base: chalk, apron: chalk } }],
      ],
    },
    {
      ...semi,
      depth: 7.75,
      ridgeAt: 3.7,
      eaves: 5.65,
      ridge: 7.45,
      homes: [
        ['w169630538', 'L', { garden: 'wall', screen: true, porch: 'glazed' }],
        ['w162152679', 'R', { stack: 'none', garden: 'hedge', paint: '#46564c', loft: ['light'] }],
      ],
    },
    // Behind the two pairs at Eachard the mapped rectangles run another 4 m.
    {
      ...semi,
      depth: 8.15,
      eaves: 5.55,
      ridge: 7.35,
      homes: [
        [
          'w169630537',
          'L',
          { garden: 'open', drive: 'front', paving: 'block', rear: [2.45, 3.3, 'lean'], upper: chalk },
        ],
        // At Eachard Road this drive meets the narrower pavement
        // of w485537690 just past the junction.
        [
          'w162152684',
          'R',
          { garden: 'wall', crossing: 3.45, rear: 2.75, bay: { apron: 'tile:#834b3f' }, paint: '#403635' },
        ],
      ],
    },
    {
      ...semi,
      depth: 8,
      eaves: 5.45,
      ridge: 7.3,
      wall: 'brick:#925943',
      homes: [
        ['w169630533', 'L', { garden: 'privet', rear: [2.4, 3.3, 'lean'], drive: 'none', paint: '#753930' }],
        ['w162152683', 'R', { garden: 'hedge', rear: 2.8, upper: chalk, porch: 'recess' }],
      ],
    },
    {
      ...semi,
      depth: 8.1,
      eaves: 5.8,
      ridge: 7.7,
      homes: [
        ['w169630535', 'L', { ...conversion, garden: 'wall', drive: 'front', paving: 'concrete' }],
        ['w162152677', 'R', { garden: 'hedge', bay: { apron: chalk }, drive: 'none', paint: '#435f5a' }],
      ],
    },
    // Detached end beside the cycle link.
    {
      type: 'detached',
      edge: 3,
      eaves: 5.55,
      ridge: 7.6,
      depth: 8.2,
      rear: 2.8,
      wall: 'brick:#925d48',
      upper: chalk,
      cover: 'plain:#625147',
      porch: 'recess',
      garden: 'wall',
      drive: 'none',
      flank: 'hedge',
      homes: [
        [
          'w162152673',
          'L',
          {
            plot: 2.1,
            crossing: 3.38,
            paint: '#3a4754',
            upperWindows: [
              [0.18, 1, 2],
              [0.49, 1.4, 2],
              [0.79, 1.7, 3],
            ],
            lower: [[0.46, 1.2, 2]],
          },
        ],
      ],
    },
    {
      type: 'lowBungalow',
      edge: 1,
      depth: 9.25,
      eaves: 2.85,
      ridge: 4.65,
      wall: 'brick:#af815f',
      cover: 'concrete:#504940',
      trim: '#e1e0d4',
      lower: [
        [0.13, 2.7, 4],
        [0.32, 1.85, 3],
        [0.64, 1.3, 2],
        [0.84, 2.7, 4],
      ],
      porch: 'recess',
      garden: 'paved',
      drive: 'none',
      homes: [['w169625834', 'C', { paint: '#31494a', paving: 'flags' }]],
    },
  ],
} satisfies StreetStudy
