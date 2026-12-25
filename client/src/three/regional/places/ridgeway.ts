import type { Feature, Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import type { Place } from '../placePainters'
import { along, pave, sheet, threshold, walls } from '../placeParts'
import { beside, sapling, strip, thicket, tuft } from '../ruralParts'
import plan, { staked, whips } from './plans/ridgeway'

// The Ridgeway and buff path beside Storey's Field, with the private field
// track, copse, grass mound and substation to the south.
// Fork, line and symbols, 11 January 2023: https://www.geograph.org.uk/photo/7394378
// Buff path and fence, 19 November 2017 and 11 January 2023:
// https://www.geograph.org.uk/photo/5604234 https://www.geograph.org.uk/photo/7394374
// Sign and solar lamp, 1 April 2025: https://www.geograph.org.uk/photo/8008727
// Oval, mound, young trees and bench, 2017: https://www.geograph.org.uk/photo/5532777
// https://www.geograph.org.uk/photo/5604175
// Mound, hedge, tree and roof heights: Environment Agency 1 m lidar, about December 2019.
// Path widths, lamp spacing, scrub, track surface and substation finishes are estimated.
// Construction fences and barriers of 2024 and 2025 are left out.
const tar = 'asphalt:#898c8e',
  paint = 'marking:#ece9df',
  buff = 'aggregate:#cdb287',
  mown = 'grass:#80aa58',
  rough = 'grass:#8b9a50',
  edging = 'matte:#7d7263'
const half = 2.35,
  joined = 1.45

type Ribbon = NonNullable<Place['ribbon']>
const ridgeway: Ribbon = (k, f, i, s) => {
  // Both far ends narrow to the standard cycleway beyond this place.
  const taper = i === 0 && (f.id === 'w1233490316' || f.id === 'w521659047')
  const t = taper ? Math.min(1, 12 / s.d) : 0
  const course = (from: number, to: number, a: number, b: number) => {
    if (b - a < 1e-3) return
    strip(k, s, [-from, -to], [from, to], tar, -0.01, a, b)
    for (const side of [-1, 1]) {
      strip(k, s, [side * from, side * to], [side * (from + 0.05), side * (to + 0.05)], edging, -0.008, a, b)
      strip(k, s, [side * from, side * to], [side * (from + 0.8), side * (to + 0.8)], mown, -0.04, a, b)
    }
  }
  course(joined, half, 0, t)
  course(half, half, t, 1)
  // The line leaves more room for cycles, south of it. This way runs west.
  const line = f.id === 'w521659047' ? 0.35 : -0.35
  if (t < 1) strip(k, s, line - 0.05, line + 0.05, paint, -0.004, t)
}
const buffPath: Ribbon = (k, f, i, s) => {
  const link = f.id === 'w521659051',
    w = link ? 1.3 : 1.5
  // The path opens out where it leaves the asphalt at the fork.
  const mouth = !link && !i ? 7 / s.d : 0
  if (mouth) strip(k, s, [-2.7, -w], [2.7, w], buff, -0.022, 0, mouth)
  strip(k, s, -w, w, buff, link ? -0.028 : -0.022, mouth)
  for (const side of [-1, 1]) strip(k, s, side * w, side * (w + 1.2), mown, -0.04, mouth)
  // A broken line trodden in the grass beside the long straight.
  if (!link && i === 1)
    for (let n = 0; n < 9; n++) {
      const at = 5 + n * 8.5,
        long = 7 + ((n * 3) % 4),
        r = -2.9 - ((n * 5) % 4) * 0.07
      const worn = (from: number, to: number, a: number, b: number) =>
        strip(k, s, [r - a, r - b], [r + a, r + b], 'grass:#a39a66', -0.034, from / s.d, to / s.d)
      worn(at, at + long / 2, 0.02, 0.2)
      worn(at + long / 2, at + long, 0.2, 0.02)
    }
}
const track: Ribbon = (k, _f, _i, s) => {
  strip(k, s, -2.5, 2.5, rough, -0.04)
  for (const side of [-1, 1]) strip(k, s, side * 0.5, side * 1.05, 'aggregate:#8f7d5c', -0.032)
}

/** Painted symbols, about 1 m high, upright for a person facing local -Z. */
function symbol(k: Kit, x: number, z: number, yaw: number, cycle: boolean) {
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      const stroke = (a: Vec2, b: Vec2, w: number) => {
        const d = length(a, b),
          u = (b[0] - a[0]) / d,
          v = (b[1] - a[1]) / d
        const at = (s: number, t: number): [number, number, number] => {
          const along = (s * (d + w * 0.6)) / 2,
            across = (t * w) / 2
          return [
            (a[0] + b[0]) / 2 + u * along - v * across,
            -0.004,
            -(a[1] + b[1]) / 2 - v * along - u * across,
          ]
        }
        k.tri(at(-1, -1), at(1, -1), at(1, 1), paint)
        k.tri(at(-1, -1), at(1, 1), at(-1, 1), paint)
      }
      const ring = (u: number, v: number, r: number, w: number) => {
        const at = (n: number): Vec2 => [
          u + r * Math.cos((n * Math.PI) / 5),
          v + r * Math.sin((n * Math.PI) / 5),
        ]
        for (let n = 0; n < 10; n++) stroke(at(n), at(n + 1), w)
      }
      if (cycle) {
        const rear: Vec2 = [-0.4, 0.24],
          front: Vec2 = [0.4, 0.24],
          crank: Vec2 = [-0.04, 0.2],
          seat: Vec2 = [-0.15, 0.62],
          head: Vec2 = [0.25, 0.6]
        for (const [u, v] of [rear, front]) ring(u, v, 0.23, 0.055)
        for (const [a, b] of [
          [rear, crank],
          [crank, seat],
          [seat, rear],
          [crank, head],
          [seat, head],
          [head, front],
        ])
          stroke(a, b, 0.05)
        stroke([-0.25, 0.67], [-0.06, 0.67], 0.06)
        stroke([0.18, 0.74], [0.34, 0.74], 0.05)
      } else {
        ring(0, 0.98, 0.05, 0.09)
        stroke([0, 0.82], [0, 0.46], 0.17)
        stroke([-0.02, 0.44], [-0.17, 0.02], 0.09)
        stroke([0.02, 0.44], [0.19, 0.04], 0.09)
        stroke([0, 0.8], [-0.2, 0.5], 0.07)
        stroke([0, 0.8], [0.2, 0.55], 0.07)
      }
    })
  )
}

