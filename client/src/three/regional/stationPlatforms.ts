import type { Kit } from '../kit'
import type { Elevation } from '../blocks/types'
import { iron, near } from '../blocks/regionalDetails'
import { roundel } from './stationArms'
import { gault, horizontal, panel, platformWhite, sash, stroke, surround } from './stationJoinery'

// Greater Anglia's accessible tour. Scenes 3, 16–20, 24 and 26
// show white hoods, a blue-grey sill course, clerestory panes, the hatch
// beside the gate line and the different roof over the bay platform.
// https://virtualtourcompany.co.uk/cms/text_version.php?tour=Anglia#scene_pano_cms_786wg2xrwhan
// https://virtualtourcompany.co.uk/cms/text_version.php?tour=Anglia#scene_pano_cms_7869vyjchr9u
// https://virtualtourcompany.co.uk/cms/text_version.php?tour=Anglia#scene_pano_cms_786gnothpupa
// https://www.greateranglia.co.uk/about-us/news-desk/news-articles/greater-anglia-invests-over-%C2%A3250k-upgrade-platform-canopies
const steel = '#50616a'
const fascia = '#e3e2da'
const blue = '#344860'

function canopy(k: Kit, w: number, bay: boolean) {
  // A clear strip on each edge of the long roof. Keep all new structure
  // overhead. A full line of posts would change the playable walk.
  const depth = bay ? 3.228 : 6.581
  const edge = bay ? 0.19 : 1.255
  const pitch = w / (bay ? 14 : 92)
  k.box(0, 4.015, depth / 2, w, 0.404, depth - 2 * edge, bay ? '#c3c3b9' : '#e1ddd1')
  k.box(0, 3.953, depth - 0.024, w + 0.082, 0.542, 0.128, fascia)
  k.box(0, 3.699, depth, w + 0.109, 0.053, 0.178, '#858881')
  for (const s of [-1, 1]) {
    const z = depth / 2 + s * (depth / 2 - edge)
    k.box(0, 3.97, z, w + 0.043, 0.435, 0.094, steel)
    k.box(0, 4.162, z + (s * edge) / 2, w - 0.016, 0.087, edge, bay ? '#c4c0b4' : 'plateGlass:#ecf3f5')
    if (bay) continue
    for (let j = 1; j < 92; j++) {
      const x = -w / 2 + j * pitch
      horizontal(k, x, 4.12, z + (s * edge) / 2, 0.062, edge, '#858d8b')
    }
  }
  for (let j = -1; j <= 1; j++)
    k.box(0, 3.814, depth / 2 + (j * (depth - 2 * edge)) / 4, w - 0.052, 0.024, 0.029, '#8c877e')
  const frames = bay ? 7 : 23
  for (let i = 0; i < frames; i++) {
    const x = ((i + 0.5 - frames / 2) * w) / frames
    const c = depth / 2
    k.box(x, 3.757, c - 0.014, 0.116, 0.122, depth + 0.028, steel)
    // Wall plates carry each tie into the brickwork above the hoods.
    const brace = bay ? 0.478 : 1.3
    for (const a of [-0.057, 0.057])
      k.tri([x + a, 3.413, -0.012], [x + a, 3.708, -0.012], [x + a, 3.708, brace], steel)
    k.tri([x - 0.057, 3.413, -0.012], [x + 0.057, 3.413, -0.012], [x - 0.057, 3.708, brace], steel)
    k.tri([x + 0.057, 3.413, -0.012], [x + 0.057, 3.708, brace], [x - 0.057, 3.708, brace], steel)
    for (const s of [-1, 1]) {
      const z = c + s * (c - 0.081)
      k.tri([x - 0.058, 3.708, c], [x - 0.058, 3.319, c], [x - 0.058, 3.704, z], steel)
      k.tri([x + 0.058, 3.708, c], [x + 0.058, 3.319, c], [x + 0.058, 3.704, z], steel)
      k.tri([x - 0.058, 3.319, c], [x + 0.058, 3.319, c], [x - 0.058, 3.704, z], steel)
      k.tri([x + 0.058, 3.319, c], [x + 0.058, 3.704, z], [x - 0.058, 3.704, z], steel)
    }
    horizontal(k, x + 1.219, 3.805, c + 0.149, 1.792, 0.123, '!#f1e6cb')
  }
}

