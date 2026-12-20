import * as T from 'three'
import { prepareShader } from '../renderStreet'
import { progressiveTextures } from '../textureDetail'
import { nightGlow } from '../materials'
import { StreetFrustum } from '../streetFrustum'
import type { HireHull } from './HirePunt'
import { reportPolePlant } from './poleCue'
import { polePath, poleViewReach } from './poleStroke'
import { till } from './puntDeck'

const waterY = -0.011
const lifetime = 1.45
type Boat = HireHull & { guide?: { heel: T.Vector3; tip: T.Vector3 } }

// One small quad per disturbance. Feather a broken double crest around a
// darker trough, with a minimum width of one screen pixel at grazing angles.
function ringMaterial() {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { nightGlow },
    vertexShader: `
      attribute vec4 ring;
      varying vec2 p;
      varying vec2 wave;
      void main() {
        wave = ring.zw;
        p = position.xz * (wave.x + .085);
        gl_Position = projectionMatrix * viewMatrix * vec4(ring.x + p.x, -.004, ring.y + p.y, 1.);
      }`,
    fragmentShader: `
      varying vec2 p;
      varying vec2 wave;
      uniform float nightGlow;
      void main() {
        float r = length(p);
        float uneven = sin(p.x * 23. + p.y * 8.) * cos(p.y * 17. - p.x * 11.);
        float d = r - wave.x + .012 * uneven;
        float w = .012 + .012 * wave.x;
        float aa = max(w, fwidth(r));
        float lip = 1. - smoothstep(0., 1.8 * aa, abs(d));
        float back = 1. - smoothstep(0., 2.3 * aa, abs(d + .095));
        float dip = 1. - smoothstep(0., 2.5 * aa, abs(d + .04));
        float crest = lip + .42 * back * smoothstep(.1, .22, wave.x);
        float alpha = wave.y * (.17 + .72 * smoothstep(-.25, .59, uneven)) * (1. - .86 * nightGlow);
        gl_FragColor = vec4(mix(vec3(.012,.06,.05), vec3(.48,.61,.57), crest),
                            alpha * (.66 * crest + .55 * dip) * w / aa);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
}

export function poleWater(boats: number, scene?: T.Scene) {
  // The small collar follows the pole. The expanding wave stays where
  // the pole broke the surface, even as the punt turns or changes hands.
  const states = Array.from({ length: boats }, () => ({
    wet: false,
    last: -Infinity,
    driver: undefined as string | undefined,
    x: 0,
    z: 0,
    born: -Infinity,
    strength: 0,
  }))
  const geometry = new T.InstancedBufferGeometry()
  const rings = new T.InstancedBufferAttribute(new Float32Array(boats * 2 * 4), 4).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position', new T.Float32BufferAttribute([-1, 0, -1, -1, 0, 1, 1, 0, 1, 1, 0, -1], 3))
  geometry.setIndex([0, 1, 2, 2, 3, 0])
  geometry.setAttribute('ring', rings)
  geometry.instanceCount = 0
  const mesh = new T.Mesh(geometry, ringMaterial())
  mesh.frustumCulled = mesh.visible = false
  let cancel: (() => void) | undefined
  const path = polePath()
  const hit = new T.Vector3(),
    view = new StreetFrustum(),
    sphere = new T.Sphere()
  let hasView = false,
    previous = -Infinity

  function draw(camera: T.Camera, xr: boolean, x: number, z: number, r: number, strength: number) {
    sphere.center.set(x, waterY, z)
    const d2 = camera.position.distanceToSquared(sphere.center)
    if (strength < 0.01 || d2 >= 30 ** 2) return
    if (!xr) {
      if (!hasView) view.update(camera)
      hasView = true
      sphere.radius = r + 0.085
      if (!view.intersectsSphere(sphere)) return
    }
    rings.setXYZW(
      geometry.instanceCount++,
      x,
      z,
      r,
      strength * (1 - T.MathUtils.smoothstep(d2, 14 ** 2, 30 ** 2))
    )
  }

  // The guide's shaft is already posed with the pitch and roll of the
  // boat. For players, use the path shared with the articulated hands.
  function contact(b: Boat, eye: T.Vector3) {
    if (b.guide) {
      const { heel, tip } = b.guide
      if (heel.y > waterY || tip.y < waterY) return false
      hit.lerpVectors(heel, tip, (waterY - heel.y) / (tip.y - heel.y))
      return true
    }
    const p = b.pole!
    path.sample(p.phase, p.stroke, p.drive, p.steer, p.low)
    if (!path.contact(hit, till.height - waterY)) return false
    const s = Math.sin(b.yaw),
      c = Math.cos(b.yaw)
    const tx = b.x + c * till.x + s * till.z
    const tz = b.z - s * till.x + c * till.z
    // Match the avatar's eye-distance cutoff, including a shoulder
    // camera pushed up against the hull by a wall.
    const first =
      b.localDriver &&
      (eye.x - tx) ** 2 + (eye.z - tz) ** 2 + (eye.y - till.height - 1.62 + 0.54 * p.low) ** 2 < 0.64 ** 2
    if (first) hit.z -= poleViewReach(p.low)
    hit.set(tx + c * hit.x + s * hit.z, waterY, tz - s * hit.x + c * hit.z)
    return true
  }

  function update(camera: T.Camera, time: number, hulls: readonly (Boat | undefined)[], xr = false) {
    geometry.instanceCount = 0
    hasView = false
    const rewind = time < previous
    previous = time
    const eye = camera.position
    for (let id = 0; id < states.length; id++) {
      const b = hulls[id],
        p = b?.pole,
        state = states[id]
      if (rewind || !b) state.last = state.born = -Infinity
      const near = b && (b.x - eye.x) ** 2 + (b.z - eye.z) ** 2 < 36 ** 2
      // Link while approaching a boat, before the first reverse stroke
      // would otherwise have to wait for the ripple program.
      if (near && !cancel && scene && progressiveTextures) cancel = prepareShader(scene, mesh)
      if (near && (b.guide || p?.control)) {
        const wet = contact(b, eye)
        if (wet) {
          const { x, z } = hit
          const motion = Math.min(1, Math.abs(p?.speed ?? b.speed ?? 0) / 2.25)
          const driving = p ? !!p.drive : motion > 0
          // Ignore first observations, ownership changes and suspended tabs.
          // A dry-to-wet transition happens before the stroke clock wraps.
          if (
            !state.wet &&
            (!b.guide || driving) &&
            b.driver === state.driver &&
            time > state.last &&
            time - state.last < 0.5
          ) {
            state.x = x
            state.z = z
            state.strength = (driving ? 0.68 + 0.32 * motion : 0.34) * (1 - 0.5 * (p?.low ?? 0))
            // Dipping twice as the pole tucks under a bridge is one sound.
            if (time - state.born > 0.4) reportPolePlant(time, x, z, state.strength)
            state.born = time
          }
          // Remote steering eases toward zero. Match the cutoff in selfHire.
          if (driving || motion || Math.abs(p?.steer ?? 0) >= 0.001)
            draw(camera, xr, x, z, 0.057 + 0.018 * motion, 0.39 + 0.32 * motion)
        }
        state.driver = b.driver
        state.wet = wet
        state.last = time
      } else state.last = -Infinity
      const t = (time - state.born) / lifetime
      if (t < 1)
        draw(camera, xr, state.x, state.z, 0.058 + t * (1.04 - 0.37 * t), state.strength * (1 - t) ** 1.5)
    }
    mesh.visible = geometry.instanceCount > 0
    if (mesh.visible) rings.needsUpdate = true
  }

  function dispose() {
    cancel?.()
    geometry.dispose()
    mesh.material.dispose()
  }
  return { mesh, update, dispose }
}
