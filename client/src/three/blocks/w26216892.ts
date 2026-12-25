import type { Vec2 } from '../../geo'
import { foundationLevel, wallFooting } from '../foundations'
import type { Kit } from '../kit'
import { soldiers } from '../regional/magdaleneBrick'
import { groundOver, lodgeGrounds, streetWall } from '../regional/magdaleneGrounds'
import { facet, stack, type Point } from '../regional/magdaleneStreet'
import { length, yawOf } from '../streetPlan'
import { masonry, opening, type Opening } from './botolphMasonry'
import type { BuildingDetail } from './types'

// The Master's Lodge of 1966–8, by David Roberts and Geoffrey Clarke. Two
// storeys of orange-buff brick in five bays under a low hipped pantile roof.
// The garden front follows the elevation drawn on the New Library section.
// The north-east side is an estimate.
// https://cambridge2000.com/cambridge2000/html/0007/P7261873.html
// https://www.geograph.org.uk/photo/492489
// https://commons.wikimedia.org/wiki/File:Magdalene_College_Master%27s_Lodge_-_geograph.org.uk_-_3798688.jpg
// https://www.archdaily.com/986471/new-library-magdalene-college-niall-mclaughlin-architects
const brick = 'stock:#d8c1a6',
  course = 'stock:#cdb498',
  pantile = 'slate:#ffb084'
const teak = '#6f4a31',
  dark = '#3c3029',
  lead = 'metal:#8b8f90'
const eave = 6.6,
  floor = 3.35
export const lodgeRoof = { eave, ridge: 10, overhang: 0.85 }
const both = [-1, 1]

/** Teak-framed glass from floor to ceiling, set back in the brickwork. */
function tall(k: Kit, o: Opening, rail: boolean, door = false) {
  const { x, w, sill, head } = o,
    h = head - sill,
    y = (sill + head) / 2,
    z = -o.depth + 0.03
  k.box(x, y, z, w, h, 0.03, 'glass:#36424d')
  for (const s of both) {
    k.box(x + s * (w / 2 - 0.035), y, z + 0.03, 0.07, h, 0.07, teak)
    k.box(x, y + s * (h / 2 - 0.035), z + 0.03, w, 0.07, 0.07, teak)
  }
  if (w < 0.6) {
    for (const t of [0.32, 0.65]) k.box(x, sill + t * h, z + 0.03, w, 0.06, 0.06, teak)
    return
  }
  k.box(x, sill + h * 0.62, z + 0.03, w, 0.055, 0.06, teak)
  if (door) {
    k.box(x, sill + 0.16, z + 0.03, w - 0.1, 0.26, 0.05, teak)
    if (w > 1.5) for (const s of both) k.box(x + s * (w / 2 - 0.42), y, z + 0.035, 0.09, h, 0.07, teak)
    // The step runs down into the lawn, which falls along the wall.
    k.box(x, sill - 0.37, 0.06, w + 0.3, 0.74, 0.5, 'stone:#cfc7b6')
  }
  if (rail) {
    // A white balustrade guards the opening lights upstairs.
    k.box(x, sill + 0.98, -0.05, w, 0.04, 0.04, '#e4e2da')
    for (let i = 0; i <= 8; i++)
      k.box(x + (i / 8 - 0.5) * (w - 0.04), sill + 0.5, -0.05, 0.022, 0.94, 0.022, '#e4e2da')
  }
}

