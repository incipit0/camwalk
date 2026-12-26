import type { Kit } from '../kit'
import { plainSash, sashWindow } from '../blocks/sashWindow'
import { plate, reveal, tileSlope, type Pt } from './bodleyMasonry'

// Appendix 2 of the June 2009 Chesterton appraisal describes both private
// houses, including which side faces the street at the Vicarage.
// https://democracy.cambridge.gov.uk/Data/Environment%20Scrutiny%20Committee/20090623/Agenda/Item%2017%20-%20CHESTERTON%20CONSERVATION%20AREA%20APPRAISAL_2.pdf
// Ridge and eaves from the EA composite (2022). Sash sizes, details of the
// porch, the side and rear windows and the precise stack positions estimated.
const gault = 'stock:#d2bf98'
const plaster = 'plaster:#ebe6d9'
const stone = 'portland:#d9d0bb'
const timber = '#46392e'
const slate = 'slate:#646974'
const tile = 'slate:#96624d'
const dark = '#4d4943'
const brick = 'brick:#a75e43'

const opening = (x: number, y: number, w: number, h: number): Pt[] => [
  [x - w / 2, y - h / 2],
  [x + w / 2, y - h / 2],
  [x + w / 2, y + h / 2],
  [x - w / 2, y + h / 2],
]

function sash(k: Kit, x: number, y: number, w: number, h: number, wall: string, fine: boolean) {
  const hole = opening(x, y, w, h)
  reveal(k, hole, hole, 0, 0.159, wall)
  if (fine) sashWindow(k, x, y, -0.161, w + 0.02, h + 0.03, 3)
  else plainSash(k, x, y, -0.16, w + 0.02, h + 0.02)
  k.box(x, y - h / 2 - 0.038, -0.016, w + 0.147, 0.094, 0.279, stone)
  if (wall === gault) k.box(x, y + h / 2 + 0.118, -0.041, w + 0.209, 0.222, 0.103, 'stock:#cdad7d')
  return hole
}

function frontDoor(k: Kit, x: number, paint: string) {
  const hole = opening(x, 1.281, 1.198, 2.568)
  reveal(k, hole, hole, 0, 0.151, stone)
  k.box(x, 1.108, -0.157, 1.214, 2.245, 0.092, paint)
  k.box(x, 2.361, -0.122, 1.21, 0.385, 0.043, 'glass:#455154')
  for (const side of [-1, 1]) {
    k.box(x + side * 0.623, 1.255, -0.038, 0.138, 2.575, 0.191, stone)
    k.box(x + side * 0.194, 2.367, -0.063, 0.027, 0.376, 0.041, '#e8e5d8')
    for (const h of [0.543, 1.551]) k.box(x + side * 0.255, h, -0.084, 0.404, 0.81, 0.063, paint)
  }
  for (const y of [2.154, 2.523]) k.box(x, y, -0.051, 1.23, 0.089, 0.138, '#e8e5d8')
  k.box(x, 0.04, 0.043, 1.469, 0.158, 0.417, stone)
  k.box(x + 0.385, 1.037, -0.028, 0.073, 0.095, 0.112, '#b18d56')
  return hole
}

function downpipe(k: Kit, x: number, h: number) {
  k.cyl(x, h / 2 - 0.055, 0.094, 0.052, 0.052, h + 0.151, dark, 8)
  for (const y of [0.612, 3.08, h - 0.496]) k.box(x, y, 0.088, 0.127, 0.049, 0.141, dark)
}

function stack(k: Kit, x: number, z: number, h: number, base: string) {
  k.box(x, h - 1.459, z, 0.902, 2.92, 0.634, base)
  k.box(x, h - 0.132, z, 1.002, 0.241, 0.735, base)
  k.box(x, h - 0.289, z, 0.964, 0.072, 0.698, stone)
  for (const d of [-0.215, 0.215]) {
    k.cyl(x + d, h + 0.244, z, 0.13, 0.177, 0.5, '#a76448', 10)
    k.cyl(x + d, h + 0.494, z, 0.149, 0.147, 0.068, '#98543c', 10)
    k.cyl(x + d, h + 0.529, z, 0.107, 0.107, 0.018, dark, 10)
  }
}

