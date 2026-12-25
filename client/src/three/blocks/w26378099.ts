import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  along,
  apron,
  balusters,
  cover,
  cutWall,
  footing,
  front,
  hole,
  lining,
  louvre,
  pane,
  quad,
  screen,
  solids,
  type Hole,
} from '../regional/sidgwickFronts'
import type { BuildingDetail } from './types'

// Faculty of English, 9 West Road, by Allies and Morrison, 2002–04. A C plan
// opens west onto a garden court. Terracotta planks hang in a grid of 1.5 m
// by 3.25 m, read off the entrance photograph against the 14 m eaves of the
// 2022 surface. Window positions follow dated views from the streets and court.
// https://www.alliesandmorrison.com/projects/faculty-of-english
// https://www.cambridge2000.com/cambridge2000/html/2004/PA0116512.html
// https://commons.wikimedia.org/wiki/File:English_Faculty_building%2C_9_West_Road%2C_Cambridge.jpg
// https://commons.wikimedia.org/wiki/File:Faculty_of_English%2C_Sidgwick_Site%2C_Cambridge_-_geograph.org.uk_-_4199802.jpg
// https://nbkterracotta.com/en/project/faculty-of-english/
const clay = 'matte:#d7946d',
  shade = 'matte:#b97450',
  joint = 'matte:#8d5c43',
  groove = 'matte:#bf825f'
const silver = 'metal:#c5c8c8',
  pale = 'matte:#d3d5d3',
  steel = 'metal:#9da2a3',
  dark = 'matte:#666c6d',
  glass = 'glass:#35494f',
  roofing = 'matte:#77776f',
  slabs = 'flags:#bdbab2'

// Metres above the foundation. The paving stands 0.1 m higher.
const floor = 0.1,
  storey = 3.25,
  plank = storey / 15,
  tall = 13 * plank,
  bay = 2.23,
  slit = 0.73,
  wide = 3.73
const head = (i: number) => floor + 3.4 + storey * i
const sill = (i: number) => head(i) - tall
const top = head(3) + 2 * plank
const eaves = top + 0.42
const boxTop = floor + 7.7

type Cut = Hole & { paint?: (k: Kit) => void }

// Horizontal joints run round the whole building on one set of levels. Each
// plank also has a shallow middle groove, drawn only where people walk past.
function cladding(k: Kit, w: number, low: number, high: number, cuts: Cut[], from = 0) {
  cutWall(k, w, low, high, cuts, clay, 0, from)
  for (let y = top; y > low; y -= plank) {
    if (y < high - 0.02)
      for (const [l, r] of solids(w, y, cuts, from)) pane(k, l, y - 0.008, 0.012, r - l, 0.016, joint)
    const mid = y - plank / 2
    if (mid < 4 && mid > low && mid < high)
      for (const [l, r] of solids(w, mid, cuts, from)) pane(k, l, mid - 0.004, 0.012, r - l, 0.008, groove)
  }
}

// Vertical joints meet the left edge and centre of the windows above and below.
function upright(k: Kit, x: number, low: number, high: number, cuts: Cut[]) {
  const levels = [low, high]
  for (const o of cuts) if (o.x < x + 0.01 && o.x + o.w > x + 0.01) levels.push(o.y, o.y + o.h)
  levels.sort((a, b) => a - b)
  for (let i = 0; i + 1 < levels.length; i += 2)
    if (levels[i + 1] > levels[i] + 0.05)
      pane(k, x - 0.005, levels[i], 0.013, 0.01, levels[i + 1] - levels[i], joint)
}

function wall(k: Kit, w: number, low: number, high: number, cuts: Cut[], joints: number[] = [], from = 0) {
  cladding(k, w, low, high, cuts, from)
  for (const x of joints) if (x > from && x < w) upright(k, x, low, high, cuts)
  for (const o of cuts) if (o.paint && o.y + o.h > low) k.at(o.x, o.y, 0, 0, () => o.paint!(k))
}

const grid = (start: number, w: number) => {
  const lines: number[] = []
  for (let x = start - 1.5 * Math.floor(start / 1.5); x < w - 0.3; x += 1.5) if (x > 0.3) lines.push(x)
  return lines
}

