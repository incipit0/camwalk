import type { Kit } from '../kit'
import { attic, display, door, oriel, panelDoor, pilaster, westShop } from '../regional/millWestShops'
import type { BuildingDetail } from './types'

// As-built elevation in 17/1091/FUL, updated against the restaurant's
// frontage photograph: two white lights, small door, red side entrance.
// https://democracy.cambridge.gov.uk/documents/s40925/Drawing%20Pack%20December%202017.pdf#page=73
// https://www.tucasatapas.co.uk/
const white = '#f0eee7',
  charcoal = '#373d47',
  brass = '#d2a968'
function restaurant(k: Kit, w: number) {
  attic(k, 0, white, 1.794)
  oriel(k, 0, white, 1.391, 1)
  for (const y of [4.223, 5.827]) k.box(0, y, 0.019, w, 0.108, 0.061, 'brick:#a65d47')
  const left = 0.145 - w / 2,
    right = w / 2 - 1.173,
    entry = (left + right) / 2
  k.box(0, 3.095, 0.137, w - 0.049, 0.671, 0.229, charcoal)
  k.box(0, 3.453, 0.138, w - 0.039, 0.101, 0.308, 'metal:#38383c')
  panelDoor(k, right + 0.644, 0.952, '#972c47', '#70243a')
  door(k, entry, 0.981, white, 0.198, 'restaurantWindow:#cfbc97')
  k.sign(entry, 3.088, 0.263, 2.141, 0.501, 'TU CASA', 'transparent', white, 0, {
    weight: 500,
    height: 0.77,
    tracking: 0.034,
    raised: true,
  })
  // A printed menu on the glass, paired etched roundels and the gold
  // fans on the fascia are reduced to their large graphic shapes.
  k.box(entry, 1.182, 0.136, 0.384, 0.551, 0.027, '#302f32')
  for (let row = 0; row < 5; row++) k.box(entry, 1.332 - row * 0.071, 0.154, 0.255, 0.013, 0.015, '#cbbeaa')
  for (const s of [-1, 1]) {
    const post = s < 0 ? left : right
    pilaster(k, post, white, charcoal)
    k.box(post, 2.724, 0.267, 0.148, 0.342, 0.16, charcoal, -0.314)
    for (const dir of [-1, 1])
      k.box(post + dir * 0.094, 3.578, 0.253, 0.274, 0.078, 0.241, charcoal, 0, 0, -dir * 0.724)
    const a = s < 0 ? left + 0.119 : entry + 0.48,
      b = s < 0 ? entry - 0.48 : right - 0.119,
      cx = (a + b) / 2
    k.box(cx, 0.177, 0.071, b - a, 0.523, 0.161, white)
    display(k, a, b, white, 'restaurantWindow:#e9d4b6', 0.394, 2.783)
    for (let i = -3; i <= 3; i++) {
      const angle = i * 0.384
      k.box(
        cx + 0.189 * Math.sin(angle),
        2.809 + 0.189 * Math.cos(angle),
        0.261,
        0.025,
        0.35,
        0.021,
        brass,
        0,
        0,
        -angle
      )
    }
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8
      k.box(
        cx + 0.354 * Math.cos(a),
        1.485 + 0.354 * Math.sin(a),
        0.234,
        0.012,
        0.144,
        0.013,
        '#d9e3dc',
        0,
        0,
        a
      )
    }
    k.sign(cx, 1.487, 0.249, 0.607, 0.137, 'TU CASA', 'transparent', '#e9ece6', 0, { height: 0.88 })
  }
}
const model: BuildingDetail = {
  id: 'w135037211',
  name: 'Tu Casa',
  aliases: ['Tu Casa Tapas Restaurant', '8 Mill Road'],
  view: [1085.04, 265.66, 1078.55, 275.5, 3.3],
  ...westShop([1080.9, 277.1], 'stock:#b99a78', restaurant, true),
}
export default model
