import type { Kit } from '../kit'
import { iron, millShop, sans } from '../regional/millCoopShops'
import { bevel } from '../regional/millLocomotive'
import { bar, panel, quad } from '../regional/millPanels'
import type { BuildingDetail } from './types'

// Cheffins, available 5 August 2026. The first photograph looks west
// across the inset shop, the boarding and the separate door to the right.
// https://www.rightmove.co.uk/properties/773401063556017
// October 2024. The thin lower lights were already present in both banks.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=6_XjcZtVAjXZF9hZl49etA&heading=215&pitch=5
// The sign proposal was withdrawn 26 October. Keep only the building
// number following the vacancy survey of 25 November 2026.
// https://planindex.co.uk/planning-applications/cambridge/26-03376-adv
// https://www.openstreetmap.org/node/14417237510
const brown = 'stock:#ac9483',
  dark = '#363537',
  frame = '#202229',
  aluminium = '#8a9092',
  red = '#ee3035',
  ochre = '#e8be64'

function windowBank(k: Kit, x: number, w: number, n: 3 | 4) {
  const span = w - 0.122,
    unit = span / n,
    wide = unit - 0.082,
    fixed = unit * 3,
    centre = x + (fixed - span) / 2
  k.box(x, 4.703, 0.036, w, 1.678, 0.094, frame)
  // The lower pair of lights runs across the entire bank. Each bank
  // has three closed upper panes, split by the same projecting stiles.
  k.box(x, 4.077, 0.086, span - 0.082, 0.258, 0.025, 'glass:#aab6bf')
  bar(k, x, 4.078, 0.137, span, 0.026, 0.062, dark)
  k.box(centre, 4.879, 0.084, fixed - 0.082, 1.227, 0.021, 'glass:#899eb3')
  bar(k, centre, 4.916, 0.138, fixed - 0.046, 0.031, 0.055, dark)
  bevel(k, x, 4.882, 0.133, span - 0.02, 1.275, 0.034, -0.042, '#555148')
  // The fourth sash is held open at the foot of the pane.
  if (n === 4) {
    const u = x + 1.5 * unit
    k.box(u, 4.888, 0.19, wide + 0.054, 1.208, 0.056, dark, -0.115)
    k.box(u, 4.89, 0.224, wide - 0.032, 1.118, 0.026, 'glass:#506a91', -0.115)
    k.box(u, 4.915, 0.253, wide, 0.03, 0.043, dark, -0.115)
  }
  for (let i = 0; i <= n; i++) bar(k, x + (i - n / 2) * unit, 4.683, 0.16, 0.062, 1.591, 0.112, dark)
  bar(k, x, 4.238, 0.177, w - 0.083, 0.069, 0.105, '#464346')
  k.box(x, 3.864, 0.085, w + 0.061, 0.075, 0.224, dark)
  bar(k, x, 5.55, 0.176, w + 0.065, 0.053, 0.171, '#675d54')
}

function flatDoor(k: Kit, x: number) {
  k.box(x, 1.37, 0.046, 0.902, 2.789, 0.114, frame)
  bevel(k, x, 1.131, 0.119, 0.791, 2.131, 0.044, 0.04, dark)
  k.box(x, 1.446, 0.114, 0.596, 0.987, 0.041, 'glass:#50616b')
  bevel(k, x, 1.446, 0.161, 0.673, 1.064, 0.044, -0.029, '#515152')
  k.box(x, 2.468, 0.112, 0.731, 0.628, 0.033, 'glass:#acb3b2')
  bar(k, x, 2.131, 0.179, 0.822, 0.07, 0.128, '#515253')
  k.sign(x, 2.51, 0.148, 0.521, 0.359, '48', 'transparent', '#dad7c4', 0, { ...sans, height: 0.89 })
  for (const y of [0.924, 1.208]) k.box(x - 0.292, y, 0.19, 0.062, 0.035, 0.171, aluminium)
  k.box(x - 0.292, 1.066, 0.275, 0.034, 0.312, 0.037, aluminium)
  k.box(x + 0.441, 1.321, 0.079, 0.087, 0.18, 0.117, '#b7ae92')
  panel(k, x + 0.44, 1.306, 0.145, 0.05, 0.073, frame)
}