// A thin folded frame lines the head, right side and sloping sill. The left
// reveal stays terracotta, with the plank joints carried round the corner.
const depth = 0.34
function reveal(k: Kit, w: number, h: number, planks = true) {
  lining(k, hole(0, 0, w, h), depth, [planks ? shade : silver, silver, silver, silver])
  if (planks)
    for (let y = plank; y < h - 0.01; y += plank)
      quad(
        k,
        [0.01, y - 0.008, 0],
        [0.01, y - 0.008, -depth],
        [0.01, y + 0.008, -depth],
        [0.01, y + 0.008, 0],
        'matte:#6d4332'
      )
  k.box(w / 2, h - 0.012, -0.05, w, 0.024, 0.13, silver)
  k.box(w - 0.012, h / 2, -0.05, 0.024, h, 0.13, silver)
  k.box(w / 2, 0.02, -0.05, w + 0.03, 0.04, 0.22, silver, 0.16)
}

// Horizontal shelf of six blades over the glass on the sunny fronts.
function sunshade(k: Kit, w: number, h: number) {
  const y = h - 0.33
  for (let i = 0; i < 6; i++) {
    const z = -0.17 + i * 0.128
    quad(k, [0, y - 0.018, z + 0.08], [w, y - 0.018, z + 0.08], [w, y + 0.018, z], [0, y + 0.018, z], silver)
  }
  for (const x of [0.012, w - 0.012]) k.box(x, y, 0.17, 0.024, 0.055, 0.84, silver)
  k.box(w / 2, y, 0.59, w, 0.055, 0.024, silver)
}

function shutter(k: Kit, x: number, w: number, h: number) {
  const z = -depth + 0.03
  pane(k, x, 0.03, z, w, h - 0.06, pale)
  louvre(k, x + 0.05, 0.1, z + 0.012, w - 0.1, h - 0.24, 0.088, 'matte:#c3c6c5', dark)
}

// Office window: fixed glass over a satin panel, a deep metal fin, a narrow
// vent and a full-height louvred shutter.
function office(sun: boolean, w = bay) {
  return (k: Kit) => {
    const z = -depth,
      h = tall,
      fin = w * 0.635,
      panel = 0.87
    reveal(k, w, h)
    k.box(fin / 2, (h + panel) / 2, z, fin, h - panel, 0.03, glass)
    k.box(fin, h / 2, -depth / 2, 0.04, h, depth, silver)
    // Flat trim close to the glass. Its thickness is lost in the recess.
    const f = z + 0.03
    pane(k, 0, 0, f, fin, panel, pale)
    pane(k, 0, panel, f + 0.012, fin, 0.05, silver)
    pane(k, 0, h - 0.2, f, fin, 0.2, silver)
    pane(k, 0, 0, f + 0.01, 0.06, h, silver)
    pane(k, fin, 0, f, 0.21, h, glass)
    pane(k, fin, 0, f + 0.012, 0.21, panel, pale)
    shutter(k, fin + 0.2, w - fin - 0.23, h)
    if (sun) sunshade(k, fin + 0.32, h)
  }
}

// Court window: a pair of glazed doors under a top light, with a shutter
// beside them and a bar guard across the full opening.
function french(sun: boolean) {
  return (k: Kit) => {
    const z = -depth,
      h = tall,
      span = 1.68
    reveal(k, bay, h)
    k.box(span / 2, h / 2, z - 0.01, span, h, 0.03, glass)
    for (const y of [0.04, h - 0.57, h - 0.14]) pane(k, 0, y, z + 0.05, span, 0.1, pale)
    for (const x of [0, span / 2 - 0.1, span - 0.1])
      pane(k, x, 0.04, z + 0.062, x && x < span - 0.2 ? 0.2 : 0.1, h - 0.57, pale)
    shutter(k, span, bay - span - 0.03, h)
    balusters(k, 0.03, 0.05, -0.1, bay - 0.08, 1.12, 0.118, silver)
    if (sun) sunshade(k, span, h)
  }
}

