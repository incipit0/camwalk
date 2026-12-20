import { Suspense, useMemo } from 'react'
import { buildingLevel } from './foundations'
import { usePhoto, useProjectionCleanup } from './usePhoto'
import { usePrepareShader } from './Optics'
import { CuboidCollider, RigidBody } from '@react-three/rapier'
import * as T from 'three'
import type { Kit } from './kit'
import { Model } from './Model'

// Taylor Library, OSM w148880401. Local +Z faces out across the junction.
// The 1.5 m diameter dial spans about 286 pixels in the source photograph.
const ashlar = 'stone:#f3dfbe',
  trim = 'stone:#fff2d3',
  recess = 'stone:#cab28f'
const arch = (t: number) => 0.6 * t + 0.4 * t * t
const apex = 3.625
function surround(k: Kit) {
  k.box(0, 2.16, -0.41, 4.11, 4.53, 1.05, ashlar)
  k.box(0, 4.42, -0.324, 4.19, 0.15, 1.06, recess)
  k.box(0, 4.53, -0.33, 4.28, 0.088, 1.17, trim)
  for (const sign of [-1, 1]) {
    // Stepped reveals around the lancet, with engaged shafts at the springing.
    for (const [offset, r, z, stone] of [
      [0, 0.055, 0.16, recess],
      [0.103, 0.06, 0.181, trim],
      [0.208, 0.055, 0.17, ashlar],
      [0.318, 0.065, 0.203, trim],
      [0.447, 0.068, 0.15, recess],
      [0.554, 0.055, 0.19, trim],
    ] as const) {
      const span = 0.89 + offset,
        peak = apex + offset * 1.06
      const rise = span * 0.58
      const point = (t: number): [number, number, number] => [sign * span * t, peak - rise * arch(t), z]
      for (let i = 0; i < 13; i++) k.rod(...point(i / 13), ...point((i + 1) / 13), r, stone, 12)
      const x = sign * span,
        top = peak - rise
      k.rod(x, top + 0.01, z, x, top - 0.405, z, r, stone, 12)
      if (offset > 0.4) continue
      k.cyl(x, (top + 0.104) / 2, z, r, r, top - 0.8, stone, 12)
      k.box(x, 0.238, z - 0.018, 0.158, 0.45, 0.151, ashlar)
      for (const y of [0.45, 0.496, top - 0.455, top - 0.37]) {
        k.cyl(x, y, z, 0.089, 0.088, 0.042, trim, 12)
      }
      for (const a of [-0.76, 0, 0.76])
        k.ball(x + 0.079 * Math.sin(a), top - 0.414, z + 0.04 * Math.cos(a), 0.034, 0.064, 0.041, ashlar)
    }
    k.box(sign * 1.79, 2.17, -0.006, 0.49, 4.32, 0.342, ashlar)
    k.box(sign * 1.79, 0.254, -0.026, 0.513, 0.51, 0.5, recess)
    for (const y of [0.51, 4.18, 4.29]) k.box(sign * 1.79, y, 0.029, 0.534, 0.073, 0.38, trim)
    k.cyl(sign * 1.97, 2.33, 0.165, 0.054, 0.056, 3.62, trim, 10)
    k.cyl(sign * 1.534, 3.478, 0.137, 0.08, 0.089, 1.665, trim, 12)
    k.cyl(sign * 1.534, 2.63, 0.148, 0.115, 0.086, 0.156, recess, 8)
    k.cyl(sign * 1.534, 2.55, 0.15, 0.09, 0.052, 0.128, ashlar, 8)
    for (let i = -2; i <= 2; i++) {
      const t = i * 0.58
      k.ball(sign * 1.534 + Math.sin(t) * 0.074, 2.56, 0.146 + Math.cos(t) * 0.083, 0.028, 0.063, 0.034, trim)
    }
    k.ball(sign * 1.534, 2.485, 0.157, 0.055, 0.052, 0.054, ashlar)
  }
  k.box(0, 0.2, 0.156, 1.82, 0.4, 0.084, recess)
  k.box(0, 0.105, 0.185, 2.27, 0.207, 0.167, ashlar)
}

// Rectify the receding jambs and sloped inscriptions with independent UV
// strips. Use a curved relief across the Chronophage and the rippled disc
// so they retain parallax against the luminous glass at oblique angles.
export function clockGeometry() {
  const pos: number[] = [],
    uv: number[] = [],
    index: number[] = [],
    colors: number[] = []
  function strip(
    cols: number,
    rows: number,
    sample: (x: number, t: number) => [number, number, number, number, number, number]
  ) {
    const first = pos.length / 3
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const [x, y, z, u, v, l] = sample((2 * i) / cols - 1, j / rows)
        pos.push(x, y, z)
        uv.push(u / 2048, 1 - v / 917)
        colors.push(l, l, l)
        if (i && j) {
          const p = first + j * (cols + 1) + i
          index.push(p - cols - 2, p, p - 1, p - cols - 2, p - cols - 1, p)
        }
      }
  }
  strip(84, 124, (a, t) => {
    const top = 155 + 97 * arch(Math.abs(a))
    const v = 762 + (top - 762) * t
    const u = 922 + 166 * a + 4 * t - 6 * a * t
    const r = Math.hypot(u - 933, v - 496) / 143
    const disc = r < 1 ? 0.031 + 0.047 * (1 - r) + 0.005 * Math.cos(32 * r) : 0
    const insect = v < 380 ? 0.05 * Math.max(0, 1 - ((u - 932) / 108) ** 2 - ((v - 319) / 65) ** 2) : 0
    return [
      0.875 * a,
      0.408 + t * (apex - 0.408 - 0.51 * arch(Math.abs(a))),
      0.144 + Math.max(disc, insect),
      u,
      v,
      1.27,
    ]
  })
  strip(1, 1, (a, t) => [
    (0.96 - 0.08 * t) * a,
    0.24 + 0.168 * t,
    0.252 - 0.047 * t,
    910 + 12 * t + (177 - 15 * t) * a,
    809 - 42 * t,
    3.5,
  ])
  strip(1, 1, (a, t) => [
    (1.16 - 0.192 * t) * a,
    0.061 + 0.165 * t,
    0.32 - 0.043 * t,
    891 + 14 * t + (260 - 60 * t) * a,
    885 - 59 * t,
    6.8,
  ])
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setIndex(index)
  return g
}
function Chronophage() {
  const map = usePhoto('/market-photo/clock.jpg')
  const ref = usePrepareShader()
  const geometry = useMemo(clockGeometry, [])
  useProjectionCleanup(geometry)
  if (!map.image) return null
  return (
    <mesh ref={ref} geometry={geometry}>
      <meshBasicMaterial vertexColors map={map} toneMapped={false} />
    </mesh>
  )
}
export function CorpusClock() {
  return (
    <RigidBody
      type="fixed"
      colliders={false}
      position={[12.85, buildingLevel('w148880401'), 26.84]}
      rotation={[0, -2.4, 0]}
    >
      <CuboidCollider args={[2.06, 2.3, 0.64]} position={[0, 2.2, -0.24]} />
      <group position-z={0.14}>
        <Model paint={surround} />
        <Suspense fallback={null}>
          <Chronophage />
        </Suspense>
      </group>
    </RigidBody>
  )
}
