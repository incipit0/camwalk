import type { BlockOptions } from '../homeBlocks'
import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Clare Street, both sides of Hale Street, and the houses of Victoria Road which
// back on to Castle Park. The offices of Castle Park are here too.
//
// Seen:
// Clare Street: conservation area appraisal of June 2012, page 25. Gault brick, red
//   courses and cornice, stone bays under battlements, two lights with a stone
//   mullion over each bay, round fanlights, small front gardens. The Red House
//   opposite Hale Street is red brick with a timbered gable to the road.
//   https://www.greatercambridgeplanning.org/media/1616/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
//   The doors stand in pairs in an agent's view of this row, looked up in December
//   2026: https://www.rightmove.co.uk/properties/87841698
// Hale Street: the same appraisal. No front gardens, some white stone heads and
//   some red brick, iron boot scrapers.
// Victoria Road: party lines and front gardens on the plan in the brochure of the
//   offices behind it (November 2024). Brick, brown tiles and small panes follow the
//   north-west half of the row, see w136023194.ts. The appraisal dates it between 1926
//   and 1939.
//
// Castle Park: owner's brochures and plan, November 2024 and July 2025, and the maker of
//   the new signs and porches. Buff or pink brick, orange heads, dark frames, a glazed
//   top storey, hipped roofs with a square cap, black porches with a white number.
//   https://cdn.novaloca.com/docs/793_182990_33892655-da7f-477b-bfd7-bf79ac1b0a55.pdf
//   https://www.signbox.co.uk/case-studies/castle-yard-cambridge/
// Castle Court: brick, dark red frames and tall glazed bays in an agent's view, and the
//   committee report of June 2016 on its student rooms.
//   https://democracy.cambridge.gov.uk/documents/s34234/150555FUL%20-%20Report.pdf
//
// Measured: eaves, ridges, rear wings, loft boxes and the stacks, which give the
// party lines, from the Environment Agency 1 m height survey flown on 11 December
// 2019. The Red House is number 11, which fits ten houses south of it.
//
// The mapped fronts of Clare Street stand a little over the drawn footway. They are
// set back here by the depth of the small gardens.
//
// Estimates: which house has which paint, every rear wall, the lower half of the
// Red House, the doors of Hale Street and Victoria Road, the number of windows of the
// offices, the brick of numbers 7 and 8, every wall of Castle Court on this side.
const pale = 'gault:#c2b189',
  grey = 'gault:#a8997a',
  red = 'brick:#94604c'
const ink = '#26282a',
  navy = '#2c3b52',
  green = '#39513f',
  oxblood = '#6b2c27',
  sage = '#7e9180'
const box: HomeChange = { loft: ['box'] }

const buff = 'gault:#b99f70',
  rust = 'brick:#a8573c',
  pink = 'brick:#a06f5a',
  steel = '#2f3336'
/** Castle Park: brick storeys below a band of glass, and slates on a wide pale soffit. */
const office: BlockOptions = {
  roof: 'hip',
  overhang: 1,
  wall: buff,
  upper: 'zinc:#4a4f52',
  lintel: rust,
  sill: '#a4583d',
  bands: [],
  trim: '#d9d5c8',
  gutter: steel,
  frame: steel,
  canopy: 'none',
  paths: false,
  pitch: 2.9,
  gablePosts: false,
  sizes: { w: [1.15, 1.2, 1], W: [2.1, 1.2, 2], D: [2, 2.4, 2], X: [9, 1.7, 3] },
}
const three: BlockOptions = {
  ...office,
  floors: 3,
  ground: 3.95,
  storey: 3.75,
  street: ['X', 'w', 'w'],
  usual: ['X', 'w', 'w'],
}
const four: BlockOptions = {
  ...office,
  floors: 4,
  ground: 3.95,
  storey: 3.75,
  street: ['X', 'w', 'w'],
  usual: ['X', 'w', 'w'],
}

