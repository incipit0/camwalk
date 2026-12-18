import type { BuildingDetail } from './types'

// The western elevation of Downing Place URC, formerly St Columba's.
// https://www.greatercambridgeplanning.org/media/ambp0xt2/downing-place.pdf#page=1
// https://www.downingplaceurc.org/redevelopment-blog/
// https://www.downingplaceurc.org/about/where-we-are/
// https://urceastern.org.uk/wp-content/uploads/2024/02/Synod-papers-Mar-2024-final.pdf#page=1
const frame = 'metal:#625f57'
const trim = 'portland:#d5c19e'

export default {
  id: 'w141330781',
  name: 'Downing Place United Reformed Church',
  aliases: ['Downing Place URC', 'Downing Place Church'],
  view: [346.8, 104.8, 350.54, 94.09, 3.67],
  wall: 'stock:#ead7b8',
  roof: 'slate:#978a7f',
  extra(k) {
    // The 1.32 m return at n9915819414 is too short for the facade pass.
    k.at(350.54, 0, 94.09, Math.atan2(0.62, 1.17), () => {
      k.box(0, 1.37, 0.031, 1.32, 2.74, 0.05, 'glass:#67747e')
      for (const x of [-0.62, 0, 0.62]) k.box(x, 1.36, 0.08, 0.06, 2.72, 0.08, frame)
      for (const y of [0.08, 2.36, 2.72]) k.box(0, y, 0.081, 1.31, 0.086, 0.086, frame)
      for (const y of [0.88, 1.48]) k.box(0, y, 0.06, 1.25, 0.05, 0.006, '#d9ded7')
      k.box(0, 3.04, 0.071, 1.38, 0.56, 0.15, trim)
    })
  },
  facade(k, { x, z, w, h }) {
    if (x > 358 || z < 85) return false
    const welcome = z > 96 && w > 10
    if (!welcome) k.box(0, 0.31, 0.093, w, 0.633, 0.18, 'stone:#87796c')
    if (w < 4) {
      k.box(0, 1.328, 0.118, 1.528, 2.656, 0.172, '#493c2f')
      for (let i = -3; i <= 3; i++) k.box(i * 0.205, 1.307, 0.214, 0.196, 2.59, 0.033, '#664634')
      k.box(0, 2.733, 0.114, 1.892, 0.177, 0.241, trim)
      return true
    }
    if (welcome) {
      // The glazed Welcome area continues around the corner beneath the arches.
      const span = w - 1.2
      k.box(-0.6, 1.37, 0.036, span, 2.74, 0.062, 'glass:#748389')
      for (let i = 0; i <= 7; i++) k.box((i * span) / 7 - w / 2, 1.37, 0.102, 0.058, 2.74, 0.088, frame)
      for (const y of [0.1, 2.36, 2.72]) k.box(-0.6, y, 0.109, span, 0.078, 0.096, frame)
      k.box(w / 2 - 0.6, 0.31, 0.093, 1.2, 0.633, 0.18, 'stone:#87796c')
      k.box(-0.6, 3.04, 0.098, span + 0.09, 0.56, 0.22, trim)
      k.sign(-0.6, 3.04, 0.217, span - 0.32, 0.49, 'DOWNING PLACE CHURCH', 'transparent', '#b52224', 0, {
        font: 'Arial, sans-serif',
        tracking: 0.09,
        raised: true,
      })
    }
    for (const i of [-1, 0, 1]) {
      const u = i * w * 0.264,
        base = welcome ? 3.57 : 1.75,
        top = h - 3.165 + (i === 0 ? 1.023 : 0)
      k.box(u, (base + top) / 2, 0.055, 1.357, top - base, 0.096, 'glass:#343338')
      k.box(u, base, 0.151, 1.745, 0.163, 0.278, trim)
      for (const s of [-1, 1]) k.box(u + s * 0.762, (base + top) / 2, 0.097, 0.167, top - base, 0.258, trim)
      for (let j = 0; j < 15; j++) {
        const t = (Math.PI * (j + 0.5)) / 15
        const pt = (a: number): [number, number, number] => [
          u + 0.683 * Math.cos(a),
          top + 0.683 * Math.sin(a),
          0.104,
        ]
        k.tri([u, top, 0.104], pt((j * Math.PI) / 15), pt(((j + 1) * Math.PI) / 15), 'glass:#343338')
        k.box(u + 0.757 * Math.cos(t), top + 0.757 * Math.sin(t), 0.139, 0.173, 0.167, 0.251, trim, 0, 0, t)
      }
      for (let y = base + 0.67; y < top; y += 0.67) k.box(u, y, 0.127, 1.336, 0.035, 0.036, 'metal:#252927')
    }
    return true
  },
} satisfies BuildingDetail
