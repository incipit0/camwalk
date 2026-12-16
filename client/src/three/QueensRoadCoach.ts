import type { Kit } from './kit'

// Queen's Road, October 2024. Metres, local +Z forward. The kerbside
// passenger entrance is on +X on this right-hand-drive coach.
type P = [number, number, number]
const white = '#efefec'
const alloy = 'metal:#c1c4c3'
const gasket = '#14191c'
const glass = 'glass:#142b2a'
const blue = '#1468b6'
const navy = '#183268'
const rubber = '#232425'
const axles = [-2.86, 3.21]

function quad(k: Kit, a: P, b: P, c: P, d: P, colour: string) {
  k.tri(a, b, c, colour)
  k.tri(a, c, d, colour)
}

// The tyres sit in actual cut-outs. The dark return from each arch to
// the chassis keeps the opposite wheel hidden at oblique viewing angles.
function wheel(k: Kit, side: number, z: number) {
  const disc = (x: number, radius: number, depth: number, tint: string) =>
    k.cyl(side * x, 0.5, z, radius, radius, depth, tint, 32, 0, 0, Math.PI / 2)
  if (z < 0) disc(0.769, 0.5, 0.26, rubber)
  disc(1.071, 0.5, 0.265, rubber)
  disc(1.199, 0.477, 0.042, '#1f2122')
  disc(1.218, 0.336, 0.026, alloy)
  disc(1.23, 0.305, 0.014, 'metal:#656e72')
  disc(1.239, 0.272, 0.009, alloy)
  disc(1.246, z < 0 ? 0.111 : 0.152, 0.022, 'metal:#84888a')
  for (let i = 0; i < 10; i++) {
    const a = Math.PI * i / 5
    for (const r of [0.158, 0.23]) {
      const lug = r < 0.2
      const s = lug ? 0.016 : 0.034
      k.cyl(side * 1.247, 0.5 + r * Math.cos(a), z + r * Math.sin(a),
        s, s, 0.012, lug ? 'metal:#51565c' : '#26282b', lug ? 6 : 10, 0, 0, Math.PI / 2)
    }
  }
  const arch = (i: number, radius: number, x: number): P => {
    const a = Math.PI * i / 18
    return [side * x, 0.5 + radius * Math.sin(a), z + radius * Math.cos(a)]
  }
  for (let i = 0; i < 18; i++) {
    const p = arch(i, 0.612, 1.249), q = arch(i + 1, 0.612, 1.249)
    quad(k, p, q, [q[0], 1.132, q[2]], [p[0], 1.132, p[2]], white)
    quad(k, p, q, arch(i + 1, 0.568, 1.258), arch(i, 0.568, 1.258), '#c4c7c7')
    quad(k, arch(i, 0.568, 1.258), arch(i + 1, 0.568, 1.258),
      arch(i + 1, 0.568, 0.64), arch(i, 0.568, 0.64), gasket)
  }
  k.box(side * 1.049, 0.338, z - 0.581, 0.369, 0.49, 0.032, rubber)
}

