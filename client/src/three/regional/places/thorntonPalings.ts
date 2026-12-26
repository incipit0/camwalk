import { terrain, type Kit } from '../../kit'
import type { Place } from '../placePainters'
import { lampColumn } from '../placeParts'
import { thicket } from '../ruralParts'
import { at, yaw } from './plans/thorntonGardens'
import { banks, gates, lamps } from './plans/thorntonPalings'

// Thornton Road, Girton, looking southeast from 52.229226, 0.088274.
// August 2014 street view shows low palings on both sides among the walls,
// hedges and gateposts, and lamps on the verges.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=VD1f2ywkpsoGJTrIWmdYJQ&heading=127.58
// Heights and breaks in the taller planting follow the Environment Agency
// 2022 1 m composite, TL4060, flight P_10771 of 11 December 2019. Clumps under
// trees are uncertain. The RAH brochure for No. 35 in streets/w4076056.ts
// shows yellow flowering shrubs and a wooden gate. The individual garden
// layouts, gate finishes, leaf colours and lamp positions are estimates.
const leaves = {
  dark: { core: ['#608147', '#668a4e'], tints: ['#89a769', '#9bb374', '#789a5c'] },
  light: { core: ['#819c57', '#8ca762'], tints: ['#b0c976', '#bbd296', '#a0bf7b'] },
  gold: { core: ['#819749', '#8c9f51'], tints: ['#eed56d', '#c8cf75', '#bad276'] },
}

// Each leaf lies along the drive. The hinge post is just inside the paling.
function gate(k: Kit, s: number, hinge: number, end: number, iron: boolean) {
  const [x, z] = at(s, (hinge + end) / 2)
  const length = Math.abs(end - hinge)
  const post = -length / 2
  const finish = iron ? 'metal:#384947' : 'matte:#92765a'
  terrain(k, () =>
    k.at(x, 0, z, yaw + (hinge < 0 ? Math.PI / 2 : -Math.PI / 2), () => {
      k.box(post, 0.51, 0, 0.1, 1.14, 0.1, finish)
      k.box(post, 1.09, 0, 0.13, 0.04, 0.13, finish)
      const rail = iron ? 0.03 : 0.07
      for (const u of [post + 0.1, -post - 0.04]) k.box(u, 0.51, 0, rail, 0.85, rail, finish)
      for (const y of iron ? [0.18, 0.82] : [0.18, 0.51, 0.84])
        k.box(0.01, y, 0, length - 0.06, rail, rail, finish)
      if (iron) {
        for (let i = 1; i < 9; i++)
          k.box(post + 0.1 + ((length - 0.14) * i) / 9, 0.52, 0, 0.018, 0.79, 0.018, finish)
      } else {
        const span = length - 0.2
        k.box(0.03, 0.51, 0.051, Math.hypot(span, 0.66), 0.063, 0.032, finish, 0, 0, Math.atan2(0.66, span))
      }
    })
  )
}

export default {
  *paint(k) {
    for (const [s, r] of lamps) lampColumn(k, ...at(s, r), yaw + (r > 0 ? Math.PI : 0), 6.2)
    yield
    for (const [s, r, end, form] of gates) gate(k, s, r, end, form === 'iron')
    yield
    for (const [s, end, r, depth, height, leaf] of banks) {
      const line = r < 0 ? [at(s, r), at(end, r)] : [at(end, r), at(s, r)]
      thicket(k, line, depth, height, { ...leaves[leaf], rough: 0.13, sprays: 7, size: 0.46 })
      yield
    }
  },
} satisfies Place
