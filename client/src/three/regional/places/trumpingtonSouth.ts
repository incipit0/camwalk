import { ShapeUtils, Vector2 } from 'three'
import type { Feature, Vec2 } from '../../../geo'
import { panel } from '../../blocks/botolphMasonry'
import { shallowDisplay } from '../../blocks/shopDisplays'
import { foundationLevel } from '../../foundations'
import { bicycle } from '../../furniture'
import { rigid, terrain, type Kit } from '../../kit'
import { foliage, leafyShrub } from '../../plants'
import { length, yawOf } from '../../streetPlan'
import { walkHeight } from '../../walkHeight'
import type { Place } from '../placePainters'
import { along, cycleStand, gardenWall, lampColumn, pave, sheet, shrub, type P3 } from '../placeParts'
import {
  architrave,
  band,
  canted,
  chimney,
  clay,
  deep,
  door,
  dormer,
  facing,
  felt,
  flatArch,
  flight,
  guard,
  iron,
  joints,
  lead,
  parapet,
  pipe,
  plain,
  railings,
  range,
  ridged,
  row,
  sash,
  slates,
  steps,
  wall,
  white,
  type Hole,
} from '../trumpingtonFronts'
import {
  before,
  bearing,
  cabinet,
  candle,
  gardenLine,
  island,
  lamps,
  letterBox,
  pier,
  roundel,
  signals,
  stands,
  street,
  totem,
} from './plans/trumpingtonSouth'

// Trumpington Street from Lensfield Road to the core, and Nos 1 to 14 on its east side.
// Nos 13 and 14 and No. 2, the Richardson Candle, letter box and sign post: Smb1001,
//   12 March 2022, Wikimedia Commons. Nos 11 and 12: David Howard, 2 May 2021,
//   https://www.geograph.org.uk/photo/6834447, and Mihai Olaru, January 2019, Commons.
// Brook House: https://www.geograph.org.uk/photo/7036357, 29 October 2021, and 6430774,
//   26 October 2018. Nos 3 to 7: photos 6466028, 7 May 2020, 974641 and 974644, 30 July
//   2008, and 615291, 15 November 2007. No. 1: photo 7184212, 24 December 2021.
// Road markings and west side: photos 7780770 and 7780771, 16 July 2023, and 7725422,
//   18 November 2023. Paving: council appraisal of Trumpington Street, 2016.
// Listing texts for Nos 1, 2 and 11 to 14: britishlistedbuildings.co.uk.
// Heights and kerbs: Environment Agency 1 m lidar. Outlines: OpenStreetMap.
// The shops of No. 3 stand about 2.3 m in front of its mapped wall, level with No. 4,
// as in the photographs and the lidar. No occupier has been confirmed since 2023, so no
// front carries a name.
// Estimated: every back, door colours not in a photograph, places of lamps, stands and
// posts, and the form of the buildings round the court behind No. 6.
const york = 'flags:#e2d4be',
  slabs = 'pavement:#c4beb1',
  road = 'asphalt:#b0aca4',
  kerb = 'stone:#b2ada3',
  yellow = 'marking:#d7b653',
  paint = 'marking:#dedcd2'
// The stock scan is orange, so greyer tints than the bricks themselves match the photographs.
const gault = 'stock:#cbd3cd',
  warm = 'stock:#d6d0b8',
  brown = 'stock:#bfc7c2',
  rubbed = 'stock:#d3c8ac',
  stucco = 'plaster:#e8dcc0',
  joint = '#8d8472',
  ochre = 'stone:#ccb48a',
  tan = 'plaster:#fbd9b0',
  relief = 'plaster:#e6c49c',
  limewash = 'paintedStock:#eeebe2',
  black = '#1d1f22'

/** Paint in the frame of a front, with heights from a level that both halves of a pair share. */
function front(k: Kit, site: Feature, a: Vec2, b: Vec2, draw: (w: number) => void, level?: number) {
  const y = level === undefined || k.scope === 'building' ? 0 : level - foundationLevel(site)
  facing(k, a, b, draw, y)
}

// Nos 13 and 14: one symmetrical pair on two outlines.
function shuttered(k: Kit, site: Feature, [from, to]: Vec2) {
  const line: Vec2 = [from || -0.92, to],
    own = <T extends { x: number }>(list: T[]) => list.filter(({ x }) => x > from && x < to)
  front(
    k,
    site,
    [290.6, 558.9],
    [295.4, 568.5],
    () => {
      const doors = own(row([0.75, 9.95], 0, 0.95, 2.75, { d: 0.3, arch: true })),
        low = own(row([2.9, 7.55], 0.95, 1.35, 1.75)),
        high = own([...row([2.9, 7.55], 3.95, 2, 1.75), ...row([2.9, 7.55], 6.75, 2, 1.75)])
      wall(k, line, [deep, 3.5], stucco, [...doors, ...low])
      joints(k, line, [0.45, 0.95, 1.45, 1.95, 2.45, 2.95], [...doors, ...low], joint)
      wall(k, line, [3.5, 10], gault, high, ochre)
      band(k, line, [3.44, 3.6], 0.12, 'stone:#a3977c')
      band(k, line, [9.22, 9.3], 0.05, gault)
      parapet(k, line, 10, gault)
      for (const o of doors) {
        door(k, o, black, { over: 0.55, frame: black })
        k.box(o.x, -0.06, 0.14, 1.35, 0.16, 0.34, 'stone:#a89d86')
        panel(k, o.x + (o.x < 5 ? 0.85 : -0.85), 0.24, 0.012, 0.22, 0.3, '#1a1a1a')
      }
      for (const o of low) {
        sash(k, o, { cols: 2, rows: 1, blind: o.x > 5 ? 0.9 : 0 })
        k.box(o.x, 2.9, 0.03, 0.24, 0.42, 0.07, 'stone:#c0b294')
        for (const s of [-1, 1]) {
          const x = o.x + s * 0.97
          k.box(x, 1.8, 0.03, 0.55, 1.86, 0.045, black)
          for (let i = 0; i < 9; i++)
            if (i !== 4) panel(k, x, 1.02 + i * 0.195, 0.057, 0.42, 0.07, '#3a3d40', 0.5, 1.3)
        }
      }
      for (const o of high) {
        architrave(k, o, 0.22, ochre, o.y < 5 ? 0.26 : 0)
        const tall = { ...o, d: 0.1 }
        sash(k, { ...tall, w: 0.94 }, { cols: 2, rows: 1, sill: '' })
        for (const s of [-1, 1]) {
          sash(k, { ...tall, x: o.x + s * 0.76, w: 0.46 }, { cols: 1, rows: 1, sill: '' })
          k.box(o.x + s * 0.5, o.y + o.h / 2, -0.03, 0.07, o.h, 0.1, black)
        }
        k.box(o.x, o.y - 0.05, 0.03, 2.5, 0.1, 0.2, ochre)
        guard(k, { ...o, w: 1.8 }, 0.05, 0.26, 0.2)
      }
      for (const { x } of own([{ x: 0.1 }, { x: 4.95 }])) pipe(k, x, 8.9)
      if (!from) chimney(k, [5.4, -3.4], [0.85, 1.6], [9, 13.2], gault, 4)
      const [l, r, back]: P3 = from ? [from, 10.75, -9] : [-0.92, to, -9]
      ridged(k, [l, r], [-0.35, back], [9.6, 11.9], slates, gault, -4.5)
      for (const { x } of own([{ x: 3.1 }, { x: 8 }]))
        dormer(k, [x, 10.15, -1.4], 1.15, 0.95, 2.4, '#2c2f31', 3)
      facing(k, [r, back], [l, back], (w) => {
        panel(k, w / 2, 4.6, 0, w, 10, brown)
        for (const y of [6, 8]) for (const x of [w * 0.3, w * 0.72]) plain(k, x, y, 0.95, 1.35)
      })
      // The hotel is lower, so its party wall shows above the roof.
      if (!from) range(k, [l, r], [0, back], [8, 9.8], gault, 'l', '')
      if (from) range(k, [6.65, 11.9], [back, -21.5], [deep, 5.5], brown, 'rbl')
      else range(k, [-0.85, 6.6], [back, -13.75], [deep, 5.5], brown, 'bl')
    },
    5.56
  )
}

