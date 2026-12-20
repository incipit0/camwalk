import { useEffect, useLayoutEffect, useMemo } from 'react'
import { DoubleSide, Color } from 'three'
import type { Vec2 } from '../geo'
import { districtPhotos } from './materials'
import { Panels } from './MarketPhoto'
import { buildingLevel } from './foundations'
import { Model } from './Model'
import { usePrepareShader } from './Optics'
import type { Kit } from './kit'
import { length, yawOf } from './streetPlan'

const photos = districtPhotos()

// M-C, University of Cambridge. The historic portal straddles the join
// between the East Wing and the Old Cavendish on Free School Lane.
type Wall = [Vec2, Vec2]
const gate: Vec2 = [83.42, 58.7]
const north: Vec2 = [76.52, 44.42],
  south: Vec2 = [94.45, 77.95]
function along(d: number): Vec2 {
  const end = d < 0 ? north : south
  const t = Math.abs(d) / length(gate, end)
  return [gate[0] + (end[0] - gate[0]) * t, gate[1] + (end[1] - gate[1]) * t]
}
const span = (a: number, b: number): Wall => [along(a), along(b)]
const portal = span(-2.35, 2.35)
const left = span(-length(north, gate), -2.35)
const right = span(2.35, length(south, gate))
const orielOffsets: [number, number][] = [
  [2.37, 0.19],
  [3.04, 0.65],
  [4.48, 0.65],
  [5.17, 0.19],
]
const oriel = orielOffsets.map(([a, b]): Vec2 => {
  const [x, z] = along(a),
    yaw = yawOf(...right)
  return [x + b * Math.sin(yaw), z + b * Math.cos(yaw)]
})
const opposite: Wall = [
  [84.53, 77.3],
  [73.84, 49.05],
]
// Both wings meet at the Cavendish gate. The brick range across Free
// School Lane belongs to Corpus and sits on its own foundation.
function level(wall: Wall) {
  return buildingLevel(wall === opposite ? 'w148880402' : 'w119569820')
}
function section([a, b]: Wall, u: number, v: number): Wall {
  const point = (t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  return [point(u), point(v)]
}
function projected() {
  const carving = new Panels(960, 639),
    east = new Panels(960, 720),
    tower = new Panels(330, 660),
    corpus = new Panels(500, 667)
  // Source coordinates use the same reference frames at all image resolutions.
  carving.patch(portal, 0, 1, -0.038, 6.25, [263, 7, 723, 7, 722, 628, 272, 628], 0.13)
  tower.patch(portal, 0, 1, 6.25, 10.04, [53, 151, 278, 151, 273, 304, 58, 304], 0.132)
  tower.patch(portal, 0.424, 0.576, 7.86, 10.47, [147, 128, 186, 128, 184, 235, 149, 235], 0.247)
  const mullioned = [334, 92, 482, 49, 472, 691, 318, 645] as const
  // The original projecting sash boxes and red wall post box line up with
  // the photograph's drip mouldings, including the inscription on the left.
  east.patch(left, 0, 1, -0.06, 9.58, [56, 188, 494, 41, 483, 691, 8, 576], 0.134)
  east.patch(left, 0.716, 0.984, -0.026, 9.58, [...mullioned], 0.142)
  carving.patch(left, 0.964, 0.993, 0.99, 1.94, [227, 438, 264, 438, 259, 537, 226, 536], 0.24)

  for (const [wall, count, base, head] of [
    [left, 4, 9.58, 13.59],
    [portal, 1, 10.04, 13.59],
    [right, 5, 9.5, 11.81],
  ] as const) {
    for (let i = 0; i < count; i++) {
      const u = i / count,
        v = (i + 1) / count
      if (wall === right) east.patch(wall, u, v, -0.05, base, [...mullioned], 0.136)
      const bay = section(wall, u, v)
      tower.patch(bay, 0, 1, base, head, [111, 48, 220, 48, 222, 149, 109, 149], 0.139)
      tower.gable(
        bay,
        head,
        head + 1.14,
        [
          [111, 45],
          [165, 12],
          [220, 45],
        ],
        0.144
      )
    }
  }
  // The stone oriel on the right of the main doorway.
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 2; i++) {
      carving.patch(
        [oriel[j], oriel[j + 1]],
        0,
        1,
        i * 4.72,
        4.72 * (i + 1),
        [832, 254, 950, 240, 952, 634, 828, 622],
        0.01
      )
    }
  // Corpus Christi's lower brick range follows the other side of the lane.
  for (let i = 0; i < 9; i++) {
    const a = i / 9,
      b = (i + 1) / 9
    corpus.patch(opposite, a, b, -0.06, 6.98, [169, 298, 203, 326, 204, 533, 169, 541], 0.11)
  }
  return [
    { file: 'arch', p: carving, light: 0.89 },
    { file: 'east-wing', p: east, light: 1.23 },
    { file: 'gable', p: tower, light: 1.09 },
    { file: 'lane', p: corpus, light: 4.85 },
  ].map(({ file, p, light }) => ({
    file,
    geometry: p.geometry(),
    color: new Color().setScalar(light),
    y: level(p === corpus ? opposite : portal),
  }))
}
const stone = 'stone:#ebdbbe',
  light = 'stone:#fcf4df',
  lead = 'metal:#484947'
