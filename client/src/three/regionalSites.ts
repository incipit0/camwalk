import type { Vec2 } from '../geo'
import type { Kit } from './kit'

// Each elevation is attached to a measured OSM edge. Local +Z is the street.
// Heights, depth of ornament and fittings are scaled from the photographs.
type Elevation = { height: number; wall: string; face: (k: Kit, start: Vec2, width: number) => boolean }
const ivory = 'portland:#efe4cc',
  pale = 'portland:#dbceb6',
  recess = 'portland:#a3937e'
const iron = 'metal:#383437'
const near = ([x, z]: Vec2, u: number, v: number) => Math.hypot(x - u, z - v) < 0.6

function forecourt(k: Kit, left: number, right: number, depth: number) {
  const y = -0.029,
    stone = 'flags:#dbcfc2'
  k.tri([left, y, 0], [left, y, depth], [right, y, depth], stone)
  k.tri([left, y, 0], [right, y, depth], [right, y, 0], stone)
}

// The 15 round-headed bays of the original station building, the stone
// roundels in the spandrels and the oversailing eaves on paired brackets.
// https://www.greateranglia.co.uk/about-us/news-desk/news-articles/cambridge-station-175-years-old
// https://www.geograph.org.uk/photo/7651182
function station(k: Kit, a: Vec2, w: number) {
  if (!near(a, 1366.1, 1060)) return false
  const red = 'metal:#612b2d',
    brick = 'stock:#d4bf97',
    roof = 'slate:#514b49'
  const step = w / 15,
    r = step * 0.424
  const paint = ['#656545', '#7b3032', '#5c6378', '#4c3d28']
  for (let j = -7; j <= 7; j++) {
    const x = j * step
    const door = Math.abs(j) < 2
    const glass = door ? 'glass:#303839' : j > 2 ? 'glass:#737779' : 'glass:#51565b'
    k.box(x, 1.996, 0.043, r * 2, 4.07, 0.07, glass)
    for (let i = 0; i < 16; i++) {
      const t = (i * Math.PI) / 16,
        u = t + Math.PI / 16
      const point = (p: number, h: number, d: number): [number, number, number] => [
        x + h * Math.cos(p),
        4 + h * Math.sin(p),
        d,
      ]
      k.tri([x, 4, 0.073], point(t, r, 0.073), point(u, r, 0.073), glass)
      const p = point(t, r, 0.18),
        q = point(u, r, 0.18),
        s = point(t, r + 0.188, 0.18),
        v = point(u, r + 0.188, 0.18)
      const stone = i % 2 ? ivory : pale
      k.tri(p, s, q, stone)
      k.tri(q, s, v, stone)
      k.rod(...p, ...q, 0.049, iron, 5)
      if (i % 2 === 0) k.rod(x, 4, 0.097, ...point(t, r, 0.097), 0.023, iron, 5)
    }
    for (const s of [-1, 1]) {
      k.box(x + s * (r + 0.079), 2, 0.101, 0.163, 4.07, 0.191, pale)
      k.box(x + s * (r + 0.09), 0.41, 0.132, 0.275, 0.82, 0.262, recess)
      k.box(x + s * (r + 0.079), 3.951, 0.139, 0.283, 0.211, 0.291, ivory)
      k.box(x + s * r * 0.51, 1.902, 0.112, 0.064, 3.913, 0.082, red)
      if (door) {
        k.box(x + s * 0.065, 1.2, 0.109, 0.057, 2.42, 0.067, red)
        k.box(x + s * 0.849, 1.06, 0.178, r - 0.012, 0.049, 0.041, '#c1bda3')
      } else if (j > 1) k.box(x + s * r * 0.5, 2.47, 0.152, r * 0.903, 2.124, 0.076, '#b9b2a0')
    }
    k.box(x, 4.021, 0.13, 2 * r, 0.159, 0.154, iron)
    k.box(x, 3.605, 0.132, 2 * r, 0.215, 0.146, red)
    if (door) k.box(x, 2.571, 0.146, 2 * r, 0.186, 0.124, red)
    else k.box(x, 0.356, 0.129, 2 * r, 0.738, 0.216, 'stone:#afa28e')
    if (j !== 7) {
      const u = x + step / 2
      k.cyl(u, 5.804, 0.082, 0.342, 0.342, 0.162, ivory, 20, Math.PI / 2)
      k.cyl(u, 5.804, 0.179, 0.233, 0.233, 0.048, paint[(j + 7) % 4], 18, Math.PI / 2)
      k.cyl(u, 5.804, 0.224, 0.122, 0.122, 0.047, 'metal:#b09e6b', 9, Math.PI / 2)
    }
    for (let i = -2; i <= 2; i++) k.box(x + i * step * 0.2, 6.794, 0.211, 0.131, 0.336, 0.617, brick)
  }
  k.box(0, 6.721, 0.108, w, 0.14, 0.273, ivory)
  k.box(0, 7.002, 0.171, w + 0.32, 0.175, 0.933, brick)
  k.box(0, 7.217, -2.386, w + 0.571, 0.17, 6.382, roof, 0.045)
  k.box(0, 7.185, 0.71, w + 0.625, 0.14, 0.138, iron)
  k.sign(0, 2.717, 0.291, 2.882, 0.357, 'Cambridge', '#25334a', '#fffdfa', 0, { font: 'Arial', weight: 500 })
  // Hard surface in front of the ticket hall.
  forecourt(k, -w / 2, w / 2, 22)
  return true
}

