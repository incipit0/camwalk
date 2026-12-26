import { ShapeUtils, Vector2 } from 'three'
import type { Feature, Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { coat } from '../homeFinish'
import type { Place } from '../placePainters'
import {
  gardenWall,
  glazed,
  hedge,
  houseDoor,
  pave,
  pitched,
  sheet,
  stack,
  threshold,
  walls,
  type P3,
} from '../placeParts'
import { strip } from '../ruralParts'
import plan, { court, lane, limes } from './plans/howesPlace'

// Howes Place and the former National Institute of Agricultural Botany.
// The old offices are now private flats. The council's appraisal of
// February 2024 shows a 2018 aerial, the original arch, the four doors
// at 1A–2B, the green and the paired rows of pleached limes, pp 3, 9–16.
// https://www.greatercambridgeplanning.org/media/gbmartkj/howes-place-conservation-area-appraisal.pdf
// Conversion and changes to the offices in 2021–22
// https://www.cambridge2000.com/cambridge2000/html/2002/PC269636.html
// https://coulson.co.uk/project/former-niab-building-flats-cambridge/
//
// The local EA survey bounds the roof heights. The breaks in the
// mansards, dormers, fenestration and rear ranges are estimates. No
// current passage through the historic arch is mapped. The old central
// mulberry survives on the green. Verge widths, lime spacing and gaps
// along the unkerbed lanes are estimated from the aerial and photos.
const brick = coat('gault:#d2c7ac').tint
const pale = coat('gault:#dfd6bd').tint
const tile = coat('plain:#755546').tint
const stone = 'stone:#dad2bd'
const lead = 'metal:#636865'
const white = '#efeee7'
const blue = '#233e59'
const glass = 'glass:#495565'
const gravel = 'aggregate:#b3a58d'
const lawn = 'grass:#799a50'
const avenue = yawOf(lane(0, 0), lane(1, 0))

function sash(k: Kit, x: number, y: number, h = 1.62, w = 1.08) {
  glazed(k, x, y, w, h, { frame: white, lights: 1, transom: 0.5 })
  for (const s of [-1, 1]) {
    k.box(x + (s * w) / 6, y + h / 2, 0.036, 0.023, h - 0.08, 0.03, white)
    k.box(x, y + h / 2 + (s * h) / 4, 0.035, w - 0.08, 0.023, 0.03, white)
  }
}

// Segmental fanlights under the painted doorcases and a larger version
// of the same detail over the former carriage entrance.
function arch(k: Kit, x: number, y: number, r: number, rim: number, band: string, fill: string) {
  const point = (i: number, radius: number, z: number): P3 => [
    x + Math.cos((i * Math.PI) / 12) * radius,
    y + Math.sin((i * Math.PI) / 12) * radius,
    z,
  ]
  for (let i = 0; i < 12; i++) {
    k.tri([x, y, 0.05], point(i, r, 0.05), point(i + 1, r, 0.05), fill)
    sheet(k, [point(i, r, 0.1), point(i, r + rim, 0.1), point(i + 1, r + rim, 0.1), point(i + 1, r, 0.1)], band)
    if (i === 4 || i === 8) {
      const [u, v] = point(i, r, 0)
      k.rod(x, y, 0.06, u, v, 0.06, r * 0.027, band, 5)
    }
  }
  k.box(x, y + r + rim * 0.48, 0.099, rim * 1.16, rim * 1.42, 0.1, band)
}

function doorway(k: Kit, x: number, y: number, fan: boolean) {
  houseDoor(k, x, y, blue, white, false)
  arch(k, x, y + 2.13, 0.45, 0.125, white, fan ? glass : white)
  k.box(x, y + 2.44, 0.02, 1.51, 0.61, 0.04, white)
  sheet(
    k,
    [
      [x - 0.86, y + 2.73, 0.08],
      [x + 0.86, y + 2.73, 0.08],
      [x, y + 3.2, 0.08],
    ],
    white
  )
  for (const s of [-1, 1]) {
    // Continue the stone step under the wider pilaster bases.
    k.box(x + s * 0.7, y - 0.05, 0.22, 0.25, 0.16, 0.5, 'stone:#bdb5a6')
    const u = x + s * 0.63
    k.box(u, y + 1.33, 0.084, 0.23, 2.68, 0.18, white)
    for (const h of [0.085, 2.1, 2.68]) k.box(u, y + h, 0.1, 0.32, 0.115, 0.24, white)
    k.box(x + s * 0.44, y + 2.98, 0.075, 1.055, 0.13, 0.36, white, 0, 0, -s * 0.49)
    k.box(x + s * 0.44, y + 3.06, 0.075, 1.085, 0.045, 0.39, lead, 0, 0, -s * 0.49)
  }
}

/** Two of Morley Horder's paired cottages. Continuous tile roof,
 * symmetrical sashes and the little round lights above the end doors. */
function cottages(k: Kit, site: Feature, divided: boolean) {
  const eaves = divided ? 6.1 : 6
  walls(k, site, eaves, (face, base, i) => {
    const { w } = face
    k.box(0, (eaves + base) / 2, -0.11, w + 0.01, eaves - base, 0.22, brick)
    k.box(0, 3.28, 0, w + 0.07, 0.13, 0.095, brick)
    if (i === 2) {
      for (const s of [-1, 1]) {
        const outer = s * w * 0.411
        doorway(k, outer, threshold(k, site, face, outer), true)
        k.cyl(outer, 4.56, 0.032, 0.455, 0.455, 0.074, white, 18, Math.PI / 2)
        k.cyl(outer, 4.56, 0.076, 0.37, 0.37, 0.03, glass, 18, Math.PI / 2)
        for (const r of [0, Math.PI / 2]) k.box(outer, 4.56, 0.107, 0.037, 0.78, 0.045, white, 0, 0, r)
        const inner = s * w * 0.237
        if (divided) doorway(k, inner, threshold(k, site, face, inner), false)
        else sash(k, inner, 0.94)
        sash(k, inner, 3.8)
        for (const y of [0.94, 3.8]) sash(k, s * w * 0.079, y)
        k.cyl(s * (w / 2 - 0.17), eaves / 2, 0.08, 0.055, 0.055, eaves, lead, 6)
      }
    } else {
      const bays = i === 0 ? 6 : 2
      for (let j = 0; j < bays; j++) {
        const x = ((j + 0.5) / bays - 0.5) * w
        if (!i && (j === 1 || j === 4)) houseDoor(k, x, threshold(k, site, face, x), blue)
        else glazed(k, x, 0.96, 1.05, 1.49, { transom: 0.5 })
        glazed(k, x, 3.84, 1.05, 1.49, { transom: 0.5 })
      }
    }
  })
  const [a, , b, c] = site.points
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(b, c), () => {
    const w = length(b, c) / 2
    pitched(k, { w, d: 3.21, eaves, ridge: 7.9, finish: tile, wall: brick, hips: [3.16, 3.16], over: 0.29 })
    for (const x of [-4.58, 4.58]) stack(k, x, 0, 6.9, 9.13, brick, 3)
    if (!divided) {
      for (const x of [-w + 0.74, w - 0.74]) stack(k, x, 0, 5.8, 7.83, brick, 2)
    }
  })
}

