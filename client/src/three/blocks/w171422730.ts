import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// 69 Rock Road, east side. The regional fallback establishes the right-hand
// door and stepped silhouette. Here the screens have open holes, the long
// window heads stand back from the stonework and the garden has its own doors.
// Original plans and front, south and garden views, pp. 3–7, approved June 2017.
// https://friendsofrockroadlibrary.wordpress.com/wp-content/uploads/2014/10/rock_road_library4.pdf
// The mapped footprint is rectangular. Depths, light-well positions, colours,
// and divisions of the side windows are estimates. See also places/rockRoadGarden.
const brick = 'brick:#ebc8a7',
  dress = 'portland:#fff8eb',
  steel = 'enamel:#e8e6d9',
  frame = 'metal:#3b4040',
  glass = 'glass:#516673',
  deck = 4.16

/** Front Crittalls have larger centre panes. The garden lights have an even grid. */
function window(k: Kit, x: number, w: number, base: number, top: number, deco = false) {
  const y = (base + top) / 2,
    h = top - base
  k.box(x, y, 0.032, w + 0.09, h + 0.09, 0.072, frame)
  k.box(x, y, 0.073, w, h, 0.024, glass)
  for (const s of [-1, 1]) {
    k.box(x + (s * w) / 2, y, 0.101, 0.054, h + 0.048, 0.056, steel)
    k.box(x, y + (s * h) / 2, 0.105, w, 0.05, 0.057, steel)
    if (deco) k.box(x + s * (w / 2 + 0.106), y, 0.096, 0.164, h + 0.08, 0.24, dress)
  }
  for (const at of deco ? [-0.248, 0.248] : [-0.25, 0, 0.25])
    k.box(x + at * w, y, 0.102, 0.032, h, 0.045, steel)
  for (const at of deco ? [0.132, 0.32, 0.68, 0.868] : [0.2, 0.4, 0.6, 0.8])
    k.box(x, base + at * h, 0.106, w, 0.034, 0.05, steel)
  k.box(x, base - 0.108, 0.143, w + (deco ? 0.51 : 0.29), 0.151, 0.318, dress)
  k.box(x, top + 0.106, 0.09, w + (deco ? 0.38 : 0.21), 0.14, 0.24, deco ? dress : brick)
}

/** Diagonals stand above the actual roof, with daylight between them. */
function pierced(k: Kit, x: number, w: number) {
  for (const s of [-1, 1]) k.box(x + s * (w / 2 - 0.235), 4.53, -0.07, 0.47, 0.76, 0.3, brick)
  k.box(x, 4.268, -0.032, w, 0.216, 0.388, dress)
  const pitch = (w - 0.94) / 5
  for (let i = -2; i <= 2; i++)
    for (const s of [-1, 1])
      k.box(x + i * pitch, 4.607, -0.02, 0.068, 0.636, 0.155, dress, 0, 0, s * Math.atan(pitch / 0.48))
  k.box(x, 4.896, -0.02, w + 0.05, 0.154, 0.4, dress)
}

function entrance(k: Kit, x: number) {
  k.box(x, 1.47, 0.037, 1.782, 2.98, 0.096, frame)
  for (const s of [-1, 1]) {
    const jamb = x + s * 1.015
    k.box(jamb, 1.52, 0.117, 0.25, 3.04, 0.31, dress)
    k.box(jamb + s * 0.178, 1.64, 0.063, 0.104, 3.28, 0.215, dress)
    k.box(jamb, 0.217, 0.141, 0.308, 0.434, 0.362, 'stone:#bcb5a5')
    k.box(x + s * 0.42, 1.299, 0.09, 0.725, 1.766, 0.051, glass)
    k.box(x + s * 0.42, 0.246, 0.117, 0.708, 0.182, 0.051, 'metal:#817767')
    k.box(x + s * 0.107, 1.102, 0.17, 0.035, 0.41, 0.109, 'metal:#d0ba88')
  }
  k.box(x, 0.031, 0.132, 1.904, 0.11, 0.336, 'stone:#91897b')
  k.box(x, 3.137, 0.111, 2.289, 0.376, 0.33, dress)
  k.box(x, 3.384, 0.143, 2.563, 0.124, 0.446, dress)
  k.box(x, 2.61, 0.095, 1.624, 0.506, 0.039, glass)
  // Geometrical fanlight above the double doors.
  for (const centre of [-0.54, 0, 0.54])
    for (let j = 0; j < 4; j++) {
      const a = Math.PI / 4 + (j * Math.PI) / 2
      k.box(
        x + centre + Math.cos(a) * 0.183,
        2.61 + Math.sin(a) * 0.183,
        0.139,
        0.033,
        0.373,
        0.045,
        steel,
        0,
        0,
        a
      )
    }
}

