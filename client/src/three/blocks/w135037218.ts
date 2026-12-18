import type { Kit } from '../kit'
import { ellipse, face, quad } from '../regional/millWillisJoinery'
import { paintedLine } from '../regional/millWillisLettering'
import { display, post, privateDoor, shopDoor, willisShop } from '../regional/millWillisShops'
import type { BuildingDetail } from './types'

// The office photograph records both glazed returns into the central
// lobby, paired miniature door motifs and the text on the red risers.
// https://www.hockeys.co.uk/wp-content/uploads/2025/01/cambridge_office.jpg
// https://www.hockeys.co.uk/estate-agents/cambridge/
// https://www.google.com/maps/@?api=1&map_action=pano&pano=kDKgX2K48oLrqacfi1PbGA&heading=213&pitch=11&fov=65
// https://capturingcambridge.org/mill-road-area/mill-road/7-mill-road-waverley-house/
const cream = '#fffcf2',
  wine = '#853643',
  gable = '#565459',
  letter = '#211f1d'
// Desk and cabinets in the shared shop interior.
const room = { finish: 'shopWindow:#33312b', left: 0.039, door: -0.008, right: 0.041 }

function doorMotif(k: Kit, x: number) {
  face(k, x, 3.08, 0.324, 0.245, 0.443, wine)
  face(k, x, 3.083, 0.329, 0.196, 0.393, '#c28869')
  for (const s of [-1, 1])
    for (const [h, d] of [
      [2.93, 0.088],
      [3.038, 0.087],
      [3.147, 0.093],
      [3.245, 0.073],
    ])
      face(k, x + s * 0.052, h, 0.336, 0.083, d, '#6d2631')
  face(k, x, 3.089, 0.342, 0.079, 0.019, '#e6c08c')
}

// Small original house illustrations in acrylic holders. Vary the roof
// silhouette and masonry, with no invented address, price or sale status.
function particulars(k: Kit, x: number, y: number, index: number) {
  const mortar = ['#c78d6c', '#e4dbb8', '#c8b495', '#dcbb92'][index % 4]
  const roof = index % 3 === 0 ? '#6c5a4c' : '#7e4b37'
  const house = x + (index % 2 ? -0.023 : 0.044),
    terrace = index % 3 !== 0
  face(k, x, y, 0.239, 0.573, 0.368, '#fffef7')
  face(k, x, y + 0.043, 0.242, 0.529, 0.242, index % 2 ? '#8bb8cf' : '#bacdd2')
  face(k, x, y - 0.052, 0.244, 0.529, 0.069, '#91a767')
  face(k, house, y + 0.019, 0.246, terrace ? 0.276 : 0.218, 0.121, mortar)
  face(k, house - 0.064, y + 0.123, 0.247, 0.021, 0.051, mortar)
  if (terrace) {
    quad(
      k,
      [house - 0.153, y + 0.079, 0.249],
      [house + 0.153, y + 0.079, 0.249],
      [house + 0.109, y + 0.134, 0.249],
      [house - 0.109, y + 0.134, 0.249],
      roof
    )
    face(k, house + 0.003, y + 0.018, 0.249, 0.017, 0.112, '#efedd9')
  } else
    k.tri(
      [house - 0.129, y + 0.079, 0.249],
      [house + 0.128, y + 0.079, 0.249],
      [house + 0.028, y + 0.152, 0.249],
      roof
    )
  face(k, house - 0.018, y - 0.01, 0.25, 0.031, 0.064, letter)
  for (const s of [-1, 1]) {
    for (const yy of [0.046, -0.011]) {
      face(k, house + s * 0.072, y + yy, 0.247, 0.049, 0.044, '#efedd9')
      face(k, house + s * 0.072, y + yy, 0.25, 0.038, 0.035, '#5a6667')
    }
    k.tri(
      [house + s * 0.18 - 0.038, y - 0.046, 0.25],
      [house + s * 0.18 + 0.032, y - 0.046, 0.25],
      [house + s * 0.19, y + 0.076, 0.25],
      '#546648'
    )
  }
  face(k, x - 0.056, y - 0.109, 0.252, 0.409, 0.017, wine)
  face(k, x - 0.082, y - 0.14, 0.252, 0.355, 0.009, '#655f59')
  face(k, x + 0.221, y - 0.127, 0.252, 0.071, 0.046, '#b39a72')
}