function flank(k: Kit, s: number) {
  // Side surfaces are laid out in longitudinal, vertical coordinates.
  const side = (z: number, y: number, w: number, h: number, m: string, inset = 0) =>
    k.box(s * (1.244 + inset), y, z, 0.012, h, w, m)
  for (const z of axles) wheel(k, s, z)
  for (const [a, b] of [[-5.8, -3.472], [-2.248, 2.598], [3.822, 5.66]]) {
    const w = b - a, z = (a + b) / 2
    side(z, 0.695, w, 0.874, white)
    side(z, 0.318, w, 0.069, blue, 0.004)
    side(z, 0.267, w, 0.027, navy, 0.004)
    side(z, 0.473, 0.143, 0.045, '#e9a446', 0.007)
  }
  // Three luggage lockers and flush recessed handles.
  for (let i = 0; i <= 3; i++) {
    const z = -2.248 + 1.615 * i
    side(z, 0.777, 0.012, 1.015, '#707274', 0.006)
    if (i < 3) {
      side(z + 0.807, 1.017, 0.237, 0.068, gasket, 0.006)
      side(z + 0.807, 1.024, 0.181, 0.021, alloy, 0.009)
    }
  }
  side(-0.07, 1.237, 11.46, 0.21, white)
  side(-0.07, 1.719, 11.46, 0.754, '#bec1c3')
  side(-0.07, 1.299, 11.46, 0.021, '#676d70', 0.006)
  side(-0.07, 2.723, 11.46, 1.254, gasket)
  // Narrow rubber reveals keep the windows distinct in reflected light.
  const bays = [-5.59, -4.16, -2.685, -1.21, 0.265, 1.74, 3.215, 4.256]
  for (let i = 1; i < bays.length; i++) {
    const a = bays[i - 1], b = bays[i]
    side((a + b) / 2, 2.729, b - a - 0.043, 1.135, glass, 0.005)
  }
  side(-0.07, 3.353, 11.46, 0.031, alloy, 0.005)
  if (s > 0) {
    side(4.96, 1.701, 1.324, 2.841, gasket, 0.006)
    side(4.967, 2.248, 1.178, 1.898, glass, 0.009)
    side(4.967, 0.793, 1.178, 0.834, 'glass:#233535', 0.009)
    side(4.44, 1.407, 0.039, 0.243, alloy, 0.01)
  } else {
    side(4.967, 2.346, 1.31, 1.685, gasket, 0.005)
    side(4.967, 2.346, 1.219, 1.57, glass, 0.008)
    side(4.672, 2.346, 0.037, 1.584, gasket, 0.01)
  }
  // Rear diagonal and an inset grille for the engine compartment.
  const p = (z: number, y: number): P => [s * 1.258, y, z]
  quad(k, p(-5.8, 0.34), p(-4.945, 0.34), p(-3.61, 2.095), p(-5.8, 2.095), navy)
  quad(k, p(-4.86, 0.34), p(-4.732, 0.34), p(-3.393, 2.095), p(-3.521, 2.095), blue)
  side(-4.225, 0.733, 1.122, 0.427, 'perforated:#444d5b', 0.009)
  for (let i = 0; i < 6; i++) side(-4.225, 0.567 + i * 0.066, 1.121, 0.021, alloy, 0.01)
  // Hand-built flower, clear lettering on the silver band.
  k.sign(1.259 * s, 1.734, -0.21, 3.338, 0.456, 'HORNSBYS', 'transparent', '#173873', s * Math.PI / 2,
    { font: 'Arial, sans-serif', weight: 900, border: false, tracking: 0.047, height: 0.97, pixelsPerMetre: 395 })
  const cz = -0.21 + s * 1.981
  for (let i = 0; i < 7; i++) {
    const a = i * Math.PI * 2 / 7
    k.cyl(1.255 * s, 1.734 + 0.135 * Math.sin(a), cz + 0.135 * Math.cos(a),
      0.079, 0.079, 0.005, '#c92c2d', 12, 0, 0, Math.PI / 2)
  }
  k.cyl(1.258 * s, 1.734, cz, 0.082, 0.082, 0.004, '#f9c736', 14, 0, 0, Math.PI / 2)
}

// Front horizontal sections. The windshield leans back and wraps into
// both corner pillars. The wipers follow the same compound curvature.
function depth(x: number, y: number) {
  return 5.951 - 0.115 * x * x - 0.047 * Math.max(0, y - 1.24)
}

