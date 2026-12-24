import { shop } from './shopApproach'

// The college ranges contain shops, rooms and private stairs. Bind only the
// shop nodes and their street fronts. See docs/places/sussex-approaches.md.
const harrington = 'w13863738'
const sussex = 'w147456536'
const southCourt = 'w147456534'
const hobsonEast = 'w1038002873'

export const sussexApproaches = [
  // From Sidney Street towards Hobson Street, under the south gallery.
  shop(
    'w135595261',
    'n4566835979',
    'Cambridge Leather Bags',
    '1 Sussex Street',
    [218.24, -289.1],
    [221.17, -286.68]
  ),
  shop(
    harrington,
    'n4566835983',
    'Clinica',
    '3–4 Sussex Street',
    [237.08, -299.35],
    [240.08, -296.93],
    '3 Sussex Street',
    '4 Sussex Street',
    'Clinica Aesthetics & Wellbeing'
  ),
  shop(
    harrington,
    'n4566837196',
    'Dogfish',
    '5–7 Sussex Street',
    [242.93, -306.32],
    [244.61, -302.64],
    '5 Sussex Street',
    '6 Sussex Street',
    '7 Sussex Street'
  ),
  // The second hairdresser node across the party wall has no street
  // address. Both spellings lead here, clear of the gallery column.
  shop(
    harrington,
    'n4566837193',
    'Riccirizzo',
    '8 Sussex Street',
    [247.18, -310.5],
    [249.81, -309],
    'Riccrizzo',
    'Ricci Rizzo',
    'Ricci Rizzo Hair'
  ),
  shop(
    sussex,
    'n4566837194',
    'Robert Graham',
    '9 Sussex Street',
    [247.31, -313.78],
    [251.16, -312.86],
    'Robert Graham 1874'
  ),
  // Aim at the exposed side of the café door. The rendered bridge pier
  // overlaps its centre even though the collision mesh leaves this clear.
  shop(
    sussex,
    'n302362943',
    'Tatties',
    '10–11 Sussex Street',
    [248.25, -327.67],
    [251.78, -326.25],
    'Tatties Café',
    '10 Sussex Street',
    '11 Sussex Street'
  ),

  // Back along the north side. Keep 13 and 14 on opposite sides of the
  // bridge despite the old Millers Music sign in EastFrontages.ts.
  shop(
    'w147456505',
    'n12051094283',
    'Roundhouse',
    '12 Sussex Street',
    [257.5, -336.57],
    [254.49, -338.99],
    'Roundhouse Design'
  ),
  shop(
    southCourt,
    'n12762437686',
    'Lucy & Yak',
    '13 Sussex Street',
    [252.23, -332.5],
    [250.8, -334.4],
    'Lucy and Yak'
  ),
  shop(
    southCourt,
    'n2204920901',
    'Millers Music',
    '14 Sussex Street · Former showroom',
    [246.81, -323.93],
    [244.18, -326.02],
    '14 Sussex Street'
  ),
  shop(
    southCourt,
    'n4566837195',
    'Trotter & Deane',
    '15–16 Sussex Street',
    [237.48, -311.39],
    [234.5, -313.75],
    'Trotter and Deane',
    '15 Sussex Street',
    '16 Sussex Street'
  ),
  shop(
    southCourt,
    'n9629156934',
    'Bravissimo',
    '17–19 Sussex Street',
    [231.3, -303.61],
    [228.32, -305.98],
    '17 Sussex Street',
    '18 Sussex Street',
    '19 Sussex Street'
  ),
  shop(
    southCourt,
    'n4566835978',
    'Cambridge Framing Centre',
    '20 Sussex Street',
    [225.12, -295.84],
    [222.14, -298.21]
  ),

  // West footway on Hobson Street. The first two shop bays face east.
  shop(
    sussex,
    'n9629181510',
    'Arthan',
    '29 Hobson Street',
    [270.21, -289.61],
    [268.12, -289.12],
    'Arthan Furniture'
  ),
  shop(sussex, 'n9629181512', 'Tattoo Crazy', '31 Hobson Street', [268.47, -296.88], [266.42, -296.4]),

  // The east footway narrows towards King Street. Face both signs from
  // the wider pavement opposite, keeping the salon separate at no. 44.
  shop(
    hobsonEast,
    'n2769372691',
    'Lei Yue Mun Restaurant 鯉魚門',
    '42 Hobson Street',
    [259.37, -335.36],
    [267.66, -337.6],
    'Lei Yue Mun',
    'Lei Yue Mun Restaurant',
    '鯉魚門',
    '40–42 Hobson Street'
  ),
  shop(
    hobsonEast,
    'n9629181509',
    'Reeds',
    '44 Hobson Street',
    [257.76, -345.63],
    [264.97, -347.58],
    'Reeds Hair'
  ),
]
