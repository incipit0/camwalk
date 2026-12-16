import type { BuildingDetail } from './types'

// Peterhouse's parking deck is a low, flat structure. From the public
// terrace its upper edge is visible beyond the inclined service entrance.
// https://www.greatercambridgeplanning.org/media/oqqn3gfl/tennis-court-terrace.pdf#page=1
export default {
  id: 'w151554017',
  name: 'Peterhouse car park · Tennis Court Terrace',
  view: [208.15, 304.51, 192.97, 310.41, 1.357],
  eaves: 1.582,
  wall: 'stock:#cfc2ac',
  roof: 'asphalt:#b9b2a6',
  shell: (b) => ({ ...b, tags: { ...b.tags, 'roof:shape': 'flat' } }),
  facade(k, { w, h }) {
    k.box(0, h - 0.019, 0.054, w, 0.128, 0.189, 'stone:#b5ac9e')
    return true
  },
  extra(k) {
    // Keep the barrier on the mapped private boundary. The lane in front
    // remains clear of new collision objects and the service road stays open.
    k.at(193.06, 0, 310.76, 1.98, () => {
      const post = 'metal:#ba933e',
        paint = '#f5f0e5'
      const concrete = 'stone:#bcb4a9'
      k.box(0.269, 0.768, 0.098, 3.435, 1.493, 0.22, 'asphalt:#b6b0a5')
      for (const side of [-1, 1]) {
        k.box(0.267 + side * 1.74, 0.968, 0.123, 0.184, 1.923, 0.367, concrete)
        k.box(0.267 + side * 1.74, 1.959, 0.136, 0.239, 0.089, 0.393, 'stone:#e3dacb')
      }
      for (const x of [0.166, 0.49]) {
        k.box(x, 0.573, 0.364, 0.121, 1.153, 0.175, post)
        k.box(x, 1.141, 0.364, 0.146, 0.092, 0.193, 'metal:#b79953')
        k.box(x, 0.894, 0.458, 0.075, 0.159, 0.033, 'metal:#544d40')
      }
      k.box(0.273, 0.716, 0.296, 3.263, 0.119, 0.074, paint)
      for (let i = -4; i <= 4; i++) k.box(0.273 + i * 0.354, 0.716, 0.345, 0.17, 0.119, 0.042, '#b54f37')
    })
  },
} satisfies BuildingDetail
