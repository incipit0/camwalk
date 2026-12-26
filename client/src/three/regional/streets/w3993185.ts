import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// The end of Flamsteed Road. EPC age bands point to interwar housing.
// https://www.streetlist.co.uk/cv/cb1/cb1-3/flamsteed-road
// https://www.bricksandlogic.co.uk/place/street/flamsteed-road-cambridge-cb1
// Checked 26 December 2026. Follow the outline steps and EA 1 m height
// ranges, borrowing a height across a pair where only one half is covered.
// The two detached houses on the south have no sample. Their heights, bay
// shapes, colours, garden walls, side roofs and rear additions are estimates.
const warm = 'brick:#9c6048',
  pale = 'gault:#bdad88',
  brown = 'plain:#674c40'
const paired = {
  wall: warm,
  upper: 'render:#e0d4b7',
  sides: pale,
  split: 2.96,
  cover: brown,
  bay: { wide: 2.51, at: 0.68, apron: 'dash:#d2c4a8', skirt: true },
  side: [4.9, 5.61, 'hip'],
  rear: [4.91, 6.46, 'hip'],
  garden: 'wall',
  gardenWall: warm,
  drive: 'front',
  paving: 'block',
  screen: true,
  flatBacks: true,
} satisfies HomeChange

export default {
  posts: [
    [0, 1, 49, 'lamp'],
    [0, -1, 91, 'lamp'],
  ],
  homes: [
    // North. The large attic of the low house and the unusually broad
    // return behind the left end explain the two very different heights.
    {
      type: 'bungalow',
      edge: 5,
      eaves: 3.2,
      ridge: 7.9,
      depth: 6.97,
      cover: brown,
      wall: warm,
      stack: 'far',
      rear: [2.78, 4.91, 'gable'],
      upperWindows: [],
      porch: 'gable',
      paint: '#424e46',
      lower: [
        [0.22, 2.74, 4],
        [0.79, 2.73, 4],
      ],
      loft: ['lights'],
      garden: 'hedge',
      drive: 'front',
      paving: 'gravel',
      flatBacks: true,
      homes: [['w172506981', 'C']],
    },
    // The house fronts are separate. The short lower wings touch at the
    // back, where the outline widens from five metres to the full plot.
    {
      ...paired,
      type: 'baySemi',
      eaves: 5.4,
      ridge: 7.3,
      depth: 10.12,
      side: [2.71, 3.24, 'lean'],
      stack: 'middle',
      bay: { wide: 2.25, at: 0.68, top: 'hip' },
      homes: [
        ['w172506977', 'L', { edge: 5, paint: '#2c3d50', garden: 'privet' }],
        ['w172506963', 'R', { edge: 1, paint: '#723739', garden: 'open', paving: 'gravel' }],
      ],
    },
    // At the head of the road a flat-roofed house turns a broad, stepped
    // frontage to the drive. Keep its door in the setback beside the wing.
    {
      type: 'infill',
      edge: [7, 1],
      depth: 6.02,
      eaves: 5.9,
      ridge: 5.9,
      parapet: 0.18,
      overhang: 0.04,
      front: 5.9,
      rear: 2.92,
      wall: 'brick:#ba916b',
      cover: 'felt',
      door: 2.36,
      paint: '#466571',
      lower: [
        [0.39, 2.37, 3],
        [0.57, 1.68, 2],
      ],
      upperWindows: [
        [0.16, 1.62, 2],
        [0.42, 2.34, 3],
        [0.57, 1.05, 2],
      ],
      plot: 11.4,
      garden: 'open',
      paving: 'concrete',
      drive: 'front',
      flatBacks: true,
      homes: [['w172506991', 'R']],
    },

    // South side. Both pairs have narrow fronts, then widen 4.5 m behind
    // the bay line and run back to almost 17 m overall.
    {
      ...paired,
      type: 'baySemi',
      eaves: 6.1,
      ridge: 8.1,
      depth: 9.75,
      homes: [
        ['w172507800', 'L', { edge: 5, paint: '#3d4d45', garden: 'hedge', paving: 'gravel' }],
        ['w172507786', 'R', { edge: 3, paint: '#683433', porch: 'round' }],
      ],
    },
    {
      ...paired,
      type: 'baySemi',
      eaves: 6.14,
      ridge: 8,
      depth: 9.33,
      wall: 'brick:#955744',
      upper: 'dash:#d9d2bd',
      cover: 'plain:#615047',
      bay: { wide: 2.47, at: 0.68, apron: 'tile:#8e5645', top: 'hip' },
      rear: [5.1, 6.28, 'gable'],
      homes: [
        ['w172507799', 'L', { edge: 5, paint: '#324a5e' }],
        ['w172507791', 'R', { edge: 3, paint: '#574235', paving: 'concrete', garden: 'privet' }],
      ],
    },
    {
      type: 'detached',
      edge: 1,
      eaves: 5.8,
      ridge: 8.4,
      depth: 11.3,
      cover: 'plain:#645047',
      wall: 'render:#e4d8c0',
      stack: 'middle',
      porch: 'lean',
      door: 2.51,
      bay: { shape: 'bow', wide: 3.09, at: 0.7, out: 0.63, lights: 4, top: 'hip' },
      lower: [[0.107, 1.33, 2]],
      upperWindows: [
        [0.15, 1.89, 3],
        [0.39, 1.18, 2],
        [0.7, 2.39, 3],
      ],
      garden: 'hedge',
      drive: 'front',
      paving: 'gravel',
      paint: '#324640',
      flatBacks: true,
      homes: [['w172506972', 'R']],
    },
    {
      type: 'wingPair',
      edge: [1, 3],
      eaves: 5.64,
      ridge: 7.85,
      depth: 6.14,
      front: [5.4, 7.18, 'hip'],
      wall: warm,
      upper: 'dash:#d9cbb2',
      sides: pale,
      cover: brown,
      paint: '#34455b',
      door: 1.54,
      lower: [[0.4, 2.35, 3]],
      upperWindows: [
        [0.16, 1.25, 2],
        [0.41, 2.25, 3],
      ],
      garden: 'open',
      drive: 'front',
      paving: 'block',
      flatBacks: true,
      plot: 13.14,
      // The drive continues 2.83 m beyond the plot to the southern
      // pavement at the turning head. Leave the front setback in place.
      crossing: 1.85,
      homes: [['w172506964', 'R']],
    },
  ],
  blocks: [
    // Doors face the turning head. The group asks visitors to keep the garages clear.
    [
      'w1058191915',
      'store',
      {
        front: 3,
        eaves: 2.62,
        ridge: 2.62,
        wall: 'brick:#99715c',
        cover: 'felt',
        trim: '#d0cec6',
        garageDoor: '#656d72',
        walls: { 3: ['GGGG'] },
      },
    ],
    // The 28th Cambridge Scout Group records the rebuilt hall, front ramp,
    // gate and exits at either end on 23 January 2019.
    // https://www.28thcambridgescouts.org.uk/group/scouthut.html
    // Show the approach flush with the footpath. The ramp's slope and exact
    // setting are unknown. The public name and canopy live in blocks/w172506990.
    [
      'w172506990',
      'store',
      {
        front: 1,
        eaves: 4,
        ridge: 4,
        cover: 'felt:#73746e',
        wall: 'brick:#b4966f',
        bands: [
          [0.32, 0.19, 'brick:#875644'],
          [3.48, 0.26, 'board:#456452'],
        ],
        frame: '#e1e5df',
        trim: '#49534f',
        door: '#285344',
        head: 2.47,
        walls: { 0: ['.s.s.s.s.s.'], 1: ['.wDw.'], 2: ['.ss.ss.ss.'], 3: ['.d.L.'] },
        widths: { 1: [1, 1.3, 1.55, 1.3, 1] },
        sizes: { s: [1.53, 0.72, 2], w: [1.52, 1.24, 2] },
        paths: [
          [
            [5.52, 0],
            [5.52, -17.4],
          ],
        ],
        fences: [
          ['rail', [2.86, -9.7], [4.14, -9.7], 1.06, '#455848'],
          ['rail', [6.91, -9.7], [10.21, -9.7], 1.06, '#455848'],
        ],
      },
    ],
  ],
} satisfies StreetStudy
