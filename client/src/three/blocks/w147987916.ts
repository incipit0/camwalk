import { foot } from '../regional/burrellsParts'
import { framedBlock } from '../regional/burrellsSports'
import type { BuildingDetail } from './types'

// Squash and badminton courts of Trinity College at the Old Field, by Lyster and Grillet, 1967 to
// 1968. The source is in burrellsSports.ts. The 1 m lidar of December 2019 gives the high middle
// block and the roofs. Estimated: the sides towards Grange Road, and the doors.
const model: BuildingDetail = {
  id: 'w147987916',
  name: 'Squash and Badminton Courts, Old Field',
  aliases: ['Trinity College Sports Centre'],
  view: [-787, -372, -794.5, -379, 4],
  eaves: 6.6,
  roofRise: 0,
  mass(k, site) {
    const low = foot(k, site)
    const posts = (w: number) => ({ posts: [w / 4, w / 2, (w * 3) / 4] })
    k.at(-808, 0, -383, -0.14, () => {
      k.at(10.3, 0, -0.1, 0, () =>
        framedBlock(k, 11.7, 14.2, low, [3.3, 6.6], 8.3, (i, w) =>
          i === 0 ? { glass: [[w / 2, 1.9]], posts: [w / 4, w / 2 - 1.1, w / 2 + 1.1, (w * 3) / 4] } : posts(w)
        )
      )
      k.at(-10.3, 0, -0.1, 0, () => framedBlock(k, 11.7, 14, low, [3.3, 6.6], 8.2, (_, w) => posts(w)))
      k.at(0, 0, -0.1, 0, () =>
        framedBlock(k, 9.1, 16.8, low, [3.3, 6.6, 9.2], 10.5, (i, w) =>
          i % 2 ? posts(w) : { posts: [w / 3, (w * 2) / 3] }
        )
      )
      // Double door towards the drive
      k.at(1.6, 0, 8.32, 0, () => {
        k.box(0, 1.15, 0.05, 2, 2.3, 0.1, '#33393d')
        for (const s of [-1, 1]) k.box(s * 0.48, 1.35, 0.11, 0.8, 1.5, 0.02, 'glass:#5b6970')
      })
    })
    return true
  },
}
export default model
