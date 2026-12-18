import type { Kit } from '../kit'
import type { Point } from './millParadeRoof'
import { panel as face, oval, quad } from './millPanels'

// Conventional timber framing around the four quite different windows.
// Keep the room in one instance behind the projecting cabinets. The
// existing interior material supplies the deeper view and its parallax.
export function windowBay(
  k: Kit,
  x: number,
  w: number,
  base: number,
  top: number,
  paint: string,
  room: string,
  pane: string,
  plinth = paint,
  backdrop = 0
) {
  const y = (top + base) / 2
  // The panorama sampled by the interior material depends on the centre
  // of its backing. Crop to an aisle or counter within the framing.
  k.box(x + backdrop, y, 0.042, w - 0.054, top - base - 0.034, 0.045, room)
  k.box(x, base / 2 - 0.026, 0.121, w, base + 0.052, 0.237, plinth)
  k.box(x, base - 0.005, 0.157, w + 0.011, 0.069, 0.312, paint)
  face(k, x, base - 0.07, 0.251, w, 0.029, '#242027')
  for (const s of [-1, 1]) k.box(x + s * (w / 2 - 0.028), y, 0.168, 0.056, top - base, 0.245, paint)
  k.box(x, y, 0.281, w - 0.091, top - base - 0.021, 0.007, pane)
  k.box(x, top - 0.02, 0.17, w, 0.045, 0.257, paint)
}

export function shopEntrance(
  k: Kit,
  x: number,
  w: number,
  paint: string,
  room: string,
  head: number,
  base: number,
  backdrop: number,
  pier: -1 | 0 | 1 = 0
) {
  face(k, x, 1.366, 0.023, w, 2.787, '#19171a')
  const panelTop = Math.min(2.241, head - 0.03)
  // Retain the existing axis and door leaf under the different heads.
  k.box(x, 1.135, 0.106, w - 0.102, 2.315, 0.052, paint)
  k.box(x + backdrop, (panelTop + base) / 2 - 0.021, 0.141, w - 0.161, panelTop - base - 0.084, 0.026, room)
  if (base > 0.25) k.box(x, base / 2, 0.147, w - 0.23, base - 0.131, 0.042, paint)
  for (const s of [-1, 1]) {
    // At 16A and 18 the outer jamb lies entirely inside the painted pier.
    if (s !== pier) k.box(x + s * (w / 2 - 0.032), head / 2, 0.125, 0.061, head, 0.122, paint)
    face(k, x + s * (w / 2 - 0.093), panelTop / 2, 0.167, 0.086, panelTop, paint)
    face(k, x + s * (w / 2 - 0.076), panelTop / 2, 0.173, 0.009, panelTop - 0.106, '#202025')
  }
  if (head > 2.33) {
    face(k, x, (head + panelTop) / 2, 0.116, w - 0.107, head - panelTop - 0.058, 'glass:#4c5352')
    k.box(x, panelTop, 0.12, w - 0.068, 0.052, 0.126, paint)
  }
  const handle = x + w / 2 - 0.114
  k.box(handle, 1.061, 0.222, 0.028, 0.398, 0.034, '#bca17e')
  face(k, handle - 0.006, 1.061, 0.242, 0.006, 0.391, '#ffeed0')
  for (const y of [0.89, 1.228]) k.box(handle, y, 0.187, 0.036, 0.034, 0.054, '#907356')
  k.box(x, 0.014, 0.121, w, 0.066, 0.261, '#9f9380')
}

// Join consecutive sections of a narrow strip, sharing the endpoints
// along the bend. Used for the flex and enamel handle as well as tapers.
export function ribbon(k: Kit, steps: number, tint: string, section: (i: number) => [Point, Point]) {
  let edge = section(0)
  for (let i = 1; i <= steps; i++) {
    const next = section(i)
    quad(k, edge[0], next[0], next[1], edge[1], tint)
    edge = next
  }
}

// Front half of a tapered container behind the window.
export function taper(
  k: Kit,
  x: number,
  y: number,
  z: number,
  top: number,
  base: number,
  h: number,
  tint: string
) {
  // Three faces of a regular hexagon, open against the window backing.
  const offsets = [-1, -0.5, 0.5, 1]
  ribbon(k, 3, tint, (i) => {
    const u = offsets[i],
      v = Math.sqrt(1 - u * u)
    return [
      [x + u * base, y - h / 2, z + v * base],
      [x + u * top, y + h / 2, z + v * top],
    ]
  })
}

// Rolled and swept lamp arms, a folded metal shade and a lit underside.
export function lamps(k: Kit, span: number, metal: string) {
  const points = [
    [3.385, 0.353],
    [3.546, 0.538],
    [3.508, 0.589],
    [3.413, 0.623],
  ]
  for (let i = -2; i <= 2; i++) {
    const x = i * span * 0.177
    for (let j = 1; j < points.length; j++) {
      const [a, b] = points[j - 1],
        [c, d] = points[j]
      quad(k, [x - 0.012, a, b], [x + 0.012, a, b], [x + 0.012, c, d], [x - 0.012, c, d], metal)
      quad(k, [x, a + 0.011, b], [x, a - 0.011, b], [x, c - 0.011, d], [x, c + 0.011, d], metal)
    }
    k.cyl(x, 3.364, 0.623, 0.033, 0.099, 0.116, metal, 6)
    k.cyl(x, 3.305, 0.623, 0.094, 0.094, 0.011, '!#ffe7b5', 6)
  }
}

export function bottle(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  tint: string,
  lid: string
) {
  // Each carton uses a single instance with the cap and label applied.
  k.box(x, y + h * 0.46, z - 0.035, w * 0.938, h * 0.92, 0.07, tint)
  face(k, x, y + h * 0.49, z + 0.003, w * 0.63, h * 0.31, '#f8ebcb')
  face(k, x, y + h * 0.955, z - 0.002, w * 0.598, h * 0.122, lid)
}

export function notice(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  paper: string,
  ink: string
) {
  face(k, x, y, z, w, h, paper)
  face(k, x, y + h * 0.277, z + 0.004, w * 0.728, h * 0.145, ink)
  for (let i = 0; i < 3; i++)
    face(k, x, y + (0.06 - i * 0.159) * h, z + 0.006, w * (i === 2 ? 0.43 : 0.74), 0.011, ink)
}

// A pendant with a stepped holder and highlight on the glass envelope.
export function bulb(k: Kit, x: number, y: number, z: number, top: number) {
  face(k, x, (top + y) / 2, z, 0.009, top - y, '#46352e')
  face(k, x, y + 0.047, z + 0.019, 0.057, 0.071, '#c3874b')
  oval(k, x, y - 0.021, z + 0.008, 0.081, 0.103, '!#ffd387', 6)
  face(k, x + 0.007, y - 0.023, z + 0.014, 0.023, 0.043, '!#fff6d9')
}
