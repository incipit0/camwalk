import { terrainHeight } from '@camwalk/shared'
import { fountain, marketPillars } from './CitySurface'
import { walkHeight } from './walkHeight'
import type { Kit } from './kit'

// Today's Market Hill conduit head. Cambridge's water supply here was
// disconnected in the 1960s. Four granite spurs flank the overgrown troughs.
function conduit(k: Kit) {
  const grey = 'stone:#c2c4c2',
    granite = 'stone:#adaeac',
    dark = 'stone:#85837b',
    moss = 'stone:#95957b'
  k.at(fountain[0], terrainHeight(...fountain), fountain[1], 0.12, () => {
    for (const [r, y, h] of [
      // The granite falls 15 cm at the northeast spur. Extend the
      // lowest course and the four feet down 7 cm, keeping the rim level.
      [2.25, -0.028, 0.289],
      [2.02, 0.177, 0.122],
      [1.56, 0.467, 0.449],
    ]) {
      k.cyl(0, y, 0, r, r, h, granite, 16)
    }
    k.cyl(0, 0.704, 0, 1.567, 1.56, 0.064, grey, 16)
    k.cyl(0, 0.742, 0, 1.237, 1.244, 0.049, '#342b24', 24)
    for (let i = 0; i < 4; i++)
      k.at(0, 0, 0, ((i + 0.5) * Math.PI) / 2, () => {
        k.box(0, -0.021, 1.87, 0.974, 0.313, 0.92, granite)
        k.box(0, 0.182, 1.73, 0.868, 0.116, 0.927, granite)
        k.box(0, 0.475, 1.574, 0.651, 0.485, 0.819, grey)
        k.box(0, 0.741, 1.574, 0.589, 0.051, 0.763, granite)
        k.cyl(0, 0.54, 1.532, 0.056, 0.056, 0.117, 'metal:#403d39', 12, Math.PI / 2, Math.PI / 4)
      })
    k.cyl(0, 0.889, 0, 0.403, 0.628, 0.275, dark, 12)
    k.cyl(0, 1.041, 0, 0.628, 0.416, 0.118, dark, 12)
    k.cyl(0, 1.124, 0, 0.689, 0.655, 0.062, granite, 12)
    k.cyl(0, 1.42, 0, 0.357, 0.421, 0.545, 'stone:#a29e8c', 16)
    k.cyl(0, 1.703, 0, 0.391, 0.378, 0.054, granite, 16)
    k.cyl(0, 1.85, 0, 0.237, 0.409, 0.26, moss, 16)
    k.cyl(0, 2.051, 0, 0.127, 0.262, 0.167, grey, 16)
    k.cyl(0, 2.18, 0, 0.114, 0.146, 0.104, moss, 12)
    k.ball(0, 2.258, 0, 0.129, 0.121, 0.129, grey)
    for (let i = 0; i < 8; i++)
      k.at(0, 0, 0, (i * Math.PI) / 4, () => {
        for (const s of [-1, 1]) k.rod(0, 1.49, 0.391, s * 0.151, 1.301, 0.397, 0.026, dark, 6)
        k.ball(0, 1.216, 0.394, 0.11, 0.065, 0.109, granite)
        k.ball(0, 1.189, 0.46, 0.05, 0.046, 0.054, dark)
      })
    for (let i = 0; i < 138; i++) {
      const r = 0.654 + ((i * 73) % 68) / 119,
        a = i * 2.39996,
        x = r * Math.sin(a),
        z = r * Math.cos(a)
      const y = 0.79 + 0.04 * Math.sin(a * 11)
      k.ball(x, y, z, 0.128, 0.108, 0.121, i % 2 ? '#466633' : '#6b772f')
      if (i % 4 === 0) continue
      const h = 0.09 + 0.037 * Math.cos(i * 0.35)
      k.rod(x, y, z, x + 0.025, y + h, z, 0.006, '#448741')
      k.ball(
        x + 0.025,
        y + h,
        z,
        0.047,
        0.04,
        0.043,
        ['#e48129', '#f3d544', '#6d4599', '#fff4d9'][Math.floor(i / 15) % 4]
      )
    }
  })
}

