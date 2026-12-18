import type { Kit } from '../kit'
import { ivory } from './millCoopShops'

type Point = [number, number, number]

// Joinery on the four frontages opposite the cemetery. Keep the small
// mouldings in one mesh. Their ends butt against the stiles and rails.
export function quad(k: Kit, a: Point, b: Point, c: Point, d: Point, tint: string) {
  k.tri(a, b, c, tint)
  k.tri(a, c, d, tint)
}

export function panel(k: Kit, x: number, y: number, z: number, w: number, h: number, tint: string) {
  const l = x - w / 2,
    r = x + w / 2,
    b = y - h / 2,
    t = y + h / 2
  quad(k, [l, b, z], [r, b, z], [r, t, z], [l, t, z], tint)
}

export function bar(k: Kit, x: number, y: number, z: number, w: number, h: number, d: number, tint: string) {
  panel(k, x, y, z, w, h, tint)
  for (const s of [-1, 1]) {
    const u = x + (s * w) / 2,
      v = y + (s * h) / 2
    if (w < h) quad(k, [u, y - h / 2, z], [u, y + h / 2, z], [u, y + h / 2, z - d], [u, y - h / 2, z - d], tint)
    else quad(k, [x - w / 2, v, z], [x + w / 2, v, z], [x + w / 2, v, z - d], [x - w / 2, v, z - d], tint)
  }
}

// Four mitred slopes, rising for raised timber panels or falling for a
// window reveal. The interior and exterior dimensions are both explicit.
export function bevel(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  lip: number,
  depth: number,
  tint: string
) {
  const a = w / 2,
    b = h / 2,
    u = a - lip,
    v = b - lip,
    t = z + depth
  for (const s of [-1, 1]) {
    quad(k, [x - a, y + s * b, z], [x + a, y + s * b, z], [x + u, y + s * v, t], [x - u, y + s * v, t], tint)
    quad(k, [x + s * a, y - b, z], [x + s * a, y + b, z], [x + s * u, y + v, t], [x + s * u, y - v, t], tint)
  }
}

const lead = '#514d48'

// Exposed brick flaunching and small hollow clay pots. The count at
// No. 46 follows the two pots in the Cheffins view looking west.
// https://www.rightmove.co.uk/properties/773401063556017
export function chimney(k: Kit, x: number, y: number, z: number, width: number, pots: number, wall: string) {
  const depth = 0.46 + pots * 0.3
  k.box(x, y - 0.9, z, width, 1.8, depth, wall)
  k.box(x, y - 0.2, z, width + 0.054, 0.068, depth + 0.055, wall)
  k.box(x, y, z, width + 0.117, 0.125, depth + 0.119, wall)
  k.box(x, y + 0.076, z, width + 0.075, 0.037, depth + 0.076, lead)
  for (let i = 0; i < pots; i++) {
    const centre = z + (i - (pots - 1) / 2) * 0.384,
      top = y + 0.418 + 0.053 * i
    function point(j: number, r: number, a: number): Point {
      return [x + r * Math.cos((j * Math.PI) / 4), a, centre + r * Math.sin((j * Math.PI) / 4)]
    }
    for (let j = 0; j < 8; j++) {
      const a = point(j, 0.113, top),
        b = point(j + 1, 0.113, top)
      quad(
        k,
        a,
        b,
        point(j + 1, 0.138, y + 0.09),
        point(j, 0.138, y + 0.09),
        pots === 1 ? '#805043' : '#b48460'
      )
      k.tri(a, b, [x, top, centre], '#403734')
    }
  }
}