// Glebe House, the former Vicarage, c.1820. The four-bay face of the
// double pile is recessed between narrow piers. The door faces away from
// Church Street, on the opposite side of the two slate pitches.
// https://www.cambridge2000.com/cambridge2000/html/2007/P52217648.html
export function glebeHouse(k: Kit) {
  const wide = 12.307,
    deep = 12.024
  k.at(1532.7, 0, -1368.4, 0.8948, () => {
    function elevation(length: number, face: 'road' | 'garden' | 'end') {
      const road = face === 'road',
        end = face === 'end'
      const holes: Pt[][] = []
      const bays = end ? [3.414, 8.614] : [1.884, 4.718, 7.589, 10.423]
      for (const x of bays) {
        holes.push(sash(k, x, 1.972, 1.297, 2.107, gault, road))
        holes.push(sash(k, x, 5.22, 1.297, 1.841, gault, road))
      }
      if (face === 'garden') {
        const x = length / 2
        holes.push(frontDoor(k, x, '#32453e'))
        for (const s of [-1, 1]) {
          k.box(x + s * 0.998, 1.343, 0.561, 0.234, 2.794, 1.206, gault)
          k.box(x + s * 0.998, 2.636, 0.591, 0.312, 0.193, 1.287, stone)
        }
        k.box(x, 2.856, 0.556, 2.545, 0.241, 1.485, stone)
        k.box(x, 3, 0.559, 2.487, 0.072, 1.425, dark)
      }
      plate(k, opening(length / 2, 3.167, length, 7.506), holes, 0, gault)
      if (road) for (const x of [0.322, length - 0.322]) k.box(x, 3.293, 0.023, 0.644, 7.458, 0.202, gault)
      if (face === 'garden') {
        const run = (length - 1.32) / 2
        for (const x of [run / 2, length - run / 2]) k.box(x, 0.038, -0.015, run, 0.531, 0.169, 'stock:#b6a384')
      } else k.box(length / 2, 0.038, -0.015, length + 0.09, 0.531, 0.169, 'stock:#b6a384')
      if (end) for (const x of [0.388, length / 2, length - 0.388]) downpipe(k, x, 6.826)
      k.box(length / 2, 6.856, -0.061, length + 0.354, 0.213, 0.501, stone)
      k.box(length / 2, 7.23, -0.151, length, 0.496, 0.308, gault)
      k.box(length / 2, 7.508, -0.122, length + 0.125, 0.107, 0.432, stone)
    }
    elevation(wide, 'road')
    k.at(wide, 0, -deep, Math.PI, () => elevation(wide, 'garden'))
    k.at(wide, 0, 0, Math.PI / 2, () => elevation(deep, 'end'))
    k.at(0, 0, -deep, -Math.PI / 2, () => elevation(deep, 'end'))
    for (const z of [-deep / 4, (-3 * deep) / 4]) {
      const a = z + deep / 4,
        b = z - deep / 4
      tileSlope(k, [0, 7.068, a], [wide, 7.068, a], [wide, 8.413, z], [0, 8.413, z], slate)
      tileSlope(k, [wide, 7.068, b], [0, 7.068, b], [0, 8.413, z], [wide, 8.413, z], slate)
      k.box(wide / 2, 8.41, z, wide + 0.12, 0.118, 0.195, '#565953')
      for (const x of [0, wide])
        k.at(x, 0, z, x ? Math.PI / 2 : -Math.PI / 2, () => {
          plate(
            k,
            [
              [-deep / 4, 7.034],
              [deep / 4, 7.034],
              [0, 8.413],
            ],
            [],
            -0.115,
            gault
          )
        })
      stack(k, 1.087, z, 9.284, gault)
      stack(k, wide - 1.087, z, 9.284, gault)
    }
  })
}

function casement(k: Kit, x: number, y: number) {
  const hole = opening(x, y, 1.511, 1.226)
  reveal(k, hole, hole, 0, 0.134, plaster)
  k.box(x, y, -0.135, 1.53, 1.261, 0.025, 'leaded:#515957')
  for (const dx of [-0.732, -0.247, 0.247, 0.732]) k.box(x + dx, y, -0.071, 0.073, 1.251, 0.135, timber)
  for (const dy of [-0.583, 0.583]) k.box(x, y + dy, -0.061, 1.559, 0.095, 0.147, timber)
  k.box(x, y + 0.19, -0.08, 1.462, 0.025, 0.063, dark)
  return hole
}

function dormer(k: Kit, x: number) {
  k.at(x, 0, -0.49, 0, () => {
    const w = 0.694,
      top = 7.059
    const hole = opening(0, 6.502, 0.985, 0.934)
    plate(
      k,
      [
        [-w, 5.83],
        [w, 5.83],
        [w, top],
        [0, 7.498],
        [-w, top],
      ],
      [hole],
      0,
      plaster
    )
    reveal(k, hole, hole, 0, 0.094, stone)
    sashWindow(k, 0, 6.502, -0.098, 1, 0.945, 2)
    for (const s of [-1, 1]) {
      k.box(w * s, 6.459, -0.909, 0.061, 1.19, 1.819, plaster)
      k.box(w * s * 0.513, 7.28, 0.02, 0.884, 0.068, 0.143, '#eee8d8', 0, 0, -s * 0.537)
    }
    k.box(0, top, 0.013, 1.6, 0.112, 0.161, '#ede7da')
    tileSlope(k, [-0.784, 7.032, 0.07], [0, 7.521, 0.07], [0, 7.521, -2.259], [-0.784, 7.032, -2.259], tile)
    tileSlope(k, [0, 7.521, 0.07], [0.784, 7.032, 0.07], [0.784, 7.032, -2.259], [0, 7.521, -2.259], tile)
  })
}

