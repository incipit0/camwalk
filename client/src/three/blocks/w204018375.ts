import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { threshold, walls } from '../regional/placeParts'
import {
  courses,
  curtain,
  dark,
  deck,
  glassCorner,
  glaze,
  inside,
  notch,
  pane,
  pierced,
  plantRoom,
  row,
  swingDoor,
} from '../regional/stationOffices'
import type { BuildingDetail } from './types'

// 21 Station Road by Chetwoods, 2012.
// Terracotta frame, bays, fins, louvres, blue corner, entrance and roof: developer's
// photograph by David Churchill, undated. The position of each pier was measured
// from its perspective, and the bays repeat every 8.05 m on Tenison Road.
// https://www.cb1cambridge.co.uk/offices/21-station-road
// Parapet, top floor, plant and their set-backs: Environment Agency 1 m lidar, 11 December 2019.
// Estimated: north and east sides, the plant screens and the doors.
const clay = 'portland:#e0bca8',
  seam = 'matte:#93765f',
  blue = 'glass:#2f5fae',
  sky = 'glass:#6286a6',
  frame = 'metal:#2b3440'
const parapet = 18.8,
  floor = 3.65,
  storeys = [0, 1, 2, 3].map((i): Vec2 => [3.7 + i * floor, 6.55 + i * floor]),
  ground: Vec2 = [0.12, 2.85],
  deep = 0.55
const glass = 'glass:#53676f'

/** Two terracotta fins divide a bay, with a glass fin in each third. */
function lights(k: Kit, [l, r]: Vec2, [sill, head]: Vec2, fins: boolean) {
  const at = (f: number) => l + (r - l) * f,
    middle = (sill + head) / 2
  glaze(k, [l, r], [sill, head], -deep, { frame, bars: [1 / 6, 1 / 3, 1 / 2, 2 / 3, 5 / 6], glass, sill: 0.3 })
  for (const f of [1 / 3, 2 / 3]) k.box(at(f), middle, -0.22, 0.2, head - sill, 0.44, clay)
  if (fins)
    for (const f of [1 / 6, 1 / 2, 5 / 6])
      k.box(at(f), middle, -deep + 0.28, 0.05, head - sill - 0.04, 0.42, 'glass:#8fa6ad')
}

/** Terracotta wall with four rows of openings above a glazed ground floor. */
function range(k: Kit, [l, r]: Vec2, base: number, holes: Vec2[], paint: (gap: Vec2, row: Vec2) => void) {
  const edges = [3.4, ...storeys.slice(1).map(([sill]) => sill - 0.4), parapet]
  pierced(k, [l, r], [base, edges[0]], ground, holes, deep, clay)
  for (const gap of holes)
    glaze(k, gap, ground, -deep, { frame, bars: [0.2, 0.4, 0.6, 0.8], rails: [0.76], glass })
  storeys.forEach((up, i) => {
    pierced(k, [l, r], [edges[i], edges[i + 1]], up, holes, deep, clay)
    for (const gap of holes) paint(gap, up)
  })
  courses(k, [l, r], [edges[0], ...storeys.map(([, head]) => head + 0.42), parapet - 0.55], 0.02, seam)
}

