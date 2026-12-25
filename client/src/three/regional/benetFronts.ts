import type { Feature, Vec2 } from '../../geo'
import { panel } from '../blocks/botolphMasonry'
import type { Kit } from '../kit'
import { cycleStand, pitched, sheet, type P3 } from './placeParts'
import {
  architrave,
  band,
  canted,
  chimney,
  deep,
  door,
  facing,
  flatArch,
  flight,
  iron,
  pipe,
  plain,
  range,
  row,
  sash,
  slates,
  wall,
  white,
  type Hole,
} from './trumpingtonFronts'

// Nos 1 to 5 Bene't Place, the shelter behind them and Nos 69 to 71 Lensfield Road.
// ./places/benetPlace.ts lists the sources.
const gault = 'stock:#d9dace',
  grey = 'stock:#c8cdc6',
  rubbed = 'stock:#e0d5b6',
  back = 'stock:#b9b2a1',
  stone = 'stone:#d9cdb4',
  soot = 'stock:#b3afa6',
  blue = 'matte:#4c9bcf',
  cream = 'matte:#e6e1d3'

const hipped = (k: Kit, [x, z]: Vec2, [w, d]: Vec2, [eaves, ridge]: Vec2, over: number, turned = false) =>
  k.at(x, 0, z, turned ? Math.PI / 2 : 0, () =>
    pitched(k, { w, d, eaves, ridge, finish: slates, wall: gault, hips: [d * 0.96, d * 0.96], over })
  )

/** Two storeys of windows in one tall round-headed recess. */
function recess(k: Kit, x: number, wide: number, [foot, top]: Vec2, finish: string, holes: Hole[]) {
  k.at(0, 0, -0.11, 0, () => {
    wall(k, [x - wide / 2 - 0.02, x + wide / 2 + 0.02], [foot, top], finish, holes, white)
    for (const o of holes) {
      sash(k, o, { sill: white })
      flatArch(k, o, rubbed, 0.26)
    }
  })
}
const niche = (x: number, wide: number, foot: number, top: number): Hole => ({
  x,
  y: foot,
  w: wide,
  h: top - foot,
  d: 0.11,
  arch: true,
})

function first(k: Kit, _site: Feature) {
  // The garden stands a little above the middle of the outline.
  facing(
    k,
    [339.2, 652.7],
    [347.4, 651.8],
    (w) => {
      const hall: Hole = { x: 1.85, y: 0.14, w: 1.15, h: 3.1, d: 0.22, arch: true },
        side = [...row([1.85], 5.3, 1.1, 1.95), ...row([1.85, 5.6], 8.9, 1.05, 1.35)]
      wall(k, [0, w], [deep, 11.4], grey, [hall, ...side])
      band(k, [0, 4.05], [4.52, 4.7], 0.05, stone)
      band(k, [7.15, w], [4.52, 4.7], 0.05, stone)
      for (const o of side) {
        sash(k, o, { sill: white })
        flatArch(k, o, rubbed)
      }
      door(k, hall, '#2c3b36', { over: 0.6 })
      k.box(hall.x, 0.02, 0.2, 1.6, 0.24, 0.45, stone)
      canted(k, 5.6, [1.45, 0.85, 0.8], [deep, 7.7], cream, [[1, 2.35], [5, 2.05]], white, { cols: 3 }) // prettier-ignore
      // Deep hood of lead on scrolled iron brackets
      const [l, r, lip] = [hall.x - 0.95, hall.x + 0.95, 1.05]
      const hood: P3[][] = [
        [[l, 3.62, lip], [r, 3.62, lip], [r, 3.85, 0.6], [l, 3.85, 0.6]], // prettier-ignore
        [[l, 3.85, 0.6], [r, 3.85, 0.6], [r, 4.3, 0], [l, 4.3, 0]], // prettier-ignore
      ]
      for (const face of hood) {
        sheet(k, face, 'metal:#6f7678')
        sheet(k, [...face].reverse().map(([x, y, z]): P3 => [x, y - 0.02, z]), '#d8d2c2') // prettier-ignore
      }
      k.box(hall.x, 3.56, lip, 1.92, 0.14, 0.03, iron)
      for (const x of [l + 0.05, r - 0.05]) {
        k.rod(x, 3.58, 0, x, 3.58, lip, 0.018, iron, 5)
        k.rod(x, 2.5, 0.02, x, 3.55, lip - 0.12, 0.018, iron, 5)
        k.rod(x, 2.55, 0.03, x, 3.5, 0.1, 0.014, iron, 5)
        k.rod(x, 3, 0.05, x, 3.5, 0.45, 0.012, iron, 5)
      }
      pipe(k, 3.3, 11)
      range(k, [0, w], [0, -9.5], [deep, 11.4], grey, 'rl', '')
      facing(k, [w, -9.5], [0, -9.5], (d) => {
        panel(k, d / 2, 5.5, 0, d, 11.8, back)
        for (const y of [5.4, 8.9]) for (const x of [2, 6]) plain(k, x, y, 1, 1.6)
      })
      hipped(k, [w / 2, -4.75], [4.75, w / 2], [11.4, 12.8], 0.35, true)
      range(k, [0, 5.3], [-9.5, -13.55], [deep, 4.8], back, 'rbl')
      chimney(k, [0.6, -5], [0.8, 2], [11.2, 14.2], grey, 4)
    },
    0.18
  )
}

