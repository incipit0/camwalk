import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import {
  bay,
  boards,
  brick,
  dark,
  dormer,
  gabledRoof,
  lights,
  louvre,
  pale,
  render,
  steps,
  terne,
  upright,
  vent,
  type Lights,
} from '../regional/greenLaneParts'
import { roundPosts } from '../regional/places/plans/wychfieldGreenLane'
import { glass, hole, level, pierced, quad, type Hole } from '../regional/wychfieldParts'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Round Court A, Trinity Hall at Wychfield, with the entrance box over the
// lodge door. RH Partnership, competition 2003, finished about 2007.
// Heights and roofs: Environment Agency 1 m lidar, December 2019, moved to the map.
// West side, entrance box and red render: Goodhart and Gray, Storey's Way
// photographic survey, 6 April 2016. Materials: planning report C/03/1349, 2004.
// Not seen, so estimated: the sides of the link, the east side of the wing
// (after Greenhouse Court) and the end of the wing behind the cycle stores.
//
// Frame: X runs along the south wall of the link from its west end, and Z
// towards Storey's Way. The street gable stands at z = 16.
const base = -0.4,
  red = 'plaster:#b04b35',
  felt = 'matte:#82878a'
const ridge = 11.8,
  long = 15,
  middle = -3,
  west = { half: 4.7, eaves: 5.93 },
  east = { half: 6.1, eaves: 4.2 },
  fall = (ridge - east.eaves) / east.half

/** Oak boards round one row of windows, all at one height. */
function clad(k: Kit, l: number, r: number, y: number, Y: number, row: Hole[], kinds: Lights[]) {
  const [first] = row
  boards(k, l, r, y, first.y, 0)
  boards(k, l, r, first.Y, Y, 0)
  let from = l
  for (const [i, h] of [...row].sort((a, b) => a.l - b.l).entries()) {
    boards(k, from, h.l, h.y, h.Y, 0)
    lights(k, h, kinds[i % kinds.length], -0.04)
    from = h.r
  }
  boards(k, from, r, first.y, first.Y, 0)
}

