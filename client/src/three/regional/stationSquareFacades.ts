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

// Use the existing slotted metal finish for the fine repeats on vents,
// display strips and joinery. Its slots normally run diagonally at 7:19.
// Shear the UVs so the ribs follow the panel, with an explicit repeat count.
export function ribs(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  tint: string,
  count: number,
  vertical = false
) {
  const uv = (u: number, v: number): [number, number] => {
    const along = vertical ? v : u,
      across = vertical ? u : v
    return [along, (across * count - 0.5 - along * 7) / 19]
  }
  const l = x - w / 2,
    r = x + w / 2,
    b = y - h / 2,
    t = y + h / 2
  k.tri([l, b, z], [r, b, z], [r, t, z], tint, [uv(0, 0), uv(1, 0), uv(1, 1)])
  k.tri([l, b, z], [r, t, z], [l, t, z], tint, [uv(0, 0), uv(1, 1), uv(0, 1)])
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
      for (let j = -1; j <= 1; j++)
        face(
          k,
          x + (j * end) / 3,
          y + 0.076,
          z + 0.014,
          end / 3 - 0.013,
          0.125,
          packets[(bay + i * 5 + j + 1) % packets.length]
        )
      ribs(k, x, y + 0.086, z + 0.023, end, 0.027, 'grate:#e8dec1', 9, true)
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
      const spacing = [0, 0.412, 0.749, 1]
      for (let i = 0; i < 5; i++) {
        const row = 0.075 + i * 0.177
        strip(0, 1, row, 0.021, 0.026, edge)
        for (let j = 0; j < 3; j++) {
          const tint = packets[(i + 3 * j + bay + s + packets.length) % packets.length]
          strip(spacing[j] + 0.012, spacing[j + 1] - 0.012, row + 0.021, 0.119, 0.009, tint)
          if (j === 0 || j === i % 3)
            strip(spacing[j] + 0.044, spacing[j + 1] - 0.044, row + 0.08, 0.023, 0.018, 'metal:#dbcfbb')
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
  // Group like-coloured cartons and run the ticket strips across the
  // full chiller. Only the door interrupts the shelves for an aisle.
  const span = door ? w / 3 : w
  const units = door ? 1 : 3
  for (let i = 0; i < (door ? 2 : 1); i++) {
    const u = door ? x + (2 * i - 1) * span : x
    const seed = bay * 5 + i * 4
    const height = 1.928 + (seed % 3) * 0.079
    face(k, u, height / 2, z + 0.006, span - 0.053, height, 'metal:#413d36')
    face(k, u, height - 0.055, z + 0.023, span - 0.055, 0.126, timber ? 'metal:#b25a22' : 'metal:#344b63')
    face(k, u, height - 0.142, z + 0.025, span - 0.125, 0.026, '!#b5b9a8')
    const width = span - 0.118
    for (let j = 0; j < 5; j++) {
      const y = 0.165 + (j * (height - 0.369)) / 5
      face(k, u, y, z + 0.03, width + 0.035, 0.039, edge)
      const packs = 2 * units + 1
      for (let l = 0; l < packs; l++) {
        const pack = (seed + 3 * j + 2 * l) % packets.length
        const h = 0.185 + 0.011 * ((l + pack) % 6)
        const centre = u + width * ((l + 0.5) / packs - 0.5)
        face(k, centre, y + h / 2 + 0.02, z + 0.017, width / packs - 0.025, h, packets[pack])
      }
      ribs(
        k,
        u,
        y + 0.127,
        z + 0.026,
        width,
        j % 2 ? 0.035 : 0.063,
        (j + seed / 2) % 3 < 1 ? 'grate:#736858' : 'grate:#f8e6c7',
        units * (j % 2 ? 9 : 6),
        true
      )
      if (units > 1 || (seed + j) % 2)
        face(k, u + ((j % 3) - 1) * width * 0.306, y, z + 0.037, 0.12, 0.048, 'metal:#ddb977')
    }
    for (let j = 0; j < units; j++)
      face(k, u + span * (j / units - 0.5) + 0.031, height / 2, z + 0.031, 0.053, height, edge)
  }
}