// A steep skirt with hips on all four sides. The upper pitch
// continues from the break, with its ridge along the longer side.
function mansard(
  k: Kit,
  left: number,
  right: number,
  front: number,
  back: number,
  eaves: number,
  ridge: number
) {
  const w = Math.max(right - left, back - front) / 2
  const d = Math.min(right - left, back - front) / 2
  const knee = eaves + 2.53
  const inset = 0.93
  k.at((left + right) / 2, 0, -(front + back) / 2, d === (right - left) / 2 ? Math.PI / 2 : 0, () => {
    for (const s of [-1, 1]) {
      const skirt = (a: number, b: number) => {
        sheet(
          k,
          [
            [-a - 0.24, eaves, b + 0.24],
            [a + 0.24, eaves, b + 0.24],
            [a - inset, knee, b - inset],
            [-a + inset, knee, b - inset],
          ],
          tile
        )
        k.box(0, eaves - 0.07, b + 0.09, a * 2 + 0.5, 0.15, 0.32, white)
        k.box(0, eaves - 0.02, b + 0.29, a * 2 + 0.56, 0.09, 0.09, lead)
      }
      k.at(0, 0, 0, s < 0 ? Math.PI : 0, () => skirt(w, d))
      k.at(0, 0, 0, (s * Math.PI) / 2, () => skirt(d, w))
    }
    const hip = d - inset - 0.11
    pitched(k, {
      w: w - inset,
      d: d - inset,
      eaves: knee,
      ridge,
      finish: tile,
      wall: pale,
      hips: [hip, hip],
      over: 0,
      trim: lead,
    })
  })
}