function middle(k: Kit, _site: Feature) {
  facing(
    k,
    [354.3, 650.2],
    [372.4, 649],
    (w) => {
      const at = Array.from({ length: 6 }, (_, i) => w / 2 + (i - 2.5) * 3),
        ends = [at[0], at[5]],
        inner = at.slice(1, 5)
      const niches = ends.map((x) => niche(x, 1.85, 0.5, 7.75)),
        open = [...row(inner, 1, 1.15, 2.2), ...row(inner, 4.7, 1.15, 2), ...row(at, 8.4, 1.1, 1.3)],
        blind = (o: Hole) => o.y > 8 && (o.x === at[1] || o.x === at[4])
      wall(k, [0, w], [deep, 11], gault, [...niches, ...open])
      for (const x of ends)
        recess(k, x, 1.85, [0.5, 7.75], gault, [
          { x, y: 1, w: 1.15, h: 2.2 },
          { x, y: 4.7, w: 1.15, h: 2 },
        ])
      for (const [i, o] of open.entries()) {
        flatArch(k, o, rubbed)
        if (blind(o)) {
          panel(k, o.x, o.y + o.h / 2, -0.1, o.w, o.h, gault)
          k.box(o.x, o.y - 0.045, 0, o.w + 0.14, 0.09, 0.2, white)
        } else sash(k, o, { sill: white, blind: i < 8 && i % 3 ? 0.18 : 0 })
      }
      for (const x of [at[3] - 1.5]) pipe(k, x, 10.7)
      range(k, [0, w], [0, -8.5], [deep, 11], gault, 'rl', '')
      facing(k, [w, -8.5], [0, -8.5], (d) => {
        panel(k, d / 2, 5.3, 0, d, 11.4, back)
        for (const y of [4.7, 8.4]) for (const x of [2.5, 6.5, 11.5, 15.5]) plain(k, x, y, 1.1, 1.6)
      })
      range(k, [0, w], [-8.5, -11], [deep, 3.4], back, 'b')
      hipped(k, [w / 2, -4.25], [w / 2, 4.25], [11, 12.5], 0.4)
      chimney(k, [w / 2, -4.2], [2.2, 0.9], [11.8, 14.2], gault, 5)
      // Lower blocks with the front doors, one set well back and one beside the corner
      const block = ([l, r]: Vec2, front: number, deepEnd: number, x: number, sides: string) => {
        const hall: Hole = { x, y: 0.6, w: 1.15, h: 2.5, d: 0.2 },
          over: Hole = { x, y: 4.85, w: 1.1, h: 1.9 }
        k.at(0, 0, front, 0, () => {
          wall(k, [l, r], [deep, 8], gault, [hall, over])
          sash(k, over, { sill: white })
          flatArch(k, over, rubbed)
          door(k, hall, '#8fb3ad', { panels: 2 })
          architrave(k, { ...hall, d: 0 }, 0.12, white)
          flight(k, x, 1.5, 1.25, 0.6, 4)
          k.box((l + r) / 2, 8.03, -0.12, r - l + 0.08, 0.1, 0.4, stone)
        })
        range(k, [l, r], [front, deepEnd], [deep, 7.95], gault, sides)
      }
      block([-5.35, 0], -4.55, -10.9, -1.65, 'bl')
      block([w, 20.1], -1.9, -5.3, 19.05, 'r')
      range(k, [w, 23], [-5.3, -11.6], [deep, 7.95], gault, 'frb')
      range(k, [23, 26.5], [-5.35, -11.8], [deep, 3.2], back, 'frb')
      chimney(k, [-4.7, -7.6], [0.8, 1.6], [7.8, 10.4], gault, 3)
    },
    0.06
  )
}

