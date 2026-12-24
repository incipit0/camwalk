import { shop } from './shopApproach'

// Exterior stops around the Guildhall. See docs/places/guildhall-approaches.md for
// the shared addresses, former premises and estimated door positions.
export const guildhallApproaches = [
  // South side of Wheeler Street. The ticket office is between the two
  // restaurant fronts. The former burger shop faces out at the court mouth.
  shop('w1095394771', 'n301281569', 'Pho', '1 Wheeler Street', [120.98, -36.4], [120.52, -33.13]),
  shop(
    'w1095394771',
    'n301281568',
    'Cambridge Live Tickets',
    '2 Wheeler Street',
    [123.47, -37.84],
    [126.02, -36.11],
    'Cambridge Live Tickets Box Office',
    'Corn Exchange Box Office'
  ),
  shop(
    'w1095394771',
    'n301281565',
    'Steak and Honour',
    '1 Parsons Court · Former premises',
    [128.21, -40.64],
    [131.22, -38.93],
    '1 Parsons Court',
    'Steak & Honour'
  ),
  shop(
    'w131662342',
    null,
    '4 Parsons Court',
    '4 Parsons Court · AV Services',
    [149.52, -19.9],
    [145.51, -19.45],
    'University AV Services',
    'Audio Visual Services'
  ),

  // Both restaurants opposite also advertise number 2. Face the separate
  // door bays on the two angled Wheeler Street walls in Guildhall.ts.
  {
    ...shop(
      'w5094872',
      'n655389340',
      'Giggling Squid',
      '2 Wheeler Street · The Old Library',
      [123.99, -39.89],
      [122.78, -43.07],
      'The Old Library, 2 Wheeler Street'
    ),
    pitch: 0.03,
  },
  {
    ...shop(
      'w5094872',
      'n6150961333',
      'Sticks’n’Sushi',
      '2 Wheeler Street · Sticks’n’Sushi',
      [143.42, -53.17],
      [140.97, -55.14],
      'Sticks n Sushi',
      'Sticks and Sushi'
    ),
    pitch: 0.01,
  },
  // Stand south of the last cycle rack, looking back at the signed doors.
  shop(
    'w5094872',
    'n11738448958',
    'Cambridge Tourist Information Centre',
    'The Guildhall · 11 Peas Hill',
    [92.96, -76.83],
    [98.57, -79.55],
    'Tourist Information Centre'
  ),

  // West side of Peas Hill. Both corners of Spalding Hostel have shops.
  shop(
    'w164853890',
    'n301281572',
    'Ark',
    '1–2 Peas Hill',
    [91.41, -58.24],
    [86.9, -58.38],
    '1 Peas Hill',
    '2 Peas Hill'
  ),
  shop('w164853890', 'n301281571', 'Aromi', '3 Peas Hill', [91.84, -54.05], [88.47, -51.84], 'Aromi Peas Hill'),
  shop(
    'w1410529029',
    'n12960833382',
    'BrewBoard',
    '4–5 Peas Hill',
    [94.36, -46.41],
    [90.58, -43.95],
    '4 Peas Hill',
    '5 Peas Hill',
    'BrewBoard Taproom'
  ),
  shop(
    'w134519982',
    'n2946610386',
    'Aromi · Bene’t Street',
    '1 Bene’t Street',
    [85.85, -14.25],
    [86.53, -17.1],
    '1–2 Bene’t Street'
  ),
  shop('w1095395396', 'n2517858366', 'Zizzi', '16 Bene’t Street', [91.3, -15.96], [94.26, -12.97]),

  // Two adjoining north-facing shops on the southern arm of the passage.
  shop(
    'w1095394772',
    'n781636063',
    'Indigo Coffee House',
    '8 St Edward’s Passage',
    [47.31, -65.94],
    [46.13, -61.56],
    'Indigo Coffee'
  ),
  shop(
    'w134519981',
    null,
    'The Haunted Book Shop',
    '9 St Edward’s Passage',
    [44.01, -66.16],
    [42.61, -62.02],
    'The Haunted Bookshop',
    'Sarah Key Books'
  ),

  // Fisher Square. Keep the approach to Guildhall Chambers clear of the
  // betting shop on the long side of the same block in Guildhall Place.
  shop(
    'w1206340007',
    'n127059763',
    'KiKi',
    '1 Guildhall Chambers, Guildhall Place',
    [184.4, -42.1],
    [178.65, -43.2],
    '1 Guildhall Place',
    'KiKi Venue'
  ),
  shop(
    'w5236376',
    'n301281562',
    "Carluccio's",
    '1 Fisher Square',
    [190.87, -45.82],
    [193.96, -39.97],
    'One Fisher Square'
  ),

  // The gifts and friar photographs in BenetStreet.tsx show two separate
  // doors on Bene’t Street. The restaurant is around the corner on the lane.
  {
    ...shop('w134521107', 'n301281576', 'Podarok', '12 Bene’t Street', [67.33, -3.27], [67.3, -0.16]),
    pitch: 0.065,
  },
  {
    ...shop(
      'w134521110',
      'n301281578',
      'SmokeWorks Tap',
      '13 Bene’t Street',
      [60.4, -0.53],
      [61.44, 2.78],
      'Smoke Works Tap',
      'Smokeworks Tap Bar'
    ),
    pitch: 0,
  },
  {
    ...shop(
      'w134521108',
      'n302372002',
      'Smokeworks',
      '2 Free School Lane',
      [61.02, 14.77],
      [63.24, 12.01],
      'Smoke Works',
      'Smokeworks Free School Lane'
    ),
    pitch: 0.035,
  },
]
