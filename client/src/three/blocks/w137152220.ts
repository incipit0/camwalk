import type { BuildingDetail } from './types'
import { drain } from './garretWindows'

// The timber-framed street wing projects over the ground floor, with the
// arch of the adjoining chapel to the right when seen from Guildhall Street.
// https://www.greatercambridgeplanning.org/media/mmfaehaw/guildhall-street-guildhall-place.pdf#page=1
export default {
  id: 'w137152220',
  name: 'Fisher House · Guildhall Street',
  view: [158.58, -73.34, 165.915, -76.6, 3.328],
  wall: 'stock:#c3a183',
  roof: 'slate:#8a8179',
  eaves: 6.286,
  facade(k, { w, h, x, z }) {
    if (Math.hypot(x - 165.915, z + 76.6) > 0.19) return false
    const timber = '#362d2a',
      cream = '#efeadf',
      glass = 'glass:#55636a'
    k.box(0, 4.726, 0.152, w, 3.091, 0.316, 'plaster:#eee9de')
    k.box(0, 3.132, 0.185, w, 0.185, 0.429, timber)
    k.box(0, h - 0.098, 0.191, w + 0.174, 0.171, 0.535, timber)
    k.box(0, 0.232, 0.074, w, 0.478, 0.173, 'brick:#9d7760')
    for (const side of [-1, 1]) drain(k, side * (w / 2 - 0.065), h)
    for (const u of [-3.118, 0.038, 3.183]) {
      k.box(u, 4.681, 0.352, 1.359, 1.969, 0.113, timber)
      k.box(u, 4.681, 0.426, 1.139, 1.754, 0.062, glass)
      for (const j of [-1, 1]) k.box(u + j * 0.186, 4.681, 0.47, 0.034, 1.758, 0.042, cream)
      for (let i = -2; i <= 2; i++) k.box(u, 4.677 + i * 0.297, 0.47, 1.143, 0.036, 0.051, cream)
      k.box(u, 3.663, 0.423, 1.566, 0.108, 0.263, timber)
      k.box(u, 6.802, -0.318, 1.156, 1.014, 0.976, timber)
      k.box(u, 6.797, 0.191, 0.911, 0.821, 0.073, cream)
      for (const j of [-1, 1]) k.box(u + j * 0.214, 6.804, 0.242, 0.352, 0.683, 0.053, glass)
      k.box(u, 7.311, -0.39, 1.316, 0.138, 1.492, 'slate:#857b71', -0.087)
    }
    for (const u of [-3.608, -1.124, 1.112]) {
      k.box(u, 1.71, 0.039, 1.573, 1.384, 0.098, cream)
      k.box(u, 1.71, 0.105, 1.406, 1.242, 0.064, glass)
      for (const s of [-1, 1]) k.box(u + s * 0.242, 1.71, 0.159, 0.057, 1.263, 0.077, cream)
      k.box(u, 1.927, 0.157, 1.409, 0.048, 0.077, cream)
      k.box(u, 1.016, 0.119, 1.698, 0.109, 0.308, 'stone:#dcd1bb')
    }
    const arch = 3.251
    k.box(arch, 1.174, 0.086, 1.281, 2.312, 0.18, '#8b4a35')
    k.cyl(arch, 2.298, 0.088, 0.641, 0.641, 0.181, '#8b4a35', 24, Math.PI / 2)
    for (let i = -3; i <= 3; i++) k.box(arch + i * 0.162, 1.271, 0.179, 0.014, 2.482, 0.018, '#613929')
    k.ball(arch + 0.419, 1.11, 0.244, 0.066, 0.068, 0.056, 'metal:#bda771')
    for (let v = 0; v < 12; v++) {
      const a = (v * Math.PI) / 12,
        b = ((v + 1) * Math.PI) / 12
      k.rod(
        arch + 0.677 * Math.cos(a),
        2.292 + 0.677 * Math.sin(a),
        0.167,
        arch + 0.677 * Math.cos(b),
        2.292 + 0.677 * Math.sin(b),
        0.167,
        0.078,
        timber
      )
    }
    for (const s of [-1, 1]) k.box(arch + s * 0.691, 1.178, 0.146, 0.142, 2.294, 0.197, timber)
    return true
  },
} satisfies BuildingDetail
