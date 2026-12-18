import type { Kit } from '../kit'
import { cresting, fascia, field, millGables } from '../regional/millGables'
import { panel, quad } from '../regional/millPanels'
import type { Point } from '../regional/millParadeRoof'
import type { BuildingDetail } from './types'

// 92A. Ian Olsson's March 2021 photographs show the splayed entrance,
// navy joinery, gold rule, yellow fittings and glazed display stands.
// The July 2024 panorama confirms the cornice cresting and pale bay.
// https://taank.co.uk/a-warm-welcome-to-your-new-taank-practice/
// https://taank.co.uk/wp-content/uploads/2021/03/taank-exterior-refurb-640x400.jpg
// https://www.google.com/maps/@?api=1&map_action=pano&pano=ABQnXom55oYItXA6mqk1ag&heading=236&pitch=12&fov=48
// https://docs.planning.org.uk/20250307/179/SSNS3RDXI4B00/xyr94ivz1w0l0541.pdf#page=4
// https://docs.planning.org.uk/20250307/179/SSNS3RDXI4B00/xyr94ivz1w0l0541.pdf#page=18
// https://www.cheffins.co.uk/ugc-1/1/11/0/march_2024.pdf#page=7
const navy = { body: '#24324b', shade: '#131d2d', edge: '#405676' },
  brass = '#dcb977',
  door = -0.364

// Three tapering bands round the lower rim more than the brow. The
// upholstered seats use the same profile with much smaller corner cuts.
function rounded(k: Kit, x: number, y: number, z: number, w: number, h: number, cut: number, tint: string) {
  const base = w * (0.5 - cut)
  let left: Point = [x - base, y, z],
    right: Point = [x + base, y, z]
  function band(t: number, inset: number) {
    const half = w * (0.5 - inset)
    const a: Point = [x - half, y + t * h, z],
      b: Point = [x + half, y + t * h, z]
    quad(k, left, right, b, a, tint)
    left = a
    right = b
  }
  band(cut, 0.03)
  band(1 - cut * 0.79, 0)
  band(1, cut * 0.67)
}

function display(k: Kit, x: number, y: number, h: number, frame: string, lens: string) {
  const sill = y + 0.0115,
    w = h > 0.061 ? 0.071 : 0.078,
    cut = 0.21 + (h - 0.05) * 4.2
  for (const d of [-1, 1]) {
    panel(k, x + d * 0.124, (y + 0.557) / 2, 0.23, 0.011, y - 0.557, brass)
    const c = x + d * (w / 2 + 0.008),
      arm = c + d * (w / 2 - 0.003)
    rounded(k, c, sill, 0.257, w, h, cut, frame)
    rounded(k, c, sill + 0.006, 0.26, w - 0.013, h - 0.014, cut, lens)
    k.tri(
      [c - 0.019, sill + h - 0.017, 0.262],
      [c - 0.009, sill + h - 0.014, 0.262],
      [c - 0.021, sill + h - 0.026, 0.262],
      '#b4b9ad'
    )
    // Temple runs back from the hinge to the shelf behind the lens.
    quad(
      k,
      [arm, sill + h * 0.67, 0.257],
      [arm, sill + h * 0.81, 0.257],
      [arm - d * 0.011, sill + 0.006, 0.182],
      [arm - d * 0.011, sill, 0.184],
      frame
    )
  }
  panel(k, x, sill + h * 0.59, 0.259, 0.028, 0.008, frame)
  k.box(x, y, 0.23, 0.314, 0.023, 0.103, '#eee5cc')
}

