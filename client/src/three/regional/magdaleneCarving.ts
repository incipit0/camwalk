import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { plate, rect } from './magdaleneRiver'

// Carved work on the west front of the Pepys Building. Every piece is a
// small turned or cut block, so the relief keeps its own light and shade.
// Scale and layout come from square-on photographs by The wub (2024) and
// Jorge Royan (2010). The leaves and fruit are simplified.
export const ketton = 'portland:#ede6d3',
  carved = 'portland:#e4dac6',
  hollow = 'portland:#b5a88f'
const sides = [-1, 1]

// A tapering scroll. One turn and a half reads as a closed eye.
function volute(k: Kit, x: number, y: number, r: number, start: number, turn: number, z: number) {
  const steps = 14,
    sweep = Math.PI * 2.9
  const at = (i: number): Vec2 => {
    const t = i / steps,
      a = start + turn * sweep * t,
      d = r * (1 - 0.86 * t)
    return [x + d * Math.cos(a), y + d * Math.sin(a)]
  }
  for (let i = 0; i < steps; i++) {
    const [a, b] = at(i),
      [c, d] = at(i + 1)
    const thick = 0.075 - 0.035 * (i / steps)
    k.box(
      (a + c) / 2,
      (b + d) / 2,
      z,
      Math.hypot(c - a, d - b) + thick * 0.5,
      thick,
      0.1 - 0.03 * (i / steps),
      carved,
      0,
      0,
      Math.atan2(d - b, c - a)
    )
  }
  k.ball(x, y, z + 0.01, r * 0.2, r * 0.2, 0.06, carved)
}

// A leaf which curls over at its tip, with its foot at (x, y).
function leaf(k: Kit, x: number, y: number, angle: number, length: number, z: number, w = 0.055, curl = 0.9) {
  const steps = 4
  let u = x,
    v = y,
    a = angle
  for (let i = 0; i < steps; i++) {
    const run = (length / steps) * 1.12,
      t = (i + 0.5) / steps
    const c = u + (Math.cos(a) * run) / 2,
      d = v + (Math.sin(a) * run) / 2
    k.box(c, d, z + 0.012 * i, run * 1.25, w * (2.1 - 1.5 * t), 0.085 - 0.03 * t, carved, 0, 0, a)
    u += Math.cos(a) * run
    v += Math.sin(a) * run
    a += (curl * (0.4 + t)) / steps
  }
}

/** Acanthus in the corner above one side of an arch. `s` is +1 for the left. */
export function spandrel(k: Kit, x: number, y: number, s: number, z: number) {
  const turn = (a: number) => (s > 0 ? a : Math.PI - a)
  const u = (d: number) => x + s * d
  volute(k, u(0.27), y - 0.25, 0.2, turn(1.6), -s, z)
  volute(k, u(0.66), y - 0.15, 0.115, turn(-2.4), s, z)
  volute(k, u(0.12), y - 0.62, 0.095, turn(1.2), -s, z)
  for (const [a, b, angle, length] of [
    [0.77, 0.12, 0.05, 0.3],
    [0.82, 0.2, -0.35, 0.2],
    [0.5, 0.08, 0.35, 0.2],
    [0.45, 0.33, -0.55, 0.22],
    [0.07, 0.08, 0.6, 0.18],
    [0.04, 0.4, 1.3, 0.24],
    [0.2, 0.52, -0.9, 0.2],
    [0.09, 0.72, -1.45, 0.3],
    [0.16, 0.74, -1.15, 0.2],
  ])
    leaf(k, u(a), y - b, turn(angle), length, z, 0.055, -s * 1.3)
}

/** The shield and leaves in the valley between a pair of arches. */
export function valley(k: Kit, x: number, y: number, z: number) {
  k.ball(x, y - 0.33, z - 0.01, 0.15, 0.21, 0.09, carved)
  k.ball(x, y - 0.33, z + 0.05, 0.1, 0.15, 0.05, ketton)
  k.box(x, y - 0.07, z, 0.36, 0.05, 0.1, carved)
  k.cyl(x, y - 0.66, z, 0.09, 0.015, 0.3, carved, 6)
  for (const s of sides) {
    const turn = (a: number) => (s > 0 ? a : Math.PI - a)
    volute(k, x + s * 0.3, y - 0.19, 0.13, turn(2.6), s, z)
    for (const [a, b, angle, length] of [
      [0.44, 0.14, -0.05, 0.36],
      [0.42, 0.22, -0.35, 0.24],
      [0.36, 0.07, 0.25, 0.28],
      [0.2, 0.42, -0.95, 0.2],
      [0.12, 0.54, -1.3, 0.22],
    ])
      leaf(k, x + s * a, y - b, turn(angle), length, z, 0.06, s * 1.2)
  }
}