// Nos 11 and 12
function fourStoreys(k: Kit, site: Feature) {
  front(k, site, [295.4, 568.5], [299.7, 577.4], (w) => {
    const line: Vec2 = [0, w],
      at = [1.3, 3.7, 6.2, 8.6],
      doors = row([4.1, 5.8], -0.1, 1.12, 2.95, { d: 0.35, arch: true }),
      low = row([1.3, 8.6], 0.95, 1.2, 1.95),
      floors: Hole[][] = [row(at, 4.1, 1, 1.8), row(at, 6.8, 1, 1.5), row(at, 9.2, 0.95, 1.2)]
    wall(k, line, [deep, 3.6], stucco, [...doors, ...low])
    joints(k, line, [0.45, 0.95, 1.45, 1.95, 2.45, 2.95], [...doors, ...low], joint)
    wall(k, line, [3.6, 11.9], gault, floors.flat())
    band(k, line, [3.52, 3.7], 0.14, 'stone:#a3977c')
    parapet(k, line, 11.9, gault)
    for (const o of doors) {
      door(k, o, black, { over: 0.62, frame: black })
      k.box(o.x, -0.1, 0.12, 1.5, 0.14, 0.4, 'stone:#a89d86')
    }
    sash(k, low[0], { cols: 1, rows: 1, blind: 0.45 })
    sash(k, low[1], { cols: 3 })
    for (const s of [-1, 1]) {
      const x = low[1].x + s * 0.88
      k.box(x, 1.92, 0.03, 0.5, 2.05, 0.045, black)
      for (let i = 0; i < 9; i++)
        if (i !== 4) panel(k, x, 1.06 + i * 0.215, 0.057, 0.38, 0.07, '#3a3d40', 0.5, 1.3)
    }
    floors.forEach((floor, i) =>
      floor.forEach((o, j) => {
        // Only the southern house has kept its glazing bars.
        sash(k, o, { cols: j > 1 ? 3 : 1, rows: j > 1 ? 2 : 1, blind: (i * 3 + j) % 4 === 1 ? 0.5 : 0 })
        flatArch(k, o, rubbed)
        if (i < 2) guard(k, o, j > 1 ? 0.28 : 0.09)
      })
    )
    for (const x of [0.12, w - 0.2]) pipe(k, x, 10.9)
    const back = -10.5
    ridged(k, line, [-0.35, back], [11.4, 13.7], slates, warm)
    // The south return stands clear of Brook House and is of a yellower brick.
    range(k, line, [0, back], [deep, 11.6], warm, 'r', '')
    range(k, line, [0, back], [9.4, 11.6], gault, 'l', '')
    facing(k, [w, back], [0, back], (w) => {
      panel(k, w / 2, 5.6, 0, w, 12, brown)
      for (const y of [6.2, 9]) for (const x of [2, 5, 8]) plain(k, x, y, 0.95, 1.4)
    })
    chimney(k, [w - 0.5, -4.2], [0.85, 2.3], [11, 15.4], warm, 4)
    range(k, [1, w + 0.3], [back, -13.3], [deep, 5], brown, 'b')
    range(k, [1, 4.7], [-13.3, -21.2], [deep, 4.6], brown, 'rb')
  })
}

/** The points of a tented roof section, from its left edge to the right. */
const tent: Vec2[] = [
  [-1.35, 3.15],
  [-1.02, 3.2],
  [-0.68, 3.42],
  [-0.36, 3.86],
  [-0.14, 4.32],
  [0, 4.72],
  [0.14, 4.32],
  [0.36, 3.86],
  [0.68, 3.42],
  [1.02, 3.2],
  [1.35, 3.15],
]
// No. 10, Brook House
function brookHouse(k: Kit, site: Feature) {
  front(k, site, [302.9, 575.8], [307, 586.4], (w) => {
    const line: Vec2 = [0, w],
      at = [1.5, 4.2, 6.9],
      entry = 9.7
    const recess: Hole = { x: entry, y: deep, w: 2.5, h: 9.1, d: 0.12, arch: true },
      high = row([...at, entry], 9, 1.05, 1.3),
      open = [...row(at, 1.6, 1.15, 2.1), ...row(at, 5.3, 1.15, 2), ...high],
      hall: Hole = { x: entry, y: 1, w: 1.3, h: 2.75, d: 0.2 },
      over: Hole = { x: entry, y: 5.3, w: 1.15, h: 2 }
    wall(k, line, [deep, 12], gault, [...open, recess])
    k.at(0, 0, -0.12, 0, () => {
      wall(k, [entry - 1.3, entry + 1.3], [deep, 8.8], gault, [hall, over])
      door(k, hall, '#24508e', { over: 0.42 })
      sash(k, over)
      flatArch(k, over, rubbed)
    })
    for (const [i, o] of open.entries()) {
      sash(k, o, { rows: i < 3 ? 1 : 2, cols: i < 3 ? 1 : 3, blind: i === 4 ? 0.5 : 0, sill: white })
      flatArch(k, o, rubbed)
    }
    for (const o of high) guard(k, o, 0.16, 0.5, 0.2)
    for (const x of at) plain(k, x, 0.05, 1, 0.75)
    k.box(w / 2, 11.98, 0.14, w + 0.1, 0.14, 0.34, '#3c3f40')
    pipe(k, 8.25, 11.7)
    pipe(k, w - 0.1, 11.7, white)
    ridged(k, line, [0.25, -9.6], [12, 13.6], slates, gault, -4.6)
    range(k, line, [0, -9.6], [deep, 12], gault, 'r', '')
    facing(k, [5.6, -9.6], [0, -9.6], (w) => {
      panel(k, w / 2, 6, 0, w, 12, brown)
      for (const y of [6, 9]) plain(k, 2.6, y, 1, 1.6)
    })
    range(k, [5.6, w + 0.6], [-9.6, -15.4], [deep, 12.1], brown, 'rbl')
    range(k, [-0.3, 5.6], [-9.6, -15.8], [deep, 5], brown, 'bl')
    chimney(k, [1.2, -4.6], [2, 0.75], [12.8, 15.3], gault, 4)
    chimney(k, [w - 0.6, -5.2], [0.75, 1.6], [12, 15], gault, 3)

    // Seven steps to a landing between iron rails
    const [foot, run] = [-0.12, 4.35]
    k.at(0, foot, 0, 0, () => {
      const rise = 1.1,
        n = 7
      for (let i = 0; i < n; i++) {
        const reach = run - i * 0.36
        k.box(
          entry,
          ((i + 0.5) * rise) / n - (i ? 0 : 0.1),
          reach / 2,
          i < 3 ? 2.1 : 1.8,
          rise / n + (i ? 0 : 0.2),
          reach,
          i > 3 ? steps : 'stone:#d8cfba'
        )
      }
      const top = run - 2.2
      for (const s of [-1, 1]) {
        const x = entry + s * 0.93
        for (const y of [0.3, 0.92]) {
          k.rod(x, rise + y, 0.05, x, rise + y, top, 0.022, iron, 5)
          k.rod(x, rise + y, top, x, y + 0.1, run - 0.35, 0.022, iron, 5)
        }
        for (let i = 0; i <= 17; i++) {
          const z = 0.1 + i * 0.235,
            up = z < top ? rise : rise - ((z - top) / (run - 0.35 - top)) * (rise - 0.1)
          k.box(x, up + 0.48, z, 0.018, 0.9, 0.018, iron)
        }
        // Piers at the foot of the flight carry the front of the canopy.
        const post = entry + s * 1.36
        k.box(post, 0.55, 3.8, 0.5, 1.5, 0.5, gault)
        k.box(post, 1.36, 3.8, 0.62, 0.14, 0.62, 'stone:#a89d86')
        for (const d of [-0.13, 0.13]) k.rod(post, 1.4, 3.8 + d, post, 3.05, 3.8 + d, 0.018, iron, 5)
        for (const y of [1.75, 2.2, 2.65]) k.rod(post, y - 0.2, 3.67, post, y + 0.2, 3.93, 0.013, iron, 4)
        for (const z of [0.35, 1.5, 2.65]) {
          k.rod(x, z < top ? rise : 0.7, z, x, 3.3, z, 0.022, iron, 5)
          k.rod(x, 2.9, z, x + s * 0.32, 3.2, z, 0.014, iron, 4)
        }
      }
      tent.slice(1).forEach(([x, y], i) => {
        const [u, v] = tent[i],
          [l, r] = [entry + u, entry + x]
        const roof: P3[] = [
          [l, v, 2.95],
          [r, y, 2.95],
          [r, y, 0.02],
          [l, v, 0.02],
        ]
        sheet(k, roof, 'metal:#4a5054')
        sheet(
          k,
          [...roof].reverse().map(([a, b, c]): P3 => [a, b - 0.02, c]),
          '#55595a'
        )
        for (const [z, lift] of [
          [2.95, 0.02],
          [3.8, 0],
          [3.8, -0.24],
        ])
          k.rod(l, v + lift, z, r, y + lift, z, 0.02, iron, 5)
        k.rod((l + r) / 2, (v + y) / 2, 3.8, (l + r) / 2, (v + y) / 2 - 0.24, 3.8, 0.012, iron, 4)
      })
      for (const [x, y] of [tent[0], tent[5], tent[10]])
        k.rod(entry + x, y, 2.95, entry + x, y, 3.8, 0.018, iron, 5)
    })
  })
}

