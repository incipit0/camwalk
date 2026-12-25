import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { type Kit, rigid } from '../kit'
import { yawOf } from '../streetPlan'
import { walkHeight } from '../walkHeight'
import { spray } from '../XuGarden'
import { archHead, both, brickwork, dress, red, weathered } from './selwynRange'

// Garden screen between F staircase and the Chapel, listed grade II.
// Historic England 1106253 gives Blomfield, 1882 to 1889. The college history
// gives T. H. Lyon and 1932. The screen is not in the survey, so its line
// follows the garden side of the two mapped borders and crosses w138996692
// where the steps start. Sizes were scaled from David Iliff's photograph.
// https://historicengland.org.uk/listing/the-list/list-entry/1106253
// https://commons.wikimedia.org/wiki/File:Selwyn_College_Old_Court,_Cambridge,_UK_-_Diliff_(crop_gate,_railings).jpg
const north: Vec2 = [-737.65, 304.9],
  south: Vec2 = [-739.85, 331.2]
/** Middle of the gateway in metres along the screen from its north end. */
const gate = 12.44
const span = Math.hypot(south[0] - north[0], south[1] - north[1])
const half = 1.27,
  clear = 0.62
const iron = 'enamel:#1f2322',
  white = '#e9e8e2'

export const screenLine = { north, south, gate, span, half, clear }

/** Scrollwork as one flat ribbon of short bars around an arc. */
function curl(
  k: Kit,
  x: number,
  y: number,
  r: number,
  from: number,
  to: number,
  inner = 1,
  width = 0.026,
  tint = iron
) {
  const n = Math.max(4, Math.ceil(Math.abs(to - from) / (r > 0.15 ? 0.52 : 0.7)))
  const at = (i: number) => {
    const t = i / n,
      a = from + (to - from) * t,
      d = r * (1 + (inner - 1) * t)
    return [x + d * Math.cos(a), y + d * Math.sin(a)]
  }
  for (let i = 0; i < n; i++) {
    const [a, b] = at(i),
      [c, d] = at(i + 1)
    k.box(
      (a + c) / 2,
      (b + d) / 2,
      0,
      Math.hypot(c - a, d - b) + 0.012,
      width,
      width,
      tint,
      0,
      0,
      Math.atan2(d - b, c - a)
    )
  }
}

function finial(k: Kit, x: number, y: number, h = 0.17) {
  // The plain bars need no collar at 0.14 m centres.
  if (h > 0.18) k.box(x, y - 0.012, 0, 0.055, 0.035, 0.055, white)
  k.cyl(x, y + h / 2, 0, 0.004, 0.026, h, white, 3)
}

function pier(k: Kit, x: number) {
  const w = 0.5
  k.box(x, 0.02, 0, w + 0.12, 0.6, w + 0.12, dress)
  k.box(x, 0.36, 0, w + 0.06, 0.09, w + 0.06, weathered)
  k.box(x, 1.78, 0, w, 2.85, w, dress)
  // A raised fillet around the sunk panel on each long face.
  for (const s of both) {
    for (const u of both) k.box(x + u * 0.17, 1.8, s * (w / 2 + 0.006), 0.026, 2.42, 0.014, weathered)
    for (const v of both) k.box(x, 1.8 + v * 1.2, s * (w / 2 + 0.006), 0.36, 0.026, 0.014, weathered)
  }
  for (const [y, h, d] of [
    [3.22, 0.07, 0.1],
    [3.3, 0.09, 0.2],
    [3.39, 0.09, 0.29],
  ])
    k.box(x, y, 0, w + d, h, w + d, dress)
  for (const [y, h, a, b] of [
    [3.47, 0.08, 0.17, 0.22],
    [3.55, 0.1, 0.065, 0.12],
    [3.68, 0.17, 0.23, 0.09],
    [3.785, 0.05, 0.255, 0.24],
    [3.9, 0.18, 0.07, 0.2],
    [4.06, 0.15, 0.05, 0.065],
    [4.15, 0.04, 0.1, 0.09],
  ])
    k.cyl(x, y, 0, a, b, h, weathered, 12)
  k.ball(x, 4.23, 0, 0.1, 0.12, 0.1, weathered)
}

function railing(k: Kit, a: number, b: number, standards: number[]) {
  const mid = (a + b) / 2,
    w = b - a
  for (const y of [0.16, 2.57, 2.72]) k.box(mid, y, 0, w, y > 2.6 ? 0.05 : 0.036, 0.05, iron)
  const n = Math.round(w / 0.142)
  for (let i = 0; i < n; i++) {
    const x = a + ((i + 0.5) * w) / n
    k.box(x, 1.24, 0, 0.022, 2.96, 0.022, iron)
    finial(k, x, 2.76)
  }
  for (const x of standards) {
    k.box(x, 1.32, 0, 0.044, 3.12, 0.044, iron)
    finial(k, x, 2.88, 0.27)
    for (const s of both) {
      const q = s > 0 ? 0 : Math.PI
      curl(k, x + s * 0.26, 2.81, 0.09, q - s * 2.4, q + s * 2.9, 0.45)
      curl(k, x + s * 0.02, 2.88, 0.27, q + s * 0.1, q + s * 1.45, 0.9)
      curl(k, x + s * 0.09, 2.36, 0.075, q - s * 2.6, q + s * 2.6, 0.5)
    }
    k.cyl(x, 2.12, 0, 0.035, 0.02, 0.14, white, 6)
  }
}

