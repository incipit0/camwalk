import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'
import { alleyYards } from '../regional/mawsonLanes'
import { cut, reveal, ring } from '../regional/tenisonMasonry'
import {
  apron,
  bayBand,
  bayPlan,
  buff,
  cantedBay,
  dark,
  dentils,
  downpipe,
  elevation,
  glazing,
  goods,
  gutter,
  iron,
  mainRange,
  masonry,
  mix,
  opening,
  panel,
  quad,
  redShade,
  room,
  run,
  sash,
  sashPaint,
  slate,
  stack,
  wing,
  yellow,
  type Bay,
  type Point,
  type Quad,
} from '../regional/millTenisonShops'
import type { BuildingDetail } from './types'

// 78 and 80 Mill Road. One footprint and one shop, but two quite different
// buildings above it: a red three-storey front with white bays at 80, and a
// low yellow one at 78. The survey blends their heights. The split and the
// heights here come from photographs of August 2015, December 2020 and
// December 2023. The product posters are plain coloured panels.
// https://www.geograph.org.uk/photo/6713650
// https://capturingcambridge.org/mill-road-area/mill-road/78-mill-road/
const redBrick = 'brick:#f8c4b4',
  gault = 'stock:#f8f6da',
  freestone = '#c4b89f',
  plum = 'enamel:#5a1f3f',
  orange = '#ee7f22',
  frame = '#3a3c40',
  pier = '#303236'
const datum = 9.98
const split = 1.2
const tall = { eaves: 9.2, ridge: 11.3 },
  low = { eaves: 6.7, ridge: 8.6 }
const bay: Bay = { width: 2.32, splay: 0.42, depth: 0.56, sill: 4.32, head: 6.42, cols: [1, 1], rows: 2 }

/** Coved cornice, flaring out in steps to a wide flat top. */
function crown(k: Kit, x: number) {
  bayBand(k, x, bay, bay.head, 0.1, 0.03, sashPaint)
  const lower = bayPlan(x, bay, 0.03),
    upper = bayPlan(x, bay, 0.2)
  for (let j = 0; j < 4; j++) {
    const a = j / 4,
      b = (j + 1) / 4
    // A quarter circle in section, hollow side outwards.
    const at = (i: number, t: number): Point => {
      const [u, z] = mix(lower[i], upper[i], 1 - Math.cos((t * Math.PI) / 2))
      return [u, bay.head + 0.1 + 0.3 * Math.sin((t * Math.PI) / 2), z]
    }
    for (let i = 0; i < 3; i++) quad(k, at(i, a), at(i + 1, a), at(i + 1, b), at(i, b), '#dedad0')
  }
  bayBand(k, x, bay, bay.head + 0.4, 0.1, 0.22, sashPaint)
  bayBand(k, x, bay, bay.head + 0.5, 0.035, 0.24, '#8d4a3f')
  bayBand(k, x, bay, bay.head + 0.535, 0.09, 0.29, '#e4e1d8')
}