// West Hub, J J Thomson Avenue. The metal veil runs around the dogleg
// corners of the footprint, with two high strips of louvers and glazing.
// https://www.geograph.org.uk/photo/7300118
// https://www.concretecentre.com/Case-Studies/West-Hub%2C-Cambridge.aspx
function westHub(k: Kit, a: Vec2, w: number) {
  const aluminium = 'metal:#b9b5b2',
    glass = 'glass:#4b636b'
  const door = near(a, -1887.8, -689.8) || near(a, -1892.9, -690.4)
  for (let row = 0; row < 3; row++) {
    const y = row * 4.282 + 2.108
    const n = Math.max(1, Math.round(w / 5.23))
    const span = w / n
    k.box(0, y, 0.042, w, 4.232, 0.068, glass)
    for (let j = 0; j < n; j++) {
      const x = span * (j - n / 2 + 0.5)
      const open = row === 0 && (door || j % 3 === 0)
      const panel = span * (open ? 0.081 : row === 2 ? 0.562 : 0.71)
      const gap = span - panel
      k.box(x + gap / 2, y, 0.122, panel, 4.099, 0.14, aluminium)
      const flutes = Math.max(1, Math.round(panel / 0.216))
      for (let i = 0; i < flutes; i++)
        k.box(x + gap / 2 + panel * ((i + 0.5) / flutes - 0.5), y, 0.224, 0.049, 4.099, 0.065, 'metal:#c7c4bd')
      const u = x - panel / 2
      k.box(u, y + 0.998, 0.102, gap, 0.061, 0.121, aluminium)
      k.box(x - span / 2, y, 0.111, 0.066, 4.132, 0.214, aluminium)
      if (open) {
        k.box(u, y - 0.608, 0.131, 0.087, 3.014, 0.167, aluminium)
        k.box(u, y - 1.024, 0.144, gap, 0.062, 0.078, '#dad8c5')
        if (door)
          for (const side of [-1, 1]) k.cyl(u + side * 0.136, 1.123, 0.218, 0.021, 0.021, 0.674, iron, 6)
      }
    }
    k.box(0, y + 2.08, 0.138, w + 0.066, 0.42, 0.414, 'metal:#dbdedb')
  }
  const n = Math.max(1, Math.round(w / 0.463))
  for (let i = 0; i < n; i++)
    k.box(w * ((i + 0.5) / n - 0.5), 13.706, 0.032, (w / n) * 0.941, 1.754, 0.223, aluminium)
  if (near(a, -1887.8, -689.8)) {
    forecourt(k, -w / 2 - 4, w / 2 + 1, 12)
    k.sign(0, 3.618, 0.262, 3.735, 0.623, 'West Hub', '#2a3d46', '#e4e7e2', 0, { font: 'Arial', weight: 500 })
    k.box(0, 4.183, 0.751, w, 0.193, 1.637, 'metal:#bfbeb9')
  }
  return true
}

