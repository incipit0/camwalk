import type { Feature } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { course, courseTop, forumColumns, forumTints, forumWall } from '../regional/hauserCladding'
import { sheet, threshold, walls, type P3 } from '../regional/placeParts'
import { panel } from '../regional/westCambridgeLabs'
import type { BuildingDetail, Elevation } from './types'

// Broers Building, 2010, one of the two office ranges of the Hauser Forum.
// North and west faces: cambridge2000.com P22538623e (25 February 2010),
// geograph.org.uk/photo/6480940 (21 May 2020) and 5604081 (19 November 2017).
// South face: geograph.org.uk/photo/3869348 (12 January 2014) and pictures by
// Cambridge Enterprise and WilkinsonEyre. Core, lobby and stairs: letting
// sheet, broersbuilding.co.uk (October 2018). Roof and plant: Environment
// Agency 1 m laser survey. The east face is an estimate from the plan, because
// no photograph of it was found. Its base wall and grilles are estimates too.
const roof = 26.8, // Metres above the Cam
  storeys = 4,
  shelf = 34 // Course at which the panels stop over the falling ground
const { frame, yellow } = forumTints
const white = 'metal:#e4e7e7',
  grate = 'metal:#4d5254',
  dark = 'metal:#33383a',
  base = 'portland:#b4b4b0',
  plant = 'metal:#9a9d9e',
  clear = 'plateGlass:#a9bcc0'
const west = { bays: 42, door: 12, pier: 14, last: 16 }

/** Undercroft wall below the panels, where the ground falls away. It runs from l to r. */
function undercroft(k: Kit, l: number, r: number, from: number, top: number, grilles: number[] = []) {
  const x = (l + r) / 2
  k.box(x, (from + top) / 2, -0.4, r - l, top - from, 0.4, base)
  k.box(x, top - 0.04, -0.21, r - l, 0.06, 0.36, grate)
  for (const u of grilles) {
    k.box(u, top - 0.95, -0.19, 3.3, 1.3, 0.05, 'matte:#3a3e40')
    for (let i = 0; i < 8; i++) k.box(u, top - 1.5 + i * 0.16, -0.15, 3.2, 0.03, 0.09, 'matte:#5f6466', 0.5)
  }
}

/** Seven white blades and level louvres that shade the south face. */
function shading(k: Kit, w: number, top: number) {
  const out = 0.92,
    foot = courseTop(top, shelf)
  const louvre = (y: number) => {
    k.box(0, y, out, w - 0.1, 0.035, 0.2, white, 0.3)
    for (const s of [-1, 1])
      k.box((s * (w - 0.12)) / 2, y, out / 2, 0.16, 0.035, out - 0.16, white, 0, 0, s * -0.3)
  }
  for (let i = 0; i <= 6; i++) {
    const x = (i / 6 - 0.5) * (w - 0.12),
      end = i % 6 === 0
    k.box(x, (foot + top) / 2, out, end ? 0.16 : 0.09, top - foot + 0.16, end ? 0.34 : 0.27, white)
    k.box(x, top + 0.42, out, 0.05, 0.7, 0.05, white)
    if (end) k.box(x, (foot + top) / 2, 0.07, 0.1, top - foot, 0.1, white)
  }
  for (const y of [0.45, 0.76]) k.box(0, top + y, out, w - 0.08, 0.035, 0.035, white)
  for (let s = 0; s < storeys; s++) {
    const floor = courseTop(top, s === storeys - 1 ? shelf : s * 8 + 9),
      ceiling = s ? courseTop(top, s * 8 + 1) : top - 0.08
    k.box(0, floor + 0.03, out / 2 - 0.02, w - 0.2, 0.05, out - 0.2, grate)
    k.box(0, floor + 0.03, out - 0.1, w - 0.16, 0.13, 0.05, white)
    for (let y = ceiling - 0.28; y > courseTop(top, s * 8 + 6) + 0.1; y -= 0.3) louvre(y)
    for (let y = floor + 0.34; y < courseTop(top, s * 8 + 7) + 0.1; y += 0.32) louvre(y)
  }
  k.box(0, top - 0.06, out / 2, w - 0.2, 0.06, out - 0.2, grate)
}

