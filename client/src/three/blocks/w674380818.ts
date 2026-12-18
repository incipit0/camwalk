import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { cream, crest, dome, frame, gault, octagon, tilework, timberTree } from '../regional/centralMosque'
import type { BuildingDetail } from './types'
import { pale, near } from './regionalDetails'

// Mill Road, north side. The prayer hall turns ~17 degrees from the portico.
// MBA media pack pp.10, 13, 18–20, 41–44. Compare the 2019 photos with
// April 2026 for the later inscription on the entrance fascia.
// https://cambridgecentralmosque.org/wp-content/uploads/2021/10/Cambridge-Mosque-Press-Pack-v1.pdf
// https://atlive-wp.s3.eu-west-2.amazonaws.com/wp-content/uploads/Marks-Barfield-Cambridge-Mosque-drawings-AT.pdf
// https://www.blumer-lehmann.com/dam/jcr%3Abafa75c4-6040-40e4-bace-4a89e65fbeaf/2019-07-aj-the%20architects-journal-definding-the-english-mosque.pdf#page=7
// https://www.blumer-lehmann.com/en/references/referencetimber-mosque-made-of-timber-cambridge-mosque.html
// https://www.google.com/maps/@?api=1&map_action=pano&pano=3-INwE-MO5tGf-CgGyGduw&heading=14.47&pitch=5
// https://faculty.ksu.edu.sa/sites/default/files/ICMA3-Kuwait-Research%20Book.pdf#page=213

const streetYaw = Math.atan2(-8, 31.4)
const hallYaw = Math.atan2(-14, 22.8)
const copper = 'metal:#ad684a'
const glass = 'glass:#66747b'

function entrance(k: Kit) {
  const w = 16.2
  // Inner lobby, benches, timber-lined jambs, then the glazed outer line.
  k.box(0, 3, -3.165, w, 6.068, 0.15, '#534332')
  k.box(0, 2.69, -3.035, w - 1, 5.42, 0.148, 'glass:#536476')
  k.box(0, 2.74, -2.924, w - 1, 0.104, 0.104, '#b68a5d')
  k.box(0, 1.21, -2.88, 3.321, 2.424, 0.067, '#534332')
  for (const x of [-0.792, 0.792]) {
    k.box(x, 1.204, -2.83, 1.473, 2.253, 0.075, 'glass:#9c957b')
    k.box(x, 1.049, -2.74, 1.426, 0.049, 0.139, '#cca367')
  }
  for (const s of [-1, 1]) {
    k.box(s * (w / 2 - 0.078), 3, -1.62, 0.17, 6.16, 3.3, '#936d4b')
    k.box(s * 4.05, 3, -2.617, 0.425, 6.08, 0.415, '#b68a5d')
    k.box(s * 3.635, 4.882, -2.61, 0.126, 2.35, 0.326, '#c79763', 0, 0, s * 0.39)
    k.box(s * 4.465, 4.882, -2.61, 0.126, 2.35, 0.326, '#c79763', 0, 0, -s * 0.39)
    for (const y of [0.134, 0.45, 0.772]) k.box(s * 5.78, y, -1.934, 3.07, 0.087, 0.443, '#af8059')
    for (let j = 0; j <= 5; j++) k.box(s * (4.267 + j * 0.605), 0.41, -1.93, 0.052, 0.774, 0.389, '#94603c')
  }
  for (let j = -4; j <= 4; j++) {
    k.box(j * 1.64, 2.704, -2.924, 0.096, 5.413, 0.105, '#896d50')
    if (j % 2) k.box(j * 1.64, 5.865, -1.52, 0.51, 0.028, 0.24, '!#ffe5bb')
  }
  k.box(0, 6.003, -1.61, w, 0.26, 3.395, '#a98a61')
  k.box(0, 3, 0.028, w, 6.056, 0.031, 'plateGlass:#afbbc0')
  for (let j = -6; j <= 6; j++) {
    const x = j * 1.35
    k.box(x, 3.01, 0.057, 0.078, 6.125, 0.163, frame)
    if (Math.abs(j) < 2) {
      k.box(x, 1.175, 0.119, 0.12, 2.368, 0.094, frame)
      for (const s of [-1, 1]) {
        const u = x + s * 0.128
        k.box(u, 1.146, 0.256, 0.036, 1.08, 0.041, '#e3b369')
        for (const y of [0.695, 1.588]) k.box(u, y, 0.199, 0.031, 0.04, 0.147, frame)
      }
    }
  }
  for (const [y, h] of [
    [0.083, 0.173],
    [2.39, 0.128],
    [5.829, 0.116],
  ])
    k.box(0, y, 0.082, w, h, 0.152, frame)
  for (let j = -5; j <= 4; j++) k.box(j * 1.35 + 0.676, 1.362, 0.117, 1.103, 0.023, 0.012, '#cfb583')
}

