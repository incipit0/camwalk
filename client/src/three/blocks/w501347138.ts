import type { Kit } from '../kit'
import { panel, quad, shelf, wall } from '../regional/eddingtonElevations'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// The April 2026 west view and the section 73 west elevation (pp 40–41)
// agree on the stack at the NORTH end and the lower service range to its
// right. Ground +18.85 m, roof slab +30.41 m, stack cap +43.85 m AOD.
// https://www.google.com/maps/@52.2171829,0.0869384,19a,90y,49.82h,156.11t/data=!3m7!1e1!3m5!1sbRLHyCw7q2GjICbdCGMWTA!2e0
// https://eddington-cambridge.co.uk/wp-content/uploads/4_design_statement.pdf#page=42
// https://www.cambridge2000.com/cambridge2000/html/2018/P61119776.html
// https://www.brick.org.uk/brick-bulletin/eddington-lot-1
// https://core.eddington-cambridge.co.uk/faq.php
const masonry = 'stock:#c1b5b1',
  bronze = 'metal:#594b49',
  shadow = '#2c2729',
  shaft = 4.26,
  shoulder = 17.43,
  parapet = 12.82,
  transom = 4.11

// Cast channel glass in two lifts. A shallow V at each joint catches
// grazing light. The plant floor lines read through the translucent skin.
function screen(k: Kit) {
  const w = shoulder - shaft,
    x = (shoulder + shaft) / 2,
    y = (parapet + transom) / 2,
    h = parapet - transom
  k.box(x, y, 0.071, w - 0.031, h - 0.047, 0.135, 'glass:#dbe8ee')
  for (const a of [transom + 1.85, parapet - 1.95]) {
    panel(k, x, a, 0.148, w - 0.093, 0.49, '#dbe1df')
    for (const s of [-1, 1]) panel(k, x, a + s * 0.31, 0.148, w - 0.093, 0.13, '#c3cccf')
  }
  const n = 48
  for (let i = 1; i < n; i++) {
    const u = shaft + (i * w) / n
    wall(k, u - 0.027, 0.156, u, 0.186, transom, parapet, '#8c9ca2')
    wall(k, u, 0.186, u + 0.026, 0.156, transom, parapet, '#eff2ed')
    panel(k, u, y, 0.189, 0.011, h, '#bcc4c6')
  }
  for (const a of [shaft, shoulder]) k.box(a, y, 0.137, 0.089, h, 0.187, bronze)
  for (const a of [transom, y, parapet]) {
    k.box(x, a, 0.148, w + 0.09, 0.116, 0.206, bronze)
    panel(k, x, a - 0.041, 0.259, w + 0.085, 0.036, shadow)
  }
}

// Small two-colour VITAL ENERGI lettering beside the hatch. Stroke
// coordinates in centimetres keep this in the existing service panel mesh.
function operator(k: Kit, door: number) {
  function strokes(tint: string, y: number, width: number, paths: number[][]) {
    for (const p of paths) {
      for (let i = 2; i < p.length; i += 2) {
        const x0 = door - 1.441 + p[i - 2] / 100,
          y0 = y + p[i - 1] / 100,
          x1 = door - 1.441 + p[i] / 100,
          y1 = y + p[i + 1] / 100,
          f = width / (2 * Math.hypot(x1 - x0, y1 - y0))
        const dx = (y1 - y0) * f,
          dy = (x0 - x1) * f
        quad(
          k,
          [x0 - dx, y0 - dy, 0.069],
          [x0 + dx, y0 + dy, 0.069],
          [x1 + dx, y1 + dy, 0.069],
          [x1 - dx, y1 - dy, 0.069],
          tint
        )
      }
    }
  }
  strokes('#fffbea', 2.06, 0.021, [
    [0, 12, 4.4, 0, 5.4, 0, 9.8, 12],
    [13.2, 0, 13.2, 12],
    [16.2, 11, 26, 11],
    [21.1, 11, 21.1, 0],
    [26.2, 0, 31, 11.8, 32, 11.8, 36.8, 0],
    [28.2, 4.1, 34.9, 4.1],
    [40, 12, 40, 1, 49, 1],
  ])
  strokes('#ff9c39', 1.961, 0.011, [
    [22, 5.6, 16, 5.6, 16, 0, 22, 0],
    [16, 2.8, 21, 2.8],
    [24, 0, 24, 5.6, 30, 0, 30, 5.6],
    [38, 5.6, 32, 5.6, 32, 0, 38, 0],
    [32, 2.8, 37, 2.8],
    [40, 0, 40, 5.6, 45, 5.6, 46, 4.4, 46, 3.9, 45, 2.7, 40, 2.7],
    [43, 2.7, 46, 0],
    [54, 4.8, 53, 5.6, 49, 5.6, 48, 4.5, 48, 1, 49, 0, 53, 0, 54, 1, 54, 2.6, 51, 2.6],
    [56.5, 0, 56.5, 5.6],
  ])
}

