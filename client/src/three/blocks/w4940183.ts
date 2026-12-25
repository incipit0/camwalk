import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { brick, terne } from '../regional/greenLaneParts'
import { sheet, type P3 } from '../regional/placeParts'
import { glass, hole, level, pierced, quad } from '../regional/wychfieldParts'
import { length, yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Trinity Hall sports pavilion, Wychfield. The tiled pavilion of 1909 faces the
// field. 5th Generation Architecture built the squash court, gym and entrance
// behind it, completed in 2000. White walls, entrance, lettering and gym grid:
// the architects' photographs of about 2000. Field front: their watercolour.
// https://5thgenerationarchitecture.co.uk/wychfield-sports-pavilion/
// Heights: Environment Agency 1 m lidar, December 2019. The curved gables of the
// watercolour do not show in it, so they are left out.
// Estimated: the west and south-east walls, doors to the field, depth of the
// veranda and of the recess with the stair, and all colours of the field front.
//
// Frame: X runs east along the south wall, and Z away from it.
const white = 'matte:#e4e1d8',
  cream = 'matte:#e9e3d3',
  tile = 'slate:#b57a62',
  turquoise = '#5fb3a4',
  black = 'metal:#24272a',
  timber = '#efece2',
  brown = 'matte:#6e4d38',
  clear = 'plateGlass:#a1b7be',
  felt = 'matte:#8b8f90'
const base = -0.3

/** A wall from one corner to the next, with the building on its left as seen from above. */
const wall = (k: Kit, a: Vec2, b: Vec2, paint: (half: number) => void) =>
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => paint(length(a, b) / 2))

/** Panes in a black grid, set just behind the wall. */
function grid(k: Kit, [l, r]: Vec2, [y, Y]: Vec2, columns: number, rows: number[], z = -0.06) {
  quad(k, l, r, y, Y, z, clear)
  for (let i = 0; i <= columns; i++)
    k.box(l + ((r - l) * i) / columns, (y + Y) / 2, z + 0.02, 0.09, Y - y, 0.09, black)
  for (const v of [y + 0.05, ...rows, Y - 0.05]) k.box((l + r) / 2, v, z + 0.03, r - l, 0.08, 0.1, black)
}

/** Blank white box of the squash court, with vents and a downpipe. */
function box(k: Kit) {
  const [l, r, deep, top] = [4.4, 17.4, 13.9, 6.65],
    x = (l + r) / 2,
    w = r - l
  k.box(x, (0.4 + top) / 2, -deep / 2, w, top - 0.4, deep, white)
  k.box(x, (0.4 + base) / 2, 0.015 - deep / 2, w + 0.02, 0.4 - base, deep + 0.03, brick)
  k.box(x, top + 0.03, -deep / 2, w + 0.14, 0.1, deep + 0.14, terne)
  k.box(x, top + 0.085, -deep / 2, w - 0.3, 0.02, deep - 0.3, felt)
  for (let i = 0; i < 6; i++) {
    k.box(l + 2.1 + i * 1.85, 0.62, 0.015, 0.5, 0.34, 0.03, '#dedcd4')
    for (const y of [0.53, 0.62, 0.71]) k.box(l + 2.1 + i * 1.85, y, 0.034, 0.44, 0.018, 0.01, '#8f8e88')
  }
  k.cyl(l + 0.32, 3.4, 0.06, 0.035, 0.035, 6.5, timber, 8)
}

