import type { BuildingDetail } from './types'
import type { Kit } from '../kit'
import { shopReveal } from '../trinityReveal'
import { panel } from '../wallPanel'
// Separate premises in the 4–6 Trinity Street footprint. Facing these
// from Tree Court, no.6 is on the left, no.4 on the right.
// https://jacksontrinity.co.uk/
// https://www.cambridgegallery.co.uk/contact-us/
// https://www.cai.cam.ac.uk/sites/default/files/College%20Properties.pdf
const sides = [-1, 1]
const pane = 'plateGlass:#b2c0c9',
  iron = 'metal:#393739',
  cream = '#efe5d3',
  sage = '#94ae98',
  blue = '#13294a'
const paint = ['#283345', '#964633', '#9c9c78', '#406e70', '#e3c38c', '#bca791']
function frame(k: Kit, x: number, y: number, w: number, h: number, tone: string) {
  for (const s of sides) {
    k.box(x + (s * w) / 2, y, 0.221, 0.092, h + 0.095, 0.151, tone)
    k.box(x, y + (s * h) / 2, 0.221, w + 0.042, 0.093, 0.163, tone)
  }
}
// Original miniature prints. The gallery rotates its exhibits. Flat coloured
// faces, mount, frame and cast edge all share the existing matte batches.
function print(k: Kit, x: number, y: number, width: number, subject: 'chapel' | 'sail' | 'moon') {
  const skyline = subject === 'chapel',
    h = width * (skyline ? 0.76 : 1.13),
    ink = skyline ? '#483247' : '#163e51'
  k.box(x + 0.022, y - 0.034, 0.081, width + 0.219, h + 0.219, 0.012, '#a39784')
  k.box(x, y, 0.102, width + 0.204, h + 0.204, 0.041, ink)
  k.box(x, y, 0.126, width + 0.163, h + 0.163, 0.012, '#fff8e9')
  k.box(x, y, 0.139, width, h, 0.01, skyline ? '#f5b989' : subject === 'moon' ? '#303058' : '#77b7bb')
  const p = (u: number, v: number, z: number): [number, number, number] => [
    x + width * (u - 0.5),
    y + h * (v - 0.5),
    z,
  ]
  const disc = (u: number, v: number, r: number, shade: string) => {
    const rim = (a: number) => p(u + r * Math.cos(a), v + (r * width * Math.sin(a)) / h, 0.148)
    for (let i = 0; i < 16; i++)
      k.tri(p(u, v, 0.148), rim((Math.PI * i) / 8), rim((Math.PI * (i + 1)) / 8), shade)
  }
  if (subject === 'moon') {
    disc(0.504, 0.624, 0.317, '#e79874')
    k.tri(p(0, 0.065, 0.153), p(1, 0.065, 0.153), p(0, 0.734, 0.153), '#cc4e46')
    k.tri(p(0, 0.067, 0.157), p(1, 0.067, 0.157), p(1, 0.536, 0.157), '#298f88')
    return
  }
  disc(skyline ? 0.72 : 0.31, 0.69, 0.16, skyline ? '#d55031' : '#ffdf97')
  // Bands of land and water below a Cambridge skyline or a fen sail.
  k.tri(p(0, 0.19, 0.153), p(1, 0.12, 0.153), p(0, 0.64, 0.153), skyline ? '#c16a53' : '#437d78')
  k.tri(p(0, 0.11, 0.157), p(1, 0.18, 0.157), p(1, 0.54, 0.157), skyline ? '#964359' : '#176971')
  k.box(x, y - h * 0.36, 0.161, width, h * 0.28, 0.005, skyline ? '#db8261' : '#327994')
  if (skyline) {
    k.box(x - 0.11 * width, y - 0.126 * h, 0.166, 0.46 * width, 0.228 * h, 0.004, ink)
    for (const u of [0.16, 0.62]) {
      k.box(x + (u - 0.5) * width, y - 0.072 * h, 0.169, 0.047 * width, 0.336 * h, 0.004, ink)
      k.tri(p(u - 0.036, 0.585, 0.173), p(u + 0.036, 0.585, 0.173), p(u, 0.765, 0.173), ink)
    }
    for (let i = 0; i < 6; i++)
      k.box(x + width * (0.068 * i - 0.28), y - 0.133 * h, 0.174, 0.024 * width, 0.131 * h, 0.004, '#ffca86')
  } else {
    k.tri(p(0.29, 0.34, 0.167), p(0.58, 0.34, 0.167), p(0.58, 0.83, 0.167), '#fff7dd')
    k.tri(p(0.62, 0.34, 0.167), p(0.83, 0.34, 0.167), p(0.62, 0.71, 0.167), '#d5573a')
    k.tri(p(0.24, 0.31, 0.168), p(0.63, 0.22, 0.168), p(0.86, 0.31, 0.168), ink)
  }
  for (let i = 0; i < 4; i++) {
    const u = 0.53 + 0.15 * Math.cos(i * 2.64),
      v = 0.194 - i * 0.041
    k.tri(p(u - 0.22, v, 0.175), p(u + 0.23, v, 0.175), p(u, v + 0.018, 0.175), '#f9d8a0')
  }
}

