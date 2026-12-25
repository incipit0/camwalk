import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { terrainHeight } from '@camwalk/shared'
import { region } from '../../client/src/geo/region'
import views from '../../client/src/geo/regionalBlockViews.json'
import pfeiffer from '../../client/src/three/blocks/w160958904'
import sidgwick from '../../client/src/three/blocks/w121541418'
import { Kit } from '../../client/src/three/kit'
import { newnhamBoundary } from '../../client/src/three/regional/newnhamBoundary'
import { garrodPlan } from '../../client/src/three/blocks/w628604790'
import {
  archGrounds,
  garrodGrounds,
  libraryGrounds,
  lodgeGrounds,
  oldHallGrounds,
  sidgwickGrounds,
} from '../../client/src/three/regional/newnhamGrounds'
import { nearest, roadWidth, streetClear } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

type Leaf = Vector3[]
type Pane = { matrix: Matrix4; w: number; h: number }
type Piece = { at: Vector3; top: number; finish: string }

// Leaves, glass and solid pieces of one painter in map metres.
function record(paint: (k: Kit) => void, scope: 'building' | 'district' = 'district') {
  const k = new Kit(scope)
  const leaves: Leaf[] = [],
    panes: Pane[] = [],
    pieces: Piece[] = []
  let base = new Matrix4(),
    drawn = 0
  const place = (x: number, y: number, z: number) => new Vector3(x, y, z).applyMatrix4(base)
  k.at = (x, y, z, yaw, paint) => {
    const before = base
    base = before.clone().multiply(new Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    paint()
    base = before
  }
  // Every plant stands at the ground below it, which is not a level plan.
  k.ground = () => 0
  k.tri = (a, b, c, finish, coords = []) => {
    drawn++
    const points = [a, b, c].map((p) => place(...p))
    assert.ok([...points.flatMap((p) => p.toArray()), ...coords.flat()].every(Number.isFinite))
    if (finish.startsWith('xuLeaves:')) leaves.push(points)
  }
  k.box = (x, y, z, w, h, d, finish, rx = 0, ry = 0, rz = 0) => {
    drawn++
    assert.ok(Math.min(w, h, d) > 0, `${finish} box at ${x}, ${y}`)
    const turn = new Quaternion().setFromEuler(new Euler(rx, ry, rz))
    const matrix = base
      .clone()
      .multiply(new Matrix4().compose(new Vector3(x, y, z), turn, new Vector3(1, 1, 1)))
    if (/^(glass|leaded)/.test(finish) && d < 0.05 && w > 0.3) panes.push({ matrix, w, h })
    // Sample the length and the depth, so that a long wall counts all along.
    const along = Math.max(1, Math.ceil(w / 0.4)),
      across = Math.max(1, Math.ceil(d / 0.4))
    for (let i = 0; i <= along; i++)
      for (let j = 0; j <= across; j++)
        pieces.push({
          at: new Vector3((i / along - 0.5) * w, 0, (j / across - 0.5) * d).applyMatrix4(matrix),
          top: y + h / 2,
          finish,
        })
  }
  const round = (x: number, y: number, z: number, r: number, top: number, finish: string) => {
    drawn++
    for (let i = 0; i < 8; i++) {
      const t = (i * Math.PI) / 4
      pieces.push({ at: place(x + r * Math.cos(t), y, z + r * Math.sin(t)), top, finish })
    }
  }
  k.cyl = (x, y, z, a, b, h, finish) => round(x, y, z, Math.max(a, b), y + h / 2, finish)
  k.ball = (x, y, z, a, b, _c, finish) => round(x, y, z, a, y + b, finish)
  k.rod = (x, y, z, X, Y, Z, _r, finish) => {
    drawn++
    for (const p of [place(x, y, z), place(X, Y, Z)]) pieces.push({ at: p, top: Math.max(y, Y), finish })
  }
  k.sign = () => {}
  paint(k)
  return { leaves, panes, pieces, drawn }
}
const settings: Record<string, (k: Kit) => void> = {
  garrod: (k) => garrodGrounds(k, garrodPlan),
  arch: archGrounds,
  oldHall: oldHallGrounds,
  lodge: lodgeGrounds,
  library: libraryGrounds,
  sidgwick: sidgwickGrounds,
}
const near = region.roads.filter((f) => f.points.some(([x, z]) => x > -700 && x < -520 && z > 380 && z < 570))
// Distance beyond the edge of the closest mapped way.
function fromWay(x: number, z: number) {
  let best = { gap: Infinity, id: '' }
  for (const f of near)
    for (let i = 1; i < f.points.length; i++) {
      const gap = Math.sqrt(nearest(x, z, f.points[i - 1], f.points[i])) - roadWidth(f) / 2
      if (gap < best.gap) best = { gap, id: f.id }
    }
  return best
}

test('College walls, railings and hedges keep off every mapped way, pavement and building', () => {
  assert.equal(new Set(newnhamBoundary.map((s) => s.id)).size, newnhamBoundary.length)
  for (const { id, a, b, width } of newnhamBoundary) {
    const n = Math.ceil(width / 0.25)
    for (let i = 0; i <= n; i++) {
      const x = a[0] + ((b[0] - a[0]) * i) / n,
        z = a[1] + ((b[1] - a[1]) * i) / n
      const where = `${id} at ${x.toFixed(1)}, ${z.toFixed(1)}`
      assert.ok(streetClear(x, z, 0.01, true), where + ' runs into a building')
      assert.ok(walkHeight(x, z) - terrainHeight(x, z) < 0.02, where + ' stands on the pavement')
      const way = fromWay(x, z)
      assert.ok(way.gap > 0.05, `${where} blocks ${way.id}`)
    }
  }
})

test('Nothing tall in the grounds stands on a mapped way or in an arrival view', () => {
  const arrivals = views.filter((v) => v.pos[0] > -700 && v.pos[0] < -520 && v.pos[1] > 380 && v.pos[1] < 570)
  assert.ok(arrivals.length >= 9)
  for (const [name, paint] of Object.entries(settings)) {
    const { pieces } = record(paint)
    const tall = pieces.filter((p) => p.top > 0.3)
    assert.ok(tall.length, name)
    for (const { at, finish } of tall) {
      const where = `${name}: ${finish} at ${at.x.toFixed(1)}, ${at.z.toFixed(1)}`
      const way = fromWay(at.x, at.z)
      assert.ok(way.gap > 0, `${where} blocks ${way.id}`)
      for (const v of arrivals)
        assert.ok(Math.hypot(at.x - v.pos[0], at.z - v.pos[1]) > 0.8, `${where} is in the way of ${v.name}`)
    }
  }
})

test('Climbers grow on the college walls and leave the glass clear', () => {
  for (const model of [pfeiffer, sidgwick]) {
    const site = region.buildings.find((b) => b.id === model.id)!
    const { leaves, panes } = record((k) => void model.mass!(k, site))
    assert.ok(leaves.length > 2000 && panes.length > 30, model.id)
    // Only growth on the wall counts. A bush may stand in front of a sill.
    const high = leaves.filter((points) => Math.min(...points.map((p) => p.y)) > 1.6)
    const middles = high.map((points) => points.reduce((a, p) => a.add(p), new Vector3()).divideScalar(3))
    for (const { matrix, w, h } of panes) {
      const undo = matrix.clone().invert(),
        centre = new Vector3().setFromMatrixPosition(matrix)
      high.forEach((points, i) => {
        if (middles[i].distanceTo(centre) > w + h) return
        for (const p of [...points, middles[i]]) {
          const q = p.clone().applyMatrix4(undo)
          assert.ok(
            Math.abs(q.x) > w / 2 - 0.02 || Math.abs(q.y) > h / 2 - 0.02 || Math.abs(q.z) > 0.7,
            `${model.id}: leaf over the window at ${centre.toArray().map((n) => n.toFixed(1))}`
          )
        }
      })
    }
  }
})

test('The setting belongs to the walk and not to a building on its own', () => {
  for (const [name, paint] of Object.entries(settings)) {
    assert.equal(record(paint, 'building').drawn, 0, name)
    assert.ok(record(paint).drawn > 10, name)
  }
  for (const model of [pfeiffer, sidgwick]) {
    const site = region.buildings.find((b) => b.id === model.id)!
    assert.equal(record((k) => void model.mass!(k, site), 'building').leaves.length, 0, model.id)
  }
})
