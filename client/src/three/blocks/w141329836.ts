import type { Feature, Vec2 } from '../../geo'
import { rng } from '../../art/pixel'
import type { Kit } from '../kit'
import { beside } from '../regional/madingleyRoad'
import { sheet, walls, type P3 } from '../regional/placeParts'
import { light, panel, quad } from '../regional/stationTerrace'
import { length, yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Botanic House, offices by Formation Architects for Pace, finished in June 2012.
// Heights: Environment Agency 1 m lidar composite, 2022. Glass, lime panels,
// blade and south side: photographs of 2013, 2014 and July 2023. The west
// half of the south side, the lobby and the roof behind the screen are estimates.
// https://construction.morgansindall.com/news/cambridge-welcomes-botanic-house-completion
// https://www.geograph.org.uk/photo/7836269
// https://www.geograph.org.uk/photo/7563764
// https://www.geograph.org.uk/photo/3609785
const silver = '#cfd3d3',
  edge = '#a9afb1',
  lime = '#a2a637',
  stone = '#cab890',
  joint = '#a39678',
  brick = 'paintedStock:#675649',
  dark = '#23282b',
  screen = 'metal:#4b4f53'
const panes = ['glass:#7fa0ae', 'glass:#7698a8', 'glass:#8aa9b4', 'glass:#6f919f'],
  blinds = ['glass:#b3c5c6', 'glass:#a4babd']
const storey = 3.75,
  /** Soffit over the glazed ground floor, then the first floor. */
  soffit = 4.02,
  deck = 4.6,
  top = deck + 6 * storey,
  /** Depth of the ground floor behind the glass above it. */
  back = 1.5,
  blade = 28.5

/** One facet of the north arc: six storeys of clear panes with lime strips beside the mullions. */
function curtain(k: Kit, w: number, first: number) {
  const n = Math.max(3, Math.round(w / 1.45)),
    pitch = w / n,
    rand = rng(first * 77 + 5)
  for (let floor = 0; floor < 6; floor++) {
    const y = deck + floor * storey + (floor ? 0.16 : 0.3),
      Y = deck + (floor + 1) * storey - 0.16
    for (let i = 0; i < n; i++) {
      const l = i * pitch - w / 2,
        r = l + pitch
      panel(k, l, y, r, Y, -0.09, panes[Math.floor(rand(panes.length))])
      const drop = [0, 0.7, 1.3, 1.3, 2.1][Math.floor(rand(5))]
      if (drop) panel(k, l + 0.05, Y - drop, r - 0.05, Y, -0.078, blinds[i % 2])
      if (((first + i) % 5) % 2 === 0) panel(k, l + 0.05, y, l + 0.4, Y, -0.066, lime)
    }
  }
  for (let i = 0; i < n; i++) k.box(i * pitch - w / 2, (deck + top) / 2, -0.04, 0.05, top - deck, 0.1, edge)
  for (let floor = 1; floor < 6; floor++) k.box(0, deck + floor * storey, 0.02, w + 0.02, 0.32, 0.2, silver)
  // Ribbed bands along the soffit and the parapet
  for (const [y, h] of [
    [(soffit + deck + 0.3) / 2, deck + 0.3 - soffit],
    [top + 0.27, 0.86],
  ]) {
    k.box(0, y, 0.03, w + 0.03, h, 0.26, silver)
    for (const v of [-0.24, 0, 0.24]) panel(k, -w / 2, y + v - 0.02, w / 2, y + v + 0.02, 0.165, edge)
  }
}

type Bay = 'brick' | 'window' | 'glass'
/** One facet of the south arc: a stone grid with brick panels, some beside a tall window. */
function grid(k: Kit, w: number, base: number, bays: Bay[], [from, to]: Vec2, ends: Vec2) {
  const pitch = (to - from) / bays.length,
    deep = -0.24
  bays.forEach((bay, i) => {
    const l = from + i * pitch + 0.25,
      r = l + pitch - 0.5,
      split = bay === 'window' ? r - 0.86 : bay === 'glass' ? l : r
    if (split > l) panel(k, l, deck - 0.4, split, top - 0.4, deep, brick)
    if (split < r) {
      panel(k, split, deck - 0.4, r, top - 0.4, deep + 0.004, 'glass:#4c626b')
      for (const u of [split + 0.04, r - 0.04])
        k.box(u, (deck + top) / 2 - 0.4, deep + 0.05, 0.08, top - deck, 0.09, dark)
      if (bay === 'glass') k.box((l + r) / 2, (deck + top) / 2 - 0.4, deep + 0.05, 0.06, top - deck, 0.09, dark)
    }
    // Tall glazing below, with brick in the bay beside the blade
    const door = ends[1] < 0 && i === bays.length - 1
    if (door) {
      panel(k, l, base, r - 1, deck - 0.4, deep, brick)
      light(k, [r - 0.5, 0.02, 1, 2.7], deep, dark)
      panel(k, r - 1, 2.72, r, deck - 0.4, deep, brick)
      k.box(r - 0.5, 2.9, 0.2, 1.3, 0.1, 0.9, dark)
    } else {
      panel(k, l, base, r, 0.15, deep, stone)
      light(k, [(l + r) / 2, 0.15, r - l, deck - 0.6], deep, dark, [0], 0.72, 'glass:#4e7068')
    }
  })
  const w0 = from - ends[0],
    w1 = to + ends[1]
  for (let floor = 0; floor < 6; floor++)
    k.box((w0 + w1) / 2, deck + floor * storey - 0.1, -0.14, w1 - w0, 0.8, 0.26, stone)
  k.box((w0 + w1) / 2, top + 0.2, -0.14, w1 - w0, 1.2, 0.26, stone)
  for (let i = 1; i < bays.length; i++)
    k.box(from + i * pitch, (top + 0.8 + base) / 2, -0.13, 0.5, top + 0.8 - base, 0.27, stone)
}

/** Smooth stone sheet of the blade, with its open joints. */
function plain(k: Kit, l: number, r: number, base: number, joints: number[]) {
  panel(k, l, base, r, blade, 0, stone)
  for (let y = deck - 0.45; y < blade; y += storey) panel(k, l, y - 0.012, r, y + 0.018, 0.004, joint)
  for (const x of joints) panel(k, x - 0.016, 0, x + 0.016, blade, 0.004, joint)
  k.box((l + r) / 2, (top + blade) / 2 - 0.1, -0.26, r - l, blade - top + 0.2, 0.5, stone)
}

/** Glass end of the north side, set back behind the edge of the blade. */
function slot(k: Kit, l: number, r: number) {
  const z = -0.95
  quad(k, [l, soffit, 0], [l, soffit, z], [l, blade, z], [l, blade, 0], stone, [
    [0, 0],
    [-z, 0],
    [-z, blade],
    [0, blade],
  ])
  for (let floor = 0; floor < 6; floor++) {
    const y = deck + floor * storey
    panel(k, l, y, r, y + storey, z, 'glass:#3f555c')
    panel(k, l + 0.05, y + storey - 1.2 - (floor % 3) * 0.4, r, y + storey - 0.2, z + 0.01, blinds[floor % 2])
    k.box((l + r) / 2, y + 0.02, z + 0.04, r - l, 0.24, 0.1, dark)
  }
  k.box((l + r) / 2, top + 0.27, z + 0.05, r - l, 0.86, 0.12, silver)
  // The back of the glass that sails past, with its bright edge
  quad(k, [r - 0.1, soffit, z], [r - 0.1, soffit, 0], [r - 0.1, top, 0], [r - 0.1, top, z], 'glass:#8fb0b6', [
    [0, 0],
    [-z, 0],
    [-z, 23],
    [0, 23],
  ])
  k.box(r - 0.05, (soffit + top + 0.7) / 2, 0.02, 0.12, top + 0.7 - soffit, 0.14, silver)
}

/** Where the inner glass line leaves each tip of the plan, 1.5 m behind the outer one. */
function inner({ points: p }: Feature) {
  const outer = p.slice(8),
    at = beside(outer)
  const along = (a: Vec2, b: Vec2, d: number): Vec2 => {
    const t = d / length(a, b)
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  }
  const arc = (r: number) => outer.slice(1, -1).map((_, i) => at(i + 1, -r))
  return { glass: [along(p[8], p[7], back), ...arc(back), along(p[17], p[0], 1.57)], wall: arc(5) }
}

/** Glazed lobby behind the columns, with lights, a counter and a revolving door. */
function lobby(k: Kit, site: Feature) {
  const { glass, wall } = inner(site),
    n = glass.length
  const outer = site.points.slice(8)
  const flat = (points: Vec2[], y: number, finish: string, down = false) => {
    const ring = points.map(([x, z]): P3 => [x, y, z])
    sheet(k, down ? ring.reverse() : ring, finish)
  }
  outer.slice(1).forEach((b, i) => flat([outer[i], b, glass[i + 1], glass[i]], soffit - 0.01, '#dcdcd6', true))
  const rear = [glass[0], ...wall, glass[n - 1]]
  rear.slice(1).forEach((b, i) => {
    const a = rear[i],
      w = length(a, b)
    flat([glass[i], glass[i + 1], b, a], 3.86, '#d5d2c8', true)
    flat([glass[i], glass[i + 1], b, a], 0.03, 'flags:#a8a49b')
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      panel(k, -w / 2, 0, w / 2, 3.86, 0, i % 3 === 1 ? 'matte:#7d6248' : '#c4beb0')
      if (i > 0 && i < n - 2) k.box(0, 3.83, 1.6, w * 0.6, 0.03, 0.12, '!#fff0d2')
      if (i === 3 || i === 6) k.box(0, 0.55, 1.1, w * 0.6, 1.1, 0.6, i === 3 ? '#e4e1d8' : 'matte:#5b6f6b')
    })
  })
  glass.slice(1).forEach((b, i) => {
    const a = glass[i],
      w = length(a, b)
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      // The stone of the blade turns the corner and carries the name.
      const from = i ? -w / 2 : -w / 2 + 1.7,
        count = Math.max(1, Math.round((w / 2 - from) / 1.5))
      if (!i) {
        panel(k, -w / 2, -0.5, from, soffit, 0, stone)
        k.sign(-w / 2 + 0.8, 3, 0.012, 1.3, 0.15, 'BOTANIC HOUSE', 'transparent', '#5d5141', 0, {
          font: 'Arial,sans-serif',
          height: 0.86,
          tracking: 0.06,
          border: false,
        })
      }
      panel(k, from, 0.1, w / 2, soffit, 0, 'plateGlass:#9fb4b6')
      k.box((from + w / 2) / 2, -0.17, 0, w / 2 - from, 0.56, 0.12, dark)
      k.box((from + w / 2) / 2, 3.93, 0, w / 2 - from, 0.2, 0.12, dark)
      k.box((from + w / 2) / 2, 2.75, 0, w / 2 - from, 0.07, 0.09, dark)
      for (let j = 0; j < count; j++)
        k.box(from + (j / count) * (w / 2 - from), soffit / 2, 0, 0.06, soffit, 0.1, dark)
      if (i === 1) {
        // Plain doors to the left of the drum
        for (const x of [-0.9, 0.9]) k.box(x, 1.36, 0.04, 0.1, 2.7, 0.14, '#b9bdbd')
        k.box(0, 2.72, 0.04, 1.9, 0.12, 0.14, '#b9bdbd')
      }
      if (i === 2) {
        k.cyl(0, 2.72, 0, 1.5, 1.5, 0.36, '#343a3d', 20)
        k.cyl(0, 0.05, 0, 1.5, 1.5, 0.12, '#53585a', 20)
        for (let j = 0; j < 8; j++) {
          const t = (j / 8) * Math.PI * 2 + 0.2
          k.box(Math.cos(t) * 1.46, 1.35, Math.sin(t) * 1.46, 0.08, 2.5, 0.08, '#343a3d')
        }
        for (const t of [0.6, 2.17]) k.box(0, 1.35, 0, 2.7, 2.4, 0.04, 'plateGlass:#8ea7ab', 0, t)
      }
    })
  })
  // Round columns under the edge of the glass, 6 m apart
  const at = beside(outer)
  let next = 1.6
  outer.slice(1).forEach((_, i) => {
    const [a, b] = [at(i, -0.42), at(i + 1, -0.42)],
      d = length(a, b)
    for (; next < d; next += 6)
      k.cyl(
        a[0] + ((b[0] - a[0]) * next) / d,
        soffit / 2 - 0.2,
        a[1] + ((b[1] - a[1]) * next) / d,
        0.22,
        0.22,
        soffit + 0.4,
        '#e2e2de',
        16
      )
    next -= d
  })
}

