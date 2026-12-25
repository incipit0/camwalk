import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import type { P3 } from '../regional/placeParts'
import { fenners as arc } from '../regional/places/plans/mortimerRoad'
import type { BuildingDetail } from './types'

// Fenners Building of Hughes Hall and the University cricket club, 2003-4, by TCC Architects.
// Cricket front, seats and raised roofs: Cambridge 2000 PA2616929, 26 October 2004, and
// Geograph 4824048, John Sutton, 12 February 2016.
// North front, undercroft and stair tower: Geograph 1615929, 19 February 2009, and 1162697,
// 23 December 2008, both by Mr Addlepated, Geograph 1262732, Rich Tea, 18 April 2009, and
// Wikimedia Commons "Hughs Hall at Fenner's Field ground 02", Acabashi, 27 June 2019.
// https://www.cambridge2000.com/cambridge2000/html/2004/PA2616929.html
// https://www.geograph.org.uk/photo/1615929
// https://www.geograph.org.uk/photo/1262732
// Roof levels: Environment Agency 1 m lidar. The map fits two arcs about one centre, so
// every part is set out by its station along the cricket front and its depth behind it.
// Estimated: window sizes, brick cores in the undercroft, the west stair and the yard.

type Span = [from: number, to: number]
const radius = 73.9
const brick = 'brick:#dabdb8',
  white = '#e4e5e2',
  render = 'matte:#e9e7df',
  roofing = 'metal:#a3a8ac',
  leanTo = 'metal:#666d73',
  concrete = 'plaster:#b3afa6',
  steel = 'metal:#4a4f53',
  frame = '#dcdfde',
  glass = 'glass:#3c4a54',
  solar = 'glass:#26323f'
const north = 12.1,
  inner = 8.5,
  deck = 2.6,
  foot = -0.6
/** Middles of the four raised blocks, each with a glazed bay below. */
const blocks = [9.4, 24.2, 39.2, 54.2],
  raised = 4.8,
  link = 62,
  end = 70.6

const steps = ([a, b]: Span, size = 2.6) => {
  const n = Math.max(1, Math.ceil((b - a) / size - 0.01))
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)
}
const at = (s: number, d: number, y: number): P3 => {
  const [x, z] = arc(s, d)
  return [x, y, z]
}

/** Upright face along the arc, seen from the cricket field or from the north. */
function face(k: Kit, span: Span, d: number, low: number, high: number, finish: string, field = true) {
  const list = steps(span),
    scale = (radius + d) / radius
  list.slice(1).forEach((t, i) => {
    const [a, b] = field ? [list[i], t] : [t, list[i]]
    const uv = (s: number, y: number): Vec2 => [(field ? s : -s) * scale, y]
    k.tri(at(a, d, low), at(b, d, low), at(b, d, high), finish, [uv(a, low), uv(b, low), uv(b, high)])
    k.tri(at(a, d, low), at(b, d, high), at(a, d, high), finish, [uv(a, low), uv(b, high), uv(a, high)])
  })
}
/** Roof or ceiling between two depths, with a height at each. */
function lid(k: Kit, span: Span, [d, D]: Span, [y, Y]: Span, finish: string, up = true) {
  const list = steps(span)
  list.slice(1).forEach((t, i) => {
    const s = list[i]
    const p = [at(s, D, Y), at(s, d, y), at(t, d, y), at(t, D, Y)],
      uv: Vec2[] = [
        [s, D],
        [s, d],
        [t, d],
        [t, D],
      ]
    for (const [i, j, l] of up
      ? [
          [0, 1, 2],
          [0, 2, 3],
        ]
      : [
          [0, 2, 1],
          [0, 3, 2],
        ])
      k.tri(p[i], p[j], p[l], finish, [uv[i], uv[j], uv[l]])
  })
}
/** Upright face across the building. Its outline runs anticlockwise as seen from the east. */
function gable(k: Kit, s: number, outline: Vec2[], finish: string, east: boolean) {
  const ring = east ? outline : [...outline].reverse()
  for (let i = 2; i < ring.length; i++) {
    const p = [ring[0], ring[i - 1], ring[i]]
    k.tri(at(s, ...p[0]), at(s, ...p[1]), at(s, ...p[2]), finish, p)
  }
}
/** Solid part with a level top. */
function part(k: Kit, span: Span, [d, D]: Span, low: number, high: number, finish: string, top = finish) {
  face(k, span, d, low, high, finish)
  face(k, span, D, low, high, finish, false)
  const outline: Vec2[] = [
    [d, low],
    [D, low],
    [D, high],
    [d, high],
  ]
  gable(k, span[0], outline, finish, false)
  gable(k, span[1], outline, finish, true)
  lid(k, span, [d, D], [high, high], top)
}
/** Thin roof with a light edge on every side. */
function slab(k: Kit, span: Span, depth: Span, [y, Y]: Span, thick: number, finish: string, edge = white) {
  const [d, D] = depth
  lid(k, span, depth, [y, Y], finish)
  lid(k, span, depth, [y - thick, Y - thick], edge, false)
  face(k, span, d, y - thick, y, edge)
  face(k, span, D, Y - thick, Y, edge, false)
  const outline: Vec2[] = [
    [d, y - thick],
    [D, Y - thick],
    [D, Y],
    [d, y],
  ]
  gable(k, span[0], outline, edge, false)
  gable(k, span[1], outline, edge, true)
}

