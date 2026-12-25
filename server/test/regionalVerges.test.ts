import assert from 'node:assert/strict'
import { test } from 'node:test'
import { terrainHeight } from '@camwalk/shared'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import thornton from '../../client/src/three/regional/places/thorntonVerges'
import margaret from '../../client/src/three/regional/places/margaretRoad'
import { roadSection, streets } from '../../client/src/three/regional/roadSection'
import { nearest } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

type Face = [number, number, number][]
/** Height of the highest face over a point, or undefined off them. */
function top(faces: Face[], x: number, z: number) {
  let y: number | undefined
  for (const [a, b, c] of faces) {
    const area = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0])
    if (Math.abs(area) < 1e-9) continue
    const u = ((x - a[0]) * (c[2] - a[2]) - (z - a[2]) * (c[0] - a[0])) / area,
      v = ((b[0] - a[0]) * (z - a[2]) - (b[2] - a[2]) * (x - a[0])) / area
    if (u < 0 || v < 0 || u + v > 1) continue
    y = Math.max(y ?? -1, a[1] + u * (b[1] - a[1]) + v * (c[1] - a[1]))
  }
  return y
}

// Both footways lie behind a verge, so the kerb, the drawn paving and the
// height underfoot come from different tables that have to agree.
test('Verge streets meet their kerbs, and feet rest on their footways', () => {
  for (const [id, { ribbon }, kerb] of [
    ['w4076056', thornton, 3.25],
    ['w4076061', margaret, 2.7],
  ] as const) {
    const f = region.roads.find((r) => r.id === id)!
    const others = region.roads.filter((r) => r !== f && streets.has(r.tags.highway))
    // The mouth of a side road has no kerb, and its own footways.
    const mouth = (x: number, z: number) =>
      others.some(({ points }) => points.some((b, i) => i && nearest(x, z, points[i - 1], b) < 81))
    let raised = 0
    for (let i = 0; i < f.points.length - 1; i++) {
      const section = roadSection(f, i),
        faces: Face[] = [],
        k = new Kit()
      if (section.d < 10) continue
      assert.equal(section.half, kerb, id)
      k.tri = (a, b, c) => void faces.push([a, b, c])
      k.groundWall = () => {}
      ribbon!(k, f, i, section)
      const drawn = (s: number, r: number) => {
        const [x, , z] = section.point(s / section.d, r, 0)
        return { x, z, y: top(faces, x, z) ?? NaN }
      }
      for (let s = 6; s < section.d - 6; s += 1.7)
        for (const side of [-1, 1]) {
          const at = `${id} ${i} ${s.toFixed(1)} ${side}`
          assert.ok(Math.abs(drawn(s, side * (kerb - 0.05)).y + 0.009) < 1e-6, 'carriageway ' + at)
          // This line stays on the footway where it narrows beside a house.
          const { x, z, y } = drawn(s, side * 4.7)
          if (mouth(x, z)) continue
          assert.ok(drawn(s, side * (kerb + 0.05)).y > -0.002, 'kerb ' + at)
          const step = walkHeight(x, z) - terrainHeight(x, z) - y
          assert.ok(Math.abs(step) < 0.02, `step of ${step.toFixed(3)} at ${at}`)
          if (y > 0.04) raised++
        }
    }
    assert.ok(raised > 150, `${id} rises at ${raised} points`)
  }
})