type Corner = [number, number, number]

// Mirror the sampled half profile of the case. At each height estimate
// the light at the jamb, at the shoulder, beneath the lamp and between
// lamps. The narrow bay has one lamp. Sun and shadows still reach the wall.
function backdrop(k: Kit, centre: number, span: number) {
  const columns = span > 1.5 ? [-0.5, -0.41, -0.269, 0, 0.269, 0.41, 0.5] : [-0.5, -0.29, 0, 0.29, 0.5]
  const levels = [
    [0.6, 0.2, 0.32, 0.36, 0.34],
    [0.87, 0.31, 0.56, 0.66, 0.6],
    [1.39, 0.44, 0.72, 0.87, 0.75],
    [1.99, 0.43, 0.79, 1, 0.7],
    [2.34, 0.36, 0.67, 1, 0.55],
    [2.53, 0.26, 0.45, 0.58, 0.42],
    [2.76, 0.15, 0.21, 0.22, 0.21],
  ]
  const wall = levels.map(([height, ...light]) =>
    columns.map((x, i) => ({
      point: [centre + span * x, height, 0.0745] as Corner,
      shade: light[Math.min(i, columns.length - 1 - i)],
    }))
  )
  type Sample = (typeof wall)[number][number]
  const face = (a: Sample, b: Sample, c: Sample) =>
    k.tri(a.point, b.point, c.point, '#faf1dc', undefined, [a.shade, b.shade, c.shade])
  for (let y = 1; y < wall.length; y++) {
    const lower = wall[y - 1],
      upper = wall[y]
    for (let i = 1; i < columns.length; i++) {
      face(lower[i - 1], lower[i], upper[i])
      face(lower[i - 1], upper[i], upper[i - 1])
    }
  }
}

function vessel(k: Kit, x: number, pedestal: number, h: number, r: number, glaze: string) {
  const y = 0.642 + pedestal
  k.box(x, 0.646, 0.306, 0.394, 0.008, 0.334, '#b7ac9b')
  k.box(x, y - pedestal / 2, 0.308, 0.366, pedestal, 0.308, '#f3ece0')
  panel(k, x, y - 0.026, 0.466, 0.072, 0.033, '#b5a589')
  // Match the foot of the pot and fade its shadow out on the stand.
  const rim = (i: number, f: number): Corner => {
    const angle = (i * Math.PI) / 5
    return [x + r * f * Math.sin(angle), y + 0.002, 0.32 + r * f * Math.cos(angle)]
  }
  for (let i = 0; i < 10; i++) {
    const a = rim(i, 0.62),
      b = rim(i, 0.98)
    const c = rim(i + 1, 0.98),
      d = rim(i + 1, 0.62)
    k.tri(a, b, c, '#f3ece0', undefined, [0.13, 1, 1])
    k.tri(a, c, d, '#f3ece0', undefined, [0.13, 1, 0.13])
  }
  k.cyl(x, y + h * 0.305, 0.32, r, r * 0.654, h * 0.61, glaze, 10)
  k.cyl(x, y + h * 0.754, 0.32, r * 0.48, r, h * 0.29, glaze, 10)
  k.cyl(x, y + h * 0.948, 0.32, r * 0.48, r * 0.48, h * 0.106, '#bd9966', 10)
  k.cyl(x, y + h, 0.32, r * 0.36, r * 0.36, 0.006, '#3f342e', 10)
}