/** Stepped grey column with two dark solar panels, seen at the fork in 2025. */
function solarLamp(k: Kit, x: number, z: number, yaw: number) {
  const steel = 'metal:#a7abab',
    dark = 'metal:#25282b'
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      k.cyl(0, 0.55, 0, 0.075, 0.075, 1.3, steel, 10)
      k.cyl(0, 3.2, 0, 0.05, 0.055, 4.1, steel, 10)
      for (const s of [-1, 1]) {
        k.rod(0, 5.1, 0, s * 0.3, 5.42, 0, 0.022, dark, 6)
        k.box(s * 0.36, 5.46, 0, 0.62, 0.05, 0.3, dark, 0, 0, s * 0.16)
      }
      k.box(0.36, 5.42, 0, 0.2, 0.02, 0.2, '#e6e3d4', 0, 0, 0.16)
    })
  )
}

function fingerSign(k: Kit, x: number, z: number, yaw: number) {
  const board = '#2a2e33'
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      k.cyl(0, 1.2, 0, 0.045, 0.045, 2.8, 'metal:#9a9ea0', 10)
      k.box(0.36, 2.38, 0, 0.72, 0.34, 0.03, 'metal:' + board)
      for (const face of [0, Math.PI])
        k.at(0.36, 0, 0, face, () =>
          ['Primary School & Nursery', "Storey's Field Centre", 'Hotel'].forEach((text, i) =>
            k.sign(0.01, 2.49 - i * 0.11, 0.017, 0.64, 0.09, text, board, '#f1f1ec', 0, {
              font: 'Arial,sans-serif',
              weight: 500,
              height: 0.66,
              border: false,
            })
          )
        )
    })
  )
}