// The 2026 Middleton photograph shows two distinct pitches at No. 44.
// The single paired light sits higher than the two nearer the old cinema.
// Follow both skew party lines as the shop extensions narrow towards the yard.
// https://capturingcambridge.org/mill-road-area/mill-road/44-mill-road-the-locomotive/
export function locomotiveRoof(k: Kit, w: number, number: 44 | 46) {
  const east = number === 46,
    front = east ? 3.46 : 3.81,
    ridge = front + 3.72,
    rear = front + 7.44,
    bottom = east ? 3.581 : 3.576,
    left = (d: number) => -w / 2 + 0.012 - (east ? 0.0252 : 0.1031) * d,
    right = (d: number) => w / 2 - 0.012 - (east ? 0.1452 : 0.0741) * d,
    split = (d: number) => left(d) * 0.576 + right(d) * 0.424
  function range(
    l: (d: number) => number,
    r: (d: number) => number,
    h: number,
    rise: number,
    wall: string,
    lights: number[]
  ) {
    // The lower pair over the old pub have less than 1.6 m between
    // the shop roof and gutter, including the cill and soldier course.
    const peak = h + rise,
      opening = Math.min(1.421, h - bottom - 0.437),
      y = h - 0.34 - opening / 2
    for (const side of [l, r]) {
      if (side === split && side === l) continue
      // Texture each cheek along its actual run, even on the party wall
      // that's almost perpendicular to the local x axis.
      const a: Point = [side(front), h, -front],
        b: Point = [side(rear), h, -rear],
        c: Point = [side(rear), bottom, -rear],
        d: Point = [side(front), bottom, -front],
        length = Math.hypot(b[0] - a[0], rear - front)
      k.tri(a, b, c, wall, [
        [0, h],
        [length, h],
        [length, bottom],
      ])
      k.tri(a, c, d, wall, [
        [0, h],
        [length, bottom],
        [0, bottom],
      ])
      k.tri(a, b, [side(ridge), peak, -ridge], wall, [
        [0, h],
        [length, h],
        [length / 2, peak],
      ])
    }
    for (const d of [front, rear]) {
      const a = l(d),
        b = r(d),
        e = d === front ? 1 : -1,
        u = l(ridge),
        v = r(ridge),
        slope = Math.hypot(ridge - front, rise),
        p: Point = [a, h, -d],
        q: Point = [b, h, -d],
        top: Point = [u, peak, -ridge]
      panel(k, (a + b) / 2, (h + bottom) / 2, -d, b - a, h - bottom, wall)
      k.tri(p, q, top, 'slate:#908c83', [
        [a, 0],
        [b, 0],
        [u, slope],
      ])
      k.tri(top, q, [v, peak, -ridge], 'slate:#908c83', [
        [u, slope],
        [b, 0],
        [v, slope],
      ])
      k.box((a + b) / 2, h - 0.05, -d + e * 0.033, b - a, 0.154, 0.198, '#352f2c')
      k.box((a + b) / 2, h + 0.007, -d + e * 0.111, b - a - 0.021, 0.046, 0.134, lead)
      if (d === rear) {
        for (const pos of lights) k.box(a + (b - a) * pos, y, -d - 0.029, 1.111, opening, 0.083, 'sash:#d7d5c8')
      }
    }
    k.box((l(ridge) + r(ridge)) / 2, peak, -ridge, r(ridge) - l(ridge), 0.119, 0.162, lead)
    for (const pos of lights) {
      const x = l(front) + (r(front) - l(front)) * pos,
        width = east ? 1.043 : 1.242,
        z = -front
      bevel(k, x, y, z + 0.003, width + 0.06, opening + 0.06, 0.03, 0.093, '#4c443a')
      bevel(k, x, y, z + 0.096, width, opening, 0.079, -0.061, ivory)
      k.box(x, y, z + 0.028, width - 0.135, opening - 0.131, 0.024, 'glass:#8fa5b8')
      if (east) bar(k, x, y + 0.025, z + 0.093, width - 0.087, 0.067, 0.055, ivory)
      else bar(k, x, y, z + 0.093, 0.074, opening - 0.044, 0.054, ivory)
      k.box(x, y - opening / 2 - 0.038, z + 0.07, width + 0.186, 0.082, 0.197, '#c5bca9')
      for (let i = -5; i <= 5; i++) {
        const unit = (width + 0.077) / 11
        panel(k, x + i * unit, h - 0.215, z + 0.017, unit - 0.008, 0.179, i % 3 ? '#7b6955' : '#8e7b68')
      }
    }
    const pipe = r(front) - 0.068
    bar(k, pipe, (h + bottom) / 2, 0.118 - front, 0.075, h - bottom, 0.125, '#393837')
    for (const y of [bottom + 0.36, h - 0.41]) bar(k, pipe, y, 0.135 - front, 0.113, 0.043, 0.055, lead)
  }
  if (east) {
    range(left, right, 5.938, 1.89, 'stock:#cbbb99', [0.371])
    chimney(k, right(ridge) - 0.415, 8.709, -ridge, 0.73, 2, 'stock:#bfad8c')
    // Surface-mounted pipework beside No. 46's single sash.
    const x = right(front) - 1.255
    bar(k, x, 4.647, 0.098 - front, 0.052, 2.146, 0.101, '#554e40')
    bar(k, x + 0.593, 5.684, 0.121 - front, 1.278, 0.041, 0.12, '#a3977b')
    bar(k, x + 0.409, 5.372, 0.073 - front, 0.086, 0.653, 0.077, '#6e6356')
  } else {
    range(left, split, 5.718, 1.883, 'stock:#c4b395', [0.517])
    range(split, right, 5.138, 1.901, 'stock:#b5a483', [0.274, 0.752])
    chimney(k, left(ridge) + 0.41, 8.295, -ridge, 0.487, 1, 'stock:#977d61')
    // Only the tops of the condenser and cowl clear the low shop roof.
    k.box(-1.735, 3.925, -3.365, 0.861, 0.712, 0.476, '#b2aea4')
    for (let i = 0; i < 7; i++) panel(k, -1.735, 4.219 - i * 0.072, -3.112, 0.698, 0.037, '#5a5754')
    k.box(2.038, 3.886, -2.172, 0.902, 0.647, 0.665, lead)
    k.box(2.038, 4.214, -2.172, 0.865, 0.12, 0.695, '#393736')
  }
}
