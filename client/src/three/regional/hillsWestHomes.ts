import type { Feature, Vec2 } from '../../geo'
import { plainSash } from '../blocks/sashWindow'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { lid } from './forumFrame'
import { pitched, sheet, stack, type P3 } from './placeParts'
import { panel } from './westCambridgeLabs'

// The older houses west of Hills Road. Each function draws one mapped outline
// in the frame of its front wall: +X runs left to right as seen from the street
// and the house lies towards -Z.
const slate = 'slate:#7f8489',
  black = '#262625',
  white = '#eceae2',
  stone = 'stone:#d6cebd',
  dark = 'glass:#3c474e'
const foot = -0.35

function fronted(k: Kit, site: Feature, i: number, paint: (w: number) => void) {
  const a = site.points[i],
    b = site.points[(i + 1) % site.points.length]
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => paint(length(a, b)))
}
/** Upright wall from one point to another, left to right as seen from outside. */
function wall(k: Kit, [x, z]: Vec2, [X, Z]: Vec2, h: number, finish: string, from = foot, H = h) {
  const w = Math.hypot(X - x, Z - z)
  k.tri([x, from, z], [X, from, Z], [X, H, Z], finish, [
    [0, from],
    [w, from],
    [w, H],
  ])
  k.tri([x, from, z], [X, H, Z], [x, h, z], finish, [
    [0, from],
    [w, H],
    [0, h],
  ])
}
/** Sash with a sill and a head. y is the level of the sill. */
function sash(k: Kit, x: number, y: number, w: number, h: number, head: string, sill = stone) {
  plainSash(k, x, y + h / 2, 0, w, h)
  k.box(x, y - 0.05, 0.05, w + 0.16, 0.09, 0.16, sill)
  k.box(x, y + h + 0.13, 0.008, w + 0.3, 0.26, 0.03, head)
}
const pipe = (k: Kit, x: number, h: number) => k.box(x, h / 2, 0.06, 0.09, h, 0.09, black)

const gault = 'stock:#e9eff2',
  gauged = 'stock:#f3e6c6'

/** Villa of the mid 19th century, five windows wide under a hipped roof. */
export const villa =
  (paint: string, porch: boolean) =>
  (k: Kit, site: Feature): void =>
    fronted(k, site, 2, (w) => {
      const r = w / 2,
        depth = 9.7,
        back = -11.2,
        eaves = 8
      wall(k, [-r, 0], [r, 0], eaves, gault)
      wall(k, [r, 0], [r, -depth], eaves, gault)
      wall(k, [-r, -depth], [-r, 0], eaves, gault)
      wall(k, [r, -depth], [-r, -depth], eaves, gault, 2.4)
      k.at(0, 0, -depth / 2, 0, () => {
        pitched(k, {
          w: r,
          d: depth / 2,
          eaves,
          ridge: 10.5,
          finish: slate,
          wall: gault,
          hips: [4.5, 4.5],
          over: 0.56,
          trim: black,
        })
        for (const x of [-r + 1, r - 1.1]) stack(k, x, -0.4, 8.2, 12.1, gault, 3)
      })
      // Paired brackets under the eaves
      for (let i = 0; i < 9; i++)
        for (const s of [-0.13, 0.13]) k.box((i / 4 - 1) * (r - 0.35) + s, 7.72, 0.2, 0.07, 0.2, 0.4, black)
      for (const x of [-4.85, -2.35, 0.25, 2.75, 5.05]) {
        sash(k, x, 4.75, 1.12, 1.95, gauged)
        if (x === 0.25) continue
        sash(k, x, 1, 1.15, 2.05, gauged)
        // White blinds, drawn in the 2016 photograph
        panel(k, x, 2.2, 0.052, 1.02, 1.55, 'matte:#cfd2d0')
      }
      // Door with a light above it, two steps up
      const x = 0.25
      k.box(x, 1.5, 0.012, 1.16, 2.7, 0.05, white)
      k.box(x, 1.38, 0.04, 0.96, 2.1, 0.05, paint)
      k.box(x, 2.62, 0.04, 0.96, 0.32, 0.03, dark)
      for (const v of [0.85, 1.75]) k.box(x, v, 0.07, 0.66, 0.6, 0.015, paint)
      for (const [y, d] of [
        [0.08, 1.5],
        [0.24, 1.15],
      ])
        k.box(x, y, d / 2, 1.9, 0.16, d, stone)
      if (porch) {
        for (const s of [-1, 1]) {
          const u = x + s * 0.88
          for (const z of [0.1, 1]) k.box(u, 1.55, z, 0.06, 2.5, 0.06, black)
          for (let i = 0; i < 4; i++)
            for (const t of [-1, 1]) k.box(u, 0.65 + i * 0.6, 0.55, 0.025, 0.025, 1.05, black, t * 0.6)
        }
        k.box(x, 2.88, 0.62, 2.05, 0.14, 1.3, black)
        k.box(x, 3.02, 0.6, 1.8, 0.14, 1.15, 'metal:#5c6264')
      }
      // Lean-to at the back, and a few windows on the other sides
      wall(k, [r, back], [-r, back], 2.5, gault)
      wall(k, [r, -depth], [r, back], 3.2, gault, foot, 2.5)
      wall(k, [-r, back], [-r, -depth], 2.5, gault, foot, 3.2)
      const roof: P3[] = [
        [r, 2.45, back - 0.2],
        [-r, 2.45, back - 0.2],
        [-r, 3.2, -depth],
        [r, 3.2, -depth],
      ]
      sheet(k, roof, slate)
      k.at(0, 0, back, Math.PI, () => {
        for (const u of [-3.6, 3.4]) sash(k, u, 0.9, 1.3, 1.2, gauged)
        k.box(0, 1.05, 0.02, 0.95, 2.1, 0.05, paint)
      })
      k.at(0, 0, -depth, Math.PI, () => [-4, 0, 4].forEach((u) => sash(k, u, 4.8, 1.1, 1.7, gauged)))
      for (const s of [-1, 1])
        k.at(s * r, 0, -depth / 2, (s * Math.PI) / 2, () => {
          for (let i = -2; i < 3; i++) k.box(i * 2, 7.72, 0.2, 0.07, 0.2, 0.4, black)
          sash(k, 1.8 * s, 4.75, 1, 1.8, gauged)
          pipe(k, -3.8, 7.6)
        })
    })

