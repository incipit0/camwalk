import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { sheet, type P3 } from './placeParts'
import { curtain, doorPair, folded, joints, nameplate, plate, soffit } from './rayDolbyParts'
import { faces, levels, linkTop, onFace, tint } from './rayDolbyPlan'

// The Green front and piazza end of the south wing, and the glass link beside the piazza.
// Seen in photographs by Angus Mill (June 2024), Ståle Eriksen (2025) and the Concrete
// Centre (2025). Shelf heights follow the drawn floor levels. The mapped wing is about
// 5% shorter than the published plans, so bays are narrowed evenly to fit it.

const { second, third, roof, parapet } = levels,
  shelf = 0.5,
  reach = 2.35,
  /** Tops of the shelves, from the lowest. */
  tops = [second - 0.1, third, roof],
  storeys: Vec2[] = [
    [tops[0], tops[1] - shelf],
    [tops[1], tops[2] - shelf],
  ],
  black = 'metal:#24272a',
  strip: Vec2 = [3.65, 5.4]

/** Two office units: a dark toplight row, one opening light and a low rail in each. */
function office(k: Kit, l: number, r: number, [b, t]: Vec2, i: number, z: number) {
  const w = r - l,
    m = (l + r) / 2,
    light = t - 0.72,
    a = l + w * (i % 2 ? 0.52 : 0.6)
  plate(k, l, light, r, t, z + 0.012, 'glass:#2c353b')
  k.box(m, light, z + 0.035, w, 0.09, 0.07, black)
  k.box(m, t - 0.04, z + 0.035, w, 0.09, 0.07, black)
  plate(k, m - 0.045, light, m + 0.045, t, z + 0.024, black)
  plate(k, l, b + 0.68, r, b + 0.73, z + 0.014, black)
  if (t - b > 4) plate(k, l, light - 0.62, r, light - 0.57, z + 0.014, black)
  const low = b + 0.73,
    head = t - b > 4 ? light - 0.6 : light
  plate(k, a, low, a + 0.62, head, z + 0.026, black)
  plate(k, a + 0.09, low + 0.09, a + 0.53, head - 0.09, z + 0.038, 'glass:#4d626f')
}

function frame(k: Kit, l: number, r: number) {
  const z = -0.2,
    corner = r - 6.8,
    n = 14,
    unit = (corner - l) / n
  for (const [i, top] of tops.entries()) {
    k.box((l + r) / 2, top - shelf / 2, (reach - 0.3) / 2, r - l, shelf, reach + 0.3, tint.concrete)
    const y = top - shelf - 0.006
    soffit(k, [
      [l, y, reach],
      [l, y, -0.2],
      [r, y, -0.2],
      [r, y, reach],
    ])
    // Panel joints run back across the soffit as well as down the edge.
    for (let j = 1; j < 16; j++) {
      const x = l + ((r - l) * j) / 16
      k.box(x, top - shelf / 2 - 0.016, reach / 2, 0.02, shelf, reach + 0.01, tint.joint)
      if (!i) k.box(x + 1.6, top - shelf - 0.05, 0.75, 0.14, 0.1, 0.14, tint.steel)
    }
  }
  k.box(
    l - 0.3,
    (tops[0] - shelf + roof) / 2,
    (reach - 0.3) / 2,
    0.6,
    roof - tops[0] + shelf,
    reach + 0.3,
    tint.concrete
  )
  for (const [b, t] of storeys) {
    plate(k, l, b, corner, t, z, tint.ribbon)
    k.box((l + corner) / 2, b + 0.04, z + 0.035, corner - l, 0.08, 0.07, black)
    for (let i = 0; i <= n; i++) {
      const major = !(i % 2)
      k.box(l + i * unit, (b + t) / 2, z + 0.05, major ? 0.15 : 0.07, t - b, major ? 0.16 : 0.1, black)
      if (i < n) office(k, l + i * unit, l + (i + 1) * unit, [b, t], i, z)
    }
    curtain(k, [corner, r + z], [b, t], 4, { glass: tint.clear, frame: black, z })
  }
  plate(k, l - 0.6, roof, r, parapet, 0, tint.concrete)
  joints(
    k,
    [l, r],
    [roof, parapet],
    Array.from({ length: 15 }, (_, j) => l + ((r - l) * (j + 1)) / 16),
    []
  )
}