// The 16 m terrain grid carries little of the mound, so shape it here.
const crest = plan.walls[0][1]
function rise(x: number, z: number) {
  let top = 0
  crest.slice(1).forEach((b, i) => {
    const a = crest[i],
      u = b[0] - a[0],
      v = b[1] - a[1]
    const t = Math.max(0, Math.min(1, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v)))
    const d = Math.hypot(x - a[0] - u * t, z - a[1] - v * t) / 6.4
    // The west tail falls away from the crest.
    const peak = i ? 2.3 - 0.9 * t : 2.3
    if (d < 1) top = Math.max(top, peak * (1 - d * d) ** 1.4)
  })
  return top
}
function mound(k: Kit) {
  const step = 1.6
  terrain(k, () => {
    for (let x = -1876; x < -1840; x += step)
      for (let z = -1510; z < -1474; z += step) {
        const at = (i: number, j: number): [number, number, number] => {
          const u = x + i * step,
            v = z + j * step
          return [u, rise(u, v) - 0.055, v]
        }
        const p = at(0, 0),
          q = at(0, 1),
          r = at(1, 1),
          s = at(1, 0)
        if (Math.max(p[1], q[1], r[1], s[1]) < 0) continue
        k.tri(p, q, r, 'grass:#86a556')
        k.tri(p, r, s, 'grass:#86a556')
      }
  })
}

function bench(k: Kit) {
  pave(
    k,
    [
      [-1956.75, -1559.4],
      [-1956.75, -1555.4],
      [-1953.8, -1555.4],
      [-1953.8, -1559.4],
    ],
    -0.026,
    buff
  )
  terrain(k, () =>
    // Slats run beside the path, with a short back on the oval side.
    k.at(-1955.05, 0, -1557.35, -Math.PI / 2, () => {
      const wood = 'matte:#3f3a37'
      for (let i = 0; i < 6; i++) k.box(0, 0.45, -0.25 + i * 0.1, 2.6, 0.04, 0.075, wood)
      k.box(0, 0.4, 0.31, 2.6, 0.13, 0.05, wood)
      k.box(-0.4, 0.7, -0.27, 1.75, 0.18, 0.05, wood)
      for (const x of [-0.95, 0.15]) k.box(x, 0.56, -0.27, 0.13, 0.24, 0.04, 'metal:#a58a63')
      for (const x of [-0.95, 0.95]) {
        for (const z of [-0.2, 0.2]) k.box(x, 0.18, z, 0.06, 0.5, 0.05, 'metal:#a3a7a7')
        k.box(x, 0.02, 0, 0.09, 0.03, 0.46, 'metal:#a3a7a7')
      }
    })
  )
}

