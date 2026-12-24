import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { academicRange, campusRoof } from './academicRange'
import { glazedEntrance } from './shopDisplays'
import type { BuildingDetail } from './types'

// The museum backs onto the avenue. The glass doors and lettering face
// the site, reached from the north path. Their position along that wing
// and the bay spacing are estimates. See tools/buildings/sites/w26987091.json.
// https://www.classics.cam.ac.uk/system/files/documents/teachers-pack.pdf#page=3
// https://www.classics.cam.ac.uk/museum/visit-us/access
const eaves = 7.7,
  wing = 6.71,
  brick = 'brick:#c59379'

function entrance(k: Kit, w: number, step: number) {
  const frame = 'metal:#716c60'
  for (const side of [-1, 1]) {
    k.at((side * w) / 4, step, 0, 0, () => glazedEntrance(k, w / 2 - 0.076, 2.659 - step, frame, true))
    k.box(side * (w / 2 - 0.061), 1.381, 0.126, 0.17, 2.79, 0.268, frame)
  }
  k.box(0, 2.686, 0.253, w + 0.38, 0.163, 0.719, 'stone:#d9cdb8')
  k.box(0, 2.773, 0.267, w + 0.41, 0.077, 0.737, frame)
  k.sign(0, 3.048, 0.072, w + 0.061, 0.415, 'FACULTY OF CLASSICS', 'transparent', '#fff5e5', 0, {
    height: 0.666,
    tracking: 0.057,
    weight: 500,
    raised: true,
  })
  if (k.scope === 'building') return
  terrain(k, () => {
    // Meet w132558197, stopping underneath its last row of flags.
    const d = 3.89,
      y = -0.036
    k.tri([-w / 2, y, 0], [-w / 2, y, d], [w / 2, y, d], 'flags:#d6cdbc', [
      [0, 0],
      [0, d],
      [w, d],
    ])
    k.tri([-w / 2, y, 0], [w / 2, y, d], [w / 2, y, 0], 'flags:#d6cdbc', [
      [0, 0],
      [w, d],
      [w, 0],
    ])
  })
}

const model: BuildingDetail = {
  id: 'w26987091',
  name: 'Faculty of Classics and Museum of Classical Archaeology',
  aliases: ['Faculty of Classics', 'Museum of Classical Archaeology'],
  // Stand on the path axis. The general Sidgwick Site pin a metre
  // farther west faces the campus gate and needs its own bearing.
  view: [-463.32, 394.61, -472.33, 385.13, 4.51],
  eaves,
  roofRise: 3.2,
  wall: brick,
  roof: 'metal:#aeaead',
  mass(k, site) {
    const [a, b, c, d, e, f] = site.points
    const g: Vec2 = [b[0] + (c[0] - b[0]) * 0.834, b[1] + (c[1] - b[1]) * 0.834]
    academicRange(k, site, {
      brick,
      height: eaves,
      storeys: 2,
      entrance,
      corners: [a, b, g, c, d, e, f],
      sides: [
        { bays: 14, lights: 4 },
        { bays: 4, solid: [1] },
        { bays: 0, height: wing },
        { bays: 7, lobby: 3, height: wing },
        { bays: 0, height: wing },
        { bays: 9 },
        { bays: 4, solid: [0] },
      ],
    })
    // The street range has one long ridge, displaced towards Sidgwick
    // Avenue. The surface samples drop to a lower flat roof over the north
    // projection. The rooflight width and standing seams are estimates.
    campusRoof(k, [a, b, g, f], brick, eaves, 10.9, 0.392, true)
    const slab = 'metal:#807b73'
    k.tri([g[0], wing, g[1]], [c[0], wing, c[1]], [d[0], wing, d[1]], slab)
    k.tri([g[0], wing, g[1]], [d[0], wing, d[1]], [e[0], wing, e[1]], slab)
    k.tri([g[0], wing, g[1]], [e[0], wing, e[1]], [e[0], eaves, e[1]], brick)
    k.tri([g[0], wing, g[1]], [e[0], eaves, e[1]], [g[0], eaves, g[1]], brick)
    return true
  },
}
export default model
