import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { clump, foliage, leafyShrub } from '../plants'
import { block, deck, face, glazing, onSide, punched, rect } from './judgeParts'

// Simon Sainsbury Centre, the east wing of the Judge Business School, by Stanton
// Williams, 2015 to 2018. Geograph 7857145 and 7857147 (28 July 2023) show the
// south end and the lane, and 7167492 the north part with its sculpture. Heights
// of the walls and plant storey: Environment Agency 1 m survey. The courts, the
// north end and the planting on the terrace are estimates.
const brick = 'stock:#fff0d8',
  shade = 'stock:#ecd7b8',
  precast = 'portland:#cdb89c',
  bronze = 'metal:#35302b',
  plate = 'metal:#4b4239',
  glass = 'glass:#33454f',
  felt = 'matte:#75756f'
const top = 13,
  foot = -0.5,
  /** Foot and head of the precast course over the ground floor. */
  course: Vec2 = [4.42, 4.9]

const coping = (k: Kit, x: number, X: number) =>
  block(k, [x, X], [top, top + 0.1], [-0.4, 0.03], precast, 'ftb')

/** Tall bronze window in two tiers, set deep between brick piers. */
function tall(k: Kit, x: number, X: number, c: number, w = 2.3, depth = 0.7) {
  punched(k, [x, X], [course[1], top], 0, c, [{ y: course[1], w, h: 7.65 }], brick, depth, precast)
  const l = c - w / 2,
    r = c + w / 2,
    split = r - 0.34 * w
  glazing(k, [l, split], [course[1], 12.55], -depth, bronze, glass, { posts: [0.5] })
  rect(k, split, r, course[1], 12.55, -depth + 0.02, plate)
  block(k, [l, r], [8.65, 8.97], [-depth, -0.3], precast, 'ftu')
}

/** Rods bent into two hanging loops, after the sculpture "Earring". */
function earring(k: Kit, x: number, z: number) {
  const steel = 'metal:#d3d6d8',
    n = 10
  for (const [wide, high, y, turn] of [
    [0.78, 2.9, 9.1, 0.35],
    [0.42, 2.2, 9.6, -0.5],
  ]) {
    const at = (i: number) => {
      const a = (i * 2 * Math.PI) / n,
        // Narrow at the top, round at the foot.
        out = Math.sin(a) * wide * (1 - 0.45 * Math.cos(a))
      return [x + out * Math.cos(turn), y + high * Math.cos(a), z + out * Math.sin(turn)] as const
    }
    for (let i = 0; i < n; i++) k.rod(...at(i), ...at(i + 1), 0.06, steel, 4)
  }
  for (const y of [11.9, 7.2]) k.box(x, y, z / 2, 0.08, 0.08, z, steel)
}

