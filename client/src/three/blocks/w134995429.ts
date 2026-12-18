import type { Kit } from '../kit'
import { fascia, millGables, panel, quad, strip } from '../regional/millGables'
import type { BuildingDetail } from './types'

// Both 100A and 102A are in this outline. September 2021 shows the pair
// of green oriels and central chimney. In October 2024 the machine left
// of the exit has gone, but the transfer panel, plan and café signs remain.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=1VeA68PFhuSjIQW7a6JxAw&heading=212&pitch=13&fov=81
// https://www.google.com/maps/@?api=1&map_action=pano&pano=ghIcltYJmyW2WIbKWNREHg&heading=158&pitch=3&fov=75
// https://www.alamin.co.uk/wp-content/uploads/2020/05/abdul-kayum-arain-1-alamin.png
// https://www.alamin.co.uk/wp-content/uploads/2020/05/abdul-kayum-arain-3-alamin.png
// https://indiecambridge.com/wp-content/uploads/2022/04/The-Indie-93-4-Low-res.pdf#page=18
// https://capturingcambridge.org/wp-content/uploads/2023/12/Mill-Road-South-Side.pdf#page=68
// https://docs.planning.org.uk/20250307/179/SSNS3RDXI4B00/xyr94ivz1w0l0541.pdf#page=18
const jade = { body: '#166353', shade: '#16413e', edge: '#3f8978' },
  gold = '#d4ab5c',
  ivory = '#ece9da',
  awning = '#438e7f'

// The square capitals recur on the fascia and both glass doors. Draw
// their strokes together with the timber work, without three extra maps.
function wordmark(k: Kit, x: number, y: number, z: number, scale: number, ink: string) {
  const stroke = (a: number, b: number, u: number, v: number) =>
    strip(k, x + a * scale, y + b * scale, x + u * scale, y + v * scale, z, 0.038 * scale, ink)
  // AL-AMIN
  for (const c of [-0.71, -0.029]) {
    stroke(c - 0.09, -0.105, c, 0.117)
    stroke(c + 0.09, -0.105, c, 0.117)
    stroke(c - 0.06, -0.032, c + 0.06, -0.032)
  }
  stroke(-0.55, 0.114, -0.55, -0.113)
  stroke(-0.552, -0.094, -0.414, -0.094)
  stroke(-0.332, 0, -0.222, 0)
  for (const d of [-1, 1]) {
    const u = 0.232 + d * 0.093
    stroke(u, -0.113, u, 0.113)
    stroke(u, 0.102, 0.232, -0.024)
    stroke(0.65 + d * 0.084, 0.113, 0.65 + d * 0.084, -0.113)
  }
  stroke(0.45, 0.113, 0.45, -0.113)
  stroke(0.568, 0.107, 0.732, -0.107)
}

// ENTRANCE on the narrow strip across the right-hand door. The capitals
// and the two red decals share one draw with the rest of the joinery.
function entranceStrip(k: Kit, door: number) {
  const stroke = (i: number, x: number, y: number, u: number, v: number) => {
    const a = door + (i - 3.5) * 0.084 - 0.026
    strip(k, a + 0.052 * x, 1.016 + 0.071 * y, a + 0.052 * u, 1.016 + 0.071 * v, 0.238, 0.013, '#813a36')
  }
  for (const i of [0, 6, 7]) {
    stroke(i, 0, 0, 0, 1)
    stroke(i, 0, 0, 1, 0)
    stroke(i, 0, 1, 1, 1)
    if (i !== 6) stroke(i, 0, 0.51, 0.78, 0.51)
  }
  for (const i of [1, 5]) {
    stroke(i, 0, 0, 0, 1)
    stroke(i, 0, 1, 1, 0)
    stroke(i, 1, 0, 1, 1)
  }
  stroke(2, 0, 1, 1, 1)
  stroke(2, 0.5, 1, 0.5, 0)
  stroke(3, 0, 0, 0, 1)
  stroke(3, 0, 1, 0.9, 1)
  stroke(3, 0.9, 1, 0.9, 0.51)
  stroke(3, 0.9, 0.51, 0, 0.51)
  stroke(3, 0.39, 0.51, 1, 0)
  stroke(4, -0.05, 0, 0.5, 1.05)
  stroke(4, 1.05, 0, 0.5, 1.05)
  stroke(4, 0.18, 0.37, 0.82, 0.37)
}

