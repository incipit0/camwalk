import type { BuildingDetail } from './types'
import type { Kit } from '../kit'

// Cherry Tree Court and the Trinity Hall music room. The splayed return has
// four high timber lights, with a largely blind flank alongside the lane.
// https://www.johngellisarchitect.com/architecture/trinity-hall-music-room-cambridge-england
const stock = 'stock:#f2c690',
  timber = '#733f28',
  sill = 'stone:#ab9277'

function ribbon(k: Kit, x: number, w: number, y: number, h: number, n: number) {
  k.box(x, y, 0.073, w, h, 0.096, 'glass:#8f856e')
  k.box(x, y + h * 0.354, 0.122, w, h * 0.292, 0.016, '#c0ad8c')
  for (let i = 0; i <= n; i++) k.box(x + w * (i / n - 0.5), y, 0.164, 0.11, h + 0.063, 0.169, timber)
  k.box(x, y - h / 2, 0.15, w + 0.15, 0.087, 0.305, sill)
  k.box(x, y + h / 2, 0.167, w + 0.28, 0.158, 0.413, timber)
  k.box(x, y + h / 2 + 0.095, 0.24, w + 0.32, 0.082, 0.506, '#502d21')
}

export default {
  id: 'w165737335',
  name: 'Trinity Hall · Cherry Tree Court',
  view: [-173.02, -242.92, -162.6, -238.97, 3.093],
  wall: stock,
  roof: 'slate:#be967a',
  facade(k, { w, h, x, z }) {
    if (w > 10 && x < -164 && z < -233) {
      ribbon(k, -1.019, 7.139, 4.255, 1.388, 4)
      k.box(-1.019, 5.688, 0.205, 7.33, 0.101, 1.83, 'slate:#b9957a', 0.823)
      k.box(-1.019, 6.39, -0.28, 6.77, 0.156, 0.7, sill)
      k.box(0, 0.115, 0.041, w, 0.256, 0.157, 'stock:#805738')
      k.box(-w / 2 + 0.677, 1.387, 0.057, 0.101, 0.144, 0.131, 'metal:#363632')
      k.box(w / 2 - 3.01, 1.418, 0.193, 5.879, 2.848, 0.477, stock)
      k.box(w / 2 - 3.01, 2.888, 0.196, 5.981, 0.089, 0.553, 'stone:#635642')
      for (let i = 0; i < 21; i++)
        k.box(w / 2 - 0.131 - i * 0.151, 1.418, 0.432, 0.143, 2.857, 0.107, 'wood:#8f6750')
      return true
    }
    if (w < 28 || z > -235 || x < -151) return false
    k.box(0, 0.081, 0.069, w, 0.191, 0.169, 'stock:#ac8056')
    k.box(0, h - 0.116, 0.124, w, 0.261, 0.371, '#654335')
    ribbon(k, w / 2 - 1.192, 2.315, 4.24, 1.391, 2)
    ribbon(k, -0.077, 22.2, h - 0.84, 1.228, 17)
    k.box(w / 2 - 2.45, 2.906, 0.181, 1.108, 0.155, 0.466, 'stone:#817563')
    // A row of louvres above the service entrance and its tiled reveal.
    for (let i = 0; i < 13; i++) {
      const u = w / 2 - 3.162 - i * 0.462
      k.box(u, 1.911, 0.041, 0.216, 1.532, 0.079, '#584332')
      k.box(u - 0.084, 1.911, 0.105, 0.087, 1.496, 0.188, stock)
      k.box(u, 2.658, 0.071, 0.253, 0.075, 0.213, '#665243')
    }
    k.box(w / 2 - 5.651, 4.254, 0.059, 0.226, 1.684, 0.137, '#422c1e')
    k.box(w / 2 - 10.625, 1.323, 0.047, 3.247, 2.688, 0.139, '#38251a')
    for (let i = -8; i <= 8; i++)
      k.box(w / 2 - 10.625 + i * 0.184, 1.309, 0.12, 0.169, 2.642, 0.037, i % 3 ? '#724a35' : '#7c5138')
    for (const s of [-1, 1]) {
      k.box(w / 2 - 10.625 + s * 1.579, 1.309, 0.163, 0.134, 2.642, 0.064, '#462f21')
      k.rod(
        w / 2 - 10.625 + s * 0.123,
        0.896,
        0.204,
        w / 2 - 10.625 + s * 0.123,
        1.314,
        0.204,
        0.027,
        'metal:#b88750'
      )
    }
    k.box(w / 2 - 10.625, 2.709, 0.16, 3.399, 0.106, 0.386, '#563828')
    ribbon(k, w / 2 - 13.113, 1.238, 4.44, 3.171, 2)
    // The boundary here predates the modern buildings.
    const span = w - 14.27
    k.box(-w / 2 + span / 2, 1.331, 0.133, span, 2.672, 0.29, 'rubble:#b9a88b')
    k.box(-w / 2 + span / 2, 2.716, 0.173, span, 0.096, 0.342, 'stone:#796b54')
    for (const u of [-w / 2 + 0.277, -w / 2 + span - 0.277]) {
      k.box(u, 1.727, 0.138, 0.571, 3.457, 0.31, stock)
      k.box(u, 3.468, 0.184, 0.648, 0.143, 0.448, sill)
    }
    return true
  },
} satisfies BuildingDetail
