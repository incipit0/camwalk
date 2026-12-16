import type { Kit } from './kit'

// Christ's College, w1476229095. Bidwells' February 2025 letting plan
// (p.3) gives the four street units as 11.90, 7.20, 8.80 and 4.00 m.
// https://propertylinkassets.estatesgazette.com/images/20250206/1-125216808.pdf
// The footprint changes bearing halfway through the restaurant. Build
// the glazing in one piece from the western wall, behind the shop piers.
const frame = '#465f7e',
  blue = '#7895ce',
  chalk = '#f5f3f0',
  cobalt = '#153978',
  pale = 'portland:#e5dcca',
  steel = 'metal:#424543',
  glass = 'glass:#778591'

function sash(k: Kit, x: number, y: number, z: number, w: number, h: number, trim: string) {
  k.box(x, y, z, w + 0.126, h + 0.094, 0.113, trim)
  k.box(x, y, z + 0.067, w, h, 0.045, glass)
  k.box(x, y - 0.036, z + 0.094, w, 0.039, 0.056, trim)
  for (const s of [-1, 1]) k.box(x + s * (w / 2 + 0.042), y, z + 0.067, 0.041, h + 0.108, 0.093, trim)
}

function entrance(k: Kit, trim: string, half: number, z: number) {
  for (const s of [-1, 1]) {
    for (const x of [half, 0.039]) k.box(x * s, 1.142, z, 0.077, 2.22, 0.091, trim)
    k.box(half * 0.5 * s, 0.098, z, half, 0.132, 0.091, trim)
    const u = 0.107 * s
    k.rod(u, 0.769, z + 0.123, u, 1.468, z + 0.123, 0.018, '#bcbebe')
    for (const y of [0.815, 1.389]) k.rod(u, y, z, u, y, z + 0.123, 0.015, steel)
  }
  k.box(0, 2.269, z, half * 2 + 0.076, 0.086, 0.109, trim)
}

// The brick storey behind the retained shop parapet has three shallow
// bow windows. Each has a curved return under a blue moulded cornice.
function bow(k: Kit, x: number) {
  for (let j = -3; j <= 3; j++) {
    const angle = 0.242 * j
    k.at(x + 1.398 * Math.sin(angle), 0, 1.398 * Math.cos(angle) - 1.533, angle, () => {
      k.box(0, 7.634, 0, 0.351, 1.604, 0.143, chalk)
      k.box(0, 7.606, 0.08, 0.318, 1.464, 0.057, glass)
      k.box(0, 7.915, 0.103, 0.344, 0.035, 0.042, chalk)
      k.box(0, 8.512, 0.042, 0.364, 0.282, 0.224, blue)
      for (const y of [8.372, 8.674, 8.744]) k.box(0, y, 0.052, 0.382, 0.043, 0.277, chalk)
      k.box(0, 8.843, 0.052, 0.401, 0.145, 0.353, frame)
    })
  }
}

// The March 2026 and November 2025 CAMRA photographs show a blank
// cobalt fascia. The name is applied in white to the outer windows.
// https://camra.org.uk/pubs/handsome-prince-cambridge-199489
function prince(k: Kit) {
  k.box(0, 3.471, 0.03, 11.904, 6.942, 0.121, 'plaster:#b4cae6')
  k.box(0, 6.935, 0.085, 11.982, 0.119, 0.28, pale)
  k.box(0, 7.795, -1.774, 11.84, 2.587, 2.416, 'brick:#c4a69b')
  k.box(0, 9.121, -1.633, 11.95, 0.123, 2.848, 'slate:#766e67')
  k.box(0, 9.034, -0.35, 11.924, 0.114, 0.494, steel)
  const span = 3.816
  k.box(0, 6.148, 0.171, 11.768, 0.095, 0.245, blue)
  k.box(0, 5.571, 0.122, 11.768, 0.084, 0.109, chalk)
  for (let i = -1; i <= 1; i++) {
    const x = i * span
    bow(k, x)
    for (const s of [-1, 1]) {
      sash(k, x + s * 0.69, 5.008, 0.173, 1.018, 1.526, chalk)
      k.box(x + s * 0.691, 5.865, 0.199, 1.218, 0.123, 0.183, chalk)
      k.cyl(x + s * 1.471, 5.856, 0.157, 0.178, 0.178, 0.08, frame, 12, Math.PI / 2)
      for (let j = 0; j < 7; j++) {
        const a = (2 * Math.PI * j) / 7
        k.ball(x + s * 1.471 + 0.09 * Math.sin(a), 5.856 + 0.09 * Math.cos(a), 0.198, 0.043, 0.051, 0.036, blue)
      }
    }
    k.box(x, 4.102, 0.162, 3.048, 0.149, 0.259, chalk)
    for (const u of [-1.423, 0, 1.423]) k.cyl(x + u, 4.269, 0.231, 0.103, 0.103, 0.068, chalk, 10, Math.PI / 2)
  }
  for (const i of [-1.5, -0.5, 0.5, 1.5]) {
    const x = i * span
    k.box(x, 4.76, 0.215, 0.244, 2.604, 0.209, blue)
    for (const [y, w, h] of [
      [5.568, 0.313, 0.112],
      [6.017, 0.403, 0.094],
      [6.136, 0.519, 0.124],
    ])
      k.box(x, y, 0.259, w, h, 0.267, y < 6 ? chalk : blue)
  }
  k.box(0, 1.403, 0.121, 11.324, 2.765, 0.043, 'restaurantWindow:#afa497')
  k.box(0, 3.126, 0.201, 11.455, 0.692, 0.219, cobalt)
  for (const y of [2.268, 2.773]) k.box(0, y, 0.174, 11.323, 0.057, 0.101, frame)
  entrance(k, frame, 0.823, 0.218)
  for (const s of [-1, 1]) {
    k.box(5.801 * s, 1.741, 0.197, 0.298, 3.459, 0.245, blue)
    k.box(1.908 * s, 1.419, 0.187, 0.38, 2.746, 0.191, cobalt)
    for (const x of [0.572, 2.117, 3.039, 4.643, 5.579])
      k.box(x * s, x < 1 ? 2.532 : 1.41, 0.172, 0.063, x < 1 ? 0.482 : 2.683, 0.086, frame)
    k.box(3.228 * s, 0.114, 0.174, 4.714, 0.174, 0.122, frame)
    for (const [i, label] of ['The', 'handsome', 'prince'].entries())
      k.sign(3.823 * s, 1.619 - i * 0.307, 0.159, 1.442, 0.364, label, 'transparent', chalk, 0, {
        height: 0.83,
        border: false,
      })
  }
  k.sign(0, 2.524, 0.172, 1.018, 0.217, 'bar & taproom', 'transparent', chalk, 0, { border: false })
}