const model: BuildingDetail = {
  id: 'w26216892',
  name: "Master's Lodge, Magdalene College",
  partOf: 'w137975134',
  // The Chesterton Lane pavement, above the boundary wall of the college.
  view: [-141, -789.6, -122.2, -785.2, 5.4],
  wall: brick,
  roof: pantile,
  eaves: eave,
  mass(k, site) {
    const p = site.points
    const level = foundationLevel(site)
    const faces: Opening[][] = [[], [], [], []]
    // Garden front, five equal bays of paired slots and tall lights.
    const bay = length(p[0], p[1]) / 5
    for (let i = 0; i < 5; i++) {
      const l = (i - 2.5) * bay
      faces[0].push(opening(l + 1.72, 0.36, floor + 0.15, 6.15, 0.14))
      faces[0].push(opening(l + 2.85, 1.16, floor + 0.15, 6.15, 0.14))
      if (i === 3) {
        for (const x of [0.5, bay - 0.5]) faces[0].push(opening(l + x, 0.36, 0.12, 2.9, 0.14))
        continue
      }
      faces[0].push(opening(l + 1.72, 0.36, 0.12, 2.9, 0.14))
      const wide = i === 2 || i === 4
      faces[0].push(opening(l + (wide ? 3.1 : 2.85), wide ? 1.86 : 1.16, 0.12, 2.9, 0.14))
    }
    // Five square lights tucked under the eaves towards Chesterton Lane.
    const w = length(p[2], p[3])
    for (const x of [8.4, 10.7, 13, 15.4, 17.7]) faces[2].push(opening(x - w / 2, 1.1, 5.1, 6.2, 0.1))
    // The south-west end over the drive, and its estimated counterpart.
    const e = length(p[3], p[0]) / 2
    for (const [i, xs] of [
      [3, [2.9, 6.6, 7.7, 10.6, 11.75]],
      [1, [3.1, 4.25, 7.4, 11.4]],
    ] as [number, number[]][])
      for (const x of xs) {
        const slot = [6.6, 7.7, 11.75, 4.25].includes(x)
        faces[i].push(opening(x - e, slot ? 0.4 : 1.12, floor + 0.15, 6.15, 0.14))
      }
    faces[3].push(opening(7.15 - e, 1, 0.3, 2.6, 0.14), opening(10.9 - e, 1.12, 0.6, 2.9, 0.14))
    faces[1].push(opening(3.1 - e, 1.12, 0.3, 2.9, 0.14), opening(11.4 - e, 1.12, 0.3, 2.9, 0.14))
    for (let i = 0; i < 4; i++) {
      const a = p[i],
        b = p[(i + 1) % 4],
        run = length(a, b)
      const base = k.scope === 'building' ? -0.12 : wallFooting(a, b, level, -0.12)
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
        masonry(k, run, base, eave, brick, faces[i], '#a3805f')
        // The lane side is plain brickwork between slim movement joints.
        if (i !== 2) soldiers(k, run, floor - 0.32, 0.44, course)
        if (i % 2 === 0)
          for (let j = 1; j < 5; j++)
            k.box((j - 2.5) * bay, (eave + base) / 2, 0.006, 0.055, eave - base, 0.03, '#6b5240')
        for (const o of faces[i]) {
          if (i === 2) {
            k.box(o.x, (o.sill + o.head) / 2, -0.06, o.w, o.head - o.sill, 0.03, 'glass:#343c45')
            for (const s of both) {
              k.box(o.x + s * (o.w / 2 - 0.04), (o.sill + o.head) / 2, -0.03, 0.08, o.head - o.sill, 0.07, dark)
              k.box(
                o.x,
                (o.sill + o.head) / 2 + s * (o.head - o.sill - 0.08) * 0.5,
                -0.03,
                o.w,
                0.08,
                0.07,
                dark
              )
            }
          } else tall(k, o, o.sill > floor && o.w > 0.6, o.sill < 0.5 && o.w > 0.6)
        }
        // A thin canopy marks the paired lights over the entrance.
        if (i === 3) k.box(7.15 - e, 6.22, 0.3, 2.1, 0.09, 0.62, '#d5d0c4')
      })
    }
    if (k.scope === 'district') {
      const ground = groundOver(level)
      streetWall(k, ground)
      lodgeGrounds(k, ground)
    }
    // Hipped roof on boarded eaves. Ribs follow the pantiles down each slope.
    const { ridge, overhang } = lodgeRoof
    const [a, b] = p,
      yaw = yawOf(a, b)
    const long = length(a, b),
      deep = length(b, p[2])
    k.at((p[0][0] + p[2][0]) / 2, 0, (p[0][1] + p[2][1]) / 2, yaw, () => {
      const x = long / 2 + overhang,
        z = deep / 2 + overhang,
        top = x - z,
        lo = eave + 0.06
      const corner: Point[] = [
        [-x, lo, z],
        [x, lo, z],
        [x, lo, -z],
        [-x, lo, -z],
      ]
      const L: Point = [-top, ridge, 0],
        R: Point = [top, ridge, 0]
      facet(k, [corner[0], corner[1], R, L], pantile)
      facet(k, [corner[1], corner[2], R], pantile)
      facet(k, [corner[2], corner[3], L, R], pantile)
      facet(k, [corner[3], corner[0], L], pantile)
      facet(
        k,
        [corner[3], corner[2], corner[1], corner[0]].map(([u, y, v]): Point => [u, y - 0.03, v]),
        '#83684d'
      )
      for (const [u, v] of [
        [L, corner[0]],
        [L, corner[3]],
        [R, corner[1]],
        [R, corner[2]],
        [L, R],
      ])
        k.rod(u[0], u[1] + 0.03, u[2], v[0], v[1] + 0.03, v[2], 0.095, 'slate:#e79a70', 6)
      const rise = ridge - lo
      for (const s of both) {
        k.box(0, lo - 0.02, s * z, 2 * x + 0.06, 0.14, 0.1, lead)
        k.box(s * x, lo - 0.02, 0, 0.1, 0.14, 2 * z, lead)
        for (let u = -x + 0.3; u < x; u += 0.34) {
          const up = Math.min(z, x - Math.abs(u))
          if (up > 0.25)
            k.rod(u, lo + 0.02, s * z, u, lo + 0.02 + (rise * up) / z, s * (z - up), 0.042, 'slate:#f3a479', 4)
        }
        for (let v = -z + 0.3; v < z; v += 0.34) {
          const up = z - Math.abs(v)
          if (up > 0.25)
            k.rod(s * x, lo + 0.02, v, s * (x - up), lo + 0.02 + (rise * up) / z, v, 0.042, 'slate:#f3a479', 4)
        }
      }
      // Rooflights lie near the ridge on the lane side.
      const pitch = Math.atan2(rise, z)
      for (const [u, run, up] of [
        [0.6, 5.2, 7],
        [-4.1, 1.7, 6.9],
        [6.4, 0.9, 4.6],
      ]) {
        const y = lo + (rise * up) / z + 0.09,
          v = -(z - up)
        k.box(u, y, v, run, 0.09, 0.86, lead, -pitch)
        k.box(u, y + 0.03, v - 0.01, run - 0.16, 0.08, 0.7, 'glass:#5d6b76', -pitch)
      }
      stack(k, -long / 2 + 4.3, 1.6, 0.66, 0.66, 8, 10.35, 'stock:#a78a76', 0)
      stack(k, 5.4, -1.5, 0.74, 0.74, 8, 10.7, 'stock:#a78a76', 1)
    })
    return true
  },
}
export default model
