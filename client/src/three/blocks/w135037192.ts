import type { Kit } from '../kit'
import { display, guestShop, shopDoor, shopfront } from '../regional/millGuestShops'
import type { BuildingDetail } from './types'

// The Afghan restaurant also serves house-roasted coffee. The counter,
// lamps and coffee service are an interpretation of that use.
// https://noshecambridge.co.uk/
const umber = '#513b33',
  brass = 'metal:#b78b53'
function noshe(k: Kit, w: number) {
  shopfront(k, w, umber, -1, (span) => {
    k.sign(0, 3.114, 0.261, span - 1.14, 0.494, 'NOSHE', 'transparent', '#f1d29d', 0, {
      weight: 700,
      tracking: 0.165,
    })
    for (const y of [2.858, 3.372]) k.box(0, y, 0.269, span - 0.48, 0.023, 0.024, brass)
    const x = -0.563,
      pane = span - 1.539
    shopDoor(k, span / 2 - 0.767, 1.126, umber, 'cafeWindow:#cfb499')
    display(k, x, pane, umber, 'cafeWindow:#d1ba94')
    k.box(x, 0.798, 0.135, pane - 0.093, 0.661, 0.074, '#976247')
    for (let i = -8; i < 9; i++) k.box(x + (i * pane) / 18, 0.795, 0.18, 0.053, 0.625, 0.045, '#7a503b')
    k.box(x, 1.135, 0.166, pane - 0.14, 0.064, 0.163, 'stone:#c1ad90')
    for (const i of [-1, 0, 1]) {
      const px = x + i * pane * 0.305,
        y = i ? 2.174 : 2.048
      k.cyl(px, (y + 2.74) / 2, 0.174, 0.016, 0.016, 2.74 - y, brass, 6)
      k.cyl(px, y, 0.174, 0.073, 0.225, 0.193, brass, 9)
      k.ball(px, y - 0.129, 0.182, 0.061, 0.081, 0.055, '!#ffdf92')
      for (const j of [-1, 0, 1]) {
        const cup = px + j * 0.262
        k.cyl(cup, 1.193, 0.178, 0.111, 0.081, 0.039, '#e2d5b4', 9)
        k.cyl(cup, 1.267, 0.178, 0.081, 0.055, 0.121, '#f5ebd7', 9)
      }
    }
    k.box(x, 1.585, 0.254, pane - 0.104, 2.188, 0.014, 'plateGlass:#e2cdb0')
    for (const s of [-1, 1]) k.box(x + (s * pane) / 6, 1.589, 0.261, 0.047, 2.242, 0.068, umber)
  })
}
const model: BuildingDetail = {
  id: 'w135037192',
  name: 'Noshe',
  aliases: ['18 Mill Road'],
  view: [1111.35, 282.86, 1104.85, 292.7, 3.97],
  ...guestShop(
    { front: [1107.8, 294.7], wall: 'stock:#d8bea0', offset: 0.154, bayWidth: 1.728, frame: '#514d49' },
    noshe
  ),
}
export default model
