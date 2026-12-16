import * as T from 'three'
import type { Kit } from './kit'
import type { Vec2 } from '../geo'

// Temporary February 2026 installation on Sidney Sussex's King Street wall.
// Original low-detail illustrations for the three sections. The palette and
// subjects follow the installation photos, not a scan of the artists' work.
// Darin Mount, Melissa Lhoirit and Susy Snow, painted by Graffwerk.
// https://www.cambridgebid.co.uk/news/2026/2/26/the-king-street-mural-is-now-complete
const red = '#ef5842',
  ink = '#191b31',
  paper = '#fce4b6',
  deep = '#163956'
export function paintedPanels() {
  const canvas = document.createElement('canvas')
  canvas.width = 4096
  canvas.height = 256
  const c = canvas.getContext('2d')!
  function box(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  function shape(path: string, fill: string, stroke = ink, w = 2) {
    const p = new Path2D(path)
    c.fillStyle = fill
    c.fill(p)
    c.strokeStyle = stroke
    c.lineWidth = w
    c.stroke(p)
  }
  function oval(x: number, y: number, a: number, b: number, fill: string, angle = 0) {
    c.beginPath()
    c.ellipse(x, y, a, b, angle, 0, Math.PI * 2)
    c.fillStyle = fill
    c.fill()
  }
  function city(x: number, y: number, bays: number, sky: string, wall: string, line: string) {
    box(x, y, bays * 27, 250 - y, line)
    box(x + 2, y + 3, bays * 27 - 4, 244 - y, wall)
    for (let i = 0; i < bays; i++) {
      const u = x + 27 * i
      box(u, y - 9, 14, 11, line)
      box(u + 3, y - 6, 8, 8, wall)
      box(u + 6, y + 19, 16, 44, line)
      for (const p of [8, 15]) for (const h of [21, 41]) box(u + p, y + h, 5, 17, sky)
      box(u + 3, y + 64, 23, 2, line)
      for (let j = 0; j < 4; j++) box(u + 3 + (j % 2) * 7, y + 4 * j + 1, 9, 1, line)
      if (i % 4 === 0) {
        box(u - 1, y - 28, 4, 148 - y, line)
        shape(`M${u - 3} ${y - 22}l4 -17 4 17Z`, wall, line)
      }
    }
  }
  // West panels. Silhouetted towers and the radial vaults of a chapel.
  box(0, 0, 1430, 256, '#f5b59e')
  for (let j = 0; j < 6; j++) box(0, 8 + 19 * j, 1430, 6, ink)
  for (let i = 0; i < 9; i++) {
    const x = i * 157
    city(x, 55 + 24 * Math.sin(i * 3.76), 6, '#ed9171', i === 4 ? '#dda639' : red, ink)
    for (let j = 0; j < 4; j++) {
      const u = x + 19 + 39 * j
      shape(`M${u - 16} 248v-68q0 -18 16 -28q16 10 16 28v68Z`, ink)
      box(u - 11, 182, 9, 59, '#953434')
      box(u + 2, 182, 9, 59, '#953434')
    }
  }
  for (const [x, bg] of [
    [372, '#56c7c6'],
    [753, '#72569e'],
  ] as const) {
    c.save()
    c.translate(x, 0)
    box(0, 0, 195, 256, ink)
    for (let i = 0; i < 7; i++) {
      const t = 85 - i * 11
      shape(
        `M${98 - t} 245V142Q${98 - t} 62 98 ${105 - t}Q${98 + t} 62 ${98 + t} 142V245`,
        'transparent',
        bg,
        5
      )
    }
    for (let j = 0; j < 9; j++) shape(`M98 143L${j * 24} 256`, 'transparent', paper, 1.7)
    c.restore()
  }
  // Central market scene, striped canopies, hanging flowers and café cups.
  box(1430, 0, 1250, 256, '#68ccdd')
  for (let i = 0; i < 7; i++) city(1463 + i * 187, 52 + 19 * Math.sin(i * 6.9), 7, paper, '#b2c9c2', '#6a9ba8')
  box(1430, 136, 1250, 120, '#99e8dc')
  for (let j = 0; j < 5; j++) {
    const x = 1480 + j * 231
    box(x + 4, 107, 195, 109, deep)
    box(x + 7, 152, 189, 61, '#308395')
    for (let i = 0; i < 8; i++) {
      const u = x + 23 * i
      const stripe = i % 2 ? ['#9771a6', '#e0ac41', '#558ab1', '#bd6385', '#866998'][j] : '#fff6da'
      shape(`M${u + 10} 98h23l12 41h-27Z`, stripe, stripe)
      oval(u + 25, 141, 13, 9, stripe)
      oval(u + 24, 191 + 9 * Math.sin(i), 9, 7, i % 2 ? '#e67844' : '#efc73f')
    }
    box(x + 5, 199, 201, 16, '#c7a77b')
    c.save()
    c.translate(x + 103, 183)
    shape('M25 12C70 -3 51 44 22 41M-29 6L-19 53Q0 63 19 53L29 6Z', paper, deep)
    oval(0, 6, 29, 10, '#fffbe2')
    oval(0, 6, 24, 7, '#945d35')
    c.restore()
  }
  // East panels. A bridge and college skyline behind river reflections.
  const light = c.createLinearGradient(0, 0, 0, 256)
  light.addColorStop(0, '#ffb185')
  light.addColorStop(0.44, '#ffefd3')
  light.addColorStop(1, '#bbbada')
  c.fillStyle = light
  c.fillRect(2680, 0, 1416, 256)
  for (let i = 0; i < 5; i++) city(3126 + i * 198, 48 + 13 * Math.sin(i * 2.1), 8, '#eee0cf', deep, deep)
  box(3126, 150, 970, 106, '#d8ced9')
  for (let j = 0; j < 4; j++) {
    const x = 2683 + j * 111
    shape(`M${x} 67h111v87h-9q-41 -119 -92 0h-10Z`, paper, deep, 5)
  }
  for (let j = 0; j < 96; j++)
    box(2698 + ((j * 179) % 1324), 158 + ((j * 29) % 94), 24 + (j % 17), 1.7, '#f8eed9')
  shape('M2720 177h306l-28 13h-243Z', deep, deep)
  shape('M2960 169l23 -57 19 57M2979 121l114 83', 'transparent', deep, 4)
  oval(2983, 106, 7, 9, deep)
  for (let i = 0; i < 12; i++) {
    const u = 1436 + 226 * i
    for (let j = 0; j < 25; j++)
      oval(
        u + 14 * Math.sin(1.75 * j),
        j * (3.2 + Math.cos(i)),
        10 - j * 0.19,
        5,
        j % 2 ? '#84659a' : '#a28ac1',
        Math.sin(j * 1.75)
      )
  }
  box(3411, 121, 395, 63, deep)
  c.fillStyle = paper
  c.font = 'bold 48px Georgia,serif'
  c.textAlign = 'center'
  c.fillText('KING STREET', 3608, 169, 363)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 12
  return new T.MeshStandardMaterial({ map, roughness: 0.81 })
}
export const kingPosts: Vec2[] = [
  [259.31, -360.49],
  [271.7, -367.45],
]

// Looking west, the blue P and cast lamp are tight against the two red
// panels, well behind the kerb posts. Only the café panel has metal coping.
function wallFurniture(k: Kit, i: number, d: number, h: number) {
  const charcoal = 'metal:#333437',
    zinc = 'metal:#acb3bf'
  if (i === 2) {
    k.at(0.873 * d, 0.032, 0.493, 0, () => {
      k.cyl(0, 0.575, 0, 0.211, 0.226, 1.15, charcoal)
      k.cyl(0, 1.253, 0, 0.094, 0.211, 0.208, charcoal)
      k.cyl(0, 4.016, 0, 0.052, 0.087, 5.358, charcoal)
      for (const [y, r] of [
        [0.074, 0.237],
        [1.127, 0.22],
        [1.367, 0.115],
        [1.467, 0.102],
        [3.956, 0.078],
      ]) {
        k.cyl(0, y, 0, r, r, 0.049, charcoal)
      }
      k.box(0, 2.116, 0.096, 0.179, 0.28, 0.028, '#dcd8cd')
      k.box(0, 2.157, 0.113, 0.14, 0.126, 0.004, '#e0ba36')
      k.rod(0, 6.572, 0, 0, 6.751, 1.12, 0.049, charcoal)
      k.ball(0, 6.756, 1.227, 0.191, 0.083, 0.384, charcoal)
      k.ball(0, 6.695, 1.252, 0.144, 0.047, 0.296, '!#f0edda')
    })
  } else if (i === 3) {
    k.at(d * 0.327, 0.032, 0.353, 0, () => {
      k.cyl(0, 1.284, 0, 0.04, 0.046, 2.568, zinc, 8)
      k.box(0, 2.226, 0.056, 0.218, 0.437, 0.03, '#eee9de')
      k.sign(0, 2.329, 0.073, 0.192, 0.208, 'P', '#325891', '#ffffff', 0, {
        border: false,
        font: 'Arial, sans-serif',
        weight: 700,
        height: 0.827,
      })
      for (const y of [2.077, 2.109, 2.154]) k.box(0, y, 0.074, 0.154, 0.012, 0.005, charcoal)
    })
  } else if (i === 5) {
    // The west face of the cap ends at the short dog-leg in the brick.
    const pitch = Math.atan2(0.43, 0.496),
      depth = Math.hypot(0.43, 0.496)
    k.box(d / 2, h + 0.303, 0.054, d + 0.072, 0.051, depth, zinc, pitch)
    k.box(d / 2, h + 0.064, 0.3, d + 0.073, 0.082, 0.037, 'metal:#656d78')
    k.box(d / 2, h + 0.284, -0.187, d, 0.456, 0.055, 'metal:#737987')
    k.box(d / 2, h + 0.519, -0.187, d + 0.064, 0.069, 0.059, zinc)
    for (let j = 0; j <= 16; j++)
      k.box((j * d) / 16, h + 0.323, 0.079, 0.022, 0.029, depth, 'metal:#838c9a', pitch)
    for (const x of [0, d])
      k.tri([x, h + 0.071, -0.192], [x, h + 0.51, -0.192], [x, h + 0.071, 0.302], '#707783')
  }
}

export function kingArtwork(k: Kit, i: number, d: number, h: number) {
  const bounds: Record<number, [number, number]> = {
    2: [0, 587],
    3: [587, 1430],
    5: [1430, 2680],
    9: [2680, 3272],
    10: [3272, 4096],
  }
  const span = bounds[i]
  if (!span) return
  wallFurniture(k, i, d, h)
  const [u, v] = span.map((x) => x / 4096)
  const x = 0.075,
    y = 0.247,
    r = d - 0.075,
    t = h - 0.14
  k.box(d / 2, (y + t) * 0.5, 0.208, r - x + 0.026, t - y + 0.035, 0.06, 'metal:#373435')
  k.tri([x, y, 0.241], [r, y, 0.241], [r, t, 0.241], 'kingArt:#fffaf2', [
    [u, 0],
    [v, 0],
    [v, 1],
  ])
  k.tri([x, y, 0.241], [r, t, 0.241], [x, t, 0.241], 'kingArt:#fffaf2', [
    [u, 0],
    [v, 1],
    [u, 1],
  ])
}
