import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  body,
  box4,
  casement,
  facing,
  flatRoof,
  inFrame,
  leanTo,
  redBrick,
  tile,
  white,
  windows,
} from './margaretHouses'
import { garageDoor, houseDoor, pitched, sheet, stack, threshold, type P3 } from './placeParts'

// The four homes that share no form with their neighbours. Distances run to
// the right of the middle of each front and then behind it.

/** White house at the mouth of the footpath. */
export function whiteHouse(k: Kit, site: Feature) {
  const spot = facing(site, 3),
    render = 'matte:#ebe9e2',
    slate = 'slate:#8b8f94',
    front = 1.3,
    back = 9.2
  const l = -6.1,
    m = -1.2,
    r = 6.35
  const pipe = (x: number) => k.box(x, 2.7, 0.06, 0.08, 5.3, 0.08, white)
  body(
    k,
    site,
    spot,
    [
      [l, 0.3],
      [m, 0.3],
      [m, front],
      [r, front],
      [r, back],
      [l, back],
    ],
    5.5,
    render,
    ({ j, face, base }) => {
      // Brick base with a tiled weathering, and brick quoins on the corner.
      if (j < 2 || j === 5) {
        k.box(0, (base + 0.95) / 2, 0.015, face.w + 0.05, 0.95 - base, 0.06, redBrick)
        k.box(0, 0.97, 0.03, face.w + 0.08, 0.06, 0.09, 'brick:#8f6552')
      } else k.box(0, (base + 0.34) / 2, 0.012, face.w + 0.03, 0.34 - base, 0.04, redBrick)
      const soldier = (x: number, y: number, w: number) => k.box(x, y, 0.015, w, 0.24, 0.06, 'brick:#a26d56')
      if (j === 0) {
        casement(k, -0.2, 1.05, 2.9, 1.35, 4, 3)
        casement(k, -0.2, 3.55, 2.9, 1.25, 4, 3)
        soldier(0, 2.55, face.w + 0.05)
      }
      if (j === 1) soldier(0, 2.55, face.w + 0.05)
      if (j === 2) {
        const x = (u: number) => u - (m + r) / 2
        casement(k, x(0.75), 0.85, 2.1, 1.45, 3, 3)
        soldier(x(0.75), 2.44, 3.6)
        casement(k, x(0.75), 3.55, 1.9, 1.25, 3, 3)
        casement(k, x(3.6), 3.7, 0.9, 1.1, 2, 3)
        casement(k, x(5.45), 1.2, 0.75, 1.1, 1, 3)
        const d = x(3.6),
          y = threshold(k, site, face, d)
        // Small enclosed porch with a slate gable towards the road.
        k.at(d, 0, 0.55, 0, () => {
          k.box(0, 1.15 + base / 2, 0, 1.9, 2.3 - base, 1.1, render)
          k.at(0, 0, 0.56, 0, () => houseDoor(k, 0, y, '#3d5a6c'))
          k.at(0, 0, 0, Math.PI / 2, () =>
            pitched(k, {
              w: 0.55,
              d: 0.95,
              eaves: 2.32,
              ridge: 3.02,
              finish: slate,
              wall: render,
              over: 0.18,
              verge: 0.16,
              trim: white,
            })
          )
        })
        pipe(x(2.35))
      }
      if (j === 3) {
        casement(k, -2, 1.2, 1, 1.1, 2, 3)
        casement(k, 0.4, 3.75, 0.8, 1.05, 2, 3)
        pipe(-3.6)
      }
      if (j === 4)
        windows(k, [
          [3.8, 3.55, 1.7, 1.2, 3],
          [0.6, 3.55, 1.2, 1.2, 2],
          [-3.6, 3.55, 1.7, 1.2, 3],
          [-3.6, 0.9, 2, 1.3, 3],
        ])
      if (j === 5) casement(k, 1.4, 3.7, 0.9, 1.1, 2, 3)
    }
  )
  body(k, site, spot, box4(-0.6, 6, back, 11.6), 2.95, render, ({ j }) => {
    if (!j) return true
    if (j === 2) casement(k, 0.4, 0.1, 3.4, 2.1, 4)
  })
  const roof = { eaves: 5.52, finish: tile, wall: render, over: 0.36, trim: white }
  inFrame(k, spot, () => {
    flatRoof(k, -0.6, 6, back, 11.6, 3)
    const half = (back - front) / 2,
      middle = -(back + front) / 2
    // The west range runs front to back and the lower east range meets it.
    k.at(-2.1, 0, middle, Math.PI / 2, () => pitched(k, { ...roof, w: half, d: 4, ridge: 8.4, hips: [3.1, 3] }))
    k.at((r - 1.3) / 2, 0, middle, 0, () =>
      pitched(k, { ...roof, w: (r + 1.3) / 2, d: half, ridge: 7.7, hips: [0, 1.95] })
    )
    k.at((l + m) / 2 + 0.03, 0, -2.4, Math.PI / 2, () =>
      pitched(k, { ...roof, w: 2.1, d: 2.42, ridge: 7.32, hips: [2.1, 0] })
    )
    stack(k, -0.9, -5.6, 7.2, 9.35, redBrick, 2)
  })
}

