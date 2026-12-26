import type { StreetStudy } from '../streetStudies'

// Hills Road Sixth Form College. The east reception sits against the
// theatre. The 2005 guidance centre and café are on the south edge of
// the enclosed court. The school relation r2201037 is cut round the
// guidance centre instead of covering it with a second wall and roof.
// https://www.greatercambridgeplanning.org/media/3q2l5vvm/suburbs-and-approaches-hills-road.pdf
// https://cdn.hillsroad.ac.uk/files/Governance/Corporation-Minutes/Corp-Minutes-27.03.24.pdf
// https://www.accessable.co.uk/hills-road-sixth-form-college/access-guides/the-robinson-theatre
// The heights for the guidance centre come from the EA regional survey.
// December 2026 OSM fixes all plans including the narrow new reception.
// Café and lobby roofs, cladding and window rhythm are estimates. The
// private drive and court paths are retained as mapped.
export default {
  blocks: [
    [
      'w1323453749',
      'store',
      {
        front: 3,
        wall: 'zinc:#975943',
        roof: 'flat',
        eaves: 3.38,
        ridge: 3.38,
        parapet: 0.16,
        frame: '#353f42',
        door: '#435256',
        trim: '#565652',
        glazing: 'plain',
        walls: { 0: ['XX'], 1: ['F'], 2: ['XF'], 3: ['XDX'], 4: ['F'], 5: ['.'], 6: ['.'], 7: ['.'] },
        sizes: { X: [3.2, 2.64, 2], D: [1.97, 2.46, 2], F: [1.17, 2.5, 1] },
      },
    ],
    [
      'w1323451306',
      'councilFlats',
      {
        front: 10,
        wall: 'brick:#ad6352',
        eaves: 6.3,
        ridge: 9.2,
        roof: 'gable',
        ridges: 'along',
        floors: 2,
        cover: 'plain:#824b3d',
        frame: '#c5cecc',
        trim: '#8a8278',
        sill: '#d4c8b1',
        glazing: 'top',
        piers: 0.098,
        walls: { 10: ['wWWWWWWWwW', 'D.......Ww'] },
        usual: ['.'],
        canopy: 'slab',
        paths: false,
        roofLights: 5.5,
        sizes: { W: [2.26, 1.86, 3], w: [1.55, 1.86, 2] },
      },
    ],
    [
      'w1323451309',
      'store',
      {
        front: 2,
        wall: 'brick:#bc7965',
        eaves: 3.21,
        ridge: 3.21,
        frame: '#485157',
        trim: '#73787a',
        walls: { 0: ['.'], 1: ['Xw'], 2: ['XXXDXXX'], 3: ['wX'] },
        piers: 0.081,
        parapet: 0.15,
        sizes: { X: [2.8, 2.32, 3], w: [1.72, 1.24, 2] },
      },
    ],
  ],
} satisfies StreetStudy
