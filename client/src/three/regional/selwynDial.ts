import { BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial } from 'three'
import type { Vec2 } from '../../geo'
import { paintedSheet, type Kit } from '../kit'

// The sundial on the court side of the North Range, a gift of Jim Dickinson.
// Frank King designed it and the Cardozo Kindersley Workshop cut it. It shows
// hours since sunrise in gold and hours since sunset in white. Its lines,
// numerals, flames and wording are drawn after Fig. 1 of King's paper of
// 20 March 2010, which faces the dial squarely. Four courses of brick to the
// foot beside it give a slate 1.17 m wide and 0.87 m high.
// https://www.cl.cam.ac.uk/~fhk1/Sundials/Selwyn/Selwyn.pdf
export const dial = { w: 1.17, h: 0.867 }

const slate = '#474d56',
  gold = '#e6c763',
  bright = '#f6e5a4',
  dull = '#a98a34',
  white = '#dde2ea'

// Drawing units follow the figure. The slate fills this box.
const left = 35,
  top = 22,
  wide = 1687,
  high = 1250

type Stroke = [number, number, number, number]
const sunrise: Stroke[] = [
  [85, 450, 655, 368],
  [42, 598, 755, 388],
  [45, 748, 835, 392],
  [103, 886, 895, 405],
  [185, 1000, 960, 398],
  [440, 952, 1040, 378],
  [695, 838, 1135, 350],
  [855, 790, 1225, 338],
  [990, 782, 1340, 338],
  [1145, 800, 1545, 335],
  [1370, 860, 1720, 572],
  // Noon, the equinox and sunrise itself.
  [887, 392, 887, 790],
  [45, 570, 1695, 480],
  [160, 327, 540, 327],
]
const sunset: Stroke[] = [
  [60, 508, 585, 878],
  [265, 333, 780, 810],
  [462, 333, 918, 782],
  [600, 358, 1065, 782],
  [730, 396, 1250, 822],
  [820, 395, 1545, 920],
  [890, 405, 1672, 855],
  [960, 400, 1715, 725],
  [1035, 385, 1700, 580],
  [1120, 370, 1680, 448],
  [1172, 328, 1608, 328],
]
const summer: Vec2[] = [
  [245, 1053],
  [440, 950],
  [695, 838],
  [855, 795],
  [990, 784],
  [1145, 800],
  [1370, 860],
  [1612, 950],
]
const numerals: [string, number, number, string][] = [
  ['1', 128, 473, gold],
  ['2', 90, 614, gold],
  ['3', 101, 757, gold],
  ['4', 165, 885, gold],
  ['5', 249, 992, gold],
  ['6', 441, 908, gold],
  ['7', 685, 811, gold],
  ['8', 838, 765, gold],
  ['16', 944, 752, white],
  ['17', 1084, 757, white],
  ['18', 1272, 798, white],
  ['19', 1579, 898, white],
  ['20', 1641, 794, white],
  ['21', 1667, 667, white],
  ['22', 1645, 531, white],
  ['23', 1590, 402, white],
]
// Straight rays and waved flames alternate round the sun. Foot, then tip.
const rays: Stroke[] = [
  [563, 288, 385, 148],
  [625, 243, 515, 85],
  [710, 205, 655, 50],
  [795, 186, 775, 32],
  [880, 180, 887, 28],
  [965, 187, 1018, 35],
  [1060, 217, 1155, 62],
  [1138, 270, 1305, 112],
]
const flames: Stroke[] = [
  [530, 308, 285, 240],
  [600, 255, 480, 122],
  [668, 224, 595, 82],
  [752, 194, 718, 70],
  [838, 182, 825, 55],
  [930, 184, 935, 45],
  [1015, 200, 1080, 58],
  [1098, 240, 1210, 88],
  [1170, 306, 1400, 175],
]
const sparks: Stroke[] = [
  [450, 242, 345, 195],
  [340, 304, 245, 265],
  [1345, 254, 1450, 210],
  [1275, 297, 1540, 285],
]

