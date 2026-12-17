import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Feature, Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import { institutionPlan, paintInstitution } from '../../client/src/three/regional/institutions'
import { length, yawOf } from '../../client/src/three/streetPlan'

const get = (id: string) => region.buildings.find((b) => b.id === id)!
test('Only identified schools and university ranges qualify, leaving specialised and historic sites alone', () => {
  const base = get('w26378099')
  for (const building of ['college', 'apartments', 'yes', 'church', 'chapel', 'house'])
    assert.equal(institutionPlan({ ...base, tags: { building } }, 16.04, 4), undefined)
  for (const name of [
    'Old Hall',
    'Faculty of Law',
    'Master’s Lodge',
    'Library',
    'North Court',
    'Pool',
    'Chapel',
  ]) {
    const b: Feature = { ...base, id: 'w100', tags: { building: 'university', name } }
    assert.equal(institutionPlan(b, 12.19, 3), undefined)
  }
  assert.equal(institutionPlan(base, 6, 4), undefined)
  assert.equal(institutionPlan(base, 16.04, 4, [0, 0]), undefined)
  assert.equal(institutionPlan(get('w138996682'), 12.19, 3)?.kind, 'residence')
  assert.equal(institutionPlan(get('w1216755059'), 9.79, 3)?.kind, 'classroom')
  assert.equal(institutionPlan(get('w26378136'), 12.19, 3)?.kind, 'sidgwick')
  assert.equal(institutionPlan(get('w116077923'), 8.34, 2)?.kind, 'cafe')
})

function detail(b: Feature, a: Vec2, v: Vec2, floors: number, h: number, facade: boolean) {
  const plan = institutionPlan(b, h, floors, facade ? a : undefined)!
  const k = new Kit()
  const w = length(a, v)
  const face = { a, b: v, w, h, x: (a[0] + v[0]) / 2, z: (a[1] + v[1]) / 2, yaw: yawOf(a, v) }
  const thresholds: number[] = []
  const finishes = new Set<string>()
  let pieces = 0
  k.box = (x, y, z, width, height, depth, material) => {
    assert.ok(Math.min(width, height, depth) > 0)
    assert.ok(Math.abs(x) + width / 2 <= w / 2 + 1e-6, b.id)
    assert.ok(y >= height / 2 - 1e-6 && y + height / 2 <= h + 1e-6, b.id)
    assert.ok(z + depth / 2 <= 0.32, b.id)
    if (y === height / 2 && depth > 0.3) thresholds.push(x)
    finishes.add(material.split(':')[0])
    pieces++
  }
  assert.equal(paintInstitution(k, plan, face, facade), true)
  return { pieces, thresholds, finishes }
}

test('The Hauser café leaves only the north portion exposed. The Dyson road end is a closed sun screen', () => {
  const forum = get('w164365620')
  const [a, v] = forum.points
  const east = detail(forum, a, v, 3, 12.19, true)
  assert.equal(east.thresholds.length, 1)
  assert.ok(east.thresholds[0] > 0)
  assert.equal(detail(forum, a, v, 3, 12.19, false).thresholds.length, 0)
  const dyson = get('w419502415')
  const screen = detail(dyson, dyson.points[2], dyson.points[3], 3, 12.19, true)
  assert.ok(screen.finishes.has('glass') && screen.finishes.has('metal'))
  assert.equal(screen.thresholds.length, 0)
  const english = get('w26378099')
  const terrace = detail(english, english.points[8], english.points[9], 4, 16.04, true)
  assert.ok(terrace.finishes.has('glass') && !terrace.finishes.has('sash'))
  assert.equal(terrace.thresholds.length, 1)
})

test('Side elevations stay inside the surveyed edges and retain the regional geometry budget', () => {
  let pieces = 0,
    baseline = 0
  for (const b of region.buildings) {
    if (!['university', 'school'].includes(b.tags.building)) continue
    const floors = Number(b.tags['building:levels']) || 3
    const h = (b.tags.building === 'school' ? 3.05 : 3.85) * floors + 0.64
    if (!institutionPlan(b, h, floors)) continue
    for (const ring of [b.points, ...(b.holes ?? [])]) {
      for (const [i, a] of ring.entries()) {
        const v = ring[(i + 1) % ring.length]
        const w = length(a, v)
        if (w < 1.8) continue
        const side = detail(b, a, v, floors, h, false)
        assert.equal(side.thresholds.length, 0)
        pieces += side.pieces
        // Previously a cornice, plus one window and sill per storey at ~3.18 m intervals.
        baseline += 1 + 2 * floors * Math.max(1, Math.round(w / 3.18))
      }
    }
  }
  assert.ok(pieces > 0 && pieces <= baseline * 1.1)
})