function services(k: Kit, w: number) {
  // Vertical bronze leaves with the retained personnel door, access hatch
  // and two separate louvred openings at the south end of the range.
  const span = w - shaft - 0.22
  panel(k, shaft + span / 2, 2.036, 0.021, span, 4.13, shadow)
  for (let i = 0; i < 23; i++) {
    const u = shaft + (span * (i + 0.5)) / 23
    panel(k, u, 2.071, 0.034, span / 23 - 0.021, 4.006, ['#675c5b', '#695e5d', '#635856', '#645657'][i % 4])
  }
  k.box(shaft + span / 2, transom, 0.091, span, 0.17, 0.221, bronze)
  panel(k, shaft + 1.54, 1.53, 0.053, 1.017, 0.679, shadow)
  panel(k, shaft + 1.54, 1.53, 0.068, 0.979, 0.641, '#574945')
  for (const s of [-1, 1]) k.box(shaft + 1.54 + s * 0.479, 1.53, 0.104, 0.024, 0.203, 0.086, 'metal:#c8c4b7')
  const door = w / 2 - 5.605
  panel(k, door, 1.24, 0.058, 1.464, 2.501, shadow)
  panel(k, door, 1.24, 0.071, 1.393, 2.447, '#6a5d5a')
  operator(k, door)
  k.box(door + 0.774, 1.968, 0.092, 0.115, 0.19, 0.154, 'metal:#2c2729')
  panel(k, door + 0.774, 2.004, 0.175, 0.08, 0.071, '#969489')
  for (const t of [0.216, 1.257, 2.24]) k.box(door + 0.701, t, 0.095, 0.039, 0.112, 0.058, bronze)
  panel(k, door - 0.52, 1.042, 0.081, 0.306, 0.291, shadow)
  k.box(door - 0.51, 1.063, 0.128, 0.18, 0.031, 0.103, 'metal:#cfccc1')
  panel(k, door - 0.473, 1.731, 0.092, 0.202, 0.284, '#c27a6c')
  panel(k, door - 0.473, 1.771, 0.104, 0.159, 0.144, '#eee2d5')
  panel(k, door + 1.112, 1.572, 0.068, 0.496, 0.27, '#bccfd0')
  panel(k, door + 1.112, 1.555, 0.079, 0.447, 0.084, '#5b888e')
  for (const u of [shoulder + 1.54, w - 2.133]) {
    const width = u < 21 ? 2.09 : 3.05
    panel(k, u, 2.017, 0.061, width, 4.05, shadow)
    for (let i = 0; i < 44; i++) {
      const y = 0.108 + i * 0.089,
        l = u - width / 2 + 0.036,
        r = u + width / 2 - 0.036
      quad(k, [l, y, 0.114], [r, y, 0.114], [r, y + 0.063, 0.071], [l, y + 0.063, 0.071], '#5d5451')
    }
    for (const s of [-1, 1]) k.box(u + (s * width) / 2, 2.02, 0.075, 0.062, 4.067, 0.118, bronze)
    panel(k, u, 1.097, 0.122, 0.036, 2.21, shadow)
    panel(k, u - 0.37, 1.578, 0.123, 0.212, 0.296, '#dcc471')
    k.tri([u - 0.44, 1.548, 0.135], [u - 0.3, 1.548, 0.135], [u - 0.37, 1.69, 0.135], shadow)
    k.box(u + 0.081, 1.11, 0.137, 0.121, 0.039, 0.073, 'metal:#c9c3b6')
  }
}