function atrium(k: Kit) {
  k.box(0, 6.42, -12.135, 32.403, 0.65, 24.298, '#ffeeda')
  k.box(0, 6.801, -12.212, 32.294, 0.141, 24.203, '#807565')
  k.box(0, 3.024, -24.11, 32.337, 6.194, 0.31, gault)
  // The outer classrooms and café return to meet the three rows of four
  // rooflights. The first four portals are open to the garden.
  for (const x of [-12.15, -4.05, 4.05, 12.15]) {
    k.at(x, 0, -4.05, 0, () => timberTree(k))
    for (const z of [-4.05, -12.15, -20.25]) {
      k.box(x, 7.067, z, 3.724, 0.566, 3.732, '#998b76')
      k.box(x, 7.353, z, 3.496, 0.091, 3.539, 'metal:#7e8889', -0.021)
    }
  }
  for (let j = -1; j <= 1; j++) k.box(j * 8.1, 7.035, -12.86, 2.395, 0.397, 20.968, 'metal:#445156')
  k.at(0, 0, -8.1, 0, () => entrance(k))
  for (const s of [-1, 1]) {
    k.at(s * 12.15, 0, -8.143, 0, () => {
      k.box(0, 3, -0.17, 8.099, 6.21, 0.34, gault)
      tilework(k, 8.1, 6.053)
      for (const x of [-2.37, 2.37]) {
        k.box(x, 1.32, 0.066, 2.259, 2.694, 0.096, frame)
        k.box(x, 1.288, 0.124, 2.083, 2.581, 0.03, glass)
        k.box(x, 1.317, 0.146, 0.078, 2.63, 0.114, frame)
      }
      octagon(k, 0, 4.556, 0.477)
    })
    // The solid upper walls have a glazed ribbon underneath. Their slight
    // splay follows the surveyed corners on the passage sides.
    const tail = s === 1 ? 0.558 : -0.135
    const extent = s === 1 ? 16.044 : 24.26
    k.at(s * 16.19 + tail / 2, 0, -extent / 2, (s * Math.PI) / 2 + Math.atan2(-tail, extent), () => {
      k.box(0, 4.565, -0.192, extent, 4.085, 0.39, gault)
      k.at(0, 2.532, 0, 0, () => tilework(k, extent, 4.06))
      k.box(0, 1.194, -0.175, extent, 2.659, 0.229, frame)
      k.box(0, 1.234, -0.046, extent - 0.33, 2.462, 0.037, glass)
      const n = Math.round(extent / 1.317)
      for (let j = 0; j <= n; j++)
        k.box((extent - 0.139) * (j / n - 0.5), 1.223, -0.038, 0.121, 2.609, 0.137, frame)
      k.box(0, 2.526, -0.14, extent, 0.163, 0.408, cream)
      crest(k, extent, 6.677)
    })
    if (s === 1) {
      k.box(16.193, 5.129, -20.19, 0.331, 3.277, 8.328, gault)
      k.box(16.41, 6.386, -11.86, 0.586, 0.612, 8.593, cream)
      k.box(16.362, 4.989, -16.262, 0.869, 3.154, 0.329, gault)
    }
    // Corten-toned folded fascia and raised central crown.
    k.box(10.367 * s, 6.615, -0.09, 11.674, 0.684, 0.245, copper)
    k.box(10.367 * s, 6.134, -0.09, 11.674, 0.274, 0.241, cream)
    k.box(4.827 * s, 7.011, -0.044, 0.577, 0.739, 0.206, copper)
    for (let j = 0; j < 10; j++) k.box((5.271 + j * 1.137) * s, 6.605, 0.035, 0.023, 0.676, 0.025, '#854c35')
  }
  k.box(0, 6.696, -0.048, 9.097, 1.326, 0.394, '#644837')
  k.box(0, 7.41, -0.005, 10.233, 0.64, 0.326, copper)
  k.box(0, 7.108, 0.151, 9.067, 0.084, 0.119, frame)
  k.sign(
    0,
    6.576,
    0.16,
    8.79,
    0.917,
    'إنني أنا الله لا إله إلا أنا فاعبدني وأقم الصلاة لذكري',
    'transparent',
    '#efca76',
    0,
    { font: '"Noto Kufi Arabic",Tahoma,Arial,sans-serif', height: 0.697, weight: 600, raised: true }
  )
}

