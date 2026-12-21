import { Suspense, useEffect, useMemo } from 'react'
import { usePhoto, useProjectionRange } from './usePhoto'
import * as T from 'three'
import { chapelPlan, crown, cupolaProfile, lodgePlan, screenPlan, screenRise, screenSpring } from './Kings'
import { nightGlow, texture } from './materials'

// All image measurements use the source's upper left as origin. See
// public/chapel/README.md for the photographers and the reuse terms.
type Pair = [number, number]
type Rect = [number, number, number, number]
type Sample = [x: number, y: number, px: number, py: number, relief?: number]
type Origin = readonly [number, number, number, number]
const half = Math.PI / 2
const bounds = (a: number, b: number, t: number) => a + (b - a) * t

// One indexed mesh per photograph. Rectangular stone panels, the octagonal
// stair towers, and the arched lights all share the same material and draw.
class Panels {
  private points: number[] = []
  private uv: number[] = []
  private faces: number[] = []
  private glass: number[] = []
  private transform = new T.Matrix4()
  constructor(
    private width: number,
    private height: number
  ) {}
  at(origin: Origin, draw: () => void) {
    const [x, y, z, yaw] = origin,
      previous = this.transform
    this.transform = previous.clone().multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    draw()
    this.transform = previous
  }
  grid(z: number, nx: number, ny: number, glazed: number, locate: (u: number, v: number) => Sample) {
    const p = new T.Vector3()
    for (let j = 0; j <= ny; j++) {
      for (let i = 0; i <= nx; i++) {
        const [x, y, px, py, relief = 0] = locate(i / nx, j / ny)
        p.set(x, y, z + relief).applyMatrix4(this.transform)
        const n = this.glass.length
        this.points.push(p.x, p.y, p.z)
        this.uv.push(px / this.width, 1 - py / this.height)
        this.glass.push(glazed)
        if (i && j) this.faces.push(n - nx - 2, n - nx - 1, n, n - nx - 2, n, n - 1)
      }
    }
  }
  stone(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    [left, top, right, bottom]: Rect,
    stoneMix = 0.12
  ) {
    this.grid(z, 1, 1, -stoneMix, (u, v) => [
      x + (u - 0.5) * w,
      y + v * h,
      bounds(left, right, u),
      bounds(bottom, top, v),
    ])
  }
  // A row of measured control lines runs from sill to transom, spring and
  // crown. The subdivisions correct the severe foreshortening in the photo
  // looking straight up from below the east window.
  light(x: number, y: number, z: number, w: number, h: number, rise: number, rows: Rect[], peak: Pair) {
    const spring = h - rise,
      strips = rows.length - 1
    this.grid(z, w > 10 ? 54 : 20, strips + 1, 1, (u, v) => {
      const t = Math.round(v * (strips + 1)),
        edge = crown(2 * u - 1)
      const [a, b, c, d] = rows[Math.min(t, strips)]
      const py = bounds(b, d, u)
      const ty = t === strips + 1 ? spring + edge * rise : (spring * t) / strips
      return [
        x + (u - 0.5) * w,
        y + ty,
        bounds(a, c, u),
        t === strips + 1 ? bounds(py, bounds(...peak, u), edge) : py,
      ]
    })
  }
  geometry() {
    const mesh = new T.BufferGeometry()
    mesh.setAttribute('position', new T.Float32BufferAttribute(this.points, 3))
    mesh.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    mesh.setAttribute('glaze', new T.Float32BufferAttribute(this.glass, 1))
    mesh.setIndex(this.faces)
    mesh.computeVertexNormals()
    return mesh
  }
}

