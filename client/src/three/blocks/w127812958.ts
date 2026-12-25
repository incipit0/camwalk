import { peterYard } from '../regional/castleEndGround'
import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  archedHead,
  downpipe,
  edge,
  iron,
  opening,
  panel,
  pitch,
  saddle,
  sheet,
  wall,
  type Opening,
  type Point,
} from '../regional/magdaleneVillage'
import { stroke } from './botolphMasonry'
import type { BuildingDetail } from './types'

// St Peter's, Castle Street. The nave was rebuilt very small in 1781
// against the 14th-century tower and kept its Norman south doorway.
// Heights come from the 2019 surface, which misses the tip of the spire.
// https://britishlistedbuildings.co.uk/101331919-church-of-st-peter-cambridge-castle-ward
// https://www.geograph.org.uk/photo/3166237
// https://www.geograph.org.uk/photo/4828901
// https://www.geograph.org.uk/photo/5342360
// https://cambridge2000.com/cambridge2000/html/0002/P2260174.html
// Small field stones and flints in wide pale mortar.
const rubble = 'flint:#e8d3ad',
  ashlar = 'portland:#c3bcad',
  worn = 'portland:#aca495',
  shade = 'portland:#857d6f',
  spire = 'portland:#b9b5ab',
  tile = 'slate:#b79a86',
  oak = '#665c4f',
  lead = '#8f9597',
  louvre = '#5c5a55'
export const nave = { eaves: 4.5, ridge: 8.3 }
export const tower = { side: 5.2, strings: [4.45, 8], cornice: 11.7, parapet: 12.2, tip: 22 }

function tie(k: Kit, x: number, y: number) {
  for (const s of [-1, 1]) k.box(x, y, 0.035, 0.06, 0.62, 0.035, iron, 0, 0, s * 0.72)
}

// Half-round and pointed openings repeat on the tower. Two arcs meet at
// the apex, with a dressed edge standing just proud of the rubble.
function lancet(k: Kit, x: number, sill: number, w: number, h: number, wallTint: string, louvred: boolean) {
  const r = w / 2,
    rise = w * 0.82,
    spring = sill + h - rise,
    n = 5,
    d = -0.24
  const arc = (i: number, extra = 0): Vec2 => {
    const t = i / n
    return [
      (r + extra) * (1 - t * t * (0.55 + 0.45 * t)),
      spring + (rise + extra * 1.35) * Math.sin((t * Math.PI) / 2),
    ]
  }
  panel(k, x, sill + h / 2, d, w, h, louvred ? '#262523' : 'leaded:#59636a', 0.8, 0.5)
  for (const s of [-1, 1]) {
    const p = (u: number, y: number, z: number): Point => [x + s * u, y, z]
    const turn = (a: Point, b: Point, c: Point, e: Point, tint: string, near = 1, far = near) =>
      s > 0 ? sheet(k, a, b, c, e, tint, near, far) : sheet(k, b, a, e, c, tint, near, far)
    // Jamb, its reveal and the matching arc.
    turn(p(r, sill, 0.02), p(r + 0.17, sill, 0.02), p(r + 0.17, spring, 0.02), p(r, spring, 0.02), ashlar)
    turn(p(r, sill, d), p(r, sill, 0.02), p(r, spring, 0.02), p(r, spring, d), shade, 1, 1)
    for (let i = 0; i < n; i++) {
      const [a, b] = arc(i),
        [c, e] = arc(i + 1),
        [f, g] = arc(i, 0.17),
        [u, v] = arc(i + 1, 0.17)
      turn(p(a, b, 0.02), p(f, g, 0.02), p(u, v, 0.02), p(c, e, 0.02), ashlar)
      turn(p(a, b, d), p(a, b, 0.02), p(c, e, 0.02), p(c, e, d), shade)
      if (s > 0) k.tri(p(a, b, 0), p(r, b, 0), p(c, e, 0), wallTint)
      else k.tri(p(r, b, 0), p(a, b, 0), p(c, e, 0), wallTint)
      if (s > 0) k.tri(p(r, b, 0), p(r, e, 0), p(c, e, 0), wallTint)
      else k.tri(p(r, e, 0), p(r, b, 0), p(c, e, 0), wallTint)
    }
  }
  k.box(x, sill - 0.05, -0.06, w + 0.4, 0.11, 0.36, ashlar)
  if (louvred)
    for (let y = sill + 0.14; y < spring + rise * 0.72; y += 0.27)
      k.box(x, y, -0.13, w - 0.02, 0.035, 0.2, louvre, 0.62)
}

