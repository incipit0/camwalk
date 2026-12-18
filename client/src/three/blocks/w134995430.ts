import type { Kit } from '../kit'
import { fascia, field, millGables } from '../regional/millGables'
import { panel, quad, strip } from '../regional/millPanels'
import type { BuildingDetail } from './types'

// 96A. The name is written on the glass, under a plain green blind.
// The door photograph shows the swan-neck lamp, twin hopper lights,
// notices, polished rail and gathered curtains. July 2024 Street View
// and the sale photograph also show the pale, separate upper-floor door.
// https://www.botanicplace.com/images/location/gallery2/11.jpg
// https://media.onthemarket.com/properties/14537918/1481862264/image-0-1024x1024.jpg
// https://www.google.com/maps/@?api=1&map_action=pano&pano=ABQnXom55oYItXA6mqk1ag&heading=198&pitch=12&fov=55
// https://www.fancetts.com/
// https://docs.planning.org.uk/20250307/179/SSNS3RDXI4B00/xyr94ivz1w0l0541.pdf#page=4
// https://www.cheffins.co.uk/ugc-1/1/11/0/march_2024.pdf#page=7
// https://docs.planning.org.uk/20250307/179/SSNS3RDXI4B00/xyr94ivz1w0l0541.pdf#page=18
const green = { body: '#496435', edge: '#688057', shade: '#293a24' },
  white = { body: '#eeeae2', edge: '#fffaf2', shade: '#adaaa1' },
  door = -0.448

function curtain(k: Kit, x: number) {
  const pitch = 0.19
  panel(k, x, 1.343, 0.207, 1.567, 0.018, '#d6b074')
  // Each fold opens towards the sill and is clipped to the rail at
  // its high point. The hem continues behind the timber upstand.
  for (let i = 0; i < 8; i++) {
    const a = x + (i - 4) * pitch,
      b = a + pitch,
      m = a + pitch / 2
    const v = 1.232 + 0.014 * Math.sin(i * 7 + x)
    panel(k, m, 1.308, 0.192, 0.01, 0.073, '#b88e55')
    quad(k, [a, 0.573, 0.162], [m, 0.573, 0.22], [m, 1.282, 0.19], [a, v, 0.155], '#dfdacd')
    quad(k, [m, 0.573, 0.22], [b, 0.573, 0.162], [b, v, 0.155], [m, 1.282, 0.19], '#fffcf3')
    k.tri([a, v, 0.155], [m, 1.282, 0.19], [m, 1.153, 0.219], '#efeadd')
  }
}

function lobby(k: Kit) {
  const x = 2.223
  panel(k, x, 1.354, 0.066, 0.927, 2.786, green.shade)
  panel(k, x, 1.093, 0.088, 0.825, 2.263, white.body)
  for (const s of [-1, 1]) {
    field(k, x + s * 0.187, 1.695, 0.093, 0.318, 0.719, white)
    field(k, x + s * 0.187, 0.582, 0.093, 0.318, 0.731, white)
  }
  panel(k, x, 1.082, 0.107, 0.289, 0.062, '#443732')
  panel(k, x + 0.319, 1.084, 0.11, 0.062, 0.062, '#89724b')
  panel(k, x, 2.438, 0.083, 0.694, 0.314, '#c6c2bb')
  for (const s of [-1, 1]) panel(k, x + s * 0.146, 2.434, 0.092, 0.242, 0.217, '#e3e0d2')
}

