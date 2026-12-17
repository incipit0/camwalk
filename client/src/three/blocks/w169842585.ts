import type { BuildingDetail } from './types'
import type { Kit } from '../kit'
import { drain, iron } from './garretWindows'

// The college's photograph and views from both approaches on St Edward's Passage.
// https://www.corpus.cam.ac.uk/alumni/support-corpus/corpus-playroom
// https://www.geograph.org.uk/photo/5907199
// https://www.geograph.org.uk/photo/6068270
const render = '#e3dfd6'
const trim = '#f1eee6'

function pointedArch(k: Kit, x: number, halfWidth: number, radius: number, z: number) {
  const spring = 2.416
  const fill = x === 0 ? '#282a2d' : '#ccc9c4'
  const face = x === 0 ? 0.127 : 0.104
  const crown = (t: number) => spring + halfWidth * 0.982 * (1 - (t * t + t) / 2)
  k.ball(x, crown(0), z, radius, radius, radius, trim)
  for (const side of [-1, 1]) {
    const dx = side * halfWidth
    k.rod(x + dx, x === 0 ? 0.046 : 0.687, z, x + dx, spring, z, radius, trim)
    k.box(x + dx, spring, z, radius * 2.61, 0.072, radius * 2.49, trim)
    k.box(x + dx, spring - 0.043, z, radius * 2.13, 0.024, radius * 2.2, '#bfb9af')
    for (let i = 0; i < 8; i++) {
      const a = i / 8,
        b = (i + 1) / 8
      k.rod(x + dx * a, crown(a), z, x + dx * b, crown(b), z, radius, trim)
      k.tri([x, spring - 0.01, face], [x + dx * a, crown(a), face], [x + dx * b, crown(b), face], fill)
    }
  }
}

function playroomSign(k: Kit) {
  const board = '#372929'
  k.at(1.294, 2.638, 0.686, Math.PI / 2, () => {
    k.box(0, 0, 0, 0.961, 0.565, 0.057, board)
    k.rod(-0.543, 0.42, 0, 0.602, 0.42, 0, 0.018, iron)
    k.rod(0.542, 0.675, 0, -0.19, 0.42, 0, 0.011, iron)
    k.ball(-0.546, 0.42, 0, 0.034, 0.034, 0.034, iron)
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 10,
        b = ((i + 1) * Math.PI) / 10
      k.rod(
        -0.349 - Math.sin(a) * 0.09,
        0.51 - Math.cos(a) * 0.09,
        0,
        -0.349 - Math.sin(b) * 0.09,
        0.51 - Math.cos(b) * 0.09,
        0,
        0.009,
        iron
      )
    }
    for (const s of [-1, 1]) {
      k.rod(0.318 * s, 0.273, 0, 0.318 * s, 0.416, 0, 0.015, iron)
      const lettering = { border: false, weight: 500, pixelsPerMetre: 725 }
      const yaw = s === 1 ? 0 : Math.PI
      const line = (y: number, h: number, text: string) =>
        k.sign(0, y, 0.032 * s, 0.927, h, text, board, '#f6ca6b', yaw, lettering)
      line(0.162, 0.161, 'CORPUS CHRISTI')
      line(0.038, 0.116, 'COLLEGE')
      line(-0.137, 0.222, 'PLAYROOM')
    }
  })
}

export default {
  id: 'w169842585',
  name: 'Corpus Playroom',
  aliases: ['Corpus Christi College Playroom', '10 St Edward’s Passage', 'Playroom'],
  view: [37.8, -63.5, 33.65, -61.5, 2.317],
  wall: 'brick:#967361',
  facade(k, { w, h, z }) {
    if (Math.abs(z + 61.5) > 0.1) return false
    k.box(0, 1.723, 0.032, w, 3.468, 0.078, render)
    k.box(0, 3.556, 0.076, w, 0.257, 0.167, '#b7afa1')
    for (const y of [3.399, 3.695, h - 0.085]) k.box(0, y, 0.13, w, 0.08, 0.224, trim)
    for (let i = 0; i < 48; i++)
      k.box(w * ((i + 0.5) / 48 - 0.5), 3.544, 0.16, 0.186, 0.186, 0.042, render, 0, 0, Math.PI / 4)
    k.box(0, 1.209, 0.089, 1.413, 2.416, 0.07, '#20232a')
    for (let j = -5; j <= 5; j++) k.box(j * 0.124, 1.224, 0.126, 0.119, 2.391, 0.022, '#33373a')
    pointedArch(k, 0, 0.7, 0.054, 0.164)
    pointedArch(k, 0, 0.803, 0.071, 0.184)
    k.box(0, 0.044, 0.204, 1.507, 0.091, 0.403, 'stone:#8d857b')
    k.box(0, 0.831, 0.151, 0.349, 0.096, 0.038, 'metal:#997a54')
    k.sign(0, 1.682, 0.15, 0.148, 0.163, '10', '#33373a', '#e5e1d5', 0, { border: false })
    playroomSign(k)
    for (const side of [-1, 1]) {
      const x = 1.282 * side
      k.box(x, 1.479, 0.137, 0.589, 0.939, 0.178, 'metal:#ebe8e1')
      k.box(x, 1.479, 0.223, 0.502, 0.842, 0.027, side === 1 ? '#673e39' : '#31444b')
      for (const s of [-1, 1]) {
        k.box(x, 1.479 + s * 0.439, 0.237, 0.611, 0.047, 0.042, trim)
        k.box(x + s * 0.27, 1.479, 0.237, 0.044, 0.871, 0.042, trim)
        k.cyl(
          x + 0.079 * s,
          1.479,
          0.244 + 0.003 * s,
          0.119,
          0.119,
          0.012,
          s === side ? '#cc9151' : '#a55946',
          24,
          Math.PI / 2
        )
      }
      for (let i = 0; i < 6; i++)
        k.box(x, 1.156 + 0.029 * i, 0.241, 0.423 - (i % 3) * 0.047, 0.013, 0.012, '#ecddbb')
      k.sign(x, 1.731, 0.24, 0.414, 0.135, 'PLAYROOM', '#322a29', '#f1d8a9', 0, { border: false })
      for (const u of [2.254, 3.486, 4.718, 5.95]) {
        k.box(u * side, 1.56, 0.083, 0.974, 1.714, 0.04, '#ccc9c4')
        k.box(u * side, 0.699, 0.144, 1.063, 0.08, 0.192, trim)
        pointedArch(k, u * side, 0.492, 0.05, 0.152)
      }
    }
    for (let i = -2; i <= 2; i++) {
      const x = i * 2.739
      for (const y of [4.974, 7.645]) {
        k.box(x, y, 0.075, 1.327, 2.093, 0.088, trim)
        k.box(x, y, 0.129, 1.162, 1.909, 0.04, 'glass:#656c75')
        k.box(x, y, 0.167, 1.212, 0.073, 0.06, trim)
        k.box(x, y, 0.172, 0.033, 1.926, 0.05, trim)
        k.box(x, y - 1.007, 0.161, 1.493, 0.087, 0.167, trim)
      }
    }
    drain(k, -w / 2 + 0.127, h)
    return true
  },
} satisfies BuildingDetail
