import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// The entrance is on the Mill Pond return beside the bridge steps. The
// narrow Silver Street parapet sits one storey below the riverside sign.
// https://bluemt11.hatenablog.jp/entry/2023/08/09/105710
// https://www.geograph.org.uk/photo/2971397
// https://www.greatercambridgeplanning.org/media/1512/historic-core-appraisal-2016-laundress-lane.pdf
const lime = '#eeeae0'
const edge = '#fffdf4'
const reveal = '#b5afa0'
const frame = '#aaa699'
const iron = 'metal:#353937'
const glass = 'glass:#51443b'
const slate = 'slate:#a39d9b'
const sides = [-1, 1]

function sash(k: Kit, x: number, y: number, w: number, h: number) {
  k.box(x, y, 0.035, w + 0.17, h + 0.18, 0.11, reveal)
  k.box(x, y, 0.099, w, h, 0.036, glass)
  for (const s of sides) {
    k.box(x + (s * w) / 2, y, 0.12, 0.08, h + 0.1, 0.078, frame)
    k.box(x, y + (s * h) / 2, 0.122, w + 0.14, 0.084, 0.08, edge)
  }
  k.box(x, y, 0.136, w, 0.062, 0.04, frame)
  k.box(x, y, 0.135, 0.032, h, 0.037, frame)
  k.box(x, y - h / 2 - 0.058, 0.103, w + 0.24, 0.088, 0.258, edge)
}

function basket(k: Kit, x: number) {
  k.rod(x, 2.81, 0.05, x, 2.81, 0.47, 0.018, iron)
  k.rod(x, 2.55, 0.05, x, 2.81, 0.42, 0.013, iron)
  for (const s of sides) k.rod(x, 2.81, 0.43, x + s * 0.204, 2.32, 0.43, 0.009, iron)
  k.cyl(x, 2.23, 0.43, 0.24, 0.15, 0.17, '#775143')
  k.cyl(x, 2.325, 0.43, 0.25, 0.25, 0.039, iron)
  for (let i = 0; i < 7; i++) {
    const a = x + Math.cos(i * 2.4) * 0.19,
      b = 0.43 + Math.sin(i * 2.4) * 0.18
    k.ball(a, 2.36, b, 0.119, 0.11, 0.126, i % 2 ? '#50642e' : '#354926')
    k.ball(a, 2.454 - (i % 3) * 0.04, b + 0.065, 0.069, 0.071, 0.066, ['#cb3458', '#fbcc8c', '#f3e3dd'][i % 3])
  }
}

function title(k: Kit, x: number, y: number) {
  k.sign(x, y, 0.041, 3.74, 0.56, 'THE ANCHOR', 'transparent', '#343932', 0, {
    weight: 650,
    tracking: 0.037,
    height: 0.74,
  })
}

function sideDoor(k: Kit) {
  // Glass door and freestanding chalkboard at the turn off Silver Street.
  k.box(0, 1.31, 0.044, 1.31, 2.68, 0.156, reveal)
  k.box(0, 1.34, 0.124, 1.18, 2.58, 0.076, frame)
  k.box(0, 2.417, 0.176, 1.035, 0.283, 0.057, glass)
  k.box(0, 1.488, 0.178, 1.015, 1.367, 0.056, glass)
  k.box(0, 2.722, 0.034, 1.357, 0.193, 0.226, 'plaster:#fcf9ed')
  for (const [i, color] of ['#a73942', '#d77739', '#cca748', '#418656', '#33679c', '#644983'].entries())
    k.box(0.15 * (i - 2.5), 1.867, 0.213, 0.151, 0.531, 0.018, color)
  for (const s of sides) {
    k.box(s * 0.419, 0.634, 0.318, 0.052, 1.26, 0.06, frame)
    k.box(0, 0.681 + s * 0.546, 0.315, 0.866, 0.05, 0.064, frame)
  }
  k.box(0, 0.68, 0.293, 0.829, 1.07, 0.062, '#24302f')
  k.sign(0, 0.972, 0.33, 0.693, 0.126, 'THE ANCHOR', 'transparent', '#eee8df', 0, { height: 0.8 })
  k.sign(0, 0.687, 0.33, 0.647, 0.194, 'Live Music', 'transparent', '#faf8da', 0, { height: 0.82, weight: 400 })
  for (const y of [0.445, 0.403, 0.361]) k.box(0, y, 0.329, 0.39, 0.012, 0.008, '#d1c7bc')
}

