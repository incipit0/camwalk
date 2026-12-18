import type { Kit } from '../kit'

// Station Square facade coordinates. Use only the visible skins of infill
// panels. All three planes take their UVs from the wall axes in metres,
// including the deep jambs viewed along the two covered walks.
export function face(k: Kit, x: number, y: number, z: number, w: number, h: number, tint: string) {
  const l = x - w / 2,
    r = x + w / 2,
    b = y - h / 2,
    t = y + h / 2
  k.tri([l, b, z], [r, b, z], [r, t, z], tint)
  k.tri([l, b, z], [r, t, z], [l, t, z], tint)
}

export function jamb(k: Kit, x: number, y: number, z: number, d: number, h: number, tint: string) {
  const l = z + d / 2,
    r = z - d / 2,
    b = y - h / 2,
    t = y + h / 2
  k.tri([x, b, l], [x, b, r], [x, t, r], tint, [
    [-l, b],
    [-r, b],
    [-r, t],
  ])
  k.tri([x, b, l], [x, t, r], [x, t, l], tint, [
    [-l, b],
    [-r, t],
    [-l, t],
  ])
}

export function soffit(k: Kit, x: number, y: number, z: number, w: number, d: number, tint: string) {
  const l = x - w / 2,
    r = x + w / 2,
    b = z + d / 2,
    t = z - d / 2
  k.tri([l, y, b], [r, y, b], [r, y, t], tint)
  k.tri([l, y, b], [r, y, t], [l, y, t], tint)
}

// The glass rectangle at these coordinates is the surveyed door in the
// arcade access model. Keep all ironmongery tight against the two leaves.
export function courtDoors(k: Kit, x: number, z: number, finish: string) {
  const edge = 'metal:#bca98b'
  k.box(x, 1.31, z, 1.99, 2.62, 0.121, 'plateGlass:#90aab2')
  for (const s of [-1, 1]) {
    const stile = x + s * 0.951
    face(k, stile, 1.31, z + 0.099, 0.089, 2.62, finish)
    for (const side of [-1, 1]) jamb(k, stile + side * 0.0445, 1.31, z + 0.058, 0.083, 2.62, finish)
    face(k, x + s * 0.039, 1.31, z + 0.073, 0.072, 2.55, finish)
    face(k, x + s * 0.471, 1.073, z + 0.086, 0.861, 0.047, edge)
    const pull = x + s * 0.135
    face(k, pull, 1.2, z + 0.182, 0.045, 0.986, edge)
    for (const side of [-1, 1]) {
      jamb(k, pull + side * 0.0225, 1.2, z + 0.154, 0.056, 0.986, edge)
      soffit(k, pull, 1.2 + side * 0.493, z + 0.154, 0.045, 0.056, edge)
    }
    for (const y of [0.813, 1.592]) {
      face(k, x + s * 0.09, y, z + 0.151, 0.09, 0.047, edge)
      jamb(k, x + s * 0.049, y, z + 0.109, 0.086, 0.047, edge)
    }
  }
  for (const y of [0.101, 2.536]) {
    face(k, x, y, z + 0.076, 1.871, 0.163, finish)
    face(k, x, y + 0.065, z + 0.08, 1.87, 0.018, edge)
  }
}

