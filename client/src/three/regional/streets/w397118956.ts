import type { HomeChange, HomeType } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Lilywhite Drive, 2015 to 2017 on the former ground of Cambridge City Football Club, and the
// row of five at the end of Green's Road which backs on to it.
// Storeys, brick, flat roofs and metal bays, though in another layout: committee report on
//   application 12/1211/FUL, 6 February 2013,
//   https://democracy.cambridge.gov.uk/documents/s16948/121211FUL%20-%20Report.pdf
// Fronts of the three-storey row of number 26: sales particulars, June 2019,
//   https://media.onthemarket.com/properties/7054044/992934314/document-0.pdf
// Front and back of the two-storey row beside Green's Road: Rightmove 174790199, 2026.
// All rows from the air, with the notches of their fronts and terraces: Rightmove 174002846, 2026.
// Eaves come from the Environment Agency height survey of 11 December 2019. It has gaps here, so the
// rows without a height follow those of the same kind.
// Estimated: depth of the notches in the rows which the map draws as plain oblongs, the fronts of the
// row on the north-west side and of the two towards the lawn, which no photograph shows square on,
// and the length of the stores. In Green's Road all but the height and the buff brick is an estimate.
type Row = HomeChange & { type: HomeType }
type Door = 'L' | 'R'
type Home = [id: string, door: Door, wide: number, store?: number]

const oak = '#80603c',
  metal = '#5a5d5f',
  dark = '#2f3a42',
  brown = 'brick:#6b5a50',
  bronze = 'zinc:#7f7466'
const estate: Row = {
  type: 'cubeTown',
  // Windows of the top storey are named as those of a gable, because they differ from the first floor.
  floors: 2,
  parapet: 0.25,
  wall: brown,
  upper: 'gault:#b8a48b',
  split: 2.75,
  cover: 'felt:#8b9296',
  trim: metal,
  gutter: dark,
  frame: dark,
  sill: dark,
  heads: [2.4, 5.2],
  tall: [1.15, 2.1],
  lower: [],
  porch: 'hood',
  hood: '#7d7365',
  doorStyle: 'tall',
  paint: oak,
  juliet: dark,
  pipes: 'stack',
  flatBacks: true,
  footway: 3.45,
  garden: 'open',
  drive: 'full',
  paving: 'tarmac',
}
const low: Row = { ...estate, eaves: 6.15, ridge: 6.15 },
  high: Row = { ...estate, eaves: 9.35, ridge: 9.35 }
const top = { low: 6.4, high: 9.6 }

const patio = {
  lower: [[0.5, 2.3, 3, 2.25, 2.1] as [number, number, number, number, number]],
  upper: [
    [0.26, 0.7, 1],
    [0.74, 0.7, 1],
  ] as [number, number, number][],
}
/** Kitchen window and the tall one above it in the half which stands forward, beside the front door. */
const room = (door: Door) => {
  const at = (n: number) => (door === 'R' ? n : 1 - n)
  return {
    lower: [[at(0.62), 1.5, 1] as [number, number, number]],
    upper: [[at(0.58), 0.8, 1] as [number, number, number]],
  }
}
/** Stores of two homes back to back on the party line, from V to the street. */
const store = (l: number, r: number, end: number, eaves = 1.7): NonNullable<HomeChange['add']>[number] => {
  const doors = {
    lower: [
      [0.28, 1.5, 0],
      [0.74, 1.5, 0],
    ] as [number, number, number][],
  }
  return {
    at: [l, r, -end, -0.95],
    wing: {
      eaves,
      wall: brown,
      paint: oak,
      trim: dark,
      walls: { front: {}, rear: {}, left: doors, right: r - l > 1 ? doors : {} },
    },
  }
}
/** A narrow house. Its front stands back beside the door by `back` metres. */
function narrow([id, door, wide, end]: Home, tall: number, back: number, more: HomeChange = {}, high?: number) {
  const half = wide / 2,
    right = door === 'R'
  const change: HomeChange = {
    door: half - 0.6,
    ...more,
    add: [
      {
        at: right ? [0, half, -back, 0] : [half, wide, -back, 0],
        wing: { eaves: tall, walls: { front: room(door), left: {}, right: {} } },
      },
      ...(end ? [store(wide - 0.8, wide + 0.8, end, high)] : []),
      ...(more.add ?? []),
    ],
  }
  return [id, door, change] as [string, string, HomeChange]
}
const slim: HomeChange['upperWindows'] = [[0.2, 0.4, 1, 5.2, 1.84]]

/**
 * A wide house: garage and large windows beside a half which stands forward over the front door. The
 * path ends beside that door, because the walls of the forward half are in front of the house.
 */