// Nos 8 and 9, set back between the tall houses
function link(k: Kit, site: Feature) {
  front(k, site, [308.5, 585.9], [309.6, 589.1], (w) => {
    const holes = [
        ...row([1.1], 1.5, 0.95, 1.7),
        ...row([1.1], 4.3, 0.95, 1.6),
        ...row([1.1], 6.75, 0.95, 1.2),
      ],
      hall: Hole = { x: 2.75, y: 0.1, w: 0.9, h: 2.5, d: 0.2 },
      side = row([2.75], 4.4, 0.7, 1.4)
    wall(k, [0, 2.15], [deep, 8.4], gault, holes)
    wall(k, [2.15, w], [deep, 8.4], 'plaster:#e8e1cf', [hall, ...side])
    for (const o of holes) {
      sash(k, o, { cols: 3, sill: white })
      flatArch(k, o, rubbed)
    }
    sash(k, side[0], { cols: 2 })
    door(k, hall, '#34423e', { over: 0.35 })
    k.box(2.75, 0, 0.25, 1.1, 0.2, 0.6, steps)
    k.box(w / 2, 8.38, 0.08, w, 0.12, 0.26, '#3c3f40')
    ridged(k, [0, w], [0.2, -8], [8.4, 9.6], slates)
    range(k, [0, w + 0.4], [-8, -13.7], [deep, 6], brown, 'rbl')
    facing(k, [w, -8], [0, -8], (w) => panel(k, w / 2, 7.2, 0, w, 2.4, brown))
  })
}

// Nos 6 and 7: one tall stucco pair on two outlines. The party wall is 8.1 m along it.
function stuccoPair(k: Kit, site: Feature, south: boolean) {
  front(
    k,
    site,
    [304.1, 590.7],
    [307.3, 603.6],
    () => {
      const party = 8.1,
        end = 14.2,
        [l, r]: Vec2 = south ? [party, end] : [0, party],
        s = south ? 1 : -1,
        at = (u: number) => party + s * u
      const bay = at(3.45),
        halves: Vec2[] = south
          ? [
              [party, bay - 1.8],
              [bay + 1.8, end],
            ]
          : [
              [0, bay - 1.8],
              [bay + 1.8, party],
            ]
      const hall: Hole = { x: at(0.95), y: 0.9, w: 1.05, h: 2.95, d: 0.35 },
        landing: Hole = { x: at(0.95), y: 5, w: 0.95, h: 2.3 }
      for (const part of halves) {
        const holes = [hall, landing].filter((o) => o.x > part[0] && o.x < part[1])
        wall(k, part, [deep, 8.6], tan, holes)
        for (const y of [4.4, 8.1]) band(k, part, [y - 0.12, y + 0.1], 0.1, relief)
        band(k, part, [0.72, 0.9], 0.08, relief)
      }
      door(k, hall, '#2b2320', { over: 0.6, panels: 2 })
      sash(k, landing, { cols: 1, rows: 1 })
      // Pilasters and a moulded hood round the door
      for (const t of [-0.72, 0.72]) {
        k.box(hall.x + t, 2.4, 0.09, 0.26, 3.1, 0.18, tan)
        k.box(hall.x + t, 3.82, 0.12, 0.34, 0.16, 0.26, relief)
        k.box(landing.x + t * 0.95, 6.15, 0.05, 0.2, 2.6, 0.1, relief)
      }
      band(k, [hall.x - 0.95, hall.x + 0.95], [3.9, 4.3], 0.28, relief)
      flight(k, hall.x, 1.45, 1.55, 0.9, 5)
      for (const t of [-0.68, 0.68]) {
        k.rod(hall.x + t, 1.85, 0.1, hall.x + t, 1, 1.65, 0.022, iron, 5)
        for (let i = 0; i < 6; i++)
          k.box(hall.x + t, 0.98 - i * 0.16, 0.2 + i * 0.28, 0.018, 1.6 - i * 0.12, 0.018, iron)
      }
      const joinery = { cols: 1, rows: 1, blind: south ? 0 : 0.35 }
      canted(k, bay, [1.8, 0.98, 0.9], [deep, 8.6], tan, [[1.6, 2.3], [5, 2.3]], relief, joinery) // prettier-ignore
      const upper = [...row([at(0.95), bay], 8.9, 1, 1.7), ...row([at(0.95), bay], 12.3, 0.95, 1.05)]
      wall(k, [l, r], [8.6, 14], tan, upper)
      upper.forEach((o, i) => {
        sash(k, o, { cols: i < 2 ? 1 : 3, rows: 1, sill: relief })
        architrave(k, { ...o, d: 0 }, 0.14, relief, i < 2 ? 0.18 : 0)
      })
      band(k, [l, r], [11.3, 11.5], 0.16, relief)
      band(k, [l, r], [11.5, 11.7], 0.34, relief)
      band(k, [l, r], [11.7, 11.9], 0.5, relief)
      parapet(k, [l, r], 14, tan, relief)
      const corner = south ? end - 0.3 : 0.3
      for (let i = 0; i < 14; i++) {
        const y = 1.2 + i * 0.74
        k.box(corner + (south ? 0.06 : -0.06), y, 0.005, 0.66, 0.37, 0.09, relief)
        if (south) k.box(end + 0.005, y, -0.24, 0.09, 0.37, 0.56, relief)
      }
      ridged(k, [l, r], [-0.35, -10.2], [13.5, 15.2], slates, tan)
      facing(k, [r, -10.2], [l, -10.2], (w) => {
        panel(k, w / 2, 11.4, 0, w, 5.2, brown)
        for (const x of [w * 0.3, w * 0.7]) plain(k, x, 10.4, 1, 1.7)
      })
      if (!south) {
        facing(k, [-0.45, -10.2], [0, 0], (d) => panel(k, d / 2, 7, 0, d, 14, tan))
        chimney(k, [0.45, -3], [0.9, 2.2], [12.5, 17.5], tan, 4)
        range(k, [-0.7, party], [-10.2, -19.7], [deep, 9.2], brown, 'rbl')
        return
      }
      facing(k, [end, 0], [end, -10.2], (w) => {
        const holes = [...row([1.7], 12.3, 0.75, 1.05), ...row([7.2], 9.6, 0.8, 1.3)]
        wall(k, [0, w], [deep, 14], tan, holes)
        for (const o of holes) sash(k, o, { cols: 2, rows: 1 })
        band(k, [-0.5, 0.7], [11.5, 11.9], 0.4, relief)
        pipe(k, 5.4, 13)
      })
      chimney(k, [end - 0.45, -3.4], [0.95, 2.3], [12, 17.5], tan, 4)
      chimney(k, [end - 0.45, -8.4], [0.85, 1.6], [12, 16.9], tan, 4)
      range(k, [party, 16.8], [-10.2, -10.4], [deep, 9], brown, 'b')
      // No. 5: a rendered wing at the back of the recess
      const back = -6.2
      k.at(0, 0, back, 0, () => {
        const holes = [...row([15.4], 4.4, 0.9, 1.5), ...row([15.4], 6.7, 0.9, 1.2)],
          porch: Hole = { x: 15.4, y: 0, w: 0.95, h: 2.4, d: 0.2 }
        wall(k, [end, 16.75], [deep, 8.7], 'plaster:#d8cdb3', [...holes, porch])
        for (const o of holes) sash(k, o)
        door(k, porch, '#4a3a33', { over: 0.3 })
      })
      range(k, [end, 16.75], [back, -10.4], [deep, 8.7], 'plaster:#d8cdb3', 'r')
    },
    5.6
  )
}

