import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { deck, face, grow, onSide } from './judgeParts'
import { coat } from './homeFinish'
import { walls, type P3 } from './placeParts'

// Sports buildings round Fenner's: the sports centre, the pools and the cricket school. Heights and roof curves are from the Environment Agency 1 m survey flown on
// 11 December 2019. Finishes come from the photographs named in the block files.

const brown = coat('brick:#806656').tint,
  concrete = 'matte:#7a6557',
  fin = 'matte:#c3c2bd',
  dark = 'matte:#24282c',
  white = 'enamel:#eceae4',
  glass = 'glass:#4a5f6c',
  pale = 'glass:#a9bcc4',
  steel = 'metal:#8f979b',
  oak = 'matte:#9a6a43'

/** Sheet of glass with bars: columns and rows of equal panes, `z` in front of the wall. */
function screen(
  k: Kit,
  [x, X]: Vec2,
  [y, Y]: Vec2,
  z: number,
  [columns, rows]: Vec2,
  tint = glass,
  bar = 'enamel:#d9dcda',
  thick = 0.07
) {
  const w = X - x,
    h = Y - y
  k.box(x + w / 2, y + h / 2, z / 2, w, h, z, tint)
  for (let i = 0; i <= columns; i++) k.box(x + (i / columns) * w, y + h / 2, z + 0.03, thick, h, 0.07, bar)
  for (let j = 0; j <= rows; j++) k.box(x + w / 2, y + (j / rows) * h, z + 0.035, w, thick, 0.07, bar)
}

/** Parking decks: a ribbed band at each floor, upright fins above it and darkness behind. */
function decks(k: Kit, x: number, X: number, top: number, step: number, from = 2.9) {
  const w = X - x,
    mid = (x + X) / 2
  k.box(mid, (from + 0.2) / 2, 0.03, w, from - 0.2, 0.06, dark)
  const floors = Math.round((top - from) / 2.6),
    high = (top - from) / floors
  for (let i = 0; i < floors; i++) {
    const y = from + i * high
    k.box(mid, y + 0.42, 0.2, w, 0.84, 0.4, concrete)
    k.box(mid, y + 0.84 + (high - 0.84) / 2, 0.05, w, high - 0.84, 0.1, dark)
    const n = Math.round(w / step)
    for (let j = 0; j < n; j++)
      k.box(x + ((j + 0.5) / n) * w, y + 0.84 + (high - 0.84) / 2, 0.24, 0.17, high - 0.84, 0.3, fin)
  }
}

/** Canopy of steel sheet on two curved timber beams, carried by raking white struts. */
function canopy(k: Kit, x: number, X: number) {
  const n = 6,
    out = 3.3
  const at = (t: number): Vec2 => [t * out, 4.7 + 1.5 * t * t]
  for (let i = 0; i < n; i++) {
    const [[z, y], [Z, Y]] = [at(i / n), at((i + 1) / n)]
    face(
      k,
      [
        [x, y, z],
        [x, Y, Z],
        [X, Y, Z],
        [X, y, z],
      ].reverse() as P3[],
      'metal:#6f7476'
    )
    face(
      k,
      [
        [x, y + 0.12, z],
        [x, Y + 0.12, Z],
        [X, Y + 0.12, Z],
        [X, y + 0.12, z],
      ] as P3[],
      steel
    )
    for (const u of [x + 1, X - 1.4]) k.rod(u, y - 0.2, z, u, Y - 0.2, Z, 0.13, oak, 4)
  }
  k.box((x + X) / 2, 6.24, out, X - x + 0.1, 0.18, 0.08, steel)
  for (const u of [x + 1, X - 1.4])
    for (const [z, reach] of [
      [1.6, 0.25],
      [2.1, 0.92],
    ]) {
      const [Z, Y] = at(reach)
      k.rod(u, 0, z, u, Y - 0.2, Z, 0.1, white, 6)
    }
}