function narrow(h = tall) {
  return (k: Kit) => {
    reveal(k, slit, h)
    k.box(slit / 2, h / 2, -depth, slit, h, 0.03, glass)
    for (const x of [0.035, slit - 0.035]) k.box(x, h / 2, 0.03 - depth, 0.07, h, 0.06, silver)
    for (const y of [0.05, h - 0.12]) k.box(slit / 2, y, 0.03 - depth, slit, y > 1 ? 0.24 : 0.1, 0.06, silver)
  }
}

// Broad windows near the east entrance have fixed sun blades in two leaves
// and a plain metal cheek at the right.
function broad(k: Kit) {
  const leaf = 1.52
  reveal(k, wide, tall)
  k.box(leaf, tall / 2, -depth, 2 * leaf, tall, 0.03, 'glass:#2c3b40')
  for (let i = 0; i < 17; i++) {
    const y = 0.12 + (i * (tall - 0.22)) / 16
    k.box(leaf, y, -0.09, 2 * leaf - 0.05, 0.016, 0.15, silver, 0.5)
  }
  for (const x of [0.02, leaf, 2 * leaf]) k.box(x, tall / 2, -0.1, 0.045, tall, 0.17, silver)
  k.box(3.39, tall / 2, -depth + 0.02, 0.64, tall, 0.04, pale)
}

/** Low or shop-sized window with glass on the left and a shutter on the right. */
function plain(w: number, h: number, posts: number[], blind = 0) {
  return (k: Kit) => {
    reveal(k, w, h)
    screen(k, hole(0, 0, w - blind, h), 0.03 - depth, posts, [], silver, glass)
    if (blind) shutter(k, w - blind, blind - 0.03, h)
  }
}

const cut = (x: number, y: number, w: number, h: number, paint?: (k: Kit) => void): Cut => ({
  ...hole(x, y, w, h),
  paint,
})

// Two lights by three rows, over three storeys at the west end of each range.
const stairFoot = floor + 3.64
function endStair(x: number) {
  const h = head(3) - stairFoot
  return cut(x, stairFoot, bay, h, (k) => {
    lining(k, hole(0, 0, bay, h), 0.12, [silver, silver, silver, silver])
    screen(k, hole(0, 0, bay, h), -0.1, [bay / 2], [h * 0.34, h * 0.67], silver, 'glass:#4b6675', 0.055)
    k.box(bay / 2, 0.01, 0, bay + 0.02, 0.05, 0.09, silver)
  })
}

function serviceDoor(x: number, w: number, h: number, low: number) {
  return cut(x, low, w, floor + h - low, (k) => {
    const t = floor + h - low
    lining(k, hole(0, 0, w, t), 0.07, [silver, silver, silver, silver])
    pane(k, 0, 0, -0.06, w, t, 'enamel:#9ba3a7')
    k.box(w * 0.55, t / 2, -0.055, 0.016, t, 0.012, '#626a6e')
    k.box(w * 0.55 - 0.1, -low + floor + 1.02, -0.03, 0.05, 0.17, 0.05, silver)
  })
}

