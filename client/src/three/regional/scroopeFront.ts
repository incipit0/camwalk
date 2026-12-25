import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { block, face, punched, rect, sweep } from './judgeParts'

// Parts of Scroope Terrace, shared by the listed block and the buildings and
// ground around it. Local +X runs from left to right along a wall and +Z faces
// outdoors. Heights are metres above the street in front unless stated.
// The plaster scan is too dark and blotchy for clean painted stucco.
export const stucco = '#e4dcc6',
  gault = 'stock:#dbe0e4',
  white = '#f1eee6',
  stone = 'portland:#e0d6c3',
  iron = 'metal:#23262a',
  slate = 'slate:#7f868d',
  lead = 'metal:#9aa0a3'
const joint = '#bdb399'

/** Level of the street before the terrace, above the middle of its sloping site. */
export const street = 0.55
/** Doorsteps, above the building's own floor level. */
export const doorstep = street + 0.9
export const bay = 2.98
/** Party wall where the two northern houses break forward. */
export const break_ = 9 * bay
export const end = 15 * bay
export const setBack = -0.35
/** Bays with a front door: Nos 5, 4, 3 and 2. */
export const doorBays = [0, 3, 6, 9]

const dark = ['glass:#39434f', 'glass:#323b46', 'glass:#404a55', 'glass:#363f49']
/** Six over six sash in an opening. The blinds differ from window to window. */
export function sash(k: Kit, x: number, y: number, w: number, h: number, z: number, seed = 0) {
  const l = x - w / 2,
    r = x + w / 2,
    top = y + h,
    mid = y + h / 2
  rect(k, l, r, mid, top, z + 0.022, dark[seed % 4])
  rect(k, l, r, y, mid, z, dark[(seed + 1) % 4])
  if (seed % 5 === 2 || seed % 7 === 3)
    rect(k, l + 0.05, r - 0.05, top - h * (seed % 2 ? 0.34 : 0.48), top, z + 0.034, '#d9d5c8')
  const front = z + 0.055
  rect(k, l, l + 0.06, y, top, front, white)
  rect(k, r - 0.06, r, y, top, front, white)
  rect(k, l, r, top - 0.06, top, front, white)
  rect(k, l, r, y, y + 0.09, front, white)
  for (const t of [1 / 3, 2 / 3]) rect(k, l + w * t - 0.014, l + w * t + 0.014, y, top, front - 0.012, white)
  for (const t of [0.26, 0.75]) rect(k, l, r, y + h * t - 0.014, y + h * t + 0.014, front - 0.012, white)
  block(k, [l, r], [mid - 0.03, mid + 0.03], [z, z + 0.07], white, 'ft')
}

/** Flat moulded surround on three sides of an opening. */
function architrave(k: Kit, x: number, y: number, w: number, h: number, finish: string) {
  const l = x - w / 2,
    r = x + w / 2,
    out = 0.2,
    z: Vec2 = [0, 0.06]
  block(k, [l - out, l], [y, y + h + out], z, finish, 'fl')
  block(k, [r, r + out], [y, y + h + out], z, finish, 'fr')
  block(k, [l, r], [y + h, y + h + out], z, finish, 'fu')
  // The raised outer edge
  rect(k, l - out, r + out, y + h + out - 0.05, y + h + out, 0.085, finish)
  for (const [a, b] of [
    [l - out, l - out + 0.05],
    [r + out - 0.05, r + out],
  ])
    rect(k, a, b, y, y + h + out - 0.05, 0.085, finish)
}

/** Thin upright iron bar, seen from every side. */
function bar(k: Kit, x: number, z: number, y: number, top: number, t = 0.011) {
  rect(k, x - t, x + t, y, top, z, iron)
  face(
    k,
    [
      [x, y, z + t],
      [x, y, z - t],
      [x, top, z - t],
      [x, top, z + t],
    ],
    iron
  )
}

/** Iron balcony of one window on its stone slab. */
function balcony(k: Kit, x: number, y: number) {
  const w = 0.89,
    d = 0.5,
    top = y + 0.95
  block(k, [x - w, x + w], [y, y + 0.1], [0, d], stone, 'flrtu')
  for (const s of [-0.62, 0.62]) {
    block(k, [x + s - 0.07, x + s + 0.07], [y - 0.16, y], [0, 0.4], stone, 'flru')
    block(k, [x + s - 0.07, x + s + 0.07], [y - 0.32, y - 0.16], [0, 0.22], stone, 'flru')
  }
  const front = d - 0.05
  for (const [low, high] of [
    [y + 0.17, y + 0.2],
    [top - 0.2, top - 0.17],
    [top - 0.035, top],
  ]) {
    block(k, [x - w + 0.04, x + w - 0.04], [low, high], [front - 0.02, front + 0.02], iron, 'ftu')
    for (const s of [-1, 1])
      k.box(x + s * (w - 0.06), (low + high) / 2, front / 2, 0.035, high - low, front, iron)
  }
  const n = 15
  for (let i = 0; i <= n; i++) {
    const u = x - w + 0.06 + ((2 * w - 0.12) * i) / n
    bar(k, u, front, y + 0.1, top)
    if (i === n) continue
    // A row of lozenges below the hand rail
    const m = u + (w - 0.06) / n
    rect(k, m - 0.03, m + 0.03, top - 0.135, top - 0.07, front, iron)
  }
  for (const s of [-1, 1]) for (const z of [0.12, 0.25, 0.37]) bar(k, x + s * (w - 0.06), z, y + 0.1, top)
}

