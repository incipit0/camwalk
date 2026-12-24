import type { EntranceView, SharedEntrance } from './indoorStops'
import { shop } from './shopApproach'

// Street fronts south of the Parade. See docs/places/southern-approaches.md for
// the door estimates, former names and access to the Mill Lane courts.
export const southernApproaches = [
  shop(
    'w157588882',
    'n298290437',
    'Samuel Smiley',
    '68–69 Trumpington Street',
    [11.36, 148.5],
    [7.03, 149.31],
    '68 Trumpington Street',
    '69 Trumpington Street',
    'Samuel Smiley Gift Shop',
    'Sam Smiley'
  ),
  shop(
    'w149032876',
    'n635933107',
    "Lui's Barbershop",
    '5A Pembroke Street',
    [84.16, 204.46],
    [83.37, 202.91],
    "Lui's"
  ),
  // At the bend the north wall reaches the kerb. Look across the street.
  shop(
    'w149032864',
    'n302384221',
    'Trockel Ulmann & Freunde',
    '13 Pembroke Street',
    [121.25, 187.62],
    [117.6, 182.56],
    'Trockel',
    'Trockel Ulmann and Freunde'
  ),
  shop(
    'w157588880',
    'n2364662839',
    "Mr Polito's",
    '4 Silver Street',
    [-19.97, 184.86],
    [-20.42, 183.22],
    "Mr Polito's Barber Shop",
    "Mr Polito's Barbershop"
  ),
  shop(
    'w136330934',
    null,
    'S & G Cycles',
    '15 Laundress Lane',
    [-107.45, 238.02],
    [-105.2, 237.33],
    'S and G Cycles'
  ),
  // The street steps to n1495612803 are private. Stay on the footway.
  shop(
    'w136330937',
    null,
    'Kenmare House',
    '74 Trumpington Street',
    [45.04, 253.85],
    [40.27, 256.58],
    'Pembroke College · 74 Trumpington Street'
  ),
  // The café is the smaller western shop, beside the blue bookshop.
  shop(
    'w149032875',
    'n302384491',
    'Espresso Lane',
    '1 Botolph Lane',
    [42.34, 192.35],
    [41.72, 194.33],
    'Espresso Lane Café'
  ),
  // The stepped door at no. 56 is one bay south of the blocked no. 57.
  shop(
    'w148880393',
    'n1619379335',
    'Trumpington Street Medical Practice',
    '56 Trumpington Street',
    [8.12, 78.14],
    [11.53, 78.15],
    'Trumpington Street Surgery'
  ),
]

const gatehouse = 'Pembroke College · Mill Lane Gatehouse'
export const southernAddresses: Record<string, string> = {
  [gatehouse]: 'Dolby Quarter · 75 Trumpington Street',
}

export const southernGates: EntranceView[] = [
  {
    id: 'n1495612788',
    name: '16 Mill Lane gate',
    address: 'Mill Lane · West courtyard',
    pos: [-72.47, 263],
    view: [-72.82, 259.77],
    pitch: 0.12,
    aliases: ['16 Mill Lane entrance'],
  },
  {
    id: 'n362824950',
    name: '17 Mill Lane gate',
    address: 'Mill Lane · Beside the Pitt Building',
    pos: [20.97, 242.46],
    view: [18.19, 235.87],
    pitch: 0.18,
    aliases: ['17 Mill Lane entrance'],
  },
]

export const southernStops: SharedEntrance[] = [
  {
    entrance: '16 Mill Lane gate',
    address: '16 Mill Lane · Courtyard gate',
    rooms: [
      ['w201286459'], // 16 Mill Lane
      ['w136330942'], // Oast House
    ],
  },
  {
    entrance: '17 Mill Lane gate',
    address: '17 Mill Lane · Courtyard gate',
    rooms: [['w136330919']],
  },
  {
    entrance: gatehouse,
    address: southernAddresses[gatehouse],
    rooms: [
      ['w1210815322'], // 4 Mill Lane
      ['w1210815343', 'Stuart House', '6 Mill Lane'], // Milstein House
      // The other Dolby Court at w1124327032 is an electricity substation.
      ['w1210815317', 'Ray and Dagmar Dolby Court'],
    ],
  },
]