/** The sports centre over its car park: brown brick boxes with decks, a hall front and an entrance wing. */
export function kelseyKerridge(k: Kit, { points: p }: Feature) {
  if (p.length !== 9) return false
  const flat = 'matte:#6b6d6e'
  // Local -z runs in from the wall beside the pools.
  onSide(k, p[0], p[1], () => {
    for (const [u, U, v, V, h] of [
      [0, 31, 0, 57.1, 13.2],
      [31, 58, 0, 36, 18.3],
      [30, 57.6, 36, 60.2, 16.9],
      [25, 31, 34, 43, 18.5],
      [57.3, 69.9, 52.6, 60.9, 13],
    ]) {
      k.box((u + U) / 2, h / 2 - 0.3, -(v + V) / 2, U - u, h + 0.6, V - v, brown)
      k.box((u + U) / 2, h + 0.05, -(v + V) / 2, U - u + 0.1, 0.1, V - v + 0.1, flat)
    }
  })
  // Brick wing with the lettering, then the glazed hall over the open parking.
  onSide(k, p[5], p[6], (w) => {
    k.box(6.2, 2.1, 0.05, 6.4, 4.2, 0.1, 'glass:#5d747c')
    for (const x of [3, 5.1, 7.2, 9.4]) k.box(x, 2.1, 0.08, 0.1, 4.2, 0.12, white)
    for (const x of [1.1, 11]) k.box(x, 2.3, 0.35, 0.7, 4.6, 0.7, 'stone:#c9bfa5')
    k.box(6.2, 1.1, 0.12, 2, 2.2, 0.05, 'glass:#2f3d44')
    canopy(k, 1.5, 10.8)
    ;['KELSEY KERRIDGE', 'SPORTS CENTRE', 'AND CAMBRIDGE', 'PARKSIDE POOLS'].forEach((text, i) =>
      k.sign(5.2, 11.2 - i * 0.95, 0.03, 7.6, 0.8, text, 'transparent', '#f1efe8', 0, {
        font: 'Georgia, serif',
        weight: 700,
        height: 0.78,
        border: false,
      })
    )
    const from = 13.2,
      mid = (from + w) / 2,
      wide = w - from
    // Parking below, with purple posts behind a low railing.
    k.box(mid, 1.5, 0.04, wide, 3, 0.08, dark)
    for (let i = 0; i < 6; i++)
      k.box(from + 1 + (i * (wide - 2)) / 5, 1.6, 0.25, 0.4, 3.2, 0.4, 'matte:#6f5f93')
    k.box(mid, 1.05, 0.62, wide, 0.06, 0.05, fin)
    for (let i = 0; i < 40; i++) k.box(from + ((i + 0.5) / 40) * wide, 0.55, 0.62, 0.05, 1.05, 0.04, fin)
    k.box(mid, 3.45, 0.4, wide, 0.9, 0.8, concrete)
    k.box(mid, 5.2, 0.1, wide, 2.6, 0.2, dark)
    const n = Math.round(wide / 0.6)
    for (let i = 0; i < n; i++) k.box(from + ((i + 0.5) / n) * wide, 5.2, 0.42, 0.16, 2.6, 0.36, fin)
    k.box(mid, 6.9, 0.4, wide, 0.8, 0.8, concrete)
    // Hall: brick, four rows of pale glass and the glazed gallery under its metal roof.
    k.box(mid, 11, 0.35, wide, 7.4, 0.7, brown)
    k.at(0, 0, 0.7, 0, () => {
      screen(k, [from + 4.2, w - 0.6], [7.9, 14.1], 0.06, [18, 4], pale, 'matte:#3a4247')
      k.box(from + 2, 11, 0.03, 2.3, 2.6, 0.06, 'matte:#e9e8e3')
    })
    k.box(mid, 14.95, 0.45, wide, 0.7, 0.9, concrete)
    screen(k, [from + 0.4, w - 0.2], [15.3, 17], 0.12, [14, 1], pale, 'matte:#d8dcdb')
    const [x, X] = [from - 0.3, w + 0.3]
    face(
      k,
      [
        [x, 17.1, -4],
        [x, 17.75, 1.3],
        [X, 17.75, 1.3],
        [X, 17.1, -4],
      ] as P3[],
      'metal:#4a5054'
    )
    face(
      k,
      [
        [x, 17, -4],
        [x, 17.6, 1.3],
        [X, 17.6, 1.3],
        [X, 17, -4],
      ].reverse() as P3[],
      'metal:#5b6165'
    )
    k.box((x + X) / 2, 17.68, 1.3, X - x, 0.2, 0.06, 'metal:#4a5054')
    for (let i = 0; i <= 7; i++) {
      const u = from + 0.5 + (i * (wide - 1)) / 7
      k.rod(u, 15.4, 0.15, u, 17.5, 1.05, 0.05, white, 4)
    }
  })
  onSide(k, p[7], p[8], (w) => decks(k, 0, w, 13.2, 0.78))
  onSide(k, p[8], p[0], (w) => decks(k, 0, w, 13.2, 1.15))
  onSide(k, p[0], p[1], () => decks(k, 0, 30.6, 13.2, 1.15))
  return true
}

