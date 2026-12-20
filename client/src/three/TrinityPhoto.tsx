import { Suspense, useMemo, useEffect } from 'react'
import * as T from 'three'
import { terrainHeight } from '@camwalk/shared'
import { buildingLevel } from './foundations'
import { usePhoto } from './usePhoto'
import { type Vec2 } from '../geo'
import { bicycle } from './furniture'
import { Model } from './Model'
import { usePrepareShader } from './Optics'
import { Panels } from './MarketPhoto'
import type { Kit } from './kit'
import { nightGlow } from './materials'
import { shopFacades, shopTrim, shopWall, shopHeights } from './trinityShops'

// The eastern elevation and its two octagonal towers on w151179441.
// The centre is the midpoint of the two surveyed turrets.
const ox = 5.975,
  oz = -349.25,
  yaw = Math.PI / 2 - 0.046
const ashlar = 'stone:#d2c5b8',
  shaded = 'stone:#ac9e93',
  trim = 'stone:#e0d6c9',
  lead = 'metal:#37312d'
const gateId = 'w151179441'
export const trinityHeight: Record<string, number> = { ...shopHeights }

export function trinityFront(id: string, x: number, z: number, y: number) {
  if (
    id === gateId &&
    x > 3.5 &&
    x < 17.1 &&
    z > -376.44 &&
    z < -335.4 &&
    (Math.sin(y) > 0.64 || Math.abs(Math.cos(y)) > 0.9)
  )
    return true
  return shopWall(id, x, z, y)
}

export function eastGate() {
  const p = new Panels(1920, 2261)
  const wall: [Vec2, Vec2] = [
    [-3.81, 0],
    [3.81, 0],
  ]
  // The masonry itself is a ruler. Project the main lower & upper floors,
  // then reproject individual carved reliefs on their proud stone blocks.
  const relief = (x: number, y: number, r: number, b: number, z: number) => {
    p.patch(
      wall,
      (x - 622) / 675,
      (r - 622) / 675,
      (2100 - b) / 90,
      (2100 - y) / 90,
      [x, y, r, y, r, b, x, b],
      z
    )
  }
  relief(622, 697, 1297, 1688, 0.184)
  // One photograph has a temporary site barrier and visitors at the base.
  // Carry the clear oak boards and side jambs down to the original sill.
  p.patch(wall, 0, 1, 1.72, 4.6, [632, 1686, 1283, 1686, 1266, 1932, 638, 1932], 0.183)
  p.patch(wall, 0, 0.623, 0, 1.72, [639, 1836, 1034, 1836, 1034, 1951, 639, 1951], 0.183)
  p.patch(wall, 0.623, 1, 0, 1.72, [1034, 1855, 1262, 1855, 1262, 1950, 1034, 1950], 0.183)
  p.patch(wall, 0.693, 0.918, 0.02, 1.77, [692, 1833, 819, 1833, 819, 1988, 692, 1988], 0.19)
  relief(913, 1133, 1017, 1455, 0.388)
  relief(854, 1472, 1069, 1607, 0.338)
  relief(916, 874, 1004, 962, 0.267)
  for (const x of [624, 770, 916, 1062, 1207]) relief(x, 653, x + 87, 704, 0.242)
  // Map the unobscured upper courses around the eight sides of both
  // turrets. Lower parts reuse a worn brick course clear of the trees.
  for (const side of [-1, 1]) {
    const point = (angle: number): Vec2 => [side * 5.1 + 1.647 * Math.sin(angle), 1.647 * Math.cos(angle)]
    for (let i = 0; i < 8; i++) {
      const edge: [Vec2, Vec2] = [point(((i - 0.5) * Math.PI) / 4), point(((i + 0.5) * Math.PI) / 4)]
      for (const [bottom, top] of [
        [0.5, 5.12],
        [5.12, 9.12],
        [9.12, 13.84],
        [13.84, 18.65],
      ]) {
        const u = (i + (bottom > 9 ? 0 : 1)) % 2 === 0 ? 444 : 1371
        p.patch(edge, 0, 1, bottom, top, [u, 422, u + 100, 422, u + 100, 822, u, 822], 0.012)
      }
    }
  }
  return p.geometry()
}