// Founder's Building, Trumpington Street. The mapped steps at [152,410.5]
// lead to this edge, not to the museum's southern gallery. Photo reference
// client/public/panoramas/fitzwilliam.jpg and tools/reconstruction/frames.json.
// https://britishlistedbuildings.co.uk/101126276-fitzwilliam-museum-and-boundary-wall-plinths-and-gates-to-the-north-east-cambridge-market-ward
function fitzwilliam(k: Kit, a: Vec2, w: number) {
  if (!near(a, 161, 420.8)) return false
  forecourt(k, -5.4, 5.4, 11.1)
  k.box(0, 5.84, 0.104, w, 11.82, 0.218, recess)
  for (let i = -3; i <= 3; i++) {
    const x = i * 3.054
    k.box(x, 5.48, 0.235, 2.34, 8.121, 0.063, 'stone:#a09681')
    k.box(x, 5.426, 0.298, 2.072, 7.882, 0.079, 'stone:#c7bca4')
    k.box(x, 3.193, 0.35, 1.956, 3.26, 0.411, i === 0 ? '#413126' : recess)
    k.box(x, 5.037, 0.386, 2.466, 0.28, 0.553, pale)
  }
  for (let j = 0; j < 10; j++)
    k.box(0, 0.085 + j * 0.161, 2.911 - j * 0.318, w - 0.079, 0.18, 0.376, 'stone:#bcb09d')
  k.box(0, 1.518, 0.756, w, 0.252, 1.524, pale)
  for (const s of [-1, 1]) {
    k.box(s * (w / 2 - 0.31), 1.017, 1.451, 0.673, 2.036, 3.118, pale)
    k.box(s * (w / 2 - 0.31), 2.116, 1.51, 0.768, 0.157, 3.088, ivory)
    k.box(s * 2.971, 8.185, 1.438, 1.716, 6.335, 0.097, s > 0 ? '#5d3932' : '#23415b')
    k.sign(s * 2.971, 10.363, 1.502, 1.53, 0.251, 'FITZWILLIAM', 'transparent', '#eee9df', 0, { weight: 500 })
  }
  for (let i = -3.5; i < 4; i++) {
    const x = i * 3.054
    k.box(x, 1.815, 1.398, 1.706, 0.372, 1.746, ivory)
    k.cyl(x, 2.161, 1.398, 0.693, 0.83, 0.336, pale, 18)
    k.cyl(x, 6.697, 1.398, 0.531, 0.662, 8.783, ivory, 24)
    for (let j = 0; j < 16; j++) {
      const u = Math.sin((j * Math.PI) / 8),
        v = Math.cos((j * Math.PI) / 8)
      k.rod(x + u * 0.647, 2.441, 1.398 + v * 0.647, x + u * 0.531, 10.96, 1.398 + v * 0.531, 0.036, pale, 6)
    }
    for (const [y, t, b, d] of [
      [2.31, 0.724, 0.69, 0.134],
      [10.977, 0.647, 0.586, 0.126],
      [11.453, 0.924, 0.569, 0.864],
      [11.907, 0.91, 0.97, 0.107],
    ]) {
      k.cyl(x, y, 1.398, t, b, d, ivory, 20)
    }
    for (let j = 0; j < 11; j++) {
      const u = Math.sin(j * 0.5712),
        v = Math.cos(j * 0.5712)
      k.ball(x + u * 0.702, 11.483, 1.398 + v * 0.702, 0.158, 0.286, 0.157, pale)
    }
    k.box(x, 12.026, 1.398, 1.93, 0.207, 1.93, pale)
  }
  for (const [y, h, d] of [
    [12.259, 0.274, 2.794],
    [12.813, 0.912, 2.445],
    [13.412, 0.328, 2.788],
    [13.694, 0.256, 3.001],
  ]) {
    k.box(0, y, d / 2, w + 0.443, h, d, ivory)
  }
  for (let i = -37; i <= 37; i++) k.box(i * 0.332, 13.24, 2.671, 0.179, 0.213, 0.32, pale)
  k.tri([-w / 2, 13.731, 2.57], [w / 2, 13.731, 2.57], [0, 17.246, 2.57], recess)
  for (const side of [-1, 1]) {
    k.box((side * w) / 4, 15.54, 1.217, w * 0.529, 0.244, 3.338, ivory, 0, 0, -side * 0.271)
    k.box((side * w) / 4, 15.261, 1.458, w * 0.513, 0.169, 2.879, pale, 0, 0, -side * 0.271)
  }
  // Shallow relief behind the rake cornices, scaled from the panorama.
  for (let j = -14; j <= 14; j++) {
    const height = (1 - Math.abs(j) / 16) * 1.886
    k.ball(j * 0.692, 13.811 + height * 0.46, 2.576, 0.394, height * 0.526, 0.217, pale)
    if (Math.abs(j) < 10) k.ball(j * 0.692, 13.818 + height, 2.613, 0.217, 0.261, 0.163, ivory)
  }
  return true
}

