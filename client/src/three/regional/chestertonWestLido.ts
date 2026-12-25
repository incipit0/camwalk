import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { battens, bent, face, from, on } from './chestertonWestParts'
import { step } from './huntingdonShell'
import { glazed, houseDoor, sheet, walls, type P3 } from './placeParts'

// Low public buildings on both banks: the entrance side of Jesus Green Lido, the
// refreshment kiosk, the public toilets and the office next to them. Walls
// follow OpenStreetMap. Heights follow the Environment Agency 1 m survey of
// 11 December 2019, where trees leave them clear.
//
// Lido: https://www.geograph.org.uk/photo/5633769 (29 August 2017, drum),
// https://www.geograph.org.uk/photo/5106028 (8 April 2016) and
// https://www.geograph.org.uk/photo/5916998 (28 August 2018, entrance),
// https://www.geograph.org.uk/photo/6963312 (22 August 2021, painted wall).
// The figures on the wall are a simplified impression of that painting.
// Toilets and office: https://www.geograph.org.uk/photo/6830056 (2 May 2021).
// Estimates: the kiosk, for which no photograph was found, the pool side of the
// lido, and the faces of the toilets and the office away from the road.
const tar = 'matte:#38302b',
  seam = 'matte:#2b2521',
  grey = '#8793a0'

/** Round boarded hut in green and white stripes. */
export function drum(k: Kit, site: Feature) {
  const eaves = 2.65,
    n = site.points.length
  const centre = [0, 1].map((axis) => site.points.reduce((sum, p) => sum + p[axis], 0) / n) as Vec2
  walls(k, site, eaves, ({ w }, base, i) => {
    const body: Vec2[] = [
      [-w / 2, 0],
      [w / 2, 0],
    ]
    face(k, body[0], body[1], base - 0.3, [eaves, eaves], 'matte:#eceee8')
    k.box(0, 0.05, 0.02, w + 0.04, 0.5, 0.08, 'brick:#b96e56')
    for (const x of [-0.375, -0.125, 0.125, 0.375])
      k.box(x * w, 1.47, 0.008, w * 0.13, 2.35, 0.03, 'matte:#3f8a63')
    // The door is on the towpath side.
    if (i !== 5) return
    k.box(0, 1.2, 0.03, 1.36, 2.5, 0.06, 'matte:#a7aeb2')
    k.box(0, 1.17, 0.05, 1.2, 2.36, 0.05, 'matte:#8f3b34')
    for (const x of [-0.4, -0.13, 0.13, 0.4]) k.box(x, 1.17, 0.08, 0.05, 2.3, 0.03, 'matte:#7d332d')
  })
  const reach = (p: Vec2, r: number, y: number): P3 => {
    const [dx, dz] = [p[0] - centre[0], p[1] - centre[1]],
      d = Math.hypot(dx, dz)
    return [centre[0] + (dx / d) * r, y, centre[1] + (dz / d) * r]
  }
  site.points.forEach((a, i) => {
    const b = site.points[(i + 1) % n]
    const ring = (r: number, y: number) => [reach(a, r, y), reach(b, r, y)]
    const [e, E] = ring(4.75, eaves - 0.05),
      [m, M] = ring(2.15, 4.15),
      [w, W] = ring(2.35, 4.2)
    sheet(k, [e, E, M, m], 'slate:#6b6a68')
    sheet(k, [E, e, reach(a, 3.6, eaves - 0.05), reach(b, 3.6, eaves - 0.05)], 'matte:#d9dad4')
    k.rod(...e, ...E, 0.05, 'matte:#d9dad4', 5)
    k.rod(...e, ...m, 0.035, 'metal:#55565a', 4)
    // White lantern on top.
    sheet(k, [w, W, [centre[0], 5.3, centre[1]]], 'matte:#f0f1ee')
    sheet(k, [W, w, m, M], 'matte:#d9dad4')
    k.rod(...w, centre[0], 5.32, centre[1], 0.025, 'matte:#c9ccca', 4)
  })
  k.cyl(centre[0], 5.6, centre[1], 0.03, 0.06, 0.7, 'matte:#e6e8e6', 8)
}