// The split panes return towards a recessed entrance beside a narrower
// third window. The fittings and seasonal exhibits are interpretations.
// https://www.visitcambridge.org/app/uploads/2022/02/Cambridge-Contemporary-Art-640x0-c-default.jpg
// https://www.sarahransomeart.com/blog/the-13-best-contemporary-and-visual-art-galleries-in-cambridge
function gallery(k: Kit, w: number) {
  const grey = '#abb9bf',
    frame = '#e3e6df',
    stone = 'portland:#cdbfa6',
    door = -w * 0.077
  k.box(0, 1.774, 0.023, w, 3.55, 0.046, '#cac4b6')
  // This setback centres the bright rear exhibition room in the existing
  // shopWindow panorama. The live pane sits in front in the door frame.
  k.box(door, 1.423, 0.033, 1.372, 2.772, 0.066, 'shopWindow:#dfd6c6')
  shopReveal(k, door, [0.602, 0.139], [0.913, 0.488], 2.773, '#b6b0a8', 0.38)
  k.box(door, 1.269, 0.153, 1.092, 1.986, 0.009, pane)
  for (const s of sides) {
    k.box(door + s * 0.59, 1.436, 0.128, 0.094, 2.69, 0.126, grey)
    k.box(door + s * 0.748, 1.699, 0.317, 0.009, 2.117, 0.466, pane, 0, s * 0.728)
    k.box(door + s * 0.748, 0.316, 0.317, 0.074, 0.632, 0.466, stone, 0, s * 0.728)
  }
  k.box(door, 0.182, 0.143, 1.184, 0.178, 0.081, grey)
  for (const y of [2.284, 2.72]) k.box(door, y, 0.143, 1.184, 0.099, 0.081, grey)
  k.rod(door + 0.463, 0.945, 0.241, door + 0.463, 1.391, 0.241, 0.018, iron)
  for (const y of [0.964, 1.372]) k.box(door + 0.509, y, 0.209, 0.122, 0.023, 0.076, iron)
  for (const x of [-0.474, 0.312, 0.479]) {
    k.box(w * x, 1.432, 0.237, 0.393, 2.886, 0.473, stone)
    for (let i = 0; i < 4; i++) {
      k.box(w * x, 0.697 + i * 0.569, 0.482, 0.136, 0.322, 0.016, 'brick:#b9815b')
      k.box(w * x, 0.697 + i * 0.569, 0.491, 0.316, 0.118, 0.014, 'brick:#c08b58')
    }
    for (let i = 0; i < 3; i++)
      k.box(w * x, 2.631 + i * 0.141, 0.583 + i * 0.047, 0.137 + i * 0.038, 0.151, 0.231, 'stone:#afb1a9')
  }
  for (const [l, r] of [
    [-0.45 * w, door - 0.907],
    [door + 0.907, 0.286 * w],
    [0.337 * w, 0.456 * w],
  ]) {
    const c = (l + r) / 2,
      span = r - l
    backdrop(k, c, span)
    k.box(c, 0.314, 0.266, span, 0.613, 0.511, stone)
    k.box(c, 0.601, 0.32, span + 0.044, 0.082, 0.479, frame)
    k.box(c, 1.699, 0.489, span, 2.117, 0.008, pane)
    for (const s of sides) k.box(c + (s * span) / 2, 1.69, 0.48, 0.035, 2.151, 0.053, frame)
    // Contact under the stone lintel. The lights are small luminous
    // surfaces on a track, with no lights added to the scene.
    k.box(c, 2.734, 0.268, span, 0.068, 0.446, '#817b73')
    k.box(c, 2.682, 0.354, span, 0.033, 0.048, iron)
    for (const f of span > 1.5 ? [-0.269, 0.269] : [0]) {
      k.cyl(c + span * f, 2.621, 0.354, 0.045, 0.045, 0.12, '#b9aea0', 10)
      k.cyl(c + span * f, 2.555, 0.354, 0.038, 0.038, 0.015, '!#f4dbad', 10)
    }
    if (span > 1.5) {
      k.box(c, 0.331, 0.527, 0.258, 0.129, 0.019, 'grate:#493c32')
      const s = c < 0 ? -1 : 1
      print(k, c + 0.16 * s, 1.957, c < 0 ? 1.249 : 0.841, c < 0 ? 'chapel' : 'sail')
      vessel(k, c - 0.66 * s, 0.486, 0.461, 0.132, c < 0 ? '#167674' : '#dc7349')
      vessel(k, c - 0.18 * s, 0.245, 0.339, 0.107, c < 0 ? '#d6a050' : '#404b5f')
      vessel(k, c + 0.536 * s, 0.127, 0.227, 0.138, c < 0 ? '#854041' : '#82a49f')
    } else {
      print(k, c, 2.04, 0.608, 'moon')
      vessel(k, c, 0.376, 0.369, 0.143, '#3b6775')
    }
  }
  k.box(0, 3.022, 0.257, w, 0.45, 0.559, grey)
  for (const y of [2.828, 3.187, 3.264]) k.box(0, y, 0.386, w, 0.047, 0.409, frame)
  k.box(0, 3.143, 0.543, w, 0.043, 0.021, '#939ea2')
  k.sign(door, 3.005, 0.552, w * 0.436, 0.228, 'cambridge contemporary art', 'transparent', '#272c2e', 0, {
    font: 'Arial',
    border: false,
    weight: 400,
  })
  k.box(0, 3.461, 0.25, w + 0.045, 0.084, 0.687, 'metal:#777984', 0.47)
  for (let j = 0; j <= 20; j++)
    k.box((j / 20 - 0.5) * w, 3.483, 0.264, 0.024, 0.043, 0.69, 'metal:#8c8c8d', 0.47)
}
function giles(k: Kit, w: number) {
  k.box(0, 1.485, 0.019, w, 2.964, 0.046, 'shopWindow:#c7b495')
  shopReveal(k, 0, [0.583, 0.112], [0.724, 0.378], 2.762, '#9c9081', 0.21)
  k.box(0, 1.319, 0.094, 0.982, 1.834, 0.008, pane)
  for (const y of [0.264, 2.279, 2.738]) k.box(0, y, 0.103, 1.138, y < 1 ? 0.284 : 0.092, 0.061, 'wood:#98582d')
  for (const s of sides) {
    k.box(s * 0.527, 1.437, 0.104, 0.094, 2.625, 0.086, 'wood:#7e492c')
    k.box(s * 0.641, 1.427, 0.251, 0.008, 2.692, 0.31, pane, 0, 0.487 * s)
    k.box(s * 0.719, 1.44, 0.366, 0.071, 2.745, 0.067, sage)
  }
  k.rod(0.406, 1.02, 0.193, 0.406, 1.387, 0.193, 0.016, 'metal:#a4783d')
  for (const y of [1.03, 1.377]) k.rod(0.406, y, 0.123, 0.406, y, 0.193, 0.013, 'metal:#b39756')
  for (const s of sides) {
    const span = w / 2 - 0.759,
      centre = s * (0.708 + span / 2)
    k.box(centre, 0.205, 0.21, span, 0.425, 0.371, sage)
    frame(k, centre, 1.568, span, 2.372, sage)
    k.box(centre, 1.504, 0.298, span, 2.099, 0.008, pane)
    for (let j = 0; j <= 2; j++) {
      const y = 0.491 + j * 0.714
      k.box(centre, y, 0.177, span, 0.04, 0.22, '#b39266')
      for (let i = 0; i < 5; i++) {
        const u = centre + span * ((i + 0.5) / 5 - 0.5)
        const c = paint[(i + j + (s === 1 ? 3 : 1)) % 6]
        if ((i + j) % 3 === 1) {
          k.box(u, y + 0.244, 0.182, 0.277, 0.427, 0.045, c)
          for (const t of sides) k.box(u + t * 0.173, y + 0.381, 0.182, 0.122, 0.174, 0.046, c, 0, 0, t * 0.31)
          if (j === 1)
            k.sign(u, y + 0.33, 0.211, 0.223, 0.046, 'CAMBRIDGE', 'transparent', cream, 0, {
              border: false,
              weight: 700,
            })
          k.box(u, y + 0.246, 0.215, 0.061, 0.072, 0.014, '#ac3437')
          k.box(u, y + 0.246, 0.226, 0.049, 0.012, 0.01, cream)
          k.box(u, y + 0.246, 0.226, 0.011, 0.064, 0.009, cream)
          k.cyl(u, y + 0.455, 0.186, 0.076, 0.076, 0.029, '#393334', 10)
        } else if (j === 0) {
          k.cyl(u, y + 0.125, 0.184, 0.089, 0.082, 0.198, c, 8)
          k.cyl(u, y + 0.193, 0.184, 0.09, 0.09, 0.024, cream, 8)
        } else
          for (let r = 0; r < 4; r++)
            k.box(u, y + 0.066 + r * 0.091, 0.17, 0.265, 0.079, 0.145, paint[(i + r + j) % 6])
      }
    }
    k.box(centre, 2.674, 0.155, span, 0.209, 0.186, 'glass:#afb9bc')
    for (const y of [0.402, 0.462, 2.561]) k.box(centre, y, 0.334, span + 0.082, 0.044, 0.085, '#819c89')
    for (const r of [-1, 1]) {
      const p = centre + r * span * 0.244
      k.box(p, 0.231, 0.403, span * 0.438, 0.253, 0.026, '#839d8c')
      k.box(p, 0.231, 0.421, span * 0.401, 0.199, 0.022, sage)
      k.box(p, 2.507, 0.189, 0.538, 0.039, 0.104, '!#efcb90')
    }
    for (const dx of [-1, 0, 1])
      k.box(centre + (dx * span) / 2, 1.586, 0.312, dx === 0 ? 0.038 : 0.118, 2.361, 0.074, sage)
    k.box(s * (w / 2 - 0.094), 1.394, 0.211, 0.183, 2.78, 0.4, sage)
    for (const y of [0.069, 0.19, 2.673, 2.746])
      k.box(s * (w / 2 - 0.094), y, 0.224, 0.202, 0.078, 0.426, '#859f88')
  }
  // Paired consoles beneath the moulded 1850 cornice.
  for (const s of sides)
    for (const u of [0.084, 0.222]) {
      const x = s * (w / 2 - u)
      k.box(x, 3.073, 0.414, 0.102, 0.588, 0.105, '#789683')
      k.box(x, 3.115, 0.489, 0.098, 0.457, 0.119, sage, 0.352)
      k.cyl(x, 3.289, 0.548, 0.079, 0.079, 0.112, '#afbf9e', 10, 0, 0, Math.PI / 2)
    }
  k.box(0, 3.1, 0.199, w, 0.664, 0.365, sage)
  k.sign(0, 3.061, 0.394, 3.21, 0.328, 'GILES & Cº', 'transparent', '#f7f2df', 0, {
    border: false,
    tracking: 0.08,
    weight: 500,
  })
  for (const s of sides) k.sign(s * (w / 2 - 0.476), 3.084, 0.393, 0.194, 0.161, '4', sage, cream)
  for (const y of [2.787, 3.398, 3.469]) k.box(0, y, 0.233, w + 0.026, 0.067, 0.485, sage)
  k.box(0, 3.418, 0.472, w, 0.128, 0.307, sage)
  k.box(0, 3.495, 0.482, w + 0.053, 0.047, 0.335, '#c0c9af')
  k.box(w / 2 - 0.242, 4.529, 0.597, 0.075, 0.08, 1.228, iron)
  k.box(w / 2 - 0.242, 4.023, 0.953, 0.069, 0.782, 0.609, sage)
  for (const s of sides)
    k.sign(w / 2 - 0.242 + s * 0.041, 4.01, 0.953, 0.53, 0.139, 'GILES', sage, cream, (s * Math.PI) / 2)
}
// Historic England 1268349. Six pairs below the three gables, only the
// first-floor lights have transoms. The right-hand three open onto ironwork.
// https://historicengland.org.uk/listing/the-list/list-entry/1268349
const brick = 'brick:#ad8a71',
  tile = 'slate:#ae7968',
  dress = 'portland:#d3c5ac'

