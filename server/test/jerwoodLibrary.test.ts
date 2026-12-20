import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Mesh, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { city } from '../../client/src/geo'
import { surveyHeight } from '../../client/src/geo/heights'
import jerwood from '../../client/src/three/blocks/w165737327'
import { Kit, disposeGroup } from '../../client/src/three/kit'
import { elevation } from './frontageSurvey'

test('Jerwood Library has two stepped glazed gables facing the Cam below the main ridge', (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const site = city.buildings.find((b) => b.id === jerwood.id)!
  const { at, face } = elevation(site.id, 2, 1)
  const k = new Kit('building')
  jerwood.extra(k, site)
  const group = k.finish()
  t.after(() => disposeGroup(group))

  // Sight the glass above the middle rail, avoiding the mullions. A blank
  // triangular head or a panel turned inward breaks the river elevation.
  const direction = new Vector3(-Math.sin(face.yaw), 0, -Math.cos(face.yaw))
  function projection(centre: number) {
    for (const offset of [-0.2, 0.2, -0.35, 0.35]) {
      const [x, z] = at(centre + offset - face.w / 2, 2)
      const ray = new Raycaster(new Vector3(x, 10, z), direction, 0, 2)
      const hit = ray.intersectObject(group)[0]
      if (
        hit?.object instanceof Mesh &&
        !Array.isArray(hit.object.material) &&
        hit.object.material.name === 'glass'
      ) {
        assert.ok(hit.face && hit.face.normal.dot(direction) < -0.99)
        return 2 - hit.distance
      }
    }
    assert.fail('No river-facing glazing near ' + centre)
  }
  const north = projection(3.56),
    south = projection(8.68)
  assert.ok(north > 0.35 && south > north + 0.35 && south < 1.4)

  let ridge = 0
  group.traverse((child) => {
    if (!(child instanceof Mesh) || Array.isArray(child.material) || child.material.name !== 'slate') return
    const positions = child.geometry.getAttribute('position')
    for (let i = 0; i < positions.count; i++) ridge = Math.max(ridge, positions.getY(i))
  })
  assert.ok(Math.abs(ridge - surveyHeight(site.id)!.ridge) < 0.05)
})