// Buildings round the small court between Nos 4 and 6
function courtNorth(k: Kit, site: Feature) {
  front(k, site, [314.4, 605.5], [314.9, 607.2], () => {
    range(k, [0, 1.95], [0, -4], [deep, 7.6], gault, 'fr')
    range(k, [-8.5, 2.05], [-4, -9.7], [deep, 8.2], brown, 'rbl', '')
    ridged(k, [-8.5, 2.05], [-3.95, -9.75], [8.2, 9.5], slates, brown)
    facing(k, [2.05, -9.7], [-8.5, -9.7], () => {
      for (const y of [1.2, 4.6]) for (const x of [1.6, 4.4, 7.2]) plain(k, x, y, 1.05, 1.7)
    })
  })
}
function courtEast(k: Kit, site: Feature) {
  front(k, site, [314.9, 607.2], [317.4, 616.3], (w) => {
    const hall: Hole = { x: 2.2, y: 0, w: 1.15, h: 2.6, d: 0.35, arch: true },
      holes = [...row([5, 7.6], 1, 1.05, 1.7), ...row([2.2, 5, 7.6], 4.5, 1.05, 1.7)]
    wall(k, [0, w], [deep, 7.6], gault, [hall, ...holes])
    door(k, hall, '#4d2f2a', { over: 0.58 })
    for (const o of holes) {
      sash(k, o)
      flatArch(k, o, rubbed)
    }
    for (const t of [-0.8, 0.8]) k.box(hall.x + t, 1.3, 0.35, 0.16, 2.8, 0.7, gault)
    k.box(hall.x, 2.82, 0.42, 2.1, 0.12, 0.95, lead)
    k.box(w / 2, 7.58, 0.08, w, 0.12, 0.26, '#3c3f40')
    range(k, [0, 9.7], [0, -9.5], [deep, 7.6], brown, 'rbl', '')
    ridged(k, [0, 9.75], [0.2, -9.5], [7.6, 9.6], slates, gault)
    range(k, [0.2, 5.7], [-9.5, -14.4], [deep, 6.4], brown, 'rbl')
    for (const x of [2.6, 6.8]) dormer(k, [x, 8, -0.9], 1.1, 1, 2.2, lead)
  })
}

// No. 4: a white gable above a dark timber shop
function whiteGable(k: Kit, site: Feature) {
  front(k, site, [307.5, 611.5], [309.2, 618.4], (w) => {
    const [eaves, top, mid] = [6.6, 8.7, w / 2],
      dark = 'matte:#36424c',
      lights = [-0.86, 0, 0.86].map(
        (t): Hole => ({ x: mid + t, y: 3.7, w: t ? 0.55 : 0.98, h: t ? 2.05 : 2.35 })
      )
    wall(k, [0, w], [3.1, eaves], limewash, lights, white)
    k.tri([0, eaves, 0], [w, eaves, 0], [mid, top, 0], limewash)
    lights.forEach((o, i) => sash(k, o, { cols: i === 1 ? 2 : 1, rows: i === 1 ? 2 : 1, sill: '', blind: 0 }))
    k.box(mid, 3.65, 0.05, 2.7, 0.1, 0.18, white)
    const pitch = Math.atan2(top - eaves, mid),
      slope = Math.hypot(top - eaves, mid)
    for (const s of [-1, 1]) {
      const x = mid + (s * mid) / 2,
        y = (top + eaves) / 2
      k.box(x, y + 0.02, 0.08, slope + 0.1, 0.12, 0.3, white, 0, 0, -s * pitch)
      for (let i = 0; i < 12; i++) {
        const t = (i + 0.5) / 12
        k.box(
          mid + s * mid * t,
          top + (eaves - top) * t - 0.15,
          0.05,
          0.13,
          0.12,
          0.1,
          limewash,
          0,
          0,
          -s * pitch
        )
      }
    }
    // Shop: two windows with a recessed door between them
    const room = -0.75
    panel(k, mid, 1.35, room, w, 3.3, '#4c4238')
    for (const s of [-1, 1]) {
      const x = mid + s * 2.05,
        wide = 2.35
      k.box(x, 0.2, -0.1, wide, 0.95, 0.24, dark)
      k.at(x, 0.68, -0.13, 0, () => shallowDisplay(k, wide, 1.97, s + 3))
      for (const t of [-0.5, 0, 0.5]) k.box(x + t * wide, 1.68, 0.01, 0.07, 1.94, 0.08, dark)
      k.box(mid + s * 3.4, 1.35, 0.06, 0.3, 3.1, 0.16, dark)
      k.at(mid + s * 0.86, 0, s > 0 ? room : 0, (-s * Math.PI) / 2, () =>
        panel(k, -room / 2, 1.4, 0, -room, 2.8, dark)
      )
    }
    k.box(mid, 1.2, room + 0.05, 1.05, 2.45, 0.06, dark)
    k.box(mid, 1.4, room + 0.09, 0.72, 1.75, 0.02, 'glass:#46525c')
    k.box(mid, 2.86, 0.07, w, 0.44, 0.18, dark)
    k.box(mid, 3.12, 0.14, w + 0.08, 0.1, 0.34, dark)
    const depth = -8.3
    for (const [x, z, X, Z, from] of [
      [0, depth, 0, 0, deep],
      [w, 0, w, depth, 2.9],
    ])
      facing(k, [x, z], [X, Z], (d) => panel(k, d / 2, (from + eaves) / 2, 0, d, eaves - from, limewash))
    k.at(mid, 0, 0, -Math.PI / 2, () => ridged(k, [depth, 0.1], [mid + 0.16, -mid - 0.16], [6.5, top], slates))
    chimney(k, [mid + 0.6, -6.4], [0.7, 1], [7.8, 10], gault, 2)
  })
}

// No. 3: a low white house behind a flat row of shops
function lowShops(k: Kit, site: Feature) {
  front(k, site, [311.4, 617.8], [314.5, 629], (w) => {
    const upper = [...row([2, 5.2, 9], 3.75, 0.95, 1.35), ...row([2, 9], 5.95, 0.95, 1.2)]
    wall(k, [0, w], [2.9, 7.6], limewash, upper)
    for (const o of upper) {
      architrave(k, { ...o, d: 0 }, 0.09, black)
      k.box(o.x, o.y - 0.05, 0.04, 1.2, 0.1, 0.16, black)
      sash(k, o, { cols: 3, sill: '' })
    }
    ridged(k, [0, w], [0.2, -5.2], [7.55, 9.1], 'slate:#7b6250', limewash, -2.5)
    k.box(w / 2, 7.55, 0.2, w, 0.1, 0.12, '#3c3f40')
    range(k, [0.1, w + 0.5], [-5.1, -9.7], [deep, 8.4], brown, 'rbl', '')
    ridged(k, [0.1, w + 0.5], [-3.2, -9.8], [8.4, 10.3], slates, brown)
    range(k, [0.5, 4.9], [-9.7, -15.6], [deep, 6], brown, 'rbl')
    chimney(k, [w - 1.2, -4.6], [0.8, 1], [8.6, 12.4], gault, 2)
    chimney(k, [0.6, -4.2], [0.7, 1.2], [8.4, 10.6], gault, 2)
    // The shops, on the line between the fronts of Nos 4 and 2
    facing(k, [0, 2.28], [11.56, 2.47], (d) => {
      const display: Hole = { x: 2.3, y: 0.85, w: 3.6, h: 1.7, d: 0.14 },
        side: Hole = { x: 4.85, y: -0.05, w: 0.92, h: 2.45, d: 0.2 },
        open: Hole = { x: 8.2, y: -0.3, w: 4.7, h: 2.75, d: 0.9 }
      wall(k, [0, d], [deep, 3.1], limewash, [display, side, open], '#d9d5ca')
      k.at(display.x, display.y, -0.13, 0, () => shallowDisplay(k, display.w, display.h, 3))
      for (const x of [0.5, 2.3, 4.1]) k.box(x, 1.7, 0, 0.07, 1.7, 0.09, '#4a4d4e')
      k.box(2.3, 0.8, 0.03, 3.8, 0.1, 0.16, black)
      door(k, side, white, { over: 0.3, panels: 2 })
      panel(k, side.x, 1.3, -0.118, 0.5, 1.3, 'glass:#46525c')
      // Window, doorway and counter below the awning
      k.at(open.x, 0, -0.9, 0, () => {
        panel(k, 0, 1.1, 0.005, open.w, 2.8, '#3b3430')
        k.at(-1.35, 0.62, 0.02, 0, () => shallowDisplay(k, 1.8, 1.75, 5))
        k.box(-1.35, 0.12, 0.1, 1.9, 1, 0.2, white)
        k.at(1.75, 0.3, 0.02, 0, () => shallowDisplay(k, 1.1, 2, 1))
        k.box(0.35, 1, 0.03, 1.2, 2.25, 0.04, '#6b625a')
        k.box(0.35, 1.1, 0.055, 0.9, 1.9, 0.02, 'glass:#46525c')
        k.box(0, 2.35, 0.3, 4.4, 0.05, 0.2, '!#f1ead2')
      })
      const blue = 'matte:#2a62a6',
        [a, b] = [open.x - 2.45, open.x + 2.45],
        lip = 0.95
      sheet(k, [[a, 2.3, lip], [b, 2.3, lip], [b, 2.95, 0.03], [a, 2.95, 0.03]], blue) // prettier-ignore
      sheet(k, [[a, 2.93, 0.03], [b, 2.93, 0.03], [b, 2.28, lip], [a, 2.28, lip]], 'matte:#1d4678') // prettier-ignore
      k.box((a + b) / 2, 2.2, lip, b - a, 0.22, 0.025, blue)
      for (const x of [a + 0.05, b - 0.05]) k.rod(x, 2.1, 0.05, x, 2.3, lip, 0.016, iron, 5)
      k.box(11.05, 2.45, 0.3, 0.12, 0.75, 0.5, '#c4342f')
      pipe(k, 11.35, 2.7, white)
      k.box(d / 2, 3.12, -0.1, d + 0.04, 0.08, 0.34, '#d9d5ca')
    })
    sheet(k, [[0, 2.95, 2.2], [w, 2.95, 2.4], [w, 2.95, 0], [0, 2.95, 0]], felt) // prettier-ignore
    range(k, [0, w], [2.35, 0], [deep, 3.1], limewash, 'rl', '')
    k.box(10.5, 3.52, 0.6, 0.95, 0.72, 0.36, '#cfcdc5')
    k.cyl(10.35, 3.56, 0.785, 0.26, 0.26, 0.02, '#4d5051', 14, Math.PI / 2)
  })
}

