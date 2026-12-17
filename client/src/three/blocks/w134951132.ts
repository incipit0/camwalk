import { iron, millShop, sans } from '../regional/millCoopShops'
import { display, shopDoor, shopfront } from '../regional/millGuestShops'
import type { BuildingDetail } from './types'

// The leasing pictures predate the November vacancy record. Retain the
// inset shop, projecting sign support and colours, omit the old branding.
// https://www.rightmove.co.uk/properties/773401063556017
// https://www.openstreetmap.org/node/14417237510
const brown = 'brick:#7b6252',
  dark = '#302d2f',
  rim = '#b52e2d',
  yellow = '#e1c685'
const model: BuildingDetail = {
  id: 'w134951132',
  name: '48 Mill Road',
  view: [1216.53, 349.21, 1209.9, 358.85, 3.46],
  ...millShop([1212.7, 360.7], brown, 6.334, (k, w) => {
    k.box(0, 6.307, 0.06, w, 0.117, 0.235, iron)
    k.box(0, 4.687, 0.044, w - 0.414, 1.739, 0.111, '#654f44')
    for (let i = 0; i < 14; i++) k.box(0, 3.847 + i * 0.13, 0.108, w - 0.414, 0.044, 0.039, '#4e413b')
    for (const [x, n] of [
      [-1.462, 4],
      [1.992, 3],
    ]) {
      const span = n * 0.692
      k.box(x, 4.698, 0.139, span + 0.126, 1.682, 0.074, dark)
      for (let i = 0; i < n; i++) {
        const centre = x + (i - (n - 1) / 2) * 0.692
        k.box(centre, 4.699, 0.184, 0.612, 1.483, 0.046, 'glass:#98a3ae')
        k.box(centre, 4.933, 0.217, 0.63, 0.041, 0.044, dark)
        k.box(centre, 4.206, 0.219, 0.644, 0.074, 0.061, dark)
      }
      k.box(x, 3.851, 0.166, span + 0.221, 0.082, 0.234, iron)
    }
    shopfront(k, w, dark, 1, (span) => {
      k.box(0, 2.414, 0.172, span - 0.22, 0.741, 0.215, yellow)
      for (const y of [0.099, 3.492]) k.box(0, y, 0.33, span, 0.12, 0.119, rim)
      for (const s of [-1, 1]) {
        const x = (s * (span - 1.892)) / 2
        display(k, x, span / 2 - 1.142, dark, 'glass:#85908e', 0.174)
        k.box(x, 0.651, 0.163, span / 2 - 1.236, 0.807, 0.058, '#606362')
        k.box(x, 1.095, 0.173, span / 2 - 1.241, 0.047, 0.063, iron)
        shopDoor(k, s * 0.464, 0.918, dark)
      }
      k.box(span / 2 - 0.072, 1.755, 0.302, 0.132, 3.462, 0.134, rim)
    })
    k.sign(w / 2 - 0.529, 2.568, 0.18, 0.436, 0.291, '48', 'transparent', '#ece5d4', 0, sans)
    // Free-standing blade inside the shop's inset, east of the wall loops.
    k.box(0.723, 1.404, 1.172, 0.307, 2.878, 0.492, 'metal:#4d4c4c')
    k.box(0.723, 2.573, 0.8, 0.396, 0.642, 1.381, yellow)
    k.box(0.723, 0.04, 1.172, 0.369, 0.118, 0.548, iron)
  }),
}
export default model