/** Swags of drapery and fruit in the apron under a first-floor window. */
export function apron(k: Kit, x: number, top: number, w: number, h: number, z: number) {
  plate(k, rect(x - w / 2, top - h, x + w / 2, top), [], hollow, z - 0.028)
  // A cherub's head over gathered cloth.
  k.ball(x, top - 0.12, z + 0.02, 0.075, 0.09, 0.08, carved)
  for (let i = -3; i <= 3; i++) {
    const lean = i * 0.13
    k.cyl(
      x + i * 0.05,
      top - 0.36,
      z - 0.005,
      0.026,
      0.046,
      h * 0.5 - Math.abs(i) * 0.03,
      carved,
      6,
      0,
      0,
      lean
    )
  }
  for (const s of sides) {
    leaf(k, x + s * 0.06, top - 0.14, s > 0 ? 0.35 : Math.PI - 0.35, 0.22, z, 0.045, -s * 1.1)
    // Heavy folds sag from the head to a ribbon at each side.
    const span = w / 2 - 0.2
    for (let i = 0; i < 10; i++) {
      const t = (i + 0.5) / 10
      const u = x + s * (0.08 + t * (span - 0.02)),
        v = top - 0.13 - Math.sin(Math.PI * t) * h * 0.34
      const turn = s * Math.atan2(-Math.cos(Math.PI * t) * h * 0.34 * Math.PI, span)
      const fat = 0.05 + 0.075 * Math.sin(Math.PI * t)
      k.box(u, v, z, 0.075, fat, 0.06 + fat * 0.4, carved, 0, 0, turn)
      if (i % 3 === 1) k.ball(u, v + 0.01, z + 0.045, 0.045, 0.045, 0.04, carved)
    }
    const side = x + s * (w / 2 - 0.1)
    k.box(side, top - 0.07, z, 0.13, 0.07, 0.08, carved, 0, 0, 0.3)
    for (let i = 0; i < 4; i++) {
      const y = top - 0.15 - i * (h - 0.22) * 0.25
      k.ball(side + (i % 2 ? 0.025 : -0.025), y, z, 0.062 - i * 0.006, 0.055, 0.06, carved)
      leaf(k, side, y, -Math.PI / 2 + s * 0.9, 0.11, z, 0.035, s)
    }
  }
}

/** A male bust after the antique on the flat cornices. */
export function bust(k: Kit, x: number, base: number, z: number) {
  const pale = 'portland:#dfdacd'
  k.box(x, base + 0.03, z, 0.24, 0.06, 0.2, pale)
  k.cyl(x, base + 0.1, z, 0.06, 0.1, 0.1, pale, 10)
  // Rounded shoulders cut off below the chest.
  k.ball(x, base + 0.25, z, 0.17, 0.12, 0.11, pale)
  k.ball(x, base + 0.32, z - 0.01, 0.225, 0.075, 0.105, pale)
  k.cyl(x, base + 0.42, z, 0.058, 0.085, 0.15, pale, 10)
  k.ball(x, base + 0.555, z + 0.02, 0.088, 0.122, 0.105, pale)
  k.ball(x, base + 0.615, z - 0.012, 0.105, 0.088, 0.115, pale)
  k.box(x, base + 0.55, z + 0.125, 0.028, 0.06, 0.035, pale)
}

/**
 * Ketton ashlar is yellow, pink and grey from one block to the next. Tint a
 * scatter of blocks over the wall and leave out every carved feature.
 */
