import type { Feature, Vec2 } from '../../../geo'
import type { Kit } from '../../kit'
import type { Place } from '../placePainters'
import { pave, type P3 } from '../placeParts'
import { at, back, box, end, face, front, grid, runs } from '../robinsonParts'
import { level, quad } from '../wychfieldParts'

// The flats and the courtyard houses of Clare Hall by Ralph Erskine, built in
// 1966-69 and listed on 6 September 2018 (list entry 1454213). They hold homes
// for visiting fellows, so they stay unnamed. The list entry describes the red
// brick, aluminium roofs, thick timber balustrades, canopy on steel poles and
// blind wall to Herschel Road. Roof levels come from the lidar survey of
// December 2019 and the look from the aerial view of the college next door.
// Windows and doors are estimated.
const brick = 'brick:#c4abb0',
  sheet = 'metal:#b4b7b6',
  trim = 'metal:#d9dbd8',
  wood = 'matte:#6e5846',
  shadow = 'matte:#2b2522',
  pane = 'glass:#46535c'
const storey = 2.85,
  foot = -1

const p = ([x, z]: Vec2, y: number): P3 => [x, y, z]
function plate(
  k: Kit,
  ring: [Vec2, Vec2, Vec2, Vec2],
  heights: [number, number, number, number],
  finish = sheet
) {
  const [a, b, c, d] = ring.map((q, i) => p(q, heights[i]))
  k.tri(a, b, c, finish)
  k.tri(a, c, d, finish)
}

