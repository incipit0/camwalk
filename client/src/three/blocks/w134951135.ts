import type { Kit } from '../kit'
import { ivory, millShop, sans } from '../regional/millCoopShops'
import { bevel, locomotiveRoof } from '../regional/millLocomotive'
import { bar, ellipse, panel, quad } from '../regional/millPanels'
import type { Point } from '../regional/millParadeRoof'
import type { BuildingDetail } from './types'

// The Cheffins letting photos of No. 48 show the return and plain yellow
// fascia above the black shutter. The separate panelled door is visible
// straight on in Simon Middleton's photograph of No. 44 in 2026.
// https://www.rightmove.co.uk/properties/773401063556017
// https://capturingcambridge.org/mill-road-area/mill-road/44-mill-road-the-locomotive/
// The October 2024 view also shows four blue tile courses and the
// raised furniture outline on the fascia above the glazed entrance.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=6_XjcZtVAjXZF9hZl49etA&heading=215&pitch=5
const lemon = '#f9e69a',
  honey = '#be9e5b',
  dark = '#463f36',
  ink = '#242527',
  blue = '#283a50'

function tiles(k: Kit, x: number, z: number, w: number) {
  const n = Math.ceil(w / 0.301),
    grout = '#99a2a2'
  // Lay out the long joints once across the four courses.
  panel(k, x, 0.197, z, w, 0.438, blue)
  for (const y of [0.043, 0.255]) panel(k, x, y, z + 0.006, w, 0.102, '#2e3e55')
  for (let i = 0; i < 4; i++) panel(k, x, 0.096 + i * 0.106, z + 0.012, w, 0.005, grout)
  for (let i = 1; i < n; i++) panel(k, x + w * (i / n - 0.5), 0.202, z + 0.017, 0.007, 0.424, grout)
}

function mural(k: Kit) {
  // The 1.86 m exposed cheek carries a black chair in profile and
  // vertical lettering. Draw the angled back, scroll and seat separately.
  tiles(k, -0.928, 0.024, 1.85)
  quad(k, [-1.826, 0.616, 0.032], [-0.622, 0.65, 0.032], [-0.642, 1.428, 0.032], [-1.826, 1.333, 0.032], ink)
  quad(k, [-0.898, 1.149, 0.038], [-0.632, 1.121, 0.038], [-0.409, 2.168, 0.038], [-0.526, 2.183, 0.038], ink)
  quad(k, [-1.25, 1.311, 0.041], [-0.64, 1.321, 0.041], [-0.598, 1.807, 0.041], [-0.82, 1.432, 0.041], ink)
  quad(k, [-0.767, 1.431, 0.045], [-0.69, 1.499, 0.045], [-0.455, 2.155, 0.045], [-0.614, 2.065, 0.045], ink)
  // The carved end on the chair back curls towards the edge of the lettering.
  ellipse(k, -0.491, 2.162, 0.05, 0.089, 0.073, ink, 12)
  quad(
    k,
    [-1.717, 1.269, 0.053],
    [-0.954, 1.29, 0.053],
    [-0.956, 1.306, 0.053],
    [-1.717, 1.31, 0.053],
    '#4f4c4b'
  )
  for (const x of [-1.747, -0.734]) {
    quad(
      k,
      [x - 0.03, 0.436, 0.029],
      [x + 0.04, 0.436, 0.029],
      [x + 0.069, 0.641, 0.029],
      [x - 0.081, 0.641, 0.029],
      ink
    )
  }
  panel(k, -1.268, 0.711, 0.048, 1.041, 0.019, '#5c5551')
  for (const [x, title, length, size] of [
    [-0.116, 'from furniture restoration', 2.047, 0.166],
    [-0.292, 'to modern upholstery', 1.903, 0.17],
    [-0.439, 'Cambridge Upholsterer', 1.161, 0.105],
  ] as const)
    k.sign(x, 0.428 + length / 2, 0.052, length, size, title, 'transparent', ink, 0, {
      ...sans,
      vertical: true,
      height: 0.97,
      weight: 800,
    })
  bar(k, -0.926, 3.079, 0.07, 1.85, 0.064, 0.075, honey)
  k.box(-0.928, 3.448, 0.054, 1.858, 0.096, 0.147, lemon)
  k.box(-0.928, 3.547, 0.034, 1.858, 0.071, 0.18, '#928a76')
}