function gateDetails(k: Kit) {
  // The gatehouse spans the old King's Hall range. The street door is closed.
  k.box(0, 11.55, -3.66, 10.26, 7.53, 7.47, 'brick:#af9383')
  k.box(0, 7.69, 0.09, 7.64, 15.38, 0.14, ashlar)
  k.box(0, 15.466, -3.61, 10.14, 0.294, 7.28, shaded)
  for (const y of [0.18, 5.09, 7.22, 11.85, 14.45]) k.box(0, y, 0.212, 7.6, 0.078, 0.213, shaded)
  k.box(0, 9.01, 0.218, 1.124, 3.5, 0.313, shaded)
  k.box(0, 6.223, 0.22, 2.371, 1.48, 0.216, shaded)
  k.box(0.038, 13.133, 0.21, 0.976, 0.966, 0.099, trim)
  k.box(0, 5.42, 0.261, 2.41, 0.09, 0.302, ashlar)
  k.box(0, 7.2, 0.235, 1.17, 0.132, 0.408, trim)
  k.box(0, 10.03, 0.26, 0.694, 0.106, 0.37, trim)
  for (const x of [-1.988, 1.988]) {
    for (const y of [7.325, 9.461, 11.975, 14.012]) {
      k.box(x, y, 0.21, 2.062, 0.066, 0.17, ashlar)
      k.box(x, y - 0.055, 0.25, 2.13, 0.044, 0.244, shaded)
    }
    for (const sx of [-1, 1])
      for (const yy of [8.375, 12.99]) {
        k.box(x + sx * 0.985, yy, 0.195, 0.056, 1.973, 0.092, ashlar)
      }
  }
  // Segmental mouldings over the two portals, with a narrower wicket.
  for (const [x, start, rise, r] of [
    [-1.43, 2.815, 1.55, 1.914],
    [2.16, 1.757, 0.905, 1.064],
  ]) {
    for (const s of [-1, 1])
      for (const [offset, depth, radius] of [
        [0, 0.217, 0.047],
        [0.134, 0.195, 0.036],
      ]) {
        const w = r - offset
        k.rod(x + s * w, 0, depth, x + s * w, start, depth, radius, shaded)
        let u = x + s * w,
          v = start
        for (let i = 1; i <= 12; i++) {
          const t = i / 12,
            a = x + s * w * (Math.sqrt(4 - 3 * t * t) - 1),
            b = start + (rise - offset) * t
          k.rod(u, v, depth, a, b, depth, radius, shaded)
          u = a
          v = b
        }
      }
    k.box(x, 1.21, 0.201, 0.036, 2.42, 0.066, lead)
  }
  for (let i = -2; i <= 2; i++) k.box(i * 1.65, 15.82, 0.004, 1.002, 0.553, 0.427, ashlar)
  for (const s of [-1, 1]) {
    const x = s * 5.1
    k.cyl(x, 9.42, 0, 1.606, 1.606, 18.78, 'brick:#aa8174', 8, 0, Math.PI / 8)
    k.cyl(x, 0.305, 0, 1.692, 1.732, 0.61, shaded, 8, 0, Math.PI / 8)
    for (const y of [0.578, 5.12, 9.12, 13.84, 18.65]) {
      k.cyl(x, y, 0, 1.635, 1.72, 0.133, ashlar, 8, 0, Math.PI / 8)
      k.cyl(x, y - 0.091, 0, 1.684, 1.656, 0.073, shaded, 8, 0, Math.PI / 8)
    }
    k.cyl(x, 18.993, 0, 1.657, 1.657, 0.593, ashlar, 8, 0, Math.PI / 8)
    for (let i = 0; i < 8; i++) {
      k.at(x, 0, 0, (i * Math.PI) / 4, () => {
        for (const side of [-1, 1]) {
          k.box(side * 0.471, 19.479, 1.368, 0.383, 0.439, 0.326, ashlar)
          k.box(side * 0.472, 19.726, 1.37, 0.405, 0.081, 0.363, shaded)
        }
        if (i === 0 || i === (8 - s) % 8)
          for (const y of [3.93, 8.13, 12.66]) {
            k.box(0, y, 1.556, 0.373, 0.877, 0.079, ashlar)
            k.box(0, y + 0.03, 1.605, 0.162, 0.62, 0.028, '#352e2a')
            k.cyl(0, y - 0.02, 1.631, 0.018, 0.018, 0.585, lead, 6)
          }
      })
    }
  }
  k.cyl(0, 18.854, -0.784, 0.029, 0.066, 7.55, '#d4d6cf', 8)
  k.ball(0, 22.643, -0.784, 0.068, 0.139, 0.068, '#bb8d3d')
}