/** The gabled wing in the frame of a range. X runs north from the street gable. */
function wing(k: Kit, site: number) {
  gabledRoof(k, long, ridge, [west.half, west.eaves], [east.half, east.eaves], [0, 1])
  for (const d of [1.2, 13.8]) vent(k, d, ridge)
  const box = 6.4, // West face of the oak box from the ridge line
    back = 5.4, // Brick below it
    [foot, head] = [2.75, 5.95]
  const end = (s: 1 | -1, openings: Hole[]) => {
    // West lies to the left on the street end and to the right on the other.
    const ring: Vec2[] = [
      [-s * west.half, east.eaves],
      [s * east.half, east.eaves],
      [0, ridge],
      [-s * west.half, west.eaves],
    ]
    const span = (a: number, b: number): Vec2 => [Math.min(s * a, s * b), Math.max(s * a, s * b)]
    pierced(k, span(-west.half, east.half), [base, east.eaves], openings, brick, 0.1)
    upright(k, s > 0 ? ring : ring.reverse(), brick)
    quad(k, ...span(-back, -west.half), base, foot, 0, brick)
    quad(k, ...span(-box, -west.half), foot, head, 0.02, terne)
  }
  k.at(0, 0, 0, -Math.PI / 2, () => {
    const openings = [hole(4, 0.6, 1.1, 1.2), hole(4, 0.6, 2.75, 1.2), hole(-2.6, 0.6, 1.1, 1.2)]
    end(1, openings)
    for (const h of openings) lights(k, h, 'one')
    louvre(k, 0, 9.6)
  })
  k.at(long, 0, 0, Math.PI / 2, () => end(-1, []))

  // West side: a long oak box over a brick ground floor
  const at = (d: number) => long / 2 - d
  k.at(long / 2, 0, -box, Math.PI, () => {
    const row = [
      [2.9, 1.9],
      [6.6, 1.9],
      [9.9, 1.4],
      [12.9, 1.4],
    ].map(([d, w]) => hole(at(d), w, 3.7, 1.5))
    clad(k, 0.4 - long / 2, long / 2 - 0.4, foot, head, row, ['half', 'half', 'wide', 'half'])
    for (const s of [-1, 1])
      k.box(s * (long / 2 - 0.2), (foot + head) / 2, -0.03, 0.42, head - foot, 0.1, terne)
    k.box(0, head + 0.02, -(box - west.half) / 2, long + 0.08, 0.06, box - west.half + 0.14, terne)
    k.tri([-long / 2, foot, back - box], [long / 2, foot, back - box], [long / 2, foot, 0], render)
    k.tri([-long / 2, foot, back - box], [long / 2, foot, 0], [-long / 2, foot, 0], render)
    for (const d of [3.4, 8.4, 12.7])
      dormer(k, at(d), {
        w: 1.8,
        foot: head + 0.04,
        head: 8.55,
        front: -0.32,
        knee: west.half - box,
        back: (ridge - 8.55) / fall - box,
      })
    k.at(0, 0, back - box, 0, () => {
      const low = [2.9, 6.6, 9.9, 12.9].map((d) => hole(at(d), 1.5, 0.9, 1.5))
      pierced(k, [-long / 2, long / 2], [base, foot], low, brick, 0.1)
      for (const h of low) lights(k, h, 'half')
      k.rod(at(0.35), base, 0.09, at(0.35), foot, 0.09, 0.05, terne, 6)
    })
  })

  // East side: brick to low eaves, dormers above and a stair with its own steps
  k.at(long / 2, 0, east.half, 0, () => {
    const windows = [2.4, 10.6, 13.4].map((d) => hole(d - long / 2, 1.7, 0.95, 1.6)),
      stair = 6.5 - long / 2
    for (const [l, r] of [
      [-long / 2, stair - 1.5],
      [stair + 1.5, long / 2],
    ])
      pierced(
        k,
        [l, r],
        [base, east.eaves],
        windows.filter((h) => h.l > l && h.r < r),
        brick,
        0.1
      )
    for (const h of windows) {
      lights(k, h, 'half')
      dormer(k, (h.l + h.r) / 2, {
        w: 2.2,
        foot: east.eaves + 0.03,
        head: 6.6,
        back: (east.eaves - 6.6) / fall,
      })
    }
    const floor = 0.8,
      door = stair - 1.01
    bay(k, stair, {
      p: 1.4,
      fin: -1,
      top: 7.5,
      eaves: east.eaves,
      fall,
      floor,
      levels: [
        [base, 2.9, 'tile'],
        [2.9, 7.5, 'glass'],
      ],
    })
    steps(k, door, 1.4, floor, k.scope === 'building' ? 0 : k.ground(door, 3.1) - site)
  })
}

/** First-floor box over the lodge door. Its deep metal frame splays in to one wide window. */
function entrance(k: Kit) {
  const [l, r, y, Y] = [-3.85, 3.85, 2.9, 6.08]
  const [outer, inner]: Hole[] = [
    { l: l + 0.1, r: r - 0.1, y: y + 0.1, Y: Y - 0.12 },
    { l: l + 1.5, r: r - 0.3, y: y + 0.85, Y: Y - 0.55 },
  ]
  // Seen from the drive: X runs south.
  k.at(-13.2, 0, -3.75, -Math.PI / 2, () => {
    quad(k, l, outer.l, y, Y, 0, terne)
    quad(k, outer.r, r, y, Y, 0, terne)
    quad(k, outer.l, outer.r, y, outer.y, 0, terne)
    quad(k, outer.l, outer.r, outer.Y, Y, 0, terne)
    const corners = ({ l, r, y, Y }: Hole, z: number): [number, number, number][] => [
      [l, y, z],
      [r, y, z],
      [r, Y, z],
      [l, Y, z],
    ]
    const [o, i] = [corners(outer, 0), corners(inner, -1)]
    for (let a = 0; a < 4; a++) {
      const b = (a + 1) % 4,
        tint = a === 2 ? 'metal:#7a848c' : terne
      k.tri(o[a], o[b], i[b], tint)
      k.tri(o[a], i[b], i[a], tint)
    }
    glass(k, inner, -1, { tint: 'glass:#3d4a52', frame: dark, lights: 4 })
    quad(k, inner.l + 0.05, inner.l + 0.6, inner.y + 0.06, inner.Y - 0.06, -0.95, 'matte:#33383b')
  })
  k.at(-9.55, 0, 0.1, 0, () => boards(k, -3.65, 3.65, y, Y, 0))
  // Pale soffit on two round posts
  level(
    k,
    [
      [-13.2, -7.6],
      [-9.7, -7.6],
      [-9.7, 0.1],
      [-13.2, 0.1],
    ],
    y,
    render,
    true
  )
  for (const [x, z] of roundPosts) k.cyl(x, (y + base) / 2, z, 0.16, 0.16, y - base, '#cfccc3', 14)
  // Lodge wall below, dark glass beside the door
  k.at(-9.7, 0, -3.8, -Math.PI / 2, () => {
    const door = hole(-2.3, 1.2, 0, 2.3, 0.12),
      window: Hole = { l: -1.1, r: 3.6, y: 0.05, Y: 2.75, deep: 0.12 }
    pierced(k, [-3.9, 3.9], [base, y], [door, window], brick)
    glass(k, door, -0.1, { tint: 'glass:#39464a', frame: dark, bars: [0.45] })
    glass(k, window, -0.1, { tint: 'glass:#4a5c5e', frame: dark, lights: 4 })
  })
  k.at(-7.8, 0, 0.1, 0, () => quad(k, -1.9, 1.9, base, y, 0, brick))
}

