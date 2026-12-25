import { region } from '../../geo/region'
import type { Kit } from '../kit'
import { threshold } from '../regional/placeParts'
import { panel, reveal, sheet, type Point } from '../regional/westCambridgeLabs'
import type { BuildingDetail, Elevation } from './types'
import { near } from './regionalDetails'

// The spectrum runs from violet at The Green to red beside the stair.
// VMZINC's series shows the bent sills, timber soffit and different zinc
// finishes. The 2016 photographs and April 2026 avenue view agree.
// https://www.cambridge2000.com/cambridge2000/html/2016/P33019241.html
// https://www.maxwell.cam.ac.uk/contact
// https://www.bdp.com/uk/projects/maxwell-centre-university-of-cambridge
// https://assets.fedrusinternational.be/gen/VMZINC/Documentation/UK/UK%20-%20general%20docs/Gallery%20Short%202017%20R4.pdf#page=12
// https://steelconstruction.info/structural-steel-design-awards/maxwell-centre-cambridge
// https://www.vmzinc.com/en-gb/universite-de-cambridge%2C-maxwell-centre%2C-cambridge-%28uk%29
// https://www.google.com/maps/@?api=1&map_action=pano&pano=r-iyyrxNaJQEctT5tX68yw&heading=118.25&pitch=9
// https://www.admin.cam.ac.uk/reporter/2012-13/weekly/6306/section5.shtml
// https://www.admin.cam.ac.uk/reporter/2013-14/weekly/6331/6331.pdf#page=10
// https://www.accessable.co.uk/university-of-cambridge/west-cambridge-site/access-guides/department-of-physics-maxwell-centre
const zinc = 'metal:#777375',
  charcoal = 'metal:#534f52',
  mullion = 'metal:#292c31',
  light = 'metal:#d5d8d5',
  pale = '#e3e0d8',
  glass = 'glass:#607987',
  floor = 4.26,
  sill = 1.79,
  portal = 11.9
const site = region.buildings.find((b) => b.id === 'w390253291')!

// The surveyed rear steps out twice. Project each point back onto the
// west axis so the same barrel closes over all eight walls.
function crown(x: number) {
  return 0.25 + 2.345 * (1 - ((x - 1.55) / 21.55) ** 2)
}
function roofline({ a, b, w, h }: Elevation) {
  const projected = ([x, z]: number[]) => ((z + 706.65) * 32.7 - (x + 1808.85) * 8.3) / Math.hypot(32.7, 8.3)
  const first = projected(a),
    last = projected(b)
  const normal = (32.7 * (b[0] - a[0]) + 8.3 * (b[1] - a[1])) / (w * Math.hypot(32.7, 8.3))
  return (x: number, z = 0) => h + crown(first + (x / w + 0.5) * (last - first) + z * normal)
}
type Height = ReturnType<typeof roofline>

function clerestory(k: Kit, w: number, h: number, head: Height) {
  const n = Math.max(2, Math.ceil(w / 2.07))
  for (let i = 0; i < n; i++) {
    const a = w * (i / n - 0.5),
      b = w * ((i + 1) / n - 0.5)
    sheet(k, [a, h - 0.018, 0.004], [b, h - 0.018, 0.004], [b, head(b), 0.004], [a, head(a), 0.004], charcoal)
  }
}

