import type { BuildingDetail } from './types'
import type { Kit } from '../kit'
import { arch, ivory, lead, pale, rainPipe, sans, sash } from '../AndrewWest'

// The former Post Office at 9–11. The five dormers and contrasting red
// dressings identify it from both main directions of approach.
// https://www.geograph.org.uk/photo/4221126
// https://www.geograph.org.uk/photo/7481457
// https://britishpostofficearchitects.weebly.com/1934---st-andrews-street.html
// Window spacing, recess depths and the branch interior are estimates.
const limestone = 'portland:#e5d9bf',
  brick = 'stock:#bcaa95',
  red = 'brick:#d89b7e'
const ink = '#0b386e'
function badge(k: Kit, x: number, y: number, z: number, yaw: number) {
  k.at(x, y, z, yaw, () => {
    const blue = '#3f92c9'
    k.ball(0, 0, 0, 0.133, 0.148, 0.024, blue)
    for (const s of [-1, 1]) {
      k.tri([s * 0.042, 0.039, 0.002], [s * 0.205, 0.156, 0.002], [s * 0.162, -0.091, 0.002], blue)
      k.tri([s * 0.12, -0.011, 0.002], [0, -0.221, 0.002], [0, 0.072, 0.002], blue)
    }
  })
}
export default {
  id: 'w1039074775',
  name: 'Barclays',
  aliases: [
    '9–11 St Andrew’s Street',
    '9 St Andrew’s Street',
    '10 St Andrew’s Street',
    '11 St Andrew’s Street',
    '9-11 Saint Andrew’s Street',
    'Barclays Bank',
    'Former Head Post Office',
  ],
  view: [347.42, -65.26, 338.38, -60.57, 4.74],
  wall: brick,
  roof: 'slate:#924f39',
  facade(k, { w, h, yaw }) {
    if (Math.sin(yaw) < 0.85 || w < 15) return false
    const bay = w / 5
    const office = 'metal:#624c37'
    k.box(0, 2.166, 0.037, w, 4.332, 0.098, limestone)
    for (let i = -2; i <= 2; i++) {
      const x = i * bay
      // Rusticated stone piers continue across both side bays above doors.
      const end = Math.abs(i) === 2
      for (const side of [-1, 1]) {
        const width = end ? 0.654 : 0.473
        const px = x + (side * (bay - width)) / 2
        for (let j = 0; j < 9; j++) k.box(px, 0.627 + 0.386 * j, 0.147, width, 0.359, 0.213, limestone)
        k.box(px, 0.196, 0.156, width, 0.395, 0.259, 'stone:#898173')
        k.box(px, 2.636, 0.198, width, 0.123, 0.273, pale)
      }
      if (end) {
        k.box(x, 1.32, 0.114, 1.958, 2.648, 0.048, 'cafeWindow:#574f44')
        k.box(x, 1.32, 0.151, 1.958, 2.648, 0.011, 'plateGlass:#5a7072')
        for (const s of [-1, 0, 1]) k.box(x + s * 0.948, 1.27, 0.159, 0.062, 2.531, 0.062, office)
        for (const s of [-1, 1]) {
          k.rod(x + s * 0.169, 0.798, 0.223, x + s * 0.169, 1.391, 0.223, 0.027, 'metal:#bcb8a1')
          k.box(x + s * 0.454, 0.167, 0.173, 0.918, 0.115, 0.052, office)
        }
        k.box(x, 2.16, 0.164, 1.944, 0.093, 0.087, office)
        k.box(x, 0.084, 0.158, 1.958, 0.121, 0.316, 'stone:#948774')
        k.box(x, 2.661, 0.154, 1.942, 0.136, 0.191, pale)
        k.box(x, 3.01, 0.102, 1.942, 0.566, 0.039, 'glass:#3d4546')
        k.box(x, 3.346, 0.178, 2.047, 0.128, 0.251, pale)
        k.box(x, 3.795, 0.151, 2.012, 0.73, 0.209, limestone)
        k.box(x, 3.739, 0.267, 0.335, 0.45, 0.107, pale)
        k.ball(x, 3.764, 0.322, 0.117, 0.143, 0.066, 'stone:#b5a98d')
      } else {
        const r = (bay - 0.937) / 2
        // Carry the same room into the arch head. Small wayfinding decals
        // and a second pane pick up the reflections of the passing street.
        k.box(x, 1.991, 0.119, r * 2, 3.149, 0.043, 'cafeWindow:#51504d')
        k.box(x, 1.991, 0.151, r * 2, 3.149, 0.011, 'plateGlass:#5a7072')
        for (const y of [0.959, 1.435]) {
          for (let j = -7; j <= 7; j++) k.box(x + j * 0.142, y, 0.166, 0.044, 0.044, 0.013, '#aeb9b6')
        }
        k.box(x, 0.237, 0.165, r * 2, 0.476, 0.278, 'stone:#a59c8f')
        k.box(x, 0.529, 0.206, r * 2, 0.121, 0.34, pale)
        k.box(x, 2.604, 0.173, r * 2, 0.076, 0.082, office)
        arch(k, x, 2.617, r, 0.963, 0.305, limestone, limestone)
        for (const s of [-1, 1]) k.box(x + s * (r - 0.031), 1.581, 0.164, 0.063, 2.084, 0.147, office)
        k.box(x, 3.721, 0.204, 0.304, 0.323, 0.194, pale)
      }
      // Pediments on the three centre sashes.
      sash(k, x, 6.089, 1.311, 2.65, 3)
      k.box(x, 7.571, 0.18, 1.958, 0.156, 0.286, limestone)
      for (const s of [-1, 1]) {
        k.box(x + s * 0.82, 6.099, 0.145, 0.226, 2.872, 0.213, limestone)
        k.box(x + s * 0.82, 7.413, 0.193, 0.262, 0.176, 0.302, pale)
      }
      if (!end) {
        k.tri([x - 1.025, 7.628, 0.23], [x + 1.025, 7.628, 0.23], [x, 8.064, 0.23], limestone)
        for (const s of [-1, 1]) k.box(x + s * 0.521, 7.851, 0.222, 1.174, 0.112, 0.279, pale, 0, 0, -s * 0.395)
      }
      for (const [y, wh] of [
        [10.049, 2.061],
        [14.107, 1.705],
      ]) {
        k.box(x, y, 0.056, 1.782, wh + 0.632, 0.105, red)
        k.box(x, y + wh * 0.5 + 0.158, 0.094, 0.275, 0.328, 0.153, limestone)
        k.at(x, 0, 0.07, 0, () => sash(k, 0, y, 1.227, wh, 3))
      }
      const copper = 'metal:#658078'
      k.box(x, h + 0.743, -1.078, 1.49, 1.654, 1.526, copper)
      k.box(x, h + 1.564, -1.069, 1.784, 0.12, 1.751, lead)
      k.at(x, h + 0.78, -0.332, 0, () => sash(k, 0, 0, 1.014, 1.188, 3, lead))
    }
    k.box(0, 4.351, 0.162, w, 0.155, 0.38, limestone)
    k.box(0, 4.506, 0.221, w, 0.113, 0.467, pale)
    k.box(0, 12.089, 0.149, w, 0.194, 0.361, pale)
    k.box(0, 12.296, 0.165, w, 0.248, 0.429, limestone)
    k.box(0, h - 0.133, 0.129, w, 0.227, 0.392, limestone)
    rainPipe(k, w / 2 - 0.068, h, 4.462)
    k.sign(0.269, 4.024, 0.311, 3.063, 0.547, 'BARCLAYS', 'transparent', ink, 0, {
      ...sans,
      height: 0.947,
      weight: 800,
      raised: true,
    })
    badge(k, -1.393, 4.044, 0.302, 0)
    const blade = -w / 2 + 0.976
    k.box(blade, 3.949, 0.54, 0.061, 0.079, 0.735, lead)
    k.cyl(blade, 3.793, 0.876, 0.424, 0.424, 0.116, ink, 24, 0, 0, Math.PI / 2)
    for (const s of [-1, 1]) badge(k, blade + s * 0.062, 3.802, 0.876, (s * Math.PI) / 2)
    return true
  },
} satisfies BuildingDetail
