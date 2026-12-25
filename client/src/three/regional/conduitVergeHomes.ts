import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  buff,
  door,
  downpipe,
  elevation,
  glazedDoors,
  leanTo,
  light,
  onSide,
  outerStack,
  plot,
  range,
  rooflight,
  vehicle,
  type Opening,
  type Plot,
  type Side,
} from './bradrusheParts'
import { glazed, sheet, stack, type P3 } from './placeParts'

// Homes round Bradrushe Fields that have no search result of their own.
// Masses, eaves and ridges: Environment Agency 1 m survey, December 2019.
// Nos 22, 24, 26 and their garages belong to the estate of about 1990. Their
// openings, brick tone and doors are estimated in its house style.
// De Stijl, 1996: https://www.cambridge2000.com/cambridge2000/html/2002/P3285669.html
//   (28 March 2002) shows the south and east sides. The other sides, the
//   garage and the yard wall are estimated.
// Field House: report 18/0076/FUL, April 2018, gives buff brick, a slate
//   pyramid, a slate-hung stack, flat 3 m wings with folding doors, a slate
//   upper floor and its fibre-cement dormers. Openings are estimated.
//   https://democracy.cambridge.gov.uk/documents/s42405/180076FUL%20-%20Report.pdf

// Lighter than the shared brown, whose scan is a dark red.
const tawny = 'stock:#d9a67e'
type Rect = { x: Vec2; z: Vec2 }
type Glass = { frame: string; lights?: number; transom?: number; depth?: number; sill?: string }

/** A framed window or glass door in a real recess. */
const pane = (x: number, y: number, w: number, h: number, g: Glass): Opening => ({
  x,
  y,
  w,
  head: y + h,
  depth: g.depth ?? 0.1,
  back: (k, w, h) => glazed(k, w / 2, 0, w, h, { sill: '', ...g }),
})
const wallOf = (w: number, base: number, h: number): Vec2[] => [
  [0, base],
  [w, base],
  [w, h],
  [0, h],
]

/** A flat-roofed block. Sides that are left out stand inside another block. */
function flat(
  p: Plot,
  r: Rect,
  h: number,
  wall: string,
  faces: Partial<Record<Side, Opening[]>>,
  { plinth = '', edge = 'metal:#a7a8a4', roof = 'matte:#8d8e8a' } = {}
) {
  const { k, base } = p,
    [l, e] = r.x,
    [n, s] = r.z
  for (const side of Object.keys(faces) as Side[])
    onSide(p, r, side, (w) => {
      elevation(p, wallOf(w, base, h), wall, faces[side])
      // Stop the dark base at openings that reach below its top.
      let from = 0
      const low = (faces[side] ?? []).filter(({ y }) => y === undefined || y < 0.5)
      for (const { x, w: width } of [...low, { x: w, w: 0 }].sort((a, b) => a.x - b.x)) {
        if (plinth && x - from > 0.02)
          k.box((from + x) / 2, (0.55 + base) / 2, 0.005, x - from, 0.55 - base, 0.03, plinth)
        from = x + width
      }
      k.box(w / 2, h - 0.01, 0.01, w + 0.05, 0.1, 0.07, edge)
    })
  k.box((l + e) / 2, h - 0.04, (n + s) / 2, e - l - 0.02, 0.1, s - n - 0.02, roof)
}

function no24(k: Kit, site: Feature) {
  plot(k, site, 7, (p) => {
    const main = { x: [0, 11] as Vec2, z: [-8.4, 0] as Vec2 }
    range(p, {
      ...main,
      eaves: 5,
      ridge: 8.75,
      brick: tawny,
      front: [
        light(1.2, 1.03, 2),
        glazedDoors(4.2, 3.2),
        light(9.2, 1.21, 1, 1),
        light(1.4, 3.5, 2),
        light(4.9, 3.5, 3),
        light(9.2, 3.5, 1),
      ],
      right: [light(1.2, 1.03, 2), glazedDoors(4.2, 2.4), light(1.6, 3.5, 3), light(5.2, 3.5, 2)],
      back: [light(1.4, 1.21, 2, 1), light(1.6, 3.5, 2)],
      left: [door(4.7), light(4.75, 3.5, 2), light(1.5, 5, 1, 0.75), light(3.9, 6.5, 1, 0.7)],
    })
    leanTo(p, {
      x: [-2, 6.9],
      z: [-10.4, -8.4],
      low: 'back',
      eaves: 2.65,
      top: 4.55,
      ends: ['verge', 'corner'],
      brick: tawny,
      back: [light(1.2, 1.21, 1, 0.95), light(3.6, 1.21, 2, 0.95)],
    })
    leanTo(p, {
      x: [-2, 0],
      z: [-10.4, -4.5],
      low: 'left',
      eaves: 2.65,
      top: 4.55,
      ends: ['corner', 'verge'],
      brick: tawny,
      left: [light(1.1, 1.21, 2, 0.95), light(4, 1.21, 1, 0.95)],
    })
    onSide(p, main, 'left', () => outerStack(p, 7.35, 9.2, tawny))
    onSide(p, main, 'front', (w) => downpipe(p, w - 0.25, 5))
  })
}

