import { fill, openWall, pale, plane, quad, ridged, seams, slab, slate, white } from './clareHallParts'
import type { Feature } from '../../geo'
import type { Kit } from '../kit'
import { surveyFrame, type Plan } from './surveyFrame'
import { hole } from './wychfieldParts'

// Paul Mellon Building, West Court, Clare Hall. Nicholas Ray Associates, 1999 to 2000.
//   Court side, September 2000: https://www.cambridge2000.com/cambridge2000/html/0009/P9212578.html
//   11 flats for visiting fellows, four to a staircase: https://www.e-architect.com/cambridge/clare-hall-west-court
//   Roofs in the drawing of 2025: https://www.alliesandmorrison.com/projects/hinsley-lane
// Seen: the court walls, their coloured doors and the metal storey set back above them.
// Measured in the height survey of December 2019: ridges at 7.1 m and the lower east end.
// Estimates: the outer walls and the east end.
// People live in all of it, so it stays a home of the place and out of search.
const metal = 'metal:#a3a7a8',
  steel = 'metal:#7f868a',
  frame = '#7b8388'
const lilac = 'matte:#cfc3dc',
  sky = 'matte:#b9cde4'
type Bay = [at: number, kind: 'square' | 'pair' | 'blue' | 'door', paint?: string]

/** One side of the court: two floors of white brick, then sheet metal behind the eaves. */
function court(k: Kit, w: number, base: number, bays: Bay[], attic: number[]) {
  const holes = bays.flatMap(([x, kind]) => {
    if (kind === 'square') return [hole(x, 0.6, 1.35, 0.6), hole(x, 0.6, 3.55, 0.6)]
    if (kind === 'door') return [hole(x, 1.05, 0.15, 2.15)]
    if (kind === 'blue') return [hole(x - 0.35, 1.45, 0.15, 2.15), hole(x - 0.35, 1.45, 3.1, 1.35)]
    return [hole(x, 1.15, 0.95, 1.3), hole(x, 1.15, 3.1, 1.35)]
  })
  openWall(k, w, base, 4.85, holes, white)
  const doors = bays.filter(([, kind]) => kind === 'door')
  fill(
    k,
    holes.filter((h) => h.Y - h.y !== 2.15 || h.r - h.l > 1.2),
    { frame, lights: 2, sill: steel }
  )
  for (const [x, , paint = '#625c98'] of doors) {
    k.box(x, 1.22, -0.08, 1.05, 2.15, 0.06, paint)
    k.box(x + 0.36, 1.2, -0.03, 0.06, 0.3, 0.05, '#c9ccca')
    k.box(
      x + (paint === '#625c98' ? -0.72 : -0.8),
      1.2,
      0.006,
      0.36,
      2.3,
      0.012,
      paint === '#625c98' ? lilac : sky
    )
    k.box(x, 2.42, 0.006, 1.9, 0.22, 0.012, paint === '#625c98' ? lilac : sky)
    k.box(x, 2.6, 0.45, 1.8, 0.07, 0.9, steel)
  }
  for (const [x, kind] of bays) {
    if (kind !== 'blue') continue
    quad(k, x + 0.375, x + 0.95, 0.15, 4.5, 0.006, sky)
    quad(k, x - 1.075, x + 0.375, 2.3, 3.1, 0.006, sky)
  }
  for (const x of [-w / 2 + 7, w / 2 - 6.4]) k.box(x, 2.4, 0.05, 0.08, 4.7, 0.08, '#c4c8c8')
  // Metal storey, 40 cm behind the wall, with its windows in line with the rooms.
  k.at(0, 0, -0.42, 0, () => {
    const lights = attic.map((x) => hole(x, 1.6, 5.62, 0.78))
    openWall(k, w, 5.1, 6.78, lights, metal, [], 0.08)
    fill(k, lights, { frame, lights: 2, deep: 0.06 })
    seams(k, -w / 2, w / 2, 5.15, 6.75, 0, steel, 1.24)
    k.box(0, 6.8, 0.06, w, 0.1, 0.16, '#c9cccb')
  })
}