/** End house beside the yard in Norwich Street, with a white oriel over its porch. */
export function endHouse(k: Kit, site: Feature) {
  const buff = 'stock:#dcb888'
  fronted(k, site, 2, (w) => {
    const r = w / 2,
      deep = 12.55,
      eaves = 5.7
    wall(k, [-r, 0], [r, 0], eaves, buff)
    wall(k, [r, 0], [r, -deep], eaves, buff)
    wall(k, [r, -deep], [-r, -deep], eaves, buff)
    wall(k, [-r, -deep], [-r, 0], eaves, buff)
    k.at(0, 0, -deep / 2, Math.PI / 2, () =>
      pitched(k, {
        w: deep / 2,
        d: r,
        eaves,
        ridge: 7.95,
        finish: slate,
        wall: buff,
        hips: [2.8, 2.8],
        over: 0.25,
        trim: '#c9cbc8',
      })
    )
    // White timber oriel at the corner, under a gable with a red ridge
    const x = -r + 1.4,
      z = 0.8,
      half = 1.35
    k.box(x, 4.1, z / 2, 2 * half, 2.9, z, white)
    panel(k, x, 4.35, z + 0.012, 2.3, 1.9, dark)
    for (const u of [-1.15, -0.38, 0.38, 1.15]) k.box(x + u, 4.35, z + 0.03, 0.07, 1.96, 0.05, white)
    for (const y of [3.4, 4.05, 4.7, 5.3]) k.box(x, y, z + 0.034, 2.36, 0.06, 0.05, white)
    k.at(x - half, 0, z / 2, -Math.PI / 2, () => {
      panel(k, 0, 4.35, 0.012, 0.55, 1.9, dark)
      for (const y of [4.05, 4.7]) k.box(0, y, 0.03, 0.6, 0.05, 0.04, white)
    })
    const peak = 7.3,
      e = half + 0.15,
      out = z + 0.15
    for (const s of [-1, 1]) {
      const slope: P3[] = [
        [x + s * e, 5.45, out],
        [x, peak, out],
        [x, peak, -2.6],
        [x + s * e, 5.45, -2.6],
      ]
      sheet(k, s < 0 ? slope : slope.reverse(), slate)
    }
    k.tri([x - half, 5.55, z + 0.01], [x + half, 5.55, z + 0.01], [x, peak - 0.1, z + 0.01], white)
    k.rod(x, peak + 0.02, out, x, peak + 0.02, -2.5, 0.08, 'matte:#a4563f', 6)
    // Porch below it
    k.box(x, 2.62, 0.5, 3.1, 0.42, 1.2, 'matte:#5a6063')
    // Brackets, since posts would stand in the footway
    for (const s of [-1, 1]) k.box(x + s * 1.35, 2.1, 0.42, 0.12, 0.12, 1.1, white, 0.75)
    k.box(x, 1.05, 0.01, 1.8, 2.4, 0.04, '#33383a')
    k.box(x + 0.35, 1.05, 0.04, 0.9, 2.1, 0.04, '#5d3a32')
    sash(k, 1.6, 0.95, 1.9, 1.3, stone)
    sash(k, 1.6, 3.5, 1.5, 1.35, stone)
    k.at(0, 0, -deep, Math.PI, () => {
      sash(k, -1.2, 3.4, 1.2, 1.2, stone)
      sash(k, 1.2, 0.9, 1.6, 1.3, stone)
    })
  })
}

