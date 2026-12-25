import type { Feature, Vec2 } from '../../../geo'
import { foundationLevel } from '../../foundations'
import { rigid, terrain, type Kit } from '../../kit'
import { foliage, leafyShrub } from '../../plants'
import { bench } from '../girtonGarden'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { gardenWall, lampColumn, pave, shrub, type P3 } from '../placeParts'
import { alongFront, fan, light, panel, roof, wall } from '../wollastonLodge'
import plan, { cars, centenary, domes, lamp, lantern, lodge, road, seat } from './plans/chancellorsCourt'

// Chancellors Court at Hughes Hall, 1992, by Shillam and Smith, with the walls, trees and
// parking of Wollaston Road and the ground round Wollaston Lodge.
// Block A, path, bench, lantern and clipped shrubs: Cambridge 2000, 13 February 2004.
// https://www.cambridge2000.com/cambridge2000/html/2004/P21313849.html
// Block D, roofs, forecourt of the lodge and parking: undated aerial photograph and plan by
// Feilden Fowles. https://www.feildenfowles.co.uk/projects/hughes-hall/
// Road and shrubs in front of the lodge, 13 January 2008:
// https://commons.wikimedia.org/wiki/File:Wollaston_Lodge_%26_Margaret_Wileman_Building,_Hughes_Hall.JPG
// Roof heights, trees and the line of the south wall: Environment Agency 1 m lidar.
// Estimated: the outer sides of the blocks, the workshop, each shrub and the garden walls
// west of the lodge. The mapped steps rise under 10 cm, so they lie flush here.
const buff = 'paintedStock:#c1a582',
  salmon = 'paintedStock:#a97c6c',
  slate = 'slate:#8e959c',
  old = 'stock:#cfc3a8',
  white = '#f0ede3',
  black = '#26292a',
  steel = 'metal:#7c858b',
  paving = 'setts:#dcc398',
  course = 'setts:#a8906c',
  tarmac = 'asphalt:#c6c1b7',
  gravel = 'aggregate:#c9b894',
  bark = 'matte:#6a5542',
  soil = 'aggregate:#6d5b48',
  stone = 'flags:#d3cbb9'
const foot = -0.5,
  golden = '#a3a83c'

/** White window of four square panes under a tiled head. */
const four = (k: Kit, x: number, y: number, w = 1.35, h = w) => {
  light(k, x, y, w, h, { frame: white })
  panel(k, x - w / 2 - 0.06, x + w / 2 + 0.06, y + h, y + h + 0.17, 0.012, salmon)
  panel(k, x - w / 2 - 0.06, x + w / 2 + 0.06, y - 0.11, y, 0.012, salmon)
}
/** Door with a glazed upper half and a flat hood, at the level of the ground outside. */
function door(k: Kit, x: number, level: number, paint = '#3f5560') {
  const y = k.scope === 'building' ? 0 : k.ground(x, 0.4) - level
  k.box(x, y + 1.07, 0.03, 1.08, 2.18, 0.06, white)
  k.box(x, y + 1.03, 0.05, 0.92, 2.06, 0.05, paint)
  panel(k, x - 0.3, x + 0.3, y + 1.15, y + 1.9, 0.08, 'glass:#5b666c')
  k.box(x, y + 2.45, 0.3, 1.5, 0.09, 0.62, 'metal:#5f676d')
}