// The low garden frontage faces Mill Road. The taller rear prayer hall
// turns towards the qibla. Dimensions and grid from the architects (p.41).
// https://cambridgecentralmosque.org/wp-content/uploads/2021/10/Cambridge-Mosque-Press-Pack-v1.pdf
// https://www.blumer-lehmann.com/en/references/referencetimber-mosque-made-of-timber-cambridge-mosque.html
function mosque(k: Kit, a: Vec2, w: number) {
  const stock = 'stock:#e4cfac',
    timber = '#cda271',
    gold = 'metal:#edbd56'
  k.box(0, 3.52, 0, w, 0.2, 0.32, pale)
  if (!near(a, 2355.8, 772.6)) return true
  // Recessed glazing, alternating timber ribs and a shallow portico.
  k.box(0, 1.75, 0.03, w - 0.32, 3.62, 0.08, 'glass:#363630')
  k.box(0, 3.65, 1.42, w + 0.3, 0.39, 3.26, stock)
  k.box(0, 3.406, 1.42, w, 0.11, 3.23, timber)
  for (let i = -12; i <= 12; i++) {
    k.box(i * 1.35, 1.705, 0.103, 0.084, 3.42, 0.134, timber)
    k.box(i * 1.35, 3.356, 1.45, 0.071, 0.132, 3.07, timber)
  }
  k.box(0, 2.471, 0.107, w, 0.122, 0.151, timber)
  for (let i = -2; i <= 2; i++) {
    const x = i * 8.1
    for (let j = 0; j < 12; j++) {
      const u = Math.cos((j * Math.PI) / 6),
        v = Math.sin((j * Math.PI) / 6)
      const point = (t: number): [number, number, number] => [
        x + u * (0.207 + 2.88 * (1 - Math.cos(t))),
        1.097 + 2.246 * Math.sin(t),
        1.688 + v * (0.207 + 1.092 * (1 - Math.cos(t))),
      ]
      k.rod(x + u * 0.207, 0, 1.688 + v * 0.207, ...point(0), 0.067, timber)
      if (Math.abs(i) === 2 && i * u > 0) continue
      for (let n = 0; n < 7; n++)
        k.rod(...point((n * Math.PI) / 14), ...point(((n + 1) * Math.PI) / 14), 0.079, timber)
    }
  }
  // Centre of the mapped circular garden path and four quarter beds.
  k.cyl(-0.2, 0.16, 6.76, 1.24, 1.16, 0.35, pale, 32)
  k.cyl(-0.2, 0.339, 6.76, 1.067, 1.067, 0.033, 'glass:#6c898c', 32)
  for (const s of [-1, 1])
    for (const z of [3.8, 10.11]) {
      for (const u of [4.17, 11.67]) {
        const x = s * u - 0.17
        k.box(x, 0.088, z, 5.24, 0.19, 2.74, pale)
        k.box(x, 0.191, z, 5.01, 0.122, 2.55, 'grass:#576633')
        for (let j = -4; j <= 4; j++)
          k.ball(
            x + j * 0.531,
            0.354,
            z + 0.4 * Math.sin(3 * j + x),
            0.505,
            0.24 + 0.09 * Math.cos(x + j),
            0.641,
            j % 2 ? '#678042' : '#495c31'
          )
      }
    }
  k.at(4.1, 0, -55.6, -0.3, () => {
    k.box(0, 5.88, 0, 31.7, 4.82, 31.7, stock)
    k.box(0, 8.29, 0, 31.84, 0.28, 31.84, pale)
    for (let i = -21; i <= 21; i++) k.box(0.729 * i, 8.69, 15.698, 0.427, 0.576, 0.31, stock)
    // Gold cap, standing seams, drum and finial.
    const cx = 5
    k.cyl(cx, 9.188, 0, 5.83, 5.83, 1.56, 'metal:#6d6761', 48)
    const cap = (t: number, p: number): [number, number, number] => [
      cx + 5.89 * Math.cos(t) * Math.cos(p),
      9.945 + 5.816 * Math.sin(t),
      5.89 * Math.cos(t) * Math.sin(p),
    ]
    for (let i = 0; i < 48; i++) {
      const p = (i * Math.PI) / 24,
        q = ((i + 1) * Math.PI) / 24
      for (let j = 0; j < 10; j++) {
        const t = (j * Math.PI) / 20,
          u = ((j + 1) * Math.PI) / 20
        k.tri(cap(t, p), cap(u, p), cap(t, q), gold)
        if (j !== 9) k.tri(cap(u, p), cap(u, q), cap(t, q), gold)
        if (i % 2 === 0) k.rod(...cap(t, p), ...cap(u, p), 0.042, 'metal:#c08e36', 5)
      }
    }
    k.cyl(cx, 16.34, 0, 0.017, 0.116, 1.32, gold)
    k.ball(cx, 16.212, 0, 0.183, 0.192, 0.183, gold)
  })
  return true
}

