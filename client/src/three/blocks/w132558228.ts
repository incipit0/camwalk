import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  apron,
  cover,
  cutWall,
  footing,
  front,
  hole,
  lining,
  louvre,
  pane,
  quad,
  screen,
  type Hole,
} from '../regional/sidgwickFronts'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'
import { richardGrounds } from '../regional/sidgwickPrecinct'

// Alison Richard Building, 7 West Road, by Nicholas Hare Architects, 2010–12.
// Two offset four-storey wings in pale brick meet at a glazed entrance corner.
// Ground-floor openings are measured from the architects' plan. The storeys
// follow the 14.5 m parapet of the 2022 surface and dated photographs. No view
// of the east sides was found, so their upper windows are estimates.
// https://www.nicholashare.co.uk/projects/view/alison-richard-building-cambridge
// https://www.cambridge2000.com/cambridge2000/html/2011/PC2355011e.html
// https://commons.wikimedia.org/wiki/File:Alison_Richard_Building%2C_Cambridge_university.jpg
// https://commons.wikimedia.org/wiki/File:Entrance_to_the_Alison_Richard_Building%2C_University_of_Cambridge%2C_June_2018.jpg
const brick = 'paintedStock:#deccac',
  frame = 'matte:#58585f',
  seam = 'matte:#38383d',
  matt = 'matte:#4d4d53',
  slat = 'matte:#5f5e63',
  black = 'matte:#232327'
const glass = 'glass:#6a8a90',
  tinted = 'glass:#3b4c52',
  band = 'glass:#35505f',
  steel = 'metal:#c2c4c3',
  ochre = 'matte:#c8902c'

const storey = 3.3,
  tall = 2.55,
  bay = 2.2
const sill = (i: number) => 0.6 + storey * i
const head = (i: number) => sill(i) + tall
const deck = 13.9,
  parapet = 14.36,
  coping = 14.55
const depth = 0.31

type Cut = Hole & { paint?: (k: Kit) => void }
const cut = (x: number, y: number, w: number, h: number, paint?: (k: Kit) => void): Cut => ({
  ...hole(x, y, w, h),
  paint,
})

function wall(k: Kit, w: number, low: number, cuts: Cut[]) {
  cutWall(k, w, low, parapet, cuts, brick)
  for (const o of cuts) if (o.paint) k.at(o.x, o.y, 0, 0, () => o.paint!(k))
  k.box(w / 2, (parapet + coping) / 2, -0.17, w + 0.09, coping - parapet, 0.43, frame)
}

function surround(k: Kit, w: number, h: number, z = -depth) {
  for (const x of [0, w - 0.07]) pane(k, x, 0, z + 0.05, 0.07, h, matt)
  for (const y of [0, h - 0.09]) pane(k, 0, y, z + 0.052, w, 0.09, matt)
}

// A sloping tray under each opening, deeper on the ground floor.
function tray(k: Kit, w: number, deep = 0.075) {
  k.box(w / 2, -0.02 - deep / 2, 0.03, w + 0.05, deep, 0.3, frame, 0.12)
}

// The black shutter changes side from bay to bay. In the middle position a
// narrow light runs down its left.
type Kind = 'L' | 'R' | 'M'
function office(kind: Kind, w = bay, foot = 0) {
  return (k: Kit) => {
    const h = tall,
      z = -depth
    lining(k, hole(0, 0, w, h), depth, [brick, brick, matt, matt])
    const wide = w * 0.3,
      strip = w * 0.17
    const x = kind === 'L' ? 0.05 : kind === 'R' ? w - wide - 0.05 : strip + 0.07
    for (const [l, r] of [
      [0.04, x],
      [x + wide, w - 0.04],
    ]) {
      if (r - l < 0.1) continue
      k.box((l + r) / 2, h * 0.64, z, r - l, h * 0.72, 0.03, glass)
      // The lower pane rises behind the transom to the foot of the upper glass.
      pane(k, l, 0.05, z + 0.015, r - l, h * 0.28 - 0.05, tinted)
      pane(k, l, h * 0.27, z + 0.035, r - l, 0.055, matt)
    }
    louvre(k, x, 0.06, z + 0.02, wide, h - 0.12, 0.085, slat, black)
    for (const u of [x, x + wide]) pane(k, u - 0.028, 0, z + 0.07, 0.056, h, matt)
    surround(k, w, h)
    tray(k, w, foot || 0.075)
  }
}

