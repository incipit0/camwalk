import type { Kit } from '../kit'
import { coventShop } from '../regional/millCoventShops'
import { display, shopDoor, shopfront } from '../regional/millGuestShops'
import { attic } from '../regional/millWestShops'
import type { BuildingDetail } from './types'

// The passage separates this pair of single-light dormers from the broad
// divided ones on Brothers. The middle casement is much narrower.
// https://www.onthemarket.com/details/16528440/
const navy = '#263342',
  orange = '#db7434',
  cream = '#f3ecdc'

function rack(k: Kit, x: number) {
  const timber = '#ba5833'
  for (const s of [-1, 1]) k.box(x + s * 1.001, 0.487, 0.498, 0.066, 0.974, 0.493, timber)
  for (let row = 0; row < 2; row++) {
    const y = 0.096 + row * 0.461
    k.box(x, y, 0.492, 2.065, 0.085, 0.52, timber, -0.124)
    for (let i = 0; i < 4; i++) {
      const cx = x + 0.482 * (i - 1.5)
      k.box(cx, y + 0.131, 0.524, 0.462, 0.182, 0.419, '#e49447')
      k.box(cx, y + 0.137, 0.743, 0.21, 0.073, 0.023, cream)
      const colour = ['#a74230', '#819149', '#e4b836', '#be804c'][(i + row) % 4]
      for (const dx of [-0.135, 0, 0.135])
        for (const z of [0.421, 0.584])
          k.ball(cx + dx, y + 0.231 + (z < 0.5 ? 0.059 : 0), z, 0.073, 0.085, 0.075, colour)
    }
  }
}

function nipIn(k: Kit, w: number) {
  for (const side of [-1, 1]) attic(k, side * 1.762, navy, 1.208)
  for (const i of [-1, 0, 1]) {
    const x = i * 2.377,
      panes = i === 0 ? 2 : 4,
      width = panes * 0.589
    k.box(x, 4.924, 0.052, width, 1.877, 0.107, cream)
    for (let p = 0; p < panes; p++) {
      const dx = x + (p - (panes - 1) / 2) * 0.589
      k.box(dx, 4.924, 0.117, 0.515, 1.751, 0.045, 'glass:#a1b1ba')
      k.box(dx, 5.422, 0.147, 0.582, 0.064, 0.05, cream)
    }
    for (const y of [3.953, 5.928]) k.box(x, y, 0.083, width + 0.21, 0.115, 0.214, 'stone:#ded2b8')
  }
  shopfront(k, w, navy, -1, (span) => {
    k.sign(0, 3.209, 0.266, span - 2.14, 0.419, 'NIP-IN Supermarket', 'transparent', '#fb9852', 0, {
      weight: 900,
      height: 1.025,
      font: 'Arial, sans-serif',
      tracking: 0.026,
      border: false,
    })
    k.sign(0, 2.938, 0.266, 2.871, 0.177, 'WORLDWIDE FOODS', 'transparent', cream, 0, {
      tracking: 0.096,
      height: 1.04,
      weight: 900,
      font: 'Arial, sans-serif',
    })
    const width = (span - 1.654) / 2
    for (const s of [-1, 1]) {
      const x = s * (0.604 + width / 2)
      display(k, x, width, navy, 'shopWindow:#c2b797', 0.269)
      k.box(x, 2.292, 0.17, width, 0.068, 0.108, navy)
      k.box(x, 1.289, 0.153, 0.058, 2.025, 0.087, navy)
      k.box(x, 1.423, 0.19, width - 0.096, 0.074, 0.073, orange)
      for (const y of [3.287, 3.107, 2.927]) k.box(s * (span / 2 - 0.634), y, 0.263, 0.758, 0.112, 0.024, cream)
      if (s < 0) rack(k, x)
      else
        for (const i of [-1, 1]) {
          const dx = x + i * 0.643
          k.box(dx, 1.782, 0.202, 0.721, 0.858, 0.039, '#d4b77d')
          k.box(dx, 1.855, 0.226, 0.636, 0.564, 0.025, i < 0 ? '#708054' : '#a64934')
          for (const y of [1.409, 1.503]) k.box(dx, y, 0.23, 0.553, 0.038, 0.022, cream)
        }
    }
    shopDoor(k, 0, 1.208, 'metal:#a7a595', 'shopWindow:#a49c8f')
  })
}
const model: BuildingDetail = {
  id: 'w135037195',
  name: 'Nip In',
  aliases: ['30 Mill Road', 'Nip In Supermarket'],
  view: [1143.77, 303.62, 1137.55, 314.25, 3.9],
  ...coventShop(
    { front: [1141.2, 316.6], wall: 'stock:#c8b388', eaves: 6.4, ridge: 8.83, chimney: true, end: 'west' },
    nipIn
  ),
}
export default model
