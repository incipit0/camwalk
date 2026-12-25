import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { cheek, flatRoof, pane, shelf } from '../regional/lasdunRange'
import { walls } from '../regional/placeParts'
import { pierced, type Hole } from '../regional/wychfieldParts'
import type { BuildingDetail } from './types'

// Auditorium of Fitzwilliam College, Allies and Morrison, 2004. South front and
// foyer: the architects' photographs and Cambridge 2000 (14 December 2004).
// Openings, posts and back of house: the architects' ground plan. Roof levels:
// 1 m lidar, December 2019. The north side follows the plan and repeats the slits
// of the south side, which is an estimate. So are the levels inside the foyer:
// the real floor steps down there, but the game has no ground below the lawn.
// https://www.alliesandmorrison.com/projects/gatehouse-court-and-auditorium-fitzwilliam-college
// https://www.cambridge2000.com/cambridge2000/html/2004/PC1417238.html
const brick = 'stock:#f3e2c2',
  steel = 'metal:#3d4654',
  coping = 'metal:#c9c6ba',
  oak = '#a27650',
  sliding = 'metal:#5c6671',
  dark = 'glass:#33393d',
  clear = 'plateGlass:#b9ccc8',
  slabs = 'flags:#d6cfbf'
const top = 6.5,
  roof = 6.1,
  /** Stations of the hall, and of the foyer beyond it, from the west end. */
  end = 34.4,
  long = 40.05

/** Large ground-floor window: glass, an oak strip and a grey sliding panel. */
function window(k: Kit, l: number, r: number) {
  const z = -0.4,
    [y, Y] = [0.12, 2.9],
    a = l + 0.5 * (r - l),
    b = l + 0.68 * (r - l)
  pane(k, l, a, y, Y, z, dark)
  pane(k, a, b, y, Y, z + 0.03, oak)
  pane(k, b, r - 0.12, y, Y, z + 0.09, sliding)
  pane(k, r - 0.12, r, y, Y, z, dark)
  cheek(k, b, y, Y, z + 0.09, z, -1, sliding)
  for (const x of [l + 0.03, a]) k.box(x, (y + Y) / 2, z + 0.03, 0.06, Y - y, 0.06, steel)
  for (const v of [y + 0.03, y + 0.9, y + 1.85, Y - 0.03])
    k.box((l + a) / 2, v, z + 0.03, a - l, v > y + 0.1 && v < Y - 0.1 ? 0.03 : 0.06, 0.05, steel)
  k.box((l + r) / 2, y - 0.03, -0.18, r - l, 0.06, 0.42, coping)
}
const bays: Vec2[] = [
  [11.4, 15.3],
  [16.4, 20.3],
  [21.3, 25.2],
]

/** Posts, clear glass, fascia and louvres on one side of the foyer. Blades run past both ends of `reach`. */
function screen(k: Kit, l: number, r: number, posts: number[], reach: Vec2, floor: number) {
  const x = (l + r) / 2,
    w = r - l
  pane(k, l, r, floor, 5.6, -0.12, clear)
  for (const at of posts) k.box(at, (floor + 5.7) / 2, -0.06, 0.2, 5.7 - floor, 0.24, steel)
  // Slim mullions halfway between the posts
  posts.slice(1).forEach((b, i) => k.box((b + posts[i]) / 2, (2.95 + 5.6) / 2, -0.1, 0.05, 2.65, 0.06, steel))
  k.box(x, floor + 0.04, -0.1, w, 0.08, 0.12, steel)
  k.box(x, 2.95, -0.03, w + 0.06, 0.16, 0.2, steel)
  k.box(x, 5.86, -0.05, w + 0.1, 0.56, 0.24, steel)
  k.box(x, 5.6, 0.02, w + 0.2, 0.06, 0.34, steel)
  const [a, b] = reach
  for (let i = 0; i < 7; i++) k.box((a + b) / 2, 3.12 + i * 0.37, 0.26, b - a, 0.035, 0.34, steel, 0.12)
}

