import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { flat, onSite, sides, wall } from '../regional/hillsVillas'
import { foot, gault, hood, roundLight, row, slate, stone } from '../regional/pantonSouthParts'
import { pitched } from '../regional/placeParts'
import { length } from '../streetPlan'
import type { BuildingDetail } from './types'

// First Church of Christ, Scientist. It was built as a Primitive Methodist
// chapel and opened on 14 May 1866.
// Front, October 2025, with the history of the chapel:
// https://www.myprimitivemethodists.org.uk/content/chapels/cambridgeshire/a-g-cambridgeshire/cambridge-panton-street-primitive-methodist-chapel
// Slopes and ridge: Environment Agency 1 m lidar, December 2019. The front
// opening sizes are scaled from the photograph. The north side windows and the
// rear wall are estimated.
const eaves = 6.9,
  ridge = 11.15,
  shoulder = 8.2,
  apex = 11.45,
  half = 3.55
const course = 'stone:#a3946f',
  dark = 'matte:#2b2e30'

/** Two round-headed lights in one stone surround. */
const pair = (x: number, y: number, h: number) => [-0.39, 0.39].map((u) => roundLight(x + u, y, 0.56, h))

function front(k: Kit, w: number, base: number) {
  const e = w / 2,
    outline: Vec2[] = [
      [-e, base],
      [e, base],
      [e, shoulder],
      [half, shoulder],
      [0, apex],
      [-half, shoulder],
      [-e, shoulder],
    ]
  const lights = [-3.1, 3.1].flatMap((x) => [...pair(x, 1.55, 1.98), ...pair(x, 4.98, 1.95)])
  const triplet: [number, number][] = [
    [-0.75, 1.8],
    [0, 2.27],
    [0.75, 1.8],
  ]
  wall(k, outline, gault, [
    ...lights,
    ...triplet.map(([x, h]) => roundLight(x, 6.4, 0.54, h)),
    { ring: ringOf(0, 9.85, 0.24), deep: 0.12, frame: dark },
  ])
  for (const x of [-3.1, 3.1])
    for (const [y, h] of [
      [1.55, 1.98],
      [4.98, 1.95],
    ]) {
      for (const u of [-0.39, 0.39]) hood(k, x + u, y, 0.56, h, 0.11, stone)
      flat(k, x - 0.11, x + 0.11, y, y + h - 0.2, 0.012, stone)
      k.box(x, y - 0.06, 0.04, 1.9, 0.12, 0.2, stone)
    }
  for (const [x, h] of triplet) hood(k, x, 6.4, 0.54, h, 0.13, stone)
  for (const s of [-1, 1]) flat(k, s * 0.375 - 0.1, s * 0.375 + 0.1, 6.4, 7.9, 0.012, stone)
  k.box(0, 6.3, 0.05, 2.6, 0.14, 0.22, stone)
  k.box(0, 5.7, 0.02, 2.6, 0.78, 0.07, stone)
  k.sign(0, 5.7, 0.062, 2.3, 0.5, '18      66', '#d3c6a8', '#8d7d5c', 0, {
    height: 0.5,
    border: false,
    weight: 500,
  })
  for (const s of [-1, 1]) {
    // Cornice from the corner to the triplet, and the coping of the shoulder
    k.box((s * (e + 1.25)) / 2, 7.86, 0.05, e - 1.25, 0.16, 0.14, course)
    k.box(s * (e - 0.16), 3.9, 0.02, 0.32, 7.7, 0.08, gault)
    k.box((s * (e + half)) / 2, 7.5, -0.17, e - half, 1.4, 0.3, gault)
    k.box((s * (e + half)) / 2, shoulder + 0.05, -0.14, e - half + 0.12, 0.14, 0.48, stone)
    const rise = apex - shoulder,
      run = Math.hypot(rise, half)
    k.box(
      (s * half) / 2,
      shoulder + rise / 2,
      -0.14,
      run + 0.16,
      0.24,
      0.48,
      stone,
      0,
      0,
      -s * Math.atan2(rise, half)
    )
  }
  porch(k, base)
}
const ringOf = (x: number, y: number, r: number): Vec2[] =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2
    return [x + r * Math.cos(a), y + r * Math.sin(a)]
  })

/** Brick porch with a flat top, over three steps. */
function porch(k: Kit, base: number) {
  const [w, d, h, floor] = [3.3, 1.1, 4.5, 0.45]
  k.at(0, 0, d, 0, () => {
    wall(k, [-w / 2, w / 2, base, h], gault, [
      {
        ...roundLight(0, floor, 1.72, 3.1),
        deep: 0.75,
        glass: 'glass:#2c363c',
        frame: dark,
        cols: [0.24, 0.76],
        rows: [0.7],
      },
    ])
    hood(k, 0, floor, 1.72, 3.1, 0.24, course)
    for (const s of [-1, 1]) k.box(s * 1.1, 2.68, 0.03, 0.46, 0.12, 0.1, stone)
    for (let i = 0; i < 3; i++)
      k.box(0, (floor - i * 0.15 + base) / 2, 0.15 + i * 0.3, 2.1, floor - i * 0.15 - base, 0.3, stone)
  })
  for (const s of [-1, 1])
    k.at((s * w) / 2, 0, d / 2, (s * Math.PI) / 2, () => flat(k, -d / 2, d / 2, base, h, 0, gault))
  k.box(0, h + 0.06, d / 2, w + 0.24, 0.2, d + 0.22, course)
}

const model: BuildingDetail = {
  id: 'w172026946',
  name: 'First Church of Christ, Scientist',
  view: [516.6, 918.6, 501.9, 919.9, 4],
  wall: gault,
  roof: slate,
  eaves,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 4) return false
    const w = length(p[1], p[2]),
      d = length(p[2], p[3]),
      base = foot(k)
    onSite(k, p[1], p[2], () =>
      k.at(w / 2, 0, 0, 0, () => {
        front(k, w, base)
        sides(k, [-w / 2, w / 2], [-d, 0], (s, which) => {
          if (which === 'front') return
          k.at(-s / 2, 0, 0, 0, () =>
            wall(
              k,
              [0, s, base, eaves],
              gault,
              which === 'right'
                ? [1.5, 4.5].flatMap((y) => row(s, 5, 0.8, (x) => roundLight(x, y, 0.8, 1.9)))
                : []
            )
          )
        })
        k.at(0, 0, -d / 2 - 0.15, Math.PI / 2, () =>
          pitched(k, {
            w: d / 2 - 0.15,
            d: w / 2,
            eaves,
            ridge,
            finish: slate,
            wall: gault,
            over: 0.2,
            verge: 0.06,
            trim: course,
          })
        )
      })
    )
    return true
  },
}
export default model