/** Work on a wall. +Z faces the field, or away from it. */
function on(k: Kit, s: number, d: number, paint: () => void, turn = 0) {
  const [x, z] = arc(s, d),
    [X, Z] = arc(s, d - 1)
  k.at(x, 0, z, Math.atan2(X - x, Z - z) + turn, paint)
}
const away = Math.PI

function panel(k: Kit, l: number, r: number, low: number, high: number, finish: string, z = 0) {
  k.tri([l, low, z], [r, low, z], [r, high, z], finish)
  k.tri([l, low, z], [r, high, z], [l, high, z], finish)
}
/** White frame with flush lights, for windows seen across the field. */
function flat(k: Kit, x: number, low: number, w: number, h: number, lights: number) {
  panel(k, x - w / 2, x + w / 2, low, low + h, frame, 0.03)
  const pane = w / lights
  for (let i = 0; i < lights; i++) {
    const l = x - w / 2 + i * pane
    panel(k, l + 0.06, l + pane - 0.06, low + 0.08, low + h - 0.08, glass, 0.05)
  }
}
/** One sheet of glass behind modelled bars. Bars stand at shares of the width and height. */
function glazing(
  k: Kit,
  x: number,
  low: number,
  w: number,
  h: number,
  posts: number[],
  rails: number[],
  bar = 0.07
) {
  panel(k, x - w / 2, x + w / 2, low, low + h, glass, 0.02)
  for (const t of [0, ...posts, 1]) k.box(x + (t - 0.5) * (w - bar), low + h / 2, 0.045, bar, h, 0.09, frame)
  for (const t of [0, ...rails, 1]) k.box(x, low + bar / 2 + t * (h - bar), 0.04, w, bar, 0.08, frame)
}
/** Small square light in the brick. */
function porthole(k: Kit, x: number, y: number, size = 0.62) {
  k.box(x, y, 0.02, size, size, 0.08, frame)
  panel(k, x - size / 2 + 0.07, x + size / 2 - 0.07, y - size / 2 + 0.07, y + size / 2 - 0.07, glass, 0.066)
}

