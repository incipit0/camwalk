import type { Kit } from '../kit'

const cream = '#f6f1e6'
const sides = [-1, 1]
const cover = ['#607f82', '#db9c51', '#76434c', '#d1c8ab', '#536350', '#2e3f50', '#b4624e', '#b0a599']
const pale = 'stone:#e0d7c3'
const brass = 'metal:#b9945b'
const frame = 'metal:#393c3e'
const pane = 'plateGlass:#a1b7be'

// The cabinets are shallow. Fold the visible front and sides of the
// garment around a single frame, using a single set of rods for the limbs.
export function mannequin(k: Kit, x: number, cloth: string, dress = false, base = dress ? 0.451 : 0.426) {
  const resin = '#e9d9bc',
    leg = dress ? resin : '#353641'
  const lean = Math.sin(x * 2) > 0 ? 1 : -1
  k.at(x, base, 0.215, lean * 0.129, () => {
    k.ball(0.019 * lean, 1.642, 0, 0.099, 0.139, 0.105, resin)
    k.cyl(0, 1.498, 0, 0.055, 0.055, 0.137, resin, 8)
    const ring = (y: number, w: number): [number, number, number][] => [
      [-w, y, -0.052],
      [-w * 0.69, y, 0.078],
      [0, y, 0.114],
      [w * 0.69, y, 0.078],
      [w, y, -0.052],
    ]
    let top = ring(1.471, 0.072)
    for (const hem of [
      ring(1.392, 0.214),
      ring(1.033, 0.151),
      dress ? ring(0.519, 0.249) : ring(0.84, 0.191),
    ]) {
      for (let j = 0; j < 4; j++) {
        k.tri(top[j], hem[j], top[j + 1], cloth)
        k.tri(top[j + 1], hem[j], hem[j + 1], cloth)
      }
      top = hem
    }
    if (dress) k.box(0, 1.031, 0.033, 0.309, 0.029, 0.18, '#69432e')
    else {
      k.tri([-0.083, 1.455, 0.114], [0, 1.128, 0.119], [0.083, 1.455, 0.114], cream)
      k.tri([-0.023, 1.455, 0.117], [0, 1.128, 0.132], [0.023, 1.455, 0.117], '#813932')
    }
    for (const s of sides) {
      const ankle = s * (s === lean ? 0.157 : 0.079),
        elbow = s * 0.253,
        wrist = s * (s === lean ? 0.211 : 0.253)
      k.rod(s * 0.189, 1.414, 0, elbow, 1.1, 0.024, 0.061, cloth)
      k.rod(elbow, 1.119, 0.022, wrist, 0.866, 0.088, 0.054, cloth)
      k.rod(wrist, 0.869, 0.088, wrist, 0.751, 0.099, 0.034, resin)
      k.rod(s * 0.079, 0.874, 0, ankle, 0.079, 0, dress ? 0.048 : 0.066, leg)
      k.rod(ankle, 0.064, -0.044, ankle, 0.064, 0.102, 0.064, '#52382a')
    }
  })
}

