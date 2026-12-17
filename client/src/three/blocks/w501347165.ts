import type { Kit } from '../kit'
import { forecourt, near } from './regionalDetails'
import type { BuildingDetail } from './types'

// WilkinsonEyre and Mole, Lot 1. The entrance is under the deep roof
// facing Market Square. The upper panes and boarded lower bays continue
// round the corner on Eddington Avenue (photographed 6 May 2018).
// https://www.cambridge2000.com/cambridge2000/html/2018/P50614271m.html
// https://www.riba.org/explore/awards/uk-awards/regional-awards/2019/east/eddington-lot-1-north-west-cambridge/
// https://stores.sainsburys.co.uk/2709/cambridge-eddington-avenue
const brick = 'stock:#9e8272'
const bronze = 'metal:#4f4641'
const frame = 'metal:#2d3031'
const fascia = { font: 'Arial,sans-serif', weight: 600, height: 0.91, raised: true, border: false }

function market(k: Kit, w: number, h: number) {
  const span = w - 6.14
  k.box(0, 2.921, 0.027, span, 5.922, 0.111, frame)
  const pitch = span / 20
  for (let i = 0; i < 20; i++) {
    const x = (i - 9.5) * pitch
    k.box(x, 4.632, 0.086, pitch - 0.063, 2.322, 0.075, 'glass:#476170')
    if (i >= 4 && i <= 7) continue
    k.box(x, 1.726, 0.106, pitch - 0.067, 3.24, 0.086, 'glass:#496167')
    k.box(x, 0.496, 0.169, pitch - 0.066, 0.73, 0.059, 'metal:#5e584e')
  }
  const door = -4 * pitch
  k.box(door, 1.682, 0.115, 4 * pitch, 3.365, 0.139, bronze)
  for (const s of [-1, 1]) {
    for (const j of [0.5, 1.5]) {
      const x = door + s * pitch * j
      k.box(x, 1.491, 0.194, pitch - 0.089, 2.938, 0.066, 'glass:#3e5054')
      k.box(x, 1.039, 0.232, pitch - 0.092, 0.097, 0.044, '#f6bf63')
    }
    k.box(s * (w / 2 - 1.541), h / 2, 0.962, 3.082, h, 1.918, brick)
    k.box(s * (w / 2 - 1.54), 0.207, 1.933, 3.09, 0.485, 0.119, 'stone:#a69d91')
  }
  k.box(0, (h + 5.78) / 2, 0.92, span, h - 5.78, 1.863, brick)
  k.box(0, 5.883, 2.086, span + 1.39, 0.43, 4.362, bronze)
  k.box(0, 6.132, 2.152, span + 1.442, 0.124, 4.378, 'metal:#80817d')
  // Posts stand inside the surveyed collision edge. Cantilever the final
  // section over the paving and keep the approach to the sliders open.
  for (const i of [-7.5, -0.5, 3, 7.5]) {
    const x = i * pitch
    k.box(x, 2.814, 1.733, 0.242, 5.927, 0.246, bronze)
    k.box(x, 5.57, 2.08, 0.175, 0.321, 4.244, frame)
    for (const s of [-1, 1]) k.box(x + 0.85 * s, 5.656, 3.24, 0.638, 0.061, 0.112, '!#f7ead0')
  }
  k.sign(door, 4.27, 0.209, 9.986, 1.58, 'Sainsbury’s', 'transparent', '#ff971a', 0, fascia)
  forecourt(k, -w / 2, w / 2, 1.936)
}

function avenue(k: Kit, w: number) {
  const pitch = w / 12
  for (let i = 0; i < 12; i++) {
    const x = w / 2 - (i + 0.5) * pitch
    k.box(x - pitch / 2, 4.913, 0.011, 0.092, 9.817, 0.078, bronze)
    if (i > 8) continue
    k.box(x, 1.551, 0.034, pitch - 0.311, 3.103, 0.103, '#805437')
    for (let j = 0; j < 20; j++) {
      const u = x + (j - 9.5) * ((pitch - 0.34) / 20)
      k.box(u, 1.702, 0.093, (pitch - 0.77) / 20, 2.791, 0.117, j % 3 ? '#b07a52' : '#b9875b')
    }
    k.box(x, 0.12, 0.084, pitch - 0.266, 0.389, 0.206, 'stone:#938d84')
    k.box(x, 3.317, 0.619, pitch - 0.019, 0.155, 1.263, frame)
    k.box(x, 3.424, 0.646, pitch - 0.026, 0.101, 1.335, 'metal:#857970')
    if (!i) {
      k.sign(x, 6.351, 0.111, pitch - 0.533, 1.43, 'Sainsbury’s', 'transparent', '#ff9e20', 0, fascia)
      continue
    }
    k.box(x, 5.997, 0.019, pitch - 1.145, 4.41, 0.091, frame)
    for (let j = -1; j <= 1; j++) {
      const step = (pitch - 1.355) / 3
      k.box(x + j * step, 6.711, 0.075, step - 0.048, 2.819, 0.077, 'glass:#8ea4a8')
      k.box(x + j * step, 4.539, 0.078, step - 0.052, 1.396, 0.081, 'glass:#71878a')
    }
    k.box(x, 3.817, 0.143, pitch - 1.072, 0.143, 0.31, bronze)
  }
  forecourt(k, -w / 2 + 4.2, w / 2, 6.23)
}

const model: BuildingDetail = {
  id: 'w501347165',
  name: 'Sainsbury’s Eddington',
  aliases: ['27 Eddington Avenue', 'Eddington Sainsbury’s'],
  view: [-2049, -1596, -2048, -1575.6, 5.2],
  wall: brick,
  roof: 'metal:#83817b',
  eaves: 9.82,
  roofRise: 0,
  shell(b) {
    return {
      ...b,
      points: b.points.map(([x, z]) =>
        near([x, z], -2028.3, -1576.6) || near([x, z], -2067.1, -1574.7) ? [x + 0.094, z + 1.92] : [x, z]
      ),
    }
  },
  facade(k, { a, w, h }) {
    k.box(0, h, -0.055, w + 0.063, 0.099, 0.243, bronze)
    if (near(a, -2028.206, -1574.68)) market(k, w, h)
    else if (near(a, -2023.6, -1479.4)) avenue(k, w)
    else if (near(a, -2078, -1506.4)) {
      for (const x of [-10.25, 0, 10.25]) {
        k.box(x, 2.317, 0.044, 6.075, 4.661, 0.129, bronze)
        k.box(x, 2.201, 0.117, 5.756, 4.47, 0.092, 'metal:#838179')
        for (let i = 1; i < 15; i++) k.box(x, i * 0.291, 0.176, 5.781, 0.047, 0.031, bronze)
      }
    }
    return true
  },
}
export default model
