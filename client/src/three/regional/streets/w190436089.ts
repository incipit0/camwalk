import type { StreetStudy } from '../streetStudies'

// Arundel Close and the Tavistock Road frontage either side of its mouth.
// EPC summaries record the late 1960s / early 1970s estate:
// https://www.streetlist.co.uk/cb/cb4/cb4-3/arundel-close
// https://www.onthemarket.com/details/17955636/ (undated, McManus estate).
// Roofs follow the EA 1 m ranges at 60b48e4c. Fitted axes on the deep
// eastern terrace place its ridge along the street. Street sides and
// garage court from OSM. Cladding colours, door pattern, garden finishes
// and the number of up-and-over doors are estimates.
const tiles = 'concrete:#524b45'
const buff = 'gault:#bba27d'
const ochre = 'brick:#a17456'
const garage = {
  wall: buff,
  cover: 'felt:#585a58',
  eaves: 2.5,
  ridge: 2.5,
  trim: '#e5e1d8',
} as const

export default {
  tarmac: true,
  homes: [
    // Fronts on Tavistock Road, even at both corner plots. The four
    // detached houses west of the turn have their short gables to the road.
    // Keep the hedges back and take the drives on to the curved pavement.
    {
      type: 'lowSemi',
      road: 'w4076114',
      edge: 1,
      depth: 9.5,
      ridges: 'across',
      eaves: 5.3,
      ridge: 6.35,
      wall: ochre,
      cover: tiles,
      panels: 'board:#e3ded1',
      drive: 'side',
      garden: 'open',
      paving: 'block',
      homes: [
        ['w162923896', 'L', { crossing: 4.08, depth: 9.85, paint: '#2f4545', garden: 'beds' }],
        ['w162923912', 'L', { crossing: 4.46, paint: '#5f3a34', porch: 'glazed' }],
        [
          'w162923916',
          'L',
          {
            crossing: 1.18,
            depth: 9.05,
            paint: '#403832',
            panels: 'board:#725343',
            plot: 5.2,
            garden: 'hedge',
          },
        ],
        ['w162923947', 'L', { paint: '#324655', paving: 'concrete', garden: 'beds' }],
        [
          'w162923951',
          'R',
          { crossing: 4, depth: 9.2, paint: '#464c48', wall: buff, garden: 'open', plot: 5.1 },
        ],
      ],
    },
    // West side. Similar frontages to the rear neighbours on Stratfield
    // Close, with paving to the doors and grass left between.
    {
      type: 'steppedRow',
      edge: 0,
      depth: 8.9,
      eaves: 5.7,
      ridge: 7,
      wall: 'brick:#9d6c54',
      cover: tiles,
      porch: 'canopy',
      panels: 'board:#e4e0d7',
      garden: 'open',
      drive: 'none',
      paving: 'flags',
      flatBacks: true,
      homes: [
        ['w162797867', 'R', { paint: '#375555', garden: 'beds', flank: 'hedge' }],
        ['w906588867', 'L', { paint: '#624443', garden: 'open' }],
        ['w906588866', 'R', { paint: '#433c34', panels: 'board:#685042' }],
        ['w906588865', 'L', { paint: '#2e4049', porch: 'glazed', garden: 'beds' }],
        ['w906588864', 'R', { paint: '#3f493f', garden: 'hedge' }],
        ['w906588863', 'L', { paint: '#733f36', garden: 'beds', flank: 'fence' }],
      ],
    },
    // Four deeper plans, the broader northern end against the garages.
    {
      type: 'lowSemi',
      edge: 2,
      depth: 9.75,
      eaves: 4.93,
      ridge: 7.05,
      wall: buff,
      cover: 'concrete:#685349',
      trim: '#f2efe6',
      glazing: 'top',
      garden: 'beds',
      drive: 'none',
      paving: 'concrete',
      porch: 'hood',
      heads: [2.18, 4.55],
      tall: [1.2, 1.08],
      flatBacks: true,
      homes: [
        [
          'w162923926',
          'L',
          {
            paint: '#293f4d',
            garden: 'open',
            lower: [
              [0.38, 1.15, 2],
              [0.75, 2.4, 3],
            ],
            upperWindows: [
              [0.2, 1.3, 2],
              [0.48, 1.35, 2],
              [0.79, 2, 3],
            ],
          },
        ],
        ['w906588850', 'R', { paint: '#5c3e35', garden: 'hedge' }],
        ['w906588849', 'L', { paint: '#324740', garden: 'open', porch: 'glazed' }],
        ['w906588848', 'R', { paint: '#444e50', flank: 'hedge' }],
      ],
    },
  ],
  // Open the long elevations onto service lane w126289976, leaving
  // the short ends beside Arundel Close blank.
  blocks: [
    ['w162923918', 'store', { ...garage, front: 3, garageDoor: '#dedad0', walls: { 3: ['GGGGG'] } }],
    ['w906588851', 'store', { ...garage, front: 1, garageDoor: '#647271', walls: { 1: ['GGGG'] } }],
  ],
} satisfies StreetStudy