// Two separate royal cyphers stand alongside Great St Mary's churchyard.
function pillar(k: Kit, george: boolean) {
  const red = '#b11b1c'
  k.cyl(0, 0.178, 0, 0.264, 0.266, 0.428, 'metal:#201f1c', 24)
  k.cyl(0, 0.831, 0, 0.256, 0.256, 0.887, red, 24)
  k.cyl(0, 1.318, 0, 0.046, 0.306, 0.084, red, 24)
  for (const y of [0.395, 1.212, 1.239, 1.276])
    k.cyl(0, y, 0, y < 0.5 ? 0.267 : 0.295, y < 0.5 ? 0.267 : 0.295, 0.032, red, 24)
  k.box(0, 1.098, 0.255, 0.341, 0.123, 0.085, red)
  k.box(0, 1.12, 0.302, 0.335, 0.048, 0.044, red)
  k.box(0, 1.086, 0.301, 0.307, 0.039, 0.01, '#181718')
  k.box(0, 0.963, 0.236, 0.166, 0.177, 0.062, red)
  k.box(0, 0.966, 0.272, 0.144, 0.15, 0.012, '#ede6d4')
  for (const y of [0.93, 0.942, 0.959, 0.976, 1.008]) k.box(0, y, 0.28, 0.124, 0.005, 0.005, '#636164')
  k.sign(0, 0.642, 0.264, 0.132, 0.092, george ? 'G R' : 'E II R', red, '#f8b6a4')
}

// The small painted components of the Snowy Farr memorial share a cast
// metal half-bowl base. Placement follows the OSM artwork node.
function snowy(k: Kit) {
  const bronze = 'metal:#594535',
    coal = 'metal:#242220',
    white = '#f5f0db'
  k.cyl(0, 0.023, 0, 0.221, 0.161, 0.109, coal, 24)
  k.cyl(0, 0.134, 0, 0.337, 0.221, 0.145, coal, 24)
  k.cyl(0, 0.242, 0, 0.402, 0.337, 0.092, coal, 24)
  k.cyl(0, 0.338, 0, 0.451, 0.402, 0.126, coal, 24)
  k.cyl(0, 0.438, 0, 0.47, 0.451, 0.085, coal, 24)
  k.ball(-0.129, 0.926, -0.044, 0.267, 0.465, 0.235, bronze)
  k.ball(-0.104, 1.197, -0.021, 0.202, 0.236, 0.18, bronze)
  k.ball(-0.119, 0.557, 0.225, 0.213, 0.099, 0.106, bronze)
  k.ball(0.241, 0.665, 0.033, 0.137, 0.196, 0.137, '#e05413')
  k.rod(0.248, 0.673, 0.033, 0.32, 1.144, 0.024, 0.114, '#e05413', 14)
  k.ball(0.317, 1.131, 0.024, 0.112, 0.099, 0.115, '#e05413')
  k.ball(0.124, 1.33, 0.041, 0.13, 0.232, 0.122, '#c81825')
  k.ball(0.284, 1.442, 0, 0.136, 0.246, 0.139, white)
  k.cyl(0.286, 1.681, 0, 0.241, 0.241, 0.039, coal, 32)
  k.cyl(0.286, 1.899, 0, 0.137, 0.144, 0.415, coal, 24)
  k.cyl(0.286, 1.892, 0, 0.146, 0.146, 0.137, white, 24)
  for (let j = 0; j < 5; j++) {
    const a = (j * 2 * Math.PI) / 5
    k.ball(0.286 + 0.174 * Math.cos(a), 1.73, 0.174 * Math.sin(a), 0.059, 0.048, 0.055, bronze)
  }
  k.ball(0.278, 2.185, 0, 0.169, 0.109, 0.097, white)
  k.ball(0.125, 2.267, 0, 0.083, 0.076, 0.076, white)
  for (const s of [-1, 1]) k.cyl(0.127, 2.331, s * 0.047, 0.004, 0.029, 0.039, white, 8)
  k.rod(0.378, 2.178, 0, 0.551, 1.752, 0.021, 0.024, white)
}
export function marketStonework(k: Kit) {
  conduit(k)
  marketPillars.forEach(([x, z], i) => k.at(x, walkHeight(x, z), z, 1.2, () => pillar(k, i === 0)))
  k.at(135.39, terrainHeight(135.39, -115.27), -115.27, -0.54, () => snowy(k))
}
