import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { bars, pane, plane } from './girtonGreen'
import { along, cycleStand, type P3 } from './placeParts'

// Furniture and young trees in the grounds of Girton Green, from the operator's
// street and courtyard views and Hugh Venables, 1 September 2012, CC BY-SA 2.0.
// https://www.geograph.org.uk/photo/3154159
// Sizes are estimated from the photographs, in metres.
const galvanised = 'metal:#c3c8ca',
  timber = 'matte:#a06f4e',
  aged = 'matte:#a79f8d',
  stem = '#75695a'

const leaf = {
  slim: { core: ['#86a95b', '#7d9f55', '#8fb163'], tints: ['#c3d0a4', '#a5ba8a', '#d0d69c'] },
  round: { core: ['#6b8c4f', '#749556'], tints: ['#a9bb86', '#93ad7f', '#b9c495'] },
  golden: { core: ['#b4c13f', '#a9b83a'], tints: ['#eef07a', '#dbe667', '#f4f096'] },
  birch: { core: ['#7d9a55'], tints: ['#b3c48c', '#c5d19c', '#9fb57f'] },
}

/** Young tree below 7 m: an uneven core inside a coat of leaf sprays. */
export function youngTree(
  k: Kit,
  [x, z]: Vec2,
  height: number,
  crown: number,
  kind: keyof typeof leaf,
  seed: number
) {
  const next = rng(Math.round(x * 61 + z * 17 + 900000)),
    { core, tints } = leaf[kind],
    slim = kind === 'slim',
    foot = slim ? 0.16 : 0.34
  /** Half width of the crown at this share of the height. */
  const wide = (v: number) => {
    const t = Math.min(1, Math.max(0, (v - foot + 0.02) / (1.02 - foot)))
    return (crown / 2) * Math.sin(Math.PI * t ** (slim ? 0.72 : 0.86)) ** (slim ? 0.8 : 0.65)
  }
  terrain(k, () =>
    k.at(x, 0, z, seed, () => {
      const bark = kind === 'birch' ? '#d8d3c8' : stem
      k.cyl(0, height * 0.24, 0, 0.045, 0.075, height * 0.56, bark, 7)
      if (kind !== 'birch') {
        const stops = [0, 0.18, 0.42, 0.66, 0.86, 0.98].map((t) => foot + t * (1 - foot))
        stops.slice(1).forEach((v, i) => {
          const u = stops[i],
            thin = slim ? 0.5 : 0.42
          k.cyl(
            (next() - 0.5) * 0.14,
            (height * (u + v)) / 2,
            (next() - 0.5) * 0.14,
            Math.max(0.03, wide(v) * thin),
            Math.max(0.03, wide(u) * thin),
            height * (v - u) + 0.05,
            'grass:' + core[i % core.length],
            7
          )
        })
      }
      const n = Math.round(slim ? 150 : 40 + crown * (kind === 'birch' ? 40 : 44))
      for (let i = 0; i < n; i++) {
        const v = foot + (1 - foot) * next() ** (slim ? 1.15 : 0.95),
          turn = next(Math.PI * 2),
          size = (slim ? 0.25 : kind === 'birch' ? 0.18 : 0.34) + next(0.17),
          out = wide(v) * (0.5 + next(0.46))
        k.at(Math.sin(turn) * out, height * v, Math.cos(turn) * out, turn + next(1.2) - 0.6, () => {
          const tint = 'xuLeaves:' + tints[i % tints.length],
            lean = slim ? 0.6 : 0.95
          const a: P3 = [-size * 0.7, -size, 0],
            c: P3 = [size * 0.7, size * 0.9, size * lean]
          k.tri(a, [size * 0.7, -size, 0], c, tint, [
            [0.13, 0.05],
            [0.875, 0.05],
            [0.875, 0.98],
          ])
          k.tri(a, c, [-size * 0.7, size * 0.9, size * lean], tint, [
            [0.13, 0.05],
            [0.875, 0.98],
            [0.13, 0.98],
          ])
        })
      }
    })
  )
}

/** Pale grey railings. The bars run past both rails to a level top. */
export function flatRailings(k: Kit, line: Vec2[], height = 1.2) {
  along(k, line, 2.7, (size, _, last) => {
    for (const y of [0.16, height - 0.13]) k.box(0, y, 0, size, 0.05, 0.03, galvanised)
    bars(k, -size / 2 + 0.11, size / 2 - 0.11, 0.05, height - 0.05, 0, 0.115, galvanised, 0.022)
    for (const x of last ? [-size / 2, size / 2] : [-size / 2])
      k.box(x, height / 2, 0, 0.055, height + 0.12, 0.055, galvanised)
  })
}

