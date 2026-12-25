import type { Feature, Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { foundationLevel, wallProfile } from '../../foundations'
import { absolute, rigid, terrain, type Kit } from '../../kit'
import { brick, dark, edge, quad, rail, steel, stone } from '../mathsCentreParts'
import type { Place } from '../placePainters'
import { along, gardenWall, hedge, pave, sheet, shrub, walls } from '../placeParts'
import { belt, benches, lawnWalls, palisade, pitRail, sculpture, stairs } from './plans/mathsCentre'

// Courts and grounds of the Centre for Mathematical Sciences. York stone, cobbles,
// lawn walls, bollard lights and benches: CMS_Central_Core_01.jpg and
// Betty_Gordon_Moore_Lib_Cambridge.jpg on Wikimedia Commons. Belt of shrubs, gravel
// bays and the walled well by the northern lane: aerial view and road view on
// cullinanstudio.com/project-cms, about 2003 to 2010. Sculpture: Wikimedia Commons,
// Isaac_Newton_Institute_building.jpg, 13 March 2008.
// The survey ground is smoother than the real one. The lawns fall by about a metre to
// the common room, where they are level in fact, and the sunk gardens are shallower.
// Estimated: planting, the size of the gravel bays, and the three service buildings.
const york = 'flags:#e6dcc6',
  cobble = 'cobble:#d9cbb4',
  gravel = 'aggregate:#cdbb96'
const plaza = region.roads.find((f) => f.id === 'w135774064')!.points.slice(0, -1)

/** Solid brick steps, each from the ground to its tread, with a rail on the outside. */
function stair(k: Kit, { line, edge: to }: (typeof stairs)[number]) {
  const lengths = line.slice(1).map((b, i) => Math.hypot(b[0] - line[i][0], b[1] - line[i][1])),
    total = lengths.reduce((a, b) => a + b),
    low = k.ground(...line[0]),
    high = 9.33,
    n = 22
  const on = (t: number): [Vec2, number] => {
    let left = t * total,
      i = 0
    while (i < lengths.length - 1 && left > lengths[i]) left -= lengths[i++]
    const [a, b] = [line[i], line[i + 1]],
      f = left / lengths[i]
    return [[a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], Math.atan2(b[0] - a[0], b[1] - a[1])]
  }
  absolute(k, () => {
    for (let i = 0; i < n; i++) {
      const [[x, z], turn] = on((i + 0.5) / n),
        y = low + ((high - low) * (i + 1)) / n,
        foot = k.ground(x, z) - 0.3
      k.at(x, 0, z, turn, () => {
        k.box(0, (foot + y - 0.06) / 2, 0, 1.3, y - 0.06 - foot, total / n + 0.12, brick)
        k.box(0, y - 0.03, 0, 1.36, 0.06, total / n + 0.14, stone)
        if (i % 3 === 1) for (const s of [-0.62, 0.62]) k.box(s, y + 0.5, 0, 0.045, 1, 0.045, steel)
      })
    }
    // Landing over the walk, level with the terrace
    const [x, z] = line[line.length - 1],
      far = Math.hypot(to[0] - x, to[1] - z)
    k.at((x + to[0]) / 2, 0, (z + to[1]) / 2, Math.atan2(to[0] - x, to[1] - z), () => {
      k.box(0, high - 0.13, 0, 1.4, 0.26, far + 1.3, stone)
      // One side stays open where the steps arrive
      const [p, q] = line.slice(-2),
        from = (q[0] - p[0]) * (to[1] - z) - (q[1] - p[1]) * (to[0] - x) > 0 ? -1 : 1,
        [start, end] = [-far / 2 - 0.6, far / 2 + 0.5]
      for (const s of [-1, 1]) {
        const low = s === from ? -far / 2 + 0.75 : start
        k.box(s * 0.66, high + 1, (low + end) / 2, 0.05, 0.06, end - low, steel)
        for (const v of [low, end]) k.box(s * 0.66, high + 0.5, v, 0.045, 1, 0.045, steel)
      }
      k.box(0, high + 1, start, 1.36, 0.06, 0.05, steel)
    })
    for (let i = 1; i < 12; i++)
      for (const s of [-0.62, 0.62]) {
        const p = (j: number): [number, number, number] => {
          const [[x, z], turn] = on(j / 12)
          return [x + s * Math.cos(turn), low + (high - low) * (j / 12 + 0.02) + 1.05, z - s * Math.sin(turn)]
        }
        k.rod(...p(i - 0.98), ...p(i), 0.026, steel, 5)
      }
  })
}

/** Garden bench in five short lengths round a circle. */
function bench(k: Kit, x: number, z: number, turn: number) {
  rigid(k, k.ground(x, z), () =>
    k.at(x, 0, z, turn, () => {
      for (let i = 0; i < 5; i++)
        k.at(0, 0, 0, (i - 2) * 0.86 + Math.PI, () => {
          k.box(0, 0.41, 1.45, 1.12, 0.09, 0.42, 'matte:#b98a55')
          for (const s of [-0.42, 0.42]) k.box(s, 0.16, 1.45, 0.14, 0.42, 0.34, 'matte:#a37747')
        })
    })
  )
}

/** Waist-high light on a steel post. */
function bollard(k: Kit, [x, z]: Vec2) {
  terrain(k, () =>
    k.at(x, 0, z, 0, () => {
      k.cyl(0, 0.36, 0, 0.085, 0.085, 0.8, edge, 10)
      k.cyl(0, 0.84, 0, 0.08, 0.08, 0.16, '#efe9d6', 10)
      k.cyl(0, 0.95, 0, 0.09, 0.09, 0.06, edge, 10)
    })
  )
}

/** Brick walls round an open pit, seen from the air and in the survey. Its use and the steel gate are estimates. */
function well(k: Kit, site: Feature) {
  const high = 2.1
  walls(k, site, high, ({ w }, base) => {
    k.box(0, (high + base) / 2, -0.15, w + 0.02, high - base, 0.3, brick)
    k.box(0, high + 0.04, -0.15, w + 0.1, 0.09, 0.4, stone)
    if (w > 9 && w < 10) {
      k.box(0, 1.1, 0.03, 3.2, 2, 0.08, steel)
      for (let i = 0; i < 9; i++) k.box(0, 0.25 + i * 0.21, 0.08, 3, 0.05, 0.05, edge)
    }
  })
  const ring = site.points
  // Louvred cover a little below the coping
  for (const part of [
    [0, 1, 2, 7],
    [7, 2, 3, 4],
    [7, 4, 5, 6],
  ])
    sheet(
      k,
      part.map((i): [number, number, number] => [ring[i][0], high - 0.35, ring[i][1]]),
      'metal:#777c7e'
    )
}

/** Small brick enclosure with a steel shutter beside the library. */
function kiosk(k: Kit, site: Feature) {
  const high = 2.5
  walls(k, site, high, ({ w }, base, i) => {
    quad(k, -w / 2, w / 2, base, high, 0, brick)
    k.box(0, high, -0.05, w + 0.2, 0.16, 0.3, edge)
    if (i !== 3) return
    k.box(0, 1.15, 0.03, w - 0.7, 2.2, 0.06, steel)
    for (let j = 0; j < 8; j++) k.box(0, 0.25 + j * 0.26, 0.07, w - 0.8, 0.04, 0.03, edge)
  })
  sheet(
    k,
    site.points.map(([x, z]): [number, number, number] => [x, high + 0.06, z]),
    'matte:#7f8486'
  )
}

/** Long low building beside the cycle way. Nothing but its outline is known, so all of it is an estimate. */
function store(k: Kit, site: Feature) {
  const level = foundationLevel(site),
    [a, b, c, d] = site.points,
    low = 2.5,
    high = 3
  const top = (p: Vec2, h: number): [number, number, number] => [p[0], h, p[1]]
  walls(k, site, low, ({ a: p, b: q, w }, _, i) => {
    const base = wallProfile(p, q, level, -0.12).base,
      [l, r] = [i === 0 || i === 3 ? (i ? high : low) : i === 1 ? low : high, i === 1 || i === 2 ? high : low]
    sheet(
      k,
      [
        [-w / 2, base, 0],
        [w / 2, base, 0],
        [w / 2, r, 0],
        [-w / 2, l, 0],
      ],
      'stock:#f0d2a8'
    )
    if (i % 2) return
    // Doors to the car park, lights to the cycle way
    for (let j = 0; j < 4; j++) {
      const x = (j - 1.5) * 3.1
      if (i) {
        k.box(x, 1.05, 0.03, 1.7, 2.1, 0.07, 'matte:#59605f')
        k.box(x, 1.05, 0.075, 0.04, 2, 0.02, edge)
      } else k.box(x, 1.95, 0.02, 1.6, 0.55, 0.05, dark)
    }
  })
  sheet(k, [top(a, low + 0.08), top(b, low + 0.08), top(c, high + 0.08), top(d, high + 0.08)], 'matte:#777b7c')
  for (const [p, q, h] of [
    [a, b, low],
    [c, d, high],
  ] as [Vec2, Vec2, number][])
    k.rod(p[0], h + 0.02, p[1], q[0], h + 0.02, q[1], 0.09, edge, 5)
}

const greens = ['#5d7f45', '#6b8450', '#4f7040', '#7c8a4a']

const place: Place = {
  homes: { w135773999: well, w135774098: kiosk, w157567650: store },
  *paint(k) {
    // Terrace before the common room: York stone, with cobbles at both ends
    const wide: Vec2[] = [
      [-1036.9, -688.4],
      [-1042.9, -667.2],
      [-1052, -670.4],
      [-1048.6, -673.9],
      [-1046.2, -678.1],
      [-1045.6, -682.2],
      [-1045.7, -687.4],
    ]
    pave(k, wide, -0.032, york)
    yield
    pave(
      k,
      [
        [-1036.9, -688.4],
        [-1045.7, -687.4],
        [-1046, -690],
        [-1048.4, -694.4],
        [-1035.7, -692.4],
      ],
      -0.032,
      cobble
    )
    pave(
      k,
      [
        [-1042.9, -667.2],
        [-1044.4, -661.8],
        [-1056.8, -667],
        [-1053.2, -669.4],
        [-1052, -670.4],
      ],
      -0.032,
      cobble
    )
    yield
    // Bands of cobble in the paving at the doors
    for (let i = 0; i < 5; i++) {
      const x = -1044.6 + i * 0.95
      pave(
        k,
        [
          [x, -684],
          [x + 0.32, -684],
          [x - 1.3 + 0.32, -677.6],
          [x - 1.3, -677.6],
        ],
        -0.02,
        cobble
      )
    }
    yield
    // Entrance court between gatehouse, library and lawns
    pave(k, plaza, -0.034, york)
    yield
    // Paved ring in front of the library
    pave(
      k,
      [
        [-999.7, -683.3],
        [-998.2, -690],
        [-992.2, -689],
        [-989.7, -683],
        [-985.5, -678.1],
        [-979, -675],
      ],
      -0.034,
      york
    )
    // Bays between the Newton Institute and its lane
    pave(
      k,
      [
        [-972.4, -625],
        [-978, -626.8],
        [-976, -633.4],
        [-970.8, -635.6],
      ],
      -0.034,
      'asphalt:#c6c1b7'
    )
    yield
    // Gravel bays along the northern lane, with hedges between them
    const lane = (x: number, z: number): Vec2 => [x, z + (x + 1050) * 0.13]
    for (const [l, r] of [
      [-1055.5, -1049],
      [-1043.5, -1029.5],
      [-1026.5, -1015],
      [-1008, -997],
    ]) {
      pave(k, [lane(l, -730.8), lane(r, -730.8), lane(r, -742.4), lane(l, -742.4)], -0.036, gravel)
      hedge(k, [lane(r + 0.9, -732.4), lane(r + 0.9, -741.8)], 1.1, 0.8, '#5b7a41')
      yield
    }
    for (const line of lawnWalls) {
      gardenWall(k, line, 0.42, brick, stone, 0.34)
      yield
    }
    terrain(k, () => rail(k, pitRail, () => 0))
    yield
    along(k, palisade, 2.6, (size, _, last) => {
      for (const x of last ? [-size / 2, size / 2] : [-size / 2]) k.box(x, 1, 0, 0.09, 2.2, 0.09, edge)
      for (const y of [0.3, 1.75]) k.box(0, y, 0, size, 0.05, 0.04, edge)
      const n = Math.round(size / 0.17)
      for (let i = 1; i < n; i++) k.box((i / n - 0.5) * size, 1.02, 0.03, 0.06, 1.95, 0.015, edge)
    })
    yield
    for (const spot of [
      [-1012, -666.4],
      [-1021.5, -669.4],
      [-1031, -672.4],
      [-1009.4, -670],
      [-1019, -673],
      [-1028.6, -676],
      [-1036, -670.8],
      [-1033.8, -686.6],
      [-993.6, -662.6],
      [-990, -671.6],
      [-985.6, -660],
    ] as Vec2[])
      bollard(k, spot)
    yield
    for (const [x, z, turn] of benches) bench(k, x, z, turn)
    yield
    for (const each of stairs) {
      stair(k, each)
      yield
    }
    // Robinson's Intuition: three triangles of polished steel, each leaning on the next
    const [sx, sz] = sculpture
    rigid(k, k.ground(sx, sz), () =>
      k.at(sx, 0, sz, 0.35, () => {
        k.box(0, 0.2, 0, 1.7, 0.6, 1.1, brick)
        k.box(0, 0.53, 0, 1.8, 0.07, 1.2, stone)
        const big = [
          [-0.8, 0.6],
          [0.8, 0.6],
          [0, 1.98],
        ]
        const mirror = 'metal:#d7dadb'
        for (const [size, turn, z] of [
          [1, 0, 0.12],
          [0.62, 0.35, 0],
          [0.62, -0.35, -0.12],
        ])
          k.at(0, 0, z, turn, () =>
            big.forEach(([x, y], i) => {
              const [X, Y] = big[(i + 1) % 3],
                f = (v: number) => 1.06 + (v - 1.06) * size
              k.rod(x * size, f(y), 0, X * size, f(Y), 0, 0.07, mirror, 4)
            })
          )
      })
    )
    yield
    // Loose shrubs along Clarkson Road
    for (const [j, b] of belt.slice(1).entries()) {
      const a = belt[j],
        d = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = Math.round(d / 2.3),
        [u, v] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) * (d / n),
          side = i % 2 ? 0.75 : -0.75
        shrub(
          k,
          a[0] + u * t - v * side,
          a[1] + v * t + u * side,
          1.7 + 0.5 * Math.sin(i * 2.3 + j),
          greens[(i * 3 + j) % 4]
        )
        if (i % 3 === 2) yield
      }
    }
    // Beds at the foot of the pavilions and the institute
    for (const [x, z, size, tint] of [
      [-1009.6, -683.2, 0.9, 1],
      [-1012.6, -684.1, 0.8, 0],
      [-1022.4, -650.6, 0.9, 3],
      [-1013.6, -621.2, 1.4, 0],
      [-982.4, -651.4, 1.2, 1],
    ])
      shrub(k, x, z, size, greens[tint])
    yield
    // Border before the institute, beyond the walk along its wall
    for (let i = 0; i < 10; i++) {
      const s = 13.4 + i * 1.5,
        out = 3.6 + (i % 2) * 0.7
      shrub(
        k,
        -1014.2 + s * 0.9406 - out * 0.3392,
        -616.9 + s * 0.3392 + out * 0.9406,
        0.95 + 0.25 * Math.sin(i * 1.9),
        ['#5d7f45', '#8a8455', '#6b8450', '#77704f'][(i * 3) % 4]
      )
      if (i % 3 === 2) yield
    }
    yield
  },
}
export default place
