import type { Kit } from '../kit'
import { sheet } from './placeParts'
import { courts, grid, onFace, tint, type UV } from './rayDolbyPlan'
import { finned, joints, panels, plate, ribbon, type Opening } from './rayDolbyNorthWing'

// The three courts of the Ray Dolby Centre. The raised middle court follows a
// photograph in the Concrete Centre case study (2025): ribbon windows on both
// long sides below a deep shelf, clear glass with slim white fins at the end,
// and evergreen planting. The plans and section in the Architects' Journal
// (September 2025) give the narrow west windows, the paving and the positions of
// the trees. The long sides of the other two courts are estimates.

const white = 'metal:#e3e6e5'
const storeys = [0, 3.65, 7.5, 12.3]
/** Sill and head of a ribbon above each floor. The two upper storeys are taller. */
const bandsOf = (floor: number, top: number) =>
  storeys.flatMap((y, i) => {
    if (y < floor || y + 3 > top) return []
    const [sill, height] = [
      [0.85, 2.3],
      [0.95, 2.35],
      [0.9, 3.6],
      [0.9, 2.3],
    ][i]
    return y + sill + height < top - 0.5 ? [{ y: y + sill, h: height }] : []
  })

/** A small tree with several stems and light, open foliage. */
function sapling(k: Kit, u: number, v: number, y: number, height: number, leaf: string, seed: number) {
  const x = u,
    z = -v,
    spread = height * 0.2
  for (let i = 0; i < 3; i++) {
    const a = seed + i * 2.1,
      dx = Math.cos(a) * spread,
      dz = Math.sin(a) * spread
    k.rod(x, y - 0.1, z, x + dx, y + height * 0.72, z + dz, 0.045, 'matte:#b9ada0', 4)
    k.ball(
      x + dx * 1.2,
      y + height * (0.55 + 0.14 * i),
      z + dz * 1.2,
      spread * (1.05 - i * 0.12),
      height * 0.15,
      spread * 0.95,
      leaf
    )
  }
}

/** Mixed low planting in a rectangle on the building grid. */
function bed(k: Kit, u: [number, number], v: [number, number], y: number, seed: number) {
  const tints = ['grass:#4f6b38', 'grass:#6f8746', 'grass:#3f5a35', 'grass:#94a04a', 'grass:#6d5a48']
  const n = Math.max(1, Math.round((u[1] - u[0]) / 1.15)),
    m = Math.max(1, Math.round((v[1] - v[0]) / 1.15))
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const s = (i * 7 + j * 11 + seed) % 10,
        h = 0.4 + s * 0.06
      k.cyl(
        u[0] + ((i + 0.5 + ((s % 3) - 1) * 0.14) * (u[1] - u[0])) / n,
        y + h / 2,
        -(v[0] + ((j + 0.5 + ((s % 4) - 1.5) * 0.12) * (v[1] - v[0])) / m),
        0.24,
        0.62,
        h,
        tints[(i * 3 + j * 5 + seed) % tints.length],
        6
      )
    }
}

const flat = (k: Kit, u: [number, number], v: [number, number], y: number, finish: string) =>
  sheet(
    k,
    [
      [u[0], y, -v[1]],
      [u[0], y, -v[0]],
      [u[1], y, -v[0]],
      [u[1], y, -v[1]],
    ],
    finish
  )