function modernUnit(k: Kit, w: number, use: 'kimchili' | 'corpus' | 'shop') {
  const kim = use === 'kimchili',
    art = use === 'corpus'
  const trim = kim ? '#2f353a' : '#595d5b'
  k.box(0, 1.766, 0.026, w, 3.533, 0.095, pale)
  const span = w - (art ? 1.303 : 0.45)
  k.box(
    0,
    1.406,
    0.103,
    span,
    2.781,
    0.049,
    kim ? 'restaurantWindow:#b68e77' : art ? 'glass:#ced2d0' : 'shopWindow:#c2c3b8'
  )
  k.box(0, 3.116, 0.16, span, 0.675, 0.123, trim)
  const half = use === 'shop' ? 0.591 : 0.952
  entrance(k, trim, half, 0.186)
  for (const y of [2.267, 2.775]) k.box(0, y, 0.156, span, 0.065, 0.087, trim)
  for (const s of [-1, 1]) {
    k.box((s * span) / 2, 1.766, 0.165, 0.079, 3.462, 0.113, trim)
    k.box(s * half, 2.838, 0.175, 0.066, 1.273, 0.093, trim)
    k.box(s * (span / 4 + half / 2), 0.188, 0.156, span / 2 - half, 0.362, 0.097, pale)
    k.box(s * (span / 4 + half / 2), 0.37, 0.159, span / 2 - half, 0.069, 0.119, trim)
  }
  const style = { border: false, tracking: 0.055, font: 'Arial, sans-serif' }
  if (kim) k.sign(0, 3.116, 0.23, 3.149, 0.517, 'KIMCHILI', trim, chalk, 0, style)
  if (art) k.sign(-span / 2 + 0.359, 1.369, 0.138, 0.439, 0.104, 'CORPUS', 'transparent', chalk, 0, style)
}

// The full shop elevation is in the gallery's About section. The gallery
// occupies 14–16, despite an older OSM point tagged number 18.
// https://www.corpus-gallery.com/ and https://www.kimchili.co.uk/
export function yusufHamied(k: Kit, w: number, west: boolean) {
  const remaining = west ? w - 11.9 : w
  const u = west ? -w / 2 + remaining / 2 : 0
  k.box(u, 3.452, 0.015, remaining, 6.894, 0.065, pale)
  k.box(u, 6.853, 0.103, remaining, 0.133, 0.241, pale)
  const n = west ? 1 : 5
  for (let i = 0; i < n; i++) {
    const x = u + remaining * ((i + 0.5) / n - 0.5)
    k.box(x, 5.149, 0.193, 2.571, 2.693, 0.384, pale)
    sash(k, x, 5.154, 0.396, 1.875, 1.927, steel)
    for (const s of [-1, 1]) k.box(x + 1.086 * s, 5.154, 0.454, 0.237, 2.221, 0.344, pale)
    k.box(x, 4.018, 0.446, 2.417, 0.134, 0.425, pale)
  }
  if (west) {
    k.at((w - 11.9) / 2, 0, 0, 0, () => prince(k))
    // Straddles the 6.4 degree change in bearing of the building.
    k.at(-w / 2 + remaining - 3.615, 0, 0.087, -0.056, () => modernUnit(k, 7.26, 'kimchili'))
  } else {
    k.at(-w / 2 + 4 + 4.4, 0, 0, 0, () => modernUnit(k, 8.8, 'corpus'))
    k.at(-w / 2 + 2, 0, 0, 0, () => modernUnit(k, 4, 'shop'))
  }
}
