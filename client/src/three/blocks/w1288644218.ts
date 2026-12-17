import { drain, ivory } from '../GreenBend'
import type { BuildingDetail } from './types'

// https://historicengland.org.uk/listing/the-list/list-entry/1126222
// https://www.cslbrowsbeauty.com/contact/
// https://www.geograph.org.uk/photo/7725457 (November 2023, looking south)
// The frontage spans the kink in the footprint. Scale the two storeys to
// the width of the white render, ignoring the adjoining taller rooflines.
export default {
  id: 'w1288644218',
  name: 'CSL',
  aliases: ['23 Green Street', 'CSL Brows & Beauty', 'CSL Cambridge'],
  view: [71.25, -278.5, 72.07, -273.88, 2.74],
  eaves: 5.96,
  wall: 'plaster:#f0e7d8',
  roof: 'slate:#7b8065',
  facade(_k, { w, yaw }) {
    return w < 2.5 && Math.cos(yaw) < -0.92
  },
  extra(k, _b, h) {
    k.at(72.07, 0, -273.84, Math.atan2(-0.58, -4.26), () => {
      const paint = '#f5f2e9'
      const iron = 'metal:#2e302d'
      const ink = '#252927'
      const type = { font: 'Arial', weight: 400, height: 0.9, tracking: 0.13 }
      k.box(0, h / 2, 0.047, 4.282, h, 0.134, 'plaster:#f4ebd9')
      k.box(0, h - 0.044, 0.147, 4.312, 0.098, 0.232, iron)
      // Flat-capped dormer with two eight-light casements.
      k.box(0, h + 0.71, -0.909, 1.395, 1.474, 1.182, ivory)
      k.box(0, h + 1.465, -0.872, 1.492, 0.061, 1.369, iron)
      for (const s of [-1, 1]) {
        const x = s * 0.313
        k.box(x, h + 0.735, -0.303, 0.547, 1.212, 0.049, 'glass:#797e7a')
        k.box(x, h + 0.735, -0.271, 0.022, 1.224, 0.036, paint)
        for (const dy of [0.432, 0.735, 1.038]) k.box(x, h + dy, -0.27, 0.558, 0.024, 0.031, paint)
      }
      k.box(0, 4.574, 0.15, 2.182, 1.898, 0.123, ivory)
      k.box(0, 3.596, 0.182, 2.315, 0.082, 0.306, paint)
      for (const x of [-0.748, 0, 0.748]) {
        const width = x ? 0.424 : 0.837
        k.box(x, 4.574, 0.21, width, 1.738, 0.036, 'glass:#4d5046')
        k.box(x, 4.574, 0.237, width, 0.049, 0.064, paint)
      }

      k.box(0, 1.576, 0.165, 4.199, 3.115, 0.092, paint)
      k.box(0, 0.075, 0.199, 4.192, 0.112, 0.103, iron)
      k.box(0, 2.879, 0.235, 4.248, 0.638, 0.192, paint)
      k.box(0, 3.224, 0.225, 4.274, 0.086, 0.316, 'stone:#b3aa98')
      k.sign(-1.231, 2.815, 0.338, 1.02, 0.401, 'CSL', 'transparent', ink, 0, type)
      k.sign(0.676, 2.749, 0.338, 2.096, 0.201, 'BROWS · BEAUTY', 'transparent', ink, 0, type)
      k.sign(1.824, 3.075, 0.338, 0.194, 0.11, '23', 'transparent', ink, 0, type)
      for (const side of [-1, 1]) {
        k.rod(side * 2.02, 2.817, 0.327, side * 1.944, 2.823, 0.508, 0.029, iron)
        k.rod(side * 1.946, 2.825, 0.508, side * 1.827, 2.777, 0.474, 0.045, 'metal:#706b61')
      }

      // Clear three-bay display. Only the door is frosted. The interior
      // behind the table and small plants is an approximation.
      k.box(-0.596, 1.541, 0.206, 2.431, 1.876, 0.061, 'shopWindow:#564f41')
      k.box(-0.596, 0.556, 0.247, 2.565, 0.097, 0.237, ivory)
      k.box(-0.596, 1.934, 0.261, 2.434, 0.036, 0.063, paint)
      for (const s of [-1, 1]) {
        k.box(-0.596 + s * 0.407, 1.541, 0.263, 0.042, 1.899, 0.054, paint)
        k.box(-0.596 + s * 1.226, 1.541, 0.253, 0.076, 1.942, 0.116, ivory)
        const x = -0.596 + s * 1.038
        k.cyl(x, 0.677, 0.284, 0.069, 0.053, 0.139, ivory, 8)
        for (let j = -1; j <= 1; j++)
          k.ball(x + j * 0.046, 0.806 - j * j * 0.034, 0.292, 0.038, 0.093, 0.031, '#4c6640')
      }
      k.sign(-0.596, 1.771, 0.284, 0.582, 0.218, 'CSL', 'transparent', '#d9cdb6', 0, type)
      k.box(-0.596, 0.988, 0.242, 0.711, 0.046, 0.052, '#907964')
      k.cyl(-0.596, 0.796, 0.248, 0.024, 0.027, 0.382, iron)
      // Door and letter plate on the right next to the rainwater pipe.
      k.box(1.278, 1.306, 0.217, 1.196, 2.506, 0.113, ivory)
      k.box(1.278, 1.302, 0.277, 0.978, 2.339, 0.035, paint)
      k.box(1.278, 1.789, 0.302, 0.741, 1.147, 0.039, 'glass:#54534b')
      k.box(1.278, 1.086, 0.323, 0.329, 0.098, 0.062, 'metal:#bcb9ae')
      for (const x of [1.067, 1.489]) k.box(x, 0.612, 0.297, 0.347, 0.678, 0.025, ivory)
      k.rod(0.829, 1.231, 0.352, 0.829, 1.419, 0.352, 0.018, 'metal:#847c71')
      k.sign(1.814, 1.761, 0.282, 0.147, 0.117, '23', 'transparent', ink, 0, type)
      k.box(1.278, 0.08, 0.296, 1.078, 0.116, 0.387, 'stone:#8d8272')
      drain(k, 2.091, h)
    })
  },
} satisfies BuildingDetail
