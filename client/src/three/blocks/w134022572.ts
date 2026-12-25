import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { sheet, walls } from '../regional/placeParts'
import { level, sides, slab, slopes, type Plan } from '../regional/tennisCourtWall'
import { yawOf } from '../streetPlan'
import { masonry, opening, panel } from './botolphMasonry'
import type { BuildingDetail } from './types'

// MRC Toxicology Unit in the Gleeson Building, refitted laboratories in use since March
// 2018. White panelled front, dark ground floor and slate roof from the Pharmacology
// forecourt: N Chadwick, 27 October 2013, https://www.geograph.org.uk/photo/3860551
// Upper storeys above Browns: Geograph photo 6535877. Wall and roof heights: Environment
// Agency 1 m survey, on the mapped outline. The brick front to the yard, the roller
// door, the back and all parts out of sight of both photographs are estimates.
const cladding = 'matte:#e4e5e2',
  rib = 'matte:#cfd2d0',
  white = 'matte:#f0f0ec',
  brick = 'stock:#c8b48c',
  slate = 'slate:#a3a19f',
  dark = 'matte:#3a3d40',
  glass = 'glass:#4c5d6b',
  shade = 'glass:#26313a',
  felt = 'matte:#77797a',
  steel = 'metal:#c4c8c8'
const eaves = 12.8, // Yard front
  south = 10.5, // Wing towards the forecourt
  soffit = 3.9

/** A band of white-framed windows in groups of four lights. */
function band(k: Kit, w: number, [y, Y]: Vec2, group = 4.1) {
  const n = Math.max(1, Math.round(w / group)),
    wide = w / n
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * wide - w / 2,
      l = wide - 0.5
    panel(k, x, (y + Y) / 2, 0.02, l, Y - y, glass)
    for (let j = 0; j <= 4; j++) k.box(x + (j / 4 - 0.5) * l, (y + Y) / 2, 0.04, 0.07, Y - y, 0.07, white)
    for (const v of [y, Y, y + 0.68 * (Y - y)])
      k.box(x, v, 0.045, l + 0.07, v === y || v === Y ? 0.09 : 0.05, 0.08, white)
  }
}

/** White panels with fine ribs and two bands of windows. */
function panelled(k: Kit, w: number, low: number) {
  panel(k, 0, (low + south) / 2, 0, w, south - low, cladding)
  for (let i = 1, n = Math.round(w / 0.62); i < n; i++)
    panel(k, (i / n - 0.5) * w, (low + south) / 2, 0.008, 0.035, south - low, rib)
  if (w > 3) for (const y of [4.95, 8.35] as const) band(k, w - 0.4, [y, y + 1.55])
  k.box(0, south + 0.03, 0.08, w + 0.16, 0.22, 0.2, dark)
}

/** Buff brick with rows of plain white windows. */
function plain(
  k: Kit,
  w: number,
  base: number,
  top: number,
  sills: number[],
  bays: number[],
  skip = (_: number, _y: number) => false
) {
  const holes = sills.flatMap((y) =>
    bays.filter((x) => !skip(x, y)).map((x) => opening(x, 1.5, y, y + 1.4, 0.12))
  )
  masonry(k, w, base, top, brick, holes, '#dcdbd3')
  for (const { x, sill } of holes) {
    const y = sill + 0.7
    panel(k, x, y, -0.11, 1.5, 1.4, glass)
    for (const s of [-1, 1]) {
      panel(k, x + s * 0.71, y, -0.07, 0.08, 1.4, white)
      panel(k, x, y + s * 0.66, -0.07, 1.34, 0.08, white)
    }
    panel(k, x, y, -0.07, 0.07, 1.24, white)
    k.box(x, sill - 0.04, 0.03, 1.64, 0.08, 0.14, 'stone:#cfc4aa')
  }
  k.box(0, top + 0.04, -0.1, w + 0.1, 0.16, 0.36, 'stone:#cbbfa4')
}
const row = (w: number, pitch = 3) => {
  const n = Math.max(1, Math.floor((w - 0.8) / pitch))
  return Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * pitch)
}

