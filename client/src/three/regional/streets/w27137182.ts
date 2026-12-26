import type { StreetStudy } from '../streetStudies'

// Harvey Goodwin Avenue and the footpath towards Harvey Goodwin Court.
// Only the w1n12 plots. OSM 16 Dec 2026 and EA regional height ranges,
// averaged at shared ridges. The circuit of early twentieth-century
// semis is described by the council in June 2012, p. 136.
// https://democracy.cambridge.gov.uk/documents/g712/Public%20reports%20pack%2026th-Jun-2012%2016.00%20Environment%20Scrutiny%20Committee.pdf?T=10#page=144
// The Jan 2006 committee report describes the Avenue's mix of heights
// and detached and paired houses. 6–12 itself is further south.
// https://democracy.cambridge.gov.uk/Data/North%20Area%20Committee/20060112/Agenda/Agenda.pdf#page=54
// Bay and leaded glass precedent, undated, consulted 26 Dec 2026.
// https://www.onthemarket.com/details/17386165/
// Individual colours, lofts, openings, paving and planting estimated.
// The gate strips stop about 28 cm before w128363766 and w128363774.
// Extend them 35 cm. On the east side the ungated thresholds use the
// measured offset to the path instead. The first three near the bend
// have a wedge of paving in strettenApproaches.
const crossing = 4.33
const avenue = 'w4076019'
const slate = 'plain:#5c4a3e'
const red = 'brick:#965d49'
const white = 'render:#e7e2d6'
const pale = 'gault:#c8b284'
export default {
  homes: [
    // East-facing half of a back-to-back range. The west five in w2n12
    // meet these at the high edge, well above the shallow east eave.
    // No garden fences through the shared pedestrian access.
    {
      type: 'leanPorch',
      road: 'w4076029',
      edge: 0,
      mono: 'rear',
      eaves: 5.55,
      ridge: 7.65,
      wall: 'brick:#b58365',
      cover: 'concrete:#65564e',
      garden: 'none',
      drive: 'none',
      gutter: '#413c38',
      homes: [
        ['w176321037', 'R', { paint: '#414e54' }],
        ['w176321034', 'L', { paint: '#7a4939' }],
        ['w176321019', 'R', { paint: '#454b3e' }],
        ['w176321026', 'L', { paint: '#41484a' }],
        ['w176318978', 'R', { paint: '#784838' }],
      ],
    },
    // East side from the Hale corner. The mapped path comes close to
    // the first doorways, then the houses stand a little further back.
    {
      type: 'quoinedSemi',
      road: avenue,
      eaves: 6,
      ridge: 8.1,
      depth: 7.9,
      cover: slate,
      wall: pale,
      garden: 'paved',
      drive: 'none',
      porch: 'recess',
      bay: { out: 0.4, wide: 2.25 },
      doorStyle: 'stained',
      homes: [
        ['w175856232', 'L', { edge: 4, rear: [2.65, 3.35, 'lean'], paint: '#404a4d' }],
        ['w166607244', 'R', { edge: 2, paint: '#753f37' }],
      ],
    },
    {
      type: 'paleSemi',
      road: avenue,
      edge: 2,
      eaves: 5.7,
      ridge: 7.7,
      depth: 8.5,
      cover: slate,
      wall: white,
      bay: { out: 0.4 },
      rear: 2.7,
      garden: 'paved',
      drive: 'none',
      porch: 'hood',
      homes: [
        ['w175856230', 'L', { paint: '#363d4a' }],
        ['w166607241', 'R', { footway: 5.92, paint: '#395145', wall: 'render:#ded2bd' }],
      ],
    },
    {
      type: 'baySemi',
      road: avenue,
      edge: 2,
      eaves: 6.15,
      ridge: 8.05,
      depth: 7.9,
      cover: slate,
      wall: red,
      upper: white,
      doorStyle: 'stained',
      bay: { out: 0.48 },
      drive: 'none',
      homes: [
        ['w175856228', 'L', { crossing, garden: 'wall', gardenWall: red, paint: '#703635' }],
        ['w166607262', 'R', { footway: 5.86, garden: 'paved', paint: '#39494d', loft: ['box'] }],
      ],
    },
    {
      type: 'tallBaySemi',
      crossing,
      road: avenue,
      edge: 2,
      eaves: 6,
      ridge: 8.05,
      depth: 7.8,
      cover: 'plain:#704d39',
      doorStyle: 'stained',
      bay: { out: 0.46 },
      drive: 'none',
      garden: 'wall',
      gardenWall: red,
      homes: [
        ['w175856227', 'L', { rear: [2.65, 3.45, 'lean'], paint: '#333f44' }],
        ['w166607240', 'R', { garden: 'privet', paint: '#78412f', wall: pale }],
      ],
    },
    {
      type: 'tiledSemi',
      road: avenue,
      edge: 2,
      eaves: 6.4,
      ridge: 8.25,
      depth: 7.8,
      wall: red,
      bay: { out: 0.5 },
      drive: 'none',
      garden: 'wall',
      gardenWall: red,
      porch: 'recess',
      homes: [
        ['w175856225', 'L', { crossing, paint: '#345045', loft: ['box'] }],
        ['w166607242', 'R', { footway: 5.66, garden: 'paved', upper: white, paint: '#524539' }],
      ],
    },
    {
      type: 'quoinedSemi',
      crossing,
      road: avenue,
      eaves: 5.6,
      ridge: 7.75,
      depth: 7.15,
      rear: 2.75,
      cover: slate,
      bay: { shape: 'canted', top: 'hip', lights: 3 },
      drive: 'none',
      garden: 'wall',
      homes: [
        ['w166607254', 'L', { edge: 4, paint: '#2f4554', garden: 'privet' }],
        ['w175856223', 'R', { edge: 2, paint: '#756044', wall: white, quoins: false }],
      ],
    },
    {
      type: 'tallBaySemi',
      road: avenue,
      edge: 2,
      eaves: 6,
      ridge: 8.4,
      depth: 9,
      wall: pale,
      cover: slate,
      garden: 'paved',
      drive: 'none',
      doorStyle: 'stained',
      bay: { out: 0.4 },
      homes: [
        ['w175856236', 'L', { footway: 5.53, rear: [2.55, 3.6, 'lean'], paint: '#754736' }],
        ['w175856224', 'R', { footway: 5.47, rear: 2.75, paint: '#344e47', loft: ['lights', 'box'] }],
      ],
    },

    // West side. The two low, broad houses near the footpath have a
    // break of nearly 2 m in the surveyed ridge line at the next plot.
    // Their upper accommodation and roof windows are estimates.
    {
      type: 'lowBungalow',
      crossing,
      road: avenue,
      edge: 0,
      eaves: 4.3,
      ridge: 6.1,
      wall: 'brick:#a3735b',
      porch: 'hood',
      lower: [
        [0.18, 2.05, 3],
        [0.78, 2.6, 4],
      ],
      garden: 'hedge',
      drive: 'front',
      paving: 'concrete',
      loft: ['lights'],
      homes: [
        ['w166607251', 'C', { paint: '#525640', flank: 'hedge' }],
        [
          'w166607248',
          'C',
          { eaves: 4.65, wall: 'brick:#99705c', paint: '#424d54', garden: 'wall', paving: 'gravel' },
        ],
      ],
    },
    {
      type: 'detached',
      crossing,
      road: avenue,
      edge: 0,
      eaves: 5.6,
      ridge: 8,
      cover: slate,
      wall: white,
      drive: 'front',
      homes: [
        ['w166607246', 'L', { garden: 'privet', bay: { shape: 'bow' }, paint: '#67392d', paving: 'block' }],
        [
          'w166607252',
          'R',
          { eaves: 4.95, ridge: 7.1, garden: 'open', paving: 'gravel', wall: red, upper: white, porch: 'hood' },
        ],
      ],
    },
    {
      type: 'detached',
      crossing,
      road: avenue,
      edge: 0,
      eaves: 6.65,
      ridge: 8.6,
      wall: pale,
      cover: 'plain:#644b3e',
      porch: 'arch',
      bay: { top: 'hip' },
      doorStyle: 'stained',
      drive: 'front',
      garden: 'wall',
      paving: 'block',
      homes: [['w175719319', 'L', { paint: '#394548', loft: ['box'] }]],
    },
    {
      type: 'gabledDetached',
      crossing,
      road: avenue,
      edge: 0,
      eaves: 5.5,
      ridge: 8.6,
      depth: 8.6,
      rear: [2.6, 3.5, 'lean'],
      wall: red,
      upper: white,
      drive: 'front',
      garden: 'hedge',
      paving: 'gravel',
      homes: [['w166961539', 'R', { paint: '#365346' }]],
    },
    {
      type: 'paleSemi',
      crossing,
      road: avenue,
      eaves: 5.6,
      ridge: 7.45,
      depth: 8.8,
      cover: slate,
      wall: white,
      garden: 'wall',
      drive: 'front',
      bay: { top: 'hip' },
      homes: [
        [
          'w166961549',
          'R',
          {
            edge: 2,
            rear: [
              [3.1, 2.85],
              [9.75, { eaves: 2.3, cover: 'felt' }],
            ],
            paving: 'concrete',
            paint: '#693b32',
          },
        ],
        [
          'w175719316',
          'L',
          { edge: 0, rear: [2.55, 3.4, 'lean'], garden: 'hedge', paving: 'gravel', paint: '#45494a' },
        ],
      ],
    },
  ],
} satisfies StreetStudy
