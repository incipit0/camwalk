import type { StreetStudy } from '../streetStudies'

// Four ranks of lock-ups on the private Sherlock Close loop. OSM footprints
// and drive sides. The narrow ends face Marion Close. Approximate counts
// from 2.8 m bays. Roof heights, door colours and brickwork estimated to
// go with the adjacent 1960 flats. Council study, March 2009, p. 15:
// https://democracy.cambridge.gov.uk/Data/Environment%20Scrutiny%20Committee/20090623/Agenda/Item%2018%20-%20SUBURBS%20AND%20APPROACHES%20STUDIES_1.pdf
const rank = { wall: 'brick:#93674e', eaves: 2.5, ridge: 2.5, pitch: 2.8, cover: 'felt:#595a59' } as const
export default {
  blocks: [
    ['w162141746', 'store', { ...rank, front: 1, garageDoor: '#d0d1c9', walls: { 1: ['GGGGGGGG'] } }],
    ['w162141764', 'store', { ...rank, front: 2, garageDoor: '#466980', walls: { 2: ['GGGGGGGGGGG'] } }],
    ['w162141766', 'store', { ...rank, front: 2, garageDoor: '#d9d9ce', walls: { 2: ['GGGGGGGG'] } }],
    ['w162141751', 'store', { ...rank, front: 3, garageDoor: '#416077', walls: { 3: ['GGGGGGGGGGG'] } }],
  ],
} satisfies StreetStudy
