import type { Kit } from './kit'

// Shared joinery details for the Green Street bend. Sash counts, fanlights
// and the differences between the houses come from the council inventory.
// https://beta.capturingcambridge.org/wp-content/uploads/2018/01/Green-Street-in-400-years.pdf#page=4
// https://www.maidenheadplanning.co.uk/image/20200108-mercado-central-exterior-036-patricia-niven.jpg
export const ivory = '#e8e3d8'
const lead = 'metal:#48413b'
const brass = 'metal:#bc965b'
const mortar = 'portland:#c1b49a'

export function sash(k: Kit, x: number, y: number, w: number, h: number, n = 3, paint = ivory, depth = 0.045) {
  k.box(x, y, depth, w + 0.166, h + 0.172, 0.136, 'stock:#7e7165')
  k.box(x, y, depth + 0.061, w + 0.093, h + 0.09, 0.114, paint)
  k.box(x, y, depth + 0.114, w, h, 0.029, 'glass:#615e5b')
  for (let j = 1; j < n; j++) k.box(x + w * (j / n - 0.5), y, depth + 0.133, 0.021, h, 0.024, paint)
  k.box(x, y, depth + 0.152, w, 0.054, 0.053, paint)
  for (const side of [-1, 1]) k.box(x, y + side * h * 0.25, depth + 0.131, w, 0.018, 0.027, paint)
  k.box(x, y - h / 2 - 0.093, depth + 0.09, w + 0.29, 0.107, 0.306, 'portland:#d9ceb5')
  for (let i = -3; i <= 3; i++) {
    k.box(
      x + (i * (w + 0.162)) / 7,
      y + h / 2 + 0.171,
      depth + 0.015,
      (w + 0.162) / 7 - 0.005,
      0.207,
      0.095,
      i % 2 ? 'stock:#bea483' : 'stock:#c0a789',
      0,
      0,
      -i * 0.026
    )
  }
}

export function drain(k: Kit, x: number, h: number) {
  k.cyl(x, h / 2, 0.172, 0.046, 0.046, h, lead, 8)
  k.cyl(x, h - 0.31, 0.173, 0.137, 0.068, 0.284, lead, 8)
  for (const y of [0.25, 1.58, 3.7, 6.6, 9.01])
    if (y < h) {
      k.box(x, y, 0.108, 0.197, 0.045, 0.144, lead)
      k.cyl(x, y, 0.172, 0.061, 0.061, 0.079, lead, 8)
    }
}

export function dormer(k: Kit, x: number, h: number) {
  k.box(x, h + 0.61, -0.935, 1.363, 1.364, 1.245, 'slate:#746961')
  k.at(x, h + 0.621, -0.298, 0, () => sash(k, 0, 0, 0.884, 1.051, 2))
  for (const s of [-1, 1]) {
    k.box(x + s * 0.376, h + 1.405, -0.853, 0.824, 0.087, 1.52, 'slate:#59585a', 0, 0, -s * 0.358)
    k.box(x + s * 0.376, h + 1.386, -0.092, 0.828, 0.112, 0.081, ivory, 0, 0, -s * 0.358)
  }
  k.tri([x - 0.735, h + 1.257, -0.216], [x + 0.735, h + 1.257, -0.216], [x, h + 1.555, -0.216], ivory)
}

export function arch(k: Kit, x: number, y: number, r: number, frame: string, glow: string, z: number) {
  for (let j = 0; j < 16; j++) {
    const a = (Math.PI * j) / 16,
      b = (Math.PI * (j + 1)) / 16,
      c = (a + b) / 2
    k.tri(
      [x, y - 0.001, z],
      [x + r * Math.cos(a), y + r * Math.sin(a), z],
      [x + r * Math.cos(b), y + r * Math.sin(b), z],
      glow
    )
    k.box(
      x + (r + 0.05) * Math.cos(c),
      y + (r + 0.05) * Math.sin(c),
      z,
      0.107,
      r * 0.226,
      0.135,
      frame,
      0,
      0,
      c
    )
    if (j && j % 4 === 0)
      k.rod(x, y, z + 0.023, x + r * Math.cos(a), y + r * Math.sin(a), z + 0.023, 0.016, frame, 5)
  }
}