function blinds(k: Kit, w: number) {
  const span = w / 2 - 0.196
  for (const s of [-1, 1]) {
    const x = (s * w) / 4
    panel(k, x, 3.069, 0.381, span, 0.541, s > 0 ? '#218352' : '#126046')
    panel(k, x, 3.306, 0.386, span, 0.019, gold)
    panel(k, x, 2.824, 0.386, span, 0.017, '#a64639')
    // Separate rollers and valances, with a gap over the store plan.
    quad(
      k,
      [x - span / 2, 2.794, 0.34],
      [x + span / 2, 2.794, 0.34],
      [x + span / 2, 2.584, 1.081],
      [x - span / 2, 2.584, 1.081],
      awning
    )
    panel(k, x, 2.464, 1.081, span, 0.257, awning)
    panel(k, x, 2.564, 1.089, span, 0.066, ivory)
    for (const d of [-1, 1]) {
      const u = x + d * (span / 2 - 0.098)
      quad(k, [u, 2.386, 0.227], [u, 2.425, 0.227], [u, 2.592, 1.084], [u, 2.553, 1.084], '#8a918c')
    }
  }
  wordmark(k, -w / 4 + 0.036, 3.043, 0.393, 1.149, ivory)
  k.sign(
    w / 4,
    2.426,
    1.096,
    5.533,
    0.219,
    'FRESH MEAT · FRESH FRUITS & VEGETABLES · HERBS & SPICES',
    'transparent',
    ivory,
    0,
    {
      font: 'Arial',
      height: 0.761,
      weight: 700,
    }
  )
  k.box(0, 3.044, 0.291, 0.409, 0.73, 0.273, jade.shade)
  k.tri([-0.212, 3.397, 0.429], [0.212, 3.397, 0.429], [0, 3.588, 0.429], jade.body)
  k.sign(0, 3.018, 0.434, 0.357, 0.292, 'حلال', 'transparent', ivory, 0, { font: 'Arial', height: 0.642 })
  // Narrow cresting along the iron cornice, interrupted by the central
  // corbel, above the two canopies.
  for (let i = -28; i <= 28; i++) {
    const x = i * 0.191
    if (i) k.tri([x - 0.043, 3.461, 0.455], [x + 0.043, 3.461, 0.455], [x, 3.587, 0.455], jade.shade)
  }
}

function plan(k: Kit) {
  panel(k, 0, 0.154, 0.154, 1.193, 0.412, 'plaster:#67736e')
  panel(k, 0, 0.558, 0.155, 1.193, 0.391, 'plaster:#efeee6')
  panel(k, 0, 0.377, 0.16, 0.011, 0.737, '#878984')
  panel(k, 0, 1.517, 0.177, 1.097, 1.622, jade.shade)
  panel(k, 0, 1.517, 0.189, 0.997, 1.527, ivory)
  // The shop's 2020 close-up shows the angled back wall of the plan,
  // two parallel blue aisles and the yellow run around the left side.
  // Keep the key and caption schematic at this scale.
  panel(k, 0, 0.843, 0.194, 0.738, 0.022, '#985344')
  function outline(inset: number, z: number, tint: string) {
    const left = -0.261 + inset,
      right = 0.232 - inset,
      floor = 0.93 + inset,
      top = 2.079 - inset
    quad(k, [left, floor, z], [right, floor, z], [right, 1.71, z], [left - 0.037, top, z], tint)
    k.tri([left - 0.037, top, z], [right, 1.71, z], [right - 0.076, top, z], tint)
  }
  outline(0, 0.194, '#343338')
  outline(0.014, 0.198, '#faf9f2')
  const yellow = '#eaba28',
    blue = '#2466ac',
    green = '#639642',
    red = '#b4343a'
  panel(k, -0.24, 1.492, 0.203, 0.04, 0.367, yellow)
  for (const y of [1.326, 1.658]) panel(k, -0.149, y, 0.204, 0.145, 0.035, yellow)
  panel(k, -0.009, 1.532, 0.203, 0.063, 0.606, blue)
  panel(k, 0.106, 1.532, 0.203, 0.034, 0.606, blue)
  panel(k, -0.181, 1.921, 0.203, 0.141, 0.033, green)
  panel(k, -0.104, 1.872, 0.204, 0.028, 0.131, green)
  panel(k, 0.044, 1.962, 0.203, 0.03, 0.112, red)
  panel(k, -0.005, 1.922, 0.204, 0.088, 0.032, red)
  for (const [i, ink] of [blue, green, yellow, red].entries()) {
    const y = 1.587 - i * 0.055
    k.tri([0.268, y - 0.017, 0.203], [0.398, y, 0.203], [0.268, y + 0.017, 0.203], ink)
  }
}