/** White upper floor on turquoise columns over a glazed lobby. */
function entrance(k: Kit) {
  const [front, back, head, top, screen] = [-1.5, -13.94, 2.62, 6.1, -3.3]
  k.box(2.2, (head + top) / 2, (front + back) / 2, 4.4, top - head, front - back, white)
  k.box(2.2, top + 0.03, (front + back) / 2, 4.5, 0.1, front - back + 0.12, terne)
  k.box(2.2, top + 0.085, (front + back) / 2, 4.1, 0.02, front - back - 0.3, felt)
  k.sign(2.25, 2.99, front + 0.012, 3.5, 0.24, 'TRINITY HALL SPORTS PAVILION', 'transparent', '#1f2224', 0, {
    border: false,
    font: 'Gill Sans, Gill Sans MT, Calibri, sans-serif',
    weight: 600,
    height: 0.86,
    pixelsPerMetre: 320,
  })
  // White joint to the squash court
  k.box(4.27, 3.05, front + 0.02, 0.2, 6.1, 0.14, white)
  k.box(4.2, head / 2, (screen + back) / 2, 0.4, head, screen - back, white)
  // Lobby: double doors with a light on each side, and glass round the corner
  const [l, r] = [0.62, 4.02],
    bars = [0.5, 1.03, 1.56, 2.08]
  k.at(0, 0, screen, 0, () => {
    quad(k, l, r, 0, head, 0, clear)
    for (const x of [l + 0.04, 1.14, 2.09, 3.04, r - 0.04])
      k.box(x, head / 2, 0.02, x > 1.1 && x < 3.1 ? 0.13 : 0.08, head, 0.09, black)
    for (const v of [0.08, ...bars, head - 0.07]) k.box((l + r) / 2, v, 0.02, r - l, 0.07, 0.07, black)
    for (const s of [-1, 1]) {
      const x = 2.09 + s * 0.14
      k.rod(x, 0.82, 0.13, x, 1.46, 0.13, 0.017, 'metal:#c6c9c9', 6)
      for (const y of [0.82, 1.46]) k.rod(x, y, 0.13, x, y, 0.05, 0.017, 'metal:#c6c9c9', 6)
    }
  })
  wall(k, [l, -6.2], [l, screen], (half) => grid(k, [-half, half], [0, head], 2, bars, 0))
  k.box(2.3, 0.01, (screen - 7.4) / 2, 3.5, 0.02, 7.4 + screen, 'matte:#8f7f78')
  wall(k, [0.3, -7.4], [4, -7.4], (half) => quad(k, -half, half, 0, head, 0, '#e8e5da'))
  for (const [x, z] of [
    [0.16, front - 0.14],
    [1.02, screen - 0.5],
    [1.02, -6.4],
  ])
    k.cyl(x, head / 2 - 0.1, z, 0.125, 0.125, head + 0.2, turquoise, 16)
  // Low brick wall with a dark coping
  k.box(-0.05, 0.16, -1, 0.42, 0.72, 3.8, brick)
  k.box(-0.05, 0.55, -1, 0.52, 0.06, 3.9, 'enamel:#2b2f33')
  // West wall and the short north end beside the old pavilion
  wall(k, [0, back], [0, -6.2], (half) => {
    const door = hole(-0.6, 1, 0, 2.15, 0.12)
    pierced(k, [-half, half], [base, head], [door], white)
    k.box(-0.6, 1.07, -0.09, 1, 2.14, 0.05, turquoise)
    k.box(-0.6, 0.3, 0.02, 0.9, 0.02, 0.01, black)
  })
  wall(k, [0.62, -6.2], [0, -6.2], (half) => quad(k, -half, half, base, head, 0, white))
  wall(k, [3.73, back], [0, back], (half) => {
    quad(k, -half, half, base, head, 0, white)
    k.at(0.3, 0, 0.01, 0, () =>
      glass(k, { l: -0.6, r: 0.6, y: 3.3, Y: 5.6 }, 0, {
        tint: 'glass:#5b6d73',
        frame: black,
        lights: 3,
        bars: [0.25, 0.5, 0.75],
      })
    )
  })
}

