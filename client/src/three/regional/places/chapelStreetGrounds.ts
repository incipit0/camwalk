import type { Vec2 } from '../../../geo'
import { rigid, type Kit } from '../../kit'
import type { Place } from '../placePainters'
import { alongParts, pave, shrub } from '../placeParts'
import plan, { drive, north, south, tables } from './plans/chapelStreetGrounds'

// West side of Chapel Street. The 2009 appraisal places the timber gateway
// south of the vehicle entrance. The garden photographs show the round
// timber tables and shrubs in the lawn between the three blocks.
// https://democracy.cambridge.gov.uk/Data/Environment%20Scrutiny%20Committee/20090623/Agenda/Item%2017%20-%20CHESTERTON%20CONSERVATION%20AREA%20APPRAISAL_2.pdf (§6.1.18)
// https://alto2-live.s3.amazonaws.com/-NcvpeeQkXR7MS1L3zpTaNK_h7M/8jJZjmwrz52WGETBNFhsED5PAyM/Brochure/%5B0%5D/EL8xP0LrP0mNnySYBj4wiQ.pdf#page=4
// https://democracy.cambridge.gov.uk/documents/s64469/23-00064-FUL%20-%20Chapel%20Street%20Final.pdf (§2.1)
// The finishes, dimensions, open gate leaves, planting and exact lines from
// each mapped threshold to the public pavement or drive are estimates.
const stock = 'stock:#b19c7c'
const coping = 'stone:#cdc2ac'
const flags = 'flags:#c6bca9'
const gravel = 'aggregate:#ac9a79'
const oak = 'matte:#6e5540'

function chapel(k: Kit) {
  // 6A, three stone bays on an oblique building line. Leave an uninterrupted
  // path to the double doors. The two flanking areas follow the window bays.
  const forecourt = (points: Vec2[], finish: string) =>
    pave(
      k,
      points.map(([u, v]) => north(u, v)),
      -0.021,
      finish
    )
  forecourt(
    [
      [-21.467, 7.179],
      [-18.599, 6.823],
      [-18.91, 2.756],
      [-21.47, 2.756],
    ],
    gravel
  )
  forecourt(
    [
      [-18.599, 6.823],
      [-16.074, 6.505],
      [-16.235, 2.756],
      [-18.91, 2.756],
    ],
    flags
  )
  forecourt(
    [
      [-16.074, 6.505],
      [-13.2, 6.139],
      [-12.804, 2.756],
      [-16.235, 2.756],
    ],
    gravel
  )
}

function garageAprons(k: Kit) {
  // The face of each range is slightly oblique to w302513143.
  for (const [start, end, a, b] of [
    [10.559, 64.6, 4.17, 4.18],
    [69.25, 95.94, 3.499, 4.22],
  ]) {
    const r = Math.min(end, 93.96)
    pave(k, [drive(start, 1.992), drive(r, 1.992), drive(end, b), drive(start, a)], -0.022, 'aggregate:#9a968f')
    pave(k, [drive(start, 1.79), drive(r, 1.79), drive(r, 1.992), drive(start, 1.992)], -0.022, 'setts:#787672')
  }
}

function approach(k: Kit) {
  const path = (line: Vec2[], finish: string) =>
    pave(
      k,
      line.map(([u, v]) => south(u, v)),
      -0.021,
      finish
    )
  // Old garden approach and a side path from the garage drive. The bend
  // meets the entrance squarely, clear of the octagonal tower on its right.
  path(
    [
      [8.51, 2.75],
      [10.28, 2.75],
      [10.28, 4.84],
      [14.672, 15.416],
      [12.936, 15.416],
      [8.51, 5.065],
    ],
    gravel
  )
  path(
    [
      [4.628, 15.416],
      [14.672, 15.416],
      [15.156, 16.896],
      [4.904, 16.896],
    ],
    flags
  )
  path(
    [
      [13.46, 16.896],
      [15.156, 16.896],
      [16.422, 20.736],
      [14.712, 20.886],
    ],
    flags
  )
  path(
    [
      [14.473, 20.907],
      [16.79, 20.705],
      [17.016, 22.866],
      [14.681, 23.076],
    ],
    flags
  )
}