const paints = [
  '#4f86b8',
  '#5f9c74',
  '#d98b3c',
  '#d2574a',
  '#e8b79a',
  '#59b08a',
  '#b9334a',
  '#6d92b8',
  '#cf6a3b',
]

/** Standing figure, one arm on the shoulder of the next. The foot is at x. */
function figure(k: Kit, x: number, tall: number, tint: string) {
  const at = (points: Vec2[]) =>
    sheet(
      k,
      points.map(([u, v]): P3 => [x + u * tall, 0.15 + v * tall, 0.045]),
      'matte:' + tint
    )
  at(
    Array.from({ length: 9 }, (_, i): Vec2 => {
      const a = (i / 9) * Math.PI * 2
      return [Math.cos(a) * 0.055, 0.91 + Math.sin(a) * 0.085]
    })
  )
  at([
    [-0.075, 0.42],
    [0.075, 0.42],
    [0.12, 0.76],
    [0.02, 0.83],
    [-0.02, 0.83],
    [-0.12, 0.76],
  ])
  at([
    [-0.055, 0],
    [0.03, 0],
    [0.075, 0.42],
    [-0.075, 0.42],
  ])
  at([
    [0.08, 0.7],
    [0.27, 0.6],
    [0.28, 0.66],
    [0.1, 0.77],
  ])
  at([
    [0.27, 0.6],
    [0.46, 0.72],
    [0.44, 0.77],
    [0.28, 0.66],
  ])
}

/** Long changing rooms. Edge 2 is the painted wall along the towpath. */
export function changingRooms(k: Kit, site: Feature) {
  const [high, low] = [3.05, 2.5]
  const tops: Vec2[] = [
    [low, low],
    [low, high],
    [high, high],
    [high, low],
  ]
  const p = site.points
  p.forEach((a, i) => {
    const b = p[(i + 1) % 4],
      [l, r] = tops[i]
    face(k, a, b, -0.6, tops[i], tar)
    on(k, a, b, (w) => {
      battens(k, w, -0.4, (x) => l + (r - l) * (x / w + 0.5), seam, i === 2 ? 0.9 : 0.6)
      if (i === 2) {
        k.box(0, high + 0.03, -0.02, w + 0.1, 0.12, 0.16, 'metal:#595e61')
        for (let j = 0; j < 17; j++)
          figure(k, -w / 2 + 1 + j * 1.36, 2.35 + (j % 3) * 0.12, paints[(j * 4) % 9])
      }
      if (i === 0) {
        k.box(0, low + 0.02, 0.02, w + 0.1, 0.16, 0.12, 'matte:' + grey)
        for (const x of [-w / 4, w / 4]) houseDoor(k, x, step(k, site), '#4d4540', grey, false)
      }
    })
  })
  sheet(
    k,
    p.map(([x, z], i): P3 => [x, tops[i][0], z]),
    'metal:#74797b'
  )
}

