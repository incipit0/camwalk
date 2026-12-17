import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// Free School Lane, between the Old Cavendish and the Phoenix Building.
// AccessAble's main entrance photograph shows the paired oak leaves,
// flanking glazed lights, little letter plate and railing to their right.
// https://www.accessable.co.uk/university-of-cambridge/new-museums-site/access-guides/department-of-social-anthropology
const buff = 'stone:#f5e6cb'
const pale = 'stone:#fff7e7'
const frame = '#69483d'
const bronze = 'metal:#967b58'
const glass = 'glass:#67686b'
const sides = [-1, 1]

function windowBay(k: Kit, x: number, base: number, h: number, width: number, n: number) {
  const mid = base + h / 2
  k.box(x, mid, 0.067, width + 0.37, h + 0.36, 0.177, buff)
  k.box(x, mid, 0.155, width, h, 0.064, frame)
  k.box(x, base - 0.074, 0.151, width + 0.38, 0.106, 0.23, pale)
  for (let j = 0; j < n; j++) {
    const u = x + ((j + 0.5) / n - 0.5) * width
    k.box(u, mid, 0.193, width / n - 0.15, h - 0.092, 0.023, glass)
    k.box(u, mid, 0.214, 0.029, h, 0.024, frame)
    if (j) k.box(u - width / (2 * n), mid, 0.198, 0.114, h + 0.058, 0.134, buff)
  }
  for (const s of sides) k.box(x, mid + (s * h) / 6, 0.214, width, 0.036, 0.031, frame)
}

function entrance(k: Kit) {
  k.box(0, 1.578, 0.117, 3.62, 3.133, 0.098, buff)
  k.box(0, 1.428, 0.174, 1.398, 2.786, 0.041, '#3d3028')
  k.box(0, 0.043, 0.2, 1.548, 0.078, 0.326, buff)
  for (const s of sides) {
    const x = s * 0.327
    k.box(x, 1.126, 0.201, 0.643, 2.087, 0.072, '#a77a51')
    for (const y of [0.576, 1.196, 1.808]) {
      k.box(x, y, 0.245, 0.446, 0.513, 0.024, '#684630')
      k.box(x, y, 0.258, 0.399, 0.462, 0.029, '#926742')
    }
    k.box(s * 0.065, 1.113, 0.283, 0.072, 0.096, 0.039, bronze)
    k.ball(s * 0.065, 1.126, 0.312, 0.026, 0.026, 0.028, 'metal:#403830')
    k.box(s * 0.79, 1.412, 0.206, 0.173, 2.815, 0.22, pale)
    k.box(s * 1.69, 1.839, 0.203, 0.191, 2.045, 0.217, pale)
    k.box(s * 1.245, 1.821, 0.182, 0.56, 1.944, 0.064, frame)
    for (let i = 0; i < 3; i++)
      if (s > 0 || i > 0) k.box(s * 1.245, 1.197 + i * 0.621, 0.226, 0.485, 0.569, 0.02, glass)
    k.box(s * 1.244, 0.773, 0.229, 0.754, 0.104, 0.228, pale)
  }
  k.box(0, 3.011, 0.195, 3.65, 0.263, 0.239, buff)
  for (let i = 0; i < 4; i++) k.box((i - 1.5) * 0.318, 2.552, 0.224, 0.286, 0.341, 0.053, glass)
  k.box(-0.349, 1.514, 0.281, 0.311, 0.099, 0.024, bronze)
  k.box(-1.245, 1.434, 0.236, 0.331, 0.113, 0.039, 'metal:#51473d')
  k.box(-2.204, 1.673, 0.176, 0.49, 0.355, 0.055, '#cfdbe3')
  for (const s of sides)
    k.box(-2.204 + s * 0.029, 1.751, 0.211, 0.057, 0.104, 0.014, s < 0 ? '#8f3c27' : '#ebe5dc')
  k.sign(-2.204, 1.596, 0.209, 0.458, 0.082, 'SOCIAL ANTHROPOLOGY', '#cfdbe3', '#232c36', 0, { border: false })
  k.box(0, 3.647, 0.069, 0.243, 0.231, 0.084, 'perforated:#57443f')
}

export default {
  id: 'w500707195',
  name: 'Social Anthropology',
  aliases: ['Department of Social Anthropology'],
  view: [98.17, 95.25, 102.68, 93.1, 2.54],
  facade(k, { a, b, w, h }) {
    // The main door is OSM n921621548 at the change of street angle.
    const side = a[0] === 102.68 && a[1] === 93.1 ? 1 : b[0] === 102.68 && b[1] === 93.1 ? -1 : 0
    if (!side) return false
    const along = (d: number) => side * (d - w / 2)
    k.box(0, h / 2, 0.006, w, h, 0.062, 'brick:#ceb9a7')
    k.box(along((w + 1.66) / 2), 0.273, 0.062, w - 1.66, 0.555, 0.117, 'brick:#968278')
    k.box(along((w + 1.66) / 2), 0.571, 0.084, w - 1.66, 0.085, 0.159, buff)
    k.box(0, h - 0.198, 0.066, w, 0.204, 0.19, frame)
    k.cyl(along(2.526), h / 2, 0.159, 0.041, 0.041, h, frame, 8)
    for (let i = 0; i < 4; i++) {
      const x = along(4.493 + i * 3.576)
      windowBay(k, x, 0.932, 1.859, 2.509, 4)
      windowBay(k, x, 4.481, 2.649, 2.509, 4)
    }
    if (side === 1) {
      windowBay(k, along(2.071), 1.562, 1.026, 0.498, 1)
      for (let i = 0; i < 9; i++) k.cyl(along(1.821 + i * 0.145), 0.641, 0.254, 0.02, 0.02, 1.246, bronze, 6)
      for (const y of [0.142, 1.16, 1.237]) k.box(along(2.4), y, 0.261, 1.22, 0.035, 0.051, bronze)
    }
    return true
  },
  extra(k) {
    k.at(102.68, 0, 93.1, -1.126, () => {
      entrance(k)
      k.at(0, 0, 0.058, 0, () => windowBay(k, 0, 4.481, 2.649, 3.041, 4))
    })
  },
} satisfies BuildingDetail
