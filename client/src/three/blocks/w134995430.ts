import type { Kit } from '../kit'
import { millRoadShop, shopFrame } from '../regional/millRoad'
import type { BuildingDetail } from './types'

// The green shop between the boarded premises and the property office.
// From left to right in the 2025 photograph, a window, the glazed bistro
// entrance, another window and a separate white door to the upper floors.
// https://docs.planning.org.uk/20250307/179/SSNS3RDXI4B00/xyr94ivz1w0l0541.pdf#page=4
// https://above.guide/cambridge/food-and-drink/restaurants/fancetts
const green = '#244329',
  brass = 'metal:#c1a266'
function bistro(k: Kit, w: number) {
  shopFrame(k, w, green)
  k.sign(-0.46, 3.13, 0.277, 2.06, 0.346, 'FANCETT’S', 'transparent', '#dccaa1', 0, {
    weight: 400,
    tracking: 0.15,
  })
  for (const x of [-1.83, 0.94]) {
    k.box(x, 1.655, 0.105, 1.557, 2.096, 0.054, 'restaurantWindow:#d7cba8')
    k.box(x, 2.235, 0.178, 1.615, 0.074, 0.103, green)
    k.box(x, 0.648, 0.182, 1.689, 0.086, 0.184, green)
    // The cream half curtains hang behind the front glass.
    k.box(x, 1.034, 0.155, 1.495, 0.711, 0.029, '#e1d7bb')
    for (let i = -5; i <= 5; i++) k.box(x + i * 0.13, 1.034, 0.179, 0.032, 0.704, 0.029, '#c8bda4')
    k.box(x, 1.414, 0.198, 1.534, 0.026, 0.038, brass)
    k.box(x, 1.428, 0.225, 1.554, 1.492, 0.014, 'plateGlass:#c7d9d6')
    for (const s of [-1, 1]) k.box(x + s * 0.391, 0.32, 0.094, 0.665, 0.39, 0.064, '#2c4c32')
  }
  k.box(-0.448, 1.369, 0.104, 1.026, 2.78, 0.076, '#1a3521')
  k.box(-0.448, 1.475, 0.157, 0.799, 1.42, 0.041, 'restaurantWindow:#c4b497')
  k.box(-0.448, 2.461, 0.157, 0.815, 0.362, 0.041, 'glass:#8a9b89')
  k.box(-0.448, 0.602, 0.179, 0.273, 0.07, 0.04, brass)
  k.cyl(-0.031, 1.087, 0.223, 0.025, 0.025, 0.369, brass, 7)
  k.box(2.223, 1.36, 0.093, 0.846, 2.759, 0.046, '#ece4cf')
  k.box(2.223, 2.431, 0.127, 0.712, 0.424, 0.042, 'glass:#b5b4a1')
  for (const s of [-1, 1]) k.box(2.223 + s * 0.174, 1.148, 0.128, 0.257, 1.772, 0.04, '#d9d6c5')
}

const model: BuildingDetail = {
  id: 'w134995430',
  name: "Fancett's",
  aliases: ['96A Mill Road'],
  view: [1450.4, 500.7, 1445.15, 509.55, 4.05],
  ...millRoadShop([1447.6, 511.1], bistro, 1, false),
}
export default model