function dormer(k: Kit, x: number) {
  k.at(x, 0, -0.035, 0, () => {
    k.box(0, 8.82, -0.54, 1.5, 1.7, 1.08, lead)
    sash(k, 0, 8.13, 1.33, 1)
    k.at(0, 0, -0.51, 0, () =>
      pitched(k, {
        w: 0.8,
        d: 0.58,
        eaves: 9.61,
        ridge: 10.03,
        finish: tile,
        wall: white,
        hips: [0.5, 0.5],
        over: 0.09,
      })
    )
  })
}

function carriageArch(k: Kit) {
  const dark = 'matte:#403e35'
  k.box(0, 1.08, 0.023, 3.2, 2.3, 0.056, dark)
  arch(k, 0, 2.23, 1.6, 0.35, brick, dark)
  for (const s of [-1, 1]) {
    k.box(s * 1.77, 1.11, 0.095, 0.38, 2.31, 0.21, brick)
    for (let y = 0.23; y <= 2.28; y += 0.32) k.box(s * 1.77, y, 0.17, 0.46, 0.106, 0.15, brick)
    k.box(s * 1.77, 2.23, 0.15, 0.51, 0.17, 0.29, stone)
    k.box(s * 0.8, 1.12, 0.068, 1.54, 2.22, 0.04, 'wood:#4e5047')
    for (let i = 0; i < 8; i++) k.box(s * (i + 0.5) * 0.19, 1.12, 0.09, 0.012, 2.19, 0.012, dark)
  }
}

