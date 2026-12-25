import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { panel } from './stEdmundsShell'
import {
  along,
  deck,
  downpipe,
  fill,
  openWall,
  rect,
  ribbon,
  ridge,
  stoneCasement,
  tone,
  type Hole,
} from './stEdmundsNorfolkParts'

// The 1939-52 hall range runs north from the tower. Its 1993 end is buff brick.
// X is east and Z south on the range's axes, so wall positions are given in Z.
const west = 44.5,
  east = 54.7,
  north = 2.3,
  joint = 17.45,
  end = 30.2,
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
    [-0.45, 3.65, 0.36],
    [3.65, 6.4, 0.2],
  ]) {
    const path: Vec2[] = [
      [x - w / 2, 0],
      [x - w / 2, out],
      [x + w / 2, out],
      [x + w / 2, 0],
    ]
    along(k, path, (d) => rect(k, -d / 2, d / 2, low, high, finish))
    k.box(x, high + 0.05, out / 2 + 0.01, w + 0.06, 0.12, out + 0.06, tone.stone, 0.22)
  }
}

/** Lead-cheeked attic window set back up the slates. */
function dormer(k: Kit, x: number, w: number, lights: number, brick = '') {
  const { s, h } = attic,
    front = brick ? -0.02 : -(s - 0.2 - eaves) / pitch,
    top = s + h + 0.06,
    back = -(top - eaves) / pitch - 0.1
  k.at(x, 0, front, 0, () => {
    const d = front - back,
      y0 = brick ? eaves - 0.2 : s - 0.35
    k.box(0, (y0 + top) / 2, -d / 2 - 0.02, w + 0.3, top - y0, d, tone.lead)
    if (brick) rect(k, -w / 2 - 0.16, w / 2 + 0.16, y0, s, brick, 0.012)
    else k.box(0, s - 0.06, 0.02, w + 0.36, 0.1, 0.12, tone.lead)
    ribbon(k, 0, s, w, h, lights)
    k.box(0, top + 0.04, -d / 2 + 0.12, w + 0.62, 0.1, d + 0.4, tone.lead)
    k.box(0, top - 0.02, 0.28, w + 0.6, 0.12, 0.07, tone.timber)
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
        ribbon(k, 0, s, d, h, i === 1 ? 4 : 1)
        y = s + h
      }
      if (trim) k.box(0, base + 0.03, 0, d + 0.02, 0.07, 0.05, trim)
      k.box(0, (top + cap) / 2, 0.02, d + 0.03, cap - top, 0.08, tone.lead)
      for (const t of [-0.25, 0.25])
        if (i === 1) k.box(t * d, (top + cap) / 2, 0.065, 0.03, cap - top, 0.02, tone.lead)
    })
    deck(k, path, cap, tone.lead)
    deck(k, path, base, trim ?? tone.buff, true)
    const d = (cap - eaves) / pitch + 0.1
    k.box(0, (eaves - 0.2 + cap) / 2, -d / 2, w, cap - eaves + 0.2, d, tone.lead)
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
  const [a, b] = span(joint, end),
    [c, d] = span(north, joint)
  openWall(k, a, b, -0.5, 6.6, holes, tone.mottled)
  openWall(k, a, b, 6.6, eaves, holes, tone.brown)
  openWall(k, c, d, -0.3, eaves, holes, tone.buff)
  for (const z of buttresses) buttress(k, at(z), z < joint ? tone.buff : tone.mottled)
  for (const [z, w, lights] of hall) dormer(k, at(z), Math.min(w, 1.75), lights === 4 ? 3 : 2)
  downpipe(k, [
    [at(joint), eaves - 0.25],
    [at(joint), 0.4],
  ])
}