/** Gym over white stores. Its field sides are glass from floor to roof. */
function gym(k: Kit) {
  const top = 6.15,
    floor = 3.05,
    a: Vec2 = [17.4, -0.12],
    b: Vec2 = [23, -0.12],
    turn: Vec2 = [30.1, -9.4],
    c: Vec2 = [32.79, -13.04],
    d: Vec2 = [26.06, -18.76],
    e: Vec2 = [21.9, -18.76],
    f: Vec2 = [21.9, -13.9],
    g: Vec2 = [17.4, -13.9]
  const outline = [a, b, c, d, e, f, g],
    rows = [3.85, 4.55, 5.25]
  // Start and end of each wall in turn, from the south
  wall(k, a, b, (half) => {
    quad(k, -half, half, 0.4, top, 0, white)
    quad(k, -half, half, base, 0.4, 0.015, brick)
  })
  wall(k, b, turn, (half) => {
    const door = hole(1.5, 1.7, 0, 2.2, 0.14)
    pierced(k, [-half, half], [base, top], [door], white)
    glass(k, door, -0.12, { tint: 'glass:#4a585d', frame: black, lights: 2, bars: [0.45] })
  })
  const stores = (half: number, columns: number, door?: number) => {
    quad(k, -half, half, base, floor, 0, white)
    k.box(0, floor + 0.02, 0.03, 2 * half + 0.04, 0.14, 0.1, black)
    grid(k, [-half, half], [floor, top - 0.1], columns, rows)
    if (door === undefined) return
    // Slatted timber doors
    k.box(door, 1.12, 0.02, 2.3, 2.24, 0.05, '#a98a55')
    for (let i = 0; i < 11; i++) k.box(door, 0.14 + i * 0.2, 0.05, 2.2, 0.15, 0.02, '#c2a468')
    k.box(door, 1.12, 0.065, 0.03, 2.2, 0.02, '#7f6740')
  }
  wall(k, turn, c, (half) => stores(half, 3))
  wall(k, c, d, (half) => stores(half, 6, 1.6))
  wall(k, d, e, (half) => stores(half, 3))
  wall(k, e, f, (half) => {
    quad(k, -half, half, base, top, 0, '#c2a468')
    for (let i = 1; i < 12; i++) k.box(0, i * 0.5, 0.005, 2 * half, 0.02, 0.012, '#8f7446')
  })
  // Floor, ceiling, back walls and columns seen through the glass
  const room: Vec2[] = [[24.6, -4.2], turn, c, d, e, [21.9, -12.2]]
  level(k, room, floor + 0.09, 'matte:#c69a63')
  level(k, room, top - 0.12, '#e9e2c6', true)
  wall(k, [21.9, -12.2], [24.6, -4.2], (half) => quad(k, -half, half, floor, top, 0, '#e7dcb4'))
  // The back of the solid wall, seen from inside
  k.tri([turn[0] - 0.05, floor, turn[1]], [24.7, floor, -4.2], [24.7, top, -4.2], white)
  k.tri([turn[0] - 0.05, floor, turn[1]], [24.7, top, -4.2], [turn[0] - 0.05, top, turn[1]], white)
  const inset: Vec2[] = [
    [31.7, -13],
    [29.3, -15.1],
    [26.1, -17.9],
    [22.5, -18.2],
  ]
  for (const [x, z] of inset) k.cyl(x, (floor + top) / 2, z, 0.11, 0.11, top - floor - 0.2, turquoise, 12)
  // Thin roof, oversailing the glass
  level(k, outline, top + 0.14, felt)
  const eave = (from: Vec2, to: Vec2, out: number) =>
    wall(k, from, to, (half) => {
      k.box(0, top + 0.06, out / 2 - 0.05, 2 * half + out, 0.17, out + 0.1, 'metal:#565c60')
    })
  eave(a, b, 0.08)
  eave(b, turn, 0.08)
  eave(turn, c, 0.3)
  eave(c, d, 0.3)
  eave(d, e, 0.3)
  eave(e, f, 0.08)
  // Round stair of glass blocks in the recess
  const [x, z, r, high] = [20.45, -15.15, 1.25, 6.4]
  k.cyl(x, (high + base) / 2, z, r, r, high - base, 'glass:#a7bcb9', 24)
  for (let i = 1; i < 16; i++) k.cyl(x, i * 0.4, z, r + 0.006, r + 0.006, 0.02, '#dfe3df', 24)
  for (let i = 0; i < 24; i++) {
    const t = ((i + 0.5) * Math.PI) / 12
    if (Math.sin(t) > 0.35) continue
    k.at(x + (r - 0.004) * Math.cos(t), high / 2, z + (r - 0.004) * Math.sin(t), Math.PI / 2 - t, () =>
      k.box(0, 0, 0, 0.02, high, 0.02, '#dfe3df')
    )
  }
  k.cyl(x, high + 0.05, z, r + 0.08, r + 0.08, 0.12, terne, 24)
}