/** Post top lantern under a wide shallow disc. */
export function discLamp(k: Kit, [x, z]: Vec2, height = 4.8) {
  terrain(k, () =>
    k.at(x, 0, z, 0, () => {
      k.cyl(0, 0.55, 0, 0.07, 0.08, 1.3, galvanised, 10)
      k.cyl(0, height / 2 + 0.6, 0, 0.045, 0.06, height - 1.2, galvanised, 8)
      k.cyl(0, height + 0.06, 0, 0.1, 0.07, 0.14, galvanised, 10)
      k.cyl(0, height + 0.32, 0, 0.13, 0.1, 0.4, 'glass:#dfe6e4', 10)
      k.cyl(0, height + 0.55, 0, 0.12, 0.44, 0.06, galvanised, 16)
      k.cyl(0, height + 0.5, 0, 0.44, 0.42, 0.03, '#d5d9da', 16)
    })
  )
}

export function bollardLight(k: Kit, [x, z]: Vec2) {
  terrain(k, () =>
    k.at(x, 0, z, 0, () => {
      k.cyl(0, 0.24, 0, 0.085, 0.085, 0.64, 'metal:#7d8488', 10)
      k.cyl(0, 0.68, 0, 0.07, 0.07, 0.26, 'glass:#dfe6e4', 10)
      k.cyl(0, 0.83, 0, 0.09, 0.09, 0.05, 'metal:#7d8488', 10)
    })
  )
}

/** Clear curved shelter over stands, open towards local -Z. */
export function curvedShelter(k: Kit, w: number, d: number) {
  const steps = 6,
    h = 2.05
  // A quarter ellipse from the foot at the back to the top at the open side.
  const at = (i: number): Vec2 => {
    const a = (i / steps) * (Math.PI / 2)
    return [0.12 + (h - 0.12) * Math.sin(a), d / 2 - d * (1 - Math.cos(a))]
  }
  for (const x of [-w / 2, 0, w / 2]) {
    for (let i = 0; i < steps; i++) {
      const [y, z] = at(i),
        [Y, Z] = at(i + 1)
      k.rod(x, y, z, x, Y, Z, 0.03, galvanised, 6)
    }
    k.rod(x, -0.1, -d / 2, x, h, -d / 2, 0.035, galvanised, 8)
    k.rod(x, -0.1, d / 2, x, 0.14, d / 2, 0.03, galvanised, 6)
  }
  for (const i of [0, 2, 4, steps]) {
    const [y, z] = at(i)
    k.rod(-w / 2, y, z, w / 2, y, z, 0.022, galvanised, 5)
  }
  for (let i = 0; i < steps; i++) {
    const [y, z] = at(i),
      [Y, Z] = at(i + 1),
      sheet: P3[] = [
        [-w / 2, y, z],
        [w / 2, y, z],
        [w / 2, Y, Z],
        [-w / 2, Y, Z],
      ]
    plane(k, sheet, 'plateGlass:#dbe6e8')
  }
  for (let i = 0; i < 5; i++) cycleStand(k, (i - 2) * 1.1, 0, galvanised)
}

/** Weathered pergola along local X, with a vine over most of it. */
export function vinePergola(k: Kit, long: number, half: number) {
  for (let i = 0; i < 4; i++)
    for (const s of [-1, 1]) k.box((i / 3 - 0.5) * long, 1.05, s * half, 0.12, 2.4, 0.12, aged)
  for (const s of [-1, 1]) k.box(0, 2.26, s * half, long + 0.5, 0.16, 0.06, aged)
  for (let i = 0; i < 9; i++) k.box((i / 8 - 0.5) * (long + 0.2), 2.4, 0, 0.05, 0.14, half * 2 + 0.7, aged)
}

