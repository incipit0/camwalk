import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PerspectiveCamera, Scene, Texture, type WebGLRenderer } from 'three'
import { loaderTexture, releaseSharedTextures } from '../../client/src/three/materials'
import { beginTextureDetail, setPhotoActive, updateTextureDetail } from '../../client/src/three/textureDetail'

test('A preloaded photograph can outlive the renderer that uploaded it', (t) => {
  t.after(beginTextureDetail())
  const photo = loaderTexture(new Texture())
  const source = { width: 128, height: 128 }
  photo.image = source
  const release = t.mock.fn()
  photo.addEventListener('dispose', release)
  // A preview can upload before its mesh mounts. Retire it on loss,
  // then let the next renderer use exactly the same decoded photograph.
  photo.onUpdate!()
  releaseSharedTextures()
  assert.equal(release.mock.callCount(), 1)
  releaseSharedTextures()
  assert.equal(release.mock.callCount(), 1)
  photo.onUpdate!()
  photo.dispose()
  releaseSharedTextures()
  assert.equal(release.mock.callCount(), 2)
  photo.onUpdate!()
  releaseSharedTextures()
  assert.equal(release.mock.callCount(), 3)
  assert.equal(photo.image, source)
})

test('Detached timber textures survive a quick return and release the old context', (t) => {
  const scene = new Scene()
  const camera = new PerspectiveCamera()
  const gl = {} as WebGLRenderer
  let now = 0
  t.mock.method(performance, 'now', () => now)
  const end = beginTextureDetail()
  const timber = new Texture()
  const source = { width: 1024, height: 1024 }
  timber.image = source
  let drops = 0
  timber.addEventListener('dispose', () => drops++)
  setPhotoActive(timber, true)
  setPhotoActive(timber, false)
  now += 11999
  updateTextureDetail({ gl, scene, camera })
  assert.equal(drops, 0)
  setPhotoActive(timber, true)
  now += 12001
  updateTextureDetail({ gl, scene, camera })
  assert.equal(drops, 0)

  // Deleting a GL allocation leaves the loader's image available.
  setPhotoActive(timber, false)
  now += 12001
  updateTextureDetail({ gl, scene, camera })
  assert.equal(drops, 1)
  assert.equal(timber.image, source)
  setPhotoActive(timber, true)
  setPhotoActive(timber, false)
  releaseSharedTextures()
  assert.equal(drops, 2)
  now += 12001
  updateTextureDetail({ gl, scene, camera })
  assert.equal(drops, 2)
  assert.equal(timber.image, source)

  // World teardown may happen before or after the bridge unmount.
  setPhotoActive(timber, true)
  setPhotoActive(timber, false)
  end()
  assert.equal(drops, 3)
  setPhotoActive(timber, true)
  setPhotoActive(timber, false)
  assert.equal(drops, 4)
  assert.equal(timber.image, source)
})