/** Rounded stair turret with an outside flight to its first-floor door. */
function turret(k: Kit) {
  const x = 7.2,
    r = 1.35,
    top = 11
  const path = Array.from({ length: 8 }, (_, i): Vec2 => {
    const a = Math.PI * (1 - i / 7)
    return [Math.cos(a) * r, Math.sin(a) * r]
  })
  k.at(x, 0, 0, 0, () => {
    along(k, path, (w, i) => {
      rect(k, -w / 2, w / 2, -0.2, top, tone.buff)
      k.box(0, top + 0.04, -0.06, w + 0.05, 0.12, 0.2, 'stock:#cdb491')
      if (i !== 3) return
      for (const s of [7.1, 9.75]) {
        k.box(0, s + 0.25, 0.01, 0.5, 0.52, 0.06, tone.timber)
        k.box(0, s + 0.25, 0.035, 0.38, 0.4, 0.03, tone.glass)
      }
    })
    deck(k, path, top, tone.lead)
    k.box(0, 10.1, -0.95, 2.6, 1.8, 1.9, tone.buff)
    // Arched plank door above the landing.
    const z = r * Math.cos(Math.PI / 14),
      floor = 3.7
    k.box(0, floor + 0.86, z + 0.02, 0.94, 1.72, 0.07, '#5b3426')
    for (let i = 0; i < 6; i++) {
      const p = (n: number): [number, number, number] => {
        const a = (n * Math.PI) / 6
        return [Math.cos(a) * 0.47, floor + 1.72 + Math.sin(a) * 0.3, z + 0.055]
      }
      k.tri([0, floor + 1.72, z + 0.055], p(i), p(i + 1), '#5b3426')
    }
    for (const u of [-0.24, 0, 0.24]) k.box(u, floor + 0.9, z + 0.058, 0.014, 1.75, 0.01, '#2b1a14')
  })
  // Solid brick landing and flight, with a parapet on the garden side.
  const out = 2.5,
    inner = 1.15,
    from = 5.95,
    turn = 8.15,
    foot = 11.8,
    ground = 0.55,
    high = 3.7,
    n = 14
  const rail = 0.95
  k.box(
    (from + turn) / 2,
    (high + ground) / 2 - 0.2,
    (out + 0.6) / 2,
    turn - from,
    high - ground + 0.4,
    out - 0.6,
    tone.buff
  )
  for (let i = 0; i < n; i++) {
    const run = (foot - turn) / n,
      y = high - ((i + 1) * (high - ground - 0.25)) / n
    k.box(
      turn + (i + 0.5) * run,
      (y + ground) / 2 - 0.2,
      (out + inner) / 2,
      run,
      y - ground + 0.4,
      out - inner,
      'stock:#d9c4a4'
    )
  }
  k.at(0, 0, out, 0, () => {
    const low = ground - 0.4
    fill(
      k,
      [
        [from, low, high + rail],
        [turn, low, high + rail],
        [foot, low, ground + 0.25 + rail],
      ],
      tone.buff,
      0.02
    )
  })
  const slope = Math.atan2(-(high - ground - 0.25), foot - turn),
    run = Math.hypot(high - ground - 0.25, foot - turn)
  k.box((from + turn) / 2, high + rail / 2, out - 0.1, turn - from, rail, 0.22, tone.buff)
  k.box((from + turn) / 2, high + rail + 0.04, out - 0.1, turn - from + 0.05, 0.09, 0.3, 'stock:#cdb491')
  k.box(from + 0.11, high + rail / 2, (out + 0.9) / 2, 0.22, rail, out - 0.9, tone.buff)
  const mid = (high + ground + 0.25) / 2 + rail / 2
  k.box((turn + foot) / 2, mid, out - 0.1, run, rail * Math.cos(slope), 0.22, tone.buff, 0, 0, slope)
  k.box(
    (turn + foot) / 2,
    mid + rail / 2 + 0.03,
    out - 0.1,
    run + 0.05,
    0.09,
    0.3,
    'stock:#cdb491',
    0,
    0,
    slope
  )
  k.box(foot + 0.12, ground + 0.45, out - 0.1, 0.36, 1.7, 0.36, tone.buff)
}