function canopy(k: Kit, h: number) {
  const height = (x: number) => h + crown(x)
  const front = 3.182,
    back = -53.732,
    start = -19.97,
    end = 23.079
  for (let j = 0; j < 28; j++) {
    const a = start + ((end - start) * j) / 28,
      b = start + ((end - start) * (j + 1)) / 28
    const A = height(a),
      B = height(b)
    sheet(k, [a, A + 0.359, front], [b, B + 0.359, front], [b, B + 0.359, back], [a, A + 0.359, back], zinc)
    for (const z of [front, back]) {
      sheet(k, [a, A, z], [b, B, z], [b, B + 0.359, z], [a, A + 0.359, z], light)
      panel(k, a, A + 0.174, z + Math.sign(z) * 0.006, 0.016, 0.347, zinc)
    }
    // Lay open-jointed cedar boards over a single dark backing sheet.
    sheet(
      k,
      [a, A + 0.008, front],
      [b, B + 0.008, front],
      [b, B + 0.008, back],
      [a, A + 0.008, back],
      '#5c3c2a'
    )
    const boards = 9
    for (let i = 0; i < boards; i++) {
      const x = a + ((b - a) * i) / boards,
        y = A + ((B - A) * i) / boards
      const u = x + (b - a) / boards - 0.013,
        v = y + ((B - A) * (u - x)) / (b - a)
      sheet(
        k,
        [x, y, front],
        [u, v, front],
        [u, v, back],
        [x, y, back],
        ['#b47a4b', '#c2844e', '#af7240', '#ac7344', '#bf8050'][(j + i) % 5]
      )
    }
  }
  for (const x of [start, end]) {
    const y = height(x)
    sheet(k, [x, y, front], [x, y, back], [x, y + 0.359, back], [x, y + 0.359, front], light)
  }
}

// Cropped courses of anthracite flat-lock zinc. Keep the shadow gap and
// half lap at quarter where the outer stair folds back onto the atrium.
function courses(k: Kit, left: number, right: number, base: number, top: number, z: number) {
  const n = Math.max(1, Math.round((top - base) / 0.574)),
    h = (top - base) / n
  panel(k, (left + right) / 2, (base + top) / 2, z, right - left, top - base, mullion)
  for (let i = 0; i < n; i++) {
    const y = base + (i + 0.5) * h
    panel(
      k,
      (left + right) / 2,
      y,
      z + 0.012,
      right - left,
      h - 0.023,
      ['metal:#686367', 'metal:#646063', 'metal:#635e63', 'metal:#686366', 'metal:#656064'][i % 5]
    )
    for (let x = left + (i % 2 ? 0.608 : 1.569); x < right - 0.021; x += 2.174)
      panel(k, x, y, z + 0.019, 0.014, h - 0.018, 'metal:#403b40')
  }
}

function column(k: Kit, x: number, z: number, height: number, base = 0) {
  k.cyl(x, (height + base) / 2 - 0.071, z, 0.131, 0.131, height - base - 0.142, pale, 10)
  k.cyl(x, height - 0.135, z, 0.078, 0.078, 0.282, pale, 10)
}

function stair(k: Kit, x: number, side: number, head: Height, foot = 0) {
  const w = 4.938,
    top = Math.min(head(x - w / 2), head(x + w / 2)) - 0.118
  k.box(x, (top + foot) / 2, 0.303, w, top - foot, 0.626, charcoal)
  courses(k, x - w / 2, x + w / 2, foot + 0.037, top, 0.62)
  for (const s of [-1, 1])
    k.at(x + (s * w) / 2, 0, 0.308, (s * Math.PI) / 2, () =>
      courses(k, -0.306, 0.306, foot + 0.023, top, 0.004)
    )
  for (const y of [3.659, 7.919, 12.179])
    reveal(k, x + side * 1.054, y, 0.652, 1.716, 1.134, 0.157, mullion, 'glass:#506570')
  panel(k, x, top - 1.338, 0.654, 3.637, 0.868, mullion)
  for (let j = 0; j < 11; j++) panel(k, x, top - 1.722 + 0.071 * j, 0.691, 3.58, 0.024, 'metal:#67656a')
  k.box(x, top - 1.797, 0.723, 3.748, 0.056, 0.211, zinc)
  k.box(x, top, 0.316, w + 0.039, 0.05, 0.669, zinc)
  const a = x + (side * w) / 2,
    b = a + side * 3.203
  courses(k, Math.min(a, b), Math.max(a, b), 0.033, Math.min(head(a), head(b)) - 0.053, 0.049)
  for (const y of [5.137, 9.397, 13.657]) reveal(k, (a + b) / 2, y, 0.081, 1.687, 1.074, 0.094, mullion, glass)
}