// The workshop photograph shows dark sample books with handles, a green
// chaise on a timber platform, chevron fabric and pale timber shelving.
// https://www.cambridgeupholsterer.co.uk/
function showroom(k: Kit, x: number, w: number) {
  const wood = '#9e7047',
    teak = '#77462e',
    cloth = '#297865'
  k.box(x, 1.506, 0.027, w, 2.204, 0.063, 'shopWindow:#9a8d74')
  k.box(x, 0.463, 0.163, w - 0.017, 0.073, 0.288, wood)
  for (const s of [-1, 1]) bar(k, x + (s * w) / 2, 1.496, 0.316, 0.061, 2.232, 0.301, dark)
  const cushion = x - 0.891
  panel(k, cushion, 1.137, 0.089, 0.53, 0.426, '#e4dfc7')
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 4; j++) {
      const u = cushion - 0.256 + i * 0.064,
        y = 0.941 + j * 0.092,
        a = y + (i % 2) * 0.046,
        b = y + (1 - (i % 2)) * 0.046
      quad(
        k,
        [u, a, 0.095],
        [u + 0.064, b, 0.095],
        [u + 0.064, b + 0.031, 0.095],
        [u, a + 0.031, 0.095],
        '#50716b'
      )
    }
  bar(k, cushion, 0.918, 0.103, 0.613, 0.051, 0.057, wood)
  for (const s of [-1, 1]) bar(k, cushion + s * 0.239, 0.699, 0.096, 0.039, 0.433, 0.034, teak)
  // Wood-framed upholstery and a curved crest, kept behind the outer pane.
  k.at(x - 0.281, 0, 0, 0, () => {
    for (const s of [-1, 1]) {
      const u = s * 0.659
      quad(
        k,
        [u - 0.032, 0.48, 0.247],
        [u + 0.032, 0.48, 0.247],
        [u + 0.067, 0.713, 0.247],
        [u - 0.067, 0.713, 0.247],
        teak
      )
    }
    const crest = [
      [-0.72, 0.867],
      [-0.621, 0.95],
      [-0.336, 0.981],
      [-0.12, 1.034],
      [0.19, 1.32],
      [0.344, 1.382],
      [0.484, 1.357],
      [0.58, 1.281],
      [0.65, 1.061],
      [0.74, 1.043],
    ]
    // The front and timber edging meet along the continuous crest.
    let foot: Point | undefined, seam: Point | undefined, edge: Point | undefined
    for (const [u, v] of crest) {
      const a: Point = [u, 0.753, 0.121],
        b: Point = [u, v, 0.134],
        c: Point = [u, v + 0.045, 0.161]
      if (foot && seam && edge) {
        quad(k, foot, a, b, seam, cloth)
        quad(k, seam, b, c, edge, teak)
      }
      foot = a
      seam = b
      edge = c
    }
    k.box(0, 0.706, 0.191, 1.534, 0.109, 0.192, teak)
    k.box(0, 0.817, 0.184, 1.45, 0.125, 0.191, '#459681')
    bar(k, 0, 0.768, 0.295, 1.437, 0.016, 0.048, '#e3c193')
    k.box(0.669, 0.97, 0.197, 0.148, 0.227, 0.141, cloth, 0, 0, -0.186)
    bevel(k, 0.692, 1.07, 0.252, 0.195, 0.171, 0.035, 0.034, wood)
    panel(k, 0.692, 1.07, 0.286, 0.125, 0.101, '#488878')
  })
  // Both shelves and the fabric handles have depth against the darker room.
  const rack = x + w / 2 - 0.363
  k.box(rack, 1.121, 0.08, 0.634, 1.332, 0.071, wood)
  const fabrics = ['#676765', '#d5b08a', '#6c777c', '#b56e57', '#4e5959', '#b4b29d']
  for (const y of [0.519, 0.93, 1.347]) {
    for (let i = 0; i < fabrics.length; i++) {
      const u = rack + (i - 2.5) * 0.094,
        h = 0.318 + (i % 3) * 0.017
      panel(k, u, y + h / 2, 0.173, 0.087, h, fabrics[i])
      panel(k, u, y + 0.08, 0.188, 0.063, 0.029, ivory)
      panel(k, u, y + h - 0.054, 0.188, 0.019, 0.057, ink)
    }
    bar(k, rack, y + 0.383, 0.198, 0.627, 0.042, 0.107, '#cba57c')
  }
  k.box(x, 1.498, 0.306, w - 0.046, 2.206, 0.011, 'plateGlass:#ccdfdf')
  k.sign(x, 2.356, 0.326, w - 0.286, 0.186, 'Cambridge Upholsterer', 'transparent', ivory, 0, {
    height: 0.906,
    weight: 600,
  })
}