/** Tiled house beside the drive, with its flat garage towards the path. */
export function driveHouse(k: Kit, site: Feature) {
  const spot = facing(site, 1),
    buff = 'stock:#e2c6a0',
    render = 'matte:#e6decb',
    boards = 'matte:#6f5a48',
    concrete = 'slate:#8b8078'
  body(k, site, spot, box4(-5.15, 5.15, 0, 8.1), 5.55, buff, ({ j, face, base }) => {
    // Rendered upper floor over brick, with every opening set clear of it.
    k.box(0, 4.15, 0.012, face.w + 0.03, 2.8, 0.04, render)
    k.at(0, 0, 0.034, 0, () => {
      if (j === 0) {
        const y = threshold(k, site, face, -1.1)
        houseDoor(k, -1.1, y, '#6b3a2c')
        casement(k, -2.05, 0.6, 0.5, 1.6, 1)
        k.box(-1.3, y + 2.42, 0.45, 2.6, 0.12, 0.9, white)
        windows(k, [
          [2.5, 0.75, 2.6, 1.45, 3],
          [2.5, 3.5, 2.3, 1.25, 3],
          [-1.1, 3.7, 1, 1.05, 2],
          [-3.8, 3.5, 1.7, 1.25, 2],
        ])
      }
      if (j === 1)
        windows(k, [
          [-1.6, 1, 1.2, 1.2, 2],
          [1.8, 3.6, 1, 1.1, 2],
        ])
      if (j === 2)
        windows(k, [
          [-3, 3.5, 1.9, 1.25, 3],
          [2.6, 3.5, 1.9, 1.25, 3],
          [-2.6, 0.12, 2.8, 2.1, 4],
          [2.6, 1, 1.6, 1.15, 2],
        ])
      if (j === 3) casement(k, 0.6, 3.75, 0.9, 1, 2)
    })
    k.box(0, (base + 0.2) / 2, 0.015, face.w + 0.03, 0.2 - base, 0.05, 'brick:#8d6a55')
  })
  const [a, b, near, far] = [-9, -5.2, -3.45, 3]
  body(k, site, spot, box4(a, b, near, far), 2.5, buff, ({ j, face }) => {
    if (j === 2) return true
    if (!j) garageDoor(k, 0, threshold(k, site, face, 0), 2.75, white)
  })
  body(k, site, spot, box4(a + 0.2, b, far, 8.1), 2.65, buff, ({ j }) => {
    if (j === 1) return true
    if (j === 2) casement(k, 0, 1, 1.8, 1.2, 3)
  })
  inFrame(k, spot, () => {
    k.at(0, 0, -4.05, 0, () =>
      pitched(k, {
        w: 5.15,
        d: 4.05,
        eaves: 5.6,
        ridge: 7.7,
        finish: concrete,
        wall: render,
        hips: [3.5, 3.9],
        over: 0.38,
      })
    )
    stack(k, 2.1, -5.2, 6.8, 8.7, buff, 1)
    // Boarded fascia of the garage below a thin metal edge.
    k.box((a + b) / 2, 2.52, -(near + far) / 2, b - a + 0.1, 0.42, far - near + 0.1, boards)
    k.box((a + b) / 2, 2.75, -(near + far) / 2, b - a + 0.18, 0.06, far - near + 0.18, 'metal:#a9aba8')
    for (let i = 1; i < 25; i++) k.box(a + (i * (b - a)) / 25, 2.52, -near + 0.055, 0.02, 0.4, 0.012, '#4e4034')
    k.at((a + b) / 2, 0, -5.6, 0, () =>
      pitched(k, {
        w: (b - a) / 2,
        d: 2.55,
        eaves: 2.68,
        ridge: 3.95,
        finish: concrete,
        wall: boards,
        over: 0.2,
        verge: 0.1,
      })
    )
  })
}