function stack(k: Kit) {
  // Square enclosure with closed metal cheeks to the lane, open vertical
  // fins on the returns. Keep the side faces inside the surveyed corner.
  const d = shaft / 2
  k.at(d, 0, -d, 0, () => {
    k.box(0, 12.945, 0, shaft, 14.21, shaft, masonry)
    k.box(0, 22.482, 0, shaft - 0.01, 4.903, shaft - 0.395, 'metal:#302c2e')
    for (const turn of [0, Math.PI])
      k.at(0, 0, 0, turn, () => {
        for (let i = 0; i < 9; i++) {
          const x = shaft * ((i + 0.5) / 9 - 0.5)
          panel(k, x, 22.478, d - 0.019, shaft / 9 - 0.015, 4.858, i % 3 ? '#4a4243' : '#473f40')
        }
        k.at(0, 0, 0, Math.PI / 2, () => {
          panel(k, 0, 22.49, d + 0.002, shaft - 0.042, 4.88, '#221f21')
          for (let i = 0; i < 10; i++) {
            const x = (shaft - 0.088) * (i / 9 - 0.5)
            k.box(x, 22.48, d + 0.047, 0.085, 4.896, 0.179, bronze)
          }
        })
      })
    for (const y of [20.056, 24.953]) k.box(0, y, 0, shaft + 0.072, 0.094, shaft + 0.076, bronze)
  })
}

// Above the lower roof on the south return, Cambridge 2000, 11 June
// 2018. The parapet conceals the foot of the panel from Burkitt Lane.
function roofPanel(k: Kit, roof: number) {
  k.at(shoulder - 0.027, roof, -4.31, Math.PI / 2, () => {
    panel(k, 0, 1.34, 0.017, 1.177, 2.68, '#4a4140')
    panel(k, 0, 1.31, 0.031, 1.067, 2.62, '#85817a')
    // The wording on the green plaque is illegible in the photograph.
    panel(k, 0, 2.317, 0.048, 0.607, 0.239, '#2d7067')
    panel(k, -0.176, 2.317, 0.061, 0.167, 0.172, '#e1e6da')
    quad(k, [-0.227, 2.824, 0.12], [0.227, 2.824, 0.12], [0.227, 3.035, 0], [-0.227, 3.035, 0], '#eeeade')
    panel(k, 0, 2.748, 0.304, 1.28, 0.152, '#433e3b')
    shelf(k, 0, 2.672, 1.28, 0, 0.304, shadow)
    wall(k, -0.64, 0, -0.64, 0.304, 2.672, 2.824, '#5c5550')
  })
}

const model: BuildingDetail = {
  id: 'w501347138',
  name: 'Eddington Energy Centre',
  aliases: ['Energy Centre', 'Burkitt Lane Energy Centre'],
  view: [-2108.3, -1467.7, -2084.85, -1462, 9.45],
  wall: masonry,
  eaves: 5.84,
  roofRise: 0,
  roof: 'metal:#77736d',
  facade(k, { a, w, h }) {
    if (near(a, -2085.6, -1476.3)) {
      k.at(-w / 2, 0, 0, 0, () => {
        // Extend the high hall back to the dogleg in the mapped footprint.
        const length = 43.73
        k.box(
          shoulder / 2,
          (h + parapet) / 2,
          -length / 2,
          shoulder - 0.054,
          parapet - h + 0.03,
          length - 0.142,
          masonry
        )
        k.box(shoulder / 2, parapet, -length / 2, shoulder + 0.058, 0.111, length + 0.075, 'metal:#79716c')
        k.box((w + shoulder) / 2, h, -0.047, w - shoulder + 0.028, 0.102, 0.224, bronze)
        k.box((w + shoulder) / 2, transom + 0.295, 0.022, w - shoulder, 0.19, 0.076, 'stock:#b8a79d')
        services(k, w)
        screen(k)
        stack(k)
        roofPanel(k, h)
      })
    } else {
      const north = near(a, -2041.9, -1478.5),
        east = near(a, -2040.9, -1461.2),
        lower = near(a, -2057.4, -1460.3)
      if (!north && !east && !lower) k.box(0, h, -0.057, w + 0.052, 0.108, 0.217, bronze)
      k.box(0, 0.17, 0.011, w, 0.394, 0.105, 'stock:#a69b92')
      if (north || east) {
        const n = north ? 6 : 2
        for (let i = 0; i < n; i++) {
          const x = w * ((i + 0.5) / n - 0.5)
          panel(k, x, 3.04, 0.027, 3.41, 1.263, shadow)
          for (let j = -3; j <= 3; j++) panel(k, x, 3.04 + j * 0.173, 0.041, 3.33, 0.084, '#655b55')
          k.box(x, 3.664, 0.078, 3.518, 0.08, 0.179, bronze)
        }
      }
    }
    return true
  },
}
export default model
