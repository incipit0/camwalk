import { useEffect, useMemo } from 'react'
import * as T from 'three'
import type { Vec2 } from '../geo'
import { build, disposeGroup, type Kit } from './kit'
import { nightGlow } from './materials'
import { sidneyPhotos } from './sidneyPhotos'
import { Panels } from './MarketPhoto'
import { length, yawOf } from './streetPlan'

type Face = [Vec2, Vec2]
// w1211951052. The glass door follows the ground-floor chamfer while
// the bays above the cornice project out on three separate planes.
const street: Face = [
  [251.5, -155.37],
  [243.34, -166.12],
]
const corner: Face = [[250.94, -153.47], street[0]]
const cury: Face = [[243.18, -150], corner[0]]
const stone = 'portland:#ffeac6',
  coping = 'portland:#c2af96',
  bronze = 'metal:#484844'
function point([a, b]: Face, u: number, d = 0): Vec2 {
  const r = d / length(a, b)
  return [a[0] + (b[0] - a[0]) * u + (a[1] - b[1]) * r, a[1] + (b[1] - a[1]) * u + (b[0] - a[0]) * r]
}
function along(k: Kit, wall: Face, paint: (w: number) => void) {
  k.at(wall[0][0], 0, wall[0][1], yawOf(...wall), () => paint(length(...wall)))
}

// Normalized horizontal reveals after rectification of Hugh Venables'
// photograph. The two middle bays have an extra stone mullion.
const lower = [
  [0.062, 0.198, 3],
  [0.266, 0.467, 4],
  [0.537, 0.726, 4],
  [0.792, 0.931, 3],
]
const upper = [
  [0.071, 0.19, 2],
  [0.284, 0.438, 3],
  [0.553, 0.698, 3],
  [0.802, 0.891, 2],
]
function reveals(k: Kit, width: number, windows: number[][], transom: boolean) {
  const y = transom ? 5.69 : 9.29,
    h = transom ? 2.14 : 1.27
  for (const [start, end, n] of windows) {
    const x0 = start * width,
      x1 = end * width,
      mid = (x0 + x1) * 0.5,
      w = x1 - x0
    k.box(mid, y, 0.15, w + 0.194, 0.078, 0.249, stone)
    k.box(mid, y + h, 0.122, w + 0.146, 0.094, 0.177, coping)
    for (let j = 0; j <= n; j++) {
      const x = x0 + (w * j) / n
      k.box(x, y + h * 0.5, 0.122, 0.078, h, 0.16, stone)
      k.box(x, y + h * 0.5, 0.212, 0.051, h, 0.028, '#d4b98c')
    }
    if (transom) k.box(mid, y + h * 0.52, 0.148, w, 0.084, 0.16, stone)
    else {
      k.box(mid, y + h + 0.11, 0.127, w + 0.359, 0.084, 0.237, coping)
      for (const dx of [-1, 1])
        k.box(mid + dx * (w * 0.5 + 0.135), y + h + 0.016, 0.139, 0.079, 0.178, 0.206, coping)
    }
  }
}

function pitch(k: Kit, x: number, r: number, base: number, high: number, depth: number) {
  k.tri([x - r, base, 0.079], [x + r, base, 0.079], [x, base + high, 0.079], stone)
  for (const dir of [-1, 1]) {
    const left = x + dir * r,
      top = base + high
    k.tri([left, base, 0.063], [x, top, 0.063], [x, top, -depth], 'slate:#726552')
    k.tri([left, base, 0.063], [left, base, -depth], [x, top, -depth], 'slate:#726552')
    k.box(
      (x + left) * 0.5,
      base + high * 0.5,
      0.122,
      Math.hypot(high, r) + 0.126,
      0.107,
      0.266,
      coping,
      0,
      0,
      -dir * Math.atan2(high, r)
    )
  }
  k.box(x, base + high + 0.055, 0.083, 0.211, 0.248, 0.251, coping)
  k.box(x, base + high + 0.225, 0.083, 0.241, 0.092, 0.259, coping)
  k.cyl(x, base + high + 0.42, 0.083, 0.039, 0.105, 0.344, coping, 8)
  k.ball(x, base + high + 0.612, 0.083, 0.061, 0.07, 0.061, coping)
}