function information(k: Kit, x: number) {
  k.box(x, 1.994, 0.071, 1.467, 0.576, 0.153, steel)
  panel(k, x, 1.994, 0.153, 1.371, 0.492, '#212734')
  for (let i = -2; i <= 2; i++) {
    panel(k, x - 0.184, 2 + i * 0.09, 0.165, 0.703 - (i % 2) * 0.19, 0.021, '!#e9ecfc')
    panel(k, x + 0.453, 2 + i * 0.09, 0.165, 0.216, 0.023, '!#ecc56e')
  }
}

// A short repeated "Way out" legend above the three upward arrows.
// The coordinates describe the six letter strokes on a 25 mm grid.
function wayOut(k: Kit, x: number) {
  const line = (...points: number[]) => {
    for (let i = 2; i < points.length; i += 2) {
      const u = (n: number) => x + (points[n] - 17.5) * 0.025
      const v = (n: number) => 2.641 + points[n] * 0.025
      stroke(k, u(i - 2), v(i - 1), u(i), v(i + 1), 0.073, 0.026, '#262936')
    }
  }
  line(0, 7, 1.5, 0, 3.3, 6, 5, 0, 6.5, 7)
  line(8, 4, 9, 5, 11, 5, 12, 4, 12, 0)
  line(12, 2.8, 9, 2.8, 8, 1.8, 8, 1, 9, 0, 11, 0, 12, 1)
  line(13.5, 5, 15.6, 0)
  line(17.5, 5, 15, -1.8, 13.5, -1.8)
  line(21, 1, 21, 4, 22, 5, 24, 5, 25, 4, 25, 1, 24, 0, 22, 0, 21, 1)
  line(27, 5, 27, 1, 28, 0, 30, 0, 31, 1)
  line(31, 5, 31, 0)
  line(34, 7, 34, 1, 35, 0, 36, 0)
  line(32.5, 5, 36, 5)
}

function opening(k: Kit, x: number, w: number, type: 'gate' | 'door' | 'kiosk' | 'sash') {
  if (type === 'sash') sash(k, x, 0.809, 3.142, w, platformWhite, 4, 'glass:#44515b')
  else {
    surround(k, x, 0.009, 3.142, w, platformWhite)
    if (type === 'door') {
      panel(k, x, 1.587, 0.035, w, 3.142, steel)
      panel(k, x, 2.802, 0.047, w - 0.147, 0.491, 'glass:#374446')
      for (const s of [-1, 1]) panel(k, x + (s * w) / 6, 2.802, 0.055, 0.038, 0.494, fascia)
      panel(k, x, 1.861, 0.048, 0.288, 0.08, fascia)
      panel(k, x - w / 2 + 0.102, 1.075, 0.059, 0.032, 0.197, '#daa976')
      for (const s of [-1, 1]) panel(k, x + (s * w) / 4, 0.477, 0.058, w / 2 - 0.174, 0.697, '#42535c')
    } else if (type === 'kiosk') {
      panel(k, x, 1.582, 0.04, w, 3.136, '#4d463e')
      k.box(x, 2.794, 0.127, w, 0.628, 0.226, x < 0 ? '#d09944' : '#2b4d59')
      k.box(x, 1.77, 0.052, w - 0.136, 1.193, 0.019, 'cafeWindow:#9d835d')
      k.box(x, 0.553, 0.118, w - 0.05, 1.107, 0.224, '#52636c')
      k.box(x, 1.133, 0.127, w - 0.042, 0.089, 0.308, '#d5c39d')
      panel(k, x, 2.413, 0.068, w - 0.181, 0.057, '!#fff1c2')
      for (const n of [1.485, 1.826]) panel(k, x, n, 0.077, w - 0.047, 0.036, '#e2d6be')
      for (const s of [-1, 1]) panel(k, x + s * w * 0.259, 0.667, 0.243, 0.893, 0.484, '#754f3b')
    } else {
      panel(k, x, 1.573, 0.038, w, 3.137, '#282c33')
      panel(k, x, 1.102, 0.049, w - 0.295, 2.204, '#596062')
      panel(k, x, 1.565, 0.059, w - 0.495, 1.125, 'glass:#839294')
      panel(k, x, 1.692, 0.068, 0.052, 1.058, '#363943')
      panel(k, x, 1.884, 0.071, w - 0.461, 0.056, '#363943')
      panel(k, x, 2.702, 0.062, w - 0.075, 0.328, fascia)
      panel(k, x, 2.548, 0.069, w - 0.073, 0.051, '#cf3741')
      wayOut(k, x)
      panel(k, x, 2.363, 0.068, 0.247, 0.232, '#246fa0')
      k.tri([x - 0.095, 2.364, 0.074], [x + 0.095, 2.364, 0.074], [x, 2.452, 0.074], fascia)
      panel(k, x, 2.334, 0.078, 0.045, 0.113, fascia)
      panel(k, x, 0.959, 0.078, w - 0.5, 0.168, '#c6ac67')
      for (const s of [-1, 0, 1]) {
        panel(k, x + s * 0.605, 0.564, 0.095, 0.168, 1.124, '#363b3c')
        panel(k, x + s * 0.605, 1.087, 0.111, 0.119, 0.044, '#c8ae49')
      }
    }
  }
  k.box(x, 3.338, 0.101, w + 0.498, 0.119, 0.292, platformWhite)
}

