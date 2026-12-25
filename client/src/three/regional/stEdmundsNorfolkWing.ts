import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { panel, type P3 } from './stEdmundsShell'
import {
  along,
  deck,
  downpipe,
  fill,
  glows,
  openWall,
  rect,
  ribbon,
  ridge,
  stoneCasement,
  stroke,
  tone,
  type Hole,
} from './stEdmundsNorfolkParts'

// The 1939-52 hall range runs north from the tower. Its 1993 end is buff brick.
// X is east and Z south on the range's axes, so wall positions are given in Z.
// The garden side is fitted to the photograph of autumn 2019, to about 20 cm.
const west = 44.5,
  east = 54.7,
  north = 2.3,
  joint = 17.45,
  end = 30.2,
  corner = 30.65,
  change = 7.05,
  eaves = 9.45,
  crown = 13.8,
  middle = (west + east) / 2,
  pitch = (crown - eaves) / (middle - west)
const storeys = [
  { s: 1.6, h: 1.9, transom: 1.25 },
  { s: 5.1, h: 1.15, transom: 0 },
  { s: 8.05, h: 1.1, transom: 0 },
]
const attic = { s: 10.45, h: 1.12 }
const zinc = '#8797a1',
  seam = '#64727b',
  weathered = 'portland:#8d887c'
/** Height of the main slates above X, on the garden side. */
const slates = (x: number) => eaves + (x - west) * pitch
type Bay = [z: number, w: number, lights: number]
const hall: Bay[] = [
  [18.5, 1.1, 2],
  [21.7, 2.4, 4],
  [25.55, 2.45, 4],
  [28.75, 1.1, 2],
]
const buttresses = [16.65, 19.65, 23.6, 27.45]

function buttress(k: Kit, x: number, finish: string, w = 0.95) {
  // Two set-offs. Drawn as wall faces so the bond matches the brick behind.
  for (const [low, high, out] of [
    [-0.45, 3.4, 0.36],
    [3.4, 6.35, 0.2],
  ]) {
    const path: Vec2[] = [
      [x - w / 2, 0],
      [x - w / 2, out],
      [x + w / 2, out],
      [x + w / 2, 0],
    ]
    along(k, path, (d) => rect(k, -d / 2, d / 2, low, high, finish))
    // Sloping cap stone with a square nose.
    const u = w / 2 + 0.04,
      z = out + 0.06,
      nose = high + 0.08,
      back = high + 0.28
    const at = (side: number, y: number, d: number): P3 => [x + side * u, y, d]
    panel(k, [at(-1, high - 0.02, z), at(1, high - 0.02, z), at(1, nose, z), at(-1, nose, z)], weathered)
    panel(k, [at(-1, nose, z), at(1, nose, z), at(1, back, 0), at(-1, back, 0)], weathered)
    panel(k, [at(1, high - 0.02, z), at(1, high - 0.02, 0), at(1, back, 0), at(1, nose, z)], weathered)
    panel(k, [at(-1, high - 0.02, 0), at(-1, high - 0.02, z), at(-1, nose, z), at(-1, back, 0)], weathered)
  }
}

/** Upright folds on a sheet-metal face, two triangles each. */
function folds(k: Kit, w: number, y0: number, y1: number, every: number, z = 0.006) {
  const n = Math.max(1, Math.round(w / every))
  for (let i = 1; i < n; i++) {
    const x = (i / n - 0.5) * w
    rect(k, x - 0.015, x + 0.015, y0, y1, seam, z)
  }
}
/** The same folds on both cheeks of a housing that runs back from the wall. */
function cheekFolds(k: Kit, w: number, d: number, y0: number, y1: number) {
  for (const side of [-1, 1])
    k.at((side * w) / 2, 0, -d / 2, (side * Math.PI) / 2, () => folds(k, d, y0, y1, 0.6))
}

/** Attic window with metal cheeks. It sits back up the slates, or on a brick front
 * in the 1993 end, where sheet metal fills the rest of `front`. */
function dormer(k: Kit, x: number, w: number, lights: number, s = 10.65, brick = '', front = w + 0.3) {
  const { h } = attic,
    z = brick ? -0.02 : -(s - 0.2 - eaves) / pitch,
    top = s + h + 0.06,
    back = -(top - eaves) / pitch - 0.1,
    metal = brick ? zinc : '#717d85'
  k.at(x, 0, z, 0, () => {
    const d = z - back,
      y0 = brick ? eaves - 0.2 : s - 0.35
    k.box(0, (y0 + top) / 2, -d / 2 - 0.02, front, top - y0, d, metal)
    if (brick) {
      rect(k, -front / 2 - 0.01, front / 2 + 0.01, y0, s, brick, 0.012)
      cheekFolds(k, front, d, s, top)
    } else k.box(0, s - 0.06, 0.02, w + 0.36, 0.1, 0.12, tone.timber)
    ribbon(k, 0, s, w, h, lights, true, 0.57, 1, glows(x, s))
    k.box(0, top + 0.04, -d / 2 + 0.12, front + 0.32, 0.1, d + 0.4, brick ? zinc : tone.lead)
    k.box(0, top - 0.02, 0.28, front + 0.3, 0.12, 0.07, tone.timber)
  })
}

