import type { Kit } from '../kit'
import { face, quad } from '../regional/millWillisJoinery'
import { paintedLine } from '../regional/millWillisLettering'
import { display, privateDoor, shopDoor, willisShop } from '../regional/millWillisShops'
import type { BuildingDetail } from './types'

// The co-op's dated picture shows a yellow three-panel fascia, fine green
// insets, high transoms, hanging lights and green glazed tile risers.
// https://www.arjunawholefoods.co.uk/
// https://images.squarespace-cdn.com/content/v1/60e974f1eef18751fa147b80/1656069405312-AEZ2JKKS0GJNXSW98BCV/20220624_120825.jpg
// https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgICLxrnWMA&heading=309&pitch=13&fov=65
const yellow = '#f7d65d',
  green = '#4b6850',
  letter = '#153f2d',
  dark = '#2a3028',
  sage = '#97ad87'
// The common interior gives a dark wall to the left, a clear aisle
// through the door and timber cupboards behind the three pendants.
const room = { finish: 'shopWindow:#2a2518', left: -0.003, door: 0, right: -0.025 }

function fascia(k: Kit, w: number) {
  k.box(0, 3.108, 0.128, w - 0.031, 0.662, 0.243, yellow)
  k.box(w / 2 - 0.515, 3.86, 0.083, 0.421, 0.289, 0.166, '#d3cdbf')
  for (const i of [-1, 1]) face(k, w / 2 - 0.515 + i * 0.077, 3.669, 0.069, 0.018, 0.233, green)
  for (const y of [2.777, 3.429]) k.box(0, y, 0.143, w - 0.012, 0.065, 0.318, green)
  for (const s of [-1, 1]) {
    k.box(s * 1.132, 3.099, 0.254, 0.044, 0.621, 0.046, green)
    const x = s * (w / 4 + 0.566)
    paintedLine(k, x, 3.217, 0.266, s < 0 ? 1.089 : 0.642, 0.135, s < 0 ? 'ORGANIC' : '100%', letter, 0.173)
    paintedLine(k, x, 2.993, 0.266, 1.169, 0.132, s < 0 ? 'FRUIT & VEG' : 'VEGETARIAN', letter, 0.17)
  }
  k.sign(0, 3.192, 0.269, 1.968, 0.358, 'ARJUNA', 'transparent', letter, 0, {
    font: 'Arial,sans-serif',
    height: 1.041,
    weight: 600,
    tracking: 0.014,
    raised: true,
  })
  k.sign(0, 2.932, 0.269, 1.837, 0.159, 'WHOLEFOODS', 'transparent', dark, 0, {
    font: 'Arial,sans-serif',
    height: 1.016,
    weight: 600,
    tracking: 0.217,
    pixelsPerMetre: 242,
  })
}

// Shadowed shelf behind the outer pane. Painted bands and recessed labels
// approximate the tins and packets without introducing product names.
function shelf(k: Kit, x: number, w: number, h: number, seed: number) {
  const colours = ['#b57141', '#2b7158', '#638fb6', '#ead2a0', '#963f46', '#6d7852']
  k.box(x, h, 0.124, w, 0.034, 0.138, '#6c5141')
  for (let i = 0; i < 7; i++) {
    const px = x + ((i - 3) * w) / 7,
      span = w / 8
    const tall = 0.246 + ((i + seed) % 3) * 0.037,
      mid = h + 0.019 + tall / 2
    const tint = colours[(i + seed) % 6]
    const front = span * (i % 3 ? 0.736 : 0.927)
    face(k, px, mid, 0.126, front, tall, tint)
    for (const side of [-1, 1]) {
      const edge = px + (side * front) / 2,
        back = px + (side * span) / 2
      quad(
        k,
        [edge, mid - tall / 2, 0.126],
        [back, mid - tall / 2, 0.068],
        [back, mid + tall / 2, 0.068],
        [edge, mid + tall / 2, 0.126],
        tint
      )
    }
    const lid = mid + tall / 2
    quad(
      k,
      [px - front / 2, lid, 0.126],
      [px + front / 2, lid, 0.126],
      [px + span / 2, lid, 0.068],
      [px - span / 2, lid, 0.068],
      '#c6bb97'
    )
    face(k, px, mid + tall / 2 - 0.018, 0.132, front, 0.024, '#c6bb97')
    face(k, px, mid, 0.13, front - 0.008, 0.107, '#ecdfbb')
    face(k, px, mid - 0.014, 0.134, front * 0.719, 0.032, tint)
    face(k, px - front * 0.386, mid, 0.137, 0.008, tall - 0.018, '#ebe3bb')
  }
}