// A short return from the window to the dim back wall. Leave the floor
// and fittings empty, including the aisle behind the glazed doors.
function vacantRoom(k: Kit, w: number) {
  const edge = w / 2
  k.box(0, 1.062, 0.005, w, 2.02, 0.021, 'glass:#3b4348')
  quad(k, [-edge, 0.076, 0.139], [edge, 0.076, 0.139], [0.911, 1.156, 0.029], [-0.911, 1.156, 0.029], '#756b63')
  for (let i = 1; i < 6; i++) {
    const t = (i / 6) ** 1.81
    panel(k, 0, 1.156 - 1.08 * t, 0.033 + 0.11 * t, 1.736, 0.009 + 0.006 * t, '#615750')
  }
  quad(k, [-edge, 2.071, 0.127], [edge, 2.071, 0.127], [0.911, 1.752, 0.029], [-0.911, 1.752, 0.029], '#484748')
  for (const s of [-1, 1]) {
    const a = s * 0.911,
      b = s * edge
    quad(
      k,
      [a, 1.156, 0.029],
      [b, 0.076, 0.139],
      [b, 2.071, 0.127],
      [a, 1.752, 0.029],
      s < 0 ? '#626466' : '#7a7871'
    )
    panel(k, 0.528 * s, 1.322, 0.029, 0.71, 0.226, '#474a48')
    panel(k, 0.528 * s, 1.445, 0.032, 0.73, 0.03, '#8c887e')
  }
  for (let i = 0; i < 5; i++) {
    const t = (i / 5) ** 1.6,
      x = 0.911 + (edge - 0.911) * t,
      y = 1.156 - 1.08 * t,
      top = 1.752 + 0.319 * t,
      z = 0.04 + 0.111 * t
    for (const u of [-x, x]) {
      panel(k, u, (y + top) / 2, z, 0.026 + 0.037 * t, top - y, '#484747')
      panel(k, u * 0.61, top + 0.02, z + 0.006, 0.187 + 0.332 * t, 0.021 + 0.01 * t, '#b0aca1')
    }
  }
}

function shop(k: Kit, span: number) {
  vacantRoom(k, span - 0.308)
  const w = (span - 2.276) / 2
  for (const s of [-1, 1]) {
    const x = s * (0.946 + w / 2),
      door = s * 0.464
    // Deep timber-edged counters, glazing channels and empty shelves.
    bar(k, x, 0.583, 0.217, w - 0.076, 0.896, 0.168, '#585b5b')
    for (let i = 0; i < 3; i++) {
      const y = 0.308 + i * 0.283
      panel(k, x, y, 0.224, w - 0.114, 0.257, i === 0 ? '#555759' : '#626465')
      panel(k, x, y + 0.059, 0.231, 0.157, 0.016, '#9e9f9e')
      bar(k, x, 1.069 + i * 0.32, 0.219, w - 0.071, i === 0 ? 0.046 : 0.017, 0.153, aluminium)
    }
    for (const side of [-1, 1]) {
      bar(k, x + side * (w / 2 - 0.028), 1.076, 0.301, 0.059, 1.953, 0.293, dark)
      bar(k, door + side * 0.427, 1.076, 0.235, 0.065, 1.929, 0.217, dark)
      bar(k, x + side * (w / 2 - 0.166), 1.543, 0.138, 0.028, 1.03, 0.066, '#999c9c')
    }
    k.box(door, 1.08, 0.154, 0.793, 1.888, 0.022, 'plateGlass:#bac9c9')
    bar(k, door, 0.197, 0.237, 0.899, 0.096, 0.209, dark)
    bar(k, door, 1.994, 0.239, 0.899, 0.095, 0.209, dark)
    for (const y of [0.932, 1.213]) k.box(s * 0.129, y, 0.21, 0.025, 0.032, 0.112, '#bfc6c3')
    k.box(s * 0.129, 1.073, 0.265, 0.034, 0.304, 0.034, aluminium)
    k.box(x, 1.083, 0.264, w - 0.05, 1.907, 0.012, 'plateGlass:#c8d5d6')
    bar(k, x, 0.164, 0.31, w, 0.077, 0.289, aluminium)
    // Leave the two upper advertising trays blank between the brick piers.
    const tray = s < 0 ? 2.999 : 2.042,
      centre = s < 0 ? -1.169 : 1.632
    k.box(centre, 3.112, 0.05, tray, 0.553, 0.114, dark)
    bevel(k, centre, 3.112, 0.147, tray, 0.555, 0.03, -0.043, '#655e57')
    for (const u of [centre - tray / 2 + 0.08, centre + tray / 2 - 0.08])
      for (const y of [2.887, 3.32]) panel(k, u, y, 0.119, 0.023, 0.023, aluminium)
    const edge = s * (span / 2 - 0.224)
    k.box(edge, 2.982, 0.174, 0.086, 0.167, 0.166, frame)
    k.box(edge, 2.918, 0.264, 0.081, 0.068, 0.073, '#ddd8c6', 0.46)
  }
  bar(k, 0, 2.417, 0.289, span - 0.307, 0.765, 0.304, '#764936')
  bevel(k, 0, 2.417, 0.296, span - 0.318, 0.749, 0.033, 0.034, '#b78c4a')
  panel(k, 0, 2.417, 0.33, span - 0.384, 0.683, '#edca82')
  k.box(span / 2 - 0.073, 1.777, 0.214, 0.133, 3.387, 0.232, red)
  for (const y of [0.077, 3.499]) k.box(0, y, 0.172, span, 0.132, 0.342, red)
  bar(k, 0, 3.546, 0.357, span - 0.012, 0.023, 0.026, '#ce4443')
}