/** Flats on Family Walk. One roof falls from four storeys on the road to two. `u` runs north and `v` west. */
function flats(k: Kit, site: Feature) {
  const walk = runs([site.points[0], site.points[1]])[0]
  const north = 48.2,
    knee = 21,
    wall = 10
  const roof = (u: number, v: number) => 6.25 + Math.max(0, u - knee) * 0.285 + v * 0.05
  const pitch = Math.atan(0.285)
  for (const [a, b] of [
    [-0.5, knee],
    [knee, north + 0.4],
  ]) {
    const ring = box(walk, [a, b], [-1.6, wall + 0.7]) as [Vec2, Vec2, Vec2, Vec2]
    const heights = (lift: number) =>
      [roof(a, -1.6), roof(b, -1.6), roof(b, wall + 0.7), roof(a, wall + 0.7)].map((y) => y + lift) as [
        number,
        number,
        number,
        number,
      ]
    plate(k, ring, heights(0.16))
    plate(k, ring, heights(-0.08), 'matte:#9a8468')
    // Pale metal edges and standing seams follow the slope.
    const size = (b - a) / (b > knee ? Math.cos(pitch) : 1),
      lean = b > knee ? pitch : 0
    for (const v of [-1.6, wall + 0.7])
      front(k, walk, v, [a, b], (w) =>
        k.box(w / 2, (roof(a, v) + roof(b, v)) / 2 + 0.05, 0, size, 0.32, 0.1, trim, 0, 0, lean)
      )
    for (let v = 0.6; v < wall; v += 2.4)
      front(k, walk, v, [a, b], (w) =>
        k.box(w / 2, (roof(a, v) + roof(b, v)) / 2 + 0.18, 0, size, 0.08, 0.06, sheet, 0, 0, lean)
      )
  }
  const side = (w: number, v: number, flip: boolean) => {
    const x = (u: number) => (flip ? w - u : u)
    for (const [a, b] of [
      [0, knee],
      [knee, north],
    ]) {
      const [l, r] = flip ? [b, a] : [a, b]
      k.tri([x(l), foot, 0], [x(r), foot, 0], [x(r), roof(r, v), 0], brick)
      k.tri([x(l), foot, 0], [x(r), roof(r, v), 0], [x(l), roof(l, v), 0], brick)
    }
  }
  const bays = 11,
    bay = north / bays
  front(k, walk, 0, [0, north], (w) => {
    side(w, 0, false)
    for (let i = 0; i < bays; i++) {
      const x = (i + 0.5) * bay
      for (let floor = 0; floor * storey + 2.5 < roof(i * bay, 0); floor++) {
        const y = floor * storey
        quad(k, x - 1.75, x - 0.85, y, y + 2.05, 0.02, floor % 2 ? 'matte:#7a4a35' : 'matte:#4c5a5c')
        grid(k, x - 0.4, y + 0.95, [3, 1], 0.72, { tint: pane, bars: wood, tall: 1.15 })
      }
    }
  })
  // Timber galleries hang from the edge of the canopy on steel poles.
  for (let floor = 1; floor < 4; floor++) {
    const y = floor * storey,
      start = floor === 1 ? 0 : knee + (y + 2.5 - 6.25) / 0.285
    if (start > north - 4) continue
    front(k, walk, -0.7, [start, north], (w) => {
      k.box(w / 2, y - 0.1, 0, w, 0.18, 1.4, wood)
      for (const h of [0.35, 0.7, 1]) k.box(w / 2, y + h, 0.68, w, h === 1 ? 0.12 : 0.24, 0.07, wood)
    })
  }
  for (let i = 0; i <= bays; i++) {
    const u = Math.min(north - 0.1, i * bay + 0.1),
      [x, z] = at(walk, u, -1.45)
    k.rod(x, storey - 0.2, z, x, roof(u, -1.45), z, 0.035, trim, 6)
  }
  // Broad chutes throw the rain clear of the wall.
  for (const u of [10.8, 31.4])
    front(k, walk, -1.7, [u, u + 0.7], () =>
      k.box(0.35, roof(u, -1.7) - 0.2, 0.35, 0.62, 0.26, 1.3, sheet, 0.25)
    )
  back(k, walk, wall, [0, north], (w) => {
    side(w, wall, true)
    for (let i = 0; i < bays; i++) {
      const x = w - (i + 0.5) * bay
      for (let floor = 0; floor * storey + 2.5 < roof(i * bay, wall); floor++) {
        const y = floor * storey
        grid(k, x - 1.5, y + (floor ? 0.1 : 0.05), [4, 1], 0.75, { bars: wood, tall: 2.1 })
        if (!floor) continue
        k.box(x, y - 0.05, 0.75, 3.6, 0.16, 1.5, wood)
        for (const h of [0.35, 0.7, 1]) k.box(x, y + h, 1.46, 3.6, h === 1 ? 0.12 : 0.24, 0.07, wood)
        for (const s of [-1, 1]) k.box(x + s * 1.77, y + 0.55, 0.75, 0.07, 1.1, 1.5, wood)
      }
    }
  })
  end(
    k,
    walk,
    0,
    [
      [0, foot],
      [0, roof(0, 0)],
      [wall, roof(0, wall)],
      [wall, foot],
    ],
    false,
    brick
  )
  end(
    k,
    walk,
    north,
    [
      [0, foot],
      [0, roof(north, 0)],
      [wall, roof(north, wall)],
      [wall, foot],
    ],
    true,
    brick
  )
  // Small windows on the road, and the porch beside them.
  front(k, walk, 0, [north, north + 0.01], () =>
    k.at(0.02, 0, 0, Math.PI / 2, () => {
      for (const y of [1, 1 + storey, 1 + 2 * storey, 1 + 3 * storey])
        for (const x of y > 1 ? [1.2, 4] : [1.2]) grid(k, x, y, [2, 1], 0.75, { bars: wood, tall: 1.1 })
      // The map runs a drive up to this wall, so a boarded garage door is likely.
      quad(k, 3.3, 6.2, foot, 2.3, 0.02, wood)
      for (let y = 0.1; y < 2.2; y += 0.35) quad(k, 3.4, 6.1, y, y + 0.03, 0.03, shadow)
    })
  )
  // The stair tower stands on the corner of the road.
  const tower = box(walk, [44.8, 49.2], [6.4, 12.9])
  tower.forEach((a, i) =>
    face(k, a, tower[(i + 1) % 4], (w) => {
      quad(k, 0, w, foot, i === 3 ? 17.9 : 17.9, 0, brick)
      if (i === 1) grid(k, w - 1.6, 2, [1, 14], 0.8, { bars: wood, tall: 0.95 })
    })
  )
  level(k, tower, 17.7, sheet)
  // An older garden wall shelters the ground-floor flats.
  back(k, walk, 12.9, [0, 44.8], (w) => {
    quad(k, 0, w, foot, 1.8, 0, brick)
    k.box(w / 2, 1.84, -0.12, w, 0.09, 0.3, brick)
  })
  front(k, walk, 12.65, [0, 44.8], (w) => quad(k, 0, w, foot, 1.8, 0, brick))
  for (const [u, onward] of [
    [0, false],
    [44.8, true],
  ] as const)
    end(
      k,
      walk,
      u,
      [
        [wall, foot],
        [wall, 1.8],
        [12.9, 1.8],
        [12.9, foot],
      ],
      onward,
      brick
    )
}