// Each two-course sill folds out below the glass and back to the wall.
// The north and west mitres meet across the original survey corner.
function band(k: Kit, l: number, r: number, y: number, west: boolean) {
  const strip = (z: number, v: number): [Point, Point] => [
    [l - (west ? z : 0), y + v, z],
    [r + (west ? 0 : z), y + v, z],
  ]
  // The top course flares towards the roof.
  const bottom = y > 8 ? 0.521 : 0.694,
    top = y > 8 ? 0.694 : 0.521
  const profile = [
    [0.017, -0.559],
    [bottom, -0.559],
    [0.608, -0.089],
    [top, 0.377],
    [0.022, 0.377],
  ]
  for (let i = 0; i < 4; i++) {
    const [a, b] = strip(profile[i][0], profile[i][1]),
      [c, d] = strip(profile[i + 1][0], profile[i + 1][1])
    sheet(k, a, b, d, c, [charcoal, 'metal:#928c89', 'metal:#898487', zinc][i])
  }
  const [a, b] = strip(0.617, -0.096),
    [c, d] = strip(0.613, -0.073)
  sheet(k, a, b, d, c, charcoal)
  for (let x = l + 0.74; x < r - 0.1; x += 1.986) {
    const joint = (u: number, z: number, v: number, Z: number, V: number) =>
      sheet(k, [u, y + v, z], [u + 0.018, y + v, z], [u + 0.018, y + V, Z], [u, y + V, Z], charcoal)
    joint(x, bottom + 0.008, -0.559, 0.615, -0.089)
    if (x + 0.969 < r) joint(x + 0.969, 0.616, -0.089, top + 0.008, 0.375)
  }
  const end = west ? r : l
  sheet(
    k,
    [end, y - 0.559, 0.014],
    [end, y - 0.559, bottom],
    [end, y + 0.377, top],
    [end, y + 0.377, 0.014],
    zinc
  )
}

function ribbon(k: Kit, l: number, r: number, head: Height, west: boolean) {
  const n = Math.round((r - l) / 1.662),
    step = (r - l) / n,
    x = (l + r) / 2
  panel(k, x, 0.687, 0.026, r - l, 1.396, 'glass:#93a3a3')
  for (let i = 0; i <= n; i++) {
    const a = l + i * step
    if (i < n) {
      const b = a + step
      sheet(
        k,
        [a, 1.241, 0.034],
        [b, 1.241, 0.034],
        [b, head(b), 0.034],
        [a, head(a), 0.034],
        i % 4 === 1 ? 'glass:#718996' : glass
      )
    }
    k.box(a, head(a) / 2, 0.101, 0.075, head(a), 0.178, mullion)
  }
  for (let i = 0; i < 3; i++) {
    const y = sill + floor * i
    band(k, l, r, y, west)
    for (const at of [1.153, 2.692, 3.368]) k.box(x, y + at, 0.149, r - l, 0.079, 0.111, mullion)
    panel(k, x, y + 3.017, 0.204, r - l, 0.575, i === 2 ? 'glass:#566e78' : zinc)
    for (let j = 0; j < n; j++) {
      const a = l + (j + 0.5) * step
      if ((3 * j + i) % 5 === 0) {
        panel(k, a, y + 1.939, 0.076, step - 0.099, 1.408, 'glass:#8f9695')
        panel(k, a, y + 1.247, 0.104, step - 0.136, 0.081, charcoal)
      }
      if ((2 * j + i) % 3 !== 1) continue
      // Top-hung ventilators, some left ajar above the spandrel.
      const b = a - step / 2 + 0.066,
        c = a + step / 2 - 0.066
      sheet(
        k,
        [b, y + 3.407, 0.432],
        [c, y + 3.407, 0.432],
        [c, y + 3.689, 0.094],
        [b, y + 3.689, 0.094],
        'glass:#3c4951'
      )
      panel(k, a, y + 3.422, 0.438, c - b, 0.058, mullion)
      for (const u of [b, c])
        k.tri([u, y + 3.406, 0.434], [u, y + 3.699, 0.091], [u, y + 3.406, 0.091], mullion)
    }
  }
}

