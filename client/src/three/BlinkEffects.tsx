import { useMemo, useRef, type MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { DoubleSide, type InstancedBufferGeometry, type Mesh, type Vector3Like } from 'three'
import { durations } from '../audio/synthesis'

export type BlinkEffect = { at: Vector3Like; from: Vector3Like }

const capacity = 16
const sections = 28
const pieces = 3 * sections + 12
const quad = new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0])
const faces = new Uint16Array([0, 1, 2, 0, 2, 3])
type Swirl = { point: Vector3Like; phase: number; start: number }

// Three tapered ribbons wind around the walker, followed by flecks of
// spray. Adjacent quads share their endpoints on the same 3D spiral.
const vertexShader = /* glsl */ `
  attribute vec4 originAge;
  attribute float phase;
  uniform bool reduced;
  varying vec2 p;
  varying vec3 tint;
  varying float opacity;
  varying float shape;

  vec4 whirlwind(float i, float t) {
    bool leaving = phase < 0.;
    float turn = 1. - pow(1. - t, 1.75);
    // The gust peaks 105 ms into the sound, then coasts upwards.
    float open = smoothstep(0., .155, t);
    float flare = leaving ? 1. - .83 * turn : .46 + .54 * open + .22 * t;
    opacity = smoothstep(-.03, .135, t) * (1. - smoothstep(.24, leaving ? .68 : 1., t));
    tint = vec3(.045, .76, .74);
    float a, h, radius;
    float trail = floor(i / ${sections}.);
    if (trail < 3.) {
      shape = 3.;
      float u = (mod(i, ${sections}.) + .5 + .5 * p.x) / ${sections}.;
      float v = (trail + u) / 3.;
      float taper = sin(3.14159 * u);
      float width = (.102 + .14 * v) * taper * (.68 + .54 * u);
      float across = p.y * width;
      p.x = u;
      a = 6.283185 * (2.36 * v + 1.24 * turn + .05 * sin(7. * v + 4. * t));
      h = 1.43 * v * (.58 + .42 * open) + .045 * sin(a + 5. * t) + across;
      radius = .29 + .67 * v + .07 * sin(1.76 * a - 9. * t) + across * .52;
      opacity *= smoothstep(0., .26, taper);
    } else {
      shape = 2.;
      float seed = fract(i * .618);
      a = 2.4 * i + (6. + 4. * seed) * turn;
      h = .09 + .93 * seed + .62 * turn;
      radius = .41 + .39 * h + .12 * seed;
      tint = vec3(.62, 1., .92);
    }
    vec3 pos = originAge.xyz;
    pos.xz += vec2(cos(a), sin(a)) * radius * flare;
    pos.y += .09 + h + .36 * t * t;
    vec4 eye = modelViewMatrix * vec4(pos, 1.);
    if (trail >= 3.) eye.xy += p * (.038 + .055 * fract(i * .39)) * (1. - .58 * t);
    return eye;
  }

  void main() {
    float i = float(gl_InstanceID % ${pieces});
    float t = originAge.w;
    p = position.xy;
    vec3 pos = originAge.xyz;
    vec4 eye;
    if (!reduced) {
      eye = whirlwind(i, t);
    } else {
      // A stationary glimmer in Comfort Mode and reduced motion.
      opacity = .56 * smoothstep(-.06, .11, t) * (1. - smoothstep(.35, 1., t));
      if (i == 0.) {
        shape = 0.;
        tint = vec3(.015, .83, .84);
        pos.xz += vec2(p.x, -p.y) * .9;
        pos.y += .07;
        eye = modelViewMatrix * vec4(pos, 1.);
      } else if (i > 8. && i < 25. && mod(i, 2.) == 1.) {
        shape = 2.;
        tint = vec3(.59, 1., .93);
        float seed = fract(i * .618), spin = i * 2.4 + phase;
        float r = .54 + .2 * seed;
        pos += vec3(cos(spin) * r, .22 + seed, sin(spin) * r);
        eye = modelViewMatrix * vec4(pos, 1.);
        eye.xy += p * vec2(.85, 1.15) * (.07 + .105 * seed) * .725;
      } else {
        gl_Position = vec4(2., 2., 2., 1.);
        return;
      }
    }
    opacity *= smoothstep(.5, 1.65, -eye.z) * (1. - smoothstep(24., 40., -eye.z));
    gl_Position = projectionMatrix * eye;
  }
`