function masonry(k: Kit) {
  function on(wall: Wall, detail: (w: number) => void) {
    const [a, b] = wall
    k.at((a[0] + b[0]) / 2, level(wall), (a[1] + b[1]) / 2, yawOf(a, b), () => detail(length(a, b)))
  }
  on(portal, (w) => {
    for (const side of [-1, 1]) {
      const x = side * (w / 2 - 0.07)
      k.box(x, 4.94, 0.148, 0.118, 10, 0.13, stone)
      k.box(x, 0.47, 0.19, 0.218, 0.93, 0.18, stone)
      k.cyl(x, 6.27, 0.214, 0.116, 0.121, 2.25, stone, 8)
      k.cyl(x, 7.61, 0.214, 0.009, 0.122, 0.54, light, 8)
      for (const [offset, r, c] of [
        [0, 0.052, stone],
        [0.125, 0.031, light],
      ] as const) {
        const jamb = 1.56 + offset
        k.rod(side * jamb, 0.01, 0.16, side * jamb, 3.04, 0.16, r, c)
        for (let j = 0; j < 16; j++) {
          const t = j / 16,
            u = (j + 1) / 16
          const peak = 4.26 + offset
          const y = (q: number) => 3.04 + (peak - 3.04) * Math.sqrt(1 - q * q)
          k.rod(side * jamb * t, y(t), 0.16, side * jamb * u, y(u), 0.16, r, c)
        }
      }
    }
    k.box(0, 7.16, 0.127, w, 0.094, 0.127, stone)
    k.box(0, 6.25, 0.136, w, 0.077, 0.124, light)
    k.box(0, 10.03, 0.123, w, 0.09, 0.15, light)
    k.box(0, 7.94, 0.209, 0.588, 0.138, 0.23, light)
    k.cyl(0, 7.782, 0.209, 0.26, 0.091, 0.244, stone, 8)
  })
  for (const [wall, n, base, head] of [
    [left, 4, 9.58, 13.59],
    [portal, 1, 10.04, 13.59],
    [right, 5, 9.5, 11.81],
  ] as const) {
    on(wall, (w) => {
      if (wall === left) k.box(w / 2 - 0.29, 1.463, 0.18, 0.41, 0.96, 0.108, 'metal:#b62721')
      if (wall !== portal) {
        k.box(0, 0.29, 0.115, w, 0.978, 0.088, stone)
        k.box(0, 0.817, 0.156, w, 0.114, 0.131, stone)
        k.box(0, base - 0.07, 0.165, w, 0.14, 0.18, light)
      }
      const width = w / n
      for (let j = 0; j < n; j++) {
        const x = width * (j + 0.5) - w / 2
        for (const s of [-1, 1]) k.rod(x, head + 1.14, 0.166, x + s * width * 0.5, head, 0.166, 0.076, light)
        k.cyl(x, head + 1.193, 0.128, 0.004, 0.091, 0.234, lead, 8)
        k.box(x, base + 0.047, 0.143, width * 0.72, 0.121, 0.272, light)
        if (wall === portal) continue
        if (wall === right || j === 0 || j === n - 1)
          k.cyl(x - width * 0.5 + 0.037, base / 2, 0.189, 0.048, 0.048, base, lead, 10)
        if (wall === right && !j) continue
        if (wall === left) continue
        k.box(x, 5.99, 0.165, width * 0.66, 0.104, 0.265, stone)
        k.box(x, 2.04, 0.153, width * 0.866, 0.108, 0.143, stone)
      }
    })
  }
  for (let j = 0; j < 3; j++)
    on([oriel[j], oriel[j + 1]], (w) => {
      for (const y of [0.14, 4.665, 9.388]) k.box(0, y, 0, w + 0.067, 0.155, 0.136, stone)
      for (const u of [-1, 1]) k.box((u * w) / 2, 4.78, 0, 0.054, 9.3, 0.054, stone)
      if (j === 1) k.box(0, 9.38, -0.28, w + 0.12, 0.12, 0.61, lead)
    })
  on(opposite, (w) => {
    k.box(0, 6.95, 0.1, w, 0.12, 0.246, lead)
    k.box(0, 0.089, 0.06, w, 0.623, 0.2, 'stone:#85715b')
    for (let j = 0; j < 9; j++) {
      const x = ((j + 0.5) * w) / 9 - w / 2
      if (j % 3 === 1) k.cyl(x - w / 18, 3.5, 0.157, 0.051, 0.05, 7, lead)
      k.box(x, 7.388, -0.2, 0.874, 1.094, 0.577, 'stone:#c8b79a')
      k.box(x, 7.467, 0.103, 0.69, 0.837, 0.063, 'sash:#ccc6bc')
      k.box(x, 7.98, -0.214, 1.079, 0.146, 0.905, lead)
    }
  })
}
function Elevation({ file, geometry, color, y }: ReturnType<typeof projected>[number]) {
  const ref = usePrepareShader()
  return (
    <mesh ref={ref} geometry={geometry} position-y={y} receiveShadow>
      <meshStandardMaterial
        side={DoubleSide}
        color={color}
        map={photos.get('/free-school-lane/' + file + '.jpg')}
        roughness={0.86}
      />
    </mesh>
  )
}

export function OldCavendish() {
  useLayoutEffect(photos.mount, [])
  const walls = useMemo(projected, [])
  useEffect(
    () => () => {
      for (const wall of walls) wall.geometry.dispose()
    },
    [walls]
  )
  return (
    <>
      <Model paint={masonry} />
      {walls.map((wall) => (
        <Elevation key={wall.file} {...wall} />
      ))}
    </>
  )
}