function attic(k: Kit, x: number, h: number) {
  const apex = h + 2.349
  k.tri([x - 1.579, h, 0.045], [x + 1.579, h, 0.045], [x, apex, 0.045], brick)
  k.tri([x + 1.579, h, -3.146], [x - 1.579, h, -3.146], [x, apex, -3.146], brick)
  k.box(x, h + 0.636, 0.115, 0.874, 1.191, 0.158, dress)
  k.box(x, h + 0.626, 0.201, 0.639, 0.967, 0.036, 'glass:#494448')
  k.box(x, h + 0.071, 0.131, 1.005, 0.118, 0.284, dress)
  for (const s of sides) {
    const angle = -s * 0.979
    k.box(x + s * 0.79, h + 1.175, -1.418, 3.072, 0.109, 3.49, tile, 0, 0, angle)
    k.box(x + s * 0.789, h + 1.115, 0.321, 3.053, 0.136, 0.092, cream, 0, 0, angle)
    // Shallow scallops on the inner edge of the painted bargeboard.
    for (let j = 0; j < 7; j++) {
      const point = (u: number, dip: number): [number, number, number] => [
        x + (s * 1.58 * u) / 7,
        apex - 0.094 - (2.349 * u) / 7 - dip,
        0.345,
      ]
      k.tri(point(j, 0), point(j + 0.5, 0.196), point(j + 1, 0), cream)
    }
  }
  k.box(x, apex - 0.115, 0.311, 0.09, 0.679, 0.115, cream)
}