function lane(k: Kit, w: number) {
  const band: Vec2 = [6, 62],
    low = 2.2
  rect(k, 0, w, foot, low, 0, brick)
  rect(k, 0, band[0], low, course[0], 0, brick)
  rect(k, band[1], w, low, course[0], 0, brick)
  // Fins before grey panels, in one long frame.
  rect(k, ...band, low, course[0], -0.14, 'matte:#8b8a84')
  block(k, band, [low, low + 0.12], [-0.14, 0.02], precast, 'ftlr')
  for (const x of [band[0] + 0.08, band[1] - 0.08])
    block(k, [x - 0.08, x + 0.08], [low, course[0]], [-0.14, 0.02], precast, 'flr')
  for (let x = band[0] + 0.55; x < band[1] - 0.4; x += 0.48)
    block(k, [x - 0.055, x + 0.055], [low + 0.12, course[0]], [-0.14, 0], precast, 'flr')
  block(k, [0, w], course, [-0.14, 0.025], precast, 'ftu')

  // Seven windows, the planted terrace, then four windows.
  const near = 32,
    far = 47
  for (let i = 0; i < 7; i++) {
    const c = 3.15 + i * 4.2
    tall(k, i ? c - 2.1 : 0, i < 6 ? c + 2.1 : near, c)
  }
  for (let i = 0; i < 4; i++) {
    const c = 50.15 + i * 4.2
    tall(k, i ? c - 2.1 : far, i < 3 ? c + 2.1 : w, c)
  }
  coping(k, 0, near)
  coping(k, far, w)
  earring(k, 52.25, 0.22)
  const back = -4
  k.at(near, 0, 0, Math.PI / 2, () => rect(k, 0, -back, course[1], top, 0, shade))
  k.at(far, 0, back, -Math.PI / 2, () => rect(k, 0, -back, course[1], top, 0, shade))
  k.at(near, 0, back, 0, () => {
    const n = 4,
      bay = (far - near) / n
    for (let i = 0; i < n; i++) {
      punched(
        k,
        [i * bay, (i + 1) * bay],
        [course[1], top],
        0,
        (i + 0.5) * bay,
        [{ y: 5, w: 2.4, h: 7.3 }],
        shade,
        0.3
      )
      glazing(k, [(i + 0.5) * bay - 1.2, (i + 0.5) * bay + 1.2], [5, 12.3], -0.3, bronze, glass, {
        posts: [0.5],
        rails: [0.5],
      })
    }
    coping(k, 0, far - near)
  })
  // Soil lies just under the edge, and grasses lean over it.
  block(k, [near, far], [4.5, 4.86], [back, -0.12], 'matte:#5b5043', 't')
  for (let i = 0; i < 19; i++) {
    const x = near + 0.6 + i * 0.77,
      z = -0.32 - ((i * 5) % 3) * 0.2
    if (i % 5 === 2)
      leafyShrub(k, [x, 4.84, z], 1.15, 1, foliage(i % 2 ? '#5b7a45' : '#6f8450'), { seed: i, cards: 26 })
    else
      clump(k, [x, 4.84, z], 0.85 + ((i * 7) % 4) * 0.13, 0.95, i % 3 ? '#93a064' : '#b2a873', {
        seed: i,
        cards: 11,
      })
  }
}

/** Dark lettering and the university shield beside the yard. */
function names(k: Kit) {
  const ink = '#37322d',
    sans = { font: 'Arial,sans-serif', weight: 400, border: false, height: 0.74 }
  k.sign(9.85, 2.92, 0.02, 3.3, 0.42, 'Simon Sainsbury Centre', 'transparent', ink, 0, sans)
  k.sign(9.72, 3.5, 0.02, 2.1, 0.24, 'Judge Business School', 'transparent', ink, 0, sans)
  k.sign(9.72, 3.8, 0.02, 2.1, 0.26, 'UNIVERSITY OF CAMBRIDGE', 'transparent', ink, 0, sans)
  face(
    k,
    [
      [8.2, 3.62, 0.02],
      [8.4, 3.4, 0.02],
      [8.6, 3.62, 0.02],
      [8.6, 3.92, 0.02],
      [8.2, 3.92, 0.02],
    ],
    bronze
  )
  rect(k, 8.37, 8.43, 3.47, 3.92, 0.024, precast)
  rect(k, 8.2, 8.6, 3.68, 3.74, 0.024, precast)
}

function south(k: Kit, w: number) {
  const door = 6,
    c = 10.6,
    half = 2.2
  // Slatted loading door.
  rect(k, 0, door, foot, 3.8, -0.12, '#1f1c1a')
  for (let i = 0; i < 34; i++) rect(k, i * 0.176 + 0.06, i * 0.176 + 0.13, foot, 3.8, -0.09, '#37312c')
  block(k, [0, door], [3.8, 3.86], [-0.12, 0], bronze, 'u')
  rect(k, 0, door, 3.8, top, 0, brick)
  rect(k, door, w, foot, course[0], 0, brick)
  block(k, [door, w], course, [-0.14, 0.025], precast, 'ftul')
  punched(k, [door, w], [course[1], top], 0, c, [{ y: course[1], w: 2 * half, h: 7.8 }], brick, 0.38, precast)
  coping(k, 0, w)
  // Six lights in two tiers. Two of them are bronze.
  const light = (2 * half) / 6
  rect(k, c - half, c + half, course[1], 12.7, -0.36, glass)
  for (let i = 0; i < 6; i++) {
    const x = c - half + i * light
    if (i === 2 || i === 5) rect(k, x, x + light, course[1], 12, -0.345, plate)
    if (i) block(k, [x - 0.07, x + 0.07], [course[1], 12.7], [-0.36, -0.02], precast, 'flr')
    for (const y of [6.6, 10.7]) rect(k, x + 0.07, x + light - 0.07, y, y + 0.05, -0.33, bronze)
  }
  for (const [y, Y] of [
    [8.5, 9.05],
    [11.9, 12.7],
  ])
    rect(k, c - half, c + half, y, Y, -0.2, precast)
  names(k)
  block(k, [door, w - 0.3], [foot, 0.95], [0.34, 0.56], brick, 'fblr')
  block(k, [door - 0.03, w - 0.27], [0.95, 1.02], [0.31, 0.59], precast, 'fblrt')
}

