import { terrainHeight } from '@camwalk/shared'
import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { sheet, type P3 } from '../regional/placeParts'
import { glass, hole, level, pierced, quad, type Hole } from '../regional/wychfieldParts'
import { length, yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Paula Browne House, Murray Edwards College, by Austin-Smith:Lord, 1995.
// Plan from OpenStreetMap. Heights of the drum, its raised roof, the link, the
// sloping roof of the wing and the bridge: Environment Agency 1 m lidar,
// December 2019. Entrance slot, curved fin, north-east front of the wing and
// end of the bridge: Andrew Dunn, 19 December 2004,
//   https://commons.wikimedia.org/wiki/File:KaetsuCentreCambridge.jpg
// and the view of 8 April 2000,
//   https://www.cambridge2000.com/cambridge2000/html/0004/P4080652.html
// The lettering in both views is out of date and is left out. The west and south
// fronts, the north slot and the sides of the bridge are estimated.
const white = 'matte:#eceae3',
  joint = 'matte:#d3d1c9',
  frame = '#d9dcda',
  steel = 'metal:#59625f',
  tint = 'glass:#5b8886',
  panes = 'glass:#4a5f69',
  sea = 'matte:#a9c4ba',
  felt = 'matte:#8b8d8a',
  roof = 'slate:#8b8681'
const wall = 13, // top of the drum
  crown = 15, // its raised roof
  low = 7.3, // link and west side of the wing
  storey = 2.65,
  ground = -0.7
const [cx, cz] = [-694.5, -1244.9]

type Curve = (turn: number) => number
// Radius of the drum by bearing in degrees, from east through south. Three waves
// follow the mapped outline to about 0.3 m, without the kinks between its points.
const drumWall: Curve = (turn) =>
  [
    [0.533, -0.732],
    [-0.557, 0.13],
    [0.19, -0.139],
  ].reduce((r, [a, b], i) => {
    const t = ((i + 1) * turn * Math.PI) / 180
    return r + a * Math.cos(t) + b * Math.sin(t)
  }, 10.379)
// The mapped south side is the free-standing fin, from 28 to 122 degrees.
const fin: Curve = (turn) => {
  const t = (turn - 75) / 47
  return 11.287 + 0.606 * t - 0.28 * t * t
}
const at = (turn: number, r: number): Vec2 => {
  const a = (turn * Math.PI) / 180
  return [cx + r * Math.cos(a), cz + r * Math.sin(a)]
}
const arc = (curve: Curve, from: number, to: number, inset = 0) => {
  const n = Math.ceil((to - from) / 2.5)
  return Array.from({ length: n + 1 }, (_, i) => {
    const turn = from + ((to - from) * i) / n
    return at(turn, curve(turn) - inset)
  })
}
const circle = (r: number, from = 0, to = 360) =>
  Array.from({ length: Math.round((to - from) / 11.25) + 1 }, (_, i) => at(from + i * 11.25, r))

/** Upright faces along a line in map coordinates, seen from its left side, or from its right when `inner`. */
function curtain(
  k: Kit,
  line: Vec2[],
  low: number | ((p: Vec2) => number),
  high: number,
  finish: string,
  inner = false
) {
  let run = 0
  const foot = typeof low === 'number' ? () => low : low
  line.slice(1).forEach((b, i) => {
    const a = line[i],
      next = run + length(a, b)
    const [p, q, u, v] = inner ? [a, b, run, next] : [b, a, -next, -run]
    const [y, Y] = [foot(p), foot(q)]
    const ring: P3[] = [
      [p[0], y, p[1]],
      [q[0], Y, q[1]],
      [q[0], high, q[1]],
      [p[0], high, p[1]],
    ]
    const uv: Vec2[] = [
      [u, y],
      [v, Y],
      [v, high],
      [u, high],
    ]
    k.tri(ring[0], ring[1], ring[2], finish, [uv[0], uv[1], uv[2]])
    k.tri(ring[0], ring[2], ring[3], finish, [uv[0], uv[2], uv[3]])
    run = next
  })
}

/** Glazed screen between two map points, with a frame. */
function screen(k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) {
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => paint(length(a, b)))
}
const transoms = (y: number, Y: number, step: number) =>
  Array.from({ length: Math.floor((Y - y) / step - 0.2) }, (_, i) => ((i + 1) * step) / (Y - y))

