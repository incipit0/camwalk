import type { Vec2 } from '../../geo'
import { wallProfile, foundationLevel } from '../foundations'
import { terrain, type Kit } from '../kit'
import { arc, archRing, archedDoor, black, edge, flank, mass, pitch } from '../regional/devonshireParts'
import { glazed, sheet, shrub, type P3 } from '../regional/placeParts'
import { length, yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Railway Cottages, five houses of about 1850 in Tudor dress, locally listed.
// Mill Road was raised past them for the bridge of 1889. History and most of
// the views: 124-134 Mill Road, Mill Road History Project, third edition,
// January 2016,
// https://capturingcambridge.org/wp-content/uploads/2015/09/124-134_Mill_RoadCottages-3rd_edition-2016-01-31.pdf
// Front: two photographs from before the 1980s restoration in that report.
// East end: a view from the bridge of 2015 in the same report.
// Stacks: https://www.geograph.org.uk/photo/1070871, 6 December 2008, and
// https://www.geograph.org.uk/photo/6982115, 4 October 2021.
// Measured: outline, main eaves and ridge and the stacks on the party walls,
// from the Environment Agency lidar of December 2019. The size of each opening,
// the pitch of the gables, the lower east stack and all of the rear are estimates.
// A sixth stack at the west end shows in old views and on a plan of 1985, but
// not in 2008, so it is left out.
const brick = 'stock:#fff3c0',
  soot = 'stock:#e9e0b4',
  arch = 'stock:#f3d3a0',
  stone = 'stone:#f1ecdf',
  slate = 'slate:#aca8ad',
  timber = 'matte:#e6e4dc'
const eaves = 5.6,
  ridge = 8.1,
  back = 8.3,
  // Between the gables the front stands back from the mapped line, which the
  // path outside nearly touches.
  set = 0.8,
  steep = 1.07
const mid = (set + back) / 2,
  rise = (ridge - eaves) / (mid - set)
const floor = 0.1

/** Window with timber mullions, a flat brick head and a stone sill. */
const lights = (k: Kit, x: number, sill: number, w: number, h: number, n: number) =>
  glazed(k, x, sill, w, h, { frame: timber, lights: n, transom: h > 1 ? 0.66 : 0, sill: stone, lintel: arch })

/** Gable with stone copings and kneelers, facing local +Z about x. */
function gable(k: Kit, x: number, half: number, foot: number, finial = true) {
  const top = foot + half * steep,
    run = Math.hypot(half, top - foot) + 0.12
  sheet(
    k,
    [
      [x - half, foot, 0],
      [x + half, foot, 0],
      [x, top, 0],
    ],
    brick
  )
  for (const s of [-1, 1]) {
    k.box(
      x + (s * half) / 2,
      (foot + top) / 2 + 0.07,
      -0.12,
      run,
      0.13,
      0.34,
      stone,
      0,
      0,
      -s * Math.atan(steep)
    )
    k.box(x + s * (half - 0.05), foot - 0.02, -0.11, 0.26, 0.26, 0.36, stone)
  }
  if (finial) k.box(x, top + 0.13, -0.12, 0.2, 0.34, 0.3, stone)
}

/** Coped range at right angles to the front, from the front line to the back wall. */
function crossWing(k: Kit, u: Vec2, base: number, outer: -1 | 1) {
  const half = (u[1] - u[0]) / 2,
    x = u[0] + half,
    top = eaves + half * steep
  mass(k, u, [0, back + 0.05], [base, eaves], brick)
  gable(k, x, half, eaves)
  k.at(x, 0, -back - 0.05, Math.PI, () => gable(k, 0, half, eaves))
  for (const s of [-1, 1]) {
    const over = s === outer ? 0.12 : 0,
      far = x + s * (half + over),
      foot = eaves - over * steep
    const low: P3[] = [
        [far, foot, -0.25],
        [far, foot, 0.2 - back],
      ],
      high: P3[] = [
        [x, top, 0.2 - back],
        [x, top, -0.25],
      ]
    sheet(k, s > 0 ? [...low, ...high] : [low[1], low[0], high[1], high[0]], slate)
    if (over) k.box(far - s * 0.03, foot - 0.03, -back / 2, 0.16, 0.1, back - 0.3, black)
  }
  k.rod(x, top + 0.01, -0.25, x, top + 0.01, 0.2 - back, 0.08, slate, 5)
}

/** Small gable in the wall top over a bedroom window. */
function dormer(k: Kit, u: number, half: number, foot: number) {
  const top = foot + half * steep
  k.at(u, 0, -set, 0, () => {
    k.box(0, (eaves + foot) / 2, -0.1, 2 * half, foot - eaves, 0.2, brick)
    gable(k, 0, half, foot, half > 1.2)
    const cheek = -(foot - eaves) / rise,
      end = -(top - eaves) / rise
    for (const s of [-1, 1]) {
      flank(k, s * half, s, 0, () =>
        sheet(
          k,
          s > 0
            ? [
                [0, eaves, 0],
                [-cheek, foot, 0],
                [0, foot, 0],
              ]
            : [
                [cheek, foot, 0],
                [0, eaves, 0],
                [0, foot, 0],
              ],
          brick
        )
      )
      const slope: P3[] = [
        [s * half, foot, -0.2],
        [s * half, foot, cheek],
        [0, top, end],
        [0, top, -0.2],
      ]
      sheet(k, s > 0 ? slope : [slope[1], slope[0], slope[3], slope[2]], slate)
    }
  })
}

/** Central flue between two square shafts, on one corbelled base across the ridge. */
function cluster(k: Kit, u: number, depth: number, [from, cap, top]: P3) {
  const part = (d: number, w: number, deep: number, finish: string) => {
    k.box(u, (cap + top) / 2, -d, w, top - cap, deep, finish)
    for (const [y, out] of [
      [0.52, 0.07],
      [0.3, 0.1],
      [0.09, 0.17],
    ])
      k.box(u, top - y, -d, w + out, y > 0.4 ? 0.09 : 0.2, deep + out, finish)
  }
  k.box(u, (from + cap) / 2, -depth, 1.1, cap - from, 2.8, soot)
  k.box(u, cap - 0.03, -depth, 1.18, 0.16, 2.88, soot)
  part(depth, 0.85, 1.26, soot)
  for (const s of [-1, 1]) part(depth + s * 1.04, 0.6, 0.6, soot)
  for (const [d, h] of [
    [-1.04, 0.62],
    [-0.36, 0.72],
    [0.02, 0.8],
    [0.38, 0.7],
    [1.04, 0.74],
  ]) {
    k.cyl(u, top + h / 2, -depth - d, 0.115, 0.145, h, '#8f4a35', 7)
    k.cyl(u, top + h - 0.04, -depth - d, 0.145, 0.145, 0.07, '#7a3d2c', 7)
  }
}

/** The external chimney on the east end, with sloping shoulders and a blind arch. */
function breast(k: Kit, base: number) {
  const depth = 4.2,
    [wide, narrow] = [1.95, 1.4],
    [low, high] = [3.1, 5],
    out = 0.44
  k.box(0.27, (base + low) / 2, -depth, 0.5, low - base, 2 * wide, brick)
  k.box(0.6, (low + 7.3) / 2, -depth, 1.16, 7.3 - low, 2 * narrow, brick)
  flank(k, 0.45, -1, depth, () => {
    for (const s of [-1, 1]) {
      const side: P3[] = [
        [s * narrow, low, out],
        [s * wide, low, out],
        [s * narrow, high, out],
      ]
      sheet(k, s > 0 ? side : [side[1], side[0], side[2]], brick)
      const slope: P3[] = [
        [s * wide, low, out],
        [s * wide, low, 0],
        [s * narrow, high, 0],
        [s * narrow, high, out],
      ]
      sheet(k, s > 0 ? slope : [slope[1], slope[0], slope[3], slope[2]], soot)
    }
    const line = arc(0, 1.05, 1.3, 0.6, 7)
    k.box(0, 0.55, out - 0.01, 1.3, 1, 0.03, 'stock:#a99f80')
    for (let i = 1; i < 7; i++)
      k.tri(
        [line[0][0], line[0][1], out + 0.004],
        [line[i + 1][0], line[i + 1][1], out + 0.004],
        [line[i][0], line[i][1], out + 0.004],
        'stock:#a99f80'
      )
    archRing(k, line, arch, 0.24, out - 0.03, 0.08)
  })
  cluster(k, 0.6, depth, [6.9, 7.4, 10.4])
}

const model: BuildingDetail = {
  id: 'w134949672',
  name: 'Railway Cottages',
  view: [1569.5, 578.2, 1558, 582.1, 4.6],
  wall: brick,
  eaves,
  roofRise: ridge - eaves,
  mass(k, site) {
    const p = site.points
    if (p.length !== 12) return false
    const [a, b] = [p[9], p[10]],
      long = length(a, b)
    const base =
      k.scope === 'building'
        ? -0.12
        : Math.min(...p.map((q, i) => wallProfile(q, p[(i + 1) % 12], foundationLevel(site), -0.12).base))
    // X runs west along the front from its east end.
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      const east: Vec2 = [0.45, 5.6],
        west: Vec2 = [43.2, long - 0.02]
      mass(k, [east[1], west[0]], [set, back], [base, eaves], brick)
      crossWing(k, east, base, -1)
      crossWing(k, west, base, 1)
      // The slopes run on to the valleys of the two end ranges.
      const inner = (ridge - eaves) / steep
      for (const s of [1, -1]) {
        const z = -mid + s * (mid - set),
          foot: P3[] = [
            [east[1], eaves, z],
            [west[0], eaves, z],
          ],
          top: P3[] = [
            [west[0] + inner, ridge, -mid],
            [east[1] - inner, ridge, -mid],
          ]
        sheet(k, s > 0 ? [...foot, ...top] : [foot[1], foot[0], top[1], top[0]], slate)
      }
      k.rod(east[1] - inner, ridge + 0.01, -mid, west[0] + inner, ridge + 0.01, -mid, 0.08, slate, 5)
      for (const [i, u] of [9.76, 19.5, 29.3, 39].entries())
        cluster(k, u, mid, [ridge - 1.1, 8.75, 11.8 - (i % 2) * 0.08])
      breast(k, base)

      // End gables: a wide window over a doorway and a narrower one.
      for (const [x, s] of [
        [3, 1],
        [46, -1],
      ]) {
        lights(k, x, 4.05, 1.45, 1.35, 3)
        archedDoor(k, x - s * 1.1, floor, '#2a3b34', { head: arch, ring: 0.22, step: 0.08 })
        lights(k, x + s * 1, 0.95, 1.2, 1.5, 3)
      }
      // The middle gable stands on the front line with the ends.
      const centre = 24.4
      mass(k, [centre - 1.7, centre + 1.7], [0, set + 0.05], [base, 6.2], brick)
      k.at(0, 0, set, 0, () => dormer(k, centre, 1.7, 6.2))
      lights(k, centre, 4.4, 1, 1.35, 2)
      archedDoor(k, centre, floor, '#25282a', { head: arch, ring: 0.22, step: 0.08 })

      // Each run repeats from the end gable to the middle.
      k.at(0, 0, -set, 0, () => {
        for (const [from, s] of [
          [5.6, 1],
          [43.2, -1],
        ]) {
          const at = (r: number) => from + s * r
          for (const [r, half] of [
            [1.05, 0.9],
            [5.4, 1],
            [11.1, 1],
            [15.5, 1],
          ]) {
            k.at(0, 0, set, 0, () => dormer(k, at(r), half, 6.15))
            lights(k, at(r), 4.35, r < 2 ? 0.75 : 1, 1.3, 2)
            lights(k, at(r), 0.95, r < 2 ? 0.8 : r > 15 ? 1.05 : 1.6, 1.5, r < 2 || r > 15 ? 2 : 4)
          }
          archedDoor(k, at(8.3), floor, '#25282a', { head: arch, ring: 0.22 })
          lights(k, at(8.3), 4.35, 0.5, 0.85, 1)
          for (const [l, r] of [
            [1.95, 4.4],
            [6.4, 10.1],
            [12.1, 14.5],
          ])
            k.box(at((l + r) / 2), eaves - 0.04, 0.06, r - l, 0.1, 0.13, black)
          for (const r of [2.6, 9.4, 13.3]) k.rod(at(r), eaves - 0.05, 0.06, at(r), base, 0.06, 0.04, black, 6)
        }
      })
      for (const z of [0.35, 7.95])
        for (const [u, s] of [
          [0.45, -1],
          [long - 0.02, 1],
        ])
          k.rod(u + s * 0.05, eaves - 0.1, -z, u + s * 0.05, base, -z, 0.04, black, 6)
      rear(k, base)
      if (k.scope !== 'district') return
      // Low planting in the strip between the wall and the path.
      terrain(k, () =>
        k.convexGround(
          [
            [5.7, -set],
            [5.7, 0.05],
            [43.1, 0.05],
            [43.1, -set],
          ],
          -0.03,
          'aggregate:#9a8a72'
        )
      )
      for (const u of [7.9, 9.6, 12.4, 15.2, 18.2, 20, 28.7, 31.4, 33.2, 37.3, 40.1])
        shrub(k, u, -0.42, 0.42 + ((u * 7) % 3) * 0.06, u % 1 > 0.35 ? '#5d7f45' : '#6f7f55')
    })
    return true
  },
}

