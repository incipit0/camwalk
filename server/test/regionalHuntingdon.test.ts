import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import { cityLine, north, redLane, roadEnd, south } from '../../client/src/three/regional/huntingdonRoad'
import type { Place } from '../../client/src/three/regional/placePainters'
import avenue from '../../client/src/three/regional/places/eddingtonAvenue'
import road from '../../client/src/three/regional/places/huntingdon'
import junction from '../../client/src/three/regional/places/huntingdonJunction'
import { on } from '../../client/src/three/regional/places/plans/huntingdon'
import thornton from '../../client/src/three/regional/places/thorntonSouth'
import { raisedFootway } from '../../client/src/three/regional/footways'
import { roadSection } from '../../client/src/three/regional/roadSection'

type P3 = [number, number, number]
type Face = [a: P3, b: P3, c: P3, finish: string]
class Recorder extends Kit {
  drawn: Face[] = []
  override tri(...[a, b, c, finish]: Parameters<Kit['tri']>) {
    this.drawn.push([a as P3, b as P3, c as P3, finish])
  }
}
const ground = (...places: Place[]) => {
  const k = new Recorder()
  for (const { paint } of places) for (const _ of paint?.(k) ?? []);
  return k.drawn.filter(([, , , finish]) => finish.startsWith('asphalt'))
}
/** Height of a face at a point, if it lies there. */
function level([a, b, c]: Face, [x, z]: Vec2) {
  const area = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0])
  if (Math.abs(area) < 1e-9) return
  const v = ((x - a[0]) * (c[2] - a[2]) - (z - a[2]) * (c[0] - a[0])) / area,
    w = ((b[0] - a[0]) * (z - a[2]) - (b[2] - a[2]) * (x - a[0])) / area
  if (Math.min(v, w, 1 - v - w) >= -1e-6) return a[1] + v * (b[1] - a[1]) + w * (c[1] - a[1])
}
const near = (faces: Face[], [x, z]: Vec2, reach: number) =>
  faces.filter(
    ([a, b, c]) =>
      Math.min(a[0], b[0], c[0]) < x + reach &&
      Math.max(a[0], b[0], c[0]) > x - reach &&
      Math.min(a[2], b[2], c[2]) < z + reach &&
      Math.max(a[2], b[2], c[2]) > z - reach
  )

test('Huntingdon Road is paved from kerb to kerb past Eddington Avenue, with one red lane to the signals', () => {
  const faces = ground(road, junction, avenue),
    gaps: string[] = []
  for (let s = 0.5; s < roadEnd; s += 0.5) {
    const local = near(faces, on(s, 0), 12)
    // The lanes of the avenue open on the south-west side.
    const edge = s < 243 ? south(s) : 4
    for (let o = north(s) + 0.1; o < edge; o += 0.4)
      if (!local.some((f) => (level(f, on(s, o)) ?? -1) > -0.02)) gaps.push(s + ', ' + o.toFixed(1))
    if (s < 3 || s > 243.5) continue
    const lane = on(s, (north(s) + 0.2 + cityLine(s)) / 2)
    if (!local.some((f) => f[3] === redLane && level(f, lane) !== undefined)) gaps.push(s + ' is not red')
  }
  assert.deepEqual(gaps, [])
})

test('Tarmac covers the dropped flags of the roads that begin at both ends', () => {
  const faces = ground(road, junction),
    bare: string[] = []
  for (const [id, index, side, x0, z0] of [
    ['w10566418', 4, -1, -1932.9, -2314.6],
    ['w4075940', 0, -1, -1932.9, -2314.6],
    ['w1032682138', 0, -1, -1674.8, -2100.4],
    ['w1032682138', 0, 1, -1674.8, -2100.4],
  ] as const) {
    const f = region.roads.find((f) => f.id === id)!
    raisedFootway(f, index, side, roadSection(f, index), {
      tri(a, b, c, finish) {
        // The outer pavements only. The others lie below the carriageways.
        const flat = [a, b, c].every(([x, y, z]) => y < -0.03 && Math.hypot(x - x0, z - z0) < 8)
        if (!flat || !finish.startsWith('pavement')) return
        const at: Vec2 = [(a[0] + b[0] + c[0]) / 3, (a[2] + b[2] + c[2]) / 3]
        if (!faces.some((f) => (level(f, at) ?? -1) > -0.02)) bare.push(id + ' ' + at.map((v) => v.toFixed(1)))
      },
    })
  }
  assert.deepEqual(bare, [])
})

test('The Brambles has footways of tarmac', () => {
  const f = region.roads.find((f) => f.id === 'w4076058')!,
    k = new Recorder()
  for (let i = 0; i < f.points.length - 1; i++) thornton.ribbon!(k, f, i, roadSection(f, i))
  assert.ok(k.drawn.length > 20)
  assert.deepEqual(
    k.drawn.filter(([, , , finish]) => /^(pavement|flags)/.test(finish)),
    []
  )
})