type Range = {
  /** Left and right along the front, then front and back behind it. */
  x: Vec2
  v: Vec2
  eaves: number
  ridge: number
  front?: (k: Kit, w: number) => void
  back?: (k: Kit, w: number) => void
  left?: (k: Kit, w: number) => void
  right?: (k: Kit, w: number) => void
}
/** Gabled range with its ridge running back from the front. */
function gabled(
  k: Kit,
  { x: [a, b], v: [near, far], eaves, ridge, front, back, left, right }: Range,
  crest = true
) {
  const c = (a + b) / 2,
    half = (b - a) / 2,
    slope = (ridge - eaves) / half,
    over = 0.22,
    verge = 0.1,
    pitch = Math.atan(slope),
    run = Math.hypot(half + over, slope * (half + over))
  const gable = (w: number, paint?: (k: Kit, w: number) => void) => {
    fan(
      k,
      [
        [0, foot],
        [w, foot],
        [w, eaves],
        [w / 2, ridge],
        [0, eaves],
      ],
      0,
      buff
    )
    panel(k, 0, w, 0.5, 0.58, 0.012, salmon)
    // Dark edge of the slates over a square block at the top
    for (const s of [-1, 1])
      k.box(
        w / 2 + (s * (half + over)) / 2,
        ridge - (slope * (half + over)) / 2 + 0.05,
        0.05,
        run,
        0.1,
        0.12,
        'slate:#4b5250',
        0,
        0,
        -s * pitch
      )
    if (crest) {
      k.box(w / 2, ridge - 0.02, 0.01, 0.66, 0.86, 0.3, buff)
      k.box(w / 2, ridge + 0.45, 0.01, 0.76, 0.08, 0.4, salmon)
      k.box(w / 2, ridge - 0.02, 0.17, 0.42, 0.42, 0.03, '#ece6d8')
      k.box(w / 2, ridge - 0.02, 0.188, 0.2, 0.26, 0.02, '#cfc6b4')
    }
    paint?.(k, w)
  }
  wall(k, [a, near], [b, near], (w) => gable(w, front))
  wall(k, [b, far], [a, far], (w) => gable(w, back))
  const side = (w: number, paint?: (k: Kit, w: number) => void) => {
    panel(k, 0, w, foot, eaves, 0, buff)
    k.box(w / 2, eaves - 0.12, over + 0.02, w, 0.11, 0.12, black)
    k.box(w - 0.2, eaves / 2 - 0.1, 0.05, 0.08, eaves - 0.1, 0.08, black)
    paint?.(k, w)
  }
  wall(k, [a, far], [a, near], (w) => side(w, left))
  wall(k, [b, near], [b, far], (w) => side(w, right))
  for (const s of [-1, 1]) {
    const e = c + s * (half + over),
      y = eaves - slope * over + 0.03
    roof(
      k,
      [
        [e, y, near - verge],
        [e, y, far + verge],
        [c, ridge + 0.03, far + verge],
        [c, ridge + 0.03, near - verge],
      ],
      slate
    )
  }
  k.rod(c, ridge + 0.04, -near + verge, c, ridge + 0.04, -far - verge, 0.08, slate, 6)
}

/** Steel balcony with thin bars. Its open side meets the wall at z = 0. */
function balcony(k: Kit, x: number, y: number, w: number, d: number) {
  k.box(x, y - 0.06, d / 2, w, 0.12, d, steel)
  for (const h of [0.08, 1]) {
    k.box(x, y + h, d - 0.02, w, 0.04, 0.04, steel)
    for (const s of [-1, 1]) k.box(x + s * (w / 2 - 0.02), y + h, d / 2, 0.04, 0.04, d, steel)
  }
  const n = Math.round(w / 0.15)
  for (let i = 0; i <= n; i++)
    k.box(x + (i / n - 0.5) * (w - 0.04), y + 0.52, d - 0.02, 0.018, 0.94, 0.018, steel)
  for (const s of [-1, 1])
    for (let i = 1; i < 4; i++) k.box(x + s * (w / 2 - 0.02), y + 0.52, (d * i) / 4, 0.018, 0.94, 0.018, steel)
}
function french(k: Kit, x: number, y: number, w = 1.1, h = 2.2) {
  light(k, x, y, w, h, { frame: white, rows: 3 })
  panel(k, x - w / 2 - 0.06, x + w / 2 + 0.06, y + h, y + h + 0.17, 0.012, salmon)
}

const rows = [0.8, 3.45, 6.1]

