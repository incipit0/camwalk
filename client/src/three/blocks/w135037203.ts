import type { Kit } from '../kit'
import type { Point } from '../regional/millParadeRoof'
import { inscription } from '../regional/millLettering'
import { panel as face, oval, quad } from '../regional/millPanels'
import { millSpiceTerrace } from '../regional/millSpiceTerrace'
import { bottle, lamps, notice, shopEntrance, windowBay } from '../regional/millSpiceWindows'
import type { BuildingDetail } from './types'

// The central arch and green square lights survive from the earlier front.
// https://millroadtraders.wordpress.com/2014/10/26/spice-gate/
// June 2024 panorama shows five swan neck lights, an oval badge, a white
// door and green glazed tiles below the red window strips. April 2026
// confirms the colours and projecting sign from the other end of the row.
// https://www.google.com/maps/@52.2014648,0.1335721,3a,78y,213h,99t/data=!3m5!1e1!3m3!1sCIHM0ogKEICAgICLxrnWMA!2e10!3e12
// https://www.google.com/maps/@?api=1&map_action=pano&pano=OBjSZhYRyE54BJqLavhoOg&heading=280&pitch=2&fov=15
const red = '#bd4248',
  cream = '#ece6dd',
  green = '#43714e',
  room = 'retailWindow:#b5ada4'

function badge(k: Kit, w: number) {
  lamps(k, w, '#e0d9ca')
  for (const [z, a, b, colour] of [
    [0.343, 1.488, 0.904, '#212d23'],
    [0.367, 1.464, 0.879, cream],
    [0.382, 1.396, 0.828, green],
  ] as const)
    oval(k, 0, 3.04, z, a, b, colour, 24)
  k.sign(0, 3.143, 0.389, 1.178, 0.395, 'Spice', 'transparent', '#fffbea', 0, { weight: 600, height: 0.96 })
  k.sign(0.07, 2.858, 0.394, 0.774, 0.215, 'GATE', 'transparent', cream, 0, {
    weight: 600,
    height: 0.94,
    tracking: 0.08,
  })
  const letters = { height: 0.97, weight: 600 }
  k.sign(-1.557, 3.032, 0.328, 1.443, 0.179, 'INTERNATIONAL', 'transparent', cream, 0, letters)
  k.sign(1.403, 3.032, 0.328, 1.164, 0.18, 'FINE FOODS', 'transparent', cream, 0, letters)
  inscription(k, w / 2 - 0.542, 3.044, 0.328, 0.169, '14', '#fff1bf')
  const x = -w / 2 - 0.51
  k.box(x, 3.898, 0.42, 0.136, 0.442, 0.644, '#e5d7ae')
  k.box(x, 3.898, 0.096, 0.106, 0.211, 0.198, '#544d41')
  for (const s of [-1, 1])
    k.sign(
      x + s * 0.072,
      3.888,
      0.423,
      0.58,
      0.249,
      'SPICE GATE',
      'transparent',
      '#303037',
      (s * Math.PI) / 2,
      { height: 0.88, font: 'Arial,sans-serif' }
    )
}

function produce(k: Kit, x: number) {
  // Tapered piles of produce in the red three-level rack. The physical
  // centres rise towards the pane so the stock also reads from the side.
  // All 21 pieces use the same eight offsets around their centres.
  const rim = Array.from({ length: 8 }, (_, i) => {
    const t = ((i + 1) * Math.PI) / 4
    return [0.092 * Math.cos(t), 0.085 * Math.sin(t)]
  })
  for (const s of [-1, 1]) k.box(x + s * 0.398, 1.164, 0.207, 0.035, 1.423, 0.053, red)
  const rows = [
    [0.805, '#8baf6b', '#b7c879'],
    [1.181, '#d5b733', '#f9de75'],
    [1.562, '#c47038', '#f7b268'],
  ] as const
  for (const [i, [y, fruit, light]] of rows.entries()) {
    k.box(x, y, 0.154, 0.845, 0.069, 0.183, red)
    face(k, x, y + 0.104, 0.101, 0.761, 0.179, '#644736')
    for (let j = 0; j < 7; j++) {
      const u = x + (j < 4 ? j - 1.5 : j - 5) * 0.179,
        v = y + (j < 4 ? 0.094 : 0.227) + 0.009 * Math.sin(i + j * 2),
        z = j < 4 ? 0.182 : 0.15
      const peak: Point = [u - 0.014, v + 0.012, z + 0.045]
      let prev: Point = [u + 0.092, v, z]
      for (let a = 0; a < rim.length; a++) {
        const next: Point = [u + rim[a][0], v + rim[a][1], z]
        k.tri(peak, prev, next, a === 2 ? light : fruit)
        prev = next
      }
      k.tri(
        [u - 0.024, v + 0.088, z + 0.003],
        [u + 0.032, v + 0.075, z + 0.005],
        [u + 0.009, v + 0.061, z + 0.021],
        '#49603c'
      )
    }
  }
  face(k, x - 0.826, 0.602, 0.232, 0.756, 0.251, '#a56838')
  for (let i = 0; i < 3; i++) {
    const u = x - 0.64 - i * 0.182,
      y = i === 1 ? 0.991 : 0.806,
      z = i === 1 ? 0.168 : 0.205
    oval(k, u, y, z, 0.348, 0.31, '#6c9459', 10)
    for (const s of [-1, 0, 1]) oval(k, u + s * 0.086, y, z + 0.005, 0.037, 0.248, '#3e5c3b', 4)
  }
}