// A mount, moulding and a few shapes make a small framed print. All
// paint stays inside 48 mm so this also fits an existing corner window.
function print(k: Kit, x: number, y: number, z: number, w: number, h: number, i: number) {
  const wood = i % 2 ? '#70402b' : '#ae814a'
  const sky = ['#acbec8', '#d9ae84', '#a1b6ae'][i % 3]
  k.box(x, y, z + 0.012, w, h, 0.024, wood)
  k.box(x, y, z + 0.024, w * 0.913, h * 0.923, 0.012, '#efdfc0')
  k.box(x, y, z + 0.032, w * 0.725, h * 0.74, 0.006, sky)
  k.box(x, y - h * 0.208, z + 0.036, w * 0.725, h * 0.322, 0.005, '#546d71')
  // Three small lino cuts. Lay coloured silhouettes on the paper
  // rather than hanging a second shop interior behind the glass.
  const ink = ['#624541', '#42535c', '#50433e'][i % 3]
  const paper = '#f5e4c3'
  const shape = (a: number, b: number, c: number, d: number, e: number, f: number, tint: string) =>
    k.tri(
      [x + w * a, y + h * b, z + 0.047],
      [x + w * c, y + h * d, z + 0.047],
      [x + w * e, y + h * f, z + 0.047],
      tint
    )
  if (i % 3 === 0) {
    // Two sails and a hull against the open sky.
    k.box(x - w * 0.041, y + h * 0.07, z + 0.04, w * 0.016, h * 0.414, 0.006, ink)
    k.box(x, y - h * 0.147, z + 0.041, w * 0.483, h * 0.049, 0.007, ink)
    shape(-0.032, -0.071, 0.221, -0.071, -0.032, 0.243, paper)
    shape(-0.225, -0.089, -0.056, -0.089, -0.056, 0.194, '#d1784c')
  } else if (i % 3 === 1) {
    // Sunlit gables on the far bank.
    for (let j = 0; j < 3; j++) {
      const u = (j - 1) * 0.191
      const top = j === 1 ? 0.109 : 0.043
      k.box(
        x + w * u,
        y + (h * (top - 0.13)) / 2,
        z + 0.041,
        w * 0.187,
        h * (top + 0.13),
        0.007,
        j === 1 ? paper : '#c77d53'
      )
      shape(u - 0.096, top, u + 0.096, top, u, top + 0.087, ink)
    }
  } else {
    // A long elevation punctuated by a spire.
    k.box(x - w * 0.058, y - h * 0.051, z + 0.04, w * 0.488, h * 0.157, 0.006, ink)
    k.box(x + w * 0.088, y + h * 0.061, z + 0.041, w * 0.112, h * 0.255, 0.007, '#765038')
    shape(0.017, 0.188, 0.158, 0.188, 0.087, 0.324, ink)
    shape(-0.312, 0.025, 0.059, 0.025, -0.051, 0.089, '#a75744')
  }
  k.box(x + w * 0.061, y - h * 0.201, z + 0.043, w * 0.402, h * 0.027, 0.008, '#c4a782')
}

// A return wall can have only 11 cm between the masonry and the
// existing glazing bar. Keep its threshold, mullions and lintel in place.
export function shallowDisplay(k: Kit, w: number, h: number, index: number) {
  k.box(0, h / 2, 0.004, w, h, 0.018, '#493e36')
  const count = Math.min(4, Math.max(1, Math.round(w / 1.62)))
  const pitch = w / count
  const shelf = h * 0.273,
    base = shelf * 0.146
  k.box(0, base / 2, 0.046, w * 0.972, base, 0.08, '#866345')
  k.box(0, shelf, 0.051, w * 0.972, 0.036, 0.078, '#b59263')
  for (let i = 0; i < count; i++) {
    const x = pitch * (i + 0.5 - count / 2)
    const width = Math.min(0.818, pitch * 0.72)
    const height = h * (0.317 + ((index + i) % 3) * 0.054)
    print(k, x, shelf + height / 2 + 0.018, 0.021, width, height, i + index)
    // Set each binding on the plinth or the book beneath it. Alternate
    // upright spines and flat stacks on the longer shop returns.
    const upright = (index + i) % 2 === 0
    let bottom = base
    for (let j = 0; j < 3; j++) {
      const tall = shelf * ((upright ? 0.467 : 0.104) + ((2 * i + j) % 3) * (upright ? 0.065 : 0.023))
      const u = x + width * (upright ? (j - 1) * 0.169 : 0.058 - j * 0.016)
      const span = width * (upright ? 0.165 : 0.68 - j * 0.081)
      k.box(u, bottom + tall / 2, 0.057, span, tall, 0.052, cover[(index + i + j) % cover.length])
      if (!upright) bottom += tall
    }
  }
  k.box(0, h / 2, 0.099, w, h, 0.008, pane)
}