/** Steel balcony with its floor at y. */
function balcony(k: Kit, x: number, y: number, w: number, deep = 0.62) {
  k.box(x, y - 0.05, deep / 2, w, 0.1, deep, steel)
  k.box(x, y + 1.02, deep, w, 0.05, 0.05, steel)
  for (const s of [-1, 1]) {
    k.box(x + (s * w) / 2, y + 1.02, deep / 2, 0.04, 0.05, deep, steel)
    k.box(x + (s * w) / 2, y + 0.5, deep, 0.045, 1.05, 0.045, steel)
  }
  for (let i = 1; i < 10; i++) {
    const u = x + (i / 10 - 0.5) * w
    panel(k, u - 0.012, u + 0.012, y, y + 1, steel, deep)
  }
}

function cricketFront(k: Kit) {
  const roofs: Span[] = [0, ...blocks].map((c, i) => [i ? c + raised : 0, i < 4 ? blocks[i] - raised : link])
  face(k, [0, link], 0, deck + 0.35, 13.7, brick)
  for (const span of roofs) {
    slab(k, span, [-0.35, inner + 0.2], [13.72, 14.6], 0.2, roofing)
    const mid = (span[0] + span[1]) / 2
    if (span[1] - span[0] > 4) lid(k, [mid - 1.3, mid + 1.3], [1.6, 6.6], [13.98, 14.46], solar)
  }
  gable(
    k,
    link,
    [
      [0, 10.7],
      [inner, 11.4],
      [inner, 14.5],
      [0, 13.7],
    ],
    brick,
    true
  )
  for (const [n, c] of blocks.entries()) {
    const span: Span = [c - raised, c + raised]
    face(k, span, 0, 13.7, 15.4, brick)
    face(k, span, 8, 14.4, 16.7, brick, false)
    const cheek: Vec2[] = [
      [0, 13.7],
      [8, 14.4],
      [8, 16.7],
      [0, 15.4],
    ]
    gable(k, span[0], cheek, brick, false)
    gable(k, span[1], cheek, brick, true)
    slab(k, [c - raised - 0.45, c + raised + 0.45], [-0.5, 8.5], [15.6, 16.95], 0.24, roofing)
    for (const u of [-3.1, 0, 3.1]) lid(k, [c + u - 1.05, c + u + 1.05], [1.4, 6.9], [15.95, 16.78], solar)

    // Rooms on both sides of the bay. A steel balcony joins each pair of windows.
    // The wall bends, so every window stands square to its own part of it.
    for (const g of [-5.84, -3.36, 3.36, 5.84])
      on(k, c + g, 0, () => {
        for (let f = 0; f < 4; f++) flat(k, 0, 3.85 + f * 2.7, 1.95, 1.45, 3)
      })
    for (const g of [-3.1, 3.1]) on(k, c + g, 0, () => flat(k, 0, 14.02, 1.9, 1.2, 3))
    for (const g of [-4.6, 4.6])
      on(k, c + g, 0, () => {
        for (let f = 1; f < 4; f++) {
          const floor = 3 + f * 2.7
          panel(k, -0.95, 0.95, floor + 0.05, floor + 0.88, glass, 0.024)
          balcony(k, 0, floor, 1.95)
        }
        k.box(g > 0 ? 2.75 : -2.75, 8.2, 0.12, 0.09, 10.6, 0.09, 'metal:#a9adb0')
      })
    on(k, c, 0, () => {
      flat(k, 0, 3.7, n === 1 || n === 2 ? 2.4 : 1.9, n === 1 || n === 2 ? 1.6 : 1.4, 3)
      if (n === 1 || n === 2) balcony(k, 0, 3.1, 2.4)
      flat(k, 0, 13.75, 2.6, 1.55, 3)
      // Glazed bay over three floors, with a small terrace and a canopy on top.
      const [w, deep, low, top] = [3.3, 0.9, 5.6, 13.6]
      k.at(0, 0, deep, 0, () => {
        panel(k, -w / 2, w / 2, low, top, glass)
        for (const x of [-0.5, -1 / 6, 1 / 6, 0.5])
          k.box(x * w, (low + top) / 2, 0.02, 0.09, top - low, 0.1, frame)
        for (let f = 0; f <= 3; f++) k.box(0, low + 0.14 + f * 2.57, 0.02, w, f % 3 ? 0.34 : 0.28, 0.09, frame)
        for (let f = 0; f < 3; f++) k.box(0, low + 1.15 + f * 2.57, 0.02, w, 0.06, 0.07, frame)
      })
      for (const s of [-1, 1])
        k.at((s * w) / 2, 0, deep / 2, (s * Math.PI) / 2, () => {
          panel(k, -deep / 2, deep / 2, low, top, glass)
          for (let f = 0; f <= 3; f++)
            k.box(0, low + 0.14 + f * 2.57, 0.02, deep, f % 3 ? 0.34 : 0.28, 0.06, frame)
        })
      k.box(0, low + 0.02, deep / 2, w, 0.08, deep, frame)
      k.box(0, top + 0.02, deep / 2, w, 0.1, deep, frame)
      for (const y of [top + 0.55, top + 1]) k.box(0, y, deep - 0.04, w - 0.1, 0.04, 0.04, steel)
      for (const s of [-1, 1]) {
        k.box(s * (w / 2 - 0.1), top + 1.05, deep - 0.05, 0.07, 2.1, 0.07, steel)
        k.box(s * (w / 2 - 0.05), top + 1, deep / 2, 0.04, 0.04, deep, steel)
      }
      k.box(0, 15.82, 0.55, 3.7, 0.16, 1.5, white)
    })
  }
}