function nose(k: Kit) {
  for (let i = 0; i < 20; i++) {
    const x = (i - 10) * 0.125, u = x + 0.125
    const p = (x: number, y: number, dz = 0): P => [x, y, depth(x, y) + dz]
    for (const [lo, hi, tint] of [
      [0.257, 0.433, white], [0.433, 0.852, white], [0.852, 0.912, white],
      [0.912, 1.114, gasket], [1.114, 1.212, white], [1.212, 1.252, gasket],
      [1.252, 3.187, glass], [3.187, 3.315, gasket], [3.315, 3.367, white],
    ] as const) {
      const edge = i === 0 || i === 19
      const finish = edge && tint === glass ? gasket : tint
      quad(k, p(x, lo), p(u, lo), p(u, hi), p(x, hi), finish)
    }
    quad(k, p(x, 3.367), p(u, 3.367), [u * 0.90, 3.485, 5.651], [x * 0.90, 3.485, 5.651], white)
    if (i >= 5 && i < 15) {
      quad(k, p(x, 0.34, 0.006), p(u, 0.34, 0.006), p(u, 0.501, 0.006), p(x, 0.501, 0.006), 'perforated:#171d20')
      for (const y of [0.979, 1.045]) k.rod(...p(x, y, 0.009), ...p(u, y, 0.009), 0.006, '#434c4d')
    }
  }
  for (const s of [-1, 1]) {
    const p = (x: number, y: number, dz = 0.013): P => [s * x, y, depth(x, y) + dz]
    for (const [lo, hi, c] of [[0.276, 0.388, blue], [0.399, 0.455, navy]] as const) {
      quad(k, p(0.821, lo), p(1.228, lo + 0.137), p(1.228, hi + 0.137), p(0.821, hi), c)
    }
    quad(k, p(0.71, 0.536, 0.022), p(1.214, 0.642, 0.022),
      p(1.185, 0.861, 0.022), p(0.886, 0.79, 0.022), '#252f33')
    for (const [x, y, r] of [[0.893, 0.665, 0.076], [1.067, 0.728, 0.086], [1.172, 0.754, 0.032]]) {
      k.ball(...p(x, y, 0.031), r, r, 0.032, x > 1.16 ? '#e7a844' : alloy)
      k.ball(...p(x, y, 0.046), r * 0.71, r * 0.71, 0.027, 'glass:#d3dddc')
    }
    // Two articulated mirror stalks, black lower adjusters and white cowls.
    k.rod(s * 1.197, 2.987, 5.444, s * 1.505, 3.018, 5.541, 0.055, gasket)
    k.rod(s * 1.457, 3.018, 5.53, s * 1.544, 2.953, 5.751, 0.057, white)
    k.rod(s * 1.544, 2.961, 5.751, s * 1.548, 2.65, 5.811, 0.043, gasket)
    k.ball(s * 1.548, 2.574, 5.819, 0.132, 0.282, 0.099, white)
    k.ball(s * 1.548, 2.368, 5.806, 0.129, 0.128, 0.103, gasket)
    k.ball(s * 1.548, 2.565, 5.763, 0.119, 0.237, 0.062, 'glass:#505451')
    k.rod(...p(0.284, 1.208, 0.026), ...p(0.737, 1.329, 0.035), 0.015, '#121818')
    for (let i = 0; i < 5; i++) {
      const tip = (j: number) => p(0.274 + 0.163 * j, 1.312 + 0.031 * j, 0.035)
      k.rod(...tip(i), ...tip(i + 1), 0.016, '#0d1316')
    }
  }
}

export function touringCoach(k: Kit) {
  // Recessed chassis and the main upper body. Arches and overhangs are
  // closed separately so the wheels remain visible right up to the sill.
  k.box(0, 0.716, -0.058, 1.225, 0.858, 11.811, gasket)
  k.box(0, 2.22, -0.07, 2.473, 2.268, 11.46, gasket)
  for (const [a, b] of [[-5.8, -3.472], [-2.248, 2.598], [3.822, 5.66]])
    k.box(0, 0.688, (a + b) / 2, 2.473, 0.86, b - a, white)
  k.box(0, 3.414, -0.07, 2.25, 0.142, 11.45, white)
  k.box(0, 3.511, -1.75, 1.872, 0.078, 3.808, '#dddedc')
  for (const s of [-1, 1]) {
    flank(k, s)
    quad(k, [s * 1.25, 3.36, -5.8], [s * 1.25, 3.36, 5.66],
      [s * 1.125, 3.485, 5.651], [s * 1.125, 3.485, -5.795], white)
    // Join the curved front edge back to the straight side glass.
    for (const [lo, hi, m] of [[0.257, 1.212, white], [1.212, 3.367, gasket]] as const) {
      const point = (y: number): P => [s * 1.25, y, depth(1.25, y)]
      quad(k, [s * 1.25, lo, 5.66], point(lo), point(hi), [s * 1.25, hi, 5.66], m)
    }
    k.box(s * 1.079, 1.053, -5.981, 0.114, 0.813, 0.028, '#94222b')
    k.box(s * 1.079, 0.914, -5.997, 0.102, 0.152, 0.006, '#e9ae52')
  }
  nose(k)
  k.box(0, 1.833, -5.882, 2.488, 3.15, 0.178, white)
  k.box(0, 2.655, -5.978, 2.312, 1.225, 0.017, glass)
  k.box(0, 1.104, -5.976, 1.718, 0.483, 0.015, 'perforated:#34404a')
  for (let i = -3; i <= 3; i++) k.box(0, 1.104 + i * 0.061, -5.984, 1.717, 0.021, 0.013, white)
  // Unreadable registration marks, white on the front and amber on the rear.
  k.box(0, 0.66, 5.956, 0.482, 0.111, 0.043, gasket)
  for (const s of [-1, 1]) {
    k.box(0, 0.66, s * 5.98, 0.544, 0.135, 0.021, gasket)
    k.box(0, 0.66, s * 5.992, 0.524, 0.112, 0.009, s > 0 ? '#f2f0e5' : '#efba41')
    for (const x of [-0.208, -0.144, -0.08, -0.018, 0.085, 0.15, 0.209])
      k.box(x, 0.66, s * 5.998, 0.034, 0.071, 0.004, '#393a37')
  }
}
