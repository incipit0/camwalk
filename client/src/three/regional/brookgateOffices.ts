import type { Feature, Vec2 } from '../../geo'
import { rigid, terrain, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { cycleStand, shrub, threshold, walls } from './placeParts'
import { along, officeBeds, officeHoops, officeTrees, totem } from './places/plans/brookgate'
import { thicket } from './ruralParts'
import {
  courses,
  deck,
  glaze,
  inside,
  pane,
  pierced,
  plantRoom,
  revolver,
  row,
  swingDoor,
} from './stationOffices'
import { at, line, southBack, tiled } from './stationRoadParts'
import { jamb, ribs, soffit } from './stationSquareFacades'

// The two office blocks south of Station Road, for their files in `blocks`.
// Elevation coordinates: +X runs left to right from outdoors and +Z faces out.
type Span = [from: number, to: number]
const pale = 'matte:#e6dbc7',
  joint = 'matte:#b9ad99',
  bronze = 'metal:#5d4c3f',
  dark = 'metal:#2d3033',
  steel = 'metal:#aeb2b3',
  felt = 'matte:#8d8f8c',
  flags = 'flags:#e2d2b2'
const glasses = ['glass:#44595f', 'glass:#4d646a', 'glass:#3b4f56', 'glass:#56717a']

/** Paint one wall between two map points, with +X from the first to the second. */
function wall(k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) {
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => paint(length(a, b)))
}

const slab = 0.45
/** Glass of one storey, with bronze strips at its head and foot. */
function strip(k: Kit, [l, r]: Span, [b, t]: Span, z: number, n: number) {
  pane(k, [l, r], [b, b + 0.4], z, bronze)
  pane(k, [l, r], [b + 0.4, t - 0.3], z, glasses[n % 4])
  pane(k, [l, r], [t - 0.3, t], z, bronze)
}
type Frame = { levels: number[]; top: number; bays: number; deep?: number }
/** Even fins between slabs. The top row stands open above its glass. */
function grid(k: Kit, w: number, { levels, top, bays, deep = 0.6 }: Frame) {
  const low = levels[0],
    wide = 0.35
  levels.forEach((y, i) => {
    k.box(0, y + slab / 2, -deep / 2, w, slab, deep, pale)
    strip(k, [-w / 2, w / 2], [y + slab, levels[i + 1] ?? y + slab + 4.4], -deep, i)
  })
  k.box(0, top - 0.25, -deep / 2, w, 0.5, deep, pale)
  for (let i = 0; i <= bays; i++) {
    const x = (i / bays - 0.5) * (w - wide)
    // 1 cm behind the slabs, so that the two do not share a plane
    k.box(x, (low + top) / 2, -deep / 2 - 0.01, wide, top - low - 0.02, deep, pale)
  }
}
/** Fins that shift by half a bay from floor to floor, with some solid panels between them. */
function woven(k: Kit, w: number, { levels, top, bays, deep = 0.8 }: Frame, seed = 0) {
  const bay = w / bays,
    wide = 0.46
  levels.forEach((y, i) => {
    const last = i === levels.length - 1,
      high = last ? top - 0.5 : levels[i + 1],
      glass = last ? y + slab + 4.4 : high,
      mid = (y + slab + high) / 2,
      tall = high - y - slab,
      shift = (i + seed) % 2 ? bay / 2 : 0
    pane(k, [-w / 2, w / 2], [y, y + slab], 0, pale)
    soffit(k, 0, y, -deep / 2, w, deep, pale)
    strip(k, [-w / 2, w / 2], [y + slab, glass], -deep, i + seed)
    for (let n = 0; n <= bays; n++) {
      const x = Math.max(wide / 2 - w / 2, Math.min(w / 2 - wide / 2, n * bay - w / 2 + shift))
      pane(k, [x - wide / 2, x + wide / 2], [y + slab, high], 0, pale)
      for (const s of [-1, 1]) jamb(k, x + (s * wide) / 2, mid, -deep / 2, deep, tall, pale)
      if ((n * 7 + i * 3 + seed) % 5 < 2 && x + bay < w / 2 && !last)
        pane(k, [x + wide / 2, x + bay - wide / 2], [y + slab, high], -0.3, pale)
    }
  })
  k.box(0, top - 0.25, -deep / 2, w, 0.5, deep, pale)
}
/** Stone ground storey with broad dark windows above a black plinth. */
function stonework(k: Kit, [l, r]: Span, base: number, high: number, bays: number, wide: number, [b, t]: Span) {
  const holes = bays ? row([l + 0.6, r - 0.6], bays, wide) : []
  pierced(k, [l, r], [base, high], [b, t], holes, 0.35, pale)
  courses(k, [l, r], [3.25], 0.025, joint, holes, [b, t])
  k.box((l + r) / 2, (base + 0.45) / 2, 0.01, r - l, 0.45 - base, 0.04, dark)
  // Upright joints between the cast panels
  holes.slice(1).forEach(([x], i) => {
    const mid = (x + holes[i][1]) / 2
    pane(k, [mid - 0.012, mid + 0.012], [0.45, high], 0.006, joint)
  })
  for (const gap of holes)
    glaze(k, gap, [b, t], -0.35, { frame: dark, glass: 'glass:#3c4b50', bars: [0.33, 0.67] })
}