function blade(k: Kit) {
  // Stay inside the inset between the main doors and wall loops n9856902389.
  k.box(0.723, 1.404, 1.172, 0.307, 2.878, 0.492, 'metal:#58595a')
  k.box(0.723, 0.049, 1.172, 0.369, 0.118, 0.548, iron)
  k.box(0.723, 2.573, 0.957, 0.358, 0.674, 1.067, dark)
  for (const s of [-1, 1]) {
    k.at(0.723 + s * 0.183, 0, 0.957, (s * Math.PI) / 2, () => {
      bevel(k, 0, 2.573, 0, 1.037, 0.65, 0.045, 0.021, '#b08844')
      panel(k, 0, 2.573, 0.021, 0.947, 0.56, ochre)
    })
    const edge = 0.723 + s * 0.151
    bar(k, edge, 1.167, 1.428, 0.017, 2.138, 0.057, aluminium)
    panel(k, edge - 0.031 * s, 0.064, 1.455, 0.025, 0.026, aluminium)
  }
  panel(k, 0.723, 2.573, 1.499, 0.315, 0.62, ochre)
  k.box(0.723, 2.907, 0.957, 0.378, 0.043, 1.09, aluminium)
}

const model: BuildingDetail = {
  id: 'w134951132',
  name: '48 Mill Road',
  view: [1216.53, 349.21, 1209.9, 358.85, 3.46],
  ...millShop([1212.7, 360.7], brown, 6.334, (k, w) => {
    k.box(0, 6.326, 0.03, w, 0.092, 0.224, '#756e64')
    bar(k, 0, 6.262, 0.087, w - 0.012, 0.042, 0.113, dark)
    // The sloping boards share one shadowed backing on the centre pier.
    // The flanking reveals are brick.
    panel(k, 0.369, 4.678, 0.058, 1.042, 1.722, dark)
    for (let i = 0; i < 14; i++) {
      const y = 3.821 + i * 0.123
      quad(
        k,
        [-0.152, y, 0.103],
        [0.89, y, 0.103],
        [0.89, y + 0.119, 0.063],
        [-0.152, y + 0.119, 0.063],
        i % 4 ? '#816350' : '#745747'
      )
    }
    windowBank(k, -1.574, 2.933, 4)
    windowBank(k, 1.958, 2.192, 3)
    k.at(-0.52, 0, 0, 0, () => shop(k, w - 1.04))
    flatDoor(k, w / 2 - 0.52)
    blade(k)
  }),
}
export default model
