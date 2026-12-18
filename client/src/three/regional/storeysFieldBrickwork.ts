import type { Kit } from '../kit'
import { satin } from './eddington'
import { panel, quad, reveal, shelf, wall, type Point } from './eddingtonElevations'

// The MUMA buildings share this two-direction buff brickwork, carved
// seating, stepped soffits, stainless flashings and radial brick specials.
// https://www.brick.org.uk/brick-bulletin/storeys-field
// https://architecturetoday.co.uk/storeys-fields-forever/
export const buff = 'stock:#fff9ee'
const limestone = 'portland:#e3dccb'

export function soldiers(k: Kit, w: number, h: number) {
  k.box(0, h - 0.899, 0.012, 1.77, w, 0.052, buff, 0, 0, Math.PI / 2)
  k.box(0, h - 1.808, 0.023, 0.203, w - 0.024, 0.051, 'stock:#eadfc9', 0, 0, Math.PI / 2)
  k.box(0, h - 0.16, 0.023, 0.218, w - 0.024, 0.047, 'stock:#f2ead5', 0, 0, Math.PI / 2)
  k.box(0, 0.096, 0.008, 0.241, w - 0.017, 0.055, 'stock:#d0c6b5', 0, 0, Math.PI / 2)
  k.box(0, h, -0.034, w + 0.061, 0.065, 0.223, satin)
  panel(k, 0, h - 0.056, 0.054, w, 0.041, '#736b5e')
}

// An open circle is a recessed inner fan and two rings. Avoid the backs,
// sidewalls and end caps of the old three nested cylinders per aperture.
export function circle(x: number, y: number, r: number, z: number, a: number): Point {
  return [x + r * Math.cos(a), y + r * Math.sin(a), z]
}

export function ring(
  k: Kit,
  x: number,
  y: number,
  r: number,
  z: number,
  R: number,
  Z: number,
  n: number,
  palette: string[],
  threshold = false
) {
  for (let i = 0; i < n; i++) {
    if (threshold && i >= (2 * n) / 3 && i < (5 * n) / 6) continue
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n
    const a0 = circle(x, y, r, z, a),
      b0 = circle(x, y, r, z, b)
    const a1 = circle(x, y, R, Z, a),
      b1 = circle(x, y, R, Z, b)
    const tint = palette[i % palette.length]
    if (r === 0) k.tri(a0, a1, b1, tint)
    else if (palette === radialBrick) {
      // Orient the bed joints along the radius. The inner edge covers
      // fewer courses than the outer one on the smallest pinholes.
      const u = 0.243 * (i % 7),
        v = (Math.PI * (r + R)) / n,
        end = u + Math.hypot(R - r, Z - z)
      k.tri(a0, a1, b1, tint, [
        [u, 0],
        [end, 0],
        [end, v],
      ])
      k.tri(a0, b1, b0, tint, [
        [u, 0],
        [end, v],
        [u, v],
      ])
    } else quad(k, a0, a1, b1, b0, tint)
  }
}

export const radialBrick = ['stock:#f9ebd7', 'stock:#f2e2ca', 'stock:#fff7e5', 'stock:#faead1', 'stock:#f2e8db']
export function port(k: Kit, x: number, y: number, r: number, glazed: boolean, background = 'glass:#34464b') {
  const n = r > 0.6 ? 40 : r > 0.2 ? 24 : 12
  const inner = glazed ? r - 0.078 : r
  const z = glazed ? 0.092 : 0.063
  if (!glazed && r < 0.2) {
    k.cyl(x, y, 0.042, inner, inner, 0.054, background, n, Math.PI / 2)
  } else {
    ring(k, x, y, 0, 0.027, inner, 0.027, n, [background])
    ring(k, x, y, inner, 0.027, inner, z, n, glazed ? ['#615c54'] : ['#7b6046', '#624e3a', '#715945'])
  }
  if (glazed) ring(k, x, y, inner, z, r, z + 0.006, n, [satin])
  ring(k, x, y, r, z + 0.006, r + Math.min(0.19, r * 0.88), 0.019, n, radialBrick)
}

export function spout(k: Kit, x: number, h: number, drop = false) {
  const y = h - 1.075
  panel(k, x, h - 0.52, 0.086, 0.229, 1.08, '#554f41')
  panel(k, x, h - 0.505, 0.092, 0.16, 1.037, '#857663')
  for (const s of [-1, 1]) {
    k.box(x + s * 0.096, y + 0.057, 0.223, 0.016, 0.159, 0.39, satin)
    wall(k, x + 0.113 * s, 0.088, x + 0.057 * s, 0.073, y, h - 0.014, buff)
  }
  k.box(x, y, 0.22, 0.204, 0.029, 0.407, satin)
  if (drop) {
    panel(k, x, (y + 0.34) / 2, 0.071, 0.37, y - 0.32, '#52493c')
    k.box(x, (y + 0.34) / 2, 0.096, 0.262, y - 0.32, 0.098, satin)
    panel(k, x - 0.096, (y + 0.34) / 2, 0.151, 0.026, y - 0.32, '#d9d9c9')
  }
}