function offices(k: Kit, site: Feature) {
  // The original court opens towards Huntingdon Road. A central bay
  // rises clear of the flanking ranges and the arch faces Howes Place.
  const counts: Record<number, number> = {
    0: 3,
    2: 6,
    3: 3,
    4: 1,
    5: 3,
    6: 2,
    7: 4,
    8: 7,
    10: 1,
    11: 5,
    12: 3,
    13: 2,
    14: 3,
    26: 2,
    27: 1,
    28: 7,
    29: 2,
    30: 2,
    31: 5,
  }
  const oldEaves = 7.56
  const officeTop = 9.16
  function elevation(ring: Vec2[], courtSide: boolean) {
    walls(
      k,
      site,
      oldEaves,
      (face, base, i) => {
        const { w } = face
        const modern = courtSide || (i >= 15 && i <= 25)
        const high = modern ? officeTop : i === 5 ? 10.52 : oldEaves
        k.box(0, (high + base) / 2, -0.11, w + 0.025, high - base, 0.22, modern ? brick : pale)
        if (modern) {
          // Curtain glazing over the brick lower floor on the rear spur.
          const screen = !courtSide && i >= 20 && i <= 22
          const n = Math.max(1, Math.round(w / 3.35))
          k.box(0, high, 0, w + 0.13, 0.21, 0.31, lead)
          if (screen) {
            k.box(0, 6.04, 0.021, w, 5.8, 0.06, 'metal:#858780')
            k.box(0, 6.07, 0.066, w, 0.29, 0.07, lead)
          }
          for (let j = 0; j < n; j++) {
            const x = w * ((j + 0.5) / n - 0.5)
            if ((i === 16 || (courtSide && i === 0)) && j === Math.floor(n / 2)) {
              houseDoor(k, x, threshold(k, site, face, x), blue)
              k.box(x, 2.39, 0.48, 2.28, 0.13, 1.11, lead)
            } else glazed(k, x, 0.77, 1.68, 1.54, { frame: white, transom: 0.75 })
            for (const y of [3.72, 6.67])
              k.at(x, 0, screen ? 0.069 : 0, 0, () => {
                glazed(k, 0, y, screen ? w / n - 0.08 : 1.83, 1.59, {
                  frame: screen ? 'metal:#c0c4c1' : white,
                  transom: 0.75,
                  lights: screen ? 3 : 2,
                })
              })
          }
          return
        }
        for (const y of [0.31, 3.73]) k.box(0, y, 0, w + 0.06, 0.15, 0.13, brick)
        const n = counts[i] ?? 0
        if (i === 14) carriageArch(k)
        for (let j = 0; j < n; j++) {
          const x = ((j + 0.5) / n - 0.5) * w
          if (i === 5 && j === 1) doorway(k, 0, threshold(k, site, face, 0), true)
          else if (i !== 14 || j !== 1) sash(k, x, 1.01, 1.94, 1.13)
          sash(k, x, 4.54, 1.89, 1.13)
          if (i === 5) sash(k, x, 8.06, 1.62, 1.09)
          if ([2, 3, 7, 8, 11, 28, 31].includes(i) && j % 2 === 1 && j + 1 < n) dormer(k, x)
        }
        if (n >= 3) k.cyl(-w / 2 + 0.19, high / 2, 0.11, 0.068, 0.068, high, lead, 7)
      },
      ring
    )
  }
  elevation(site.points, false)
  for (const ring of site.holes ?? []) elevation(ring, true)

  // Preserve the open rear courtyard. A deck closes the irregular
  // junctions under the mansards, another caps the later flat ranges.
  const deck = (outline: Vec2[], y: number) => {
    const holes = site.holes ?? []
    const points = [...outline, ...holes.flat()]
    const vectors = (ring: Vec2[]) => ring.map(([x, z]) => new Vector2(x, z))
    for (const indices of ShapeUtils.triangulateShape(vectors(outline), holes.map(vectors))) {
      const [a, b, c] = indices.map((i) => points[i])
      const corners = [a, b, c].map(([x, z]): P3 => [x, y, z])
      if ((b[0] - a[0]) * (c[1] - a[1]) > (b[1] - a[1]) * (c[0] - a[0])) corners.reverse()
      k.tri(corners[0], corners[1], corners[2], 'matte:#76736e')
    }
  }
  deck(site.points, 7.39)
  deck([...site.points.slice(15, 26), court(10, 33.83), court(39.9, 33.68), court(39.2, 17.28)], officeTop)
  const a = site.points[31]
  k.at(a[0], 0, a[1], yawOf(a, site.points[0]), () => {
    mansard(k, -0.03, 15.07, -0.03, 9.08, 7.55, 11.83)
    mansard(k, 4.59, 12.08, 6.65, 31.2, 7.52, 11.64)
    mansard(k, 1.62, 25.82, 25.31, 34.72, 7.57, 12.23)
    mansard(k, 21.34, 43.94, 26.59, 34.55, 7.53, 12.14)
    mansard(k, 35.36, 49.48, 1.56, 9.81, 7.51, 11.81)
    mansard(k, 39.09, 44.06, 7.3, 27.05, 7.54, 11.1)
    k.at(23.56, 0, -25.87, Math.PI / 2, () => {
      k.box(0, 8.89, 0, 11.02, 3.21, 6.61, pale)
      pitched(k, {
        w: 5.64,
        d: 3.43,
        eaves: 10.56,
        ridge: 12.8,
        wall: pale,
        finish: tile,
        hips: [3.4, 3.4],
        over: 0.27,
      })
    })
    // The aerial shows a dark roof over the far spur, a long
    // service run on the flat roof and vents at the two corners.
    k.at(6.81, 0, -77.97, Math.PI / 2, () =>
      pitched(k, {
        w: 13.17,
        d: 4.54,
        eaves: 9.4,
        ridge: 11.25,
        wall: brick,
        finish: coat('slate:#595953').tint,
        hips: [4.4, 4.4],
        over: 0.15,
        trim: lead,
      })
    )
    k.box(24.5, 9.36, -57.82, 27.9, 0.4, 1.17, 'metal:#b3b1a9')
    for (const x of [11.4, 17.3, 23.2, 29.1, 35]) {
      k.box(x, 9.62, -57.82, 1.7, 0.17, 1.54, 'metal:#9d9c95')
    }
    for (const [x, z] of [
      [4.2, -58.5],
      [42.6, -43.7],
      [47.2, -58.6],
      [41.2, -67.3],
      [48.6, -68.5],
    ]) {
      k.box(x, 9.54, z, 2.4, 0.81, 1.38, 'metal:#b1b1a7')
      for (const s of [-1, 1]) k.cyl(x + s * 0.58, 9.97, z, 0.46, 0.46, 0.09, lead, 10)
    }
    for (const [x, z, top] of [
      [7.8, -4.34, 13.1],
      [8.46, -19.1, 12.86],
      [16.5, -29.1, 13.19],
      [32, -30, 13.21],
      [42, -5.8, 13.07],
    ])
      stack(k, x, z, 8.4, top, brick, 4)
  })
}

