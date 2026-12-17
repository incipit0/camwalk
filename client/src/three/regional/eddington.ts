import { ShapeUtils, Vector2 } from 'three'
import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'

// Closed areas only. The Ridgeway, busway and the individual approaches
// through these polygons retain their own surfaces above the paving.
const squares = new Map<string, [string, number, number]>([
  ['w501347129', ['aggregate:#dfc3a0', 22.5, 2.9]],
  ['w501347137', ['pavers:#d2c2ad', 58.2, -1.5]],
  ['w501347148', ['flags:#c2b9af', 38.8, -1.9]],
])

export function isEddingtonSquare({ id, tags, points }: Feature) {
  const end = points[points.length - 1]
  return (
    squares.has(id) &&
    tags.highway === 'pedestrian' &&
    points.length > 3 &&
    end[0] === points[0][0] &&
    end[1] === points[0][1]
  )
}

// Lay courses parallel to the hall, hotel and supermarket respectively.
export function paveEddingtonSquare(k: Pick<Kit, 'tri'>, f: Feature) {
  const [finish, x, z] = squares.get(f.id)!
  const along = new Vector2(x, z).normalize()
  const across = new Vector2(-along.y, along.x)
  const ring = f.points.slice(0, -1).map((p) => new Vector2(...p))
  const uv = ring.map((p): Vec2 => [p.dot(along) * 1.3, -p.dot(across) * 1.3])
  const points = ring.map(({ x, y }): [number, number, number] => [x, -0.034, y])
  for (const [a, b, c] of ShapeUtils.triangulateShape(ring, []))
    k.tri(points[a], points[c], points[b], finish, [uv[a], uv[c], uv[b]])
}

// The two MUMA buildings share a buff stock, a continuous band of
// vertical brickwork and brushed stainless steel window surrounds.
// https://www.brick.org.uk/brick-bulletin/storeys-field
export const stock = 'stock:#e7d8bd'
export const satin = 'metal:#dadad3'
export const oak = '#a76d43'

export function soldierBand(k: Kit, w: number, h: number) {
  k.box(0, h - 0.89, 0.01, 1.76, w, 0.052, 'stock:#ded1b7', 0, 0, Math.PI / 2)
  k.box(0, h - 1.8, 0.024, w, 0.09, 0.064, 'stock:#cbb89b')
  k.box(0, h, -0.034, w + 0.06, 0.062, 0.21, satin)
  k.box(0, 0.104, 0.01, w, 0.246, 0.055, 'stock:#bdad96')
}

export function glazing(k: Kit, x: number, y: number, w: number, h: number, n: number) {
  k.box(x, y, 0.063, w, h, 0.129, satin)
  k.box(x, y, 0.139, w - 0.2, h - 0.2, 0.037, 'glass:#547687')
  for (let i = 1; i < n; i++) k.box(x + w * (i / n - 0.5), y, 0.16, 0.052, h - 0.13, 0.061, satin)
}

export function roundWindow(k: Kit, x: number, y: number, r: number) {
  const turn = Math.PI / 2
  k.cyl(x, y, 0.041, r + 0.195, r + 0.195, 0.09, 'stock:#baa889', 32, turn)
  k.cyl(x, y, 0.089, r, r, 0.087, satin, 32, turn)
  k.cyl(x, y, 0.134, r - 0.11, r - 0.11, 0.033, 'glass:#415f6a', 32, turn)
}