function south() {
  const pane = new Panels(3785, 1785)
  const { origin, span, halfWidth } = chapelPlan
  const bay = span / 12
  // Avoid the foreground statue, visitors, and railings by sampling three
  // adjacent unoccluded bays. Their five mullions line up in local metres.
  const samples = [2004, 2218, 2430]
  pane.at(origin, () => {
    for (const side of [-1, 1]) {
      pane.at([0, 0, side * halfWidth, side < 0 ? Math.PI : 0], () => {
        for (let i = 0; i < 12; i++) {
          const x = (i - 5.5) * bay,
            a = samples[(i + 2) % 3]
          pane.stone(x, 25.388, 0.061, bay - 0.16, 1.158, [a - 79, 875, a + 79, 934])
          pane.light(
            x,
            9.237,
            0.119,
            5.666,
            15.911,
            3.91,
            [
              [a - 72, 1301, a + 72, 1301],
              [a - 72, 1167, a + 72, 1167],
              [a - 72, 1032, a + 72, 1032],
            ],
            [966, 966]
          )
          if (i === 0 || i === 11) {
            pane.stone(x, 1.251, 0.046, bay - 0.089, 7.438, [3020, 1334, 3167, 1446], 0.57)
            continue
          }
          if (side === 1 ? i === 1 : i === 10) {
            for (const d of [-1, 1])
              pane.stone(x + d * 2.256, 1.287, 3.705, 1.189, 5.875, [
                d < 0 ? 786 : 944,
                1314,
                d < 0 ? 821 : 969,
                1437,
              ])
            pane.stone(x, 5.862, 3.705, 4.963, 1.641, [804, 1304, 955, 1347])
            continue
          }
          const base = i % 2 === 0 ? 2229 : 2454
          pane.stone(x, 0.039, 3.997, bay - 0.094, 1.038, [base - 80, 1459, base + 80, 1490])
          pane.stone(x, 1.274, 3.687, bay - 0.173, 0.57, [base - 83, 1431, base + 83, 1453])
          pane.stone(x, 6.739, 3.689, bay - 0.166, 0.683, [base - 85, 1332, base + 85, 1355])
          for (const d of [-1, 1]) {
            const centre = base + d * 42
            pane.light(
              x + d * 1.498,
              1.899,
              3.746,
              2.318,
              4.788,
              2.318 * 0.32,
              [
                [centre - 38, 1430, centre + 38, 1430],
                [centre - 38, 1387, centre + 38, 1387],
              ],
              [1364, 1364]
            )
          }
        }
      })
      if (side === 1)
        pane.at([span / 2, 0, 0, half], () => {
          pane.stone(0, 1.254, 0.05, 12.78, 5.649, [3018, 1330, 3160, 1446], 0.69)
        })
    }
  })
  return pane.geometry()
}

function east() {
  // Guide coordinates are measured on a 1280-wide preview of the original.
  // Individual scanlines follow the real taper and slight roll of the lens.
  const pane = new Panels(1280, 1280 / 1.5)
  const rows: Rect[] = [
    [153, 790, 1010, 803],
    [231, 681, 959, 695],
    [290, 593, 920, 607],
    [336, 522, 883, 537],
    [378, 461, 852, 475],
    [403, 429, 831, 442],
    [423, 401, 812, 415],
    [439, 377, 796, 390],
    [454, 355, 782, 367],
  ]
  pane.at(chapelPlan.origin, () => {
    for (const d of [-1, 1])
      pane.at([(d * chapelPlan.span) / 2, 0, 0, d * half], () => {
        pane.light(0, 7.391, 0.116, 11.851, 18.168, 4.35, rows, [318, 326])
      })
  })
  return pane.geometry()
}

