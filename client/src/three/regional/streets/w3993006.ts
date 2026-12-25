import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Victoria Road between Green's Road and Mitcham's Corner: Nos. 1 to 29 on the
// south side, Nos. 28 to 34, the shop at No. 52 and the bungalows at the gate of
// the Cambridge Victoria Homes on the north side.
//
// Seen:
// South side: https://www.geograph.org.uk/photo/5219885 (June 2016)
// Nos. 34, 2 and 4: https://www.geograph.org.uk/photo/5504025 (April 2017)
// Nos. 5 and 6 at the gate: https://www.geograph.org.uk/photo/5116076 and
//   https://www.geograph.org.uk/photo/5116107 (April 2016),
//   https://www.geograph.org.uk/photo/5219890 (June 2016)
// Nos. 1 and 3 beside them: https://www.geograph.org.uk/photo/6666970
//   (September 2019)
// No. 52: https://www.geograph.org.uk/photo/4475240 (March 2015). The salon is
//   still there: https://www.cambridgebeauty.co.uk/ offers vouchers for Christmas
//   2026 at this address.
// The conservation area appraisal of 2012 dates the homes at the gate to 1927
// and calls Nos. 28 to 34 polychromatic brick.
//
// Measured: eaves, ridges, the taller middle of the south side, its set-back
// and the valley behind the front of No. 52, from the Environment Agency 1 m
// height survey flown on 11 December 2019.
// Estimates: party lines and doors on the south side west of No. 13, Nos. 28 to
// 32, coat colours, every rear wall and the yard buildings.
const gault = 'gault:#a08e6b',
  yellow = 'gault:#c3b183',
  red = 'brick:#85564a',
  tile = 'plain:#7a4f42',
  stone = 'render:#e6e0d0'
const low: HomeChange = { eaves: 5.9, ridge: 8, depth: 7.6 }
/** Three storeys behind a railed area. */
const tall = (change: HomeChange): HomeChange => ({
  floors: 3,
  setBack: 1.3,
  depth: 8.6,
  eaves: 8.3,
  ridge: 11.7,
  heads: [2.8, 5.5],
  raise: 0.33,
  garden: 'rail',
  ...change,
})
const middle: HomeChange = {
  setBack: 1.5,
  depth: 8.4,
  eaves: 7.2,
  ridge: 9.5,
  heads: [2.8, 5.9],
  tall: [1.75, 1.75],
  raise: 0.33,
  garden: 'rail',
}
/** Rooms across the back, as deep as the map has them. */
const rooms = (two: number): HomeChange => ({
  outrigger: { side: 'both', two, eaves: 4.7, ridge: 5.4, roof: 'gable' },
})
/** Hairdressers in 2016 and on the map since. Left unnamed. */
const shop: HomeChange = { lower: [], shop: { paint: '#33383b', door: 'left' } }
/** Wing towards the road with a wide white window, under a half-timbered gable. */
const timbered = (at: number, wide: number, out: number): HomeChange => ({
  front: { eaves: 2.5, wall: red, walls: { front: { lower: [[0.5, 2.2, 4]] } } },
  gables: [{ at, wide, out, top: 4.7, low: 2.6, wall: 'render:#eceae0', timber: '#6d6156' }],
})