// Additional, less foreshortened views of the carved niche and heraldry.
export function carvings() {
  const p = new Panels(480, 378)
  const edge: [Vec2, Vec2] = [
    [-3.81, 0],
    [3.81, 0],
  ]
  p.patch(edge, 0.427, 0.584, 7.304, 10.698, [204, 11, 281, 11, 281, 206, 204, 206], 0.402)
  p.patch(edge, 0.343, 0.66, 5.485, 6.98, [172, 223, 315, 223, 315, 308, 172, 308], 0.352)
  return p.geometry()
}
const ranges: [Vec2, Vec2][] = [
  [
    [5.43, -335.85],
    [5.63, -342.65],
  ],
  [
    [6.3, -356.78],
    [6.82, -362.38],
  ],
  [
    [10.54, -356.78],
    [10.81, -362.34],
  ],
  [
    [6.82, -362.38],
    [7.45, -376.4],
  ],
  [
    [16.9, -335.64],
    [5.43, -335.85],
  ],
  [
    [6.3, -357.01],
    [10.54, -356.78],
  ],
  [
    [10.81, -362.34],
    [6.82, -362.38],
  ],
]
const rangeBays = [2, 2, 2, 4, 3, 1, 1]
export function sideRanges() {
  const p = new Panels(1920, 2261)
  for (const [i, edge] of ranges.entries()) {
    const n = rangeBays[i]
    for (let b = 0; b < n; b++) {
      for (const y of [0, 4]) {
        p.patch(
          edge,
          b / n,
          (b + 1) / n,
          y + 0.06,
          y + 4.057,
          [670, 819, 905, 819, 905, 1134, 670, 1134],
          0.112
        )
      }
    }
  }
  return p.geometry()
}
const boardLevel = () => terrainHeight(20.49, -359.855)
function drawing() {
  const p = new Panels(480, 345)
  p.patch(
    [
      [20.5, -359.2],
      [20.5, -360.51],
    ],
    0,
    1,
    0.918,
    1.783,
    [0, 0, 480, 0, 480, 345, 0, 345],
    0.054
  )
  return p.geometry()
}
function garden(k: Kit) {
  for (const [i, [a, b]] of ranges.entries()) {
    const n = rangeBays[i]
    const w = Math.hypot(a[0] - b[0], a[1] - b[1])
    k.at(a[0], buildingLevel(gateId), a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
      for (let j = 0; j < n; j++) {
        for (const y of [1.29, 5.29]) k.box(((j + 0.51) * w) / n, y, 0.147, (w / n) * 0.763, 0.092, 0.265, trim)
      }
      for (const y of [0.35, 4.07, 8.069]) k.box(w * 0.5, y, 0.135, w, 0.146, 0.286, shaded)
      k.cyl(0.119, 4.05, 0.18, 0.06, 0.075, 8.12, lead, 8)
      if (i === 0 || i === 3 || i === 4) {
        const x = w * 0.63
        k.box(x, 9.11, -1.34, 1.68, 3.69, 0.85, shaded)
        for (const y of [10.68, 10.95]) k.box(x, y, -1.34, 1.86, 0.155, 1.045, trim)
        for (const dx of [-0.5, 0, 0.5]) k.cyl(x + dx, 11.3, -1.34, 0.178, 0.204, 0.731, 'brick:#ad7250', 8)
      }
    })
  }
  // Iron hoops outside the gate, kept to the very edge of the forecourt.
  for (let i = 0; i < 5; i++) {
    const x = 8.94 + i * 1.42
    const y = terrainHeight(x, -337.026)
    for (const offset of [-0.343, 0.343]) k.cyl(x, y + 0.445, -337.026 + offset, 0.024, 0.024, 0.89, lead, 7)
    k.rod(x, y + 0.896, -337.369, x, y + 0.896, -336.683, 0.024, lead, 7)
    if (i !== 1)
      k.at(x + 0.116, y, -337.164 + i * 0.046, 0.129 * (i - 2), () =>
        bicycle(k, ['#c2a887', '#9e4a27', '#4e6265', '#464044', '#292832'][i], i === 2)
      )
  }
  const y = boardLevel()
  for (const z of [-359.33, -360.38]) k.cyl(20.47, y + 0.924, z, 0.041, 0.041, 1.85, lead, 6)
  k.box(20.49, y + 1.403, -359.855, 0.109, 1.053, 1.405, '#272526')
  k.sign(
    20.551,
    y + 1.869,
    -359.855,
    1.36,
    0.134,
    'TRINITY   ·   NEWTON’S ROOMS',
    '#262822',
    '#f2e6c8',
    Math.PI / 2
  )
}

