import { bridgeApproaches } from '../../geo/bridgeApproaches'
import { streetThreshold } from '../coreFrontage'
import type { Kit } from '../kit'
import { shopReveal } from '../trinityReveal'
import { panel } from '../wallPanel'
import type { BuildingDetail, Elevation } from './types'

// North side from the surgery towards Bridge Street. The mapped footprint
// turns at No. 73. Its two street faces have six independent public stops.
// https://www.greatercambridgeplanning.org/media/s41a5lct/all-saints-passage.pdf
// https://historicengland.org.uk/listing/the-list/list-entry/1126231
const cheese = bridgeApproaches.find((shop) => shop.node === 'n1248007975')!
const brick = 'stock:#c7b9a3',
  iron = 'metal:#373538',
  brass = 'metal:#cca85c',
  cream = '#eae3d5',
  mustard = '#efca74',
  ink = '#282631'

type Shop = {
  unit: number
  left: number
  right: number
  paint: string
  doorRight?: boolean
}

const passage: Shop[] = [
  { unit: 4, left: 2.98, right: 8.33, paint: '#1f3161' },
  { unit: 5, left: 8.42, right: 13.41, paint: ink, doorRight: true },
  { unit: 6, left: 13.63, right: 18.74, paint: '#ded1b6', doorRight: true },
  { unit: 7, left: 18.96, right: 23.26, paint: '#c5783c' },
]
const bridge: Shop[] = [
  { unit: 73, left: 0.17, right: 5.47, paint: '#343c40', doorRight: true },
  { unit: 72, left: 5.55, right: 9.52, paint: cream },
]

// Projecting boards are visible even when the shop windows are edge-on.
// Both faces carry the same simple motif. No lettering from former tenants.
function board(k: Kit, x: number, unit: number) {
  const paper = unit === 4 ? '#f3dfa9' : unit === 7 ? '#d58440' : cream
  const mark = unit === 4 ? '#243059' : unit === 5 ? '#924353' : unit === 6 ? '#715266' : cream
  const y = 3.561
  k.box(x, y + 0.536, 0.528, 0.037, 0.044, 1.094, iron)
  k.box(x, y, 0.647, 0.052, 0.657, 0.741, paper)
  for (const z of [0.37, 0.927]) k.box(x, y + 0.419, z, 0.026, 0.224, 0.026, iron)
  for (const s of [-1, 1]) {
    k.at(x + 0.028 * s, y, 0.647, (s * Math.PI) / 2, () => {
      if (unit === 4) {
        k.tri([-0.22, -0.12, 0], [0.19, -0.12, 0], [0.19, 0.16, 0], mark)
        panel(k, 0.094, -0.029, 0.004, 0.061, 0.061, paper)
      } else if (unit === 7) {
        k.tri([0, -0.224, 0], [0.128, 0.035, 0], [-0.128, 0.035, 0], mark)
        for (let i = 0; i < 8; i++) {
          const top = (j: number): [number, number, number] => [
            0.151 * Math.cos((j * Math.PI) / 8),
            0.035 + 0.151 * Math.sin((j * Math.PI) / 8),
            0,
          ]
          k.tri([0, 0.035, 0], top(i), top(i + 1), mark)
        }
      } else {
        for (const scale of [1, 0.56]) {
          const w = scale * (unit === 5 ? 0.176 : 0.127),
            h = scale * 0.217,
            z = scale === 1 ? 0 : 0.004,
            tint = scale === 1 ? mark : paper
          k.tri([-w, 0, z], [0, -h, z], [w, 0, z], tint)
          k.tri([-w, 0, z], [w, 0, z], [0, h, z], tint)
        }
      }
    })
  }
}

// Keep small displays in front of the parallax room but behind its outer pane.
function display(k: Kit, unit: number, span: number) {
  if (unit === 4) {
    for (const x of [-0.31, -0.136, 0.16, 0.326]) {
      k.box(x * span, 0.611, 0.136, 0.414, 0.174, 0.146, '#906244')
      for (let i = -1; i <= 1; i++)
        k.box(x * span + i * 0.116, 0.732, 0.127, 0.098, 0.109, 0.109, i ? mustard : cream)
    }
  } else if (unit === 5) {
    for (const [i, n] of [2, 1, 3, 2, 1].entries()) {
      for (let j = 0; j < n; j++) {
        const x = (i - 2) * 0.152 * span,
          y = 0.616 + 0.184 * j
        k.box(x, y, 0.139, 0.278, 0.184, 0.132, '#e7b5af')
        panel(k, x, y + 0.037, 0.209, 0.279, 0.017, brass)
      }
    }
    for (const x of [-0.366, -0.185, 0.185, 0.366]) panel(k, x * span, 1.511, 0.248, 0.012, 1.808, '#d8bf8e')
    for (const y of [0.607, 1.267, 2.403]) panel(k, 0, y, 0.249, span, 0.014, '#d8bf8e')
  } else if (unit === 6 || unit === 73) {
    const tiers = unit === 6 ? 3 : 2
    for (let row = 0; row < tiers; row++) {
      const y = 0.536 + row * 0.385
      k.box(0, y, 0.126, span, 0.027, 0.188, cream)
      for (let j = 0; j < 6; j++) {
        const x = ((j - 2.5) * span) / 6
        k.box(x, y + 0.093, 0.141, 0.274, 0.159, 0.072, unit === 6 ? '#c5b491' : ink, -0.25)
        panel(k, x, y + 0.112, 0.196, 0.063, 0.036, (row + j) % 2 ? brass : cream)
      }
    }
  } else if (unit === 7) {
    k.box(0, 0.782, 0.131, span, 0.516, 0.171, 'stock:#d0b590')
    k.box(0, 1.068, 0.139, span, 0.061, 0.186, 'portland:#f0e7db')
    for (const side of [-1, 1]) k.box(side * 0.36 * span, 1.332, 0.143, 0.174, 0.468, 0.113, '#c89266')
  }
}

