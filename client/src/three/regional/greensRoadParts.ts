import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { coat } from './homeFinish'
import { sheet, walls, type P3 } from './placeParts'

// The office ranges of the Westbrook Centre, four alike round two courts.
//
// Seen: orange-red brick in long bands with ribbon windows between them, dark
// red-brown frames, a dark deep eaves on a grey hipped roof, glazed entrances
// two floors high towards the courts, and parking below, in the letting
// brochure of January 2018 with its plan of the blocks:
// https://assets.savills.com/properties/GB254CPA2041/Westbrook%20-%20Mother%20-%20Jan%2018.pdf
// The committee report of 24 July 2024 calls them three storeys of the 1980s
// over an undercroft. It approves their demolition, and no source of 2025 or
// 2026 shows that this has begun:
// https://democracy.cambridge.gov.uk/documents/s66459/24-00622-ful-Westbrook+final.pdf
// Outlines are mapped and eaves and ridges measured in December 2019. Heights
// of the bands and the spacing of the frames are read from the photographs.
// The courts lie a little above the road there. The ground here is level, so
// the undercroft shows only on the outside.
const brick = coat('brick:#a66848').tint,
  frame = 'metal:#54342c',
  glass = 'glass:#3d4c55',
  roofing = coat('slate:#7c7e80').tint,
  dark = 'matte:#4a413c',
  stone = 'stone:#cfc6b4'

export type Range = {
  eaves: number
  ridge: number
  /** Corners along the road side and the court side, in pairs from one end to the other. */
  outer: number[]
  inner: number[]
  /** Pointed corner at the start and at the end. */
  caps: [number, number]
  /** Glazed entrances: edge, a map point in front of them, and the width. */
  doors: [edge: number, at: Vec2, wide: number][]
  /** Edge with the name over it. */
  sign?: number
}