function verandah(k: Kit, _site: Feature) {
  facing(k, [389.9, 647.1], [411.8, 646], (w) => {
    const [l, r] = [2.2, 19.7],
      line: Vec2 = [l, r],
      at = Array.from({ length: 8 }, (_, i) => l + ((i + 0.5) * (r - l)) / 8)
    const low = row(at, 0.85, 1.2, 2.5),
      tall = row(at, 4.78, 1.1, 2.75),
      top = row(at, 9.45, 1.1, 1.7)
    wall(k, line, [deep, 12.1], grey, [...low, ...tall, ...top], white)
    for (const o of low) {
      sash(k, o, { rows: 2, sill: white })
      flatArch(k, o, rubbed)
    }
    for (const o of tall) sash(k, o, { rows: 3, sill: '', blind: 0 })
    for (const [i, o] of top.entries()) {
      sash(k, o, { rows: 2, sill: white, blind: i === 2 ? 0.4 : 0 })
      flatArch(k, o, rubbed, 0.24)
    }
    // Balcony on brackets, its railings and thin posts, and the curved roof over them
    const [a, b, out] = [l - 0.25, r + 0.25, 1.15],
      mid = (a + b) / 2
    k.box(mid, 4.66, out / 2, b - a, 0.12, out, 'stone:#8f8778')
    for (const y of [4.86, 5.2, 5.72]) k.box(mid, y, out - 0.04, b - a, 0.028, 0.028, iron)
    for (const x of [a, b]) for (const y of [4.86, 5.72]) k.box(x, y, out / 2, 0.026, 0.028, out, iron)
    const n = 92,
      rail = out - 0.03
    for (let i = 0; i <= n; i++) {
      const x = a + ((b - a) * i) / n
      panel(k, x, i % 2 ? 5.03 : 5.28, rail, 0.02, i % 2 ? 0.34 : 0.86, iron)
    }
    // Lace of cast iron along the edge of the roof
    k.box(mid, 7.96, rail, b - a, 0.03, 0.03, iron)
    for (let i = 0; i < 60; i++) {
      const [x, X] = [a + ((b - a) * i) / 60, a + ((b - a) * (i + 1)) / 60]
      for (const [y, Y] of [
        [7.96, 8.34],
        [8.34, 7.96],
      ])
        sheet(k, [[x, y - 0.012, rail], [X, Y - 0.012, rail], [X, Y + 0.012, rail], [x, y + 0.012, rail]], iron) // prettier-ignore
    }
    const posts = 9
    for (let i = 0; i < posts; i++) {
      const x = a + 0.06 + ((b - a - 0.12) * i) / (posts - 1)
      // Open lattice between two rods
      for (const s of [-0.09, 0.09]) k.box(x + s, 6.62, out - 0.04, 0.022, 3.8, 0.022, iron)
      for (let j = 0; j < 5; j++)
        k.rod(x - (j % 2 ? -0.09 : 0.09), 5.8 + j * 0.52, out - 0.04, x + (j % 2 ? -0.09 : 0.09), 6.32 + j * 0.52, out - 0.04, 0.01, iron, 4) // prettier-ignore
      k.rod(x, 4.1, 0.02, x, 4.6, out - 0.2, 0.024, iron, 5)
    }
    k.box(mid, 8.42, out - 0.02, b - a + 0.1, 0.16, 0.04, iron)
    const curve: Vec2[] = [
      [out + 0.12, 8.4],
      [0.85, 8.62],
      [0.45, 8.84],
      [0, 9.2],
    ]
    curve.slice(1).forEach(([z, y], i) => {
      const [front, foot] = curve[i]
      const face: P3[] = [
        [a - 0.12, foot, front],
        [b + 0.12, foot, front],
        [b + 0.12, y, z],
        [a - 0.12, y, z],
      ]
      sheet(k, face, 'metal:#7d7469')
      sheet(k, [...face].reverse().map(([x, y, z]): P3 => [x, y - 0.02, z]), '#a49c8c') // prettier-ignore
    })
    hipped(k, [(l + r) / 2, -4.75], [(r - l) / 2, 4.75], [12.1, 13.1], 0.62)
    range(k, line, [0, -9.5], [deep, 12.1], grey, 'rl', '')
    facing(k, [r, -9.5], [l, -9.5], (d) => {
      panel(k, d / 2, 5.85, 0, d, 12.5, back)
      for (const y of [4.9, 9.3]) for (const x of [2, 6, 11, 15.4]) plain(k, x, y, 1.1, 1.7)
    })
    chimney(k, [(l + r) / 2, -4.7], [1.7, 0.9], [12.6, 14.6], grey, 4)
    chimney(k, [l + 0.5, -4.2], [0.9, 2.2], [12, 14.4], grey, 4)
    // Lower wings with a blue door each. The east one is a single storey.
    for (const [from, to, high, x] of [
      [0, l, 8, 1.1],
      [r, w, 3.9, 20.85],
    ]) {
      const hall: Hole = { x, y: 0.15, w: 1, h: 2.2, d: 0.16 },
        over = high > 5 ? row([x], 3.9, 0.85, 1.4).concat(row([x], 6.1, 0.85, 1.1)) : []
      k.at(0, 0, -0.35, 0, () => {
        wall(k, [from, to], [deep, high], grey, [hall, ...over], white)
        for (const o of over) sash(k, o, { sill: white })
        door(k, hall, '#2a4397', { panels: 2 })
        architrave(k, { ...hall, d: 0 }, 0.16, white)
        k.box(x, 0.02, 0.22, 1.5, 0.3, 0.55, stone)
        k.box((from + to) / 2, high + 0.03, -0.1, to - from + 0.08, 0.1, 0.4, stone)
      })
      range(k, [from, to], [-0.35, -9.5], [deep, high], grey, from ? 'rb' : 'bl')
    }
    range(k, [0, w], [-9.5, -13.8], [deep, 3], back, 'rbl')
  })
}

