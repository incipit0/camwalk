import type { Kit } from '../kit'
import {
  archRing,
  archTop,
  decorated,
  plate,
  pointedWindow,
  ribbon,
  tileSlope,
  windowHole,
  type Arch,
  type Pt,
} from '../regional/bodleyMasonry'
import type { BuildingDetail } from './types'

// Grade I Chesterton Tower, the medieval house in the old Vicarage garden.
// https://historicengland.org.uk/listing/the-list/list-entry/1331829
// https://www.cambridge2000.com/cambridge2000/html/0006/P6191410.html (June 2000)
// The council's 2009 appraisal, appendix 2, locates the three projecting
// corners and NE doorway. The turrets are fitted to the plain map rectangle.
// Their diameter, relative heights, openings and brick repairs are estimates.
const ashlar = 'stone:#dbcdb3',
  ketton = 'portland:#e3d7bc',
  rubble = 'rubble:#c8bda8'
const slate = 'slate:#c17f60',
  crest = '#9e5f43',
  dark = '#302d2b'
const eaves = 7.6,
  ridge = 10.2,
  half = 5.18,
  width = 3.78
const rect = (x: number, y: number, w: number, h: number): Pt[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
]

function turret(k: Kit, rise: number, start: number) {
  const radius = 1.23,
    flat = radius * Math.cos(Math.PI / 8)
  for (let i = 0; i < 8; i++)
    k.at(0, 0, 0, (i * Math.PI) / 4, () => {
      const low =
        i === start % 8
          ? 1.18
          : i === (start + 1) % 8
            ? 3.38
            : i === (start + 2) % 8
              ? 5.48
              : i === (start + 6) % 8
                ? 6.08
                : 0
      k.at(0, 0, flat, 0, () => {
        const face = radius * Math.sin(Math.PI / 8)
        const outline = rect(-face, -0.42, face * 2, rise + 0.42)
        if (low) {
          const slot: Arch = { x: 0, w: 0.23, sill: low, spring: low + 0.648, apex: low + 0.832 }
          plate(k, outline, [windowHole(slot, 0.09)], 0, ashlar)
          pointedWindow(
            k,
            slot,
            undefined,
            { stone: ketton, mould: ashlar, glass: 'leaded:#46484b' },
            { depth: 0.173, drop: 0.09, hood: false }
          )
          plate(k, archRing(slot), [], -0.173, 'leaded:#46484b')
        } else plate(k, outline, [], 0, i % 3 === 0 ? 'stone:#cfbfa5' : ashlar)
        k.box(0, rise - 0.19, -0.087, face * 1.86, 0.11, 0.24, ketton)
      })
    })
  for (const [y, r, h] of [
    [0.18, 1.305, 0.79],
    [0.62, 1.28, 0.15],
    [rise + 0.012, 1.293, 0.13],
  ])
    k.cyl(0, y, 0, r, r, h, ketton, 8, 0, Math.PI / 8)
  k.cyl(0, rise + 0.127, 0, 1.17, 1.17, 0.103, 'metal:#75726a', 8, 0, Math.PI / 8)
}

function oakDoor(k: Kit, a: Arch) {
  pointedWindow(k, a, undefined, { stone: ketton, mould: ashlar, glass: dark }, { depth: 0.34, drop: 0 })
  const ring = archRing(a)
  plate(k, ring, [], -0.34, '#614732')
  ribbon(k, ring, 0.104, -0.312, -0.176, '#503d2c')
  for (let i = -4; i <= 4; i++) {
    const x = a.x + i * 0.125,
      h = archTop(a, x) - a.sill
    k.box(x, a.sill + h / 2, -0.325, 0.014, h, 0.019, '#403120')
  }
  for (const h of [0.364, 1.54]) k.box(a.x - 0.249, h, -0.301, 0.62, 0.042, 0.043, 'metal:#2e2b29')
  k.box(a.x + 0.419, 0.94, -0.298, 0.105, 0.218, 0.052, dark)
  k.ball(a.x + 0.425, 0.98, -0.23, 0.05, 0.05, 0.054, 'metal:#bda772')
  k.box(a.x, -0.034, 0.105, a.w + 0.453, 0.176, 0.615, 'stone:#b3a997')
}

function frontage(k: Kit, corners: Pt[], windows: Arch[], entry?: Arch) {
  const holes = windows.map((w) => windowHole(w, 0.17))
  if (entry) holes.push(windowHole(entry, 0))
  plate(k, corners, holes, 0, rubble)
  if (entry) oakDoor(k, entry)
  for (const w of windows) {
    const high = w.sill > 3
    pointedWindow(
      k,
      w,
      high ? decorated(w, 2) : undefined,
      { stone: ketton, mould: ashlar, glass: 'leaded:#4c5760' },
      { depth: 0.194, drop: 0.17, hood: high }
    )
    if (!high) plate(k, archRing(w), [], -0.238, 'leaded:#454b52')
    k.box(w.x, w.sill - 0.195, 0.017, w.w + 0.448, 0.147, 0.207, ashlar)
    if (!high) for (const s of [-1, 1]) k.box(w.x + s * 0.13, w.sill + 0.442, -0.212, 0.022, 0.89, 0.025, dark)
    else k.box(w.x, w.sill + 0.7, -0.261, w.w - 0.03, 0.036, 0.05, dark)
  }
}