// Windows of the curved north wall by station. Tall slots stand between them.
const portholes = [
  55.5, 54.3, 52.8, 51.6, 50.3, 49.35, 43.4, 42.3, 41, 38.4, 37.2, 35.8, 28.5, 27.4, 26.1, 23.5, 22.3, 20.9,
  13.4, 12.2, 10.8, 8.1, 6.9, 5.4,
]
const slots = [56.8, 39.7, 24.8, 9.5, 2.4]
function northFront(k: Kit) {
  face(k, [0, end], north, deck + 0.35, 8.45, brick, false)
  slab(k, [0, end], [inner, north + 0.4], [10.7, 8.6], 0.26, leanTo)
  face(k, [0, link], inner, 10.5, 14.5, brick, false)
  for (const s of portholes)
    on(
      k,
      s,
      north,
      () => {
        porthole(k, 0, 4.35)
        porthole(k, 0, 7.2)
      },
      away
    )
  for (const s of slots) on(k, s, north, () => glazing(k, 0, 3, 0.85, 5.3, [], [0.32, 0.5, 0.82], 0.08), away)
  // Three glazed bays of two halves, and a long one beside the tower.
  for (const s of [46.5, 31.6, 16.7])
    on(
      k,
      s,
      north,
      () => {
        for (const x of [-1.38, 1.38]) glazing(k, x, 2.98, 2.7, 5.4, [0.5], [0.16, 0.45, 0.54, 0.72], 0.1)
        for (const x of [-1.38, 1.38]) panel(k, x - 1.3, x + 1.3, 5.42, 5.88, frame, 0.05)
      },
      away
    )
  for (let i = 0; i < 4; i++)
    on(
      k,
      60.7 + i * 2.3,
      north,
      () => {
        glazing(k, 0, 2.98, 2.64, 5.4, [0.25, 0.5, 0.75], [0.2, 0.46, 0.68], 0.08)
        for (const y of [3.05, 5.52]) panel(k, -1.28, 1.28, y, y + 1.12, 'metal:#cfd4d4', 0.055)
      },
      away
    )
  for (const c of blocks) {
    // Stair behind each raised block, then the kitchen windows beside it.
    slab(k, [c - 0.35, c + 4.75], [inner - 0.5, 10], [15.25, 15.05], 0.2, leanTo)
    part(k, [c - 0.2, c + 4.6], [inner, 9.8], 9.7, 15, brick)
    on(
      k,
      c + 1.35,
      9.8,
      () => {
        glazing(k, 0, 10.55, 2.5, 4.1, [0.34], [0.24, 0.5, 0.76], 0.1)
        porthole(k, -2.4, 13.1)
      },
      away
    )
    on(
      k,
      c - 2.7,
      inner,
      () => {
        glazing(k, 0, 11.7, 2.7, 1.2, [0.33, 0.67], [])
        glazing(k, 2.4, 11.7, 0.7, 1.2, [], [])
      },
      away
    )
  }
}