function prayerHall(k: Kit) {
  // 31.7 m clear between the inner faces. Allow for the lining, timber
  // frame and external cladding within the mapped outer walls.
  k.box(0, 5.769, 0, 32.555, 4.614, 32.342, gault)
  k.box(0, 8.075, 0, 32.59, 0.174, 32.354, '#938472')
  for (let turn = 0; turn < 4; turn++) {
    const side = turn % 2 !== 0,
      w = side ? 32.349 : 32.566,
      d = side ? 16.28 : 16.172
    k.at(0, 0, 0, (turn * Math.PI) / 2, () =>
      k.at(0, 0, d, 0, () => {
        k.box(0, 6.011, -0.101, w, 4.473, 0.211, gault)
        const base = turn === 2 ? 6.552 : 3.501
        k.at(0, base, 0, 0, () => tilework(k, w, 8.304 - base))
        if (turn === 1 || turn === 3) for (let j = -1; j <= 1; j++) octagon(k, j * 8.1, 6.811, 0.523)
        crest(k, w, 8.259)
      })
    )
  }
  for (const x of [-12.15, -4.05, 4.05, 12.15]) {
    for (const z of [-12.15, -4.05, 4.05, 12.15]) {
      const small = x > 0 && Math.abs(z) < 8,
        w = small ? 2.245 : 3.627
      k.box(x, 8.604, z, w, 0.944, w, '#a69376')
      k.box(x, 9.085, z, w + 0.189, 0.168, w + 0.189, frame)
    }
  }
  k.at(8.1, 0, 0, 0, () => dome(k))
  // The second, shorter portico faces the gardens behind the mosque.
  k.at(0, 0, -24.441, Math.PI, () => {
    k.box(0, 6.342, -4.145, 26.764, 0.49, 8.243, cream)
    k.box(0, 6.624, -4.169, 26.533, 0.119, 8.072, '#778371')
    for (const s of [-1, 1]) {
      k.at(s * 4.05, 0, -4.05, 0, () => timberTree(k, true))
      k.box(10.721 * s, 4.79, -4.143, 5.326, 2.66, 8.234, gault)
      k.box(s * 8.196, 3.026, -4.066, 0.2, 6.187, 8.157, gault)
      k.at(10.721 * s, 0, 0, 0, () => {
        tilework(k, 5.304, 6.075, 0.043)
        octagon(k, 0, 4.518, 0.498)
      })
    }
    k.box(0, -0.086, -4.128, 16.199, 0.216, 8.177, 'portland:#c5b9a8')
    k.box(0, 3.024, -7.945, 16.235, 6.174, 0.18, glass)
    for (let j = -6; j <= 6; j++) k.box(j * 1.35, 3.012, -7.841, 0.102, 6.173, 0.128, frame)
    for (const y of [0.089, 2.448, 5.888]) k.box(0, y, -7.81, 16.157, 0.134, 0.15, frame)
  })
}

function serviceBay(k: Kit, x: number, door: boolean) {
  const h = door ? 2.447 : 1.663,
    y = door ? 1.18 : 1.724
  k.box(x, y, 0.066, 1.531, h + 0.207, 0.14, cream)
  k.box(x, y, 0.138, 1.326, h, 0.07, frame)
  k.box(x, y, 0.177, 1.18, h - 0.129, 0.027, glass)
  k.box(x, y, 0.198, 0.059, h, 0.097, frame)
  k.box(x, y + h * 0.232, 0.209, 1.275, 0.069, 0.091, frame)
}

