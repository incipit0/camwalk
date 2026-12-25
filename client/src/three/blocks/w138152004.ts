import { ShapeUtils, Vector2 } from 'three'
import type { Kit } from '../kit'
import { walls } from '../regional/placeParts'
import { light, panel, quad } from '../regional/stationTerrace'
import type { BuildingDetail } from './types'

// 90 Hills Road, a 1960s office refaced and extended by BCR Architects in 2015.
// Heights: Environment Agency 1 m lidar composite, 2022. The street front, steps,
// garden side, roof room and sail follow pictures of the finished work, checked
// against views from the road of October 2020 and March 2023. The rear and the
// exact sizes of the panes are estimates. The board by the steps is left out.
// https://www.bcr-infinityarchitects.co.uk/projects/90-hills-road-cambridge
// https://www.geograph.org.uk/photo/6958146
// https://www.geograph.org.uk/photo/7646236
const brick = 'paintedStock:#c9c2b3',
  zinc = '#a3a8a9',
  seam = '#878d8f',
  black = '#24282a',
  white = '#dfe0dc',
  granite = 'stone:#5a5b5c',
  steel = 'metal:#b4b8b9',
  glass = 'glass:#5d737a',
  dark = 'glass:#333f44'
const /** Raised ground floor, reached by the steps. */
  floor = 1.93,
  roof = 8.8,
  /** Top of the taller part beside the road. */
  front = 9.4,
  attic = 12.5

/** Upright joints of a zinc sheet facing local +Z. */
function seams(k: Kit, l: number, r: number, y: number, Y: number, z: number) {
  const n = Math.round((r - l) / 0.6)
  for (let i = 1; i < n; i++) {
    const x = l + ((r - l) * i) / n
    panel(k, x - 0.012, y, x + 0.012, Y, z + 0.004, seam)
  }
}

/** A window pushed out of the brickwork in a box of zinc. */
function zincBox(k: Kit, x: number, y: number, w: number, h: number, d: number) {
  for (const s of [-1, 1]) {
    k.box(x + (s * (w - 0.24)) / 2, y + h / 2, d / 2, 0.24, h, d, zinc)
    k.box(x, y + h / 2 + (s * (h - 0.24)) / 2, d / 2, w - 0.48, 0.24, d, zinc)
  }
  panel(k, x - w / 2 + 0.24, y + 0.24, x + w / 2 - 0.24, y + h - 0.24, d - 0.16, dark)
  for (const v of [y + 0.28, y + h - 0.28]) k.box(x, v, d - 0.13, w - 0.48, 0.08, 0.06, black)
}

/** The garden side: two storeys of white-framed panes, every second one dark. */
function curtain(k: Kit, l: number, r: number, base: number) {
  const n = Math.round((r - l) / 1.2),
    pitch = (r - l) / n,
    low = 1.5,
    high = 8.35
  panel(k, l, base, r, low, 0, brick)
  panel(k, l, low, r, high, -0.09, '#3a4144')
  for (let i = 0; i < n; i++)
    for (const [y, Y] of [
      [1.55, 4.62],
      [5.2, 8.3],
    ]) {
      const a = l + i * pitch,
        b = a + pitch
      if (i % 2) panel(k, a, y, b, Y, -0.08, dark)
      else {
        panel(k, a, y, b, Y, -0.08, glass)
        const drop = [0.5, 1.1, 0, 1.6, 0.8][(i * 7 + (y > 3 ? 3 : 0)) % 5]
        if (drop) panel(k, a, Y - drop, b, Y, -0.072, 'glass:#a9b6b6')
      }
    }
  for (let i = 0; i <= n; i++)
    k.box(l + i * pitch, (low + high) / 2, -0.02, i % 2 ? 0.07 : 0.1, high - low, 0.13, white)
  for (const [y, h] of [
    [low, 0.12],
    [2.45, 0.05],
    [4.91, 0.56],
    [6.1, 0.05],
    [high, 0.14],
  ])
    k.box((l + r) / 2, y, -0.03, r - l, h, 0.11, white)
}