export default {
  footway: 1.2,
  homes: [
    // South-west side from St Luke's Street, numbers 1 to 10.
    {
      type: 'battlementVilla',
      thrift: true,
      edge: 1,
      setBack: 1.55,
      eaves: 5.9,
      ridge: 8,
      wall: pale,
      stackWall: grey,
      gardenWall: pale,
      band: red,
      bandAt: [3.5, 5.3],
      bandHigh: 0.15,
      bandOn: 'front',
      dentil: red,
      cogged: 'eaves',
      doorStyle: 'half',
      divider: 'wall',
      heads: [2.65, 5.25],
      tall: [1.6, 1.5],
      outrigger: { two: 3.4, one: 1.6, eaves: 4.7, ridge: 5.7 },
      homes: [
        [
          'w144217587',
          'RLRLRL',
          {
            each: {
              0: { ...box, paint: navy },
              1: { ...box, paint: ink },
              2: { ...box, paint: green },
              3: { ...box, paint: oxblood },
              4: { paint: ink },
              5: { ...box, paint: sage },
            },
          },
        ],
        [
          'w144217593',
          'RLRL',
          {
            each: { 0: { paint: ink }, 1: { ...box, paint: oxblood }, 2: { paint: sage }, 3: { paint: navy } },
          },
        ],
        // North-west of the Red House, from number 12.
        [
          'w144217600',
          'RLRL',
          { each: { 0: { ...box, paint: green }, 1: { paint: ink }, 2: { paint: ink }, 3: { paint: navy } } },
        ],
        [
          'w144217603',
          'RLRLR',
          {
            each: {
              0: { ...box, paint: ink },
              1: { paint: sage, loft: ['light'] },
              2: { ...box, paint: navy },
              3: { paint: oxblood },
              4: { paint: green },
            },
          },
        ],
      ],
    },
    // The Red House. The taller half has its gable to the road.
    {
      type: 'gabledVilla',
      edge: 3,
      setBack: 0.6,
      depth: 7.4,
      main: [0, 4.9],
      eaves: 5.4,
      ridge: 7.9,
      wall: red,
      stackWall: red,
      gardenWall: red,
      band: 'render:#ddd0b0',
      bandAt: [2.95],
      bandHigh: 0.14,
      doorStyle: 'half',
      heads: [2.55, 5],
      tall: [1.6, 1.35],
      crested: true,
      bay: { storeys: 1, top: 'flat', at: 0.46, wide: 2.4, out: 0.6 },
      gables: [
        {
          at: 0.5,
          wide: 4.86,
          out: 0.12,
          top: 7.95,
          low: 5.35,
          wall: 'render:#e4ded0',
          timber: '#3a322c',
          window: [1.1, 2],
        },
      ],
      upperWindows: [[0.5, 1.7, 2]],
      side: {
        eaves: 4.2,
        ridge: 6,
        roof: 'lean',
        walls: { front: { lower: [[0.5, 1.2, 2]] } },
      },
      rear: [5, 5.9, 'gable'],
      stack: 'door',
      homes: [['w144217596', 'L', { paint: green }]],
    },

    // Hale Street, east side. The survey puts this row a little farther back.
    {
      type: 'lintelRow',
      road: 'w148815870',
      edge: 2,
      setBack: 0.5,
      eaves: 5.4,
      ridge: 7.4,
      wall: grey,
      stackWall: grey,
      scraper: true,
      outrigger: { two: 2.2, one: 1.6, eaves: 4.4, ridge: 5.4 },
      homes: [
        [
          'w144223440',
          'RLRLRLRLRL',
          {
            each: {
              0: { paint: navy },
              1: { paint: ink },
              2: { paint: oxblood, coat: 'painted:#e4ded0' },
              3: { paint: green },
              4: { paint: sage },
              5: { paint: navy },
              6: { paint: ink },
              7: { paint: oxblood },
              8: { paint: green, coat: 'painted:#e4ded0' },
              9: { paint: ink },
            },
          },
        ],
      ],
    },
    // West side. The house at the corner of Clare Street is only half as deep.
    {
      type: 'redArchRow',
      road: 'w148815870',
      edge: 2,
      eaves: 5.2,
      ridge: 7.3,
      wall: grey,
      stackWall: grey,
      scraper: true,
      outrigger: { two: 1.8, one: 1.6, eaves: 4.3, ridge: 5.2 },
      homes: [
        [
          'w144223437',
          'RLRLRLRLRL',
          {
            each: {
              0: { paint: green, depth: 4, eaves: 4.6, ridge: 5.9, outrigger: false, stack: 'none' },
              1: { paint: ink },
              2: { paint: navy },
              3: { paint: ink },
              4: { paint: oxblood },
              5: { paint: green },
              6: { paint: sage },
              7: { paint: ink },
              8: { paint: navy },
              9: { paint: oxblood },
            },
          },
        ],
      ],
    },

    // Victoria Road above the lane to the offices, the same terrace as the six houses
    // nearer Histon Road.
    {
      type: 'flatFront',
      thrift: true,
      road: 'w1058940399',
      edge: 2,
      eaves: 6.2,
      ridge: 9.1,
      depth: 7.8,
      wall: 'gault:#b5a077',
      stackWall: 'gault:#b5a077',
      gardenWall: 'gault:#b5a077',
      cover: 'plain:#5b4a3f',
      crest: '#6a5245',
      glazing: 'sash',
      panes: [3, 2],
      frame: '#eeece4',
      arch: 'gauged',
      lintel: 'gault:#c0ac80',
      stack: 'far',
      pots: 4,
      outrigger: { one: 2.6 },
      footway: 6.1,
      garden: 'wall',
      divider: 'wall',
      homes: [
        [
          'w136632866',
          'RLRLRL',
          {
            each: {
              0: { paint: navy },
              1: { paint: ink },
              2: { paint: oxblood },
              3: { paint: green },
              4: { paint: ink },
              5: { ...box, paint: navy },
            },
          },
        ],
      ],
    },
    // The pair on the other side of the lane, behind long front gardens.
    {
      type: 'lintelRow',
      road: 'w386808585',
      edge: 6,
      eaves: 5.4,
      ridge: 7.2,
      depth: 6,
      wall: grey,
      stackWall: grey,
      garden: 'fence',
      fill: true,
      rear: [2.6, 3.6],
      outrigger: false,
      homes: [['w136632851', 'LR', { each: { 0: { paint: ink }, 1: { paint: green } } }]],
    },
    // Shop at number 237. Its short end meets the pavement.
    {
      type: 'shopRow',
      road: 'w386808585',
      edge: 2,
      eaves: 5.4,
      ridge: 6.9,
      ridges: 'across',
      wall: 'painted:#e4ded0',
      stack: 'none',
      doorStyle: 'none',
      shop: { paint: '#2f3f57', door: 'left' },
      upperWindows: [[0.5, 1, 1]],
      outrigger: false,
      homes: [['w136632864', 'L']],
    },
  ],
  blocks: [
    // Abacus House, number 4. Two squares with a small square cap on each roof.
    [
      'w48439096',
      'courtFlats',
      {
        ...three,
        front: 7,
        eaves: 10.8,
        ridge: 13,
        crown: 5.2,
        bars: [
          { at: [0, 16.3, 0, 16.6] },
          { at: [-5.9, 11.6, 20.2, 36.9] },
          { at: [0, 11.6, 8, 28], roof: 'gable', ridges: 'across', crown: undefined, ridge: 13 },
          { at: [5.2, 11.2, 5.3, 11.3], eaves: 13.2, ridge: 13.9, crown: undefined },
          { at: [-0.2, 5.8, 25.5, 31.5], eaves: 13.2, ridge: 13.9, crown: undefined },
        ],
        walls: { 2: ['XXXXXX', 'wWwwWw', 'wwwDWw'] },
      },
    ],
    // Poseidon House, number 5. Three squares in steps.
    [
      'w48439144',
      'courtFlats',
      {
        ...four,
        front: 11,
        eaves: 14.1,
        ridge: 16.4,
        crown: 5.4,
        bars: [
          { at: [0, 17.1, 0, 16.9] },
          { at: [4.5, 22, 10, 31.7] },
          { at: [9.9, 27.2, 24.5, 41.7] },
          { at: [5.5, 11.5, 5.5, 11.5], eaves: 16.6, ridge: 17.2, crown: undefined },
          { at: [10.2, 16.2, 17.8, 23.8], eaves: 16.6, ridge: 17.2, crown: undefined },
          { at: [15.5, 21.5, 30.1, 36.1], eaves: 16.6, ridge: 17.2, crown: undefined },
        ],
        gablets: [
          [11, 0.5, 6.2, 1.4],
          [5, 0.5, 6.2, 1.4],
        ],
        walls: { 2: ['XXXXX', 'WwwwW', 'wDwwW'] },
      },
    ],
    // Godwin House, number 7, and number 8, a smaller square of the same height.
    [
      'w48439189',
      'courtFlats',
      {
        ...three,
        front: 3,
        eaves: 10,
        ridge: 12.1,
        crown: 4.8,
        storey: 3.4,
        ground: 3.6,
        wall: pink,
        bars: [
          { at: [0, 17.3, 0, 15] },
          { at: [5.7, 11.7, 4.3, 10.3], eaves: 12.3, ridge: 12.9, crown: undefined },
        ],
        walls: { 3: ['XXXXXX', 'wWwwWw', 'wWDwWw'] },
      },
    ],
    [
      'w48629921',
      'courtFlats',
      {
        ...three,
        front: 3,
        eaves: 10.1,
        ridge: 12.2,
        crown: 4.8,
        storey: 3.4,
        ground: 3.6,
        wall: pink,
        bars: [
          { at: [-0.2, 15.2, 0, 14.5] },
          { at: [4.6, 10.6, 4.3, 10.3], eaves: 12.4, ridge: 13, crown: undefined },
        ],
        walls: { 3: ['XXXXX', 'wWwWw', 'wWDWw'] },
      },
    ],
    // Sheraton House, number 9.
    [
      'w48439209',
      'courtFlats',
      {
        ...four,
        front: 3,
        eaves: 13.2,
        ridge: 15.1,
        crown: 4.5,
        ground: 3.6,
        storey: 3.55,
        wall: pink,
        bars: [
          { at: [0, 15.6, 0, 14.8] },
          { at: [-13.9, 1.5, 5.7, 21.5] },
          { at: [-27.4, -12.1, 11.8, 28.3] },
          { at: [5, 10.6, 4.6, 10.2], eaves: 15.2, ridge: 15.8, crown: undefined },
          { at: [-9, -3.4, 10.8, 16.4], eaves: 15.2, ridge: 15.8, crown: undefined },
          { at: [-22.5, -16.9, 17.1, 22.7], eaves: 15.2, ridge: 15.8, crown: undefined },
        ],
        walls: { 3: ['XXXXX', 'wWwWw', 'wDwWw'] },
      },
    ],
    // Park House, number 6. A long low range and a taller square at its street corner.
    [
      'w48439224',
      'courtFlats',
      {
        ...office,
        front: 1,
        floors: 2,
        eaves: 6.8,
        ridge: 9.1,
        bars: [
          { at: [-8, 30.5, 0, 13.7] },
          { edge: 13, deep: 26 },
          { at: [1.8, 12.6, 4, 15.7], ridges: 'across', roof: 'gable', ridge: 8.6 },
          { at: [26, 31.9, 2.6, 10.3], ridges: 'along', ridge: 8 },
          { at: [-15.2, -4.6, -12.6, -2], eaves: 9.4, ridge: 11.2 },
        ],
        storey: 3.7,
        ground: 3.9,
        street: ['X', 'w'],
        usual: ['X', 'w'],
        walls: { 1: ['XXXXXXXXXX', 'wwWwDWwwWw'] },
      },
    ],
    // Black Horse House, one side of Castle Court. Student rooms since 2016, so it has
    // no search result. Glazed stairs stand between the range and its low ends.
    [
      'w48676245',
      'studentRooms',
      {
        front: 2,
        floors: 5,
        ground: 3.2,
        storey: 3.15,
        eaves: 15.8,
        ridge: 17.7,
        roof: 'hip',
        parapet: 0,
        overhang: 0.9,
        bars: [
          { at: [10.4, 59.7, -0.1, 15.4] },
          { at: [6.2, 10.5, -0.1, 12], roof: 'flat', eaves: 17.4 },
          { at: [59.6, 63.9, -0.1, 12], roof: 'flat', eaves: 17.4 },
          { at: [-1, 6.3, -1, 16], roof: 'flat', eaves: 3.1 },
          { at: [63.8, 71, -1, 16], roof: 'flat', eaves: 3.1 },
        ],
        wall: buff,
        upper: buff,
        trim: '#6e2f30',
        gutter: '#4b2526',
        frame: '#7a3233',
        lintel: buff,
        door: '#4c5a50',
        bay: [2.3, 0.7],
        sizes: { w: [0.95, 1.35, 1], W: [2.6, 1.3, 4], C: [2.2, 1.6, 3], L: [2.2, 2.1, 2] },
        pitch: 2.9,
        walls: {
          2: ['.XWCWWWWCWWWWCWWWWCX.', '.XwCwwwwCwwwwCwwwwCX.', 'LX.....L.....L.....XL'],
        },
        widths: { 2: [6.2, 4.3, ...Array<number>(17).fill(2.9), 4.3, 6.2] },
        usual: ['W', 'w', '.'],
      },
    ],
    // Substation beside number 9.
    [
      'w904318729',
      'store',
      { front: 3, eaves: 3.2, wall: pink, parapet: 0.15, trim: '#a9a493', street: ['L'], door: '#4c5a50' },
    ],
  ],
} satisfies StreetStudy
