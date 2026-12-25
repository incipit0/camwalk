import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { foot, screen } from '../regional/botanicWestParts'
import { on } from '../regional/groveParts'
import { flat, onSite } from '../regional/hillsVillas'
import { quad } from '../regional/stationTerrace'
import type { BuildingDetail } from './types'

// Plant Growth Facility by R H Partnership, 2004 and 2005, growth rooms under one
// long vault beside the Sainsbury Laboratory.
//
// Measured: the section of the vault, 6.7 m at its crown and 4.1 m at the edge of the
// roof, Environment Agency 1 m height survey, flown on 11 December 2019.
// Seen: metal roof, curved timber ribs on steel feet, cedar slats between them, pale
// plinth and the steel trellis on the gable, October 2005.
// https://www.cambridge2000.com/cambridge2000/html/2005/PA129338e.html
// Estimates: the weathered tone of the cedar, which gable has the trellis, the number of ribs and the far end.
const metal = 'metal:#b9bdbd',
  cedar = ['matte:#86694f', 'matte:#7a5f48'],
  rib = 'matte:#a78a68',
  steel = 'metal:#a6abab',
  plinth = '#c9c5b9'
/** Half the section, from the foot to the crown: distance from the middle, height. */
const skin: Vec2[] = [
  [9.35, 0.1],
  [9.2, 1.4],
  [8.75, 2.8],
  [8.1, 4.0],
]
const roof: Vec2[] = [
  [8.75, 4.12],
  [7.1, 5.12],
  [5.4, 5.86],
  [3.6, 6.38],
  [1.8, 6.66],
  [0, 6.75],
]

/** Curved boarding or roof between two ends, on one side of the crown. */
function curve(k: Kit, line: Vec2[], [from, to]: Vec2, s: number, finish: (i: number) => string) {
  line.slice(1).forEach(([u, v], i) => {
    const [x, y] = line[i]
    if (s > 0) quad(k, [x, y, to], [x, y, from], [u, v, from], [u, v, to], finish(i))
    else quad(k, [-x, y, from], [-x, y, to], [-u, v, to], [-u, v, from], finish(i))
  })
}
/** One glued timber rib standing 0.4 m proud of the slats. */
function arch(k: Kit, z: number, s: number) {
  const outer = skin.map(([x, y], i): Vec2 => [x + 0.42 - i * 0.03, y + i * 0.06])
  for (let i = 1; i < skin.length; i++) {
    const [a, b, c, d] = [skin[i - 1], outer[i - 1], outer[i], skin[i]].map(([x, y]): Vec2 => [x * s, y])
    for (const t of [-1, 1]) {
      const face = [a, b, c, d].map(([x, y]) => [x, y, z + t * 0.11] as [number, number, number])
      if (s * t > 0) quad(k, face[0], face[1], face[2], face[3], rib)
      else quad(k, face[3], face[2], face[1], face[0], rib)
    }
    const [l, r] = s > 0 ? [z + 0.11, z - 0.11] : [z - 0.11, z + 0.11]
    quad(k, [b[0], b[1], l], [b[0], b[1], r], [c[0], c[1], r], [c[0], c[1], l], rib)
  }
  k.box(s * 9.55, 0.12, z, 0.5, 0.22, 0.34, steel)
}
/** Boarded gable below the edge of the vault. */
function gable(k: Kit, base: number, trellis: boolean) {
  const half: Vec2[] = [...skin, ...roof.slice(1)]
  const at = (x: number) => {
    const d = Math.abs(x)
    for (let i = 1; i < half.length; i++)
      if (half[i][0] <= d) {
        const [[a, b], [c, e]] = [half[i - 1], half[i]]
        return b + ((e - b) * (a - d)) / (a - c)
      }
    return roof[roof.length - 1][1]
  }
  flat(k, -9.3, 9.3, base, 0.45, 0, plinth)
  const n = 31
  for (let i = 0; i < n; i++) {
    const [l, r] = [-9.3 + (18.6 * i) / n, -9.3 + (18.6 * (i + 1)) / n]
    quad(k, [l, 0.45, 0], [r, 0.45, 0], [r, at(r) - 0.12, 0], [l, at(l) - 0.12, 0], cedar[i % 2])
  }
  // Louvred strip and door toward the right, a clear pane above
  screen(k, [6.1, 6.7], [0.1, 4.3], 0.03, {
    step: 0.6,
    rails: [1, 1.9, 2.8, 3.6],
    frame: '#8f9594',
    glass: 'matte:#5f6564',
  })
  k.box(7.4, 1.2, 0.03, 1.1, 2.3, 0.06, '#6f7675')
  screen(k, [6.85, 7.75], [2.8, 3.9], 0.03, { step: 0.9, frame: '#d8dad6' })
  if (!trellis) return
  for (let i = 0; i < 9; i++) {
    const x = -7.6 + i * 1.6,
      top = at(x) - 0.35
    k.rod(x, 0, 0.9, x, top, 0.9, 0.025, steel, 4)
    k.rod(x, top, 0.9, x, top, 0.05, 0.02, steel, 4)
  }
  for (let y = 0.9; y < 6; y += 0.8) {
    const reach = Array.from({ length: 9 }, (_, i) => -7.6 + i * 1.6).filter((x) => at(x) - 0.35 >= y)
    if (reach.length > 1) k.rod(reach[0], y, 0.92, reach[reach.length - 1], y, 0.92, 0.014, steel, 4)
  }
}