/** What shows through the glass: floor, ceiling, brick piers and the concrete beam over the hall doors. */
function interior(k: Kit, floor: number) {
  // X runs from the south side to the north side and Z towards the glass.
  const w = 14.6,
    back = end - long
  shelf(k, 0.1, w, floor + 0.02, -0.15, back, 1, slabs)
  shelf(k, 0.1, w, 5.62, -0.15, back, -1, '#e4e2d9')
  k.at(0, 0, back, 0, () => {
    pane(k, 0, w, 2.9, 5.62, 0, 'plaster:#b5b0a6')
    pane(k, 5.4, 9.4, 3.3, 5.3, 0.02, '#59636b')
    for (const [x, X, finish] of [
      [0, 1.2, brick],
      [1.2, 4.9, '#4d463c'],
      [4.9, 5.7, 'plaster:#b5b0a6'],
      [5.7, 9.2, '#3f3b36'],
      [9.2, 12.1, brick],
      [12.1, 13.4, oak],
      [13.4, w, brick],
    ] as const)
      pane(k, x, X, floor, 2.9, 0, finish)
  })
  // Oak handrail round the stair well
  for (const z of [-1.1, -4.3]) {
    k.box(3.2, floor + 1, z, 4.6, 0.06, 0.1, oak)
    for (const x of [1, 2.5, 4, 5.4]) k.box(x, floor + 0.5, z, 0.06, 1, 0.06, steel)
  }
}