function gateway(k: Kit) {
  const [x, z] = south(9.396, 3.42)
  rigid(k, k.ground(x, z), () =>
    k.at(x, 0, z, -Math.atan2(30.5, 20), () => {
      const iron = 'metal:#474439'
      k.box(0, 2.414, 0, 2.937, 0.202, 0.273, oak)
      k.box(0, 2.54, 0, 2.992, 0.057, 0.368, 'matte:#5d4a3b')
      for (const s of [-1, 1]) {
        const u = s * 1.19
        k.box(u, 1.113, 0, 0.224, 2.539, 0.24, oak)
        k.box(u, 0.147, 0, 0.284, 0.526, 0.299, coping)
        k.box(u, 2.229, 0, 0.329, 0.128, 0.266, oak)
        k.box(s * 0.925, 2.158, 0, 0.61, 0.106, 0.145, oak, 0, 0, (s * Math.PI) / 4)
        for (let i = 0; i < 8; i++)
          k.box(u, 0.905, 0.114 + i * 0.127, 0.074, 1.729, 0.122, i % 3 ? 'matte:#88684e' : 'matte:#795c45')
        for (const y of [0.367, 1.467]) {
          k.box(u - s * 0.055, y, 0.547, 0.044, 0.068, 0.953, iron)
          k.box(u, y, 0.108, 0.159, 0.132, 0.093, iron)
        }
        k.box(u + s * 0.052, 0.889, 0.551, 0.052, 1.356, 0.094, oak, -s * 0.672)
      }
    })
  )
}

function table(k: Kit, x: number, z: number) {
  const wood = 'matte:#9d7652'
  rigid(k, k.ground(x, z), () =>
    k.at(x, 0, z, 0.227, () => {
      k.cyl(0, 0.724, 0, 0.635, 0.635, 0.086, wood, 16)
      for (let i = 0; i < 4; i++)
        k.at(0, 0, 0, (i * Math.PI) / 2, () => {
          k.box(0, 0.372, 0.31, 0.095, 0.711, 0.104, oak)
          k.box(0, 0.249, 0.648, 0.093, 0.114, 0.751, oak)
          for (const side of [-1, 1]) {
            k.box(side * 0.343, 0.188, 0.876, 0.091, 0.493, 0.096, oak)
            k.box(0, 0.439, 0.876 + side * 0.074, 0.945, 0.074, 0.138, wood)
          }
        })
    })
  )
}

export default {
  *paint(k) {
    chapel(k)
    garageAprons(k)
    yield
    approach(k)
    gateway(k)
    yield
    for (const [name, line, d, h] of plan.walls) {
      if (name.startsWith('timber')) continue
      if (name.endsWith('bed')) {
        const greens = ['#536e3e', '#657e48', '#4d6a3e', '#78904e']
        for (const [i, [x, z]] of line.slice(1).entries()) {
          const [a, b] = line[i]
          const n = Math.ceil(Math.hypot(x - a, z - b) / (d * 0.805))
          for (let j = 0; j < n; j++) {
            const t = (j + 0.5) / n
            shrub(k, a + (x - a) * t, b + (z - b) * t, h * (j % 2 ? 0.862 : 1.033), greens[(i + j) % 4])
          }
        }
        yield
        continue
      }
      yield* alongParts(k, line, 2.77, (w, i) => {
        k.box(0, h / 2 - 0.159, 0, w + 0.004, h + 0.184, d, stock)
        k.box(0, h - 0.137, 0, w + 0.008, 0.124, d + 0.033, 'stock:#b79e7e')
        k.box(0, h - 0.039, 0, w + 0.007, 0.094, d + 0.086, coping)
        if (name === 'drive-end' || i % 3 === 2) {
          const a = -w / 2 + 0.137
          k.box(a, h / 2 - 0.052, 0, 0.421, h + 0.26, d + 0.116, stock)
          k.box(a, h + 0.122, 0, 0.508, 0.087, d + 0.168, coping)
        }
      })
    }
    for (const [x, z] of tables) {
      table(k, x, z)
      yield
    }
  },
} satisfies Place