/** Low gabled house between the hipped ones, with a garage behind its shoulder. */
export function gabledHouse(k: Kit, site: Feature) {
  const spot = facing(site, 2),
    brick = 'stock:#e3c1a0',
    panel = 'matte:#e6e3d9'
  body(k, site, spot, box4(-4.62, 4.62, 0, 7.65), 5.3, brick, ({ j, face }) => {
    if (j === 0) {
      const y = threshold(k, site, face, -1.4)
      // White boarding joins the upper windows across the front.
      k.box(0.2, 4.05, 0.02, 8.4, 1.6, 0.05, panel)
      for (let i = 1; i < 8; i++) k.box(0.2, 3.25 + i * 0.2, 0.048, 8.4, 0.02, 0.012, '#c9c6bb')
      k.at(0, 0, 0.035, 0, () =>
        windows(k, [
          [-2.6, 3.5, 2.2, 1.2, 3],
          [2.4, 3.5, 2.6, 1.2, 3],
        ])
      )
      casement(k, 2, 0.6, 3, 1.55, 3)
      houseDoor(k, -1.4, y, '#2f4a3c')
      casement(k, -2.35, 0.3, 0.5, 1.9, 1)
      casement(k, -3.8, 1.2, 0.8, 1, 1)
      k.box(-1.7, y + 2.42, 0.5, 2.7, 0.12, 1, white)
    }
    if (j === 1) casement(k, 1.2, 3.6, 0.8, 1, 1)
    if (j === 2)
      windows(k, [
        [-2.6, 3.5, 2, 1.15, 3],
        [2.4, 3.5, 2, 1.15, 3],
        [-2.2, 0.12, 2.8, 2.1, 4],
        [2.6, 1, 1.6, 1.15, 2],
      ])
    if (j === 3) casement(k, 0.8, 1.2, 0.8, 1, 1)
  })
  const [a, b, near, far] = [-8.9, -5.3, 5.95, 11.4]
  body(k, site, spot, box4(a, b, near, far), 2.4, brick, ({ j, face }) => {
    if (!j) garageDoor(k, 0, threshold(k, site, face, 0), 2.4, '#dcdad0')
  })
  inFrame(k, spot, () => {
    k.at(0, 0, -3.83, 0, () =>
      pitched(k, {
        w: 4.62,
        d: 3.83,
        eaves: 5.34,
        ridge: 6.6,
        finish: 'slate:#857468',
        wall: brick,
        over: 0.35,
        verge: 0.12,
      })
    )
    flatRoof(k, a, b, near, far, 2.45)
    stack(k, 3.1, -4.6, 5.8, 7.5, brick, 1)
  })
}