const tawny = 'stock:#cdc1a9',
  brown = 'stock:#b6a78f'

/** Round-headed door in a white surround. */
function archedDoor(k: Kit, x: number, paint: string) {
  k.cyl(x, 2.15, 0.012, 0.62, 0.62, 0.05, white, 16, Math.PI / 2)
  k.cyl(x, 2.15, 0.03, 0.43, 0.43, 0.05, dark, 16, Math.PI / 2)
  k.box(x, 1.05, 0.02, 1.24, 2.3, 0.05, white)
  k.box(x, 1.1, 0.05, 0.86, 2.1, 0.05, paint)
  for (const v of [0.6, 1.55]) k.box(x, v, 0.08, 0.58, 0.68, 0.015, paint)
  k.box(x, 0.03, 0.2, 1.2, 0.16, 0.5, stone)
}

/** Six houses in Norwich Street. The first has two ridges and stands taller. */
export function terrace(k: Kit, site: Feature) {
  const doors = ['#2f4d3b', '#26344f', '#7d2a26', '#242424', '#7f8584']
  fronted(k, site, 8, (w) => {
    const l = -w / 2,
      r = w / 2,
      n = l + 8,
      tall = 7.1,
      eaves = 6.6
    // The tall house, two rooms deep
    wall(k, [l, 0], [n, 0], tall, tawny)
    wall(k, [n, 0], [n, -12.2], tall, brown, 5)
    wall(k, [n, -12.2], [l, -12.2], tall, brown)
    wall(k, [l, -12.2], [l, 0], tall, brown)
    for (const z of [-3.05, -9.15])
      k.at(l + 4, 0, z, 0, () =>
        pitched(k, {
          w: 4,
          d: 3.05,
          eaves: tall,
          ridge: 10.7,
          finish: slate,
          wall: brown,
          over: 0.18,
          trim: black,
        })
      )
    k.at(l + 0.75, 0, -4.6, Math.PI / 2, () => stack(k, 0, 0, 7.5, 12.4, brown, 4))
    archedDoor(k, l + 1.2, '#3a2d28')
    for (const u of [3.6, 6.2]) sash(k, l + u, 0.95, 1.15, 1.75, white, white)
    for (const u of [1.4, 3.8, 6.2]) sash(k, l + u, 4.3, 1.05, 1.65, white, white)
    k.at(l, 0, -9.2, -Math.PI / 2, () => sash(k, 0, 7.6, 0.8, 1.2, stone))

    // Five smaller ones
    const long = r - n,
      each = long / 5
    wall(k, [n, 0], [r, 0], eaves, tawny)
    wall(k, [r, 0], [r, -8.4], eaves, brown)
    wall(k, [r, -8.4], [n, -8.4], eaves, brown, 4)
    k.at((n + r) / 2, 0, -4.2, 0, () =>
      pitched(k, { w: long / 2, d: 4.2, eaves, ridge: 8.8, finish: slate, wall: brown, over: 0.2, trim: black })
    )
    doors.forEach((paint, i) => {
      const a = n + i * each,
        // The doors of neighbours stand side by side.
        near = i % 2 ? 0.85 : each - 0.85,
        far = i % 2 ? each - 1.35 : 1.35
      archedDoor(k, a + near, paint)
      sash(k, a + far, 0.95, 1.05, 1.7, white, white)
      sash(k, a + far, 4.05, 1, 1.6, white, white)
      if (i % 2 === 0) sash(k, a + near, 4.05, 0.7, 1.6, white, white)
      else pipe(k, a + 0.02, eaves)
      stack(k, a + each - 0.35 * +(i === 4), -4.2, 7.8, 10.4, brown, 3)
      if (i === 1 || i === 3) {
        k.box(a + 2.2, 7.85, -1.85, 1.7, 1.3, 1.9, slate)
        k.box(a + 2.2, 7.9, -0.89, 1.4, 1, 0.03, white)
        for (const s of [-0.34, 0.34]) panel(k, a + 2.2 + s, 7.9, -0.87, 0.58, 0.86, dark)
      }
    })
    // Rear ranges under single slopes: from, to, depth and eaves
    for (const [a, b, d, h] of [
      [l + 7.4, l + 11.05, 16.1, 4.2],
      [l + 11.05, l + 16.05, 10.5, 5],
      [l + 16.05, r, 14.15, 4.2],
    ]) {
      const head = 6.1,
        s = 8.3
      wall(k, [b, -d], [a, -d], h, brown)
      wall(k, [b, -s], [b, -d], head, brown, foot, h)
      wall(k, [a, -d], [a, -s], h, brown, foot, head)
      const slope: P3[] = [
        [b, h - 0.03, -d - 0.15],
        [a, h - 0.03, -d - 0.15],
        [a, head, -s],
        [b, head, -s],
      ]
      sheet(k, slope, slate)
      k.at((a + b) / 2, 0, -d, Math.PI, () => {
        const m = Math.max(1, Math.round((b - a) / 4.4))
        for (let i = 0; i < m; i++) {
          const x = ((i + 0.5) / m - 0.5) * (b - a)
          sash(k, x - 0.7, 0.95, 1, 1.4, stone)
          sash(k, x, 2.95, 0.8, 1, stone)
          k.box(x + 0.9, 1.02, 0.02, 0.85, 2.05, 0.05, doors[(i + 2) % 5])
        }
      })
    }
  })
}