function goods(k: Kit, x: number, wide: boolean) {
  // Mixed products on two real shelves in front of the parallax room.
  const tints = ['#b76145', '#e1b353', '#789662', '#d3c9b6', '#bf7756', '#ba993f']
  const span = wide ? 1.331 : 1.035
  for (const s of [-1, 1]) panel(k, x + s * (span / 2 - 0.035), 1.295, 0.162, 0.039, 1.096, '#917c5d')
  panel(k, x, 0.938, 0.153, span - 0.071, 0.234, '#745642')
  for (let r = 0; r < 2; r++) {
    const y = 1.068 + r * 0.338
    panel(k, x, y, 0.186, span, 0.056, '#cba77d')
    quad(
      k,
      [x - span / 2, y + 0.028, 0.186],
      [x + span / 2, y + 0.028, 0.186],
      [x + span / 2, y + 0.028, 0.106],
      [x - span / 2, y + 0.028, 0.106],
      '#ddc196'
    )
    for (let j = 0; j < 6; j++) {
      const u = x + (j - 2.5) * (wide ? 0.205 : 0.152),
        h = 0.213 + 0.038 * ((r + j) % 3)
      panel(k, u, y + 0.028 + h / 2, 0.173, wide ? 0.179 : 0.129, h, tints[(j + r * 2) % 6])
      panel(k, u, y + 0.162, 0.177, wide ? 0.134 : 0.093, 0.067, '#efdfb0')
      if ((r + j) % 2) panel(k, u, y + h + 0.036, 0.179, wide ? 0.119 : 0.087, 0.021, '#b09d72')
    }
  }
}

