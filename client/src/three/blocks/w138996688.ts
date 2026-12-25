import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  both,
  brick,
  dress,
  face,
  footing,
  inHall,
  iron,
  shade,
  wall,
  worn,
  type Outline,
} from '../regional/selwynHall'
import type { BuildingDetail } from './types'

// The outside stair to Selwyn College Hall, 1909. Two flights climb along
// the front to a landing and a third turns south to the door. The mapped
// building outline covers only that third flight. The other two follow the
// step ways w138996705 and w138996710. Proportions from David Iliff's 2014
// view and Stephen Craven's of 1996.
// https://commons.wikimedia.org/wiki/File:Selwyn_College_Old_Court,_Cambridge,_UK_-_Diliff_(crop_Hall).jpg
// https://www.geograph.org.uk/photo/1435190
// The college history names the carving on the north wall of the stair as the
// initials and rebus of Richard Appleton, Master from 1907 to 1909.
// https://www.sel.cam.ac.uk/sites/default/files/assets/about/history/Selwyn-1882-1973.pdf
export const stair = {
  centre: -2.27,
  /** Half the landing, then the outer face of the foot piers. */
  landing: 1.45,
  foot: 6.15,
  front: 6.42,
  rear: 4.24,
  level: 2.1,
  /** The Hall threshold stands on a level step in front of the arch. */
  door: 3.06,
  head: 1.2,
  risers: 14,
  upper: 7,
}
const { centre, landing, foot, front, rear, level, door, head, risers, upper } = stair
const tread = 'stone:#d3ccbf'

// Square stone balusters with swollen feet and heads leave small arched
// openings. The handrail and the string keep the pitch of the flight.
function balustrade(k: Kit, a: Vec2, b: Vec2, z: number, n: number) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    run = Math.hypot(dx, dy),
    tilt = Math.atan2(dy, dx),
    x = (a[0] + b[0]) / 2,
    y = (a[1] + b[1]) / 2
  k.box(x, y + 0.02, z, run + 0.04, 0.2, 0.3, dress, 0, 0, tilt)
  k.box(x, y - 0.13, z, run + 0.04, 0.07, 0.36, worn, 0, 0, tilt)
  k.box(x, y + 0.87, z, run + 0.04, 0.1, 0.24, dress, 0, 0, tilt)
  k.box(x, y + 0.95, z, run + 0.06, 0.09, 0.33, worn, 0, 0, tilt)
  const pitch = 1 / n
  for (let i = 0; i <= n; i++) {
    const t = i * pitch
    const u = a[0] + dx * t,
      v = a[1] + dy * t
    const end = i === 0 || i === n
    k.box(u, v + 0.47, z, end ? 0.12 : 0.13, 0.76, 0.17, dress)
    k.box(u, v + 0.17, z, 0.23, 0.14, 0.2, dress, 0, 0, tilt)
    k.box(u, v + 0.76, z, 0.25, 0.13, 0.2, dress, 0, 0, tilt)
    if (!end) k.box(u, v + 0.42, z, 0.165, 0.3, 0.2, dress)
  }
}

// Banded pier under a ball. The foot of the stair has the squat version.
function pier(k: Kit, x: number, z: number, lo: number, hi: number, w = 0.44) {
  k.box(x, (lo + hi) / 2, z, w - 0.05, hi - lo, w - 0.05, dress)
  const courses = Math.max(3, Math.round((hi - Math.max(lo, 0)) / 0.3)),
    h = (hi - Math.max(lo, 0)) / courses
  for (let i = 0; i < courses; i++) k.box(x, Math.max(lo, 0) + (i + 0.5) * h, z, w, h - 0.035, w, dress)
  if (lo < 0.5) k.box(x, lo + (0.24 - lo) / 2, z, w + 0.13, 0.24 - lo, w + 0.13, worn)
  k.box(x, hi + 0.03, z, w + 0.12, 0.09, w + 0.12, worn)
  k.cyl(x, hi + 0.1, z, 0.09, 0.15, 0.08, dress, 10)
  k.ball(x, hi + 0.28, z, 0.17, 0.17, 0.17, dress)
}

// Three apples over a tun, the rebus of Richard Appleton with his initials.
function rebus(k: Kit) {
  k.box(0, 1.28, 0.03, 0.72, 0.72, 0.1, worn)
  k.box(0, 1.7, 0.06, 0.96, 0.1, 0.2, dress)
  k.box(0, 1.8, 0.04, 0.5, 0.12, 0.14, dress)
  k.box(0, 0.88, 0.06, 0.9, 0.1, 0.18, dress)
  k.box(0, 0.79, 0.03, 0.56, 0.1, 0.12, dress)
  for (const s of both) k.box(s * 0.42, 1.28, 0.04, 0.12, 0.68, 0.12, dress)
  k.cyl(0, 1.1, 0.1, 0.1, 0.1, 0.3, dress, 10, 0, 0, Math.PI / 2)
  for (const x of [-0.09, 0, 0.09]) k.cyl(x, 1.1, 0.1, 0.108, 0.108, 0.02, shade, 10, 0, 0, Math.PI / 2)
  for (const x of [-0.18, 0, 0.18]) k.ball(x, x ? 1.36 : 1.46, 0.09, 0.068, 0.068, 0.045, dress)
  for (const [x, letter] of [
    [-0.25, 'R'],
    [0.25, 'A'],
  ] as const)
    k.sign(x, 1.13, 0.085, 0.13, 0.18, letter, 'transparent', '#6f624e', 0, {
      height: 0.92,
      border: false,
      weight: 500,
    })
}