// A pair of trained boughs either side of the pollard head. Chamfer
// the top of the continuous crown and leave the trunks clear below.
function lime(k: Kit, { point: [x, z], left, right }: (typeof limes)[number], i: number) {
  const bark = 'wood:#746652'
  const a = -left - 0.018,
    b = right + 0.018
  const top = 5.26 + (i % 4) * 0.047
  const leaf = 'foliage:' + ['#688641', '#709045', '#6b8c43'][i % 3]
  const outline: Vec2[] = [
    [-0.65, 2.87],
    [-0.93, 3.27],
    [-0.91, top - 0.37],
    [-0.55, top],
    [0.59, top],
    [0.92, top - 0.35],
    [0.93, 3.3],
    [0.65, 2.87],
  ]
  terrain(k, () =>
    k.at(x, 0, z, avenue, () => {
      k.cyl(0, 1.42, 0, 0.136, 0.177, 3.1, bark, 8)
      for (const end of [a, b]) {
        const s = Math.sign(end)
        k.rod(0, 2.33, 0, end * 0.44, 2.71, 0, 0.09, bark, 6)
        k.rod(end * 0.44, 2.71, 0, end, 2.89, 0, 0.055, bark, 5)
        k.rod(end * 0.24, 2.58, 0, end * 0.35, 3.52, s * 0.6, 0.065, bark, 5)
        k.rod(end * 0.65, 2.79, 0, end * 0.8, 3.62, -s * 0.61, 0.046, bark, 5)
      }
      const p = (u: number, i: number): P3 => [u, outline[i][1], outline[i][0]]
      for (let j = 0; j < outline.length; j++) {
        const m = (j + 1) % outline.length
        sheet(k, [p(a, j), p(a, m), p(b, m), p(b, j)], j === 7 ? 'foliage:#40582c' : leaf)
      }
      sheet(k, outline.map((_, j) => p(a, j)).reverse(), leaf)
      sheet(
        k,
        outline.map((_, j) => p(b, j)),
        leaf
      )
    })
  )
}