function shelves(k: Kit, x: number, w: number) {
  const palette = ['#d5a140', '#898349', '#586332', '#a23d22', '#e4ba73', '#c4c48c']
  const span = w * 0.784
  face(k, x, 1.268, 0.071, span, 1.752, '#463c2f')
  for (const s of [-1, 1]) k.box(x + (s * span) / 2, 1.274, 0.139, 0.038, 1.75, 0.156, '#876446')
  for (const [j, y] of [0.799, 1.128, 1.471, 1.808].entries()) {
    k.box(x, y, 0.149, span, 0.042, 0.144, '#967456')
    for (let i = 0; i < 8; i++) {
      const px = x + ((i - 3.5) * span) / 8
      const height = 0.226 + ((i + j) % 3) * 0.031
      if ((i + j) % 3 === 0) {
        face(k, px, y + height / 2 + 0.02, 0.187, span / 8 - 0.012, height, palette[(i + j) % 6])
        for (const s of [-1, 1])
          face(k, px, y + height / 2 + 0.02 + s * 0.049, 0.195, span / 8 - 0.019, 0.025, '#f5ce7f')
      } else
        bottle(
          k,
          px,
          y + 0.019,
          0.196,
          span / 8 - 0.014,
          height,
          palette[(Math.floor(i / 2) + j) % 6],
          i % 3 === 2 ? cream : '#c6a158'
        )
    }
  }
  notice(k, x + 0.208, 1.148, 0.243, 0.367, 0.331, '#cadaeb', '#30629f')
}

function grocer(k: Kit, w: number) {
  badge(k, w)
  const opening = 0.824,
    outside = w / 2 - 0.259,
    pane = outside - opening
  shopEntrance(k, 0, 1.176, cream, room, 2.72, 0.463, 0.014)
  notice(k, 0, 1.524, 0.162, 0.207, 0.268, cream, green)
  for (const s of [-1, 1]) {
    const x = s * (opening + pane / 2)
    windowBay(k, x, pane, 0.367, 2.457, cream, room, 'plateGlass:#d7e3e0', '#416050', s === 1 ? 0.003 : -0.011)
    // The third horizontal joint falls inside the projecting sill.
    for (const y of [0.073, 0.202]) face(k, x, y, 0.246, pane - 0.016, 0.005, '#627160')
    for (let i = -6; i <= 6; i++) face(k, x + (i * pane) / 14, 0.157, 0.245, 0.005, 0.356, '#627160')
    if (s === 1) produce(k, x + 0.339)
    else shelves(k, x - 0.025, pane)
    face(k, x, 0.544, 0.288, pane - 0.063, 0.276, '#ac4337')
    k.sign(
      x,
      0.526,
      0.296,
      pane - 0.114,
      0.101,
      s === 1 ? 'HERBS & SPICES • MIDDLE EASTERN SPECIALITIES' : 'FRESH HALAL MEAT • FRESH FRUIT & VEG',
      'transparent',
      '#fdefd7',
      0,
      { height: 0.92, weight: 700, font: 'Arial,sans-serif' }
    )
    notice(k, x - s * pane * 0.334, 1.535, 0.291, 0.193, 0.29, cream, green)
    // Coloured small panes above the displays, with the lead left dark.
    face(k, x, 2.599, 0.247, pane, 0.287, '#34393a')
    for (let i = 0; i < 14; i++)
      for (let j = 0; j < 2; j++)
        face(
          k,
          x + ((i - 6.5) * pane) / 14,
          2.543 + 0.121 * j,
          0.261,
          pane / 14 - 0.009,
          0.111,
          ['#838b82', '#839480', '#637762', '#606b68'][(i * 3 + j) % 4]
        )
    face(k, x, 2.389, 0.233, pane - 0.19, 0.038, '!#ffefca')
    // Chamfered window returns frame the original door and threshold.
    const a = 0.586 * s,
      b = opening * s
    for (const [lo, hi, colour] of [
      [-0.035, 0.348, '#26322e'],
      [0.348, 0.406, cream],
      [0.406, 0.684, '#993e39'],
      [0.684, 2.409, 'glass:#424c4d'],
      [2.409, 2.703, '#626954'],
    ] as const)
      quad(k, [a, lo, 0.175], [b, lo, 0.285], [b, hi, 0.285], [a, hi, 0.175], colour)
    k.box(b, 1.539, 0.278, 0.052, 2.346, 0.064, cream)
    face(k, a, 1.517, 0.193, 0.039, 2.357, cream)
  }
  // Segmental arch. Use a continuous strip to keep its soffit joined.
  const section = (i: number): Point[] => {
    const t = i / 5,
      x = opening * t,
      y = 2.65 - 0.218 * t * t
    return [
      [x, y, 0.292],
      [x, y + 0.041, 0.292],
      [x, y, 0.152],
      [x, y + 0.038, 0.279],
      [x, 2.757, 0.279],
    ]
  }
  let a = section(-5)
  for (let j = -4; j <= 5; j++) {
    const b = section(j)
    quad(k, a[0], b[0], b[1], a[1], cream)
    quad(k, a[0], b[0], b[2], a[2], '#b7b1a5')
    quad(k, a[3], b[3], b[4], a[4], '#69745e')
    a = b
  }
}

const model: BuildingDetail = {
  id: 'w135037203',
  name: 'Spice Gate',
  aliases: ['14 Mill Road'],
  view: [1100.05, 275.56, 1093.55, 285.4, 3.97],
  ...millSpiceTerrace(
    {
      front: [1096.3, 287.3],
      wall: 'stock:#dacfc0',
      offset: 0.21,
      bayWidth: 1.684,
      frame: '#f6f2e8',
      flat: 14,
      flatPaint: red,
      paint: red,
    },
    grocer
  ),
}
export default model
