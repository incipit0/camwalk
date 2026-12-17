import type { Kit } from '../kit'
import { coventShop } from '../regional/millCoventShops'
import { sash } from '../regional/millNorth'
import { door, oriel } from '../regional/millWestShops'
import type { BuildingDetail } from './types'

// Two white transomed café windows and an angled glazed entrance, under
// copper letters and individual lamps. The road plaque faces Covent Garden.
// https://dynamic-media-cdn.tripadvisor.com/media/photo-o/14/a4/47/c4/5-blends-coffee-house.jpg
const blue = '#394d59',
  copper = '#d89358',
  white = '#f2eee3',
  brass = 'metal:#c0995c'
function coffeeWindow(k: Kit, w: number, side: -1 | 1) {
  const x = -side * 0.375,
    width = w - 1.872
  // At each end of the chamfer the pilaster meets a different street.
  k.box(-side * 0.134, 1.354, 0.251, w - 0.268, 2.791, 0.522, blue)
  k.box(0, 3.138, 0.266, w - 0.008, 0.846, 0.571, blue)
  k.box(0, 3.553, 0.273, w + 0.001, 0.073, 0.613, 'metal:#3a3f40')
  k.sign(0, 3.087, 0.565, w - 0.283, 0.487, '5 BLENDS COFFEE HOUSE', 'transparent', copper, 0, {
    raised: true,
    weight: 800,
    height: 0.971,
    border: false,
  })
  for (const j of [-1, 0, 1]) {
    const lamp = j * w * 0.323
    k.rod(lamp, 3.512, 0.501, lamp, 3.609, 0.896, 0.023, brass)
    k.rod(lamp, 3.609, 0.896, lamp, 3.487, 0.919, 0.022, brass)
    k.cyl(lamp, 3.455, 0.927, 0.064, 0.137, 0.148, brass, 10, -0.349)
    k.ball(lamp, 3.389, 0.903, 0.084, 0.048, 0.078, '#ffe6a3')
  }
  k.box(x, 1.517, 0.521, width, 2.346, 0.059, white)
  k.box(x, 1.532, 0.558, width - 0.107, 2.208, 0.031, 'cafeWindow:#ceb18c')
  k.box(x, 2.097, 0.589, width, 0.057, 0.048, white)
  for (const s of [-1, 1]) {
    k.box(x + (s * width) / 6, 2.358, 0.593, 0.061, 0.542, 0.047, white)
    const u = x + s * (width / 2 + 0.284)
    k.box(u, 1.799, 0.517, 0.415, 0.647, 0.067, white)
    k.box(u, 1.799, 0.554, 0.371, 0.598, 0.023, '#30393d')
    for (let i = 0; i < 5; i++)
      k.box(u, 1.917 - i * 0.073, 0.575, 0.245 - (i % 3) * 0.052, 0.013, 0.012, '#c1bdaa')
  }
  k.box(x, 1.144, 0.607, width - 0.126, 0.135, 0.094, '#b48852')
  for (let i = 0; i < 6; i++) {
    k.cyl(x + ((i - 2.5) * width) / 7, 1.289, 0.627, 0.075, 0.056, 0.155, i % 2 ? '#d1b08a' : white, 8)
  }
  k.box(x, 1.525, 0.712, width - 0.101, 2.204, 0.014, 'plateGlass:#dee1d3')
  k.sign(x, 0.895, 0.726, 1.83, 0.339, '5 BLENDS', 'transparent', white, 0, { height: 1 })
  k.sign(x, 0.642, 0.726, 1.83, 0.207, 'COFFEE HOUSE', 'transparent', white, 0, { height: 1 })
  k.box(x, 0.357, 0.622, width + 0.085, 0.082, 0.298, white)
}
function coventGarden(k: Kit, w: number) {
  const width = 5.397
  k.at((w - width) / 2, 0, 0, 0, () => coffeeWindow(k, width, 1))
  k.sign(w / 2 - 1.619, 3.94, 0.047, 2.068, 0.232, 'COVENT GARDEN', white, '#393335')
  k.box(0, 6.136, 0.069, w, 0.158, 0.182, 'metal:#43403e')
  for (const x of [-5.217, -1.872, 1.269]) sash(k, x, 4.619, 1.108, 1.634)
  k.cyl(1.974, 3.046, 0.12, 0.055, 0.055, 6.102, 'metal:#494449', 8)
  door(k, 0.945, 1.139, '#674839', 1.562, 'glass:#8d928d')
  for (const x of [-5.217, -1.872]) sash(k, x, 1.614, 1.061, 1.353)
}
function fiveBlends(k: Kit, w: number) {
  coffeeWindow(k, w, -1)
  k.at(-w / 2, 0, 0, 0, () => {
    k.box(-0.276, 3.136, 0.27, 0.551, 0.846, 0.553, blue)
    k.box(-0.284, 3.553, 0.285, 0.576, 0.073, 0.577, 'metal:#3a3f40')
    k.at(-0.124, 0, 0.124, -Math.PI / 4, () => {
      door(k, 0, 1.166, white, 0.105, 'glass:#928a7c')
      k.box(0, 0.856, 0.134, 1.086, 0.119, 0.058, white)
      for (const s of [-1, 1]) k.box(s * 0.532, 1.35, 0.129, 0.093, 2.71, 0.09, white)
      k.box(0, 2.223, 0.13, 1.104, 0.079, 0.091, white)
      k.cyl(0.395, 1.153, 0.201, 0.024, 0.024, 0.427, brass, 8)
      k.sign(0, 2.457, 0.163, 0.816, 0.227, '5 BLENDS', white, blue, 0, { height: 0.847 })
      k.box(0, 2.738, 0.081, 1.242, 0.083, 0.259, blue)
    })
  })
  oriel(k, 0, white, 2.843, 3)
  k.box(0, 5.382, 0.703, 2.797, 0.066, 0.062, white)
  for (let j = -4; j <= 4; j++) {
    if (j % 3 !== 0) k.box(j * 0.307, 5.579, 0.694, 0.028, 0.397, 0.038, white)
  }
  k.box(0, 5.586, 0.694, 2.794, 0.029, 0.043, white)
  k.box(0, 6.167, 0.309, 2.956, 0.138, 0.948, 'slate:#696663', 0.432)
  for (const s of [-1, 1])
    k.box(
      (s * w) / 4,
      7.295,
      0.045,
      Math.hypot(w / 2, 2.29) + 0.153,
      0.157,
      0.208,
      'stone:#928166',
      0,
      0,
      -s * Math.atan2(2.29, w / 2)
    )
}
const model: BuildingDetail = {
  id: 'w135037223',
  name: '5 Blends Coffee House',
  aliases: ['42 Mill Road', 'Five Blends Coffee House'],
  view: [1179.6, 324.79, 1171.85, 336.05, 3.83],
  ...coventShop(
    {
      front: [1174.8, 337.7],
      wall: 'stock:#b6a180',
      eaves: 6.15,
      ridge: 8.44,
      corner: coventGarden,
      end: 'both',
    },
    fiveBlends
  ),
}
export default model