// Old Manor House, c.1700. Three pedimented dormers, the two casements of
// the return and the older red chimney survive in the listing description.
// https://historicengland.org.uk/listing/the-list/list-entry/1126111
export function oldManorHouse(k: Kit) {
  const wide = 16.48,
    deep = 6.242,
    eaves = 5.759,
    ridge = 7.847
  const wing = 5.642,
    rear = 13.669
  k.at(1558, 0, -1256.6, -0.690871, () => {
    function face(length: number, holes: Pt[][], peak = 0) {
      const outline = opening(length / 2, (eaves - 0.614) / 2, length, eaves + 0.614)
      if (peak) outline.splice(3, 0, [length / 2, peak])
      plate(k, outline, holes, 0, plaster)
      const door = holes.find((r) => r[0][1] < 0.02)
      if (door) {
        const a = door[0][0],
          b = door[1][0]
        k.box(a / 2, 0.073, -0.047, a, 0.434, 0.127, 'brick:#a06a51')
        k.box((b + length) / 2, 0.073, -0.047, length - b, 0.434, 0.127, 'brick:#a06a51')
      } else k.box(length / 2, 0.073, -0.047, length, 0.434, 0.127, 'brick:#a06a51')
      if (!peak) k.box(length / 2, eaves - 0.017, 0.046, length + 0.027, 0.124, 0.156, dark)
    }
    // Roadward face in the angle of the return.
    k.at(wide, 0, -deep, Math.PI, () => {
      const holes = [frontDoor(k, 3.124, '#49534e')]
      for (const x of [1.489, 5.433, 9.325]) {
        holes.push(sash(k, x, 1.562, 1.267, 1.684, plaster, true))
        holes.push(sash(k, x, 4.243, 1.202, 1.471, plaster, true))
        dormer(k, x)
      }
      face(wide - wing, holes)
      downpipe(k, 0.307, eaves)
      downpipe(k, wide - wing - 0.303, eaves)
    })
    k.at(wide, 0, 0, Math.PI / 2, () => face(deep, [sash(k, 3.019, 4.226, 1.18, 1.562, plaster, false)], ridge))
    k.at(wing, 0, -deep, Math.PI / 2, () => {
      face(rear - deep, [casement(k, 3.67, 1.586), casement(k, 3.67, 4.217)])
      downpipe(k, rear - deep - 0.353, eaves)
    })
    k.at(wing, 0, -rear, Math.PI, () => face(wing, [sash(k, 2.57, 1.559, 1.214, 1.495, plaster, false)], 7.621))
    k.at(0, 0, -rear, -Math.PI / 2, () => {
      const holes: Pt[][] = []
      for (const x of [2.563, 6.863, 10.928])
        for (const y of [1.618, 4.23]) holes.push(sash(k, x, y, 1.236, 1.473, plaster, false))
      face(rear, holes)
      plate(
        k,
        [
          [rear - deep, eaves],
          [rear, eaves],
          [rear - deep / 2, ridge],
        ],
        [],
        0,
        plaster
      )
    })
    const back: Pt[][] = []
    for (const x of [1.871, 5.176, 8.343, 11.495, 14.657])
      for (const y of [1.583, 4.209]) back.push(sash(k, x, y, 1.229, 1.55, plaster, false))
    face(wide, back)
    for (const x of [0.346, wide - 0.346]) downpipe(k, x, eaves)
    const a = wide + 0.13,
      b = -0.13,
      m = -deep / 2
    tileSlope(k, [b, 5.718, 0.115], [a, 5.718, 0.115], [a, ridge, m], [b, ridge, m], tile)
    tileSlope(k, [a, 5.718, -deep - 0.115], [b, 5.718, -deep - 0.115], [b, ridge, m], [a, ridge, m], tile)
    k.box(wide / 2, ridge, m, wide + 0.38, 0.108, 0.157, '#9a5440')
    tileSlope(
      k,
      [-0.12, 5.71, m],
      [wing / 2, 7.621, m],
      [wing / 2, 7.621, -rear - 0.157],
      [-0.12, 5.71, -rear - 0.157],
      tile
    )
    tileSlope(
      k,
      [wing / 2, 7.621, m],
      [wing + 0.12, 5.71, m],
      [wing + 0.12, 5.71, -rear - 0.157],
      [wing / 2, 7.621, -rear - 0.157],
      tile
    )
    k.box(wing / 2, 7.626, (-rear + m) / 2, 0.167, 0.121, rear + m + 0.33, '#9d5441')
    stack(k, 12.418, m, 8.889, brick)
    stack(k, wing / 2, -9.739, 8.432, 'brick:#915740')
  })
}