// The grocery shops have narrow chiller runs beyond the window displays.
// Stagger the shelf heights and sightlines, keeping an aisle clear in front
// of each door. The modelled fittings all stay behind the existing glass.
export function grocery(
  k: Kit,
  x: number,
  z: number,
  w: number,
  bay: number,
  door: boolean,
  store: 'Tesco' | 'Sainsbury'
) {
  const rail = 'metal:#353a3c',
    edge = 'metal:#bdbab2',
    timber = store === 'Sainsbury'
  const packets = [
    'metal:#d2934a',
    'metal:#b5614e',
    'metal:#819865',
    'metal:#bead8a',
    'metal:#949b9f',
    'metal:#79554c',
    'metal:#607a82',
  ]
  face(k, x, 1.626, z, w, 3.263, 'glass:#3a4c58')
  face(k, x, 2.712, z + 0.007, w, 0.997, 'metal:#707274')
  if (door) {
    // The aisle is a shallow relief behind the doors. Taper the side
    // shelves and the floor to the same width at the distant chiller.
    const end = w * 0.182
    face(k, x, 1.376, z + 0.008, end, 0.896, rail)
    for (let i = 0; i < 4; i++) {
      const y = 0.998 + i * 0.179
      face(k, x, y, z + 0.019, end, 0.024, edge)
      for (let j = 0; j < 7; j++) {
        const u = x + ((j - 3) * end) / 7
        const pack = (bay + i * 5 + Math.floor(j / 2)) % packets.length
        face(k, u, y + 0.076, z + 0.014, end / 7 - 0.014, 0.125, packets[pack])
        face(k, u, y + 0.086, z + 0.023, end / 7 - 0.042, 0.027, 'metal:#dbd3bc')
      }
    }
    face(k, x, 1.776, z + 0.017, end, 0.117, timber ? 'metal:#ba6734' : 'metal:#456993')
    face(k, x, 1.702, z + 0.031, end, 0.021, '!#c4c7b8')
    for (const s of [-1, 1]) face(k, x + s * end * 0.177, 1.353, z + 0.028, 0.026, 0.721, edge)
    const floor = (t: number, side: number): [number, number, number] => [
      x + side * (((1 - t) * w) / 6 + (t * end) / 2),
      0.05 + 0.884 * t,
      z + 0.075 - 0.057 * t,
    ]
    for (const [i, t] of [0, 0.394, 0.682, 0.878].entries()) {
      const next = [0.39, 0.678, 0.874, 1][i]
      const tile = i % 2 ? 'metal:#aaaba5' : 'metal:#9b9f9c'
      k.tri(floor(t, -1), floor(t, 1), floor(next, 1), tile)
      k.tri(floor(next, 1), floor(next, -1), floor(t, -1), tile)
    }
    face(k, x, 2.029, z + 0.012, w / 3, 0.368, 'metal:#84908f')
    for (const s of [-1, 1]) {
      const point = (t: number, row: number, inset: number): [number, number, number] => {
        const [u, y, d] = floor(t, s)
        return [u, y + (1.916 - 1.014 * t) * row, d + inset]
      }
      const strip = (a: number, b: number, y: number, h: number, inset: number, tint: string) => {
        const bl = point(a, y, inset),
          br = point(b, y, inset)
        const tl = point(a, y + h, inset),
          tr = point(b, y + h, inset)
        k.tri(bl, br, tr, tint)
        k.tri(bl, tr, tl, tint)
      }
      strip(0, 1, 0, 1, 0, rail)
      const spacing = [0, 0.349, 0.628, 0.842, 1]
      for (let i = 0; i < 5; i++) {
        const row = 0.075 + i * 0.177
        strip(0, 1, row, 0.021, 0.026, edge)
        for (let j = 0; j < 4; j++) {
          const tint = packets[(i + 3 * j + bay + s + packets.length) % packets.length]
          strip(spacing[j] + 0.012, spacing[j + 1] - 0.012, row + 0.021, 0.119, 0.009, tint)
          strip(spacing[j] + 0.032, spacing[j + 1] - 0.032, row + 0.08, 0.023, 0.018, 'metal:#dbcfbb')
        }
      }
      strip(0, 1, 0.943, 0.026, 0.019, '!#d8d3c1')
      face(k, x + s * w * 0.075, 2.116, z + 0.016, w * 0.105, 0.045, '!#b3b7b1')
    }
  }
  for (let i = 0; i < 4; i++) {
    const y = 2.28 + i * 0.214
    face(k, x, y, z + 0.014, w, 0.046, i % 2 ? rail : 'metal:#747574')
    for (const s of [-1, 1])
      face(
        k,
        x + s * w * 0.251,
        y + 0.037,
        z + 0.023,
        w * (i % 2 ? 0.286 : 0.167),
        0.034,
        i % 2 ? '!#e4dec6' : '!#a6acaa'
      )
  }
  const n = door ? 3 : 4
  const span = w / n
  for (let i = 0; i < n; i++) {
    const u = x + span * (i + 0.5 - n / 2)
    if (door && i === 1) continue
    const seed = bay * 3 + i * 2
    const height = 1.928 + (seed % 3) * 0.079
    face(k, u, height / 2, z + 0.006, span - 0.053, height, 'metal:#413d36')
    face(k, u, height - 0.055, z + 0.023, span - 0.055, 0.126, timber ? 'metal:#b25a22' : 'metal:#344b63')
    face(k, u, height - 0.142, z + 0.025, span - 0.125, 0.026, '!#b5b9a8')
    for (let j = 0; j < 5; j++) {
      const y = 0.165 + (j * (height - 0.369)) / 5
      face(k, u, y, z + 0.03, span - 0.063, 0.039, edge)
      for (let l = 0; l < 5; l++) {
        const v = u + ((l - 2) * (span - 0.121)) / 5
        const pack = (seed + 3 * j + 2 * Math.floor(l / 2) + Math.floor(l / 4)) % packets.length
        const h = 0.185 + 0.011 * ((l + pack) % 6)
        face(k, v, y + h / 2 + 0.02, z + 0.017, (span - 0.216) / 5, h, packets[pack])
        face(
          k,
          v,
          y + 0.127,
          z + 0.026,
          (span - 0.238) * (pack % 2 ? 0.117 : 0.154),
          pack % 3 ? 0.035 : 0.069,
          pack % 2 ? 'metal:#ecddbd' : rail
        )
        if (l % 3 === 0) face(k, v, y, z + 0.037, 0.096, 0.048, 'metal:#ddb977')
      }
    }
    face(k, u - span / 2 + 0.031, height / 2, z + 0.031, 0.053, height, edge)
  }
}