/** Dark louvred screen round the plant, along the south side and back across the roof. */
function plant(k: Kit, { points: p }: Feature) {
  const south = [p[17], ...p.slice(0, 8)],
    north = p.slice(8)
  const [s, n] = [beside(south), beside(north)]
  const ring = [...[1, 2, 3, 4, 5, 6, 7].map((i) => s(i, -1.6)), ...[2, 4, 6, 7].map((i) => n(i, -8.5))],
    high = 30.6,
    low = top + 0.1
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length],
      w = length(a, b)
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      panel(k, -w / 2, low, w / 2, high, -0.05, '#2c2f31')
      if (i < 7) for (let y = low + 0.9; y < high; y += 0.36) k.box(0, y, 0, w + 0.02, 0.2, 0.05, screen, -0.5)
      k.box(0, high, -0.04, w + 0.06, 0.12, 0.14, screen)
    })
  })
  sheet(
    k,
    ring.map(([x, z]): P3 => [x, high - 0.3, z]),
    'matte:#6d706f'
  )
}

const bays: Record<number, Bay[]> = {
  17: ['window', 'brick', 'window'],
  0: ['glass', 'window'],
  1: ['window', 'brick'],
  2: ['brick', 'window'],
  3: ['brick', 'window'],
  4: ['glass', 'window'],
  5: ['brick', 'brick'],
  6: ['window'],
}
const model: BuildingDetail = {
  id: 'w141329836',
  name: 'Botanic House, 100 Hills Road',
  aliases: ['Botanic House'],
  view: [938.2, 980.9, 937.7, 1024.7, 10],
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    const { points: p } = site
    if (p.length !== 18) return false
    walls(k, site, top, ({ w }, base, i) => {
      if (i > 7 && i < 17) return curtain(k, w, i)
      const r = w / 2
      if (i === 7) {
        plain(k, -r, r - back, base, [r - back - 1.9])
        return slot(k, r - back, r)
      }
      // The blade takes the last 2.4 m of the facet before.
      const to = i === 6 ? r - 2.4 : r,
        from = i === 17 ? 1.57 - r : -r
      if (i === 6) plain(k, to, r, base, [])
      if (i === 17) {
        // The west tip ends in glass, like the east one.
        for (let floor = 0; floor < 6; floor++)
          panel(k, -r, deck + floor * storey, from, deck + (floor + 1) * storey, -0.1, panes[floor % 4])
        for (let floor = 0; floor <= 6; floor++)
          k.box((from - r) / 2, deck + floor * storey, -0.02, from + r, 0.32, 0.18, silver)
        k.box(0.06 - r, (soffit + top) / 2, 0, 0.12, top - soffit, 0.14, silver)
        k.box(from + 0.1, (top + 0.8 + base) / 2, -0.13, 0.5, top + 0.8 - base, 0.27, stone)
      }
      grid(k, w, base, bays[i], [from, to], [0, i === 6 ? -0.001 : 0])
      // One pier stands over each bend.
      if (i !== 17) k.box(-r, (top + 0.8 + base) / 2, -0.13, 0.52, top + 0.8 - base, 0.272, stone, 0, 0.06)
    })
    lobby(k, site)
    sheet(
      k,
      p.map(([x, z]): P3 => [x, top + 0.05, z]),
      'aggregate:#9b9a94'
    )
    plant(k, site)
    return true
  },
}
export default model