/** Low flat-roofed top floor along the garden side, with glass to the south and east. */
function topFloor(k: Kit) {
  const w = 16,
    d = 6.6,
    h = attic - roof - 0.1
  k.box(0, roof + h / 2, -d / 2, w, h, d, 'metal:#7d8487')
  k.box(0, attic, -d / 2, w + 0.7, 0.24, d + 0.7, '#3d4346')
  const bands: [x: number, z: number, yaw: number, w: number][] = [
    [0, 0.02, 0, w - 1.2],
    [w / 2 + 0.02, -d / 2, Math.PI / 2, d - 1],
  ]
  for (const [x, z, yaw, wide] of bands)
    k.at(x, roof, z, yaw, () =>
      light(
        k,
        [0, 0.5, wide, h - 0.8],
        0,
        '#4b5255',
        Array.from(
          { length: Math.round(wide / 1.5) - 1 },
          (_, i) => ((i + 1) / Math.round(wide / 1.5) - 0.5) * wide
        ),
        0.75,
        'glass:#6d848b'
      )
    )
}

/** Timber deck east of the top floor, with its rail and a cream sail between two masts. */
function terrace(k: Kit) {
  k.box(3, roof + 0.06, -3.4, 6, 0.1, 6.4, 'matte:#8f7f68')
  const line: [number, number][] = [
    [0.1, -0.15],
    [5.9, -0.15],
    [5.9, -6.5],
  ]
  line.slice(1).forEach(([x, z], i) => {
    const [u, v] = line[i],
      long = Math.hypot(x - u, z - v)
    k.at((x + u) / 2, roof, (z + v) / 2, Math.atan2(v - z, x - u), () => {
      for (let j = 0; j <= 4; j++) k.box((j / 4 - 0.5) * long, 0.6, 0, 0.05, 1.1, 0.05, steel)
      k.box(0, 1.13, 0, long, 0.06, 0.12, 'matte:#94714c')
      for (const y of [0.45, 0.8]) k.box(0, y, 0, long, 0.025, 0.025, steel)
    })
  })
  k.rod(5.2, roof, -0.7, 5.6, roof + 4.3, -0.4, 0.07, steel, 8)
  k.rod(3.4, roof, -5.6, 3.6, roof + 2.4, -5.8, 0.05, steel, 8)
  const a: [number, number, number] = [5.6, roof + 4.2, -0.4],
    b: [number, number, number] = [3.6, roof + 2.4, -5.8],
    c: [number, number, number] = [-0.3, roof + 3.6, -1.2],
    mid: [number, number, number] = [2.7, roof + 2.95, -2.3]
  for (const [p, q] of [
    [a, b],
    [b, c],
    [c, a],
  ]) {
    k.tri(p, q, mid, '#f1e8d2')
    k.tri(q, p, [mid[0], mid[1] - 0.012, mid[2]], '#e3d8bd')
  }
}

/** Four tall bays between black fins, over the doors and under a band of zinc. */
function glazedBays(k: Kit, l: number, r: number, base: number) {
  const pitch = (r - l) / 4,
    z = -0.28
  panel(k, l, base, r, front - 0.1, z, black)
  for (const [x, turn] of [
    [l, 0],
    [r, 1],
  ])
    quad(
      k,
      [x, base, turn ? z : 0],
      [x, base, turn ? 0 : z],
      [x, front, turn ? 0 : z],
      [x, front, turn ? z : 0],
      brick,
      [
        [0, base],
        [0.28, base],
        [0.28, front],
        [0, front],
      ]
    )
  for (let i = 0; i < 4; i++) {
    const x = l + (i + 0.5) * pitch
    light(k, [x, 5.45, 1.2, 2.85], z + 0.01, white, [], 0.84, glass)
    light(k, [x, floor, 1.2, 2.5], z + 0.01, white, i % 3 ? [0] : [], 0.84, dark)
    for (const s of [-1, 1]) k.box(x + s * 0.76, (floor + 8.35) / 2, -0.1, 0.09, 8.35 - floor, 0.34, black)
  }
  k.box((l + r) / 2, 8.8, -0.12, r - l, 0.92, 0.28, zinc)
  seams(k, l, r, 8.36, 9.24, 0.02)
}