function undercroft(k: Kit) {
  lid(k, [0, link], [0, north], [deck, deck], '#c9cac5', false)
  lid(k, [link, end], [6, north], [deck, deck], '#c9cac5', false)
  lid(k, [link, end], [0, 6], [3.7, 3.7], '#c9cac5', false)
  face(k, [link, end], 6, deck, 3.7, white)
  // The passage below the link is taller than the undercroft beside it.
  gable(
    k,
    link,
    [
      [0, deck],
      [6, deck],
      [6, 3.7],
      [0, 3.7],
    ],
    white,
    true
  )
  face(k, [0, link], -0.06, deck, deck + 0.36, white)
  face(k, [link, end], -0.06, 3.7, 4.05, white)
  face(k, [0, end], north + 0.06, deck, deck + 0.36, white, false)
  // Brick to the ground at the west end and round the stairs.
  part(k, [0, 6.3], [0.02, north - 0.02], foot, deck, brick)
  for (const c of blocks.slice(1, 3)) part(k, [c - 1.9, c + 1.9], [0.02, 9], foot, deck, brick)
  part(k, [58, 59.6], [2.5, north - 0.4], foot, deck, brick)
  for (const s of [9.4, 13.8, 18.2, 29.3, 34, 44.4, 49.2, 53.6]) {
    on(k, s, 0.35, () => k.box(0, 1, 0, 0.26, 3.2, 0.26, white))
    on(k, s, north - 0.7, () => k.box(0, 1, 0, 0.34, 3.2, 1, concrete))
  }
  for (const [s, d] of [
    [62.4, 0.4],
    [66.3, 0.4],
    [62.4, 6.2],
    [62.6, 11.3],
    [67, 11.3],
  ])
    on(k, s, d, () => k.cyl(0, 1.55, 0, 0.2, 0.2, 4.3, concrete, 12))
  // Stair up through the ceiling beside the north columns, glazed above its white soffit.
  on(
    k,
    54.6,
    north - 1.5,
    () => {
      const [run, count] = [4.4, 14]
      k.box(0, 1.16, 0, 5.05, 0.2, 1.5, white, 0, 0, Math.atan2(deck, run))
      for (let i = 0; i < count; i++)
        k.box(
          ((i + 0.5) / count - 0.5) * run,
          ((i + 0.7) / count) * deck,
          0,
          run / count,
          deck / count,
          1.4,
          concrete
        )
      const side = (z: number): P3[] => [
        [-run / 2, 0.25, z],
        [run / 2, deck, z],
        [-run / 2, deck, z],
      ]
      const [a, b, c] = side(0.77),
        [A, B, C] = side(-0.77)
      k.tri(a, b, c, glass)
      k.tri(A, C, B, glass)
      k.box(-run / 2, deck / 2, 0.77, 0.08, deck, 0.08, frame)
      k.box(-run / 4, 1.75, 0.78, 0.06, 1.7, 0.06, frame)
      k.box(-run / 2 - 0.2, 0.1, 0, 0.9, 0.5, 1.7, white)
    },
    away
  )
  // Cycle hoops in the shade.
  for (const s of [47, 48, 50.4, 51.4, 45.6, 42.4, 43.4])
    on(k, s, 9.6, () => {
      for (const z of [-0.4, 0.4]) k.box(0, 0.05, z, 0.05, 1.1, 0.05, steel)
      k.box(0, 0.6, 0, 0.05, 0.05, 0.85, steel)
    })
}