const fins: [number, string][] = [
  [0.802, '#85309d'],
  [3.152, '#053e9f'],
  [3.934, '#0054ba'],
  [6.295, '#057ac6'],
  [8.502, '#00a3cc'],
  [9.516, '#008469'],
  [11.286, '#01964f'],
  [12.596, '#ffd415'],
  [13.801, '#f77d09'],
  [14.984, '#da1e19'],
]

function blade(k: Kit, x: number, base: number, top: number, tint: string) {
  const depth = 1.176
  // The fins stand normal to the curtain wall. A narrow laminated
  // edge and clear outer skin catch the sky at grazing angles.
  sheet(k, [x, base, 0.226], [x, base, depth], [x, top, depth], [x, top, 0.226], tint)
  panel(k, x, (top + base) / 2, depth + 0.002, 0.036, top - base, tint)
  k.box(x, (top + base) / 2, 0.7, 0.034, top - base, 0.954, 'plateGlass:' + tint)
  for (const a of [base + 0.024, top - 0.024]) {
    k.box(x, a, 0.619, 0.094, 0.066, 1.193, mullion)
    panel(k, x, a, 1.219, 0.088, 0.06, light)
  }
}

function spectrum(k: Kit, l: number, head: Height) {
  // Two short white shafts bear on the folded sill between the top fins.
  for (const offset of [2.24, 14.402]) {
    const x = l + offset
    column(k, x, 0.536, head(x), sill + 2 * floor + 0.329)
  }
  for (let i = 0; i < 3; i++) {
    const y = sill + i * floor,
      base = y + 0.429
    for (const [offset, tint] of fins) {
      const x = l + offset,
        top = i === 2 ? head(x) - 0.174 : y + 3.641
      blade(k, x, base, top, tint)
    }
    // Fine horizontal outer tie across each set of brackets.
    sheet(
      k,
      [l + 0.797, base + 0.046, 1.191],
      [l + 14.989, base + 0.046, 1.191],
      [l + 14.989, base + 0.065, 1.191],
      [l + 0.797, base + 0.065, 1.191],
      light
    )
    if (i === 2) {
      for (let j = 1; j < fins.length; j++) {
        const a = l + fins[j - 1][0],
          b = l + fins[j][0]
        sheet(
          k,
          [a, head(a) - 0.206, 1.191],
          [b, head(b) - 0.206, 1.191],
          [b, head(b) - 0.19, 1.191],
          [a, head(a) - 0.19, 1.191],
          light
        )
      }
    }
  }
}

// The dark returns are clearest in VMZINC views 1 and 5. Taper each
// projecting cheek above head height to leave the existing ramp clear.
function jamb(k: Kit, x: number) {
  k.box(x, 1.993, 0.176, 0.216, 4.013, 0.424, charcoal)
  courses(k, x - 0.11, x + 0.11, 0, 2.347, 0.391)
  const left = x - 0.113,
    right = x + 0.113,
    back = 0.373,
    nose = 1.771
  for (const u of [left, right]) {
    sheet(k, [u, 2.308, back], [u, 2.852, nose], [u, 3.971, nose], [u, 3.971, back], charcoal)
    const seam = u + Math.sign(u - x) * 0.004
    for (const y of [2.917, 3.478])
      sheet(k, [seam, y, back], [seam, y, nose], [seam, y + 0.017, nose], [seam, y + 0.017, back], mullion)
  }
  sheet(k, [left, 2.308, back], [right, 2.308, back], [right, 2.852, nose], [left, 2.852, nose], mullion)
  courses(k, left, right, 2.852, 3.971, nose)
}

