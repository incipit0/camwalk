import type { StreetStudy } from '../streetStudies'

// Sherlock Close. The 1960 James & Bywaters flats are identified on p. 15
// of the council's March 2009 study of Huntingdon Road.
// https://democracy.cambridge.gov.uk/Data/Environment%20Scrutiny%20Committee/20090623/Agenda/Item%2018%20-%20SUBURBS%20AND%20APPROACHES%20STUDIES_1.pdf
// Match the other four blocks around the lawns. White frames, brick
// and blue panels based on undated letting pictures viewed 26 Dec 2026.
// https://www.onthemarket.com/details/15764708/
// https://www.onthemarket.com/details/16497015/
// OSM has a separate service loop. Use the EA 1 m survey's flat 8 m
// profile for the flats. Flight date unconfirmed. Door positions,
// garage pitch and garage colours estimated.
export default {
  tarmac: true,
  blocks: [
    [
      'w158294033',
      'councilFlats',
      {
        front: 0,
        roof: 'flat',
        eaves: 8,
        ridge: 8,
        parapet: 0.23,
        wall: 'brick:#895d47',
        panel: 'board:#406787',
        door: '#355c80',
        frame: '#f2f1ea',
        trim: '#e4e1d9',
        walls: { 0: ['WwPgnWwWngPwW', 'WwPDnWwWnDPwW'], 1: ['.s.'], 2: ['WwWPWwWwWPWwW'], 3: ['.s.'] },
      },
    ],
  ],
} satisfies StreetStudy