// No. 2. The house fills only the front of its outline.
function stuccoAndBrick(k: Kit, site: Feature) {
  front(k, site, [312.1, 629.6], [314.3, 638.1], (w) => {
    const pale = 'matte:#e4dfd2',
      line: Vec2 = [0, w],
      back = -9.5
    const hall: Hole = { x: 1.15, y: 0.22, w: 1.05, h: 2.85, d: 0.22 },
      low = row([4.2, 6.9], 1.5, 1.2, 2),
      first = row([2.6, 6.2], 5, 1.2, 2.4),
      second = row([2.6, 6.2], 8.9, 1.15, 1.5)
    wall(k, line, [deep, 4.8], pale, [hall, ...low])
    joints(k, line, [0.9, 1.45, 2, 2.55, 3.1, 3.65, 4.2], [hall, ...low], '#c9c4b7')
    wall(k, line, [4.8, 12], brown, [...first, ...second], white)
    band(k, line, [4.7, 4.86], 0.06, pale)
    band(k, line, [10.98, 11.1], 0.07, brown)
    for (let i = 0; i < 29; i++) k.box(0.15 + i * 0.303, 10.9, 0.03, 0.14, 0.1, 0.06, brown)
    parapet(k, line, 12, brown, 'stone:#8f8674')
    door(k, hall, '#3a47a0', { over: 0.5 })
    architrave(k, hall, 0.2, white)
    k.box(hall.x, 3.5, 0.2, 2.1, 0.16, 0.42, white)
    k.box(hall.x, 3.62, 0.22, 2.24, 0.09, 0.5, white)
    for (const s of [-1, 1]) k.box(hall.x + s * 0.82, 3.2, 0.11, 0.17, 0.5, 0.22, white)
    for (const o of low) {
      architrave(k, o, 0.18, white)
      sash(k, o, { blind: 0.92, sill: white })
    }
    for (const o of first) {
      architrave(k, o, 0.19, white, 0.12)
      sash(k, o, { rows: 3, sill: white })
      guard(k, { ...o, w: 1.55 }, 0.22, 0.38, 0.14)
    }
    for (const o of second) {
      architrave(k, o, 0.19, white)
      sash(k, o, { sill: white })
    }
    k.box(hall.x, 0.01, 0.4, 1.9, 0.3, 0.85, 'stone:#d8cfba')
    k.box(hall.x, 0.14, 0.22, 1.6, 0.24, 0.5, 'stone:#d8cfba')
    ridged(k, line, [-0.35, back], [11.4, 13.2], slates, brown)
    range(k, line, [0, back], [deep, 11.7], brown, 'r', '')
    range(k, line, [0, back], [7, 11.7], brown, 'l', '')
    facing(k, [w, back], [0, back], (w) => {
      panel(k, w / 2, 5.7, 0, w, 12.1, brown)
      for (const y of [1.4, 5, 8.8]) for (const x of [2.4, 6.3]) plain(k, x, y, 1.05, 1.8)
    })
    facing(k, [w, 0], [w, back], () => pipe(k, 0.4, 11.4, white))
    chimney(k, [w - 0.55, -2.4], [0.75, 1.3], [11.6, 13.9], brown, 2)
    // Yard walls and the outhouse at the far end
    for (const x of [w + 0.12, 0.35]) {
      k.box(x, 0.9, -12.7, 0.23, 2.6, 6.4, gault)
      k.box(x, 2.23, -12.7, 0.31, 0.08, 6.4, 'stone:#a89d86')
    }
    range(k, [0.7, 9.15], [-15.8, -20.8], [deep, 3.5], gault)
  })
}

// No. 1: an old tiled cottage whose long side faces its garden on Lensfield Road
function cottage(k: Kit, site: Feature) {
  front(k, site, [315.5, 650.3], [336.4, 645.2], (w) => {
    const old = 'stock:#d2c19c',
      tile = 'slate:#a5715a',
      deepWall = -6.5,
      at = Array.from({ length: 7 }, (_, i) => 1.75 + i * 3)
    const upper = row(at, 3.3, 1, 1.1, { d: 0.07 }),
      lower = row([1.75, 4.75, 10.75, 13.75, 19.75], 0.9, 1.05, 1.3, { d: 0.07 }),
      hall: Hole = { x: 7.75, y: 0, w: 1, h: 2.15, d: 0.12 }
    wall(k, [0, w], [deep, 5.2], old, [...upper, ...lower, hall])
    const casement = (o: Hole) => {
      const z = -0.07
      panel(k, o.x, o.y + o.h / 2, z + 0.01, o.w, o.h, 'glass:#3a4655')
      for (const s of [-1, 0, 1])
        k.box(o.x + s * (o.w / 2 - 0.035), o.y + o.h / 2, z + 0.04, 0.08, o.h, 0.07, white)
      for (const t of [0.04, 0.96]) k.box(o.x, o.y + o.h * t, z + 0.04, o.w, 0.08, 0.07, white)
      for (const s of [-0.25, 0.25]) panel(k, o.x + s * o.w, o.y + o.h / 2, z + 0.03, 0.022, o.h - 0.1, white)
      for (const t of [0.35, 0.66]) panel(k, o.x, o.y + o.h * t, z + 0.032, o.w - 0.1, 0.022, white)
    }
    for (const o of [...upper, ...lower]) casement(o)
    door(k, hall, '#56614d', { panels: 2 })
    ridged(k, [-0.05, w + 0.05], [0.28, deepWall], [5.12, 8.4], tile, old, -3.25)
    k.box(w / 2, 5.14, 0.24, w + 0.1, 0.13, 0.16, '#463c33')
    // Dormers stand over every window of the first five
    for (const x of at.slice(0, 5)) dormer(k, [x, 5.75, -0.32], 1.2, 1.05, 1.5, '#cfc9ba')
    chimney(k, [6.9, -3.25], [2.5, 0.8], [7.4, 9.8], old, 6)
    k.rod(4.6, 7, -2.4, 4.6, 9.9, -2.4, 0.13, 'metal:#8a5a48', 8)
    // Gable towards Trumpington Street, then the lower modern range behind
    facing(k, [0, deepWall], [0, 0], (d) => {
      const holes = [
        ...row([2.2, 4.4], 1.1, 0.95, 1.2, { d: 0.07 }),
        ...row([3.25], 3.4, 0.95, 1.1, { d: 0.07 }),
      ]
      wall(k, [0, d], [deep, 5.12], old, holes)
      holes.forEach(casement)
    })
    range(k, [0, w], [0, deepWall], [deep, 5.12], old, 'r', '')
    range(k, [0, w - 0.05], [deepWall, -10.2], [deep, 5], brown, 'rbl', '')
    ridged(k, [-0.05, w], [deepWall + 0.5, -10.4], [5, 7], tile, brown)
    facing(k, [w, -10.2], [0, -10.2], () => {
      for (const y of [1, 3.3]) for (const x of [2.5, 7, 11.5, 16]) plain(k, x, y, 1.2, 1.1)
    })
  })
}

