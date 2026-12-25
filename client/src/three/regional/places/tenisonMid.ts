import type { Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { coat } from '../homeFinish'
import type { Place } from '../placePainters'
import { alongParts, gardenWall, pave } from '../placeParts'
import { bench, bin, boards, bollards, gore, path, rail, wall } from './plans/tenisonMid'

// Cannon's Green, the triangle between Tenison Road and its one-way arm, and the garden wall at the
// start of St Barnabas Road.
//
// Seen: the planes, black rail, bench, bin, notice boards, bollards and road signs in photographs on
// https://www.geograph.org.uk/photo/4293583 (planes and rail), 5322728 (bench and bin), 5885010 (no entry
// signs), 5885028 (garden wall), 7873399 (path, bollards and boards) and 7966922 (heights of the trees).
//
// Estimates: every position within one or two metres, the size of each tree and the height of the wall.
// The writing on the boards is left out.
const iron = 'metal:#24282a',
  steel = 'metal:#9aa0a0',
  timber = 'matte:#5a4a3a'
/** Stand on the ground at a map point, facing the given way. */
const stand = (k: Kit, [x, z]: Vec2, yaw: number, paint: () => void) =>
  terrain(k, () => k.at(x, 0, z, yaw, paint))

function seat(k: Kit) {
  for (const x of [-0.72, 0.72]) {
    k.box(x, 0.2, 0, 0.07, 0.46, 0.46, iron)
    k.box(x, 0.62, -0.23, 0.06, 0.5, 0.06, iron, -0.16)
  }
  for (const z of [-0.14, 0, 0.14]) k.box(0, 0.45, z, 1.66, 0.04, 0.11, timber)
  for (const y of [0.62, 0.79]) k.box(0, y, -0.18 - (y - 0.6) * 0.17, 1.66, 0.1, 0.035, timber, -0.16)
}
function litter(k: Kit) {
  k.cyl(0, 0.44, 0, 0.27, 0.25, 0.94, timber, 12)
  k.cyl(0, 0.94, 0, 0.29, 0.29, 0.08, iron, 12)
}
function notice(k: Kit) {
  for (const x of [-0.7, 0.7]) k.box(x, 0.95, 0, 0.09, 2.1, 0.09, timber)
  k.box(0, 1.4, 0, 1.34, 0.98, 0.07, timber)
  for (const s of [-1, 1]) k.box(0, 1.4, s * 0.045, 1.2, 0.84, 0.02, '#b9b5a4')
  k.box(0, 1.95, 0, 1.56, 0.06, 0.2, timber)
}
function noEntry(k: Kit) {
  k.cyl(0, 1.3, 0, 0.038, 0.038, 2.8, steel, 8)
  k.cyl(0, 2.4, 0.05, 0.3, 0.3, 0.02, 'enamel:#b3202b', 20, Math.PI / 2)
  k.box(0, 2.4, 0.064, 0.44, 0.1, 0.01, 'enamel:#efeee8')
}
function bollard(k: Kit) {
  k.cyl(0, 0.45, 0, 0.07, 0.08, 1.1, iron, 8)
  k.cyl(0, 0.86, 0, 0.083, 0.083, 0.06, '#d9d7cf', 8)
}

export default {
  *paint(k) {
    // Posts with two thin rails.
    yield* alongParts(k, rail, 1.9, (size, _, last) => {
      for (const x of last ? [-size / 2, size / 2] : [-size / 2]) {
        k.cyl(x, 0.42, 0, 0.045, 0.05, 1, iron, 6)
        k.cyl(x, 0.95, 0, 0.02, 0.055, 0.08, iron, 6)
      }
      for (const y of [0.45, 0.78]) k.box(0, y, 0, size, 0.045, 0.035, iron)
    })
    stand(k, bench[0], bench[1], () => seat(k))
    stand(k, bin, 0, () => litter(k))
    for (const [at, yaw] of boards) stand(k, at, yaw, () => notice(k))
    yield
    stand(k, [1205.6, 719.7], Math.PI - 0.5, () => noEntry(k))
    pave(k, path, -0.004, 'flags:#cfc6b5')
    for (const at of bollards) stand(k, at, 0, () => bollard(k))
    // The ribbons leave a sliver of pavement and grass where both cycle paths meet the carriageway.
    pave(k, gore, -0.013, 'asphalt:#c6c1b7')
    stand(k, [1208, 760.6], 0.25, () => {
      for (const x of [-0.45, 0.45]) k.box(x, 0.35, 0, 0.07, 0.95, 0.05, iron)
      k.sign(0, 0.72, 0.035, 1.15, 0.24, 'LYNDEWODE ROAD', '#efeee8', '#17191a', 0, {
        border: false,
        weight: 700,
      })
      k.box(0, 0.72, 0, 1.18, 0.27, 0.05, iron)
    })
    yield
    gardenWall(k, wall, 1.5, coat('gault:#b3a27c').tint)
  },
} satisfies Place