/** The pavilion of 1909: a tiled lean-to over a veranda between two gabled bays. */
function veranda(k: Kit) {
  const [west, east, back, front] = [3.63, 19.05, -13.92, -18.76],
    [high, low, drop] = [5.9, 2.85, -18.62],
    fall = (high - low) / (back - drop),
    bay = 3,
    /** Wall behind the veranda, from the front of the bays. */
    set = -2.26
  const roof = (z: number) => high - (back - z) * fall
  // X runs west along the front from its east end, and Z towards the field.
  k.at((west + east) / 2, 0, front, Math.PI, () => {
    const half = (east - west) / 2,
      deep = back - front,
      glazed = deep - 1.05,
      at = (z: number) => roof(front - z)
    const slope = (l: number, r: number, z: number, Z: number, finish: string, lift = 0) =>
      sheet(
        k,
        [
          [l, at(z) + lift, z],
          [r, at(z) + lift, z],
          [r, at(Z) + lift, Z],
          [l, at(Z) + lift, Z],
        ],
        finish
      )
    // Tiles below a strip of glass that lights the gap to the squash court
    slope(-half - 0.15, half + 0.15, 0.14, -glazed, tile)
    slope(-half, half, -glazed, -deep, 'glass:#6d8188', 0.02)
    const lean = Math.atan(fall),
      run = 1.05 / Math.cos(lean)
    for (let i = 0; i <= 14; i++)
      k.box((i / 14 - 0.5) * 2 * half, at(-deep + 0.52) + 0.04, 0.52 - deep, 0.06, 0.07, run, black, lean)
    k.box(0, at(-glazed) + 0.03, -glazed, 2 * half, 0.06, 0.12, black)
    // White boards below the tiles
    k.tri([-half, at(0) - 0.08, 0], [half, at(set) - 0.08, set], [half, at(0) - 0.08, 0], timber)
    k.tri([-half, at(0) - 0.08, 0], [-half, at(set) - 0.08, set], [half, at(set) - 0.08, set], timber)
    // Solid ends of the old building
    for (const s of [-1, 1])
      k.at(s * half, 0, 0, (s * Math.PI) / 2, () => {
        const [z, Z] = s > 0 ? [0, deep] : [-deep, 0]
        quad(k, z, Z, base, 0.7, 0.015, brick)
        const ring: P3[] =
          s > 0
            ? [
                [0, 0.7, 0],
                [deep, 0.7, 0],
                [deep, high - 0.03, 0],
                [0, at(0) - 0.03, 0],
              ]
            : [
                [-deep, 0.7, 0],
                [0, 0.7, 0],
                [0, at(0) - 0.03, 0],
                [-deep, high - 0.03, 0],
              ]
        sheet(k, ring, cream)
        k.box(
          (s * deep) / 2,
          (high + at(0)) / 2,
          0.06,
          Math.hypot(deep, high - at(0)),
          0.18,
          0.05,
          timber,
          0,
          0,
          s * lean
        )
      })
    const inner = half - bay
    // Wall, floor and doors behind the veranda
    k.at(0, 0, set, 0, () => {
      quad(k, -inner, inner, 0, at(set), 0, cream)
      quad(k, -inner, inner, 0, 0.75, 0.012, 'matte:#7a5a43')
      for (const x of [-3.9, -2.34, -0.78, 2.34, 3.9]) {
        glass(k, { l: x - 0.58, r: x + 0.58, y: 0.95, Y: 2.35 }, 0.015, {
          tint: 'glass:#49565b',
          frame: timber,
          lights: 2,
          bars: [0.66],
        })
      }
      k.box(0.78, 1.18, 0.02, 1.4, 2.36, 0.05, timber)
      for (const s of [-1, 1]) {
        k.box(0.78 + s * 0.32, 0.6, 0.05, 0.58, 1, 0.03, '#41604f')
        k.box(0.78 + s * 0.32, 1.7, 0.05, 0.58, 1.1, 0.03, 'glass:#49565b')
      }
    })
    k.box(0, -0.08, set / 2, 2 * inner, 0.24, -set, 'stone:#c9c2b2')
    // Sides of the two bays, facing each other across the veranda
    for (const s of [-1, 1])
      k.at(s * inner, 0, set / 2, (-s * Math.PI) / 2, () => {
        const r = -set / 2,
          top = (x: number) => at(set / 2 + s * x) - 0.08
        sheet(
          k,
          [
            [-r, 0, 0],
            [r, 0, 0],
            [r, top(r), 0],
            [-r, top(-r), 0],
          ],
          cream
        )
      })
    // Six shallow arches on turned posts
    const n = 6,
      w = (2 * inner) / n,
      line = -0.12,
      head = at(line) - 0.1,
      spring = head - 0.5
    for (let i = 0; i <= n; i++) {
      const x = i * w - inner
      k.box(x, spring / 2, line, 0.13, spring, 0.13, timber)
      k.box(x, head - 0.22, line, 0.15, 0.46, 0.15, timber)
      if (i === n) continue
      const parts = 8
      for (let j = 0; j < parts; j++) {
        const y = (t: number) => head - 0.12 - 0.36 * (2 * t - 1) ** 2,
          [t, u] = [j / parts, (j + 1) / parts],
          [p, q] = [x + t * w, x + u * w]
        for (const s of [1, -1]) {
          const z = line + s * 0.035,
            ring: P3[] = [
              [p, y(t), z],
              [q, y(u), z],
              [q, head, z],
              [p, head, z],
            ]
          sheet(k, s > 0 ? ring : ring.reverse(), timber)
        }
        k.tri([p, y(t), line - 0.035], [q, y(u), line - 0.035], [q, y(u), line + 0.035], timber)
        k.tri([p, y(t), line - 0.035], [q, y(u), line + 0.035], [p, y(t), line + 0.035], timber)
      }
      // Low rail between the posts, open in the middle
      if (i !== 3) for (const y of [0.35, 0.85]) k.box(x + w / 2, y, line, w - 0.13, 0.06, 0.05, timber)
    }
    // Gutter
    k.box(0, at(0.14) - 0.02, 0.18, 2 * inner, 0.1, 0.1, black)
    for (const s of [-1, 1]) k.at(s * (half - bay / 2), 0, 0, 0, () => gabled(k, bay, fall, at))
  })
}