function draw(ctx: CanvasRenderingContext2D) {
  const size = 1024 / wide
  ctx.save()
  ctx.scale(size, size)
  ctx.translate(-left, -top)
  ctx.fillStyle = slate
  ctx.fillRect(left, top, wide, high)
  ctx.lineCap = 'round'
  const rule = (lines: Stroke[], tint: string) => {
    ctx.strokeStyle = tint
    ctx.lineWidth = 5
    ctx.beginPath()
    for (const [a, b, c, d] of lines) {
      ctx.moveTo(a, b)
      ctx.lineTo(c, d)
    }
    ctx.stroke()
  }
  rule(sunset, white)
  rule(sunrise, gold)
  ctx.beginPath()
  ctx.moveTo(...summer[0])
  for (let i = 1; i < summer.length - 1; i++) {
    const [a, b] = summer[i],
      [c, d] = summer[i + 1]
    ctx.quadraticCurveTo(a, b, (a + c) / 2, (b + d) / 2)
  }
  ctx.lineTo(...summer[summer.length - 1])
  ctx.lineWidth = 6
  ctx.stroke()

  for (const [x, y, u, v] of rays) {
    const l = Math.hypot(u - x, v - y),
      p = (-19 * (v - y)) / l,
      q = (19 * (u - x)) / l
    // Each ray is cut to a ridge, so one side is in shade.
    for (const [s, tint] of [
      [1, gold],
      [-1, dull],
    ] as const) {
      ctx.fillStyle = tint
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + s * p, y + s * q)
      ctx.lineTo(u, v)
      ctx.fill()
    }
  }
  const flame = ([x, y, u, v]: Stroke, half: number) => {
    const l = Math.hypot(u - x, v - y),
      side = x < 880 ? 1 : -1
    const at = (t: number, off: number): Vec2 => [
      x + (u - x) * t - ((v - y) / l) * off * side,
      y + (v - y) * t + ((u - x) / l) * off * side,
    ]
    ctx.fillStyle = bright
    ctx.beginPath()
    ctx.moveTo(...at(0, -half))
    ctx.bezierCurveTo(...at(0.35, -half * 1.5), ...at(0.6, half * 1.1), u, v)
    ctx.bezierCurveTo(...at(0.62, half * 2.1), ...at(0.4, half * 0.3), ...at(0, half))
    ctx.fill()
  }
  for (const f of flames) flame(f, 18)
  for (const f of sparks) flame(f, 6)
  // The lens of the sun, hammered and gilded.
  ctx.beginPath()
  ctx.moveTo(540, 325)
  ctx.bezierCurveTo(680, 140, 1030, 140, 1172, 327)
  ctx.bezierCurveTo(1000, 415, 720, 415, 540, 325)
  ctx.fillStyle = bright
  ctx.fill()
  ctx.strokeStyle = '#6d5a26'
  ctx.lineWidth = 7
  ctx.beginPath()
  ctx.moveTo(540, 325)
  ctx.bezierCurveTo(680, 140, 1030, 140, 1172, 327)
  ctx.stroke()
  ctx.fillStyle = gold
  for (let i = 0; i < 260; i++) {
    const u = ((i * 0.618) % 1) * 2 - 1,
      v = ((i * 0.755) % 1) * 2 - 1
    ctx.fillRect(856 + u * 250, 298 + v * (1 - u * u) * 82, 13, 5)
  }
  const face = '"Palatino Linotype",Palatino,Georgia,serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  // The Greek motto follows the upper edge.
  ctx.fillStyle = '#8b702a'
  ctx.font = '700 44px ' + face
  const motto = 'ΚΑΙΡΟΝ ΓΝΩΘΙ'
  for (let i = 0; i < motto.length; i++) {
    const t = i / (motto.length - 1) - 0.5
    ctx.save()
    ctx.translate(862 + t * 430, 222 + 215 * t * t)
    ctx.rotate(t * 0.95)
    ctx.fillText(motto[i], 0, 0)
    ctx.restore()
  }
  ctx.font = '400 46px ' + face
  for (const [text, x, y, tint] of numerals) {
    ctx.fillStyle = tint
    ctx.fillText(text, x, y)
  }
  ctx.fillStyle = white
  ctx.font = 'italic 400 104px ' + face
  for (const [text, x, y, w] of [
    ['Collegio suo', 985, 900, 575],
    ['lactarius Eboracensis', 958, 1000, 980],
    ['me dono dedit', 880, 1100, 700],
  ] as const)
    ctx.fillText(text, x, y, w)
  // Pen flourishes above and below the wording.
  ctx.strokeStyle = white
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(872, 845)
  ctx.bezierCurveTo(890, 815, 940, 815, 952, 846)
  ctx.bezierCurveTo(980, 805, 1070, 880, 1110, 850)
  ctx.bezierCurveTo(1120, 836, 1100, 826, 1078, 830)
  ctx.moveTo(850, 1186)
  ctx.bezierCurveTo(700, 1150, 720, 1290, 850, 1192)
  ctx.bezierCurveTo(930, 1150, 930, 1240, 890, 1246)
  ctx.moveTo(850, 1186)
  ctx.bezierCurveTo(960, 1210, 1060, 1250, 1060, 1188)
  ctx.stroke()
  ctx.restore()
}

/** The dial with its middle at the origin and its back on the wall at z = 0. */
export function sundial(k: Kit) {
  const { w, h } = dial,
    n = 48,
    front = 0.06
  const edge = Array.from({ length: n + 1 }, (_, i): Vec2 => {
    const a = (2 * Math.PI * i) / n
    return [(w / 2) * Math.cos(a), (h / 2) * Math.sin(a)]
  })
  const positions = [0, 0, front],
    uv = [0.5, 0.5],
    index: number[] = []
  edge.forEach(([x, y], i) => {
    positions.push(x, y, front)
    uv.push(0.5 + x / w, 0.5 + y / h)
    if (i) index.push(0, i, i + 1)
  })
  for (let i = 0; i < n; i++) {
    const [a, b] = edge[i],
      [c, d] = edge[i + 1]
    k.tri([a, b, 0], [c, d, 0], [c, d, front], 'matte:#3a4047')
    k.tri([a, b, 0], [c, d, front], [a, b, front], 'matte:#3a4047')
  }
  const { map, onBeforeRender } = paintedSheet(1024, Math.round((1024 * high) / wide), draw)
  const material = new MeshStandardMaterial({ map, roughness: 0.5, emissiveMap: map, emissive: 0x2c2a26 })
  material.onBeforeRender = onBeforeRender
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  k.mountSign(new Mesh(geometry, material))
  // A brass disc on a short rod throws the shadow that is read.
  const x = ((905 - left) / wide - 0.5) * w,
    y = (0.5 - (330 - top) / high) * h
  k.rod(x, y + 0.045, front, x, y, 0.15, 0.005, 'metal:#c9a03f', 6)
  k.cyl(x, y, 0.153, 0.026, 0.026, 0.01, 'metal:#d9b04a', 18, Math.PI / 2)
}
