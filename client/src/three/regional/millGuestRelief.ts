import type { Kit } from '../kit'

// Joinery shared by the two Guest Road pairs and the two shops opposite.
// Use exposed faces for mouldings. The backing walls are already solid.
export type Point = [number, number, number]
export function quad(
  k: Kit,
  a: Point,
  b: Point,
  c: Point,
  d: Point,
  tint: string,
  project?: (p: Point) => [number, number]
) {
  k.tri(a, b, c, tint, project && [project(a), project(b), project(c)])
  k.tri(a, c, d, tint, project && [project(a), project(c), project(d)])
}

export function face(k: Kit, x: number, y: number, z: number, w: number, h: number, tint: string) {
  const l = x - w / 2,
    r = x + w / 2,
    b = y - h / 2,
    t = y + h / 2
  quad(k, [l, b, z], [r, b, z], [r, t, z], [l, t, z], tint)
}

// The shadow line, panel and two sloping rails share the joinery batch.
export function field(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  bevel: number,
  paint: string,
  shade: string
) {
  k.box(x, y, z + 0.003, w, h, 0.014, shade)
  k.box(x, y, z + 0.017, w - bevel * 1.33, h - bevel * 1.33, 0.024, paint)
  if (bevel > 0.02)
    for (const s of [-1, 1])
      k.box(x, y + s * (h / 2 - 0.011), z + 0.012, w - 0.014, 0.022, 0.013, paint, -s * 0.68)
}

// A red gauged brick flat arch with radiating mortar joints.
export function soldiers(k: Kit, x: number, y: number, z: number, width: number, height: number) {
  const n = Math.round(width / 0.085)
  for (let i = 0; i < n; i++) {
    const l = (i + 0.04) / n - 0.5,
      r = (i + 0.96) / n - 0.5
    quad(
      k,
      [x + l * width, y, z],
      [x + r * width, y, z],
      [x + r * (width + 0.12), y + height, z],
      [x + l * (width + 0.12), y + height, z],
      ['#95533e', '#a15a44', '#99543c', '#ae674e'][i % 4]
    )
  }
}

// Mullions and meeting rails are raised above the actual glass. Use a
// folded lining on selected rooms, set well behind the outer reflection.
export function hungLight(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  paint: string,
  glass: string,
  draw = 0
) {
  const width = w - 0.119,
    height = h - 0.105
  k.box(x, y, z + 0.022, width, height, 0.017, glass)
  if (draw) {
    const lined = draw > 0.8
    const folds = width < 0.6 ? 2 : 4
    for (const sign of [-1, 1]) {
      const edge = x + (sign * width) / 2
      let prev = edge,
        prevTop = edge,
        back = z + 0.037
      const step = (sign * width * draw) / (folds * 2)
      for (let i = 1; i <= folds; i++) {
        const u = edge - step * i
        const uTop = edge - step * i * (1 + sign * 0.062)
        const v = z + (i % 2 ? 0.051 : 0.038)
        const bottom = y - height / 2,
          top = y + height / 2
        quad(
          k,
          [prev, bottom, back],
          [u, bottom, v],
          [uTop, top, v],
          [prevTop, top, back],
          lined ? (i % 2 ? '#a59e91' : '#979188') : i % 2 ? '#969693' : '#908d87'
        )
        prev = u
        prevTop = uTop
        back = v
      }
    }
    k.box(x, y, z + 0.067, width, height, 0.012, 'plateGlass:#aec2cc')
  }
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - 0.029), y, z + 0.044, 0.063, h, 0.098, paint)
    k.box(x, y + s * (h / 2 - 0.027), z + 0.045, w - 0.121, 0.056, 0.098, paint)
  }
  k.box(x, y + 0.022, z + 0.061, w - 0.105, 0.064, 0.083, paint)
}