function westSide(k: Kit) {
  k.at(west, 0, 0, -Math.PI / 2, () => {
    sideWall(k, 1)
    for (const z of [15.05, 10.1, 4.2]) bay(k, z, z < 5 ? 2.35 : 2.6, 2.75)
    ribbon(k, 4.2, 1.45, 2.2, 1.25, 4)
    ribbon(k, 12.55, 8.05, 0.55, 1.1, 1)
    dormer(k, 12.55, 1.05, 2, tone.buff)
    turret(k)
  })
  // The back stair steps in beside the range. Its windows are plain sashes.
  const path: Vec2[] = [
    [west, end],
    [45, end],
    [45, 33],
    [46, 33],
    [46, 34.55],
  ]
  along(k, path, (w, i) => {
    const holes: Hole[] = []
    if (i === 1) for (const s of [5.1, 8.05]) holes.push({ x: 0, s, w: 0.85, h: 1.05 })
    if (i === 3) for (const s of [5.6, 8.05]) holes.push({ x: 0, s, w: 0.6, h: 1.05 })
    openWall(k, -w / 2, w / 2, -0.4, eaves + [0, 0.35, 0.35, 1.15][i], holes, tone.mottled)
    for (const o of holes) {
      k.box(o.x, o.s + o.h / 2, -0.1, o.w, o.h, 0.06, '#6b6a63')
      k.box(o.x, o.s + o.h / 2, -0.065, o.w - 0.12, o.h - 0.12, 0.03, tone.glass)
      k.box(o.x, o.s + o.h / 2, -0.045, o.w - 0.06, 0.05, 0.03, tone.white)
      k.box(o.x, o.s - 0.05, 0.02, o.w + 0.2, 0.09, 0.16, tone.stone)
    }
    if (i === 1) {
      downpipe(k, [
        [1.2, eaves - 0.3],
        [1.2, 3.3],
      ])
      for (const y of [8.9, 6])
        downpipe(
          k,
          [
            [-1, y],
            [1.2, y - 0.6],
          ],
          false
        )
    }
  })
  k.at(west, 0, 0, -Math.PI / 2, () => dormer(k, 31.65, 1.15, 2))
}

function eastSide(k: Kit) {
  k.at(east, 0, 0, Math.PI / 2, () => {
    sideWall(k, -1)
    for (const z of [12.3, 7.25, 4.05]) bay(k, -z, 2.65, 3.9, '#d8d3c6')
    for (const { s, h } of storeys.slice(1)) ribbon(k, -9.8, s, 0.5, h, 1)
    dormer(k, -9.8, 0.9, 2, tone.buff)
    dormer(k, -15.45, 1.7, 3, tone.buff)
    buttress(k, -14.35, tone.buff, 0.75)
    for (const z of [10.55, 9.05]) buttress(k, -z, tone.buff, 0.5)
    // Louvred metal housings below two of the bays.
    for (const z of [12.1, 7.1]) {
      k.box(-z, 2.35, 0.27, 2.3, 1.3, 0.5, '#4c5457')
      for (let i = 0; i < 6; i++) k.box(-z, 1.82 + i * 0.21, 0.53, 2.24, 0.035, 0.05, '#6d7578')
    }
    for (const z of [13.75, 8.75])
      downpipe(k, [
        [-z, eaves - 0.25],
        [-z, 0.6],
      ])
  })
}

/** No photograph shows this end. One modest window per floor is assumed. */
function northEnd(k: Kit) {
  k.at(middle, 0, north, Math.PI, () => {
    const w = (east - west) / 2
    rect(k, -w, w, -0.3, eaves, tone.buff)
    for (const { s, h } of storeys.slice(1)) ribbon(k, 0, s, 1.2, h, 2)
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
    s = 34.55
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
  // Eaves board and gutter, and a boarded soffit over the back stair.
  k.box(w + 0.06, e - 0.02, (n + s) / 2, 0.16, 0.16, s - n, tone.iron)
  k.box(r - 0.06, e - 0.02, (n + end) / 2, 0.16, 0.16, end - n, tone.iron)
  deck(
    k,
    [
      [w, s],
      [46, s],
      [46, end],
      [w, end],
    ],
    e - 0.06,
    '#3b332e',
    true
  )
  // Close the roof where it stands above the older slates.
  k.at(0, 0, s, 0, () => {
    const y = (x: number) => eaves + (x - west) * pitch
    fill(
      k,
      [
        [w, e - 0.06, e],
        [46, 7, y(46)],
        [49.5, 7, y(49.5)],
      ],
      tone.brown
    )
  })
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