function west() {
  const panel = new Panels(1280, 953.33)
  const { origin, span, halfWidth } = chapelPlan
  panel.at(origin, () => {
    panel.at([-span / 2, 0, 0, -half], () => {
      panel.stone(0, 0.086, 0.087, 6.754, 6.843, [191, 714, 302, 875], 0.012)
      for (const s of [-1, 1]) panel.stone(s * 4.936, 1.249, 0.043, 2.982, 5.619, [163, 717, 189, 832], 0.44)
    })
    for (const side of [-1, 1])
      for (const end of [-1, 1]) {
        for (let i = 0; i < 8; i++) {
          panel.at([(end * span) / 2, 0, side * halfWidth, (i * Math.PI) / 4], () => {
            // Octagonal radii and courses match the actual lantern geometry.
            const inset = Math.cos(Math.PI / 8)
            panel.stone(0, 1.198, 2.07 * inset + 0.036, 1.377, 8.011, [116, 649, 144, 829], 0.58)
            panel.stone(0, 9.585, 2 * inset + 0.036, 1.33, 16.253, [116, 354, 144, 645], 0.58)
            panel.stone(0, 26.169, 1.948 * inset + 0.042, 1.318, 2.806, [116, 302, 143, 349])
            panel.stone(0, 29.384, 1.825 * inset + 0.054, 1.215, 5.513, [116, 181, 143, 298])
          })
        }
      }
  })
  return panel.geometry()
}

function gate() {
  const panel = new Panels(1280, 1280 / 1.5)
  panel.at(lodgePlan.origin, () => {
    panel.at([0, 0, -lodgePlan.depth * 0.5, Math.PI], () => {
      panel.stone(0, 6.794, 0.207, 3.875, 2.739, [692, 595, 810, 646], 0.024)
      for (let j = -5; j <= 5; j++) panel.stone(j * 1.102, 10.728, 0.233, 1.094, 0.471, [677, 556, 730, 581])
      for (const s of [-1, 1]) {
        const a = s < 0 ? 611 : 891
        panel.light(
          s * 4.603,
          4.084,
          0.113,
          1.439,
          5.99,
          0.46,
          [
            [a - 13, 694, a + 13, 694],
            [a - 13, 643, a + 13, 643],
            [a - 13, 601, a + 13, 601],
          ],
          [595, 595]
        )
        panel.stone(s * 4.603, 1.006, 0.065, 2.994, 2.937, [626, 706, 666, 754], 0.51)
        panel.stone(s * 2.542, 1.413, 0.659, 0.327, 1.795, [577, 718, 594, 780])
        panel.stone(s * 2.542, 3.572, 0.659, 0.327, 2.117, [578, 594, 593, 689])
        panel.stone(s * 2.542, 5.984, 0.659, 0.327, 4.356, [578, 595, 593, 776])
      }
    })
  })
  return panel.geometry()
}

// A cutout following the outline of the arch in both world and image
// coordinates. It leaves the aperture empty all the way into Front Court.
function archivolt(
  panel: Panels,
  r: number,
  spring: number,
  rise: number,
  top: number,
  z: number,
  a: Rect,
  peak: number
) {
  const [l, t, right, b] = a
  panel.grid(z, 48, 3, -0.015, (u, v) => {
    const dx = Math.sin((u - 0.5) * Math.PI),
      dy = crown(dx)
    return [
      dx * r,
      bounds(spring + rise * dy, top, v),
      bounds(l, right, 0.5 + dx / 2),
      bounds(bounds(b, peak, dy), t, v),
    ]
  })
}

