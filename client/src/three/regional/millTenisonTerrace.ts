import type { Feature, Vec2 } from '../../geo'
import type { BuildingDetail } from '../blocks/types'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'
import {
  along,
  apron,
  clay,
  dark,
  dentils,
  downpipe,
  drapes,
  dressed,
  elevation,
  gault,
  gutter,
  iron,
  lead,
  masonry,
  mix,
  opening,
  panel,
  mainRange,
  quad,
  red,
  slate,
  stack,
  strip,
  wing,
  type Point,
  type Quad,
} from './millTenisonShops'

// One terrace of four shops at 90–96, built between 1891 and 1901. The
// handing alternates, so the three-light windows and dormers pair up. The
// photographs show a taller front than the airborne survey, which mixes the
// gutter with the pavement. Set the eaves 0.2 m above the surveyed 6.15 m.
// https://www.geograph.org.uk/photo/6713631
// https://www.geograph.org.uk/photo/6713620
// https://www.geograph.org.uk/photo/6713632
// https://capturingcambridge.org/wp-content/uploads/2023/12/Mill-Road-South-Side.pdf#page=73
export const terraceEaves = 6.35,
  terraceRidge = 9.4
// The four foundations differ by a few centimetres. Share one datum so the
// gutter, dentils and ridge run through every party wall.
const datum = 10.1
const deep = 8.02
const rubbed = ['stone:#e6a788', 'stone:#dc9c7c', 'stone:#eeb092', 'stone:#e0a182']
const tiles = ['#59463c', '#4d5850', '#6d5a49', '#46525b', '#63493f', '#58604f']

/** Rubbed voussoirs with a shallow cambered soffit, radiating over one light. */
export function rubbedHead(k: Kit, x: number, head: number, w: number, rise = 0.075, height = 0.29) {
  const radius = (w * w) / 8 / rise + rise / 2
  const half = Math.asin(w / 2 / radius)
  const n = Math.max(5, Math.round(w / 0.082))
  const y = head - radius
  for (let i = 0; i < n; i++) {
    const t = ((i + 0.5) / n - 0.5) * 2 * half,
      r = radius + height / 2
    k.box(
      x + Math.sin(t) * r,
      y + Math.cos(t) * r,
      -0.035,
      ((2 * half) / n) * (radius + height * 0.5) - 0.005,
      height,
      0.105,
      rubbed[(i * 3 + n) % 4],
      0,
      0,
      -t
    )
  }
}

/** Coloured quarries in lead over a pair of casements. */
function topLight(k: Kit, x: number, y: number, w: number, h: number, z: number, seed: number) {
  panel(k, x, y, z, w, h, '#25272a')
  const cols = Math.max(2, Math.round(w / 0.085)),
    rows = Math.max(3, Math.round(h / 0.085))
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++)
      panel(
        k,
        x + ((i + 0.5) / cols - 0.5) * w,
        y + ((j + 0.5) / rows - 0.5) * h,
        z + 0.004,
        w / cols - 0.011,
        h / rows - 0.011,
        'glass:' + tiles[(i * 5 + j * 3 + seed) % tiles.length]
      )
}

/** One light, with a mullion through the wide ones and a transom at the leads. */
function light(k: Kit, x: number, w: number, sill: number, head: number, paint: string, curtain: number) {
  const z = -0.1,
    transom = head - 0.46,
    count = w > 0.7 ? 2 : 1
  k.box(x, (sill + head) / 2, z - 0.02, w, head - sill, 0.03, dark)
  for (const s of [-1, 1])
    k.box(x + s * (w / 2 - 0.03), (sill + head) / 2, z + 0.02, 0.06, head - sill, 0.08, paint)
  for (const [y, h] of [
    [sill + 0.045, 0.09],
    [transom, 0.075],
    [head - 0.035, 0.07],
  ])
    k.box(x, y, z + 0.022, w - 0.12, h, 0.085, paint)
  if (count === 2) k.box(x, (sill + head) / 2, z + 0.02, 0.07, head - sill, 0.08, paint)
  const span = (w - 0.12 - (count - 1) * 0.07) / count
  for (let i = 0; i < count; i++) {
    const u = x + (i - (count - 1) / 2) * (span + 0.07)
    topLight(k, u, (transom + head) / 2, span, head - transom - 0.11, z + 0.002, i + Math.round(w * 20))
  }
  if (curtain) drapes(k, x, sill + 0.1, w - 0.12, transom - sill - 0.15, z + 0.004, curtain)
}