/** Height of the pool roof across the hall, from its north-west side. */
const wave: Vec2[] = [
  [1.3, 7.7],
  [8, 8],
  [11, 8.35],
  [14, 9.2],
  [17, 10.4],
  [20, 11.7],
  [23, 12.55],
  [26, 13],
  [30, 13.05],
  [34, 12.3],
  [38.2, 10.9],
  [39.2, 10.5],
]
const roofAt = (v: number) => {
  const i = Math.max(
    1,
    wave.findIndex(([u]) => u >= v)
  )
  const [[a, y], [b, Y]] = [wave[i - 1], wave[i]]
  return y + ((Y - y) * (v - a)) / (b - a)
}

/** Parkside Pools: a long hall under a wave of metal, glass to the road and yellow brick behind. */
export function parksidePools(k: Kit, site: Feature) {
  const p = site.points
  if (p.length !== 14) return false
  const [a, b] = [p[8], p[9]]
  const yellow = coat('gault:#c4b084').tint,
    sheetMetal = 'metal:#b9c0c2',
    long = 82
  const slab = (u: number, U: number, v: number, V: number, h: number, wall: string, roof: string) => {
    k.box((u + U) / 2, h / 2 - 0.55, -(v + V) / 2, U - u, h + 1.1, V - v, wall)
    k.box((u + U) / 2, h + 0.06, -(v + V) / 2, U - u + 0.1, 0.12, V - v + 0.1, roof)
  }
  onSide(k, a, b, () => {
    // Glass towards Parker's Piece, 2.4 m behind the edge of the roof's canopy.
    const front = 2.4
    k.at(0, 0, -front, 0, () => {
      k.box(long / 2, -0.25, 0.1, long, 1.7, 0.2, 'stone:#a9a294')
      screen(k, [0, 67.5], [0.6, 7.7], 0.1, [45, 5], glass, white, 0.06)
      k.box(0.2, 3.7, 0.1, 0.5, 8, 0.4, yellow)
    })
    for (let i = 0; i <= 11; i++) {
      const u = 1 + i * 6
      k.rod(u, -0.9, -0.5, u + 0.7, 5.6, -0.45, 0.09, white, 6)
      k.rod(u, -0.9, -0.5, u - 0.7, 7.6, -1.9, 0.09, white, 6)
      k.rod(u, 5.2, -2.3, u, 6, -0.2, 0.09, oak, 4)
    }
    // Open louvres along the front.
    for (let i = 0; i < 6; i++) k.box(33.8, 5.75 + i * 0.045, -0.25 - i * 0.38, 67, 0.04, 0.2, white)
    // Roof in bands across the hall, with the raised part over the diving pool.
    for (let i = 1; i < wave.length; i++) {
      const [[v, y], [V, Y]] = [wave[i - 1], wave[i]]
      face(
        k,
        [
          [-0.9, Y, -V],
          [-0.9, y, -v],
          [long, y, -v],
          [long, Y, -V],
        ] as P3[],
        sheetMetal
      )
      if (i < 3 || i > wave.length - 2)
        face(
          k,
          [
            [-0.9, y - 0.3, -v],
            [-0.9, Y - 0.3, -V],
            [long, Y - 0.3, -V],
            [long, y - 0.3, -v],
          ] as P3[],
          white
        )
      // White edge of the wave over both ends.
      face(
        k,
        [
          [-0.9, Y - 0.45, -V],
          [-0.9, y - 0.45, -v],
          [-0.9, y, -v],
          [-0.9, Y, -V],
        ] as P3[],
        white
      )
      face(
        k,
        [
          [long, y - 0.45, -v],
          [long, Y - 0.45, -V],
          [long, Y, -V],
          [long, y, -v],
        ] as P3[],
        white
      )
      if (v < front || V > 38.3) continue
      face(
        k,
        [
          [long, -1.1, -v],
          [long, -1.1, -V],
          [long, Y, -V],
          [long, y, -v],
        ] as P3[],
        yellow
      )
    }
    k.box(long / 2 - 0.45, 7.52, -1.3, long + 0.9, 0.42, 0.1, white)
    const raised = (v: number) => roofAt(v) + 1.8
    const ribs = [15, 18, 21, 24, 27, 30, 33, 36.5]
    for (let i = 1; i < ribs.length; i++) {
      const [v, V] = [ribs[i - 1], ribs[i]],
        [y, Y] = [raised(v), raised(V)]
      face(
        k,
        [
          [26, Y, -V],
          [26, y, -v],
          [34, y, -v],
          [34, Y, -V],
        ] as P3[],
        sheetMetal
      )
      face(
        k,
        [
          [26, Y - 1.9, -V],
          [26, y - 1.9, -v],
          [26, y, -v],
          [26, Y, -V],
        ] as P3[],
        'glass:#6d818b'
      )
      face(
        k,
        [
          [34, y - 1.9, -v],
          [34, Y - 1.9, -V],
          [34, Y, -V],
          [34, y, -v],
        ] as P3[],
        'glass:#6d818b'
      )
    }
    k.box(30, raised(15) - 0.95, -15.02, 8, 1.9, 0.05, white)
    k.box(30, raised(36.5) - 0.95, -36.48, 8, 1.9, 0.05, white)
    // Link, then the older brick parts of the sports centre which the map counts with the pools.
    slab(long, 87, 5, 29, 6.9, yellow, 'matte:#74777a')
    slab(87, 100, 5, 38.4, 13.9, brown, 'matte:#6b6d6e')
    slab(87.2, 99.9, -4.5, 5, 19.4, brown, 'matte:#6b6d6e')
    slab(87.3, 100, -13.7, -4.5, 12.7, brown, 'matte:#6b6d6e')
  })
  // Low entrance between the two, on the line of the map.
  const low: Vec2[] = [p[9], p[10], p[11], p[12]]
  const along = (u: number, v: number): Vec2 => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
      [x, z] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
    return [a[0] + u * x + v * z, a[1] + u * z - v * x]
  }
  const lobby = [...low, along(87.3, 5), along(67.8, 5)]
  deck(k, grow(lobby, 0.35), 4.35, 'matte:#74777a')
  walls(
    k,
    site,
    4.3,
    ({ w }, base, i) => {
      if (i > 2) return
      k.box(0, (4.3 + base) / 2, -0.1, w, 4.3 - base, 0.2, yellow)
      k.box(0, 4.18, 0.2, w + 0.5, 0.35, 0.4, white)
      if (i > 0) k.at(-w / 2, 0, 0, 0, () => screen(k, [0.6, w - 0.6], [0.2, 3.3], 0.06, [5, 2], glass, white))
      if (i === 1) k.box(0, 1.15, 0.14, 2, 2.3, 0.06, 'glass:#2f3d44')
    },
    lobby
  )
  // North-east end: glass under the wave, with a panel of yellow brick at its far side.
  onSide(k, p[7], p[8], (w) => {
    for (let i = 1; i < wave.length; i++) {
      const [[v, y], [V, Y]] = [wave[i - 1], wave[i]].map(([u, h]): Vec2 => [Math.min(w, Math.max(2.4, u)), h])
      if (V - v < 0.1) continue
      const brick = v >= 26
      face(
        k,
        [
          [w - V, -1.1, 0],
          [w - v, -1.1, 0],
          [w - v, y - 0.4, 0],
          [w - V, Y - 0.4, 0],
        ] as P3[],
        brick ? yellow : glass
      )
      if (!brick) k.box(w - v, y / 2, 0.04, 0.12, y - 0.6, 0.1, white)
    }
    for (const y of [2.5, 5, 7.4]) k.box(w - 14.2, y, 0.04, 23.6, 0.1, 0.08, white)
    k.box(w - 14.2, -0.25, 0.05, 23.6, 1.7, 0.1, 'stone:#a9a294')
  })
  // Rear: yellow brick, tall strips of glass blocks and the brackets of the roof.
  for (const i of [1, 2, 3, 4, 5, 6])
    onSide(k, p[i], p[i + 1], (w) => {
      const h = i < 3 ? 6.9 : 10.7
      k.box(w / 2, h / 2 - 0.55, -0.1, w, h + 1.1, 0.2, i < 2 ? brown : yellow)
      if (i < 4) return
      k.box(w / 2, 10.45, 0.6, w, 0.3, 1.5, white)
      const n = Math.max(1, Math.round(w / 6))
      for (let j = 0; j < n; j++) {
        const x = ((j + 0.5) / n) * w
        k.box(x, 5.2, 0.03, 1.1, 7.6, 0.06, 'glass:#9db0b2')
        k.box(x, 5.2, 0.05, 1.3, 0.12, 0.08, white)
        k.rod(x + 2, 8.6, 0.05, x + 2, 10.3, 1.1, 0.08, oak, 4)
      }
      if (i === 5) k.box(w * 0.28, 1.1, 0.05, 1.8, 2.2, 0.08, 'metal:#8b9094')
    })
  return true
}