function chambers(k: Kit, w: number, h: number) {
  k.box(0, h - 0.136, 0.061, w, 0.241, 0.225, dress)
  k.box(0, h - 0.027, 0.182, w, 0.124, 0.142, iron)
  for (let i = 0; i < 6; i++) {
    const x = w * ((i + 0.5) / 6 - 0.5)
    if (i % 2 === 0) attic(k, x + w / 12, h)
    for (const y of [5.214, 8.475]) {
      const height = y < 6 ? 2.087 : 1.834
      k.box(x, y, 0.08, 1.566, height + 0.276, 0.174, dress)
      k.box(x, y, 0.146, 1.288, height, 0.089, i % 3 === 2 ? 'glass:#635959' : 'glass:#4d4b52')
      frame(k, x, y, 1.331, height + 0.041, dress)
      k.box(x, y, 0.221, 0.092, height, 0.122, dress)
      k.box(x, y - height / 2 - 0.099, 0.166, 1.719, 0.134, 0.371, dress)
      k.box(x, y + height / 2 + 0.129, 0.136, 1.663, 0.106, 0.273, dress)
      if (y > 6) continue
      k.box(x, y + 0.309, 0.224, 1.322, 0.078, 0.128, cream)
      if (i < 3) continue
      for (const dy of [-0.977, -0.438]) k.box(x, y + dy, 0.476, 1.54, 0.041, 0.046, iron)
      for (let j = -6; j <= 6; j++) k.box(x + j * 0.125, y - 0.712, 0.476, 0.022, 0.643, 0.029, iron)
      for (const s of sides) k.box(x + 0.754 * s, y - 0.438, 0.317, 0.034, 0.041, 0.362, iron)
    }
    // Blue-brick diaper along the piers. Keep the bonds in the wall plane.
    if (i === 5) continue
    const pier = x + w / 12
    for (const y of [5.214, 8.475]) {
      for (let j = -4; j <= 4; j++) {
        const offset = (4 - Math.abs(j)) * 0.09
        for (const s of offset ? sides : [1]) {
          const u = pier + s * offset,
            t = y + 0.112 * j
          panel(k, u, t, 0.014, 0.168, 0.096, '#514b50')
        }
      }
    }
  }
}
export default {
  id: 'w1099847936',
  name: 'Giles & Co · 4 Trinity Street',
  aliases: ['Giles and Co'],
  wall: brick,
  roof: tile,
  eaves: 10.76,
  view: [32.24, -199.12, 36.16, -196.83, 2.223],
  facade(k, { w, h, yaw }) {
    if (Math.sin(yaw) > -0.85) return false
    const end = w / 2,
      partition = end - 5.847,
      galleryWidth = partition - 1.59 + end
    k.at(galleryWidth / 2 - end, 0, 0, 0, () => gallery(k, galleryWidth))
    k.at(end - 2.922, 0, 0, 0, () => giles(k, 5.844))
    const door = partition - 0.742
    k.box(door, 1.337, 0.056, 1.146, 2.687, 0.115, blue)
    for (const s of sides)
      for (const y of [0.513, 1.638])
        k.box(door + s * 0.235, y, 0.126, 0.394, y < 1 ? 0.71 : 1.317, 0.049, '#162e57')
    k.box(door, 2.676, 0.109, 1.07, 0.406, 0.081, 'glass:#253248')
    for (const s of sides) k.box(door + s * 0.613, 1.465, 0.14, 0.113, 2.927, 0.219, 'stone:#cebeac')
    k.box(door, 1.028, 0.164, 0.274, 0.081, 0.036, 'metal:#a98643')
    k.ball(door + 0.381, 1.142, 0.187, 0.047, 0.047, 0.055, 'metal:#ba9654')
    // Offset above the fascia to clear the first balcony and stone sill.
    const lower = door + 0.655,
      upper = w / 6 - 0.254
    k.rod(lower, 0, 0.115, lower, 3.577, 0.115, 0.062, iron)
    k.rod(lower, 3.54, 0.115, upper, 3.872, 0.115, 0.062, iron)
    k.rod(upper, 3.835, 0.115, upper, h, 0.115, 0.062, iron)
    chambers(k, w, h)
    return true
  },
} satisfies BuildingDetail