/** Bars that divide a window into n equal lights. */
const even = (n: number) => Array.from({ length: Math.max(0, n - 1) }, (_, i) => (i + 1) / n)

/** Lobby 4 m behind a colonnade. The outline is solid, so nobody walks between the columns. */
function colonnade(k: Kit, w: number, foot: number, high: number, columns: number[], door: Span, open: number) {
  const z = -4,
    [l, r] = [-w / 2, w / 2]
  soffit(k, 0, high, z / 2, w, 4, 'matte:#dcd3c2')
  terrain(k, () =>
    k.convexGround(
      [
        [l, z],
        [l, 0.1],
        [r, 0.1],
        [r, z],
      ],
      0.004,
      flags
    )
  )
  for (const x of columns) k.cyl(x, (high + foot) / 2 - 0.05, -1.2, 0.35, 0.35, high - foot + 0.1, pale, 20)
  // Stone base with glass above it on both sides of the glazed entrance
  for (const [a, b] of [
    [l, door[0]],
    [door[1], r],
  ] as Span[]) {
    if (b - a < 0.2) continue
    pane(k, [a, b], [-0.6, 0.45], z + 0.02, dark)
    pane(k, [a, b], [0.45, 2.8], z, 'matte:#c9b18d')
    glaze(k, [a, b], [2.8, high], z, {
      frame: dark,
      glass: 'glass:#46585d',
      bars: even(Math.round((b - a) / 1.5)),
    })
  }
  k.at(0, foot, 0, 0, () => {
    const n = Math.round((door[1] - door[0]) / 1.45)
    glaze(k, door, [0, high - foot], z, {
      frame: dark,
      glass: 'glass:#52676c',
      bars: even(n),
      rails: [2.7 / (high - foot)],
    })
    revolver(k, (door[0] + door[1]) / 2, z + 0.35, 1.25, 2.6, dark)
    swingDoor(k, (door[0] + door[1]) / 2 + open * 2.3, z + 0.08, 1.05, 2.5, dark)
  })
}