function entrance(k: Kit) {
  // Double doors centred on n1769222811, with a transom and glazed sidelights.
  k.box(0, 1.418, 0.025, 3.26, 2.86, 0.103, frame)
  k.box(0, 2.532, 0.096, 3.06, 0.454, 0.052, glass)
  for (const s of sides) {
    k.box(s * 1.527, 1.43, 0.111, 0.122, 2.86, 0.076, edge)
    k.box(s * 0.805, 1.426, 0.111, 0.086, 2.85, 0.081, edge)
    k.box(s * 1.16, 1.528, 0.108, 0.598, 1.407, 0.05, glass)
    k.box(s * 1.16, 0.442, 0.099, 0.62, 0.685, 0.084, '#d5cdbd')
    k.box(s * 1.16, 0.791, 0.149, 0.72, 0.083, 0.12, edge)
    k.box(s * 0.385, 1.148, 0.101, 0.749, 2.244, 0.085, '#bca98d')
    k.box(s * 0.385, 1.518, 0.151, 0.589, 1.333, 0.026, glass)
    k.box(s * 0.385, 0.44, 0.146, 0.556, 0.529, 0.03, '#98846c')
    k.box(s * 0.385, 0.44, 0.167, 0.487, 0.451, 0.02, '#bca98d')
    k.cyl(s * 0.078, 1.1, 0.2, 0.023, 0.023, 0.37, 'metal:#c3a05d')
    basket(k, s * 1.885)
  }
  k.box(0, 2.267, 0.118, 3.18, 0.092, 0.109, edge)
  k.box(0, 2.943, 0.086, 3.31, 0.28, 0.22, lime)
  k.box(0, 0.05, 0.128, 1.644, 0.11, 0.283, iron)
}

function river(k: Kit) {
  // The bays face the water above the lower terrace. The fall from the
  // door at n1769222811 to the flagstones is about 2.9 m.
  // Standalone building exports omit the district's sloping foundations.
  if (k.scope === 'building') k.box(11.52, -1.46, -5.46, 13.95, 2.92, 10.91, lime)
  k.box(11.52, -2.741, 0.014, 13.95, 0.328, 0.108, iron)
  k.box(11.52, 0.683, 0.029, 13.95, 0.124, 0.179, edge)
  for (const x of [7.1, 12.4, 16.26]) {
    k.box(x, 3.155, 0.223, 2.024, 2.338, 0.517, lime)
    k.at(x, 0, 0.424, 0, () => sash(k, 0, 3.269, 1.784, 1.744))
    for (const s of sides) k.at(x + s * 1.14, 0, 0.175, s * 0.671, () => sash(k, 0, 3.27, 0.496, 1.744))
    k.box(x, 4.337, 0.245, 2.35, 0.138, 0.687, edge)
    k.box(x, 2.009, 0.237, 2.269, 0.136, 0.683, reveal)
  }
  // Arched terrace windows, with a glazed fan above the transom.
  const spring = -0.27
  for (const x of [11.11, 13.86, 16.61]) {
    sash(k, x, spring - 1.074, 2.018, 2.02)
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 12,
        b = ((j + 1) * Math.PI) / 12
      const x0 = x + Math.cos(a),
        y0 = spring + 0.746 * Math.sin(a),
        x1 = x + Math.cos(b),
        y1 = spring + 0.746 * Math.sin(b)
      k.tri([x, spring, 0.061], [x0, y0, 0.061], [x1, y1, 0.061], glass)
      k.rod(x0, y0, 0.081, x1, y1, 0.081, 0.059, edge)
      if (j && j % 3 === 0) k.rod(x, spring, 0.086, x0, y0, 0.086, 0.021, frame)
    }
  }
  // Raised parapet and anchor-and-harp badge above the first projecting bay.
  k.box(7.1, 5.93, -0.04, 5.12, 0.59, 0.25, lime)
  k.box(7.1, 6.351, -0.04, 3.184, 0.32, 0.243, lime)
  k.box(7.1, 6.577, -0.04, 1.764, 0.25, 0.24, lime)
  k.box(7.1, 5.457, 0.094, 5.19, 0.115, 0.237, edge)
  title(k, 7.1, 5)
  k.at(7.1, 6.027, 0.154, 0, () => {
    k.rod(-0.29, -0.388, 0, 0.144, 0.433, 0, 0.048, iron)
    k.rod(-0.134, 0.386, 0, 0.367, 0.114, 0, 0.034, iron)
    k.rod(-0.286, -0.385, 0, -0.537, -0.025, 0, 0.047, iron)
    k.rod(-0.286, -0.385, 0, 0.43, -0.375, 0, 0.044, iron)
    k.rod(0.43, -0.375, 0, 0.355, 0.127, 0, 0.036, iron)
    for (let i = 0; i < 5; i++) k.box(0.023 + i * 0.07, -0.11, 0, 0.014, 0.504, 0.026, iron)
    k.cyl(0.144, 0.433, 0, 0.102, 0.102, 0.057, iron, 12, Math.PI / 2)
    k.cyl(0.144, 0.433, 0.032, 0.057, 0.057, 0.025, edge, 12, Math.PI / 2)
  })
  for (const x of [5.4, 7.1, 8.8]) {
    k.rod(x, 5.456, 0.088, x, 5.418, 0.404, 0.022, iron)
    k.box(x, 5.412, 0.428, 0.128, 0.085, 0.153, iron)
    k.box(x, 5.359, 0.428, 0.116, 0.022, 0.112, '!#ffdaa0')
  }
}