function door(k: Kit, x: number, y: number, w: number, paint: string, leaves = 1) {
  k.box(x, y + 1.13, 0.03, w + 0.12, 2.3, 0.07, frame)
  for (let i = 0; i < leaves; i++) {
    const c = x + ((i + 0.5) / leaves - 0.5) * w
    k.box(c, y + 1.1, 0.06, w / leaves - 0.05, 2.18, 0.05, paint)
    k.box(c, y + 1.25, 0.09, w / leaves - 0.3, 1.6, 0.012, tint)
    k.box(c + (i ? -1 : 1) * (w / leaves / 2 - 0.1), y + 1.1, 0.11, 0.03, 0.5, 0.04, 'metal:#b9bcb8')
  }
}

type Foot = (p: Vec2) => number
function drum(k: Kit, foot: Foot, step: Foot) {
  // One slot faces east and one north. White walls run between them.
  const east = 14,
    side = 24,
    south = 34,
    north = [-73, -54]
  const runs: [number, number, number | Foot, number][] = [
    [north[1], east, foot, wall],
    // Behind the fin and above the link only the top can be seen.
    [side, 118, 11.4, wall],
    [118, 206, low - 0.1, wall],
    [206, 360 + north[0], foot, wall],
  ]
  for (const [from, to, base, top] of runs) {
    const line = arc(drumWall, from, to)
    curtain(k, line, base, top, white)
    curtain(k, arc(drumWall, from, to, 0.35), top - 0.45, top, white, true)
    // Fine joints in the blockwork, and a shadow line below the coping
    if (typeof base !== 'number')
      for (const y of [2.9, 5.6, 8.3, 11, top - 0.16])
        curtain(k, arc(drumWall, from, to, -0.005), y, y + 0.018, joint)
    // Ends of the wall beside the glass
    for (const [turn, s] of [
      [from, 1],
      [to, -1],
    ]) {
      const r = drumWall(turn),
        [p, q] = [at(turn, r), at(turn, r - 0.55)]
      curtain(
        k,
        s > 0 ? [q, p] : [p, q],
        typeof base === 'number' ? base : Math.min(foot(p), foot(q)),
        top,
        white
      )
    }
    const inner = arc(drumWall, from, to, 0.35)
    line.slice(1).forEach((_, i) => level(k, [line[i], line[i + 1], inner[i + 1], inner[i]], top, white))
  }
  // Flat roof behind the parapet, then the glazed crown
  level(k, arc(drumWall, -92, 267, 0.35).slice(0, -1), wall - 0.42, felt)
  const ring = circle(7.7)
  curtain(k, ring, wall - 0.42, crown, tint)
  ring.slice(1).forEach(([x, z]) => k.box(x, (wall + crown) / 2, z, 0.09, crown - wall, 0.09, frame))
  const lid = circle(8.05)
  curtain(k, lid, crown, crown + 0.17, steel)
  level(k, lid.slice(1), crown + 0.17, 'metal:#a3a9a8')
  level(k, lid.slice(1), crown, steel, true)

  // East entrance: a tall screen up to the crown, and a lower one beside it
  const [a, b, c] = [at(east, 9.95), at(side, 9.95), at(south, 10.2)]
  screen(k, b, a, (w) => {
    const h = { l: -w / 2, r: w / 2, y: foot(b), Y: crown }
    glass(k, h, 0, { tint, frame: steel, lights: 2, bars: transoms(h.y, h.Y, 2.75), bar: 0.09 })
    door(k, 0, step(at(19, 10.6)) + 0.02, w - 0.2, '#7f8a88', 2)
  })
  screen(k, c, b, (w) => {
    const h = { l: -w / 2, r: w / 2, y: foot(b), Y: 12.1 }
    glass(k, h, 0, { tint: 'glass:#7ba39d', frame: steel, bars: transoms(h.y, h.Y, 1.38), bar: 0.05 })
  })
  // Sides and lid of the tall screen where it stands above the wall
  const [p, q] = [at(east, 7.8), at(side, 7.8)]
  curtain(k, [b, q], 12, crown, tint)
  curtain(k, [p, a], wall - 0.4, crown, tint)
  const canopy = [at(east - 1, 10.4), at(side + 1, 10.4), q, p]
  level(k, canopy, crown + 0.17, 'metal:#a3a9a8')
  level(k, canopy, crown, steel, true)
  curtain(k, [p, canopy[0], canopy[1], q], crown, crown + 0.17, steel)
  level(k, [b, c, at(south, 8), q], 12.1, felt)

  // The fin stands clear of the drum.
  const outer = arc(fin, south, 120),
    back = arc(fin, south, 120, 0.3)
  curtain(k, outer, foot, 12.3, white)
  for (const y of [2.9, 5.6, 8.3, 11]) curtain(k, arc(fin, south, 120, -0.005), y, y + 0.018, joint)
  curtain(k, back, 11.4, 12.3, white, true)
  curtain(k, [back[0], outer[0]], foot, 12.3, white)
  curtain(k, [outer.at(-1)!, back.at(-1)!], low, 12.3, white)
  outer.slice(1).forEach((_, i) => level(k, [outer[i], outer[i + 1], back[i + 1], back[i]], 12.3, white))
  level(k, [...back, ...arc(drumWall, south, 118).reverse()], 11.4, felt)

  // North slot, set back behind the wall, with blue doors
  const [m, n] = [at(north[0], 10.6), at(north[1], 10.4)]
  screen(k, n, m, (w) => {
    const h = { l: -w / 2, r: w / 2, y: -0.12, Y: wall }
    glass(k, h, 0, { tint, frame: steel, lights: 3, bars: transoms(h.y, h.Y, 2.75), bar: 0.08 })
    door(k, 0, step(at(-63, 11)) + 0.02, 1.7, '#2f5a86', 2)
  })
  level(k, [m, n, at(north[1], 8), at(north[0], 8)], wall - 0.02, felt)
}
/** One window, with a pale sill. */
function light(k: Kit, h: Hole, lights = 1, bars: number[] = []) {
  glass(k, h, -0.17, { tint: panes, frame, lights, bars })
  k.box((h.l + h.r) / 2, h.y - 0.05, 0.03, h.r - h.l + 0.14, 0.09, 0.14, 'stone:#d9d7cd')
}
const floor = (f: number) => ground + f * storey
const eaves = 10.3,
  ridge = 12.7,
  // The roof rises from the east wall to an upper wall above the low west side.
  run = 9.3