function narrow(w: number, h = tall) {
  return (k: Kit) => {
    lining(k, hole(0, 0, w, h), depth, [brick, brick, matt, matt])
    k.box(w / 2, h / 2, -depth, w, h, 0.03, glass)
    if (h > 3) for (let y = storey; y < h; y += storey) pane(k, 0, y - 0.7, 0.03 - depth, w, 0.55, band)
    surround(k, w, h)
    tray(k, w)
  }
}

// Teaching rooms and the café have glass to the floor. Four bars shade the
// top light, clipped in front of the opening.
function shopfront(w: number, h: number, posts: number[], doors?: [number, number]) {
  return (k: Kit) => {
    const lintel = h - 0.78
    lining(k, hole(0, 0, w, h), depth, [brick, brick, matt, matt])
    screen(k, hole(0, 0, w, h), 0.02 - depth, posts, [lintel], matt, glass, 0.055)
    for (let i = 0; i < 4; i++) k.box(w / 2, h - 0.12 - i * 0.2, -0.04, w - 0.03, 0.035, 0.11, frame, 0.3)
    for (const x of posts.length ? posts : [w / 2]) k.box(x, h - 0.42, -0.13, 0.03, 0.72, 0.05, frame)
    if (doors) {
      const [l, r] = doors,
        x = (l + r) / 2
      k.box(x, lintel - 0.16, 0.06 - depth, r - l, 0.09, 0.07, matt)
      for (const s of [-1, 1]) k.box(x + s * 0.1, 1.1, 0.11 - depth, 0.03, 0.75, 0.04, steel)
    }
  }
}

function vent(k: Kit) {
  lining(k, hole(0, 0, 0.42, 0.42), 0.2, [matt, matt, matt, matt])
  pane(k, 0, 0, -0.19, 0.42, 0.42, black)
  pane(k, 0.09, 0.11, -0.12, 0.24, 0.24, '#8d8c88')
}

function lamp(k: Kit, x: number, y = 2.45) {
  k.cyl(x, y, 0.16, 0.085, 0.085, 0.26, matt, 10)
  k.box(x, y, 0.05, 0.05, 0.12, 0.14, matt)
}

// Dark metal case standing in front of the brick. `floors` gives the foot of
// each glazed storey, and `lights` paints what sits inside its frame.
function oriel(
  k: Kit,
  o: Hole,
  out: number,
  jambs: [number, number],
  floors: number[],
  high: number,
  lights: (k: Kit, w: number, h: number, i: number) => void,
  inside = 0.22
) {
  const { x, y, w, h } = o,
    r = x + w,
    t = y + h
  const holes = floors.map((f) => cut(x + jambs[0], f, w - jambs[0] - jambs[1], high))
  k.at(0, 0, out, 0, () => {
    cutWall(k, r, y, t, holes, frame, 0, x)
    for (const [i, u] of holes.entries()) {
      lining(k, u, inside, [matt, matt, matt, frame])
      k.at(u.x, u.y, -inside, 0, () => lights(k, u.w, u.h, i))
      // Panel joints at the storey lines and one above each opening.
      for (const v of [u.y - 0.02, u.y + u.h + 0.02]) {
        pane(k, x, v - 0.009, 0.012, jambs[0], 0.018, seam)
        pane(k, r - jambs[1], v - 0.009, 0.012, jambs[1], 0.018, seam)
        k.box(x - 0.004, v, -out / 2, 0.01, 0.018, out, seam)
        k.box(r + 0.004, v, -out / 2, 0.01, 0.018, out, seam)
      }
      if (i) pane(k, x + w * 0.5 - 0.009, u.y - 0.7, 0.012, 0.018, 0.68, seam)
    }
  })
  quad(k, [x, y, 0], [x, y, out], [x, t, out], [x, t, 0], frame)
  quad(k, [r, y, out], [r, y, 0], [r, t, 0], [r, t, out], frame)
  quad(k, [x, y, 0], [r, y, 0], [r, y, out], [x, y, out], matt)
  k.box(x + w / 2, t + 0.012, out / 2 - 0.05, w + 0.05, 0.05, out + 0.14, frame)
}

