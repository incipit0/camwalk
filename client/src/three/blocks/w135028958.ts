import type { Kit } from '../kit'
import {
  bicycle,
  doorway,
  fascia,
  gabledPier,
  glazing,
  panel,
  quad,
  room,
  run,
  threshold,
} from '../regional/millTenisonShops'
import { terraceShop } from '../regional/millTenisonTerrace'
import type { BuildingDetail } from './types'

// 92 Mill Road. The black front, painted signboard, bicycle on the glass and
// cream side entrance follow Keith Edkins' photograph of 25 December 2020.
// https://www.geograph.org.uk/photo/6713631
// https://capturingcambridge.org/wp-content/uploads/2023/12/Mill-Road-South-Side.pdf#page=73
const black = '#17191c',
  edge = '#3d4347',
  mosaic = 'flint:#8f989c'
const front = -2.86,
  corner = 0.88,
  back: [number, number] = [1.76, -0.98]

function workshop(k: Kit) {
  // Repairs hang from the ceiling, with a line of cycles across the floor.
  const stock: [number, number, number, number, string][] = [
    [-2.2, 0.36, -0.55, 0.31, '#7d8890'],
    [-0.75, 0.36, -0.95, 0.32, '#8d4038'],
    [0.35, 0.34, -0.6, 0.29, '#61717d'],
    [-1.5, 0.37, -1.5, 0.33, '#b0aa98'],
    [-1.2, 2.05, -1.9, 0.31, '#59646b'],
  ]
  for (const [x, y, z, r, tint] of stock) bicycle(k, x, y, z, r, tint, 0.72)
  for (let i = 0; i < 4; i++)
    k.box(-2.3 + i * 0.19, 0.95 + (i % 2) * 0.05, -2.2, 0.15, 1.7, 0.2, ['#8c6a45', '#a17a4e'][i % 2])
  k.box(0.5, 0.5, -2.15, 1.9, 0.95, 0.5, '#5a5045')
  for (let i = 0; i < 9; i++)
    k.box(
      -0.35 + i * 0.2,
      1.72,
      -2.36,
      0.11,
      0.26 + (i % 3) * 0.09,
      0.06,
      ['#3f5563', '#a7433a', '#c8b98e'][i % 3]
    )
  k.box(-0.8, 2.74, -0.75, 1.3, 0.035, 0.07, 'light:#fff3d8')
}

const model: BuildingDetail = {
  id: 'w135028958',
  name: 'Cam Cycles',
  aliases: ['92 Mill Road', 'Camcycles', 'Cam Cycles Mill Road'],
  view: [1342.9, 432.66, 1338.75, 438.9, 3.4],
  ...terraceShop(
    {
      front: 1,
      single: 1.55,
      triple: -1.1,
      frame: '#6d4134',
      dormer: ['#5e3a30', '#edebe3'],
      curtain: 0.8,
      pipe: 2.86,
      pipeTint: '#7c4234',
      rear: (site, main) => [main[3], main[2], site.points[3], site.points[0]],
      form: 'gable',
      rearLights: [[[-1.6, 0.95, 0.9, 1.25]], [[1.1, 0.95, 1, 1.25]]],
    },
    (k, w) => {
      const r = w / 2 - 0.2
      room(k, { l: front - 0.06, r, depth: 2.6, head: 2.84, tint: '#59574f', floor: '#5d5952' })
      workshop(k)
      const glass = (span: number) => {
        k.box(0, 0.2, -0.05, span, 0.42, 0.15, mosaic)
        k.box(0, 0.45, 0.02, span + 0.05, 0.14, 0.2, '#1b2d3a')
        glazing(k, span, 0.52, 2.84, black, { stile: 0.055, rail: 0.075 })
      }
      run(k, [front, 0], [corner, 0], glass)
      run(k, [corner, 0], back, glass)
      bicycle(k, -0.98, 1.5, 0.012, 0.5, '#aebcbc')
      // Tiled lobby. Its right wall is the only pale surface on the front.
      const [bx, bz] = back
      threshold(k, corner, r, 0.01)
      quad(k, [corner, 0.03, 0.03], [r, 0.03, 0.03], [r, 0.03, bz], [bx, 0.03, bz], '#8a4a3d')
      quad(k, [corner, 2.8, 0.03], [bx, 2.8, bz], [r, 2.8, bz], [r, 2.8, 0.03], '#dcd8cc')
      k.at(r - 0.01, 0, bz / 2, -Math.PI / 2, () => {
        panel(k, 0, 1.68, 0, -bz, 2.24, '#e8dfae')
        panel(k, 0, 0.3, 0.004, -bz, 0.54, mosaic)
        k.box(0, 0.57, 0.01, -bz, 0.05, 0.03, '#f1eee6')
        k.box(0.05, 1.47, 0.02, 0.24, 0.32, 0.04, '#f5f3ee')
        k.box(0.33, 1.68, 0.008, 0.22, 0.2, 0.012, '#27376b')
      })
      doorway(k, (bx + r) / 2, r - bx, 2.8, '#ece9e2', {
        leaf: '#e4e2dc',
        solid: true,
        transom: 2.2,
        z: bz + 0.04,
        glass: 'glass:#6b737a',
      })
      fascia(k, front, r, 2.84, 3.33, black, { cornice: '#121416' })
      gabledPier(k, w / 2, 0.42, black, edge)
      // Shaded capitals on the board, blue below the gold.
      for (const [dx, dy, dz, tint] of [
        [0.022, -0.022, 0.19, '#3f7fb1'],
        [0, 0, 0.196, '#e3a46a'],
      ] as const) {
        k.sign(0.05 + dx, 3.09 + dy, dz, 2.45, 0.36, 'CAMCYCLES', 'transparent', tint, 0, {
          font: 'Georgia,serif',
          weight: 700,
          height: 0.82,
          tracking: 0.07,
          border: false,
          pixelsPerMetre: 320,
        })
        for (const x of [-2.5, 2.55])
          k.sign(x + dx, 3.1 + dy, dz, 0.34, 0.24, '92', 'transparent', tint, 0, {
            weight: 700,
            border: false,
            height: 0.9,
            pixelsPerMetre: 420,
          })
      }
      // Wrought bracket and painted board between the windows.
      k.box(0.42, 4.75, 0.35, 0.03, 0.03, 0.72, black)
      k.rod(0.42, 4.38, 0.02, 0.42, 4.74, 0.45, 0.012, black, 6)
      k.box(0.42, 4.42, 0.45, 0.05, 0.46, 0.38, '#2c3136')
      for (const s of [-1, 1])
        k.at(0.42 + s * 0.028, 0, 0.45, (s * Math.PI) / 2, () => bicycle(k, 0, 4.4, 0, 0.085, '#c9c3b2', 1.3))
    }
  ),
}
export default model
