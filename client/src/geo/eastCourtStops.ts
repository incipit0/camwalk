import type { EntranceView, SharedEntrance } from './indoorStops'

// See docs/places/east-court-stops.md. Westcott and Emmanuel have core room pins
// but the main entrances are just outside the central extract.
export const eastCourtGates: EntranceView[] = [
  {
    id: 'w100328256',
    name: 'Westcott House',
    address: 'Main entrance · Jesus Lane',
    aliases: ['Westcott House entrance', 'Westcott House reception'],
    pos: [350.4, -505.5],
    view: [348.2, -493.79], // w100328266 crossing the frontage of Blocks A–C
    pitch: 0.19,
  },
  {
    id: 'w1258973305',
    name: 'Emmanuel College Porters’ Lodge',
    address: 'Emmanuel College · St Andrew’s Street',
    aliases: ['Emmanuel College', 'Emmanuel College main entrance', 'Emmanuel Porters’ Lodge'],
    pos: [414.4, 50.6],
    view: [422.03, 46], // n1731266550, beyond the outer opening n1731266534
    pitch: 0.21,
  },
  {
    id: 'w136340691',
    name: 'Malcolm Place · King Street steps',
    address: 'King Street · East end of the shops',
    aliases: ['Malcolm Place steps'],
    pos: [400.3, -376.97],
    view: [398.91, -384.31], // n13440855885 at the head of the private stairs
    pitch: 0.12,
  },
]

export const eastCourtStops: SharedEntrance[] = [
  {
    entrance: 'Sidney Sussex College',
    address: 'Sidney Sussex · Porters’ Lodge',
    rooms: [
      ['w13863631', 'Cloister Court, Sidney Sussex'],
      ['w147456505', 'Hobson Court, Sidney Sussex'],
      ['w147456506', 'Sidney Sussex JCR Bar', 'JCR Bar, Sidney Sussex'],
      ['w147456510', 'Kent House, Sidney Sussex'],
      ['w13863738', 'Harrington House, Sidney Sussex'],
      ['w147456536', 'Sussex House, Sidney Sussex'],
    ],
  },
  {
    entrance: 'Christ’s College',
    address: 'Christ’s College · Great Gate',
    rooms: [
      ['w147487969', 'Fellows’ Building, Christ’s College'],
      ['w147487971', 'Blyth Building, Christ’s College'],
      ['w147487979', 'Stevenson Building, Christ’s College', 'Lloyd Reading Room', 'Lloyd Room'],
      ['w13219585', 'Y Building', 'Y staircase, Christ’s College', 'Memorial Building, Christ’s College'],
      ['n13240602370', 'Third Court Library, Christ’s College', 'Christ’s College Third Court Library'],
      ['w135564438', 'P and Q staircases', 'P staircase, Christ’s College', 'Q staircase, Christ’s College'],
      ['w147488013', 'Summer House, Christ’s College'],
      ['w1047162156', 'X staircase, Christ’s College', '32 Hobson Street'],
      ['w147487988', 'Todd Building', 'Z staircase, Christ’s College', 'Plumb Auditorium'],
      ['w1476229095', 'Yusuf Hamied Court, Christ’s College'],
    ],
  },
  {
    entrance: 'Westcott House',
    address: 'Westcott House · Jesus Lane',
    rooms: [
      ['w100328247', 'Westcott House Library', 'Westcott House Block G'],
      ['w100328272', 'Westcott House Blocks D, E and F'],
      ['w100328275', 'Westcott House Block H'],
      ['w772209672', 'Westcott Chapel'],
    ],
  },
  {
    entrance: 'Emmanuel College Porters’ Lodge',
    address: 'Emmanuel College · St Andrew’s Street',
    rooms: [['w161131040', 'North Court Cloisters', 'Emmanuel College North Court Cloisters']],
  },
  {
    entrance: 'Malcolm Place · King Street steps',
    address: 'Malcolm Place · King Street steps',
    rooms: [['w136340691', 'Malcolm Place flats']],
  },
  {
    entrance: 'Downing Place United Reformed Church',
    address: 'Downing Place URC · Main entrance',
    rooms: [['w141330779', 'St Columba’s Hall', 'Gibson Hall, Downing Place']],
  },
]