// Broad panes with paired opening lights between them. The order shifts on
// each floor, as it does behind the entrance.
function glazing(posts: number[], vents: number[]) {
  return (k: Kit, w: number, h: number) => {
    screen(
      k,
      hole(0, 0, w, h),
      0.02,
      posts.map((p) => p * w),
      [],
      matt,
      glass,
      0.06
    )
    const lines = [0, ...posts, 1]
    for (const i of vents) {
      const l = lines[i] * w,
        r = lines[i + 1] * w
      k.box((l + r) / 2, h * 0.33, 0.06, r - l, 0.1, 0.09, matt)
      for (const x of [l + 0.05, r - 0.05]) k.box(x, h / 2, 0.06, 0.06, h - 0.04, 0.09, matt)
    }
  }
}

// Open balconies at the south end, with a glazed wall behind them.
function balcony(k: Kit, w: number, h: number) {
  const back = -1.75
  const tints: [string, string, string, string] = [brick, brick, 'matte:#8f8e8a', 'flags:#8b8a86']
  lining(k, hole(0, 0, w, h), 1.77, tints)
  const door = w / 4
  screen(
    k,
    hole(0, 0, w, h),
    back,
    [door * 0.55, door * 1.2, door * 2, door * 2.65, door * 3.4],
    [2.15],
    matt,
    glass,
    0.07
  )
  const z = -0.1
  for (let i = 0; i < 4; i++) k.box(w / 2, h - 0.1 - i * 0.15, z, w, 0.03, 0.1, frame, 0.35)
  for (const x of [w / 3, (2 * w) / 3]) k.box(x, h - 0.32, z - 0.06, 0.03, 0.6, 0.04, frame)
  for (let i = 0; i <= 4; i++) k.box(0.03 + ((w - 0.06) * i) / 4, 0.55, z, 0.045, 1.1, 0.03, steel)
  for (let i = 0; i < 6; i++) k.box(w / 2, 0.16 + i * 0.155, z, w, 0.016, 0.016, steel)
  k.box(w / 2, 1.1, z, w, 0.045, 0.05, steel)
}