function grocer(k: Kit, w: number) {
  fascia(k, w, jade)
  blinds(k, w)
  for (const s of [-1, 1]) {
    const x = s * 3.642
    // Green marble-look dado below the larger pale tiles.
    panel(k, x, 0.154, 0.154, 3.804, 0.412, 'plaster:#67736e')
    panel(k, x, 0.558, 0.155, 3.804, 0.391, 'plaster:#efeee6')
    for (let j = -3; j <= 3; j++) panel(k, x + j * 0.493, 0.384, 0.16, 0.011, 0.764, '#878984')
    const door = s * 1.157
    k.box(door, 1.233, 0.052, 1.044, 2.419, 0.054, 'retailWindow:#96a696')
    k.box(door, 1.229, 0.209, 1.046, 2.443, 0.011, 'plateGlass:#aac9be')
    for (const d of [-1, 1]) {
      const u = door + 0.548 * d
      k.box(u, 1.322, 0.149, 0.093, 2.746, 0.287, jade.body)
      panel(k, u, 1.105, 0.302, 0.033, 0.321, '#aba699')
    }
    panel(k, door, 0.081, 0.226, 1.039, 0.167, '#bdbdbc')
    panel(k, door, 0.568, 0.226, 1.028, 0.672, '#82928a')
    for (let j = -2; j <= 2; j++) panel(k, door, 0.581 + j * 0.099, 0.232, 0.677 - j * 0.04, 0.011, '#58635e')
    panel(k, door, 1.052, 0.23, 0.949, 0.134, ivory)
    panel(k, door, 1.369, 0.227, 0.771, 0.233, '#cbc8bf')
    wordmark(k, door + 0.012, 1.369, 0.234, 0.391, '#8f423b')
    if (s < 0) {
      for (const h of [1.034, 1.071]) panel(k, door - 0.107, h, 0.237, 0.366, 0.014, '#813a36')
      panel(k, door + 0.269, 1.051, 0.24, 0.241, 0.046, '#ab4b3e')
      k.tri([door + 0.331, 0.986, 0.241], [door + 0.42, 1.049, 0.241], [door + 0.331, 1.116, 0.241], '#ab4b3e')
    } else entranceStrip(k, door)
    k.box(x, 1.569, 0.063, 3.719, 1.585, 0.074, 'retailWindow:#989678')
    k.box(x, 1.551, 0.241, 3.753, 1.496, 0.013, 'plateGlass:#b5cfc8')
    k.box(x, 0.772, 0.158, 3.761, 0.088, 0.291, jade.body)
    panel(k, x, 2.352, 0.264, 3.751, 0.281, gold)
    for (let j = -10; j <= 10; j++) {
      const u = x + j * 0.176
      quad(
        k,
        [u - 0.063, 2.359, 0.268],
        [u, 2.26, 0.268],
        [u + 0.063, 2.359, 0.268],
        [u, 2.457, 0.268],
        '#a4803f'
      )
    }
    for (const u of [3.141, 4.321]) panel(k, s * u, 1.517, 0.275, 0.068, 1.472, jade.body)
  }
  plan(k)
  goods(k, -2.456, true)
  goods(k, 2.435, true)
  goods(k, 3.739, false)
  // The former cash-point opening is covered, with a two-tone poster
  // beside it. Do not model an operational machine or old withdrawal sign.
  panel(k, -3.731, 1.524, 0.201, 1.123, 1.464, jade.shade)
  panel(k, -3.731, 1.842, 0.209, 1.038, 0.714, '#e7e1ca')
  panel(k, -3.731, 1.168, 0.211, 1.038, 0.647, '#2f2f30')
  panel(k, -4.924, 1.513, 0.195, 1.11, 1.356, '#262a2c')
  panel(k, -4.924, 1.843, 0.201, 1.049, 0.633, '#e1b534')
  for (const s of [-1, 1]) {
    const x = -4.924 + 0.241 * s
    const y = 1.844 + 0.075 * s
    panel(k, -4.924, y, 0.212, 0.529, 0.046, '#373324')
    k.tri([x, y - 0.074, 0.213], [x + s * 0.132, y, 0.213], [x, y + 0.074, 0.213], '#373324')
  }
  for (const h of [1.066, 1.217]) panel(k, -4.924, h, 0.204, 0.711, 0.078, gold)
  panel(k, 4.936, 1.516, 0.212, 1.12, 1.408, ivory)
  panel(k, 4.936, 1.943, 0.218, 0.883, 0.107, '#93403b')
  panel(k, 4.936, 1.936, 0.222, 0.588, 0.026, ivory)
  for (let j = 0; j < 3; j++) panel(k, 4.936, 1.663 - j * 0.103, 0.22, 0.602 + j * 0.064, 0.026, '#80766c')
  panel(k, 3.739, 0.927, 0.191, 1.091, 0.186, ivory)
  for (const s of [-1, 1]) {
    strip(k, 4.607, 1.013 + s * 0.033, 5.285, 1.247 + s * 0.069, 0.226, 0.054, '#b09764')
  }
  strip(k, 4.752, 1.067, 5.285, 1.247, 0.229, 0.064, '#758056')
  strip(k, 5.093, 1.183, 5.193, 1.217, 0.233, 0.063, '#a24e3a')
}

const model: BuildingDetail = {
  id: 'w134995429',
  name: 'Al-Amin',
  aliases: ['Al Amin', '100A–102A Mill Road', '100A Mill Road', '102A Mill Road'],
  view: [1463.4, 508.4, 1457.75, 517.55, 3.9],
  ...millGables({
    front: [1462.6, 520.6],
    wing: 'grocer',
    shop: grocer,
    downpipe: '#c0c4bf',
    bays: [
      { timber: '#1d5746', plaster: 'plaster:#eee4cf', glass: 'glass:#7f96a4', curtains: true },
      { timber: '#185545', plaster: 'plaster:#f2ead9', glass: 'glass:#7b8d9c', curtains: true },
    ],
    dormers: [-2.862, 2.789],
    stackAt: 0,
  }),
}
export default model
