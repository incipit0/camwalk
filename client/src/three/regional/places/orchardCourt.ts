import { terrainHeight } from '@camwalk/shared'
import type { Vec2 } from '../../../geo'
import { absolute, terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { bush, type Leaves } from '../margaretPlants'
import { brick, concrete, felt, weathered } from '../newHallRanges'
import type { Place } from '../placePainters'
import { along, alongParts, gardenWall, pave, type P3 } from '../placeParts'
import { strip } from '../ruralParts'
import { level, quad } from '../wychfieldParts'
import {
  bins,
  borders,
  bronze,
  columns,
  cover,
  fronts,
  garden,
  low,
  mesh,
  retaining,
  tennis,
  way,
  west,
} from './plans/orchardCourt'

// Lawn, covered way and yards of Orchard Court, and the garden round Pearl House
// at Murray Edwards College. Lines come from OpenStreetMap. The roof of the
// covered way, the yards and the trees: Environment Agency 1 m lidar. Lawn,
// borders and young trees: photograph of 2024 on the page of Walters and Cohen,
//   https://www.waltersandcohen.com/projects/murray-edwards-college-cambridge
// The covered way and the garden have no close photograph, so columns, plants,
// bins, the fence and the shape of the bronze are estimated. The pitch is wide
// enough for two courts side by side. The bridge to Paula Browne House is part of
// that house.
const tarmac = 'asphalt:#7d7b77',
  flags = 'flags:#bdb7aa',
  soil = 'gravel:#5f5141',
  green = 'metal:#3f5a4a',
  white = 'marking:#e6e5de'
const looks: Leaves[] = [
  { core: ['#4d6a3a', '#567341'], tints: ['#9fb584', '#8ba673', '#b3c396'] },
  { core: ['#5c7842'], tints: ['#b4c48f', '#9db57c'] },
  { core: ['#4a6338'], tints: ['#8da377', '#a3b58a', '#b57a7f'] },
  { core: ['#637a4a'], tints: ['#a9b98a', '#c0c99c', '#dcdcc4'] },
]

function* coveredWay(k: Kit) {
  pave(k, [...cover].reverse(), -0.015, flags)
  yield
  absolute(k, () => {
    const [top, foot] = [18.7, 18.25]
    level(k, cover, top, felt)
    level(k, cover, foot, 'matte:#f4f2ea', true)
    cover.forEach((a, i) => {
      // The Library and Orchard Court close the two ends.
      const b = cover[(i + 1) % 4]
      if (i % 2) return
      k.at(b[0], 0, b[1], yawOf(b, a), () => {
        const w = length(a, b)
        quad(k, 0, w, foot, top, 0, concrete)
        k.box(w / 2, top + 0.02, -0.1, w, 0.06, 0.26, 'metal:#8f9595')
        for (let x = 3.07; x < w; x += 3.07)
          k.box(x, (foot + top) / 2, 0.002, 0.018, top - foot, 0.012, 'matte:#8d877a')
      })
    })
    const yaw = yawOf(cover[0], cover[1])
    for (const [x, z] of columns) {
      const ground = terrainHeight(x, z) - 0.1
      k.box(x, (ground + foot) / 2, z, 0.35, foot - ground, 0.35, 'plaster:#cfc9bb', 0, yaw)
    }
    // Cross beams and lights
    for (let x = 3.1; x < 34; x += 3.07) {
      const [bx, bz] = way.at(x, -3.17)
      k.at(bx, 0, bz, yaw, () => {
        k.box(0, foot - 0.09, 0, 0.28, 0.2, 5.4, 'plaster:#d3cdbf')
        k.cyl(1.53, foot - 0.04, 0, 0.15, 0.15, 0.08, '#e9e5d6', 12)
      })
    }
  })
  yield
}

function* borderPlants(k: Kit) {
  let n = 0
  for (const { wall, runs } of borders)
    for (const [l, r] of runs) {
      pave(k, [wall.at(l, 0.02), wall.at(l, 1.8), wall.at(r, 1.8), wall.at(r, 0.02)], -0.03, soil)
      yield
      const count = Math.round((r - l) / 1.05)
      for (let i = 0; i < count; i++) {
        const back = i % 2 === 0,
          [x, z] = wall.at(l + ((i + 0.5) * (r - l)) / count, back ? 0.72 : 1.18),
          h = back ? 0.85 + ((n * 7) % 5) * 0.11 : 0.5 + ((n * 3) % 4) * 0.06
        bush(k, x, z, h, back ? 1.8 : 1.25, looks[(n * 5 + (n >> 2)) % 4])
        n++
        yield
      }
    }
  // A flag path crosses the border to each recessed door.
  for (const [i, { doors }] of fronts.entries())
    for (const u of doors) {
      const { at } = borders[i].wall
      pave(k, [at(u - 0.7, -1.08), at(u - 0.7, 2.4), at(u + 0.7, 2.4), at(u + 0.7, -1.08)], -0.022, flags)
      yield
    }
}

/** Slim bronze of two leaf-shaped loops that rise through each other. */
function* sculpture(k: Kit) {
  const [x, z] = bronze,
    ground = terrainHeight(x, z),
    metal = 'metal:#59685a'
  absolute(k, () => {
    k.at(x, ground, z, 0.6, () => {
      k.box(0, 0.05, 0, 1.1, 0.34, 1.1, 'plaster:#d5d0c5')
      k.box(0, 0.25, 0, 0.42, 0.08, 0.42, metal)
      for (const [turn, height, wide, foot] of [
        [0, 1.62, 0.29, 0.28],
        [1.15, 1.25, 0.25, 0.28],
      ])
        k.at(0, 0, 0, turn, () => {
          const n = 22
          // Round the leaf once. It twists slightly as it climbs.
          const at = (i: number, out: number, side: number): P3 => {
            const a = (i / n) * 2 * Math.PI,
              v = (1 - Math.cos(a)) / 2,
              u = Math.sin(a) * wide * (1.15 - 0.45 * v) * out,
              twist = 0.7 * v
            const depth = side * (0.13 - 0.05 * v)
            return [
              u * Math.cos(twist) + depth * Math.sin(twist),
              foot + v * height * (out > 0.9 ? 1 : 0.94) + (out > 0.9 ? 0 : 0.05),
              depth * Math.cos(twist) - u * Math.sin(twist),
            ]
          }
          for (let i = 0; i < n; i++)
            for (const [p, q] of [
              [
                [1, -1],
                [1, 1],
              ],
              [
                [1, 1],
                [0.72, 1],
              ],
              [
                [0.72, 1],
                [0.72, -1],
              ],
              [
                [0.72, -1],
                [1, -1],
              ],
            ]) {
              const [a, b, c, d] = [
                at(i, p[0], p[1]),
                at(i, q[0], q[1]),
                at(i + 1, q[0], q[1]),
                at(i + 1, p[0], p[1]),
              ]
              k.tri(a, b, c, metal)
              k.tri(a, c, d, metal)
            }
        })
    })
  })
  yield
}

function* yards(k: Kit) {
  pave(
    k,
    [
      [-690.4, -1191.5],
      [-693.8, -1193.4],
      [-707.2, -1200.6],
      [-707.2, -1199.6],
      [-704.5, -1197.8],
      [-702.5, -1194.5],
      [-702.1, -1191.5],
      [-703.4, -1188.2],
      [-698, -1185.4],
      [-696.5, -1188.3],
      [-693.1, -1186.5],
    ],
    -0.014,
    tarmac
  )
  yield
  pave(
    k,
    [
      [-676.6, -1234.9],
      [-687.2, -1215.3],
      [-683.1, -1213],
      [-690.6, -1199.3],
      [-712, -1210.9],
      [-702.4, -1228.4],
      [-703.1, -1233.2],
      [-701, -1232.1],
      [-699.8, -1234.2],
      [-693.7, -1233.4],
      [-690.7, -1234.3],
      [-688.2, -1236],
      [-685.5, -1239.4],
    ],
    -0.014,
    tarmac
  )
  yield
  // Below the bridge to Paula Browne House
  pave(
    k,
    [
      [-690.6, -1199.3],
      [-693.8, -1193.4],
      [-715.1, -1204.8],
      [-712, -1210.9],
    ],
    -0.014,
    tarmac
  )
  yield
  gardenWall(k, retaining, 1.1, brick, weathered, 0.24)
  yield
  for (const [i, x] of bins.entries()) {
    const [bx, bz] = west.at(x, 0.9),
      tint = ['#3a4245', '#2f5a86', '#3a4245', '#4c7a45'][i]
    terrain(k, () =>
      k.at(bx, 0, bz, yawOf(west.at(0, 0), west.at(1, 0)), () => {
        for (const s of [-1, 1])
          for (const t of [-1, 1])
            k.cyl(s * 0.48, 0.08, t * 0.3, 0.08, 0.08, 0.05, '#1c1d1e', 10, 0, 0, Math.PI / 2)
        k.box(0, 0.68, 0, 1.18, 1, 0.78, 'matte:' + tint)
        k.box(0, 1.22, 0, 1.24, 0.1, 0.86, 'matte:' + tint)
        k.box(0, 0.98, 0.42, 1.1, 0.05, 0.06, 'matte:' + tint)
      })
    )
    yield
  }
}

function* tennisCourts(k: Kit) {
  const yaw = yawOf(tennis.at(0, 0), tennis.at(1, 0))
  const line = (x: number, z: number, X: number, Z: number) =>
    terrain(k, () => {
      const [a, b, c, d] = [
        [x, z],
        [X, z],
        [X, Z],
        [x, Z],
      ].map(([u, v]): P3 => {
        const [px, pz] = tennis.at(u, -v)
        return [px, -0.012, pz]
      })
      k.tri(a, b, c, white)
      k.tri(a, c, d, white)
    })
  const [mid, half] = [17.6, 11.885],
    e = 0.04
  for (const centre of [8.4, 22.7]) {
    for (const o of [-5.485, -4.115, 4.115, 5.485]) line(mid - half, centre + o - e, mid + half, centre + o + e)
    line(mid - 6.4, centre - e, mid + 6.4, centre + e)
    for (const x of [-half, half]) line(mid + x - e, centre - 5.485, mid + x + e, centre + 5.485)
    for (const x of [-6.4, 6.4]) line(mid + x - e, centre - 4.115, mid + x + e, centre + 4.115)
    yield
    // Net between its posts
    const [x, z] = tennis.at(mid, -centre)
    terrain(k, () =>
      k.at(x, 0, z, yaw + Math.PI / 2, () => {
        for (const s of [-1, 1]) k.cyl(s * 6.4, 0.5, 0, 0.045, 0.045, 1.2, green, 10)
        k.box(0, 0.98, 0, 12.8, 0.07, 0.02, '#e8e7e1')
        for (let y = 0.1; y < 0.95; y += 0.14) quad(k, -6.4, 6.4, y, y + 0.018, 0, '#33403a')
        for (let u = -6.3; u < 6.35; u += 0.21) quad(k, u - 0.007, u + 0.007, 0.05, 0.95, 0, '#33403a')
      })
    )
    yield
  }
  for (const run of mesh)
    yield* alongParts(k, run, 3, (size, _, last) => {
      for (const x of last ? [-size / 2, size / 2] : [-size / 2]) k.cyl(x, 1.38, 0, 0.032, 0.032, 2.9, green, 8)
      for (const y of [0.06, 0.62, 1.2, 1.78, 2.3, 2.76])
        quad(k, -size / 2, size / 2, y - 0.012, y + 0.012, 0, green)
      const n = Math.round(size / 0.25)
      for (let i = 1; i < n; i++) {
        const x = -size / 2 + (i * size) / n
        quad(k, x - 0.006, x + 0.006, 0.05, 2.77, 0, green)
      }
    })
  // Gate, open against the fence
  const [gx, gz] = tennis.at(17.6, 0)
  terrain(k, () =>
    k.at(gx, 0, gz, yaw + 2.9, () => {
      for (const x of [0.02, 1.38]) k.box(x, 1.05, 0.04, 0.05, 2, 0.05, green)
      for (const y of [0.1, 1.05, 2]) k.box(0.7, y, 0.04, 1.4, 0.05, 0.04, green)
      for (let x = 0.2; x < 1.3; x += 0.2) quad(k, x - 0.006, x + 0.006, 0.1, 2, 0.04, green)
    })
  )
  yield
}

function* grounds(k: Kit) {
  // Paved terrace before the south end of Pearl House
  pave(
    k,
    [
      [-733.4, -1120.2],
      [-736.6, -1114.2],
      [-719.8, -1104.9],
      [-716.7, -1110.8],
    ],
    -0.02,
    flags
  )
  yield
  pave(
    k,
    [
      [-712.95, -1152.55],
      [-711.9, -1152],
      [-711.6, -1152.6],
      [-712.65, -1153.15],
    ],
    -0.014,
    'pavement:#d3cdbf'
  )
  yield
  gardenWall(k, garden, 1.8, brick, weathered, 0.24)
  yield
  gardenWall(k, low, 0.5, brick, weathered, 0.3)
  yield
  // Hoops for cycles on the west wall of Pearl House
  along(
    k,
    [
      [-725.55, -1123.4],
      [-712.1, -1148.4],
    ],
    2.6,
    (_, i) => {
      if (i > 5) return
      k.rod(-0.35, 0.62, 0.02, -0.35, 0.62, 0.3, 0.02, 'metal:#a9aeae', 6)
      k.rod(0.35, 0.62, 0.02, 0.35, 0.62, 0.3, 0.02, 'metal:#a9aeae', 6)
      k.rod(-0.35, 0.62, 0.3, 0.35, 0.62, 0.3, 0.02, 'metal:#a9aeae', 6)
    }
  )
  yield
  for (const [i, [x, z, h, w]] of [
    [-699.4, -1184.2, 1.2, 1.5],
    [-703.9, -1186.4, 1.5, 1.7],
    [-705.6, -1190.1, 1.3, 1.5],
    [-706.3, -1194.4, 1.5, 1.6],
    [-728.4, -1174.4, 1.4, 1.6],
    [-734.6, -1176.9, 1.6, 1.8],
    [-695.8, -1116, 1, 1.3],
    [-701.8, -1119.4, 1.1, 1.4],
    [-706.9, -1122.2, 1, 1.3],
  ].entries()) {
    bush(k, x, z, h, w, looks[i % 4])
    yield
  }
}

const place: Place = {
  *paint(k) {
    yield* coveredWay(k)
    yield* borderPlants(k)
    yield* sculpture(k)
    yield* yards(k)
    yield* tennisCourts(k)
    yield* grounds(k)
  },
  ribbon(k, f, i, s) {
    // The lodge drive is one surface with the upper yard, up to the kerb of
    // Huntingdon Road. The other ways are outlines of the yards.
    if (f.id === 'w4195888') strip(k, s, -1.8, 1.8, tarmac, -0.012, i ? 0 : 3.97 / s.d)
  },
}
export default place
