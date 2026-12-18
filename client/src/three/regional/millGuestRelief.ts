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

// The raised edges catch light differently above and below a door field.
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
  const outline = (inset: number, front: number): Point[] => {
    const a = w / 2 - inset,
      b = h / 2 - inset
    return [
      [x - a, y - b, front],
      [x + a, y - b, front],
      [x + a, y + b, front],
      [x - a, y + b, front],
    ]
  }
  const outer = outline(0, z),
    lip = outline(bevel * 0.47, z + 0.019),
    inner = outline(bevel, z + 0.003)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    quad(k, outer[i], outer[j], lip[j], lip[i], paint)
    quad(k, lip[i], lip[j], inner[j], inner[i], shade)
  }
  quad(k, inner[0], inner[1], inner[2], inner[3], paint)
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
  face(k, x, y, z + 0.006, w + 0.035, h + 0.023, '#282526')
  face(k, x, y, z + 0.012, w, h, paint)
  const width = w - 0.119,
    height = h - 0.105
  k.box(x, y, z + 0.022, width, height, 0.017, glass)
  if (draw) {
    const lined = draw > 0.8
    for (const sign of [-1, 1]) {
      const edge = x + (sign * width) / 2
      let prev = edge,
        prevTop = edge,
        back = z + 0.037
      for (let i = 1; i <= 7; i++) {
        const u = edge - (sign * i * width * draw) / 14
        const uTop = edge - (sign * i * width * draw * (1 + sign * 0.062)) / 14
        const v = z + (i % 2 ? 0.047 + 0.006 * Math.sin(i) : 0.038)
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
    k.box(x + s * (w / 2 - 0.027), y, z + 0.049, 0.057, h, 0.088, paint)
    const height = y + (s * h) / 2,
      rail = height - s * 0.053
    const l = x - w / 2 + 0.054,
      r = x + w / 2 - 0.054
    face(k, x, (rail + height) / 2, z + 0.094, w - 0.108, 0.053, paint)
    quad(k, [l, rail, z + 0.015], [l, rail, z + 0.094], [r, rail, z + 0.094], [r, rail, z + 0.015], paint)
    quad(
      k,
      [l, height, z + 0.015],
      [l, height, z + 0.094],
      [r, height, z + 0.094],
      [r, height, z + 0.015],
      paint
    )
  }
  k.box(x, y + 0.022, z + 0.061, w - 0.105, 0.064, 0.083, paint)
}
