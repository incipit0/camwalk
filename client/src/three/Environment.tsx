import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'

export function Fire() {
  const light = useRef<T.PointLight>(null)
  const flame = useRef<T.Group>(null)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    light.current!.intensity = 8 + 2 * Math.sin(11 * t) + Math.sin(16 * t)
    flame.current!.children.forEach((c, i) => {
      c.scale.y = 0.28 + Math.sin(t * (5 + i * 0.3) + i) * 0.16 + (i % 3) * 0.065
      c.position.y = 0.48 + c.scale.y * 0.44
      c.rotation.x = Math.sin(i + t * 5) * 0.25
    })
  })
  return (
    <group position={[17.59, 0, 3]}>
      <pointLight ref={light} position={[-0.7, 1, 0]} color="#ff801a" distance={5} />
      <group ref={flame}>
        {Array.from({ length: 11 }, (_, i) => (
          <mesh key={i} position={[-0.07 * (i % 2), 0.66, i * 0.127 - 0.65]} scale={[0.125, 0.38, 0.14]}>
            <octahedronGeometry />
            <meshBasicMaterial color={i % 2 ? '#fff17b' : '#ff761c'} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  )
}
export function Rain() {
  const drops = useMemo(() => {
    const out = new Float32Array(1250 * 6)
    for (let i = 0; i < out.length; i += 6) {
      const x = Math.random() * 30 - 15,
        y = Math.random() * 14,
        z = Math.random() * 30 - 15
      out.set([x, y, z, x + 0.028, y + 0.22, z], i)
    }
    return new T.BufferAttribute(out, 3)
  }, [])
  const lines = useRef<T.LineSegments>(null)
  useFrame(({ camera }, dt) => {
    lines.current!.position.set(camera.position.x, camera.position.y - 3, camera.position.z)
    for (let i = 0; i < drops.count; i += 2) {
      const y = (drops.getY(i) - dt * 8 + 14) % 14
      drops.setY(i, y)
      drops.setY(i + 1, y + 0.22)
    }
    drops.needsUpdate = true
  })
  return (
    <lineSegments ref={lines} frustumCulled={false}>
      <bufferGeometry>
        <primitive object={drops} attach="attributes-position" />
      </bufferGeometry>
      <shaderMaterial
        transparent
        depthWrite={false}
        vertexShader={`
          varying float alpha;
          void main(){
            vec4 p=modelViewMatrix*vec4(position,1.);
            float tail=mod(float(gl_VertexID),2.);
            alpha=mix(.29,.014,tail)*smoothstep(.88,3.2,-p.z)*(1.-smoothstep(9.,16.,-p.z));
            gl_Position=projectionMatrix*p;
          }`}
        fragmentShader={`
          varying float alpha;
          void main(){ gl_FragColor=vec4(.67,.76,.91,alpha); }`}
      />
    </lineSegments>
  )
}