function lobby(k: Kit, l: number, r: number, head: Height, step: number) {
  for (let i = 0; i < 7; i++) {
    const a = l + ((r - l) * i) / 7,
      b = l + ((r - l) * (i + 1)) / 7
    sheet(
      k,
      [a, 0, 0.029],
      [b, 0, 0.029],
      [b, head(b), 0.029],
      [a, head(a), 0.029],
      i % 3 ? 'glass:#6a889c' : 'glass:#5c7689'
    )
    k.box(a, head(a) / 2, 0.084, 0.07, head(a), 0.096, mullion)
    for (const y of [5.892, 10.151]) {
      panel(k, (a + b) / 2, y, 0.071, b - a - 0.118, 0.444, 'glass:#3e4d57')
      if (i % 2) panel(k, (a + b) / 2, y - 0.367, 0.076, 1.085, 0.047, '#dbdcca')
    }
  }
  for (const y of [3.987, 5.513, 9.776, 11.127, 13.592, 14.867])
    k.box((l + r) / 2, y, 0.123, r - l, 0.061, 0.101, mullion)
  for (const a of [4.408, 14.72]) column(k, a, 0.232, head(a))
  k.at(0, step, 0, 0, () => doorway(k))
}

function doorway(k: Kit) {
  // Keep the original ramp, threshold and midpoint. The angled zinc
  // returns of the canopy frame a narrow, dark glass lobby.
  const x = portal
  for (const s of [-1, 1]) {
    jamb(k, x + s * 2.558)
    panel(k, x + s * 1.828, 1.366, 0.152, 1.205, 2.732, 'glass:#4f656c')
    panel(k, x + s * 1.694, 1.202, 0.173, 0.538, 2.19, 'glass:#7d746a')
    panel(k, x + s * 0.611, 1.353, 0.172, 1.195, 2.686, 'glass:#405665')
    panel(k, x + s * 0.881, 1.356, 0.207, 0.076, 2.643, charcoal)
    panel(k, x + s * 0.496, 2.429, 0.214, 0.536, 0.034, '#c7c5ad')
    k.box(x + s * 1.22, 1.366, 0.266, 0.083, 2.732, 0.169, mullion)
    k.cyl(x + s * 0.143, 1.168, 0.43, 0.023, 0.023, 1.274, light, 10)
    for (const y of [0.586, 1.742]) k.box(x + s * 0.143, y, 0.375, 0.044, 0.046, 0.12, light)
    for (const y of [0.913, 1.424])
      for (let j = 1; j < 15; j++) panel(k, x + s * 0.168 * j, y, 0.322, 0.042, 0.031, '#d5d3bf')
  }
  k.box(x, 1.36, 0.273, 4.981, 2.702, 0.016, 'plateGlass:#b4c3ca')
  k.box(x, 1.359, 0.302, 0.049, 2.731, 0.071, mullion)
  k.box(x, 0.042, 0.281, 4.997, 0.081, 0.152, light)
  k.box(x, 4.049, 0.869, 5.354, 0.282, 1.862, charcoal)
  panel(k, x, 3.997, 1.806, 5.348, 0.038, mullion)
  for (const a of [-1.481, 1.481]) k.box(x + a, 3.902, 1.121, 0.244, 0.036, 0.132, '#e5dfc7')
  k.box(x, 2.86, 0.229, 5.001, 0.328, 0.254, mullion)
  k.sign(x, 2.859, 0.362, 1.967, 0.258, 'Maxwell Centre', 'transparent', '#dddeda', 0, {
    font: 'Arial',
    weight: 600,
    pixelsPerMetre: 390,
    border: false,
  })
}

