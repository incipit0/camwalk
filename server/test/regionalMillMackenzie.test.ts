import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Box3, Matrix4, Vector3 } from 'three'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import { length, yawOf } from '../../client/src/three/streetPlan'
import type { BuildingDetail } from '../../client/src/three/blocks/types'
import guest from '../../client/src/three/blocks/w134912764'
import dorset from '../../client/src/three/blocks/w134912763'
import mackenzie from '../../client/src/three/blocks/w134912760'
import maples from '../../client/src/three/blocks/w134912762'
import offices from '../../client/src/three/blocks/w134912771'

// Inspect the facade in its own coordinates. A rail can obstruct an
// approach even where its individual support posts clear the door.
function inspect(model: BuildingDetail, side = -1) {
  const f = region.buildings.find((b) => b.id === model.id)!
  const { points } = model.shell?.(f) ?? f
  const a = points.at(side)!,
    b = points.at(side + 1)!,
    w = length(a, b)
  const k = new Kit()
  const signs: { text: string; x: number }[] = []
  const solids: Box3[] = []
  const panes: number[] = []
  const doors: number[] = []
  let frame = new Matrix4()
  k.at = (x, y, z, yaw, paint) => {
    const parent = frame
    frame = parent.clone().multiply(new Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    paint()
    frame = parent
  }
  k.sign = (x, y, z, _w, _h, text) => {
    signs.push({ text, x: new Vector3(x, y, z).applyMatrix4(frame).x })
  }
  function solid(x: number, y: number, z: number, width: number, h: number, d: number) {
    const bounds = new Box3()
      .setFromCenterAndSize(new Vector3(x, y, z), new Vector3(width, h, d))
      .applyMatrix4(frame)
    if (bounds.min.y < 2.08 && bounds.max.y > 0.17) solids.push(bounds)
  }
  k.box = (x, y, z, w, h, d, finish) => {
    solid(x, y, z, w, h, d)
    if (finish.startsWith('plateGlass:')) panes.push(new Vector3(x, y, z).applyMatrix4(frame).x)
    if (finish.startsWith('glass:') && y < 1.4 && w > 1) doors.push(x)
  }
  k.rod = (x, y, z, u, v, t, r) =>
    solid(
      (x + u) / 2,
      (y + v) / 2,
      (z + t) / 2,
      Math.abs(x - u) + 2 * r,
      Math.abs(y - v) + 2 * r,
      Math.abs(z - t) + 2 * r
    )
  k.cyl = (x, y, z, top, bottom, h) => solid(x, y, z, 2 * Math.max(top, bottom), h, 2 * Math.max(top, bottom))
  k.ball = (x, y, z, u, v, t) => solid(x, y, z, 2 * u, 2 * v, 2 * t)
  assert.equal(
    model.facade!(k, {
      a,
      b,
      w,
      h: model.eaves!,
      x: (a[0] + b[0]) / 2,
      z: (a[1] + b[1]) / 2,
      yaw: yawOf(a, b),
    }),
    true
  )
  function approach(x: number) {
    const path = new Box3(new Vector3(x - 0.55, 0.17, 0.36), new Vector3(x + 0.55, 2.08, 1.6))
    assert.ok(!solids.some((part) => path.intersectsBox(part)), model.name + ' entrance obstructed')
  }
  return {
    signs,
    panes,
    doors,
    approach,
    depth: Math.max(...solids.map((p) => p.max.z)),
    setback: length(a, f.points.at(side)!),
  }
}

test('The seven north-side bay houses have open approaches and retain the narrow Mackenzie pavement', () => {
  for (const [model, numbers] of [
    [guest, ['27', '29']],
    [dorset, ['31', '33']],
    [mackenzie, ['35', '37', '39']],
  ] as const) {
    const { signs, approach, depth, setback } = inspect(model)
    assert.deepEqual(
      signs.sort((a, b) => a.x - b.x).map((s) => s.text),
      numbers
    )
    for (const { x } of signs) approach(x)
    assert.ok(depth - setback <= (model === mackenzie ? 0 : 0.97))
  }
  assert.equal(inspect(mackenzie, 0).signs[0].text, 'MACKENZIE ROAD')
})

test('The Maples keeps the fourth of six glazed openings clear and the cemetery gables free of shop displays', () => {
  const { panes, doors, approach, signs } = inspect(maples)
  assert.equal(panes.length, 6)
  assert.ok(panes[2] < 0 && panes[3] > 0)
  assert.deepEqual(doors, [panes[3]])
  approach(panes[3])
  assert.equal(signs.filter((s) => s.text === 'woodgreen' && Math.abs(s.x) > 1).length, 2)
  for (const side of [inspect(maples, 0), inspect(offices, 2)]) {
    assert.deepEqual(side.panes, [])
    assert.deepEqual(side.signs, [])
  }
})

test('No. 45 has two display panes east of its door and the office fence leaves all entrances open', () => {
  const { doors, panes, signs, approach, depth } = inspect(offices)
  assert.equal(panes.length, 2)
  assert.equal(doors.length, 3)
  assert.ok(doors[0] < panes[0] && panes[1] < doors[1])
  assert.ok(signs.find((s) => s.text === 'Pocock + Shaw')!.x < signs.find((s) => s.text === 'Home Instead')!.x)
  assert.ok(depth < 1.6)
  for (const x of doors) approach(x)
})
