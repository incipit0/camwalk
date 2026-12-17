import type { BuildingDetail } from './types'
import { ivory, pale, recess, near, forecourt } from './regionalDetails'

// Founder's Building, Trumpington Street. The mapped steps at [152,410.5]
// lead to this edge, not to the museum's southern gallery. Photo reference
// client/public/panoramas/fitzwilliam.jpg and tools/reconstruction/frames.json.
// https://britishlistedbuildings.co.uk/101126276-fitzwilliam-museum-and-boundary-wall-plinths-and-gates-to-the-north-east-cambridge-market-ward
const model: BuildingDetail = {
  id: 'w5649709',
  name: 'Fitzwilliam Museum',
  view: [164.08, 400.99, 152, 410.5, 5.28],
  eaves: 12.54,
  roofRise: 0,
  wall: ivory,
  facade(k, { a, w }) {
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
  },
}

export default model