/** Glazed lobby on the square, with the sliding door on its left. */
function entrance(k: Kit, site: Feature, face: Elevation, from: number, top: number) {
  const xs = forumColumns({ w: face.w, bays: west.bays })
  const l = xs[west.door],
    pier = xs[west.pier],
    glass = xs[west.pier + 1],
    r = xs[west.last + 1],
    head = courseTop(top, 27),
    door = (l + pier) / 2,
    floor = threshold(k, site, face, door) + 0.03,
    h = head - floor,
    mid = floor + h / 2,
    x = (l + r) / 2,
    w = r - l,
    deep = 4.6,
    leaf = 2.35
  // Room behind the glass, with the reception desk seen from the square.
  k.box(x, (from + floor) / 2, -deep / 2 + 0.02, w, floor - from, deep, 'plaster:#b3b1ab')
  k.box(x, mid, -deep, w, h, 0.1, 'matte:#f0ede6')
  for (const [side, at] of [
    [1, l],
    [-1, r],
  ])
    k.box(at + side * 0.05, mid, -deep / 2 - 0.05, 0.1, h, deep - 0.1, 'matte:#e8e5de')
  k.box(x, head - 0.03, -deep / 2 - 0.03, w, 0.06, deep, 'matte:#eceae4')
  for (const u of [-2.2, 0, 2.2]) k.box(x + u, head - 0.07, -2.3, 1.2, 0.03, 0.4, '!#fff4dc')
  k.box(x + 1.2, floor + 1.7, -deep + 0.07, 3, 1.1, 0.05, 'matte:#e58a22')
  k.box(x + 1.7, floor + 0.55, -3.3, 1.5, 1.1, 0.7, 'matte:#e0a818')
  k.box(x + 0.1, floor + 0.42, -3.3, 1.7, 0.84, 0.6, 'matte:#8f9294')
  k.box(door, floor + 0.012, -1.2, 2.2, 0.02, 2, 'matte:#4b4c4d')

  k.box(x, head - 0.02, -0.04, w, 0.08, 0.17, yellow)
  k.box(l + 0.05, mid, -0.04, 0.1, h, 0.17, yellow)
  k.box((pier + glass) / 2, mid, -0.08, glass - pier, h, 0.16, 'matte:#8b8b8c')
  k.box(r - 0.03, mid, -0.05, 0.06, h, 0.14, frame)
  // Two sliding leaves between narrow side lights.
  panel(k, door, mid, -0.1, pier - l - 0.1, h, clear)
  k.box(door, floor + leaf + 0.08, -0.06, pier - l - 0.1, 0.16, 0.14, dark)
  for (const s of [-1, 1]) {
    k.box(door + s * 0.92, floor + leaf / 2, -0.06, 0.07, leaf, 0.1, dark)
    k.box(door + s * 0.05, floor + leaf / 2, -0.06, 0.07, leaf, 0.08, dark)
    k.box(door + s * 0.49, floor + 0.06, -0.06, 0.84, 0.1, 0.08, dark)
    k.box(door + s * 0.49, floor + 1.05, -0.09, 0.8, 0.05, 0.02, 'marking:#e8e6de')
  }
  panel(k, (glass + r) / 2, mid, -0.1, r - glass, h, clear)
  k.box((glass + r) / 2, mid, -0.07, 0.055, h, 0.08, frame)
  for (const y of [floor + 0.04, floor + leaf + 0.08])
    k.box((glass + r) / 2, y, -0.07, r - glass, 0.07, 0.08, frame)
}

