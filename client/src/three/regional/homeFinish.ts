import * as T from 'three'
import type { Kit } from '../kit'

// Colours in the street files are read from photographs. The scans carry
// their own colour, so divide it out. A pale brick can end up brighter than
// the scan and needs a factor above one, which only free faces accept.
type Scan = {
  name: string
  mean: [number, number, number]
  colour: string
  scale: number
  turn?: number
  drop?: number
}
const scans: Record<string, Scan> = {
  brick: { name: 'brick', mean: [0.437, 0.195, 0.103], colour: '#8d6351', scale: 1 },
  gault: { name: 'stock', mean: [0.37, 0.285, 0.206], colour: '#cdb98c', scale: 1 },
  // The plaster scan is stained in patches. Clean render takes just the relief
  // of the painted brick, turned and reduced to a fine grain. Pebbledash is the
  // flint wall at the size of gravel. Any smaller, and its repeats line up in a grid.
  render: { name: 'paintedStock', mean: [1, 1, 1], colour: '#e6e5d5', scale: 11, turn: 0.35 },
  // Bricks and joints under a coat of paint.
  painted: { name: 'paintedStock', mean: [1, 1, 1], colour: '#e9e6dc', scale: 1 },
  dash: { name: 'flint', mean: [0.262, 0.246, 0.232], colour: '#a69477', scale: 13, turn: 0.4 },
  // The top row of the scan is a ridge, so start below the first floor.
  tile: { name: 'slate', mean: [0.17, 0.164, 0.144], colour: '#8d4f3b', scale: 1, drop: 2.55 },
  board: { name: 'matte', mean: [1, 1, 1], colour: '#e8e6de', scale: 1 },
  // The joints are drawn on the wall.
  plank: { name: 'matte', mean: [1, 1, 1], colour: '#7d6a55', scale: 1 },
  zinc: { name: 'matte', mean: [1, 1, 1], colour: '#5f666b', scale: 1 },
  // Roofs. The scan has the size of plain tiles.
  plain: { name: 'slate', mean: [0.17, 0.164, 0.144], colour: '#57483d', scale: 1 },
  slate: { name: 'slate', mean: [0.17, 0.164, 0.144], colour: '#737579', scale: 0.56 },
  concrete: { name: 'slate', mean: [0.17, 0.164, 0.144], colour: '#5d4a40', scale: 0.4 },
  pantile: { name: 'slate', mean: [0.17, 0.164, 0.144], colour: '#6d4a3b', scale: 0.45 },
  felt: { name: 'matte', mean: [1, 1, 1], colour: '#4d4e4f', scale: 1 },
}
/** `drop` is the height where the scan starts. */
export type Coat = { tint: string; gain: number; scale: number; turn?: number; drop?: number }
const coats = new Map<string, Coat>()
export function coat(finish: string): Coat {
  let result = coats.get(finish)
  if (!result) {
    const [kind, hex] = finish.split(':')
    const scan = scans[kind]
    if (!scan) throw new Error('Unknown finish ' + finish)
    const { r, g, b } = new T.Color(hex ?? scan.colour)
    const [x, y, z] = [r / scan.mean[0], g / scan.mean[1], b / scan.mean[2]]
    const gain = Math.max(1, x, y, z)
    result = {
      tint: scan.name + ':#' + new T.Color(x / gain, y / gain, z / gain).getHexString(),
      gain,
      scale: scan.scale,
      turn: scan.turn,
      drop: scan.drop,
    }
    coats.set(finish, result)
  }
  return result
}

/** Colour of a finish as the street file gives it. */
export const colourOf = (finish: string) => finish.split(':')[1] ?? scans[finish].colour

export type Point = [number, number, number]
type UV = [number, number]
/** Flat face from its lower left corner round to the upper left, seen from outside. */
export function face(
  k: Kit,
  corners: Point[],
  { tint, gain, scale, turn = 0, drop = 0 }: Coat,
  coords: UV[],
  shade: number[] = []
) {
  const [c, s] = [scale * Math.cos(turn), scale * Math.sin(turn)]
  const uv = coords.map(([u, v]): UV => [u * c - (v - drop) * s, u * s + (v - drop) * c])
  // A building drawn on its own keeps one shade per face. The export with
  // material colours has nowhere to store a gradient.
  const even = k.scope === 'building' && shade.length > 1
  const mean = even ? shade.reduce((s, n) => s + n, 0) / shade.length : 1
  const light = (i: number) => gain * (even ? mean : (shade[i] ?? 1))
  for (let i = 2; i < corners.length; i++)
    k.tri(
      corners[0],
      corners[i - 1],
      corners[i],
      tint,
      [uv[0], uv[i - 1], uv[i]],
      [light(0), light(i - 1), light(i)]
    )
}
/** Upright panel facing +Z. */
export function panel(
  k: Kit,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z: number,
  paint: Coat,
  phase = 0,
  low = 1,
  high = low
) {
  face(
    k,
    [
      [x0, y0, z],
      [x1, y0, z],
      [x1, y1, z],
      [x0, y1, z],
    ],
    paint,
    [
      [x0 + phase, y0],
      [x1 + phase, y0],
      [x1 + phase, y1],
      [x0 + phase, y1],
    ],
    [low, low, high, high]
  )
}
/** Plain painted panel facing +Z. */
export function sheet(k: Kit, x0: number, x1: number, y0: number, y1: number, z: number, tint: string) {
  k.tri([x0, y0, z], [x1, y0, z], [x1, y1, z], tint)
  k.tri([x0, y0, z], [x1, y1, z], [x0, y1, z], tint)
}
export const flat = (tint: string, gain = 1): Coat => ({ tint, gain, scale: 1 })
/** The same paint in a recess. */
export const shaded = (c: Coat, by: number): Coat => ({ ...c, gain: c.gain * by })
const dims = new Map<string, string>()
/** A darker or lighter shade of plain paint. */
export function dim(hex: string, by: number) {
  const key = hex + by
  let result = dims.get(key)
  if (!result) {
    const part = (i: number) =>
      Math.min(255, Math.round(Number.parseInt(hex.slice(i, i + 2), 16) * by))
        .toString(16)
        .padStart(2, '0')
    dims.set(key, (result = '#' + part(1) + part(3) + part(5)))
  }
  return result
}
