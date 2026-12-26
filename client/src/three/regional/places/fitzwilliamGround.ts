import type { Feature, Vec2 } from '../../../geo'
import { foundationLevel } from '../../foundations'
import type { Kit } from '../../kit'
import { coat, panel, type Point } from '../homeFinish'
import type { Place } from '../placePainters'
import { hedge, pave, pitched, sheet, walls } from '../placeParts'
import { fieldEdge, front, point, posts, seats, width, yaw } from './plans/fitzwilliamGround'

// Fitzwilliam College sports ground, behind Oxford Road. The private drive
// ends against the side of the pavilion. The long porch looks across the
// pitch. Red brick, benches, scoreboard, hedge and date stone are based on
// John Sutton's views of 11 June 2011 and 13 May 2017.
// https://www.geograph.org.uk/photo/2457544
// https://www.geograph.org.uk/photo/5389623
// Cambridge's September 2026 report describes the existing flat-roofed
// changing rooms behind the 1927 pavilion. Retain that plan pending evidence
// of the extension. No reliable roof return. The split follows the step in
// the OSM outline. Heights, roof pitch, window and door positions, score
// panel, bench sizes, paths and planting are estimates.
// https://democracy.cambridge.gov.uk/documents/s73363/25.04484.FUL%2B87-93%2BOXFORD%2BROAD%2BFITZWILLIAM%2BSPORTSGROUND%2B-%2BMEC.pdf

const masonry = coat('brick:#a05943')
const headers = coat('brick:#834330')
const tile = coat('plain:#784536').tint
const cream = '#eee8d9'
const paint = '#325348'
const gutter = 'metal:#363e3d'
const eaves = 3.65
const annexe = 2.98

type Opening = [centre: number, wide: number, sill: number, head: number, lights: number]

// Leave a real recess behind the brick face, with a timber lining on each
// jamb. The high windows in the annexe have a single band of glazing.
function elevation(k: Kit, w: number, base: number, h: number, holes: Opening[]) {
  let edge = -w / 2
  const brick = (a: number, b: number, low = base, top = h) => {
    if (b - a > 0.001 && top - low > 0.001) panel(k, a, b, low, top, 0, masonry)
  }
  for (const [x, wide, sill, head, lights] of holes) {
    const a = x - wide / 2,
      b = x + wide / 2
    brick(edge, a)
    brick(a, b, base, sill)
    brick(a, b, head + 0.17, h)
    panel(k, a, b, head, head + 0.17, 0, headers)
    edge = b
    const high = head - sill,
      y = (head + sill) / 2
    const door = sill < 0.2
    const frame = door ? paint : cream
    k.box(x, y, -0.16, wide, high, 0.08, door ? paint : 'glass:#384b53')
    for (const u of [a + 0.038, b - 0.038]) k.box(u, y, -0.046, 0.076, high, 0.17, frame)
    for (const t of [sill + 0.04, head - 0.04]) k.box(x, t, -0.052, wide, 0.08, 0.16, frame)
    if (door) {
      for (const side of [-1, 1]) {
        const at = x + (side * wide) / 4
        k.box(at, y + 0.39, -0.105, wide / 2 - 0.18, 0.83, 0.036, 'glass:#3c4b4c')
        for (const dy of [0, 0.44]) k.box(at, sill + 0.29 + dy, -0.09, wide / 2 - 0.19, 0.34, 0.08, '#29483c')
        k.box(at, y + 0.39, -0.06, 0.035, 0.83, 0.035, cream)
        k.box(at, y + 0.39, -0.06, wide / 2 - 0.17, 0.035, 0.035, cream)
        k.box(x + side * 0.035, y, -0.04, 0.05, high, 0.08, cream)
        k.box(x + side * 0.12, sill + 1, 0.02, 0.036, 0.19, 0.07, 'metal:#bcab7e')
      }
    } else {
      for (let i = 1; i < lights; i++) k.box(a + (wide * i) / lights, y, -0.035, 0.052, high, 0.09, cream)
      if (high > 1) k.box(x, head - 0.39, -0.034, wide, 0.05, 0.09, cream)
      k.box(x, sill - 0.05, 0.008, wide + 0.12, 0.105, 0.23, 'stone:#cfc4ad')
    }
  }
  brick(edge, w / 2)
}

function scoreboard(k: Kit) {
  // Shutters down between fixtures. Separate blank leaves for the numbers.
  const black = '#182523'
  k.box(0, 1.49, 0.085, 2.12, 1.16, 0.17, paint)
  k.box(0, 1.49, 0.18, 2.01, 1.05, 0.048, black)
  k.sign(0, 1.83, 0.21, 1.92, 0.22, 'TOTAL    WKTS    OVERS    LAST', black, cream, 0, { border: false })
  for (const [x, n] of [
    [-0.75, 3],
    [-0.26, 2],
    [0.25, 2],
    [0.74, 3],
  ]) {
    for (let i = 0; i < n; i++) {
      const u = x + (i - (n - 1) / 2) * 0.138
      k.box(u, 1.37, 0.215, 0.122, 0.29, 0.03, '#2a3835')
      k.box(u, 1.52, 0.235, 0.058, 0.026, 0.028, 'metal:#868574')
    }
  }
}