/** One slope, high to the south, as measured by the lidar. */
function substation(k: Kit, site: Feature) {
  const brick = 'stock:#efe5cf',
    steel = 'metal:#5c6461'
  const high = 4.9,
    low = 3.35
  // Edge 1 is the low north wall and edge 3 the high south wall.
  const tops = [high, low, low, high]
  walls(k, site, low, (face, base, i) => {
    const { w } = face,
      l = tops[i],
      r = tops[(i + 1) % 4]
    k.box(0, (Math.min(l, r) + base) / 2, -0.12, w + 0.01, Math.min(l, r) - base, 0.24, brick)
    if (l !== r)
      sheet(
        k,
        [
          [-w / 2, low, 0],
          [w / 2, low, 0],
          [l > r ? -w / 2 : w / 2, high, 0],
        ],
        brick
      )
    k.box(0, base + 0.34, 0.012, w + 0.03, 0.16, 0.03, 'stock:#d5c9b0')
    // Louvred doors face the service apron and the oval.
    const leaves = i === 1 ? 4 : i === 2 ? 2 : 0
    const y = leaves ? threshold(k, site, face, 0) : 0
    if (leaves) k.box(0, y + 1.22, 0.012, leaves * 0.9 + 0.16, 2.52, 0.05, 'metal:#454c4a')
    for (let j = 0; j < leaves; j++) {
      const x = (j - (leaves - 1) / 2) * 0.9
      k.box(x, y + 1.2, 0.045, 0.87, 2.38, 0.03, steel)
      for (const v of [0.32, 1.62])
        for (let n = 0; n < 6; n++) k.box(x, y + v + n * 0.1, 0.07, 0.66, 0.045, 0.03, 'metal:#737b78')
      if (j % 2) k.box(x - 0.36, y + 1.2, 0.07, 0.04, 0.2, 0.05, 'metal:#a8aaa6')
    }
    if (leaves) {
      k.box(0.45 - (leaves / 2) * 0.9, y + 1.38, 0.068, 0.2, 0.2, 0.01, 'enamel:#e5bd2d')
      k.box(0, y - 0.05, 0.6, leaves * 0.9 + 0.6, 0.12, 1.2, 'stone:#b9b3a7')
    }
    if (i === 3) for (const x of [-1.4, 1.4]) k.box(x, 3.7, 0.02, 0.9, 0.5, 0.04, steel)
  })
  const [a, b, c, d] = site.points,
    x = (a[0] + b[0] + c[0] + d[0]) / 4,
    z = (a[1] + b[1] + c[1] + d[1]) / 4
  // Local X runs east to west along the low edge, and +Z faces it.
  k.at(x, 0, z, yawOf(b, c), () => {
    const w = length(b, c) / 2 + 0.18,
      run = length(a, b) / 2,
      fall = (high - low) / (2 * run),
      e = run + 0.18
    const front = low - 0.18 * fall,
      back = high + 0.18 * fall
    for (const [lift, finish] of [
      [0.16, 'metal:#666c6b'],
      [0.02, 'metal:#6f7473'],
    ] as const)
      sheet(
        k,
        [
          [-w, front + lift, e],
          [w, front + lift, e],
          [w, back + lift, -e],
          [-w, back + lift, -e],
        ],
        finish
      )
    k.box(0, front + 0.08, e, 2 * w + 0.03, 0.18, 0.03, steel)
    k.box(0, back + 0.08, -e, 2 * w + 0.03, 0.18, 0.03, steel)
    for (const s of [-1, 1])
      k.box(
        s * w,
        (front + back) / 2 + 0.08,
        0,
        0.03,
        0.18,
        Math.hypot(2 * e, back - front),
        steel,
        Math.atan(fall)
      )
    k.box(w - 0.5, (front - 0.05) / 2, run + 0.06, 0.07, front, 0.07, steel)
  })
}

const way = (id: string) => region.roads.find((f) => f.id === id)!.points
function* paths(k: Kit) {
  // One marked pair for each direction. Walkers keep to the north side.
  for (const [id, s, back] of [
    ['w1002078862', 34, 0],
    ['w521659048', 24, 1],
    ['w521659048', 80, 0],
    ['w521659048', 136, 1],
    ['w1233490316', 34, 0],
  ] as const) {
    for (const [r, cycle] of [
      [0.98, true],
      [-1.36, false],
    ] as const) {
      const { x, z, yaw } = beside(way(id), s, r)
      symbol(k, x, z, yaw + (back ? Math.PI / 2 : -Math.PI / 2), cycle)
    }
  }
  const mark = beside(way('w501347160'), 13, 0)
  symbol(k, mark.x, mark.z, mark.yaw - Math.PI / 2, true)
  yield
  // Small solar studs along both edges, and the lamps on the south side.
  terrain(k, () => {
    for (const [id, last] of [
      ['w1002078862', 46],
      ['w521659048', 183],
      ['w1233490316', 50],
    ] as const)
      for (let s = 6; s < last; s += 12)
        for (const r of [-2.15, 2.15]) {
          const { x, z } = beside(way(id), id === 'w1233490316' ? s + 14 : s, r)
          k.box(x, -0.006, z, 0.09, 0.016, 0.09, 'metal:#d9dcd6')
        }
  })
  for (const [id, s] of [
    ['w1002078862', 18],
    ['w521659048', 168],
    ['w521659048', 130],
    ['w521659048', 92],
    ['w521659048', 54],
    ['w521659048', 16],
  ] as const) {
    const { x, z, yaw } = beside(way(id), s, 3.35)
    solarLamp(k, x, z, yaw)
  }
  const lamp = beside(way('w501347160'), 15, -2.6),
    post = beside(way('w501347160'), 8.4, -2.1)
  solarLamp(k, lamp.x, lamp.z, lamp.yaw)
  fingerSign(k, post.x, post.z, 0.95)
  yield
}