const pitch = (ridge - eaves) / run

function eastFront(k: Kit, w: number, base: number) {
  // Metres from the north end, as the front was photographed
  const at = (s: number) => w / 2 - s
  const holes: [Hole, () => void][] = []
  for (const s of [1.5, 16.3]) {
    const h = hole(at(s), 1.5, base, 9.85 - base, 0.65)
    holes.push([
      h,
      () => {
        quad(k, h.l, h.r, h.y, h.Y, -0.65, white)
        for (let f = 0; f < 4; f++)
          glass(k, hole(at(s), 0.6, floor(f) + 0.75, 1.55), -0.63, { tint: panes, frame, bars: [0.34] })
      },
    ])
  }
  for (const s of [9, 23.6]) {
    const bridge = s > 20
    for (const u of [-5.1, 5.1])
      for (let f = 0; f < 4; f++) {
        const h = hole(at(s + u), 1, floor(f) + [0.75, 0.75, 0.5, 0.2][f], [1.4, 1.4, 1.7, 2.35][f])
        holes.push([
          h,
          () => {
            light(k, h, 1, f > 1 ? [0.36] : [])
            // Sea-green panel in the foot of the two upper windows
            if (f > 1) quad(k, h.l + 0.07, h.r - 0.07, h.y + 0.06, h.y + (h.Y - h.y) * 0.34, -0.155, sea)
          },
        ])
      }
    for (const [u, size, lights] of [
      [-3.25, 0.95, 1],
      [-1.2, 1.6, 2],
      [1.2, 1.6, 2],
      [3.25, 0.95, 1],
    ]) {
      const h = hole(at(s + u), size, floor(3) + 1.35, 1.2)
      holes.push([h, () => light(k, h, lights)])
    }
    // Shared balcony on the second floor
    const h = hole(at(s), 3.7, floor(2) + 0.12, 2.15, 1.1)
    holes.push([
      h,
      () => {
        glass(k, h, -1.08, { tint: panes, frame, lights: 3, bars: [0.45] })
        quad(k, h.l, h.r, h.y, h.y + 0.95, -0.06, 'glass:#7f9f9a')
        k.box((h.l + h.r) / 2, h.y + 0.98, -0.05, h.r - h.l, 0.06, 0.07, frame)
      },
    ])
    for (const f of bridge ? [] : [0, 1])
      for (const u of [-1.05, 1.05]) {
        const h = hole(at(s + u), 1.55, floor(f) + 0.75, 1.35)
        holes.push([h, () => light(k, h, 2)])
      }
    if (!bridge) continue
    // Glazed doors in the shade below the bridge
    const d = hole(at(s), 3, floor(0), 2.25, 0.3)
    holes.push([d, () => glass(k, d, -0.28, { tint: panes, frame: '#5f7480', lights: 4 })])
  }
  pierced(
    k,
    [-w / 2, w / 2],
    [base, eaves],
    holes.map(([h]) => h),
    white
  )
  for (const [, paint] of holes) paint()

  // Roof with a deep shadow under its eaves
  const y = (z: number) => eaves - z * pitch + 0.16,
    [l, r, out, back] = [-w / 2 - 0.3, w / 2 + 0.3, 0.65, -run - 0.2]
  const slope = (d: number, down = false) => {
    const ring: P3[] = [
      [l, y(out) - d, out],
      [r, y(out) - d, out],
      [r, y(back) - d, back],
      [l, y(back) - d, back],
    ]
    if (down) ring.reverse()
    sheet(k, ring, down ? 'matte:#77736b' : roof)
  }
  slope(0)
  slope(0.17, true)
  k.box(0, y(out) - 0.08, out, w + 0.64, 0.2, 0.05, steel)
  k.box(0, y(back) - 0.08, back, w + 0.64, 0.2, 0.05, steel)
  const mid = (out + back) / 2,
    deep = out - back
  for (const x of [l, r])
    k.box(x, y(mid) - 0.08, mid, 0.05, 0.2, deep * Math.hypot(1, pitch), steel, Math.atan(pitch))
}