export default {
  id: 'w136330945',
  name: 'The Anchor',
  aliases: ['Anchor Pub', 'The Anchor Silver Street', 'Anchor Cambridge'],
  view: [-136.65, 230.13, -129.35, 230.16, 3.04],
  eaves: 3.45,
  roofRise: 0,
  roof: slate,
  wall: lime,
  facade() {
    return true
  },
  extra(k, f, h) {
    const p = f.points
    for (const [i, a] of p.entries()) {
      const b = p[(i + 1) % p.length],
        w = length(a, b)
      if (i === 8) continue // shared wall with Laundress Lane Buildings
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
        k.box(0, h - 0.052, 0.014, w + 0.085, 0.105, 0.196, edge)
        if (i < 7) k.box(0, 0.147, 0.011, w + 0.02, 0.321, 0.101, iron)
        if (i === 0) {
          for (let j = 0; j < 26; j++) k.box(-4.14, 0.347 + j * 0.117, 0.02, 13.94, 0.112, 0.057, '#e4dfd1')
          for (const x of [-8, -4, 1, 5, 9]) sash(k, x, 1.81, 1.58, 1.27)
        }
        if (i === 2) {
          for (let j = 0; j < 10; j++) k.box(0, 0.326 + j * 0.301, 0.008, w, 0.017, 0.023, '#cdc9be')
          for (const x of [-5.28, -2.35, 0.56, 3.49]) sash(k, x, 1.467, 1.666, 1.765)
          title(k, 0, 2.862)
          k.box(5.853, 1.342, 0.024, 1.326, 2.703, 0.116, edge)
          k.box(5.853, 1.226, 0.095, 1.02, 2.39, 0.081, frame)
          k.box(5.853, 1.745, 0.163, 0.773, 1.084, 0.077, glass)
          k.box(5.853, 2.754, 0.108, 1.59, 0.124, 0.344, edge)
        }
        if (i === 3) sideDoor(k)
        if (i === 4) sash(k, 0, 1.706, 1.193, 1.734)
      })
    }
    k.at(p[5][0], 0, p[5][1], yawOf(p[5], p[8]), () => {
      k.at(length(p[5], p[6]), 0, 0, 0, () => entrance(k))
      k.box(11.517, 4.605, -5.454, 13.956, 2.39, 10.91, lime)
      for (const x of [4.785, 9.43]) {
        for (let i = -11; i < 19; i++) k.box(x, 0.416 + i * 0.267, 0.025, 0.428, 0.253, 0.083, '#e6e3db')
      }
      k.box(11.517, 5.773, -5.456, 14.034, 0.125, 11.034, edge)
      for (const s of sides) k.box(11.517, 7.03, -5.454 + s * 2.721, 13.958, 0.128, 6.01, slate, s * 0.427)
      for (const x of [4.54, 18.495]) k.tri([x, 5.799, 0], [x, 5.799, -10.908], [x, 8.264, -5.454], lime)
      for (const z of [-3.477, -9.52]) {
        k.box(5.38, 6.914, z, 0.937, 3.019, 0.879, lime)
        k.box(5.38, 8.381, z, 1.062, 0.127, 0.983, reveal)
        k.cyl(5.38, 8.613, z, 0.126, 0.142, 0.38, '#995c46')
      }
      river(k)
    })
  },
} satisfies BuildingDetail
