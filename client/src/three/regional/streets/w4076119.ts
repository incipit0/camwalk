import type { StreetStudy } from '../streetStudies'

// Stratfield Close and the last Tavistock Road pairs above the turn.
// McManus estate mid-terrace with a wide rear opening:
// https://rah.co.uk/property/stratfield-close-cambridge/ (undated).
// EPC age bands around 1967–75, and the adjacent semis with gardens:
// https://www.streetlist.co.uk/cb/cb4/cb4-3/stratfield-close
// https://www.onthemarket.com/details/17955636/
// OSM street tags separate the corner pair from the lower detached line.
// Eaves and ridges follow the local EA 1 m ranges at 60b48e4c, shared
// within each straight run. Door sides, brick colours, cladding, front
// paths, beds and short side screens are estimates.
const buff = 'gault:#b39d78'
const russet = 'brick:#9b6a55'
const tiles = 'concrete:#594e46'

export default {
  tarmac: true,
  homes: [
    // The last four pairs on Tavistock. The eave fit on one of the
    // southern pair gives the ridge axis, despite an unusually low gutter.
    // The playable boundary runs along the kerb. Keep the short front
    // gardens well back from this only continuous footway. Fit each
    // apron to the curve without moving its beds or plot boundary.
    {
      type: 'lowSemi',
      road: 'w4076114',
      edge: 0,
      depth: 7.65,
      eaves: 5.25,
      ridge: 7.05,
      wall: buff,
      cover: tiles,
      porch: 'canopy',
      drive: 'side',
      paving: 'concrete',
      garden: 'beds',
      flatBacks: true,
      homes: [
        ['w162797844', 'L', { crossing: 3.92, depth: 8.3, paint: '#464039', plot: 7.15, garden: 'open' }],
        // Line up the apron with the entrance to leave walking room at the city edge.
        ['w190440693', 'L', { crossing: 2.82, paint: '#425652', plot: 7.75, drive: 'front' }],
        ['w162797845', 'R', { crossing: 2.58, paint: '#2f4048', paving: 'block', plot: 7.25, garden: 'open' }],
        ['w190440673', 'R', { crossing: 3.24, depth: 8, paint: '#72514a', plot: 8.25, garden: 'open' }],
        ['w162797858', 'R', { crossing: 3.3, depth: 8, paint: '#464945', plot: 7.85, garden: 'open' }],
        [
          'w190440679',
          'L',
          {
            crossing: 2.73,
            depth: 8.75,
            paint: '#2e4945',
            wall: russet,
            paving: 'block',
            plot: 8.5,
            garden: 'open',
          },
        ],
        [
          'w162797866',
          'R',
          { crossing: 4.53, depth: 8.75, paint: '#353843', wall: russet, plot: 8.9, garden: 'beds' },
        ],
      ],
    },
    // Five separated, narrow gables looking across the close. The last
    // three elevations of each are visible through the side drives.
    {
      type: 'lowSemi',
      edge: 0,
      depth: 9.35,
      eaves: 5.3,
      ridge: 6.35,
      wall: 'brick:#a57358',
      cover: 'concrete:#534c49',
      ridges: 'across',
      porch: 'hood',
      panels: 'board:#e0ddd1',
      garden: 'open',
      drive: 'side',
      homes: [
        ['w162797871', 'R', { depth: 9.9, paint: '#5c3733', garden: 'beds', flank: 'hedge', plot: 6.5 }],
        ['w162797841', 'R', { depth: 9.75, paint: '#364042', paving: 'gravel' }],
        ['w162797857', 'R', { paint: '#2b474d', garden: 'hedge', paving: 'concrete' }],
        ['w162797868', 'R', { depth: 9.05, paint: '#49403a', porch: 'glazed' }],
        ['w162797863', 'R', { paint: '#3e4346', garden: 'beds', panels: 'board:#67534a' }],
      ],
    },
    // Long western row fronting the grass. Keep the entrance paths
    // short, meeting the shared path in clivedenApproaches.
    {
      type: 'steppedRow',
      edge: 0,
      depth: 9.4,
      eaves: 5.75,
      ridge: 7,
      wall: buff,
      cover: tiles,
      porch: 'hood',
      panels: 'board:#dfd8c8',
      plot: 5.8,
      crossing: 4.53,
      drive: 'none',
      garden: 'beds',
      paving: 'flags',
      flatBacks: true,
      homes: [
        ['w906588852', 'R', { paint: '#365555', flank: 'hedge' }],
        ['w906588853', 'L', { paint: '#743e38', garden: 'open' }],
        ['w906588854', 'R', { paint: '#3f403e', panels: 'board:#6d5849' }],
        ['w906588855', 'L', { paint: '#334956', garden: 'hedge', porch: 'glazed' }],
        ['w906588856', 'R', { paint: '#403832', garden: 'open' }],
        ['w906588857', 'L', { paint: '#665041', panels: 'board:#ddd9d3' }],
        ['w190437202', 'R', { edge: 1, paint: '#304749', plot: 4.9, side: 2.7, flank: 'fence' }],
      ],
    },
    // The return at the end of the cul-de-sac, across the same grass.
    {
      type: 'steppedRow',
      edge: 1,
      depth: 9.4,
      eaves: 5.7,
      ridge: 6.95,
      wall: buff,
      cover: tiles,
      porch: 'hood',
      drive: 'none',
      garden: 'open',
      plot: 5.9,
      crossing: 4.53,
      paving: 'flags',
      flatBacks: true,
      homes: [
        ['w162797849', 'R', { paint: '#45382d', garden: 'beds' }],
        ['w906588870', 'L', { paint: '#404b52', panels: 'board:#724c3a' }],
        ['w906588869', 'R', { paint: '#733f35', garden: 'hedge' }],
        ['w906588868', 'L', { paint: '#345344', garden: 'beds', flank: 'hedge' }],
      ],
    },
    // Shorter eastern terrace. Its end garden stops before the mapped
    // footpath to Cliveden Close.
    {
      type: 'steppedRow',
      edge: 2,
      depth: 8.9,
      eaves: 5.7,
      ridge: 7.1,
      wall: russet,
      cover: tiles,
      porch: 'canopy',
      panels: 'board:#ded8c9',
      garden: 'open',
      drive: 'none',
      paving: 'concrete',
      flatBacks: true,
      homes: [
        ['w162797860', 'L', { paint: '#344553', garden: 'beds' }],
        ['w906588862', 'R', { paint: '#524139', garden: 'open' }],
        ['w906588861', 'L', { paint: '#3c4742', porch: 'glazed', garden: 'beds' }],
        ['w906588860', 'R', { paint: '#35454a', panels: 'board:#725d4f' }],
        ['w906588859', 'L', { paint: '#693a36', garden: 'open' }],
        ['w906588858', 'R', { paint: '#34605b', garden: 'beds', flank: 'fence' }],
      ],
    },
  ],
} satisfies StreetStudy
