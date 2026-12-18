import type { Kit } from '../kit'
import { panel, quad, strip } from '../regional/millPanels'
import { dormer, field, lead, paint, sash } from '../regional/millTownEnd'
import { iron, pairedSashes, parade, pendant, shelf, shopDoor, yellowStock } from '../regional/millTownParade'
import type { BuildingDetail } from './types'

// The red soldier arch and narrower opening on the left of the rebuilt
// pair are clear in the 25 December 2020 view, before Fin Boys arrived.
// https://www.geograph.org.uk/photo/6713959
function upper(k: Kit) {
  pairedSashes(k, 1.84, 3)
  const x = -3.018
  panel(k, x, 4.852, 0.011, 1.132, 2.075, '#443e37')
  sash(k, x, 4.852, 0.058, 1.042, 1.98, 4)
  panel(k, x, 4.413, 0.038, 0.932, 0.875, 'glass:#394344')
  k.box(x, 3.808, 0.065, 1.238, 0.108, 0.226, '#847868')
  panel(k, x, 5.99, 0.016, 1.158, 0.249, '#c9b79c')
  const head = (t: number) => 5.845 + 0.057 * (1 - 4 * t * t)
  const shades = ['#9e513d', '#b77257', '#ad6048']
  for (let i = 0; i < 13; i++) {
    const a = i / 13 - 0.5,
      b = a + 0.069
    const left = head(a),
      right = head(b)
    quad(
      k,
      [x + 1.13 * a, left, 0.029],
      [x + 1.13 * b, right, 0.029],
      [x + 1.221 * b, right + 0.284, 0.031],
      [x + 1.221 * a, left + 0.284, 0.031],
      shades[i % 3]
    )
  }
  dormer(k, 1.84, 'brick', yellowStock, 2)
  dormer(k, x, 'narrow', yellowStock, 4)
}

// Slatted counter, short bottle racks and three bell shades set back from
// the window glass. Leave the gap at the centre clear through to the pass.
// https://fin-boys.com/
function counter(k: Kit, w: number) {
  const left = 0.224 - w / 2,
    right = -left
  for (const [x, y] of [
    [left + 1.42, 2.163],
    [1.683, 2.029],
    [3.158, 2.146],
  ])
    pendant(k, x, y)
  const desk = left + 2.47
  panel(k, desk, 0.723, 0.149, 1.126, 0.656, '#534537')
  for (let i = 0; i < 10; i++)
    panel(k, desk + (i - 4.5) * 0.106, 0.744, 0.157, 0.069, 0.612, i % 3 ? '#9a7551' : '#b48c65')
  shelf(k, desk, 1.067, 0.183, 1.232, '#cbab87')
  const rack = left + 0.796
  panel(k, rack, 1.078, 0.067, 1.399, 1.304, '#5a4737')
  const bottles = ['#47392f', '#463e32', '#353832', '#6a5645']
  for (let j = 0; j < 3; j++) {
    const y = 0.558 + j * 0.387
    shelf(k, rack, y, 0.145, 1.402, '#b88c63')
    for (let i = 0; i < 6; i++) {
      const x = rack + 0.211 * (i - 2.5)
      const hue = bottles[(j * 3 + i) % 4]
      k.box(x, y + 0.119, 0.117, 0.093, 0.201, 0.04, hue)
      k.box(x, y + 0.247, 0.115, 0.042, 0.078, 0.022, hue)
      panel(k, x, y + 0.116, 0.141, 0.088, 0.082, (i + j) % 3 ? '#eadcbb' : '#9f694c')
    }
  }
  // Stool backs under the long service counter in the right light.
  const run = right - 0.85
  panel(k, (right + 0.85) / 2, 0.672, 0.078, run, 0.592, '#493d31')
  shelf(k, (right + 0.85) / 2, 0.984, 0.122, run, '#c6a77d')
  for (const x of [1.293, 2.421, 3.594]) {
    field(k, x, 0.777, 0.158, 0.512, 0.249, 0.026, 0.019, '#896347', '#bf9066')
    for (const side of [-1, 1]) {
      strip(k, x + side * 0.226, 0.681, x + side * 0.255, 0.398, 0.159, 0.034, iron)
      quad(
        k,
        [x + side * 0.256, 0.652, 0.158],
        [x + side * 0.257, 0.901, 0.158],
        [x + side * 0.291, 0.878, 0.127],
        [x + side * 0.294, 0.664, 0.127],
        '#8e6240'
      )
    }
    panel(k, x, 0.561, 0.137, 0.531, 0.052, '#936b4a')
  }
  panel(k, right - 0.418, 1.218, 0.127, 0.371, 0.441, iron)
  for (let i = 0; i < 5; i++)
    panel(k, right - 0.418, 1.348 - 0.053 * i, 0.133, i % 2 ? 0.21 : 0.258, 0.014, '#e8d7b9')
}

