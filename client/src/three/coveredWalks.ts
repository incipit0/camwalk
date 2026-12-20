import { city, type Vec2 } from '../geo'
import type { Kit } from './kit'
import { buildingLevel, wallFooting } from './foundations'

// A building outline is the upper storey here. The passages below run
// along the end bay, with distinct walls on the ground floor. Both the
// planner and Rapier use this same lower polygon and clear height.
// https://theedkins.co.uk/jo/walks/lanes.htm#market
// https://theedkins.co.uk/jo/walks/lanes.htm#hobson
const waterstones = 'w135595983',
  terrace = 'w274090660',
  bull = 'w157588871',
  mcgrath = 'w157588872',
  amorino = 'w1288730354'
const footprint = (id: string) => city.buildings.find((f) => f.id === id)!.points
const shop = footprint(amorino),
  bank = footprint(terrace),
  hotel = footprint(bull),
  college = footprint(mcgrath),
  book = footprint(waterstones)
type Walk = { lower: Vec2[]; clearance: number; mouth: Vec2; exit: Vec2; width: number }
export const walks: Record<string, Walk> = {
  // The public link between Queen's Lane and Trumpington Street
  // passes below two different upper storeys (ways 148215553, 225253273).
  // https://democracy.cambridge.gov.uk/documents/s17757/C%20CCC%20Cycle%20Parking%20Project%20Prelim%20Design%20FINAL.pdf#page=8
  // https://www.cambridge2000.com/cambridge2000/html/2011/P31949116e.html
  [mcgrath]: {
    lower: [...college.slice(0, 9), ...college.slice(14)],
    mouth: [-63.015, 57.9],
    exit: [-35.17, 54.91],
    width: 2.59,
    clearance: 2.76,
  },
  [bull]: {
    lower: [...hotel.slice(0, 9), [-6.515, 53.819], ...hotel.slice(13)],
    mouth: hotel[9],
    exit: hotel[12],
    width: 3.44,
    clearance: 3.23,
  },
  // OSM w1039074776 is the carriage opening through the north bay on
  // St Andrew's Street. The two portals are nodes on the same footprint.
  [terrace]: {
    lower: [...bank.slice(0, 4), [319.99, -97.54], bank[8]],
    mouth: bank[7],
    exit: bank[4],
    width: 2.46,
    clearance: 3.35,
  },
  [amorino]: {
    lower: [...shop.slice(0, 5), [170.25, -230.74], [168.35, -234.73]],
    mouth: [169.2, -230.28],
    exit: [167.335, -234.35],
    width: 2.29,
    clearance: 3.38,
  },
  [waterstones]: {
    lower: [[216.04, -256.586], ...book.slice(1, -1)],
    mouth: [216.61, -254.99],
    exit: [222.04, -256.72],
    width: 3.18,
    clearance: 2.79,
  },
}
export function underStorey(id: string, x: number, z: number, margin = 0) {
  const w = walks[id]
  if (!w) return false
  const [a, b] = w.mouth,
    dx = w.exit[0] - a,
    dz = w.exit[1] - b
  const d = Math.hypot(dx, dz),
    u = ((x - a) * dx + (z - b) * dz) / d
  return u >= -margin && u <= d + margin && Math.abs((x - a) * dz - (z - b) * dx) / d < w.width / 2 + margin
}
export function coveredWalk(k: Kit, id: string, finish: string) {
  const w = walks[id]
  if (!w) return
  const { lower, clearance: h, width } = w
  const level = buildingLevel(id)
  for (const [i, [x, z]] of lower.entries()) {
    const [u, v] = lower[(i + 1) % lower.length]
    const base = k.scope === 'building' ? -0.095 : wallFooting([x, z], [u, v], level, -0.095)
    const top = h + 0.025
    k.box(
      (x + u) / 2,
      (base + top) * 0.5,
      (v + z) / 2,
      Math.hypot(x - u, z - v) + 0.018,
      top - base,
      0.093,
      finish,
      0,
      Math.atan2(z - v, u - x)
    )
  }
  const [x, z] = w.mouth,
    dx = w.exit[0] - x,
    dz = w.exit[1] - z,
    d = Math.hypot(dx, dz)
  k.at(x, 0, z, Math.atan2(-dz, dx), () => {
    k.box(d / 2, h + 0.043, 0, d + 0.13, 0.128, width + 0.182, '#bfbab1')
    // The service lane continues below No. 4. Cover the generic footpath
    // end cap and leave the continuous St Andrew's flags in front.
    if (id === terrace) {
      k.box(d / 2, 0.006, 0, d, 0.02, width - 0.09, 'asphalt:#c8c3b7')
      k.box(0.096, 0.017, 0, 0.087, 0.009, width - 0.22, 'grate:#635f57')
    }
    const bays = id === mcgrath ? 9 : 4
    for (let j = 0; j < bays; j++) {
      const x = (d * (j + 0.5)) / bays
      k.box(x, h - 0.031, 0, 0.088, 0.018, width, '#928e87')
      k.cyl(x, h - 0.049, 0, 0.087, 0.087, 0.02, '!#ffebcb', 10)
    }
    for (const s of [-1, 1]) {
      const y = s * (width / 2 - 0.06)
      const kings = id === mcgrath || id === bull
      const material = kings
        ? id === bull
          ? 'portland:#ccbda6'
          : 'plaster:#9d9484'
        : id === terrace
          ? 'stone:#e0dcd3'
          : s === 1
            ? '#777366'
            : '#cec6ae'
      k.box(d / 2, h / 2, y, d, h, 0.115, material)
      k.box(d / 2, 0.132, y - s * 0.06, d, 0.271, 0.061, '#3e3b35')
      if (kings) {
        k.box(d / 2, h - 0.143, y - s * 0.073, d, 0.163, 0.108, 'stone:#b1a288')
        for (let i = 0; i <= bays; i++)
          k.box(0.132 + ((d - 0.264) * i) / bays, h * 0.51, y - s * 0.063, 0.203, h * 0.98, 0.08, material)
      } else if (id === terrace) {
        if (s > 0) {
          // Yellow service notice on the north return, Geograph 7662590.
          k.box(0.61, 1.94, y - 0.073, 0.693, 0.64, 0.035, '#a68b38')
          for (let i = 0; i < 6; i++)
            k.box(0.61, 2.144 - 0.074 * i, y - 0.094, i === 0 ? 0.35 : 0.536, 0.021, 0.009, '#604c29')
        }
      } else if (id === waterstones) {
        for (const t of [0.16, 0.24, 0.32])
          k.rod(0, h - t, y - s * 0.08, d, h - t, y - s * 0.08, 0.021, 'metal:#41413d')
      } else {
        const bays = 4
        for (let j = 0; j < bays; j++) {
          const p = (d * (j + 0.5)) / bays
          k.box(p, 1.405, y - s * 0.069, d / bays - 0.08, 2.18, 0.04, 'shopWindow:#706e65')
          k.box(p - (d / bays) * 0.5, 1.419, y - s * 0.1, 0.044, 2.26, 0.09, '#302c26')
        }
      }
    }
  })
}