function upperWalls(k: Kit, p: Panels) {
  p.patch(street, 0, 1, 4.76, 11.61, [1350, 212, 2387, 429, 2417, 934, 1340, 846], 0.078)
  // Continue the two end bays on Petty Cury without copying the lamp
  // or cutting a window in the middle of its reveal.
  const left: [number, number, number, number, number, number, number, number] = [
    1367, 217, 1628, 271, 1634, 869, 1362, 848,
  ]
  p.patch(cury, 0, 0.34, 4.76, 11.61, left, 0.075)
  p.patch(cury, 0.34, 0.67, 4.76, 11.61, [2196, 393, 2390, 427, 2417, 934, 2211, 916], 0.075)
  p.patch(cury, 0.67, 1, 4.76, 11.61, left, 0.075)
  for (const wall of [street, cury])
    along(k, wall, (w) => {
      const main = wall === street
      reveals(
        k,
        w,
        main
          ? lower
          : [
              [0.083, 0.302, 3],
              [0.37, 0.58, 3],
              [0.751, 0.964, 3],
            ],
        true
      )
      reveals(
        k,
        w,
        main
          ? upper
          : [
              [0.098, 0.287, 2],
              [0.381, 0.525, 2],
              [0.765, 0.949, 2],
            ],
        false
      )
      for (const y of [4.78, 8.145, 11.6]) k.box(w / 2, y, 0.11, w + 0.085, 0.076, 0.231, coping)
      if (!main) {
        const x = w * 0.34
        k.cyl(x, 8.303, 0.473, 0.211, 0.205, 0.071, bronze, 16)
        k.rod(x, 8.245, 0.116, x, 8.303, 0.49, 0.043, bronze)
        k.ball(x, 8.302, 0.472, 0.197, 0.17, 0.197, '#55514c')
        k.ball(x, 8.328, 0.472, 0.193, 0.183, 0.193, '#f4f2ea')
        k.cyl(x, 8.308, 0.472, 0.217, 0.217, 0.063, bronze, 20)
      } else {
        pitch(k, w * 0.361, w * 0.104, 11.56, 1.507, 1.88)
        pitch(k, w * 0.624, w * 0.098, 11.56, 1.496, 1.88)
        p.gable(
          [point(street, 0.258), point(street, 0.464)],
          11.56,
          13.067,
          [
            [1670, 277],
            [1774, 146],
            [1886, 315],
          ],
          0.099
        )
        p.gable(
          [point(street, 0.527), point(street, 0.721)],
          11.56,
          13.056,
          [
            [1960, 341],
            [2035, 218],
            [2137, 371],
          ],
          0.099
        )
        k.box(w * 0.38, 12.962, -1.54, 0.637, 1.8, 0.727, stone)
        k.box(w * 0.38, 13.832, -1.54, 0.74, 0.166, 0.852, coping)
      }
    })
  // The carved crest, hood mouldings and lead lights are separate from
  // the glass doors so the silhouette holds when walking into Petty Cury.
  const a = point(corner, 0.207, 0.441),
    b = point(corner, 0.793, 0.441)
  const facets: Face[] = [
    [corner[0], a],
    [a, b],
    [b, corner[1]],
  ]
  for (const [j, wall] of facets.entries()) {
    const mid = j === 1
    p.patch(
      wall,
      0,
      1,
      4.766,
      11.587,
      mid ? [1146, 304, 1238, 280, 1236, 842, 1143, 853] : [1243, 277, 1334, 277, 1334, 841, 1241, 840],
      0.099
    )
    along(k, wall, (w) => {
      k.box(w / 2, 8.167, -0.207, w + 0.04, 6.896, 0.581, stone)
      for (const [y, d] of [
        [4.46, 0.22],
        [4.597, 0.307],
        [4.783, 0.38],
        [8.17, 0.272],
        [11.602, 0.315],
      ])
        k.box(w / 2, y, 0.103, w + 0.083, 0.102, d, coping)
      for (const x of [0, w]) k.box(x, 8.355, 0.116, 0.078, 6.68, 0.148, stone)
      for (const y of [5.644, 6.665, 7.92, 9.242, 11.42]) k.box(w / 2, y, 0.112, w, 0.072, 0.177, stone)
    })
  }
  along(k, corner, (w) => {
    pitch(k, w / 2, w * 0.522, 11.537, 1.765, 0.955)
    for (let i = 0; i < 3; i++) {
      const x = 0.119 + (i * (w - 0.238)) / 2,
        d = i === 1 ? 0.492 : 0.22
      k.box(x, 11.912, d, 0.337, 0.597, 0.339, stone)
      k.box(x, 12.198, d, 0.399, 0.099, 0.384, coping)
      if (i !== 1) k.ball(x, 12.353, d, 0.121, 0.132, 0.121, coping)
    }
  })
}