/** Escape stair in the open at the west end. */
function westStair(k: Kit) {
  const span: Span = [-2.7, 0]
  slab(k, [-3, 0], [1.2, 9.7], [11.9, 12.3], 0.2, roofing)
  part(k, [-2.75, -2.4], [1.5, 3.6], foot, 11.8, brick)
  part(k, [-2.75, -2.4], [7.6, 9.4], foot, 11.9, brick)
  for (const y of [3, 5.7, 8.4]) {
    slab(k, span, [1.6, 3.6], [y, y], 0.16, steel, 'metal:#8c9296')
    slab(k, span, [7.6, 9.3], [y - 1.35, y - 1.35], 0.16, steel, 'metal:#8c9296')
    on(k, -1.35, 5.6, () => {
      for (const s of [-1, 1])
        k.box(s * 0.62, y - 0.75 - (s > 0 ? 1.27 : 0), 0, 1.1, 0.14, 4.3, 'metal:#8c9296', -s * 0.32)
    })
    on(k, -1.2, 1.6, () => {
      for (const h of [0.55, 1.05]) k.box(0, y + h, 0, 2.3, 0.05, 0.05, steel)
    })
  }
  // Glazed strip where the stair meets the end wall.
  on(k, 0, 5.4, () => glazing(k, 0, 3, 1.4, 8.5, [], [0.31, 0.63]), -Math.PI / 2)
}

function linkRange(k: Kit) {
  const span: Span = [link, end]
  face(k, span, 0, 4.05, 10.55, brick)
  slab(k, span, [-0.4, inner + 0.1], [10.75, 11.5], 0.22, roofing)
  face(k, span, inner, 10.5, 11.3, brick, false)
  gable(
    k,
    end,
    [
      [0, 8.2],
      [7.5, 8.2],
      [7.5, 11.2],
      [0, 10.6],
    ],
    brick,
    true
  )
  for (const s of [63.6, 66.3, 69])
    on(k, s, 0, () => {
      flat(k, 0, 8.5, 1.7, 1.4, 3)
      for (const x of [-0.7, 0.7]) flat(k, x, 5.7, 0.55, 1.5, 1)
    })
}