// Escape stairs stand proud of the wall in the same dark metal. The west
// one shows an ochre wall behind its glass.
function stairCase(k: Kit, points: Vec2[], low: number, high: number, inner: string, door: boolean) {
  const [a, b, c, d] = points
  const flight = door ? '#9c7d3d' : '#aeaba1'
  front(k, a, b, (w) => pane(k, 0, low, 0, w, high - low, frame))
  front(k, c, d, (w) => pane(k, 0, low, 0, w, high - low, frame))
  front(k, b, c, (w) => {
    const l = 0.5,
      r = w - 0.48,
      foot = 0.1,
      top = high - 0.62,
      s = r - l
    cutWall(k, w, low, high, [hole(l, foot, s, top - foot)], frame)
    lining(k, hole(l, foot, s, top - foot), 0.2, [matt, matt, matt, frame])
    k.at(l, 0, 0, 0, () => {
      const back = -1.5
      pane(k, 0, foot, back, s, top - foot, inner)
      quad(k, [0, foot, 0], [0, foot, back], [0, top, back], [0, top, 0], '#cfccc2')
      quad(k, [s, foot, back], [s, foot, 0], [s, top, 0], [s, top, back], inner)
      quad(k, [0, top, 0], [0, top, back], [s, top, back], [s, top, 0], '#cfccc2')
      quad(k, [0, foot, back], [0, foot, 0], [s, foot, 0], [s, foot, back], '#77756f')
      // Landings show as pale edges, with a flight rising past the glass.
      for (let i = 1; i < 4; i++) {
        k.box(s / 2, storey * i - 0.12, -0.9, s, 0.24, 1.1, '#d8d5cb')
        k.box(s / 2, storey * i - 1.7, -1.12, Math.hypot(s, 1.5), 0.18, 0.7, flight, 0, 0, i % 2 ? 0.7 : -0.7)
      }
      k.box(s / 2, (top + foot) / 2, -0.2, s, top - foot, 0.012, 'plateGlass:#a9bcbf')
      for (const x of [0.03, s - 0.03]) k.box(x, (top + foot) / 2, -0.14, 0.06, top - foot, 0.1, matt)
      const doors = 2.35
      for (let i = 0; i < 4; i++) {
        const y = i ? storey * i - 0.42 : doors
        k.box(s / 2, y + 0.28, -0.185, s, 0.56, 0.02, band)
        for (const v of [y, y + 0.56]) k.box(s / 2, v, -0.14, s, 0.07, 0.1, matt)
        if (!i) continue
        const x = i % 2 ? s * 0.24 : s * 0.76
        const end = i === 3 ? top : storey * (i + 1) - 0.42
        k.box(x, (y + 0.56 + end) / 2, -0.14, 0.07, end - y - 0.56, 0.1, matt)
        k.box(i % 2 ? x / 2 : (x + s) / 2, y + 1.38, -0.14, i % 2 ? x : s - x, 0.08, 0.1, matt)
      }
      // First flight of the glass above the doors has its vent on the left.
      if (door) {
        k.box(s / 2, doors / 2, -0.13, 0.12, doors, 0.1, matt)
        for (const u of [-1, 1]) k.box(s / 2 + u * 0.13, 1.1, -0.06, 0.03, 0.5, 0.04, steel)
        k.box(s / 2, 0.17, -0.14, s, 0.15, 0.08, matt)
      }
    })
    // Joints between the folded panels, at each storey and lintel.
    for (let i = 0; i < 5; i++)
      for (const y of [storey * i + 2.88, storey * i + 3.3]) {
        if (y > high - 0.1) continue
        pane(k, 0, y, 0.012, l, 0.018, seam)
        pane(k, r, y, 0.012, w - r, 0.018, seam)
      }
    k.box(w / 2, high + 0.02, -0.52, w + 0.06, 0.05, 1.12, frame)
    pane(k, 0, deck, -1.05, w, high - deck, frame)
  })
}

const south = 5.12 // width of the balcony frame

