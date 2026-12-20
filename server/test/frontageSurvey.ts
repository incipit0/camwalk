import assert from 'node:assert/strict'
import { Matrix4, Vector3 } from 'three'
import { city } from '../../client/src/geo'
import type { BuildingDetail } from '../../client/src/three/blocks/types'
import { foundationLevel } from '../../client/src/three/foundations'
import { Kit } from '../../client/src/three/kit'
import { length, yawOf } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

export function elevation(id: string, i: number, j: number, h = 12) {
  const site = city.buildings.find((b) => b.id === id)!
  const a = site.points[i],
    b = site.points[j]
  const x = (a[0] + b[0]) / 2,
    z = (a[1] + b[1]) / 2
  const w = length(a, b),
    yaw = yawOf(a, b)
  const at = (u: number, depth: number): [number, number] => [
    x + u * Math.cos(yaw) + depth * Math.sin(yaw),
    z - u * Math.sin(yaw) + depth * Math.cos(yaw),
  ]
  return { face: { a, b, x, z, w, yaw, h }, level: foundationLevel(site), at }
}

// Use the same nested placements as the painter. Inspect each lip against
// the finished pavement, or the independent floor of a building export.
export function survey(level: number, scope: Kit['scope'] = 'district') {
  const k = new Kit(scope)
  k.sign = () => {}
  const place = k.at.bind(k)
  let frame = new Matrix4()
  k.at = (x, y, z, yaw, paint) => {
    const previous = frame
    frame = previous.clone().multiply(new Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    try {
      place(x, y, z, yaw, paint)
    } finally {
      frame = previous
    }
  }
  function above(x: number, y: number, z: number) {
    const p = new Vector3(x, y, z).applyMatrix4(frame)
    return scope === 'district' ? level + p.y - walkHeight(p.x, p.z) : p.y
  }
  return { k, above, height: (y: number) => y + frame.elements[13] }
}

export function facade(
  detail: Required<Pick<BuildingDetail, 'id' | 'facade'>>,
  i: number,
  j: number,
  scope?: Kit['scope'],
  h = 12
) {
  const { face, level } = elevation(detail.id, i, j, h)
  const probe = survey(level, scope)
  const paint = () => probe.k.at(face.x, 0, face.z, face.yaw, () => assert.ok(detail.facade(probe.k, face)))
  return { ...probe, paint }
}