// Offsets of both kerbs and of the back of each footway, by distance north of the bend.
// The core's kerbs stand 3.52 m from the line at the north end.
const join = 61.95
const narrow = (s: number) => {
  const t = Math.max(0, Math.min(1, (s - 52) / (join - 52)))
  return t * t * (3 - 2 * t)
}
const east = (s: number) => 6.2 - 2.68 * narrow(s),
  west = (s: number) => -6.1 + 2.58 * narrow(s)
const fronts: Vec2[] = [
  [-12, 8.36],
  [2.56, 8.36],
  [12.85, 8.5],
  [13.1, 10.22],
  [42.3, 10.36],
  [join + 1, 10.62],
]
const behind = (s: number) => {
  const i = Math.max(
      1,
      fronts.findIndex(([at]) => at >= s)
    ),
    [[a, b], [c, d]] = [fronts[i - 1], fronts[i]]
  return b + ((d - b) * (s - a)) / (c - a)
}
/** The carriageway lies just below the standard streets that run into it. */
const low = -0.021,
  high = 0.012
/**
 * Share of the last three metres before the core. The road rises to the core's road, but
 * the footway stays at walking height, and a kerbstone closes the step to the core's flags.
 */
const rise = (s: number) => Math.max(0, Math.min(1, (s - join + 3) / 3))
/** The last few centimetres run on just under the core's flags and road. */
const under = (s: number) => (s > join ? 0.005 : 0)
/** The west kerb sinks to the road where the lane beside the engineers' building comes in. */
const sunk = (s: number) => Math.max(0, Math.min(1, (s - 56.5) / 1.5))

const ribbon: Place['ribbon'] = (k, f, index, { point, d }) => {
  if (f.id !== 'w1094374095') return
  const start = index ? 0 : -d,
    stop = index ? d + 0.12 : 0
  const corner = -4.53 // The kerb turns into Lensfield Road from here.
  const cuts = [-8, corner, 0, 2.56, 12.85, 13.1, 52, 53.5, 55, 56.5, 58, join - 3, 60.5]
  for (let s = 4; s < 52; s += 4) cuts.push(s)
  const stops = [start, ...cuts.filter((s) => s > start + 0.05 && s < stop - 0.05).sort((a, b) => a - b), stop]
  const at = (s: number, r: number, y: number): P3 => point((s - start) / d, r, y)
  stops.slice(1).forEach((t, i) => {
    const s = stops[i]
    /** One course between two offsets, with the scan laid along the street. */
    const lay = (l: Vec2, r: Vec2, [yl, yr]: [Vec2, Vec2], finish: string, scale = 1) => {
      const [a, b, c, e] = [at(s, l[0], yl[0]), at(s, r[0], yr[0]), at(t, r[1], yr[1]), at(t, l[1], yl[1])],
        uv = [l[0], r[0], r[1], l[1]].map((x, j): Vec2 => [x * scale, (j < 2 ? s : t) * scale])
      k.tri(a, b, c, finish, [uv[0], uv[1], uv[2]])
      k.tri(a, c, e, finish, [uv[0], uv[2], uv[3]])
    }
    const each = (g: (s: number) => number): Vec2 => [g(s), g(t)]
    const flat = (y: number): Vec2 => [y, y]
    const camber = (s: number) => low + 0.012 * rise(s) - under(s)
    lay(each(west), each(east), [each(camber), each(camber)], road, 1)
    for (const side of [-1, 1] as const) {
      if (side > 0 && t <= corner + 0.01) continue
      const crossing = side < 0 && s > 57.9,
        down = (s: number, from: number, to: number) => (side < 0 ? from + (to - from) * sunk(s) : from)
      const edge = side < 0 ? west : east,
        top = each((s) => down(s, high + 0.0075 * rise(s) - under(s), camber(s))),
        rear = each((s) => down(s, high - 0.004 + 0.003 * rise(s) - under(s), -0.012))
      const strip = (
        from: (s: number) => number,
        to: (s: number) => number,
        y: [Vec2, Vec2],
        finish: string,
        scale = 1
      ) =>
        side < 0
          ? lay(each(to), each(from), [y[1], y[0]], finish, scale)
          : lay(each(from), each(to), y, finish, scale)
      if (crossing) {
        strip(edge, () => (s >= 60.4 ? -6.75 : -8.5), [top, rear], 'asphalt:#a9a7a2')
        continue
      }
      strip(edge, (s) => edge(s) + side * 0.15, [top, top], kerb)
      const face = [
        at(s, edge(s), low - 0.01),
        at(s, edge(s), top[0]),
        at(t, edge(t), top[1]),
        at(t, edge(t), low - 0.01),
      ]
      if (side < 0) face.reverse()
      k.groundWall(face[0], face[1], face[2], face[3], 'stone:#807a6f')
      strip(
        (s) => edge(s) + side * 0.15,
        side < 0 ? () => -8.5 : (s) => behind(s) + 0.06,
        [top, rear],
        side > 0 ? york : slabs,
        side > 0 ? 0.87 : 1
      )
      for (const inset of [0.31, 0.445])
        strip(
          (s) => edge(s) - side * (inset + 0.025),
          (s) => edge(s) - side * (inset - 0.025),
          [each((s) => camber(s) + 0.007), each((s) => camber(s) + 0.007)],
          yellow
        )
      if (side > 0 && t > join)
        k.groundWall(
          at(join, edge(join), 0),
          at(join, edge(join), 0.043),
          at(join, behind(join), 0.032),
          at(join, behind(join), 0),
          kerb
        )
    }
  })
  if (!index) return
  const line = (s: number, r: number, long: number, wide: number, turn = 0) =>
    k.box(s, low + 0.004, r, long, 0.006, wide, paint, 0, turn)
  k.at(308.2, 0, 655, bearing, () => {
    // Hatching between two broken lines, which close on the island
    for (let s = 14; s < 42; s += 6) for (const r of [-1.05, 1.05]) line(s + 2, r, 4, 0.11)
    for (let s = 13.5; s < 43; s += 4.2) line(s, 0, 2.7, 0.24, 0.85)
    line(43.2, -0.55, 3.6, 0.11, -0.28)
    line(43.2, 0.85, 3.6, 0.11, 0.12)
    for (const s of [50.5, 55.5]) line(s, 0, 2.6, 0.11)
    // Two lanes towards the junction, each with an arrow
    for (let s = -0.6; s < 12; s += 5.4) line(s, -0.1, 3.4, 0.11)
    for (let s = 0.6; s < 22; s += 5.4) line(s, 3.15, 3, 0.1)
    for (const [s, r] of [
      [8.2, 1.6],
      [6.6, 4.75],
    ]) {
      line(s + 1.3, r, 3, 0.16)
      k.convexGround([[s - 1.5, r], [s - 0.1, r + 0.42], [s - 0.1, r - 0.42]], low + 0.007, paint) // prettier-ignore
    }
  })
}

/** Points where the east kerb turns into Lensfield Road. */
const turn = Array.from({ length: 9 }, (_, i): Vec2 => {
  const a = ((162.2 - i * 9.64) * Math.PI) / 180
  return [319.771 + 4.5 * Math.cos(a), 656.047 + 4.5 * Math.sin(a)]
})

/** Flags along a frontage. The scan is turned to run with it. */
function flags(k: Kit, ring: Vec2[], y: number, finish = york, turned = bearing) {
  const [c, s] = [Math.cos(turned) * 0.87, Math.sin(turned) * 0.87]
  terrain(k, () => {
    for (const face of ShapeUtils.triangulateShape(
      ring.map(([x, z]) => new Vector2(x, z)),
      []
    )) {
      const [a, b, d] = face.map((i) => ring[i])
      const down = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) > 0
      const p = down ? [a, d, b] : [a, b, d]
      const [u, v, w] = p.map(([x, z]): P3 => [x, y, z])
      k.tri(
        u,
        v,
        w,
        finish,
        p.map(([x, z]): Vec2 => [x * s + z * c, x * c - z * s])
      )
    }
  })
}

