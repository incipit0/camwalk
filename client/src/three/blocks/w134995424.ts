import type { Kit } from '../kit'
import { millRoadShop, shopFrame } from '../regional/millRoad'
import type { BuildingDetail } from './types'

// Address and the pale-on-dark lettering come from the practice and local
// traders. The arrangement of the property cards is illustrative.
// https://millroadcambridge.org/blogs/members/pure-living
// https://www.pure-living.co.uk/contact-us
// https://docs.planning.org.uk/20250307/179/SSNS3RDXI4B00/xyr94ivz1w0l0541.pdf#page=4
const plum = '#302b34'
function office(k: Kit, w: number) {
  shopFrame(k, w, plum)
  k.sign(0, 3.131, 0.278, 3.7, 0.491, 'Pure Living', 'transparent', '#f0ece8', 0, {
    height: 0.82,
    weight: 600,
  })
  for (const s of [-1, 1]) {
    const x = s * 1.76
    k.box(x, 1.589, 0.108, 2.212, 2.289, 0.061, 'shopWindow:#aa9b92')
    for (const d of [-1, 1]) {
      const u = x + d * 0.457
      k.box(u, 1.611, 0.157, 0.017, 2.246, 0.023, 'metal:#c5beb1')
      for (let row = 0; row < 2; row++) {
        const y = 1.16 + row * 0.696
        k.box(u, y, 0.186, 0.734, 0.524, 0.024, '#ebe6da')
        k.box(u, y + 0.041, 0.208, 0.645, 0.329, 0.024, row ? '#b4b9aa' : '#a4bac3')
        k.box(u, y - 0.182, 0.208, 0.454, 0.033, 0.021, plum)
      }
    }
    k.box(x, 1.589, 0.237, 2.214, 2.302, 0.013, 'plateGlass:#dbe5ec')
    k.box(x, 0.442, 0.16, 2.253, 0.075, 0.203, plum)
  }
  k.box(0, 1.177, 0.105, 1.047, 2.406, 0.099, '#49424a')
  k.box(0, 1.26, 0.163, 0.905, 2.036, 0.038, 'glass:#887f87')
  k.box(0, 2.581, 0.128, 0.974, 0.237, 0.063, 'glass:#a7a4aa')
  k.cyl(0.373, 1.149, 0.224, 0.025, 0.025, 0.695, 'metal:#c9c3bf', 7)
}

const model: BuildingDetail = {
  id: 'w134995424',
  name: 'Pure Living',
  aliases: ['98A Mill Road'],
  view: [1455.5, 503.7, 1450.25, 512.8, 4.05],
  ...millRoadShop([1452.9, 514.5], office, 1),
}
export default model