/** The ground wall folds back to a deep window at the east side of each bay. */
function folds(k: Kit, l: number, r: number, base: number) {
  const [foot, head, top] = [1.25, 5.05, tops[0] - shelf]
  const widths = [3.05, 2.9, 2.65, 2.3, 2, 1.65, 1.35],
    end = r - 6.8,
    size = (end - l) / widths.length,
    back = -0.6
  plate(k, l, base, r, foot, 0, tint.concrete)
  plate(k, l, head, end, top, 0, tint.concrete)
  widths.forEach((w, i) => {
    const a = l + i * size,
      b = a + size,
      q = b - 0.5,
      p = q - w
    const ring = (y: number): P3[] => [
      [a, y, 0],
      [b, y, 0],
      [q, y, back],
      [p, y, back],
    ]
    sheet(
      k,
      [
        [a, foot, 0],
        [p, foot, back],
        [p, head, back],
        [a, head, 0],
      ],
      tint.concrete
    )
    sheet(
      k,
      [
        [q, foot, back],
        [b, foot, 0],
        [b, head, 0],
        [q, head, back],
      ],
      tint.concrete
    )
    sheet(k, ring(foot), tint.concrete)
    soffit(k, ring(head).reverse())
    plate(k, p, foot, q, head, back, tint.ribbon)
    for (const y of [foot + 0.04, head - 0.04]) k.box((p + q) / 2, y, back + 0.03, w, 0.08, 0.08, black)
    for (const x of [p + 0.03, q - 0.03])
      k.box(x, (foot + head) / 2, back + 0.03, 0.06, head - foot, 0.08, black)
    // A blind behind the upper third of the wide lab windows.
    if (i < 2) plate(k, p + 0.06, head - 1.15, q - 0.06, head - 0.08, back + 0.012, 'glass:#6f8b87')
  })
  joints(
    k,
    [l, end],
    [head, top],
    widths.map((_, i) => l + (i + 1) * size),
    []
  )
  joints(
    k,
    [l, end],
    [base, foot],
    widths.map((_, i) => l + (i + 1) * size),
    []
  )
  // Corner bay, with a high strip of glass that turns on to the piazza.
  const s = r - 4.6
  plate(k, end, foot, r, strip[0], 0, tint.concrete)
  plate(k, end, strip[1], r, top, 0, tint.concrete)
  plate(k, end, strip[0], s, strip[1], 0, tint.concrete)
  recess(k, s, r, 3)
  joints(k, [end, r], [strip[0], top], [end + 0.01], [strip[0]])
}

/** The high strip, set 12 cm back in its opening. */
function recess(k: Kit, l: number, r: number, n: number) {
  const [b, t] = strip,
    z = -0.12
  curtain(k, [l, r], strip, n, { glass: tint.ribbon, frame: black, z })
  sheet(
    k,
    [
      [l, b, 0],
      [r, b, 0],
      [r, b, z],
      [l, b, z],
    ],
    tint.concrete
  )
  sheet(
    k,
    [
      [l, t, 0],
      [l, t, z],
      [r, t, z],
      [r, t, 0],
    ],
    tint.soffit
  )
  k.box(l - 0.01, (b + t) / 2, z / 2, 0.02, t - b, -z, tint.concrete)
}