// Stone seat joints and the upswept dividers at the ends of each slab.
export function seat(k: Kit, x: number, width: number, n: number, z = 0) {
  const step = width / n
  panel(k, x, 0.225, z + 0.041, width, 0.15, '#857766')
  for (let i = 0; i < n; i++) {
    const u = x + (i + 0.5 - n / 2) * step
    reveal(k, u, 0.348, step - 0.014, 0.218, z - 0.006, z + 0.278, limestone)
    panel(k, u, 0.348, z + 0.278, step - 0.014, 0.218, limestone)
    if (!i) continue
    const mid = u - step / 2
    for (const s of [-1, 1]) {
      const p = mid + s * 0.132,
        q = mid + s * 0.048
      const a: Point = [p, 0.453, z + 0.05],
        b: Point = [q, 0.577, z + 0.05]
      const c: Point = [q, 0.577, z + 0.276],
        d: Point = [p, 0.453, z + 0.276]
      // On the slope, measure the stone along the bevel and front to back.
      const run = Math.hypot(q - p, 0.124)
      k.tri(a, b, c, limestone, [
        [0, 0],
        [run, 0],
        [run, 0.226],
      ])
      k.tri(a, c, d, limestone, [
        [0, 0],
        [run, 0.226],
        [0, 0.226],
      ])
      k.tri([p, 0.453, z + 0.277], [q, 0.453, z + 0.277], [q, 0.577, z + 0.277], limestone)
    }
    shelf(k, mid, 0.577, 0.096, z + 0.05, z + 0.276, limestone)
    panel(k, mid, 0.517, z + 0.277, 0.096, 0.12, limestone)
  }
}

// The interiors are glimpses only. Blinds, lining and the far lights sit
// at separate depths behind a reflective pane. Leave circulation untouched.
export function lights(
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  n: number,
  transom = 0,
  door = false
) {
  const b = y - h / 2,
    t = y + h / 2
  const back = 0.058,
    z = 0.176
  panel(k, x, y, back, w, h, '#403e37')
  for (let i = 0; i < n; i++) {
    const p = w / n,
      u = x + (i + 0.5 - n / 2) * p
    panel(
      k,
      u,
      y,
      0.069,
      p - 0.052,
      h - 0.084,
      ['glass:#34505a', 'glass:#293c47', 'glass:#3f5454', 'glass:#31454c'][i % 4]
    )
    if (h > 1) {
      const edge = i % 2 ? 1 : -1
      const lining = u + edge * (p / 2 - 0.131)
      panel(k, lining, y, 0.081, 0.147, h - 0.186, '#4c504c')
      panel(k, lining + edge * 0.049, y, 0.089, 0.048, h - 0.186, '#766858')
      if (!door) {
        const width = p * (0.56 + 0.082 * (i % 4))
        panel(k, u, b + 0.275, 0.099, p - 0.042, 0.396, '#544d42')
        panel(k, u, b + 0.487, 0.111, p - 0.042, 0.049, '#736044')
        if (i % 3 !== 1) panel(k, u, t - 0.278, 0.092, width, 0.21, '#616560')
      } else if (transom) {
        panel(k, u, transom - 0.349, 0.094, p * 0.43, 0.025, '#979485')
      }
    }
    if (i > 0) k.box(u - p / 2, y, z, 0.075, h - 0.066, 0.074, satin)
  }
  k.box(x, y, 0.146, w - 0.101, h - 0.11, 0.022, 'plateGlass:#9ab9c7')
  // Box sections close the head, sill and both inside returns.
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - 0.053), y, 0.128, 0.107, h, 0.152, satin)
    k.box(x, y + s * (h / 2 - 0.043), 0.136, w, 0.086, 0.146, satin)
    if (door) {
      k.box(x + s * 0.127, 1.17, 0.239, 0.035, 0.761, 0.044, satin)
      for (const u of [0.897, 1.45]) k.box(x + s * 0.127, u, 0.218, 0.032, 0.031, 0.081, satin)
    }
  }
  if (transom) k.box(x, transom, z + 0.025, w, door ? 0.123 : 0.166, 0.112, satin)
  if (!door) k.box(x, b, 0.147, w + 0.072, 0.081, 0.301, satin)
  shelf(k, x, t - 0.068, w - 0.204, back, 0.141, '#766858')
}

export function oakLeaves(k: Kit, x: number, w: number, h: number, z: number) {
  panel(k, x, h / 2, z, w, h, '#503621')
  const tints = ['#ac774e', '#b77e51', '#c38d5d', '#b68054', '#c88e5a', '#b98155', '#b17847']
  const step = w / 24
  for (let i = 0; i < 24; i++)
    panel(k, x + (i - 11.5) * step, h / 2, z + 0.013, step - 0.003, h - 0.02, tints[i % tints.length])
  for (const s of [-1, 1]) {
    panel(k, x + s * 0.027, h / 2, z + 0.023, 0.043, h, '#845335')
    panel(k, x + s * (w / 2 - 0.021), h / 2, z + 0.023, 0.041, h, '#714933')
  }
}