/** Flat-roofed link in brick, oak and glass, with a door in each open side. */
function link(k: Kit) {
  const [top, floor, right, back] = [6.36, 3.05, 21.1, -8.1]
  const side = (l: number, r: number, doors: number[], xs: number[]) => {
    const ways = doors.map((x) => hole(x, 1.3, -0.02, 2.35, 0.12)),
      low = xs.filter((x) => !doors.some((d) => Math.abs(d - x) < 1.8)).map((x) => hole(x, 1.5, 0.9, 1.55)),
      high = xs.map((x) => hole(x, 1.9, floor + 0.75, 1.9))
    pierced(k, [l, r], [base, floor], [...low, ...ways], brick, 0.1)
    for (const h of low) lights(k, h, 'half')
    for (const h of ways) glass(k, h, -0.11, { tint: 'glass:#3f4d52', frame: dark, bars: [0.42], bar: 0.1 })
    for (const x of doors) k.box(x, 2.5, 0.2, 1.7, 0.14, 0.4, pale)
    clad(k, l, r, floor, top, high, ['wide', 'pair'])
    k.box((l + r) / 2, floor, 0.02, r - l, 0.1, 0.06, terne)
  }
  k.at(right / 2, 0, 0, 0, () => side(-right / 2, right / 2, [20.1 - right / 2], [-5, -1.8, 1.4, 4.6, 7.8]))
  k.at(right / 2, 0, back, Math.PI, () =>
    side(-right / 2, right / 2 + 0.9, [right / 2 - 4.3], [-8.6, -5.4, -2.2, 1, 4.2, 7.6])
  )
  k.at(right, 0, back / 2, Math.PI / 2, () => side(back / 2, -back / 2, [3.2], [-1.6, 1.4]))
  k.box((right - 0.9) / 2, top + 0.08, back / 2, right + 1.06, 0.16, 0.16 - back, terne)
  k.box((right - 0.9) / 2, top + 0.17, back / 2, right + 0.6, 0.02, -back - 0.3, felt)
}

const model: BuildingDetail = {
  id: 'w1046969660',
  name: 'Round Court, Trinity Hall',
  view: [-1009, -1200, -992, -1207, 4],
  eaves: 6.1,
  mass(k, site) {
    const p = site.points
    if (p.length !== 15) return false
    k.at(p[3][0], 0, p[3][1], yawOf(p[3], p[4]), () => {
      k.at(middle, 0, 16, Math.PI / 2, () => wing(k, foundationLevel(site)))
      entrance(k)
      link(k)
      // Low roof between them, then the red upper floors
      k.box(-6.6, 6.1, -3.75, 13.3, 0.1, 7.8, terne)
      k.box(-6.6, 6.16, -3.75, 12.9, 0.02, 7.4, felt)
      for (const [x, z, w, d, top] of [
        [-4.15, -2.7, 4.3, 6.4, 8.6],
        [0.5, -4.65, 5, 3.7, 9.8],
      ]) {
        k.box(x, (6.1 + top) / 2, z, w, top - 6.1, d, red)
        k.box(x, top + 0.06, z, w + 0.12, 0.12, d + 0.12, terne)
      }
      k.at(3, 0, -4.65, Math.PI / 2, () => {
        const h = hole(0, 1.8, 7.3, 1.5)
        glass(k, h, 0.01, { tint: 'glass:#51626a', frame: dark, lights: 2 })
      })
    })
    return true
  },
}
export default model