// The stair beside the entrance, seen through its three-storey window.
function mainStair(k: Kit) {
  const w = 5.2,
    foot = sill(1),
    h = head(3) - foot,
    back = -2.7
  lining(k, hole(0, 0, w, h), 0.12, [silver, silver, silver, silver])
  pane(k, 0, 0, back, w, h, '#b9b6ad')
  quad(k, [0, 0, 0], [0, 0, back], [0, h, back], [0, h, 0], '#a7a49b')
  quad(k, [w, 0, back], [w, 0, 0], [w, h, 0], [w, h, back], '#a7a49b')
  for (let i = 0; i <= 2; i++) {
    const y = i * storey - 0.35
    if (i) k.box(w / 2, y, -1.5, w, 0.26, 2.4, '#c7c4bc')
    else k.box(w / 2, 0.02, -1.4, w, 0.04, 2.6, '#8d8a83')
    // Two flights fold back at a half landing on the south side.
    for (const s of [0, 1]) {
      const a = y + 0.13 + (s ? storey / 2 : 0),
        z = s ? -0.75 : -1.95,
        rise = storey / 2,
        run = 2.9,
        slope = Math.atan2(rise, run) * (s ? 1 : -1)
      if (i === 2) continue
      k.box(2.75, a + rise / 2, z, Math.hypot(run, rise), 0.2, 1.05, '#cfccc4', 0, 0, slope)
      k.box(2.75, a + rise / 2 + 0.95, z + 0.5, Math.hypot(run, rise), 0.06, 0.04, '#7c807f', 0, 0, slope)
      k.box(2.75, a + rise / 2 + 0.5, z + 0.5, Math.hypot(run, rise), 0.03, 0.03, '#7c807f', 0, 0, slope)
    }
    if (i < 2) k.box(0.65, y + 0.13 + storey / 2, -1.35, 1.3, 0.2, 2.5, '#cfccc4')
  }
  k.box(w / 2, h / 2, -0.12, w, h, 0.012, 'plateGlass:#a9bcc4')
  for (const x of [0.03, 0.66, 2.1, 3.62, 4.38, w - 0.03]) k.box(x, h / 2, -0.07, 0.06, h, 0.1, pale)
  for (const y of [0.05, 2.74, 3.49, 6.0, 6.76, h - 0.03]) k.box(w / 2, y, -0.075, w, 0.06, 0.09, pale)
  k.box(w / 2, 0.01, 0, w + 0.02, 0.05, 0.09, silver)
}

// Main doors under a glass and metal canopy, set back at the south-east corner.
function entrance(k: Kit) {
  const w = 5.3,
    h = 3.27,
    back = 1.9
  lining(k, hole(0, 0, w, h), back, ['matte:#b9bcbb', 'matte:#a7abab', 'matte:#8b8f90', 'flags:#a5a5a1'])
  screen(k, hole(0, 0, 3.05, h), -back + 0.03, [0.55, 2.1], [2.42], silver, 'glass:#2f3f44', 0.07)
  k.box(1.33, 1.2, -back + 0.08, 0.05, 2.36, 0.09, silver)
  for (const x of [1.22, 1.44]) k.box(x, 1.15, -back + 0.16, 0.028, 0.6, 0.04, pale)
  for (const [i, x] of [3.62, 4.74].entries()) {
    pane(k, x - 0.56, 0, -back + 0.02, 1.11, h, 'matte:#d6d7d4')
    k.box(x - 0.56, h / 2, -back + 0.02, 0.012, h, 0.012, '#8d9190')
    if (i) k.box(x, 1.25, -back + 0.04, 0.74, 0.5, 0.05, '#2f3537')
  }
  for (const [y, text] of [
    [1.42, 'Faculty of English'],
    [1.25, '9 West Road'],
  ] as const)
    k.sign(2.555, y, -back + 0.07, 0.8, 0.145, text, '#25343a', '#f4f6f4', 0, {
      font: 'Helvetica,Arial,sans-serif',
      weight: 500,
      height: 0.76,
      border: false,
      pixelsPerMetre: 420,
    })
  // The canopy hangs from the soffit on short rods and passes in front of
  // the right jamb. Cross fins show underneath, with glass on top.
  const y = 2.72,
    l = 0.05,
    r = 6.15
  for (const z of [-1.2, 1.5]) k.box((l + r) / 2, y, z, r - l, 0.13, 0.06, silver)
  for (const x of [l, r]) k.box(x, y, 0.15, 0.06, 0.13, 2.76, silver)
  for (let i = 1; i < 14; i++) k.box(l + ((r - l) * i) / 14, y - 0.01, 0.15, 0.03, 0.09, 2.7, pale)
  k.box((l + r) / 2, y + 0.085, 0.15, r - l + 0.05, 0.02, 2.8, 'glass:#8ea5ab')
  for (const x of [1.0, 2.7, 4.4]) k.box(x, (h + y) / 2, -0.7, 0.03, h - y, 0.03, silver)
}

function loggia(w: number) {
  return (k: Kit) => {
    const d = 1.7
    lining(k, hole(0, 0, w, tall), d, [clay, clay, 'matte:#77716a', 'flags:#9c9b96'])
    screen(k, hole(0, 0, w, tall), -d + 0.03, [w * 0.33, w * 0.67], [2.2], pale, glass)
    balusters(k, 0.03, 0.05, -0.1, w - 0.06, 1.12, 0.118, silver)
    k.box(w / 2, tall - 0.012, -0.03, w, 0.024, 0.09, silver)
    k.box(w / 2, 0.02, -0.03, w, 0.04, 0.12, silver)
  }
}