const painted = 'paintedStock:#f3f1ea',
  roughcast = 'plaster:#bdb8ac'

/** Shop window between pilasters, with a blank board over it. */
function shopfront(k: Kit, a: number, b: number, tint: string, door: number) {
  const x = (a + b) / 2,
    w = b - a
  k.box(x, 1.55, 0.015, w, 3.3, 0.05, dark)
  k.box(x, 0.24, 0.07, w, 0.62, 0.1, tint)
  k.box(x, 3.36, 0.12, w + 0.1, 0.66, 0.2, tint)
  k.box(x, 3.72, 0.16, w + 0.2, 0.08, 0.32, tint)
  const n = Math.round(w / 1.5)
  for (let i = 0; i <= n; i++)
    k.box(a + (i / n) * w, 1.55, 0.07, i % n ? 0.08 : 0.3, 3.1, i % n ? 0.08 : 0.14, tint)
  k.box(x, 2.55, 0.06, w, 0.07, 0.07, tint)
  // Pale interior seen low in the windows
  panel(k, x, 0.95, 0.045, w - 0.4, 0.7, 'glass:#8c8b80')
  k.box(door, 1.15, 0.08, 0.95, 2.3, 0.06, tint)
  panel(k, door, 1.4, 0.115, 0.68, 1.5, dark)
}