function gateway(k: Kit) {
  const inner = half - 0.25
  for (const y of [2.52, 2.62, 2.9]) k.box(0, y, 0, inner * 2, 0.036, 0.042, iron)
  for (const s of both) {
    // Fixed side panels, then one leaf pinned open towards the garden.
    for (const x of [clear + 0.02, clear + 0.14, clear + 0.27, inner - 0.02])
      k.box(s * x, 1.3, 0, x < clear + 0.1 ? 0.05 : 0.026, 2.6, x < clear + 0.1 ? 0.05 : 0.026, iron)
    for (const y of [0.1, 0.34]) k.box((s * (clear + inner)) / 2, y, 0, inner - clear, 0.036, 0.036, iron)
    curl(k, s * (clear + 0.2), 2.24, 0.085, 0, Math.PI * 2, 1, 0.02)
    k.cyl(s * (clear + 0.2), 2.06, 0, 0.034, 0.016, 0.2, white, 6)
    const q = s > 0 ? 0 : Math.PI
    // Spandrels of the shallow arch over the opening.
    curl(k, 0, 1.62, 0.9, Math.PI / 2, Math.PI / 2 - s * 0.76)
    curl(k, s * 0.48, 2.42, 0.08, q + s * 2.6, q - s * 2.6, 0.5)
    // Overthrow in three tiers rising to the middle finial.
    curl(k, s * 0.81, 2.98, 0.2, q - s * 0.9, q + s * 2.6, 0.62)
    curl(k, s * 0.42, 3.06, 0.19, q + s * 3, q - s * 1.9, 0.5)
    curl(k, s * 0.3, 3.24, 0.17, q - s * 0.2, q + s * 2.7, 0.55)
    curl(k, s * 0.17, 3.42, 0.2, q - s * 0.7, q + s * 2.1, 0.8)
    curl(k, s * 0.12, 3.2, 0.09, q + s * 2.8, q - s * 2.4, 0.5)
    curl(k, s * 0.42, 2.76, 0.068, 0, Math.PI * 2, 1, 0.034, white)
    for (const u of [0.18, 0.62]) k.box(s * u, 2.76, 0, 0.3, 0.02, 0.02, iron)
    // Hanging arc from the side standard to the central cusp.
    curl(k, s * 0.5, 3.2, 0.21, -0.05, -Math.PI + 0.05, 1, 0.032)
    curl(k, s * 0.15, 3.42, 0.17, s > 0 ? -0.9 : Math.PI + 0.9, Math.PI / 2 + s * 0.5, 1, 0.032)
    k.rod(s * 0.72, 2.9, 0, s * 0.72, 3.14, 0, 0.018, iron, 6)
    finial(k, s * 0.72, 3.18, 0.2)
  }
  curl(k, 0, 3.04, 0.095, 0, Math.PI * 2, 1, 0.036, white)
  k.rod(0, 3.14, 0, 0, 3.6, 0, 0.02, iron, 6)
  finial(k, 0, 3.64, 0.24)
  k.at(-clear + 0.02, 0, 0, Math.PI / 2 + 0.12, () => {
    const w = clear * 2 - 0.08
    for (const y of [0.12, 0.36, 2.02]) k.box(w / 2, y, 0, w, 0.036, 0.036, iron)
    for (let i = 0; i <= 8; i++)
      k.box((w * i) / 8, 1.07, 0, i % 8 ? 0.02 : 0.038, 1.95, i % 8 ? 0.02 : 0.038, iron)
  })
  k.box(0, -0.06, 0, inner * 2 + 0.3, 0.15, 0.62, 'stone:#d8cdb8')
}