function shop(k: Kit, face: Elevation, { unit, left, right, paint, doorRight }: Shop) {
  // The measured ground drops under No. 4 and climbs before No. 5.
  // Follow every threshold independently, including around the corner.
  const axis = doorRight ? right - 0.763 : left + 0.763
  const step = streetThreshold(k, cheese.id, face, axis - face.w / 2, 0.263)
  const base = k.scope === 'district' ? Math.min(step - 0.133, -0.299) : 0
  const mid = (left + right) / 2,
    width = right - left
  const start = left + (doorRight ? 0.155 : 1.504),
    end = right - (doorRight ? 1.504 : 0.155)
  const centre = (start + end) / 2,
    span = end - start
  const head = 2.641,
    sill = 0.524
  for (const x of [left + 0.086, doorRight ? end + 0.086 : start - 0.086, right - 0.086]) {
    k.box(x, (head + base) / 2, 0.141, 0.171, head - base, 0.302, paint)
    k.box(x, head - 0.091, 0.163, 0.199, 0.176, 0.326, paint)
  }
  k.box(centre, (base + sill) / 2, 0.116, span, sill - base, 0.247, unit === 4 ? brick : paint)
  k.box(centre, sill - 0.028, 0.145, span, 0.056, 0.296, paint)
  k.box(centre, (head + sill) / 2, 0.019, span, head - sill, 0.045, 'shopWindow:#b99e84')
  k.at(centre, 0, 0, 0, () => display(k, unit, span))
  k.box(centre, (head + sill) / 2, 0.242, span, head - sill, 0.008, 'plateGlass:#adc3c5')
  const lights = unit === 5 || unit === 6 ? 3 : 2
  for (let i = 1; i < lights; i++)
    k.box(start + (span * i) / lights, (head + sill) / 2, 0.26, 0.046, head - sill, 0.054, paint)
  if (unit === 6 || unit === 7) k.box(centre, 2.107, 0.257, span, 0.061, 0.063, paint)

  k.at(axis, step, 0, 0, () => {
    shopReveal(k, 0, [0.506, 0.054], [0.596, 0.282], head - step, paint, 0.21)
    if (k.scope === 'district') k.box(0, -0.064, 0.137, 1.19, 0.146, 0.277, 'portland:#a1998d')
    const height = head - step - 0.11
    k.box(0, 0.11 + height / 2, 0.029, 1.034, height, 0.053, paint)
    if (unit === 5 || unit === 6) {
      for (const y of [0.626, 1.428]) {
        for (const x of [-0.201, 0.201]) k.box(x, y, 0.06, 0.325, 0.562, 0.027, paint)
      }
      k.box(0, 0.986, 0.091, 0.253, 0.071, 0.044, brass)
      k.box(0.29, 1.127, 0.09, 0.066, 0.066, 0.061, brass)
      k.box(0, (1.849 + height) / 2, 0.061, 0.759, height - 1.966, 0.022, 'glass:#554e49')
    } else {
      k.box(0, 1.405, 0.057, 0.801, 1.716, 0.026, 'glass:#4e4948')
      k.box(-0.353, 1.119, 0.098, 0.036, 0.281, 0.066, brass)
    }
  })
  k.box(mid, head + 0.207, 0.137, width, 0.422, 0.288, unit === 4 ? mustard : paint)
  k.box(mid, head + 0.024, 0.146, width, 0.053, 0.32, paint)
  k.box(mid, head + 0.447, 0.164, width + 0.039, 0.085, 0.37, paint)
  if (unit === 4)
    k.sign(mid, head + 0.216, 0.289, 3.749, 0.264, cheese.name, 'transparent', paint, 0, {
      border: false,
      weight: 500,
    })
  if (unit < 10) board(k, unit === 4 ? left + 0.19 : right - 0.291, unit)
}