// Stop the dado at the first jamb of each full-height opening.
function sill(k: Kit, start: number, end: number) {
  if (end > start) k.box((start + end) / 2, 0.765, 0.041, end - start, 0.134, 0.123, steel)
}

// The platform display and numerals share a single bank of flat colours.
function indicator(k: Kit, x: number) {
  k.box(x, 3.441, 3.737, 1.828, 0.659, 0.152, blue)
  k.box(x, 3.763, 3.737, 0.122, 0.129, 0.117, iron)
  const u = x - 0.507
  panel(k, u, 3.441, 3.824, 0.075, 0.466, fascia)
  if (x < 0) {
    k.tri([u - 0.142, 3.575, 3.825], [u, 3.542, 3.825], [u, 3.675, 3.825], fascia)
    panel(k, u, 3.238, 3.825, 0.235, 0.067, fascia)
  } else {
    panel(k, u - 0.075, 3.338, 3.825, 0.37, 0.069, fascia)
    k.tri([u - 0.261, 3.372, 3.825], [u - 0.174, 3.372, 3.825], [u + 0.027, 3.674, 3.825], fascia)
    k.tri([u - 0.261, 3.372, 3.825], [u - 0.05, 3.674, 3.825], [u + 0.027, 3.674, 3.825], fascia)
  }
  for (const n of [-2, -1, 0, 1, 2]) {
    panel(
      k,
      x + 0.145,
      3.444 + n * 0.099,
      3.823,
      0.568 + 0.057 * Math.abs(n),
      0.036,
      n === 2 ? '!#d4b675' : '!#dfdfdd'
    )
    panel(k, x + 0.676, 3.444 + n * 0.099, 3.823, 0.177, 0.036, '!#ceb482')
  }
}

