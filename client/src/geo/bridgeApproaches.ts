import { shop } from './shopApproach'

// Keep the threshold in frame on these narrow streets.
const levelShop = (...args: Parameters<typeof shop>) => ({ ...shop(...args), pitch: 0 })

export const lilacRose = levelShop(
  'w1288738590',
  'n2384364515',
  'Lilac Rose',
  '71 Bridge Street',
  [106.8, -441.6],
  [104.11, -438.985]
)

// Exterior stops on the two sides of Bridge Street and the north side of
// All Saints’ Passage. See docs/places/bridge-approaches.md for the estimated bays.
export const bridgeApproaches = [
  // North-east side, on either side of the bend in the same frontage.
  levelShop(
    'w965378225',
    'n2384354588',
    'Soho Fine Art',
    '3 Bridge Street',
    [116.4, -428.4],
    [116.73, -431.66]
  ),
  levelShop(
    'w965378225',
    'n2384354592',
    'Seven Wolves',
    '4 Bridge Street',
    [109.2, -436.8],
    [110.02, -440.63],
    'Sevenwolves',
    'Sevenwolves Menswear'
  ),

  // South-west side. No. 71 overlaps the St John’s range w263621282.
  lilacRose,
  levelShop('w965378226', 'n2384364519', 'Pure Source', '72 Bridge Street', [108, -438], [107.22, -434.63]),
  levelShop(
    'w965378226',
    'n2384364510',
    'Serena Jewellery',
    '73 Bridge Street',
    [112.8, -432],
    [109.07, -432.03],
    'Serena Jewellers'
  ),

  // The surgery opens onto the passage. Nos. 4–6 face Whewell’s Court
  // on the return of the same building as Serena and Jack’s Gelato.
  levelShop(
    'w965378230',
    'n2384369054',
    'Bridge Street Medical Centre',
    '2 All Saints’ Passage',
    [86.4, -404.4],
    [82.44, -405.16]
  ),
  levelShop(
    'w965378226',
    'n1248007975',
    'The Cambridge Cheese Company',
    '4 All Saints’ Passage',
    [90, -408],
    [89.96, -411.77],
    '4A All Saints’ Passage'
  ),
  levelShop(
    'w965378226',
    'n2384369077',
    'Prohibido',
    '5 All Saints’ Passage',
    [94.8, -411.6],
    [95.38, -415.82],
    'Prohibido Lingerie'
  ),
  levelShop(
    'w965378226',
    'n2384369060',
    "Grace's Accessories",
    '6 All Saints’ Passage',
    [99.6, -415.2],
    [99.77, -419.11]
  ),
]