/** Slender stone shaft between the lights, ringed half way and pointed at the head. */
function colonnette(k: Kit, x: number, sill: number, head: number) {
  k.box(x, (sill + head) / 2, -0.075, 0.13, head - sill, 0.12, dressed)
  k.box(x, sill + 0.07, -0.005, 0.15, 0.14, 0.13, dressed)
  k.cyl(x, (sill + head) / 2, 0.012, 0.046, 0.05, head - sill - 0.2, dressed, 10)
  for (const [y, r, h] of [
    [sill + 0.16, 0.066, 0.045],
    [sill + (head - sill) * 0.5, 0.062, 0.05],
    [head - 0.1, 0.062, 0.035],
    [head - 0.035, 0.07, 0.06],
  ])
    k.cyl(x, y, 0.012, r, r, h, dressed, 10)
  // A tapered stone wedge rises between the brick heads.
  const y = head,
    top = head + 0.33,
    z = 0.032
  k.tri([x - 0.075, y, z], [x + 0.075, y, z], [x, top, z], dressed)
  k.tri([x - 0.075, y, -0.05], [x - 0.075, y, z], [x, top, z], dressed)
  k.tri([x + 0.075, y, z], [x + 0.075, y, -0.05], [x, top, z], dressed)
}

function keystone(k: Kit, x: number, head: number) {
  k.box(x, head + 0.17, -0.02, 0.13, 0.36, 0.13, dressed)
  k.box(x, head + 0.17, 0.047, 0.055, 0.25, 0.006, '#a3967f')
}

/** Gable-fronted attic light, set back behind the gutter. */
export function terraceDormer(k: Kit, x: number, paint: string, frame: string) {
  const pitch = (terraceRidge - terraceEaves) / (deep / 2)
  const z = -0.72,
    foot = terraceEaves - z * pitch,
    half = 0.66,
    shoulder = 7.98,
    apex = 8.82
  const back = (y: number) => -(y - terraceEaves) / pitch
  k.box(x, (foot + shoulder) / 2 - 0.05, z - 0.04, half * 2, shoulder - foot + 0.1, 0.08, paint)
  k.tri([x - half, shoulder, z], [x + half, shoulder, z], [x, apex, z], '#857f72')
  // Cheeks run back until they meet the main slates.
  for (const s of [-1, 1]) {
    const u = x + s * half
    const face = (p: Point[], uv: [number, number][]) => {
      // Wind both hands of the dormer outwards.
      const n = s > 0 ? [0, 1, 2] : [0, 2, 1]
      k.tri(p[n[0]], p[n[1]], p[n[2]], slate, [uv[n[0]], uv[n[1]], uv[n[2]]])
    }
    face(
      [
        [u, foot, z],
        [u, shoulder, back(shoulder)],
        [u, shoulder, z],
      ],
      [
        [0, foot],
        [z - back(shoulder), shoulder],
        [0, shoulder],
      ]
    )
    const run = half + 0.12,
      low = apex + 0.05 - ((apex - shoulder) * run) / half
    const a: Point = [x, apex + 0.05, z + 0.13],
      b: Point = [x + s * run, low, z + 0.13],
      c: Point = [x + s * run, low, back(low) - 0.05],
      d: Point = [x, apex + 0.05, back(apex + 0.05) - 0.05]
    const slant = Math.hypot(run, a[1] - low)
    face(
      [a, b, c],
      [
        [0, slant],
        [0, 0],
        [b[2] - c[2], 0],
      ]
    )
    face(
      [a, c, d],
      [
        [0, slant],
        [b[2] - c[2], 0],
        [a[2] - d[2], slant],
      ]
    )
    strip(k, x, apex - 0.02, x + s * run, low - 0.06, z + 0.135, 0.15, paint)
    strip(k, x, apex - 0.2, x + s * (half - 0.16), shoulder + 0.02, z + 0.02, 0.055, paint)
    k.box(x + s * (half - 0.05), (foot + shoulder) / 2, z + 0.02, 0.11, shoulder - foot, 0.07, paint)
  }
  k.rod(x, apex + 0.06, z + 0.15, x, apex + 0.06, back(apex) - 0.05, 0.05, clay, 6)
  k.box(x, shoulder + 0.01, z + 0.02, half * 2, 0.08, 0.08, paint)
  const sill = foot + 0.1,
    h = shoulder - sill - 0.05
  k.box(x, sill + h / 2, z + 0.012, 1.1, h, 0.03, dark)
  for (const u of [-0.53, 0, 0.53]) k.box(x + u, sill + h / 2, z + 0.03, u ? 0.07 : 0.085, h, 0.06, frame)
  for (const s of [-1, 1]) k.box(x, sill + h / 2 + s * (h / 2 - 0.035), z + 0.03, 1.1, 0.07, 0.06, frame)
  drapes(k, x, sill + 0.08, 0.95, h - 0.16, z + 0.03, 0.42)
  quad(
    k,
    [x - half - 0.05, foot - 0.06, z + 0.13],
    [x + half + 0.05, foot - 0.06, z + 0.13],
    [x + half + 0.05, foot + 0.07, z + 0.02],
    [x - half - 0.05, foot + 0.07, z + 0.02],
    lead
  )
}