/** Ten risers in two flights of dark granite, with pale nosings and steel rails. */
function steps(k: Kit, l: number, r: number) {
  const going = 0.32,
    rise = 0.17,
    foot = -0.25,
    x = (l + r) / 2
  const tread = (z: number, d: number, top: number) => {
    k.box(x, (top + foot) / 2, z + d / 2, r - l, top - foot, d, granite)
    k.box(x, top - 0.02, z + d - 0.03, r - l, 0.05, 0.07, 'stone:#bdb9b0')
  }
  let z = 1.6,
    top = floor
  for (let i = 0; i < 9; i++) {
    const d = i === 4 ? 1.22 : going
    top -= rise
    tread(z, d, top)
    z += d
  }
  const half = 4 * going
  for (let i = 0; i < 5; i++) {
    const u = l + 0.15 + (i / 4) * (r - l - 0.3)
    const at = (d: number): [number, number] => {
      const flights =
        Math.min(4, Math.max(0, (d - 1.6) / going)) + Math.min(5, Math.max(0, (d - 1.6 - half - 1.22) / going))
      return [floor - rise * (flights + (d > 1.6 + half ? 1 : 0)), d]
    }
    const stops = [1.5, 1.6 + half, 1.7 + half + 1.1, 5.35].map(at)
    stops.slice(1).forEach(([y, d], j) => {
      const [v, e] = stops[j]
      for (const h of j === 1 ? [0.95] : [0.95, 0.5]) k.rod(u, v + h, e, u, y + h, d, 0.024, steel, 6)
    })
    for (const [y, d] of stops) k.rod(u, y - 0.1, d, u, y + 0.95, d, 0.024, steel, 6)
  }
}

function street(k: Kit, w: number, base: number) {
  const x = (u: number) => u - w / 2
  panel(k, x(0), base, x(6), front, 0, brick)
  panel(k, x(13.4), base, x(w), front + 0.15, 0, brick)
  glazedBays(k, x(6), x(13.4), base)
  zincBox(k, x(4.1), 2.05, 3, 2.6, 0.42)
  // Platform along the front, with a glass balustrade over a dark plinth
  k.box(x(7.3), (floor - 0.25) / 2, 0.8, 14.6, floor + 0.25, 1.6, granite)
  k.box(x(3), floor + 0.55, 1.52, 5.8, 1, 0.03, 'plateGlass:#b9d0cc')
  k.box(x(3), floor + 1.1, 1.52, 5.9, 0.05, 0.05, steel)
  for (let i = 0; i <= 4; i++) k.box(x(0.1 + i * 1.45), floor + 0.55, 1.5, 0.04, 1.1, 0.06, steel)
  steps(k, x(6), x(14.5))
  // Glass canopy on two posts
  k.box(x(10), 4.78, 1.25, 8.6, 0.05, 2.3, 'glass:#a5c9bb')
  for (const u of [5.9, 14.1]) k.box(x(u), 4.7, 1.25, 0.08, 0.14, 2.3, steel)
  for (const z of [0.35, 2.3]) k.box(x(10), 4.66, z, 8.6, 0.16, 0.08, steel)
  for (const u of [6.5, 13.6]) k.box(x(u), (4.6 + floor) / 2, 1.42, 0.14, 4.6 - floor, 0.14, steel)
  // The number stands on a dark wall by the foot of the steps.
  k.box(x(4.75), 0.55, 4.75, 2.2, 1.6, 0.25, 'stone:#4a4c4e')
  k.sign(x(5.2), 0.88, 4.886, 0.8, 0.5, '90', 'transparent', '#e7e6e0', 0, {
    font: 'Arial,sans-serif',
    height: 0.9,
    border: false,
  })
}

/** Ordinary windows in two rows on a side away from the road. */
function plain(k: Kit, w: number, base: number, top: number, xs: number[], wide = 1.5) {
  panel(k, -w / 2, base, w / 2, top, 0, brick)
  for (const x of xs)
    for (const y of [2.5, 6]) {
      light(k, [x, y, wide, 1.5], 0.012, '#d9dad5', [0], 0, glass)
      k.box(x, y - 0.05, 0.05, wide + 0.12, 0.08, 0.14, '#b9b7ae')
    }
}

