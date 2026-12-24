import { shop } from './shopApproach'

// West-facing King’s Parade and the north side of Bene’t Street. See
// docs/places/parade-approaches.md for the photographic splits and dated names.
export const paradeApproaches = [
  // The basement stairs occupy the narrow white doorway beside Wilfreds.
  shop(
    'w134519860',
    'n302371574',
    'Ittou Noodle Bar',
    '9A King’s Parade',
    [10.84, -35.84],
    [16.05, -35.46],
    'Ittou'
  ),
  shop(
    'w134519873',
    'n298290438',
    "King's News",
    '12 King’s Parade',
    [11.7, -52.54],
    [17.86, -51.6],
    'Kings Newsagent',
    'The Parade Shoppe'
  ),
  shop(
    'w134519873',
    'n298291226',
    'Campkins Cameras',
    '12A King’s Parade',
    [12.9, -60.3],
    [19.12, -60.23],
    'Campkins Future Vision',
    'Campkins'
  ),
  shop(
    'w134519867',
    'n301281582',
    'Philip Helliar',
    '9 Bene’t Street',
    [31.56, 16.25],
    [29.28, 10.55],
    'PH',
    'Philip Helliar Ltd'
  ),
  // The hostel’s street elevation also contains Jack’s Gelato at number 6.
  shop(
    'w134519866',
    'n301281579',
    'Cambridge Contemporary Crafts',
    '5 Bene’t Street',
    [53.31, 5.9],
    [50.55, 1.3]
  ),
  // n301281577 sits inside the next building east of the photographed door.
  shop(
    'w134519866',
    'n301281577',
    'Bread and Meat',
    '4 Bene’t Street',
    [59.19, 1.38],
    [57.18, -2.4],
    'Bread & Meat'
  ),
]
