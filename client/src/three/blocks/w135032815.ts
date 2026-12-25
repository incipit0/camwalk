import { Mesh, MeshStandardMaterial, PlaneGeometry } from 'three'
import type { Feature, Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import { paintedSheet, type Kit } from '../kit'
import { yawOf } from '../streetPlan'
import { casement, door, gableWall, sash as smallSash, wall } from '../regional/mawsonJoinery'
import {
  along,
  apron,
  bayBand,
  bayPlan,
  cantedBay,
  corbels,
  doorway,
  downpipe,
  elevation,
  fascia,
  flank,
  gault,
  glazing,
  gutter,
  iron,
  mainRange,
  masonry,
  mix,
  opening,
  panel,
  pendant,
  quad,
  run,
  slate,
  slope,
  sashPaint,
  sooty,
  stack,
  strip,
  table,
  westRow,
  type Bay,
  type Point,
  type Quad,
} from '../regional/millTenisonShops'
import type { BuildingDetail } from './types'

// 70 Mill Road, at the Mawson Road corner. The two small-paned oriels rest on
// dished iron brackets, the best detail in the row. The shopfront turns the
// corner on a splay that carries the menu board, and runs the full width of
// the gable in Mawson Road. A lower gault range goes on to the alley.
// Front, 25 December 2020: https://www.geograph.org.uk/photo/6713681
// Corner, 6 August 2021: https://www.geograph.org.uk/photo/6924227
// Flank, 21 April 2018: https://www.geograph.org.uk/photo/5889728
// Rear range, 20 June 2015: https://www.geograph.org.uk/photo/4816109
// and 25 April 2015: https://www.geograph.org.uk/photo/4454200
// The sizes on the flank are scaled from the 2018 view.
const black = '#1a1b1d',
  scarlet = 'enamel:#c4222c',
  bracket = 'metal:#3b3936',
  rib = '#b9b1a3'
const { datum: rowDatum, eaves: rowEaves, ridge: rowRidge } = westRow
// The gable fronts Mawson Road for 7.69 m. The shop fills all but the last
// brick pier. The splay cuts 42 cm off each side of the corner.
const gable = 7.69,
  splay = 0.42,
  pierEnd = 7.36
const range = { eaves: 5.55, top: 7.35 }
const bay: Bay = { width: 2.02, splay: 0.36, depth: 0.52, sill: 4.36, head: 6.02, cols: [2, 4], rows: 6 }

/** Bowl of sheet iron, from the rim below the sill to a short bracket on the wall. */
function ironDish(k: Kit, x: number) {
  const top = bay.sill - 0.09
  const foot: Vec2[] = [
    [x - 0.5, 0],
    [x - 0.42, 0.1],
    [x + 0.42, 0.1],
    [x + 0.5, 0],
  ]
  const rim = bayPlan(x, bay, 0.07)
  // How far each hoop has moved in towards the foot, and its drop in metres.
  const hoops = [
    [0, 0],
    [0.05, 0.13],
    [0.2, 0.27],
    [0.46, 0.39],
    [0.76, 0.46],
    [0.93, 0.52],
    [1, 0.62],
  ]
  const at = (i: number, t: number, drop: number): Point => {
    const [u, z] = mix(rim[i], foot[i], t)
    return [u, top - drop, z]
  }
  for (let j = 1; j < hoops.length; j++) {
    const [t, d] = hoops[j - 1],
      [u, e] = hoops[j]
    for (let i = 0; i < 3; i++) quad(k, at(i, u, e), at(i + 1, u, e), at(i + 1, t, d), at(i, t, d), bracket)
    const middle = (v: number, drop: number): Point => {
      const [a, b] = [at(1, v, drop), at(2, v, drop)]
      return [(a[0] + b[0]) / 2, a[1], a[2]]
    }
    // Five cast ribs, one at each corner and one down the middle.
    for (const p of [0, 1, 2, 3]) k.rod(...at(p, t, d), ...at(p, u, e), 0.02, rib, 6)
    k.rod(...middle(t, d), ...middle(u, e), 0.02, rib, 6)
  }
  k.box(x, top - 0.64, 0.05, 1.06, 0.045, 0.14, rib)
}

function smallOriel(k: Kit, x: number) {
  cantedBay(k, x, bay)
  bayBand(k, x, bay, bay.sill - 0.1, 0.1, 0.06, rib)
  bayBand(k, x, bay, bay.head, 0.09, 0.02, sashPaint)
  bayBand(k, x, bay, bay.head + 0.09, 0.09, 0.09, black)
  bayBand(k, x, bay, bay.head + 0.18, 0.05, 0.15, black)
  ironDish(k, x)
}

/** Red crescent and star in place of the first capital. */
function crescent(k: Kit, x: number, y: number, z: number, r: number, tint: string) {
  const n = 16
  const outer = (i: number): Point => {
    const a = 0.62 + (i / n) * (2 * Math.PI - 1.24)
    return [x + r * Math.cos(a), y + r * Math.sin(a), z]
  }
  const inner = (i: number): Point => {
    const a = 0.85 + (i / n) * (2 * Math.PI - 1.7)
    return [x + r * 0.26 + r * 0.76 * Math.cos(a), y + r * 0.76 * Math.sin(a), z]
  }
  for (let i = 0; i < n; i++) quad(k, outer(i), outer(i + 1), inner(i + 1), inner(i), tint)
  for (let i = 0; i < 5; i++) {
    const a = Math.PI / 2 + (i * 2 * Math.PI) / 5
    strip(
      k,
      x + r * 0.5,
      y,
      x + r * (0.5 + 0.34 * Math.cos(a)),
      y + r * 0.34 * Math.sin(a),
      z,
      0.028,
      '#e9e5dc'
    )
  }
}

/** Trading name with its crescent, centred on a signboard of either street. */
function lettering(k: Kit, x: number, z: number) {
  const style = { font: 'Georgia,serif', weight: 700, height: 0.86, tracking: 0.05, border: false }
  crescent(k, x - 2.11, 3.22, z, 0.21, '#c8202b')
  k.sign(x - 1.03, 3.2, z, 1.86, 0.48, 'ARLOS', 'transparent', '#e8e6e0', 0, { ...style, pixelsPerMetre: 320 })
  k.sign(x + 0.54, 3.2, z, 1.25, 0.48, 'BBQ', 'transparent', '#cf2834', 0, { ...style, pixelsPerMetre: 320 })
  k.sign(x + 2.34, 3.25, z, 1.75, 0.2, 'TAKEAWAY & EAT IN', 'transparent', '#dcdad4', 0, {
    font: 'Arial,sans-serif',
    weight: 400,
    height: 0.74,
    border: false,
    pixelsPerMetre: 380,
  })
  for (const u of [1.89, 2.34, 2.79])
    panel(k, x + u, 3.06, z + 0.001, 0.28, 0.022, u === 2.34 ? '#c4222c' : '#dcdad4')
}

function windowText(k: Kit, x: number, w: number, text: string) {
  k.sign(x, 2.12, 0.04, w, 0.2, text, 'transparent', '#f2f0ea', 0, {
    font: '"Arial Black",Arial,sans-serif',
    weight: 700,
    height: 0.72,
    border: false,
    pixelsPerMetre: 340,
  })
}

// Artwork of the board on the splay, in half centimetres. The layout and
// wording follow the 2021 view. The flags are simplified to plain stripes.
const flags: [across: boolean, ...string[]][] = [
  [true, '#d8283a', '#d8283a'],
  [true, '#2b3f7d', '#e9e7e2', '#c83a43'],
  [false, '#3a8bc0', '#cf3340', '#3f9a52'],
  [true, '#2f8f4c', '#e6cf3a', '#2f8f4c'],
  [false, '#c93a3a', '#ecebe6', '#3d8a4c'],
  [true, '#1e2224', '#ecebe6', '#2e8a4a'],
  [true, '#ecebe6', '#23693f', '#23693f'],
  [true, '#2c7f4a', '#ecebe6', '#ecebe6'],
  [false, '#c5303a', '#ecebe6', '#1f2122'],
  [false, '#3a68b0', '#ecebe6', '#3a68b0'],
  [false, '#e08a35', '#ecebe6', '#3b8a4a'],
  [false, '#ecebe6', '#2f55a4', '#c4323a'],
  [true, '#1f2122', '#b93038', '#2d7d45'],
  [false, '#2d7d45', '#1f2122', '#2d7d45'],
  [true, '#ecebe6', '#cc2f3c', '#ecebe6'],
  [true, '#cf2b33', '#cf2b33'],
  [true, '#2b62a3', '#e8c93e', '#2b62a3'],
  [false, '#b8434c', '#ecebe6', '#b8434c'],
  [false, '#2d7d45', '#ecebe6', '#1f2122'],
  [true, '#ecebe6', '#d6d8d3', '#ecebe6'],
]
function menu(ctx: CanvasRenderingContext2D) {
  const text = (value: string, y: number, size: number, paint: string, font = 'Arial') => {
    ctx.fillStyle = paint
    ctx.font = `700 ${size}px ${font},sans-serif`
    ctx.fillText(value, 48, y, 88)
  }
  ctx.fillStyle = '#f0eeea'
  ctx.fillRect(0, 0, 96, 560)
  ctx.fillStyle = '#c4242e'
  ctx.fillRect(0, 0, 96, 74)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  text('CARLOS', 24, 20, '#f0eeea', 'Georgia')
  text('CAFE', 51, 20, '#f0eeea', 'Georgia')
  text('BREAKFAST', 88, 13, '#1b1b1c')
  for (const [i, line] of ['Omelettes', 'Baguettes', 'Panini'].entries())
    text(line, 108 + i * 21, 17, '#1b1b1c')
  text('& much more', 169, 11, '#1b1b1c')
  for (const [i, [across, ...bands]] of flags.entries()) {
    const x = i % 2 ? 51 : 9,
      y = 184 + Math.floor(i / 2) * 36.6
    for (const [j, tint] of bands.entries()) {
      ctx.fillStyle = tint
      if (across) ctx.fillRect(x, y + (j * 26) / bands.length, 36, 26 / bands.length + 0.3)
      else ctx.fillRect(x + (j * 36) / bands.length, y, 36 / bands.length + 0.3, 26)
    }
    ctx.strokeStyle = '#b9b7b1'
    ctx.lineWidth = 0.6
    ctx.strokeRect(x, y, 36, 26)
  }
}

function menuBoard(k: Kit, w: number, low: number, high: number) {
  const { map, onBeforeRender } = paintedSheet(
    288,
    1680,
    (ctx, scale) => {
      ctx.setTransform(3 * scale, 0, 0, 3 * scale, 0, 0)
      menu(ctx)
    },
    { anisotropy: 12 }
  )
  const material = new MeshStandardMaterial({ map, roughness: 0.53, emissiveMap: map, emissive: 0x3a352e })
  material.onBeforeRender = onBeforeRender
  const mesh = new Mesh(new PlaneGeometry(w, high - low), material)
  mesh.position.set(0, (low + high) / 2, 0.095)
  k.mountSign(mesh)
}

function shop(k: Kit, w: number, skew: number) {
  const l = -w / 2,
    r = w / 2
  // The long room is glazed on both streets. Its right side follows the gable.
  const depth = 6.9,
    side = (d: number): Vec2 => [r - skew * d, -d]
  const plan: Vec2[] = [[l + 0.2, -0.01], [r - splay, -0.01], side(splay), side(depth), [l + 0.2, -depth]]
  for (const [y, tint] of [
    [0.025, '#77695a'],
    [2.93, '#b3ada1'],
  ] as const)
    for (let i = 2; i < plan.length; i++)
      k.tri(
        ...([plan[0], plan[i - 1], plan[i]].map(([x, z]): Point => [x, y, z]) as [Point, Point, Point]),
        tint
      )
  const back = side(depth)[0]
  quad(k, [l + 0.2, 0, -0.01], [l + 0.2, 0, -depth], [l + 0.2, 2.95, -depth], [l + 0.2, 2.95, -0.01], '#6b7a6c')
  quad(k, [l + 0.2, 0, -depth], [back, 0, -depth], [back, 2.95, -depth], [l + 0.2, 2.95, -depth], '#5e564b')
  // Counter along the party wall, menu boards, pot plants and tables.
  k.box(-1.75, 0.55, -3.5, 0.7, 1.05, 4.4, '#33302e')
  k.box(-1.75, 1.1, -3.5, 0.78, 0.05, 4.5, '#9b8a73')
  for (const z of [-2.2, -3.3, -4.4])
    k.at(l + 0.24, 0, z, Math.PI / 2, () => {
      k.box(0, 2.2, 0, 0.9, 0.5, 0.05, '#1c1b1b')
      k.box(0, 2.2, 0.03, 0.82, 0.42, 0.01, 'light:#c98a4e')
    })
  for (const z of [-1.4, -3.2, -5]) table(k, 0.95, z)
  for (const [i, x] of [0.75, 1.15, 1.55, 1.95].entries()) {
    k.cyl(x, 0.86, -0.24, 0.1, 0.075, 0.19, '#a9583c', 9)
    k.ball(x, 1.13 + (i % 2) * 0.07, -0.24, 0.18, 0.24, 0.16, 'grass:#57743d')
  }
  for (const [x, z] of [
    [-0.4, -1.2],
    [-0.4, -3.4],
    [-0.4, -5.6],
  ]) {
    pendant(k, x - 1.2, z, 2.93, 0.5)
    k.box(x + 0.9, 2.9, z, 1.2, 0.03, 0.3, 'light:#f4efdf')
  }
  const light = (span: number) => {
    k.box(0, 0.35, 0.0, span, 0.72, 0.14, scarlet)
    glazing(k, span, 0.72, 2.95, black, { mullions: [0], transom: 2.32 })
  }
  run(k, [l + 0.24, 0.02], [-0.56, 0.02], light)
  run(k, [0.34, 0.02], [r - 0.82, 0.02], light)
  doorway(k, -0.11, 0.9, 2.95, black, { transom: 2.32, kick: 0.72 })
  for (const s of [-1, 1]) k.box(-0.11 + s * 0.16, 0.42, 0.03, 0.2, 0.55, 0.03, scarlet)
  k.box(r - 0.62, 1.47, 0.02, 0.4, 2.96, 0.17, scarlet)
  k.box(r - 0.66, 1.18, 0.13, 0.13, 0.24, 0.07, 'metal:#a9aaa6')
  // The splay stands under the point where the two signboards meet.
  const [u, v] = side(splay)
  run(k, [r - splay, 0.05], [u + 0.05, v], (s) => {
    k.box(0, 1.47, 0, s + 0.05, 2.96, 0.15, scarlet)
    menuBoard(k, 0.47, 0.06, 2.8)
  })
  k.tri([r - splay, 2.95, 0.02], [r, 2.95, 0.02], [u + 0.02, 2.95, v], '#2a2a2c')
  k.box(l + 0.12, 1.75, 0.04, 0.23, 3.5, 0.18, black)
  k.box(l + 0.12, 1.6, 0.135, 0.09, 1.9, 0.02, scarlet)
  k.tri([l + 0.05, 3.32, 0.14], [l + 0.19, 3.32, 0.14], [l + 0.12, 3.52, 0.14], '#c4222c')
  fascia(k, l + 0.24, r + 0.14, 2.95, 3.5, black, { out: 0.17 })
  lettering(k, -0.34, 0.235)
  windowText(k, -1.7, 1.9, 'KEBABS & BURGERS')
  windowText(k, 1.28, 1.7, 'PIZZA & CHICKEN')
}

/** Five lights in Mawson Road under the second signboard. The wall starts at the splay. */
function sideShop(k: Kit, w: number, base: number) {
  const l = -w / 2,
    from = l + splay + 0.04,
    pitch = (7.06 - splay - 0.04) / 5
  const edge = from + 5 * pitch
  k.box((from + edge) / 2, (0.72 + base) / 2, 0.0, edge - from, 0.72 - base, 0.14, scarlet)
  for (let i = 0; i < 5; i++) {
    const x = from + (i + 0.5) * pitch
    k.at(x, 0, 0.02, 0, () => {
      glazing(k, pitch, 0.72, 2.95, black, { transom: 2.32, stile: 0.04 })
      // Pale film along the foot of the glass.
      panel(k, 0, 0.92, 0.0, pitch - 0.1, 0.22, '#a9bdb2')
    })
    if (i < 3) k.at(x, 0, 0.02, 0, () => windowText(k, 0, 1.02, ['BREAKFAST', 'LUNCH', 'DINNER'][i]))
    if (!i) continue
    // Two of the uprights are picked out in red.
    const red = i === 2 || i === 3
    k.box(from + i * pitch, 1.84, 0.075, red ? 0.09 : 0.05, 2.24, 0.03, red ? scarlet : black)
    k.box(from + i * pitch, 0.32, 0.075, 0.045, 0.78, 0.02, black)
  }
  k.box((edge + l + pierEnd) / 2, (2.96 + base) / 2, 0.04, l + pierEnd - edge, 2.96 - base, 0.2, scarlet)
  k.at((l + pierEnd + w / 2) / 2, 0, 0, 0, () => masonry(k, gable - pierEnd, base, 2.98, sooty))
  fascia(k, l - 0.14, l + pierEnd, 2.95, 3.5, black, { out: 0.17 })
  // Curved red console at the far end.
  k.cyl(l + pierEnd + 0.03, 3.28, 0.12, 0.19, 0.19, 0.07, scarlet, 14, 0, 0, Math.PI / 2)
  k.box(l + pierEnd + 0.03, 3.3, 0.02, 0.07, 0.5, 0.2, scarlet)
  lettering(k, -0.42, 0.235)
}

/** Gable over the side shop, with a bedroom sash and one in the attic. */
function gableEnd(k: Kit, w: number, eaves: number, rise: number) {
  const l = -w / 2,
    stone = '#77756e'
  gableWall(
    k,
    w,
    2.95,
    eaves,
    rise,
    sooty,
    [
      smallSash(l + 3.05, 4.56, 0.78, 1.52, { bars: 3, sill: stone }),
      smallSash(l + 3.85, 7.0, 0.82, 1.36, { bars: 3, sill: stone }),
    ],
    '#6d665b'
  )
  k.cyl(l + 3.25, 6.62, 0.004, 0.1, 0.1, 0.02, '#4d3f37', 12, Math.PI / 2)
  // The front gutter drains across the wall in a long raking pipe.
  const pipe: [number, number][] = [
    [0.02, eaves - 0.12],
    [0.1, 5.72],
    [2.76, 4.44],
    [2.86, 4.16],
    [w - 0.16, 3.86],
    [w - 0.1, 3.6],
  ]
  for (let i = 1; i < pipe.length; i++)
    k.rod(l + pipe[i - 1][0], pipe[i - 1][1], 0.07, l + pipe[i][0], pipe[i][1], 0.07, 0.042, iron, 7)
  // Street plate, and the green and white direction board to the mosque.
  // The small line is faint in every view. The author of the 2021 one reads it.
  k.box(l + 0.64, 4.24, 0.015, 1.02, 0.25, 0.03, '#eceae3')
  k.sign(l + 0.64, 4.275, 0.032, 0.96, 0.13, 'MAWSON ROAD', 'transparent', '#1f2021', 0, {
    height: 0.86,
    border: false,
    pixelsPerMetre: 420,
  })
  k.sign(l + 0.64, 4.172, 0.032, 0.8, 0.062, 'Formerly Union Terrace', '#eceae3', '#5b5c5a', 0, {
    weight: 500,
    height: 0.9,
    border: false,
    pixelsPerMetre: 520,
  })
  k.box(l + 0.56, 4.83, 0.015, 0.5, 0.74, 0.03, '#eceeec')
  panel(k, l + 0.56, 4.87, 0.032, 0.42, 0.18, '#1f5a41')
  for (const [text, y, tint] of [
    ['ABU BAKR', 5.07, '#1f5a41'],
    ['MOSQUE', 4.87, '#eef0ec'],
  ] as const)
    k.sign(l + 0.56, y, 0.034, 0.4, 0.13, text, 'transparent', tint, 0, {
      font: 'Arial,sans-serif',
      height: 0.8,
      border: false,
      pixelsPerMetre: 420,
    })
  strip(k, l + 0.42, 4.68, l + 0.64, 4.68, 0.032, 0.03, '#1f2021')
  k.tri([l + 0.64, 4.64, 0.032], [l + 0.71, 4.68, 0.032], [l + 0.64, 4.72, 0.032], '#1f2021')
}

// Two storeys of mixed gault brick between the shop and the alley, under one
// slope which rises away from the street. Openings follow the 2015 views.
function rearRange(k: Kit, site: Feature, main: Quad, yard: Vec2, corner: Vec2) {
  const { eaves, top } = range
  // Carry the high side forward until it meets the rear slope of the shop.
  const high = along(main[3], main[0], 1.45)
  slope(k, main[2], corner, yard, high, eaves, top, slate, 0.14)
  elevation(k, site, main[2], corner, (w, base, grade) => {
    const at = (u: number) => u - gable - w / 2
    const grey = '#6f7172'
    wall(
      k,
      w,
      base,
      eaves,
      gault,
      [
        smallSash(at(8.75), 3.98, 0.98, 1.4, { bars: 3, sill: grey }),
        smallSash(at(11.85), 4.48, 0.72, 0.9, { bars: 2, sill: grey }),
        casement(at(16), 4.18, 1.25, 1.2, 2, 0.62, { sill: grey }),
        casement(at(8.95), 0.98, 0.84, 1.02, 3, 0, { paint: '#5f6466', sill: grey }),
        door(at(13.1), 0.86, 2.6, grade(at(13.1)), base, '#3a3d40', { frame: '#55585a' }),
        casement(at(16.25), 0.92, 1.2, 1.36, 2, 0.6, { sill: grey }),
        door(at(18.8), 0.9, 2.16, grade(at(18.8)), base, '#1d2024', { light: 0, frame: '#1d2024' }),
      ],
      '#8d8373'
    )
    k.box(at(8.95), 2.12, 0.02, 1.1, 0.24, 0.06, grey)
    k.box(at(13.1), 2.68, 0.012, 1.02, 0.15, 0.05, grey)
    k.box(at(18.05), 1.32, 0.09, 0.3, 0.28, 0.16, '#25282b')
    k.box(at(17.9), 3.42, 0.06, 0.24, 0.15, 0.12, '#cfcabd')
    gutter(k, w, eaves - 0.04)
    downpipe(k, at(gable + 0.16), eaves - 0.06, grade(at(7.9)))
    k.cyl(at(14.4), 2.0, 0.04, 0.02, 0.02, 3.6, '#8e9290', 6)
  })
  flank(k, site, corner, yard, eaves, top, gault, {
    paint: (w) => {
      k.box(-w / 2 + 1.1, 2.72, 0.07, 0.34, 0.24, 0.12, '#55585a')
      k.rod(-w / 2, eaves + 0.02, 0.04, w / 2, top + 0.02, 0.04, 0.05, '#4d4b4a', 6)
    },
  })
  const light = opening(-1.6, 0.84, 1.25, 2.45, 0.09),
    door2 = opening(1.8, 0.9, 0.02, 2.12, 0.09)
  flank(k, site, yard, high, top, top, gault, {
    holes: [light, door2],
    lining: '#8d8373',
    paint: (w) => {
      k.box(0, top - 0.01, -0.06, w, 0.1, 0.26, '#6d6b67')
      k.box(light.x, 1.85, -0.08, 0.84, 1.2, 0.04, 'glass:#354153')
      k.box(light.x, 1.85, -0.05, 0.84, 0.06, 0.05, sashPaint)
      k.box(door2.x, 1.07, -0.08, 0.9, 2.1, 0.05, '#5a5f5c')
    },
  })
}

const model: BuildingDetail = {
  id: 'w135032815',
  name: 'Carlos BBQ',
  aliases: ['70 Mill Road', 'Carlos Mill Road'],
  view: [1278.85, 391.95, 1274.75, 398.2, 3.5],
  wall: sooty,
  roof: slate,
  eaves: rowEaves,
  roofRise: rowRidge - rowEaves,
  mass(k, site) {
    const p = site.points
    const main: Quad = [p[2], p[3], along(p[3], p[4], gable), p[1]]
    const up = rowDatum - foundationLevel(site)
    const { left } = mainRange(k, site, main, {
      eaves: rowEaves + up,
      ridge: rowRidge + up,
      wall: sooty,
      right: false,
    })
    stack(k, left, yawOf(p[2], p[3]), {
      w: 1.0,
      d: 0.82,
      foot: rowRidge - 0.75,
      top: rowRidge + 1.85,
      brick: sooty,
      pots: 4,
      rows: 2,
      pot: '#a9694c',
    })
    elevation(k, site, main[1], main[2], (w, base) => {
      gableEnd(k, w, rowEaves + up, rowRidge - rowEaves)
      sideShop(k, w, base)
    })
    rearRange(k, site, main, p[0], p[4])
    elevation(k, site, p[2], p[3], (w) => {
      k.at(0, up, 0, 0, () => {
        const holes = [-1.4, 1.5].map((x) => opening(x, 1.7, bay.sill - 0.05, bay.head + 0.1, 0.3))
        masonry(k, w, 2.9, rowEaves, sooty, holes, '#565049')
        for (const o of holes) smallOriel(k, o.x)
        corbels(k, [0.05], 6.36, sooty, 0.34)
        k.box(0, 6.42, 0.03, w, 0.1, 0.08, sooty)
        k.box(0, 6.18, 0.035, w - 0.02, 0.045, 0.06, black)
        gutter(k, w, rowEaves - 0.04)
      })
      // Lean of the gable away from a square corner, per metre of depth.
      const turn = yawOf(main[1], main[2]) - yawOf(p[2], p[3]) - Math.PI / 2
      shop(k, w, Math.abs(Math.tan(turn)))
      // Projecting box sign at the corner.
      const x = w / 2 - 0.12
      k.box(x, 4.35, 0.42, 0.13, 1.3, 0.6, iron)
      for (const s of [-1, 1])
        k.at(x + s * 0.07, 0, 0.42, (s * Math.PI) / 2, () => {
          panel(k, 0, 4.58, 0, 0.52, 0.76, '#d8352f')
          for (const [text, y, h, tint] of [
            ['CARLOS', 4.72, 0.6, '#2a1512'],
            ['BBQ', 4.5, 0.6, '#2a1512'],
            ['OPEN', 3.95, 0.7, '#d9a53c'],
          ] as const)
            k.sign(0, y, 0.004, 0.5, 0.2, text, 'transparent', tint, 0, {
              weight: 700,
              border: false,
              height: h,
              pixelsPerMetre: 420,
            })
        })
    })
    apron(k, site, p[2], p[3], 'w1530338643', [0, 0.9])
    apron(k, site, p[3], p[4], 'w143954795')
    return true
  },
}
export default model