export type House = {
  front: number
  /** Offsets of the single light and the three-light window. */
  single: number
  triple: number
  frame: string
  dormer: [string, string]
  curtain?: number
  pipe?: number
  pipeTint?: string
  /** Party-line stack at the left or right end, seen from the street. */
  stacks?: ('left' | 'right')[]
  pots?: [count: number, rows: number]
  /** Outline of the rear wing beyond the common 8 m depth. */
  rear: (site: Feature, main: Quad) => Quad
  form: 'gable' | 'left' | 'right'
  rearLights?: [number, number, number, number][][]
  paving?: [number, number]
}

function upper(k: Kit, w: number, house: House) {
  const sill = 3.74,
    head = 5.52
  const { single, triple, frame, curtain = 0 } = house
  const lights = [-0.72, 0, 0.72] as const
  const holes = [opening(single, 0.95, sill, head, 0.1), opening(triple, 2.02, sill, head, 0.1)]
  masonry(k, w, 2.93, terraceEaves, gault, holes, '#a89a82')
  light(k, single, 0.95, sill, head, frame, curtain)
  rubbedHead(k, single, head, 1.03)
  keystone(k, single, head)
  for (const u of lights) {
    const span = u ? 0.45 : 0.86
    light(k, triple + (u ? Math.sign(u) * 0.785 : 0), span, sill, head, frame, curtain)
    rubbedHead(k, triple + (u ? Math.sign(u) * 0.81 : 0), head, u ? 0.48 : 0.96, u ? 0.045 : 0.07)
  }
  for (const s of [-1, 1]) colonnette(k, triple + s * 0.495, sill, head)
  keystone(k, triple, head)
  for (const [x, span] of [
    [single, 1.24],
    [triple, 2.36],
  ])
    k.box(x, sill - 0.06, 0.01, span, 0.12, 0.2, dressed)
  // Red blocks tooth into the gault, three courses at a time.
  for (const s of [-1, 1])
    for (let i = 0; i < 10; i++) {
      const span = i % 2 ? 0.115 : 0.225
      k.box(s * (w / 2 - span / 2), 3.62 + i * 0.225, 0.004, span, 0.225, 0.03, red)
    }
  dentils(k, w, 5.88, 0.31)
  k.box(0, 6.22, 0.05, w, 0.07, 0.14, iron)
  gutter(k, w, 6.31)
  if (house.pipe !== undefined) downpipe(k, house.pipe, 6.28, 3.55, house.pipeTint)
}

/** Shared masonry and slates of one house, with its own shop drawn at street level. */
export function terraceShop(
  house: House,
  shop: (k: Kit, w: number) => void
): Pick<BuildingDetail, 'wall' | 'roof' | 'eaves' | 'roofRise' | 'mass'> {
  return {
    wall: gault,
    roof: slate,
    eaves: terraceEaves,
    roofRise: terraceRidge - terraceEaves,
    mass(k, site) {
      const p = site.points,
        n = p.length
      const a = p[house.front],
        b = p[(house.front + 1) % n]
      const behind = (corner: Vec2, next: Vec2) => along(corner, next, deep)
      const main: Quad = [a, b, behind(b, p[(house.front + 2) % n]), behind(a, p[(house.front + n - 1) % n])]
      const up = datum - foundationLevel(site)
      const eaves = terraceEaves + up,
        ridge = terraceRidge + up
      const { left, right } = mainRange(k, site, main, { eaves, ridge, wall: gault })
      for (const side of house.stacks ?? []) {
        const at = side === 'left' ? left : right,
          other = side === 'left' ? right : left
        stack(k, mix(at, other, 0.09), yawOf(a, b), {
          w: 0.94,
          d: 1.5,
          foot: ridge - 0.95,
          top: ridge + 1.35,
          brick: gault,
          band: red,
          pots: house.pots?.[0] ?? 4,
          rows: house.pots?.[1] ?? 1,
          pot: '#b9714f',
        })
      }
      wing(k, site, house.rear(site, main), {
        eaves: 3.7,
        ridge: 5.0,
        brick: gault,
        form: house.form,
        lights: house.rearLights,
        doors: [-0.6],
      })
      elevation(k, site, a, b, (w) => {
        k.at(0, up, 0, 0, () => {
          upper(k, w, house)
          terraceDormer(k, house.triple, ...house.dormer)
        })
        shop(k, w)
      })
      apron(k, site, a, b, 'w1530338643', house.paving)
      return true
    },
  }
}
