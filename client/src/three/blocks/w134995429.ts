import type { Kit } from '../kit'
import { millRoadShop, shopFrame } from '../regional/millRoad'
import type { BuildingDetail } from './types'

// 100A–102A share a shop but retain both projecting bays upstairs. The
// shopkeeper's photo shows the cash machine to the left of the exit, with
// the store plan between that door and the entrance to the right.
// https://www.alamin.co.uk/news-and-media
// https://www.alamin.co.uk/wp-content/uploads/2020/05/abdul-kayum-arain-1-alamin.png
// https://indiecambridge.com/wp-content/uploads/2022/04/The-Indie-93-4-Low-res.pdf#page=18
// https://docs.planning.org.uk/20250307/179/SSNS3RDXI4B00/xyr94ivz1w0l0541.pdf#page=4
const jade = '#15514a',
  awning = '#277f78',
  gold = '#d8b960'
function grocer(k: Kit, w: number) {
  shopFrame(k, w, jade)
  const step = w / 2
  k.box(0, 0.365, 0.108, w - 0.432, 0.832, 0.052, 'stone:#dfd9cb')
  k.box(0, 0.146, 0.143, w - 0.429, 0.374, 0.044, 'stone:#6c7772')
  for (const s of [-1, 1]) {
    const x = (s * step) / 2
    k.sign(x, 3.147, 0.279, 3.272, 0.483, 'AL-AMIN', 'transparent', '#f5f0dc', 0, {
      font: 'Arial',
      weight: 650,
      tracking: 0.074,
      height: 0.84,
    })
    k.box(x, 2.775, 0.485, step - 0.153, 0.08, 0.801, awning, 0.234)
    k.box(x, 2.58, 0.865, step - 0.15, 0.248, 0.065, awning)
    k.box(x, 2.46, 0.868, step - 0.159, 0.03, 0.071, '#e2dece')
    k.box(s * 3.642, 1.536, 0.123, 3.646, 1.48, 0.082, 'shopWindow:#cfbf99')
    k.box(s * 3.642, 2.341, 0.171, 3.646, 0.198, 0.097, gold)
    for (let i = 1; i <= 9; i++) k.box(s * (1.826 + i * 0.366), 2.342, 0.227, 0.055, 0.179, 0.021, '#99752d')
    k.box(s * 3.642, 0.785, 0.178, 3.653, 0.08, 0.161, jade)
    k.box(s * 3.642, 1.534, 0.184, 0.082, 1.474, 0.108, jade)
    const door = s * 1.157
    k.box(door, 1.197, 0.152, 1.163, 2.493, 0.127, jade)
    k.box(door, 1.243, 0.224, 0.993, 2.186, 0.042, 'shopWindow:#d6d5b6')
    for (const y of [0.119, 1.075, 1.361]) k.box(door, y, 0.255, 0.992, 0.136, 0.034, '#c5c8bf')
  }
  // Recessed machine surround, screen, keypad and dark cash slot.
  k.box(-3.697, 1.537, 0.25, 1.092, 1.477, 0.163, '#272a34')
  k.box(-3.697, 1.39, 0.342, 0.808, 1.006, 0.077, 'metal:#b2b3a7')
  k.box(-3.788, 1.61, 0.389, 0.449, 0.407, 0.028, 'glass:#5f7081')
  k.box(-3.697, 1.24, 0.434, 0.459, 0.046, 0.163, '#444851', 0.28)
  k.box(-3.697, 1.062, 0.395, 0.386, 0.047, 0.032, '#202427')
  k.box(0, 1.517, 0.157, 1.017, 1.56, 0.058, '#e2dfcf')
  for (const [i, tint] of ['#b39843', '#45709a', '#828c47', '#b25347'].entries())
    k.box(i * 0.168 - 0.248, 1.493, 0.192, 0.061, 0.945 - i * 0.089, 0.026, tint)
}

const model: BuildingDetail = {
  id: 'w134995429',
  name: 'Al-Amin',
  aliases: ['Al Amin', '100A–102A Mill Road', '100A Mill Road', '102A Mill Road'],
  view: [1463.4, 508.4, 1457.75, 517.55, 3.9],
  ...millRoadShop([1462.6, 520.6], grocer, 2),
}
export default model
