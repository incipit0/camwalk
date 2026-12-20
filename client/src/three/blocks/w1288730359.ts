import { streetThreshold } from '../coreFrontage'
import type { Kit } from '../kit'
import type { BuildingDetail, Elevation } from './types'

// West elevation, looking south towards the tunnel under 9 Market Street.
// The 2016 appraisal shows pale Gault with paired sashes set in red arches.
// The earlier view shows the awnings, tile strips and glass doors.
// https://greatercambridgeplanning.org/media/1521/historic-core-appraisal-2016-market-passage.pdf#page=1
// https://theedkins.co.uk/jo/walks/lamarket2b.jpg
// https://tabouche.co.uk/
const id = 'w1288730359'
const ivory = '#ede1c8'
const bronze = '#856e49'
const frame = '#625549'
const sides = [-1, 1]

function upper(k: Kit, face: Elevation, x: number, width: number) {
  const y = face.h - 2.641
  const h = 1.739
  const brick = 'brick:#cb7453'
  k.box(x, y + h / 2, 0.064, width, h + 0.04, 0.056, brick)
  const top = y + h
  const half = width / 2
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 10
    const b = ((i + 1) * Math.PI) / 10
    k.tri(
      [x, top, 0.091],
      [x + half * Math.cos(a), top + 0.48 * Math.sin(a), 0.091],
      [x + half * Math.cos(b), top + 0.48 * Math.sin(b), 0.091],
      i % 2 ? '#b8694d' : '#c87652'
    )
  }
  for (const side of sides) {
    const u = x + side * 0.25 * width
    k.box(u, y + h / 2, 0.107, half - 0.267, h - 0.098, 0.073, '#544334')
    k.box(u, y + h / 2, 0.147, half - 0.398, h - 0.113, 0.054, 'glass:#4c5252')
    k.box(u, y + h / 2, 0.18, half - 0.364, 0.053, 0.048, ivory)
    k.box(u, y + h / 2, 0.18, 0.03, h - 0.125, 0.047, ivory)
  }
  k.box(x, y - 0.062, 0.102, width + 0.22, 0.137, 0.292, '#83705c')
}

function awning(k: Kit, x: number, top: number, w: number) {
  const front = top - 0.34
  // Shade the underside towards the wall. The fabric, glass and stone
  // still respond to the same scene light as the rest of the lane.
  const a: [number, number, number] = [x - w / 2, top, 0.146]
  const b: typeof a = [x + w / 2, top, 0.146]
  const c: typeof a = [x + w / 2, front, 1.019]
  const d: typeof a = [x - w / 2, front, 1.019]
  k.tri(a, b, c, '#c6ad90', undefined, [0.32, 0.32, 1])
  k.tri(a, c, d, '#c6ad90', undefined, [0.32, 1, 1])
  k.box(x, front - 0.053, 1.019, w, 0.115, 0.042, '#9e846e')
  for (const s of sides) {
    const u = x + s * (w / 2 - 0.087)
    k.box(u, top - 0.457, 0.582, 0.044, 0.047, 0.905, frame, -0.208)
    k.box(u, top - 0.299, 0.154, 0.084, 0.62, 0.155, bronze)
  }
}

function cafe(k: Kit, face: Elevation) {
  const { w, h } = face
  const door = 0.824 // Door axis at the existing Ta Bouche pin
  const floor = streetThreshold(k, id, face, door, 0.204)
  const head = floor + 2.66
  const sill = h - 2.76
  k.box(0, (head + h) / 2, 0.012, w, h - head, 0.053, 'stock:#f0d9ad')
  k.box(0, h - 0.124, 0.098, w, 0.174, 0.249, '#5c534d')
  k.box(0, (head + sill) / 2, 0.078, w, sill - head, 0.114, ivory)
  k.box(0, head + 0.013, 0.143, w, 0.109, 0.226, '#ab9b88')
  k.box(0, sill - 0.196, 0.099, w, 0.164, 0.219, ivory)
  k.box(0, sill - 0.098, 0.155, w, 0.063, 0.298, frame)
  // A narrow final light meets the return of No. 9. The public approach
  // is only 0.58 m from the opposite shop. Keep the pavement clear.
  const posts = [-w / 2 + 0.134, -4.321, -0.474, door * 2 + 0.474, 5.783, w / 2 - 0.134]
  for (const [i, x] of posts.entries()) {
    const base = streetThreshold(k, id, face, x)
    const height = head - base
    k.box(x, base + height / 2 - 0.041, 0.106, 0.258, height + 0.124, 0.201, ivory)
    k.box(x, base + 0.261, 0.12, 0.306, 0.623, 0.239, '#cab99e')
    k.box(x, head - 0.081, 0.156, 0.327, 0.171, 0.251, ivory)
    if (i === 2 || i === 3) {
      k.box(x, base + 1.518, 0.211, 0.105, 1.857, 0.018, '#35466d')
      for (let j = 0; j < 12; j++)
        k.box(x, base + 0.683 + j * 0.15, 0.223, 0.052, 0.052, 0.01, '#cba566', 0, 0, Math.PI / 4)
    }
    if (!i) continue
    const u = (x + posts[i - 1]) / 2
    const width = x - posts[i - 1] - 0.23
    const step = streetThreshold(k, id, face, u, 0.204)
    const rise = head - step
    upper(k, face, u, Math.min(width - 0.37, 2.392))
    k.box(u, step + rise / 2, 0.041, width, rise, 0.055, 'cafeWindow:#dec2a0')
    k.box(u, step + rise / 2, 0.135, width, rise, 0.009, 'plateGlass:#adb2a9')
    k.box(u, head - 0.391, 0.155, width, 0.059, 0.072, frame)
    if (i === 3) {
      k.box(u, step - 0.029, 0.117, width, 0.146, 0.219, 'stone:#d4bfa5')
      k.box(u, step + rise / 2, 0.179, 0.084, rise, 0.089, frame)
      for (const s of sides) k.box(u + s * 0.115, step + 1.082, 0.219, 0.031, 0.455, 0.053, bronze)
    } else {
      k.box(u, step + 0.114, 0.103, width, 0.331, 0.189, frame)
      k.box(u, step + 0.284, 0.124, width, 0.073, 0.184, ivory)
      for (const s of sides) k.box(u + (s * width) / 6, step + rise / 2, 0.151, 0.051, rise, 0.068, frame)
    }
    if (i === 2 || i === 4) awning(k, u, head + 0.514, width + 0.041)
  }
}

export default {
  id,
  name: 'Ta Bouche',
  aliases: ['10–15 Market Passage'],
  view: [160.42, -249.02, 162.54, -249.89, 2.003],
  facade(k, face) {
    if (face.a[0] !== 159.2 || face.b[0] !== 165.46) return false
    cafe(k, face)
    return true
  },
} satisfies BuildingDetail