function hall(k: Kit, x: number, round: boolean) {
  const black = '#241f1f'
  const top = 2.335
  k.box(x, 1.226, 0.016, 1.324, 2.452, 0.195, 'stock:#706458')
  k.box(x, 1.24, 0.12, 1.171, 2.397, 0.071, black)
  if (round) arch(k, x, top, 0.565, black, '!#deb577', 0.152)
  else {
    k.box(x, top + 0.196, 0.121, 1.145, 0.432, 0.044, '!#ecc586')
    for (let i = -2; i <= 2; i++)
      for (const d of [-1, 1]) {
        const a = x + i * 0.224
        k.rod(a, top, 0.159, a + d * 0.109, top + 0.224, 0.159, 0.016, black, 5)
        k.rod(a + d * 0.109, top + 0.224, 0.159, a + d * 0.04, top + 0.412, 0.159, 0.016, black, 5)
      }
    k.box(x, top + 0.487, 0.109, 1.305, 0.156, 0.143, 'stock:#927f6e')
  }
  for (const side of [-1, 1]) {
    k.box(x + 0.568 * side, 1.28, 0.171, 0.085, 2.21, 0.073, mortar)
    for (const y of [0.632, 1.351, 1.978]) {
      const h = y === 1.978 ? 0.338 : 0.598
      k.box(x + side * 0.237, y, 0.159, 0.403, h, 0.049, '#403331')
      k.box(x + side * 0.237, y, 0.183, 0.325, h - 0.082, 0.028, black)
    }
  }
  k.box(x, 1.109, 0.227, 0.27, 0.073, 0.033, brass)
  k.ball(x, 1.642, 0.22, 0.04, 0.044, 0.042, brass)
  k.box(x, 0.118, 0.263, 1.25, 0.202, 0.474, mortar)
  k.box(x, 0.238, 0.158, 1.18, 0.104, 0.323, 'portland:#958879')
}

function grille(k: Kit, x: number, y: number, w: number) {
  k.box(x, y, 0.066, w, 0.309, 0.073, '#393331')
  for (let j = -2; j <= 2; j++) k.box(x, y + 0.059 * j, 0.113, w, 0.021, 0.051, lead)
}

export function house(k: Kit, w: number, h: number, pair: boolean) {
  k.box(0, h - 0.286, 0.063, w, 0.084, 0.212, mortar)
  k.box(0, h - 0.028, 0.044, w, 0.093, 0.202, 'portland:#a7987b')
  k.box(0, 0.111, 0.047, w, 0.207, 0.135, 'stock:#8d7f6d')
  if (!pair) {
    for (const x of [-w * 0.323, 0, w * 0.323]) {
      if (x <= 0) {
        sash(k, x, 1.647, 1.149, 1.676)
        grille(k, x, 0.352, 1.09)
      } else hall(k, x, false)
      sash(k, x, 4.993, 1.206, 2.195)
      sash(k, x, 8.146, 1.131, 1.387)
    }
    drain(k, -w / 2 + 0.089, h)
  } else {
    for (const sign of [-1, 1]) {
      const centre = (sign * w) / 4
      for (const d of [-1, 1]) {
        const x = centre + w * 0.118 * d
        if (d === sign) hall(k, x, true)
        else {
          sash(k, x, 1.762, 1.253, 1.742)
          grille(k, x, 0.406, 1.172)
        }
        sash(k, x, 4.99, 1.264, 2.111)
        sash(k, x, 7.947, 1.243, 1.922)
      }
      sash(k, centre, 10.471, 1.096, 1.221)
    }
    drain(k, 0, h)
  }
}

export function blade(
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  text: string,
  paint: string,
  ink: string,
  offset = 0.22
) {
  const z = offset + w / 2 + 0.097
  k.box(x, y + h * 0.5 + 0.106, z / 2 + w * 0.25, 0.046, 0.051, z + w * 0.5 + 0.06, lead)
  k.box(x, y + h * 0.5 + 0.108, 0.099, 0.063, 0.321, 0.145, lead)
  k.rod(x, y + h * 0.5 + 0.268, 0.153, x, y + h * 0.5 + 0.113, z + w * 0.22, 0.016, lead)
  k.box(x, y, z, 0.082, h, w, paint)
  for (const sign of [-1, 1]) {
    k.box(x, y + h * 0.5 + 0.053, z + sign * w * 0.32, 0.029, 0.109, 0.027, lead)
    if (!text) continue
    k.sign(x + sign * 0.044, y, z, w - 0.055, h - 0.066, text, paint, ink, (sign * Math.PI) / 2, {
      border: false,
      height: 0.56,
      weight: 600,
    })
  }
}