function flatDoor(k: Kit, x: number) {
  k.box(x, 1.726, 0.042, 1.019, 3.473, 0.094, '#4a4432')
  k.box(x, 1.762, 0.121, 0.833, 3.168, 0.1, lemon)
  for (const u of [x - 0.469, x + 0.468]) bar(k, u, 1.724, 0.246, 0.095, 3.465, 0.25, lemon)
  for (const [y, h] of [
    [0.669, 0.796],
    [1.914, 1.079],
    [2.878, 0.656],
  ]) {
    bevel(k, x, y, 0.178, 0.703, h, 0.03, 0.039, honey)
    bevel(k, x, y, 0.217, 0.643, h - 0.06, 0.036, -0.037, lemon)
  }
  // Keep the decorative roundel but leave it unnumbered. The panelled
  // door in the photograph adjoins No. 44. The existing entrance in
  // the walk is on the opposite side of the window, against No. 48.
  // The lip and inset disc share the same twenty rim vertices.
  const centre: Point = [x, 1.229, 0.232]
  let rim: Point | undefined, inset: Point | undefined
  for (let i = 0; i <= 20; i++) {
    const angle = (i * Math.PI) / 10,
      c = Math.cos(angle),
      s = Math.sin(angle),
      outer: Point = [x + c * 0.243, 1.229 + s * 0.243, 0.183],
      inner: Point = [x + c * 0.208, 1.229 + s * 0.208, 0.232]
    if (rim && inset) {
      quad(k, rim, outer, inner, inset, honey)
      k.tri(inset, inner, centre, lemon)
    }
    rim = outer
    inset = inner
  }
  k.box(x - 0.364, 1.155, 0.212, 0.057, 0.176, 0.104, '#897348')
  k.box(x - 0.315, 1.185, 0.268, 0.149, 0.027, 0.044, '#c6b289')
  k.box(x, 0.073, 0.118, 0.859, 0.188, 0.271, ink)
  k.box(x - 0.184, 3.297, 0.248, 0.159, 0.079, 0.186, '#b4b6ac', 0.58)
}

const model: BuildingDetail = {
  id: 'w134951135',
  name: 'Cambridge Upholsterer',
  aliases: ['46 Mill Road'],
  view: [1211.71, 345.89, 1206.1, 354.05, 3.22],
  ...millShop([1208.2, 355.5], lemon, 3.581, (k, w) => {
    locomotiveRoof(k, w, 46)
    k.at(-w / 2, 0, 0, -1.5456, () => mural(k))
    flatDoor(k, 0.52 - w / 2)
    const span = w - 1.04,
      centre = 0.52,
      pane = span - 1.499,
      door = centre + span / 2 - 0.757
    k.box(0, 3.49, 0.147, w, 0.113, 0.369, lemon)
    k.box(0, 3.554, 0.142, w - 0.024, 0.056, 0.432, '#988d6f')
    k.box(centre, 3.14, 0.115, span, 0.64, 0.303, lemon)
    for (const s of [-1, 1]) {
      const x = centre + s * (span / 2 - 0.111)
      k.box(x, 1.501, 0.134, 0.206, 3.078, 0.281, lemon)
      k.box(x, 3.139, 0.174, 0.211, 0.634, 0.409, lemon)
      for (const y of [2.862, 3.387]) bar(k, x, y, 0.413, 0.239, 0.062, 0.102, honey)
      k.box(centre + s * 0.763, 3.055, 0.343, 0.048, 0.148, 0.168, dark, -0.27, 0, -s * 0.32)
      k.box(centre + s * 0.709, 2.984, 0.417, 0.042, 0.118, 0.036, dark, 0, 0, -s * 0.231)
      k.box(centre + s * 0.603, 3.292, 0.29, 0.044, 0.133, 0.067, honey)
    }
    k.box(centre, 3.029, 0.423, 1.518, 0.034, 0.039, dark)
    bar(k, centre, 3.357, 0.327, 1.221, 0.039, 0.064, honey)
    k.box(centre, 2.721, 0.162, span - 0.405, 0.263, 0.342, ink)
    for (let j = 0; j < 6; j++) panel(k, centre, 2.615 + j * 0.04, 0.339, span - 0.45, 0.01, '#514f4b')
    showroom(k, centre - 0.542, pane)
    k.box(-0.129, 0.194, 0.142, pane + 0.216, 0.461, 0.302, blue)
    tiles(k, -0.129, 0.298, pane + 0.216)
    tiles(k, w / 2 - 0.106, 0.285, 0.212)
    k.box(door, 1.296, 0.033, 1.076, 2.638, 0.09, honey)
    bevel(k, door, 1.156, 0.09, 1.011, 2.178, 0.041, 0.037, lemon)
    k.box(door, 1.476, 0.088, 0.878, 2.037, 0.051, 'shopWindow:#645748')
    bevel(k, door, 1.476, 0.158, 0.972, 2.129, 0.057, -0.047, lemon)
    bar(k, door, 2.244, 0.171, 0.952, 0.075, 0.072, ink)
    k.box(door, 1.19, 0.143, 0.836, 1.956, 0.014, 'plateGlass:#c1cfd1')
    k.box(door + 0.474, 1.183, 0.187, 0.033, 0.416, 0.083, '#c2ac76')
    k.box(door, 0.334, 0.134, 0.351, 0.092, 0.126, '#ab8752')
    panel(k, door, 0.334, 0.206, 0.308, 0.035, ink)
    k.box(door, 0.028, 0.148, 1.054, 0.081, 0.313, dark)
  }),
}
export default model