// The south elevation has two suspended meeting rooms clad in silver
// AZENGAR. The narrower end bay turns the corner over the service court.
function pod(k: Kit, left: number, right: number, head: Height, end: boolean) {
  const quarter = 4,
    face = quarter + 1,
    side = 2 * face,
    radius = 1.128,
    front = end ? 1.966 : 2.108,
    base = 7.038,
    centre = (left + right) / 2
  const path: [number, number][] = [[left, 0.048]]
  for (const s of [-1, 1]) {
    for (let i = 0; i <= quarter; i++) {
      const a = ((s < 0 ? i : quarter - i) * Math.PI) / (2 * quarter)
      path.push([
        (s < 0 ? left : right) + s * radius * (Math.cos(a) - 1),
        front - radius + radius * Math.sin(a),
      ])
    }
  }
  path.push([right, end ? -5.219 : 0.048])
  if (end) path.push([right - 2.068, -5.219])
  const top = (x: number, z: number) => head(x, z) - 0.033
  for (let i = 0; i < path.length - 1; i++) {
    const [l, z] = path[i],
      [r, d] = path[i + 1]
    const lipDirection = i > 0 && i < side ? 4 : i === side + 1 ? -4 : 0
    const v = (u: number, y: number, lip = 0): Point => [
      centre + (l - centre + (r - l) * u) * (1 + lip),
      y,
      z + (d - z) * u + lip * lipDirection,
    ]
    const lower = v(0, base),
      upper = v(1, base)
    const a = top(l, z),
      b = top(r, d)
    k.tri([centre, base, 0.037], lower, upper, 'metal:#9b9d9d')
    sheet(k, lower, upper, v(1, b), v(0, a), '#b1b4b3')
    // Cut the last tile to the slope, including the long east return.
    const courseHeight = 0.446
    const limit = base + Math.floor((Math.min(a, b) - base) / courseHeight) * courseHeight
    if (Math.abs(a - b) > 0.2)
      sheet(k, v(0, limit, 0.001), v(1, limit, 0.001), v(1, b, 0.001), v(0, a, 0.001), '#dbddd9')
    for (let j = 0; j < 23; j++) {
      const y = base + j * courseHeight
      if (y >= Math.min(a, b) - 0.041) break
      const at = (x: number) => Math.min(y + courseHeight - 0.001, x)
      sheet(
        k,
        v(0, y + 0.014, 0.002),
        v(1, y + 0.014, 0.002),
        v(1, at(b), 0.002),
        v(0, at(a), 0.002),
        ['#d9d9d3', '#e1e0da', '#d7d9d6', '#e3e3dd'][j % 4]
      )
      if ((i === face || i === side) && Math.abs(r - l) + Math.abs(d - z) > 3) {
        const n = Math.ceil((Math.abs(r - l) + Math.abs(d - z)) / 2.041)
        for (let m = 0; m < n; m++) {
          const t = (m + 0.206 + (j % 2) * 0.5) / n
          sheet(
            k,
            v(t, y + 0.015, 0.004),
            v(t + 0.007 / n, y + 0.015, 0.004),
            v(t + 0.007 / n, at(Math.min(a, b)), 0.004),
            v(t, at(Math.min(a, b)), 0.004),
            '#a4a4a1'
          )
        }
      }
    }
  }
  // Each slit steps up into a larger pane at one end. The return of
  // the eastern room has two full windows facing the car park.
  const y = end ? 12.552 : 9.373
  const tall = end ? left + 2.026 : right - 2.208,
    length = end ? 2.588 : 4.684
  reveal(k, tall, y + 0.416, front + 0.034, 1.509, 1.617, 0.123, zinc, glass)
  const x = tall + (end ? 1 : -1) * (0.755 + length / 2)
  reveal(k, x, y, front + 0.034, length, 0.786, 0.121, zinc, glass)
  if (end)
    k.at(right, 0, -2.187, Math.PI / 2, () => {
      for (const h of [9.363, 12.891]) reveal(k, 0, h, 0.044, 3.417, 2.529, 0.111, zinc, glass)
    })
  else k.at(right, 0, 0.539, Math.PI / 2, () => reveal(k, 0, 9.447, 0.045, 0.822, 3.739, 0.061, zinc, glass))
}