function broad([id, door, wide]: Home, more: HomeChange = {}) {
  const half = wide / 2,
    right = door === 'R'
  const change: HomeChange = {
    door: half - 0.6,
    ...more,
    add: [
      {
        at: right ? [0, half, -1.1, 0] : [half, wide, -1.1, 0],
        wing: {
          eaves: top.high,
          paint: oak,
          walls: {
            front: { door: right ? 0.6 : 0.4, upper: [[right ? 0.64 : 0.36, 0.45, 1, 5.2, 1.84]] },
            left: { gable: right ? [] : [[0.5, 0.5, 1, 8.2, 1.84]] },
            right: { gable: right ? [[0.5, 0.5, 1, 8.2, 1.84]] : [] },
          },
        },
      },
      {
        at: right ? [0.1, half, -2, -1.1] : [half, wide - 0.1, -2, -1.1],
        wing: { eaves: 2.66, open: 2.5, wall: bronze, trim: '#7d7365' },
      },
      ...(more.add ?? []),
    ],
  }
  return [id, door, change] as [string, string, HomeChange]
}
/** Garage, living room and bedroom in the half which stands back. */
const wideFront: HomeChange = {
  doorStyle: 'none',
  porch: 'none',
  lower: [[0.24, 2.4, 0]],
  upperWindows: [[0.27, 1.9, 3, 5.2, 2.1]],
  gableWindows: [[0.31, 0.9, 1, 8.2, 2.1]],
  walls: { rear: { ...patio, gable: [[0.5, 1.6, 2, 8.2, 2.1]] }, left: {}, right: {} },
}

/** Top storey half as deep as the house, with a terrace on the two floors behind it. */
const terrace = {
  windows: {
    gable: [
      [0.32, 1.7, 3, 8.2, 2.1],
      [0.76, 0.7, 1, 8.2, 2.1],
    ] as [number, number, number, number, number][],
  },
  rooms: { eaves: 6.35, walls: { rear: patio, left: {}, right: {} } },
}
const towardsLawn = (home: Home, deep: number, more: HomeChange['add'] = [], plot?: number) =>
  narrow(home, top.high, 0.95, {
    ...(plot && { plot }),
    walls: { rear: terrace.windows, left: {}, right: {} },
    add: [{ at: [0, home[2], 3.95, deep - 0.95], wing: terrace.rooms }, ...more],
  })
/** Metal box with a window on the end wall, over open ground. */
const oriel = (l: number, r: number, front: number, back: number): NonNullable<HomeChange['add']>[number] => ({
  at: [l, r, front, back],
  wing: {
    eaves: 6.15,
    open: 2.85,
    wall: bronze,
    walls: { front: {}, left: {}, right: {}, rear: { upper: [[0.5, 0.45, 1]] } },
  },
})
const numbered = {
  edge: [5, 1] as [number, number],
  depth: 4.9,
  rear: terrace.rooms,
  walls: { rear: terrace.windows, left: {}, right: {} },
  upperWindows: [
    [0.17, 0.4, 1, 5.2, 1.84],
    [0.41, 0.66, 1, 5.2, 2.1],
  ] as HomeChange['upperWindows'],
  gableWindows: [[0.41, 0.66, 1, 8.2, 2.1]] as HomeChange['gableWindows'],
}
const stepped = ([id, door, wide, end]: Home, add: HomeChange['add'] = [], more: HomeChange = {}) =>
  [
    id,
    door,
    {
      door: wide / 2 - 0.6,
      front: { eaves: top.high, walls: { front: room(door), left: {}, right: {} } },
      add: [...(end ? [store(wide - 0.8, wide + 0.8, end)] : []), ...add],
      ...more,
    },
  ] as [string, string, HomeChange]

const lowBack = { rear: patio, left: {}, right: {} }