/** White stair block, then a full height slot of clear glass with doors at its foot. */
function stairBlock(k: Kit, l: number, r: number, base: number) {
  const slot = r - 2.2,
    [a, b] = [l + 1.5, l + 2.25]
  const [foot, head] = [2, 14.8]
  plate(k, l, base, a, parapet, 0, tint.concrete)
  plate(k, b, base, slot, parapet, 0, tint.concrete)
  plate(k, a, base, b, foot, 0, tint.concrete)
  plate(k, a, head, b, parapet, 0, tint.concrete)
  k.box(b + 0.01, (foot + head) / 2, -0.12, 0.02, head - foot, 0.23, tint.concrete)
  k.box(a - 0.01, (foot + head) / 2, -0.12, 0.02, head - foot, 0.23, tint.concrete)
  curtain(k, [a, b], [foot, head], 1, {
    glass: tint.ribbon,
    frame: black,
    transoms: [5.5, 7.5, 9.8, 12.3],
    z: -0.2,
  })
  for (const y of [3.4, 7.1, 11.8]) plate(k, a, y, b, y + 0.45, -0.18, 'glass:#8fb3ab')
  joints(k, [l, slot], [base, parapet], [b + 0.01, l + 4.6, l + 7], [])
  for (const y of [third, second - 0.1, levels.first]) {
    joints(k, [l, a], [y, y], [], [y])
    joints(k, [b, slot], [y, y], [], [y])
  }
  // Plant doors, their closer rail and the red dry riser cabinet.
  const ground = 0.46,
    grey = 'enamel:#a4a8a9'
  for (const s of [-1, 1]) {
    k.box(l + 7 + s * 0.49, ground + 1.15, 0.03, 0.96, 2.3, 0.06, grey)
    k.box(l + 7 + s * 0.12, ground + 1.05, 0.075, 0.04, 0.3, 0.04, tint.dark)
  }
  k.box(l + 7, ground + 2.4, 0.06, 0.9, 0.1, 0.14, tint.dark)
  k.box(slot - 0.55, ground + 1.35, 0.06, 0.42, 0.55, 0.12, 'enamel:#a8262a')

  const z = -0.35
  curtain(k, [slot, r], [ground + 2.4, parapet - 0.3], 1, {
    glass: tint.clear,
    z,
    transoms: [levels.first + 1.6, second - 0.3, third - 0.3],
  })
  for (const y of [levels.first + 0.1, 5.9, 9.7, 14])
    k.box((slot + r) / 2, y, z + 0.02, 2.2, 0.05, 0.05, tint.steel)
  plate(k, slot, base, r, ground + 2.4, z, tint.clear)
  doorPair(k, (slot + r) / 2, ground, z + 0.05, 2.1, 2.4, 'metal:#c9cdcc')
  k.box((slot + r) / 2, parapet - 0.15, z / 2, 2.2, 0.3, -z, tint.steel)
  k.box((slot + r) / 2, (base + ground) / 2, z / 2, 2.2, ground - base, -z, tint.concrete)
  for (const x of [slot - 0.01, r + 0.01])
    k.box(x, (base + parapet) / 2, z / 2 - 0.001, 0.02, parapet - base, -z, tint.concrete)
}