export function fiftySixty(k: Kit, site: Feature) {
  const p = site.points
  if (p.length !== 14) return false
  const soffitAt = 6.5,
    west = { levels: [0, 1, 2, 3, 4].map((i) => soffitAt + i * 4), top: 29.8 },
    east = { levels: [0, 1, 2, 3, 4, 5].map((i) => soffitAt + i * 4), top: 34 },
    // The offices stop here. A walled yard fills the rest of the outline.
    flank = along(p[12], p[13]),
    side = along(p[0], p[1]),
    yardA = flank(43.4, 0),
    yardB = side(12.4, 0)
  const foot = (a: Vec2, b: Vec2) =>
    threshold(k, site, { a, b, w: 0, h: 0, x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, yaw: yawOf(a, b) }, 0)
  // The ground falls 1.1 m below the floor at the south-east corner.
  const base = -1.2

  // West block, from the front round by Warren Close
  wall(k, p[11], p[12], (w) => {
    grid(k, w, { ...west, bays: 16 })
    colonnade(k, w, foot(p[11], p[12]), soffitAt, [-11.4, -4.1, 3.2, 10.5], [-3, 4.2], -1)
  })
  wall(k, p[12], yardA, (w) => {
    woven(k, w, { ...west, bays: 27 })
    stonework(k, [4 - w / 2, w / 2], base, soffitAt, 8, 3.1, [0.75, 3.1])
  })
  wall(k, yardA, yardB, (w) => {
    grid(k, w, { ...west, bays: 15 })
    pane(k, [-w / 2, w / 2], [3.9, soffitAt], 0, pale)
  })
  wall(k, yardB, p[1], (w) => {
    woven(k, w, { ...west, bays: 8 }, 1)
    stonework(k, [-w / 2, w / 2], base, soffitAt, 2, 3.1, [0.75, 3.1])
  })
  // Below the short sides of both blocks, stone closes the ends of the lobbies.
  wall(k, p[10], p[11], (w) => {
    woven(k, w, { ...west, bays: 4 }, 1)
    stonework(k, [-w / 2, w / 2 - 3.95], base, soffitAt, 0, 0, [base, base])
  })
  // East block
  wall(k, p[7], p[8], (w) => {
    grid(k, w, { ...east, bays: 12 })
    colonnade(k, w, foot(p[7], p[8]), soffitAt, [-7.2, 0.1, 7.4], [-6.4, 0.8], 1)
  })
  wall(k, p[8], p[9], (w) => {
    woven(k, w, { ...east, bays: 4 })
    stonework(k, [3.95 - w / 2, w / 2], base, soffitAt, 0, 0, [base, base])
  })
  wall(k, p[2], p[3], (w) => {
    woven(k, w, { ...east, bays: 9 })
    stonework(k, [-w / 2, w / 2], base, soffitAt, 3, 3.1, [0.75, 3.1])
  })
  wall(k, p[3], p[4], (w) => {
    grid(k, w, { ...east, bays: 14 })
    stonework(k, [-w / 2, w / 2], base, soffitAt, 3, 5.8, [0.45, 5.6])
  })
  wall(k, p[4], p[5], (w) => {
    woven(k, w, { ...east, bays: 25 }, 1)
    stonework(k, [-w / 2, w / 2], base, soffitAt, 6, 5.2, [0.45, 5.6])
  })
  // Stone tower beside the front, with the address in bronze
  wall(k, p[5], p[6], (w) => {
    const slots: Span = [0.7, 1.6]
    pane(k, [-w / 2, w / 2], [base, 6.6], 0, pale)
    east.levels.forEach((y, i) => {
      const last = i === east.levels.length - 1,
        high = last ? 34 : y + 4
      pierced(k, [-w / 2, w / 2], [y + 0.1, high + (last ? 0 : 0.1)], [y + 0.5, y + 3.7], [slots], 0.4, pale)
      pane(k, slots, [y + 0.5, y + 3.7], -0.4, 'glass:#3b4f56')
    })
    courses(k, [-w / 2, w / 2], [3.25, 6.6, 10.6, 14.6, 18.6, 22.6, 26.6], 0.03, joint)
    for (const x of [0.35, 1.95]) pane(k, [x - 0.012, x + 0.012], [0.45, 33.9], 0.006, joint)
    k.box(0, 0.05, 0.01, w, 0.8, 0.04, dark)
    const letters = { font: 'Arial,sans-serif', weight: 700, height: 0.86, border: false, raised: true }
    k.sign(-0.5, 2.75, 0.02, 2.3, 0.72, '50/60', 'transparent', '#6a4f38', 0, letters)
    k.sign(-0.5, 2.22, 0.02, 2.2, 0.2, 'STATION ROAD', 'transparent', '#6a4f38', 0, {
      ...letters,
      tracking: 0.06,
    })
  })
  wall(k, p[6], p[7], (w) => {
    grid(k, w, { ...east, bays: 3 })
    stonework(k, [-w / 2, w / 2 - 3.95], base, soffitAt, 0, 0, [base, base])
  })

  // The dark link steps up behind its terraces.
  const front = along(p[9], p[10]),
    n = length(p[9], p[10])
  wall(k, p[9], p[10], (w) => {
    const l = -w / 2,
      r = w / 2
    for (let i = 0; i < 5; i++) {
      const y = 7.1 + i * 2.66
      pane(k, [l, r], [y + 0.85, y + 2.66], -1.2, glasses[(i + 1) % 4])
      k.box(0, y + 0.42, -0.6, w, 0.86, 1.2, dark)
      if (i % 2) ribs(k, 0, y + 0.42, 0.01, w - 0.4, 0.6, 'grate:#3c4145', 6)
    }
    k.box(0, 20.6, -0.7, w, 0.4, 1.4, dark)
    pane(k, [l, r], [base, 7.1], -0.4, dark)
    k.at(0, foot(p[9], p[10]), 0, 0, () => {
      glaze(k, [-2.4, 2.4], [0, 2.6], -0.36, { frame: dark, glass: 'glass:#4d6066', bars: [0.25, 0.5, 0.75] })
    })
    // Splayed metal frame round the first-floor window
    const [bottom, top, out] = [2.8, 7.1, 1.5]
    const outer = [
        [-3.2, bottom],
        [3.2, bottom],
        [3.2, top],
        [-3.2, top],
      ],
      inner = [
        [-2.5, bottom + 0.7],
        [2.5, bottom + 0.7],
        [2.5, top - 0.6],
        [-2.5, top - 0.6],
      ]
    outer.forEach(([a, b], i) => {
      const j = (i + 1) % 4,
        [c, d] = outer[j],
        [e, f] = inner[j],
        [g, h] = inner[i]
      k.tri([a, b, out], [c, d, out], [e, f, 0.5], steel)
      k.tri([a, b, out], [e, f, 0.5], [g, h, 0.5], steel)
    })
    for (const y of [bottom, top]) k.box(0, y, out / 2 - 0.2, 6.5, 0.1, out + 0.44, steel)
    for (const s of [-1, 1])
      k.box(s * 3.2, (top + bottom) / 2, out / 2 - 0.2, 0.1, top - bottom, out + 0.44, steel)
    glaze(k, [-2.5, 2.5], [bottom + 0.7, top - 0.6], 0.5, {
      frame: dark,
      glass: 'glass:#5d747a',
      bars: [0.33, 0.67],
      rails: [0.7],
    })
  })
  wall(k, p[1], p[2], (w) => {
    for (let i = 0; i < 5; i++) strip(k, [-w / 2, w / 2], [6.5 + i * 3.9, 10.4 + i * 3.9], 0, i)
    for (let i = 0; i <= 7; i++) k.box((i / 7 - 0.5) * w, 13, 0.03, 0.08, 26, 0.1, dark)
    stonework(k, [-w / 2, w / 2], base, 6.5, 2, 3.4, [0.45, 5.6])
  })
  const step: Vec2[] = [front(0, 0), front(n, 0), along(p[10], p[1])(6, 0), along(p[9], p[2])(6, 0)]
  deck(k, step, 20.75, felt)
  deck(k, [step[3], step[2], p[1], p[2]], 26, felt)
  wall(k, step[3], step[2], (w) => {
    strip(k, [-w / 2, w / 2], [20.75, 26], 0, 2)
    k.box(0, 25.9, 0.05, w, 0.4, 0.3, dark)
  })
  // The two blocks show above the link.
  for (const [a, b, frame, up] of [
    [p[9], p[2], east, 34],
    [p[1], p[10], west, 29.8],
  ] as const) {
    wall(k, a, b, (w) => {
      const near: Span = up === 34 ? [-w / 2, 6 - w / 2] : [w / 2 - 6, w / 2]
      pane(k, near, [20.7, 26.5], 0, pale)
      const levels = frame.levels.filter((y) => y > 25)
      if (levels.length) woven(k, w, { levels, top: up, bays: 14 })
      else pane(k, [-w / 2, w / 2], [26, up], 0, pale)
    })
  }

  // Yard walls
  const yard = [yardA, p[13], p[0], yardB]
  walls(
    k,
    site,
    4.2,
    ({ w }, low, i) => {
      if (i === 3) return
      const whole: Span = [-w / 2, w / 2],
        holes: Span[] = i ? (i === 2 ? row([-w / 2 + 1, w / 2 - 1], 3, 2.9) : []) : [[-2.8, 2.8]]
      pierced(k, whole, [low, 4.2], [0.15, 3.4], holes, 0.25, pale)
      courses(k, whole, [1.4, 2.8], 0.02, joint, holes, [0.15, 3.4])
      k.box(0, 4.22, -0.16, w + 0.02, 0.08, 0.4, 'matte:#efe6d5')
      for (const [a, b] of holes) {
        if (i) glaze(k, [a, b], [0.15, 3.4], -0.25, { frame: steel, glass: 'glass:#8fae9c', bars: [0.5] })
        else for (const s of [-1, 1]) ribs(k, s * 1.4, 1.77, -0.2, 2.72, 3.2, 'grate:#8d9294', 22, true)
      }
      if (!i) pane(k, [-2.8, 2.8], [0.15, 3.4], -0.25, dark)
    },
    yard
  )
  deck(k, yard, 3.95, felt)

  // Roofs behind the open frames
  const westRing = [p[11], p[12], yardA, yardB, p[1], p[10]],
    eastRing = p.slice(2, 10)
  deck(k, westRing, 27.1, felt)
  deck(k, eastRing, 31.1, felt)
  const office = (a: Vec2, b: Vec2, deep: number, from: number, [low, high]: Span) => {
    const at = along(a, b),
      w = length(a, b)
    plantRoom(k, site, [at(4, -from), at(w - 4, -from), at(w - 4, -deep), at(4, -deep)], [low, high], '#a3aaae')
  }
  office(p[11], p[12], 38, 5, [27.1, 32.7])
  office(p[7], p[8], 38, 6, [31.1, 36])
  if (k.scope === 'district') forecourt(k, site)
  return true
}