function shelter(k: Kit, _site: Feature) {
  facing(k, [380, 629.4], [390.8, 624.3], (w) => {
    const steel = 'metal:#9aa0a1',
      bay = (w - 0.4) / 4
    const arch = (t: number): Vec2 => [-0.1 - t * 3.6, 2 + 0.75 * Math.sin(Math.PI * (0.12 + 0.76 * t))]
    for (let i = 0; i <= 4; i++) {
      const x = 0.2 + i * bay
      for (const t of [0.05, 0.95]) {
        const [z, y] = arch(t)
        k.rod(x, -0.1, z, x, y, z, 0.045, steel, 8)
      }
      for (let j = 0; j < 6; j++) {
        const [[z, y], [Z, Y]] = [arch(j / 6), arch((j + 1) / 6)]
        k.rod(x, y, z, x, Y, Z, 0.03, steel, 5)
      }
    }
    for (let j = 0; j < 6; j++) {
      const [[z, y], [Z, Y]] = [arch(j / 6), arch((j + 1) / 6)]
      k.box(w / 2, (y + Y) / 2 + 0.05, (z + Z) / 2, w, 0.012, Math.hypot(z - Z, y - Y) + 0.01, 'plateGlass:#c3d0d0', Math.atan2(y - Y, z - Z) * -1) // prettier-ignore
    }
    for (let i = 0; i < 8; i++) k.at(1.1 + i * 1.02, 0, -1.9, 0, () => cycleStand(k, 0, 0, steel))
    for (const x of [9.9, 11.1]) {
      k.box(x, 0.6, -2.4, 1, 1.1, 0.85, '#3b4a42')
      k.box(x, 1.2, -2.4, 1.06, 0.1, 0.92, '#2c3832')
    }
  })
}

/** Plate glass in a blue frame. The rooms behind are screened. */
function shopWindow(k: Kit, o: Hole, lights: number) {
  const { x, y, w, h, d = 0.12 } = o
  panel(k, x, y + h / 2, -d, w, h, 'glass:#4a5863')
  panel(k, x, y + h * 0.3, -d + 0.02, w - 0.12, h * 0.6, '#c9ccc6')
  for (let i = 0; i <= lights; i++)
    k.box(x + (i / lights - 0.5) * (w - 0.07), y + h / 2, -d / 2, 0.07, h, d, blue)
  for (const t of [0.03, 0.82, 0.98]) k.box(x, y + h * t, -d / 2, w, 0.06, d, blue)
  k.box(x, y - 0.03, 0.04, w + 0.1, 0.07, 0.16, blue)
}