// Silver gutter standing just above the last plank, on a bracket every
// second joint. The top flange turns the outer corners.
function gutter(k: Kit, w: number, start: boolean, end: boolean, from = 0) {
  const l = from - (start ? 0.25 : -0.25),
    r = w + (end ? 0.25 : -0.25)
  pane(k, from, top, 0.004, w - from, eaves - top, pale)
  k.box((l + r) / 2, eaves - 0.022, 0.09, r - l, 0.044, 0.34, pale)
  k.box((from + w) / 2, top + 0.02, 0.02, w - from + 0.08, 0.04, 0.09, steel)
  k.box((from + w) / 2, top + 0.16, 0.05, w - from + 0.1, 0.09, 0.1, silver)
  const n = Math.max(1, Math.round((r - l) / 3))
  for (let i = 0; i <= n; i++)
    k.box(l + 0.02 + ((r - l - 0.04) * i) / n, (top + eaves) / 2, 0.11, 0.035, eaves - top - 0.02, 0.27, silver)
}

function meet(a: Vec2, b: Vec2, c: Vec2, d: Vec2): Vec2 {
  const u = b[0] - a[0],
    v = b[1] - a[1],
    p = d[0] - c[0],
    q = d[1] - c[1]
  return along(a, b, ((c[0] - a[0]) * q - (c[1] - a[1]) * p) / (u * q - v * p))
}

/** The four-storey line. The gallery and the library box stand in front of it. */
export function englishPlan(p: Vec2[]) {
  const north = meet(p[0], p[1], p[4], p[3])
  const south = meet(p[7], p[6], p[3], p[4])
  return { north, south, main: [p[0], north, south, ...p.slice(7)] as Vec2[] }
}

const rows = [1, 2, 3]

