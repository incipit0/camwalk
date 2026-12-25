import type { Kit } from '../kit'
import {
  archedHead,
  casement,
  downpipe,
  opening,
  pitch,
  saddle,
  stack,
  wall,
  type Opening,
  type Point,
} from '../regional/magdaleneVillage'
import type { BuildingDetail } from './types'

// The former Storey's Almshouses in Tan Yard, now the north-west range of
// Mallory Court. Six dwellings share three stacks. The ground floor has
// segmental heads with solid tympana, and the upper floor dates from 1729.
// https://commons.wikimedia.org/wiki/File:Cmglee_Cambridge_Magdalene_College_Mallory_Court_NW_range.jpg
// https://commons.wikimedia.org/wiki/File:Magdalene_Cambridge_Buckingham_Court.jpg
// https://britishlistedbuildings.co.uk/101332185-magdalene-college-mallory-court-north-west-range-cambridge-castle-ward
// https://www.british-history.ac.uk/rchme/cambs/pp313-319
const low = 'brick:#999c9f',
  high = 'brick:#acacac',
  rubbed = 'brick:#c4a49a',
  dark = 'brick:#797b7f',
  lead = '#a2a8ad',
  tile = 'slate:#b4a78c',
  oak = '#6a4027'
const eaves = 4.85,
  ridge = 8.35,
  band = 2.44

type Bay = { door?: [number, string][]; blind?: number[]; lights?: [number, number, number][] }

function doorway(k: Kit, o: Opening, step: number, base: number, paint: string) {
  const { x, w } = o,
    top = 1.98,
    h = top - step
  for (const s of [-1, 1]) k.box(x + s * (w / 2 - 0.04), step + h / 2, -0.09, 0.08, h, 0.09, paint)
  k.box(x, top - 0.04, -0.09, w, 0.08, 0.09, paint)
  k.box(x, step + h / 2, -0.115, w - 0.14, h - 0.06, 0.035, 'glass:#59656a')
  k.box(x, step + 0.86, -0.095, w - 0.14, 0.13, 0.045, paint)
  k.box(x, step + 0.12, -0.095, w - 0.14, 0.2, 0.045, paint)
  k.box(x + w / 2 - 0.15, step + 1.04, -0.06, 0.035, 0.12, 0.05, 'metal:#b7b2a4')
  k.box(x, (step + base) / 2, 0.11, w + 0.3, step - base, 0.5, 'brick:#99948f')
  k.box(x, step - 0.03, 0.13, w + 0.34, 0.06, 0.54, 'stone:#a49a88')
}