function pendants(k: Kit, x: number, w: number) {
  face(k, x, 2.441, 0.148, 0.015, 0.405, green)
  face(k, x, 2.263, 0.153, w * 0.572, 0.021, '#776c54')
  for (const s of [-1, 0, 1]) {
    const px = x + s * w * 0.276
    face(k, px, 2.179, 0.156, 0.014, 0.166, '#61584c')
    quad(
      k,
      [px - 0.097, 1.966, 0.16],
      [px + 0.097, 1.966, 0.16],
      [px + 0.04, 2.097, 0.16],
      [px - 0.04, 2.097, 0.16],
      '#c8b792'
    )
    face(k, px, 2.046, 0.165, 0.039, 0.064, '!#ffe9ae')
    face(k, px, 1.968, 0.165, 0.191, 0.014, '#fff0ce')
  }
}
function wholefoods(k: Kit, w: number) {
  const left = 0.139 - w / 2,
    right = w / 2 - 1.019,
    entry = (left + right) / 2
  fascia(k, w)
  privateDoor(k, right + 0.56, 0.821, yellow, green)
  shopDoor(k, entry, 0.926, yellow, room, 0.192)
  face(k, entry, 2.459, 0.089, 0.771, 0.404, 'glass:#524c3e')
  k.box(entry, 2.697, 0.158, 0.198, 0.043, 0.132, dark)
  k.box(entry, 2.648, 0.161, 0.153, 0.077, 0.102, '#e5c991')
  for (const s of [-1, 1]) face(k, entry + s * 0.04, 2.651, 0.218, 0.012, 0.076, dark)
  for (const s of [-1, 1]) {
    const post = s < 0 ? left : right
    k.box(post, 1.344, 0.131, 0.229, 2.786, 0.262, yellow)
    face(k, post, 1.482, 0.267, 0.091, 1.936, green)
    face(k, post, 1.482, 0.272, 0.059, 1.872, yellow)
    k.box(post, 2.637, 0.218, 0.225, 0.231, 0.188, green, -0.249)
    k.box(post, 2.516, 0.217, 0.198, 0.049, 0.198, green)
    const a = s < 0 ? left + 0.108 : entry + 0.451,
      b = s < 0 ? entry - 0.451 : right - 0.117
    const cx = display(k, s, a, b, 0.538, 0.219, yellow, '#214739', room, true)
    face(k, cx, 2.658, 0.212, b - a - 0.057, 0.097, green)
    face(k, cx, 2.658, 0.216, 0.021, 0.108, yellow)
    face(k, cx, 2.593, 0.219, b - a - 0.074, 0.023, yellow)
    for (let i = 0; i < 9; i++) face(k, a + ((i + 0.5) * (b - a)) / 9, 0.236, 0.222, 0.008, 0.509, '#657e6f')
    for (let i = 0; i < 4; i++) {
      const y = 0.101 + i * 0.117
      face(k, cx, y, 0.223, b - a, 0.009, '#657e6f')
      const x = s < 0 ? b + 0.002 : a - 0.002
      quad(
        k,
        [x, y - 0.004, 0.09],
        [x, y - 0.004, 0.219],
        [x, y + 0.004, 0.219],
        [x, y + 0.004, 0.09],
        '#657e6f'
      )
    }
    if (s > 0) pendants(k, cx, b - a)
    else
      for (const offset of [-0.405, 0.405]) {
        face(k, cx + offset, 2.553, 0.145, 0.014, 0.132, green)
        face(k, cx + offset, 2.487, 0.151, 0.055, 0.044, '!#ffe9ae')
      }
    shelf(k, cx, b - a - 0.123, s < 0 ? 0.717 : 1.301, s + 1)
    if (s < 0) {
      face(k, cx + 0.309, 0.157, 0.227, 0.264, 0.106, '#8b9c80')
      for (let j = 0; j < 3; j++) face(k, cx + 0.309, 0.128 + j * 0.029, 0.231, 0.213, 0.012, green)
      shelf(k, cx, b - a - 0.11, 1.122, 3)
      paintedLine(k, cx, 2.268, 0.221, 0.958, 0.105, 'A WORKERS’', '#f4f6cd')
      paintedLine(k, cx, 2.073, 0.221, 1.136, 0.105, 'CO-OPERATIVE', '#f4f6cd')
      face(k, cx, 1.649, 0.159, 0.862, 0.166, sage)
      k.sign(cx, 1.649, 0.168, 0.823, 0.103, 'ARJUNA WHOLEFOODS', 'transparent', letter, 0, {
        font: 'Arial,sans-serif',
        height: 0.975,
        pixelsPerMetre: 267,
      })
    } else {
      // A cluster of paper notices on the inside of the right display.
      for (const [j, tone] of ['#dcd3ad', '#e1d282', '#e3decc'].entries()) {
        const pos = cx - 0.522 + (j % 2) * 0.224,
          y = j > 1 ? 1.159 : 1.497
        face(k, pos, y, 0.177, 0.198, 0.263, tone)
        for (let i = 0; i < 5; i++)
          face(k, pos, y + 0.082 - i * 0.04, 0.182, i % 2 ? 0.127 : 0.164, i === 0 ? 0.022 : 0.013, '#797568')
      }
      face(k, cx, 0.776, 0.221, b - a - 0.054, 0.372, sage)
      // Preserve the stall and plants in their existing positions.
      k.box(cx, 0.738, 0.298, b - a + 0.047, 0.079, 0.358, '#80633d')
      for (const side of [-1, 1]) k.box(cx + side * 0.53, 0.332, 0.397, 0.063, 0.79, 0.054, 'metal:#39352a')
      k.box(cx, 1.011, 0.277, b - a - 0.071, 0.371, 0.043, dark, -0.161)
      k.sign(cx, 1.064, 0.312, b - a - 0.137, 0.152, 'Organic Fruit & Veg', 'transparent', '#f4e9d2', 0, {
        weight: 500,
      })
      for (let j = -4; j <= 4; j++) {
        k.box(cx + j * 0.129, 0.822, 0.366, 0.111, 0.085, 0.111, '#80634b')
        k.ball(cx + j * 0.129, 0.901, 0.364, 0.091, j % 2 ? 0.106 : 0.077, 0.077, j % 2 ? '#657d3a' : '#95a157')
      }
    }
  }
}
const model: BuildingDetail = {
  id: 'w135037193',
  name: 'Arjuna Wholefoods',
  aliases: ['12 Mill Road'],
  view: [1095.05, 272.26, 1088.6, 282.05, 3.3],
  ...willisShop({ number: 12, front: [1090.8, 283.5], bay: yellow, span: 1.828, dormer: 1.643 }, wholefoods),
}
export default model