/** Paving, trees in stone-edged pits and cycle stands up to the back of the pavement. */
function forecourt(k: Kit, site: Feature) {
  const p = site.points
  tiled(
    k,
    [...line(southBack, 225.9, 286), [1258.6, 1080], p[5], p[6], p[7], p[8], p[9], p[10], p[11], p[12]],
    0.001,
    flags,
    -0.235,
    0.8
  )
  // Lower strip that closes the seam with the paving of Mill Park
  tiled(
    k,
    [...line(southBack, 283, 294), ...line((s) => at(southBack, s) + 0.8, 283, 294).reverse()],
    -0.03,
    flags,
    -0.235,
    0.8
  )
  for (const [i, [x, z]] of officeTrees.entries()) {
    rigid(k, k.ground(x, z), () =>
      k.at(x, 0, z, -0.235, () => {
        for (const s of [-1, 1]) {
          k.box(0, 0.1, s * 0.82, 1.9, 0.34, 0.26, pale)
          k.box(s * 0.82, 0.1, 0, 0.26, 0.34, 1.4, pale)
        }
        k.box(0, 0.1, 0, 1.4, 0.2, 1.4, 'aggregate:#6b5846')
        for (const s of [-1, 1]) k.box(s * 0.16, 1, 0, 0.03, 1.8, 0.03, dark)
        for (const y of [0.7, 1.7]) k.box(0, y, 0, 0.34, 0.03, 0.34, dark)
      })
    )
    shrub(k, x + 0.4, z + 0.3, 0.5, i % 2 ? '#7a8c52' : '#5d7f45')
    shrub(k, x - 0.42, z - 0.2, 0.42, '#8b9a52')
  }
  terrain(k, () => {
    for (const [x, z] of officeHoops.flat()) k.at(x, 0, z, -0.235, () => cycleStand(k, 0, 0, steel))
  })
  const [x, z] = totem
  rigid(k, k.ground(x, z), () =>
    k.at(x, 0, z, -0.235, () => {
      k.box(0, 1.5, 0, 0.9, 3.04, 0.2, 'enamel:#1d1f21')
      for (const turn of [0, Math.PI])
        k.sign(0, 2.55, turn ? -0.11 : 0.11, 0.7, 0.3, '50/60', '#1d1f21', '#e9e4d8', turn, {
          font: 'Arial,sans-serif',
          weight: 700,
          height: 0.8,
          border: false,
        })
    })
  )
}
const warm = 'matte:#d2c5b1',
  warmJoint = 'matte:#9d917f'
