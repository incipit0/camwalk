import { sashWindow } from '../blocks/sashWindow'
import type { Kit } from '../kit'
import { coat, flat } from './homeFinish'
import { dormer, framed, opening, type Dormer, type Plot } from './millRoadWork'
import type { Plane } from './homePlan'

// Shared details of Mill Yard and Vincent Court, two recent
// infill buildings in one mottled buff brick with stone lintels, corbelled
// eaves and slim gabled dormers.
// John Sutton, 21 August 2021, https://www.geograph.org.uk/photo/6938867
export const buff = coat('gault:#b4a58a')
export const stone = 'portland:#eae0cc'
export const charcoal = '#33373d'
export const slates = 'slate:#565a5e'
export const iron = '#26282b'
export const cheek = flat('#3d4147')

/** Sash pair or single sash between a stone lintel and sill. */
export function stoneSash(
  k: Kit,
  x: number,
  low: number,
  w: number,
  h: number,
  paint: string,
  { lights = 1, deep = 0.09 } = {}
) {
  const each = (w - (lights - 1) * 0.09) / lights
  for (let i = 0; i < lights; i++) {
    const at = x + (i - (lights - 1) / 2) * (each + 0.09)
    sashWindow(k, at, low + h / 2, -deep, each, h, 1, paint)
    if (i) k.box(at - each / 2 - 0.045, low + h / 2, -deep + 0.045, 0.1, h, 0.1, paint)
  }
  k.box(x, low - 0.045, 0.02, w + 0.16, 0.09, 0.2, stone)
  k.box(x, low + h + 0.11, -0.03, w + 0.22, 0.22, 0.09, stone)
}

/** Brick courses stepping out below the gutter. */
export function corbels(k: Kit, w: number, eaves: number) {
  const tint = 'stock:#e6dccb'
  k.box(w / 2, eaves - 0.24, 0.018, w, 0.075, 0.036, tint)
  k.box(w / 2, eaves - 0.165, 0.036, w, 0.075, 0.072, tint)
  k.box(w / 2, eaves - 0.09, 0.054, w, 0.075, 0.108, tint)
  k.box(w / 2, eaves, 0.13, w + 0.02, 0.1, 0.13, iron)
}

/** Slim dormer with its own slate gable. */
export function slimDormer(
  plot: Plot,
  main: Plane,
  u: number,
  v: number,
  half: number,
  trim: string,
  frame: string
) {
  const low = main[1] * v + main[2]
  const d: Dormer = {
    u,
    v,
    half,
    eaves: low + 1.36,
    apex: low + 1.36 + half * 0.86,
    out: 0.17,
    cover: slates,
    cheek,
    front: trim === iron ? charcoal : '#d9d8d2',
    trim,
  }
  dormer(plot, main, d, () => {
    const o = opening(0, 2 * half - 0.32, low + 0.2, low + 1.26, 0)
    framed(plot.k, o, { paint: frame, lights: [1, 1], bar: 0.06, seed: Math.round(u * 3), sill: frame })
  })
}