// The south doorway. Two shafted orders and a worn hood stand around
// plank doors, which close below a boarded fan.
function doorway(k: Kit, o: Opening, step: number, base: number) {
  const { x } = o,
    spring = 2.14,
    back = -o.depth
  panel(k, x, (step + 3.46) / 2, back, o.w, 3.46 - step, worn, 0.72, 0.6)
  const ring = (inner: number, outer: number, z: number, tint: string, n = 16) => {
    for (let i = 0; i < n; i++) {
      const [a, b] = [i, i + 1].map((j) => (Math.PI * j) / n)
      const at = (t: number, r: number, d: number): Point => [
        x + r * Math.cos(t),
        spring + 0.12 + r * Math.sin(t),
        d,
      ]
      sheet(k, at(a, inner, z), at(a, outer, z), at(b, outer, z), at(b, inner, z), tint)
      sheet(k, at(b, inner, z), at(b, inner, back), at(a, inner, back), at(a, inner, z), shade, 0.8, 0.8)
      if (z > 0) sheet(k, at(a, outer, z), at(a, outer, 0), at(b, outer, 0), at(b, outer, z), tint, 0.8, 0.8)
    }
  }
  const roll = (r: number, z: number, thick: number, tint: string, n = 16) => {
    for (let i = 0; i < n; i++) {
      const [a, b] = [i, i + 1].map((j) => (Math.PI * j) / n)
      k.rod(
        x + r * Math.cos(a),
        spring + 0.12 + r * Math.sin(a),
        z,
        x + r * Math.cos(b),
        spring + 0.12 + r * Math.sin(b),
        z,
        thick,
        tint,
        6
      )
    }
  }
  ring(1.32, 1.56, 0.06, ashlar)
  roll(1.56, 0.03, 0.045, worn)
  ring(1.12, 1.32, -0.13, ashlar)
  roll(1.2, -0.12, 0.07, worn)
  ring(0.94, 1.12, -0.25, worn)
  roll(1.02, -0.24, 0.06, ashlar)
  for (const s of [-1, 1]) {
    const h = spring - step
    k.box(x + s * 1.22, step + h / 2, -0.24, 0.2, h, 0.22, ashlar)
    k.box(x + s * 0.99, step + h / 2, -0.3, 0.28, h, 0.14, worn)
    k.box(x + s * 0.755, step + h / 2, -0.31, 0.21, h, 0.08, ashlar)
    k.box(x + s * 1.52, step + h / 2, 0.012, 0.4, h, 0.05, ashlar)
    for (const [u, z, r] of [
      [1.2, -0.08, 0.07],
      [1.0, -0.19, 0.06],
    ]) {
      k.cyl(x + s * u, (step + spring) / 2, z, r, r, h - 0.2, worn, 10)
      k.cyl(x + s * u, step + 0.1, z, r * 1.2, r * 1.75, 0.2, ashlar, 10)
      k.cyl(x + s * u, spring - 0.13, z, r * 2, r * 1.05, 0.26, ashlar, 10)
      for (const v of [-1, 1])
        k.ball(x + s * u + v * r * 1.25, spring - 0.08, z + 0.05, 0.045, 0.065, 0.05, worn)
    }
    k.box(x + s * 1.33, spring + 0.06, -0.09, 0.86, 0.12, 0.42, ashlar)
  }
  // Boarded doors and fan
  const h = spring - step
  k.box(x, step + h / 2, -0.335, 1.3, h, 0.03, '#2f2a25')
  for (let i = 0; i < 8; i++)
    k.box(x + (i - 3.5) * 0.162, step + h / 2 + 0.01, -0.31, 0.154, h - 0.04, 0.035, i % 3 ? oak : '#5b5246')
  k.box(x + 0.09, step + 1.02, -0.285, 0.035, 0.16, 0.03, iron)
  k.box(x, spring + 0.05, -0.27, 1.86, 0.13, 0.1, oak)
  for (let i = 0; i < 12; i++) {
    const [a, b] = [i, i + 1].map((j) => (Math.PI * j) / 12)
    const y = spring + 0.12
    k.tri(
      [x, y, -0.3],
      [x + 0.95 * Math.cos(a), y + 0.95 * Math.sin(a), -0.3],
      [x + 0.95 * Math.cos(b), y + 0.95 * Math.sin(b), -0.3],
      '#776e61'
    )
  }
  for (let i = 1; i < 8; i++) {
    const t = (Math.PI * i) / 8
    k.box(
      x + 0.47 * Math.cos(t),
      spring + 0.12 + 0.47 * Math.sin(t),
      -0.285,
      0.035,
      0.9,
      0.03,
      '#4d463c',
      0,
      0,
      t - Math.PI / 2
    )
  }
  k.box(x, (step + base) / 2 - 0.01, -0.02, 1.95, step - base, 0.7, 'portland:#aba497')
}

