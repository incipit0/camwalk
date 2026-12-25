import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { endWall } from '../regional/goughWayParts'
import { panel } from '../regional/hughesHall'
import { sheet, type P3 } from '../regional/placeParts'
import {
  brick,
  cap,
  deck,
  frame,
  from,
  glass,
  lead,
  lights,
  metal,
  pipe,
  range,
  shell,
  stone,
} from '../regional/wolfsonParts'
import type { BuildingDetail } from './types'

// Chancellor's Centre of Wolfson College, 2003 to 2004, by Brewer Smith and Brewer with PDG
// Architects: conference rooms below student rooms, behind a stone drum with a ribbed dome.
// Seen: the front from both sides, in a photograph of 15 February 2005 and in one by PDG.
// https://www.cambridge2000.com/cambridge2000/html/2005/P21517272.html
// https://www.pdgarchitects.co.uk/our-projects/wolfson-college-cambridge/
// Measured: eaves 10 m, ridge 11.2 m, dome 14.8 m. Environment Agency lidar, December 2019.
// Estimated: the back, the west end, the lantern on the dome and the paving before the door.
const [h, storey, ridge] = [10.1, 3.05, 11.3]
const [radius, cornice, crown] = [4.1, 11, 14.75]
const tinted = 'glass:#3d6a68'
const turn = (r: number, degrees: number): Vec2 => {
  const a = (degrees * Math.PI) / 180
  return [r * Math.sin(a), r * Math.cos(a)]
}

/** Stone drum on square posts, five bays round the front. The middle one is closed and has the arms. */
function drum(k: Kit) {
  const curve = (r: number, from: number, to: number, [y, Y]: Vec2, finish: string) => {
    const n = 3
    for (let i = 0; i < n; i++) {
      const [a, b] = [i, i + 1].map((j) => turn(r, from + ((to - from) * j) / n))
      sheet(
        k,
        [
          [a[0], y, a[1]],
          [b[0], y, b[1]],
          [b[0], Y, b[1]],
          [a[0], Y, a[1]],
        ],
        finish
      )
    }
  }
  for (const at of [-72, -36, 0, 36, 72]) {
    const [a, b] = [at - 18, at + 18]
    for (const band of [
      [3.1, 4],
      [6.6, 7.35],
      [10, cornice],
    ] as Vec2[])
      curve(radius, a, b, band, stone)
    for (const y of [4, 7.35]) {
      curve(radius - 0.12, a, b, [y, y === 4 ? 6.6 : 10], at ? tinted : stone)
      if (at)
        for (const s of [-6, 6]) {
          const [x, z] = turn(radius - 0.08, at + s)
          k.box(x, y + 1.3, z, 0.05, 2.65, 0.05, frame)
        }
    }
    // The hall below stands back behind the posts.
    curve(radius - 0.75, a, b, [-0.1, 3.1], glass)
    k.at(0, 0, 0, (at * Math.PI) / 180, () => {
      const z = (radius - 0.75) * Math.cos(Math.PI / 10) + 0.12
      for (const x of at ? [0] : [-0.95, 0, 0.95]) k.box(x, 1.5, z, 0.07, 3.1, 0.07, 'metal:#9aa0a2')
      k.box(0, 2.3, z, 2, 0.07, 0.07, 'metal:#9aa0a2')
    })
  }
  for (let i = 0; i < 6; i++)
    k.at(0, 0, 0, ((i * 36 - 90) * Math.PI) / 180, () =>
      k.box(0, cornice / 2 - 0.1, radius - 0.12, 0.44, cornice + 0.2, 0.42, stone)
    )
  // Under the drum and on its top
  for (const [y, up] of [
    [3.1, false],
    [cornice, true],
  ] as [number, boolean][])
    deck(
      k,
      Array.from({ length: 13 }, (_, i) => turn(radius, i * 15 - 90)),
      y,
      stone,
      !up
    )
  // College arms in bright metal
  k.at(0, 5.35, radius - 0.1, 0, () => {
    const silver = 'metal:#c9cccb'
    k.box(0, 0, 0.05, 0.62, 0.72, 0.1, silver)
    k.box(0, -0.42, 0.05, 0.36, 0.2, 0.1, silver)
    k.ball(0, 0.62, 0.07, 0.24, 0.26, 0.08, silver)
    for (const s of [-1, 1]) {
      k.box(s * 0.55, 0.02, 0.05, 0.2, 0.95, 0.08, silver, 0, 0, s * 0.16)
      k.ball(s * 0.6, 0.58, 0.07, 0.14, 0.16, 0.08, silver)
    }
    k.box(0, -0.66, 0.04, 1.3, 0.12, 0.07, silver)
  })
}

