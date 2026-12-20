import { useContext, useMemo } from 'react'
import { marketStalls, terrainHeight } from '@camwalk/shared'
import * as T from 'three'
import { StreetConditions } from './life/conditions'
import { marketBunting } from './MarketBunting'
import { counterLevel, counters } from './Stalls'

// Amber halos, the wide pool on the paving and the smaller pools on the
// worktops share one draw. No per-bulb lights or full-screen bloom pass.
export function marketGlow() {
  const positions: number[] = [],
    corner: number[] = [],
    profile: number[] = [],
    faces: number[] = []
  function patch(
    x: number,
    y: number,
    z: number,
    radius: number,
    power: number,
    surface?: 'counter' | 'ground'
  ) {
    const start = positions.length / 3
    for (const [u, v] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      const px = x + (surface ? u * radius : 0),
        pz = z - (surface ? v * radius : 0)
      positions.push(px, surface === 'ground' ? terrainHeight(px, pz) + y : y, pz)
      corner.push(u, v)
      profile.push(surface ? 0 : radius, power)
    }
    faces.push(start, start + 1, start + 2, start, start + 2, start + 3)
  }
  for (const [x, y, z] of marketBunting(counters)) patch(x, y, z, 0.68, 0.87)
  for (const { id, x, z, yaw, kind } of marketStalls) {
    const base = counterLevel(id)
    const s = Math.sin(yaw),
      c = Math.cos(yaw)
    for (const side of [-1, 1]) {
      const u = x + 1.06 * side * c,
        v = z - 1.06 * side * s
      patch(u - 0.32 * s, base + 1.82, v - 0.32 * c, 0.85, 1.15)
    }
    patch(x - 0.53 * s, base + (kind === 'bakery' ? 1.273 : 0.904), z - 0.53 * c, 0.43, 0.23, 'counter')
    patch(x + s * 0.53, 0.04, z + c * 0.53, 2.25, 0.22, 'ground')
  }
  return {
    positions: new Float32Array(positions),
    corner: new Float32Array(corner),
    profile: new Float32Array(profile),
    faces: new Uint16Array(faces),
  }
}

export function MarketLights() {
  const { night, rain } = useContext(StreetConditions)
  return night ? <Glow rain={rain} /> : null
}

function Glow({ rain }: { rain: boolean }) {
  const data = useMemo(marketGlow, [])
  const uniforms = useMemo(() => ({ mist: { value: rain ? 1.32 : 1 } }), [rain])
  return (
    <mesh>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.positions, 3]} />
        <bufferAttribute attach="attributes-uv" args={[data.corner, 2]} />
        <bufferAttribute attach="attributes-profile" args={[data.profile, 2]} />
        <bufferAttribute attach="index" args={[data.faces, 1]} />
      </bufferGeometry>
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={T.AdditiveBlending}
        uniforms={uniforms}
        vertexShader={`
          attribute vec2 profile;
          varying vec2 coord;
          varying vec2 strength;
          void main() {
            vec4 eye=modelViewMatrix*vec4(position,1.);
            coord=uv;
            strength=vec2(profile.x, profile.y*(1.-smoothstep(26.,67.,-eye.z)));
            if(profile.x>0.){
              eye.xy+=uv*profile.x;
              eye.z+=.105;
            }
            gl_Position=projectionMatrix*eye;
          }`}
        fragmentShader={`
          varying vec2 coord;
          varying vec2 strength;
          uniform float mist;
          void main(){
            float r2=dot(coord,coord);
            float rim=max(0.,1.-r2);
            float shape=strength.x>0. ? mist*(.32*exp(-8.*r2)+.88*exp(-125.*r2)) : .85;
            gl_FragColor=vec4(1.,.54,.2,strength.y*shape*rim*rim);
          }`}
      />
    </mesh>
  )
}