function throughPlatform(k: Kit, w: number) {
  const pitch = w / 37
  canopy(k, w, false)
  let start = -w / 2
  for (let j = -18; j <= 18; j++) {
    const x = j * pitch
    const door = [-17, -15, -10, -6, 2, 5, 6, 9, 13, 16, 18].includes(j)
    const gate = j >= -2 && j <= 0
    const kiosk = j === 1 || j === -3 || j === 10
    const width = gate ? 2.25 : kiosk ? 2.764 : 1.387
    opening(k, x, width, gate ? 'gate' : kiosk ? 'kiosk' : door ? 'door' : 'sash')
    if (door || gate || kiosk) {
      if (j <= -3 || j > 1) sill(k, start, x - width / 2 - 0.114)
      start = x + width / 2 + 0.114
    }
    if (!kiosk && !gate) {
      if (j % 5 === 0) information(k, x - pitch / 2)
      else if (j % 3 === 0) {
        const poster = x + ((j === -18 ? 1 : -1) * pitch) / 2
        panel(k, poster, 1.916, 0.018, 0.959, 1.371, steel)
        panel(k, poster, 1.916, 0.029, 0.893, 1.305, j % 2 ? '#9e4035' : '#55617b')
        panel(k, poster, 2.346, 0.036, 0.697, 0.096, fascia)
      }
    }
  }
  sill(k, start, w / 2)
  for (const s of [-1, 1]) indicator(k, s * 26.7)
  // Drips above the canopy are visible from the opposite island.
  k.box(-2.875, 8.278, -0.01, 58.45, 0.156, 0.329, '#726960')
  k.box(-2.875, 8.083, -0.044, 58.433, 0.212, 0.236, '#b2a68d')
  // The thirty-second shield is tucked above the south canopy.
  // https://www.theedkins.co.uk/jo/walks/plaques.htm#station
  k.box(-59.717, 5.438, -0.085, 14.265, 2.2, 0.183, gault)
  for (const y of [5.227, 6.21]) k.box(-59.717, y, 0.042, 14.235, 0.108, 0.193, 'portland:#b0a088')
  roundel(k, -59.717, 5.72, 0.006, 'newnham')
}

// The white return at the buffers is visible from platforms 1a and 2.
// The platform 3 view shows the double leaf behind its western end.
function bayEnd(k: Kit, w: number) {
  const offset = 3.847
  const x = (offset - w) / 2
  k.box(offset / 2, 2.073, 0.012, w - offset, 4.161, 0.056, fascia)
  for (const s of [-1, 0, 1]) k.box(offset / 2 + 4.921 * s, 2.044, 0.066, 0.133, 4.117, 0.132, '#bdbdb3')
  panel(k, 1.078, 1.786, 0.058, 0.204, 0.336, '#b53234')
  panel(k, 1.078, 1.855, 0.065, 0.152, 0.075, fascia)
  surround(k, x, 0.013, 2.622, 1.868)
  panel(k, x, 1.316, 0.04, 1.868, 2.626, '#242125')
  panel(k, x, 2.913, 0.042, 1.637, 0.237, steel)
  for (const s of [-1, 1]) {
    const u = x + s * 0.453
    panel(k, u, 1.312, 0.053, 0.817, 2.444, '#3b3533')
    panel(k, u, 1.855, 0.063, 0.663, 1.047, 'glass:#464d51')
    panel(k, u, 0.619, 0.064, 0.655, 0.893, '#29272a')
    panel(k, x + s * 0.115, 1.158, 0.073, 0.051, 0.252, '#cbbd97')
  }
  k.box(0, 4.176, 1.174, w, 0.171, 2.42, fascia)
  k.box(0, 3.959, 2.376, w, 0.489, 0.095, fascia)
  for (const u of [-4.321, 0, 4.321]) k.box(u, 4.027, 1.167, 0.125, 0.152, 2.35, steel)
}

export function stationPlatforms(k: Kit, { a, w }: Elevation) {
  if (near(a, 1339.9, 1156.6)) throughPlatform(k, w)
  else if (near(a, 1307, 1196.4)) {
    canopy(k, w, true)
    let start = -w / 2
    for (let j = 0; j < 16; j++) {
      const x = ((j - 7.5) * w) / 16
      const door = [0, 4, 11, 14].includes(j)
      opening(k, x, 1.356, door ? 'door' : 'sash')
      if (door) {
        sill(k, start, x - 0.8)
        start = x + 0.8
      }
      if (j === 14 || j === 7) information(k, x - w / 32)
    }
    sill(k, start, w / 2)
    k.box(16.237, 5.907, -0.134, 17.258, 3.179, 0.267, gault)
    for (const x of [11.75, 18.75]) sash(k, x, 4.69, 6.533, 1.104)
  } else if (near(a, 1327.3, 1151)) bayEnd(k, w)
}
