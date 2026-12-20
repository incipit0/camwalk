import { useContext, useMemo, useRef, type MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import type { InstancedBufferGeometry, Mesh, Vector3Like } from 'three'
import { StreetConditions } from './life/conditions'

export type RizzEffect = { at: Vector3Like; players: string[]; caster: string }

const capacity = 24
const stars = 96
const quad = new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0])
const faces = new Uint16Array([0, 1, 2, 0, 2, 3])

const vertexShader = /* glsl */ `
  attribute vec4 originAge;
  attribute float facing;
  uniform bool reduced;
  varying vec2 p;
  varying vec3 tint;
  varying float opacity;
  varying float lobes;

  void main() {
    float i = float(gl_InstanceID % ${stars});
    bool halo = originAge.w >= 1.;
    float age = fract(originAge.w);
    if (i >= (reduced ? 24. : halo ? 48. : ${stars}.)) {
      gl_Position = vec4(2., 2., 2., 1.);
      return;
    }
    // Scatter fine pinpoints between the larger, brighter stars.
    float seed = fract(.7548777 * i + .17);
    float offset = fract(.5698403 * i + .56);
    float depth = fract(.317 * i + .32);
    bool majorStar = i < (reduced ? 6. : halo ? 8. : 18.);
    bool glint = i >= (halo ? 22. : 54.);
    float delay = halo ? .035 * seed : .13 * depth;
    float t = reduced ? .52 : clamp((age - delay) / (1. - delay), 0., 1.);
    vec3 pos = originAge.xyz;
    if (halo) {
      float angle = 2.4 * i + 5.6 * t;
      float radius = .45 + .25 * seed + .06 * sin(2. * angle);
      pos.xz += radius * vec2(cos(angle), sin(angle));
      pos.y += .24 * sin(angle + 3. * offset) + .36 * (depth - .5) + .08;
    } else {
      // A thin curtain perpendicular to the cast. Each star rises from
      // its own spot along the line, with only a little sideways drift.
      float rise = 1. - pow(max(0., 1. - 1.6 * t), 3.);
      vec2 across = vec2(cos(facing), -sin(facing));
      pos.xz += across * (1.98 * (seed - .5) + .045 * sin(7. * t + i));
      pos.xz += vec2(-across.y, across.x) * .48 * (depth - .5);
      pos.y += .08 + (.2 + 3.08 * offset) * rise + .55 * t;
    }
    vec4 eye = modelViewMatrix * vec4(pos, 1.);
    float light = .78 + .22 * sin((14. + 9. * depth) * t + 6.28 * seed);
    float size = (majorStar ? .156 : glint ? .054 : .094) * (.82 + .43 * depth) * light;
    if (halo) size *= .75;
    float spin = .8 * (seed - .5) + .31 * sin(7. * t + i);
    p = position.xy;
    lobes = majorStar && mod(i, 2.) == 0. ? 5. : 4.;
    tint = mod(i, 3.) < 1. ? vec3(1., .56, .075)
         : mod(i, 3.) < 2. ? vec3(.53, .24, 1.) : vec3(1., .21, .52);
    opacity = smoothstep(0., reduced ? .16 : .08, age) * (1. - smoothstep(.57, 1., age));
    opacity *= reduced ? .66 : light * smoothstep(0., .07, t);
    opacity *= smoothstep(.5, 1.6, -eye.z) * (1. - smoothstep(23., 38., -eye.z));
    if (halo) {
      // Keep the face clear as stars cross in front of the walker.
      vec4 centre = modelViewMatrix * vec4(originAge.xyz, 1.);
      opacity *= .16 + .84 * smoothstep(.05, .4, abs(eye.x - centre.x));
    }
    eye.xy += mat2(cos(spin), sin(spin), -sin(spin), cos(spin)) * p * size;
    gl_Position = projectionMatrix * eye;
  }
`

const fragmentShader = /* glsl */ `
  varying vec2 p;
  varying vec3 tint;
  varying float opacity;
  varying float lobes;

  void main() {
    vec2 q = abs(p);
    float d = q.x + q.y + 6. * q.x * q.y;
    if (lobes > 4.5) {
      // Fold each fifth of the star into a pair of straight edges.
      float a = abs(mod(atan(p.x, p.y + 1e-6) + .628319, 1.256637) - .628319);
      d = length(p) * (cos(a) + 2.05 * sin(a));
    }
    float aa = min(.27, .62 * fwidth(d));
    float face = 1. - smoothstep(.64 - aa, .72 + aa, d);
    float glow = .51 * exp(-4. * dot(p, p));
    vec3 colour = mix(tint, vec3(1., .99, .88), .95 * (1. - smoothstep(.15, .74, d)));
    gl_FragColor = vec4(colour, opacity * min(1., glow + face));
    #include <colorspace_fragment>
  }
`

export function RizzStars({ effects, reduced }: { effects: MutableRefObject<RizzEffect[]>; reduced: boolean }) {
  const { walkers } = useContext(StreetConditions)
  const mesh = useRef<Mesh<InstancedBufferGeometry>>(null)
  const origins = useMemo(() => new Float32Array(capacity * 4), [])
  const headings = useMemo(() => new Float32Array(capacity), [])
  const uniforms = useMemo(() => ({ reduced: { value: reduced } }), [reduced])
  // Ground blooms stay in place. Keying halos by walker refreshes repeated
  // hits and lets them follow the same interpolated poses as the avatars.
  const active = useRef(new Map<string | Vector3Like, { start: number; facing: number }>())
  useFrame(({ clock }) => {
    const groups = active.current
    if (!groups.size && !effects.current.length) return
    const now = clock.elapsedTime
    for (const { at, players, caster } of effects.current) {
      const pose = walkers?.get(caster)?.current
      const cast = { start: now, facing: pose?.bodyYaw ?? pose?.yaw ?? 0 }
      groups.set(at, cast)
      for (const id of players) groups.set(id, cast)
    }
    effects.current.length = 0
    const { geometry } = mesh.current!
    const data = geometry.attributes.originAge
    let count = 0
    for (const [key, { start, facing }] of groups) {
      const halo = typeof key === 'string'
      const age = (now - start) / (halo ? 2.2 : 1.2)
      if (age >= 1 || groups.size > capacity) {
        groups.delete(key)
        continue
      }
      const player = halo ? walkers?.get(key)?.current : undefined
      const point = halo ? player : key
      if (!point) continue
      const y = point.y + (player ? (player.seated ? 1.3 : 1.62) : 0)
      geometry.attributes.facing.setX(count, facing)
      data.setXYZW(count++, point.x, y, point.z, halo ? 1 + age : age)
    }
    mesh.current!.visible = count > 0
    geometry.instanceCount = count * stars
    geometry.attributes.facing.needsUpdate = true
    data.needsUpdate = true
  })

  return (
    <mesh ref={mesh} frustumCulled={false} visible={false} raycast={() => {}}>
      <instancedBufferGeometry>
        <bufferAttribute attach="attributes-position" args={[quad, 3]} />
        <bufferAttribute attach="index" args={[faces, 1]} />
        <instancedBufferAttribute attach="attributes-originAge" args={[origins, 4, false, stars]} />
        <instancedBufferAttribute attach="attributes-facing" args={[headings, 1, false, stars]} />
      </instancedBufferGeometry>
      <shaderMaterial
        transparent
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </mesh>
  )
}
