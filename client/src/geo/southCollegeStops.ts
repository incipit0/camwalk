import type { EntranceView, SharedEntrance } from './indoorStops'
import { gate as pembrokeGate } from '../three/pembrokePlan'

// Street approaches only. Pembroke College and Old Court still use the
// playable passage. See docs/places/south-college-stops.md for plans and access.
export const southCollegeGates: EntranceView[] = [
  {
    id: 'w15387748',
    name: 'Pembroke College Porters’ Lodge',
    address: 'Main Gate · Trumpington Street',
    pos: [42.65, 246.4],
    view: pembrokeGate,
    pitch: 0.24,
    aliases: ['Pembroke College Main Gate', 'Pembroke Porters’ Lodge', 'Pembroke Main Gate'],
  },
  {
    // PET-A is just south of the core point extract, at the shared vertex
    // of the First Court fence w157556353 and footway w107708971.
    id: 'n1697871759',
    name: 'Peterhouse',
    address: 'Main Gate · Trumpington Street',
    pos: [109.2, 329.5],
    view: [101.29, 334.55],
    pitch: 0.15,
    aliases: ['Peterhouse Main Gate', 'Peterhouse Porters’ Lodge', 'Peterhouse College'],
  },
  {
    // DAR010-A is the Porters’ Lodge. DAR-A at the Granary is a side gate.
    id: 'n1569838409',
    name: 'Darwin College',
    address: 'Porters’ Lodge · Silver Street',
    pos: [-272.4, 348],
    view: [-266.27, 357.79],
    pitch: 0.16,
    aliases: ['Darwin College Porters’ Lodge', 'Darwin College Main Entrance'],
  },
]

// Keep the unqualified New Court and Master’s Lodge searches at Trinity
// and Pembroke respectively. These other buildings need their own pins.
export const southCollegeRoomNames: Record<string, string> = {
  w136601299: 'Pembroke College · New Court',
  w157588896: 'St Catharine’s College · Master’s Lodge',
  r2007578: 'Corpus Christi College · Master’s Lodge',
}

export const southCollegeStops: SharedEntrance[] = [
  {
    entrance: 'Pembroke College Porters’ Lodge',
    address: 'Pembroke College · Main Gate',
    rooms: [
      ['w140233528', 'Pembroke Old Library'],
      ['w136601303', 'Pembroke Hall', 'Pembroke Buttery'],
      ['w136601302', 'Pembroke Chapel'],
      ['w15387749', 'Pembroke Library'],
      ['w31770339', 'Pembroke Red Buildings'],
      ['r1840656', 'Chimney Court, Pembroke College'],
      ['w136601299', 'Pembroke New Court'],
      ['w31773757', 'Pembroke Orchard Building'],
      ['w136601298', 'Pembroke Master’s Lodge', 'Pembroke College Master’s Lodge'],
      ['n6990113353', 'New Cellars, Pembroke College'],
    ],
  },
  {
    entrance: 'Peterhouse',
    address: 'Peterhouse · Trumpington Street',
    rooms: [
      ['w23470613'], // Chapel
      ['w107708973', 'Ward Library', 'Peterhouse Library', 'Peterhouse Theatre'],
      ['w37930405'], // Master’s Lodge
      ['w157556182', 'Peterhouse Hostel'],
      ['w429849582', 'Peterhouse Brewhouse', 'Peterhouse Old Brewhouse'],
    ],
  },
  {
    entrance: 'Queens’ College Porters’ Lodge',
    address: 'Queens’ College · Silver Street',
    rooms: [
      ['w148215549', 'Erasmus Building, Queens’ College'],
      ['w148215550', 'Essex Building, Queens’ College'],
      ['w148215552', 'Friars’ Building, Queens’ College'],
      ['w148215564', 'Queens’ Library', 'War Memorial Library'],
      ['w148215571', 'Queens’ Chapel'],
    ],
  },
  {
    entrance: 'St Catharine’s College',
    address: 'St Catharine’s · Trumpington Street',
    rooms: [
      ['w157588876', 'St Catharine’s Dining Hall', 'Catz Dining Hall'],
      ['w157588896', 'St Catharine’s Master’s Lodge'],
    ],
  },
  {
    entrance: 'Corpus Christi College',
    address: 'Corpus Christi · Porters’ Lodge',
    rooms: [
      ['r919869', 'Botolph Court, Corpus Christi'],
      ['r2007578', 'Corpus Christi Master’s Lodge'],
    ],
  },
  {
    entrance: 'Bene’t Street',
    address: 'Bene’t Street · King’s Parade end',
    rooms: [['w134519866', 'Bene’t Street Hostel', 'Corpus Christi Bene’t Hostel']],
  },
  {
    entrance: 'The Eagle',
    address: 'Bene’t Street · Eagle archway',
    rooms: [['w148880410', 'McCrum Lecture Theatre', 'Corpus Christi McCrum Theatre']],
  },
  {
    entrance: 'Darwin College',
    address: 'Darwin College · Silver Street',
    rooms: [
      ['w33181398', 'Darwin College Study Centre', 'Darwin College Library'],
      ['w138164885', 'Old Granary, Darwin College'],
      ['w143469258', 'Newnham Grange, Darwin College'],
      ['w1154393821', 'John Bradfield Court'],
    ],
  },
]