const model: BuildingDetail = {
  id: 'w26378099',
  name: 'Faculty of English',
  aliases: ['English Faculty'],
  view: [-584.6, 180.4, -592.2, 173, 3.1],
  wall: clay,
  eaves,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    const { north, south, main } = englishPlan(p)
    const base = (i: number) => footing(k, site, p[i], p[(i + 1) % p.length])
    const corner = (w: number, low: number, high = top) =>
      k.box(w, (low + high) / 2, 0, 0.034, high - low, 0.034, pale)

    // Court face of the West Road range.
    front(k, p[0], north, (w) => {
      const low = base(0),
        start = 3.76,
        stop = 18.62
      const cuts = [
        serviceDoor(1.9, 1.2, 2.7, low),
        cut(start, low, stop - start, head(0) - low, (k) => {
          const h = head(0) - low,
            span = stop - start
          const posts: number[] = []
          for (let x = 0.75; x < span - 0.3; x += posts.length % 2 ? 1.52 : 0.78) posts.push(x)
          lining(k, hole(0, 0, span, h), 0.12, [silver, silver, silver, silver])
          screen(k, hole(0, 0, span, h), -0.1, posts, [2.66 + floor - low], pale, glass)
        }),
        ...rows.flatMap((i) =>
          [0, 1, 2, 3, 4, 5].map((j) => cut(start + 3 * j, sill(i), bay, tall, french(true)))
        ),
      ]
      wall(k, w, low, top, cuts, grid(start, w))
      gutter(k, w, true, false)
    })

    // East side of the court, set back behind the café gallery.
    front(k, north, south, (w) => {
      const gallery = 15.4,
        link = Math.min(18.9, w)
      const low = base(2)
      const upper = [
        cut(0.02, sill(3), 3.4, tall, loggia(3.4)),
        cut(15.8, sill(3), 3.3, tall, loggia(3.3)),
        cut(1.9, sill(2), bay, tall, french(false)),
        cut(4.9, sill(2), slit, tall, narrow()),
        ...[1.9, 4.9, 7.9, 10.9].map((x) => cut(x, sill(1), bay, tall, french(false))),
        ...[2, 3].flatMap((i) => [7.9, 10.9].map((x) => cut(x, sill(i), bay, tall, french(false)))),
      ]
      wall(k, w, floor + 3.4, top, upper, grid(7.9, w))
      wall(
        k,
        link,
        low,
        floor + 3.4,
        [
          cut(gallery + 0.15, low, link - gallery - 0.3, floor + 3.4 - low - 0.02, (k) => {
            const s = link - gallery - 0.3,
              h = floor + 3.38 - low
            lining(k, hole(0, 0, s, h), 0.12, [silver, silver, silver, silver])
            screen(k, hole(0, 0, s, h), -0.1, [0.9, 2.3], [2.66 + floor - low], pale, glass)
          }),
        ],
        [],
        gallery
      )
      gutter(k, w, false, false)
    })

    // North face of the south range. Its lower floors sit behind the library box.
    front(k, south, p[7], (w) => {
      const cuts = [2, 3].flatMap((i) =>
        [0, 1, 2, 3, 4, 5].map((j) => cut(w - 5.99 - 3 * j, sill(i), bay, tall, french(false)))
      )
      wall(k, w, boxTop - 0.5, top, cuts, grid(w - 5.99, w))
      wall(k, w, base(6), boxTop - 0.5, [], [w - 1.5], w - 2.82)
      gutter(k, w, false, true)
    })

    // West end of the south range, with the plant doors.
    front(k, p[7], p[8], (w) => {
      const low = base(7)
      wall(
        k,
        w,
        low,
        top,
        [
          endStair(w - 2.98),
          ...rows.map((i) => cut(w - 5.98, sill(i), slit, tall, narrow())),
          serviceDoor(w - 4.5, 2.25, 2.8, low),
        ],
        grid(w - 5.98, w)
      )
      corner(0, low)
      gutter(k, w, true, true)
      apron(k, -0.2, w + 2.2, 2, slabs)
    })

    // South front towards History.
    front(k, p[8], p[9], (w) => {
      const low = base(8),
        start = w - 23.98
      const cuts: Cut[] = []
      for (let j = 0; j < 8; j++)
        for (let i = 0; i < 4; i++) {
          const x = start + 3 * j
          if (j !== 6 || i > 1) cuts.push(cut(x, sill(i), bay, tall, office(true)))
          else if (i) cuts.push(cut(x + 1.5, sill(i), slit, tall, narrow()))
        }
      wall(k, w, low, top, cuts, grid(start, w))
      corner(0, low)
      gutter(k, w, true, true)
      apron(k, 0, w + 1.6, 2.2, slabs)
    })

    // East end of the south range, with the main stair in the inner corner.
    front(k, p[9], p[10], (w) => {
      const low = base(9)
      wall(
        k,
        w,
        low,
        top,
        [
          ...rows.flatMap((i) => [
            cut(5.85, sill(i), slit, tall, narrow()),
            cut(7.6, sill(i), wide, tall, broad),
          ]),
          cut(w - 5.21, sill(1), 5.2, head(3) - sill(1), mainStair),
          cut(7.8, floor + 0.53, 3.5, 1.08, plain(3.5, 1.08, [1.4], 0.6)),
          cut(w - 4.5, floor + 0.53, 1.48, 1.08, plain(1.48, 1.08, [], 0.4)),
          cut(w - 0.79, floor + 0.53, slit, 2.77, narrow(2.77)),
        ],
        grid(7.6, w)
      )
      corner(0, low)
      gutter(k, w, true, false)
      apron(k, 0, w - 1.6, 1.6, slabs)
    })

    // Short south return beside the entrance.
    front(k, p[10], p[11], (w) => {
      const low = base(10),
        x = w - 0.94 - wide
      wall(
        k,
        w,
        low,
        top,
        [
          ...[2, 3].map((i) => cut(w - 1.67, sill(i), slit, tall, narrow())),
          cut(x, sill(1), wide, tall, broad),
          cut(x, low, wide, floor + 3.3 - low, (k) => {
            const h = floor + 3.3 - low
            reveal(k, wide, h, false)
            screen(k, hole(0, 0, wide, h), 0.03 - depth, [1.25, 2.5], [2.42 + floor - low], silver, glass)
          }),
        ],
        grid(x, w)
      )
      gutter(k, w, false, true)
      apron(k, 0, w, 1.6, slabs)
    })

    // East front beside the entrance spine.
    front(k, p[11], p[12], (w) => {
      const low = base(11),
        step = (w - 4.2) / 9
      const cuts: Cut[] = [
        cut(0.75, floor, 5.3, 3.27, entrance),
        cut(0.75, sill(1), slit, tall, narrow()),
        cut(0.75 + 7 * step, floor + 0.65, bay, 2.1, plain(bay, 2.1, [1.2], 0.6)),
      ]
      for (let j = 0; j < 10; j++)
        for (const i of rows)
          if (i > 1 || j > 1) cuts.push(cut(0.75 + step * j, sill(i), bay, tall, office(false)))
      wall(k, w, low, top, cuts, grid(0.75, w))
      corner(0, low)
      gutter(k, w, true, true)
      apron(k, -1.6, w, 2.4, slabs)
    })

    // West Road front. The mapped wall is about 3 m longer than the
    // architects' plan, so its ten bays are spread slightly.
    front(k, p[12], p[13], (w) => {
      const low = base(12),
        step = 3.35,
        size = 2.35
      const cuts: Cut[] = []
      for (let j = 0; j < 10; j++)
        for (const i of rows) {
          const x = 1 + step * j
          if (i === 1 && j === 1) cuts.push(cut(x + size - slit, sill(i), slit, tall, narrow()))
          else cuts.push(cut(x, sill(i), size, tall, office(false, size)))
        }
      for (let j = 0; j < 5; j++) {
        const s = step + size
        cuts.push(cut(1 + 2 * step * j, floor + 0.62, s, 2.12, plain(s, 2.12, [1.9, 3.8], 1.5)))
      }
      const lines: number[] = []
      for (let x = 1; x < w - 0.3; x += step / 2) lines.push(x)
      wall(k, w, low, top, cuts, lines)
      corner(0, low)
      gutter(k, w, true, true)
    })

    // West end of the West Road range.
    front(k, p[13], p[0], (w) => {
      const low = base(13)
      wall(
        k,
        w,
        low,
        top,
        [endStair(0.75), ...rows.map((i) => cut(5.25, sill(i), slit, tall, narrow()))],
        grid(0.75, w)
      )
      corner(0, low)
      corner(w, low)
      gutter(k, w, true, true)
    })

    // Café gallery, one storey high with a terrace behind its guard rail.
    const deck = floor + 3.62
    for (const [i, a, b] of [
      [1, p[1], p[2]],
      [2, p[2], p[3]],
    ] as const)
      front(k, a, b, (w) => {
        const low = base(i),
          h = deck - 0.18 - low
        const posts: number[] = []
        // Three pairs of café doors open to the garden, between fixed panes.
        const doors = i === 1 ? [1.75, 6.75, 11.75] : []
        for (const x of doors) posts.push(x - 0.95, x, x + 0.95, x + 2.45)
        if (!doors.length) posts.push(1.25, 2.5)
        k.at(0, low, 0, 0, () => {
          const rail = 2.5 + floor - low
          screen(k, hole(0, 0, w, h), -0.05, posts, [rail], pale, glass)
          for (const x of doors)
            for (const s of [-1, 1]) {
              const u = x + s * 0.475
              for (const v of [-0.4, 0.4]) k.box(u + v, rail / 2, 0.02, 0.1, rail, 0.06, pale)
              for (const y of [rail - 0.09, floor - low + 0.12]) k.box(u, y, 0.02, 0.75, 0.13, 0.06, pale)
              k.box(x + s * 0.13, floor - low + 1.1, 0.08, 0.03, 0.9, 0.04, silver)
            }
        })
        k.box(w / 2, low + 0.05, -0.02, w, 0.12, 0.16, silver)
        k.box(w / 2, deck - 0.02, 0.01, w + 0.06, 0.34, 0.12, silver)
        k.box(w / 2, deck + 0.02, 0.1, w + 0.1, 0.11, 0.14, pale)
        balusters(k, 0, deck + 0.15, -0.03, w, 1.1, 0.118, silver)
      })
    cover(k, [p[1], p[2], p[3], north], deck, 'flags:#a9a7a1')

    // Library reading room. A clad box floats over a glazed ground floor.
    front(k, p[4], p[5], (w) => {
      const low = base(4),
        h = head(0) - low
      const cuts = [
        cut(0.02, low, w - 0.02, h, (k) => {
          const span = w - 0.02
          const posts: number[] = []
          for (let x = 0.8; x < span - 0.4; x += posts.length % 2 ? 1.52 : 0.8) posts.push(x)
          lining(k, hole(0, 0, span, h), 0.3, [silver, silver, 'matte:#8f908c', silver])
          screen(k, hole(0, 0, span, h), -0.27, posts, [2.66 + floor - low], pale, glass, 0.08)
        }),
        cut(w - 0.75 - wide, sill(1), wide, tall, (k) => {
          reveal(k, wide, tall)
          screen(k, hole(0, 0, wide, tall), 0.03 - depth, [1.5, 3], [], pale, glass)
        }),
      ]
      wall(k, w, low, boxTop, cuts, grid(w - 0.75 - wide, w))
      k.box(w / 2, boxTop + 0.02, -0.12, w + 0.06, 0.05, 0.36, silver)
      k.box(w - 0.09, low + h / 2, -0.09, 0.16, h, 0.16, pale)
    })
    front(k, p[5], p[6], (w) => {
      const low = base(5),
        h = head(0) - low
      wall(
        k,
        w,
        low,
        boxTop,
        [
          cut(0, low, 1.45, h, (k) => {
            lining(k, hole(0, 0, 1.45, h), 0.3, [silver, clay, 'matte:#8f908c', silver])
            screen(k, hole(0, 0, 1.45, h), -0.27, [], [2.66 + floor - low], pale, glass, 0.08)
          }),
          cut(w - 1.62, sill(1), 1.5, tall - 2 * plank, plain(1.5, tall - 2 * plank, [0.75])),
        ],
        grid(w - 1.62, w)
      )
      corner(0, head(0), boxTop)
      k.box(w / 2, boxTop + 0.02, -0.12, w + 0.06, 0.05, 0.36, silver)
    })
    const lid = boxTop - 0.32
    cover(k, [p[4], p[5], p[6], south], lid, roofing)
    // Rooflight along the north wall, over the double-height reading tables.
    front(k, p[4], p[5], (w) => {
      k.box(w / 2, lid + 0.1, -1.0, w - 1.2, 0.2, 1.15, silver)
      k.box(w / 2, lid + 0.215, -1.0, w - 1.3, 0.03, 1.03, 'glass:#8ba0a6')
    })

    cover(k, main, eaves - 0.24, roofing)

    // Louvred plant enclosure over the east range, on the court side.
    k.at(north[0], eaves - 0.24, north[1], Math.atan2(north[1] - south[1], south[0] - north[0]), () => {
      const l = 4,
        r = 16,
        near = -0.85,
        far = -6.6,
        h = 2.25
      const side = (x: number, z: number, yaw: number, w: number) =>
        k.at(x, 0, z, yaw, () => {
          louvre(k, 0, 0.05, 0, w, h, 0.16, 'metal:#b4b9ba', '#565c5e')
          const n = Math.round(w / 1.5)
          for (let i = 0; i <= n; i++) k.box((w * i) / n, h / 2, 0.04, 0.05, h + 0.06, 0.06, steel)
        })
      side(l, near, 0, r - l)
      side(r, near, Math.PI / 2, near - far)
      side(r, far, Math.PI, r - l)
      side(l, far, -Math.PI / 2, near - far)
      k.box((l + r) / 2, h - 0.3, (near + far) / 2, r - l - 0.1, 0.08, near - far - 0.1, '#77797a')
    })
    // Low plant on the West Road range, from the published section.
    front(k, p[12], p[13], () => {
      k.box(19, eaves + 0.42, -6.4, 7, 1.3, 3.1, 'metal:#a5aaab')
    })
    return true
  },
}
export default model