function fishButchery(k: Kit, w: number) {
  upper(k)
  const half = w / 2,
    edge = half - 0.156,
    width = edge - 0.611
  const door = 1.194
  // Line up the open pass with the glazed door. The single backing keeps
  // the view continuous through the two displays and all seven fanlights.
  k.box(0.008, 1.386, 0.024, 2 * edge - 0.036, 2.716, 0.031, 'cafeWindow:#c6b494')
  counter(k, w)
  for (const s of [-1, 1]) {
    const x = s * (0.611 + width / 2)
    k.box(x, 0.216, 0.095, width + 0.052, 0.457, 0.232, yellowStock)
    k.box(x, 0.451, 0.168, width + 0.041, 0.081, 0.252, '#c5bba2')
    k.box(x, 1.579, 0.216, width, 2.248, 0.018, 'plateGlass:#b7cbca')
    k.box(x, 2.17, 0.198, width + 0.021, 0.071, 0.12, iron)
    for (let i = 1; i <= 2; i++) panel(k, x + ((i - 1.5) * width) / 3, 2.471, 0.238, 0.044, 0.558, iron)
    k.box(s * (edge - 0.013), 1.579, 0.123, 0.077, 2.263, 0.24, iron)
    k.box(s * 0.607, 1.38, 0.125, 0.079, 2.752, 0.242, iron)
    panel(k, x, 2.229, 0.23, width - 0.079, 0.025, '#787069')
  }
  // April 2026 Street View shows grey joinery under the charcoal board.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=_YoFm-dKXek49JfVYEvb4w&heading=191&pitch=10
  shopDoor(k, 0, door, '#a6a49b', 0.778)
  panel(k, 0, 2.546, 0.167, 0.992, 0.044, iron)
  // The small round device on the entrance glass is indicated by a
  // painted rim and two strokes. No third-party mark or artwork is used.
  let rimX = 0,
    rimY = 1.56 + 0.223
  for (let i = 1; i <= 14; i++) {
    const angle = (i * Math.PI) / 7
    const x = 0.223 * Math.sin(angle),
      y = 1.56 + 0.223 * Math.cos(angle)
    strip(k, rimX, rimY, x, y, 0.145, 0.012, paint)
    rimX = x
    rimY = y
  }
  for (const y of [1.526, 1.592]) panel(k, 0, y, 0.148, 0.36, 0.014, paint)
  k.box(0, 3.079, 0.13, w - 0.048, 0.709, 0.269, '#424244')
  k.box(0, 3.469, 0.146, w - 0.021, 0.079, 0.357, lead)
  panel(k, 0, 3.409, 0.271, w - 0.052, 0.021, '#554c44')
  // Discard 15 blank rows at each edge. Preserve the cap height and density.
  k.sign(0, 3.073, 0.277, 3.264, (0.508 * 105) / 135, 'FISH BUTCHERY', 'transparent', paint, 0, {
    font: 'Arial',
    weight: 600,
    tracking: 0.021,
    height: (0.821 * 135) / 105,
  })
  for (const s of [-1, 1]) {
    k.sign(
      s * (half - 0.879),
      3.072,
      0.277,
      1.331,
      0.306,
      s < 0 ? 'FIN BOYS' : 'N°2 Mill Rd',
      'transparent',
      paint,
      0,
      { font: 'Arial', weight: 500, tracking: 0.014, height: 0.841 }
    )
  }
}

const model: BuildingDetail = {
  id: 'w135037196',
  name: 'Fin Boys',
  aliases: ['2 Mill Road', 'Fin Boys Fish Butchery'],
  view: [1068, 253.91, 1060.65, 263.9, 3.3],
  ...parade([1064.6, 266.4], yellowStock, fishButchery, true),
}
export default model
