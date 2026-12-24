import type { Kit } from '../kit'

type Point = [number, number, number]
const pale = '#ede4cd'
const engineering = ['#524f58', '#423f4a', '#585763', '#484859']
const shadow = '#292a34'
const glass = 'glass:#354153'

// Make a cast-iron light on a wall whose outside is at z = 0. Recess
// the glass behind both the white glazing bars and the projecting arch.
// A low rise gives a segmental head, a full radius a round head.
export function ironLight(
  k: Kit,
  x: number,
  bottom: number,
  spring: number,
  width: number,
  rise: number,
  door = false
) {
  const r = width / 2,
    h = spring - bottom
  const n = 16
  const point = (i: number, delta: number, z: number): Point => {
    const t = (Math.PI * i) / n
    return [x + (r + delta) * Math.cos(t), spring + (rise + delta) * Math.sin(t), z]
  }
  const trim = door ? '#352f35' : pale
  const pane = door ? shadow : glass
  for (let i = 0; i < n; i++) {
    // Divide the face of the arch into radial blue brick voussoirs.
    const a = point(i, 0, 0.129),
      b = point(i + 1, 0, 0.129)
    const c = point(i, 0.177, 0.129),
      d = point(i + 1, 0.177, 0.129)
    const colour = engineering[i % engineering.length]
    k.tri(a, c, d, colour)
    k.tri(a, d, b, colour)
    const e = point(i, 0, 0.034),
      f = point(i + 1, 0, 0.034)
    k.tri(e, a, b, shadow)
    k.tri(e, b, f, shadow)
    k.tri(c, point(i, 0.177, -0.002), point(i + 1, 0.177, -0.002), colour)
    k.tri(c, point(i + 1, 0.177, -0.002), d, colour)
    k.tri([x, spring, 0.034], e, f, pane)
    const p = point(i, 0, 0.075),
      q = point(i, -0.043, 0.075)
    k.tri(q, p, point(i + 1, 0, 0.075), trim)
    k.tri(q, point(i + 1, 0, 0.075), point(i + 1, -0.043, 0.075), trim)
  }
  k.box(x, bottom + h / 2, 0.017, width, h, 0.034, pane)
  for (const s of [-1, 1]) {
    k.box(x + s * (r + 0.053), bottom + h / 2, 0.046, 0.106, h, 0.098, '#57443f')
    k.box(x + s * (r - 0.028), bottom + h / 2, 0.06, 0.056, h, 0.071, trim)
  }
  k.box(x, spring, 0.063, width, 0.054, 0.054, trim)
  if (door) return
  k.box(x, bottom, 0.076, width + 0.24, 0.117, 0.208, 'stone:#655f65')
  const cols = width > 2 ? 5 : 4
  for (let i = 1; i < cols; i++) {
    const u = (2 * i) / cols - 1
    const top = h + rise * Math.sqrt(1 - u * u)
    k.box(x + u * r, bottom + top / 2, 0.061, 0.028, top, 0.039, pale)
  }
  const rows = Math.round(h / 0.411)
  for (let i = 1; i < rows; i++) {
    k.box(x, bottom + (h * i) / rows, 0.06, width, 0.028, 0.042, pale)
  }
  if (rise > 0.55) {
    // The curved transom follows the outer arch of the top light.
    for (let i = 0; i < n; i++) {
      const a = point(i, -0.315, 0.071),
        b = point(i + 1, -0.315, 0.071)
      k.tri(a, b, point(i + 1, -0.345, 0.071), pale)
      k.tri(a, point(i + 1, -0.345, 0.071), point(i, -0.345, 0.071), pale)
    }
  }
}

export function wheelLight(k: Kit, x: number, y: number, r: number) {
  // A spoke in each sixth of a turn. Keep the outer collar proud
  // of the glass and allow the hollow hub to show from below.
  const disk = (radius: number, z: number, d: number, finish: string) =>
    k.cyl(x, y, z, radius, radius, d, finish, 24, Math.PI / 2)
  disk(r + 0.154, 0.026, 0.096, '#424353')
  disk(r + 0.031, 0.077, 0.014, pale)
  disk(r, 0.085, 0.012, glass)
  for (let i = 0; i < 3; i++) k.box(x, y, 0.098, 2 * r, 0.03, 0.02, pale, 0, 0, (i * Math.PI) / 3)
  disk(r * 0.24, 0.111, 0.02, pale)
  disk(r * 0.162, 0.125, 0.014, glass)
}