function piazzaEnd(k: Kit, w: number, base: number) {
  const l = -w / 2,
    r = w / 2,
    size = w / 8,
    x = (i: number) => l + i * size,
    end = x(5),
    pier = 0.52,
    z = -0.2
  const top = tops[0] - shelf
  // Bands in line with the shelves, then the parapet.
  for (const t of tops) k.box((l + end) / 2, t - shelf / 2, -0.5, end - l, shelf, 1, tint.concrete)
  plate(k, l, roof, end, parapet, 0, tint.concrete)
  for (const [i, [b, t]] of storeys.entries()) {
    curtain(k, [l - z, x(1)], [b, t], 2, { glass: tint.clear, frame: black, z })
    k.box(x(1) + pier / 2, (b + t) / 2, -0.5, pier, t - b, 1, tint.concrete)
    for (let j = 1; j < 5; j++) {
      const a = x(j) + pier,
        c = x(j + 1)
      // The plain wall closes the last bay with a thin return.
      const side = j < 4 ? pier : 0.04
      k.box(c + side / 2, (b + t) / 2, -0.503, side, t - b, 1, tint.concrete)
      const louvre = t - (i ? 0.62 : 0.72)
      folded(
        k,
        [
          [a, b],
          [c, b],
        ],
        [
          [a, t],
          [c, t],
        ],
        { glass: 'glass:#5d7482', frame: black, deep: 0.85 },
        (span) => {
          const s = span / 2
          plate(k, -s, louvre, s, t - 0.07, 0.012, black)
          for (const y of [b + 0.72, louvre, ...(i ? [] : [louvre - 0.8])])
            k.box(0, y, 0.03, span, 0.06, 0.05, black)
          k.box(0, (b + 0.72 + louvre) / 2, 0.028, 0.055, louvre - b - 0.72, 0.045, black)
          if (j > 1) plate(k, -s, b + 0.72, -s + 0.72, i ? louvre : louvre - 0.8, 0.02, black)
        }
      )
    }
  }
  // Fascia with the name, the high strip and the wall at the foot.
  plate(k, l, strip[1], end, top, 0, tint.concrete)
  plate(k, l, base, end, strip[0], 0, tint.concrete)
  for (let j = 0; j < 5; j++) {
    const a = j ? x(j) + pier : l
    if (j) plate(k, x(j), strip[0], a, strip[1], 0, tint.concrete)
    recess(k, a, x(j + 1), j ? 1 : 2)
    if (j) k.box(x(j) - 0.01, (strip[0] + strip[1]) / 2, -0.06, 0.02, strip[1] - strip[0], 0.12, tint.concrete)
  }
  nameplate(k, l + 4, 6.2, 0)
  joints(k, [l, end], [roof, parapet], [1, 2, 3, 4, 5].map(x), [])
  joints(k, [l, end], [strip[1], top], [1, 2, 3, 4, 5].map(x), [])

  // Plain panels with one full height slot. The end panel returns to meet the link.
  const [a, b] = [x(7) - 0.88, x(7)],
    foot = 0.9,
    head = roof - shelf
  plate(k, end, base, a, parapet, 0, tint.concrete)
  plate(k, a, base, b, foot, 0, tint.concrete)
  plate(k, a, head, b, parapet, 0, tint.concrete)
  k.box((b + r) / 2, (base + parapet) / 2, -0.25, r - b, parapet - base, 0.5, tint.concrete)
  k.box(a - 0.01, (foot + head) / 2, -0.11, 0.02, head - foot, 0.21, tint.concrete)
  curtain(k, [a, b], [foot, head], 1, {
    glass: tint.ribbon,
    frame: black,
    z: -0.16,
    transoms: [levels.first + 3.4, third - 0.6],
  })
  joints(k, [end, a], [base, parapet], [end + 0.01, x(6)], [tops[0], third, roof])
  joints(k, [b, r], [base, parapet], [], [tops[0], third, roof])
}

/** Frosted fins stand proud of the clear glass between the two wings. */
function link(k: Kit, w: number, base: number) {
  const { south: top } = linkTop,
    n = 12,
    deck = levels.first
  curtain(k, [-w / 2, w / 2], [deck, top - 0.3], n, {
    glass: tint.clear,
    transoms: [second - 0.1, third - 0.3],
  })
  curtain(k, [-w / 2, w / 2], [0, deck - 0.6], n, { glass: tint.ribbon })
  k.box(0, deck - 0.3, 0.1, w, 0.6, 0.2, tint.concrete)
  k.box(0, base / 2, 0.02, w, -base, 0.1, tint.concrete)
  k.box(0, top - 0.15, 0.04, w, 0.3, 0.2, tint.steel)
  // Floor edges and lit ceilings show faintly through the glass.
  for (const y of [second - 0.45, third - 0.65]) {
    plate(k, -w / 2, y, w / 2, y + 0.3, 0.012, 'glass:#9fb4b4')
    plate(k, -w / 2, y - 0.14, w / 2, y - 0.06, 0.013, 'glass:#d8e0d6')
  }
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n - 0.5) * w
    k.box(x, (deck + top + 0.2) / 2, 0.52, 0.045, top + 0.2 - deck, 0.78, tint.frosted)
    for (const y of [second - 0.1, third - 0.3]) k.box(x, y, 0.1, 0.09, 0.07, 0.2, tint.dark)
  }
}

/** The faces stand 15 mm out from the mapped line, clear of the roof edge behind them. */
const out = (k: Kit, paint: () => void) => k.at(0, 0, 0.015, 0, paint)

/** Drawn in map coordinates, with y = 0 at the ground floor. */
export function rayDolbySouthWing(k: Kit) {
  onFace(k, faces.southFront, (w, base) => {
    const l = -w / 2,
      r = w / 2,
      slot = l + 11.7
    out(k, () => {
      stairBlock(k, l, slot, base)
      frame(k, slot + 0.6, r)
      folds(k, slot, r, base)
    })
  })
  onFace(k, faces.southEast, (w, base) => out(k, () => piazzaEnd(k, w, base)))
  onFace(k, faces.linkSouth, (w, base) => link(k, w, base))
}