/** Canted metal-capped bay rising through the eaves of the 1993 end. */
function bay(k: Kit, x: number, w: number, base: number, trim?: string) {
  const path: Vec2[] = [
    [-w / 2, 0],
    [-w / 2 + 0.5, 0.55],
    [w / 2 - 0.5, 0.55],
    [w / 2, 0],
  ]
  const top = attic.s + attic.h,
    cap = 12.25
  k.at(x, 0, 0, 0, () => {
    along(k, path, (d, i) => {
      let y = base
      for (const { s, h } of [storeys[1], storeys[2], attic]) {
        rect(k, -d / 2, d / 2, y, s, tone.buff)
        const lit = glows(x, s)
        ribbon(k, 0, s, d, h, i === 1 ? 4 : 1, true, 0.57, 1, lit)
        // Net curtains hang behind the middle lights of two floors.
        if (i === 1 && !lit && s !== storeys[2].s)
          rect(k, -d / 4, d / 4, s + 0.09, s + h - 0.09, tone.curtain, 0.024)
        y = s + h
      }
      if (trim) k.box(0, base + 0.03, 0, d + 0.02, 0.07, 0.05, trim)
      k.box(0, (top + cap) / 2, 0.03, d + 0.05, cap - top, 0.1, zinc)
      folds(k, d, top, cap, 0.42, 0.084)
    })
    deck(k, path, cap, zinc)
    deck(k, path, base, trim ?? tone.buff, true)
    const d = (cap - eaves) / pitch + 0.1
    k.box(0, (eaves - 0.2 + cap) / 2, -d / 2, w, cap - eaves + 0.2, d, zinc)
    cheekFolds(k, w, d, attic.s, cap)
  })
}

function sideWall(k: Kit, sign: number) {
  // Positive sign faces west. Mirroring X keeps one table for both sides.
  const at = (z: number) => sign * z
  const span = (a: number, b: number): Vec2 => (sign > 0 ? [a, b] : [-b, -a])
  const holes: Hole[] = []
  const stone: Bay[] = sign > 0 ? hall : [...hall, [15.45, 0.95, 2]]
  for (const [z, w, lights] of stone)
    for (const { s, h, transom } of storeys) {
      holes.push({ x: at(z), s, w, h })
      stoneCasement(k, at(z), s, w, h, lights, transom)
    }
  const [a, b] = span(joint, sign > 0 ? corner : end),
    [c, d] = span(north, joint)
  openWall(k, a, b, -0.5, change, holes, tone.mottled)
  openWall(k, a, b, change, eaves, holes, tone.brown)
  openWall(k, c, d, -0.3, eaves, holes, tone.buff)
  for (const z of buttresses) buttress(k, at(z), z < joint ? tone.buff : tone.mottled)
  for (const [z, w, lights] of hall) dormer(k, at(z), Math.min(w, 1.75), lights === 4 ? 3 : 2)
  downpipe(k, [
    [at(joint), eaves - 0.25],
    [at(joint), 0.4],
  ])
}

