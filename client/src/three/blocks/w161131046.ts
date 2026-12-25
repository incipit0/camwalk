import type { Feature, Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import {
  along,
  archHead,
  archMould,
  archOpening,
  archPanel,
  autumn,
  climber,
  dressing,
  inset,
  label,
  pipe,
  render,
  slate,
  slope,
  summer,
  tudorOpening,
  tudorWindow,
  white,
  type Arch,
} from '../regional/emmanuelNewCourt'
import { newCourtGround, streetGarden } from '../regional/emmanuelNewCourtGround'
import { axis, gardenEdge } from '../regional/emmanuelWalls'
import { busShelter } from '../regional/emmanuelWallWork'
import { elevation, masonry, panel, type Opening, type Point } from './botolphMasonry'
import type { BuildingDetail } from './types'

// North range of New Court, 1824-25, by the contractor James Webster. RCHME
// describes the symmetrical Tudor fronts, the roundel and four ridge stacks.
// https://www.british-history.ac.uk/rchme/cambs/node/108019
// Court front: https://www.geograph.org.uk/photo/634072 (Rich Tea, 2007)
// https://www.geograph.org.uk/photo/7018271 (Robert Lamb, 2021)
// Street front: https://www.geograph.org.uk/photo/7818082 (N Chadwick, 2023)
const brick = 'stock:#cd9b8a'
const gault = 'stock:#dcc6a2'
const plain = 'stone:#a99a82'
const grey = 'metal:#9aa0a1'
const black = 'metal:#2c2b29'
const string = 8.5
const battlement = 9.3
const ridge = 10.7
const sides = [-1, 1]

// Three staircases of three bays, wider where two staircases meet.
export const courtBays = [1.68, 5.01, 8.34, 12.47, 15.8, 19.13, 23.26, 26.59, 29.92]
const doors = [1, 4, 7]
// Along the street from the passage. The front divides into half staircases,
// each with a single light by the grey pipe and a pair farther along.
export const singles = [2.4, 4.6, 12.8, 15, 23.2, 25.4]
export const pairs = [7.1, 10.3, 17.5, 20.7]
const floors = {
  court: [
    [1, 2.72],
    [3.97, 5.57],
    [6.62, 7.96],
  ],
  street: [
    [1.45, 2.77],
    [4.07, 5.41],
    [6.64, 7.96],
  ],
}

// Merlons at just over a metre. The parapet is a wall in its own right, with
// a low roof behind it, so both faces and the sloping tops can be seen.
function battlements(k: Kit, w: number, from: number, to: number) {
  const span = to - from,
    mid = (from + to - w) / 2
  const n = Math.max(1, Math.round(span / 1.04)),
    pitch = span / n
  k.box(mid, 8.68, -0.17, span, 0.36, 0.34, label)
  k.box(mid, 8.867, -0.17, span, 0.052, 0.405, dressing)
  for (let i = 0; i < n; i++) {
    const x = mid + (i + 0.5 - n / 2) * pitch
    k.box(x, 9.05, -0.17, pitch * 0.62, 0.37, 0.34, label)
    k.box(x, 9.256, -0.17, pitch * 0.62 + 0.07, 0.088, 0.415, dressing)
  }
}
function course(k: Kit, w: number) {
  k.box(0, string - 0.05, 0.045, w + 0.05, 0.075, 0.11, dressing)
  k.box(0, string + 0.026, 0.065, w + 0.1, 0.09, 0.17, label)
}

function roundel(k: Kit) {
  // The court parapet climbs in two steps to the College arms.
  k.box(0, 9.26, -0.17, 2.13, 1.53, 0.34, label)
  k.box(0, 10.064, -0.17, 2.21, 0.092, 0.425, dressing)
  for (const s of sides) {
    k.box(s * 1.49, 9.05, -0.17, 0.85, 1.1, 0.34, label)
    k.box(s * 1.49, 9.638, -0.17, 0.91, 0.088, 0.415, dressing)
  }
  const y = 9.265
  k.cyl(0, y, 0.012, 0.61, 0.61, 0.05, dressing, 28, Math.PI / 2)
  for (const [r, z, t] of [
    [0.6, 0.047, 0.05],
    [0.49, 0.043, 0.024],
  ])
    for (let i = 0; i < 28; i++) {
      const a = (i * Math.PI) / 14,
        b = ((i + 1) * Math.PI) / 14
      k.rod(r * Math.cos(a), y + r * Math.sin(a), z, r * Math.cos(b), y + r * Math.sin(b), z, t, dressing, 6)
    }
  // A shield with the lion in low relief. The carving is simplified.
  const shield: Vec2[] = [
    [-0.29, 0.3],
    [-0.3, 0.02],
    [-0.21, -0.2],
    [0, -0.38],
    [0.21, -0.2],
    [0.3, 0.02],
    [0.29, 0.3],
  ]
  for (let i = 0; i < shield.length; i++) {
    const [a, b] = shield[i],
      [c, d] = shield[(i + 1) % shield.length]
    k.tri([0, y, 0.082], [a, y + b, 0.066], [c, y + d, 0.066], label)
  }
  // Body, limbs and tail of the rampant lion, each a half-sunk round.
  for (const [a, b, c, d, r] of [
    [0.05, -0.13, -0.02, 0.1, 0.058],
    [-0.02, 0.09, -0.15, 0.13, 0.024],
    [-0.01, 0.04, -0.15, 0.02, 0.024],
    [0.04, -0.12, -0.09, -0.15, 0.026],
    [0.06, -0.12, 0.03, -0.27, 0.027],
    [0.09, -0.12, 0.17, 0, 0.015],
    [0.17, 0, 0.13, 0.15, 0.015],
  ])
    k.rod(a, y + b, 0.076, c, y + d, 0.076, r, dressing, 6)
  k.ball(-0.045, y + 0.165, 0.076, 0.068, 0.062, 0.036, dressing)
}

function door(k: Kit, arch: Arch, step: number) {
  const { x, half } = arch
  archHead(k, arch, 0.32, render, dressing)
  // Moulded jambs, the white frame and two leaves of four sunk panels.
  const inner: Arch = { ...arch, half: half - 0.085, rise: arch.rise - 0.075 }
  archPanel(k, arch, step, -0.2, white)
  archPanel(k, inner, step, -0.19, '#40332c')
  for (const s of sides) {
    k.box(x + s * (half - 0.043), (step + arch.spring) / 2, -0.17, 0.086, arch.spring - step, 0.074, white)
    for (let i = 0; i < 4; i++) {
      const y = step + 0.36 + i * 0.47
      panel(k, x + s * 0.295, y, -0.183, 0.35, 0.335, i ? '#191d20' : '#332822')
      k.box(x + s * 0.295, y - 0.19, -0.18, 0.39, 0.03, 0.024, '#4b3c33')
    }
    k.box(x + s * 0.055, step + 1.05, -0.172, 0.026, 0.19, 0.036, 'metal:#a68b52')
  }
  panel(k, x, (step + arch.spring + 0.2) / 2, -0.181, 0.016, arch.spring + 0.2 - step, '#1c1714')
  archMould(k, inner, 0.043, -0.17, 0.082, 0.074, white)
  archMould(k, arch, 0.075, 0.022, 0.14, 0.07, dressing)
  archMould(k, arch, 0.195, 0.066, 0.082, 0.165, label)
  for (const s of sides) {
    k.box(x + s * (half + 0.075), (arch.spring + step) / 2, 0.022, 0.14, arch.spring - step, 0.07, dressing)
    k.box(x + s * (half + 0.25), arch.spring - 0.05, 0.066, 0.21, 0.083, 0.17, label)
  }
  k.box(x, step - 0.09, -0.02, 2 * half + 0.17, 0.18, 0.62, 'flags:#bdb5a5')
  panel(k, x + half + 0.032, step + 1.62, 0.063, 0.085, 0.13, '#22231f')
}

function courtFront(k: Kit, site: Feature, a: Vec2, b: Vec2) {
  elevation(k, site, a, b, (w, base, grade) => {
    const at = (s: number) => s - w / 2
    const holes: Opening[] = []
    const arches = doors.map(
      (i): Arch => ({ x: at(courtBays[i]), half: 0.7, spring: 2, rise: 0.4, tudor: true })
    )
    const steps = arches.map((d) => Math.max(0, grade(d.x)) + 0.05)
    arches.forEach((d, i) => holes.push(archOpening(d, steps[i], 0.34)))
    floors.court.forEach(([sill, head], floor) =>
      courtBays.forEach((s, i) => {
        if (floor || !doors.includes(i)) holes.push(tudorOpening(at(s), 2, sill, head))
      })
    )
    masonry(k, w, base, string, render, holes, dressing)
    floors.court.forEach(([sill, head], floor) =>
      courtBays.forEach((s, i) => {
        if (floor || !doors.includes(i)) tudorWindow(k, at(s), sill, head, 2, (i * 5 + floor * 3) % 4)
      })
    )
    arches.forEach((d, i) => door(k, d, steps[i]))
    // The plinth steps down beside each doorway under a turned-down coping.
    const cuts = [-w / 2, ...arches.flatMap((d) => [d.x - 1.02, d.x + 1.02]), w / 2]
    for (let i = 0; i < cuts.length; i += 2) {
      const l = cuts[i],
        r = cuts[i + 1]
      k.box((l + r) / 2, (0.79 + base) / 2, 0.03, r - l, 0.79 - base, 0.075, 'plaster:#b39583')
      k.box((l + r) / 2, 0.807, 0.045, r - l + 0.03, 0.055, 0.12, dressing)
      for (const [u, s] of [
        [l, 1],
        [r, -1],
      ])
        if (Math.abs(u) < w / 2 - 0.1)
          k.box(u + s * 0.025, (0.78 + base) / 2, 0.045, 0.055, 0.78 - base, 0.11, dressing)
      for (let u = l + 0.9; u < r - 0.4; u += 2.7) panel(k, u, 0.36, 0.071, 0.22, 0.13, '#3a322c')
    }
    for (const s of [10.4, 21.2]) pipe(k, at(s), base, string - 0.06, grey)
    pipe(k, at(31.36), base, string - 0.06, black)
    course(k, w)
    const step = 1.93
    battlements(k, w, 0, w / 2 - step)
    battlements(k, w, w / 2 + step, w)
    roundel(k)
    // Wisteria trained between the lower floors, as in the autumn of 2021.
    // Its bare stems were on the same wires in the 2007 photographs.
    climber(
      k,
      161131046,
      at(13.4),
      at(31.2),
      150,
      (t) => [2.86 - 0.35 * Math.sin(t * 23) ** 2, 3.75 + 0.22 * Math.sin(t * 31)],
      autumn
    )
    for (const [s, low] of [
      [14.2, 0.5],
      [18, 0.4],
      [22.3, 0.3],
      [28.4, 0.7],
    ])
      climber(k, s * 100, at(s) - 0.42, at(s) + 0.42, 20, () => [low, 3], autumn)
    climber(k, 77, at(9), at(10), 26, () => [0.4, 5.9], summer)
    climber(k, 78, at(3.05), at(3.7), 18, () => [0.3, 4.6], summer)
  })
}

function streetFront(k: Kit, site: Feature, a: Vec2, b: Vec2) {
  elevation(k, site, a, b, (w, base) => {
    const at = (s: number) => s - w / 2
    const columns = [...singles.map((s) => [s, 1]), ...pairs.map((s) => [s, 2])]
    const bays = floors.street.flatMap(([sill, head], floor) =>
      columns.map(([s, lights], i) => ({ x: at(s), lights, sill, head, tone: (i * 3 + floor * 5) % 4 }))
    )
    masonry(
      k,
      w,
      base,
      string,
      render,
      bays.map((f) => tudorOpening(f.x, f.lights, f.sill, f.head)),
      dressing
    )
    for (const f of bays) tudorWindow(k, f.x, f.sill, f.head, f.lights, f.tone)
    brickFoot(k, w, base)
    course(k, w)
    // The battlements stop at the last grey pipe for the plain, curved end.
    battlements(k, w, 0, 24.45)
    k.box(at((24.45 + w) / 2), 8.96, -0.17, w - 24.45, 0.92, 0.34, plain)
    k.box(at((24.45 + w) / 2), 9.45, -0.17, w - 24.45 + 0.05, 0.075, 0.42, dressing)
    for (const s of [3.5, 13.9, 24.3]) pipe(k, at(s), base, battlement + 0.62, grey, false)
    for (const s of [8.7, 19.1]) pipe(k, at(s), base, string - 0.08, black)
  })
}

function brickFoot(k: Kit, w: number, base: number) {
  k.box(0, (0.96 + base) / 2, 0.014, w + 0.02, 0.96 - base, 0.05, 'stock:#d8c3a2')
  k.box(0, 0.985, 0.022, w + 0.03, 0.05, 0.07, render)
}

function cantedEnd(k: Kit, site: Feature, a: Vec2, b: Vec2) {
  elevation(k, site, a, b, (w, base) => {
    const x = 0.21
    masonry(
      k,
      w,
      base,
      string,
      render,
      floors.street.map(([sill, head]) => tudorOpening(x, 2, sill, head)),
      dressing
    )
    floors.street.forEach(([sill, head], i) => tudorWindow(k, x, sill, head, 2, i))
    brickFoot(k, w, base)
    course(k, w)
    k.box(0, 8.96, -0.17, w, 0.92, 0.34, plain)
    k.box(0, 9.45, -0.17, w + 0.05, 0.075, 0.42, dressing)
    for (const y of [5.36, 7.78]) k.box(-1.93, y, 0.013, 0.17, 0.19, 0.03, '#d9d3c6')
  })
}

// Moulded brick shafts in two rows across the ridge, joined by their caps.
function clusteredStack(k: Kit, [x, z]: Vec2, yaw: number) {
  k.at(x, 0, z, yaw, () => {
    k.box(0, 10.3, 0, 1.24, 1.1, 2.56, brick)
    k.box(0, 10.93, 0, 1.31, 0.19, 2.63, 'stone:#b9a488')
    k.box(0, 11.06, 0, 1.17, 0.11, 2.49, 'stone:#b9a488')
    for (const u of sides)
      for (const v of [-0.965, -0.335, 0.335, 0.965]) {
        const px = u * 0.262
        k.cyl(px, 11.83, v, 0.255, 0.255, 1.52, brick, 8, 0, Math.PI / 8)
        k.cyl(px, 12.35, v, 0.32, 0.255, 0.14, brick, 8, 0, Math.PI / 8)
        k.cyl(px, 12.49, v, 0.335, 0.335, 0.13, 'stock:#dba792', 8, 0, Math.PI / 8)
        k.cyl(px, 12.62, v, 0.285, 0.335, 0.14, brick, 8, 0, Math.PI / 8)
        k.cyl(px, 12.7, v, 0.13, 0.13, 0.03, '#29221e', 8)
      }
  })
}

// The smaller square stack at the kitchen end has sunk, arched panels.
function panelledStack(k: Kit, [x, z]: Vec2, yaw: number) {
  k.at(x, 0, z, yaw, () => {
    k.box(0, 10.94, 0, 1.18, 2.4, 1.18, brick)
    k.box(0, 10.6, 0, 1.32, 0.17, 1.32, 'stone:#b9a488')
    for (const [y, d] of [
      [11.98, 0.1],
      [12.1, 0.2],
      [12.21, 0.12],
    ])
      k.box(0, y, 0, 1.18 + d, 0.11, 1.18 + d, d > 0.15 ? 'stock:#dba792' : brick)
    for (let i = 0; i < 4; i++)
      k.at(0, 0, 0, (i * Math.PI) / 2, () => {
        const arch: Arch = { x: 0, half: 0.27, spring: 11.4, rise: 0.27 }
        archPanel(k, arch, 10.79, 0.595, 'stock:#a87a6c')
        archMould(k, arch, 0.035, 0.6, 0.07, 0.03, 'stock:#dba792')
      })
    for (const s of sides) k.cyl(s * 0.27, 12.4, 0, 0.115, 0.14, 0.3, '#a86044', 8)
  })
}

// The passage end carries the tallest stack, of yellow brick on a rendered
// breast. Sight lines in 4926364 put it on the ridge, not at the street corner.
function passageEnd(k: Kit, site: Feature, a: Vec2, b: Vec2) {
  elevation(k, site, a, b, (w, base) => {
    masonry(k, w, base, string, render)
    course(k, w)
    k.box(0, 8.75, -0.17, w, 0.5, 0.34, label)
    k.box(0, 9.03, -0.17, w, 0.075, 0.415, dressing)
    for (const s of sides) {
      k.box(s * (w / 2 - 0.36), 9.14, -0.17, 0.72, 0.2, 0.34, label)
      k.box(s * (w / 2 - 0.36), 9.272, -0.17, 0.79, 0.088, 0.415, dressing)
    }
    const x = w / 2 - 5.1
    k.box(x, 6.15, 0.1, 2.3, 5.9, 0.62, render)
    k.box(x, string + 0.026, 0.11, 2.41, 0.09, 0.75, label)
    k.box(x, 9.35, -0.09, 1.9, 0.72, 0.95, render)
    for (const s of sides) k.box(x + s * 0.96, 9.27, -0.09, 0.4, 0.34, 0.94, dressing, 0, 0, -s * 0.72)
    k.box(x, 11.66, -0.2, 1.58, 4.4, 0.98, gault)
    for (const u of [-0.7, 0, 0.7]) k.box(x + u, 11.6, 0.305, 0.17, 4.1, 0.05, gault)
    k.box(x, 13.8, -0.2, 1.72, 0.13, 1.12, gault)
    k.box(x, 13.92, -0.2, 1.88, 0.14, 1.28, 'stone:#b9a98c')
  })
}

const model: BuildingDetail = {
  id: 'w161131046',
  name: 'New Court North Range, Emmanuel College',
  view: [400.5, -31.5, 411, -19.7, 5],
  wall: render,
  roof: slate,
  eaves: string,
  roofRise: ridge - string,
  mass(k, site) {
    const [a, b, c, d, e] = site.points
    courtFront(k, site, a, b)
    passageEnd(k, site, b, c)
    streetFront(k, site, c, d)
    cantedEnd(k, site, d, e)
    // The kitchen wing hides this party wall up to its own eaves.
    elevation(k, site, e, a, (w, base) => {
      masonry(k, w, base, string, render)
      k.box(0, 8.93, -0.17, w, 0.86, 0.34, label)
      k.box(0, 9.4, -0.17, w, 0.075, 0.415, dressing)
    })
    const [p, q, r, s, t] = inset(site.points, 0.3)
    const at = ([x, z]: Vec2, y = 8.52): Point => [x, y, z]
    const end = along(b, c, 4.7 / length(b, c)),
      party = along(a, e, 4.7 / length(a, e))
    const run = length(party, end)
    const spine = (m: number) => along(party, end, m / run)
    const l = at(spine(1.4), ridge),
      h = at(spine(run - 1.4), ridge)
    slope(k, [at(p), at(q), h, l], slate)
    slope(k, [at(q), at(r), h], slate)
    slope(k, [at(r), at(s), l, h], slate)
    slope(k, [at(s), at(t), l], slate)
    slope(k, [at(t), at(p), l], slate)
    k.rod(...l, ...h, 0.085, 'metal:#83878a', 6)
    const yaw = yawOf(a, b)
    panelledStack(k, spine(1.9), yaw)
    clusteredStack(k, spine(10.4), yaw)
    clusteredStack(k, spine(21.2), yaw)
    if (k.scope === 'district')
      terrain(k, () => {
        newCourtGround(k)
        streetGarden(k)
        // Between the wall and the footway, leaving the mapped flags clear.
        const stop = axis(gardenEdge[0], gardenEdge[1])
        busShelter(k, stop.at(5.2, 0.55), stop.at(11.8, 0.55))
      })
    return true
  },
}
export default model