function no26(k: Kit, site: Feature) {
  plot(k, site, 1, (p) => {
    const main = { x: [4.3, 12.1] as Vec2, z: [-10.6, 0] as Vec2 }
    range(p, {
      ...main,
      along: 'z',
      eaves: 5.4,
      ridge: 8.6,
      front: [light(0.8, 1.03, 2), glazedDoors(3.1, 3.2), light(1.2, 3.55, 3), light(5, 3.55, 2)],
      left: [
        light(1.2, 1.03, 3),
        door(4.7),
        light(1.4, 3.85, 2),
        light(4.7, 3.85, 2),
        light(8.4, 4.1, 1, 0.85),
      ],
      back: [light(1.4, 1.03, 2), light(4.8, 1.21, 1, 1), light(3.2, 3.55, 2)],
      right: [glazedDoors(1.4, 3.2), light(6.4, 1.03, 3), light(1.6, 3.85, 2), light(7.6, 3.85, 2)],
    })
    range(p, {
      x: [-6, 0],
      z: [-3.4, 2.6],
      eaves: 2.45,
      ridge: 5.1,
      left: [vehicle(0.85)],
      right: [],
      front: [light(2.6, 1.3, 1, 0.85)],
      back: [light(1.6, 1.3, 1, 0.85)],
    })
    range(p, {
      x: [-0.1, 4.4],
      z: [-3.1, -0.3],
      eaves: 2.3,
      ridge: 3.65,
      joined: ['left', 'right'],
      front: [light(1.6, 1.03, 2)],
      back: [light(1.7, 1.21, 1, 0.9)],
    })
    onSide(p, main, 'back', () => outerStack(p, 6.3, 9.3))
    onSide(p, main, 'left', () => downpipe(p, 0.25, 5.4))
  })
}

function no22(k: Kit, site: Feature) {
  plot(k, site, 2, (p) => {
    const main = { x: [0, 14.4] as Vec2, z: [-7.1, 0] as Vec2 }
    range(p, {
      ...main,
      eaves: 4.9,
      ridge: 7.85,
      front: [
        light(1.2, 1.03, 3),
        light(4.4, 1.21, 1, 1),
        door(6.4),
        light(8.8, 1.03, 2),
        light(11.6, 1.03, 2),
        light(1.5, 3.4, 2),
        light(4.4, 3.75, 1, 0.77),
        light(6.45, 3.4, 2),
        light(9.6, 3.75, 1, 0.77),
        light(11.6, 3.4, 2),
      ],
      left: [light(1.3, 1.03, 2), light(1.3, 3.4, 2)],
      right: [light(2.6, 4.9, 2, 0.8)],
      back: [
        light(1.4, 1.03, 3),
        glazedDoors(5, 3.2),
        light(10.4, 1.03, 3),
        light(1.6, 3.4, 2),
        light(5.9, 3.4, 3),
        light(11, 3.4, 2),
      ],
    })
    leanTo(p, {
      x: [14.4, 16.4],
      z: [-7.1, 0],
      low: 'right',
      eaves: 2.6,
      top: 4.4,
      right: [glazedDoors(2.2, 2.6)],
      front: [light(0.7, 1.21, 1, 0.95)],
    })
    onSide(p, main, 'left', () => outerStack(p, 4.9, 8.6))
    onSide(p, main, 'front', (w) => {
      downpipe(p, 0.25, 4.9)
      downpipe(p, w - 0.2, 4.9)
      rooflight(p.k, 8.2, 1.7, { eaves: 4.9, slope: 2.95 / 3.55 })
    })
  })
}