/** Ticket office and staff rooms, with the sign over the entrance beside them. */
export function ticketOffice(k: Kit, site: Feature) {
  const p = site.points
  const [low, high] = [2.45, 3.5]
  // The roof rises towards the towpath, over a strip of windows.
  const tops: Vec2[] = [
    [low, low],
    [low, high],
    [high, high],
    [high, low],
  ]
  p.forEach((a, i) => {
    const b = p[(i + 1) % 4],
      [l, r] = tops[i]
    face(k, a, b, -0.6, tops[i], tar)
    on(k, a, b, (w) => {
      battens(k, w, -0.4, (x) => Math.min(2.4, l + (r - l) * (x / w + 0.5)), seam, 0.6)
      k.box(0, 2.45, 0.03, w + 0.04, 0.14, 0.07, 'matte:' + grey)
      if (i === 2) glazed(k, 0, 2.58, w - 0.5, 0.72, { frame: '#e8e9e6', lights: 6, sill: '' })
      if (i === 0) {
        for (const x of [-2.8, 0.2]) glazed(k, x, 1, 1.6, 1.1, { frame: '#e8e9e6', lights: 2, sill: '' })
        houseDoor(k, 3.2, step(k, site), '#3f7d5a', grey)
      }
    })
  })
  const [a, b, c, d] = p
  const eave = 0.3
  const mid: Vec2 = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]
  const out = ([x, z]: Vec2, y: number): P3 => {
    const r = Math.hypot(x - mid[0], z - mid[1])
    return [x + ((x - mid[0]) / r) * eave, y, z + ((z - mid[1]) / r) * eave]
  }
  const roof = [out(a, low), out(b, low), out(c, high + 0.05), out(d, high + 0.05)]
  sheet(k, roof, 'metal:#74797b')
  sheet(k, roof.map(([x, y, z]): P3 => [x, y - 0.12, z]).reverse(), 'matte:#e8e9e6')
  roof.forEach((q, i) => {
    const r = roof[(i + 1) % 4]
    sheet(k, [[q[0], q[1] - 0.12, q[2]], [r[0], r[1] - 0.12, r[2]], r, q], 'matte:' + grey)
  })
  // The way in runs between the two ranges. Its board spans them.
  const east: Vec2 = [381.95, -1013.25],
    west: Vec2 = [378.75, -1011.95]
  on(k, east, west, (w) => {
    k.box(0, 2.72, -0.1, w + 0.1, 0.6, 0.14, 'matte:#4c9b3c')
    k.sign(0, 2.72, -0.02, w, 0.52, 'JESUS GREEN LIDO ENTRANCE', '#4c9b3c', '#f4f6ef', 0, {
      font: 'Arial Narrow,Arial,sans-serif',
      height: 0.62,
      border: false,
    })
    for (const s of [-1, 1]) k.box((s * w) / 2, 1, -0.1, 0.12, 3, 0.14, 'metal:' + grey)
    // Barred gates, folded back on both sides. An estimate.
    for (const s of [-1, 1])
      k.at(s * (w / 2 - 0.1), 0, -0.2, Math.PI / 2, () => {
        for (let i = 0; i < 8; i++) k.box(0.1 + i * 0.2, 1.05, 0, 0.03, 1.8, 0.03, 'metal:' + grey)
        for (const y of [0.15, 1.95]) k.box(0.8, y, 0, 1.5, 0.06, 0.05, 'metal:' + grey)
      })
  })
}

/** Small timber kiosk with two serving hatches. */
export function kiosk(k: Kit, site: Feature) {
  const eaves = 3.05,
    green = 'matte:#3f5a4a'
  walls(k, site, eaves, ({ w }, base, i) => {
    face(k, [-w / 2, 0], [w / 2, 0], base - 0.3, [eaves, eaves], green)
    battens(k, w, base, () => eaves, 'matte:#364d40', 0.5)
    k.box(0, eaves + 0.08, 0.06, w + 0.2, 0.32, 0.24, 'matte:#e4e2d8')
    if (i === 2 || i === 5) {
      k.box(0, 1.75, 0.03, 2.9, 1.5, 0.06, 'matte:#e4e2d8')
      k.box(0, 1.75, 0.05, 2.7, 1.3, 0.04, 'metal:#a3a8a8')
      for (let y = 1.2; y < 2.4; y += 0.16) k.box(0, y, 0.075, 2.7, 0.02, 0.02, 'metal:#8b9090')
      k.box(0, 0.98, 0.2, 3, 0.05, 0.4, 'matte:#8f6544')
    }
    if (i === 3) houseDoor(k, -0.7, step(k, site), '#e4e2d8', '#e4e2d8', false)
  })
  const lid = site.points.map(([x, z]): P3 => [x, eaves + 0.2, z])
  // The outline bends inwards at one corner, so the roof is laid in two parts.
  sheet(k, [lid[0], lid[1], lid[5], lid[6]], 'metal:#6d7273')
  sheet(k, [lid[1], lid[2], lid[3], lid[4], lid[5]], 'metal:#6d7273')
}