function garden(k: Kit, w: number, head: Height, ground: (x: number) => number) {
  const l = 19.16 - w / 2,
    r = w / 2,
    x = (l + r) / 2
  for (let i = 0; i < 17; i++) {
    const a = l + ((r - l) * i) / 17,
      b = l + ((r - l) * (i + 1)) / 17
    sheet(
      k,
      [a, 0.012, 0.018],
      [b, 0.012, 0.018],
      [b, head(b), 0.018],
      [a, head(a), 0.018],
      i % 3 ? 'glass:#576c73' : glass
    )
    k.box(a, head(a) / 2, 0.056, 0.067, head(a), 0.091, mullion)
  }
  for (const y of [2.792, 6.683, 10.637, 13.902]) k.box(x, y, 0.111, r - l, 0.094, 0.126, mullion)
  k.box(x, 3.329, 0.683, r - l, 0.468, 1.424, charcoal)
  panel(k, x, 3.078, 1.396, r - l, 0.081, zinc)
  // Glass guard along the open gallery above the lower-ground windows.
  k.box(x, 4.027, 1.211, r - l, 1.054, 0.021, 'plateGlass:#aab7b5')
  k.box(x, 4.593, 1.212, r - l, 0.063, 0.061, '#9b714e')
  for (let i = 0; i <= 16; i++) k.box(l + ((r - l) * i) / 16, 4.052, 1.211, 0.043, 1.089, 0.043, light)
  // Keep feet against the mapped wall. Only the upper gallery columns
  // sit out at the balustrade, directly under a cantilevered room.
  for (const a of [l + 1.567, l + 8.206, l + 13.173, r - 5.51, r - 0.611]) {
    const foot = Math.min(0, ground(a)) - 0.05
    k.cyl(a, (3.112 + foot) / 2, 0.172, 0.11, 0.11, 3.112 - foot, pale, 10)
    k.cyl(a, 5.239, 1.217, 0.11, 0.11, 3.613, pale, 10)
  }
  pod(k, l + 0.693, l + 14.216, head, false)
  pod(k, r - 7.047, r + 1.528, head, true)
}

function service(k: Kit, w: number, head: Height, step: number) {
  // Preserve the rear door at the centre of this wall. Only this opening
  // is the 920 mm automatic leaf in the access guide.
  for (let j = 0; j < 11; j++) {
    const a = w * (j / 11 - 0.5),
      b = w * ((j + 1) / 11 - 0.5)
    sheet(
      k,
      [a, 0.022, 0.017],
      [b, 0.022, 0.017],
      [b, head(b), 0.017],
      [a, head(a), 0.017],
      j % 3 ? glass : 'glass:#728186'
    )
    k.box(a, head(a) / 2, 0.069, 0.072, head(a), 0.122, mullion)
  }
  for (let i = 0; i < 3; i++) {
    const y = 3.347 + i * floor
    k.box(0, y, 0.185, w, 0.531, 0.421, zinc)
    k.box(0, y + 2.39, 0.131, w, 0.081, 0.142, mullion)
    k.box(0, y + 3.261, 0.131, w, 0.087, 0.142, mullion)
    panel(k, 0, y + 3.571, 0.152, w, 0.531, charcoal)
  }
  // The east stair photograph catches the red end panel. The rest of
  // that elevation is less well documented than the avenue spectrum.
  const x = -w / 2 + 0.761
  blade(k, x, 7.951, 11.417, '#bb1d21')
  blade(k, x, 12.205, head(x) - 0.118, '#bb1d21')
  courses(k, -w / 2, -1.455, 0.01, 3.117, 0.214)
  courses(k, 1.455, w / 2, 0.01, 3.117, 0.214)
  for (const x of [-6.898, -4.102, 4.216, 6.892]) {
    panel(k, x, 1.683, 0.245, 1.898, 1.576, mullion)
    for (let i = 0; i < 13; i++) panel(k, x, 0.943 + i * 0.12, 0.26, 1.78, 0.041, zinc)
  }
  k.at(0, step, 0, 0, () => rearDoor(k))
}

