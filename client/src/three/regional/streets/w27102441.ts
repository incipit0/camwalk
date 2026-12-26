import type { StreetStudy } from '../streetStudies'

// Small service building on the east side of the cycle link from Gough
// Way. The December 2026 OSM extract gives a 4.5 by 4.7 m plan, without
// an operator or use. EA composite (2022), TL4055 flown 11 Dec 2019,
// has a central patch at 2.6–2.8 m. The felt roof, louvred doors facing
// the path and high side light are estimates. Keep the bend open.
export default {
  blocks: [
    [
      'w1002385709',
      'store',
      {
        front: 2,
        eaves: 2.68,
        wall: 'brick:#91634c',
        cover: 'felt:#4f524e',
        trim: '#444846',
        door: '#4e6458',
        walls: { 2: ['.L.'], 3: ['s.'] },
        widths: { 2: [1, 2.8, 1] },
      },
    ],
  ],
} satisfies StreetStudy