const bronze = 'metal:#9c5f3c'
/** Fluted post with a tubular lantern, by Sir Albert Richardson. The older ones are in Streets.ts. */
function richardson(k: Kit) {
  k.cyl(0, 0.32, 0, 0.113, 0.164, 0.793, bronze, 16)
  k.cyl(0, 2.239, 0, 0.053, 0.094, 3.23, bronze, 16)
  for (let i = 0; i < 12; i++) {
    const [x, z] = [Math.sin((i * Math.PI) / 6), Math.cos((i * Math.PI) / 6)]
    k.rod(0.089 * x, 0.75, 0.089 * z, 0.051 * x, 3.765, 0.051 * z, 0.009, bronze, 5)
  }
  for (const y of [0.125, 0.625, 0.777, 3.706, 3.786]) k.cyl(0, y, 0, 0.121, 0.129, 0.049, bronze, 16)
  k.cyl(0, 3.896, 0, 0.168, 0.077, 0.191, bronze, 16)
  k.cyl(0, 4.716, 0, 0.134, 0.134, 1.476, '!#fdf3da', 16)
  for (const y of [3.994, 5.438]) k.cyl(0, y, 0, 0.159, 0.159, 0.073, bronze, 16)
  k.cyl(0, 5.525, 0, 0.07, 0.151, 0.141, bronze, 16)
}
function pillarBox(k: Kit) {
  const red = '#a81b13'
  k.cyl(0, 0.19, 0, 0.32, 0.34, 0.39, 'metal:#23262a', 20)
  k.cyl(0, 0.87, 0, 0.305, 0.305, 1.04, red, 20)
  for (const y of [0.39, 1.37, 1.43]) k.cyl(0, y, 0, 0.335, 0.335, 0.055, red, 20)
  k.cyl(0, 1.484, 0, 0.17, 0.341, 0.104, red, 20)
  k.box(0, 1.214, 0.297, 0.37, 0.145, 0.087, red)
  k.box(0, 1.181, 0.345, 0.313, 0.054, 0.01, '#161417')
  k.box(0, 0.941, 0.295, 0.158, 0.232, 0.029, '#e3e1d1')
}
/** Traffic light whose lamps face local +Z. */
function trafficLight(k: Kit) {
  k.cyl(0, 1.6, 0, 0.055, 0.055, 3.3, 'metal:#8d9292', 10)
  k.box(0, 2.75, 0.12, 0.42, 1.05, 0.03, '#17181a')
  k.box(0, 2.75, 0.2, 0.26, 0.86, 0.16, '#17181a')
  for (const [y, tint] of [
    [3.03, '#5c1512'],
    [2.75, '#5a4312'],
    [2.47, '!#37c271'],
  ] as const)
    k.cyl(0, y, 0.285, 0.09, 0.09, 0.02, tint, 12, Math.PI / 2)
  k.box(0, 1.1, 0.09, 0.13, 0.26, 0.09, '#d9b52c')
}

/** Place upright objects on the surface that carries the walkers. */
const stand = (k: Kit, [x, z]: Vec2, yaw: number, draw: () => void) =>
  rigid(k, walkHeight(x, z), () => k.at(x, 0, z, yaw, draw))

function* paintGround(k: Kit) {
  // Corner of Lensfield Road
  pave(k, [...turn, [320.1, 664.4], [311.5, 665.3], [313.9, 654.5]], low, road)
  const corner: Vec2[] = [
    ...turn,
    [320, 658.62],
    [318.6, 658.75],
    [317.5, 657.55],
    [316.75, 654.8],
    [315.44, 657.2],
  ]
  flags(k, corner.reverse(), high - 0.002)
  pave(k, [[305.7, 667.2], [311.5, 665.3], [309.6, 670.4]], -0.03, road) // prettier-ignore
  // Slabs round the west corner, over the ends of the footways that meet there
  pave(k, [[303.3, 667.75], [305.7, 667.05], [307.3, 668.6], [308.35, 671.05], [306.6, 671.35], [306.1, 669.2], [304.9, 669.2]], -0.013, slabs) // prettier-ignore
  yield
  along(k, turn, 1, (w) => {
    k.box(0, high - 0.06, -0.075, w + 0.03, 0.12, 0.15, kerb)
    for (const z of [0.31, 0.445]) k.box(0, low + 0.004, z, w + 0.02, 0.006, 0.05, yellow)
  })
  yield
  // Pavement behind the flags of the core, from the houses to its back edge
  const edge: Vec2[] = [
      [286.3, 557.9],
      [289, 564.4],
      [294.6, 578.4],
      [298.85, 593.35],
    ],
    lip = edge.map(([x, z]): Vec2 => [x + 0.46, z - 0.16]),
    hidden = edge.map(([x, z]): Vec2 => [x - 0.3, z + 0.1])
  flags(
    k,
    [
      ...lip,
      [302.65, 592.4],
      [302.3, 591.05],
      [303.45, 587.75],
      [299.4, 577.3],
      [299.75, 577.4],
      [295.45, 568.5],
      [290.65, 558.85],
      [289.95, 558.15],
      [286.76, 557.74],
    ].slice(1) as Vec2[],
    high - 0.004
  )
  yield
  terrain(k, () =>
    hidden.slice(1).forEach((b, i) => {
      // It starts just below them, so no lawn shows at the seam.
      const a = hidden[i],
        [p, q] = [lip[i], lip[i + 1]],
        y = high - 0.004
      k.tri([a[0], 0.026, a[1]], [q[0], y, q[1]], [p[0], y, p[1]], york)
      k.tri([a[0], 0.026, a[1]], [b[0], 0.026, b[1]], [q[0], y, q[1]], york)
    })
  )
  // The wedge between those flags and the lower forecourt of the hotel
  terrain(k, () => {
    const [a, b, c, d]: P3[] = [
      [285.9, 0.026, 558.1],
      [287.95, -0.036, 559.25],
      [281, -0.04, 545.2],
      [280.6, 0.02, 545.2],
    ]
    k.tri(a, b, c, york)
    k.tri(a, c, d, york)
  })
  yield
  // Blister paving runs from the crossing to the wall of No. 14.
  pave(k, [[287.2, 559.6], [288, 561.4], [291.4, 560.3], [290.7, 559]], high + 0.006, 'tactile:#b98672') // prettier-ignore
  yield
  // Ground inside the railings and round the flights
  pave(k, [before(-0.2, 0), before(-0.2, 1.98), before(21, 1.95), before(21, 0)], high + 0.002, 'flags:#bdb29d')
  yield
  pave(k, [[307.9, 606.9], [307.5, 611.5], [315.5, 609.5], [314.4, 605.4]], high, york) // prettier-ignore
  pave(k, [before(14.2, 0), before(16.7, 0.1), before(16.7, -6.2), before(14.2, -6.2)], high, york)
  yield
  pave(k, [[299.4, 577.3], [303.4, 587.7], [307, 586.4], [302.9, 575.8]], 0.016, 'aggregate:#6d6250') // prettier-ignore
  pave(k, [[303.4, 587.7], [302.25, 591.2], [304.3, 591.2], [309.9, 589.9], [308.5, 585.9]], 0.016, 'flags:#bdb29d') // prettier-ignore
  yield
  pave(k, [[314.5, 637.9], [313.1, 640.5], [318.7, 639.2], [318.1, 637.1]], high, 'cobble:#b3a794') // prettier-ignore
  pave(k, [[318.1, 637.1], [318.7, 639.2], [334.2, 635.4], [334.6, 633.2]], -0.02, 'cobble:#b3a794') // prettier-ignore
  yield
  pave(k, [[312.6, 631.5], [314.3, 638.1], [313.5, 638.3], [311.8, 631.7]], high + 0.01, 'flags:#a59b88') // prettier-ignore
  pave(k, [[315.5, 650.3], [317.5, 657.5], [318.7, 658.7], [337.7, 656.9], [338.5, 652.8], [337.7, 645], [336.4, 645.2]], -0.03, 'grass:#7d9c52') // prettier-ignore
  yield
}