/** Half-timbered bay with a wide leaded window. */
function gabled(k: Kit, w: number, fall: number, at: (z: number) => number) {
  const half = w / 2,
    eaves = 2.55,
    ridge = 4,
    front = 0.02,
    over = 0.28
  const window = hole(0, 1.9, 0.95, 1.3, 0.16)
  pierced(k, [-half, half], [0.7, eaves], [window], cream, 0.16)
  quad(k, -half, half, base, 0.7, 0.015, brick)
  glass(k, window, -0.14, { tint: 'glass:#49565b', frame: timber, lights: 4, bars: [0.34, 0.67] })
  k.box(0, 0.91, 0.06, 2.1, 0.08, 0.16, timber)
  k.at(0, 0, front, 0, () => {
    k.tri([-half, eaves, 0], [half, eaves, 0], [0, ridge, 0], '#ece6d6')
    k.box(0, eaves + 0.06, 0.03, w, 0.16, 0.06, brown)
    for (const x of [-0.9, -0.45, 0, 0.45, 0.9]) {
      const Y = ridge - (Math.abs(x) * (ridge - eaves)) / half - 0.08
      k.box(x, (eaves + Y) / 2, 0.025, 0.1, Y - eaves, 0.05, brown)
    }
  })
  // The small roof runs back into the main slope.
  const slope = (ridge - eaves) / half,
    out = half + 0.22,
    low = eaves - 0.22 * slope
  const meet = (y: number) => -(y - at(0)) / fall
  for (const s of [-1, 1]) {
    const ring: P3[] = [
      [s * out, low, front + over],
      [s * out, low, Math.min(front, meet(low))],
      [0, ridge, meet(ridge)],
      [0, ridge, front + over],
    ]
    sheet(k, s > 0 ? ring : [ring[1], ring[0], ring[3], ring[2]], tile)
    const under = ring.map(([x, y, z]): P3 => [x, y - 0.07, z])
    sheet(k, s > 0 ? [under[1], under[0], under[3], under[2]] : under, timber)
    k.box(
      (s * out) / 2,
      (low + ridge) / 2 - 0.06,
      front + over,
      Math.hypot(out, ridge - low),
      0.2,
      0.05,
      timber,
      0,
      0,
      -s * Math.atan(slope)
    )
  }
  k.rod(0, ridge + 0.02, front + over, 0, ridge + 0.02, meet(ridge), 0.07, tile, 6)
}

const model: BuildingDetail = {
  id: 'w4940183',
  name: 'Trinity Hall Sports Pavilion',
  view: [-973.9, -1273.1, -978.4, -1283.4, 3],
  eaves: 6.5,
  mass(k, site) {
    const p = site.points
    if (p.length !== 7) return false
    k.at(p[0][0], 0, p[0][1], yawOf(p[0], p[1]), () => {
      box(k)
      entrance(k)
      gym(k)
      veranda(k)
    })
    return true
  },
}
export default model