function optician(k: Kit, w: number) {
  fascia(k, w, navy)
  k.sign(-1.042, 3.035, 0.384, 1.302, 0.346, 'TAANK', 'transparent', '#f8d998', 0, {
    weight: 400,
    tracking: 0.216,
    height: 0.805,
    raised: true,
  })
  // Trim the 14 blank rows above and below the smaller type only.
  k.sign(0.628, 3.035, 0.384, 2.03, (0.346 * 64) / 92, 'OPTOMETRISTS', 'transparent', '#f8d998', 0, {
    font: 'Arial',
    weight: 400,
    tracking: 0.184,
    height: (0.614 * 92) / 64,
    raised: true,
  })
  panel(k, 0, 2.862, 0.382, w - 0.51, 0.027, '!#ffe3a0')
  cresting(k, 15, 0.124, 0.039, 3.446, 3.558, 0.477, navy.shade)
  // One continuous room extends behind the door and both displays. The
  // outer glass sits forward of the brass legs and the hanging lamps.
  k.box(0.061, 1.526, 0.041, 4.194, 2.48, 0.031, 'shopWindow:#ffedcd')
  for (const [x, y] of [
    [0.484, 1.969],
    [1.429, 2.053],
  ]) {
    panel(k, x, (2.761 + y) / 2, 0.116, 0.014, 2.761 - y, navy.shade)
    panel(k, x, y, 0.117, 0.048, 0.078, brass)
    panel(k, x, y - 0.064, 0.121, 0.061, 0.097, '!#fff1c4')
    for (const s of [-1, 1])
      k.tri(
        [x + s * 0.03, y - 0.015, 0.121],
        [x + s * 0.057, y - 0.063, 0.121],
        [x + s * 0.03, y - 0.112, 0.121],
        '!#fff1c4'
      )
  }
  // White reception counter with the low saffron chairs in front.
  panel(k, 0.371, 0.832, 0.103, 1.513, 0.519, '#ddc79c')
  panel(k, 0.371, 1.104, 0.108, 1.543, 0.062, '#fff8dc')
  for (const x of [-0.306, 0.451]) {
    rounded(k, x, 0.587, 0.111, 0.397, 0.389, 0.127, '#ffbf45')
    rounded(k, x, 0.661, 0.113, 0.306, 0.263, 0.166, '#e89a29')
    rounded(k, x, 0.636, 0.115, 0.327, 0.069, 0.117, '#ffd067')
  }
  for (const x of [-1.348, 1.532]) {
    panel(k, x, 0.806, 0.166, 0.236, 0.438, '#584738')
    panel(k, x, 1.031, 0.17, 0.253, 0.029, brass)
    for (let i = -3; i <= 3; i++) {
      const z = 0.148 + i * 0.004
      k.tri(
        [x - 0.056, 1.022, z],
        [x + i * 0.053, 1.274 + Math.cos(i) * 0.103, z],
        [x + 0.056, 1.022, z],
        i % 2 ? '#778258' : '#506347'
      )
    }
  }
  for (const [x, span, n] of [
    [-1.403, 1.239, 2],
    [1.034, 1.975, 3],
  ]) {
    k.box(x, 0.265, 0.163, span, 0.64, 0.317, navy.body)
    for (let j = 0; j < n; j++)
      field(k, x + span * ((j + 0.5) / n - 0.5), 0.275, 0.326, span / n - 0.066, 0.298, navy)
    k.box(x, 0.569, 0.248, span + 0.013, 0.077, 0.221, navy.edge)
    k.box(x, 1.648, 0.308, span, 2.092, 0.012, 'plateGlass:#aec0d6')
  }
  display(k, -1.711, 1.346, 0.064, navy.shade, '#745e50')
  display(k, -1.103, 1.116, 0.053, '#602f20', '#b3aa8b')
  display(k, 0.334, 1.206, 0.059, '#26222a', '#536069')
  display(k, 1.646, 1.423, 0.066, '#593523', '#726147')
  for (const x of [-0.777, 0.047, 1.18]) {
    k.box(x, 1.652, 0.292, 0.049, 2.16, 0.101, navy.body)
    for (const y of [0.645, 2.651]) panel(k, x, y, 0.346, 0.083, 0.097, navy.edge)
  }
  // Angled reveals converge on the unchanged doorway centre.
  for (const d of [-1, 1]) {
    const a = door + d * 0.407,
      b = door + d * 0.328
    quad(k, [a, 0.031, 0.311], [b, 0.031, 0.126], [b, 2.727, 0.126], [a, 2.727, 0.311], navy.body)
    panel(k, b, 1.347, 0.131, 0.067, 2.694, navy.shade)
  }
  k.box(door, 1.375, 0.107, 0.615, 1.474, 0.022, 'plateGlass:#adc3dc')
  panel(k, door, 2.177, 0.137, 0.639, 0.155, navy.body)
  panel(k, door, 2.675, 0.137, 0.639, 0.131, navy.body)
  panel(k, door, 0.365, 0.138, 0.647, 0.585, navy.body)
  field(k, door, 0.225, 0.147, 0.515, 0.203, navy)
  panel(k, door, 0.497, 0.157, 0.269, 0.089, '#c5c8c5')
  panel(k, door - 0.261, 1.301, 0.163, 0.026, 0.705, '#d1cdc0')
  k.box(door, 0.021, 0.172, 0.795, 0.111, 0.365, 'stone:#d7ccbc')
}

const model: BuildingDetail = {
  id: 'w134995431',
  name: 'Taank Optometrists',
  aliases: ['92A Mill Road'],
  view: [1442, 495.5, 1435.85, 504.2, 4.05],
  ...millGables({
    front: [1437.9, 505.1],
    wing: 'optician',
    shop: optician,
    downpipe: '#383536',
    bays: [{ timber: '#3a3030', plaster: 'plaster:#f6f1e4', glass: 'glass:#869bb4' }],
    dormers: [0.231],
  }),
}
export default model
