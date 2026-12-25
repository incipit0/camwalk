import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// The Hills Road end of Norwich Street, and the long terrace of Bateman Street
// behind its south side.
//
// Measured: eaves, ridges, depths, chimneys and with them the party walls, from
// the Environment Agency 1 m height survey flown on 11 December 2019.
//
// Seen: gault fronts on the pavement with white painted lintels, round white
// arches over pairs of doors, boot scrapers, broad stacks and dormers in the
// taller row, the double-fronted house with its parapet, the brown infill and
// The Mews, on 30 July 2008.
// https://www.geograph.org.uk/photo/974299 /photo/974315 /photo/974342
// https://www.geograph.org.uk/photo/974320 /photo/974328 /photo/974334
// https://www.geograph.org.uk/photo/974291
// The street again on 21 August 2026. https://www.geograph.org.uk/photo/8414894
// Bateman Street: 31 houses of about 1870 with three floors over a basement, white
// bays, steps with solid sides and railings, in 2016, 2019 and 2026.
// https://www.geograph.org.uk/photo/614580 /photo/5511503 /photo/6669316
// https://www.geograph.org.uk/photo/8416112
//
// Estimates: most door colours, the walls and windows at the back, and which
// doors stand in pairs where no photograph shows them.
const gault = 'gault:#ab9a76',
  white = 'render:#ebe8de',
  brown = 'brick:#a98a66'
const doors = ['#26282a', '#33493d', '#7b2d28', '#e2ded2', '#31455c', '#8ea39a'] as const
const painted = (first: number, count: number, more: Record<number, HomeChange> = {}) =>
  Object.fromEntries(
    Array.from({ length: count }, (_, i): [number, HomeChange] => [
      i,
      { paint: doors[(first + i * 5 + (i >> 2)) % doors.length], ...more[i] },
    ])
  )

// The mapped road runs closer to the east end than the real one. The steps there
// are lower, and the last thirteen houses have no room for their railings.
const bateman = Object.fromEntries(
  Array.from({ length: 31 }, (_, i): [number, HomeChange] => [
    i,
    {
      ...(i < 10 && { eaves: 10.9, ridge: 13.2, heads: [3.9, 7.1] }),
      ...(i > 12 && { raise: 0.75 }),
      ...(i > 16 && { raise: 0.55 }),
    },
  ])
)