const place: Place = {
  homes: {
    r11350640: offices,
    w166961534(k, site) {
      cottages(k, site, true)
    },
    w166961537(k, site) {
      cottages(k, site, false)
    },
  },
  ribbon(k, f, i, s) {
    if (f.id === 'w4076072') {
      // Narrow single lane around the green, tight to the front steps.
      strip(k, s, -1.7, 1.7, 'asphalt:#85827c', -0.011)
      for (const sign of [-1, 1]) strip(k, s, sign * 1.7, sign * 2.35, gravel, -0.017)
      return
    }
    strip(k, s, -2.95, 2.95, 'asphalt:#7e7c78', -0.009)
    for (const sign of [-1, 1]) {
      const head = i === 2 && sign === 1
      const end = head ? 0.35 : 1
      const start = i ? 0 : 8.1 / s.d
      strip(k, s, sign * 2.95, sign * 6.99, lawn, -0.044, start, end)
      strip(k, s, sign * 4.15, sign * 5.63, 'asphalt:#908b80', -0.018, start, end)
      if (head) {
        // Step in as the last of the paired limes gives way to the
        // shallower front gardens at the head of the avenue.
        strip(k, s, 2.95, 5.25, lawn, -0.044, end, 1)
        strip(k, s, [4.15, 3.77], [5.63, 5.25], 'asphalt:#908b80', -0.018, end, 0.47)
        strip(k, s, 3.77, 5.25, 'asphalt:#908b80', -0.018, 0.47, 1)
      }
    }
  },
  *paint(k) {
    // Green and former institute forecourt, including the approach
    // through the hedges across Huntingdon Road from the college grounds.
    pave(k, [lane(118, 6), lane(118, 17.1), lane(166.8, 18.1), lane(166.8, 6.5)], -0.036, lawn)
    pave(k, [lane(16.7, -66.4), lane(13, -14.2), lane(27.97, -14.2), lane(25.41, -66.4)], -0.04, lawn)
    pave(
      k,
      [
        court(15, -0.25),
        court(35.55, -0.25),
        court(35.55, 5.8),
        court(39.2, 5.89),
        court(39.2, 26.78),
        court(26.86, 26.78),
        court(26.86, 20.16),
        court(20.2, 20.16),
        court(20.2, 25.44),
        court(11.9, 25.44),
        court(11.9, 8.95),
        court(15, 8.95),
      ],
      -0.026,
      gravel
    )
    pave(k, [court(21.3, 0), court(25.8, 0), court(25, -12.65), court(22, -12.65)], -0.024, gravel)
    // The rear door on Howes Place has a break in the hedge.
    pave(k, [lane(70.96, -5.6), lane(72.86, -5.6), lane(72.86, -13.66), lane(70.96, -13.66)], -0.019, gravel)
    // The lane w4076072 is 0.69 m and 0.93 m from the fronts at
    // w166961537. Bring its gravel margin to the two stone steps
    // and leave the strip beneath the windows green.
    pave(
      k,
      [
        [-1358.92, -2025.011],
        [-1359.306, -2025.335],
        [-1360.365, -2024.108],
        [-1359.96, -2023.769],
      ],
      -0.024,
      gravel
    )
    pave(
      k,
      [
        [-1369.523, -2012.352],
        [-1370.097, -2012.832],
        [-1371.155, -2011.606],
        [-1370.564, -2011.11],
      ],
      -0.024,
      gravel
    )
    // The former laundry at 6A and 6B shows only windows towards the
    // green (2024 appraisal, p. 5). Estimate two gravel paths from the
    // drive to the end doors of w166961557. Follow the walls of
    // w166961555 and w166961537 as far as their respective corners.
    pave(
      k,
      [
        [-1348.38, -2031.942],
        [-1344.46, -2028.746],
        [-1343.6, -2029.8],
        [-1347.453, -2033.078],
      ],
      -0.024,
      gravel
    )
    pave(
      k,
      [
        [-1354.55, -2024.578],
        [-1350.713, -2021.263],
        [-1351.604, -2020.233],
        [-1353.3, -2021.7],
        [-1355.495, -2023.484],
      ],
      -0.024,
      gravel
    )
    yield
    // Walks around the enclosed lawn follow the hole in the map.
    pave(
      k,
      [court(10.11, 34.77), court(39.88, 34.21), court(40.24, 50.88), court(10.33, 51.34)],
      -0.038,
      gravel
    )
    pave(k, [court(11.71, 36.4), court(38.28, 35.81), court(38.63, 49.28), court(11.93, 49.73)], -0.029, lawn)
    // Two apron crossings among the limes for the subdivided pair.
    for (const s of [79.73, 93.36]) {
      pave(
        k,
        [lane(s - 3.39, 6.7), lane(s + 3.39, 6.7), lane(s + 3.39, 11.44), lane(s - 3.39, 11.44)],
        -0.024,
        gravel
      )
    }
    for (const s of [78.12, 81.67, 91.36, 94.94])
      pave(
        k,
        [lane(s - 0.59, 5.6), lane(s + 0.59, 5.6), lane(s + 0.59, 6.75), lane(s - 0.59, 6.75)],
        -0.023,
        gravel
      )
    pave(k, [lane(83.12, 6.7), lane(89.97, 6.7), lane(89.97, 11.26), lane(83.12, 11.26)], -0.026, lawn)
    yield
    for (const [name, line, depth, height] of plan.walls) {
      if (name.startsWith('forecourt')) {
        gardenWall(k, line, height, pale, stone, depth)
        for (const [x, z] of line)
          terrain(k, () => {
            k.box(x, 0.77, z, 0.63, 1.91, 0.63, pale, 0, avenue)
            k.box(x, 1.73, z, 0.79, 0.16, 0.79, stone, 0, avenue)
            k.box(x, 1.85, z, 0.64, 0.12, 0.64, stone, 0, avenue)
          })
      } else if (name === 'link' || name === 'return') gardenWall(k, line, height, brick, tile, depth)
      else hedge(k, line, height, depth, name === 'green' ? '#466635' : '#5c753d')
      yield
    }
    for (const [i, tree] of limes.entries()) {
      lime(k, tree, i)
      yield
    }
  },
}
export default place