const model: BuildingDetail = {
  id: 'w127812958',
  name: 'St Peter’s Church',
  aliases: ['St Peter’s Church, Castle Street', 'St Peter’s'],
  view: [-230.5, -780.4, -242.5, -784.1, 6.2],
  wall: rubble,
  roof: tile,
  eaves: nave.eaves,
  roofRise: nave.ridge - nave.eaves,
  mass(k, site) {
    const tri = k.tri
    k.tri = (a, b, c, tint, uv, light) =>
      tri.call(k, a, b, c, tint, uv ?? (tint === rubble ? [a, b, c].map(small) : uv), light)
    church(k, site)
    k.tri = tri
    if (k.scope !== 'building') peterYard(k)
    return true
  },
}
export default model

// The scanned flints are a little large for this field rubble.
function small([x, y, z]: Point): Vec2 {
  return [(x + z) * 1.25, y * 1.25]
}

function church(k: Kit, site: Feature) {
  const p = site.points
  const { eaves, ridge } = nave
  const at = (q: Vec2, y: number): Point => [q[0], y, q[1]]
  // The square of the tower follows its west wall. The nave outline
  // covers the eastern half, where the masonry stands over the roof.
  const long = Math.hypot(p[0][0] - p[7][0], p[0][1] - p[7][1])
  const ez = [(p[0][0] - p[7][0]) / long, (p[0][1] - p[7][1]) / long],
    ex = [ez[1], -ez[0]]
  const east = (q: Vec2, d: number): Vec2 => [q[0] + d * ex[0], q[1] + d * ex[1]]
  const plan: Vec2[] = [p[7], p[0], east(p[0], tower.side), east(p[7], tower.side)]
  const centre: Vec2 = [(plan[0][0] + plan[2][0]) / 2, (plan[0][1] + plan[2][1]) / 2]
  const inset = (d: number) =>
    plan.map(([x, z]): Vec2 => {
      const u = (x - centre[0]) * ex[0] + (z - centre[1]) * ex[1],
        v = (x - centre[0]) * ez[0] + (z - centre[1]) * ez[1]
      const a = u - Math.sign(u) * d,
        b = v - Math.sign(v) * d
      return [centre[0] + a * ex[0] + b * ez[0], centre[1] + a * ex[1] + b * ez[1]]
    })

  const stages = [
    { d: 0, from: undefined, to: tower.strings[0] },
    { d: 0.07, from: tower.strings[0], to: tower.strings[1] },
    { d: 0.14, from: tower.strings[1], to: tower.cornice },
  ]
  stages.forEach(({ d, from, to }, level) => {
    const ring = inset(d)
    // West, south, east and north. The lower east wall is in the nave.
    for (const i of [0, 1, 2, 3]) {
      if (i === 2 && !level) continue
      const holes: Opening[] = level === 2 ? [opening(long / 2 - d, 0.74, 8.42, 10.5, 0)] : []
      if (!i && !level) holes.push(opening(long / 2, 1.5, 1.55, 3.95, 0.3))
      wall(
        k,
        site,
        ring[i],
        ring[(i + 1) % 4],
        to,
        rubble,
        holes,
        (list, w, base) => {
          if (level === 2) lancet(k, list[0].x, 8.42, 0.74, 2.08, rubble, true)
          else if (!i && !level) westWindow(k, list[0])
          const n = Math.round((to - base) / 0.4),
            h = (to - base) / n
          for (const s of [-1, 1])
            for (let j = 0; j < n; j++) {
              const l = (j + (s > 0 ? i : i + 1)) % 2 ? 0.62 : 0.36
              k.box(
                s * (w / 2 - l / 2 + 0.012),
                base + (j + 0.5) * h,
                0.0,
                l,
                h - 0.012,
                0.03,
                j % 5 ? ashlar : worn
              )
            }
          if (!level) {
            panel(k, 0, (base + 0.75) / 2, 0.1, w + 0.2, 0.75 - base, rubble)
            k.box(0, 0.79, 0.045, w + 0.2, 0.1, 0.13, ashlar, 0.35)
          }
          if (level < 2) k.box(0, to + 0.02, 0.02, w + 0.12, 0.13, 0.16, ashlar)
          if (level === 1) for (const s of [-1, 1]) tie(k, s * 1.35, 6.35)
        },
        from
      )
    }
  })

  // Moulded cornice and a plain parapet, with the leads behind it.
  const [head] = [inset(0.1)]
  for (const i of [0, 1, 2, 3]) {
    wall(
      k,
      site,
      head[i],
      head[(i + 1) % 4],
      tower.parapet,
      ashlar,
      [],
      (_, w) => {
        k.box(0, tower.cornice + 0.02, 0.06, w + 0.24, 0.12, 0.2, ashlar)
        k.box(0, tower.cornice + 0.13, 0.03, w + 0.12, 0.1, 0.12, worn)
        k.box(0, tower.parapet, -0.13, w + 0.08, 0.13, 0.4, ashlar)
        k.box(0, tower.parapet - 0.18, -0.26, w - 0.4, 0.36, 0.06, worn)
        // Lead spouts drain the west side through two worn beasts.
        if (!i)
          for (const s of [-1, 1]) {
            k.box(s * 1.75, tower.cornice + 0.02, 0.34, 0.2, 0.24, 0.5, worn)
            k.ball(s * 1.75, tower.cornice + 0.05, 0.6, 0.14, 0.15, 0.17, worn)
            k.rod(s * 1.75, tower.cornice + 0.02, 0.6, s * 1.75, tower.cornice - 0.04, 1.25, 0.05, lead)
          }
      },
      tower.cornice
    )
  }
  const leads = tower.parapet - 0.3
  pitch(
    k,
    inset(0.2).map((q) => at(q, leads)),
    lead
  )

  // An octagonal spire. Small gabled lights alternate in height.
  k.at(centre[0], 0, centre[1], Math.atan2(-ex[1], ex[0]), () => {
    const half = 1.76
    const r = half / Math.cos(Math.PI / 8),
      rise = tower.tip - leads
    const corner = (i: number): Point => {
      const t = ((i + 0.5) * Math.PI) / 4
      return [r * Math.cos(t), leads, r * Math.sin(t)]
    }
    const side = 2 * half * Math.tan(Math.PI / 8),
      slope = Math.hypot(rise, half)
    for (let i = 0; i < 8; i++) {
      const a = corner(i + 1),
        b = corner(i)
      k.tri(a, b, [0, tower.tip, 0], spire, [
        [i * side, 0],
        [(i + 1) * side, 0],
        [(i + 0.5) * side, slope],
      ])
      edge(k, b, [0, tower.tip, 0], 0.045, 'portland:#c8c2b4', 5)
      k.box(
        ...mid(a, b, leads + 0.09),
        side + 0.1,
        0.2,
        0.16,
        ashlar,
        0,
        -((i + 1) * Math.PI) / 4 + Math.PI / 2
      )
    }
    const lucarne = (face: number, y: number, w: number, h: number) =>
      k.at(0, 0, 0, face, () => {
        const flat = (v: number) => half * (1 - (v - leads) / rise)
        const z = flat(y) + 0.16,
          depth = z - flat(y + h) + 0.1
        for (const s of [-1, 1]) k.box((s * w) / 2, y + h * 0.36, z - depth / 2, 0.12, h * 0.72, depth, ashlar)
        k.box(0, y - 0.04, z - depth / 2 + 0.05, w + 0.24, 0.1, depth, ashlar)
        panel(k, 0, y + h * 0.42, z - 0.12, w, h * 0.84, '#23221f')
        const top = y + h,
          foot = y + h * 0.66,
          reach = w / 2 + 0.17
        for (const s of [-1, 1]) {
          const q: Point[] = [
            [s * reach, foot, z + 0.03],
            [0, top + 0.14, z + 0.03],
            [0, top + 0.14, z - depth],
            [s * reach, foot, z - depth],
          ]
          if (s < 0) q.reverse()
          k.tri(q[0], q[2], q[1], spire)
          k.tri(q[0], q[3], q[2], spire)
          const f: Point[] = [
            [s * reach, foot, z + 0.03],
            [s * w * 0.42, foot, z + 0.03],
            [0, top - 0.08, z + 0.03],
            [0, top + 0.14, z + 0.03],
          ]
          if (s > 0) f.reverse()
          k.tri(f[0], f[1], f[2], ashlar)
          k.tri(f[0], f[2], f[3], ashlar)
        }
        k.box(0, y + h * 0.3, z - 0.08, 0.06, h * 0.6, 0.06, ashlar)
        k.ball(0, top + 0.22, z, 0.07, 0.11, 0.07, ashlar)
      })
    for (const f of [0, Math.PI / 2]) lucarne(f, leads + 2.7, 0.34, 1.05)
    for (const f of [Math.PI, -Math.PI / 2]) {
      lucarne(f, leads + 0.35, 0.56, 1.6)
      lucarne(f, leads + 4.6, 0.3, 0.9)
    }
    // The pierced vane carries the letters A and P.
    const t = tower.tip
    k.ball(0, t, 0, 0.15, 0.17, 0.15, ashlar)
    k.cyl(0, t + 0.55, 0, 0.022, 0.03, 1.1, iron, 6)
    for (const a of [0, Math.PI / 2]) k.box(0, t + 0.42, 0, 0.62, 0.025, 0.025, iron, 0, a)
    k.box(0.03, t + 0.88, 0, 0.62, 0.05, 0.03, iron)
    for (const s of [0, Math.PI])
      k.sign(s ? 0.24 : 0.24, t + 0.87, s ? -0.02 : 0.02, 0.5, 0.36, 'AP', '#b2904c', '#2d2a22', s, {
        border: false,
        height: 0.8,
      })
  })

  // Nave
  wall(
    k,
    site,
    p[2],
    p[3],
    eaves,
    rubble,
    [opening(5.05, 2.64, 0.05, 3.58, 0.36), opening(8.02, 0.72, 0.1, 1.55, 0.07)],
    ([door, niche], w, base, grade) => {
      archedHead(k, door, 1.32, rubble)
      archedHead(k, niche, 0.36, rubble, worn, 0.09)
      panel(k, niche.x, 0.82, -0.06, niche.w, 1.46, ashlar)
      doorway(k, door, Math.max(0.02, grade(door.x)), base)
      quoins(k, w, base, 1)
      tie(k, w / 2 - 0.98, 3.62)
      tie(k, -w / 2 + 0.7, 3.5)
      downpipe(k, w / 2 - 0.42, eaves - 0.05, base, iron, 0.12, true)
    }
  )
  wall(k, site, p[3], p[4], eaves, rubble, [opening(3.88, 1.95, 0.86, 3.74, 0.3)], ([o], w, base) => {
    eastWindow(k, o)
    quoins(k, w, base, -1)
    quoins(k, w, base, 1)
    for (const s of [-1, 1]) tie(k, s * 3.1, 3.72)
  })
  wall(k, site, p[4], p[5], eaves, rubble, [opening(6.6, 1.24, 0.1, 2.75, 0.05)], ([o], w, base) => {
    // The late 11th-century north doorway is blocked in rubble.
    archedHead(k, o, 0.62, rubble, ashlar, 0.26)
    panel(k, o.x, 1.43, -0.05, o.w, 2.66, rubble)
    for (const s of [-1, 1]) k.box(o.x + s * 0.75, 1.06, 0.006, 0.26, 2.16, 0.03, ashlar)
    quoins(k, w, base, -1)
    tie(k, -w / 2 + 0.95, 3.7)
    downpipe(k, -w / 2 + 0.45, eaves - 0.05, base, iron, 0.12, true)
  })
  wall(k, site, p[5], p[6], eaves, rubble)
  wall(k, site, p[1], p[2], eaves, rubble)
  // The tiles run to the west end and stop against the tower on both
  // sides. The outline covers the masonry inside the tower.
  const west = p[5],
    depth = Math.hypot(p[4][0] - p[3][0], p[4][1] - p[3][1])
  saddle(k, [p[2], p[3], p[4], west], eaves, ridge, {
    tint: tile,
    wall: rubble,
    over: 0.28,
    verge: 0.18,
    hips: [0, depth * 0.45],
    crest: 'stone:#cdc6b8',
  })
}