/** North half of Block A, with a dormer over the passage. */
function blockA(k: Kit) {
  alongFront(k, [1040.1, 318.6], [1042.9, 314], () => {
    gabled(k, {
      x: [0, 5.39],
      v: [0, 5],
      eaves: 7.45,
      ridge: 9.75,
      front: (k) => {
        four(k, 3.2, rows[0])
        four(k, 3.2, rows[1])
        french(k, 3.05, 5.75)
        balcony(k, 3.05, 5.7, 1.8, 0.75)
        // Bare climber on the wall: four winding stems with twigs
        for (let i = 0; i < 4; i++) {
          let [x, y] = [1.6 + i * 0.07, 0]
          for (let j = 1; j < 7; j++) {
            const X = 1.55 + Math.sin(i * 2.1 + j * 1.3) * (0.08 + j * 0.06),
              Y = j * 0.88 - i * 0.05
            k.rod(x, y, 0.05, X, Y, 0.05, 0.028 - j * 0.003, bark, 4)
            if (j > 2) k.rod(X, Y, 0.04, X + Math.cos(i * 3 + j * 2.2) * 0.42, Y + 0.34, 0.03, 0.008, bark, 3)
            ;[x, y] = [X, Y]
          }
        }
      },
      left: (k, w) => {
        for (const y of [0.9, 3.6]) light(k, w - 0.7, y, 0.42, 1.5, { frame: white, cols: 1 })
        french(k, w - 1.2, 5.65, 0.9, 1.65)
        four(k, 1.3, rows[1], 1)
      },
      right: (k, w) => {
        for (const y of rows) four(k, w / 2, y, 1)
      },
      back: (k, w) => four(k, w / 2, 6.1, 1),
    })
    // Flat dormer on the south slope
    k.box(1.04, 8.6, -2.9, 1.7, 1, 1.9, 'slate:#5a6064')
    k.box(0.94, 9.14, -2.9, 2, 0.1, 2.2, 'metal:#474e53')
    wall(k, [0.19, 3.85], [0.19, 1.95], (w) => light(k, w / 2, 8.2, 1.6, 0.8, { frame: white, rows: 1 }))
    lower(k, [5, 7], 3.9, 4.9)
  })
}
/** Lean-to behind a gabled range. */
function lower(k: Kit, [near, far]: Vec2, h: number, top: number) {
  const w = 5.39
  for (const [x, from, to] of [
    [w, near, far],
    [0, far, near],
  ])
    wall(k, [x, from], [x, to], (d) =>
      fan(
        k,
        [
          [0, foot],
          [d, foot],
          [d, to > from ? h : top],
          [0, to > from ? top : h],
        ],
        0,
        buff
      )
    )
  wall(k, [w, far], [0, far], (w) => {
    panel(k, 0, w, foot, h, 0, buff)
    for (const x of [1.5, 3.9]) four(k, x, 0.8)
    k.box(w / 2, h - 0.04, 0.16, w, 0.11, 0.12, black)
  })
  const slope = (top - h) / (far - near)
  roof(
    k,
    [
      [-0.12, h - slope * 0.15 + 0.03, far + 0.15],
      [w + 0.12, h - slope * 0.15 + 0.03, far + 0.15],
      [w + 0.12, top + 0.03, near],
      [-0.12, top + 0.03, near],
    ],
    slate
  )
}

/** South half of Block A, with the steel deck that joins both halves above the path. */
function blockASouth(k: Kit) {
  alongFront(k, [1035.8, 325.2], [1038.6, 320.6], () => {
    gabled(k, {
      x: [0, 5.39],
      v: [0, 6],
      eaves: 7.2,
      ridge: 9.6,
      front: (k) => {
        for (const y of rows) for (const x of [1.6, 3.8]) four(k, x, y, 1.3)
      },
      right: (k) => {
        french(k, 1.2, 5.65, 0.9, 1.4)
        for (const y of [0.9, 3.5]) light(k, 2.6, y, 0.42, 1.5, { frame: white, cols: 1 })
      },
      left: (k, w) => {
        for (const y of rows.slice(0, 2)) for (const x of [1.5, w - 1.5]) four(k, x, y, 1)
      },
    })
    gabled(
      k,
      {
        x: [0, 5.39],
        v: [6, 9.5],
        eaves: 4.7,
        ridge: 7,
        left: (k, w) => {
          for (const y of rows.slice(0, 2)) four(k, w / 2, y, 1)
        },
        back: (k, w) => {
          for (const y of [0.8, 3.3]) for (const s of [-1.15, 1.15]) four(k, w / 2 + s, y, 1.1)
        },
      },
      false
    )
    // Deck across the passage, with a rail on its court side and another behind
    const [x, X] = [5.39, 7.83]
    k.box((x + X) / 2, 5.58, -1.2, X - x, 0.14, 1.3, steel)
    for (const v of [0.58, 1.82]) {
      for (const h of [0.1, 1]) k.box((x + X) / 2, 5.65 + h, -v, X - x, 0.04, 0.04, steel)
      for (let i = 0; i <= 14; i++) k.box(x + ((X - x) * i) / 14, 6.18, -v, 0.018, 0.94, 0.018, steel)
    }
  })
}