/** Two back wings with plain gables, and the garden side of the five houses. */
function rear(k: Kit, base: number) {
  const wings: Vec2[] = [
    [16.18, 19.48],
    [25.62, 29.2],
  ]
  for (const u of wings) {
    const far = 11.9,
      x = (u[0] + u[1]) / 2,
      half = (u[1] - u[0]) / 2
    mass(k, u, [back - 0.1, far], [base, 5], brick)
    // Turn the shared roof so that its ridge runs back from the house.
    k.at(x, 0, -back, Math.PI / 2, () =>
      pitch(k, {
        u: [-1.9, far - back],
        d: [-half, half],
        eaves: 5,
        ridge: 6.9,
        finish: slate,
        over: 0.12,
        verge: [0, 0.12],
        gables: ['', brick],
      })
    )
    k.at(x, 0, -far, Math.PI, () => {
      const run = Math.hypot(half + 0.12, 2)
      for (const s of [-1, 1])
        k.box((s * half) / 2, 5.9, 0.13, run, 0.2, 0.04, '#25282a', 0, 0, -s * Math.atan(1.9 / half))
      lights(k, 0, 3.5, 1.1, 1.1, 2)
      lights(k, 0, 1, 1.1, 1.15, 2)
      k.rod(half - 0.15, 4.9, 0.06, half - 0.15, base, 0.06, 0.04, black, 6)
    })
  }
  edge(k, [48.8, back], [0, back], () => {
    // Stations run from the west end here. The end ranges stand 5 cm further back.
    for (const u of [2, 4.4, 7.4, 11.6, 14.6, 17.6, 26.2, 34.6, 37.6, 40.4, 43.4, 46.6])
      k.at(0, 0, u < 5.6 || u > 43.2 ? 0.05 : 0, 0, () => {
        lights(k, u, 3.75, 1, 1.15, 2)
        const door = [7.4, 17.6, 26.2, 34.6, 40.4].includes(u)
        if (!door) lights(k, u, 1, 1.2, 1.25, 2)
        else {
          k.box(u, 1.1 + floor, 0.02, 1, 2.2, 0.06, timber)
          k.box(u, 1.02 + floor, 0.045, 0.84, 2, 0.05, '#25282a')
          k.box(u, 1.6 + floor, 0.075, 0.5, 0.55, 0.012, 'glass:#5b666c')
        }
      })
    k.box(24.4, eaves - 0.04, 0.05, 37.5, 0.1, 0.13, black)
    for (const u of [9, 16, 36, 42]) k.rod(u, eaves - 0.05, 0.06, u, base, 0.06, 0.04, black, 6)
  })
}
export default model
