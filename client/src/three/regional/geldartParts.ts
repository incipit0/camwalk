import type { Vec2 } from '../../geo'
import { plainSash } from '../blocks/sashWindow'
import { terrain, type Kit } from '../kit'
import { sheet, type P3 } from './placeParts'
import { pierced } from './stEdmundsHomes'

// Shared by the north side of Mill Road between the bridge and Cavendish Road
// and by the co-operative on Argyle Street. Sizes are metres.
export const joinery = '#e4e1d8',
  black = 'metal:#27292b',
  steel = 'metal:#8d9292',
  glass = 'glass:#414c5a',
  slate = 'slate:#9fa1a6',
  tile = 'slate:#93857c',
  red = '#a5644a',
  buff = '#c9a36a'

/** Flat piece on the current wall, with its scan in metres. */
export function patch(k: Kit, [l, r]: Vec2, [b, t]: Vec2, finish: string, z = 0) {
  k.tri([l, b, z], [r, b, z], [r, t, z], finish)
  k.tri([l, b, z], [r, t, z], [l, t, z], finish)
}

/** Top of a wall under a pitched roof, for the part of a gable above its eaves. */
export const gable = (k: Kit, half: number, eaves: number, ridge: number, finish: string) =>
  k.tri([-half, eaves, 0], [half, eaves, 0], [0, ridge, 0], finish)

export type Light = {
  x: number
  sill: number
  w: number
  h: number
  /** Finish of the block over it. Empty leaves the wall plain. */
  head?: string
  /** Side by side casements in this colour instead of a sash. */
  casement?: string
  lights?: number
  /** Glass laid on one board, for casements that walkers see only from afar. */
  flat?: boolean
}
export type Door = {
  x: number
  w?: number
  h?: number
  paint: string
  fan?: boolean
  glazed?: boolean
  head?: string
}

/** One wall with its windows and doors set back in it. Doors stand on the ground outside. */
export function facade(
  k: Kit,
  [l, r]: Vec2,
  [low, high]: Vec2,
  finish: string,
  lights: Light[] = [],
  doors: Door[] = [],
  ground: (x: number) => number = () => 0,
  frame = joinery
) {
  const mid = (l + r) / 2
  k.at(mid, 0, 0, 0, () => {
    const steps = doors.map((d) => ground(d.x) + 0.09)
    pierced(
      k,
      r - l,
      low,
      () => high,
      [
        ...lights.map(({ x, sill, w, h }) => ({ x: x - mid, y: sill + h / 2, w, h })),
        ...doors.map(({ x, w = 0.9, h = 2.3 }, i) => ({ x: x - mid, y: steps[i] + h / 2, w, h })),
      ],
      finish
    )
    for (const { x, sill, w, h, head = joinery, casement, lights: n = 2, flat } of lights) {
      const u = x - mid
      if (casement && flat) {
        k.box(u, sill + h / 2, -0.07, w, h, 0.05, casement)
        const bay = (w - 0.08) / n
        for (let i = 0; i < n; i++) {
          const l = u - w / 2 + 0.04 + i * bay
          patch(k, [l + 0.035, l + bay - 0.035], [sill + 0.07, sill + h - 0.07], glass, -0.042)
        }
      } else if (casement) {
        k.box(u, sill + h / 2, -0.085, w - 0.04, h - 0.04, 0.02, glass)
        for (let i = 0; i <= n; i++)
          k.box(u + (i / n - 0.5) * (w - 0.07), sill + h / 2, -0.06, 0.075, h, 0.07, casement)
        for (const y of [0.035, h - 0.035]) k.box(u, sill + y, -0.058, w, 0.07, 0.07, casement)
      } else plainSash(k, u, sill + h / 2, -0.1, w, h)
      if (!flat) k.box(u, sill - 0.05, 0.005, w + 0.16, 0.1, 0.17, casement ?? joinery)
      if (head) k.box(u, sill + h + 0.1, -0.02, w + 0.2, 0.2, 0.08, head)
    }
    doors.forEach(({ x, w = 0.9, h = 2.3, paint, fan, glazed, head = joinery }, i) => {
      const u = x - mid,
        y = steps[i],
        leaf = fan ? h - 0.38 : h - 0.06
      k.box(u, y + h / 2, -0.09, w, h, 0.03, frame)
      k.box(u, y + leaf / 2, -0.06, w - 0.12, leaf, 0.05, paint)
      if (fan) k.box(u, y + h - 0.18, -0.07, w - 0.14, 0.26, 0.03, glass)
      if (glazed) k.box(u, y + leaf * 0.7, -0.03, w - 0.42, leaf * 0.36, 0.02, glass)
      k.box(u + w * 0.33, y + 0.98, -0.025, 0.04, 0.09, 0.05, 'metal:#b9b4a6')
      k.box(u, y - 0.12, 0.08, w + 0.1, 0.24, 0.36, 'stone:#bdb5a6')
      if (head) k.box(u, y + h + 0.11, -0.02, w + 0.2, 0.22, 0.08, head)
    })
  })
}