const place: Place = {
  at: [-1822, -1500],
  reach: 260,
  ribbon(k, f, i, s) {
    const draw = f.id === 'w134121358' ? track : f.tags.highway === 'cycleway' ? ridgeway : buffPath
    draw(k, f, i, s)
  },
  *paint(k) {
    yield* paths(k)
    mound(k)
    yield
    const core = ['#4a7038', '#426531', '#52783f']
    for (const [name, line, depth, height] of plan.walls) {
      const kind = name.split('-')[0]
      if (kind === 'mound') continue
      if (kind === 'fence')
        along(k, line, 2.3, (size, _, last) => {
          for (const x of last ? [-size / 2, size / 2] : [-size / 2])
            k.cyl(x, 0.5, 0, 0.05, 0.055, 1.4, 'matte:#756c5d', 7)
          for (const y of [0.25, 0.62, 1.02]) k.box(0, y, -0.05, size, 0.012, 0.012, 'metal:#8b8f8c')
        })
      else if (kind === 'scrub')
        thicket(k, line, depth, height, { rough: 0.24, core, sprays: name.length > 7 ? 3 : 4, size: 1.2 })
      else thicket(k, line, depth, height, { rough: 0.12, core, sprays: 2.7, size: 1.2 })
      yield
    }
    for (const id of ['w134121359', 'w993023593']) {
      const wood = region.grass.find((f) => f.id === id)
      if (wood) pave(k, wood.points, -0.039, 'grass:#7d724c')
      yield
    }
    bench(k)
    terrain(k, () => {
      for (const [x, z] of staked) {
        for (const u of [-0.42, 0.42]) k.cyl(x + u, 0.4, z, 0.035, 0.035, 1.1, 'matte:#9a835f', 6)
        k.box(x, 0.82, z + 0.045, 0.98, 0.07, 0.03, 'matte:#9a835f')
      }
    })
    for (const tree of [...staked, ...whips]) sapling(k, ...tree)
    yield
    // Long grass on the mound, under the young trees and along the fence.
    const straw = ['matte:#8b8a50', 'matte:#6c7f45', 'matte:#80764d']
    for (let i = 0; i < 90; i++) {
      const x = -1874 + ((i * 7.31) % 32),
        z = -1508 + ((i * 11.17) % 32),
        y = rise(x, z)
      if (y > 0.5) k.at(0, y, 0, 0, () => tuft(k, x, z, 0.45, straw[i % 3]))
    }
    for (const [x, z] of [...staked, ...whips])
      for (let j = 0; j < 4; j++)
        tuft(k, x + Math.sin(j * 1.9 + x) * 1.5, z + Math.cos(j * 1.9 + x) * 1.5, 0.5, straw[j % 3])
    const [, fence] = plan.walls.find(([name]) => name === 'fence-buff')!
    for (let s = 1; s < 170; s += 1.5) {
      const { x, z } = beside(fence, s, 0.3 + ((s * 7) % 5) * 0.22)
      tuft(k, x, z, 0.4 + ((s * 3) % 4) * 0.08, straw[Math.round(s) % 3])
    }
  },
  homes: { w769097620: substation },
}
export default place
