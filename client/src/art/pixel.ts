export type C = CanvasRenderingContext2D
export function rng(seed: number) {
  let n = seed
  return (range = 1) => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0
    return (n / 4294967296) * range
  }
}
export function rect(c: C, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}
export function line(c: C, x: number, y: number, X: number, Y: number, col: string, size = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(X - x), Math.abs(Y - y))))
  c.fillStyle = col
  for (let i = 0; i <= n; i++)
    c.fillRect(Math.round(x + ((X - x) * i) / n), Math.round(y + ((Y - y) * i) / n), size, size)
}
export function oval(c: C, x: number, y: number, w: number, h: number, col: string) {
  c.fillStyle = col
  for (let i = -Math.floor(h); i <= h; i++) {
    const span = Math.round(Math.sqrt(1 - (i * i) / (h + 0.1) ** 2) * w)
    c.fillRect(Math.round(x) - span, Math.round(y) + i, 2 * span + 1, 1)
  }
}
export function poly(c: C, pts: number[], col: string) {
  const ys = pts.filter((_, i) => i % 2)
  c.fillStyle = col
  for (let y = Math.round(Math.min(...ys)); y < Math.max(...ys); y++) {
    const edges: number[] = []
    for (let i = 0; i < pts.length; i += 2) {
      const j = (i + 2) % pts.length,
        ya = pts[i + 1],
        yb = pts[j + 1]
      if ((ya <= y && yb > y) || (ya > y && yb <= y))
        edges.push(Math.round(pts[i] + ((pts[j] - pts[i]) * (y - ya)) / (yb - ya)))
    }
    edges.sort((a, b) => a - b)
    for (let i = 1; i < edges.length; i += 2) c.fillRect(edges[i - 1], y, edges[i] - edges[i - 1] + 1, 1)
  }
}
export function gradient(c: C, y: number, h: number, ...colors: string[]) {
  const g = c.createLinearGradient(0, y, 0, y + h)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  c.fillStyle = g
  c.fillRect(0, y, c.canvas.width, h)
}
export function layer(w: number, h: number) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  ctx.imageSmoothingEnabled = false
  return ctx
}
export function glint(c: C, x: number, y: number, size: number, col = '#fffbd6') {
  rect(c, x - size, y, 2 * size + 1, 1, col)
  rect(c, x, y - size - 1, 1, 2 * size + 3, col)
  if (size > 2) rect(c, x - 1, y - 1, 3, 3, col)
}
export function light(c: C, x: number, y: number, r: number, color = '#ffd06477') {
  const glow = c.createRadialGradient(x, y, 0, x, y, r)
  glow.addColorStop(0, color)
  glow.addColorStop(1, '#ffd56000')
  c.fillStyle = glow
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}

