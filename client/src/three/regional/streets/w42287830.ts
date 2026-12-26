import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// St Andrew's Road. The first half of the mapped way runs beside the
// old Pye works. Beyond Logan's Way it becomes a tree-lined Edwardian
// street. See Chesterton and Ferry Lane, May 2022, §§4.4.35–40.
// https://www.greatercambridgeplanning.org/media/5zpfllyt/chesterton-ferry-lane-conservation-area-appraisal-final-may-2022.pdf#page=22
// North side details follow the inventory of Nos.25–29, 35–39 and 41–43
// in the older appraisal pp.63–64. The correspondence of individual
// plots and house numbers is uncertain, especially at the eastern end.
// https://files.cambridge.gov.uk/public/ldf/coredocs/RD-NE/RD-NE-150/CHESTERTON%20CAA.pdf#page=63
// The contemporary townhouses adjoin the 2002–03 Longworth development.
// https://media.onthemarket.com/properties/4113392/457300183/document-0.pdf
// Service frontage at No.20, shown without advertising.
// https://www.point-s.co.uk/store-locator/cambridge/st-andrews-road-garage-ltd
// OSM outlines and the EA 2022 regional composite give the front positions
// and heights. Unmeasured halves follow their pairs. Boundary materials,
// windows on the returns, door hands, workshop roof, verge widths and
// locations of the individual trees are estimates.
const stock = 'gault:#b8a584',
  red = 'brick:#985947',
  slate = 'slate:#666a70',
  ivory = 'render:#e7e1d4',
  dark = '#333c40'
const east: HomeChange = {
  edge: 0,
  wall: 'gault:#cdb283',
  band: 'brick:#765346',
  bandAt: [2.9, 5.8],
  cover: slate,
  gutter: dark,
  trim: '#e3e3de',
  paint: '#495453',
  frame: '#efede6',
  sill: '#e4ded1',
  porch: 'hood',
  doorStyle: 'half',
  upperWindows: [
    [0.215, 1.01, 2],
    [0.67, 2.12, 3, 5.17, 2.01],
  ],
  juliet: 'bars',
  heads: [2.3, 5.17],
  tall: [1.32, 1.44],
  drive: 'full',
  garden: 'open',
  paving: 'block',
  pipes: 'stack',
}
const gault: HomeChange = {
  edge: 0,
  wall: stock,
  cover: slate,
  panes: [1, 1],
  stackWall: 'gault:#a69475',
  stackBand: red,
  stackHigh: 1.3,
  garden: 'wall',
  gardenWall: stock,
  divider: 'wall',
  paving: 'tiles',
  drive: 'none',
  paint: '#384745',
  band: red,
  bandAt: [2.77, 3.56],
  bandHigh: 0.14,
  dentil: red,
  cogged: 'eaves',
  upperWindows: [
    [0.209, 0.79, 1],
    [0.68, 1.43, 2],
  ],
}
// Leave the thickness of the clipped hedges behind the outer flag,
// continuing the short paths over the strip between them.
const planted: HomeChange = { footway: 5.04, crossing: 4.64 }
const south: HomeChange = {
  edge: 2,
  roof: 'gable',
  stack: 'far',
  cover: slate,
  glazing: 'sash',
  panes: [1, 1],
  lintel: red,
  stackWall: red,
  stackHigh: 1.22,
  sill: '#e3d9c9',
  frame: '#edebe4',
  porch: 'round',
  paint: '#3a4852',
  doorStyle: 'panel',
  garden: 'wall',
  gardenWall: red,
  divider: 'wall',
  paving: 'flags',
  drive: 'none',
}