/** Panelled front door with its square light above, in an opening 1.2 by 2.9 m. */
export function frontDoor(k: Kit, x: number, y: number, z: number, paint: string) {
  block(k, [x - 0.6, x - 0.5], [y, y + 2.9], [z, z + 0.09], white, 'fr')
  block(k, [x + 0.5, x + 0.6], [y, y + 2.9], [z, z + 0.09], white, 'fl')
  rect(k, x - 0.5, x + 0.5, y, y + 2.2, z + 0.03, paint)
  block(k, [x - 0.5, x + 0.5], [y + 2.2, y + 2.32], [z, z + 0.12], white, 'ftu')
  rect(k, x - 0.5, x + 0.5, y + 2.32, y + 2.9, z + 0.02, 'glass:#55616b')
  rect(k, x - 0.02, x + 0.02, y + 2.32, y + 2.9, z + 0.04, white)
  for (const s of [-1, 1])
    for (const [low, high] of [
      [0.2, 0.85],
      [1.05, 2.05],
    ])
      block(
        k,
        [x + s * 0.24 - 0.17, x + s * 0.24 + 0.17],
        [y + low, y + high],
        [z + 0.03, z + 0.055],
        paint,
        'flrt'
      )
  k.box(x + 0.4, y + 1, z + 0.08, 0.05, 0.05, 0.06, 'metal:#b8a56a')
}
/** Cream case round a front door, with a small cornice. */
function doorCase(k: Kit, x: number, y: number) {
  for (const s of [-1, 1])
    block(k, [x + s * 0.71 - 0.11, x + s * 0.71 + 0.11], [y, y + 2.9], [0, 0.07], stucco, 'flr')
  block(k, [x - 0.82, x + 0.82], [y + 2.9, y + 3.08], [0, 0.08], stucco, 'flru')
  block(k, [x - 0.92, x + 0.92], [y + 3.08, y + 3.2], [0, 0.2], stucco, 'flrtu')
}

/** Moulded main cornice. Each end can turn a corner, as in `sweep`. */
export const cornice = (y: number): Vec2[] => [
  [0, y],
  [0.06, y],
  [0.06, y + 0.12],
  [0.14, y + 0.2],
  [0.14, y + 0.32],
  [0.34, y + 0.4],
  [0.34, y + 0.5],
  [0, y + 0.58],
]
/** Tops of the parapets, then the foot of the cornice, for each part of the front. */
export const parapet = { row: street + 12.7, north: street + 13.15 }
export const corniceFoot = { row: street + 11.45, north: street + 11.85 }