function no80(k: Kit) {
  // Drawn about its own centre, 7.4 m wide.
  const w = split + 6.255
  const bays = [-1.6, 1.72]
  const pairs = bays.map((x) => x + 0.02)
  const lower = bays.map((x) => opening(x, 1.95, bay.sill - 0.05, bay.head + 0.1, 0.3))
  const upper = pairs.flatMap((x) => [-0.53, 0.53].map((d) => opening(x + d, 0.86, 7.16, 8.6, 0.1)))
  masonry(k, w, 3.4, tall.eaves, redBrick, [...lower, ...upper], '#7f5f55')
  for (const o of lower) {
    cantedBay(k, o.x, bay)
    crown(k, o.x)
    bayBand(k, o.x, bay, bay.sill - 0.16, 0.16, 0.05, sashPaint)
  }
  for (const o of upper) sash(k, o, 1, { head: 0, sill: freestone, curtain: 0.62 })
  for (const x of pairs) {
    // Paired stone lintels, lower at the ends, on a round shaft.
    k.box(x, 8.76, -0.01, 2.46, 0.22, 0.14, freestone)
    for (const s of [-1, 0, 1]) k.box(x + s * 1.09, 8.61, -0.01, s ? 0.28 : 0.3, 0.1, 0.14, freestone)
    k.box(x, 7.88, -0.07, 0.19, 1.44, 0.1, freestone)
    k.cyl(x, 7.86, 0.005, 0.065, 0.07, 1.16, freestone, 12)
    k.cyl(x, 8.48, 0.005, 0.12, 0.07, 0.14, freestone, 12)
    k.cyl(x, 7.24, 0.005, 0.08, 0.12, 0.14, freestone, 12)
    k.box(x, 7.1, 0.0, 2.3, 0.09, 0.2, freestone)
  }
  // Blank stone tablet. Its inscription is not legible in the photographs.
  k.box(0.05, 5.62, 0.02, 0.56, 0.24, 0.05, '#d3d0c6')
  k.box(0.05, 5.62, 0.02, 0.44, 0.31, 0.045, '#d3d0c6')
  dentils(k, w, 8.89, 0.24, redShade, 0.16)
  gutter(k, w, tall.eaves - 0.03, '#514a47')
  downpipe(k, w / 2 - 0.12, tall.eaves - 0.04, 4.2)
  k.rod(w / 2 - 0.12, 6.0, 0.08, w / 2 - 0.62, 6.25, 0.1, 0.038, iron, 7)
}

function no78(k: Kit) {
  const w = 6.255 - split
  const lights = [-1.63, 0.72].map((x) => opening(x, 0.93, 4.42, 5.95, 0.1))
  const half = w / 2,
    gain = 1.9
  // The stock scan is much darker than this pale brick, so lift it.
  const rect = (l: number, r: number, foot: number, top: number): Vec2[] => [
    [l, foot],
    [r, foot],
    [r, top],
    [l, top],
  ]
  cut(
    k,
    rect(-half, half, 3.4, low.eaves),
    lights.map((o) => ring(o)),
    gault,
    0,
    gain
  )
  for (const o of lights) reveal(k, ring(o), 0, -o.depth, gault, gault, gain)
  for (const o of lights) sash(k, o, 1, { head: 0.23, ears: 0.2, curtain: 0.55, sill: '#d8d2c2' })
  // The top of the wall oversails between a row of stepped brackets.
  const shadow = '#5f5743'
  k.box(0, 6.475, 0.04, w, 0.35, 0.09, shadow)
  cut(k, rect(-half, half, 6.3, 6.66), [], gault, 0.087, gain)
  for (const x of [-2.3, -0.94, 0.02, 1.55]) {
    k.box(x, 6.13, 0.04, 0.25, 0.4, 0.092, shadow)
    cut(k, rect(x - 0.125, x + 0.125, 5.93, 6.3), [], gault, 0.0875, gain)
    // Two short courses step back under each bracket.
    for (const [y, w, out] of [
      [5.885, 0.19, 0.066],
      [5.8, 0.12, 0.044],
    ]) {
      k.box(x, y, out / 2, w, 0.066, out, shadow)
      cut(k, rect(x - w / 2, x + w / 2, y - 0.024, y + 0.032), [], gault, out + 0.002, gain)
    }
  }
  k.box(0, low.eaves - 0.04, 0.09, w, 0.05, 0.06, '#d9d6cb')
  gutter(k, w, low.eaves - 0.01, '#2c3b38')
}