function* paintBoundaries(k: Kit) {
  // Brook House: a low wall, piers, railings and dark planting on both sides of the steps
  const [a, b]: Vec2[] = [
      [299.45, 577.4],
      [302.3, 584.75],
    ],
    south: Vec2[] = [
      [303.3, 587.4],
      [306.9, 586.3],
    ]
  for (const line of [[a, b], south, [[302.75, 575.95], a] as Vec2[]]) {
    gardenWall(k, line, 0.62, gault, 'stone:#a89d86', 0.3)
    railings(k, line, { foot: 0.66, high: 1.45 })
    yield
  }
  for (const [x, z, size, tint] of [
    [301.6, 579.6, 2.5, '#8d9a72'],
    [302.9, 582.2, 1.5, '#5d7f45'],
    [303.6, 584, 1, '#8a8a4c'],
    [304.6, 587, 0.9, '#5d7f45'],
    [303.9, 589.2, 1.1, '#55753f'],
    [311.6, 608.4, 1.2, '#55753f'],
  ] as const) {
    shrub(k, x, z, size, tint)
    yield
  }
  // The silk tassel bush against the bare return of No. 11, cut back since 2019
  rigid(k, k.ground(301.3, 577.5), () =>
    leafyShrub(k, [301.35, -0.03, 577.6], 2.3, 4.4, foliage('#7f8a63'), { seed: 2, cards: 150 })
  )
  yield
  railings(k, [[303.4, 587.75], [302.3, 591.05]]) // prettier-ignore
  yield
  for (const [u, v] of [
    [0, 6.3],
    [9.85, 21],
  ]) {
    railings(k, [before(u, 1.85), before(v, 1.8)])
    yield
  }
  for (const u of [6.3, 9.85]) railings(k, [before(u, 1.8), before(u, 0.1)])
  yield
  // No. 2, and the way to its yard
  railings(k, [[311.8, 631.75], [313.45, 638.25]], { high: 1.05 }) // prettier-ignore
  railings(k, [[311.8, 631.75], [312.55, 631.55]], { high: 1.05 }) // prettier-ignore
  yield
  terrain(k, () => {
    k.at(pier[0], 0, pier[1], yawOf([312.1, 629.6], [314.3, 638.1]), () => {
      k.box(0, 1.05, 0, 0.66, 2.3, 0.66, brown)
      k.box(0, 2.24, 0, 0.78, 0.1, 0.78, 'stone:#a89d86')
    })
    k.at(318.4, 0, 638.15, yawOf([318.1, 637.2], [318.7, 639.1]), () => {
      for (const s of [-1, 1]) {
        k.box(s * 0.5, 0.95, 0, 0.94, 1.75, 0.05, 'matte:#6d5a45')
        k.box(s * 0.5, 1.5, 0.035, 0.94, 0.12, 0.03, 'matte:#5e4d3a')
        k.box(s * 0.5, 0.4, 0.035, 0.94, 0.12, 0.03, 'matte:#5e4d3a')
      }
    })
    // Lantern behind the pier
    k.at(316.3, 0, 638.2, 0, () => {
      k.cyl(0, 1.2, 0, 0.035, 0.05, 2.5, iron, 8)
      k.box(0, 2.6, 0, 0.2, 0.3, 0.2, '!#f3dfae')
      k.box(0, 2.79, 0, 0.28, 0.06, 0.28, iron)
    })
  })
  yield
  gardenWall(k, gardenLine, 1.86, warm, 'slate:#8a6a58', 0.35)
  yield
  const [p, q] = [gardenLine[2], gardenLine[3]],
    d = length(p, q)
  terrain(k, () =>
    k.at(p[0] + ((q[0] - p[0]) * 3.4) / d, 0, p[1] + ((q[1] - p[1]) * 3.4) / d, yawOf(p, q), () => {
      k.box(0, 1.55, 0.19, 1.5, 0.24, 0.02, '#eceae0')
      k.sign(0, 1.55, 0.204, 1.46, 0.2, 'LENSFIELD ROAD', '#eceae0', '#22231f', 0, {
        font: 'Arial,sans-serif',
        weight: 600,
        height: 0.56,
      })
    })
  )
  yield
  // Climbers and low planting under the windows of the cottage
  for (let i = 0; i < 6; i++) {
    const u = 3.2 + i * 3.05
    rigid(k, k.ground(315.6 + u * 0.971, 650.6 - u * 0.237), () =>
      leafyShrub(
        k,
        [315.65 + u * 0.971, -0.05, 650.75 - u * 0.237],
        1.15,
        i % 2 ? 2.6 : 4.1,
        foliage('#97a04e'),
        {
          seed: i,
          cards: 46,
        }
      )
    )
    yield
  }
  for (const [x, z, size] of [
    [319.4, 655.6, 1.5],
    [322.6, 655.8, 1.2],
    [326.2, 655.4, 1.7],
  ])
    shrub(k, x, z, size, '#58783f')
}

function* paintFurniture(k: Kit) {
  stand(k, candle, 0, () => richardson(k))
  stand(k, letterBox, bearing + Math.PI, () => pillarBox(k))
  yield
  stand(k, totem, bearing + Math.PI / 2, () => {
    k.cyl(0, 0.06, 0, 0.12, 0.2, 0.12, black, 12)
    k.box(0, 1.5, 0, 0.09, 3, 0.09, black)
    k.box(0.36, 2.55, 0, 0.62, 0.9, 0.06, black)
    for (const y of [2.78, 2.62, 2.46]) k.box(0.36, y, 0, 0.5, 0.03, 0.066, '#c9b985')
  })
  stand(k, cabinet, bearing, () => {
    k.box(0, 0.74, 0, 1, 1.48, 0.4, '#8b9a96')
    k.box(0, 1.5, 0, 1.06, 0.05, 0.46, '#98a5a1')
    k.box(0, 0.75, -0.206, 0.015, 1.36, 0.01, '#5d6a67')
  })
  yield
  stands.forEach((p, i) =>
    stand(k, p, bearing, () => {
      cycleStand(k, 0, 0, 'metal:#3b3e40')
      if (i === 1) k.at(0.14, 0, 0, 0, () => bicycle(k, '#2c7d6b', false))
    })
  )
  yield
  signals.forEach((p, i) =>
    stand(k, p, bearing + (i ? -1 : 1) * (Math.PI / 2) + (i ? -0.14 : -0.14), () => trafficLight(k))
  )
  for (const [x, z] of lamps) lampColumn(k, x, z, bearing, 8, 'metal:#7f8586')
  yield
  // Speed limit post by the brick pier
  stand(k, roundel, bearing + Math.PI / 2, () => {
    k.cyl(0, 1.3, 0, 0.04, 0.04, 2.7, 'metal:#8d9292', 8)
    for (const s of [1, -1])
      k.at(0, 2.35, 0, s > 0 ? 0 : Math.PI, () => {
        k.cyl(0, 0, 0.05, 0.26, 0.26, 0.012, '#b8241c', 20, Math.PI / 2)
        k.cyl(0, 0, 0.058, 0.2, 0.2, 0.012, '#f0eee6', 20, Math.PI / 2)
        k.sign(0, 0, 0.067, 0.3, 0.22, '30', 'transparent', '#17181a', 0, {
          font: 'Arial,sans-serif',
          height: 0.9,
        })
      })
  })
  // The island stands on the east of the line, clear of the northbound buses.
  stand(k, island, bearing, () => {
    k.box(0, 0.01, 0, 2.6, 0.2, 0.8, kerb)
    k.box(0, 0.112, 0, 2.3, 0.01, 0.5, 'asphalt:#9b9892')
    for (const s of [-1, 1]) {
      k.box(s * 0.95, 0.17, 0, 0.22, 0.14, 0.32, '#1d1f22')
      k.box(s * 0.95, 0.68, 0, 0.14, 0.9, 0.28, '#e3b51c')
      k.at(s * 1.026, 0.82, 0, (s * Math.PI) / 2, () => {
        k.cyl(0, 0, 0, 0.12, 0.12, 0.01, '#2456a4', 16, Math.PI / 2)
        k.box(0, 0, 0.008, 0.04, 0.15, 0.006, '#f0eee6', 0, 0, -0.785)
      })
    }
  })
}

const place: Place = {
  ribbon,
  *paint(k) {
    yield* paintGround(k)
    yield* paintBoundaries(k)
    yield* paintFurniture(k)
  },
  homes: {
    w166254830: (k, site) => shuttered(k, site, [0, 6.3]),
    w134022573: (k, site) => shuttered(k, site, [6.3, 10.75]),
    w166254831: fourStoreys,
    w166254829: brookHouse,
    w166254839: link,
    w166254838: (k, site) => stuccoPair(k, site, false),
    w166254837: (k, site) => stuccoPair(k, site, true),
    w166254832: courtNorth,
    w166254833: courtEast,
    w166254841: whiteGable,
    w166254840: lowShops,
    w166254834: stuccoAndBrick,
    w134053928: cottage,
  },
}
export default place