const model: BuildingDetail = {
  id: 'w132558228',
  name: 'Alison Richard Building',
  view: [-580, 158.8, -573, 166.4, 3.6],
  wall: brick,
  eaves: coping,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    const base = (i: number) => footing(k, site, p[i], p[(i + 1) % p.length])
    const side = (i: number, paint: (w: number, low: number) => void) =>
      front(k, p[i], p[(i + 1) % p.length], (w) => paint(w, base(i)))
    // Upper floors take one column of openings each, over the given storeys.
    const column = (x: number, kinds: string, w = bay): Cut[] =>
      [...kinds].flatMap((kind, i) =>
        kind === '.' ? [] : [cut(x, sill(i), w, tall, office(kind as Kind, w, i ? 0 : 0.16))]
      )
    const slits = (x: number, w: number, floors: number[]) =>
      floors.map((i) => cut(x, sill(i), w, tall, narrow(w)))
    const shop = (x: number, w: number, low: number, posts: number[], doors?: [number, number]) =>
      cut(x, 0, w, head(0), shopfront(w, head(0), posts, doors))

    stairCase(k, [p[0], p[1], p[2], p[3]], base(1), 14.78, ochre, true)
    stairCase(k, [p[8], p[9], p[10], p[11]], base(9), 14.78, '#cfccc2', false)

    // West side, south of the stair.
    side(3, (w, low) => {
      wall(k, w, low, [
        shop(0.2, 2.35, low, [1.75]),
        shop(3.25, 5.25, low, [1.7, 3.55]),
        ...column(0.25, '.RML'),
        ...column(3.35, '.LRM', 2.4),
        ...column(6.35, '.MLR'),
      ])
      apron(k, 0, w + 3.2, 1.6, 'setts:#8b8a86')
    })

    // South end, with three balconies in a projecting frame.
    side(4, (w, low) => {
      const x = 4.45,
        out = 1.2
      wall(k, w, low, [
        shop(0.9, 1.95, low, [1.35]),
        shop(4.65, 4.55, low, [1.0, 1.75, 2.5, 3.5], [2.5, 4.5]),
        ...slits(2.33, 0.6, [1, 2, 3]),
        cut(2.42, 13.62, 0.42, 0.42, vent),
        cut(x + 0.32, 3.95, south - 0.64, 9.6),
      ])
      oriel(
        k,
        hole(x, 3.36, south, 10.95),
        out,
        [0.32, 0.32],
        [1, 2, 3].map((i) => 0.62 + storey * i),
        2.72,
        balcony,
        0
      )
      lamp(k, 10.3)
    })

    // Garden side of the south wing. Only its plan is recorded.
    side(5, (w, low) => {
      const cuts: Cut[] = [
        shop(0.55, 5.3, low, [1.75, 3.5]),
        shop(6.7, 2.1, low, [1.4]),
        shop(9.55, 5.2, low, [1.7, 3.4]),
        shop(15.55, 5.1, low, [1.5, 2.55, 3.6], [1.5, 3.6]),
        shop(21.4, 5.25, low, [1.75, 3.5]),
      ]
      const kinds = ['.RML', '.LRR', '', '.MLR', '.RLL', '.LMR', '.RRL', '.LML', '.MRR']
      kinds.forEach((s, j) => cuts.push(...column(0.55 + 2.96 * j, s)))
      wall(k, w, low, cuts)
      oriel(
        k,
        hole(6.35, 3.36, 2.95, 10.95),
        0.75,
        [0.24, 0.24],
        [1, 2, 3].map((i) => 0.62 + storey * i),
        2.72,
        glazing([0.7], [1])
      )
    })

    // Garden end of the entrance hall, glazed for its full height.
    side(6, (w, low) => {
      const span = 4.75
      wall(k, w, low, [
        cut(0.6, 0, span, head(3), (k) => {
          lining(k, hole(0, 0, span, head(3)), depth, [brick, brick, matt, matt])
          for (let i = 0; i < 4; i++)
            k.at(0, storey * i, 0, 0, () => {
              const h = i === 3 ? tall + 0.6 : 2.72
              screen(k, hole(0, 0, span, h), 0.02 - depth, [1.2, 2.4, 3.6], [2.1], matt, glass, 0.06)
              if (i < 3) k.box(span / 2, 3.01, -depth, span, 0.58, 0.04, band)
              for (let j = 0; j < 4; j++)
                k.box(span / 2, h - 0.1 - j * 0.18, -0.05, span - 0.03, 0.035, 0.11, frame, 0.3)
            })
          for (const x of [2.95, 3.15]) k.box(x + 0.55, 1.1, 0.1 - depth, 0.03, 0.75, 0.04, steel)
        }),
        ...slits(6.02, 0.66, [0, 1, 2, 3]),
        ...column(9.4, '.LRL'),
      ])
      lamp(k, 5.7)
    })

    // East side towards the service path. The two slits and the door are on
    // the plan, with washrooms and a second stair behind them.
    side(7, (w, low) => {
      const cuts: Cut[] = [
        ...slits(2.22, 0.75, [0, 1, 2, 3]),
        cut(6.45, 0, 1.25, 2.4, (k) => {
          lining(k, hole(0, 0, 1.25, 2.4), 0.2, [brick, brick, matt, matt])
          pane(k, 0, 0, -0.18, 1.25, 2.4, 'enamel:#55555b')
          for (const x of [0.06, 0.63, 1.19]) k.box(x, 1.2, -0.16, 0.05, 2.4, 0.05, matt)
          k.box(0.52, 1.05, -0.12, 0.03, 0.5, 0.04, steel)
        }),
        cut(6.7, sill(1), 0.75, head(3) - sill(1), narrow(0.75, head(3) - sill(1))),
        ...slits(15.4, 0.75, [0]),
      ]
      const kinds = ['.RLM', '.LMR', '.MRL', 'LRLR', 'RLRM', 'RMLL', 'LLRR']
      kinds.forEach((s, j) => cuts.push(...column(9.65 + 2.95 * j, s)))
      wall(k, w, low, cuts)
      lamp(k, 8.2)
    })
    side(11, (w, low) =>
      wall(k, w, low, [...column(0.3, 'RLRM'), ...column(3.15, 'LMLR'), ...column(6.02, 'MRRL')])
    )

    // West Road end. The black window box hangs over two ground windows.
    side(12, (w, low) => {
      wall(k, w, low, [
        ...column(5.28, 'L'),
        ...column(8.12, 'R'),
        ...slits(2.55, 0.6, [1, 2, 3]),
        cut(2.64, 13.62, 0.42, 0.42, vent),
      ])
      const lights = [
        glazing([0.3, 0.42, 0.9], [3]),
        glazing([0.28, 0.4, 0.55, 0.76, 0.86], [1, 4]),
        glazing([0.08, 0.33, 0.55, 0.65], [0, 3]),
      ]
      oriel(
        k,
        hole(4.72, 3.36, 5.86, 10.95),
        0.75,
        [0.24, 0.42],
        [1, 2, 3].map((i) => 0.62 + storey * i),
        2.72,
        (k, u, h, i) => lights[i](k, u, h)
      )
      lamp(k, 1.1)
      lamp(k, 11.6)
      apron(k, -1.6, w + 1.6, 1.6, 'setts:#8b8a86')
    })

    // West side of the north wing, along the entrance court.
    side(13, (w, low) => {
      wall(k, w, low, [
        ...column(0.8, 'RMRM'),
        ...column(3.75, '...L'),
        ...column(7.3, 'L'),
        ...column(10.15, 'RLRL'),
        ...column(13.3, 'LRML'),
        ...column(16.45, 'RRLM'),
        ...column(19.6, 'RLLR'),
        ...column(22.75, '.RLM'),
      ])
      oriel(
        k,
        hole(6.6, 3.36, 3.35, 10.95),
        0.78,
        [0.55, 0.26],
        [1, 2, 3].map((i) => 0.62 + storey * i),
        2.72,
        glazing([0.72], [1])
      )
      lamp(k, 22.9)
      k.box(23.6, 1.55, 0.02, 0.32, 0.42, 0.03, '#5a4f45')
      apron(k, 0, w - 2.6, 1.6, 'setts:#8b8a86')
    })

    // Entrance corner. Three glazed storeys rise over the canopy.
    side(14, (w, low) => {
      const span = 4.62,
        x = 0.18
      wall(k, w, low, [
        cut(x, 0, span, head(3), (k) => {
          lining(k, hole(0, 0, span, head(3)), depth, [brick, brick, matt, matt])
          const lights = [
            glazing([0.09, 0.46, 0.59], [0, 2]),
            glazing([0.36, 0.46, 0.69, 0.82], [1, 3]),
            glazing([0.16, 0.26, 0.47, 0.6], [1, 3]),
          ]
          lights.forEach((paint, i) =>
            k.at(0, sill(i + 1) + 0.02, -depth, 0, () => paint(k, span, tall - 0.02))
          )
          for (const i of [0, 1, 2]) {
            const y = head(i) + 0.02
            k.box(span / 2, y + 0.36, -depth, span, 0.76, 0.04, band)
            k.box(span * 0.47, y + 0.36, 0.03 - depth, 0.06, 0.76, 0.06, matt)
          }
          // Doors, side lights and the top lights over them.
          const posts = [0.075, 0.36, 0.925].map((t) => t * span)
          screen(k, hole(0, 0, span, 3.45), 0.02 - depth, posts, [2.5], matt, 'glass:#4a6065', 0.08)
          k.box(span * 0.64, 1.25, 0.06 - depth, 0.13, 2.5, 0.09, matt)
          for (const [l, r] of [
            [0.085, 0.35],
            [0.37, 0.915],
          ])
            for (const y of [0.13, 2.38])
              k.box((span * (l + r)) / 2, y, 0.06 - depth, span * (r - l), 0.17, 0.08, matt)
          for (const u of [span * 0.64 - 0.11, span * 0.64 + 0.11])
            k.box(u, 1.2, 0.16 - depth, 0.035, 1.95, 0.045, 'metal:#b08a72')
          k.box(span * 0.325, 1.08, 0.13 - depth, 0.03, 0.12, 0.04, steel)
        }),
        cut(5.33, sill(0), 0.62, tall, narrow(0.62)),
        ...column(5.33, '.LRL'),
      ])
      const out = 2.2,
        c = 5.32
      k.box(c / 2, 3.7, out / 2, c, 0.5, out, frame)
      k.box(c / 2, 3.443, out / 2, c - 0.08, 0.02, out - 0.08, matt)
      for (const u of [1.3, 2.65, 4]) {
        k.box(u, 3.43, out / 2, 0.015, 0.012, out - 0.1, seam)
        k.box(u, 3.428, out * 0.62, 0.14, 0.012, 0.14, '!#fff1d6')
        pane(k, u, 3.45, out + 0.006, 0.014, 0.5, seam)
      }
      k.sign(3, 3.71, out + 0.02, 3.75, 0.42, 'Alison Richard Building', 'transparent', '#e6e7e6', 0, {
        font: 'Helvetica,Arial,sans-serif',
        weight: 400,
        height: 0.82,
        border: false,
        raised: true,
        pixelsPerMetre: 320,
      })
      lamp(k, 5.05, 2.5)
    })

    // West side along the pedestrian spine.
    side(15, (w, low) => {
      const cuts: Cut[] = [
        ...column(0.5, 'L'),
        ...column(3.4, 'R'),
        shop(11.75, 2.15, low, [1.55]),
        shop(14.5, 2.2, low, [1.55]),
        shop(17.3, 2.2, low, [1.55]),
        shop(20.1, 2.2, low, [1.55]),
        ...column(22.95, 'L'),
        ...column(25.75, 'R'),
      ]
      const kinds = ['.RLM', '.LRR', '.MLL', '.RRM', '.LML', '.RLR', '.LRM', '.MLL', '.LRR', '.RML']
      kinds.forEach((s, j) => cuts.push(...column(0.5 + 2.806 * j, s, 2.15)))
      cuts.push(...column(28.9, '.LLR', 1.7))
      wall(k, w, low, cuts)
      apron(k, 0, w, 1.6, 'setts:#8b8a86')
    })

    // The two stairs are wall projections, outside the main roof.
    const ring = [p[0], ...p.slice(3, 9), ...p.slice(11)]
    cover(k, ring, deck, 'matte:#6f6f6b')

    // Low plant in ribbed metal over each wing, and the hall's long roof
    // monitor with solar panels. The LiDAR gives their extent and height.
    const drum = (x: number, z: number, yaw: number, l: number, d: number, top: number, r: number) =>
      k.at(x, 0, z, yaw, () => {
        const outline: Vec2[] = []
        for (const [cx, cz, turn] of [
          [l / 2 - r, d / 2 - r, 0],
          [l / 2 - r, r - d / 2, 1],
          [r - l / 2, r - d / 2, 2],
          [r - l / 2, d / 2 - r, 3],
        ])
          for (let i = 0; i <= 4; i++) {
            const t = ((turn + i / 4) * Math.PI) / 2
            outline.push([cx + r * Math.sin(t), cz + r * Math.cos(t)])
          }
        outline.forEach((a, i) =>
          front(k, a, outline[(i + 1) % outline.length], (w) => {
            pane(k, 0, deck, 0, w, top - deck, frame)
            const n = Math.max(1, Math.round(w / 0.62))
            for (let j = 0; j < n; j++) pane(k, (w * j) / n - 0.012, deck, 0.02, 0.024, top - deck, seam)
          })
        )
        cover(k, outline, top, 'metal:#55565c')
      })
    const along = yawOf(p[14], p[15]) + Math.PI
    drum(-567, 174.5, along, 16, 6, 16.75, 1.3)
    k.at(-567, 0, 174.5, along, () => {
      for (const z of [-1.9, 0, 1.9])
        for (let i = 0; i < 7; i++) {
          k.box(-6 + i * 2, 17.12, z, 1.94, 0.05, 1.45, 'glass:#26374a', 0.32)
          k.box(-6 + i * 2, 16.96, z - 0.5, 0.05, 0.62, 0.05, steel)
        }
    })
    const wing = yawOf(p[15], p[0])
    drum(-572.8, 192, wing, 9, 2.6, 16, 0.6)
    drum(-564.6, 153, wing, 8, 2.6, 16, 0.6)
    if (k.scope !== 'building') richardGrounds(k)
    return true
  },
}
export default model