const arch = (peak: number, at: number, fall: number, half: number) => (x: number) =>
  peak - fall * ((x - at) / half) ** 2

/** Yellow toilets under a bent metal roof. +X runs from the road towards the river. */
export function toilets(k: Kit, site: Feature) {
  const p = site.points,
    ochre = 'matte:#cf9a3f',
    roof = 'metal:#7f868a'
  const height = arch(4.75, 6.6, 1.6, 6.6)
  const ring: Vec2[] = [
    [10.45, -3.83],
    [7.49, -5.55],
    [4.41, -6.06],
    [1.86, -5.4],
    [-0.19, -3.57],
    [0, 0],
  ]
  from(k, p[6], p[0], () => {
    // The long front bends with the roof, so its top is cut in short lengths.
    const front = Array.from({ length: 9 }, (_, i): Vec2 => [(i / 8) * 10.45, 0])
    const outline = [...front, ...ring.slice(0, -1)]
    outline.forEach((a, i) => {
      const b = outline[(i + 1) % outline.length]
      face(k, a, b, -0.6, [height(a[0]) - 0.1, height(b[0]) - 0.1], ochre)
    })
    // The back of the plan is round.
    const back = (x: number) => {
      const all = [...ring.slice(0, -1)].reverse()
      if (x <= all[0][0]) return all[0][1]
      for (let i = 1; i < all.length; i++)
        if (x <= all[i][0]) {
          const [u, v] = all[i - 1],
            [U, V] = all[i]
          return v + ((V - v) * (x - u)) / (U - u)
        }
      return all[all.length - 1][1]
    }
    bent(k, [-0.7, 10.9], 12, (x) => [0.55, back(x) - 0.45], height, roof, 'metal:#5d6468')
    const foot = step(k, site)
    houseDoor(k, 2.6, foot, '#e6e7e4', '#6b7276', false)
    houseDoor(k, 7.2, foot, '#e6e7e4', '#6b7276', false)
    for (const x of [1.2, 4.2, 5.4, 9]) {
      k.at(x, 1.75, 0.02, 0, () => {
        const disc = (r: number, z: number, tint: string) =>
          sheet(
            k,
            Array.from({ length: 14 }, (_, i): P3 => {
              const a = (i / 14) * Math.PI * 2
              return [Math.cos(a) * r, Math.sin(a) * r, z]
            }),
            tint
          )
        disc(0.24, 0, 'metal:#5d6468')
        disc(0.18, 0.012, 'glass:#46505a')
      })
    }
    k.sign(3.4, 2.55, 0.03, 1.9, 0.22, 'PUBLIC TOILETS', '#cf9a3f', '#3b3f42', 0, {
      font: 'Arial,sans-serif',
      height: 0.72,
      border: false,
    })
  })
}

/** Pale office with a lower bend in its roof. */
export function jubilee(k: Kit, site: Feature) {
  const p = site.points,
    [w, d] = [10.24, 7.16],
    wall = 'matte:#a3bfbb'
  const height = arch(3.95, 5.1, 0.75, 5.1)
  from(k, p[0], p[1], () => {
    const run = (z: number) => Array.from({ length: 7 }, (_, i): Vec2 => [(i / 6) * w, z])
    const outline = [...run(0), ...run(-d).reverse()]
    outline.forEach((a, i) => {
      const b = outline[(i + 1) % outline.length]
      face(k, a, b, -0.6, [height(a[0]) - 0.1, height(b[0]) - 0.1], wall)
    })
    bent(k, [-0.45, w + 0.45], 8, () => [0.5, -d - 0.5], height, 'metal:#7f868a', 'metal:#5d6468')
    const style = { frame: '#5d6468', lights: 3, sill: 'metal:#5d6468' }
    for (const x of [2, 5.1, 8.2]) glazed(k, x, 0.95, 1.9, 1.35, style)
    k.at(w, 0, -d, Math.PI, () => {
      for (const x of [2.2, 8]) glazed(k, x, 1.1, 1.7, 1.1, style)
      houseDoor(k, 5.1, step(k, site), '#4c6f78', '#5d6468')
    })
  })
}
