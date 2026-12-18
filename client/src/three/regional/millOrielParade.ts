import type { Vec2 } from '../../geo'
import { near } from '../blocks/regionalDetails'
import type { BuildingDetail } from '../blocks/types'
import type { Kit } from '../kit'
import { bevel, head, panel, quad, strip } from './millGuestJoinery'
import { eaves, paradeRoof, type Point } from './millParadeRoof'

// 24–28 Mill Road. The 2011 appraisal (printed p. 29) identifies the four
// curved sashes, paired attic lights and axial stacks at 24/26 by comparison
// with 32/34. The run breaks at 28, where two timber dormers sit in the slope.
// https://www.greatercambridgeplanning.org/media/wpuf0qxn/mill-road-conservation-area-appraisal.pdf#page=33
// Keith Edkins, 25 December 2020, and April 2026 from Guest Road.
// https://www.geograph.org.uk/photo/6713879
// https://www.geograph.org.uk/photo/6713869
// https://www.google.com/maps/@?api=1&map_action=pano&pano=OBjSZhYRyE54BJqLavhoOg&heading=231&pitch=11&fov=75
const slate = 'slate:#77787e',
  iron = '#383b3d',
  white = '#f1efe8',
  stone = '#d2cebf',
  lead = '#706d67',
  buff = ['#d0bda1', '#c9b599', '#bfab8c', '#b9a385', '#ccbc9e']
type Front = 24 | 26 | 28

function chimney(k: Kit, [x, y, z]: Point, yaw: number, end: boolean) {
  k.at(x, y, z, yaw, () => {
    const center = end ? 0.366 : 0,
      h = end ? 1.172 : 0.891
    k.box(center, h / 2 - 0.411, 0, 0.736, h + 0.82, 0.724, 'stock:#ceba9e')
    for (const dy of [-0.259, -0.048]) k.box(center, h + dy, 0, 0.838, 0.105, 0.832, 'brick:#b97958')
    for (const s of [-1, 1]) {
      const x = center + s * 0.175,
        pot = end ? 0.463 : 0.391
      k.cyl(x, h + pot / 2, 0, 0.123, 0.123, pot, '#b96645', 6)
      k.cyl(x, h + pot - 0.05, 0, 0.15, 0.15, 0.085, '#884e39', 6)
    }
  })
}

// One continuous profile revolved a quarter turn at both ends. Two flat
// centre lights and two swept return lights, including the glass and rails,
// sit over a scalloped stone apron. The sill meets the shop cornice at 3.54 m.
function oriel(k: Kit, painted: boolean) {
  const half = painted ? 0.795 : 0.746,
    radius = painted ? 0.604 : 0.592
  for (const s of [-1, 1]) {
    const point = (i: number, y: number, r: number): Point => {
      if (i === 0) return [0, y, r]
      const angle = ((i - 1) * Math.PI) / 10
      return [s * (half + r * Math.sin(angle)), y, r * Math.cos(angle)]
    }
    const band = (y: number, r: number, top: number, t: number, paint: string) => {
      for (let i = 0; i < 6; i++)
        quad(k, point(i, y, r), point(i + 1, y, r), point(i + 1, top, t), point(i, top, t), paint)
    }
    band(3.53, 0.276, 3.627, 0.443, '#b9b3a7')
    band(3.627, 0.443, 3.771, radius - 0.04, stone)
    band(3.771, radius - 0.04, 3.821, radius + 0.081, '#aaa798')
    band(3.821, radius + 0.081, 3.895, radius + 0.081, white)
    band(3.895, radius + 0.081, 3.932, radius + 0.008, stone)
    band(3.932, radius + 0.008, 4.025, radius, white)
    band(4.025, radius, 4.909, radius, painted ? 'glass:#8f999d' : 'glass:#a5b0b4')
    band(4.909, radius, 4.92, radius + 0.052, '#8c8880')
    band(4.92, radius + 0.052, 4.984, radius + 0.052, white)
    band(4.984, radius + 0.052, 5.807, radius + 0.025, painted ? 'glass:#c0cace' : 'glass:#87969d')
    band(5.807, radius + 0.025, 5.9, radius + 0.044, white)
    band(5.9, radius + 0.044, 5.965, radius + 0.115, '#c5c3ba')
    band(5.965, radius + 0.115, 6.045, radius + 0.115, white)
    band(6.045, radius + 0.115, 6.102, radius + 0.146, lead)
    // Cap the top and underside of each return with a fan. The flat
    // apices close against the uninterrupted wall behind the projection.
    for (const [y, r] of [
      [6.102, radius + 0.146],
      [3.53, 0.276],
    ]) {
      quad(k, [0, y, 0], [s * half, y, 0], point(1, y, r), point(0, y, r), lead)
      for (let i = 1; i < 6; i++) k.tri([s * half, y, 0], point(i, y, r), point(i + 1, y, r), lead)
    }
    k.box(s * half, 4.91, radius + 0.01, 0.142, 1.992, 0.117, white)
    k.box(s * (half + radius + 0.018), 4.91, 0.051, 0.107, 1.984, 0.114, white)
  }
  for (const x of [-half, 0, half]) {
    if (!x) k.box(0, 4.91, radius + 0.01, 0.162, 1.992, 0.117, white)
    for (const i of [-1, 1]) panel(k, x + i * 0.041, 4.916, radius + 0.073, 0.016, 1.865, '#bdb8ad')
    for (const y of [4.038, 5.794]) bevel(k, x, y, radius + 0.096, 0.191, 0.094, 0.031, white, stone, 0.016)
  }
}

