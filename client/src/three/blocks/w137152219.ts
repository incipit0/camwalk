import type { BuildingDetail } from './types'

// The former Red Cow. The chamfer is the entrance bay. Its tower stands
// between the red-brick return and the gabled wing on Guildhall Street.
// https://britishlistedbuildings.co.uk/101265272-the-red-cow-public-house-cambridge-market-ward
// https://honestburgers.co.uk/locations/cambridge/
const green = '#264638',
  timber = '#312a2b',
  chalk = '#e9dec8',
  zinc = 'metal:#7ea798',
  glass = 'glass:#756d5f'
export default {
  id: 'w137152219',
  name: 'Honest Burgers · Corn Exchange Street',
  aliases: ['The Red Cow'],
  view: [148.84, -55.78, 157.91, -58.625, 3.368],
  wall: 'brick:#ddada0',
  roof: 'slate:#c98167',
  eaves: 6.43,
  facade(k, { w, x, z }) {
    if (x > 162.2) return false
    const corner = x < 159
    k.box(0, 1.482, 0.064, w, 2.964, 0.146, timber)
    for (const [y, d, h, m] of [
      [0.139, 0.201, 0.281, timber],
      [2.897, 0.274, 0.422, green],
      [3.159, 0.36, 0.118, green],
      [6.411, 0.257, 0.133, timber],
    ] as const)
      k.box(0, y, d / 2, w, h, d, m)
    for (let i = 0; i < Math.floor(w / 0.286); i++)
      k.box(-w / 2 + i * 0.286 + 0.139, 6.281, 0.139, 0.105, 0.151, 0.198, timber)
    if (corner) {
      for (const s of [-1, 1]) {
        const u = s * w * 0.24
        k.box(u, 1.059, 0.203, 1.366, 1.981, 0.176, green)
        k.box(u, 1.331, 0.306, 1.127, 1.223, 0.083, 'restaurantWindow:#a98c76')
        k.box(u, 1.978, 0.291, 1.246, 0.123, 0.126, green)
        for (const j of [-1, 1]) k.box(u + j * 0.264, 0.438, 0.308, 0.424, 0.346, 0.061, '#1e392f')
        k.cyl(u, 1.971, 0.215, 0.592, 0.592, 0.091, glass, 22, Math.PI / 2)
        for (let j = 0; j <= 10; j++) {
          const a = (Math.PI * j) / 10,
            b = a + Math.PI / 10
          const px = u + 0.602 * Math.cos(a),
            py = 1.971 + 0.602 * Math.sin(a)
          if (j < 10)
            k.rod(px, py, 0.303, u + 0.602 * Math.cos(b), 1.971 + 0.602 * Math.sin(b), 0.303, 0.061, timber)
          if (j % 2 === 0) k.rod(px, py, 0.299, u, 1.971, 0.299, 0.013, green)
        }
      }
      for (const p of [-0.46, 0, 0.46]) {
        k.cyl(w * p, 1.278, 0.269, 0.103, 0.128, 2.519, green)
        k.cyl(w * p, 0.181, 0.269, 0.149, 0.152, 0.291, timber)
        k.cyl(w * p, 2.634, 0.269, 0.173, 0.102, 0.218, timber)
      }
      // Three stages of the oriel. Preserve a dark timber lattice between
      // the plaster middle panels, leaded top lights and the copper cap.
      const r = 0.976
      k.cyl(0, 3.542, 0.02, 1.041, 0.214, 0.603, chalk, 8)
      for (const [y, h, mat] of [
        [4.507, 1.444, glass],
        [5.947, 1.377, chalk],
        [7.352, 1.445, 'leaded:#90938a'],
      ] as const) {
        k.cyl(0, y, 0.019, r, r, h, mat, 8)
        for (let j = -2; j <= 2; j++) {
          const a = (Math.PI * j) / 4
          k.cyl(r * Math.sin(a), y, 0.019 + r * Math.cos(a), 0.072, 0.072, h, timber, 6)
        }
        for (const sy of [-1, 1]) k.cyl(0, y + sy * h * 0.488, 0.019, 1.082, 1.068, 0.13, timber, 8)
      }
      k.cyl(0, 8.203, 0.02, 1.045, 1.197, 0.34, zinc, 8)
      k.cyl(0, 8.667, 0.02, 0.813, 1.045, 0.602, zinc, 8)
      k.cyl(0, 9.083, 0.02, 0.174, 0.824, 0.249, zinc, 8)
      k.ball(0, 9.335, 0.02, 0.136, 0.188, 0.136, zinc)
      k.cyl(0, 9.981, 0.02, 0.019, 0.061, 1.229, zinc, 8)
      return true
    }
    const bays = z < -60 ? 4 : 3
    const span = w / bays
    if (z > -60) {
      // White street plate below the first sash and the grouped attic
      // casements under the arched dormer on Corn Exchange Street.
      k.sign(-span, 3.547, 0.073, 1.354, 0.149, 'CORN EXCHANGE ST', '#f4eedf', timber, 0, {
        weight: 600,
        height: 0.773,
        border: false,
      })
      k.box(0, 6.996, -0.55, 2.637, 1.239, 0.873, timber)
      k.box(0, 6.988, -0.081, 2.491, 1.103, 0.105, chalk)
      for (const i of [-1, 0, 1]) {
        const h = i === 0 ? 1.234 : 0.913
        k.box(i * 0.796, 6.516 + h / 2, 0.005, 0.697, h, 0.089, glass)
        k.box(i * 0.796, 6.999, 0.057, 0.697, 0.038, 0.036, chalk)
      }
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 12,
          b = a + Math.PI / 12
        k.rod(
          0.654 * Math.cos(a),
          7.577 + 0.338 * Math.sin(a),
          -0.032,
          0.654 * Math.cos(b),
          7.577 + 0.338 * Math.sin(b),
          -0.032,
          0.091,
          timber
        )
      }
    }
    k.box(0, 1.521, 0.143, w - 0.248, 1.898, 0.128, 'restaurantWindow:#b59878')
    k.box(0, 0.544, 0.178, w, 0.13, 0.241, green)
    k.box(0, 2.295, 0.211, w, 0.08, 0.137, timber)
    k.sign(0, 2.927, 0.295, 1.142, 0.183, 'HONEST', green, '#f4f0df', 0, {
      border: false,
      height: 0.793,
      weight: 800,
      font: 'Arial',
    })
    k.sign(0, 2.794, 0.294, 0.513, 0.071, 'BURGERS', green, '#f4f0df', 0, {
      border: false,
      height: 0.811,
      weight: 600,
      font: 'Arial',
    })
    for (let i = 0; i <= bays; i++) {
      const u = (i - bays / 2) * span
      k.box(u, 1.467, 0.218, 0.221, 2.681, 0.19, green)
      k.box(u, 0.213, 0.268, 0.263, 0.42, 0.209, timber)
      if (i === bays) continue
      const v = u + span / 2
      k.box(v, 4.883, 0.063, 1.293, 1.953, 0.178, chalk)
      k.box(v, 4.883, 0.153, 1.142, 1.789, 0.053, glass)
      for (const dx of [-0.372, 0, 0.372]) k.box(v + dx, 4.883, 0.193, 0.041, 1.81, 0.066, chalk)
      for (const dy of [0.229, 0.481]) k.box(v, 4.883 + dy, 0.192, 1.169, 0.036, 0.064, chalk)
      for (const dy of [-1, 1]) k.box(v, 4.883 + dy, 0.085, 1.479, 0.129, 0.231, 'portland:#e3d6be')
    }
    if (z < -60) {
      k.rod(-2.456, 4.467, 0.069, -2.456, 4.467, 1.106, 0.031, timber)
      k.box(-2.456, 3.941, 0.673, 0.139, 0.814, 0.792, timber)
      for (const s of [-1, 1])
        k.sign(-2.456 + s * 0.076, 3.94, 0.673, 0.716, 0.159, 'HONEST', timber, chalk, (s * Math.PI) / 2, {
          border: false,
          height: 0.779,
        })
    }
    return true
  },
} satisfies BuildingDetail