const storey = 3.6
export function officeRange(k: Kit, site: Feature, r: Range) {
  const ring = site.points,
    n = ring.length,
    first = r.eaves - 3 * storey // Floor over the parking
  walls(k, site, r.eaves, ({ x, z, yaw, w }, base, i) => {
    const court = r.inner.includes(i) && r.inner.includes((i + 1) % n)
    const local = ([u, v]: Vec2) => (u - x) * Math.cos(yaw) - (v - z) * Math.sin(yaw)
    const doors = r.doors
      .filter(([edge]) => edge === i)
      .map(([, at, wide]): Vec2 => {
        const u = Math.max(-w / 2 + wide / 2 + 0.3, Math.min(w / 2 - wide / 2 - 0.3, local(at)))
        return [u - wide / 2, u + wide / 2]
      })
    const band = (from: number, to: number, cut: boolean, out = 0) => {
      let u = -w / 2
      for (const [l, right] of cut ? [...doors, [w / 2, w / 2] as Vec2] : [[w / 2, w / 2] as Vec2]) {
        if (l - u > 0.05)
          k.box((u + l) / 2, (from + to) / 2, -0.15 + out / 2, l - u, to - from, 0.3 + out, brick)
        u = right
      }
    }
    // Parking behind piers on the road side, a plain foot in the court
    const foot = court || w < 12
    band(base, foot ? first + 0.95 : 0.75, true)
    if (!foot) {
      band(first - 0.35, first + 0.95, true)
      k.box(0, (0.75 + first) / 2, -0.75, w - 0.5, first - 0.75, 0.05, dark)
      const piers = Math.max(1, Math.round(w / 5.4))
      for (let j = 0; j <= piers; j++)
        k.box((j / piers - 0.5) * (w - 0.7), (0.4 + first) / 2, -0.17, 0.7, first - 0.8, 0.34, brick)
    }
    for (let f = 0; f < 3; f++) {
      const sill = first + f * storey + 0.95,
        head = f === 2 ? r.eaves : sill + 1.5
      // Glass behind the bricks, with a frame every metre and a half
      k.at(0, 0, -0.16, 0, () =>
        sheet(
          k,
          [
            [-w / 2, sill, 0],
            [w / 2, sill, 0],
            [w / 2, head, 0],
            [-w / 2, head, 0],
          ],
          glass
        )
      )
      const bays = Math.max(2, Math.round(w / 1.55))
      for (let j = 0; j <= bays; j++)
        k.box((j / bays - 0.5) * (w - 0.1), (sill + head) / 2, -0.11, 0.09, head - sill, 0.1, frame)
      for (const y of [sill + 0.05, sill + 1.46]) k.box(0, y, -0.1, w, 0.09, 0.12, frame)
      if (f < 2) band(head, sill + storey, f === 0, 0.02)
      else k.box(0, (sill + 1.5 + head) / 2, -0.12, w, head - sill - 1.5, 0.1, dark)
    }
    // Entrance: glass from the ground to the first floor under a slab
    for (const [l, right] of doors) {
      const wide = right - l,
        top = first + storey + 0.6,
        u = (l + right) / 2
      k.at(u, 0, 0.02, 0, () => {
        k.box(0, (top + base) / 2, -0.12, wide, top - base, 0.06, glass)
        const lights = Math.max(3, Math.round(wide / 1.2))
        for (let j = 0; j <= lights; j++)
          k.box((j / lights - 0.5) * (wide - 0.08), top / 2, -0.04, 0.08, top, 0.14, frame)
        for (const y of [0.05, 2.25, top - 0.05]) k.box(0, y, -0.04, wide, 0.1, 0.13, frame)
        k.box(0, 2.75, 0.75, wide + 0.4, 0.22, 1.7, '#e4e2da')
        for (const s of [-1, 1]) k.box(s * 0.12, 1.15, 0.05, 0.035, 0.9, 0.05, 'metal:#b9bcbc')
        k.box(0, 0.02, 0.55, wide, 0.06, 1.1, stone)
      })
    }
    if (r.sign === i)
      k.sign(0, first + 2 * storey + 0.05, 0.05, 4.6, 0.62, 'WESTBROOK', 'transparent', '#e8e6df', 0, {
        font: 'Georgia,serif',
        height: 0.95,
        border: false,
      })
  })

  // Roof: a deep eaves all round, then one slope from each long side to the ridge.
  const out = 1.15,
    edge = r.eaves + 0.05
  const normal = (i: number): Vec2 => {
    const [a, b] = [ring[(i + n) % n], ring[(i + 1) % n]],
      d = Math.hypot(b[0] - a[0], b[1] - a[1])
    return [(a[1] - b[1]) / d, (b[0] - a[0]) / d]
  }
  const rim = ring.map(([x, z], i): Vec2 => {
    const [p, q] = [normal(i - 1), normal(i)],
      fit = out / (1 + p[0] * q[0] + p[1] * q[1])
    return [x + (p[0] + q[0]) * fit, z + (p[1] + q[1]) * fit]
  })
  const mid = r.outer.map(
    (o, j): Vec2 => [(ring[o][0] + ring[r.inner[j]][0]) / 2, (ring[o][1] + ring[r.inner[j]][1]) / 2]
  )
  const inwards = (from: number, to: number) => {
    const [a, b] = [mid[from], mid[to]],
      wide = Math.hypot(
        ring[r.outer[from]][0] - ring[r.inner[from]][0],
        ring[r.outer[from]][1] - ring[r.inner[from]][1]
      ),
      t = (wide * 0.3) / Math.hypot(b[0] - a[0], b[1] - a[1])
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] as Vec2
  }
  const last = mid.length - 1
  const crest = mid.map((p, j) => (j === 0 ? inwards(0, 1) : j === last ? inwards(last, last - 1) : p))
  const low = (i: number): P3 => [rim[i][0], edge + 0.12, rim[i][1]],
    high = (j: number): P3 => [crest[j][0], r.ridge, crest[j][1]]
  const up = (corners: P3[]) => {
    const [a, b, c] = corners,
      y = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])
    // The first side stays at the eaves, so the courses run level.
    sheet(k, y > 0 ? corners : [b, a, ...corners.slice(2).reverse()], roofing)
  }
  for (let j = 0; j < last; j++) {
    up([low(r.outer[j]), low(r.outer[j + 1]), high(j + 1), high(j)])
    up([low(r.inner[j]), low(r.inner[j + 1]), high(j + 1), high(j)])
    k.rod(...high(j), ...high(j + 1), 0.1, 'matte:#6e6f6e', 6)
  }
  for (const [cap, j] of [
    [r.caps[0], 0],
    [r.caps[1], last],
  ])
    for (const side of [r.outer[j], r.inner[j]]) up([low(side), low(cap), high(j)])
  rim.forEach((a, i) => {
    const b = rim[(i + 1) % n],
      [p, q] = [ring[i], ring[(i + 1) % n]]
    sheet(
      k,
      [
        [a[0], edge - 0.2, a[1]],
        [b[0], edge - 0.2, b[1]],
        [b[0], edge + 0.12, b[1]],
        [a[0], edge + 0.12, a[1]],
      ],
      dark
    )
    // Underside
    sheet(
      k,
      [
        [p[0], edge - 0.2, p[1]],
        [q[0], edge - 0.2, q[1]],
        [b[0], edge - 0.2, b[1]],
        [a[0], edge - 0.2, a[1]],
      ],
      dark
    )
  })
}