export default {
  homes: [
    // Eleven of two storeys on the north-west side.
    {
      ...low,
      edge: 0,
      setBack: 1.1,
      depth: 10.2,
      upperWindows: slim,
      walls: lowBack,
      homes: (
        [
          ['w485473672', 'R', 4.8, 4.2],
          ['w579402783', 'L', 4.9],
          ['w579402782', 'R', 4.8, 4.7],
          ['w579402781', 'L', 4.7],
          ['w579402780', 'R', 4.8, 4.9],
          ['w579402779', 'L', 4.8],
          ['w579402778', 'R', 4.8, 4.9],
          ['w579402777', 'L', 4.7],
          ['w579402776', 'R', 4.8, 4.9],
          ['w579402775', 'L', 4.8],
          ['w579402774', 'R', 4.7],
        ] as Home[]
      ).map((home, i) =>
        narrow(
          home,
          top.low,
          1.1,
          {
            ...(!i && { plot: 4.4 }),
            // The ground rises by 0.7 m along the first four, so each pair has a floor and a roof of its own.
            ...(i < 4 && (i < 2 ? { eaves: 6.22, ridge: 6.22 } : { eaves: 6.18, ridge: 6.18 })),
          },
          i ? undefined : 1.9
        )
      ),
    },
    // Six of two storeys which back on to Green's Road.
    {
      ...low,
      edge: 1,
      setBack: 1.1,
      depth: 8.7,
      upperWindows: slim,
      walls: lowBack,
      homes: (
        [
          ['w579402769', 'R', 4.9, 4.9],
          ['w579402770', 'L', 5.2],
          ['w579402771', 'R', 4.7, 4.9],
          ['w579402772', 'L', 5.4],
          ['w579402773', 'R', 5.1, 4.8],
          ['w485473674', 'L', 5],
        ] as Home[]
      ).map((home) => narrow(home, top.low, 1.1)),
    },
    // Six of three storeys, numbers 26 and 27 among them. The map has the notches of this front.
    {
      ...high,
      ...numbered,
      homes: [
        // The forward half of this one is wider, so its openings move along.
        stepped(['w485473673', 'R', 5.9, 5], [], {
          door: 2.1,
          upperWindows: [
            [0.15, 0.4, 1, 5.2, 1.84],
            [0.38, 0.66, 1, 5.2, 2.1],
          ],
          gableWindows: [[0.38, 0.66, 1, 8.2, 2.1]],
        }),
        stepped(['w579402788', 'L', 4.7]),
        stepped(['w579402787', 'R', 5.1, 5]),
        stepped(['w579402786', 'L', 4.8]),
        stepped(['w579402785', 'R', 5, 5]),
        stepped(['w579402784', 'L', 5.2], [oriel(5.2, 6.1, 5.4, 8.2)]),
      ],
    },
    // Six and two of three storeys, with their front doors to the lawn and terraces behind.
    {
      ...high,
      edge: 1,
      setBack: 0.95,
      depth: 3.95,
      upperWindows: numbered.upperWindows,
      gableWindows: numbered.gableWindows,
      homes: [
        towardsLawn(['w439764411', 'R', 4.7], 7.7, [oriel(-0.9, 0, 4.1, 6.6)]),
        towardsLawn(['w579402793', 'L', 4.6], 7.7),
        towardsLawn(['w579402792', 'R', 4.6], 7.7),
        towardsLawn(['w579402791', 'L', 4.7], 7.7),
        towardsLawn(['w579402790', 'R', 4.6], 7.7),
        towardsLawn(['w579402789', 'L', 4.6], 7.7, [oriel(4.6, 5.5, 4.1, 6.6)]),
        towardsLawn(['w439764408', 'R', 5.2], 6.7, [oriel(-0.9, 0, 3.6, 5.7)]),
        towardsLawn(['w439764409', 'L', 5.6], 6.7, [], 5.6),
      ],
    },
    // Eight wide houses on the north-west side of the lawn.
    {
      ...high,
      edge: 0,
      ...wideFront,
      homes: [
        broad(['w579402794', 'R', 6.9], {
          plot: 6.2,
          walls: {
            rear: wideFront.walls!.rear,
            right: {},
            left: {
              upper: [[0.24, 0.5, 1]],
              gable: [
                [0.3, 0.5, 1, 8.2, 1.9],
                [0.7, 0.8, 1, 8.2, 1.1],
              ],
            },
          },
          add: [
            {
              at: [-2.6, 0, 1.2, 5.4],
              wing: {
                eaves: 6.2,
                walls: { left: { lower: [[0.5, 2.3, 3]], upper: [[0.5, 1.9, 2]] }, front: {}, rear: {} },
              },
            },
          ],
        }),
        broad(['w579402796', 'L', 7.3]),
        broad(['w579402799', 'R', 7.6]),
        broad(['w579402802', 'L', 7.9]),
        broad(['w579402805', 'R', 7.6]),
        broad(['w579402807', 'L', 7.8]),
        broad(['w579402810', 'R', 7.4]),
        broad(['w397118959', 'L', 7.4], { plot: 7 }),
      ],
    },
    // Four of the six on the north-east side. The other two stand in the next square.
    {
      ...high,
      edge: 3,
      ...wideFront,
      homes: [
        broad(['w397118962', 'R', 7.8], { plot: 4.9 }),
        broad(['w579402824', 'L', 7.4]),
        broad(['w579402821', 'R', 7.6]),
        broad(['w579402819', 'L', 7.7]),
      ],
    },
    // Green's Road, five homes of about 1970 in one outline across the end of the street.
    {
      type: 'lowSemi',
      road: 'w3994587',
      edge: 3,
      eaves: 4.9,
      ridge: 5.9,
      wall: 'gault:#b9a676',
      cover: 'concrete:#5d5650',
      heads: [2.2, 4.6],
      tall: [1.3, 1.15],
      lower: [[0.62, 2.1, 3]],
      upperWindows: [
        [0.24, 1, 2],
        [0.7, 1.9, 3],
      ],
      porch: 'canopy',
      flatBacks: true,
      plot: 3.2,
      garden: 'open',
      drive: 'none',
      paving: 'flags',
      homes: [['w162210996', 'LLLLL', { each: { 1: { paint: '#7a2f2b' }, 3: { paint: '#2f4a5c' } } }]],
    },
  ],
} satisfies StreetStudy
