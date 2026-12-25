import type { Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { terrain, type Kit } from '../kit'
import { beam, type Plan } from '../regional/conduitShell'
import { framed, on, saddle, shell, step, windows } from '../regional/huntingdonShell'
import { along, pave } from '../regional/placeParts'
import { bollards, frames, spot } from '../regional/places/plans/huntingdonHomes'
import type { BuildingDetail } from './types'

// In service from 1935. Photographs of the front, 29 June 2013 and 3 June 2016:
// https://www.geograph.org.uk/photo/3536621
// https://www.geograph.org.uk/photo/5151517
// https://telephone-exchanges.org.uk/exchanges/cambridge-exchanges/
// The hall, wing, link and flat rear block follow OpenStreetMap walls and 1 m
// Environment Agency lidar, date not recorded. The south-east side and the rear
// of the flat block were not seen. They repeat its panels and glazing.
// The notice plates stay blank. Local +X follows the front from its south-east
// corner and +Z faces the road.
const brick = 'stock:#c4b3a6',
  red = 'brick:#cfb0aa',
  mossy = 'slate:#e6c3a6',
  bright = 'slate:#ffa58e',
  panel = 'matte:#dcdedb',
  coping = '#4b4c4a',
  blue = '#2a4a9c',
  white = '#eceae3',
  plate = '#f3f3ef'

const id = 'w171764951'
const site = region.buildings.find((b) => b.id === id)!

/** Flat slab with a dark edge and a grey felt top. */
function deck(k: Kit, [x0, x1, z0, z1]: Plan, y: number) {
  const x = (x0 + x1) / 2,
    z = (z0 + z1) / 2
  k.box(x, y - 0.02, z, x1 - x0 + 0.16, 0.2, z1 - z0 + 0.16, coping)
  k.box(x, y + 0.085, z, x1 - x0 - 0.1, 0.03, z1 - z0 - 0.1, 'matte:#5f605e')
}

/** Blue door with a white frame, louvred or plain. */
function door(k: Kit, y: number, w: number, h: number, louvres: boolean) {
  k.box(0, y + h / 2 + 0.03, 0.015, w + 0.16, h + 0.1, 0.05, white)
  k.box(0, y + h / 2, 0.045, w, h, 0.03, blue)
  if (louvres)
    for (let i = 0; i < 14; i++)
      k.box(0, y + 0.25 + (i * (h - 0.45)) / 13, 0.065, w - 0.18, 0.05, 0.03, '#203a80', -0.5)
  else k.box(w / 2 - 0.09, y + 1, 0.075, 0.05, 0.12, 0.04, 'metal:#b9b4a6')
}

/** Weathered fascia panels over a glazed strip and a dwarf wall. */
function bays(k: Kit, w: number, glazedStrip: boolean) {
  k.box(0, 0.2, -0.1, w, 2.2, 0.2, brick)
  k.box(
    0,
    glazedStrip ? 1.9 : 2.05,
    -0.12,
    w,
    glazedStrip ? 1.8 : 1.5,
    0.16,
    glazedStrip ? 'glass:#37424a' : brick
  )
  k.box(0, 3.78, -0.05, w + 0.04, 2.02, 0.2, panel)
  const n = Math.round(w / 1.02)
  for (let i = 1; i < n; i++) k.box((i / n - 0.5) * w, 3.78, 0.053, 0.03, 2, 0.012, '#a9aba7')
  if (!glazedStrip) return
  for (let i = 0; i <= n; i += 1) k.box((i / n - 0.5) * w * 0.996, 2.02, -0.01, 0.07, 1.48, 0.08, white)
  for (const y of [1.32, 2.72]) k.box(0, y, -0.01, w, 0.07, 0.09, white)
}

// Outer corner of the raised apron, rounded towards the drive.
const kerb: Vec2[] = [
  [-1.4, 0.4],
  [-1.2, 2.6],
  [0, 3.9],
  [2, 4.3],
  [10.4, 4.3],
  [12.4, 3.8],
  [13.6, 2.4],
  [13.9, 0.6],
  [13.9, -8.6],
  [13.2, -9.9],
]

/** Apron and bollards in map coordinates. The road draws the tarmac round them. */
function apron(k: Kit) {
  const map = (ring: Vec2[]) => ring.map(([x, z]) => spot('exchange', x, z))
  pave(k, map([[-1.4, -0.3], ...kerb, [13.2, -20.4], [8, -20.4], [8, -0.3]]), -0.022, 'flags:#b3b0a6')
  along(k, map(kerb), 0.92, (size) => k.box(0, -0.02, 0, size + 0.01, 0.1, 0.13, 'stone:#bdb9ae'))
  terrain(k, () => {
    for (const [x, z] of bollards) {
      const [u, v] = spot('exchange', x, z)
      k.cyl(u, 0.4, v, 0.1, 0.115, 0.92, 'stone:#b9b4a5', 12)
      k.cyl(u, 0.89, v, 0.05, 0.1, 0.07, 'stone:#b9b4a5', 12)
    }
  })
}

const model: BuildingDetail = {
  id,
  name: 'Girton Telephone Exchange',
  view: [-1860.3, -2242.7, -1863.9, -2228.3, 2.6],
  wall: brick,
  eaves: 3.4,
  roofRise: 3.95,
  mass(k) {
    if (k.scope === 'district') apron(k)
    framed(k, frames.exchange, () => {
      const hall: Plan = [0, 8.2, -16.3, 0],
        wing: Plan = [8.2, 11.15, -7.55, -2.3],
        link: Plan = [-1.5, 8.4, -20.4, -16.2],
        lobby: Plan = [8.3, 10.65, -20.4, -16.4],
        rear: Plan = [-1.15, 13.35, -44.5, -20.3]
      const roof = { wall: brick, over: 0.24, verge: 0.06, trim: 'stock:#b39f90', gutter: 'metal:#33312f' }
      shell(k, hall, 3.4, brick)
      saddle(k, hall, { ...roof, finish: mossy, axis: 'z', ridge: [4.1, 7.35], eaves: 3.4 })
      shell(k, wing, 3.4, brick, ['front', 'right', 'back'])
      // The roof of the wing runs back to the slope of the hall.
      saddle(k, [5.9, wing[1], wing[2], wing[3]], {
        ...roof,
        finish: bright,
        ridge: [-4.925, 5.6],
        eaves: 3.4,
        ends: ['joined', 'gable'],
      })
      k.rod(8.4, 5.5, -7, 8.4, 6.5, -7, 0.13, 'metal:#a6a8a6', 10)
      k.cyl(8.4, 6.56, -7, 0.2, 0.2, 0.08, 'metal:#a6a8a6', 10)

      // Pale mortar under the brick verge, corbelled red corners and a plinth.
      on(k, hall, 'front', 4.1, () => {
        for (const s of [-1, 1]) {
          beam(k, [s * 4.25, 3.1, 0.075], [0, 7.2, 0.075], 0.05, 0.02, 'stone:#cfc6b2')
          for (let i = 0; i < 4; i++)
            k.box(s * (4.02 - i * 0.03), 2.96 + i * 0.11, 0, 0.42 + i * 0.06, 0.1, 0.08 + i * 0.02, red)
          k.box(s * 2.6, 0.06, 0.02, 3, 0.36, 0.08, 'stock:#b0a093')
        }
        k.box(0, 5.5, 0.006, 0.13, 0.56, 0.02, '#2a2320')
        k.box(2.42, 0.95, 0.008, 3.24, 1.78, 0.02, red)
        k.box(3.35, 1.72, 0.03, 0.66, 0.44, 0.03, plate)
        k.rod(-3.98, 0, 0.05, -3.98, 1.9, 0.05, 0.03, 'metal:#a3a5a4', 6)
      })

      // Gabled porch with waney-edged boards.
      const porch: Plan = [2.72, 4.92, -0.1, 1.1]
      shell(k, porch, 2.2, brick, ['front', 'left', 'right'])
      saddle(k, porch, {
        ...roof,
        wall: 'matte:#77806a',
        finish: 'slate:#f2b69f',
        axis: 'z',
        ridge: [3.82, 3.3],
        eaves: 2.2,
        over: 0.14,
        verge: 0.12,
        trim: 'matte:#8b8672',
        ends: ['gable', 'joined'],
      })
      on(k, porch, 'front', 3.82, () => {
        for (let i = 0; i < 5; i++) {
          const y = 2.12 + i * 0.22,
            half = 1.04 - Math.max(0, y - 2.02)
          k.box(
            0,
            y + 0.1,
            0.02 + (i % 2) * 0.008,
            half * 2,
            0.2,
            0.03,
            i % 2 ? 'matte:#7f8872' : 'matte:#727b65',
            0,
            0,
            (i % 3) * 0.012 - 0.012
          )
        }
        const y = step(k, site)
        door(k, Math.max(y, 0) + 0.04, 0.92, 2, false)
        k.box(0, y - 0.03, 0.12, 1.3, 0.16, 0.3, 'stone:#a7a196')
        k.box(-0.86, 1.98, 0.08, 0.24, 0.16, 0.14, '#d9dad5')
      })

      const steel = { frame: white, sill: 'stock:#b39f90' }
      windows(k, hall, 'right', steel, [-1.2, 1.75, 1, 1.4, 2], [-11.5, 1.5, 1.6, 1.5, 3])
      windows(
        k,
        hall,
        'left',
        steel,
        [-3.4, 1.5, 1.6, 1.5, 3],
        [-8, 1.5, 1.6, 1.5, 3],
        [-12.6, 1.5, 1.6, 1.5, 3]
      )
      on(k, wing, 'front', 9.45, () => k.box(0, 1.62, 0.02, 0.6, 0.42, 0.03, plate))
      on(k, wing, 'front', 10.42, () => {
        door(k, step(k, site) + 0.1, 0.62, 2, true)
        k.box(0, 2.24, 0.02, 0.95, 0.14, 0.06, 'stone:#c4bca9')
      })
      // Swan-necked downpipe at the corner.
      on(k, wing, 'front', 11, () => {
        k.rod(-0.2, 3.24, 0.24, -0.02, 2.98, 0.08, 0.045, white, 8)
        k.rod(-0.02, 2.98, 0.08, -0.02, 0, 0.08, 0.045, white, 8)
      })
      on(k, wing, 'right', -5.2, () => {
        const y = step(k, site) + 0.1
        door(k, y, 0.86, 2, true)
        windows(k, [-1, 1, -1, 0], 'front', { frame: white, sill: '' }, [0, y + 2.08, 0.94, 1.25, 1])
      })
      on(k, wing, 'right', -3.5, () => k.ball(0, 2.5, 0.08, 0.13, 0.09, 0.1, '#c9cbc4'))
      on(k, wing, 'right', -6.7, () => k.box(0, 1.5, 0.08, 0.24, 0.22, 0.16, 'brick:#8d4a38'))

      // Flat link with the entrance lobby in the angle.
      shell(k, link, 3.4, brick, ['left', 'right'])
      deck(k, link, 3.5)
      shell(k, lobby, 0.45, brick, ['right', 'front'])
      const canopy: Plan = [8.3, 11.15, -20.4, -15.9]
      for (const which of ['front', 'right'] as const) shell(k, canopy, 3.42, panel, [which], 2.42)
      deck(k, canopy, 3.46)
      k.box((canopy[0] + canopy[1]) / 2, 2.4, -18.1, 2.8, 0.05, 4.4, '#c7c9c4')
      k.box(10.98, 1.1, -16.08, 0.42, 2.7, 0.42, brick)
      on(k, lobby, 'front', 9.45, () => {
        k.box(0, 1.2, -0.05, 2.2, 2.42, 0.08, 'glass:#3c474f')
        for (const x of [-1.05, -0.5, 0.5, 1.05]) k.box(x, 1.2, 0, 0.08, 2.42, 0.1, white)
        door(k, step(k, site) + 0.05, 0.84, 2.1, false)
      })
      on(k, lobby, 'right', -18.4, () => {
        k.box(0, 1.4, -0.05, 3.9, 1.95, 0.08, 'glass:#3c474f')
        for (const x of [-1.9, -0.65, 0.65, 1.9]) k.box(x, 1.4, 0, 0.08, 1.95, 0.1, white)
      })

      // Flat rear block.
      const sides = [
        ['front', 7.1, 14.5],
        ['right', -32.4, 24.2],
        ['back', 6.1, 14.5],
        ['left', -32.4, 24.2],
      ] as const
      for (const [which, , w] of sides)
        on(k, rear, which, which === 'front' || which === 'back' ? 6.1 : -32.4, () =>
          bays(k, w, which !== 'back')
        )
      for (const x of [rear[0], rear[1]])
        for (const z of [rear[2], rear[3]]) k.box(x, 1.2, z, 0.44, 3.2, 0.44, brick)
      deck(k, rear, 4.84)
      on(k, rear, 'right', -40.5, () => door(k, step(k, site) + 0.05, 1.7, 2.1, true))
      on(k, rear, 'back', 6.1, () => {
        for (const x of [-4, 0, 4])
          for (let i = 0; i < 6; i++) k.box(x, 1.7 + i * 0.16, 0.03, 1.8, 0.1, 0.07, 'metal:#8c908f', -0.4)
      })
      for (const [x, z] of [
        [3, -26],
        [8.6, -36],
      ])
        k.box(x, 5.15, z, 1.6, 0.5, 1.2, 'metal:#9b9e9c')
    })
    return true
  },
}
export default model