// The houses step down to the south. `e` runs along the road and `s` away from it.
const o: Vec2 = [-918.8, -27.7]
const map = (e: number, s: number): Vec2 => [o[0] + 0.9765 * e - 0.2157 * s, o[1] + 0.2157 * e + 0.9765 * s]
/** Distance from the road, then the roof at both ends of each band. */
const bands: [from: number, to: number, high: number, low: number][] = [
  [0, 4.8, 7.35, 7.25],
  [4.8, 17, 5.7, 4.5],
  [17, 29.1, 4.3, 3.75],
  [29.1, 40.3, 3.65, 3.15],
  [40.3, 47.2, 2.95, 2.8],
]
const top = (s: number, inner: number) => {
  const [a, b, h, H] = bands.find(([a, b]) => inner >= a && inner <= b) ?? bands[inner < 0 ? 0 : 4]
  return h + ((H - h) * (Math.min(b, Math.max(a, s)) - a)) / (b - a)
}
const roofs: [e: number, E: number, s: number, S: number][] = [
  [0, 25.6, 0, 4.8],
  [2.6, 7.55, 4.8, 17],
  [16.3, 21.7, 4.8, 17],
  [7.55, 16.3, 13.2, 17],
  [2.7, 7.5, 17, 29.1],
  [16.2, 21.8, 17, 29.1],
  [7.5, 16.2, 17, 17.8],
  [7.5, 16.2, 24.4, 29.1],
  [2.8, 7.6, 29.1, 40.3],
  [16.4, 21.9, 29.1, 35.7],
  [16.4, 19.1, 35.7, 40.3],
  [7.6, 16.4, 35.3, 40.3],
  [0, 2.8, 35.7, 40.3],
  [0, 4.7, 40.3, 47.1],
  [13.6, 19.1, 40.3, 47.1],
  // Bays look up and down Family Walk.
  [1.5, 2.6, 9.3, 12.2],
  [1.6, 2.7, 18, 21],
  [1.6, 2.8, 29.1, 31.8],
  [-1.1, 0, 40.3, 43.1],
]
function houses(k: Kit, site: Feature) {
  const along = ([x, z]: Vec2) => (x - o[0]) * -0.2157 + (z - o[1]) * 0.9765,
    across = ([x, z]: Vec2) => (x - o[0]) * 0.9765 + (z - o[1]) * 0.2157
  for (const [e, E, s, S] of roofs) {
    const m = (s + S) / 2
    plate(
      k,
      [map(e, S), map(E, S), map(E, s), map(e, s)],
      [top(S, m), top(S, m), top(s, m), top(s, m)].map((y) => y + 0.12) as [number, number, number, number]
    )
    if (E - e < 2) continue
    for (let u = e + 0.8; u < E; u += 2.2)
      k.rod(...p(map(u, s), top(s, m) + 0.13), ...p(map(u, S), top(S, m) + 0.13), 0.035, sheet, 4)
  }
  // Each step in the roof shows a strip of glass above the next house.
  for (const [i, [e, E]] of [
    [2.6, 21.7],
    [2.7, 21.8],
    [2.8, 21.9],
    [0, 19.1],
  ].entries()) {
    const s = bands[i + 1][0],
      [low, high] = [bands[i + 1][2], bands[i][3]]
    face(k, map(e, s), map(E, s), (w) => {
      quad(k, 0, w, low, high + 0.12, 0.01, i ? trim : brick)
      if (!i) for (let x = 1; x < w - 2; x += 3.2) grid(k, x, low + 0.35, [3, 1], 0.7, { bars: wood })
    })
  }
  for (const ring of [site.points, ...(site.holes ?? [])]) {
    const court = ring !== site.points
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length],
        w = Math.hypot(b[0] - a[0], b[1] - a[1])
      const [from, to] = [along(a), along(b)]
      const cuts = [
        0,
        ...bands
          .map(([s]) => (s - from) / (to - from))
          .filter((t) => t > 0.02 && t < 0.98 && Math.abs(to - from) > 1.5),
        1,
      ].sort((x, y) => x - y)
      face(k, a, b, () => {
        const inward = (t: number) => {
          // Sample the band just behind the wall, since steps coincide with corners.
          const s = from + (to - from) * t,
            yaw = Math.atan2(a[1] - b[1], b[0] - a[0])
          return s - 0.3 * (Math.sin(yaw) * -0.2157 + Math.cos(yaw) * 0.9765)
        }
        cuts.slice(1).forEach((t, j) => {
          const l = cuts[j],
            m = inward((l + t) / 2),
            [y, Y] = [top(from + (to - from) * l, m), top(from + (to - from) * t, m)]
          k.tri([l * w, foot, 0], [t * w, foot, 0], [t * w, Y + 0.12, 0], brick)
          k.tri([l * w, foot, 0], [t * w, Y + 0.12, 0], [l * w, y + 0.12, 0], brick)
          const x = ((l + t) / 2) * w,
            size = (t - l) * w,
            high = Math.min(y, Y),
            road = from < 0.5 && to < 0.5
          k.box(x, (y + Y) / 2 + 0.06, 0.06, size, 0.22, 0.14, trim, 0, 0, Math.atan2(Y - y, size))
          if (road) {
            // Kitchens and stores behind this wall. Only the upper floor looks out.
            for (const u of [3.2, 7.4, 16.8, 21]) grid(k, u, 5.1, [3, 1], 0.7, { bars: wood, tall: 1 })
            quad(k, 11.2, 13.2, foot, 1.9, 0.02, shadow)
          } else if (court && size > 3) {
            grid(k, x - size / 2 + 0.6, 0.3, [Math.floor((size - 1.2) / 0.9), 1], 0.9, {
              bars: wood,
              tall: Math.min(2.2, high - 1),
            })
          } else if (size > 2.4 && size < 3.1 && across(a) < 3) {
            grid(k, x - size / 2 + 0.2, 0.7, [4, 1], (size - 0.4) / 4, { bars: wood, tall: 1.5 })
          } else if (size > 3.2) {
            const n = Math.round(size / 4.2)
            for (let q = 0; q < n; q++) {
              const u = x - size / 2 + ((q + 0.5) * size) / n
              if (q % 2) quad(k, u - 0.5, u + 0.5, 0, 2.05, 0.02, 'matte:#7a4a35')
              else grid(k, u - 1.05, high > 4.8 && to < 6 ? 5 : 1.15, [3, 1], 0.7, { bars: wood, tall: 1.05 })
            }
          }
        })
      })
    })
  }
}

const place: Place = {
  // Family Walk runs between the flats and the houses. Its brick paving is an estimate.
  *paint(k) {
    const strip = (e: number, E: number, s: number, S: number) =>
      pave(k, [map(e, S), map(E, S), map(E, s), map(e, s)], -0.012, 'brick:#c9bcc4')
    // Short lengths follow the ground.
    for (let s = 2.5; s < 46; s += 2.9) strip(-3.05, 0, s, s + 2.9)
    yield
    strip(0, 2.65, 22.7, 24.6)
  },
  homes: { w161481372: flats, r2162986: houses },
}
export default place
