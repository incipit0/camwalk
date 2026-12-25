import type { Kit } from '../../kit'
import { carlylePair, lockHouse, mewsHouse } from '../chestertonWestHomes'
import { changingRooms, drum, jubilee, kiosk, ticketOffice, toilets } from '../chestertonWestLido'
import type { Place } from '../placePainters'
import { along, alongParts } from '../placeParts'
import { garden, gateway, railing } from './plans/chestertonWest'

// Wall of the lock house and the railing on the river side of Chesterton Road.
// Wall: grey concrete panels between capped piers and a green gate,
// https://www.geograph.org.uk/photo/5106058 (8 April 2016) and
// https://www.geograph.org.uk/photo/8298283 (9 April 2026).
// Railing: black posts with two rails,
// https://www.geograph.org.uk/photo/4368648 (20 February 2015).
// The line of both is estimated from the photographs and the mapped paths.
const cast = 'stone:#d9d7d0',
  cap = 'stone:#e3e1da'

function* gardenWalls(k: Kit) {
  for (const [, line] of garden)
    yield* alongParts(k, line, 2.1, (size, _, last) => {
      k.box(0, 0.4, 0, size, 1.1, 0.16, cast)
      k.box(0, 0.12, 0, size, 0.5, 0.22, cast)
      k.box(0, 0.98, 0, size, 0.12, 0.26, cap)
      for (const x of last ? [-size / 2, size / 2] : [-size / 2]) {
        k.box(x, 0.45, 0, 0.34, 1.4, 0.34, cast)
        k.box(x, 1.18, 0, 0.42, 0.1, 0.42, cap)
      }
    })
  // The gate stands open against the wall inside.
  along(k, [...gateway], 2, (size) =>
    k.at(-size / 2 + 0.2, 0, -0.1, Math.PI / 2, () => {
      k.box(0.55, 0.6, 0, 1.05, 0.95, 0.05, 'matte:#2b7a5c')
      for (const y of [0.25, 0.95]) k.box(0.55, y, 0.035, 1.05, 0.1, 0.03, 'matte:#24694f')
    })
  )
}

const place: Place = {
  *paint(k) {
    yield* gardenWalls(k)
    yield* alongParts(k, railing, 2.3, (size, _, last) => {
      for (const x of last ? [-size / 2, size / 2] : [-size / 2]) {
        k.cyl(x, 0.45, 0, 0.055, 0.065, 1.1, 'metal:#2d3130', 8)
        k.ball(x, 1.03, 0, 0.07, 0.07, 0.07, 'metal:#2d3130')
      }
      for (const y of [0.5, 0.88]) k.box(0, y, 0, size, 0.05, 0.035, 'metal:#2d3130')
    })
  },
  homes: {
    w242629373: lockHouse,
    w136608465: carlylePair,
    w166456166: mewsHouse,
    w296451640: drum,
    w296451644: changingRooms,
    w296451645: ticketOffice,
    w898085573: kiosk,
    w367664940: toilets,
    w166456175: jubilee,
  },
}
export default place