function shop(k: Kit, w: number) {
  const l = -w / 2,
    r = w / 2
  const grocery = ['#b8452f', '#d8a43a', '#6d8b3f', '#ece6d6', '#8c5b36', '#d2712c']
  room(k, { l: l + 0.65, r: r - 0.65, depth: 3.2, head: 3.2, tint: '#c9c5ba', floor: '#a7a39b' })
  goods(k, -1.4, -1.5, 3, 4, grocery)
  goods(k, 3.0, -2.9, 5, 5, grocery, 5)
  goods(k, 4.9, -1.2, 0.95, 5, ['#6f9a3c', '#d9852b', '#c33b2b', '#e0c34a'], 2)
  for (const x of [-3, -0.5, 2.3, 4.4]) k.box(x, 3.1, -1.6, 1.2, 0.03, 0.12, 'light:#fbf6e8')
  const light = (sill: number, head: number, transom?: number) => (s: number) => {
    k.box(0, sill / 2 - 0.01, 0.0, s, sill + 0.02, 0.15, pier)
    glazing(k, s, sill, head, frame, { stile: 0.05, rail: 0.06, transom })
  }
  const head = 3.16
  // Cash machine in a plum surround at the 82 end.
  run(k, [-5.55, 0.02], [-3.98, 0.02], light(0.62, head))
  panel(k, -4.77, 1.88, 0.02, 1.45, 2.44, '#4b1a35')
  panel(k, -4.72, 1.6, 0.03, 1.0, 1.5, orange)
  k.box(-4.72, 1.38, 0.05, 0.62, 0.72, 0.09, '#8d9196')
  panel(k, -4.72, 1.5, 0.097, 0.36, 0.26, dark)
  panel(k, -4.72, 1.66, 0.097, 0.5, 0.05, '#e7c04a')
  k.box(-4.72, 1.24, 0.12, 0.3, 0.03, 0.09, '#c7cacb')
  run(k, [-3.98, 0.02], [-2.38, 0.02], light(0.62, head))
  panel(k, -3.18, 1.88, 0.02, 1.48, 2.44, '#c48746')
  for (const [y, h, tint] of [
    [1.35, 0.7, '#a7642c'],
    [2.05, 0.35, '#dda765'],
    [2.75, 0.4, '#e7bd80'],
  ] as const)
    panel(k, -3.18, y, 0.026, 1.48, h, tint)
  run(k, [-2.38, 0.02], [-0.84, 0.02], light(0.62, head))
  run(k, [-0.84, 0.02], [0.58, 0.02], light(0.62, head))
  for (const x of [-1.6, -0.1]) panel(k, x, 1.02, 0.02, 1.36, 0.16, '#6c6f70')
  run(k, [1.54, 0.02], [2.95, 0.02], light(0.62, head, 2.66))
  panel(k, 2.25, 1.56, 0.014, 1.0, 1.5, orange)
  panel(k, 2.25, 1.48, 0.02, 0.86, 0.86, '#5a1f3f')
  run(k, [4.42, 0.02], [5.55, 0.02], light(0.62, head, 2.66))
  // Sliding doors under the same transom, one leaf half open.
  k.box(3.685, 2.66, 0.0, 1.42, 0.1, 0.16, frame)
  k.box(3.685, 3.12, 0.0, 1.42, 0.08, 0.12, frame)
  panel(k, 3.685, 2.9, 0, 1.38, 0.38, 'glass:#5b6468')
  for (const x of [2.99, 4.38]) k.box(x, 1.58, 0, 0.08, 3.16, 0.14, frame)
  k.at(3.34, 0, -0.09, 0, () => glazing(k, 0.74, 0.05, 2.6, frame, { stile: 0.05, rail: 0.09 }))
  k.box(3.685, 0.02, 0.0, 1.42, 0.05, 0.3, '#85847f')
  for (const [a, b] of [
    [l + 0.02, -5.55],
    [0.58, 1.54],
    [5.55, r - 0.02],
  ])
    k.box((a + b) / 2, 1.66, 0.02, b - a, 3.3, 0.18, pier)
  k.box(0.95, 1.15, 0.13, 0.32, 0.3, 0.09, '#17181a')
  for (const x of [-0.45, 0.06]) k.box(x, 0.36, 0.2, 0.46, 0.62, 0.24, '#d9dad7')
  // Lining between the glass and the underside of the fascia.
  k.box(0, 3.26, 0, w - 0.04, 0.22, 0.12, frame)
  // One forward box fascia ties the two buildings together.
  k.box(0, 3.72, 0.13, w - 0.02, 0.9, 0.36, plum)
  k.box(0, 4.19, 0.14, w, 0.045, 0.42, '#3e1329')
  quad(k, [l, 4.21, 0.34], [r, 4.21, 0.34], [r, 4.3, 0], [l, 4.3, 0], 'metal:#6d6e70')
  const text = { font: 'Arial,"Helvetica Neue",sans-serif', weight: 700, border: false, pixelsPerMetre: 280 }
  k.sign(-2.55, 3.72, 0.315, 5.5, 0.62, 'Open every day 7am - 11pm', 'transparent', '#f1ede8', 0, {
    ...text,
    height: 0.68,
  })
  k.sign(2.82, 3.72, 0.315, 2.95, 0.7, 'Sainsbury’s', 'transparent', orange, 0, { ...text, height: 0.78 })
  k.sign(5.12, 3.72, 0.315, 1.4, 0.7, 'Local', 'transparent', '#f1ede8', 0, {
    ...text,
    weight: 400,
    height: 0.78,
  })
}