function garages(k: Kit, site: Feature) {
  plot(k, site, 0, (p) => {
    const pair = { x: [0, 11.9] as Vec2, z: [-6, 0] as Vec2 }
    range(p, {
      ...pair,
      eaves: 2.6,
      ridge: 5,
      left: [vehicle(0.85)],
      right: [vehicle(0.85)],
      front: [light(2.4, 1.3, 1, 0.8), light(8.9, 1.3, 1, 0.8)],
      back: [],
    })
    onSide(p, pair, 'back', (w) => {
      downpipe(p, 0.2, 2.6)
      downpipe(p, w - 0.2, 2.6)
    })
  })
}

const white = 'matte:#f1efe8',
  black = 'matte:#1f2021'
function deStijl(k: Kit, site: Feature) {
  // X runs from the lane end to the garden. The garden front faces +X.
  plot(k, site, 6, (p) => {
    const style = { plinth: black },
      tall = { frame: '#1d1e1f', depth: 0.14 }
    const main: Rect = { x: [3.5, 18.7], z: [-12.8, -4.9] },
      west: Rect = { x: [10.2, 21.6], z: [-5.3, 0] },
      north: Rect = { x: [0, 3.5], z: [-6.1, 0] }
    flat(
      p,
      main,
      3.8,
      white,
      {
        front: [pane(4, 0.9, 1.4, 1.5, tall)],
        right: [
          pane(0.5, 0.55, 1.55, 2.45, { ...tall, lights: 2, transom: 0.83 }),
          pane(2.15, 0.95, 4.75, 2.05, { ...tall, lights: 1, transom: 0.2 }),
        ],
        back: [
          pane(2.3, 1.05, 1.2, 1.45, { ...tall, lights: 1 }),
          pane(7.1, 1.05, 1.2, 1.45, { ...tall, lights: 1 }),
          pane(11.1, 0.5, 0.95, 2.05, { ...tall, lights: 1, transom: 0.8 }),
        ],
        left: [pane(2.6, 1.05, 1.6, 1.3, { ...tall, lights: 2 })],
      },
      style
    )
    flat(
      p,
      west,
      3.4,
      white,
      {
        right: [pane(3.6, 0.55, 0.42, 2, { ...tall, lights: 1 })],
        back: [pane(1.15, 1.05, 1.05, 1.4, { ...tall, lights: 1 })],
        front: [
          pane(2.4, 1.3, 1.6, 0.9, { ...tall, lights: 2 }),
          pane(7, 1.3, 1.6, 0.9, { ...tall, lights: 2 }),
        ],
        left: [],
      },
      style
    )
    flat(
      p,
      north,
      3,
      white,
      {
        left: [pane(1.6, 1.4, 1.2, 0.7, { ...tall, lights: 2 })],
        front: [],
        right: [],
        back: [
          {
            x: 0.5,
            w: 2.4,
            head: 2.15,
            depth: 0.14,
            back: (k, w, h) => {
              k.box(w / 2, h / 2, 0.01, w, h, 0.03, black)
              for (let y = 0.35; y < h; y += 0.36) k.box(w / 2, y, 0.03, w, 0.03, 0.02, 'matte:#343638')
            },
          },
        ],
      },
      style
    )
    // The survey shows open ground here. A wall keeps the mapped edge.
    k.box(6.85, (2 + p.base) / 2, -0.11, 6.8, 2 - p.base, 0.22, white)
    k.box(6.85, 2.03, -0.11, 6.8, 0.07, 0.28, 'metal:#a7a8a4')
    onSide(p, main, 'right', () => {
      // One dark frame joins the doors and the long window under a high bar.
      k.box(2.1, 1.8, 0.01, 0.12, 2.5, 0.06, black)
      k.box(5.95, 1.98, -0.07, 0.07, 2, 0.07, black)
      k.box(4.5, 2.68, -0.07, 4.7, 0.06, 0.07, black)
      const terrace = k.ground(1.3, 0.8) - p.level
      for (const [i, depth] of [1.45, 1.05, 0.65].entries()) {
        const top = terrace + ((0.52 - terrace) * (i + 1)) / 3
        k.box(1.27, (top + p.base) / 2, depth / 2, 1.75, top - p.base, depth, 'matte:#aaa79d')
      }
      bench(k, 4.3, k.ground(4.3, 0.4) - p.level)
      k.cyl(0.9, 4.25, -1.6, 0.07, 0.07, 1.1, 'metal:#26282a', 8)
      k.cyl(0.9, 4.82, -1.6, 0.13, 0.13, 0.07, 'metal:#26282a', 8)
    })
    onSide(p, main, 'back', () => {
      k.box(11.55, 2.72, 0.42, 1.9, 0.1, 0.86, 'metal:#d9d8d2')
      const step = k.ground(11.55, 0.5) - p.level
      k.box(11.55, (0.47 + p.base) / 2, 0.24, 1.5, 0.47 - p.base, 0.48, 'matte:#aaa79d')
      k.box(11.55, (step + 0.24 + p.base) / 2, 0.62, 1.5, step + 0.24 - p.base, 0.36, 'matte:#aaa79d')
    })
  })
}