// The dormer at 24/26 actually continues the wall through the gutter.
// Stop the cheek and roof planes inside the common slope (rise 2.43 / 4.10).
function attic(k: Kit, wall: string, painted: boolean) {
  const half = 1.211,
    top = 7.734,
    ridge = 8.714
  panel(k, 0, (eaves + top) / 2, 0.004, half * 2, top - eaves, wall)
  k.tri([-half, top, 0.004], [half, top, 0.004], [0, ridge, 0.004], wall)
  for (const s of [-1, 1]) {
    const x = s * half
    k.tri([x, eaves, 0.004], [x, top, 0.004], [x, top, -2.36], wall, [
      [0, eaves],
      [0, top],
      [2.36, top],
    ])
    quad(k, [0, ridge, 0.112], [x, top, 0.112], [x, top, -2.36], [0, ridge, -4.026], slate)
    quad(
      k,
      [0, ridge, 0.112],
      [x, top, 0.112],
      [x, top - 0.075, 0.112],
      [0, ridge - 0.075, 0.112],
      painted ? '#81574b' : lead
    )
    strip(k, 0, ridge - 0.073, x, top - 0.073, 0.09, 0.06, painted ? iron : stone)
    const cx = s * 0.506
    panel(k, cx, 6.978, 0.015, 0.776, 1.211, '#665e51')
    bevel(k, cx, 6.976, 0.051, 0.729, 1.16, 0.035, white, '#aba495', 0.023)
    panel(k, cx, 6.977, 0.055, 0.587, 1.029, painted ? 'glass:#839398' : 'glass:#c2cbcd')
    panel(k, cx, 6.977, 0.075, 0.034, 1.054, white)
    if (painted) {
      panel(k, cx, 7.008, 0.103, 0.647, 0.044, white)
      // Iron guard below each attic sash.
      for (const y of [6.441, 6.565]) panel(k, cx, y, 0.205, 0.769, 0.022, iron)
      for (let i = -3; i <= 3; i++) {
        const x = cx + i * 0.111
        panel(k, x, 6.502, 0.204, 0.013, 0.117, iron)
        if (Math.abs(i) === 3) k.box(x, 6.496, 0.104, 0.024, 0.026, 0.202, iron)
      }
    } else head(k, cx, 7.585, 0.767, 0.021, buff)
  }
  k.box(0, 6.342, 0.073, 1.955, 0.12, 0.208, stone)
  k.box(0, ridge + 0.022, -1.964, 0.122, 0.077, 4.116, painted ? '#92563d' : lead)
  if (painted) for (const x of [1.721, 1.97]) panel(k, x, 5.742, 0.012, 0.104, 0.151, iron)
}

function eavesRun(k: Kit, start: number, end: number, painted: boolean) {
  const w = end - start,
    x = (end + start) / 2,
    bricks = Math.floor(w / 0.193)
  panel(k, x, 6.217, 0.009, w, 0.196, painted ? '#cccac2' : '#a26c57')
  for (let i = 0; i < bricks; i++) {
    const u = start + ((i + 0.5) * w) / bricks
    panel(k, u, 6.222, 0.016, w / bricks - 0.011, 0.181, painted ? '#e2e1dc' : i % 3 ? '#a6684e' : '#af7359')
    if (i % 2 === 0) {
      // The upper face of each projecting header is buried in the bed
      // course. Keep the two shaded sides and exposed underside only.
      const shadow = painted ? '#ccc7b9' : '#844f38'
      const l = u - 0.055,
        r = u + 0.055
      panel(k, u, 6.226, 0.083, 0.11, 0.162, painted ? white : '#b3765b')
      for (const edge of [l, r])
        quad(k, [edge, 6.145, 0.015], [edge, 6.145, 0.083], [edge, 6.307, 0.083], [edge, 6.307, 0.015], shadow)
      quad(k, [l, 6.145, 0.015], [l, 6.145, 0.083], [r, 6.145, 0.083], [r, 6.145, 0.015], shadow)
    }
  }
  k.box(x, 6.334, 0.042, w - 0.014, 0.056, 0.155, painted ? stone : '#bf8c6a')
  k.box(x, 6.402, 0.116, w, 0.112, 0.185, iron)
}