function porters() {
  const p = new Panels(1920, 2527)
  // Continue the mottled limestone across the deep, stepped returns
  // of the south buttresses. The exposed ends retain their shaped ribs.
  p.at(chapelPlan.origin, () => {
    for (let i = 1; i < 12; i++) {
      const x = (i / 12 - 0.5) * chapelPlan.span
      for (const [y, h, w, d] of [
        [8.721, 5.71, 1.683, 4.411],
        [14.431, 6.09, 1.531, 3.595],
        [20.521, 5.701, 1.298, 2.63],
      ]) {
        for (const sign of [-1, 1])
          p.at([x + sign * w * 0.5, 0, chapelPlan.halfWidth - 0.08 + d * 0.5, sign * half], () => {
            p.stone(
              0,
              y + 0.05,
              0.018,
              d - 0.07,
              h - 0.48,
              i % 2 ? [446, 1741, 609, 2067] : [1555, 1739, 1671, 2074],
              0.438
            )
          })
      }
    }
  })
  p.at(lodgePlan.origin, () => {
    p.at([0, 0, lodgePlan.depth / 2, 0], () => {
      archivolt(p, 1.995, 3.257, 1.89, 9.956, 0.062, [764, 1458, 1102, 1856], 1746)
      p.stone(0, 9.994, 0.204, 5.706, 1.385, [628, 1336, 1241, 1450], 0)
      for (const s of [-1, 1]) {
        // The small black parking plates on the two lamp standards.
        p.stone(s * 7.04, 1.109, 1.173, 0.441, 0.54, [47, 2048, 105, 2114], 0)
        // Wrap the relief around the gatehouse return, visible from spawn.
        p.at([s * 6.962, 0, -0.635, s * half], () => {
          p.stone(0, 1.425, 0.03, 1.932, 8.543, [445, 1691, 571, 2107], 0.146)
          p.stone(0, 9.978, 0.032, 1.932, 1.376, [441, 1329, 607, 1435], 0.051)
          p.stone(0, 0, 0.036, 1.932, 1.424, [1385, 2114, 1526, 2229], 0.01)
        })
        const left = s < 0
        const inside = left ? 616 : 1102
        p.stone(s * 2.424, 0.037, 0.064, 0.866, 3.245, [inside, 1851, left ? 764 : 1255, 2011], 0)
        p.stone(s * 2.424, 3.257, 0.064, 0.866, 6.699, [inside, 1458, left ? 764 : 1255, 1856], 0)
        const col = left ? 299 : 1427
        p.stone(s * 4.907, 1.395, 0.039, 1.032, 8.552, [col, 1463, col + 116, 2100], 0)
        p.stone(s * 4.907, 10.022, 0.168, 1.022, 1.327, [315, 1334, 422, 1436], 0)
        p.stone(s * 4.905, 0, 0.078, 2.96, 1.385, [1384, 2108, 1608, 2230], 0.035)
        for (const insidePier of [false, true]) {
          const u = insidePier ? 3.638 : 6.174
          // Start beyond the photographed lantern on the outer left pier.
          const l = insidePier ? (left ? 437 : 1254) : left ? 134 : 1541
          const r = insidePier ? (left ? 611 : 1416) : left ? 293 : 1679
          // Centre the crowned roses and portcullises on the four piers.
          // Use the same moulding heights even where the red pillar box
          // shortens the available crop at the foot of the right pier.
          const emblem = insidePier ? (left ? 522 : 1338) : left ? 192 : 1624
          const bottom = insidePier && !left ? 2001 : 2094
          const px = [l, emblem - 51, emblem - 33, emblem, emblem + 33, emblem + 51, r]
          const py = [2094, 1708, 1690, 1659, 1628, 1619, 1587, 1562, 1546, 1452]
          const x = [-0.7875, -0.461, -0.298, 0, 0.298, 0.461, 0.7875]
          const taper = [0, 0, 0.62, 1, 0.62, 0, 0]
          const relief = [0, 0, 0.066, 0.154, 0.089, 0.19, 0.161, 0.085, 0, 0]
          p.grid(0.318, 6, 9, -0.005, (a, b) => {
            const col = Math.round(a * 6),
              row = Math.round(b * 9)
            return [
              s * u + x[col],
              1.441 + 8.505 * ((2094 - py[row]) / (2094 - 1452)),
              px[col],
              row === 0 ? bottom : py[row],
              relief[row] * taper[col],
            ]
          })
          p.stone(s * u, 10.032, 0.319, 1.575, 1.306, [441, 1329, 607, 1435], 0.02)
          p.stone(s * u, 0, 0.439, 1.598, 1.399, [1385, 2114, 1526, 2229], 0.024)
          for (let i = 0; i < 8; i++)
            p.at([s * u, 0, 0, (i * Math.PI) / 4], () => {
              p.stone(0, 11.474, 0.738, 0.584, 3.107, [491, 913, 561, 1285], 0.023)
            })
        }
      }
    })
    // Measured width of the carved band and fluting at each octagonal
    // ring above the clock. Stop just inside the projecting stone ribs.
    const cap = [
      [844, 870, 1020],
      [841, 820, 1022],
      [846, 720, 1018],
      [858, 655, 1004],
      [887, 573, 970],
      [908, 528, 948],
    ]
    for (let i = 0; i < 8; i++)
      p.at([0, 0, 0, (i * Math.PI) / 4], () => {
        p.stone(0, 12.217, 1.811, 1.27, 2.766, i === 0 ? [841, 874, 1015, 1296] : [855, 996, 998, 1281], 0)
        p.grid(0, 1, cap.length - 1, -0.065, (u, v) => {
          const j = Math.round(v * (cap.length - 1)),
            [y, radius] = cupolaProfile[j],
            [l, py, r] = cap[j]
          return [
            (2 * u - 1) * radius * Math.sin(Math.PI / 8),
            y,
            bounds(l, r, u),
            py,
            radius * Math.cos(Math.PI / 8) + 0.015,
          ]
        })
        p.stone(0, 18.294, 0.481, 0.367, 1.918, [899, 371, 944, 512], 0.061)
      })
  })
  return p.geometry()
}