/** Nos 56 to 60, the last of the old west side, in white painted brick. */
export function gabledShops(k: Kit, site: Feature) {
  const p = site.points
  const eaves = 7.2,
    ridge = 10,
    link = 8,
    deep = 9.3
  fronted(k, site, 1, (w) => {
    // The side street leaves at 80 degrees, and everything behind leans with it.
    const back: Vec2 = [0.172, -0.985]
    const at = (u: number, b: number): Vec2 => [u - w / 2 + back[0] * b, back[1] * b]
    const up = (u: number, y: number, b: number): P3 => [at(u, b)[0], y, at(u, b)[1]]
    const gableEnd = (u: number, right: boolean, finish: string, from: number) => {
      const half = (a: number, b: number, h: number, H: number) =>
        right
          ? wall(k, at(u, a), at(u, b), h, finish, from, H)
          : wall(k, at(u, b), at(u, a), H, finish, from, h)
      half(0, deep / 2, eaves, ridge)
      half(deep / 2, deep, ridge, eaves)
    }
    wall(k, at(link, 0), at(w, 0), eaves, painted)
    gableEnd(w, true, painted, foot)
    gableEnd(link, false, roughcast, 3.4)
    wall(k, at(w, deep), at(link, deep), eaves, painted, 3.3)
    const mid = deep / 2
    sheet(
      k,
      [up(link - 0.1, 7.1, -0.2), up(w + 0.1, 7.1, -0.2), up(w + 0.1, ridge, mid), up(link - 0.1, ridge, mid)],
      slate
    )
    sheet(
      k,
      [
        up(w + 0.1, 7.1, deep + 0.2),
        up(link - 0.1, 7.1, deep + 0.2),
        up(link - 0.1, ridge, mid),
        up(w + 0.1, ridge, mid),
      ],
      slate
    )

    // Two steep gables, level with the ridge behind them
    for (const u of [10.3, 17.9]) {
      const h = 2.2,
        tip = ridge + 0.02
      const x = u - w / 2
      k.tri([x - h, eaves, 0.004], [x + h, eaves, 0.004], [x, tip - 0.08, 0.004], painted, [
        [0, 0],
        [2 * h, 0],
        [h, 2.8],
      ])
      sheet(
        k,
        [
          up(u, tip, -0.18),
          up(u, tip, mid),
          up(u - h - 0.12, eaves - 0.12, 0),
          up(u - h - 0.12, eaves - 0.12, -0.18),
        ],
        slate
      )
      sheet(
        k,
        [
          up(u, tip, mid),
          up(u, tip, -0.18),
          up(u + h + 0.12, eaves - 0.12, -0.18),
          up(u + h + 0.12, eaves - 0.12, 0),
        ],
        slate
      )
      const run = Math.hypot(h, tip - eaves)
      for (const s of [-1, 1])
        k.box(
          x + (s * h) / 2,
          (eaves + tip) / 2 - 0.14,
          0.15,
          run,
          0.16,
          0.05,
          black,
          0,
          0,
          -s * Math.atan2(tip - eaves, h)
        )
      sash(k, x, 7.45, 0.62, 1.3, painted)
    }
    for (const u of [9.7, 10.9]) sash(k, u - w / 2, 4.7, 0.82, 1.85, painted)
    for (const u of [13.3, 14.9]) {
      const x = u - w / 2
      k.cyl(x, 6.05, 0.02, 0.32, 0.32, 0.05, '#d8d4ca', 14, Math.PI / 2)
      plainSash(k, x, 5.45, 0, 0.6, 1.2)
      k.box(x, 4.8, 0.05, 0.76, 0.09, 0.16, painted)
    }
    pipe(k, 14.1 - w / 2, eaves)
    pipe(k, link + 0.12 - w / 2, eaves)
    // Canted oriel under the northern gable
    k.at(17.9 - w / 2, 0, 0, 0, () => {
      const ring: Vec2[] = [
        [-1.75, 0],
        [-1.05, 0.75],
        [1.05, 0.75],
        [1.75, 0],
      ]
      const level = (y: number): P3[] => ring.map(([x, z]) => [x, y, z])
      sheet(k, level(4).reverse(), painted)
      sheet(k, level(7), 'metal:#54585a')
      ring.slice(1).forEach(([X, Z], i) => {
        const [x, z] = ring[i],
          long = Math.hypot(X - x, Z - z)
        k.at((x + X) / 2, 0, (z + Z) / 2, Math.atan2(z - Z, X - x), () => {
          k.box(0, 4.45, -0.03, long, 0.9, 0.06, painted)
          panel(k, 0, 5.85, 0, long, 1.9, dark)
          k.box(0, 6.92, 0, long + 0.1, 0.18, 0.14, '#4c3a33')
          const n = i === 1 ? 3 : 1
          for (let j = 0; j <= n; j++)
            k.box((j / n - 0.5) * (long - 0.06), 5.85, 0.02, 0.07, 1.9, 0.06, '#4c3a33')
          k.box(0, 6.2, 0.02, long, 0.06, 0.06, '#4c3a33')
        })
      })
    })

    // Lower part towards Charter House, with a room set back over the shop
    wall(k, at(0, 0), at(link, 0), 4, painted)
    wall(k, at(0, 1.7), at(link, 1.7), 5.3, painted, 3.8)
    sheet(k, [up(0, 3.95, 0), up(link, 3.95, 0), up(link, 3.95, 1.7), up(0, 3.95, 1.7)], 'matte:#6f6d69')
    sheet(k, [up(0, 5.2, 1.5), up(link, 5.2, 1.5), up(link, 8, 6), up(0, 8, 6)], slate)
    sheet(k, [up(link, 4.8, 10.4), up(0, 4.8, 10.4), up(0, 8, 6), up(link, 8, 6)], slate)
    k.at(0, 0, back[1] * 1.7, 0, () => {
      for (const u of [2.4, 5.6]) plainSash(k, u - w / 2 + 0.3, 4.6, 0, 1.3, 1)
    })

    const l = -w / 2
    shopfront(k, l + 0.3, l + 7.6, 'matte:#4c4a48', l + 6.8)
    shopfront(k, l + 7.9, l + 13, 'matte:#2c2927', l + 8.6)
    k.box(l + 14.05, 1.6, 0.03, 1.8, 3.6, 0.08, white)
    k.box(l + 14.05, 1.1, 0.08, 0.92, 2.15, 0.05, '#55605c')
    shopfront(k, l + 15.1, l + 19.9, 'matte:#26352e', l + 15.9)
    k.at(l + 17.2, 0, 0, 0, () => stack(k, 0, -5.2, 9.2, 11.3, painted, 4))
    k.at(l + 9.4, 0, 0, 0, () => stack(k, 0, -5.2, 9.2, 11.2, 'stock:#a1937a', 4))

    // Rear wing on Russell Street
    const a = w - 5.6,
      wing = 14.6
    wall(k, at(w, deep), at(w, wing), 7, painted)
    wall(k, at(w, wing), at(a, wing), 7, painted, 3.3)
    wall(k, at(a, wing), at(a, deep), 7, painted, 3.3)
    const m = (a + w) / 2
    sheet(
      k,
      [up(w + 0.1, 6.95, deep - 1.2), up(w + 0.1, 6.95, wing), up(m, 8.5, wing), up(m, 8.5, deep - 1.2)],
      slate
    )
    sheet(
      k,
      [up(a - 0.1, 6.95, wing), up(a - 0.1, 6.95, deep - 1.2), up(m, 8.5, deep - 1.2), up(m, 8.5, wing)],
      slate
    )
    const [x, z] = at(w, wing),
      [X, Z] = at(a, wing)
    k.tri([x, 7, z], [X, 7, Z], [(x + X) / 2, 8.45, (z + Z) / 2], painted, [
      [0, 0],
      [5.6, 0],
      [2.8, 1.5],
    ])
  })
  // Single-storey rooms behind, and the front to Russell Street
  lid(k, p, 3.45, 'matte:#74726d')
  for (const i of [2, 3]) {
    fronted(k, site, i, (w) => {
      wall(k, [-w / 2, 0], [w / 2, 0], 3.6, i === 2 ? painted : 'stock:#b39a72')
      if (i === 3) return
      const l = -w / 2
      k.box(l + 4, 3.36, 0.1, 7.9, 0.66, 0.18, '#d9d8d2')
      for (const u of [1.7, 3.9]) {
        k.box(l + u, 1.75, 0.02, 1.6, 2.1, 0.06, white)
        panel(k, l + u, 1.75, 0.055, 1.44, 1.94, dark)
      }
      k.box(l + 6.5, 1.1, 0.03, 1, 2.2, 0.06, '#5b6260')
      for (const u of [1.4, 3.6, 6.1, 8.2]) sash(k, l + u, 4.7, 0.85, 1.75, painted)
      for (const u of [10.8, 13]) sash(k, l + u, 4.5, 0.85, 1.5, painted)
      for (const u of [10.5, 13.6]) sash(k, l + u, 1, 1.1, 1.4, painted)
      pipe(k, l + 9.3, 6.9)
    })
  }
}