/** Wall at one end of the wing. `s` is 1 where the higher part of the roof lies to the right. */
function gable(k: Kit, w: number, base: number, s: 1 | -1, holes: Hole[], open: Vec2[]) {
  const peak = -s * (w / 2 - run),
    end = (-s * w) / 2
  const [l, r] = [Math.min(peak, end), Math.max(peak, end)]
  for (const [a, b] of open)
    pierced(
      k,
      [a, b],
      [base, low],
      holes.filter((h) => h.l > a && h.r < b && h.Y < low),
      white
    )
  pierced(
    k,
    [l, r],
    [low, eaves],
    holes.filter((h) => h.y > low),
    white
  )
  const [p, q, t]: P3[] = [
    [l, eaves, 0],
    [r, eaves, 0],
    [peak, ridge, 0],
  ]
  k.tri(p, q, t, white)
  for (const h of holes) light(k, h)
}

function wing(k: Kit, ring: Vec2[], foot: Foot) {
  const [s, n, m, o] = [ring[0], ring[3], ring[33], ring[34]]
  const along = (a: Vec2, b: Vec2, paint: (w: number) => void) => screen(k, a, b, paint)
  const from = (a: Vec2, b: Vec2): Vec2 => {
    const t = run / length(a, b)
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  }
  along(s, n, (w) => {
    eastFront(k, w, Math.min(foot(s), foot(n)))
    k.at(w / 2 - 23.6, 0, 0, 0, () => bridge(k))
  })
  along(n, m, (w) =>
    gable(
      k,
      w,
      foot(m),
      -1,
      [0, 1, 2].map((f) => hole(-w / 2 + 1.25, 0.6, floor(f) + 0.75, 1.4)),
      // The link hides the rest.
      [
        [-w / 2, -4],
        [4.8, w / 2],
      ]
    )
  )
  along(o, s, (w) =>
    gable(
      k,
      w,
      foot(s),
      1,
      [
        ...[0, 1, 2, 3].map((f) => hole(3.2, 1.2, floor(f) + 0.85, 1.2)),
        ...[0, 1, 2].map((f) => hole(-4.6, 1.2, floor(f) + 0.85, 1.2)),
      ],
      [[-w / 2, w / 2]]
    )
  )
  const row = (w: number, floors: number[]) =>
    floors.flatMap((f) =>
      Array.from({ length: 10 }, (_, i) => hole((i - 4.5) * 3.05, 1.2, floor(f) + 0.95, 1.2))
    )
  along(m, o, (w) => {
    const holes = row(w, [0, 1, 2])
    pierced(k, [-w / 2, w / 2], [Math.min(foot(m), foot(o)), low], holes, white)
    for (const h of holes) light(k, h)
    k.box(0, low + 0.04, -0.12, w + 0.06, 0.12, 0.3, white)
    // Stair head on the low roof
    k.box(7.7, 8.6, -1.95, 4, 2.6, 3.3, white)
    k.box(7.7, 9.95, -1.95, 4.2, 0.12, 3.5, steel)
  })
  const [p, q] = [from(n, m), from(s, o)]
  along(p, q, (w) => {
    const holes = row(w, [3])
    pierced(k, [-w / 2, w / 2], [low, ridge], holes, white)
    for (const h of holes) light(k, h)
  })
  level(k, [p, m, o, q], low, felt)
}