// The high street photo has bins and passers-by below the light strip.
// Use the clear region above it, with real counters and stools below.
function storefront(k: Kit, shop: Panels, glass: Panels) {
  for (const wall of [cury, corner, street]) {
    const entry = wall === corner
    const end = wall === street ? 0.79 : 1
    shop.patch(wall, 0, 1, 4.193, 4.742, [1342, 862, 2417, 947, 2417, 980, 1342, 914], 0.074)
    if (entry) {
      shop.patch(wall, 0, 1, 2.396, 3.94, [1123, 1031, 1339, 1001, 1337, 1143, 1126, 1163], 0.158)
    } else {
      shop.patch(wall, 0, end, 1.665, 3.932, [1354, 1007, 2227, 1047, 2240, 1220, 1351, 1228], 0.132)
    }
    glass.patch(wall, 0, end, 0.158, 3.928, [1, 1, 2559, 1, 2559, 1919, 1, 1919], 0.33)
    along(k, wall, (w) => {
      for (const [y, h, d] of [
        [4.202, 0.09, 0.321],
        [4.472, 0.064, 0.246],
        [4.735, 0.085, 0.35],
      ])
        k.box(w / 2, y, 0.09, w + 0.136, h, d, coping)
      const L = w * end
      k.box(L / 2, 4.055, 0.102, L, 0.26, 0.316, '#b7ada1')
      k.box(L / 2, 3.84, 0.125, L, 0.198, 0.281, '#bdcbc7')
      const n = entry ? 2 : wall === street ? 5 : 4
      for (let i = 0; i < n; i++) {
        const x = ((i + 0.5) * L) / n
        k.box(x, 0.857, 0.033, L / n, 1.71, 0.068, '#1e241b')
        if (!entry) {
          k.box(x, 1.624, 0.11, L / n, 0.083, 0.093, '#413a26')
          k.box(x, 1.586, 0.136, L / n - 0.094, 0.018, 0.036, '!#f9e1b2')
          k.box(x, 1.307, 0.112, L / n, 0.449, 0.061, '#303733')
          for (let j = 0; j < 9; j++) {
            const u = x + (j - 4) * 0.208
            const y = (i + j) % 3 === 0 ? 0.145 : 0.125
            k.box(u, 1.14 + y * 0.5, 0.163, 0.149, y, 0.054, j % 3 ? '#877858' : '#b6956d')
            k.box(u, 1.145 + y, 0.164, 0.163, 0.026, 0.051, '#302d26')
            k.box(u, 1.16 + y * 0.4, 0.193, 0.065, 0.055, 0.006, '#e2ddca')
          }
        }
        if (entry) {
          k.box(x, 1.205, 0.038, L / n, 2.414, 0.11, 'cafeWindow:#615242')
          k.cyl(x + (i === 0 ? 0.345 : -0.345), 1.15, 0.385, 0.019, 0.019, 0.692, 'metal:#e6e0ce', 10)
          k.box(x, 0.093, 0.209, L / n, 0.171, 0.173, bronze)
          continue
        }
        k.box(x, 0.061, 0.156, L / n, 0.121, 0.242, '#7c827d')
        k.box(x, 1.08, 0.184, L / n, 0.068, 0.225, '#c7a977')
        k.box(x, 1.039, 0.214, L / n, 0.023, 0.183, '#4e483b')
        for (const dir of [-1, 1]) {
          const seat = x + ((dir * L) / n) * 0.249
          k.cyl(seat, 0.718, 0.207, 0.163, 0.163, 0.079, '#826843', 12)
          k.cyl(seat, 0.441, 0.195, 0.032, 0.032, 0.562, bronze, 12)
          k.cyl(seat, 0.136, 0.194, 0.139, 0.144, 0.061, bronze, 12)
        }
      }
      for (let i = 0; i <= n; i++) {
        const x = (L * i) / n
        k.box(x, 1.932, 0.288, i === 0 || i === n ? 0.054 : 0.016, 3.819, 0.082, 'metal:#93a6a2')
      }
      if (entry) k.box(w / 2, 2.391, 0.239, w, 0.059, 0.178, bronze)
      else {
        k.box(L * 0.407, 1.927, 0.214, 0.16, 3.817, 0.136, '#adaea3')
      }
    })
  }
  along(k, street, (w) => {
    const x = w * 0.896
    k.box(x, 2.075, 0.033, w * 0.212, 4.211, 0.121, stone)
    k.box(x, 1.461, 0.11, 1.739, 2.879, 0.102, '#342721')
    for (const dx of [-1, 1]) {
      k.box(x + dx * 0.957, 1.614, 0.201, 0.239, 3.207, 0.248, stone)
      k.box(x + dx * 0.965, 3.061, 0.178, 0.341, 0.139, 0.32, coping)
      k.box(x + dx * 0.431, 1.091, 0.175, 0.757, 2.084, 0.054, '#483027')
      for (const y of [0.606, 1.6]) k.box(x + dx * 0.43, y, 0.214, 0.624, 0.875, 0.052, '#38251d')
      k.box(x + dx * 0.141, 1.054, 0.25, 0.059, 0.279, 0.061, 'metal:#b38752')
      k.box(x + dx * 0.747, 1.176, 0.238, 0.067, 2.34, 0.125, bronze)
    }
    k.box(x, 3.34, 0.179, 2.43, 0.117, 0.374, coping)
    k.box(x, 2.299, 0.189, 1.683, 0.098, 0.152, '#281c1a')
    k.box(x, 1.058, 0.213, 0.088, 2.116, 0.054, '#35271d')
    for (let i = 0; i < 18; i++) {
      const a = (Math.PI * i) / 18,
        b = (Math.PI * (i + 1)) / 18
      const u = 0.789 * Math.cos(a),
        v = 0.789 * Math.cos(b),
        A = 0.548 * Math.sin(a),
        B = 0.548 * Math.sin(b)
      k.box(
        x + (u + v) / 2,
        2.29 + (A + B) / 2,
        0.225,
        Math.hypot(v - u, B - A) + 0.015,
        0.147,
        0.179,
        stone,
        0,
        0,
        Math.atan2(B - A, v - u)
      )
    }
  })
  shop.patch(street, 0.791, 0.999, 2.195, 4.166, [2234, 989, 2438, 997, 2449, 1243, 2243, 1240], 0.125)
}