function bistro(k: Kit, w: number) {
  fascia(k, w, green, false)
  // The blind finishes just before the white door. Its angled canvas
  // and a narrow roll cast a shadow across the upper vent lights.
  k.box(door, 3.064, 0.418, 4.41, 0.684, 0.046, green.body, -0.102)
  k.box(door, 2.725, 0.445, 4.43, 0.061, 0.121, green.edge)
  k.box(door, 1.527, 0.055, 4.493, 2.443, 0.043, 'restaurantWindow:#715c4e')
  for (const x of [-1.817, 0.922]) {
    // The transoms and a brass curtain rail sit on opposite sides
    // of the lower glass. Leave the clear strip above the curtain.
    curtain(k, x)
    k.box(x, 1.368, 0.258, 1.606, 1.505, 0.012, 'plateGlass:#a0b5b0')
    k.box(x, 0.28, 0.158, 1.714, 0.66, 0.302, green.body)
    for (const s of [-1, 1]) field(k, x + s * 0.409, 0.279, 0.313, 0.737, 0.487, green)
    k.box(x, 0.619, 0.223, 1.697, 0.077, 0.255, green.edge)
    k.box(x, 2.135, 0.226, 1.695, 0.083, 0.173, green.body)
    panel(k, x, 2.445, 0.267, 0.082, 0.533, green.body)
    panel(k, x, 2.584, 0.221, 1.546, 0.049, green.edge)
    for (const s of [-1, 1]) strip(k, x + s * 0.765, 2.211, x + s * 0.632, 2.54, 0.171, 0.019, green.shade)
    // Slim timber jambs close the gap to the wall at grazing angles.
    for (const s of [-1, 1]) k.box(x + s * 0.808, 1.639, 0.151, 0.084, 2.214, 0.287, green.body)
  }
  k.box(door, 0.297, 0.103, 1.002, 0.69, 0.182, green.body)
  field(k, door, 0.319, 0.199, 0.821, 0.417, green)
  panel(k, door, 0.339, 0.211, 0.263, 0.066, '#d3c4a7')
  for (const s of [-1, 1]) {
    panel(k, door + s * 0.445, 1.676, 0.186, 0.166, 2.133, green.body)
    panel(k, door + s * 0.484, 1.672, 0.193, 0.024, 2.131, green.edge)
  }
  panel(k, door, 2.421, 0.214, 0.989, 0.617, green.body)
  field(k, door, 2.418, 0.223, 0.884, 0.479, green)
  k.box(door, 1.379, 0.166, 0.739, 1.491, 0.01, 'plateGlass:#bda88b')
  k.sign(door, 1.816, 0.19, 0.696, 0.245, 'Fancett’s', 'transparent', '#fff6dc', 0, {
    font: '"Brush Script MT", cursive',
    weight: 600,
    raised: true,
    height: 0.813,
    pixelsPerMetre: 465,
  })
  for (const [x, y] of [
    [door - 0.135, 1.498],
    [door + 0.135, 1.498],
    [door, 1.147],
  ]) {
    panel(k, x, y, 0.18, 0.213, 0.308, '#e8ddc9')
    for (let i = 0; i < 5; i++)
      panel(k, x, y + 0.093 - i * 0.043, 0.184, i % 2 ? 0.15 : 0.113, 0.009, '#a59781')
  }
  for (const d of [-1, 1]) {
    const x = door + d * 0.237
    panel(k, x, 1.251, 0.184, 0.117, 0.117, '#36568a')
    panel(k, x, 1.279, 0.189, 0.075, 0.015, '#fff7e6')
    panel(k, x, 1.225, 0.189, 0.083, 0.009, '#d7d9cb')
  }
  panel(k, door - 0.239, 1.016, 0.184, 0.098, 0.282, '#dbc2ad')
  k.cyl(-0.031, 1.087, 0.218, 0.021, 0.021, 0.369, '#d6b57f', 8)
  // Hooded lantern above the menus.
  k.box(door, 2.423, 0.306, 0.029, 0.031, 0.215, '#37352f')
  for (const s of [-1, 1]) {
    quad(
      k,
      [door, 2.256, 0.444],
      [door + 0.049 * s, 2.256, 0.397],
      [door + 0.049 * s, 2.398, 0.397],
      [door, 2.398, 0.444],
      '!#ffe9b8'
    )
  }
  k.cyl(door, 2.406, 0.396, 0.094, 0.094, 0.026, '#313530', 8)
  lobby(k)
}

const model: BuildingDetail = {
  id: 'w134995430',
  name: "Fancett's",
  aliases: ['96A Mill Road'],
  view: [1450.4, 500.7, 1445.15, 509.55, 4.05],
  ...millGables({
    front: [1447.6, 511.1],
    wing: 'bistro',
    shop: bistro,
    downpipe: '#c9c7b9',
    bays: [{ timber: '#3d3534', plaster: 'plaster:#bf9e76', glass: 'glass:#79919e', blinds: true }],
    dormers: [-0.964, 0.711],
    stackAt: -2.435,
  }),
}
export default model