// Move only the backing walls behind the two open porticoes. The cover,
// end walls and external columns use the original measured footprint.
function insetRear(x: number, d: number): Vec2 {
  return [
    2401.5 + x * Math.cos(hallYaw) + d * Math.sin(hallYaw),
    707.8 - x * Math.sin(hallYaw) + d * Math.cos(hallYaw),
  ]
}

const model: BuildingDetail = {
  id: 'w674380818',
  name: 'Cambridge Central Mosque',
  view: [2369, 801, 2377, 770, 4.08],
  eaves: 3.5,
  roofRise: 0,
  wall: gault,
  roof: '#8d7e70',
  shell(b) {
    const points = b.points.slice()
    const recess = (i: number, j: number, t: number): Vec2 => [
      points[i][0] * (1 - t) + points[j][0] * t,
      points[i][1] * (1 - t) + points[j][1] * t,
    ]
    points[0] = recess(0, 1, 11.64 / 16.034)
    points[16] = recess(16, 15, 11.64 / 37.643)
    points.splice(8, 0, insetRear(8.1, 0), insetRear(8.1, 8.114), insetRear(-8.1, 8.114), insetRear(-8.1, 0))
    return { ...b, points }
  },
  extra(k) {
    k.at(2371.5, 0, 776.6, streetYaw, () => {
      atrium(k)
      k.box(0, -0.086, -5.683, 32.136, 0.216, 11.362, 'portland:#c5b9a8')
      // Centre of the mapped circular garden path and four quarter beds.
      k.cyl(-0.2, 0.16, 6.76, 1.24, 1.16, 0.35, pale, 32)
      k.cyl(-0.2, 0.339, 6.76, 1.067, 1.067, 0.033, 'glass:#6c898c', 32)
      for (const s of [-1, 1])
        for (const z of [3.8, 10.11]) {
          for (const u of [4.17, 11.67]) {
            const x = s * u - 0.17
            k.box(x, 0.088, z, 5.24, 0.19, 2.74, pale)
            k.box(x, 0.191, z, 5.01, 0.122, 2.55, 'grass:#576633')
            for (let j = -4; j <= 4; j++)
              k.ball(
                x + j * 0.531,
                0.354,
                z + 0.4 * Math.sin(3 * j + x),
                0.505,
                0.24 + 0.09 * Math.cos(x + j),
                0.641,
                j % 2 ? '#678042' : '#495c31'
              )
          }
        }
    })
    k.at(2371.5, 0, 776.6, hallYaw, () => {
      k.at(-10.478, 0, -49.86, 0, () => prayerHall(k))
    })
  },
  facade(k, { a, w }) {
    // Low ancillary ranges between the two grids. Plain, punched openings
    // on the domestic returns and diamond vents on the service wall.
    const east = near(a, 2399.2, 767)
    const west = near(a, 2380.3, 701.1)
    const qibla = near(a, 2403.4, 735.8)
    const passage = near(a, 2365.4, 736.2)
    if (
      east ||
      west ||
      qibla ||
      passage ||
      near(a, 2391.7, 765.2) ||
      near(a, 2366.4, 723.5) ||
      near(a, 2387.1, 705.6)
    ) {
      tilework(k, w, 3.528)
      k.box(0, 3.532, -0.063, w + 0.067, 0.146, 0.36, cream)
      if (east) {
        for (let j = -2; j <= 2; j++) octagon(k, j * 1.789, 0.873, 0.579, 4)
        serviceBay(k, w / 2 - 2.811, true)
        serviceBay(k, 2.848 - w / 2, false)
      } else if (west) {
        for (let j = -2; j <= 2; j++) serviceBay(k, j * 4.277, j === 0)
      } else if (passage) {
        for (let j = -1; j <= 1; j++) serviceBay(k, j * 3.885 - 4.941, j === 0)
      } else if (!qibla) serviceBay(k, 0, false)
    }
    return true
  },
}

export default model