function mid(a: Point, b: Point, y: number): Point {
  return [((a[0] + b[0]) / 2) * 1.02, y, ((a[2] + b[2]) / 2) * 1.02]
}

function quoins(k: Kit, w: number, base: number, s: number) {
  const n = Math.round((nave.eaves - base) / 0.42),
    h = (nave.eaves - 0.12 - base) / n
  for (let j = 0; j < n; j++) {
    const l = j % 2 ? 0.55 : 0.33
    k.box(s * (w / 2 - l / 2 + 0.01), base + (j + 0.5) * h, 0, l, h - 0.012, 0.03, j % 4 ? ashlar : worn)
  }
}

// Two trefoiled lights under one quatrefoil, with an ogee hood above.
function westWindow(k: Kit, o: Opening) {
  const { x, w, sill, head, depth } = o
  const spring = archedHead(k, o, 0.72, rubble, ashlar, 0.18)
  panel(k, x, (sill + head) / 2, -depth, w, head - sill, 'leaded:#5a646b', 0.85, 0.6)
  for (const s of [-1, 1])
    k.box(x + s * (w / 2 + 0.08), (sill + spring) / 2, 0.01, 0.18, spring - sill, 0.05, ashlar)
  k.box(x, sill - 0.05, -0.04, w + 0.4, 0.12, 0.42, ashlar)
  for (const u of [-w / 2 + 0.05, 0, w / 2 - 0.05])
    k.box(x + u, (sill + spring) / 2, -depth + 0.1, 0.11, spring - sill, 0.18, ashlar)
  for (const s of [-1, 1]) arcRib(k, x + (s * w) / 4, spring - 0.12, w / 4 - 0.02, 0.4, -depth + 0.1)
  k.cyl(x, spring + 0.38, -depth + 0.1, 0.27, 0.27, 0.12, ashlar, 16, Math.PI / 2)
  for (const [u, v] of [
    [0.09, 0],
    [-0.09, 0],
    [0, 0.09],
    [0, -0.09],
  ])
    k.cyl(x + u, spring + 0.38 + v, -depth + 0.165, 0.09, 0.09, 0.012, '#3a4044', 10, Math.PI / 2)
  for (const s of [-1, 1]) stroke(k, x + s * 0.9, spring + 0.2, x, head + 0.42, 0.03, 0.09, ashlar)
}