export function mottled(
  k: Kit,
  [l, bottom, r, top]: [number, number, number, number],
  z: number,
  keep: (x: number, y: number) => boolean
) {
  const course = 0.31,
    tints = ['portland:#ebdcb7', 'portland:#ddd5c5', 'portland:#f3ecdb', 'portland:#e5d0ae', 'portland:#dfd0b0']
  const noise = (i: number, j: number) => {
    const n = Math.sin(i * 127.1 + j * 311.7 + l * 17.3) * 43758.5453
    return n - Math.floor(n)
  }
  for (let j = 0, y = bottom; y + course <= top + 0.01; j++, y += course)
    for (let i = 0, x = l + 0.3 * (j % 2); x < r - 0.2; i++) {
      const w = Math.min(0.5 + 0.38 * noise(i + 40, j), r - x)
      const pick = noise(i, j)
      if (pick < 0.3 && [x, x + w / 2, x + w].every((u) => keep(u, y) && keep(u, y + course)))
        plate(
          k,
          rect(x + 0.006, y + 0.006, x + w - 0.006, y + course - 0.006),
          [],
          tints[Math.floor((pick / 0.3) * 5)],
          z
        )
      x += w
    }
}

/** Head on a keystone. */
export function mask(k: Kit, x: number, y: number, z: number) {
  k.box(x, y, z - 0.04, 0.2, 0.32, 0.12, carved)
  k.ball(x, y + 0.01, z + 0.05, 0.095, 0.13, 0.08, carved)
  k.ball(x, y + 0.1, z + 0.03, 0.135, 0.075, 0.075, carved)
  k.box(x, y + 0.01, z + 0.125, 0.026, 0.055, 0.03, carved)
}

const shieldEdge = (half: number, h: number): Vec2[] => [
  [-half, h / 2],
  [-half, -h * 0.08],
  [-half * 0.72, -h * 0.3],
  [0, -h / 2],
  [half * 0.72, -h * 0.3],
  [half, -h * 0.08],
  [half, h / 2],
]
export type Arms = 'pepys' | 'wray' | 'peckard'

/** A painted cartouche. The small charges are reduced to their colours. */
export function cartouche(k: Kit, x: number, y: number, z: number, arms: Arms, size = 1) {
  k.at(x, y, z, 0, () => {
    const half = 0.125 * size,
      h = 0.34 * size
    k.ball(0, 0, -0.03, half + 0.075 * size, h / 2 + 0.085 * size, 0.09, carved)
    for (const s of sides) {
      volute(k, s * (half + 0.04 * size), h * 0.42, 0.07 * size, Math.PI / 2, -s, 0.01)
      leaf(k, s * half, -h * 0.35, -Math.PI / 2 - s * 0.5, 0.16 * size, 0, 0.04)
    }
    const front = 0.065
    const area = (points: Vec2[], tint: string, lift = 0) => plate(k, points, [], tint, front + lift)
    if (arms === 'wray') {
      area(shieldEdge(half, h), '#2c5b8e')
      area(rect(-half, h * 0.24, half, h / 2), '#c99c3b', 0.003)
    } else {
      const [upper, lower] = arms === 'pepys' ? ['#22201f', '#94302a'] : ['#2f639a', '#d9d3c2']
      const edge = shieldEdge(half, h)
      area(edge, lower)
      area(rect(-half, 0, 0, h / 2), upper, 0.003)
      area(
        [
          [0, 0],
          [0, -h / 2],
          [half * 0.72, -h * 0.3],
          [half, -h * 0.08],
          [half, 0],
        ],
        upper,
        0.003
      )
      for (const [u, v] of [
        [-half / 2, h / 4],
        [half * 0.42, -h * 0.17],
      ])
        k.box(u, v, front + 0.006, half * 1.05, h * 0.09, 0.006, '#cda33e', 0, 0, -0.85)
      for (const [u, v] of [
        [half / 2, h / 4],
        [-half * 0.42, -h * 0.17],
      ])
        k.box(u, v, front + 0.004, half * 0.4, h * 0.2, 0.006, arms === 'pepys' ? '#d8b04a' : '#8f3129')
    }
  })
}

/** Oval scroll beside the sill of the middle window. `s` points outwards. */
export function ear(k: Kit, x: number, y: number, z: number, s: number) {
  k.cyl(x + s * 0.2, y, z, 0.19, 0.21, 0.09, carved, 16, Math.PI / 2)
  k.cyl(x + s * 0.2, y, z + 0.04, 0.125, 0.125, 0.05, hollow, 16, Math.PI / 2)
  k.ball(x + s * 0.2, y, z + 0.06, 0.085, 0.07, 0.04, carved)
  leaf(k, x + s * 0.06, y + 0.15, Math.PI / 2 - s * 0.05, 0.2, z, 0.06)
}