/** Drawn with the district only. The gateway stays open along the path. */
export function gardenScreen(k: Kit, level: number) {
  if (k.scope === 'building') return
  const t = gate / span
  const centre: Vec2 = [north[0] + (south[0] - north[0]) * t, north[1] + (south[1] - north[1]) * t]
  const grade = walkHeight(...centre) - level
  k.at(centre[0], grade, centre[1], yawOf(north, south), () => {
    const start = -gate,
      end = span - gate
    for (const s of both) pier(k, s * half)
    railing(k, start + 0.24, -half - 0.24, [-half - 1.35, -half - 4.85, -half - 8.4])
    railing(k, half + 0.24, end - 1.2, [half + 1.35, half + 4.85, half + 8.4])
    for (const x of [start, end - 0.95]) {
      k.box(x, 1.3, 0, 0.48, 3.1, 0.48, 'brick:#d0b9a6')
      k.box(x, 2.88, 0, 0.58, 0.08, 0.58, 'brick:#85736c')
    }
    const close = end - 0.35
    for (const y of [1.0, 2.42]) k.box(close, y, 0, 0.75, 0.036, 0.036, iron)
    for (let i = 0; i < 6; i++) {
      k.box(close + (i - 2.5) * 0.13, 1.25, 0, 0.022, 2.55, 0.022, iron)
      finial(k, close + (i - 2.5) * 0.13, 2.55, 0.13)
    }
    gateway(k)
  })
  // Low strap leaves on the court side, taller shrubs behind.
  const random = rng(1106253)
  const green = ['#9fbf74', '#bcd08a', '#89a968'],
    dusk = ['#b98f7a', '#a4bd7c', '#c08a72']
  k.at(centre[0], 0, centre[1], yawOf(north, south), () => {
    for (let x = -gate + 0.5; x < span - gate - 1.4; x += 0.62) {
      if (Math.abs(x) < 1.5) continue
      const z = 0.55 + random(0.25),
        far = -0.75 - random(0.35)
      rigid(k, k.ground(x, z), () =>
        spray(k, random, [x, 0, z], 0.66 + random(0.24), Math.floor(x) % 5 === 0 ? dusk : green, 7)
      )
      // The taller shrubs stand clear of the gateway.
      if (Math.abs(x) > 2)
        rigid(k, k.ground(x, far), () => spray(k, random, [x, 0, far], 0.95 + random(0.45), green, 8))
    }
  })
}

// A garden wall with an arched iron gate fills the gap between C staircase and
// the entrance range. A lower wall runs in front of the west gable. Both show
// in N Chadwick's view of April 2016. Neither is mapped, so the 2 m strip
// between them and all sizes are estimates. The library path stays open.
// https://www.geograph.org.uk/photo/5011043
export const westWalls = {
  link: [
    [-802.2, 296.7],
    [-803.05, 298.9],
  ] as Vec2[],
  low: [
    [-804.0, 287.7],
    [-804.75, 297.2],
  ] as Vec2[],
}
export function westEnd(k: Kit, level: number) {
  if (k.scope === 'building') return
  const run = ([a, b]: Vec2[], paint: (w: number) => void) => {
    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2
    // Positive Z faces the car park, on the west.
    k.at(x, walkHeight(x, z) - level, z, yawOf(a, b), () => paint(Math.hypot(b[0] - a[0], b[1] - a[1])))
  }
  const cap = 'stone:#a89d8d'
  run(westWalls.link, (w) => {
    const top = 2.7,
      thick = 0.34,
      door = { x: 0.1, w: 0.92, sill: -0.25, head: 2.12 }
    for (const s of both)
      k.at(0, 0, (s * thick) / 2, s > 0 ? 0 : Math.PI, () => {
        const x = s * door.x
        brickwork(k, w, -0.25, top, top, [{ ...door, x }], red)
        archHead(k, x, 1.74, door.w, 0.34, 2.12, 0.012, thick / 2 + 0.02)
        for (const u of both) k.box(x + u * (door.w / 2 + 0.07), 0.95, 0.01, 0.14, 2.4, 0.04, dress)
        k.box(x, 2.18, 0.01, door.w + 0.32, 0.14, 0.05, dress)
      })
    for (const u of both) k.box(door.x + u * (door.w / 2 + 0.01), 0.75, 0, 0.02, 2, thick, dress)
    k.box(0, top + 0.05, 0, w, 0.1, thick + 0.12, cap)
    for (const y of [0.14, 1.12, 1.7]) k.box(door.x, y, 0, door.w - 0.06, 0.04, 0.03, iron)
    for (let i = 0; i < 9; i++)
      k.box(door.x + (i - 4) * 0.105, i % 8 ? 1.04 : 0.98, 0, 0.02, i % 8 ? 1.9 : 1.78, 0.02, iron)
  })
  run(westWalls.low, (w) => {
    k.box(0, 0.42, 0, w, 1.64, 0.24, red)
    k.box(0, -0.1, 0, w + 0.04, 0.6, 0.3, 'stone:#938d81')
    k.box(0, 1.29, 0, w + 0.08, 0.1, 0.34, cap)
    for (const u of both) k.box(u * (w / 2 - 0.12), 0.47, 0, 0.34, 1.74, 0.32, red)
    // Slatted bin beside the wall.
    k.box(1.1, 0.4, 0.42, 0.72, 0.72, 0.4, '#5d5548')
    for (let i = 0; i < 5; i++) k.box(1.1, 0.16 + i * 0.14, 0.63, 0.74, 0.07, 0.02, '#75695a')
    k.box(1.1, 0.79, 0.42, 0.8, 0.05, 0.48, '#4f483d')
  })
}