function screenPhoto() {
  const p = new Panels(1280, 1280 / 1.5)
  p.at(lodgePlan.origin, () => {
    for (const { origin, bay } of screenPlan)
      p.at(origin, () => {
        const r = (bay * 0.445) / 2,
          side = bay / 2 - r - 0.548
        for (let i = 0; i <= 5; i++) {
          p.stone(i * bay, 1.34, 0.666, 1.15, 4.66, [698, 186, 731, 401], 0.072)
          p.stone(i * bay, 0.056, 0.719, 1.262, 1.213, [695, 409, 734, 455], 0.19)
          p.stone(i * bay, 6.071, 0.44, 0.628, 0.776, [697, 151, 724, 180], 0.07)
          // The raised edges of the piers are prominent looking along
          // the screen from the start of the walk. Return each course
          // to the wall plane for continuous weathering around corners.
          for (const side of [-1, 1]) {
            p.at([i * bay + side * 0.575, 0, 0.56, side * half], () =>
              p.stone(0, 1.34, 0, 0.212, 4.66, [707, 186, 714, 401], 0.16)
            )
            p.at([i * bay + side * 0.631, 0, 0.594, side * half], () =>
              p.stone(0, 0.056, 0, 0.25, 1.213, [709, 409, 717, 455], 0.19)
            )
          }
          if (i === 5) break
          p.at([(i + 0.5) * bay, 0, 0, 0], () => {
            // Reuse the two bays with no glare, avoiding the shrubbery at the sill.
            const a = i % 2 ? 831 : 589,
              w = i % 2 ? 49 : 55
            archivolt(p, r, screenSpring, screenRise, 5.603, 0.453, [a - w, 213, a + w, 308], 273)
            for (const d of [-1, 1]) {
              const x = d * (r + side / 2)
              p.stone(
                x,
                1.334,
                0.455,
                side,
                2.646,
                [d < 0 ? a - w - 47 : a + w, 308, d < 0 ? a - w : a + w + 47, 395],
                0.009
              )
              p.stone(
                x,
                3.98,
                0.455,
                side,
                1.623,
                [d < 0 ? a - w - 47 : a + w, 213, d < 0 ? a - w : a + w + 47, 308],
                0.012
              )
            }
            p.stone(0, 2.872, 0.173, r * 2, 0.151, [536, 335, 644, 346], 0.006)
            p.stone(0, 1.291, 0.171, r * 2, 0.403, [287, 394, 396, 410], 0.019)
            p.stone(0, 0.024, 0.469, bay - 1.125, 1.244, [237, 419, 405, 458], 0.16)
          })
        }
      })
    for (const d of [-1, 1])
      p.at([9.748 * d, 0, lodgePlan.depth / 2 - 1.641, 0], () => {
        // The photograph was taken from the lawn to one side. Its three
        // lights sit left of centre and the right reveal is foreshortened.
        // Follow its actual edges so the stone steps stay aligned in profile.
        const px = [1025, 1065, 1068, 1074, 1078, 1146, 1158, 1171, 1176, 1217]
        const py = [402, 393, 389, 384, 377, 258, 245, 239, 235, 151]
        const jamb = [0, 0, 0.084, 0.026, -0.046, -0.046, 0.025, 0.084, 0, 0]
        const lintel = [0, 0, 0.176, 0.084, -0.046, -0.046, 0.034, 0.084, 0, 0]
        p.grid(0.066, 9, 9, 0, (u, v) => {
          const i = Math.round(9 * u),
            j = Math.round(9 * v)
          return [
            -d * 0.317 + ((px[i] - 1121) / 192) * 4.616,
            1.402 + ((402 - py[j]) / 251) * 6.732,
            px[i],
            py[j],
            jamb[i] && lintel[j] ? Math.max(jamb[i], lintel[j]) : 0,
          ]
        })
        p.stone(-d * 0.317, 0, 0.066, 4.616, 1.353, [777, 409, 927, 455], 0.091)
        p.stone(-d * 0.317, 8.208, 0.066, 4.616, 1.227, [1022, 104, 1224, 151], 0.015)
        p.stone(d * 2.378, 1.403, 0.467, 0.807, 8.051, [981, 121, 1011, 399], 0.003)
        p.stone(d * 2.378, 0, 0.467, 0.807, 1.298, [961, 411, 983, 459], 0.05)
        p.grid(0.067, 2, 1, -0.01, (u, v) => [
          (2 * u - 1) * 2.594 * (1 - v),
          9.423 + v * 2.246,
          1122 + (2 * u - 1) * 87 * (1 - v),
          102 - v * 91,
        ])
      })
  })
  return p.geometry()
}

