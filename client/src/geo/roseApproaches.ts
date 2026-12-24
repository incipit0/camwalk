import { shop } from './shopApproach'

// Outside bend, following the door centres on the retained shopfronts in
// blocks/w1288730353.ts. The mapped nodes are inside the continuous terrace.
// See docs/places/core-shop-approaches.md for shop addresses and exceptions.
const terrace = 'w1288730353'
export const roseApproaches = [
  shop(
    terrace,
    'n4566837190',
    'Neal’s Yard Remedies',
    '1 Rose Crescent',
    [69.76, -251.22],
    [69.72, -254.87],
    'Neal’s Yard'
  ),
  shop(
    terrace,
    'n4566835987',
    'Joseph Cheaney & Sons',
    '3 Rose Crescent',
    [79.13, -251.12],
    [79.87, -254.8],
    'Cheaney',
    'Joseph Cheaney and Sons'
  ),
  shop(
    terrace,
    'n4566835980',
    'Cellini',
    '4 Rose Crescent',
    [83.16, -249.65],
    [85.08, -252.76],
    'Cellini Jewellers'
  ),
  shop(terrace, 'n4566837189', 'Molton Brown', '5 Rose Crescent', [86.44, -246.92], [89.09, -249.78]),
  // The basement bar advertises the whole range. Keep the numbered street
  // shops at 4, 5 and 6 separate from the narrow stair door at 5A.
  shop(
    terrace,
    'n302366787',
    'La Raza',
    '4–6 Rose Crescent · Basement',
    [86.84, -246.59],
    [90.15, -248.35],
    '5A Rose Crescent',
    '4–6 Rose Crescent'
  ),
  shop(terrace, 'n4566835988', 'Jimmy Fairly', '6 Rose Crescent', [87.53, -244.86], [91.03, -246.71]),
  shop(
    terrace,
    'n4566835986',
    'R.M.Williams',
    '7–8 Rose Crescent',
    [92.6, -233.09],
    [96.16, -234.45],
    '7 Rose Crescent',
    '8 Rose Crescent',
    'RM Williams'
  ),
  shop(
    terrace,
    'n302366349',
    "McDonald's",
    '9 Rose Crescent',
    [94.58, -226.64],
    [98.35, -227.65],
    'McDonalds Rose Crescent'
  ),
  shop(
    terrace,
    'n4566837191',
    'Loake',
    '11 Rose Crescent',
    [99.61, -208.8],
    [103.16, -209.76],
    'Loake Shoemakers'
  ),
]