/** Two parallel gables with a valley gutter between them. */
function blockD(k: Kit) {
  alongFront(k, [1057.5, 323], [1050.7, 334.1], () => {
    const pair = (k: Kit, w: number) => {
      for (const y of rows) for (const s of [-1.15, 1.15]) four(k, w / 2 + s, y)
    }
    const outer = (k: Kit, w: number) => {
      for (const y of rows) for (const x of [1.9, w - 1.9]) four(k, x, y, 1)
    }
    const shape = { v: [0, 7.75] as Vec2, eaves: 7.35, ridge: 9.75, front: pair, back: pair }
    gabled(k, { ...shape, x: [0, 6.5], left: outer })
    gabled(k, { ...shape, x: [6.52, 13.02], right: outer })
    k.box(6.51, 7.2, -3.87, 0.5, 0.2, 7.75, 'metal:#7d868b')
    k.box(6.51, 3.6, 0.06, 0.1, 7.1, 0.1, black)
    // A long narrow light crosses the inner slope of each roof.
    for (const x of [1.65, 8.15]) k.box(x, 8.58, -4.4, 3.5, 0.08, 0.24, black, 0, 0, Math.atan2(2.4, 3.25))
  })
}

// Blocks B and C stand in one line under one roof, at one level.
const row = { level: 8.23, front: 5.5, ridge: 6.8, back: 4.6, crown: 2.3, deep: 4.98 }
/** Part of the row between two stations on its court front, with its rear projections. */
function terrace(k: Kit, site: Feature, [a, b]: Vec2, doors: number[], bays: number[], wings: Vec2[]) {
  const { level, front, ridge, back, crown, deep } = row,
    lift = k.scope === 'building' ? 0 : level - foundationLevel(site)
  alongFront(k, [1038.4, 302.8], [1068.2, 321.2], () =>
    k.at(0, lift, 0, 0, () => {
      wall(k, [a, 0], [b, 0], (w) => {
        panel(k, 0, w, foot, front, 0, buff)
        panel(k, 0, w, 0.5, 0.58, 0.012, salmon)
        k.box(w / 2, front - 0.1, 0.24, w, 0.11, 0.12, black)
        for (const x of bays) {
          four(k, x - a, 3.35)
          if (!doors.includes(x)) four(k, x - a, 0.85)
        }
        for (const x of doors) door(k, x - a, level)
        for (const x of [0.25, w - 0.25]) k.box(x, front / 2, 0.05, 0.08, front, 0.08, black)
      })
      roof(
        k,
        [
          [a, front - 0.1, -0.22],
          [b, front - 0.1, -0.22],
          [b, ridge, crown],
          [a, ridge, crown],
        ],
        slate
      )
      roof(
        k,
        [
          [a, back - 0.16, deep + 0.2],
          [b, back - 0.16, deep + 0.2],
          [b, ridge, crown],
          [a, ridge, crown],
        ],
        slate
      )
      k.rod(a, ridge + 0.02, -crown, b, ridge + 0.02, -crown, 0.08, slate, 6)
      wall(k, [b, deep], [a, deep], (w) => {
        panel(k, 0, w, foot, back, 0, buff)
        k.box(w / 2, back - 0.16, 0.22, w, 0.11, 0.12, black)
        for (let x = 1.5; x < w - 1; x += 2.6)
          if (!wings.some(([p, q]) => b - x > p - 0.8 && b - x < q + 0.8)) {
            four(k, x, 0.85, 1.2)
            four(k, x, 2.95, 1.2)
          }
      })
      // The party wall between the two blocks stays out of sight.
      for (const [x, from, to] of [
        [a, deep, 0],
        [b, 0, deep],
      ])
        if (x < 1 || x > 34)
          wall(k, [x, from], [x, to], (w) => {
            const t = (v: number) => (from > to ? w - v : v),
              line: Vec2[] = [
                [0, foot],
                [w, foot],
                [w, from > to ? front : back],
                [t(crown), ridge],
                [0, from > to ? back : front],
              ]
            fan(k, line, 0, buff)
            for (const y of [0.85, 3.35]) four(k, w / 2, y, 1)
          })
      for (const [p, q] of wings) {
        const far = 7.5,
          low = 3.4
        wall(k, [q, far], [p, far], (w) => {
          panel(k, 0, w, foot, low, 0, buff)
          k.box(w / 2, low - 0.05, 0.12, w, 0.11, 0.12, black)
          four(k, w / 2, 0.9, 1.2)
        })
        for (const [x, from, to] of [
          [p, far, deep],
          [q, deep, far],
        ])
          wall(k, [x, from], [x, to], (w) =>
            fan(
              k,
              [
                [0, foot],
                [w, foot],
                [w, from > to ? back - 0.1 : low],
                [0, from > to ? low : back - 0.1],
              ],
              0,
              buff
            )
          )
        roof(
          k,
          [
            [p - 0.1, low, far + 0.12],
            [q + 0.1, low, far + 0.12],
            [q + 0.1, back - 0.05, deep],
            [p - 0.1, back - 0.05, deep],
          ],
          slate
        )
      }
    })
  )
}