/** A side without public access: plain brick, or tall slots at an even pitch. */
function flank(k: Kit, a: Vec2, b: Vec2, slots = 0) {
  onSide(k, a, b, (w) => {
    for (let i = 0; i < slots; i++) {
      const bay = w / slots,
        c = (i + 0.5) * bay
      punched(k, [i * bay, i * bay + bay], [foot, top], 0, c, [{ y: 4.9, w: 1.4, h: 7.4 }], brick, 0.3, precast)
      glazing(k, [c - 0.7, c + 0.7], [4.9, 12.3], -0.3, bronze, glass, { rails: [0.48] })
    }
    if (!slots) rect(k, 0, w, foot, top, 0, brick)
    coping(k, 0, w)
  })
}

/** Set-back plant storey: precast fins with pale panels between them. */
function plant(k: Kit, ring: Vec2[]) {
  const Y = 16.2
  ring.forEach((a, i) =>
    onSide(k, a, ring[(i + 1) % ring.length], (w) => {
      rect(k, 0, w, top, Y, 0, '#c3c6c4')
      // The side to the Gallery cannot be seen.
      const n = i === 2 ? 0 : Math.round(w / 1.3)
      for (let j = 0; n && j <= n; j++) {
        const x = (j / n) * (w - 0.18) + 0.09
        block(k, [x - 0.09, x + 0.09], [top, Y], [0, 0.24], precast, 'flr')
      }
      block(k, [-0.3, w + 0.3], [Y, Y + 0.26], [-0.1, 0.3], precast, 'futlr')
    })
  )
  deck(k, ring, Y + 0.2, felt)
}

/**
 * The whole wing. Corners are the mapped ring of the school in the frame of its
 * west front, so the numbers follow the map from the yard round to the north court.
 */
export function sainsbury(k: Kit, corners: Vec2[]) {
  onSide(k, corners[19], corners[20], (w) => {
    lane(k, w)
    plant(k, [
      [1.6, -3.2],
      [w - 1.6, -3.2],
      [w - 1.6, -16],
      [1.6, -16],
    ])
  })
  onSide(k, corners[18], corners[19], (w) => south(k, w))
  flank(k, corners[20], corners[21], 2)
  flank(k, corners[21], corners[22], 6)
  for (const i of [22, 23, 15, 16, 17]) flank(k, corners[i], corners[i + 1])
  // The link to the Gallery is lower.
  const link = 10.7
  for (const i of [24, 14]) onSide(k, corners[i], corners[i + 1], (w) => rect(k, 0, w, foot, link, 0, brick))
  onSide(k, corners[24], corners[15], (w) => rect(k, 0, w, link, top, 0, brick))
  deck(k, [corners[24], corners[25], corners[14], corners[15]], link, felt)
  // Service door to the yard.
  onSide(k, corners[15], corners[16], () => {
    rect(k, 2.2, 4.4, foot, 2.5, 0.02, plate)
    rect(k, 3.27, 3.33, foot, 2.5, 0.03, bronze)
  })
  deck(k, terraceCut(corners), top - 0.02, felt)
}

/** Roof outline with the terrace on the lane left open. */
function terraceCut(corners: Vec2[]) {
  const [a, b] = [corners[19], corners[20]],
    d = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [x, z] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
  const at = (s: number, v: number): Vec2 => [a[0] + x * s - z * v, a[1] + z * s + x * v]
  return [...corners.slice(15, 20), at(32, 0), at(32, -4), at(47, -4), at(47, 0), ...corners.slice(20, 25)]
}
