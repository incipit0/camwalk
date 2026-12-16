import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// https://www.timpson.co.uk/stores/cambridge-petty-cury
// https://www.love-cambridge.com/wp-content/uploads/2025/12/Petty-Cury-scaled.jpg
// https://global-static.popmart.com/globalAdmin/1747708514780____1____.JPEG
const claret = '#95233e'
const white = '#fff8e9'
const trim = '#dedbd0'
const iron = '#3a3235'
const brass = 'metal:#dcaf61'
const brick = 'brick:#cb907c'
const sides = [-1, 1]
const type = { font: 'Georgia,serif', weight: 700, height: 0.91, border: false }

function window(k: Kit, x: number, y: number, h: number) {
  k.box(x, y, 0.089, 1.144, h, 0.07, iron)
  k.box(x, y, 0.139, 1.014, h - 0.091, 0.053, y > 7 ? 'glass:#7a8a92' : 'glass:#514d50')
  for (const dx of [-0.514, 0, 0.514]) k.box(x + dx, y, 0.178, 0.055, h, 0.055, trim)
  for (const dy of [-h / 2 + 0.031, h / 2 - 0.437, h / 2 - 0.031])
    k.box(x, y + dy, 0.182, 1.09, 0.059, 0.052, trim)
  k.box(x, y - h / 2 - 0.077, 0.123, 1.334, 0.157, 0.211, '#a3907a')
  k.box(x, y - h / 2 - 0.016, 0.17, 1.182, 0.061, 0.191, iron)
}

function blade(k: Kit, x: number) {
  k.box(x, 3.389, 0.768, 0.077, 0.514, 0.857, '#77152e')
  for (const y of [3.112, 3.667]) k.box(x, y, 0.718, 0.094, 0.041, 0.987, claret)
  const services = ['KEY CUTTING', 'SHOE REPAIRS', 'ENGRAVING', 'WATCH REPAIRS']
  for (const s of sides)
    services.forEach((label, i) =>
      k.sign(x + s * 0.048, 3.57 - i * 0.12, 0.768, 0.841, 0.12, label, '#77152e', white, (s * Math.PI) / 2, {
        ...type,
        font: 'Arial',
        tracking: 0.064,
      })
    )
}

function display(k: Kit, x: number, w: number, left: boolean) {
  k.box(x, 1.381, 0.058, w, 2.68, 0.107, 'glass:#635b52')
  k.box(x, 0.204, 0.158, w, 0.401, 0.321, claret)
  for (const y of [0.425, 1.164, 2.439]) k.box(x, y, 0.218, w, 0.047, 0.216, white)
  k.box(x, 2.391, 0.213, w - 0.064, 0.043, 0.089, '!#ffefcb')
  const label = left ? 'WATCH REPAIRS' : 'KEY CUTTING'
  k.sign(x, 2.077, 0.221, w - 0.107, 0.313, label, white, claret, 0, { ...type, font: 'Arial' })
  for (let i = 0; i < 5; i++) {
    const u = x + ((i + 0.5) / 5 - 0.5) * w
    k.box(u, 0.757, 0.185, 0.21, 0.441, 0.088, i % 2 ? '#423233' : '#914035')
    k.box(u, 0.637, 0.235, 0.157, 0.115, 0.023, trim)
    if (left) {
      k.box(u, 1.538, 0.138, 0.097, 0.502, 0.041, i % 2 ? iron : '#874935')
      k.cyl(u, 1.538, 0.196, 0.119, 0.119, 0.065, brass, 20, Math.PI / 2)
      k.cyl(u, 1.538, 0.233, 0.102, 0.102, 0.023, white, 20, Math.PI / 2)
      k.rod(u, 1.538, 0.251, u + 0.056, 1.596, 0.251, 0.009, iron)
      k.rod(u, 1.538, 0.251, u - 0.047, 1.562, 0.251, 0.009, iron)
    } else {
      const y = 1.714 - (i % 2) * 0.09
      k.cyl(u, y, 0.19, 0.088, 0.088, 0.053, brass, 16, Math.PI / 2)
      k.cyl(u, y, 0.222, 0.046, 0.046, 0.016, iron, 16, Math.PI / 2)
      k.box(u, y - 0.208, 0.188, 0.049, 0.32, 0.051, brass)
      for (const d of [0.24, 0.329]) k.box(u + 0.033, y - d, 0.19, 0.069, 0.046, 0.05, brass)
    }
  }
}

export default {
  id: 'w1211951044',
  name: '35 Petty Cury · Timpson',
  view: [170.85, -121.56, 172.78, -126.96, 3.08],
  wall: brick,
  roof: 'slate:#8c8b8a',
  facade(k, { w, z }) {
    if (z < -128) return false
    // Narrow three-storey front ahead of the lower rear workshop.
    k.box(0, 6.526, -0.113, w, 5.932, 0.349, brick)
    for (const i of [-1, 0, 1]) {
      window(k, i * w * 0.322, 5.102, 2.076)
      window(k, i * w * 0.322, 7.93, 1.833)
    }
    k.box(0, 9.306, 0.064, w, 0.134, 0.165, '#ddc79e')
    k.box(0, 9.484, 0.023, w, 0.154, 0.382, '#81786f')
    k.box(0, 3.199, 0.169, w, 0.921, 0.374, claret)
    for (const y of [2.739, 3.659]) k.box(0, y, 0.19, w, 0.063, 0.429, '#7c1735')
    k.sign(0, 3.335, 0.371, 3.879, 0.565, 'TIMPSON', claret, white, 0, {
      ...type,
      height: 1.061,
      tracking: 0.066,
    })
    k.sign(0, 2.947, 0.371, 2.83, 0.212, 'The Quality Service People', claret, white, 0, type)
    blade(k, -w / 2 + 0.207)
    k.box(0, 1.369, 0.046, 1.324, 2.74, 0.097, 'glass:#514449')
    k.box(0, 0.055, 0.172, w, 0.11, 0.344, '#c2b5a3')
    for (const s of sides) {
      const span = w / 2 - 0.811
      display(k, s * (0.697 + span / 2), span, s < 0)
      for (const x of [0.646, w / 2 - 0.055]) k.box(s * x, 1.375, 0.199, 0.113, 2.75, 0.313, trim)
      for (const y of [0.157, 2.365]) k.box(s * 0.324, y, 0.161, 0.651, 0.12, 0.094, trim)
    }
    k.rod(0.496, 0.827, 0.216, 0.496, 1.368, 0.216, 0.019, 'metal:#cacac6')
    return true
  },
} satisfies BuildingDetail