export const leaves = [
  ['#294f45', '#366448', '#48834d', '#6a9e4d', '#91b949', '#bed95e'],
  ['#315a4a', '#48794d', '#619247', '#86b544', '#adc949', '#dfde65'],
  ['#345c52', '#39775c', '#569656', '#75ae57', '#99c651', '#c2df67'],
  ['#643f4a', '#994f45', '#c86843', '#e4813b', '#f7ac48', '#ffcf5c'],
]
// Leaf clusters have a shaded underside and tiny sunlit sprigs along their edges.
export function crown(c: C, x: number, y: number, r: number, palette = 0, seed = x * 67 + y) {
  const rand = rng(seed),
    p = leaves[palette]
  oval(c, x, y, r, r * 0.72, p[0])
  for (let i = 0; i < 22; i++) {
    const a = rand(Math.PI * 2),
      d = r * (0.55 + rand(0.4))
    oval(c, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.64, r * 0.35, r * 0.29, p[0])
  }
  for (let i = 0; i < 42; i++) {
    const a = rand(Math.PI * 2),
      d = rand(r),
      dx = Math.cos(a) * d,
      dy = Math.sin(a) * d * 0.7
    const X = x + dx - r * 0.06,
      Y = y + dy - r * 0.12,
      s = r * (0.19 + rand(0.19))
    const shade = Math.min(3, Math.max(1, Math.round(2 - ((dx * 0.5 + dy) / r) * 1.7 + rand(1) - 0.5)))
    oval(c, X, Y, s, s * 0.7, p[shade])
    oval(c, X - 1, Y - s * 0.35, s * 0.9, s * 0.55, p[shade + 1])
    for (let j = 0; j < s * 1.7; j++) {
      const a = X + rand(2 * s) - s,
        b = Y + rand(1.35 * s) - s
      rect(c, a, b, 1 + rand(2.4), 1 + rand(0.8), p[b < Y - s * 0.4 ? shade + 2 : shade])
      if (j % 3 === 0) rect(c, a + 2, b - 1, 1, 1, p[shade + 2])
    }
  }
}
export function tree(c: C, x: number, y: number, r = 22, palette = 0) {
  oval(c, x + 3, y, r * 0.88, r * 0.31, '#27463544')
  for (let i = 0; i < 3; i++) {
    const col = ['#483c36', '#714831', '#a76a3e'][i],
      w = Math.ceil(r * (0.4 - 0.13 * i))
    line(c, x - r * 0.2, y - w, x - r * 0.17, y - 1.9 * r, col, w)
    line(c, x - r * 0.17, y - r, x - r * 0.77, y - r * 1.72, col, Math.ceil(w * 0.6))
    line(c, x, y - r * 1.24, x + r * 0.55, y - r * 1.81, col, Math.ceil(w * 0.6))
    line(c, x - r * 0.17, y - r * 0.54, x - r * 0.45, y - 2, col, Math.ceil(w * 0.4))
  }
  crown(c, x - r * 0.51, y - 1.8 * r, r * 0.8, palette)
  crown(c, x + r * 0.46, y - 1.83 * r, r * 0.87, palette)
  crown(c, x - r * 0.08, y - 2.48 * r, r, palette)
}
export function flowers(c: C, x: number, y: number, width: number, h: number, count: number) {
  const rand = rng(x * 13 + y)
  for (let i = 0; i < count; i++) {
    const X = x + rand(width),
      Y = y + rand(h)
    line(c, X, Y + 4, X - 2, Y + 1, '#467040')
    line(c, X, Y + 4, X + 2, Y + 2, '#769736')
    const p = ['#fffbe3', '#ffac6f', '#fb8290', '#ffea78', '#e9b4de'][Math.floor(rand(5))]
    rect(c, X - 2, Y, 5, 1, p)
    rect(c, X - 1, Y - 1, 3, 3, p)
    rect(c, X, Y, 1, 1, '#e99032')
  }
}
export function lamp(c: C, x: number, y: number, s = 1) {
  c.save()
  c.translate(Math.round(x), Math.round(y))
  c.scale(s, s)
  const dark = '#293c39',
    gold = '#da9844',
    high = '#fff1a6'
  oval(c, 2, 0, 9, 2, '#49422e56')
  rect(c, -2, -48, 4, 48, dark)
  rect(c, -1, -44, 1, 44, '#72836b')
  for (const [w, h, t] of [
    [5, 3, 0],
    [4, 3, 3],
    [3, 9, 6],
    [3, 2, 38],
    [6, 3, 43],
    [7, 2, 58],
  ]) {
    rect(c, -w, -h - t, w * 2 + 1, h, dark)
    rect(c, 1 - w, -h - t, w + 1, 1, gold)
  }
  poly(c, [-5, -45, -7, -58, 7, -58, 5, -45], dark)
  poly(c, [-4, -46, -5, -56, 5, -56, 4, -46], '#ffb137')
  rect(c, -3, -56, 4, 9, high)
  rect(c, 2, -56, 1, 10, '#a3622f')
  poly(c, [-9, -60, 0, -66, 9, -60], dark)
  line(c, -7, -61, 0, -65, gold)
  rect(c, -1, -68, 3, 4, dark)
  rect(c, -1, -69, 2, 2, high)
  light(c, 0, -51, 20, '#ffb53888')
  c.restore()
}
export function duck(c: C, x: number, y: number, face = 1) {
  c.save()
  c.translate(Math.round(x), Math.round(y))
  c.scale(face, 1)
  oval(c, 0, 1, 9, 1, '#448183')
  rect(c, -7, 2, 9, 1, '#aee3c4')
  oval(c, 0, -2, 6, 3, '#f0c998')
  oval(c, 0, -3, 6, 3, '#fff6d4')
  rect(c, -7, -6, 3, 2, '#fff6d4')
  oval(c, 4, -7, 3, 3, '#fff6d4')
  rect(c, 5, -8, 1, 1, '#352e30')
  rect(c, 7, -6, 3, 2, '#f29738')
  rect(c, -4, -3, 5, 1, '#f4d082')
  c.restore()
}