// The weathering below the East Window and along the stair towers
// changes sharply from one stone course to the next.
function eastWall() {
  const p = new Panels(960, 1440)
  p.at(chapelPlan.origin, () => {
    p.at([chapelPlan.span / 2, 0, 0, half], () => {
      p.stone(0, 1.25, 0.095, 12.854, 5.621, [243, 928, 536, 1051], 0.309)
      p.stone(0, 0, 0.332, 12.84, 1.091, [289, 1062, 398, 1089], 0.284)
      for (const d of [-1, 1]) {
        const l = d < 0 ? 253 : 495
        p.stone(d * 6.698, 7.077, 0.103, 1.174, 14.018, [l, 600, l + 25, 892], 0.18)
      }
      p.grid(0.094, 26, 4, -0.173, (u, v) => {
        const t = 2 * u - 1
        return [
          t * 6.687,
          bounds(21.23 + 4.35 * crown(t), 28.416 - 1.552 * Math.abs(t), v),
          387 + t * 124,
          bounds(593 - 55 * crown(t), 436 + 34 * Math.abs(t), v),
        ]
      })
    })
    for (const d of [-1, 1])
      for (let i = 0; i < 8; i++) {
        p.at([chapelPlan.span / 2, 0, d * chapelPlan.halfWidth, (i * Math.PI) / 4], () => {
          const c = Math.cos(Math.PI / 8)
          p.stone(0, 1.208, 2.07 * c + 0.073, 1.377, 8.013, [138, 921, 170, 1026], 0.299)
          for (let j = 0; j < 3; j++) {
            p.stone(
              0,
              9.492 + j * 5.491,
              2 * c + 0.105,
              1.33,
              5.452,
              [
                [150, 749, 171, 902],
                [166, 580, 193, 733],
                [176, 486, 202, 563],
              ][j] as Rect,
              0.26
            )
          }
        })
      }
  })
  return p.geometry()
}