function corner(k: Kit, _site: Feature) {
  facing(k, [365.7, 670.1], [353.2, 671.4], (w) => {
    const at = [1.6, 4.7, 7.8, 10.9],
      upper = [...row(at, 4.2, 0.95, 1.5), ...row(at, 6.95, 0.95, 1.4)]
    const upstairs = (holes: Hole[]) => {
      for (const o of holes) {
        sash(k, o, { cols: 1, rows: 1, sill: 'stone:#b9ad98' })
        flatArch(k, o, 'stock:#bfb8a8', 0.26)
      }
    }
    wall(k, [0, w], [3.55, 9.2], soot, upper)
    upstairs(upper)
    k.box(w / 2, 9.16, 0.1, w + 0.1, 0.14, 0.24, '#3b3b3a')
    // Two blue shopfronts with the arched house door between them
    const panes: Hole[] = [
        { x: 1.75, y: 0.55, w: 2.5, h: 2.1 },
        { x: 5.25, y: 0.55, w: 2.4, h: 2.1 },
        { x: 9.75, y: 0.55, w: 1.75, h: 2.3 },
      ],
      doors: Hole[] = [
        { x: 3.52, y: -0.08, w: 0.92, h: 2.73, d: 0.4 },
        { x: 11.35, y: -0.08, w: 0.95, h: 2.93, d: 0.12 },
      ],
      house: Hole = { x: 7.75, y: 0.05, w: 1, h: 2.85, d: 0.16, arch: true }
    wall(k, [0, 6.95], [deep, 3.55], blue, [...panes.slice(0, 2), doors[0]])
    wall(k, [6.95, 8.5], [deep, 3.55], cream, [house])
    wall(k, [8.5, w], [deep, 3.75], blue, [panes[2], doors[1]])
    panes.forEach((o, i) => shopWindow(k, o, i === 2 ? 2 : 3))
    for (const o of doors) {
      door(k, o, blue, { over: 0.5, frame: blue, panels: 2 })
      panel(k, o.x, 1.3, -(o.d ?? 0) + 0.06, 0.55, 1.5, 'glass:#4a5863')
    }
    door(k, house, white, { over: 0.55, panels: 2 })
    k.box(house.x, 3.02, 0.05, 0.26, 0.4, 0.1, cream)
    const fascia = (line: Vec2, low: number) => {
      band(k, line, [low, low + 0.55], 0.12, 'matte:#4590c4')
      band(k, line, [low + 0.55, low + 0.65], 0.26, blue)
    }
    fascia([0.05, 6.9], 2.8)
    fascia([8.55, w + 0.1], 3.08)
    for (const x of [0.14, 6.82, 8.62, w - 0.1]) k.box(x, 1.4, 0.05, 0.2, 2.9, 0.1, blue)
    // The side is taller than it is long, and skew to the front.
    const far: Vec2 = [14.1, -8]
    facing(k, [w, 0], far, (d) => {
      const holes = [2, 5.9].flatMap((x) => [...row([x], 4.2, 0.95, 1.5), ...row([x], 6.95, 0.95, 1.4)]),
        shop = row([1.5, 5.2], 0.95, 1.05, 1.75)
      wall(k, [0, d], [3.75, 9.2], soot, holes)
      upstairs(holes)
      k.tri([0, 9.2, 0], [d, 9.2, 0], [d / 2, 10.95, 0], soot)
      const pitch = Math.atan2(1.75, d / 2)
      for (const s of [-1, 1])
        k.box(
          d / 2 + (s * d) / 4,
          10.12,
          -0.06,
          Math.hypot(1.75, d / 2) + 0.05,
          0.1,
          0.3,
          'stone:#9c907c',
          0,
          0,
          -s * pitch
        )
      wall(k, [0, 6.7], [deep, 3.75], cream, shop)
      wall(k, [6.7, d], [deep, 3.75], soot)
      for (const o of shop) {
        shopWindow(k, o, 1)
        architrave(k, { ...o, d: 0 }, 0.13, blue)
      }
      fascia([-0.1, 6.7], 3.08)
      band(k, [0, 6.7], [deep, 0.25], 0.03, blue)
      pipe(k, 7, 9)
    })
    facing(k, far, [0.1, -8.6], (d) => {
      panel(k, d / 2, 4.4, 0, d, 9.6, soot)
      for (const y of [4.2, 6.95]) for (const x of [2.4, 6.4, 10.4]) plain(k, x, y, 0.95, 1.4)
    })
    facing(k, [0.1, -8.6], [0, 0], (d) => k.tri([0, 9, 0], [d, 9, 0], [d / 2, 10.8, 0], soot))
    const ridge: P3[] = [
      [0, 10.8, -4],
      [13.3, 10.8, -4],
    ]
    sheet(k, [[-0.02, 9.2, 0.16], [w, 9.2, 0.16], ridge[1], ridge[0]], slates) // prettier-ignore
    sheet(k, [[14.05, 9.2, -8.05], [0.1, 9.2, -8.65], ridge[0], ridge[1]], slates) // prettier-ignore
    for (const [x, pots] of [
      [1, 4],
      [6.3, 5],
      [w - 0.3, 4],
    ])
      chimney(k, [x, -2.4], [0.8, 1.5], [9.6, 12.4], soot, pots, '#cbb890')
  })
}

export const benet = { first, middle, verandah, shelter, corner }