const fragmentShader = /* glsl */ `
  varying vec2 p;
  varying vec3 tint;
  varying float opacity;
  varying float shape;
  void main() {
    float core, glow;
    if (shape > 2.5) {
      // A bright, narrow leading edge with a softer second wisp below it.
      float edge = p.y - .16 * sin(5. * p.x);
      float aa = min(.22, .5 * fwidth(edge));
      core = 1. - smoothstep(.04, .25 + aa, abs(edge));
      core += .56 * (1. - smoothstep(.015, .09 + aa, abs(edge + .51 - .22 * p.x)));
      glow = .37 * exp(-4. * edge * edge);
    } else if (shape < .5) {
      float r = length(p);
      float d = abs(r - .74);
      core = 1. - smoothstep(.008, .045 + fwidth(r), d);
      glow = .55 * exp(-12. * d) + .28 * (1. - smoothstep(.32, .82, r));
    } else {
      vec2 a = abs(p);
      float d = sqrt(a.x) + sqrt(a.y);
      core = 1. - smoothstep(.06, .87 + .5 * fwidth(d), d);
      glow = .74 * exp(-4.4 * dot(p, p));
    }
    vec3 colour = mix(tint, vec3(1.), .76 * core * core);
    gl_FragColor = vec4(colour, opacity * min(1., core + glow));
    #include <colorspace_fragment>
  }
`

export function BlinkEffects({
  effects,
  reduced,
}: {
  effects: MutableRefObject<BlinkEffect[]>
  reduced: boolean
}) {
  const mesh = useRef<Mesh<InstancedBufferGeometry>>(null)
  const active = useRef<Swirl[]>([])
  const origins = useMemo(() => new Float32Array(capacity * 4), [])
  const phasesBuffer = useMemo(() => new Float32Array(capacity), [])
  const uniforms = useMemo(() => ({ reduced: { value: reduced } }), [reduced])

  // Share one set of attributes per swirl. Even overlapping casts from
  // nearby players cost one draw, and an empty queue costs none.
  useFrame(({ clock }) => {
    const swirls = active.current
    if (!swirls.length && !effects.current.length) return
    const start = clock.elapsedTime
    for (const { at, from } of effects.current) {
      swirls.push({ point: from, phase: -1, start })
      swirls.push({ point: at, phase: 0, start })
    }
    effects.current.length = 0
    const { geometry } = mesh.current!
    let count = 0
    for (let i = Math.max(0, swirls.length - capacity); i < swirls.length; i++) {
      const swirl = swirls[i]
      const age = (start - swirl.start) / durations.blink
      if (age >= 1) continue
      swirls[count] = swirl
      const { x, y, z } = swirl.point
      geometry.attributes.originAge.setXYZW(count, x, y, z, age)
      geometry.attributes.phase.setX(count++, swirl.phase)
    }
    swirls.length = count
    mesh.current!.visible = count > 0
    geometry.instanceCount = count * pieces
    geometry.attributes.originAge.needsUpdate = true
    geometry.attributes.phase.needsUpdate = true
  })

  return (
    <mesh ref={mesh} frustumCulled={false} visible={false} raycast={() => {}}>
      <instancedBufferGeometry>
        <bufferAttribute attach="attributes-position" args={[quad, 3]} />
        <bufferAttribute attach="index" args={[faces, 1]} />
        <instancedBufferAttribute attach="attributes-originAge" args={[origins, 4, false, pieces]} />
        <instancedBufferAttribute attach="attributes-phase" args={[phasesBuffer, 1, false, pieces]} />
      </instancedBufferGeometry>
      <shaderMaterial
        side={DoubleSide}
        forceSinglePass
        transparent
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </mesh>
  )
}