/** Dark dome between stone ribs, with a metal lantern. */
function dome(k: Kit) {
  const n = 5
  const at = (i: number, bigger = 0): Vec2 => {
    const a = (i / n) * (Math.PI / 2)
    return [0.55 + (radius - 0.95 + bigger) * Math.cos(a), cornice + (crown - cornice + bigger) * Math.sin(a)]
  }
  for (let s = 0; s < 10; s++) {
    for (let i = 0; i < n; i++) {
      const [[r, y], [R, Y]] = [at(i), at(i + 1)]
      const point = (q: number, up: number, degrees: number): P3 => {
        const [x, z] = turn(q, degrees)
        return [x, up, z]
      }
      const [a, b] = [s * 36 - 18, s * 36 + 18]
      sheet(k, [point(r, y, a), point(r, y, b), point(R, Y, b), point(R, Y, a)], 'slate:#4d4c52')
      k.at(0, 0, 0, (b * Math.PI) / 180, () => {
        const [[q, v], [Q, V]] = [at(i, 0.1), at(i + 1, 0.1)]
        k.box(
          0,
          (v + V) / 2,
          (q + Q) / 2,
          0.36,
          Math.hypot(Q - q, V - v) + 0.12,
          0.3,
          stone,
          -Math.atan2(q - Q, V - v)
        )
      })
    }
  }
  const steel = 'metal:#596067'
  k.cyl(0, crown + 0.12, 0, 0.62, 0.7, 0.36, steel, 8)
  k.cyl(0, crown + 0.75, 0, 0.42, 0.42, 0.95, 'glass:#8b999c', 8)
  for (let i = 0; i < 8; i++) {
    const [x, z] = turn(0.45, i * 45 + 22.5)
    k.box(x, crown + 0.75, z, 0.08, 0.95, 0.08, steel)
  }
  k.cyl(0, crown + 1.28, 0, 0.62, 0.62, 0.12, steel, 8)
  k.cyl(0, crown + 1.52, 0, 0.3, 0.46, 0.38, steel, 8)
  k.cyl(0, crown + 1.86, 0, 0.06, 0.4, 0.3, steel, 8)
}

const model: BuildingDetail = {
  id: 'w137260097',
  name: "Chancellor's Centre, Wolfson College",
  view: [-1222, 653, -1238, 638, 6],
  wall: brick,
  roof: metal,
  eaves: h,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 15) return false
    const edge = (w: number) => k.box(w / 2, h - 0.36, 0.06, w + 0.1, 0.72, 0.2, lead)
    /** Stone bays from given places on plain brick. */
    const bays =
      (at: number[], ...pipes: number[]) =>
      (w: number) => {
        edge(w)
        for (const x of at) k.at(x, 0, 0, 0, () => range(k, 3.1, 's', { h, storey, bare: true }))
        for (const x of pipes) pipe(k, x, h)
      }
    // The outline runs round the drum. Its own walls take their place, with a stone slot on each side.
    const ring = [p[0], ...p.slice(8)]
    shell(k, ring, [-0.35, h], brick, [
      (w) => {
        edge(w)
        for (const x of [0.75, w - 0.75]) {
          k.box(x, h / 2 - 0.4, 0.02, 1.45, h - 0.1, 0.14, stone)
          for (let f = 0; f < 3; f++)
            k.at(0, 0, 0.075, 0, () => lights(k, x, 0.7 + f * storey, 1.05, 1.8, 0, 0.98))
        }
      },
      bays([1.9, 7], 6),
      (w) => endWall(k, w, h, ridge, storey),
      edge,
      edge,
      (w) => {
        edge(w)
        range(k, 14.3, 'wwws', { h, storey })
        k.at(28.3, 0, 0, 0, () => range(k, w - 28.3, 'sww', { h, storey }))
      },
      (w) => endWall(k, w, h, ridge, storey),
      bays([1.2, 6.3], 5.3),
    ])
    deck(k, ring, h, metal)
    // X runs east along the front, Z towards Barton Road.
    from(k, p[14], p[9], (w) => {
      cap(k, [0, w, -12.2, 0], 'x', {
        eaves: h + 0.02,
        ridge,
        finish: metal,
        wall: brick,
        over: 0.16,
        trim: lead,
      })
      k.at(17.1, 0, 0.1, 0, () => {
        drum(k)
        dome(k)
      })
    })
    if (k.scope !== 'district') return true
    terrain(k, () =>
      from(k, p[14], p[9], () =>
        k.at(17.1, 0, 0.1, 0, () =>
          k.convexGround(
            Array.from({ length: 11 }, (_, i) => turn(6.4, i * 18 - 90)),
            0.018,
            'flags:#d2c29d'
          )
        )
      )
    )
    return true
  },
}
export default model