function Exposure({
  file,
  create,
  strength = 1,
  level = 0,
}: {
  file: string
  create: () => T.BufferGeometry
  strength?: number
  level?: number
}) {
  const map = usePhoto('/trinity/' + file + '.jpg')
  const ref = usePrepareShader()
  const geometry = useMemo(create, [create])
  const material = useMemo(() => {
    const m = new T.MeshStandardMaterial({ map, color: new T.Color().setScalar(strength), roughness: 0.78 })
    m.onBeforeCompile = (s) => {
      s.uniforms.nightGlow = nightGlow
      s.vertexShader =
        'varying float level;\n' +
        s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nlevel=position.y;')
      s.fragmentShader =
        'varying float level; uniform float nightGlow;\n' +
        s.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          `
      #include <emissivemap_fragment>
      float glass=smoothstep(.025,.18,diffuseColor.b-diffuseColor.r);
      float displayWindow=smoothstep(.36,1.,level)*(1.-smoothstep(2.95,3.28,level));
      totalEmissiveRadiance+=.29*displayWindow*(diffuseColor.rgb+.022)+nightGlow*(glass*vec3(.22,.11,.045)+displayWindow*(diffuseColor.rgb+.031)*vec3(.67,.396,.203));
      `
        )
    }
    return m
  }, [map, strength])
  useEffect(
    () => () => {
      map.dispose()
      geometry.dispose()
      material.dispose()
    },
    [geometry, map, material]
  )
  if (!map.image) return null
  return <mesh ref={ref} position-y={level} geometry={geometry} material={material} receiveShadow />
}

export function TrinityPhoto() {
  const gateLevel = buildingLevel(gateId)
  return (
    <>
      <group position={[ox, gateLevel, oz]} rotation-y={yaw}>
        <Model paint={gateDetails} />
        <Suspense fallback={null}>
          <Exposure file="gate" create={eastGate} strength={1.19} />
          <Exposure file="pier" create={carvings} strength={0.89} />
        </Suspense>
      </group>
      <Model paint={garden} />
      <Suspense fallback={null}>
        <Exposure file="gate" create={sideRanges} level={gateLevel} strength={0.89} />
        <Exposure file="newton" create={drawing} level={boardLevel()} strength={0.83} />
      </Suspense>
      <Model paint={shopTrim} />
      {shopFacades.map((s) => (
        <Suspense key={s.file} fallback={null}>
          <Exposure {...s} level={buildingLevel(s.id)} />
        </Suspense>
      ))}
    </>
  )
}