/** Two low ranges joined by a flat link at the end of Pilgrim's Way. */
export function bungalow(k: Kit, site: Feature) {
  const spot = facing(site, 5),
    brick = 'stock:#f3e4c8',
    roof = 'slate:#7f675a',
    l = -2.6,
    ridge = 2.75,
    r = 6.6
  const low = 2.65,
    top = 4.65
  body(
    k,
    site,
    spot,
    [
      [l, 0],
      [ridge, 0],
      [ridge, 5.75],
      [r, 5.75],
      [r, 18.15],
      [l, 19.3],
    ],
    low,
    brick,
    ({ j, face, base }) => {
      if (j === 0) casement(k, 0.2, 0.85, 2.7, 1.3, 3)
      if (j === 1) {
        const y = threshold(k, site, face, -0.6)
        houseDoor(k, -0.6, y, '#7a4a33')
        casement(k, 0.35, 0.35, 0.5, 1.8, 1)
        casement(k, -2.05, 1, 0.9, 1.15, 1)
        // The high side of the front range rises to the ridge.
        k.box(0, (low + top) / 2, -0.1, face.w, top - low, 0.2, brick)
      }
      if (j === 2) casement(k, 0.3, 0.85, 2, 1.3, 3)
      if (j === 3)
        windows(k, [
          [-4.2, 0.9, 1.8, 1.25, 3],
          [-0.6, 0.12, 2.2, 2.05, 3],
          [3.8, 0.9, 1.8, 1.25, 3],
        ])
      if (j === 5)
        windows(k, [
          [-6.4, 0.9, 1.8, 1.25, 3],
          [-1.6, 1.1, 1, 1.05, 2],
          [2.2, 0.9, 1.8, 1.25, 3],
          [6.6, 0.9, 1.6, 1.25, 2],
        ])
      k.box(0, (base + 0.18) / 2, 0.012, face.w + 0.03, 0.18 - base, 0.04, 'brick:#9a7763')
    }
  )
  body(k, site, spot, box4(0.15, 3.25, 17.9, 23.9), 2.55, brick, ({ j, face }) => {
    if (j === 0 || j === 2) return true
    if (j === 1) houseDoor(k, 0.8, threshold(k, site, face, 0.8), white)
    else casement(k, 0, 0.9, 1.6, 1.25, 2)
  })
  body(k, site, spot, box4(-6.72, 7.7, 23.8, 33), low, brick, ({ j }) => {
    if (j === 0)
      windows(k, [
        [-4.6, 0.9, 1.8, 1.25, 3],
        [5.3, 0.9, 1.5, 1.25, 2],
      ])
    if (j === 1 || j === 3) windows(k, [[0.4, 0.9, 1.8, 1.25, 3]])
    if (j === 2)
      windows(k, [
        [-4, 0.12, 2.6, 2.05, 3],
        [0.6, 0.9, 1.8, 1.25, 3],
        [4.6, 0.9, 1.8, 1.25, 3],
      ])
  })
  inFrame(k, spot, () => {
    flatRoof(k, 0.15, 3.25, 18.1, 23.9, 2.6)
    k.at(0.49, 0, -28.4, 0, () =>
      pitched(k, { w: 7.21, d: 4.6, eaves: low, ridge: 4.9, finish: roof, wall: brick, over: 0.3 })
    )
    // The west slope runs the whole way. The east one starts behind the entrance.
    const over = 0.3,
      west = low - ((top - low) / (ridge - l)) * over,
      east = low - ((top - low) / (r - ridge)) * over
    const slope = (corners: P3[]) => {
      sheet(k, corners, roof)
      sheet(
        k,
        [...corners].reverse().map(([x, y, z]): P3 => [x, y - 0.1, z]),
        white
      )
    }
    slope([
      [l - over, west, -19.4],
      [l - over, west, over],
      [ridge + 0.1, top + 0.06, over],
      [ridge + 0.1, top + 0.06, -19.4],
    ])
    slope([
      [r + over, east, -5.45],
      [r + over, east, -18.45],
      [ridge, top + 0.03, -18.45],
      [ridge, top + 0.03, -5.45],
    ])
    const gable = (d: number, out: 1 | -1, points: Vec2[]) =>
      sheet(
        k,
        (out > 0 ? points : [...points].reverse()).map(([x, y]): P3 => [x, y, -d]),
        brick
      )
    gable(0, 1, [
      [l, low - 0.02],
      [ridge, low - 0.02],
      [ridge, top],
    ])
    gable(5.75, 1, [
      [ridge, low - 0.02],
      [r, low - 0.02],
      [ridge, top],
    ])
    gable(18.6, -1, [
      [l, low - 0.02],
      [r, low - 0.02],
      [ridge, top],
    ])
    // Verge boards, gutters and one low stack.
    const board = (x: number, y: number, u: number, v: number, z: number) => {
      const w = Math.hypot(u - x, v - y)
      k.box((x + u) / 2, (y + v) / 2 - 0.09, z, w, 0.2, 0.04, white, 0, 0, Math.atan2(v - y, u - x))
    }
    board(l - over, west, ridge, top, over)
    board(ridge, top, r + over, east, -5.45)
    board(l - over, west, ridge, top, -19.4)
    board(ridge, top, r + over, east, -18.45)
    k.box(l - over - 0.05, west - 0.02, -9.55, 0.11, 0.1, 19.7, 'metal:#3b3b3a')
    k.box(r + over + 0.05, east - 0.02, -11.95, 0.11, 0.1, 13, 'metal:#3b3b3a')
    k.box(ridge + 0.02, top + 0.06, -9.5, 0.26, 0.1, 19.7, roof)
    stack(k, 1.7, -12.5, 3.9, 5.5, brick, 1)
  })
}