/** Glazed storey with white posts, set back behind a slate edge. */
const lantern = (k: Kit, plan: Plan, low: number, high: number) =>
  sides(k, plan, (w) => {
    panel(k, 0, (low + high) / 2, 0, w, high - low, glass)
    const n = Math.max(2, Math.round(w / 1.25))
    for (let i = 0; i <= n; i++)
      k.box((i / n - 0.5) * w, (low + high) / 2, 0.02, i % 4 ? 0.07 : 0.16, high - low, 0.08, white)
    for (const y of [low + 0.12, high - 0.1]) k.box(0, y, 0.025, w + 0.05, 0.24, 0.08, white)
  })

const model: BuildingDetail = {
  id: 'w134022572',
  name: 'MRC Toxicology Unit',
  aliases: ['Gleeson Building'],
  view: [351.5, 531.6, 334.5, 534.2, 7],
  wall: cladding,
  roof: slate,
  eaves,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 14) return false
    walls(k, site, eaves, ({ w }, base, i) => {
      if (i === 9) {
        // Yard front. The roller door takes the place of two ground-floor windows.
        const x = 7.05
        plain(k, w, base, eaves, [1.3, 5.1, 8.9], row(w), (at, y) => y < 2 && Math.abs(at - x) < 2.3)
        k.box(x, 1.5, 0.03, 3.3, 3.3, 0.06, 'metal:#6c7072')
        for (let j = 0; j < 13; j++) k.box(x, 0.14 + j * 0.235, 0.075, 3, 0.2, 0.05, 'metal:#a9aeae')
      } else if (i === 10) plain(k, w, base, eaves, [1.3, 5.1, 8.9], row(w))
      else if (i === 7 || i === 8) {
        plain(k, w, base, eaves, i === 7 ? [5.1, 8.9] : [], row(w))
        if (i === 7) k.box(0.4, 1.4, 0.04, 1.3, 2.5, 0.06, dark)
      } else if (i > 10 || i === 0) plain(k, w, base, 6, w > 9 ? [1.4] : [], row(w, 4.2))
      else if (i === 1 || i === 2) {
        panel(k, 0, (base + soffit) / 2, 0, w, soffit - base, brick)
        panelled(k, w, soffit)
      } else panelled(k, w, soffit)
    })
    const [a, b] = [site.points[9], site.points[10]]
    // X follows the yard front to the north. The building lies behind it.
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      // Recessed ground floor below the white front, and its posts
      const [l, r, back] = [-28.55, -5.95, -3]
      k.at((l + r) / 2, 0, back, 0, () => {
        const w = r - l,
          door = -7.1
        panel(k, 0, (soffit + 0.3) / 2, 0, w, soffit - 0.3, shade)
        for (let x = -w / 2 + 0.1; x < w / 2; x += 1.55)
          if (Math.abs(x - door) > 1.2) k.box(x, 2.2, 0.03, 0.07, 3.4, 0.07, dark)
        for (const y of [1.75, 3.2]) k.box(0, y, 0.03, w, 0.07, 0.07, dark)
        k.box(0, 0.8, 0.05, w, 1.1, 0.1, 'matte:#8d8f8c')
        // Glazed doors on the level of the forecourt
        const y = 1.02
        k.box(door, y + 1.25, 0.12, 2.3, 2.6, 0.08, steel)
        for (const s of [-1, 1]) {
          k.box(door + s * 0.5, y + 1.18, 0.17, 0.92, 2.3, 0.04, 'glass:#6b8290')
          k.rod(door + s * 0.12, y + 0.8, 0.22, door + s * 0.12, y + 1.5, 0.22, 0.018, steel, 6)
        }
        k.sign(door, y + 2.72, 0.17, 2.2, 0.26, 'MRC Toxicology Unit', '#2f3437', '#f0f0ec', 0, {
          font: 'Arial,sans-serif',
          weight: 500,
          height: 0.6,
          border: false,
        })
      })
      const under = (x: number, X: number, front: number) =>
        sheet(
          k,
          [
            [x, soffit, back],
            [X, soffit, back],
            [X, soffit, front],
            [x, soffit, front],
          ],
          'matte:#c9cbc8'
        )
      under(l, -22.5, 0.2)
      under(-22.5, r, -1.1)
      // End walls of the recess. The outer face at the south end is a wall of the outline.
      const end = (x: number, near: number, far: number) =>
        sheet(
          k,
          [
            [x, 0.2, near],
            [x, 0.2, far],
            [x, soffit, far],
            [x, soffit, near],
          ],
          brick
        )
      end(r, -1.15, back)
      end(r - 0.02, back, -1.15)
      end(l + 0.02, 0, back)
      for (const [x, z] of [
        [-28.35, -0.2],
        [-25.6, -0.1],
        [-22.75, -0.2],
        [-18.4, -1.4],
        [-14.3, -1.4],
        [-10.2, -1.4],
        [-6.2, -1.4],
      ])
        k.box(x, 2.1, z, 0.32, 3.7, 0.32, 'matte:#b9bcb8')

      // South wing: slate edge, glazed storey and hipped roof
      const wing: Plan = [-28.7, -6, -19.95, 0.15],
        storey: Plan = [-26.3, -6, -17.6, -3.2]
      slopes(k, wing, south + 0.12, [-26.2, -6, -17.5, -3.1], 11.3, slate)
      // The slates run straight on where the front below them steps back.
      slab(k, [-22.45, -5.95], [south - 0.08, south + 0.14], [-0.02, 0.18], dark)
      slab(k, [-22.45, -5.95], [south, south + 0.1], [-1.2, -0.02], cladding)
      lantern(k, storey, 11.2, 14)
      slab(k, [-26.9, -5.9], [13.98, 14.12], [-18.2, -2.6], white)
      slopes(k, [-27, -5.8, -18.3, -2.5], 14.1, [-19.5, -6, -10.5, -10.3], 17, slate)

      // Main part: two tiers of slate with a strip of windows between them
      // The front steps back 3.4 m beside the south wing.
      level(k, [0, 23.85, -4, -0.05], eaves - 0.14, felt)
      const [low, high] = [
        [-6, 23.85, -22, -3.4],
        [-4.2, 21.2, -19.6, -5.6],
      ] as Plan[]
      slopes(k, low, eaves, high, 15.4, slate)
      lantern(k, high, 15.35, 16.55)
      slab(k, [-4.6, 21.6], [16.5, 16.64], [-20, -5.2], white)
      const crest: Plan = [-1.5, 15, -16, -10]
      slopes(k, [-4.7, 21.7, -20.1, -5.1], 16.62, crest, 20.6, slate)
      level(k, crest, 20.6, felt)
      slab(k, [2, 7], [20.6, 21.5], [-14.6, -11.6], 'metal:#8d9293')
      slab(k, [9.5, 12.5], [20.6, 21.2], [-14.4, -11.8], 'metal:#a1a5a5')
      for (const x of [3, 4.2, 6]) k.rod(x, 21.4, -13, x, 24, -13, 0.035, steel, 5)

      // Walls above the low blocks at the back, and the flat tops of those
      k.at(8.9, 0, -22, Math.PI, () => {
        panel(k, 0, 9.4, 0, 29.8, 6.8, cladding)
        for (const y of [6.9, 10.1]) band(k, 28.4, [y, y + 1.6], 4.7)
        k.box(0, eaves + 0.02, 0.08, 29.9, 0.2, 0.2, dark)
      })
      k.at(23.82, 0, -20.35, Math.PI / 2, () => panel(k, 0, 9.4, 0, 3.3, 6.8, cladding))
      // The end wall shows behind the roof of the south wing.
      k.at(-6, 0, -19.7, -Math.PI / 2, () => panel(k, 0, 9.4, 0, 4.6, 6.8, cladding))
      level(k, [-7.1, 28.8, -28, -22], 6, felt)
      level(k, [23.8, 28.8, -22, -18.6], 6, felt)
      level(k, [-7.1, -6, -22, -19.85], 6, felt)

      // Forecourt slabs run on under the overhang.
      if (k.scope !== 'district') return
      terrain(k, () =>
        k.convexGround(
          [
            [l, back - 0.1],
            [l, 0.1],
            [-22.4, 0.1],
            [r, -1],
            [r, back - 0.1],
          ],
          -0.014,
          'pavement:#c9bda6'
        )
      )
    })
    return true
  },
}
export default model