export type Display = 'fashion' | 'shelves' | 'home' | 'folds' | 'prints'

// Physical stock behind a single sheet. Keep the nearest glass within
// a walker's clearance from the mapped wall and the cases shallow enough
// for the narrower parades. Use existing instanced materials throughout.
export function displayCase(k: Kit, w: number, top: number, trim: string, stock: Display, index: number) {
  const sill = 0.378
  const shade = (i: number) => cover[(index + i) % cover.length]
  const n = Math.max(1, Math.round(w / 1.66))
  const cloth = stock === 'fashion' || stock === 'folds'
  k.box(0, top / 2, 0.021, w, top, 0.052, cloth ? '#635856' : '#403936')
  k.box(0, sill / 2, 0.148, w, sill, 0.302, trim)
  k.box(0, sill + 0.022, 0.164, w, 0.047, 0.308, pale)
  k.box(0, top - 0.064, 0.166, w, 0.132, 0.33, trim)
  if (w > 1.4) k.box(0, top - 0.134, 0.172, w - 0.4, 0.03, 0.063, 'light:#ffebbe')
  if (stock === 'prints') {
    // Framed prints rest on the back ledge. Bindings and a few slip
    // cases sit closer to the glass, clear of the vertical glazing bars.
    const count = Math.max(1, Math.round(w / 1.04))
    const pitch = w / count
    k.box(0, 0.997, 0.169, w * 0.96, 0.047, 0.231, '#ab7850')
    for (let i = 0; i < count; i++) {
      const x = pitch * (i + 0.5 - count / 2)
      const height = Math.min(top - 1.29, 0.75 + 0.118 * ((index + i) % 4))
      if (height > 0.2) print(k, x, 1.0205 + height / 2, 0.069, pitch * 0.81, height, i + index)
      for (let j = 0; j < 4; j++) {
        const h = 0.32 + 0.043 * ((index + 2 * i + j) % 4)
        const u = x + pitch * (j - 1.5) * 0.193
        k.box(u, 0.424 + h / 2, 0.156, pitch * 0.163, h, 0.157, shade(i * 3 + j))
        k.box(u, 0.379 + h, 0.24, pitch * 0.104, 0.015, 0.012, pale)
      }
      if (i % 2 === 0) print(k, x + pitch * 0.191, 1.2115, 0.19, pitch * 0.42, 0.382, i + index + 2)
    }
  } else if (stock === 'fashion') {
    // Centre each figure in a pane, clear of the moving sight line
    // past the mullions. Low risers keep the goods above the sill.
    for (let i = 0; i < n; i++) {
      const x = w * ((i + 0.5) / n - 0.5)
      const base = 0.086 + ((i + index) % 3) * 0.092
      const width = Math.min(0.93, w / n - 0.13)
      k.box(x, 0.4 + base / 2, 0.162, width, base, 0.243, '#cfbaa2')
      k.box(x, top * 0.544, 0.056, (w / n) * 0.73, top * 0.87, 0.015, shade(i + 2))
      k.at(0, base, -0.054, 0, () => mannequin(k, x, shade(i * 3), (index + i) % 2 === 0, 0.4))
    }
  } else if (stock === 'folds') {
    // Offset a rail of hanging garments above a folded stack.
    k.box(0, 0.62, 0.158, w * 0.875, 0.367, 0.228, '#8e7758')
    for (let i = 0; i < Math.min(n, 3); i++) {
      const x = (i - (Math.min(n, 3) - 1) / 2) * Math.min(1.16, w / n)
      for (let j = 0; j < 3; j++)
        k.box(x, 0.84 + 0.07 * j, 0.165, Math.min(0.58, w * 0.6), 0.062, 0.204, shade(i + j))
    }
    const nItems = Math.max(3, Math.min(14, Math.floor(w / 0.188)))
    k.box(0, 2.04, 0.166, w * 0.82, 0.024, 0.023, brass)
    for (let i = 0; i < nItems; i++) {
      const x = ((i - (nItems - 1) * 0.5) * w * 0.77) / nItems
      const h = 0.665 + 0.058 * ((i + index) % 4)
      k.box(
        x,
        1.92 - h / 2,
        0.166,
        (w * 0.67) / nItems,
        h,
        0.189,
        shade(Math.floor(i / 2)),
        0,
        ((i % 3) - 1) * 0.16
      )
      k.box(x, 1.987, 0.166, 0.014, 0.132, 0.02, brass)
    }
  } else if (stock === 'home') {
    // Pendant shades, vessels and a low bench.
    k.box(0, 0.821, 0.17, w * 0.77, 0.089, 0.187, '#b49062')
    for (const s of sides) k.box(s * w * 0.31, 0.605, 0.17, 0.057, 0.443, 0.181, '#665644')
    const n = Math.min(4, Math.floor(w / 0.66))
    for (let i = 0; i < n; i++) {
      const x = ((i - (n - 1) / 2) * w * 0.83) / n
      const drop = 0.37 + ((i + index) % 3) * 0.148
      k.box(x, top - drop / 2, 0.165, 0.013, drop, 0.014, frame)
      // Both tapered pieces use the same instanced shape. The
      // straight neck shares a cylinder with the clothing fittings.
      k.cyl(x, top - drop, 0.16, 0.056, 0.14, 0.188, shade(i + 3), 8)
      k.cyl(x, 0.968, 0.16, 0.044, 0.11, 0.235, shade(i), 8)
      k.cyl(x, 1.132, 0.16, 0.044, 0.044, 0.138, shade(i), 8)
    }
  } else {
    // Alternating small runs of bindings and larger upright covers.
    const n = Math.max(3, Math.min(12, Math.floor(w / 0.134)))
    for (let j = 0; j < 3; j++) {
      const y = 0.635 + j * 0.421
      k.box(0, y, 0.159, w * 0.91, 0.045, 0.215, '#b38b60')
      for (let i = 0; i < n; i++) {
        if ((i + j + index) % 6 === 0) continue
        const h = 0.208 + 0.033 * ((i + j + index) % 4)
        k.box(
          ((i + 0.5) / n - 0.5) * w * 0.83,
          y + h / 2 + 0.02,
          0.161,
          (w * 0.75) / n,
          h,
          0.138,
          shade(i + 3 * j)
        )
      }
    }
  }
  k.box(0, (top + sill) / 2, 0.301, w - 0.012, top - sill, 0.008, pane)
  for (let i = 0; i <= n; i++)
    k.box((w - 0.045) * (i / n - 0.5), (top + sill) / 2, 0.288, 0.052, top - sill, 0.088, trim)
  if (top > 2.62) k.box(0, top - 0.43, 0.295, w, 0.047, 0.066, trim)
}

// A real recess relative to the display cases on either side. Leave the
// handle, rails and threshold proud of the glass, under the transom.
export function glazedEntrance(k: Kit, w: number, head: number, trim: string, double: boolean) {
  k.box(0, head / 2, 0.034, w, head, 0.084, 'glass:#475259')
  const top = Math.min(head - 0.024, 2.38)
  const count = double ? 2 : 1
  for (let i = 0; i < count; i++) {
    const x = ((i - (count - 1) / 2) * w) / count
    for (const side of sides) k.box(x + side * (w / count / 2 - 0.033), top / 2, 0.111, 0.064, top, 0.092, trim)
    k.box(x, 0.155, 0.114, w / count, 0.296, 0.087, trim)
    k.box(x, 0.973, 0.111, w / count, 0.061, 0.074, trim)
    k.box(x + (i === 0 ? 1 : -1) * (w / count / 2 - 0.148), 1.22, 0.187, 0.038, 0.48, 0.051, brass)
  }
  k.box(0, top, 0.114, w, 0.098, 0.092, trim)
  k.box(0, 0.024, 0.19, w, 0.067, 0.32, 'stone:#ac9d83')
}
