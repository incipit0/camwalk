import { highSash, iron, ivory, millShop, sans, stone } from '../regional/millCoopShops'
import { display, shopDoor, shopfront } from '../regional/millGuestShops'
import type { BuildingDetail } from './types'

// The former steakhouse photograph resolves the four pane shop window
// and the right-hand door. The 2021 street survey records the round blade.
// https://capturingcambridge.org/mill-road-area/mill-road/52-mill-road/
// https://thegrillperiperi.co.uk/locations
const coal = '#333237',
  red = '#ad4232'
const model: BuildingDetail = {
  id: 'w135033204',
  name: 'The Grill Peri Peri',
  aliases: ['52 Mill Road', 'Peri Peri - The Grill'],
  view: [1225.59, 355.44, 1222.8, 363.9, 3.5],
  ...millShop([1225.1, 365.3], 'brick:#b88768', 6.428, (k, w) => {
    k.box(0, 6.391, 0.052, w, 0.151, 0.233, stone)
    for (const s of [-1, 1]) {
      const x = s * 1.114
      highSash(k, x, 4.911, 0.983, 1.727)
      k.box(x, 4.911, 0.124, 0.043, 1.696, 0.043, ivory)
      for (const y of [4.483, 5.339]) k.box(x, y, 0.124, 0.942, 0.038, 0.04, ivory)
      for (const dx of [-0.368, 0.368]) k.box(x + dx, 3.877, 0.061, 0.092, 0.204, 0.207, stone)
    }
    shopfront(k, w, coal, 0, (span) => {
      const pane = (span - 1.464) / 4
      const centre = -0.529
      display(k, centre, pane * 4, coal, 'restaurantWindow:#c29b75', 0.746)
      k.box(centre, 1.014, 0.143, pane * 4 - 0.123, 0.431, 0.042, '#a86a43')
      k.box(centre, 1.256, 0.164, pane * 4 - 0.127, 0.082, 0.092, '#443830')
      for (let i = 0; i < 4; i++) {
        const x = -span / 2 + 0.203 + pane * (i + 0.5)
        if (i) k.box(x - pane / 2, 1.705, 0.209, 0.078, 2.013, 0.089, coal)
        k.box(x, 1.367, 0.151, pane - 0.257, 0.144, 0.099, 'metal:#b8b4a7')
        for (const s of [-1, 1])
          k.ball(x + s * 0.142, 1.463, 0.163, 0.127, 0.07, 0.047, i % 2 ? '#d19b53' : '#94743b')
        k.box(x, 0.376, 0.178, pane - 0.109, 0.53, 0.044, '#252427')
        k.box(x, 0.376, 0.203, pane - 0.181, 0.447, 0.031, '#414047')
      }
      k.box(centre, 1.741, 0.225, pane * 4 - 0.113, 1.87, 0.012, 'plateGlass:#c2d4d6')
      shopDoor(k, span / 2 - 0.737, 1.05, coal)
      k.sign(0, 3.117, 0.269, span - 1.802, 0.49, 'THE GRILL PERI PERI', 'transparent', '#f1c169', 0, {
        ...sans,
        raised: true,
      })
      for (const s of [-1, 1])
        k.sign(s * 2.043, 3.127, 0.269, 0.361, 0.233, '52', 'transparent', ivory, 0, sans)
      const x = 0.292 - span / 2
      k.box(x, 3.491, 0.556, 0.054, 0.073, 1.169, iron)
      k.cyl(x, 3.031, 0.883, 0.393, 0.393, 0.113, red, 20, 0, 0, Math.PI / 2)
      k.cyl(x, 3.031, 0.883, 0.34, 0.34, 0.138, coal, 20, 0, 0, Math.PI / 2)
      k.cyl(x, 3.031, 0.883, 0.228, 0.228, 0.155, '#daa35a', 16, 0, 0, Math.PI / 2)
    })
  }),
}
export default model
