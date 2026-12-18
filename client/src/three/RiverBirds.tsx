import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { StreetFrustum } from './streetFrustum'

const pi = Math.PI
function duck() {
  const pieces: THREE.BufferGeometry[] = []
  function add(part: THREE.BufferGeometry, color: string) {
    const g = part.index ? part.toNonIndexed() : part
    const rgb = new THREE.Color(color)
    const colors = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < colors.length; i += 3) rgb.toArray(colors, i)
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    pieces.push(g)
  }
  function oval(x: number, y: number, z: number, a: number, b: number, d: number, color: string) {
    add(new THREE.IcosahedronGeometry(1, 1).scale(a, b, d).translate(x, y, z), color)
  }
  oval(0, 0.12, 0, 0.265, 0.225, 0.42, '#9e9991')
  oval(0, 0.49, 0.28, 0.198, 0.205, 0.192, '#185c47')
  oval(0, 0.44, 0.49, 0.129, 0.044, 0.141, '#ec8a28')
  oval(0, 0.218, -0.33, 0.148, 0.155, 0.166, '#362d2b')
  for (const side of [-1, 1]) {
    oval(side * 0.204, 0.19, -0.05, 0.086, 0.124, 0.245, '#705748')
    oval(side * 0.141, 0.523, 0.41, 0.023, 0.034, 0.022, '#33211e')
  }
  for (const r of [0.39, 0.61]) {
    const wake = new THREE.TorusGeometry(r, 0.013, 4, 18, pi * 1.15)
    wake
      .rotateZ(-0.075 * pi)
      .rotateX(-pi / 2)
      .scale(1, 1, 1.51)
      .translate(0, 0.046, -0.09)
    add(wake, '#aebfb3')
  }
  return mergeGeometries(pieces)
}

// Small groups follow elliptical paths on the Cam and Mill Pond. Align
// each bird and its wake with the tangent of its own path.
const flocks = [
  [-135, 249, 4, 2.4],
  [-150.3, 220, 2.8, 1.4],
  [-230, 13, 2.4, 3.6],
].map(([x, z, u, v]) => ({
  x,
  z,
  u,
  v,
  // Include the trailing wake and 12 cm of lateral drift at the ellipse edge.
  bounds: new THREE.Sphere(new THREE.Vector3(x, 0, z), Math.max(u, v) + 1.25),
}))

export function flockMotion() {
  const pose = new THREE.Object3D()
  const view = new StreetFrustum()
  return (mesh: THREE.InstancedMesh, t: number, camera: THREE.Camera, xr = false) => {
    mesh.visible = camera.position.x < -38
    if (!mesh.visible) return
    view.update(camera)
    let count = 0
    for (let i = 0; i < flocks.length; i++) {
      const { x, z, u, v, bounds } = flocks[i]
      if (!xr && !view.intersectsSphere(bounds)) continue
      for (let j = 0; j < 4; j++) {
        const a = t * 0.18 + i * 1.87 - j * 0.35
        pose.position.set(
          x + u * Math.cos(a),
          -0.003 + 0.007 * Math.sin(3 * t + j),
          z + v * Math.sin(a) + 0.12 * Math.cos(2 * t + j)
        )
        pose.rotation.set(0.04 * Math.sin(t * 3 + j), Math.atan2(-u * Math.sin(a), v * Math.cos(a)), 0)
        pose.scale.setScalar(j === 0 ? 0.63 : 0.44)
        pose.updateMatrix()
        mesh.setMatrixAt(count++, pose.matrix)
      }
    }
    mesh.visible = count > 0
    mesh.count = count
    if (mesh.visible) mesh.instanceMatrix.needsUpdate = true
  }
}

export function RiverBirds() {
  const ducks = useRef<THREE.InstancedMesh>(null)
  const bird = useMemo(duck, [])
  const update = useMemo(flockMotion, [])
  useEffect(() => () => bird.dispose(), [bird])
  useFrame(({ clock, camera, gl }) => update(ducks.current!, clock.elapsedTime, camera, gl.xr.isPresenting))
  return (
    <instancedMesh ref={ducks} args={[bird, undefined, flocks.length * 4]} frustumCulled={false}>
      <meshLambertMaterial vertexColors />
    </instancedMesh>
  )
}