const model: BuildingDetail = {
  id: 'w137983096',
  name: 'Former Storey’s Almshouses',
  partOf: 'w137983085',
  view: [-206, -684, -203, -688.9, 3.2],
  wall: high,
  roof: tile,
  eaves,
  roofRise: ridge - eaves,
  mass(k, site) {
    const p = site.points
    function front(i: number, { door = [], blind = [], lights = [] }: Bay, upper: [number, number, number][]) {
      const doors = door.map(([u]) => opening(u, 0.94, 0.02, 2.2, 0.14)),
        niches = blind.map((u) => opening(u, 0.9, 0.52, 2.2, 0.07)),
        windows = lights.map(([u, w]) => opening(u, w, 0.98, w < 0.7 ? 1.62 : 2.2, 0.09))
      const all = [...doors, ...niches, ...windows]
      wall(k, site, p[i], p[(i + 1) % 4], band, low, all, (holes, w, base, grade) => {
        const d = holes.slice(0, doors.length),
          n = holes.slice(doors.length, doors.length + niches.length),
          l = holes.slice(doors.length + niches.length)
        for (const o of holes) {
          if (o.w < 0.7) continue
          archedHead(k, o, 0.16, low, rubbed, 0.21)
          const fill = n.includes(o) ? 0.52 : 1.98
          k.box(o.x, (fill + 2.2) / 2, -o.depth, o.w, 2.2 - fill, 0.04, n.includes(o) ? low : rubbed)
        }
        d.forEach((o, j) => doorway(k, o, Math.min(0.45, grade(o.x) + 0.08), base, door[j][1]))
        l.forEach((o, j) =>
          casement(k, o.w < 0.7 ? o : { ...o, head: 1.96 }, lights[j][2], { sill: '#e5e1d6' })
        )
        // The lead-dressed offset stops against every threshold.
        let left = -w / 2 - 0.02
        for (const stop of [...d].sort((a, b) => a.x - b.x).concat([{ ...all[0], x: w / 2 + 0.62, w: 0.92 }])) {
          const right = Math.min(w / 2 + 0.02, stop.x - stop.w / 2 - 0.12)
          offset(left, right, base)
          left = stop.x + stop.w / 2 + 0.12
        }
        for (const s of [-1, 1]) downpipe(k, s * (w / 2 - 0.18), eaves - 0.1, base)
      })
      const holes = upper.map(([u, w]) => opening(u, w, 3.42, 4.5, 0.08))
      wall(
        k,
        site,
        p[i],
        p[(i + 1) % 4],
        eaves,
        high,
        holes,
        (list, w) => {
          list.forEach((o, j) => casement(k, o, upper[j][2], { sill: '#e5e1d6' }))
          course(w)
          k.box(0, eaves - 0.17, 0.05, w, 0.1, 0.1, rubbed)
          for (let u = -w / 2 + 0.06; u < w / 2; u += 0.23)
            k.box(u, eaves - 0.09, 0.05, 0.11, 0.07, 0.1, rubbed)
          k.box(0, eaves - 0.03, 0.07, w, 0.06, 0.14, '#34302b')
        },
        band
      )
    }
    function course(w: number) {
      k.box(0, band + 0.03, 0.024, w + 0.05, 0.13, 0.05, rubbed)
      k.box(0, band - 0.09, 0.012, w + 0.03, 0.07, 0.025, dark)
    }
    function offset(l: number, r: number, base: number) {
      if (r - l < 0.1) return
      const u = (l + r) / 2
      k.box(u, (base + 0.4) / 2, 0.045, r - l, 0.4 - base, 0.09, low)
      const a: Point = [l, 0.4, 0.12],
        b: Point = [r, 0.4, 0.12]
      k.box(u, 0.375, 0.06, r - l, 0.06, 0.125, lead)
      k.tri(a, b, [r, 0.53, 0.005], lead)
      k.tri(a, [r, 0.53, 0.005], [l, 0.53, 0.005], lead)
    }
    // North, towards the yards. Distances run from Mallory Court.
    const wide: [number, number, number][] = [2.75, 5.75, 10.85, 13.9, 19.15, 22.15].map((u) => [u, 0.88, 2])
    front(
      1,
      {
        door: [
          [7.4, oak],
          [16.85, oak],
        ],
        blind: [0.95, 8.75, 15.45, 23.45],
        lights: wide,
      },
      wide.map(([u]) => [u, 0.95, 2])
    )
    // South, towards the path. Two early casements survive in one bay.
    front(
      3,
      {
        door: [
          [2.1, '#dfdccf'],
          [7.3, '#3f5a70'],
          [10.4, oak],
          [16.4, oak],
          [19.9, oak],
        ],
        lights: [
          [4.8, 0.95, 2],
          [12.55, 0.62, 1],
          [13.85, 0.62, 1],
          [22.4, 0.95, 2],
        ],
      },
      [
        [2.1, 0.8, 2],
        [6.1, 0.95, 2],
        [10.3, 0.95, 2],
        [16.1, 1.25, 3],
        [20.2, 0.95, 2],
      ]
    )
    for (const i of [0, 2]) {
      wall(k, site, p[i], p[(i + 1) % 4], band, low, [], (_, w, base) =>
        offset(-w / 2 - 0.05, w / 2 + 0.05, base)
      )
      wall(
        k,
        site,
        p[i],
        p[(i + 1) % 4],
        eaves,
        high,
        [],
        (_, w) => {
          course(w)
          k.box(0, eaves + 0.02, 0.018, w - 0.1, 0.14, 0.04, rubbed)
          k.box(0, eaves - 0.09, 0.01, w - 0.02, 0.07, 0.022, dark)
          if (i === 0) return
          // Swept lantern on the path side of the gable.
          k.box(w / 2 - 0.7, 3.62, 0.2, 0.04, 0.04, 0.4, 'metal:#292b2c')
          k.cyl(w / 2 - 0.7, 3.38, 0.4, 0.15, 0.1, 0.34, 'glass:#8c8d80', 4, 0, Math.PI / 4)
          k.cyl(w / 2 - 0.7, 3.62, 0.4, 0.03, 0.2, 0.16, 'metal:#292b2c', 4, 0, Math.PI / 4)
        },
        band
      )
    }
    const corners = [p[1], p[2], p[3], p[0]]
    saddle(k, corners, eaves, ridge, {
      tint: tile,
      wall: high,
      over: 0.26,
      verge: 0.05,
      crest: 'slate:#a3897a',
    })
    const middle = (p[0][1] + p[3][1] + p[1][1] + p[2][1]) / 4
    const east = (p[0][0] + p[1][0]) / 2
    for (const u of [4.05, 12.15, 20.25]) {
      stack(k, east - 24.4 + u, middle, 1.02, 0.86, ridge - 0.9, ridge + 1.05, 'brick:#a7a6a5')
      for (const s of [-1, 1])
        k.box(east - 24.4 + u, ridge - 0.42, middle + s * 0.46, 1.16, 0.05, 0.1, lead, s * 0.78)
    }
    // Small rooflights lie flush in both slopes. Positions are estimates.
    const slope = (ridge - eaves) / 3.55
    for (const [u, s] of [
      [3.1, -1],
      [9.2, -1],
      [18.2, -1],
      [1.5, 1],
      [12.3, 1],
      [13.8, 1],
      [19.6, 1],
    ]) {
      const flat = (du: number, d: number, lift: number): Point => [
        east - 24.4 + u + du,
        ridge - d * slope + lift,
        middle + s * d,
      ]
      const light = (r: number, a: number, b: number, lift: number, tint: string) =>
        pitch(k, [flat(-r, b, lift), flat(r, b, lift), flat(r, a, lift), flat(-r, a, lift)], tint)
      light(0.33, 2.02, 2.72, 0.05, '#4c4f50')
      light(0.27, 2.08, 2.66, 0.07, 'glass:#9fb0b8')
    }
    return true
  },
}
export default model