/** Slatted garden bench with its back to the wall. */
function bench(k: Kit, x: number, y: number) {
  for (const s of [-0.86, 0, 0.86]) {
    k.box(x + s, y + 0.22, 0.3, 0.06, 0.44, 0.46, black)
    k.box(x + s, y + 0.62, 0.12, 0.06, 0.5, 0.06, black)
  }
  for (const z of [0.2, 0.33, 0.46]) k.box(x, y + 0.45, z, 1.86, 0.035, 0.1, black)
  for (const v of [0.6, 0.72, 0.84]) k.box(x, y + v, 0.16, 1.86, 0.08, 0.025, black)
}

const slate = 'slate:#7d858d',
  buffWall = 'stock:#e8d3a6',
  putty = '#e7e4da',
  graphite = '#3a3d3f'
function fieldHouse(k: Kit, site: Feature) {
  plot(k, site, 0, (p) => {
    const cased = { frame: putty },
      dark = { frame: graphite, depth: 0.12 },
      cap = { edge: 'metal:#5b5f62', roof: 'matte:#85868a' }
    const main: Rect = { x: [0, 9.7], z: [-9.7, 0] },
      size = 9.7,
      eaves = 5,
      peak = 8.4
    const upper = [
      pane(1.4, 3.55, 1.5, 1.15, { ...cased, lights: 2 }),
      pane(6.8, 3.55, 1.5, 1.15, { ...cased, lights: 2 }),
    ]
    const entry: Opening = {
      x: 1.2,
      w: 1.1,
      head: 2.15,
      depth: 0.3,
      back: (k, w, h) => {
        k.box(w / 2, h / 2, 0.01, w, h, 0.05, 'matte:#3f5247')
        k.box(w / 2, h * 0.7, 0.04, 0.5, 0.5, 0.02, 'glass:#5b666c')
        k.box(w / 2, 0.02, 0.2, w, 0.1, 0.5, 'stone:#a89c8b')
      },
    }
    for (const side of ['front', 'right', 'back', 'left'] as const)
      onSide(p, main, side, (w) => {
        const ground =
          side === 'back'
            ? [
                entry,
                pane(4, 1, 1.6, 1.2, { ...cased, lights: 2 }),
                pane(7, 1, 1.5, 1.2, { ...cased, lights: 2 }),
              ]
            : []
        elevation(p, wallOf(w, p.base, eaves), buffWall, [...upper, ...ground])
        for (const { x, w: width } of upper)
          k.box(x + width / 2, 3.5, 0.03, width + 0.1, 0.08, 0.12, 'stone:#cfc6b3')
        if (side === 'back') k.box(1.75, 2.38, 0.42, 1.9, 0.12, 0.86, 'metal:#5b5f62')
        // One hipped slope with its soffit, fascia and gutter.
        const o = 0.35,
          low = eaves - ((peak - eaves) / (size / 2)) * o
        sheet(
          k,
          [
            [-o, low, o],
            [w + o, low, o],
            [w / 2, peak, -w / 2],
          ],
          slate
        )
        sheet(
          k,
          [
            [-o, low - 0.02, o],
            [0, low - 0.02, -0.02],
            [w, low - 0.02, -0.02],
            [w + o, low - 0.02, o],
          ],
          'matte:#e7e4da'
        )
        k.box(w / 2, low - 0.05, o + 0.01, w + o * 2 + 0.04, 0.16, 0.03, 'matte:#e7e4da')
        k.box(w / 2, low - 0.01, o + 0.07, w + o * 2 + 0.16, 0.08, 0.1, 'metal:#3b3b3a')
        k.rod(-o, low + 0.02, o, w / 2, peak + 0.02, -w / 2, 0.06, slate, 6)
      })
    // Slate-hung stack through the point of the roof.
    k.box(4.85, 8.5, -4.85, 1.05, 1.7, 1.05, slate)
    stack(k, 4.85, -4.85, 9.3, 9.62, buffWall)

    // Flat garden rooms of about 2018 wrap the south corner.
    flat(
      p,
      { x: [-2.5, 0], z: [-9.7, 1.6] },
      3.2,
      buffWall,
      {
        left: [
          pane(1.2, 0.05, 6, 2.35, { ...dark, lights: 6 }),
          pane(8.6, 1, 1.6, 1.4, { ...dark, lights: 2 }),
        ],
        back: [pane(0.8, 1, 0.9, 1.4, { ...dark, lights: 1 })],
        front: [],
      },
      cap
    )
    flat(
      p,
      { x: [0, 9.3], z: [-0.1, 1.6] },
      3.2,
      buffWall,
      { front: [pane(1.4, 0.05, 5, 2.35, { ...dark, lights: 5 })], right: [] },
      cap
    )

    // North-east range with an upper floor in slate and a dormer each way.
    const range: Rect = { x: [9.7, 20], z: [-6.5, 0] },
      foot = 3.1,
      ridge = 5.9,
      deep = 3.25
    onSide(p, range, 'front', (w) =>
      elevation(p, wallOf(w, p.base, foot), buffWall, [
        pane(1.6, 1, 1.6, 1.25, { ...dark, lights: 2 }),
        pane(5.2, 0.05, 2.7, 2.2, { ...dark, lights: 3 }),
      ])
    )
    onSide(p, range, 'back', (w) =>
      elevation(p, wallOf(w, p.base, foot), buffWall, [
        pane(2.2, 1, 1.6, 1.25, { ...dark, lights: 2 }),
        pane(6.6, 1, 1.6, 1.25, { ...dark, lights: 2 }),
      ])
    )
    for (const side of ['front', 'back'] as const)
      onSide(p, range, side, (w) => {
        const low = foot - 0.17,
          slope: P3[] = [
            [0, low, 0.2],
            [w, low, 0.2],
            [w, ridge, -deep],
            [0, ridge, -deep],
          ]
        sheet(k, slope, slate)
        k.box(w / 2, low - 0.03, 0.2, w, 0.14, 0.05, 'metal:#3b3b3a')
        k.box(w / 2, low - 0.09, 0.09, w, 0.03, 0.22, 'matte:#4b4e50')
        k.at(w / 2, 0, -0.5, 0, () => {
          k.box(0, 4.5, -1.3, 4.9, 2.2, 2.6, 'matte:#74787a')
          k.box(0, 5.63, -1.25, 5.1, 0.09, 2.8, 'metal:#5b5f62')
          for (const x of [-1.2, 1.2]) glazed(k, x, 4, 1.7, 1.25, { frame: graphite, lights: 2, sill: '' })
        })
      })
    onSide(p, range, 'right', (w) => {
      sheet(
        k,
        [
          [0, foot - 0.3, 0],
          [w, foot - 0.3, 0],
          [w, foot, 0],
          [w / 2, ridge, 0],
          [0, foot, 0],
        ],
        buffWall
      )
      for (const s of [-1, 1])
        k.box(
          w / 2 + (s * w) / 4,
          (foot + ridge) / 2 + 0.03,
          0.03,
          4.36,
          0.12,
          0.08,
          'metal:#5b5f62',
          0,
          0,
          -s * 0.711
        )
    })
    k.rod(9.75, ridge + 0.02, -deep, 20.05, ridge + 0.02, -deep, 0.07, slate, 6)

    // Garage range, with its door to the lane.
    flat(
      p,
      { x: [20, 24.6], z: [-13.5, -0.7] },
      3,
      buffWall,
      {
        back: [vehicle(0.35, 3.9, 'matte:#4c5052')],
        left: [pane(4.2, 0.05, 0.95, 2.1, { ...dark, lights: 1 })],
        right: [pane(2.4, 1.2, 1.5, 0.95, { ...dark, lights: 2 })],
        front: [],
      },
      cap
    )
  })
}

export const vergeHomes = {
  w176206694: no26,
  w176206697: no24,
  w176206699: garages,
  w176206700: no22,
  w176206708: fieldHouse,
  w334571171: deStijl,
}