/** The street front from the hotel at x = 0 to the porch, with +Z to the street. */
export function streetFront(k: Kit) {
  const D = street
  const ground = 1.55,
    first = 5.08,
    second = 9.2
  for (const [part, from, to, z] of [
    ['row', 0, 9, setBack],
    ['north', 9, 15, 0],
  ] as const) {
    const top = parapet[part],
      X = to * bay
    k.at(0, 0, z, 0, () => {
      const joints: [y: number, x: number, X: number][] = []
      for (let i: number = from; i < to; i++) {
        const l = i * bay,
          c = l + bay / 2,
          door = doorBays.includes(i)
        punched(
          k,
          [l, l + bay],
          [-0.6, D + 4.72],
          0,
          c,
          door
            ? [{ y: D + 0.9, w: 1.2, h: 2.9 }]
            : [
                { y: D + 0.14, w: 1.1, h: 0.58 },
                { y: D + ground, w: 1.22, h: 2.25 },
              ],
          stucco,
          0.17
        )
        punched(
          k,
          [l, l + bay],
          [D + 4.72, top - 0.09],
          0,
          c,
          [
            { y: D + first, w: 1.2, h: 2.55 },
            { y: D + second, w: 1.14, h: 1.86 },
          ],
          gault,
          0.14,
          stucco
        )
        if (door) {
          frontDoor(k, c, D + 0.9, -0.17, i === 6 ? '#4a3527' : '#1d1f22')
          doorCase(k, c, D + 0.9)
        } else {
          sash(k, c, D + ground, 1.22, 2.25, -0.17, i * 3 + 1)
          block(k, [c - 0.7, c + 0.7], [D + ground - 0.12, D + ground], [-0.17, 0.09], stucco, 'flrt')
          rect(k, c - 0.55, c + 0.55, D + 0.14, D + 0.72, -0.12, 'glass:#2b323a')
          for (const t of [-0.19, 0.19]) rect(k, c + t - 0.02, c + t + 0.02, D + 0.14, D + 0.72, -0.09, white)
        }
        for (let j = 0; j < 8; j++) {
          const y = D + 1.38 + j * 0.42
          const half = door ? 0.84 : y > D + ground && y < D + ground + 2.25 ? 0.61 : 0
          if (half && !(door && y > D + 4.1)) joints.push([y, l, c - half], [y, c + half, l + bay])
          else joints.push([y, l, l + bay])
        }
        sash(k, c, D + first, 1.2, 2.55, -0.14, i * 5 + 2)
        architrave(k, c, D + first, 1.2, 2.55, stucco)
        if (part === 'north') {
          block(k, [c - 0.84, c + 0.84], [D + first + 2.75, D + first + 2.88], [0, 0.1], stucco, 'flr')
          block(k, [c - 0.98, c + 0.98], [D + first + 2.88, D + first + 3.03], [0, 0.26], stucco, 'flrtu')
        }
        balcony(k, c, D + first - 0.14)
        sash(k, c, D + second, 1.14, 1.86, -0.14, i * 7 + 4)
        architrave(k, c, D + second, 1.14, 1.86, stucco)
      }
      // Joints that run on from one bay to the next make one strip.
      joints.sort((a, b) => a[0] - b[0] || a[1] - b[1])
      for (let i = 0; i < joints.length; ) {
        const [y, l] = joints[i]
        let r = joints[i][2]
        while (++i < joints.length && joints[i][0] === y && joints[i][1] - r < 0.001) r = joints[i][2]
        rect(k, l, r, y - 0.014, y + 0.014, 0.011, joint)
      }
      const L = from * bay,
        north = part === 'north'
      const ends: Vec2 = north ? [1, 1] : [0, 0]
      sweep(k, L, X, bandAt(D + 4.66, 0.2, 0.07), stucco, north ? [1, 0] : [0, 0])
      sweep(k, L, X, bandAt(D + second - 0.16, 0.16, 0.05), stucco, ends)
      sweep(k, L, X, cornice(corniceFoot[part]), stucco, ends)
      block(
        k,
        [L - (north ? 0.05 : 0), X + (north ? 0.05 : 0)],
        [top - 0.09, top],
        [-0.36, 0.05],
        stone,
        'flrtb'
      )
      k.at(X, 0, -0.32, Math.PI, () => rect(k, 0, X - L, top - 1.6, top - 0.09, 0, gault))
    })
  }
}
/** Plain projecting band for `sweep`. */
export const bandAt = (y: number, h: number, out: number): Vec2[] => [
  [0, y],
  [out, y],
  [out, y + h],
  [0, y + h + 0.02],
]

/**
 * Stone steps down from a door to the ground, with a plain iron rail on each
 * side. The landing reaches `reach` metres out from z = 0.
 */
export function steps(
  k: Kit,
  x: number,
  top: number,
  reach: number,
  half: number,
  level: number,
  rails = true
) {
  const ground = (z: number) => k.ground(x, z) - level
  const n = Math.max(2, Math.round((top - ground(reach + 1)) / 0.175)),
    rise = (top - ground(reach + n * 0.29)) / n
  for (let i = 0; i < n; i++) {
    const from = i ? reach + (i - 1) * 0.29 : 0,
      to = i ? from + 0.29 : reach,
      y = top - i * rise
    block(k, [x - half, x + half], [y - (i === n - 1 ? rise + 0.15 : rise), y], [from, to], stone, 'ft')
    for (const s of [-1, 1])
      k.at(x + s * half, 0, s > 0 ? to : from, (s * Math.PI) / 2, () =>
        rect(k, 0, to - from, ground(to) - 0.2, y, 0, i ? stone : gault)
      )
  }
  if (!rails) return
  const foot = reach + (n - 1) * 0.29,
    low = top - (n - 1) * rise
  for (const s of [-1, 1]) {
    const u = x + s * (half - 0.07)
    k.rod(u, top + 0.86, 0, u, top + 0.86, reach, 0.018, iron, 5)
    k.rod(u, top + 0.86, reach, u, low + 0.84, foot, 0.018, iron, 5)
    for (let i = 0; i <= 6; i++) {
      const z = (foot * i) / 6,
        t = Math.max(0, (z - reach) / (foot - reach))
      bar(k, u, z, top + (low - top) * t - 0.02, top + 0.86 + (low - top) * t, i % 3 ? 0.01 : 0.016)
    }
  }
}