const model: BuildingDetail = {
  id: 'w204018375',
  name: '21 Station Road',
  view: [1161.4, 1041.4, 1178.5, 1029.2, 8],
  wall: clay,
  eaves: parapet,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 4) return false
    const cut = 5,
      inset = 0.9,
      look = {
        count: 4,
        frame,
        vision: sky,
        spandrel: blue,
        band: 0.95,
      }
    walls(k, site, parapet, (wall, base, i) => {
      const { w } = wall,
        west = i === 2,
        south = i === 3,
        l = -w / 2 + (south ? cut : 0),
        r = w / 2 - (west ? cut : 0)
      const turn = {
        cut,
        inset,
        floors: [base, 3.45, ...[1, 2, 3].map((n) => 3.45 + n * floor), 19.1],
        look,
        wall: clay,
        low: base,
        high: parapet,
      }
      k.box((l + r) / 2, parapet + 0.03, -0.2, r - l + 0.06, 0.08, 0.52, 'metal:#8d7466')
      if (south) {
        // Louvres shade three broad bays.
        range(k, [l, r], base, row([l + 0.3, r - 0.3], 3, 5.9), (gap, up) => {
          glaze(k, gap, up, -deep, { frame, bars: [0.2, 0.4, 0.6, 0.8], glass, sill: 0.3 })
          for (let n = 1; n < 6; n++)
            k.box((gap[0] + gap[1]) / 2, up[0] + n * 0.5, -0.14, gap[1] - gap[0], 0.05, 0.16, 'metal:#aeb4b6')
        })
        glassCorner(k, w, -1, turn)
        // Black steel portal over the side door.
        const door = l + 2.7
        k.at(door, threshold(k, site, wall, door), 0, 0, () => {
          for (const s of [-1, 1]) k.box(s * 1.3, 1.8, 0.35, 0.32, 3.7, 0.7, dark)
          k.box(0, 3.55, 0.35, 2.92, 0.36, 0.7, dark)
          for (const s of [-1, 1]) swingDoor(k, s * 0.52, -deep + 0.06, 1, 2.4)
        })
      } else if (west) {
        // From the south corner: two bays, the blue entrance and three more.
        const from = (a: number, b: number): Vec2 => [w / 2 - b, w / 2 - a]
        const parts: [Vec2, Vec2[]][] = [
          [from(5, 21.7), [from(14.15, 21), from(6.1, 13)]],
          [from(28.9, 52.6), [from(46.1, 51.6), from(38.05, 44.95), from(30, 36.9)]],
        ]
        for (const [part, holes] of parts) range(k, part, base, holes, (gap, up) => lights(k, gap, up, true))
        glassCorner(k, w, 1, turn)
        const hall = from(21.7, 28.9),
          middle = (hall[0] + hall[1]) / 2
        curtain(k, hall, [7.1, 7.1 + floor, 7.1 + 2 * floor, parapet], -0.12, {
          ...look,
          count: 5,
          vision: 'glass:#3f6fa8',
        })
        // The portal stands forward. A tall screen fills it.
        const foot = threshold(k, site, wall, middle),
          out = 0.9
        pierced(
          k,
          [hall[0] - 0.8, hall[1] + 0.8],
          [base, 7.3],
          [base, 6],
          [[hall[0] + 0.2, hall[1] - 0.2]],
          out + 0.3,
          clay,
          out
        )
        for (const s of [-1, 1])
          k.box(middle + s * 4.39, (base + 7.3) / 2, out / 2 - 0.005, 0.02, 7.3 - base, out, clay)
        k.box(middle, 7.32, out / 2, 8.82, 0.06, out + 0.06, 'metal:#8d7466')
        k.at(middle, foot, -0.3, 0, () => {
          glaze(k, [-3.4, 3.4], [0, 6 - foot], 0, {
            frame,
            bars: [0.2, 0.4, 0.6, 0.8],
            rails: [0.42, 0.5],
            glass,
            bar: [0.08, 0.14, frame],
          })
          for (const s of [-1, 1]) swingDoor(k, s * 0.66, 0.09, 1.28, 2.45, frame)
        })
      } else {
        const count = i ? 3 : 6
        range(k, [l, r], base, row([l + 0.5, r - 0.5], count, 6.9), (gap, up) => lights(k, gap, up, false))
      }
    })

    // The thin roof sails over a glazed floor that is set back furthest in the south.
    const points = site.points
    deck(k, notch(points, [3], cut), 18.5, 'matte:#918d88')
    const top = inside(points, [2, 4, 2, 5]),
      eaves = inside(points, [0.7, 2.6, 0.7, 3.4])
    walls(
      k,
      site,
      22,
      ({ w }) => {
        pane(k, [-w / 2, w / 2], [18.5, 22], 0, 'glass:#6d8b9b')
        const n = Math.round(w / 1.6)
        for (let j = 0; j <= n; j++) k.box((j / n - 0.5) * w, 20.25, 0.03, 0.07, 3.5, 0.08, 'metal:#59646c')
      },
      top
    )
    walls(k, site, 22.3, ({ w }) => pane(k, [-w / 2, w / 2], [22.02, 22.32], 0, 'metal:#2c3136'), eaves)
    deck(k, eaves, 22.02, 'metal:#3a4046')
    deck(k, eaves, 22.32, 'matte:#5d6265')
    // Glass balustrade behind the parapet.
    walls(
      k,
      site,
      19.8,
      ({ w }) => {
        pane(k, [-w / 2, w / 2], [18.8, 19.75], 0, 'plateGlass:#b9cdd0')
        k.box(0, 19.77, 0, w, 0.05, 0.05, 'metal:#b9bec0')
      },
      inside(points, [0.45, 0.45, 0.45, 1.2])
    )
    const upper = inside(points, [5, 7, 5, 8])
    walls(
      k,
      site,
      25.8,
      ({ w }) => {
        pane(k, [-w / 2, w / 2], [22.32, 25.8], 0, 'glass:#8299a5')
        const n = Math.round(w / 2)
        for (let j = 0; j <= n; j++) k.box((j / n - 0.5) * w, 24.06, 0.03, 0.06, 3.48, 0.07, 'metal:#737e85')
        k.box(0, 25.8, 0, w + 0.08, 0.08, 0.1, 'metal:#4a5258')
      },
      upper
    )
    deck(k, upper, 25.6, 'matte:#83888a')
    plantRoom(k, site, inside(points, [8, 20, 8, 20]), [25.6, 26.6], '#8a9196')
    return true
  },
}
export default model
