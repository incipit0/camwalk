import type { Feature, Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import {
  along,
  archHead,
  archMould,
  archOpening,
  dressing,
  iron,
  label,
  lantern,
  render,
  slate,
  slope,
  tudorOpening,
  tudorWindow,
  type Arch,
} from '../regional/emmanuelNewCourt'
import { stonework } from '../regional/emmanuelStone'
import { length } from '../streetPlan'
import { elevation, masonry, panel, type Point } from './botolphMasonry'
import type { BuildingDetail } from './types'

// The low range between New Court and the Queen's Building. RCHME (1959)
// describes an addition north of the old chapel around an earlier screen wall.
// It has the subway steps to North Court. Its present masonry was finished by
// 1995. The architect and the date of the alterations were not found.
// https://www.british-history.ac.uk/rchme/cambs/pp61-71
// Street end: https://www.geograph.org.uk/photo/7818077 (N Chadwick, 2023)
// Courtyard: https://hopkins.co.uk/projects/education/queens-building-emmanuel-college-cambridge/
// Court arch: https://cambridge2000.com/cambridge2000/html/0009/P9042335.html
const rubble = 'rubble:#f4faff'
const ashlar = 'portland:#e2d8c2'
const brick = 'stock:#eab69b'
const lining = 'plaster:#d9ccb2'
const eaves = 3.6
const ridge = 5.1
const thick = 0.42
const ceiling = 3
const sides = [-1, 1]
// Metres along the courtyard wall from the library. The tall arch faces the
// passage through the Queen's Building.
export const gate: Arch = { x: 10.9, half: 0.86, spring: 1.46, rise: 0.86 }
export const lights = [2.35, 6.55, 14.95, 19.3, 23.65]
export const buttresses = [4.45, 8.75, 12.95, 17.1, 21.5, 26.35]

function buttress(k: Kit, x: number, base: number) {
  const half = 0.25,
    depth = 0.52
  k.box(x, (2.55 + base) / 2, depth / 2, 2 * half, 2.55 - base, depth, ashlar)
  k.box(x, (0.5 + base) / 2, depth / 2 + 0.03, 2 * half + 0.1, 0.5 - base, depth + 0.06, ashlar)
  // A single long weathering returns the pier to the wall under the coping.
  const a: Point = [x - half, 2.55, depth],
    b: Point = [x + half, 2.55, depth]
  const c: Point = [x + half, 3.3, 0],
    d: Point = [x - half, 3.3, 0]
  slope(k, [a, b, c, d], ashlar)
  for (const [s, p, q] of [
    [-1, a, d],
    [1, b, c],
  ] as const) {
    const foot: Point = [p[0], 2.55, 0]
    const uv: [number, number][] = [
      [0, 2.55],
      [depth, 2.55],
      [0, 3.3],
    ]
    if (s < 0) k.tri(foot, p, q, ashlar, uv)
    else k.tri(p, foot, q, ashlar, [uv[1], uv[0], uv[2]])
  }
}

function courtyardWall(k: Kit, site: Feature, a: Vec2, b: Vec2) {
  elevation(k, site, a, b, (w, base) => {
    const at = (s: number) => s - w / 2
    const small = lights.map((s): Arch => ({ x: at(s), half: 0.42, spring: 1.63, rise: 0.42 }))
    const tall: Arch = { ...gate, x: at(gate.x) }
    const fine = stonework(k)
    masonry(
      fine,
      w,
      base,
      eaves,
      rubble,
      [...small.map((f) => archOpening(f, 0.82, thick)), archOpening(tall, base, thick)],
      ashlar
    )
    for (const f of small) {
      archHead(fine, f, thick, rubble, ashlar)
      archMould(k, f, 0.065, 0.004, 0.13, 0.03, ashlar)
      for (const s of sides) k.box(f.x + s * (f.half + 0.065), 1.225, 0.004, 0.13, 0.81, 0.03, ashlar)
      k.box(f.x, 0.78, 0.024, 2 * f.half + 0.3, 0.09, 0.13, ashlar)
      for (const u of [-0.21, 0, 0.21]) k.box(f.x + u, 1.41, -0.19, 0.022, 1.26, 0.022, iron)
      for (const y of [1.12, 1.6]) k.box(f.x, y, -0.19, 0.84, 0.024, 0.024, iron)
    }
    archHead(fine, tall, thick, rubble, ashlar)
    archMould(k, tall, 0.12, 0.006, 0.24, 0.04, ashlar)
    for (const s of sides)
      k.box(tall.x + s * (tall.half + 0.12), (1.46 + base) / 2, 0.006, 0.24, 1.46 - base, 0.04, ashlar)
    for (const s of buttresses) buttress(k, at(s), base)
    k.box(-0.2, eaves - 0.07, 0.022, w - 0.4, 0.17, 0.12, ashlar)
    k.box(-0.2, eaves + 0.035, 0.03, w - 0.4, 0.035, 0.25, slate)
    // The plastered inside face has the same openings, seen from New Court.
    k.at(0, 0, -thick, Math.PI, () => {
      const holes = [...small, tall].map((f) => ({ ...f, x: -f.x }))
      masonry(
        k,
        w - 0.6,
        base,
        ceiling,
        lining,
        holes.map((f, i) => archOpening(f, i < 5 ? 0.82 : base, 0.004)),
        lining
      )
      for (const f of holes) archHead(k, f, 0.004, lining, lining)
    })
  })
}

function streetEnd(k: Kit, site: Feature, a: Vec2, b: Vec2) {
  elevation(k, site, a, b, (w, base) => {
    const at = (s: number) => s - w / 2
    const open = (from: number, to: number, sill: number, head: number) => ({
      x: at((from + to) / 2),
      w: to - from,
      sill,
      head,
      depth: 0.055,
    })
    const right = w - 0.07
    const panels = [open(0.62, right, 0.17, 0.56), open(0.62, right, 0.71, 2.44), open(1.28, 3.2, 2.63, 3.28)]
    masonry(k, w, base, 3.3, ashlar, panels, ashlar)
    for (const p of panels) panel(k, p.x, (p.sill + p.head) / 2, -0.055, p.w, p.head - p.sill, brick)
    k.box(at(2.24), 2.53, 0.04, 2.13, 0.115, 0.15, ashlar)
    k.box(at(2.24), 2.6, 0.02, 2.02, 0.045, 0.1, ashlar)
    k.box(at(2.3), 3.37, 0.045, 1.13, 0.12, 0.14, ashlar)
    k.box(at((0.62 + right) / 2), 0.635, 0.008, right - 0.62, 0.14, 0.07, ashlar)
    // The parapet steps up over the panels. The highest slates show behind it.
    for (const [from, to, top] of [
      [0, 1.24, 4.05],
      [1.24, 3.26, 4.6],
      [3.26, w, 3.78],
    ]) {
      k.box(at((from + to) / 2), (3.3 + top) / 2, -0.19, to - from, top - 3.3, 0.38, ashlar)
      k.box(at((from + to) / 2), top + 0.05, -0.19, to - from + 0.1, 0.1, 0.5, 'stone:#a69c89')
    }
    k.at(0, 0, -thick, Math.PI, () => panel(k, 0, (ceiling + base) / 2, 0, w - 0.4, ceiling - base, lining))
  })
}

// The two-storey link carries the screen wall and a room across the corner.
function courtArch(k: Kit, site: Feature, a: Vec2, b: Vec2) {
  elevation(k, site, a, b, (w, base) => {
    const arch: Arch = { x: 0.08, half: 1.15, spring: 1.27, rise: 1.15 }
    const u = -0.08
    masonry(k, w, base, 5.6, render, [archOpening(arch, base, 0.5), tudorOpening(u, 2, 3.2, 4.72)], dressing)
    archHead(k, arch, 0.5, render, dressing)
    archMould(k, arch, 0.1, 0.012, 0.2, 0.05, dressing)
    tudorWindow(k, u, 3.2, 4.72, 2, 1)
    // A square label frames the round arch, with imposts at its springing.
    k.box(arch.x, 2.86, 0.053, 3.08, 0.1, 0.17, label)
    k.box(arch.x, 2.78, 0.03, 2.94, 0.07, 0.11, dressing)
    for (const s of sides) {
      k.box(arch.x + s * 1.43, (2.83 + base) / 2, 0.026, 0.13, 2.83 - base, 0.1, dressing)
      k.box(arch.x + s * 1.27, 0.98, 0.018, 0.24, 0.09, 0.085, dressing)
      k.box(arch.x + s * 1.27, (0.94 + base) / 2, 0.008, 0.24, 0.94 - base, 0.045, dressing)
    }
    lantern(k, arch.x, 2.55)
    k.box(0, 5.52, 0.05, w, 0.09, 0.13, dressing)
    k.box(0, 5.63, 0.08, w, 0.12, 0.27, 'stone:#a69c89')
    const deep = -2.7,
      r = w / 2
    slope(
      k,
      [
        [-r, 5.67, 0.2],
        [r, 5.67, 0.2],
        [r, 6.6, -1.36],
        [-r, 6.6, -1.36],
      ],
      slate
    )
    slope(
      k,
      [
        [r, 5.62, deep - 0.12],
        [-r, 5.62, deep - 0.12],
        [-r, 6.6, -1.36],
        [r, 6.6, -1.36],
      ],
      slate
    )
    k.rod(-r, 6.62, -1.36, r, 6.62, -1.36, 0.07, 'metal:#83878a', 6)
    k.at(0, 0, deep, Math.PI, () => {
      panel(k, 0, 4.4, 0, w, 2.44, render)
      k.box(0, 5.55, 0.04, w, 0.1, 0.12, 'metal:#3c3f40')
    })
    // One end closes against the library. The other stands clear of the low
    // roof beside New Court and shows from the courtyard.
    const point = (z: number, y: number): Point => [-r, y, z]
    const end = [point(deep, ceiling), point(0, ceiling), point(0, 5.6), point(-1.36, 6.6), point(deep, 5.6)]
    const uv = end.map(([, y, z]): [number, number] => [z, y])
    for (let i = 2; i < end.length; i++) k.tri(end[0], end[i - 1], end[i], render, [uv[0], uv[i - 1], uv[i]])
  })
}

const model: BuildingDetail = {
  id: 'w161131059',
  name: 'New Court Passage, Emmanuel College',
  view: [430.5, -50.5, 435.2, -34.5, 2.4],
  wall: rubble,
  roof: slate,
  eaves,
  roofRise: ridge - eaves,
  mass(k, site) {
    const [court, library, yard, street] = site.points
    const l = length(street, court)
    const corner = along(street, court, 10.62 / l),
      arch = along(street, court, 20.36 / l)
    courtyardWall(k, site, library, yard)
    streetEnd(k, site, yard, street)
    elevation(k, site, street, corner, (w, base) => {
      masonry(stonework(k), w, base, eaves, rubble)
      k.box(0, eaves - 0.07, 0.022, w, 0.17, 0.12, ashlar)
      k.box(0, eaves + 0.035, 0.03, w, 0.035, 0.25, slate)
    })
    courtArch(k, site, arch, court)
    // New Court and the library close the other sides in the walk. Supply
    // their party walls only when this range stands alone.
    if (k.scope === 'building')
      for (const [a, b] of [
        [corner, arch],
        [court, library],
      ])
        elevation(k, site, a, b, (w, base) => masonry(stonework(k), w, base, eaves, rubble))

    const at = ([x, z]: Vec2, y: number): Point => [x, y, z]
    // Stop the slates against the back of the stepped street parapet.
    const inner = along(yard, library, 0.3 / length(yard, library)),
      outer = along(street, court, 0.3 / l)
    const top = along(inner, outer, 0.5),
      end = along(library, court, 0.5)
    slope(k, [at(library, 3.63), at(inner, 3.63), at(top, ridge), at(end, ridge)], slate)
    // The taller link interrupts the slope towards New Court.
    slope(k, [at(outer, 3.63), at(arch, 3.63), at(along(top, end, 0.807), ridge), at(top, ridge)], slate)
    k.rod(...at(top, ridge + 0.02), ...at(end, ridge + 0.02), 0.075, 'metal:#83878a', 6)
    k.tri(at(outer, 3.3), at(inner, 3.63), at(top, ridge), ashlar)
    // A level ceiling hides the rafters through the open arches.
    const under = [library, court, street, yard].map((p) => at(p, ceiling - 0.02))
    k.tri(under[0], under[1], under[2], lining)
    k.tri(under[0], under[2], under[3], lining)
    terrain(k, () => k.convexGround([library, yard, street, court], 0.016, 'flags:#b5ad9d'))
    return true
  },
}
export default model