export const regionalFacades: Record<string, Elevation | undefined> = {
  w674380818: { height: 3.5, wall: 'stock:#e4cfac', face: mosque },
  w5639400: { height: 7.18, wall: 'stock:#d8c5a3', face: station },
  w1064052676: { height: 13.08, wall: 'metal:#aaa8a4', face: westHub },
  w5649709: { height: 12.54, wall: ivory, face: fitzwilliam },
}

// Enclosed Gothic crossing at St John's, viewed from Wren Bridge. The
// deck stays level with the first-pass regional path beneath the gallery.
// https://www.visitbritain.com/de/reiseziele/england/cambridge
export function sighs(k: Kit, a: Vec2, b: Vec2, half: number) {
  const length = Math.hypot(a[0] - b[0], a[1] - b[1])
  const n = Math.round(length / 3.12),
    pitch = length / n
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
    k.box(0, 4.375, 0, length, 0.33, half * 2 + 0.56, 'slate:#907d6d')
    for (const s of [-1, 1]) {
      const z = s * (half + 0.18)
      k.box(0, 0.428, z, length, 0.924, 0.361, pale)
      k.box(0, 0.943, z, length, 0.177, 0.459, ivory)
      k.box(0, 4.286, z, length, 0.668, 0.381, pale)
      k.box(0, 4.615, z, length, 0.165, 0.523, ivory)
      for (let i = 0; i < n; i++) {
        const x = pitch * (i + 0.5) - length / 2
        for (const u of [-1, 1]) {
          const t = x + pitch * u * 0.5
          k.box(t, 2.567, z, 0.411, 5.192, 0.573, pale)
          k.box(t, 5.201, z, 0.512, 0.15, 0.614, ivory)
          k.cyl(t, 5.487, z, 0.041, 0.246, 0.47, pale, 4)
          k.box(x + u * pitch * 0.217, 4.811, z, pitch * 0.207, 0.329, 0.36, pale)
          const arc = (p: number): [number, number, number] => [
            x + u * (pitch * 0.5 - 0.19) * Math.sin(p),
            2.64 + 1.338 * Math.cos(p),
            z,
          ]
          for (let j = 0; j < 8; j++) {
            const p = arc((j * Math.PI) / 16),
              q = arc(((j + 1) * Math.PI) / 16)
            k.rod(...p, ...q, 0.115, ivory, 6)
            k.tri(p, q, [t, 4.105, z], pale)
            k.rod(p[0], 1.021, z, p[0], p[1], z, 0.021, iron, 5)
          }
        }
        for (const j of [-1, 0, 1]) k.box(x + j * pitch * 0.207, 1.945, z, 0.094, 2.083, 0.132, ivory)
      }
    }
  })
}