function windowBay(k: Kit, x: number, y: number, height: number, guard = false) {
  k.box(x, y, 0.024, 1.212, height, 0.076, 'sash:#f0eae2')
  k.box(x, y - height / 2 - 0.054, 0.071, 1.392, 0.1, 0.176, 'portland:#d6cdb9')
  k.box(x, y + height / 2 + 0.126, 0.019, 1.401, 0.24, 0.073, 'stock:#d8c8ae')
  if (!guard) return
  for (const dy of [0, 0.398]) k.box(x, y - height / 2 + dy, 0.242, 1.316, 0.037, 0.046, iron)
  for (let i = -5; i <= 5; i++) k.box(x + i * 0.126, y - height / 2 + 0.192, 0.245, 0.022, 0.452, 0.022, iron)
  for (const dx of [-0.63, 0.63]) k.box(x + dx, y - height / 2 + 0.398, 0.119, 0.036, 0.037, 0.251, iron)
}

function range(k: Kit, face: Elevation) {
  const { w, h } = face
  windowBay(k, 1.362, 1.932, 1.692)
  k.box(1.362, 0.177, 0.099, 1.986, 0.354, 0.229, brick)
  k.box(1.362, 0.68, 0.04, 1.795, 0.69, 0.087, 'grate:#514940')
  for (let i = -6; i <= 6; i++) k.box(1.362 + 0.143 * i, 0.968, 0.198, 0.029, 1.232, 0.029, iron)
  k.box(1.362, 1.562, 0.191, 1.845, 0.049, 0.05, iron)
  for (const x of [1.362, 4.296, 7.015, 10.02, 12.216, 16.08, 19.992, 22.188]) {
    windowBay(k, x, 4.731, 1.892, x === 10.02 || x === 16.08)
    windowBay(k, x, 7.596, 1.473)
  }
  k.box(11.662, h + 0.161, -0.083, 23.34, 0.351, 0.343, brick)
  k.box(11.662, h + 0.376, 0.022, 23.393, 0.085, 0.433, 'portland:#c8bcac')
  for (const x of [8.375, 13.534, 18.848, 23.369]) {
    const base = streetThreshold(k, cheese.id, face, x - w / 2, 0.222) - (k.scope === 'district' ? 0.027 : 0)
    k.cyl(x, (h + base) / 2, 0.177, 0.039, 0.046, h - base, iron, 8)
    for (const y of [1.54, 3.307, 6.35, h - 0.3]) k.box(x, y, 0.106, 0.091, 0.046, 0.217, iron)
  }
}

function corner(k: Kit, face: Elevation, passageSide: boolean) {
  // No. 73 rises a storey above its neighbours. Three blind bays turn the
  // corner. Leave the entrance and display on Bridge Street.
  const start = passageSide ? 23.388 : 0,
    end = passageSide ? face.w : 5.514
  const span = end - start,
    mid = (start + end) / 2
  k.box(mid, 10.585, -0.179, span, 1.19, 0.376, brick)
  k.box(mid, 11.21, -0.123, span, 0.087, 0.472, 'portland:#c8bcac')
  for (let i = 0; i < (passageSide ? 3 : 2); i++) {
    const x = start + (span * (i + 0.5)) / (passageSide ? 3 : 2)
    for (const y of [4.336, 6.973, 9.504]) {
      if (passageSide) {
        k.box(x, y, 0.026, 1.362, 1.728, 0.059, 'stock:#ac9e87')
        k.box(x, y - 0.89, 0.057, 1.453, 0.097, 0.152, 'stone:#bcaf9d')
      } else windowBay(k, x, y, y === 9.504 ? 1.27 : 1.625)
    }
    if (passageSide) {
      k.box(x, 1.509, 0.026, 1.53, 2.377, 0.063, 'stock:#ac9e87')
      k.box(x, 2.83, 0.042, 1.759, 0.23, 0.098, 'stock:#cebea3')
    }
  }
}

export default {
  id: cheese.id,
  name: cheese.name,
  aliases: cheese.aliases,
  view: [...cheese.pos, ...cheese.view, 1.68],
  wall: brick,
  facade(k, face) {
    const onPassage = face.a[0] === 85.5 && face.b[0] === 111.85
    if (!onPassage && !(face.a[0] === 111.85 && face.b[0] === 106.29)) return false
    k.at(-face.w / 2, 0, 0, 0, () => {
      for (const unit of onPassage ? passage : bridge) shop(k, face, unit)
      corner(k, face, onPassage)
      if (onPassage) range(k, face)
      else {
        // Plastered return of No. 72 next to No. 71, w1288738590.
        const width = face.w - 5.514
        k.box(face.w - width / 2, 6.521, 0.009, width, 6.965, 0.031, '#e7ddce')
        for (const x of [6.55, 8.555]) for (const y of [4.636, 7.584]) windowBay(k, x, y, 1.534)
      }
    })
    return true
  },
} satisfies BuildingDetail