function eastRange(k: Kit) {
  const back = 7.5,
    front = -0.35
  // Dining hall below its terrace.
  part(k, [end, 90.8], [front, back], foot, 8.2, brick, 'pavers:#b9aa94')
  for (let i = 0; i < 6; i++)
    on(k, end + 1.8 + i * 2.7, front, () => {
      glazing(k, 0, 0.9, 2.6, 1.75, [0.5], [0.7])
      glazing(k, 0, 4.6, 2.6, 3, [0.25, 0.5, 0.75], [0.78])
      panel(k, -1.35, 1.35, 2.75, 4.5, 'metal:#d5dad9', 0.05)
      for (const y of [3.1, 3.55, 4]) k.box(0, y, 0.06, 2.66, 0.04, 0.05, white)
    })
  face(k, [end, 90.8], front - 0.08, 7.75, 8.3, white)
  lid(k, [end, 90.8], [front - 0.08, front + 0.2], [8.3, 8.3], white)
  const rail = steps([end + 0.4, 90.4], 2.5)
  rail.slice(1).forEach((s, i) =>
    on(k, (s + rail[i]) / 2, front + 0.1, () => {
      for (const y of [8.6, 8.95, 9.3]) k.box(0, y, 0, 2.5, 0.045, 0.045, white)
      k.box(-1.22, 8.8, 0, 0.06, 1.05, 0.06, white)
    })
  )
  // Taller range behind, with a long window on the terrace and the plant on its roof.
  part(k, [end, 85.15], [back, 12.1], foot, 10.6, brick, 'matte:#8f908c')
  part(k, [76.4, 85.15], [12.1, 14.1], foot, 10.6, brick, 'matte:#8f908c')
  part(k, [85.15, 90.4], [back, 12.1], foot, 10.6, brick, 'matte:#8f908c')
  for (const s of [74.4, 77.4, 80.4, 83.4])
    on(k, s, back, () => glazing(k, 0, 8.7, 2.7, 1.35, [0.33, 0.67], []))
  part(k, [78, 86], [9.2, 12.6], 10.6, 11.8, white, 'metal:#a7acae')
  for (const [s, y] of [
    [81.2, 8.9],
    [80.2, 6.2],
    [81.4, 6.2],
    [83.8, 8.9],
    [83.8, 6.2],
  ])
    on(k, s, 14.1, () => porthole(k, 0, y), away)
  for (const [s, y] of [
    [87, 8.9],
    [89, 8.9],
    [87, 6.2],
    [89, 6.2],
    [87, 3],
  ])
    on(k, s, 12.1, () => porthole(k, 0, y), away)
  on(
    k,
    81.6,
    14.1,
    () => {
      glazing(k, 0, 0.12, 3.6, 3.3, [0.22, 0.5, 0.78], [0.7])
      k.box(0, 2.72, 0.7, 4.3, 0.18, 1.5, white)
    },
    away
  )
  on(k, 88.8, 12.1, () => k.box(0, 1.2, 0.03, 1.1, 2.1, 0.06, 'metal:#7d8488'), away)

  // Low store, then the walled yard.
  part(k, [90.4, 96.3], [front, 12], foot, 4.8, brick, 'matte:#8f908c')
  on(k, 93.4, 12, () => k.box(0, 1.4, 0.03, 2.6, 2.3, 0.06, 'metal:#7d8488'), away)
  const wall = (a: Vec2, b: Vec2) => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1])
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
      k.box(0, 1, -0.15, d, 3.2, 0.3, brick)
      k.box(0, 2.64, -0.15, d + 0.05, 0.08, 0.4, 'stone:#d8d2c4')
    })
  }
  const yard: Vec2[] = [
    [994.8, 358.4],
    [997.5, 358.8],
    [1000.7, 355],
    [997.4, 354.4],
    [999.5, 345.7],
    [993, 344.3],
    [992.2, 349.2],
  ]
  yard.slice(1).forEach((b, i) => wall(yard[i], b))
}