/** Plant room over the core, with separate air units on both sides. X and Z follow the building. */
function plantRoof(k: Kit, top: number) {
  k.at(-1867.5, top, -511, -0.2624, () => {
    k.box(15.4, 1.55, -36.5, 9.4, 3.1, 7, plant)
    k.box(15.4, 3.13, -36.5, 9.55, 0.1, 7.15, 'metal:#74777a')
    for (const s of [-1, 1]) {
      for (let i = 0; i < 6; i++)
        k.box(15.4, 0.9 + i * 0.22, -36.5 + s * 3.53, 6.4, 0.05, 0.1, 'metal:#7c8081', s * 0.5)
      for (let i = -3; i <= 3; i++)
        k.box(15.4 + i * 1.5, 1.55, -36.5 + s * 3.51, 0.03, 3.05, 0.03, 'metal:#83878a')
    }
    k.box(10.68, 1.05, -37.6, 0.06, 2.05, 0.95, 'metal:#777b7d')
    // Position and height of each unit from the laser survey, form estimated.
    for (const [u, v, w, d, h] of [
      [13.4, 42.6, 3, 2.2, 1.5],
      [17.6, 43.4, 2.4, 3.8, 2.4],
      [17.3, 47.2, 3.6, 1.9, 1.7],
      [13, 46.2, 2.4, 1.8, 1.4],
      [13, 28.6, 2.4, 2.2, 1.7],
      [17.4, 30.4, 3.6, 2, 1],
      [12.8, 25.4, 2.8, 1.6, 1.2],
    ]) {
      k.box(u, 0.12, -v, w - 0.3, 0.24, d - 0.3, dark)
      k.box(u, 0.2 + h / 2, -v, w, h, d, 'metal:#b9bcbb')
      k.box(u, 0.2 + h * 0.52, -v, w - 0.5, h * 0.6, d + 0.04, 'metal:#6f7476')
      k.cyl(u, h + 0.26, -v, Math.min(w, d) * 0.36, Math.min(w, d) * 0.36, 0.14, dark, 14)
    }
    for (const [u, v, V] of [
      [15.4, 40, 45.6],
      [15.2, 27, 33],
    ])
      k.box(u, 0.5, -(v + V) / 2, 0.7, 0.55, V - v, 'metal:#c3c6c5')
  })
}

const model: BuildingDetail = {
  id: 'w116077927',
  name: 'Broers Building',
  view: [-1870, -556, -1855.64, -554.6, 4],
  wall: forumTints.pale[0],
  roof: 'matte:#7d7f7e',
  roofRise: 0,
  eaves: 17,
  mass(k, site) {
    if (site.points.length !== 4) return false
    const top = roof - foundationLevel(site),
      stop = courseTop(top, shelf)
    walls(k, site, top, (face, foot, i) => {
      const { w } = face,
        common = { w, top, storeys, accent: yellow }
      if (i === 1) {
        // The panelled pier between the windows hides an escape stair.
        forumWall(k, {
          ...common,
          base: foot,
          bays: 12,
          seed: 71,
          shaded: true,
          solid: (_, c) => c === 6 || c === 7,
          lines: (s, c) => s % 2 === (c < 6 ? 1 : 0),
          spots: [
            [5, 9],
            [10, 25],
          ],
        })
        const x = forumColumns({ w, bays: 12 })[7] + 0.6
        k.cyl(x, courseTop(top, 29.6), 0.05, 0.13, 0.13, 0.1, 'matte:#e9e7e0', 14, Math.PI / 2)
        return
      }
      if (i === 2) {
        forumWall(k, {
          ...common,
          base: stop,
          bays: west.bays,
          seed: 23,
          shaded: true,
          lines: (s) => s % 2 === 1,
          spots: [
            [2, 16],
            [12, 17],
            [6, 25],
            [27, 24],
          ],
          open: (c, row) => c >= west.door && c <= west.last && row >= 27,
          vent: (s, c) => (c * 5 + s * 3) % 11 === 0,
        })
        entrance(k, site, face, foot, top)
        // The undercroft wall stops at both sides of the lobby.
        const xs = forumColumns({ w, bays: west.bays })
        undercroft(k, 0.02 - w / 2, xs[west.door], foot, stop)
        undercroft(k, xs[west.last + 1], w / 2 - 0.2, foot, stop)
        return
      }
      const south = i === 3
      forumWall(k, {
        ...common,
        base: stop,
        bays: south ? 12 : 44,
        seed: south ? 37 : 53,
        lines: (s) => s % 2 === (south ? 0 : 1),
        // On the plan the washrooms and lifts lie along the east wall, with a stair between them.
        solid: south ? undefined : (_, c) => c >= 19 && c <= 31 && (c < 25 || c > 27),
        spots: south
          ? []
          : [
              [8, 17],
              [22, 12],
              [36, 24],
            ],
        vent: (s, c) => (south ? c === 12 : (c * 5 + s * 3) % 11 === 0),
      })
      undercroft(
        k,
        0.2 - w / 2,
        w / 2 - (south ? 0.2 : 0.13),
        foot,
        stop,
        south ? [] : [-24, -19.5, 12, 16.5, 21]
      )
      if (south) shading(k, w, top)
    })
    sheet(
      k,
      site.points.map(([x, z]): P3 => [x, top - 0.02, z]),
      'matte:#7d7f7e'
    )
    plantRoof(k, top)
    return true
  },
}
export default model
