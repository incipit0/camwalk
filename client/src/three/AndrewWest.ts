import type { Kit } from './kit'

// Street-facing wall space, positive X towards Christ's College. Details
// shared by the two listed pairs at Nos. 4–7 and the adjoining civic row.
export const ivory = '#f4f0e3'
export const lead = 'metal:#383837'
export const pale = 'portland:#e1ccaa'
export const sans = { font: 'Arial, sans-serif', tracking: 0.046, border: false }

export function rainPipe(k: Kit, x: number, top: number, bottom = 0.05) {
  k.cyl(x, (top + bottom) / 2, 0.198, 0.048, 0.048, top - bottom, lead, 8)
  k.cyl(x, top - 0.14, 0.198, 0.131, 0.053, 0.27, lead, 8)
  for (let y = top - 0.58; y > bottom; y -= 2.486) {
    k.box(x, y, 0.108, 0.185, 0.032, 0.131, lead)
    k.cyl(x, y, 0.198, 0.064, 0.064, 0.092, lead, 8)
  }
}

export function sash(k: Kit, x: number, y: number, w: number, h: number, panes: number, tint = ivory) {
  // Upper and lower lights are offset in depth and sit inside a shadow gap.
  k.box(x, y, 0.059, w + 0.153, h + 0.157, 0.079, 'stock:#786a56')
  k.box(x, y, 0.097, w + 0.084, h + 0.083, 0.073, tint)
  k.box(x, y, 0.134, w, h, 0.018, 'glass:#4e5357')
  k.box(x, y, 0.157, w, 0.056, 0.044, tint)
  for (let j = 1; j < panes; j++) k.box(x + w * (j / panes - 0.5), y, 0.152, 0.022, h, 0.023, tint)
  if (panes >= 3) for (const s of [-1, 1]) k.box(x, y + s * h * 0.25, 0.152, w, 0.021, 0.023, tint)
  k.box(x, y - h / 2 - 0.084, 0.143, w + 0.243, 0.09, 0.237, pale)
}

// The plastered shops and brick-fronted pair share their parapet line.
// https://historicengland.org.uk/listing/the-list/list-entry/1068665
export function terrace(k: Kit, w: number, h: number, wall: string) {
  k.box(0, (h + 3.365) / 2, 0.012, w, h - 3.365, 0.061, wall)
  for (const y of [6.43, h - 0.54]) k.box(0, y, 0.082, w, 0.096, 0.13, ivory)
  k.box(0, h - 0.036, 0.082, w, 0.121, 0.211, 'stone:#beb7a3')
  k.box(0, h - 0.664, 0.102, w, 0.093, 0.156, 'portland:#cfbd9f')
  for (const m of [-0.375, -0.125, 0.125, 0.375]) {
    k.box(m * w, h + 0.664, -1.366, 1.27, 1.362, 1.363, 'slate:#837362')
    k.box(m * w, h + 1.357, -1.319, 1.447, 0.104, 1.575, lead)
    k.at(m * w, h + 0.742, -0.69, 0, () => sash(k, 0, 0, 0.855, 0.956, 2))
  }
}

// Arch surrounds use individual stone wedges. The rectangular pane is
// cropped with matching masonry above the arc, including shallow door heads.
export function arch(
  k: Kit,
  x: number,
  spring: number,
  radius: number,
  rise: number,
  width: number,
  finish: string,
  wall: string
) {
  const segments = 15
  type Point = [number, number, number]
  const point = (a: number, w: number, d: number): Point => [
    x + (radius + w) * Math.cos(a),
    spring + (rise + w) * Math.sin(a),
    d,
  ]
  for (let j = 0; j < segments; j++) {
    const a = (j * Math.PI) / segments,
      b = ((j + 1) * Math.PI) / segments
    const l = point(a, 0, 0.192),
      r = point(b, 0, 0.192)
    const tl: Point = [l[0], spring + rise + 0.022, 0.192],
      tr: Point = [r[0], tl[1], 0.192]
    k.tri(l, tl, tr, wall)
    k.tri(l, tr, r, wall)
    const v = point(a + 0.002, 0, 0.257),
      u = point(b - 0.002, 0, 0.257)
    const p = point(a + 0.002, width, 0.257),
      q = point(b - 0.002, width, 0.257)
    k.tri(v, p, q, finish)
    k.tri(v, q, u, finish)
    k.tri(v, u, r, finish)
    k.tri(v, r, l, finish)
    k.rod(...point(a, 0.021, 0.266), ...point(b, 0.021, 0.266), 0.028, finish)
  }
}