export function rayDolbyCourts(k: Kit) {
  for (const { u, v, floor, tops } of courts) {
    const [s, n] = u,
      [e, w] = v
    const low = floor - 0.05
    const side = (a: UV, b: UV, paint: (width: number) => void) => onFace(k, { a, b }, paint)

    // Offices on both long sides.
    for (const [a, b, top] of [
      [[s, e], [s, w], tops.south],
      [[n, w], [n, e], tops.north],
    ] as [UV, UV, number][])
      side(a, b, (width) => {
        const rows = bandsOf(floor, top).map(({ y, h }): Opening => ({ x: 0, y, h, w: width - 1.5 }))
        panels(k, [-width / 2, width / 2], [low, top], rows)
        for (const row of rows) ribbon(k, row, { flat: true })
        const upper = rows.at(-1)
        if (upper) k.box(0, upper.y + upper.h + 0.16, 0.3, width, 0.3, 0.6, tint.concrete)
        joints(k, [-width / 2, width / 2], [low, top], [], 7.2, rows)
      })

    // Glass passage or atrium on the avenue side.
    side([n, e], [s, e], (width) => {
      finned(
        k,
        width,
        [low, tops.east - 0.4],
        storeys.filter((y) => y > floor && y < tops.east - 1),
        { count: Math.round(width / 1.8), reach: 0.3, fin: white }
      )
      const x = -width / 2 + (2.5 * width) / Math.round(width / 1.8)
      k.box(x, floor + 1.25, -0.02, 1.3, 2.5, 0.08, white)
      k.box(x, floor + 1.2, 0.03, 1.06, 2.3, 0.04, tint.ribbon)
    })

    // Narrow west windows, one to each 3.6 m.
    side([s, w], [n, w], (width) => {
      const count = Math.round(width / 3.55),
        rows = bandsOf(floor, tops.west)
      const slots = rows.flatMap(({ y }) =>
        Array.from({ length: count }, (_, i) => ({ x: ((i + 0.5) / count - 0.5) * width, y, w: 0.85, h: 2.1 }))
      )
      panels(k, [-width / 2, width / 2], [low, tops.west], slots, 0.25)
      for (const { x, y, w, h } of slots) {
        plate(k, x, y, -0.25, w, h, tint.ribbon)
        plate(k, x + 0.72, y, 0.012, 0.5, h, 'metal:#c9cac6')
      }
      joints(
        k,
        [-width / 2, width / 2],
        [low, tops.west],
        storeys.filter((y) => y > floor && y < tops.west),
        width / count
      )
    })

    grid(k, () => {
      const y = floor + 0.02
      flat(k, [s, n], [e, w], y, tint.paving)
      if (floor) {
        // Two low mounds, a path along the north side and shrubs near the glass.
        flat(k, [s + 1.4, n - 2.6], [e + 5, w - 1.6], y + 0.03, 'grass:#8a9c58')
        for (const [i, c] of [e + 12.2, w - 10.5].entries()) {
          const ring = Array.from({ length: 9 }, (_, j) => {
            const a = (j * Math.PI * 2) / 9,
              r = 1 + 0.16 * Math.sin(j * 2.6 + i)
            return [s + 9 + Math.cos(a) * 6.3 * r, -(c + Math.sin(a) * 6.6 * r)]
          })
          ring.forEach(([a, b], j) => {
            const [p, q] = ring[(j + 1) % 9]
            sheet(
              k,
              [
                [s + 9, y + 0.75, -c],
                [p, y + 0.032, q],
                [a, y + 0.032, b],
              ],
              'grass:#7d9350'
            )
          })
          for (const [j, [a, b]] of [
            [-3, 1.5],
            [1.9, 1.2],
            [0.6, -2.6],
          ].entries())
            sapling(
              k,
              s + 9 + a,
              c + b,
              y + 0.4,
              4.3 + j * 0.4,
              j === 1 ? 'grass:#a3a953' : 'grass:#7c9a4a',
              i + j
            )
        }
        bed(k, [s + 2, n - 3], [e + 5.4, e + 8.2], y, 3)
      } else if (w - e > 30) {
        flat(k, [s + 1.3, n - 1.3], [e + 1.8, w - 1.3], y + 0.03, 'grass:#7f9654')
        for (const [j, [a, b]] of [
          [7.7, 29.7],
          [7.7, 26],
          [3, 18.9],
          [4.3, 10.9],
          [4.3, 7.1],
        ].entries())
          sapling(k, s + a, e + b, y, 5.2 + (j % 3) * 0.5, j % 2 ? 'grass:#7a9a4d' : 'grass:#8ea658', j)
        bed(k, [n - 4.6, n - 1.6], [e + 3, w - 3], y, 1)
      } else {
        flat(k, [s + 1.5, s + 8.3], [e + 3.4, w - 1.6], y + 0.03, 'grass:#7f9654')
        flat(k, [s + 10.2, n - 1.5], [e + 5.4, w - 1.6], y + 0.03, 'grass:#7f9654')
        for (const [j, [a, b]] of [
          [5.4, 6.6],
          [5.3, 11.2],
          [5.4, 15.8],
          [12.5, 12.3],
          [12.4, 16.7],
        ].entries())
          sapling(k, s + a, e + b, y, 4.6 + (j % 3) * 0.6, j % 2 ? 'grass:#7a9a4d' : 'grass:#8ea658', j + 2)
        bed(k, [s + 1.8, s + 3.8], [e + 3.8, w - 2], y, 5)
      }
    })
  }
}