const model: BuildingDetail = {
  id: 'w37915851',
  name: 'Fitzwilliam College Auditorium',
  view: [-838, -1160, -838, -1182, 3],
  wall: brick,
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 4) return false
    const level = foundationLevel(site)
    const foot = (x: number, z: number) => (k.scope === 'building' ? 0.2 : k.ground(x, z) - level)
    walls(k, site, top, ({ w }, base, i) => {
      k.at(-w / 2, 0, 0, 0, () => {
        const wall = (l: number, r: number, holes: Hole[] = [], deep = 0.4) => {
          pierced(k, [l, r], [base, top], holes, brick, deep)
          k.box((l + r) / 2, top + 0.03, -0.17, r - l + 0.06, 0.06, 0.42, coping)
          k.at((l + r) / 2, 0, -0.36, Math.PI, () => pane(k, (l - r) / 2, (r - l) / 2, roof, top, 0, brick))
        }
        // The foyer floor lies just above the garden round it.
        const floor = 0.46
        if (i === 3) {
          const door = foot(29.6, 0.2) - 0.012
          wall(0, end, [
            ...bays.map(([l, r]) => ({ l, r, y: 0.12, Y: 2.9 })),
            ...bays.map(([, r]) => ({ l: r - 0.55, r: r - 0.35, y: 3.4, Y: 5.9, deep: 0.3 })),
            { l: 28.5, r: 30.75, y: base, Y: 6, deep: 2.1 },
            { l: 30.75, r: 33.35, y: door + 0.05, Y: 2.75, deep: 0.45 },
          ])
          for (const [l, r] of bays) {
            window(k, l, r)
            pane(k, r - 0.55, r - 0.35, 3.4, 5.9, -0.3, dark)
          }
          // Recessed entrance: glass beside a pair of oak doors, brick above
          k.at(0, 0, -2.1, 0, () => {
            pane(k, 28.5, 30.75, 2.75, 6, 0, brick)
            pane(k, 28.5, 29.05, door, 2.7, 0, dark)
            for (const x of [29.05, 29.9]) {
              k.box(x + 0.425, door + 1.33, 0.03, 0.83, 2.62, 0.07, oak)
              k.box(x + (x < 29.5 ? 0.74 : 0.11), door + 1.25, 0.09, 0.03, 1.1, 0.04, 'metal:#b9bcba')
            }
            k.box(29.62, 2.73, 0.04, 2.25, 0.08, 0.1, steel)
          })
          const step = 'flags:#cfc6b2'
          k.tri([28.5, door, 0.02], [30.75, door, 0.02], [30.75, door, -2.1], step)
          k.tri([28.5, door, 0.02], [30.75, door, -2.1], [28.5, door, -2.1], step)
          pane(k, 30.75, 33.35, door, 2.75, -0.45, dark)
          for (const x of [30.79, 32.05, 33.31])
            k.box(x, (door + 2.8) / 2, -0.41, 0.06, 2.7 - door, 0.08, steel)
          k.box(28.3, 1.45, 0.012, 0.55, 0.3, 0.02, 'metal:#c4c6c2') // Name plate
          cheek(k, end, base, top, 0, -0.4, 1, brick)
          screen(k, end, w, [end + 0.2, 35.75, w - 0.1], [end + 0.05, w + 0.5], floor)
          k.box((end + w) / 2, (base + floor) / 2, -0.1, w - end, floor - base, 0.3, 'stone:#d8d2c2')
        } else if (i === 1) {
          // North side, from the foyer to the back of house
          const at = ([l, r]: Vec2): Vec2 => [w - r, w - l],
            e = w - end
          wall(e, w, [
            ...bays.map(at).map(([l, r]) => ({ l, r, y: 0.12, Y: 2.9 })),
            ...bays.map(at).map(([, r]) => ({ l: r - 0.55, r: r - 0.35, y: 3.4, Y: 5.9, deep: 0.3 })),
            { l: w - 31.1, r: w - 28.6, y: base, Y: 2.75, deep: 0.45 },
          ])
          for (const [l, r] of bays.map(at)) {
            window(k, l, r)
            pane(k, r - 0.55, r - 0.35, 3.4, 5.9, -0.3, dark)
          }
          const l = w - 31.1,
            y = foot(l + 1, 0.3)
          pane(k, l, l + 2.5, base, 2.75, -0.45, dark)
          k.box(l + 1.95, y + 1.1, -0.4, 1, 2.2, 0.07, oak)
          k.box(l + 1.25, 2.3, -0.4, 2.5, 0.08, 0.1, steel)
          cheek(k, e, base, top, 0, -0.4, -1, brick)
          screen(k, 0, e, [0.1, e - 1.35, e - 0.2], [-0.5, e - 0.05], floor)
          k.box(e / 2, (base + floor) / 2, -0.1, e, floor - base, 0.3, 'stone:#d8d2c2')
        } else if (i === 2) {
          const slits = [1.2, 4.6, 8]
          wall(
            0,
            w,
            slits.map((l) => ({ l, r: l + 0.5, y: 0.7, Y: 2.5, deep: 0.25 }))
          )
          for (const l of slits) {
            pane(k, l, l + 0.5, 0.7, 2.5, -0.25, dark)
            k.box(l + 0.25, 0.72, -0.21, 0.5, 0.05, 0.08, steel)
          }
        } else {
          screen(k, 0, w, [0.1, 4.1, 11, w - 0.1], [-0.5, w + 0.5], floor)
          k.box(w / 2, (base + floor) / 2, -0.1, w, floor - base, 0.3, 'stone:#d8d2c2')
          interior(k, floor)
        }
      })
    })
    flatRoof(k, p, roof)
    // Low plant boxes near the middle of the roof
    const [a, b] = [p[3], p[2]]
    for (const s of [9, 18.5]) {
      const t = s / 40
      k.box(
        (a[0] + b[0]) / 2 + (p[0][0] - a[0]) * t,
        roof + 0.25,
        (a[1] + b[1]) / 2 + (p[0][1] - a[1]) * t,
        1.6,
        0.5,
        1.1,
        'metal:#9a9e9c',
        0,
        -0.497
      )
    }
    return true
  },
}
export default model