// Keep photographic masonry under the world's sun, shadows and fog. Only
// translucent parts of each leaded light pick up the warm evening illumination.
function photographic(map: T.Texture, exposure: number, shadeCorrection: number) {
  const mat = new T.MeshStandardMaterial({
    map,
    roughness: 0.86,
    color: new T.Color().setScalar(exposure),
    polygonOffset: true,
    polygonOffsetUnits: -1,
  })
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.nightGlow = nightGlow
    shader.uniforms.limestone = { value: texture('stone') }
    shader.uniforms.shadeCorrection = { value: shadeCorrection }
    shader.vertexShader =
      'attribute float glaze; varying float glazed;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n glazed = glaze;')
    shader.fragmentShader =
      'varying float glazed; uniform float nightGlow; uniform sampler2D limestone; uniform float shadeCorrection;\n' +
      shader.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.39,max(0.,glazed));'
        )
        .replace(
          '#include <emissivemap_fragment>',
          `
      #include <emissivemap_fragment>
      vec3 positionWorld=(vec4(-vViewPosition,1.)*viewMatrix).xyz+cameraPosition;
      vec2 p=vec2(positionWorld.x+positionWorld.z,positionWorld.y);
      vec3 blocks=texture2D(limestone,p/3.).rgb;
      // Reverse the brown cast of masonry photographed into the sun. Keep
      // the relief under the game's directional light even in deep shade.
      vec3 chalk=vec3(1.06,1.,.934)*dot(diffuseColor.rgb,vec3(.28,.63,.09));
      vec3 balanced=pow(max(mix(diffuseColor.rgb,chalk,.72),vec3(.001)),vec3(.76));
      diffuseColor.rgb=mix(diffuseColor.rgb,balanced+.022,shadeCorrection);
      diffuseColor.rgb=mix(diffuseColor.rgb,blocks,max(-glazed,0.));
      float glassLight=smoothstep(.009,.084,diffuseColor.b)*(1.-smoothstep(.17,.44,diffuseColor.r));
      vec3 hue=mix(vec3(.24,.46,1.),vec3(1.,.44,.109),.52+.43*sin(p.y*2.82)*cos(p.x*4.23));
      totalEmissiveRadiance+=max(glazed,0.)*nightGlow*glassLight*hue*.66;
    `
        )
  }
  return mat
}

// Each elevation loads independently. A slower full-resolution image
// does not hold back any of the other façades.
export const chapelSurvey = [
  ['south', south, 0.86, 0],
  ['east', east, 2.2, 0],
  ['west', west, 0.79, 0],
  ['gate', gate, 0.94, 0],
  ['porters', porters, 1.33, 0],
  ['screen', screenPhoto, 5.61, 0.903],
  ['east-wall', eastWall, 4.47, 0.68],
] as const

function Projection({ sheet: [name, make, exposure, shade] }: { sheet: (typeof chapelSurvey)[number] }) {
  const map = usePhoto('/chapel/' + name + '.jpg')
  const geometry = useMemo(make, [make])
  useProjectionRange(map, geometry)
  const material = useMemo(() => photographic(map, exposure, shade), [map, exposure, shade])
  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material]
  )
  if (!map.image) return null
  return <mesh geometry={geometry} material={material} receiveShadow />
}

export function ChapelPhoto() {
  return (
    <>
      {chapelSurvey.map((sheet) => (
        <Suspense key={sheet[0]} fallback={null}>
          <Projection sheet={sheet} />
        </Suspense>
      ))}
    </>
  )
}
