import type { Kit } from '../kit'
import { millRoadShop, shopFrame } from '../regional/millRoad'
import type { BuildingDetail } from './types'

// West end of the timber-gabled run, beside the St Barnabas Road corner.
// Ian Olsson's 2021 reopening photograph shows an off-centre door, two
// plain panes to its right and very fine brass-edged display stands.
// https://taank.co.uk/a-warm-welcome-to-your-new-taank-practice/
// https://taank.co.uk/wp-content/uploads/2021/03/taank-exterior-refurb-640x400.jpg
// https://docs.planning.org.uk/20250307/179/SSNS3RDXI4B00/xyr94ivz1w0l0541.pdf#page=4
const navy = '#171f32',
  gold = 'metal:#dbbd87'
function optician(k: Kit, w: number) {
  shopFrame(k, w, navy)
  k.sign(0, 3.13, 0.274, w - 0.72, 0.444, 'TAANK OPTOMETRISTS', 'transparent', '#e2c997', 0, {
    font: 'Arial',
    weight: 400,
    tracking: 0.21,
  })
  k.box(0, 2.916, 0.272, w - 0.49, 0.019, 0.029, gold)
  for (const [x, width] of [
    [-1.403, 1.239],
    [1.034, 1.975],
  ]) {
    k.box(x, 1.674, 0.13, width, 2.276, 0.107, navy)
    k.box(x, 1.67, 0.187, width - 0.081, 2.065, 0.049, 'shopWindow:#ffebcd')
    for (const s of [-1, 1]) {
      const u = x + s * width * 0.24
      k.box(u, 0.315, 0.19, width * 0.404, 0.359, 0.06, '#212a3e')
      k.box(u, 0.947, 0.241, 0.017, 0.694, 0.022, gold)
      k.box(u, 1.29, 0.248, 0.288, 0.026, 0.087, gold)
      for (const d of [-1, 1]) k.box(u + d * 0.052, 1.346, 0.25, 0.085, 0.061, 0.041, navy)
    }
    k.box(x, 1.679, 0.297, width, 2.09, 0.015, 'plateGlass:#c7d3e5')
    k.box(x, 0.59, 0.204, width, 0.074, 0.202, navy)
  }
  k.box(1.18, 1.663, 0.311, 0.038, 2.12, 0.057, navy)
  k.box(-0.364, 1.32, 0.09, 0.822, 2.75, 0.065, '#313748')
  k.box(-0.364, 1.285, 0.129, 0.633, 1.588, 0.034, 'shopWindow:#d6b993')
  k.box(-0.364, 2.45, 0.129, 0.626, 0.364, 0.034, 'glass:#b6af9a')
  k.box(-0.364, 0.404, 0.162, 0.245, 0.064, 0.024, 'metal:#bcb8ae')
  k.box(-0.364, 0.021, 0.172, 0.795, 0.111, 0.365, 'stone:#d7ccbc')
}

const model: BuildingDetail = {
  id: 'w134995431',
  name: 'Taank Optometrists',
  aliases: ['92A Mill Road'],
  view: [1442, 495.5, 1435.85, 504.2, 4.05],
  ...millRoadShop([1437.9, 505.1], optician, 1),
}
export default model