function agents(k: Kit, w: number) {
  const left = 1.423 - w / 2,
    right = w / 2 - 0.152,
    entry = (left + right) / 2
  privateDoor(k, left - 0.654, 1.005, '#ab242e', '#792329')
  for (let i = -2; i <= 2; i++) face(k, left - 0.654 + i * 0.155, 2.444, 0.078, 0.011, 0.49, '#817572')
  k.box(0, 3.074, 0.138, w - 0.026, 0.692, 0.275, cream)
  k.box(0, 3.438, 0.18, w - 0.028, 0.104, 0.374, cream)
  face(k, entry, 3.095, 0.31, right - left - 0.15, 0.56, '#ded0ab')
  k.box(entry, 2.794, 0.246, right - left - 0.124, 0.056, 0.217, cream)
  paintedLine(k, left - 0.648, 3.084, 0.292, 0.342, 0.217, '10', wine, 0.159)
  k.sign(entry, 3.148, 0.332, 3.048, 0.417, 'HOCKEYS', 'transparent', letter, 0, {
    weight: 500,
    height: 1.127,
    tracking: 0.014,
    pixelsPerMetre: 226,
  })
  k.sign(entry + 0.578, 2.909, 0.334, 1.39, 0.123, 'ESTABLISHED 1885', 'transparent', letter, 0, {
    height: 0.945,
    weight: 500,
    pixelsPerMetre: 253,
  })
  for (const x of [0.15 - w / 2, left, right]) post(k, x, cream, cream, 0.309)
  k.box(left, 2.388, 0.335, 0.139, 0.207, 0.121, cream)
  face(k, left, 2.364, 0.402, 0.126, 0.049, wine)
  shopDoor(k, entry, 1.068, cream, room, 0.524)
  face(k, entry, 2.453, 0.093, 0.967, 0.497, cream)
  ellipse(k, entry, 2.462, 0.102, 0.174, 0.174, 0.065, '#766453', 11)
  for (const s of [-1, 1]) {
    doorMotif(k, (s < 0 ? left : right) - s * 0.55)
    const a = s < 0 ? left + 0.105 : entry + 0.554,
      b = s < 0 ? entry - 0.554 : right - 0.105
    const cx = display(k, s, a, b, 0.497, 0.332, cream, wine, room, true)
    k.sign(
      cx,
      0.231,
      0.347,
      b - a - 0.141,
      s < 0 ? 0.206 : 0.174,
      s < 0 ? '01223 356054' : 'www.HOCKEYS.co.uk',
      'transparent',
      cream,
      0,
      { height: 0.946, weight: 600, pixelsPerMetre: 225 }
    )
    for (const side of [-1, 1]) {
      const px = cx + side * (b - a) * 0.222
      for (const dir of [-1, 1]) face(k, px + dir * 0.263, 1.617, 0.216, 0.009, 2.166, '#9b968d')
      for (const [row, y] of [0.844, 1.303].entries()) particulars(k, px, y, (s + 1) * 2 + (side + 1) + row)
      face(k, px, 2.641, 0.119, 0.101, 0.027, '!#fff5df')
    }
    if (s < 0)
      k.sign(cx, 1.931, 0.339, 1.223, 0.242, 'HOCKEYS', 'transparent', letter, 0, {
        weight: 500,
        height: 1.038,
        pixelsPerMetre: 211,
      })
  }
}
const model: BuildingDetail = {
  id: 'w135037218',
  name: 'Hockeys',
  aliases: ['10 Mill Road', 'Hockeys Estate Agents'],
  view: [1090.13, 269.02, 1083.65, 278.85, 3.3],
  ...willisShop({ number: 10, front: [1086.4, 280.6], bay: gable, span: 2.056, dormer: 1.924 }, agents),
}
export default model
