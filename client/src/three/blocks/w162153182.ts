import { ShapeUtils, Vector2 } from 'three'
import { groundFloor } from '../regional/groundFloor'
import { riverDatum } from '@camwalk/shared'
import type { Feature, Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { foundationLevel, roofProfiles, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import { entrancePath, sash } from '../regional/housing'
import { localFootway } from '../regional/roadSection'
import { length, occupies, roadWidth, yawOf } from '../streetPlan'
import { doorAxis, streetFront } from './hertford'
import type { BuildingDetail, Elevation } from './types'

type Point = [number, number, number]
const slate = 'slate:#a4a2a1'
const stock = 'stock:#dfd1b7'
const at = ([x, z]: Vec2, y: number): Point => [x, y, z]
const mix = ([x, z]: Vec2, [u, v]: Vec2, t: number): Vec2 => [x + t * (u - x), z + t * (v - z)]

// One mapped terrace. Each party line reaches an existing rear vertex
// or a fraction of a rear edge. Levels are estimates in metres ODN
// from the 2022 DSM. See the site record for the door and bay counts.
export function hertfordRuns(p: Vec2[]) {
  const runs: { ring: Vec2[]; first: number; count: number; eave: number; ridge: number }[] = []
  let lower = p[2],
    back = p[2],
    index = 2,
    first = 0
  function end(upper: Vec2, j: number, count: number, eave: number, ridge: number) {
    const rear = mix(p[Math.floor(j)], p[Math.ceil(j)], j % 1)
    const chain = p.slice(Math.floor(index) + 1, Math.ceil(j))
    if (index !== 2) chain.unshift(back)
    if (j !== 89) chain.push(rear)
    runs.push({ ring: [upper, lower, ...chain], first, count, eave, ridge })
    first += count
    lower = upper
    back = rear
    index = j
  }
  const width = length(p[2], p[1])
  const up = (s: number) => mix(p[2], p[1], s / width)
  end(up(9), 9, 2, 17.15, 19.8)
  end(up(15), 9.66, 1, 17.35, 20.25)
  end(up(27), 13.132, 2, 17.6, 20.55)
  end(up(34.4), 13.335, 1, 18.25, 21.05)
  end(up(41.6), 13.532, 1, 18.9, 21.75)
  end(up(48.5), 13.721, 1, 19.5, 22.4)
  end(up(55), 13.899, 1, 20.05, 22.75)
  end(up(63), 17, 1, 21.1, 23.5)
  end(up(74), 21.345, 2, 21.1, 23.5)
  end(up(84), 25, 2, 21.1, 23.15)
  end(up(94.7), 29.195, 2, 21.8, 23.6)
  end(up(103.4), 32, 2, 22, 23.9)
  end(p[1], 39, 2, 22, 24.55)
  end(p[0], 62, 11, 22, 24.45)
  end(p[89], 89, 10, 22, 24.45)
  return runs.map((run) => {
    const [a, b] = run.ring,
      w = length(a, b)
    const depth = (x: number, z: number) => ((x - a[0]) * (b[1] - a[1]) - (z - a[1]) * (b[0] - a[0])) / w
    const peak = run.first < 14 ? 4.5 : 3.9,
      foot = run.first < 14 ? 9 : 7.4
    const cross = run.first === 9 ? 24.85 : undefined
    function roofAt(x: number, z: number) {
      const v = depth(x, z)
      const t = Math.max(0, Math.min(v / peak, (foot - v) / (foot - peak)))
      let rise = t * (run.ridge - run.eave)
      if (cross && v <= foot) {
        const u = ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / (w * w)
        rise = Math.max(rise, (1 - Math.abs(2 * u - 1)) * (cross - run.eave))
      }
      return run.eave + rise - riverDatum
    }
    return { ...run, depth, peak, foot, cross, roofAt }
  })
}

type Run = ReturnType<typeof hertfordRuns>[number]
function profile(site: Feature, runs: Run[]) {
  const plots = runs.map(({ ring, roofAt }) => ({ ...site, points: ring, roofAt }))
  return (x: number, z: number) => plots.find((f) => occupies(x, z, f))?.roofAt(x, z)
}

function roof(k: Kit, run: Run, wall: string, h: number, top: number) {
  // Intersect each skew party wall with the ridge and the rear eave.
  const { ring, depth, peak, foot, cross } = run
  const gable = cross && h + (cross - run.eave)
  const [a, b, c] = ring,
    d = ring[ring.length - 1]
  const line = (s: number) => [mix(a, d, s / depth(...d)), mix(b, c, s / depth(...c))]
  const [u, v] = line(peak),
    [r, s] = line(foot)
  function pitch(left: Vec2, right: Vec2, upper: Vec2, lower: Vec2, y: number) {
    const A = at(left, h),
      B = at(right, h),
      C = at(upper, y),
      D = at(lower, y)
    const dx = length(left, right),
      dy = Math.hypot(length(left, lower), y - h)
    k.tri(A, B, C, slate, [
      [0, 0],
      [dx, 0],
      [dx, dy],
    ])
    k.tri(A, C, D, slate, [
      [0, 0],
      [dx, dy],
      [0, dy],
    ])
  }
  function gableEnd(a: Vec2, b: Vec2, c: Vec2, y: number) {
    const w = length(a, c)
    k.tri(at(a, h), at(b, y), at(c, h), wall, [
      [0, 0],
      [length(a, b), y - h],
      [w, 0],
    ])
  }
  pitch(a, b, v, u, top)
  pitch(s, r, u, v, top)
  gableEnd(a, u, r, top)
  gableEnd(s, v, b, top)
  k.rod(...at(u, top), ...at(v, top), 0.069, slate, 6)
  if (gable) {
    // A tall transverse ridge intersects both slopes at the tenth house.
    const front = mix(a, b, 0.5),
      back = mix(r, s, 0.5)
    pitch(r, a, front, back, gable)
    pitch(b, s, back, front, gable)
    const [fa, fb] = line(0.48)
    gableEnd(fb, mix(fa, fb, 0.5), fa, gable)
    gableEnd(r, back, s, gable)
    k.rod(...at(front, gable), ...at(back, gable), 0.075, slate, 6)
  }
  // Keep every rear return below the pitched strip.
  const yard = [r, s, ...ring.slice(2)]
  const triangles = ShapeUtils.triangulateShape(
    yard.map((p) => new Vector2(...p)),
    []
  )
  for (const [i, j, k1] of triangles) k.tri(at(yard[i], h), at(yard[k1], h), at(yard[j], h), slate)
  return [u, v]
}

// The roof and both sides of a street corner can have different levels.
// Use the same unbroken outline for ground contact, paths and collision.
function elevation(a: Vec2, b: Vec2, h: number): Elevation {
  return { a, b, w: length(a, b), h, x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, yaw: yawOf(a, b) }
}

function side(k: Kit, a: Vec2, b: Vec2, level: number, h: number, wall: string) {
  const face = elevation(a, b, h)
  const { x, z, yaw, w } = face
  const profile = wallProfile(a, b, level, -0.12)
  const { base } = profile
  const ground = groundFloor(face, level, profile, 0)!
  k.at(x, 0, z, yaw, () => {
    k.box(0, (h + base) / 2, -0.085, w + 0.012, h - base, 0.17, wall)
    // Plain side lights on East Hertford Street and the garden returns.
    const n = Math.floor(w / 3.6)
    for (let i = 0; i < n; i++) {
      const u = w * ((i + 0.5) / n - 0.5)
      for (const y of [h - 1.45, h - 4.35])
        if (y - 0.78 >= ground.sill(u, 1.02)) sash(k, u, y, 1.02, 1.32, 'stone:#ded7c4')
    }
  })
}

function chimney(k: Kit, a: Vec2, b: Vec2, t: number, top: number, wall: string) {
  const [x, z] = mix(a, b, t)
  k.at(x, top, z, yawOf(a, b), () => {
    k.box(0, 0.055, 0, 0.73, 1.6, 0.94, wall)
    k.box(0, 0.86, 0, 0.81, 0.14, 1.03, 'stone:#c3b49b')
    for (const u of [-0.18, 0.18])
      for (const v of [-0.21, 0.21]) k.cyl(u, 1.12, v, 0.102, 0.134, 0.42, '#9e6044', 7)
  })
}

function terrace(k: Kit, site: Feature) {
  const p = site.points
  // All party lines below are tied to a particular pair of street corners.
  if (p.length !== 90 || length(p[2], [-15.8, -965.2]) > 0.3 || length(p[89], [-159.9, -1129.5]) > 0.3)
    return false
  const level = foundationLevel(site),
    origin = level + riverDatum
  const road = region.roads.find((way) => way.id === 'w3994572')
  if (!road) return false
  const pavement = road.points.slice(1).map((q, i) => ({
    p: road.points[i],
    q,
    edge: roadWidth(road) / 2 + localFootway,
    sidewalk: road.tags.sidewalk,
  }))
  const runs = hertfordRuns(p)
  if (k.scope === 'district') roofProfiles.set(site, profile(site, runs))
  for (const [i, run] of runs.entries()) {
    const { ring, first, count } = run
    const [a, b, c] = ring,
      d = ring[ring.length - 1]
    const wall = first === 10 || first === 12 ? 'brick:#bf735c' : first === 14 ? 'plaster:#eee7d4' : stock
    const h = run.eave - origin,
      top = run.ridge - origin
    const [u, v] = roof(k, run, wall, h, top)
    const face = elevation(a, b, h)
    const { w, x, z, yaw } = face
    const { base } = wallProfile(a, b, level, -0.12)
    const setback = first < 14 ? 0.48 : 0.1
    k.at(x, 0, z, yaw, () => {
      k.box(0, (h + base) / 2, -setback - 0.09, w + 0.017, h - base, 0.18, wall)
      // Soffit beneath the projecting eaves.
      k.box(0, h - 0.048, -setback / 2, w, 0.088, setback + 0.03, 'stone:#d8cebc')
      streetFront(k, face, level, first, count, wall, setback)
      if (k.scope === 'building') return
      for (let j = 0; j < count; j++) {
        const door = doorAxis(w, first, count, j)
        for (const span of pavement) entrancePath(k, span, x, z, yaw, door)
      }
    })
    if (first === 14) {
      // The shallow fronts sit closer to the street after the red bays.
      k.at(x, 0, z, yaw, () => k.box(w / 2, (h + base) / 2, -0.32, 0.12, h - base, 0.44, wall))
    }
    if (!i) side(k, b, c, level, h, wall)
    else {
      const prior = runs[i - 1].eave - origin
      if (prior < h) {
        const cross = elevation(b, c, h)
        k.at(cross.x, 0, cross.z, cross.yaw, () =>
          k.box(0, (h + prior) / 2, -0.04, cross.w, h - prior, 0.08, wall)
        )
      }
    }
    for (let j = 3; j < ring.length; j++) side(k, ring[j - 1], ring[j], level, h, wall)
    if (i === runs.length - 1) side(k, d, a, level, h, wall)

    // The long upper runs share stacks between adjoining houses. Keep
    // the lower stacks clear of the end gables and the cross ridge.
    if (first !== 9)
      for (let j = 0; j < count; j += 2)
        chimney(k, v, u, Math.min((j + 1) / count, 1 - 0.57 / length(u, v)), top, wall)
  }
  return true
}

export default {
  id: 'w162153182',
  name: 'Hertford Street terraces',
  view: [-60.5398, -993.0388, -64.7071, -1008.0147, 4.4499],
  mass: terrace,
} satisfies BuildingDetail