/** Low brick workshop with a felt roof. */
function workshop(k: Kit, site: Feature) {
  const brown = 'brick:#b5a190',
    h = 2.65,
    [w, d] = [12.04, 4.27]
  alongFront(k, [1069.5, 327.2], [1075.9, 317], () => {
    wall(k, [0, 0], [w, 0], (w) => {
      panel(k, 0, w, foot, h, 0, brown)
      for (const x of [4.6, 7.4, 10.2]) light(k, x, 1.25, 1.3, 0.85, { frame: '#d8d5cb', rows: 1 })
    })
    wall(k, [w, 0], [w, d], (w) => panel(k, 0, w, foot, h, 0, brown))
    wall(k, [w, d], [0, d], (w) => panel(k, 0, w, foot, h, 0, brown))
    wall(k, [0, d], [0, 0], (w) => {
      panel(k, 0, w, foot, h, 0, brown)
      const y = k.scope === 'building' ? 0 : k.ground(w / 2, 0.4) - foundationLevel(site)
      k.box(w / 2, y + 1.08, 0.02, 2.2, 2.2, 0.05, '#d8d5cb')
      for (const s of [-1, 1]) {
        k.box(w / 2 + s * 0.52, y + 1.05, 0.05, 1.01, 2.1, 0.05, '#4a5c55')
        k.box(w / 2 + s * 0.12, y + 1.05, 0.09, 0.03, 0.22, 0.03, 'metal:#9a9c98')
      }
    })
    k.box(w / 2, h + 0.02, -d / 2, w + 0.3, 0.14, d + 0.3, 'matte:#55575a')
  })
}

/** Black post with four lanterns on scrolled arms. */
function lanterns(k: Kit, [x, z]: Vec2) {
  terrain(k, () =>
    k.at(x, 0, z, 0.5, () => {
      k.cyl(0, 0.35, 0, 0.1, 0.15, 0.8, black, 8)
      k.cyl(0, 1.7, 0, 0.045, 0.06, 2, black, 8)
      k.cyl(0, 2.95, 0, 0.03, 0.05, 0.5, black, 8)
      for (let i = 0; i < 4; i++)
        k.at(0, 0, 0, (i * Math.PI) / 2, () => {
          k.rod(0, 2.6, 0, 0.38, 2.68, 0, 0.018, black, 5)
          k.cyl(0.4, 2.88, 0, 0.13, 0.085, 0.34, '#dcdccb', 6)
          k.cyl(0.4, 3.11, 0, 0.02, 0.17, 0.14, black, 6)
          k.cyl(0.4, 2.69, 0, 0.09, 0.05, 0.06, black, 6)
        })
    })
  )
}

/** Its two lines lie 0.9 m apart, so one slab covers both. */
const pairedFlight = 'w136176028'
const quad = (at: typeof lodge, s: number, S: number, t: number, T: number): Vec2[] => [
  at(s, t),
  at(S, t),
  at(S, T),
  at(s, T),
]