function rockRoad(k: Kit, w: number) {
  const centre = 7.36,
    wing = (w - centre) / 2
  // The central face stands proud of both wings. Leave deep openings in
  // its face for the three high lights instead of glazing over a flat wall.
  k.box(0, 0.55, 0.117, centre, 1.31, 0.278, brick)
  k.box(0, 0.161, 0.159, centre + 0.043, 0.316, 0.247, 'brick:#bd967a')
  for (const s of [-1, 1]) {
    k.box(s * 3.143, 2.705, 0.117, 1.074, 3, 0.278, brick)
    k.box(s * 1.068, 2.705, 0.117, 0.406, 3, 0.278, brick)
    const x = (s * (centre + wing)) / 2
    pierced(k, x, wing)
    if (s < 0) window(k, x, 1.62, 1.26, 3.49)
    else entrance(k, x)
  }
  k.at(0, 0, 0.104, 0, () => {
    window(k, -1.98, 1.104, 1.34, 4.1, true)
    window(k, 0, 1.43, 1.34, 4.1, true)
    window(k, 1.98, 1.104, 1.34, 4.1, true)
  })
  k.box(0, 4.747, 0.013, centre, 1.18, 0.486, brick)
  k.box(0, 4.482, 0.109, centre + 0.137, 0.225, 0.433, dress)
  k.box(0, 4.333, 0.149, centre + 0.078, 0.069, 0.386, dress)
  k.box(0, 5.61, 0.022, 5.2, 0.548, 0.468, brick)
  for (const s of [-1, 1]) k.box(s * 3.14, 5.359, 0.011, 1.132, 0.112, 0.574, dress)
  k.box(0, 5.924, 0.02, 5.32, 0.112, 0.573, dress)
  k.box(0, 5.238, 0.28, 1.51, 0.518, 0.132, dress)
  k.sign(0, 5.238, 0.352, 1.17, 0.373, '1935', 'transparent', '#312e27', 0, {
    tracking: 0.15,
    weight: 700,
  })
  // Notice case by the entrance. Its contents vary.
  k.box(3.133, 2.095, 0.317, 0.783, 1.143, 0.139, frame)
  k.box(3.133, 2.095, 0.39, 0.704, 1.052, 0.025, 'metal:#736553')
  for (const s of [-1, 1]) {
    k.box(3.133 + s * 0.167, 2.307, 0.411, 0.264, 0.358, 0.018, s < 0 ? '#e6ddc9' : '#8fb3c1')
    k.box(3.133 + s * 0.167, 1.898, 0.411, 0.264, 0.358, 0.018, s < 0 ? '#cca366' : '#e4ddcd')
  }
}

const model: BuildingDetail = {
  id: 'w171422730',
  name: 'Rock Road Library',
  view: [1668.4, 1972.83, 1683.15, 1968.8, 2.72],
  wall: 'brick:#eac8a6',
  roof: 'metal:#787771',
  eaves: deck,
  roofRise: 0,
  facade(k, { w, yaw }) {
    if (Math.sin(yaw) < -0.95) {
      rockRoad(k, w)
      return true
    }
    k.box(0, 4.31, -0.1, w, 0.31, 0.26, brick)
    k.box(0, 4.5, -0.1, w + 0.038, 0.092, 0.345, dress)
    k.box(0, 0.146, 0.028, w, 0.307, 0.079, 'brick:#915946')
    if (w > 20) {
      // Three glazed elevations. The wall hard against the houses on the
      // north side stays blind. Only the front end has decorative banding.
      if (Math.cos(yaw) > 0) {
        for (const x of [-9.02, -5.5, -1.96, 1.58, 5.12, 8.66]) window(k, x, 2.082, 1.309, 3.654)
        k.box(3.6 - w / 2, 4.049, 0.039, 7.2, 0.16, 0.14, dress)
      }
      for (const s of [-1, 1]) k.cyl(s * (w / 2 - 0.408), 2.024, 0.092, 0.052, 0.052, 4.112, frame, 7)
    } else {
      // Crittall-style garden doors inserted in 2014.
      for (const x of [-4.441, -1.962, 4.441]) window(k, x, 1.764, 1.309, 3.654)
      window(k, 1.303, 2.232, 0.148, 3.654)
      k.box(1.303, 1.238, 0.131, 0.093, 2.216, 0.08, steel)
      k.box(1.303, 2.303, 0.138, 2.26, 0.091, 0.091, steel)
      for (const s of [-1, 1]) k.box(1.303 + s * 0.101, 1.04, 0.211, 0.044, 0.36, 0.09, frame)
    }
    return true
  },
  extra(k, { points: [a, , , d] }) {
    k.at((a[0] + d[0]) / 2, deck, (a[1] + d[1]) / 2, yawOf(d, a), () => {
      for (const z of [-5.04, -12.13, -19.22])
        for (const x of [-3.63, 0, 3.63]) {
          k.box(x, 0.186, z, 1.747, 0.39, 2.104, 'metal:#72746e')
          k.box(x, 0.407, z, 1.857, 0.09, 2.21, 'metal:#b6b9b5')
          k.box(x, 0.469, z, 1.676, 0.066, 2.023, 'glass:#adbfbe')
          k.box(x, 0.507, z, 0.067, 0.05, 2.057, steel)
        }
    })
  },
}
export default model
