import type { StreetStudy } from '../streetStudies'

// Red Cottage, behind 89 Oxford Road beside the private college drive.
// The September 2026 report (sections 2–3) records club and changing rooms
// below three bedrooms. Model the existing cottage. The 1927 pavilion is a
// separate building in places/fitzwilliamGround.ts.
// https://democracy.cambridge.gov.uk/documents/s73363/25.04484.FUL%2B87-93%2BOXFORD%2BROAD%2BFITZWILLIAM%2BSPORTSGROUND%2B-%2BMEC.pdf
// Follow the two arms of the OSM footprint and the EA 1 m regional survey's
// 6.0–7.2 m range. Flight date, exact roof form, colour and glazing uncertain.
export default {
  blocks: [
    [
      'w161649456',
      'councilFlats',
      {
        front: 3,
        floors: 2,
        eaves: 6,
        ridge: 7.2,
        roof: 'hip',
        wall: 'brick:#9e5a44',
        cover: 'plain:#6e4737',
        frame: '#e7e4da',
        trim: '#ece9e0',
        sill: '#d3cbba',
        glazing: 'bars',
        lintel: 'brick:#834a39',
        gutter: '#34383a',
        door: '#264338',
        canopy: 'hood',
        bands: [[3.1, 0.14, 'brick:#824838']],
        walls: {
          0: ['ww', 'ss'],
          1: ['n', 's'],
          2: ['ww', 'ws'],
          3: ['wwnw', 'wDwW'],
          4: ['Www', 'ssw'],
          5: ['ww', 'ss'],
        },
        stacks: [[7, 4.3, 2]],
        stackWall: 'brick:#995c48',
      },
    ],
  ],
} satisfies StreetStudy
