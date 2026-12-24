import type { EntranceView, SharedEntrance } from './indoorStops'

// See docs/places/river-college-stops.md for the plans and the outer gate locations.
export const riverCollegeGates: EntranceView[] = [
  {
    id: 'w13864058',
    name: 'Gonville & Caius · Trinity Street Lodge',
    address: 'Old Courts · Trinity Street',
    aliases: ['Waterhouse Gate of Humility', 'Caius Porters’ Lodge', 'Caius Old Courts'],
    pos: [39.8, -209.5],
    view: [32.95, -210.91], // n311308317, beside the lodge
    pitch: 0.21,
  },
  {
    id: 'w139308028',
    name: 'Clare College · Old Court',
    address: 'Old Court · Trinity Lane',
    aliases: ['Clare College', 'Clare Old Court', 'Clare College Porters’ Lodge'],
    pos: [-98.3, -126.7],
    view: [-125.21, -123.3], // n1527257524, in line with the outer gate n1490410954
    pitch: 0.155,
  },
  {
    id: 'w137040675',
    name: 'Gonville & Caius · West Road Lodge',
    address: 'Harvey Court · 5 West Road',
    aliases: ['Harvey Court Porters’ Lodge', 'West Road Porters’ Lodge', 'Caius West Road'],
    pos: [-490.8, 131.13],
    view: [-500.3, 142.02], // n1503333220, by the main drive n1503333247
    pitch: 0.12,
  },
  {
    id: 'w164853890',
    name: 'Spalding Hostel · St Edward’s Passage',
    address: 'King’s College · St Edward’s Passage',
    aliases: ['Spalding Hostel entrance'],
    pos: [74.4, -63.6],
    view: [75.07, -59.83], // n1478951921 on the north range
    pitch: 0.035,
  },
]

// Keep the short names that already select other colleges or a shopfront.
// Distinguish the former Boat Club room from the riverside boathouse w13989400.
export const riverCollegeRoomNames: Record<string, string> = {
  w166155941: 'Trinity College · Great Hall',
  r9449786: 'Trinity College · Master’s Lodge',
  w680923107: 'Trinity College · Angel Court',
  w166155959: 'Trinity College · Angel Court Y',
  w151177819: 'Trinity Hall · Master’s Lodge',
  w151178515: 'Trinity Hall Boat Club · former site, Avery Court',
  w139308035: 'Clare College · Master’s Lodge',
  w164830068: 'King’s College · Old Lodge',
}

export const riverCollegeStops: SharedEntrance[] = [
  {
    entrance: 'St John’s College Great Gate',
    address: 'St John’s College · Great Gate',
    rooms: [['w158913910', 'St John’s Buttery', 'St John’s College Buttery and Kitchen']],
  },
  {
    entrance: 'Trinity Great Gate',
    address: 'Trinity College · Great Gate',
    rooms: [
      ['w166155941', 'Trinity Great Hall', 'Trinity College Hall', 'Trinity College Dining Hall'],
      ['r9449786', 'Trinity Master’s Lodge'],
      ['w680923107', 'Trinity Angel Court', 'Angel Court, Trinity College'],
      ['w166155959', 'Trinity Angel Court Y', 'Angel Court Y, Trinity College'],
    ],
  },
  {
    entrance: 'King’s College Gate',
    address: 'King’s College · King’s Parade',
    rooms: [
      ['n9678576398', 'King’s Bar'],
      ['w164830068', 'King’s Old Lodge'],
      ['w164848649', 'King’s College Provost’s Lodge'],
    ],
  },
  {
    entrance: 'Trinity Hall · Front Court',
    address: 'Trinity Hall · Trinity Lane',
    rooms: [
      ['w151178512', 'Chapel of Trinity Hall'],
      ['w151177819', 'Master’s Lodge, Trinity Hall'],
      ['w151178515', 'Trinity Hall Boat Club', 'Trinity Hall Boat Club, Avery Court'],
      ['w165737328', 'Trinity Hall Latham Building'],
    ],
  },
  {
    entrance: 'Spalding Hostel · St Edward’s Passage',
    address: 'King’s College · St Edward’s Passage',
    rooms: [['w134519982', 'Spalding Hostel', 'King’s College Spalding Hostel']],
  },
  {
    entrance: 'Gonville & Caius · Trinity Street Lodge',
    address: 'Gonville & Caius · Trinity Street',
    rooms: [['w137017451', 'Caius Chapel', 'Caius College Chapel', 'Gonville and Caius College Chapel']],
  },
  {
    entrance: 'Clare College · Old Court',
    address: 'Clare College · Trinity Lane',
    rooms: [
      ['w139308033', 'Clare Chapel'],
      ['w139308035', 'Clare Master’s Lodge'],
    ],
  },
  {
    entrance: 'Gonville & Caius · West Road Lodge',
    address: 'Gonville & Caius · 5 West Road',
    rooms: [
      ['w137029318', 'Harvey Court'],
      ['w137040677', 'Finella', 'Finella House'],
      ['w137040684', 'Newnham Cottage'],
      ['w137040734', 'Iain Macpherson Building'],
      ['w206376728', 'K Block', 'Caius K Block'],
    ],
  },
]