function rearDoor(k: Kit) {
  k.box(0, 2.776, 0.576, 3.31, 0.192, 1.32, '#b4b0a9')
  for (let i = 0; i < 4; i++) panel(k, 0, 2.702 + 0.049 * i, 1.243, 3.297, 0.029, charcoal)
  panel(k, 0, 1.321, 0.149, 2.908, 2.642, 'glass:#38484b')
  panel(k, 0, 1.173, 0.194, 0.916, 2.319, 'glass:#575c5a')
  k.box(0, 1.32, 0.209, 2.865, 2.601, 0.014, 'plateGlass:#b3c3c4')
  for (const s of [-1, 1]) {
    for (const x of [0.493, 1.414]) k.box(s * x, 1.346, 0.258, 0.066, 2.692, 0.158, mullion)
    for (const y of [0.902, 1.349])
      for (let i = 0; i < 8; i++) panel(k, s * (0.092 + i * 0.162), y, 0.231, 0.053, 0.044, '#d7d3c3')
  }
  k.box(0, 2.397, 0.311, 2.866, 0.164, 0.123, mullion)
  k.box(0, 2.411, 0.379, 0.169, 0.086, 0.067, charcoal)
  k.box(1.563, 1.042, 0.281, 0.173, 0.257, 0.094, mullion)
  panel(k, 1.563, 1.094, 0.333, 0.071, 0.038, '#b3b198')
  k.box(0, 0.03, 0.226, 2.897, 0.061, 0.194, light)
}

const model: BuildingDetail = {
  id: 'w390253291',
  name: 'Maxwell Centre',
  view: [-1822, -714.8, -1808.6, -707.6, 5.7],
  eaves: 14.78,
  roofRise: 0,
  wall: charcoal,
  roof: zinc,
  facade(k, face) {
    const { a, w, h } = face
    const head = roofline(face)
    clerestory(k, w, h, head)
    if (near(a, -1804.7, -723)) {
      canopy(k, h)
      ribbon(k, -w / 2, -1.219, head, true)
      spectrum(k, -w / 2, head)
      stair(k, 1.25, 1, head)
      lobby(k, 6.922, w / 2, head, threshold(k, site, face, portal))
    } else if (near(a, -1757.6, -710.7)) {
      ribbon(k, -w / 2, w / 2, head, false)
      for (let i = 0; i < 7; i++) {
        const x = w / 2 - 1.17 - i * 7.53
        k.cyl(x, 0.612, 0.161, 0.116, 0.116, 1.258, pale, 10)
        column(k, x, 0.478, head(x, 0.478), sill + 2 * floor + 0.329)
      }
    } else if (near(a, -1813, -690.3)) garden(k, w, head, (x) => threshold(k, site, face, x))
    else if (near(a, -1766.8, -675.2)) {
      const foot = Math.min(0, threshold(k, site, face, 3.789)) - 0.05
      stair(k, 3.789, -1, head, foot)
      panel(k, -4.782, 3.485, 0.024, 5.639, 6.916, glass)
      column(k, -1.422, 0.178, head(-1.422, 0.178), foot)
      k.box(-4.765, 3.328, 0.623, 5.677, 0.471, 1.298, charcoal)
      for (let i = 0; i < 4; i++) k.box(-7.5 + 1.476 * i, 3.526, 0.081, 0.078, 7.071, 0.133, mullion)
    } else if (near(a, -1760.3, -689.3)) service(k, w, head, threshold(k, site, face, 0))
    else courses(k, -w / 2, w / 2, 0.008, Math.min(head(-w / 2), head(w / 2)) - 0.073, 0.019)
    return true
  },
}
export default model