const model: BuildingDetail = {
  id: 'w34699974',
  name: 'Plant Growth Facility',
  view: [776.6, 1092.5, 786, 1083.6, 3],
  wall: cedar[0],
  roof: metal,
  eaves: 4.1,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 4) return false
    const base = foot(k)
    onSite(k, p[0], p[1], () =>
      k.at(9.85, 0, 0, 0, () => {
        const [front, back] = [-0.9, -50.2]
        k.at(0, 0, front, 0, () => gable(k, base, true))
        k.at(0, 0, back, Math.PI, () => gable(k, base, false))
        const ribs = 10
        for (const s of [-1, 1]) {
          curve(k, roof, [back - 0.8, front + 0.8], s, () => metal)
          curve(k, skin, [back, front], s, (i) => cedar[i % 2])
          // Standing seams, and the gaps between the slats
          for (let i = 1; i < 34; i++) {
            const z = back - 0.8 + ((front - back + 1.6) * i) / 34
            curve(
              k,
              roof.map(([x, y]): Vec2 => [x, y + 0.02]),
              [z - 0.02, z + 0.02],
              s,
              () => 'metal:#9da2a2'
            )
          }
          for (let i = 1; i < 12; i++) {
            const t = (i / 12) * (skin.length - 1),
              j = Math.min(skin.length - 2, Math.floor(t)),
              f = t - j
            const [x, y] = [0, 1].map((n) => skin[j][n] + (skin[j + 1][n] - skin[j][n]) * f)
            const line: Vec2[] = [
              [x + 0.012, y - 0.025],
              [x + 0.006, y + 0.025],
            ]
            curve(k, line, [back, front], s, () => 'matte:#4c2f1d')
          }
          on(k, s > 0 ? [9.4, front] : [-9.4, back], s > 0 ? [9.4, back] : [-9.4, front], (w) =>
            flat(k, 0, w, base, 0.32, 0, plinth)
          )
          // Edge of the roof, and its thickness as seen from below
          k.box(s * 8.72, 4.06, (front + back) / 2, 0.14, 0.16, front - back + 1.6, steel)
          for (let i = 0; i <= ribs; i++) arch(k, back + ((front - back) * i) / ribs, s)
        }
        for (const [z, turn] of [
          [front + 0.8, 0],
          [back - 0.8, Math.PI],
        ])
          k.at(0, 0, z, turn, () => {
            for (const s of [-1, 1])
              roof.slice(1).forEach(([u, v], i) => {
                const [x, y] = roof[i]
                const q = [
                  [s * x, y - 0.24, 0],
                  [s * x, y, 0],
                  [s * u, v, 0],
                  [s * u, v - 0.24, 0],
                ] as [number, number, number][]
                if (s > 0) quad(k, q[0], q[1], q[2], q[3], metal)
                else quad(k, q[3], q[2], q[1], q[0], metal)
              })
          })
      })
    )
    return true
  },
}
export default model