/** First-floor bridge to Orchard Court, 24.3 m away. It leaves the wall along +Z. */
function bridge(k: Kit) {
  const end = 24.25,
    half = 2.3,
    mid = end / 2,
    base = k.scope === 'building' ? ground : -1.15
  k.box(0, 2.2, mid, 2 * half, 0.86, end, white)
  k.box(0, 4.18, mid, 2 * half, 0.66, end, white)
  k.box(0, 4.53, mid, 2 * half + 0.12, 0.05, end, steel)
  for (const s of [-1, 1])
    k.at(s * half, 0, mid, (s * Math.PI) / 2, () => {
      quad(k, -mid, mid, 2.6, 3.88, -0.12, panes)
      for (let i = 0; i <= 10; i++) k.box((i / 10 - 0.5) * (end - 0.12), 3.24, -0.08, 0.1, 1.28, 0.12, frame)
    })
  for (const z of [8.2, 16.4]) k.box(0, (1.8 + base) / 2, z, 0.35, 1.8 - base, 1.5, white)
}

/** Flat two-storey link between the drum and the wing. */
function link(k: Kit, ring: Vec2[], foot: Foot, step: Foot) {
  const face = (i: number, holes: (w: number) => Hole[], entry?: string) => {
    const [a, b] = [ring[i], ring[i + 1]]
    screen(k, a, b, (w) => {
      const own = holes(w)
      pierced(k, [-w / 2, w / 2], [Math.min(foot(a), foot(b)), low + 0.12], own, white)
      for (const h of own)
        glass(k, h, -0.17, {
          tint: panes,
          frame,
          lights: Math.max(1, Math.round((h.r - h.l) / 1.15)),
          bars: h.Y - h.y > 1.8 ? [0.3] : [],
        })
      k.box(0, low + 0.14, -0.1, w + 0.06, 0.06, 0.26, white)
      if (entry) door(k, 0, step([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]) + 0.02, 1, entry)
    })
  }
  const bays = (n: number) => (w: number) =>
    [0.25, 3.45].flatMap((y) =>
      Array.from({ length: n }, (_, i) => hole(((i + 0.5) / n - 0.5) * w, w / n - 1.05, y, 2.35))
    )
  face(4, () => [hole(0, 2.4, 3.45, 2.35)], '#2f5a86')
  face(5, () => [])
  face(6, () => [0.25, 3.45].map((y) => hole(0, 1.7, y, 2.35)))
  face(28, () => [hole(0, 1.4, 3.45, 2.35)], '#2f5a86')
  face(29, bays(4))
  face(30, () => [])
  face(31, bays(1))
  level(
    k,
    [4, 5, 6, 7, 28, 29, 30, 31, 32].map((i) => ring[i]),
    low,
    felt
  )
}

const model: BuildingDetail = {
  id: 'w155165988',
  name: 'Paula Browne House, Murray Edwards College',
  view: [-669.4, -1236.2, -684.9, -1242, 5.5],
  wall: white,
  eaves,
  roofRise: 0,
  mass(k, site) {
    const { points } = site
    if (points.length !== 35) return false
    const base = foundationLevel(site)
    // Height of the ground at a door, then of the foot of a wall below it
    const step = (p: Vec2) => (k.scope === 'building' ? 0 : terrainHeight(...p) - base),
      foot = (p: Vec2) => (k.scope === 'building' ? -0.12 : Math.min(0, step(p)) - 0.25)
    drum(k, foot, step)
    link(k, points, foot, step)
    wing(k, points, foot)
    return true
  },
}
export default model