/** Drive under the first floor, with the glazed link over it. */
function link(k: Kit, w: number, base: number, glazed: boolean) {
  const under = 2.75,
    l = -w / 2,
    r = w / 2
  panel(k, l, base, r, under, -1.2, '#17191a')
  for (const [x, s] of [
    [l, 1],
    [r, -1],
  ])
    k.box(x + s * 0.2, (under + base) / 2, -0.6, 0.4, under - base, 1.2, brick)
  quad(k, [l, under, 0], [l, under, -1.2], [r, under, -1.2], [r, under, 0], '#8d8f8c')
  if (!glazed) {
    panel(k, l, under, r, roof, 0, brick)
    light(k, [0, 5.9, 2.4, 1.6], 0.012, '#d9dad5', [0], 0, glass)
    return
  }
  panel(k, l, under, r, roof, -0.3, dark)
  const n = Math.round(w / 0.55)
  for (let i = 0; i <= n; i++)
    k.box(l + 0.05 + (i / n) * (w - 0.1), (under + roof) / 2, -0.12, 0.07, roof - under, 0.34, '#4c5356')
  for (const y of [under + 0.1, 5.2, roof - 0.12]) k.box(0, y, -0.2, w, 0.24, 0.2, '#5a6164')
}

const model: BuildingDetail = {
  id: 'w138152004',
  name: '90 Hills Road',
  view: [922.4, 955.8, 906.35, 969.45, 4],
  eaves: roof,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 10) return false
    walls(k, site, roof, ({ w }, base, i) => {
      const l = -w / 2,
        r = w / 2
      // A thin dark coping round the roof. The road end stands higher.
      const end = 6.2
      if (i > 2) k.box(0, roof + 0.14, -0.13, w + 0.02, 0.3, 0.3, '#5b6062')
      if (!i) k.box(-end / 2, roof + 0.14, -0.13, w - end, 0.3, 0.3, '#5b6062')
      if (i === 0) {
        panel(k, l, base, l + 5, roof, 0, brick)
        panel(k, r - 6.2, base, r, front, 0, brick)
        curtain(k, l + 5, r - 6.2, base)
        k.box((l + r - 1.2) / 2, 8.62, -0.05, w - 11.2, 0.42, 0.12, white)
        k.at(r - 3.4, 0, 0, 0, () => zincBox(k, 0, 5.3, 3.6, 3.1, 0.75))
        k.box(r - 3.1, (front + roof) / 2, -0.15, 6.2, front - roof, 0.3, brick)
        k.box(r - 3.1, front + 0.05, -0.15, 6.24, 0.1, 0.36, '#4a4f51')
        k.at(l + 8, 0, -1.3, 0, () => topFloor(k))
        return k.at(l + 16, 0, -0.5, 0, () => terrace(k))
      }
      if (i === 1) {
        street(k, w, base)
        k.box(-w / 2 + 3, (front + roof) / 2, -0.15, 6, front - roof, 0.3, brick)
        k.box(-w / 2 + 3, front + 0.05, -0.12, 6.04, 0.1, 0.36, '#4a4f51')
        return k.box(w / 2 - 0.9, front, -0.15, 1.8, 0.35, 0.3, brick)
      }
      if (i === 3 || i === 5) return link(k, w, base, i === 3)
      const n = w > 8 ? Math.round(w / 3.1) : w > 2 ? 1 : 0
      plain(
        k,
        w,
        base,
        roof,
        Array.from({ length: n }, (_, j) => ((j + 0.5) / n - 0.5) * w)
      )
    })
    const lid = site.points.map(([x, z]) => new Vector2(x, z))
    for (const [a, b, c] of ShapeUtils.triangulateShape(lid, [])) {
      const [p, q, s] = [a, b, c].map((j): [number, number, number] => [lid[j].x, roof - 0.02, lid[j].y])
      const up = (q[2] - p[2]) * (s[0] - p[0]) - (q[0] - p[0]) * (s[2] - p[2]) > 0
      if (up) k.tri(p, q, s, 'aggregate:#a3a19a')
      else k.tri(p, s, q, 'aggregate:#a3a19a')
    }
    return true
  },
}
export default model