function passageDormer(k: Kit) {
  const half = 0.998,
    eave = 7.866,
    ridge = 8.609
  const chalk = '#edeadf'
  bevel(k, 0, 7.227, -0.248, 1.978, 1.298, 0.053, chalk, stone)
  for (const i of [-1, 0, 1]) {
    const x = i * 0.609
    panel(k, x, 7.221, -0.231, 0.539, 1.115, 'glass:#8a9ca6')
    panel(k, x, 7.289, -0.213, 0.565, 0.056, chalk)
    panel(k, x, 7.221, -0.211, 0.025, 1.115, chalk)
  }
  k.box(0, 6.588, -0.242, 2.134, 0.115, 0.382, stone)
  k.tri([-half, eave, -0.296], [half, eave, -0.296], [0, ridge, -0.296], chalk)
  for (const s of [-1, 1]) {
    const x = s * half
    k.tri([x, 6.564, -0.288], [x, eave, -0.288], [x, eave, -2.578], slate, [
      [0, 0],
      [0, 1.302],
      [2.29, 1.302],
    ])
    quad(
      k,
      [0, ridge, -0.102],
      [x * 1.084, eave - 0.061, -0.102],
      [x * 1.084, eave - 0.061, -2.48],
      [0, ridge, -3.833],
      slate
    )
    k.box(x * 0.519, 8.222, -0.144, 1.389, 0.133, 0.137, chalk, 0, 0, -s * 0.643)
    // Slim, forked timber tracery set back behind the bargeboards.
    k.tri([0.053 * s, 7.948, -0.273], [x * 0.791, 7.948, -0.273], [0.053 * s, 8.5, -0.273], '#726c63')
    strip(k, 0, 7.905, s * 0.196, 8.105, -0.231, 0.047, chalk)
    strip(k, s * 0.196, 8.105, s * 0.31, 8.173, -0.231, 0.047, chalk)
    strip(k, s * 0.31, 8.173, s * 0.462, 8.197, -0.231, 0.047, chalk)
    strip(k, s * 0.054, 8.301, s * 0.274, 8.179, -0.234, 0.041, chalk)
  }
  k.box(0, 8.238, -0.19, 0.083, 0.833, 0.126, chalk)
  k.box(0, 8.659, -1.948, 0.113, 0.11, 3.785, lead)
  k.cyl(0, 8.786, -0.116, 0.033, 0.033, 0.406, iron, 6)
  k.cyl(0, 8.914, -0.116, 0.069, 0.069, 0.098, iron, 6)
}

function upperStorey(k: Kit, w: number, n: Front, wall: string) {
  if (n === 28) {
    eavesRun(k, -w / 2, w / 2, false)
    for (const s of [-1, 1]) {
      const x = s * 2.365
      k.at(x, 0, 0, 0, () => passageDormer(k))
      head(k, x, 5.623, 2.449, 0.034, buff)
      bevel(k, x, 4.871, 0.052, 2.456, 1.495, 0.047, white, '#928777', 0.029)
      for (const i of [-1.5, -0.5, 0.5, 1.5]) {
        const u = x + i * 0.586
        panel(k, u, 4.866, 0.063, 0.512, 1.336, s < 0 ? 'glass:#b7c4ca' : 'glass:#7a8c96')
      }
      panel(k, x, 5.077, 0.098, 2.332, 0.061, white)
      k.box(x, 4.077, 0.078, 2.634, 0.117, 0.252, stone)
      panel(k, x, 4.012, 0.015, 2.574, 0.033, '#877764')
    }
  } else {
    for (const s of [-1, 1])
      eavesRun(k, Math.min((s * w) / 2, s * 1.204), Math.max((s * w) / 2, s * 1.204), n === 24)
    if (n === 24) {
      // Paint has obscured most of the mortar on the raised gable.
      for (let i = 0; i < 64; i++) {
        const y = 3.595 + i * 0.078
        const width = y < 6.38 ? w - 0.01 : 2.416 * Math.min(1, (8.714 - y) / 0.98)
        panel(k, 0, y, 0.007, width, i % 4 ? 0.004 : 0.006, i % 5 ? '#cbcfce' : '#c2c4c3')
        // Where the paint has worn, short staggered joints read through.
        if (y < 6.2) {
          const x = 1.604 + ((i * 7) % 15) * 0.113
          panel(k, i % 2 ? x : -x, y + 0.039, 0.008, 0.007, 0.071, '#c5c7c8')
        }
      }
    }
    oriel(k, n === 24)
    attic(k, wall, n === 24)
  }
  const drain = 0.134 - w / 2
  k.cyl(drain, 4.927, 0.102, 0.052, 0.052, 2.853, iron, 6)
  for (const y of [3.743, 5.892]) k.box(drain, y, 0.079, 0.143, 0.047, 0.187, iron)
}