export default {
  // Cars stand at both kerbs in every photograph.
  parking: [
    [0, 62, 1.98, 3],
    [0, 73.5, -1.98, 5],
    [0, 84, 1.98, 1],
    [0, 95.4, 1.98, 6],
    [0, 101.2, -1.98, 0],
    [0, 107, -1.98, 4],
    [0, 118.6, 1.98, 2],
    [0, 131, -1.98, 3],
    [0, 136.8, -1.98, 7],
    [0, 143, 1.98, 5],
    [0, 157.4, 1.98, 0],
    [0, 163.4, -1.98, 1],
    [0, 183, -1.98, 6],
  ],
  homes: [
    {
      type: 'lintelRow',
      wall: gault,
      lintel: white,
      porch: 'round',
      scraper: true,
      panes: [2, 1],
      eaves: 6.2,
      ridge: 8.1,
      depth: 8.6,
      heads: [2.5, 5.45],
      lower: [[0.7, 1, 1]],
      rear: [
        [5, [4.6, 5.6, 'shed']],
        [9, 2.7],
      ],
      homes: [
        // North side. The house at the east end has a passage beside its door.
        [
          'w172026938',
          'LRLRLRLRLL',
          {
            edge: 0,
            depth: 8.4,
            ridge: 8,
            at: [6, 12, 18, 23.8, 29.9, 35.9, 41.9, 47.9, 53.9],
            each: painted(0, 10, {
              9: { passage: [0.36, 1.05, 'arch'], lower: [[0.76, 1, 1]], paint: '#31455c' },
            }),
          },
        ],
        // South side. The last six from Hills Road are taller.
        [
          'w172026934',
          'LRLRLRLRL',
          {
            edge: 18,
            depth: 8.8,
            at: [5, 10, 15.2, 20.4, 25.4, 30.4, 35.72, 40.9],
            each: painted(3, 9, { 7: { rear: [[5, [4.6, 5.6, 'shed']]] } }),
          },
        ],
        [
          'w172026956',
          'LRLRLR',
          {
            edge: 6,
            eaves: 7.2,
            ridge: 9.8,
            depth: 9,
            heads: [2.75, 6.25],
            tall: [1.75, 1.6],
            at: [6.1, 12.3, 18.4, 24.4, 30.6],
            each: painted(
              1,
              6,
              Object.fromEntries(
                [1, 2, 3, 4].map((i) => [
                  i,
                  {
                    dormers: [
                      { wide: 1.7, lights: 2, high: 1.05, up: 0.7, roof: 'flat', wall: 'zinc:#4a4d50' },
                    ],
                  },
                ])
              ) as Record<number, HomeChange>
            ),
          },
        ],
        // Three on the north side, with a white foot along the bare end wall.
        [
          'w172026947',
          'LRL',
          {
            edge: 0,
            eaves: 6.3,
            ridge: 8.5,
            depth: 7.5,
            at: [6.1, 12],
            stackIn: 0.6,
            each: {
              0: { paint: '#7b2d28' },
              1: { paint: '#e2ded2' },
              2: { paint: '#31455c' },
            },
          },
        ],
        // Double-fronted, with a white course and a parapet. The boarded gates
        // and brick walls close the gap to the three before it.
        [
          'w172026862',
          'C',
          {
            edge: 0,
            eaves: 6.7,
            ridge: 8.8,
            depth: 9.4,
            paint: '#8b2f2a',
            keystone: true,
            band: white,
            bandAt: [3.1, 6.4],
            bandHigh: 0.2,
            bandOn: 'front',
            heads: [2.55, 5.6],
            panes: [2, 2],
            lower: [
              [0.2, 1.15, 1],
              [0.8, 1.15, 1],
            ],
            upperWindows: [
              [0.2, 1.05, 1],
              [0.5, 0.95, 1],
              [0.8, 1.05, 1],
            ],
            stack: 'both',
            rear: [2.6, 3.8, 'shed'],
            fences: [
              ['wall', [-5.6, 0.15], [-4.2, 0.15], 2.2],
              ['fence', [-4.2, 0.2], [-1.3, 0.2], 2.1, '#8b2f2a'],
              ['wall', [-1.3, 0.15], [-0.1, 0.15], 2.2],
            ],
          },
        ],
        // The Mews. Two doors between bays through two floors.
        [
          'w172026900',
          'RL',
          {
            edge: 0,
            floors: 3,
            eaves: 9.2,
            ridge: 11.4,
            depth: 9.2,
            at: [6.8],
            wall: 'gault:#bfae8b',
            stack: 'none',
            scraper: false,
            heads: [2.5, 5.4],
            tall: [1.5, 1.45],
            paint: '#26282a',
            bay: {
              shape: 'canted',
              storeys: 2,
              wide: 2.3,
              out: 0.6,
              top: 'flat',
              lights: 1,
              paint: '#ebe8de',
              at: 0.66,
            },
            lower: [],
            upperWindows: [
              [0.18, 0.85, 1],
              [0.66, 1.15, 1],
            ],
            rear: [[9, [5, 6, 'shed']]],
            side: 2.6,
            each: { 1: { main: [0, 6.8], rear: 2.6, add: [{ at: [0, 4, 9.2, 17.8], wing: [5, 6, 'shed'] }] } },
          },
        ],
      ],
    },
    // Brown brick of the 1970s. A lead canopy runs over the doors and square bays
    // of two homes. The third shows windows only.
    {
      type: 'infill',
      wall: brown,
      cover: 'slate:#55585d',
      thrift: true,
      eaves: 5.8,
      ridge: 8.3,
      depth: 11.8,
      stack: 'none',
      outrigger: false,
      garden: 'paved',
      drive: 'none',
      homes: [
        [
          'w172026892',
          'RLL',
          {
            edge: 0,
            at: [6, 12],
            each: {
              0: {
                paint: '#5a3f2f',
                porch: 'canopy',
                bay: { shape: 'square', storeys: 1, wide: 2, out: 0.5, top: 'hood', lights: 3, at: 0.66 },
                lower: [],
                upperWindows: [
                  [0.25, 0.7, 1],
                  [0.68, 1.3, 2],
                ],
              },
              1: {
                paint: '#33493d',
                porch: 'canopy',
                bay: { shape: 'square', storeys: 1, wide: 2, out: 0.5, top: 'hood', lights: 3, at: 0.66 },
                lower: [],
                upperWindows: [
                  [0.25, 0.7, 1],
                  [0.68, 1.3, 2],
                ],
              },
              2: {
                doorStyle: 'none',
                porch: 'none',
                lower: [[0.72, 0.75, 1, 2.6, 2]],
                upperWindows: [
                  [0.3, 0.65, 1],
                  [0.72, 0.65, 1],
                ],
              },
            },
          },
        ],
      ],
    },
    // Bateman Street from the west. The first ten are narrower and lower.
    {
      type: 'tallTownRow',
      wall: 'gault:#9f8f6e',
      lintel: white,
      porch: 'round',
      keystone: true,
      raise: 1.05,
      depth: 8.8,
      eaves: 11.5,
      ridge: 13.9,
      heads: [3.95, 7.5],
      tall: [2, 1.8],
      panes: [1, 1],
      flatBacks: true,
      outrigger: false,
      rear: 6.2,
      cellar: [],
      bay: {
        shape: 'canted',
        storeys: 1,
        wide: 2.7,
        out: 0.75,
        top: 'hip',
        lights: 1,
        paint: '#ebe8de',
        at: 0.68,
      },
      lower: [],
      upperWindows: [
        [0.2, 0.95, 1],
        [0.68, 1.1, 1],
      ],
      road: 'w45829686',
      homes: [
        [
          'w172026948',
          'R'.repeat(31),
          {
            edge: 0,
            at: Array.from(
              { length: 30 },
              (_, i) => +(i < 10 ? (i + 1) * 5.95 : 59.5 + (i - 9) * 6.633).toFixed(2)
            ),
            each: painted(2, 31, bateman),
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
