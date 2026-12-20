import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { marketStalls, terrainHeight } from '@camwalk/shared'

// The single cup and the griddle share a spot on the right of the worktop.
const hot = marketStalls
  .filter((s) => s.kind === 'coffee' || s.kind === 'grill')
  .map(({ x, z, yaw, kind, id }) => ({
    x: x + 0.82 * Math.cos(yaw) - 0.48 * Math.sin(yaw),
    y: terrainHeight(x, z),
    z: z - 0.82 * Math.sin(yaw) - 0.48 * Math.cos(yaw),
    width: kind === 'grill' ? 0.19 : 0.073,
    id,
  }))

// One batch of soft, translucent discs. Vertex alpha falls to zero at the
// rim so we don't need an image, a light or a separate emitter per stall.
const count = 7
const tint = new Float32Array(10 * 4).fill(1)
for (let i = 1; i < 10; i++) tint[i * 4 + 3] = 0

export function MarketSteam() {
  const ref = useRef<T.InstancedMesh>(null)
  const wisp = useMemo(() => new T.Object3D(), [])
  useFrame(({ camera, clock }) => {
    const mesh = ref.current!
    mesh.count = 0
    for (const stove of hot) {
      if ((camera.position.x - stove.x) ** 2 + (camera.position.z - stove.z) ** 2 > 22 ** 2) continue
      wisp.quaternion.copy(camera.quaternion)
      for (let i = 0; i < count; i++) {
        const t = clock.elapsedTime + stove.id
        const u = (t * 0.69 + i / count) % 1
        const spread = Math.sin(Math.PI * u)
        const r = stove.width * spread
        wisp.scale.set(r, 0.153 * spread, 1)
        wisp.position.set(
          stove.x + 0.047 * Math.sin(t * 2 + u * 5) + u * u * 0.1,
          stove.y + 1.08 + u * 0.62,
          stove.z + stove.width * Math.cos(i * 4 + t) * (1 + u)
        )
        wisp.updateMatrix()
        mesh.setMatrixAt(mesh.count++, wisp.matrix)
      }
    }
    mesh.visible = mesh.count > 0
    if (mesh.visible) mesh.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, hot.length * count]} frustumCulled={false}>
      <circleGeometry args={[1, 8]}>
        <bufferAttribute attach="attributes-color" args={[tint, 4]} />
      </circleGeometry>
      <meshBasicMaterial vertexColors transparent opacity={0.19} depthWrite={false} />
    </instancedMesh>
  )
}