/** Fenner's Cricket School: a barrel of metal on boarded walls with a translucent band. */
export function cricketSchool(k: Kit, site: Feature) {
  const p = site.points
  if (p.length !== 6) return false
  const wide = 15.1,
    spring = 5.2,
    rise = 3.5,
    n = 14
  const boards = 'matte:#93734f',
    haze = 'enamel:#d5dcdb',
    frame = 'metal:#56687c'
  const arch = Array.from({ length: n + 1 }, (_, i): Vec2 => {
    const t = Math.PI * (1 - i / n)
    return [(wide / 2) * (1 + Math.cos(t)), spring + rise * Math.sin(t)]
  })
  // Local -z runs across the hall from the side at the road of the map's first edge.
  onSide(k, p[0], p[1], (w) => {
    for (const [z, turn] of [
      [0, 1],
      [-wide, -1],
    ]) {
      k.box(w / 2, 1.4, z - turn * 0.1, w, 3.8, 0.2, boards)
      k.box(w / 2, (3.3 + spring) / 2, z - turn * 0.1, w, spring - 3.3, 0.18, haze)
      k.box(w / 2, 3.3, z, w, 0.1, 0.24, frame)
      k.box(w / 2, spring, z + turn * 0.12, w + 0.6, 0.22, 0.3, frame)
      for (let i = 0; i <= 8; i++) k.box((i / 8) * w, spring / 2, z + turn * 0.02, 0.22, spring, 0.26, frame)
    }
    for (let i = 1; i <= n; i++) {
      const [[v, y], [V, Y]] = [arch[i - 1], arch[i]]
      const clear = i === n / 2 || i === n / 2 + 1
      face(
        k,
        [
          [-0.5, Y, -V],
          [-0.5, y, -v],
          [w + 0.5, y, -v],
          [w + 0.5, Y, -V],
        ] as P3[],
        clear ? 'glass:#aab9bf' : 'metal:#8494a3'
      )
      for (const [x, s] of [
        [0, -1],
        [w, 1],
      ]) {
        const end: P3[] = [
          [x, spring - 0.01, -V],
          [x, spring - 0.01, -v],
          [x, y, -v],
          [x, Y, -V],
        ]
        face(k, s < 0 ? end : end.reverse(), haze)
        // Deep edge of the barrel.
        k.rod(x + s * 0.35, y - 0.16, -v, x + s * 0.35, Y - 0.16, -V, 0.2, frame, 4)
      }
    }
    for (const x of [0.1, w - 0.1]) {
      k.box(x, 1.4, -wide / 2, 0.2, 3.8, wide, boards)
      k.box(x, (3.3 + spring) / 2, -wide / 2, 0.18, spring - 3.3, wide, haze)
      k.box(x, 3.3, -wide / 2, 0.26, 0.1, wide, frame)
      for (let i = 1; i < 6; i++) {
        const top = spring + rise * Math.sqrt(1 - (i / 3 - 1) ** 2) - 0.15
        k.box(x, (top + 3.3) / 2, (-i * wide) / 6, 0.26, top - 3.3, 0.08, frame)
      }
    }
    k.box(w * 0.93, 1.05, 0.05, 1, 2.1, 0.1, 'matte:#7d5a3b')
    // Low part behind, 3.3 m high.
    k.box(1.6, 1.4, -18.6, 4.2, 3.8, 7.1, boards)
    k.box(1.6, 3.36, -18.6, 4.5, 0.12, 7.4, 'matte:#6f7376')
  })
  return true
}