export function paulMellon(k: Kit, site: Feature) {
  surveyFrame(k, site, 1, (wall) => {
    const west = -7.6,
      north = 7.9,
      south = -22.75,
      east = 22.8,
      ridge = 7.15,
      mid = 3.6
    wall([0, 0], [east, 0], (w, base) => {
      const x = (n: number) => n - w / 2
      court(
        k,
        w,
        base,
        [
          [x(1.5), 'door', '#2fa89b'],
          [x(4.6), 'blue'],
          [x(8.6), 'pair'],
          [x(11.3), 'square'],
          [x(13.6), 'pair'],
          [x(17.4), 'blue'],
          [x(20.9), 'door', '#2fa89b'],
        ],
        [x(5.2), x(10.4), x(16), x(20.6)]
      )
      k.box(x(2.75), 1.75, 0.03, 0.75, 0.5, 0.04, '#3b4045')
    })
    wall([0, south], [0, 0], (w, base) => {
      const x = (n: number) => w / 2 - n
      court(
        k,
        w,
        base,
        [
          [x(0.9), 'square'],
          [x(2.8), 'pair'],
          [x(4.7), 'square'],
          [x(7), 'pair'],
          [x(9.8), 'square'],
          [x(12.5), 'door'],
          [x(14.4), 'square'],
          [x(16.4), 'pair'],
          [x(19), 'square'],
          [x(21), 'pair'],
        ],
        [x(3), x(7.6), x(13.4), x(18.6)]
      )
    })
    // Metal eaves over the court.
    plane(
      k,
      [
        [-0.4, -0.4, 4.78],
        [east, -0.4, 4.78],
        [east, 0.44, 5.16],
        [-0.4, 0.44, 5.16],
      ],
      'zinc:#a3a7a8'
    )
    plane(
      k,
      [
        [0.4, 0.4, 4.78],
        [0.4, south, 4.78],
        [-0.44, south, 5.16],
        [-0.44, 0.4, 5.16],
      ],
      'zinc:#a3a7a8'
    )
    slab(k, east / 2 + 0.2, -0.42, 4.68, 4.82, east - 0.4, 0.08, steel)
    slab(k, 0.42, south / 2 - 0.2, 4.68, 4.82, 0.08, -south - 0.4, steel)
    // Low slope from the metal storey to the ridge, then slates down to the outer walls.
    const o = 0.35
    plane(
      k,
      [
        [-0.3, 0.3, 6.84],
        [east, 0.3, 6.84],
        [east, mid, ridge],
        [west + 4, mid, ridge],
      ],
      pale
    )
    plane(
      k,
      [
        [-0.3, south, 6.84],
        [-0.3, 0.3, 6.84],
        [west + 4, mid, ridge],
        [west + 4, south, ridge],
      ],
      pale
    )
    plane(
      k,
      [
        [east + 0.15, north + o, 5.05],
        [west - o, north + o, 5.05],
        [west + 4, mid, ridge],
        [east + 0.15, mid, ridge],
      ],
      slate
    )
    plane(
      k,
      [
        [west - o, north + o, 5.05],
        [west - o, south, 5.05],
        [west + 4, south, ridge],
        [west + 4, mid, ridge],
      ],
      slate
    )
    slab(k, (east + west) / 2, north + o, 4.93, 5.08, east - west + 0.5, 0.06, '#d6d8d4')
    slab(k, west - o, (north + south) / 2, 4.93, 5.08, 0.06, north - south + 0.5, '#d6d8d4')

    const rooms = (w: number, step: number) => {
      const n = Math.floor((w - 1.6) / step)
      return Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * step)
    }
    const outer = (a: Plan, b: Plan, top = 5.12, ways: number[] = []) =>
      wall(a, b, (w, base) => {
        const wide = rooms(w, 3.6).flatMap((x, i) =>
          i % 3 === 1
            ? [hole(x, 0.6, 1.35, 0.6), hole(x, 0.6, 3.55, 0.6)]
            : [hole(x, 1.2, 0.95, 1.3), hole(x, 1.2, 3.15, 1.3)]
        )
        const doors = ways.map((x) => hole(x, 1.05, 0.12, 2.15)),
          lights = wide.filter((h) => h.y > 2.5 || doors.every((d) => h.r < d.l - 0.1 || h.l > d.r + 0.1))
        openWall(k, w, base, top, [...lights, ...doors], white)
        fill(k, lights, { frame, lights: 2, sill: steel })
        for (const x of ways) {
          k.box(x, 1.2, -0.08, 1.05, 2.15, 0.06, '#2fa89b')
          k.box(x, 1.6, -0.04, 0.5, 0.9, 0.03, 'glass:#4a565d')
          k.box(x, 2.55, 0.45, 1.8, 0.07, 0.9, steel)
        }
      })
    // The mapped paths from the drive end at these two doors.
    outer([east, north], [west, north], 5.12, [5.8, -12.8])
    outer([west, north], [west, south])
    // Gable over the lower east end.
    wall([east, 0], [east, north], (w, base) => {
      quad(k, -w / 2, w / 2, base, 5.1, 0, white)
      k.tri([-w / 2 + 0.42, 5.1, 0], [w / 2, 5.1, 0], [mid - w / 2, ridge, 0], 'matte:#a3a7a8')
      k.tri([-w / 2 + 0.42, 5.1, 0], [mid - w / 2, ridge, 0], [-w / 2 + 0.42, 6.84, 0], 'matte:#a3a7a8')
    })
    wall([east, 2.2], [33.1, 2.2], (w, base) => {
      const lights = [-3.2, 0.2].flatMap((x) => [hole(x, 1.4, 0.95, 1.3), hole(x, 1.4, 3.1, 1.2)])
      openWall(k, w, base, 4.75, [...lights, hole(3.2, 1.05, 0.15, 2.15)], white)
      fill(k, lights, { frame, sill: steel })
      k.box(3.2, 1.22, -0.08, 1.05, 2.15, 0.06, '#625c98')
    })
    wall([33.1, 2.2], [33.1, north], (w, base) => {
      const lights = [hole(-0.4, 1.2, 0.95, 1.3), hole(-0.4, 1.2, 3.1, 1.2)]
      openWall(k, w, base, 4.75, lights, white, [[0, 6.1]])
      fill(k, lights, { frame, sill: steel })
    })
    outer([33.1, north], [east, north], 4.75)
    ridged(k, [east, 33.1], [2.2, north], 4.75, 6.1, 'u', slate, { verge: [0, 0.15], trim: '#d6d8d4' })
    // Metal shafts through the eaves.
    for (const [u, d] of [
      [7.2, 0.35],
      [18.6, 0.35],
      [-0.35, -5.9],
      [-0.35, -16],
    ]) {
      slab(k, u, d, 5, 7.55, 0.85, 0.85, metal)
      slab(k, u, d, 7.55, 7.8, 0.65, 0.65, '#4a5054')
      slab(k, u, d, 7.8, 7.9, 1.08, 1.08, metal)
    }
  })
}