function veranda(k: Kit, datum: number) {
  const middle = width / 2
  const lean = Math.atan2(0.51, 1.92)
  k.box(middle, 2.715, 0.92, width + 0.4, 0.11, Math.hypot(0.51, 1.92), tile, lean)
  k.box(middle, 2.405, 1.89, width + 0.42, 0.16, 0.08, cream)
  k.box(middle, 2.45, 1.975, width + 0.42, 0.09, 0.09, gutter)
  k.box(middle, 2.38, 1.57, width + 0.16, 0.18, 0.17, paint)
  for (const u of posts) {
    const low = k.ground(u, 1.57) - datum - 0.05
    k.box(u, (low + 2.35) / 2, 1.57, 0.125, 2.35 - low, 0.125, cream)
    k.box(u, low + 0.185, 1.57, 0.18, 0.37, 0.18, paint)
    for (const side of [-1, 1]) {
      if (u + side * 0.45 < 0 || u + side * 0.45 > width) continue
      k.rod(u, 1.91, 1.57, u + side * 0.45, 2.32, 1.57, 0.053, paint, 4)
    }
  }
  for (const u of seats) {
    const floor = k.ground(u, 0.53) - datum
    const boards = '#967350'
    for (const end of [-0.95, 0.95]) {
      k.box(u + end, floor + 0.4, 0.31, 0.074, 0.92, 0.076, gutter)
      k.box(u + end, floor + 0.18, 0.71, 0.074, 0.47, 0.076, gutter)
      k.box(u + end, floor + 0.39, 0.52, 0.08, 0.07, 0.52, gutter)
    }
    for (let i = 0; i < 4; i++) k.box(u, floor + 0.452, 0.35 + i * 0.123, 2.44, 0.057, 0.107, boards)
    for (const h of [0.65, 0.8]) k.box(u, floor + h, 0.35, 2.44, 0.122, 0.05, boards)
  }
  k.at(1.76, 0, 0, 0, () => scoreboard(k))
  k.box(middle, 3.21, 0.035, 1.12, 0.43, 0.105, 'stone:#d8c8aa')
  k.sign(middle, 3.21, 0.092, 0.95, 0.34, '1927', '#d8c8aa', '#50493d', 0, {
    font: 'Georgia',
    height: 0.83,
    border: false,
  })
}

function pavilion(k: Kit, site: Feature) {
  const [backRight, backLeft, step, elbow, left, right] = site.points
  // Split the end wall at the flat extension. Give the rear part its
  // actual sloping plan instead of squaring the extension off at the corner.
  const joint: Vec2 = [right[0] + 0.41 * (backRight[0] - right[0]), right[1] + 0.41 * (backRight[1] - right[1])]
  const rooms = [backRight, backLeft, step, elbow, joint]
  walls(
    k,
    site,
    annexe,
    ({ w }, base, i) => {
      if (i === 3) return
      const windows: Opening[] = []
      if (i === 0) for (const u of [-4.8, -2.35, 0.3, 3.05, 5.02]) windows.push([u, 1.28, 1.66, 2.26, 2])
      if (i === 1) windows.push([-1.5, 1.19, 1.68, 2.28, 2], [1, 1.08, 1.68, 2.28, 2])
      if (i === 2) windows.push([0, 1.05, 1.55, 2.2, 2])
      if (i === 4) windows.push([-1.28, 1.55, 0.08, 2.31, 2], [1.35, 1.38, 1.51, 2.19, 2])
      elevation(k, w, base, annexe, windows)
      k.box(0, annexe, 0.025, w + 0.055, 0.15, 0.12, gutter)
      if (i === 0 || i === 4) k.box(w / 2 - 0.18, (base + annexe) / 2, 0.08, 0.088, annexe - base, 0.09, gutter)
    },
    rooms
  )
  sheet(
    k,
    rooms.map(([x, z]): Point => [x, annexe, z]),
    '#575959'
  )

  walls(
    k,
    site,
    eaves,
    ({ w }, base, i) => {
      // Only the upstand is exposed at the junction between the two roofs.
      if (i === 3) {
        panel(k, -w / 2, w / 2, annexe, eaves, 0, masonry)
        return
      }
      const openings: Opening[] =
        i === 1
          ? [
              [-1.99, 1.54, 0.87, 2.29, 3],
              [0, 1.65, 0.075, 2.34, 2],
              [2.04, 1.58, 0.87, 2.29, 3],
              [4.14, 1.6, 0.87, 2.29, 3],
            ]
          : [[0, 2.12, 0.98, 2.35, 4]]
      elevation(k, w, base, eaves, openings)
      if (i === 1) return
      k.box(i === 0 ? w / 2 - 0.2 : -w / 2 + 0.2, (base + eaves) / 2, 0.08, 0.088, eaves - base, 0.09, gutter)
    },
    [elbow, left, right, joint]
  )
  k.at(front[0], 0, front[1], yaw, () => {
    k.at(width / 2, 0, -2.06, 0, () =>
      pitched(k, {
        w: width / 2,
        d: 2.06,
        eaves,
        ridge: 5.28,
        hips: [2.24, 2.24],
        finish: tile,
        wall: masonry.tint,
        trim: cream,
        over: 0.36,
      })
    )
    veranda(k, foundationLevel(site))
  })
}

export default {
  homes: { w161649749: pavilion },
  *paint(k) {
    // Carry the service surface around the end and under the flagged porch.
    pave(
      k,
      [point(11, -6.1), point(13.9, -6.2), point(13.55, 0.75), point(12.6, 2.35), point(11, 2.35)],
      -0.008,
      'asphalt:#9e9890'
    )
    pave(
      k,
      [point(-0.4, 0.005), point(12.62, 0.005), point(12.62, 2.34), point(-0.4, 2.34)],
      0.004,
      'flags:#c8bcaa'
    )
    yield
    hedge(k, fieldEdge, 2.05, 0.58, '#465f37')
  },
} satisfies Place