const model: BuildingDetail = {
  id: 'w135032816',
  name: 'Sainsbury’s Mill Road',
  aliases: ['78 Mill Road', '80 Mill Road', 'Sainsbury’s Local Mill Road', 'Sainsburys Mill Road'],
  view: [1301.6, 406.65, 1297.5, 412.95, 4.3],
  wall: redBrick,
  roof: slate,
  eaves: tall.eaves,
  roofRise: tall.ridge - tall.eaves,
  mass(k, site) {
    const p = site.points
    const [a, b, c, d]: Vec2[] = [p[3], p[4], p[5], p[2]]
    const up = datum - foundationLevel(site)
    const t = 0.5 + split / 12.51
    const s = mix(a, b, t),
      e = mix(d, c, t)
    const left: Quad = [a, s, e, d],
      right: Quad = [s, b, c, e]
    // Both gables of 80 are rendered where they stand above their neighbours.
    const high = mainRange(k, site, left, {
      eaves: tall.eaves + up,
      ridge: tall.ridge + up,
      wall: redBrick,
      gables: [buff, buff],
      // The shop runs through under the party wall.
      right: { foot: 3.4 },
      rear: [
        opening(-1.6, 0.9, 4.3, 5.8, 0.1),
        opening(-1.6, 0.9, 7.1, 8.3, 0.1),
        opening(1.4, 0.9, 7.1, 8.3, 0.1),
      ],
    })
    mainRange(k, site, right, {
      eaves: low.eaves + up,
      ridge: low.ridge + up,
      wall: yellow,
      left: { foot: 3.4 },
      rear: [opening(0, 0.9, 4.3, 5.7, 0.1)],
    })
    const yaw = yawOf(a, b)
    const chimney = {
      w: 0.56,
      d: 1.25,
      foot: tall.ridge - 0.7,
      top: tall.ridge + 0.95,
      brick: redBrick,
      pots: 4,
    }
    stack(k, mix(high.left, high.right, 0.045), yaw, chimney)
    stack(k, mix(high.right, high.left, 0.045), yaw, chimney)
    wing(k, site, [p[1], p[6], p[7], p[0]], {
      eaves: 3.7,
      brick: yellow,
      form: 'flat',
      lights: [[[-0.8, 1.2, 0.9, 1.1]], [[1.4, 1.2, 0.9, 1.1]], [[0.6, 1.2, 0.9, 1.1]]],
      doors: [-1.6],
    })
    elevation(k, site, a, b, (w) => {
      k.at(0, up, 0, 0, () => {
        k.at((-w / 2 + split) / 2, 0, 0, 0, () => no80(k))
        k.at((w / 2 + split) / 2, 0, 0, 0, () => no78(k))
      })
      shop(k, w)
    })
    apron(k, site, a, b, 'w1530338643')
    alleyYards(k)
    return true
  },
}
export default model