const model: BuildingDetail = {
  id: 'w138996688',
  name: 'Selwyn College Hall steps',
  partOf: 'w112682557',
  view: [-770.7, 358, -764.5, 362, 2.2],
  wall: brick,
  mass(k, site) {
    const low = footing(k, site)
    const run = foot - 0.24 - landing,
      going = run / risers,
      rise = level / risers
    inHall(k, () =>
      k.at(centre, 0, 0, 0, () => {
        // Landing, and a flight to either side of it.
        k.box(0, level - 0.06, (front + rear) / 2, landing * 2, 0.12, front - rear, tread)
        for (const s of both)
          for (let i = 1; i < risers; i++) {
            const x = landing + (i - 0.5) * going,
              y = level - i * rise
            k.box(s * x, y - 0.13, (front + rear) / 2, going + 0.035, 0.26, front - rear - 0.3, tread)
          }
        // Brick sides under the sloping string, front and back.
        const side: Outline = [
          [low, -foot + 0.3, foot - 0.3],
          [0.02, -foot + 0.3, foot - 0.3],
          [level - 0.02, -landing, landing],
        ]
        k.at(0, 0, front - 0.1, 0, () => {
          wall(k, side, brick)
          k.at(0, 0, 0.01, 0, () => rebus(k))
          k.box(0, 0.12, 0.02, 0.3, 0.16, 0.04, '#5e3a33')
          for (const s of both) k.box(s * 3.1, 0.12, 0.02, 0.3, 0.16, 0.04, '#5e3a33')
        })
        // The rear face opens between the walls of the third flight.
        k.at(0, 0, rear + 0.1, Math.PI, () => wall(k, side, brick))
        for (const z of [front - 0.13, rear + 0.13]) {
          for (const s of both) {
            const a: Vec2 = [s * (landing + 0.1), level + 0.03],
              b: Vec2 = [s * (foot - 0.3), rise * 0.6]
            balustrade(k, s < 0 ? b : a, s < 0 ? a : b, z, 11)
            pier(k, s * foot, z, low, 1.14, 0.42)
            pier(k, s * (landing - 0.08), z, z > 5 ? low : level - 0.2, level + 0.98, 0.42)
          }
        }
        balustrade(k, [-landing + 0.14, level + 0.02], [landing - 0.14, level + 0.02], front - 0.13, 5)
        // Upper flight between its own walls, then a flat step at the door.
        const start = rear,
          pitch = 0.3
        const climb = (door - level) / upper
        for (let i = 0; i < upper - 1; i++)
          k.box(
            0,
            level + (i + 1) * climb - 0.12,
            start - (i + 0.5) * pitch,
            landing * 2 - 0.2,
            0.24,
            pitch + 0.035,
            tread
          )
        const top = start - (upper - 1) * pitch
        k.box(0, door - 0.12, (top + head) / 2, landing * 2 - 0.1, 0.24, top - head, tread)
        for (const s of both) {
          const x = s * (landing - 0.02)
          const p: Vec2 = [x, s > 0 ? rear : head],
            q: Vec2 = [x, s > 0 ? head : rear]
          face(k, p, q, (w) => {
            const at = (z: number) => (s > 0 ? rear - z - w / 2 : z - rear + w / 2)
            const l = at(s > 0 ? rear : head),
              r = at(s > 0 ? head : rear),
              m = at(top)
            const outline: Outline =
              s > 0
                ? [
                    [low, l, r],
                    [level, l, r],
                    [door, m, r],
                  ]
                : [
                    [low, l, r],
                    [level, l, r],
                    [door, l, m],
                  ]
            wall(k, outline, brick)
            const a: Vec2 = [at(rear - 0.1), level + 0.05],
              b: Vec2 = [m, door + 0.02],
              c: Vec2 = [at(head + 0.68), door + 0.02]
            k.at(0, 0, -0.13, 0, () => {
              if (s > 0) {
                balustrade(k, a, b, 0, 5)
                balustrade(k, b, c, 0, 1)
              } else {
                balustrade(k, b, a, 0, 5)
                balustrade(k, c, b, 0, 1)
              }
            })
          })
          pier(k, s * (landing - 0.15), head + 0.62, door - 0.3, door + 0.95, 0.36)
        }
        // Iron rail beside the last steps.
        k.rod(-landing + 0.42, door + 0.9, head + 0.7, -landing + 0.42, level + 0.92, rear - 0.1, 0.02, iron, 6)
        for (const [z, y] of [
          [head + 0.7, door],
          [rear - 0.1, level],
        ])
          k.box(-landing + 0.42, y + 0.45, z, 0.03, 0.9, 0.03, iron)
      })
    )
    return true
  },
}
export default model