// The rear ends are visible obliquely from the path beyond the gardens.
// Retain the original openings, including both steps in the service wings.
// Lintels, drainage and the glazed door joinery are estimates.
function yard(k: Kit, w: number, n: Front) {
  const timber = n === 24 ? '#365048' : n === 26 ? '#484b48' : '#5c5041'
  const drain = w / 2 - 0.102
  k.box(0, eaves - 0.052, 0.035, w, 0.123, 0.162, iron)
  k.box(drain, 3.117, 0.062, 0.08, 6.505, 0.103, lead)
  for (const y of [0.477, 3.312, 5.812]) panel(k, drain, y, 0.12, 0.14, 0.051, iron)
  for (const s of [-1, 1]) {
    const x = s * w * 0.236
    k.box(x, 4.637, 0.038, 1.079, 1.523, 0.083, 'sash:#d9d2bf')
    k.box(x, 3.832, 0.064, 1.192, 0.099, 0.216, stone)
    panel(k, x, 5.475, 0.027, 1.24, 0.152, stone)
    panel(k, x, 5.403, 0.039, 1.175, 0.034, '#938579')
    panel(k, s * (w / 4 + 0.264), 0.088, 0.007, w / 2 - 0.53, 0.44, '#73685c')
  }
  k.box(0, 1.041, 0.032, 1.046, 2.355, 0.089, timber)
  panel(k, 0, 2.302, 0.035, 1.267, 0.172, stone)
  panel(k, 0, 1.564, 0.09, 0.862, 0.887, 'glass:#8a9695')
  panel(k, 0, 1.564, 0.107, 0.043, 0.914, timber)
  panel(k, 0, 1.576, 0.111, 0.877, 0.041, timber)
  bevel(k, 0, 0.565, 0.106, 0.822, 0.747, 0.029, timber, '#242629')
  panel(k, 0.431, 1.021, 0.112, 0.037, 0.149, '#b0a698')
  k.box(0.386, 1.056, 0.124, 0.155, 0.026, 0.057, '#b0a698')
}

export function millOrielShop(
  n: Front,
  front: Vec2,
  shop: (k: Kit, w: number) => void
): Pick<BuildingDetail, 'wall' | 'eaves' | 'roofRise' | 'roof' | 'extra' | 'facade'> {
  const wall = n === 24 ? 'enamel:#e4e6e5' : n === 26 ? 'stock:#cfc6b2' : 'stock:#d8cdb5'
  return {
    wall,
    eaves,
    roofRise: 0,
    roof: slate,
    // No 22 supplies the stack on the shared ridge with No 24.
    extra: paradeRoof(
      front,
      wall,
      slate,
      n === 24 ? undefined : (kit, p, yaw) => chimney(kit, p, yaw, n === 28)
    ),
    facade(k, { a, b, w }) {
      if (near(a, ...front)) {
        upperStorey(k, w, n, wall)
        shop(k, w)
      } else if (n === 28 && near(b, ...front)) {
        // Exposed brick flank down the passage. Keep the alley open.
        k.box(0, 6.303, 0.033, w, 0.132, 0.104, 'brick:#ab775f')
        k.box(w / 2 - 0.33, 3.24, 0.05, 0.087, 6.406, 0.113, iron)
        for (const y of [0.66, 3.08, 5.62]) k.box(w / 2 - 0.33, y, 0.063, 0.137, 0.049, 0.137, iron)
        panel(k, 0, 0.223, 0.006, w, 0.484, '#686259')
        strip(k, -w / 2, 3.793, 0.52, 3.566, 0.019, 0.031, iron)
        strip(k, 0.52, 3.566, w / 2, 3.912, 0.019, 0.031, iron)
      } else if (b[0] > a[0] && b[1] > a[1] && w > 2.7) yard(k, w, n)
      return true
    },
  }
}