/** Hexagonal timber summer house with a tiled hat and one open side towards +Z. */
export function summerHouse(k: Kit, r = 1.55) {
  const w = 2 * r * Math.tan(Math.PI / 6)
  k.cyl(0, 0.02, 0, r * 1.12, r * 1.12, 0.14, 'stone:#c9c0b0', 6, 0, Math.PI / 6)
  for (let i = 0; i < 6; i++)
    k.at(0, 0, 0, (i * Math.PI) / 3, () =>
      k.at(0, 0, r, 0, () => {
        k.box(-w / 2, 1.1, 0, 0.11, 2.2, 0.11, timber)
        k.box(0, 2.14, 0, w, 0.12, 0.08, timber)
        if (!i) return
        k.box(0, 0.5, 0, w - 0.1, 0.92, 0.05, timber)
        for (let j = 1; j < 6; j++)
          for (const z of [0.028, -0.028]) k.box(0, 0.06 + j * 0.15, z, w - 0.12, 0.012, 0.006, 'matte:#7a523a')
        k.box(0, 0.99, 0, w, 0.07, 0.09, timber)
        // Trellis above the boards
        const n = 4,
          pitch = (w - 0.12) / n
        for (let j = 0; j < n; j++) {
          const x = (j + 0.5) * pitch - (w - 0.12) / 2
          for (const s of [-1, 1])
            k.rod(x - (s * pitch) / 2, 1.05, 0, x + (s * pitch) / 2, 1.05 + 1.02, 0, 0.014, timber, 4)
        }
      })
    )
  const out = r * 1.36,
    rim = (i: number): P3 => {
      const a = ((i + 0.5) * Math.PI) / 3
      return [(Math.sin(a) * out) / 0.866, 2.12, (Math.cos(a) * out) / 0.866]
    }
  for (let i = 0; i < 6; i++) {
    plane(k, [rim(i), rim(i + 1), [0, 3.15, 0]], 'slate:#e0a68a')
    plane(
      k,
      [rim(i), rim(i + 1), [0, 2.16, 0]].map(([x, y, z]): P3 => [x, y - 0.03, z]).reverse() as P3[],
      timber
    )
    k.rod(...rim(i), 0, 3.17, 0, 0.035, 'matte:#8a6049', 5)
  }
}

/** Slatted garden bench facing local +Z. */
export function bench(k: Kit, paint = 'matte:#b9c4bd') {
  for (const s of [-1, 1]) {
    k.box(s * 0.72, 0.3, 0.2, 0.06, 0.62, 0.06, paint)
    k.box(s * 0.72, 0.43, -0.2, 0.06, 0.92, 0.06, paint)
    k.box(s * 0.72, 0.62, 0, 0.07, 0.05, 0.52, paint)
  }
  for (let i = 0; i < 4; i++) k.box(0, 0.42, -0.15 + i * 0.12, 1.44, 0.03, 0.09, paint)
  for (let i = 0; i < 3; i++) k.box(0, 0.58 + i * 0.14, -0.21, 1.44, 0.08, 0.03, paint)
}

/** Dark woven table and four chairs beside a furled cream parasol. */
export function terraceTable(k: Kit) {
  const weave = 'matte:#3a3430'
  k.box(0, 0.7, 0, 0.9, 0.05, 0.9, weave)
  k.box(0, 0.35, 0, 0.5, 0.66, 0.5, weave)
  for (let i = 0; i < 4; i++)
    k.at(0, 0, 0, (i * Math.PI) / 2, () => {
      k.box(0, 0.22, 0.78, 0.5, 0.42, 0.46, weave)
      k.box(0, 0.62, 0.99, 0.5, 0.5, 0.06, weave)
    })
  k.rod(0, 0, 0, 0, 2.35, 0, 0.022, timber, 6)
  k.cyl(0, 1.75, 0, 0.05, 0.16, 1.05, 'matte:#ece2c8', 8)
}

export function birdBath(k: Kit) {
  const stone = 'stone:#cdbfa8'
  k.cyl(0, 0.05, 0, 0.2, 0.22, 0.14, stone, 8)
  k.cyl(0, 0.42, 0, 0.09, 0.13, 0.66, stone, 8)
  k.cyl(0, 0.8, 0, 0.3, 0.14, 0.13, stone, 12)
  k.cyl(0, 0.868, 0, 0.24, 0.24, 0.01, 'glass:#6d7d80', 12)
}

/** Timber sleepers round a raised bed on each length of a line. */
export function planter(k: Kit, line: Vec2[], depth = 0.95, height = 0.5) {
  line.slice(1).forEach((b, i) => {
    const a = line[i]
    terrain(k, () =>
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
        const w = length(a, b) + (i ? 0.3 : 0)
        k.box(0, height / 2 - 0.05, 0, w, height + 0.1, depth, 'matte:#4c4540')
        for (const s of [-1, 1]) pane(k, 0, height / 2, (s * depth) / 2 + 0.006 * s, w, 0.02, 'matte:#37322e')
        k.box(0, height + 0.02, 0, w - 0.14, 0.05, depth - 0.16, 'aggregate:#5d4a3a')
      })
    )
  })
}
