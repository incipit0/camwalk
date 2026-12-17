import { iron, ivory, millShop, sans, setBackHouse } from '../regional/millCoopShops'
import type { BuildingDetail } from './types'

// Simon Middleton's 2026 view shows the red six-panel stall risers,
// a white lattice of four lights high and a separate door to No 46.
// https://capturingcambridge.org/mill-road-area/mill-road/44-mill-road-the-locomotive/
const red = '#af2726',
  shadow = '#7c201e',
  brick = 'stock:#9a866f'
const model: BuildingDetail = {
  id: 'w134951127',
  name: "Marvin's Sandwiches, Mill Road",
  aliases: ['44 Mill Road', 'The Locomotive', 'Marvin’s Mill Road'],
  view: [1206.75, 342.49, 1199.8, 349.95, 3.23],
  ...millShop([1204, 352.6], brick, 3.576, (k, w) => {
    setBackHouse(k, w, 3.81, 5.904, brick, [-0.103, -0.074], [0.154, 0.365, 0.656, 0.877])
    k.box(0, 1.767, 0.061, w, 3.623, 0.16, red)
    k.box(0, 3.539, 0.184, w, 0.109, 0.407, ivory)
    k.box(0, 3.211, 0.168, w, 0.067, 0.264, ivory)
    k.sign(0, 3.345, 0.227, 0.412, 0.175, '44', 'transparent', ivory, 0, sans)
    const left = w / 2 - 1.254,
      right = w / 2 - 1.989
    for (const s of [-1, 1]) {
      const panel = s < 0 ? left : right,
        centre = s * (1.023 + panel / 2)
      k.sign(centre, 3.348, 0.212, 1.757, 0.251, 'MARVIN’S', 'transparent', ivory, 0, { ...sans, height: 0.86 })
      for (const x of [s * 0.906, ...(s > 0 ? [w / 2 - 0.905] : []), s * (w / 2 - 0.124)]) {
        k.box(x, 1.827, 0.192, 0.227, 2.818, 0.153, ivory)
        k.box(x, 0.198, 0.217, 0.239, 0.489, 0.167, red)
      }
      k.box(centre, 1.693, 0.152, panel, 1.13, 0.069, 'cafeWindow:#cfb290')
      if (s > 0) k.box(centre, 1.499, 0.196, panel - 0.076, 0.708, 0.016, '#e6e8dd')
      k.box(centre, 1.698, 0.222, 0.081, 1.146, 0.12, red)
      k.box(centre, 1.079, 0.193, panel, 0.106, 0.221, red)
      k.box(centre, 0.084, 0.166, panel, 0.196, 0.176, shadow)
      for (let i = 0; i < 6; i++) {
        const x = centre + ((i - 2.5) * panel) / 6
        k.box(x, 0.597, 0.159, panel / 6 - 0.064, 0.636, 0.048, shadow)
        k.box(x, 0.597, 0.193, panel / 6 - 0.124, 0.559, 0.046, '#bc322b')
      }
      k.box(s * 0.391, 1.152, 0.148, 0.757, 2.229, 0.065, shadow)
      k.box(s * 0.391, 1.153, 0.179, 0.7, 2.163, 0.071, red)
      k.box(s * 0.391, 1.601, 0.222, 0.562, 0.979, 0.046, 'restaurantWindow:#bd9d83')
      for (const i of [-1, 1]) k.box(s * 0.391 + i * 0.15, 0.594, 0.217, 0.233, 0.688, 0.048, shadow)
      k.box(s * 0.106, 1.281, 0.279, 0.045, 0.432, 0.075, iron)
    }
    for (const [x, width, n] of [
      [-1.023 - left / 2, left, 14],
      [0, 1.59, 6],
      [1.023 + right / 2, right, 12],
    ]) {
      k.box(x, 2.751, 0.17, width, 0.867, 0.074, 'glass:#acb7b3')
      for (let i = 0; i <= n; i++) k.box(x + (i / n - 0.5) * width, 2.76, 0.228, 0.044, 0.888, 0.067, ivory)
      for (let i = 0; i <= 4; i++) k.box(x, 2.327 + i * 0.215, 0.217, width, 0.042, 0.068, ivory)
    }
    const end = w / 2 - 0.512
    k.box(end, 1.802, 0.169, 0.572, 2.588, 0.066, ivory)
    k.box(end, 1.793, 0.195, 0.472, 2.456, 0.049, red)
    k.sign(end, 1.793, 0.235, 1.892, 0.334, 'SANDWICHES', 'transparent', ivory, 0, {
      ...sans,
      vertical: true,
      tracking: 0.098,
    })
    k.box(0, 0.042, 0.18, 1.563, 0.126, 0.416, red)
  }),
}
export default model
