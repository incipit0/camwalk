import type { BuildingDetail } from './types'
import type { Kit } from '../kit'

// Gate of Honour, southern (Senate House Passage) side. The lower wall
// and oak leaves are visible in Geograph, the dial and attic in the
// college survey and Colour My Days.
// https://www.geograph.org.uk/photo/5141985
// https://www.colourmydays.com/travel/trinity-lane-and-senate-house-passage-cambridge/
// https://www.greatercambridgeplanning.org/media/1543/historic-core-appraisal-2016-senate-house-passage.pdf
const ashlar = 'portland:#cfb38d'
const pale = 'portland:#ead6b5'
const dark = 'stone:#968976'
const iron = 'metal:#322b28'

function oak(k: Kit) {
  // Low four-centred arch over the vertically boarded wicket.
  const head = (x: number) => 1.952 + 0.469 * Math.sqrt(Math.max(0, 1 - (x / 0.706) ** 2)) - 0.132 * Math.abs(x)
  for (let j = -8; j <= 8; j++) {
    const x = j * 0.082,
      h = head(x)
    k.box(x, h / 2, 0.048, 0.081, h, 0.09, Math.abs(j) < 4 ? 'wood:#7d573b' : 'wood:#54372b')
    if (j % 2 === 0) for (let m = 0; m < 5; m++) k.ball(x, 0.391 + m * 0.36, 0.098, 0.012, 0.011, 0.009, iron)
  }
  for (const s of [-1, 1]) {
    for (const y of [1.425, 1.697]) k.box(s * 0.496, y, 0.111, 0.339, 0.047, 0.032, iron)
    k.box(s * 0.316, 0.963, 0.108, 0.031, 1.682, 0.041, iron)
    for (let j = 0; j < 10; j++) {
      const a = 0.706 * Math.sin((j * Math.PI) / 20),
        b = 0.706 * Math.sin(((j + 1) * Math.PI) / 20)
      k.rod(s * a, head(a) + 0.046, 0.122, s * b, head(b) + 0.046, 0.122, 0.077, pale, 9)
      k.rod(
        s * a * 0.46,
        head(a) * 0.69 + 0.394,
        0.117,
        s * b * 0.46,
        head(b) * 0.69 + 0.394,
        0.117,
        0.019,
        iron,
        7
      )
    }
    k.box(s * 0.717, 0.935, 0.108, 0.132, 1.877, 0.189, pale)
    k.box(s * 0.719, 1.894, 0.133, 0.211, 0.092, 0.231, pale)
  }
  k.box(0, 0.082, 0.098, 1.424, 0.165, 0.32, dark)
  k.ball(0.069, 1.126, 0.145, 0.049, 0.056, 0.051, iron)
}