/** Rounded stair turret with an outside flight to the door on its half landing. */
function turret(k: Kit) {
  const x = 7.2,
    r = 1.35,
    top = 10.7,
    coping = 'brick:#c9a08c',
    plank = '#5b3426',
    high = 2.75
  const path = Array.from({ length: 8 }, (_, i): Vec2 => {
    const a = Math.PI * (1 - i / 7)
    return [Math.cos(a) * r, Math.sin(a) * r]
  })
  k.at(x, 0, 0, 0, () => {
    along(k, path, (w, i) => {
      rect(k, -w / 2, w / 2, -0.2, top, tone.buff)
      k.box(0, top + 0.04, -0.06, w + 0.05, 0.12, 0.2, coping)
      if (i !== 3) return
      for (const s of [6.85, 9.52]) {
        k.box(0, s + 0.28, 0.01, 0.56, 0.58, 0.06, tone.timber)
        k.box(0, s + 0.28, 0.035, 0.42, 0.44, 0.03, tone.glass)
      }
    })
    deck(k, path, top, tone.lead)
    k.box(0, top - 0.9, -0.95, 2.6, 1.8, 1.9, tone.buff)
    // Arched plank door above the landing.
    const z = r * Math.cos(Math.PI / 14),
      spring = high + 1.95
    k.box(0, high + 0.97, z + 0.02, 0.88, 1.95, 0.07, plank)
    for (let i = 0; i < 6; i++) {
      const p = (n: number): P3 => {
        const a = (n * Math.PI) / 6
        return [Math.cos(a) * 0.44, spring + Math.sin(a) * 0.42, z + 0.055]
      }
      k.tri([0, spring, z + 0.055], p(i), p(i + 1), plank)
    }
    for (const u of [-0.24, 0, 0.24]) k.box(u, high + 1.15, z + 0.058, 0.014, 2.2, 0.01, '#2b1a14')
  })
  // Solid brick landing and flight, with a parapet on the garden side.
  const out = 2.5,
    inner = 1.15,
    from = 5.9,
    turn = 8.13,
    foot = 10.55,
    ground = 0.75,
    rail = 0.85,
    n = 11,
    low = ground - 0.5,
    rise = (high - ground) / n,
    run = (foot - turn) / n
  k.box((from + turn) / 2, (high + low) / 2, (out + 0.6) / 2, turn - from, high - low, out - 0.6, tone.buff)
  for (let i = 0; i < n - 1; i++) {
    const y = high - (i + 1) * rise
    k.box(turn + (i + 0.5) * run, (y + low) / 2, (out + inner) / 2, run, y - low, out - inner, 'stock:#d9c4a4')
  }
  k.at(0, 0, out, 0, () => {
    fill(
      k,
      [
        [from, low, high + rail],
        [turn, low, high + rail],
        [foot, low, ground + rail],
      ],
      tone.buff,
      0.02
    )
    k.box(7.35, 1.85, 0.025, 0.17, 0.22, 0.02, tone.stone)
  })
  k.box((from + turn) / 2, high + rail / 2, out - 0.1, turn - from, rail, 0.22, tone.buff)
  k.box((from + turn) / 2, high + rail + 0.04, out - 0.1, turn - from + 0.05, 0.09, 0.3, coping)
  k.box(from + 0.11, high + rail / 2, (out + 0.9) / 2, 0.22, rail, out - 0.9, tone.buff)
  k.box(from + 0.11, high + rail + 0.04, (out + 0.9) / 2, 0.3, 0.09, out - 0.9, coping)
  const slope = Math.atan2(ground - high, foot - turn),
    length = Math.hypot(high - ground, foot - turn),
    mid = (high + ground + rail) / 2
  k.box((turn + foot) / 2, mid, out - 0.1, length, rail * Math.cos(slope), 0.22, tone.buff, 0, 0, slope)
  k.box((turn + foot) / 2, mid + rail / 2 + 0.03, out - 0.1, length + 0.05, 0.09, 0.3, coping, 0, 0, slope)
  k.box(foot + 0.12, ground + rail / 2, out - 0.1, 0.36, rail + 0.4, 0.36, tone.buff)
  k.box(foot + 0.12, ground + rail + 0.24, out - 0.1, 0.42, 0.09, 0.42, coping)
}

function westSide(k: Kit) {
  k.at(west, 0, 0, -Math.PI / 2, () => {
    sideWall(k, 1)
    for (const z of [15.05, 10.1, 4.2]) bay(k, z, z < 5 ? 2.35 : 2.6, 2.75)
    ribbon(k, 4.2, 1.45, 2.2, 1.25, 4, true)
    ribbon(k, 12.4, 8.05, 0.55, 1.1, 1, true, 0.62, 0)
    dormer(k, 12.45, 0.55, 1, attic.s, tone.buff, 1.46)
    turret(k)
    for (const [z, foot] of [
      [5.62, 3.75],
      [8.68, 1],
    ])
      downpipe(k, [
        [z, eaves - 0.25],
        [z, foot],
      ])
  })
  backStair(k)
}

// The back stair steps in beside the range below the main slates. A flat-roofed
// brick closet fills the corner behind it.
const stairWall = 45.5,
  closet = 46,
  stairEnd = 33.5,
  corridor = 34.55,
  stairEaves = slates(stairWall)