function tower(k: Kit) {
  const side = (x: number): Arch => ({ x, w: 1.36, sill: 4.51, spring: 5.876, apex: 6.904 })
  const lower = (x: number): Arch => ({ x, w: 0.56, sill: 1.48, spring: 2.36, apex: 2.779 })
  for (const s of [-1, 1]) {
    k.at(0, 0, s * width, s > 0 ? 0 : Math.PI, () => {
      frontage(k, rect(-half, -0.436, half * 2, eaves + 0.436), [
        lower(-1.45),
        lower(2.06),
        side(-1.72),
        side(1.56),
      ])
      k.box(0, 0.012, 0.024, half * 2, 0.765, 0.15, ashlar)
      k.box(0, 7.522, 0.024, half * 2 + 0.09, 0.176, 0.221, '#594232')
      k.box(0.17, 2.542, 0.014, 0.81, 0.241, 0.055, 'brick:#b98669')
      k.box(0.245, 2.756, 0.011, 0.437, 0.201, 0.046, 'brick:#be8a6e')
    })
    k.at(s * half, 0, 0, (s * Math.PI) / 2, () => {
      const outline: Pt[] = [
        [-width, -0.42],
        [width, -0.42],
        [width, eaves],
        [1.89, 8.9],
        [-1.89, 8.9],
        [-width, eaves],
      ]
      frontage(
        k,
        outline,
        s > 0 ? [side(-0.42), lower(-1.97)] : [side(0.01), lower(0.72)],
        s > 0 ? { x: 0.055, w: 1.25, sill: 0.053, spring: 1.788, apex: 2.68 } : undefined
      )
      // A small square light in the cut gable below the half hip.
      k.box(0, 7.965, 0.011, 0.58, 0.669, 0.082, ashlar)
      k.box(0, 7.965, 0.064, 0.343, 0.453, 0.029, 'leaded:#464548')
      k.box(0, 7.965, 0.096, 0.037, 0.46, 0.046, dark)
      if (s > 0)
        for (let i = 0; i < 17; i++)
          k.box(-width + 0.119, 0.011 + (i + 0.5) * 0.445, -0.1, i % 2 ? 0.365 : 0.24, 0.438, 0.322, ketton)
    })
    // The ends are clipped only above the midpoint of the pitched roof.
    const a = s * half,
      b = s * (half - 1.66)
    tileSlope(k, [-a, eaves, s * width], [a, eaves, s * width], [a, 8.9, s * 1.89], [-a, 8.9, s * 1.89], slate)
    tileSlope(k, [-a, 8.9, s * 1.89], [a, 8.9, s * 1.89], [b, ridge, 0], [-b, ridge, 0], slate)
    k.tri([a, 8.9, s * 1.89], [a, 8.9, -s * 1.89], [b, ridge, 0], slate, [
      [0, 0],
      [3.78, 0],
      [1.89, 2.1],
    ])
    for (const j of [-1, 1]) k.rod(a, 8.925, j * 1.89, b, ridge + 0.025, 0, 0.067, crest, 6)
  }
  k.box(0, ridge + 0.014, 0, 7.135, 0.138, 0.152, crest)
  k.at(4.59, 0, -3.061, 0, () => turret(k, 8.33, 2))
  k.at(-4.58, 0, -3.075, 0, () => turret(k, 8.1, 4))
  // The remaining, south corner is square.
  k.at(-4.775, 0, 3.429, 0, () => {
    k.box(0, 3.674, 0, 1.863, 8.149, 1.873, ashlar)
    k.box(0, 7.773, 0, 1.975, 0.148, 1.95, ketton)
    k.box(0.096, 5.514, 0.95, 0.252, 0.786, 0.054, dark)
    k.box(0.096, 5.063, 0.976, 0.405, 0.122, 0.166, ketton)
    k.box(-0.953, 2.046, 0.286, 0.072, 0.712, 0.272, dark)
  })
}

const model: BuildingDetail = {
  id: 'w131313409',
  name: 'Chesterton Tower',
  // Stay at the Chapel Street entrance to the development.
  view: [1555.63, -1479.97, 1541.96, -1453.43, 4.67],
  eaves,
  roofRise: ridge - eaves,
  wall: rubble,
  roof: slate,
  mass(k, { points }) {
    if (points.length !== 4) return false
    k.at((points[0][0] + points[2][0]) / 2, 0, (points[0][1] + points[2][1]) / 2, 0.674, () => tower(k))
    return true
  },
}
export default model