const place: Place = {
  *paint(k) {
    // Tarmac runs under the mapped road and widens it to the walls on both sides.
    pave(k, [road(-6.4, -6.45), road(18, -6.45), road(18, 1.9), road(-6.4, 1.3)], -0.024, tarmac)
    yield
    pave(k, quad(road, 18, 42, -6.5, 1.9), -0.024, tarmac)
    yield
    pave(k, [road(42, -6.7), road(60, -7.85), road(60, -1.6), road(42, -1.6)], -0.024, tarmac)
    pave(k, [road(60, -7.85), road(83, -8.7), road(83, -1.6), road(60, -1.6)], -0.024, tarmac)
    yield
    pave(
      k,
      [[973, 325.95], [989.8, 333.5], [1009.4, 342.75], road(0, 1.5), [989.6, 335.6], [973, 328.2]],
      -0.024,
      tarmac
    )
    // Footway between the road and the low wall in front of the lodge
    pave(
      k,
      [lodge(-9, -9.4), lodge(30.4, -7.7), lodge(30.4, -6.2), lodge(-2.4, -7.7), lodge(-9, -8.1)],
      -0.03,
      tarmac
    )
    yield
    // Gravel from that wall to the lodge
    pave(k, [lodge(-5.4, -7.8), lodge(30.4, -6.3), lodge(30.4, -0.6), lodge(-5.4, -0.6)], -0.036, gravel)
    yield
    pave(k, quad(lodge, -5.4, 0.3, -0.6, 3.4), -0.036, gravel)
    pave(k, quad(lodge, 21, 24.2, -0.6, 3.4), -0.036, gravel)
    pave(k, quad(lodge, 0.3, 21, -0.6, 0.1), -0.036, gravel)
    pave(k, quad(lodge, 17.3, 21, -6.6, -5), -0.028, soil)
    yield
    pave(k, quad(lodge, 34.6, 36.4, 20, 24.8), -0.012, stone)
    for (const v of [21.2, 22.4, 23.6])
      pave(k, quad(lodge, 34.6, 36.4, v - 0.025, v + 0.025), -0.004, 'flags:#8f8878')
    yield
    // White lines of the parking bays
    terrain(k, () => {
      for (let s = 18; s < 32; s += 2.72) {
        const [x, z] = road(s, -4.2)
        k.box(x, -0.014, z, 0.08, 0.008, 4.4, 'marking:#dedcd2', 0, Math.atan2(-19.6, 35.6))
      }
    })
    yield
    for (const [name, line, depth, height] of plan.walls) {
      if (name.startsWith('front')) gardenWall(k, line, height - 0.06, 'stock:#b8aa90', 'stone:#c9bfa9', depth)
      else
        gardenWall(
          k,
          line,
          height - 0.06,
          old,
          name.startsWith('south') ? 'slate:#c99a80' : 'brick:#c4b49c',
          depth
        )
      yield
    }
    // Piers at the pavilion entrance and at both gaps in the low wall
    terrain(k, () => {
      const yaw = Math.atan2(-19.6, 35.6)
      for (const s of [8.2, 9.8]) {
        const [x, z] = road(s, -6.6)
        k.at(x, 0, z, yaw, () => {
          k.box(0, 0.95, 0, 0.45, 2.3, 0.45, old)
          k.box(0, 2.13, 0, 0.55, 0.1, 0.55, 'stone:#c9bfa9')
        })
      }
      for (const [s, t] of [
        [-2.4, -7.85],
        [21, -6.75],
        [24.2, -6.6],
      ]) {
        const [x, z] = lodge(s, t)
        k.at(x, 0, z, yaw, () => {
          k.box(0, 0.32, 0, 0.42, 1, 0.42, 'stock:#b8aa90')
          k.box(0, 0.86, 0, 0.5, 0.09, 0.5, 'stone:#c9bfa9')
        })
      }
      const [x, z] = lodge(26, -7)
      k.at(x, 0, z, Math.atan2(-11, 17.9), () => {
        for (const s of [-0.5, 0.5]) k.box(s, 0.65, 0, 0.06, 1.4, 0.06, black)
        k.box(0, 1.1, 0.04, 1.2, 0.8, 0.05, '#1f3352')
        k.sign(0, 1.16, 0.068, 1.06, 0.26, 'HUGHES HALL', '#1f3352', '#f1efe6', 0, {
          height: 0.62,
          weight: 600,
          border: false,
        })
      })
    })
    lampColumn(k, ...lamp, Math.atan2(-11, 17.9), 5, black)
    lanterns(k, lantern)
    terrain(k, () => k.at(...([seat.at[0], 0, seat.at[1]] as P3), seat.yaw, () => bench(k, 'matte:#7a4c31')))
    yield
    for (const [[x, z], size] of domes) {
      shrub(k, x, z, size, z > 330 ? '#5f7f3c' : golden)
      yield
    }
    // Bed beside the entrance to the forecourt
    for (const [s, t, size, tint] of [
      [18, -5.9, 0.6, '#7d8f4a'],
      [18.8, -5.7, 0.7, '#a5586a'],
      [19.6, -5.9, 0.6, '#5f7f3c'],
      [20.4, -5.6, 0.65, '#a5586a'],
    ] as const) {
      shrub(k, ...lodge(s, t), size, tint)
      yield
    }
    // Planting under the garden front of the Centenary Building
    pave(k, quad(centenary, 0.2, 9.4, -0.95, 0.05), -0.03, soil)
    pave(k, quad(centenary, 10.9, 17.7, -0.95, 0.05), -0.03, soil)
    pave(k, quad(centenary, 9.4, 10.9, -1.1, 0.05), -0.03, stone)
    yield
    for (const [i, s] of [0.55, 3, 5.5].entries()) {
      const [x, z] = centenary(s, -0.5)
      rigid(k, k.ground(x, z), () =>
        leafyShrub(k, [x, -0.03, z], 0.95, 2.8 + (i % 2) * 0.3, foliage('#46603a'), { seed: s, size: 0.4 })
      )
      yield
    }
    for (const [i, s] of [1.7, 4.2, 6.7, 8.2, 11.6, 12.7, 13.9, 15.1, 16.4].entries()) {
      shrub(
        k,
        ...centenary(s, -0.5),
        0.55 + ((i * 7) % 4) * 0.08,
        ['#8f9c70', '#5f7f3c', '#93793c', '#46602f'][i % 4]
      )
      yield
    }
    for (const [s, t, paint] of cars) {
      const [x, z] = road(s, t)
      parkedCar(k, {
        way: 'w4235423',
        segment: 2,
        centre: [x, z],
        yaw: Math.atan2(-19.6, 35.6) + (paint % 2 ? 0 : Math.PI),
        paint,
        scale: 1,
        height: 1,
      })
      yield
    }
  },
  ribbon(k, f, index, { d, point, half }) {
    // The pavilion draws its own stair, and paint() the paired flight by the drive.
    if (f.id === 'w108047597' || f.id === pairedFlight) return
    const strip = (t: number, T: number, l: number, r: number, y: number, finish: string) => {
      const [a, b, c, e] = [point(t, l, y), point(T, l, y), point(T, r, y), point(t, r, y)]
      k.tri(a, c, b, finish)
      k.tri(a, e, c, finish)
    }
    if (f.id === 'w135921505') {
      strip(0, 1, -half, half, -0.01, steel)
      return
    }
    if (f.tags.highway === 'steps') {
      strip(0, 1, -half, half, -0.012, stone)
      const n = Math.max(2, Math.round(d / 1.2))
      for (let i = 1; i < n; i++)
        strip(i / n - 0.025 / d, i / n + 0.025 / d, -half, half, -0.004, 'flags:#8f8878')
      return
    }
    // Low enough to pass under the drive that crosses these paths
    strip(0, 1, -half, half, -0.034, paving)
    // A darker course along both edges stops at the ends of the way.
    const from = index ? 0 : Math.min(0.45, 1 / d),
      to = index === f.points.length - 2 ? 1 - Math.min(0.45, 1 / d) : 1
    for (const s of [-1, 1])
      strip(from, to, s * half - (s > 0 ? 0.12 : 0), s * half + (s > 0 ? 0 : 0.12), -0.028, course)
  },
  homes: {
    w135037409: blockA,
    w135921522: blockASouth,
    w135037411: blockD,
    w135037412: (k, site) =>
      terrace(
        k,
        site,
        [0, 16.92],
        [9.2, 12.35],
        [1.6, 4, 6.4, 9.2, 12.35, 15.2],
        [
          [0, 4.8],
          [12.8, 16.92],
        ]
      ),
    w136176023: (k, site) =>
      terrace(
        k,
        site,
        [16.92, 35.02],
        [24.6],
        [18.4, 20.4, 22.4, 24.6, 27.3, 30.2, 33.2],
        [
          [16.92, 21.4],
          [29.16, 35.02],
        ]
      ),
    w135921523: workshop,
  },
}
export default place