function backStair(k: Kit) {
  const path: Vec2[] = [
    [west, corner],
    [stairWall, corner],
    [stairWall, stairEnd],
    [closet, stairEnd],
    [closet, corridor],
  ]
  const top = [11.85, 12.15]
  along(k, path, (w, i) => {
    const holes: Hole[] = []
    if (i === 1) for (const s of [4.95, 8]) holes.push({ x: -0.6, s, w: 1.12, h: 1.13 })
    if (i === 3) for (const s of [4.8, 7.8, 10.53]) holes.push({ x: 0.1, s, w: 0.56, h: 1.08 })
    const lights = i === 1 ? 2 : 1
    if (i === 0) {
      fill(
        k,
        [
          [-w / 2, -0.4, eaves],
          [w / 2, -0.4, stairEaves],
        ],
        tone.mottled
      )
      return
    }
    openWall(k, -w / 2, w / 2, -0.4, i === 3 ? top[0] : stairEaves, holes, tone.mottled)
    for (const o of holes) {
      k.at(0, 0, -0.13, 0, () => ribbon(k, o.x, o.s, o.w, o.h, lights, true, 0.64, lights - 1))
      k.box(o.x, o.s - 0.05, 0.02, o.w + 0.16, 0.09, 0.16, tone.stone)
    }
    if (i === 1) {
      // Two hoppers gather the waste pipes, which pass above the window heads.
      const stack = 0.92
      downpipe(k, [
        [stack, 9.1],
        [stack, 3.3],
      ])
      k.box(stack, 5.88, 0.13, 0.27, 0.24, 0.2, tone.iron)
      for (const [x, y, end] of [
        [-0.35, 9.82, 9.3],
        [-1.3, 9.5, 9.25],
        [-1.3, 7.15, 6.05],
      ])
        k.rod(x, y, 0.1, stack, end, 0.1, 0.035, tone.iron, 6)
    }
    if (i !== 3) return
    k.tri([-w / 2, top[0], 0], [w / 2, top[0], 0], [-w / 2, top[1], 0], tone.mottled)
    k.rod(-w / 2, top[1] + 0.03, 0.02, w / 2, top[0] + 0.03, 0.02, 0.06, tone.iron, 6)
  })
  // Brick above the slates on one side of the closet and above the range on the other.
  const meet = west + (top[1] - eaves) / pitch,
    wall = 48.5
  k.at(0, 0, stairEnd, Math.PI, () =>
    fill(
      k,
      [
        [-meet, top[1], top[1]],
        [-closet, slates(closet), top[1]],
      ],
      tone.brown
    )
  )
  k.at(0, 0, corridor, 0, () => rect(k, closet, wall, 6.8, top[0], tone.brown))
  k.at(0, 0, stairEnd, 0, () =>
    k.tri([meet, top[1], 0], [wall, top[1], 0], [wall, slates(wall), 0], tone.brown)
  )
  panel(
    k,
    [
      [closet, top[0], corridor],
      [wall, top[0], corridor],
      [wall, top[1], stairEnd],
      [closet, top[1], stairEnd],
    ],
    tone.lead
  )
  // Metal flashing where the slates meet the stair block.
  k.box(wall - 0.07, slates(wall) + 0.03, (end + stairEnd) / 2, 0.18, 0.22, stairEnd - end, zinc)
  k.at(west, 0, 0, -Math.PI / 2, () => dormer(k, 31.7, 1.15, 2, 10.87))
}

function eastSide(k: Kit) {
  k.at(east, 0, 0, Math.PI / 2, () => {
    sideWall(k, -1)
    for (const z of [12.3, 7.25, 4.05]) bay(k, -z, 2.65, 3.9, '#d8d3c6')
    for (const { s, h } of storeys.slice(1)) ribbon(k, -9.8, s, 0.5, h, 1, true, 0.62, 0)
    dormer(k, -9.8, 0.6, 1, attic.s, tone.buff, 1.15)
    dormer(k, -15.45, 1.3, 2, attic.s, tone.buff, 1.75)
    buttress(k, -14.35, tone.buff, 0.75)
    for (const z of [10.55, 9.05, 5.65]) buttress(k, -z, tone.buff, 0.5)
    // Dark sheet-metal housings below two of the bays, folded like a screen.
    const screen = [-1.15, -0.58, 0, 0.58, 1.15].map((x, i): Vec2 => [x, i % 2 ? 0.55 : 0.42])
    for (const z of [12.1, 7.1])
      k.at(-z, 0, 0, 0, () => {
        k.box(0, 2.35, 0.2, 2.3, 1.3, 0.42, '#33393c')
        along(k, screen, (w, i) => rect(k, -w / 2, w / 2, 1.7, 3, i % 2 ? '#2b3033' : '#3d4448'))
        for (const y of [1.7, 3]) deck(k, screen, y, '#33393c', y < 2)
      })
    for (const [z, foot] of [
      [13.75, 0.6],
      [8.75, 0.6],
      [5.65, 6.65],
    ])
      downpipe(k, [
        [-z, eaves - 0.25],
        [-z, foot],
      ])
  })
}

