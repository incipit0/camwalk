import type { BuildingDetail } from './types'

// The west entrance to the former St George House faces Talos on Guildhall Street.
// https://democracy.cambridge.gov.uk/documents/s44546/180829FUL%20-Report.pdf#page=2
// https://www.whitbread.co.uk/premier-inn-opens-at-cambridges-lion-yard/
// https://tw.hotels.com/en/ho3399543488/
// Dimensions and positions within the bay are estimates. See docs/places/arcade-approaches.md.
const frame = 'metal:#302d34'
const steel = 'metal:#c1c0b9'
const purple = '#54256e'

export default {
  id: 'w137152223',
  name: 'Premier Inn - Cambridge City Centre',
  aliases: [
    'Lion Yard · Guildhall Street entrance',
    'Premier Inn',
    'Premier Inn Lion Yard',
    'Premier Inn Guildhall Street',
    'Premier Inn Guild Hall Street',
    'Premier Inn Cambridge City Centre (Corn Exchange/Lion Yard)',
  ],
  view: [158.18, -84.4, 165.22, -88.01, 2.65],
  wall: 'stock:#d4ad7d',
  facade(k, { x, z }) {
    if (Math.hypot(x - 165.215, z + 88.01) > 0.1) return false

    // The tall glazing continues above the lobby doors.
    k.box(0, 3.02, 0.025, 2.67, 6.04, 0.09, frame)
    for (const s of [-1, 1]) {
      k.box(s * 0.64, 4.49, 0.075, 1.21, 2.93, 0.028, 'glass:#677782')
      k.box(s * 0.57, 1.18, 0.075, 1.05, 2.1, 0.028, 'glass:#455662')
      k.box(s * 1.23, 1.16, 0.108, 0.19, 2.32, 0.2, purple)
      k.box(s * 0.57, 0.08, 0.089, 1.1, 0.1, 0.031, steel)
      const pull = s * 0.16
      k.rod(pull, 0.69, 0.19, pull, 1.49, 0.19, 0.023, steel)
      for (const y of [0.77, 1.41]) k.rod(pull, y, 0.085, pull, y, 0.19, 0.018, steel)
    }
    k.box(0, 2.63, 0.122, 2.67, 0.66, 0.23, purple)
    k.sign(0, 2.63, 0.244, 2.31, 0.53, 'Premier Inn', 'transparent', '#fffafa', 0, {
      font: 'Arial',
      height: 0.69,
      border: false,
    })

    // The separate brown door on the left has no visitor destination.
    k.box(-3.13, 1.12, 0.036, 1.23, 2.24, 0.1, frame)
    k.box(-3.13, 1.08, 0.084, 1.09, 2.1, 0.032, '#644637')
    k.box(-2.69, 1.04, 0.12, 0.056, 0.19, 0.055, steel)
    return true
  },
} satisfies BuildingDetail