/** Rendered stair tower with the name and arms of the college. */
function tower(k: Kit) {
  const span: Span = [70.8, 76.4],
    top = 10.95,
    tint = 'metal:#aeb6ba'
  part(k, span, [10, 15.1], foot, top, render)
  slab(k, [70.42, 76.78], [9.6, 15.55], [11.3, 11.3], 0.34, roofing, 'metal:#c3cacf')
  const light = (k: Kit, l: number, r: number, low: number, high: number, posts: number[], rails: number[]) => {
    panel(k, l, r, low, high, glass, 0.02)
    for (const x of [l, ...posts, r]) k.box(x, (low + high) / 2, 0.03, 0.08, high - low, 0.07, tint)
    for (const y of [low, ...rails, high]) k.box((l + r) / 2, y, 0.03, r - l, 0.08, 0.07, tint)
  }
  on(
    k,
    73.6,
    15.1,
    () =>
      k.at(-3.37, 0, 0, 0, () => {
        light(k, 0.15, 5.25, 9.5, 10.85, [1.55, 4.75], [])
        light(k, 4.75, 5.25, 7, 9.5, [], [])
        light(k, 0.35, 1.65, 0.9, 7, [], [2.3, 3.8, 5.3])
        light(k, 4.8, 5.25, 4.3, 5.4, [], [])
        k.sign(3.4, 8.55, 0.03, 2.7, 0.46, 'HUGHES HALL', 'transparent', '#33393d', 0, {
          border: false,
          height: 0.78,
          weight: 600,
          font: 'Arial, sans-serif',
          pixelsPerMetre: 220,
        })
        // The arms, as simple blue, white and red shapes.
        const shield = (w: number, h: number, y: number, z: number, tint: string) => {
          panel(k, 3.4 - w / 2, 3.4 + w / 2, y, y + h, tint, z)
          k.tri([3.4 - w / 2, y, z], [3.4, y - 0.7 * w, z], [3.4 + w / 2, y, z], tint)
        }
        for (const s of [-1, 1]) {
          k.box(3.4 + s * 0.42, 7.05, 0.02, 0.2, 0.75, 0.05, '#2f6fae', 0, 0, s * 0.25)
          k.box(3.4 + s * 0.13, 7.86, 0.02, 0.15, 0.42, 0.05, '#2f6fae', 0, 0, -s * 0.3)
        }
        k.box(3.4, 7.5, 0.025, 0.36, 0.3, 0.06, '#8fa3b5')
        k.box(3.4, 7.92, 0.025, 0.15, 0.46, 0.06, '#2f6fae')
        shield(0.66, 0.42, 6.85, 0.06, '#eceae2')
        shield(0.5, 0.34, 6.88, 0.066, '#b83232')
        panel(k, 3.35, 3.45, 6.6, 7.22, '#eceae2', 0.072)
        panel(k, 3.15, 3.65, 6.98, 7.07, '#eceae2', 0.072)
        k.box(3.4, 6.24, 0.02, 0.85, 0.12, 0.04, '#d8d2bd')
      }),
    away
  )
  // Glass turns the corner towards the car park.
  on(k, span[0], 14.3, () => light(k, -0.7, 0.62, 0.4, 10.6, [], [2, 3.5, 5, 6.5, 8, 9.4]), -Math.PI / 2)
}

function grounds(k: Kit) {
  terrain(k, () => {
    const floor = (span: Span, [d, D]: Span, y: number, finish: string) => {
      const list = steps(span, 5)
      list
        .slice(1)
        .forEach((t, i) => k.convexGround([arc(list[i], D), arc(list[i], d), arc(t, d), arc(t, D)], y, finish))
    }
    floor([6.3, end], [-0.1, north], -0.03, 'asphalt:#9d948b')
    // The drive in front of the part west of the car park.
    floor([-0.5, 47.5], [north, north + 4.2], -0.038, 'asphalt:#ab9d94')
    // Three rows of timber seats face the pitch.
    const seats = steps([5, 60], 7)
    seats.slice(1).forEach((t, i) =>
      on(k, (t + seats[i]) / 2, 0, () => {
        const w = t - seats[i] - 0.08
        for (const [z, y] of [
          [0.45, 1.12],
          [1.25, 0.77],
          [2.05, 0.42],
        ]) {
          k.box(0, y, z, w, 0.07, 0.34, 'matte:#9a9184')
          for (const s of [-1, 1]) k.box(s * w * 0.32, y / 2 - 0.05, z, 0.08, y + 0.05, 0.3, 'matte:#7f776b')
        }
      })
    )
  })
}

const model: BuildingDetail = {
  id: 'w39185760',
  name: 'Fenners Building, Hughes Hall',
  view: [955, 345, 935, 356, 6],
  wall: brick,
  roof: roofing,
  eaves: 13.7,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 41) return false
    // The end wall of the main body, and the brick above the undercroft.
    gable(
      k,
      0,
      [
        [0, foot],
        [north, foot],
        [north, 8.5],
        [inner, 10.6],
        [inner, 14.5],
        [0, 13.7],
      ],
      brick,
      false
    )
    undercroft(k)
    cricketFront(k)
    northFront(k)
    westStair(k)
    linkRange(k)
    eastRange(k)
    tower(k)
    if (k.scope === 'district') grounds(k)
    return true
  },
}
export default model