/** Warm stone frame with openings two storeys high. */
export function thirty(k: Kit, site: Feature) {
  const p = site.points
  if (p.length !== 4) return false
  const units = [4.5, 12.2, 19.9],
    top = 27.6,
    pier = 0.95
  walls(k, site, top, (face, base, i) => {
    const { w } = face,
      whole: Span = [-w / 2, w / 2],
      count = i % 2 ? 7 : 9,
      holes = row(whole, count, w / count - pier),
      door = i === 1 ? 3 : i === 3 ? 1 : -1
    const shut = holes.filter((_, n) => n !== door)
    pierced(k, whole, [base, 4.5], [0.35, 4.05], shut, 0.5, warm)
    for (const gap of shut) {
      pane(k, gap, [3.15, 4.05], -0.46, bronze)
      glaze(k, gap, [0.35, 3.15], -0.5, { frame: dark, glass: 'glass:#43555d', bars: [0.36, 0.72] })
    }
    k.box(0, (base + 0.3) / 2, 0.01, w, 0.3 - base, 0.04, 'matte:#6f675d')
    if (door >= 0) {
      const gap = holes[door],
        x = (gap[0] + gap[1]) / 2
      // Cover the wall in front of the door bay with its own opening.
      k.at(0, threshold(k, site, face, x), 0, 0, () => {
        if (i === 1) {
          k.box(x, 2.1, 0.03, gap[1] - gap[0], 4.2, 0.06, dark)
          glaze(k, gap, [0.05, 4.1], 0.07, {
            frame: dark,
            glass: 'glass:#5a7078',
            bars: [0.2, 0.8],
            rails: [0.62],
          })
          revolver(k, x, 0.1, 0.95, 2.5, dark)
          k.box(x, 2.95, 0.55, 4.4, 0.16, 1.1, bronze)
        } else {
          k.box(x, 2.05, 0.03, 3.5, 4.1, 0.05, 'metal:#5f6467')
          ribs(k, x, 2, 0.06, 3.3, 3.9, 'grate:#80878b', 26)
        }
      })
    }
    units.forEach((low, j) => {
      const last = j === units.length - 1,
        high = last ? 24.1 : units[j + 1],
        sill = low + 0.34,
        head = last ? 23.75 : high - 0.4
      pierced(k, whole, [low, high], [sill, head], holes, 0.5, warm)
      holes.forEach((gap, n) => {
        const middle = low + 3.75
        if (last)
          glaze(k, gap, [sill, head], -0.5, {
            frame: dark,
            glass: cool[(n + i) % 4],
            bars: [0.42],
            bar: [0.12, 0.2, bronze],
          })
        else {
          const bars = { frame: dark, bars: [0.42], bar: [0.12, 0.2, bronze] as [number, number, string] }
          glaze(k, gap, [sill, middle - 0.3], -0.5, { ...bars, glass: cool[(n + i + j) % 4] })
          pane(k, gap, [middle - 0.3, middle + 0.3], -0.49, bronze)
          glaze(k, gap, [middle + 0.3, head], -0.5, { ...bars, glass: cool[(n + i + j + 1) % 4] })
        }
      })
    })
    courses(k, whole, [4.5, 12.2, 19.9], 0.035, warmJoint)
    // The frame runs on above the glass of the top floor.
    const bay = w / count
    for (let n = 0; n <= count; n++) {
      const x = Math.max((pier - w) / 2, Math.min((w - pier) / 2, n * bay - w / 2))
      const wide = n % count ? pier : pier / 2
      k.box(n % count ? x : Math.sign(x) * (w / 2 - pier / 4), 25.5, -0.25, wide, 2.82, 0.5, warm)
    }
    k.box(0, 27.24, -0.25, w, 0.72, 0.5, warm)
  })
  deck(k, p, 24.05, felt)
  const attic = inside(p, 3.2)
  walls(
    k,
    site,
    27.4,
    ({ w }) => {
      pane(k, [-w / 2, w / 2], [24.05, 27.2], 0, 'glass:#5b7178')
      const n = Math.round(w / 2.2)
      for (let i = 0; i <= n; i++) k.box((i / n - 0.5) * w, 25.6, 0.03, 0.09, 3.1, 0.1, dark)
      k.box(0, 27.3, 0.1, w + 0.5, 0.26, 0.6, 'metal:#585d60')
    },
    attic
  )
  deck(k, attic, 27.35, felt)
  plantRoom(k, site, inside(p, 6.5), [27.35, 30], '#9aa0a3')
  if (k.scope !== 'district') return true
  tiled(
    k,
    [...line(southBack, 174.6, 215.4), [1192.4, 1053.9], [1189.7, 1065.6], p[1], p[2], [1150.4, 1057]],
    0.001,
    flags,
    -0.231,
    0.8
  )
  for (const [a, b] of officeBeds) {
    const from = along(a, b),
      d = length(a, b)
    bed(k, a, b, d)
    thicket(k, [from(d - 0.5, 0.9), from(0.5, 0.9)], 1.4, 0.8, { rough: 0.3, sprays: 8, size: 0.72 })
  }
  return true
}
const cool = ['glass:#5a6f7d', 'glass:#647b89', 'glass:#506472', 'glass:#6f8794']
/** Pale kerb round one bed, with soil inside. */
function bed(k: Kit, a: Vec2, b: Vec2, d: number) {
  const from = along(a, b)
  tiled(k, [from(0, 0), from(d, 0), from(d, 1.8), from(0, 1.8)], 0.22, 'aggregate:#6b5846')
  for (const [s, S, o, O] of [
    [0, d, 0.1, 0.1],
    [0, d, 1.7, 1.7],
    [0.1, 0.1, 0.2, 1.6],
    [d - 0.1, d - 0.1, 0.2, 1.6],
  ]) {
    const [p, q] = [from(s, o), from(S, O)]
    terrain(k, () =>
      k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, yawOf(p, q), () =>
        k.box(0, 0.12, 0, length(p, q), 0.4, 0.2, pale)
      )
    )
  }
}