/** Broad stack with oversailing courses. Its long side and each row of pots run along local X. */
export function chimney(
  k: Kit,
  x: number,
  z: number,
  [w, d]: Vec2,
  [from, top]: Vec2,
  brick: string,
  pots: number,
  tint = buff,
  rows = 1
) {
  k.box(x, (from + top) / 2, z, w, top - from, d, brick)
  k.box(x, top - 0.32, z, w + 0.1, 0.14, d + 0.1, brick)
  k.box(x, top - 0.1, z, w + 0.18, 0.2, d + 0.18, brick)
  for (let i = 0; i < pots * rows; i++)
    k.cyl(
      x + ((i % pots) - (pots - 1) / 2) * Math.min(0.38, w / pots),
      top + 0.2,
      z + (Math.floor(i / pots) - (rows - 1) / 2) * 0.38,
      0.1,
      0.13,
      0.44,
      tint,
      6
    )
}

/** Lean-to roof from a wall at the back to its front edge, with its ends closed. */
export function leanTo(
  k: Kit,
  [l, r]: Vec2,
  [back, front]: Vec2,
  [high, low]: Vec2,
  finish: string,
  trim = joinery
) {
  sheet(
    k,
    [
      [l, low, front],
      [r, low, front],
      [r, high, back],
      [l, high, back],
    ],
    finish
  )
  sheet(
    k,
    [
      [l, low - 0.04, back],
      [r, low - 0.04, back],
      [r, low - 0.04, front],
      [l, low - 0.04, front],
    ],
    trim
  )
  for (const [x, s] of [
    [l, -1],
    [r, 1],
  ]) {
    const end: P3[] = [
      [x, low - 0.04, front],
      [x, low - 0.04, back],
      [x, high, back],
    ]
    sheet(k, s > 0 ? end : end.reverse(), trim)
  }
  k.box((l + r) / 2, low - 0.06, front - 0.01, r - l, 0.15, 0.06, trim)
}

/** Black column with a curved neck over the road, along local +Z. */
export function swanLamp(k: Kit, [x, z]: Vec2, yaw: number) {
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      k.cyl(0, 0.65, 0, 0.085, 0.1, 1.5, black, 10)
      k.cyl(0, 4.5, 0, 0.055, 0.075, 6.4, black, 8)
      let [d, y] = [0, 7.6]
      for (const [e, v] of [
        [0.3, 7.88],
        [0.8, 8.04],
        [1.3, 8.06],
      ]) {
        k.rod(0, y, d, 0, v, e, 0.035, black, 6)
        ;[d, y] = [e, v]
      }
      k.box(0, 8.04, 1.6, 0.26, 0.1, 0.7, black)
      k.box(0, 7.98, 1.64, 0.18, 0.02, 0.46, '#e8e4d2')
    })
  )
}

/** Wheeled bin with its lid towards local +Z. */
export function wheeled(k: Kit, x: number, z: number, tint: string, yaw = 0) {
  k.at(x, 0, z, yaw, () => {
    k.box(0, 0.5, 0, 0.52, 0.92, 0.56, tint)
    k.box(0, 1.01, 0.03, 0.58, 0.1, 0.68, tint)
    k.box(0, 0.93, -0.33, 0.44, 0.05, 0.09, '#1f2122')
    k.box(0, 0.11, -0.24, 0.6, 0.2, 0.18, '#1f2122')
  })
}