function block() {
  const facade = new Panels(2560, 1920),
    shop = new Panels(2560, 1920),
    glass = new Panels(2560, 1920)
  const group = build((k) => {
    upperWalls(k, facade)
    storefront(k, shop, glass)
  })
  const map = sidneyPhotos.get('/sidney-south/wasabi-sidney.jpg')
  const upperStone = new T.MeshStandardMaterial({ map, color: new T.Color().setScalar(1.43), roughness: 0.81 })
  const upstairs = new T.Mesh(facade.geometry(), upperStone)
  upstairs.receiveShadow = true
  const signs = new T.MeshStandardMaterial({ map, roughness: 0.38, emissiveMap: map, emissive: 0x999285 })
  signs.onBeforeCompile = (shader) => {
    shader.uniforms.nightGlow = nightGlow
    shader.fragmentShader =
      'uniform float nightGlow;\n' +
      shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `
      #include <emissivemap_fragment>
      totalEmissiveRadiance*=1.+nightGlow*vec3(2.6,2.04,1.23);
    `
      )
  }
  const glazing = new T.MeshStandardMaterial({
    color: '#6a7b7c',
    roughness: 0.13,
    metalness: 0.43,
    envMapIntensity: 1.5,
    transparent: true,
    opacity: 0.113,
    depthWrite: false,
  })
  group.add(upstairs, new T.Mesh(shop.geometry(), signs), new T.Mesh(glass.geometry(), glazing))
  return group
}

export function WasabiCorner() {
  const model = useMemo(block, [])
  useEffect(() => () => disposeGroup(model), [model])
  return <primitive object={model} />
}
