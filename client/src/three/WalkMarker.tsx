import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils, Matrix4, Vector3, type Mesh, type Vector3Like } from 'three'

export type WalkPoint = Vector3Like & { normal: Vector3Like }

const vertexShader = /* glsl */ `
  varying vec2 offset;
  void main() {
    offset = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`

// Project onto the nearest of three spokes, then draw a tapered arrowhead
// with a bright tip and a soft green edge. All three share one draw call.
const fragmentShader = /* glsl */ `
  varying vec2 offset;
  uniform float spread;
  uniform float opacity;
  void main() {
    vec2 p = vec2(abs(offset.x), offset.y);
    vec2 axis = dot(p, vec2(.8660254, -.5)) > p.y ? vec2(.8660254, -.5) : vec2(0., 1.);
    float along = dot(p, axis) - spread;
    float across = abs(dot(p, vec2(axis.y, -axis.x)));
    float edge = max(across - .64 * along, along - .39 * across - .235);
    float aa = max(.001, .55 * fwidth(edge));
    float face = 1. - smoothstep(-aa, aa, edge);
    float rim = 1. - smoothstep(.018 - aa, .018 + aa, edge);
    vec3 green = mix(vec3(.64, 1., .07), vec3(.02, .81, .035), smoothstep(.05, .32, along));
    vec3 rgb = mix(vec3(.015, .13, .012), green, face);
    float glow = .44 * exp(-17. * max(edge, 0.));
    gl_FragColor = vec4(mix(vec3(.15, 1., .04), rgb, rim), opacity * max(glow, rim));
    #include <colorspace_fragment>
  }
`

export function WalkMarker({ point, hidden }: { point?: WalkPoint; hidden: boolean }) {
  const mesh = useRef<Mesh>(null)
  const pulse = useRef<{ point: WalkPoint; elapsed: number }>()
  const [view, facing, right, up, normal] = useMemo(() => Array.from({ length: 5 }, () => new Vector3()), [])
  const basis = useMemo(() => new Matrix4(), [])
  const uniforms = useMemo(() => ({ spread: { value: 0 }, opacity: { value: 1 } }), [])
  const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])

  // Even a single step can finish before the arrows do. Only a new click
  // restarts the pulse, and rapid clicks reuse the same mesh and material.
  useLayoutEffect(() => {
    if (!point) return
    normal.copy(point.normal).normalize()
    pulse.current = { point, elapsed: 0 }
  }, [point, normal])

  useFrame(({ camera }, dt) => {
    if (!pulse.current) return
    const marker = mesh.current!
    const { point, elapsed: t } = pulse.current
    if (t >= 0.42) {
      marker.visible = false
      pulse.current = undefined
      return
    }
    pulse.current.elapsed += dt
    marker.visible = !hidden
    const closing = reduced ? 1 : MathUtils.smoothstep(t, 0, 0.26)
    const fade = MathUtils.smoothstep(t, 0.22, 0.42)
    uniforms.spread.value = 0.58 - 0.52 * closing
    uniforms.opacity.value = 1 - fade

    // Keep one arrow pointing down the view. Tilt the plane at shallow
    // camera angles and bring it forward along the click ray to avoid clipping.
    view.subVectors(camera.position, point)
    const distance = view.length()
    view.normalize()
    const angle = normal.dot(view)
    const tilt = Math.max(0, 0.96 - 1.3 * angle)
    facing.copy(normal).addScaledVector(view, tilt).normalize()
    right.crossVectors(normal, view).normalize()
    up.crossVectors(facing, right)
    marker.quaternion.setFromRotationMatrix(basis.makeBasis(right, up, facing))
    const size = MathUtils.clamp((0.12 * distance) / camera.zoom, 0.45, 2.4)
    const advance = Math.min(distance * 0.3, (0.055 + size * tilt * 0.58) / Math.max(0.1, angle))
    marker.position.copy(point).addScaledVector(view, advance)
    marker.scale.setScalar(size * (1 - advance / distance) * (reduced ? 1 : 1 - 0.46 * fade))
  })
  return (
    <mesh ref={mesh} visible={false} raycast={() => {}}>
      <planeGeometry args={[2, 2]} />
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
