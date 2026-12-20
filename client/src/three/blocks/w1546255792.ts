import type { BuildingDetail } from './types'

// The low, white-rendered bay beside the railings at No 4. OSM assigns
// this outline to 2, but the shop spans its eastern part and is numbered 3
// on both the photographed fascia and the city conservation appraisal.
// https://www.theedkins.co.uk/jo/walks/listed/marpem3.jpg
// https://www.greatercambridgeplanning.org/media/ekdh5zit/pembroke-street.pdf
const lead = 'metal:#414244',
  paint = '#49494b',
  glazing = '#c9ccc6'

export default {
  id: 'w1546255792',
  name: 'Pembroke Street · white cottage beside No 4',
  view: [61.339, 219.256, 58.295, 213.74, 2.674],
  wall: 'stock:#bfb292',
  roof: 'slate:#ae7858',
  facade(k, { x, z, w, h }) {
    if (Math.hypot(x - 58.295, z - 213.74) > 0.24) return false
    k.box(0, (h + 3.13) / 2, 0.084, w, h - 3.13, 0.224, 'plaster:#ece6df')
    k.box(0, h - 0.049, 0.212, w, 0.109, 0.188, lead)
    k.box(0, 3.21, 0.148, w, 0.236, 0.219, paint)
    k.rod(-w / 2, 3.131, 0.275, w / 2, 3.064, 0.275, 0.014, lead)
    // A single four-over-four sash sits well to the right of the ridge.
    k.box(1.296, 4.499, 0.211, 1.349, 1.692, 0.127, paint)
    k.box(1.296, 4.516, 0.281, 1.217, 1.49, 0.034, 'glass:#565857')
    k.box(1.296, 4.516, 0.311, 1.235, 0.057, 0.058, '#aea797')
    for (const i of [-1, 0, 1]) k.box(1.296 + i * 0.305, 4.516, 0.31, 0.028, 1.51, 0.049, '#aea797')
    k.box(1.296, 3.666, 0.25, 1.463, 0.082, 0.251, lead)

    const left = -1.08,
      span = 3.085,
      centre = left + span / 2
    k.box(centre, 1.602, 0.141, span, 2.293, 0.18, 'shopWindow:#a5937c')
    k.box(centre, 0.253, 0.096, span, 0.492, 0.217, 'stock:#978972')
    k.box(centre, 0.501, 0.174, span + 0.086, 0.082, 0.315, glazing)
    for (let i = 1; i < 12; i++) k.box(left + (span * i) / 12, 1.376, 0.243, 0.019, 1.703, 0.043, glazing)
    for (let i = 1; i < 5; i++) k.box(centre, 0.523 + i * 0.428, 0.244, span, 0.024, 0.044, glazing)
    // Six pointed lights in the transom of the display window.
    for (let i = 0; i < 6; i++) {
      const mid = left + ((i + 0.5) * span) / 6
      for (const s of [-1, 1]) {
        k.rod(mid, 2.687, 0.258, mid + 0.172 * s, 2.493, 0.258, 0.018, glazing)
        k.rod(mid + 0.172 * s, 2.493, 0.258, mid + (span * s) / 12, 2.238, 0.258, 0.018, glazing)
      }
    }
    for (const u of [left, left + span, 3.131]) k.box(u, 1.546, 0.173, 0.097, 2.512, 0.269, paint)
    k.box(2.576, 1.415, 0.094, 1.084, 2.387, 0.192, paint)
    k.box(2.576, 1.58, 0.195, 0.838, 1.427, 0.052, 'glass:#525252')
    k.cyl(2.576, 2.283, 0.195, 0.419, 0.419, 0.051, 'glass:#525252', 24, Math.PI / 2)
    for (const i of [-1, 1]) {
      k.box(2.576 + 0.14 * i, 1.716, 0.237, 0.024, 1.688, 0.049, glazing)
      k.box(2.576, 1.89 + 0.398 * i, 0.237, 0.85, 0.026, 0.047, glazing)
    }
    const foot = k.scope === 'district' ? 0.14 : 0
    k.box(2.576, 0.18 - foot / 2, 0.199, 1.188, 0.319 + foot, 0.546, 'stone:#c3b399')
    k.box(1.034, 2.931, 0.252, 4.449, 0.362, 0.294, paint)
    k.box(1.034, 3.158, 0.259, 4.477, 0.122, 0.441, lead)
    k.box(2.935, 3.207, 0.39, 0.293, 0.23, 0.188, paint)
    k.sign(2.935, 3.207, 0.485, 0.253, 0.198, '3', paint, glazing, 0, { border: false, height: 0.83 })
    return true
  },
} satisfies BuildingDetail