function upper(k: Kit) {
  k.box(0, 4.034, -0.746, 2.236, 1.785, 1.727, ashlar)
  for (const s of [-1, 1]) {
    k.tri([s * 2.201, 3.188, 0.039], [s * 1.104, 4.405, 0.039], [s * 1.104, 3.188, 0.039], ashlar)
    k.box(s * 1.626, 3.746, 0.031, 1.595, 0.087, 0.215, dark, 0, 0, -s * 0.824)
    k.cyl(s * 2.207, 3.821, 0.031, 0.023, 0.107, 1.24, ashlar, 4, 0, 0.785)
    k.ball(s * 2.207, 4.484, 0.031, 0.087, 0.106, 0.087, dark)
  }
  for (let j = -1; j <= 1; j++) {
    const x = j * 0.743
    k.box(x, 4.201, 0.124, 0.428, 0.718, 0.084, 'stone:#bca584')
    k.cyl(x, 4.566, 0.132, 0.211, 0.211, 0.081, ashlar, 16, Math.PI / 2)
    for (const u of [-1, 1]) {
      k.box(x + u * 0.227, 4.201, 0.194, 0.047, 0.816, 0.094, pale)
      k.box(x + u * 0.105, 4.746, 0.203, 0.241, 0.056, 0.119, pale, 0, 0, -u * 0.282)
    }
    for (let u = -1; u <= 1; u++) k.cyl(x + 0.151 * u, 3.457, 0.187, 0.038, 0.057, 0.243, pale, 8)
  }
  for (const j of [-1.5, -0.5, 0.5, 1.5]) {
    const x = 0.743 * j
    k.box(x, 3.419, 0.172, 0.155, 0.417, 0.204, pale)
    k.cyl(x, 4.265, 0.189, 0.041, 0.069, 1.297, pale, 10)
    for (const y of [3.63, 4.881]) k.box(x, y, 0.202, 0.181, 0.087, 0.219, pale)
  }
  for (const y of [3.233, 3.586, 4.927, 5.025]) k.box(0, y, -0.686, 2.574, 0.074, 1.97, pale)
  k.tri([-1.268, 5.033, 0.214], [0, 5.521, 0.214], [1.268, 5.033, 0.214], ashlar)
  for (const s of [-1, 1]) {
    k.box(0.648 * s, 5.302, -0.717, 1.412, 0.121, 2.032, pale, 0, 0, -s * 0.365)
    k.box(s * 1.006, 5.588, -0.256, 0.148, 0.611, 0.158, ashlar)
    k.ball(s * 1.006, 5.947, -0.256, 0.108, 0.116, 0.108, dark)
  }
  // Two angled sundials are visible when looking up from the passage.
  k.cyl(0, 5.787, -0.729, 0.823, 0.823, 1.557, pale, 6)
  for (const s of [-1, 1])
    k.at(s * 0.354, 5.945, -0.104, (s * Math.PI) / 6, () => {
      k.box(0, 0, 0, 0.783, 0.834, 0.042, 'plaster:#e4e1d1')
      for (let i = -4; i <= 4; i++) {
        const q = i * 0.199
        k.rod(0, 0.298, 0.026, 0.394 * Math.sin(q), -0.361 * Math.cos(q), 0.026, 0.006, dark, 4)
      }
      k.rod(0, 0.298, 0.034, 0, 0.094, 0.175, 0.013, iron, 6)
    })
  k.cyl(0, 6.713, -0.729, 0.497, 0.887, 0.474, dark, 6)
  k.cyl(0, 7.011, -0.729, 0.043, 0.507, 0.221, dark, 6)
  k.ball(0, 7.151, -0.729, 0.069, 0.094, 0.069, pale)
}

export default {
  id: 'w137017447',
  name: 'Gonville and Caius · Gate of Honour',
  view: [-34.22, -175.85, -34.48, -181.34, 2.98],
  eaves: 3.154,
  wall: ashlar,
  roof: dark,
  shell(b) {
    return { ...b, tags: { ...b.tags, 'roof:shape': 'flat' } }
  },
  facade(k, { w, yaw }) {
    if (w < 4 || Math.cos(yaw) < 0.99) return true
    oak(k)
    for (const s of [-1, 1]) {
      for (const u of [1.126, 2.278]) {
        const x = s * u
        k.box(x, 1.283, 0.089, 0.298, 2.445, 0.186, pale)
        for (const d of [-1, 0, 1]) k.box(x + d * 0.064, 1.283, 0.186, 0.016, 2.021, 0.012, ashlar)
        for (const y of [0.09, 0.195, 2.407]) k.box(x, y, 0.148, 0.386, 0.087, 0.221, pale)
      }
      const x = s * 1.705
      k.box(x, 0.871, 0.048, 0.728, 1.363, 0.092, 'stone:#ad977a')
      k.cyl(x, 1.98, 0.088, 0.322, 0.322, 0.105, pale, 24, Math.PI / 2)
      k.cyl(x, 1.98, 0.131, 0.274, 0.274, 0.047, ashlar, 24, Math.PI / 2)
      k.ball(x, 1.98, 0.171, 0.081, 0.083, 0.034, pale)
    }
    for (const y of [2.522, 2.614, 3.042, 3.169])
      k.box(0, y, 0.076, w + 0.067, 0.085, 0.319, y > 3 ? dark : pale)
    for (let j = -5; j <= 5; j++) k.cyl(j * 0.409, 2.816, 0.089, 0.112, 0.112, 0.094, pale, 10, Math.PI / 2)
    upper(k)
    return true
  },
} satisfies BuildingDetail