export default {
  // Match the paving on w4008122 by the church.
  footway: 1.48,
  // The stored line heads west here. Keep each verge on the right,
  // between garden entrances, with continuous pavement on its inner side.
  verges: [
    [9, 1, 18.52, 21.72, 8.5],
    [9, 1, 28.49, 31.4, 9.6],
    [9, 1, 38.3, 41.4, 9.2],
    [9, 1, 51.6, 54.11, 8.6],
    [10, 1, 6.3, 8.7, 8.9],
    [10, 1, 16.45, 19.51, 9.3],
    [10, 1, 28.84, 31.47, 8.9],
    [10, 1, 51.7, 54.01, 9.2],
    [10, 1, 61.35, 63.81, 8.1],
  ],
  homes: [
    // Rear pair beside the Church Street run, on the same alignment as
    // w934957266–8 across the batch boundary. stAndrewsApproaches
    // joins all five garden paths behind the street row.
    {
      type: 'infill',
      edge: 0,
      eaves: 6.1,
      ridge: 7.82,
      depth: 11.8,
      wall: 'gault:#caae80',
      band: 'brick:#815945',
      bandAt: [3.03],
      cover: 'slate:#5d646e',
      gutter: dark,
      glazing: 'plain',
      frame: '#f2f1ea',
      lower: [[0.674, 1.48, 2]],
      upperWindows: [
        [0.225, 0.79, 1],
        [0.67, 1.37, 2],
      ],
      garden: 'beds',
      drive: 'none',
      plot: 2.55,
      porch: 'hood',
      paving: 'flags',
      homes: [
        ['w934957264', 'R', { paint: '#3d5550' }],
        ['w934957265', 'L', { paint: '#494f5d' }],
      ],
    },
    // Three blocks of three-storey houses opposite the barrel vaults.
    // Groups step at the drive and either side of the apartment stair.
    {
      type: 'garageTown',
      ...east,
      eaves: 9.28,
      ridge: 11.38,
      depth: 13.8,
      homes: [
        ['w934957271', 'L'],
        ['w934957270', 'R', { paint: '#37475c' }],
        ['w934957269', 'L', { paint: '#535453' }],
      ],
    },
    {
      type: 'garageTown',
      ...east,
      eaves: 8.4,
      ridge: 11.72,
      depth: 14.1,
      homes: [
        ['w934957273', 'R', { paint: '#354456' }],
        ['w934957274', 'L'],
        ['w934957275', 'R'],
        ['w131414423', 'L', { paint: '#4e3b40' }],
      ],
    },
    {
      type: 'garageTown',
      ...east,
      eaves: 8.38,
      ridge: 11.74,
      depth: 13.64,
      homes: [
        ['w131414417', 'R', { paint: '#284643' }],
        // The shared drive corners meet the angled back of the footway.
        ['w934957281', 'L', { crossing: 4.42 }],
        ['w934957280', 'R', { paint: '#39425a', crossing: 4.42 }],
        ['w934957279', 'L'],
      ],
    },
    // The last three follow the bend with longer garden paths.
    {
      type: 'garageTown',
      ...east,
      eaves: 9.2,
      ridge: 11.4,
      drive: 'none',
      garden: 'beds',
      lower: [[0.68, 1.91, 3]],
      paving: 'flags',
      homes: [
        ['w934957278', 'R', { depth: 13.92 }],
        ['w934957277', 'L', { depth: 13.92, paint: '#505966' }],
        ['w934957276', 'L', { depth: 11.51, paint: '#29453d', crossing: 4.59 }],
      ],
    },

    // North side of the old road from Elizabeth Way. Two houses of
    // the first terrace are inside this batch. Keep the roof line level.
    {
      type: 'stoneBayRow',
      ...gault,
      eaves: 6.72,
      ridge: 8.58,
      depth: 7.9,
      heads: [2.6, 5.72],
      bay: { wide: 2.39, lights: 2, top: 'parapet' },
      outrigger: { two: 2.93, one: 2.21 },
      homes: [
        ['w430319483', 'R', { loft: ['light'] }],
        ['w430319532', 'L', { paint: '#34445a' }],
      ],
    },
    {
      type: 'gaultBay',
      ...gault,
      eaves: 5.6,
      ridge: 8.2,
      depth: 8.1,
      porch: 'round',
      bay: { top: 'hip' },
      homes: [['w131416874', 'L', { paint: '#3f5248' }]],
    },
    {
      type: 'gaultBay',
      ...gault,
      eaves: 5.6,
      ridge: 7.8,
      depth: 8.31,
      lower: [[0.763, 1.18, 1]],
      rear: [5.01, 6.18, 'gable'],
      bay: { wide: 2.4, at: 0.32, lights: 2, top: 'parapet' },
      upperWindows: [
        [0.26, 1.4, 2],
        [0.6, 1.01, 1],
        [0.83, 1.06, 1],
      ],
      homes: [['w131417833', 'L', { ...planted, garden: 'privet', paint: '#303f4c' }]],
    },
    {
      type: 'redBayRow',
      ...gault,
      eaves: 5.8,
      ridge: 7.5,
      depth: 7.47,
      homes: [
        ['w131417838', 'R', { paint: '#455045' }],
        ['w430319374', 'L', { paint: '#643b39' }],
      ],
    },
    {
      type: 'flatFront',
      ...gault,
      eaves: 6.3,
      ridge: 8.4,
      depth: 8.7,
      rear: [5.3, 6.47, 'gable'],
      lower: [
        [0.211, 1.48, 2],
        [0.793, 1.48, 2],
      ],
      upperWindows: [
        [0.211, 1.51, 2],
        [0.5, 0.89, 1],
        [0.793, 1.51, 2],
      ],
      porch: 'round',
      stack: 'both',
      ...planted,
      garden: 'privet',
      homes: [['w131417840', 'C', { paint: '#3d4840' }]],
    },
    {
      type: 'stoneBayRow',
      ...gault,
      eaves: 5.9,
      ridge: 8.24,
      depth: 9.6,
      bay: { wide: 2.75, at: 0.66, lights: 2, moulded: true },
      outrigger: false,
      homes: [
        ['w131417834', 'R', { loft: ['light'] }],
        ['w430319416', 'L', { paint: '#364653', loft: ['lights'] }],
      ],
    },
    {
      type: 'stoneBayRow',
      ...gault,
      eaves: 6.06,
      ridge: 8.17,
      depth: 8.22,
      rear: [5.29, 6.52, 'shed'],
      outrigger: false,
      bay: { wide: 2.48, top: 'parapet', lights: 2 },
      homes: [
        ['w131417837', 'R', { edge: 2, paint: '#284339' }],
        ['w430319426', 'L', { paint: '#654538' }],
      ],
    },
    // Sashed bays with a dogtooth course, then the flatter fronts and
    // two adjacent doors near the junction. Common eight-metre roof.
    {
      type: 'stoneBayRow',
      ...gault,
      eaves: 5.93,
      ridge: 8.21,
      depth: 7.9,
      dentil: stock,
      bandAt: [],
      bay: { lights: 2, top: 'parapet' },
      upperWindows: [
        [0.21, 0.85, 1],
        [0.7, 1.13, 1],
      ],
      homes: [
        ['w934957284', 'R', { coat: 'painted:#e8e1d6', loft: ['light'] }],
        ['w934957285', 'L', { loft: ['light'], paint: '#644238' }],
        ['w934957286', 'R', { paint: '#3b4756' }],
      ],
    },
    {
      type: 'bandedRow',
      ...gault,
      eaves: 5.93,
      ridge: 8.21,
      depth: 7.9,
      lower: [[0.67, 1.66, 2]],
      doorStyle: 'fan',
      panes: [2, 1],
      lintel: ivory,
      homes: [
        ['w934957287', 'L', { paint: '#2d4541', loft: ['light'] }],
        ['w934957288', 'R', { paint: '#493938' }],
        ['w131417839', 'L', { paint: '#304357' }],
      ],
    },
    {
      type: 'redArchRow',
      ...gault,
      eaves: 5.8,
      ridge: 7.5,
      depth: 7.9,
      outrigger: false,
      lower: [[0.674, 1.51, 2]],
      garden: 'beds',
      crossing: 4.52,
      homes: [['w131417829', 'L']],
    },

    // South side. At the garage end the plots are broader and deeper.
    {
      type: 'paleSemi',
      ...south,
      eaves: 6,
      ridge: 7.6,
      depth: 8.7,
      wall: ivory,
      ...planted,
      garden: 'hedge',
      porch: 'gable',
      gardenWall: stock,
      homes: [
        ['w430319401', 'L', { paint: '#344747' }],
        ['w131416878', 'R', { paint: '#4c4b45', crossing: 4.47 }],
      ],
    },
    {
      type: 'quoinedSemi',
      ...south,
      eaves: 5.96,
      ridge: 7.61,
      depth: 8.72,
      wall: stock,
      bay: { shape: 'canted', top: 'hip', lights: 2 },
      ...planted,
      garden: 'privet',
      homes: [
        ['w430319414', 'L', { paint: '#384c4b' }],
        ['w131416882', 'R', { paint: '#45404e' }],
      ],
    },
    {
      type: 'detached',
      ...south,
      eaves: 5.98,
      ridge: 7.34,
      depth: 9.16,
      rear: [4.87, 5.8, 'gable'],
      porch: 'gable',
      wall: ivory,
      ...planted,
      garden: 'hedge',
      homes: [
        ['w131416877', 'R', { paint: '#405452' }],
        ['w131416880', 'L', { wall: 'render:#dcd9ca', paint: '#533b35' }],
      ],
    },
    {
      type: 'gaultBay',
      ...south,
      eaves: 5.8,
      ridge: 7.67,
      depth: 8.5,
      rear: [5.14, 6.3, 'shed'],
      wall: stock,
      band: red,
      bandAt: [2.9],
      bay: { top: 'parapet', lights: 2 },
      stackWall: stock,
      homes: [
        ['w430319433', 'L', { paint: '#324453' }],
        ['w131416873', 'R', { paint: '#493936' }],
      ],
    },
    {
      type: 'redBayRow',
      ...south,
      eaves: 6.18,
      ridge: 7.9,
      depth: 8,
      wall: stock,
      garden: 'paved',
      porch: 'none',
      outrigger: { two: 2.8, one: 2.1 },
      homes: [
        ['w430319444', 'L'],
        ['w131415823', 'R', { paint: '#3c4836' }],
      ],
    },
    // These two pairs retain deep, narrow rear wings on the map.
    {
      type: 'redArchRow',
      ...south,
      edge: 4,
      eaves: 5.98,
      ridge: 8.06,
      depth: 8.18,
      wall: stock,
      porch: 'none',
      garden: 'paved',
      outrigger: false,
      rear: [
        [3.9, [5.2, 6.54, 'shed']],
        [4.5, [2.63, 3.26, 'lean']],
      ],
      homes: [
        ['w934957289', 'R'],
        ['w934957290', 'L', { paint: '#4e352e' }],
        ['w934957291', 'R', { paint: '#29514c' }],
        ['w934957292', 'L'],
      ],
    },
    {
      type: 'gaultBay',
      ...south,
      eaves: 6.28,
      ridge: 8.1,
      depth: 7.8,
      wall: red,
      garden: 'paved',
      bay: { top: 'hip', lights: 2, out: 0.51 },
      porch: 'none',
      lintel: ivory,
      homes: [
        ['w430319497', 'L', { paint: '#394b46' }],
        ['w131415821', 'R', { paint: '#4d392f' }],
      ],
    },
    {
      type: 'redArchRow',
      ...south,
      eaves: 6.29,
      ridge: 8.2,
      depth: 7.85,
      wall: stock,
      garden: 'paved',
      porch: 'none',
      outrigger: { two: 3.14, one: 2.3 },
      homes: [
        ['w430319506', 'L', { loft: ['light'] }],
        ['w131415813', 'R', { paint: '#415246', loft: ['light'] }],
      ],
    },
    // The first pair on Logan's Way is a single, stepped outline.
    {
      type: 'lowSemi',
      road: 'w4008124',
      edge: 7,
      eaves: 5.7,
      ridge: 7.1,
      depth: 6.3,
      wall: 'brick:#ab785e',
      rear: [5.22, 6.43, 'gable'],
      side: [5.22, 6.43, 'gable'],
      paving: 'flags',
      garden: 'beds',
      drive: 'none',
      homes: [['w131417832', 'LR', { each: { 0: { paint: '#345354' }, 1: { paint: '#4b4146' } } }]],
    },
  ],
  blocks: [
    // w131414427 ends at the middle of edge 0. In the source extract
    // w131414438 beyond it is private and tagged as a building passage
    // at level -1. Estimate a closed garage shutter with the communal
    // door to one side. Leave the building solid at street level.
    [
      'w131414426',
      'gardenCourt',
      {
        front: 0,
        eaves: 9.6,
        ridge: 11.9,
        roof: 'gable',
        wall: 'gault:#ceb785',
        glazing: 'plain',
        overhang: 0.23,
        bands: [
          [2.9, 0.15, 'brick:#795448'],
          [6.01, 0.15, 'brick:#795448'],
        ],
        walls: { 0: ['JwgWwwJ', 'WwDGwwW'], 2: ['WwJwJwW', 'WwwwwwW'] },
        widths: { 0: [1, 1, 1, 1.53, 1, 1, 1] },
        sizes: { W: [1.8, 1.46, 3], J: [1.74, 2.08, 2], G: [3.6, 2.49, 0] },
        garageDoor: '#485155',
        gablets: [[0, 0.5, 4.84, 2.02]],
        rail: dark,
        canopy: 'slab',
        slab: '#dad6c8',
      },
    ],
    // Angled outer corner over the bend, beside the last low terrace.
    [
      'w131417831',
      'courtFlats',
      {
        front: 1,
        floors: 2,
        eaves: 5.8,
        ridge: 7.6,
        wall: stock,
        cover: slate,
        roof: 'hip',
        bands: [[2.93, 0.148, red]],
        canopy: 'hood',
        walls: { 0: ['ww'], 1: ['wwW', 'wDw'], 2: ['wWw'], 3: ['Ww'] },
        roofLights: 4,
        frame: '#e9e7db',
        sill: '#dcdacb',
        glazing: 'top',
      },
    ],
    // Long workshop at the western end. Paired shutter doors and a
    // glazed reception beside the apron. No assumed operator signage.
    [
      'w131416883',
      'store',
      {
        front: 2,
        eaves: 4.15,
        ridge: 5.22,
        roof: 'gable',
        ridges: 'across',
        wall: 'brick:#a57158',
        cover: 'zinc:#727b7d',
        gutter: dark,
        trim: '#515a61',
        bands: [[3.39, 0.52, 'board:#445863']],
        garageDoor: '#737f86',
        head: 2.88,
        sizes: { G: [3.28, 3.06, 0], d: [1.02, 2.19, 1], s: [1.6, 0.8, 3], W: [1.84, 1.73, 2] },
        widths: { 2: [3.8, 3.8, 1.48, 2.39] },
        walls: { 2: ['GGdW'], 1: ['s..ss..s'], 3: ['.ss..ss.'], 0: ['.L.'] },
        // One workshop forecourt. Lay the 1.35 m courses edge to edge
        // across both roller shutters and the reception door. Keep the
        // existing depth to the rear edge of the St Andrew's Road flags.
        paths: Array.from({ length: 7 }, (_, i) => {
          const u = (i + 0.5) * 1.35
          return [
            [u, 0],
            [u, -4.12],
          ]
        }),
      },
    ],
  ],
} satisfies StreetStudy