export default {
  homes: [
    // South side from Mitcham's Corner. The three-storey houses stand back
    // behind railings. Every house names a `setBack`, or the mapped outline
    // would stay solid in front of theirs.
    {
      type: 'lintelRow',
      edge: [18, 20],
      setBack: 0.01,
      eaves: 5.9,
      ridge: 8,
      depth: 7.6,
      wall: gault,
      lintel: stone,
      heads: [2.55, 5.2],
      panes: [2, 1],
      homes: [
        [
          'w176494086',
          'RRLRLRLRLRLRLRL',
          {
            at: [6.2, 10.4, 15.2, 20, 24.8, 29.8, 34.8, 41.4, 46.2, 51, 55.8, 60.6, 65.4, 70.2],
            each: {
              0: {
                outrigger: { two: 1.3, wide: 3.8, eaves: 4.7, ridge: 5.4, roof: 'gable' },
                eaves: 6.7,
                ridge: 8.8,
                wall: yellow,
                band: stone,
                bandAt: [3.2],
                heads: [2.6, 5.6],
                tall: [1.85, 1.8],
                doorStyle: 'none',
                lower: [
                  [0.28, 1, 1],
                  [0.74, 1, 1],
                ],
                upperWindows: [
                  [0.28, 1, 1],
                  [0.74, 1, 1],
                ],
              },
              // Narrow newer house in mottled brick.
              1: {
                ...rooms(7.1),
                eaves: 7.3,
                ridge: 8.8,
                floors: 2,
                wall: 'gault:#bb9f78',
                heads: [2.6, 5.4],
                stack: 'none',
                paint: '#a8322c',
                lower: [[0.7, 0.95, 1]],
                upperWindows: [
                  [0.22, 0.75, 1],
                  [0.7, 0.95, 1],
                ],
              },
              2: tall({
                wall: yellow,
                bay: {
                  shape: 'square',
                  storeys: 2,
                  wide: 2.3,
                  out: 0.7,
                  top: 'flat',
                  lights: 2,
                  paint: '#e6e2d6',
                },
                lower: [],
                paint: '#33453a',
              }),
              3: tall({
                bay: {
                  shape: 'canted',
                  storeys: 1,
                  wide: 2.2,
                  out: 0.7,
                  top: 'hip',
                  lights: 1,
                  paint: '#e6e2d6',
                },
                lower: [],
                paint: '#26313d',
              }),
              4: tall({ coat: 'render:#ece8dc', dormers: [[0.5, 1.4, 2]], porch: 'round', paint: '#7d2c2b' }),
              5: { ...middle, porch: 'round', paint: '#26313d' },
              6: { ...middle, porch: 'round', paint: '#2b3f63' },
              // Stands forward with a bare gable towards the railings.
              7: {
                ...rooms(4.2),
                eaves: 7.2,
                ridge: 9.3,
                depth: 7.8,
                heads: [2.6, 5.7],
                paint: '#2f6aa0',
                panes: [2, 2],
              },
              8: { ...low, ...rooms(4.3), coat: 'painted:#ece8dc', paint: '#33453a' },
              9: { ...low, ...rooms(4.2), ...shop, wall: 'gault:#8f8069' },
              10: { ...low, ...rooms(6.7), coat: 'painted:#ece8dc', paint: '#26313d' },
              11: { ...low, ...rooms(6.8), paint: '#7d2c2b' },
              12: {
                ...low,
                outrigger: { side: 'left', two: 3.9, wide: 4, eaves: 4.7, ridge: 5.4, roof: 'gable' },
                ridge: 7.7,
                coat: 'render:#d9d6cd',
                paint: '#2b3f63',
              },
              13: { ...low, outrigger: { two: 2.4 }, wall: 'gault:#8f8069', paint: '#33453a' },
              14: {
                ...low,
                outrigger: { side: 'far', two: 2.3, wide: 1.62, eaves: 4.7, ridge: 5.4, roof: 'gable' },
                ...shop,
                coat: 'painted:#ece8dc',
              },
            },
          },
        ],
      ],
    },
    // Nos. 34 to 28: yellow brick with red and dark patterns over basements.
    {
      type: 'stoneBayRow',
      edge: 7,
      depth: 9,
      eaves: 6.2,
      ridge: 8.8,
      wall: yellow,
      sides: yellow,
      lintel: red,
      arch: 'segment',
      band: red,
      bandAt: [2.95, 3.75, 5.75],
      bandHigh: 0.2,
      dentil: red,
      quoins: red,
      raise: 0.6,
      cellar: [[0.68, 1]],
      heads: [2.85, 5.6],
      bay: { shape: 'square', wide: 2.1, out: 0.7, lights: 2, paint: '#efede6', base: yellow },
      stackWall: yellow,
      crest: '#8f4c3a',
      paint: '#2b3f63',
      garden: 'rail',
      gardenWall: yellow,
      rear: [4.9, 5.6, 'gable'],
      homes: [
        [
          'w162295176',
          'RRLR',
          {
            at: [7.2, 12, 16.7],
            each: {
              0: {
                eaves: 7,
                ridge: 9.7,
                heads: [3.05, 6.1],
                bay: { wide: 3 },
                upperWindows: [
                  [0.2, 0.9, 1],
                  [0.52, 0.9, 1],
                  [0.78, 0.9, 1],
                ],
                dormers: [
                  { at: 0.5, wide: 1.5, lights: 2, high: 0.9, up: 0.7, roof: 'gable', wall: 'board:#e4e0d2' },
                ],
              },
              1: { paint: '#33453a' },
              2: { paint: '#26313d' },
              3: { paint: '#7d2c2b' },
            },
          },
        ],
      ],
    },
    // Red bungalows at the gate, each with a timbered wing and a slim veranda.
    {
      type: 'bungalow',
      eaves: 2.75,
      ridge: 4.95,
      roof: 'gable',
      wall: red,
      cover: tile,
      crest: '#7a4f42',
      frame: '#f0efe8',
      glazing: 'bars',
      porch: 'canopy',
      hood: '#eceae3',
      bay: false,
      stack: 'both',
      stackWall: red,
      pots: 1,
      garden: 'wall',
      gardenWall: red,
      paint: '#eceae3',
      drive: 'none',
      homes: [
        [
          'w162250155',
          'R',
          {
            edge: [5, 1],
            depth: 5.3,
            lower: [[0.35, 1.5, 3]],
            ...timbered(0.194, 4, 1.35),
          },
        ],
        [
          'w162250148',
          'L',
          {
            edge: [5, 1],
            depth: 5.4,
            lower: [[0.38, 1.5, 3]],
            ...timbered(0.762, 5, 1.6),
          },
        ],
      ],
    },
    // One pair with a wide brick arch over both doors.
    {
      type: 'bungalow',
      edge: 5,
      depth: 7.9,
      eaves: 2.8,
      ridge: 5.7,
      roof: 'gable',
      wall: red,
      cover: tile,
      crest: '#7a4f42',
      frame: '#f0efe8',
      glazing: 'bars',
      porch: 'arch',
      lower: [],
      bay: { shape: 'canted', storeys: 1, wide: 2.3, out: 0.35, top: 'flat', lights: 3 },
      stack: 'far',
      stackWall: red,
      pots: 1,
      paint: '#d9d8d0',
      garden: 'wall',
      gardenWall: red,
      drive: 'none',
      rear: 2.7,
      homes: [
        ['w176495676', 'R'],
        ['w176495677', 'L'],
      ],
    },
    // The later pair has concrete tiles and a small gable over each bay.
    {
      type: 'bungalow',
      edge: 3,
      depth: 8.2,
      eaves: 2.7,
      ridge: 5.1,
      roof: 'gable',
      wall: red,
      cover: 'concrete:#66524a',
      crest: '#5c4a42',
      frame: '#f0efe8',
      glazing: 'plain',
      porch: 'none',
      bay: { shape: 'square', storeys: 1, wide: 2.4, out: 0.9, top: 'gable', gable: red, base: red, lights: 3 },
      stack: 'far',
      stackWall: red,
      pots: 1,
      paint: '#7d2c2b',
      garden: 'wall',
      gardenWall: red,
      drive: 'none',
      homes: [
        ['w176495678', 'L'],
        ['w176495679', 'R'],
      ],
    },
    {
      type: 'shopRow',
      edge: 5,
      depth: 4.4,
      eaves: 5.1,
      ridge: 6.6,
      wall: 'gault:#8f8069',
      sides: 'gault:#8f8069',
      lintel: 'render:#e9e6dc',
      doorStyle: 'none',
      paint: '#a8322c',
      heads: [2.4, 4.75],
      upperWindows: [
        [0.27, 1.6, 2],
        [0.73, 1.6, 2],
      ],
      shop: {
        paint: '#ece9e0',
        fascia: '#ece9e0',
        door: 'middle',
        stall: 0.45,
        text: 'HOUSE OF BEAUTY',
        ink: '#3a3d40',
      },
      rear: [
        [6.4, { eaves: 5.2, ridge: 7.3, roof: 'cross' }],
        [6, 2.6],
      ],
      homes: [['w166456165', 'C']],
    },
    {
      type: 'shed',
      edge: 0,
      eaves: 3.2,
      ridge: 4.9,
      wall: gault,
      cover: 'slate:#66686c',
      homes: [['w162295177', 'C']],
    },
  ],
  // Electricity substation beside the empty store at the corner.
  blocks: [
    [
      'w496693319',
      'store',
      { front: 1, eaves: 4.05, wall: 'brick:#7d5145', walls: { 1: ['.LL.'] }, usual: ['.'], door: '#4a4d50' },
    ],
  ],
} satisfies StreetStudy