/** No photograph shows this end. One modest window per floor is assumed. */
function northEnd(k: Kit) {
  k.at(middle, 0, north, Math.PI, () => {
    const w = (east - west) / 2
    rect(k, -w, w, -0.3, eaves, tone.buff)
    for (const { s, h } of storeys.slice(1)) ribbon(k, 0, s, 1.2, h, 2, true)
    k.box(0, eaves - 0.16, 0.14, 2 * w + 0.4, 0.14, 0.18, tone.iron)
  })
  const low = 2.7,
    high = 4,
    a = 44.8,
    b = 54.4,
    n = 0.1
  along(
    k,
    [
      [b, north],
      [b, n],
      [a, n],
      [a, north],
    ],
    (w, i) =>
      fill(
        k,
        [
          [-w / 2, -0.3, i === 0 ? high : low],
          [w / 2, -0.3, i === 2 ? high : low],
        ],
        tone.buff
      )
  )
  panel(
    k,
    [
      [b + 0.15, low - 0.05, n - 0.15],
      [a - 0.15, low - 0.05, n - 0.15],
      [a - 0.15, high + 0.05, north],
      [b + 0.15, high + 0.05, north],
    ],
    tone.greenSlate
  )
}

export function hallWing(k: Kit) {
  westSide(k)
  eastSide(k)
  northEnd(k)
  const lap = 0.28,
    e = eaves - lap * pitch,
    w = west - lap,
    r = east + lap,
    n = north - lap,
    hip = 5.9,
    s = corner + 0.08
  panel(
    k,
    [
      [w, e, n],
      [w, e, s],
      [middle, crown, s],
      [middle, crown, hip],
    ],
    tone.greenSlate
  )
  // The same slope runs on above the back stair, with its eaves higher up.
  const x = stairWall - 0.2,
    y = slates(x)
  panel(
    k,
    [
      [x, y, s],
      [x, y, stairEnd],
      [middle, crown, stairEnd],
      [middle, crown, s],
    ],
    tone.greenSlate
  )
  k.box(x + 0.05, y - 0.03, (s + stairEnd) / 2, 0.16, 0.18, stairEnd - s + 0.06, tone.iron)
  panel(
    k,
    [
      [r, e, end],
      [r, e, n],
      [middle, crown, hip],
      [middle, crown, end],
    ],
    tone.greenSlate
  )
  panel(
    k,
    [
      [r, e, n],
      [w, e, n],
      [middle, crown, hip],
    ],
    tone.greenSlate
  )
  for (const x of [w, r]) k.rod(x, e + 0.04, n, middle, crown + 0.04, hip, 0.09, tone.ridge, 6)
  ridge(k, [middle, crown, hip], [middle, crown, end + 0.1], false)
  // Eaves board and gutter.
  k.box(w + 0.06, e - 0.02, (n + s) / 2, 0.16, 0.16, s - n, tone.iron)
  k.box(r - 0.06, e - 0.02, (n + end) / 2, 0.16, 0.16, end - n, tone.iron)
}

/** Single-storey link in the corner beside the Millennium Garden. */
export function gardenLink(k: Kit) {
  const a = 30.8,
    b = 46,
    n = 31.2,
    s = 34.55,
    top = 3.5
  along(
    k,
    [
      [west, n],
      [a, n],
      [a, s],
    ],
    (w, i) => {
      // The west pair is photographed. The north row repeats it at even bays.
      const windows: Bay[] = i
        ? [
            [-1.1, 0.62, 1],
            [0.62, 1.5, 3],
          ]
        : [-5, -1.7, 1.7, 5].map((x): Bay => [x, 1.9, 4])
      const holes = windows.map(([x, w]): Hole => ({ x, s: 0.6, w, h: 2.15 }))
      openWall(k, -w / 2, w / 2, -0.4, top, holes, tone.mottled)
      windows.forEach(([x, w, lights]) => stoneCasement(k, x, 0.6, w, 2.15, lights, 1.5))
      k.box(0, top + 0.05, -0.09, w + 0.1, 0.11, 0.34, tone.stone)
      k.box(0, 0.35, 0.03, w, 0.09, 0.08, tone.stone)
    }
  )
  deck(
    k,
    [
      [a, s],
      [b, s],
      [b, n],
      [a, n],
    ],
    3.2,
    '#5f6365'
  )
  k.box((b + west) / 2, 1.5, n + 0.02, b - west, 3.4, 0.1, tone.mottled)
}
