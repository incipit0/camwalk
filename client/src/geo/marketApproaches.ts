import { shop } from './shopApproach'

// Exterior stops in the local market model. See docs/places/market-approaches.md
// for the shared addresses, photo sources and estimated frontage positions.
export const marketApproaches = [
  // North side of the square, along the bend in MarketPhoto.tsx.
  shop(
    'w13864148',
    'n298290452',
    "GAIL's",
    '20–21 Market Hill',
    [72.83, -173.52],
    [71.82, -177.54],
    '20 Market Hill',
    '21 Market Hill',
    'GAIL’s Market Hill',
    'GAIL’s Bakery Market Hill'
  ),
  // The second bay from the west is the gap between the watch displays.
  shop(
    'w13864148',
    'n1618950664',
    'Mappin & Webb',
    '17 Market Hill',
    [85.71, -177.61],
    [84.14, -181.41],
    '17–18 Market Hill',
    '18 Market Hill',
    'Mappin and Webb'
  ),

  // Across the square, use the signed entrance on the southern half of
  // 3–4. The Popeyes node itself lies in the adjoining no. 4 (w1211948490).
  shop(
    'w1211948489',
    'n2382470246',
    'Popeyes',
    '3–4 Market Hill',
    [134.1, -144.64],
    [138.57, -145.3],
    '3 Market Hill',
    '4 Market Hill',
    'Popeyes Louisiana Kitchen'
  ),
  // The middle opening of the photographed no. 2 is just north of
  // Stazione’s narrow door on the adjoining corner building.
  shop(
    'w1211948488',
    'n2382470244',
    'Lululemon',
    '2 Market Hill',
    [135.33, -137.94],
    [139.54, -138.49],
    'Lulu Lemon',
    'Lululemon Market Hill'
  ),
  shop(
    'w1211948487',
    'n2382470231',
    'Stazione',
    '1 Market Hill',
    [135.79, -133.49],
    [140.03, -133.63],
    '2A Market Hill',
    'Stazione Restaurant'
  ),

  // West side. Angle towards the corner bay at St Mary’s Passage to
  // keep the neighbouring Anthropologie fascia out of the centre.
  shop(
    'r2196957',
    'n2156131687',
    'Hugo Boss',
    '30 Market Hill',
    [85.85, -122.47],
    [83.33, -123.75],
    'BOSS Market Hill'
  ),
  shop(
    'r2196957',
    'n2379168671',
    'Anthropologie',
    '31–33 Market Hill',
    [87.91, -115.31],
    [84.32, -114.91],
    '31 Market Hill',
    '32 Market Hill',
    '33 Market Hill'
  ),

  // Two faces of the bend in Market Passage. Mash faces Town and Gown.
  shop('w1288730359', 'n302365014', 'Ta Bouche', '10–15 Market Passage', [160.42, -249.02], [162.54, -249.89]),
  shop(
    'w1288730359',
    'n2382425586',
    'Mash',
    '15 Market Passage',
    [168.12, -265.34],
    [168.95, -263.13],
    'Mash Cambridge',
    'Mash nightclub'
  ),

  // Architecture.ts renders hatches on both long sides of each van.
  // Face the outer counters at eye level, clear of the covered aisles.
  {
    ...shop(
      'w400160677',
      null,
      'Trailer of Life',
      'Market Square · Market Street end',
      [113.19, -190.86],
      [114.5, -188.15],
      'Van of Life'
    ),
    pitch: 0,
  },
  {
    ...shop(
      'w400160686',
      null,
      "Frank's Burgers",
      'Market Square · Guildhall end',
      [124.69, -124.63],
      [124.4, -127.63],
      'Uncle Frank’s',
      'Van of Death'
    ),
    pitch: 0,
  },
]