function arcRib(k: Kit, x: number, y: number, r: number, rise: number, z: number) {
  const point = (t: number): Vec2 => [x + r * t, y + rise * (1 - Math.abs(t) ** 1.7)]
  for (let i = -4; i < 4; i++) {
    const [a, b] = point(i / 4),
      [c, d] = point((i + 1) / 4)
    k.rod(a, b, z, c, d, z, 0.045, ashlar, 5)
  }
}

// Three lights with intersecting bars below a low, nearly round arch.
function eastWindow(k: Kit, o: Opening) {
  const { x, w, sill, head, depth } = o
  const spring = archedHead(k, o, 0.86, rubble, ashlar, 0.2)
  panel(k, x, (sill + head) / 2, -depth, w, head - sill, 'leaded:#565f66', 0.85, 0.6)
  for (const s of [-1, 1])
    k.box(x + s * (w / 2 + 0.09), (sill + spring) / 2, 0.01, 0.2, spring - sill, 0.05, ashlar)
  k.box(x, sill - 0.06, -0.03, w + 0.5, 0.14, 0.46, ashlar)
  const z = -depth + 0.09,
    third = w / 3
  for (const s of [-1, 1]) {
    k.box(x + (s * third) / 2, (sill + spring) / 2, z, 0.1, spring - sill + 0.1, 0.16, ashlar)
    k.rod(x + (s * third) / 2, spring, z, x - s * 0.02, spring + 0.7, z, 0.045, ashlar, 5)
    k.rod(x + (s * third) / 2, spring, z, x + s * third * 0.98, spring + 0.52, z, 0.045, ashlar, 5)
  }
  for (const i of [-1, 0, 1]) arcRib(k, x + i * third, spring - 0.2, third / 2 - 0.05, 0.34, z)
}
