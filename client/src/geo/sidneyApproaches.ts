import type { EntranceView } from './indoorStops'
import { shop } from './shopApproach'

// The former cinema fronts Hobson Street. Look across from the east
// pavement to the boarded central bay, clear of the passage to its north.
export const sidneyGates: EntranceView[] = [
  {
    id: 'w1047150810',
    name: 'Central Cinema',
    address: '21 Hobson Street · Former cinema',
    pos: [283.2, -264.84],
    view: [273.015, -263.51],
    pitch: 0.343,
    aliases: ['21 Hobson Street', 'Former Central Cinema', 'Gala Bingo Club', 'Gala Bingo Hall'],
  },
]

// The shopfronts on the college blocks have their own doors. Keep the
// college entrances separate. See docs/places/sidney-approaches.md for the bays.
export const sidneyApproaches = [
  // The club shares the Waterstones footprint. Its approach is the north
  // opening, across the bookshop from Hobson's Passage.
  shop(
    'w135595983',
    'n2382441505',
    'Vinyl',
    '22A Sidney Street',
    [208.71, -266.28],
    [212.73, -265.88],
    'Vinyl nightclub',
    'Vinyl Cambridge'
  ),
  // The two corner doors face into the mouth of Sussex Street.
  shop(
    'w135595261',
    'n2382441512',
    'Finisterre',
    '23–24 Sidney Street',
    [204.61, -277.54],
    [209.32, -277.67],
    '23 Sidney Street',
    '24 Sidney Street'
  ),
  shop('w147456518', 'n302362884', 'Ecco', '25 Sidney Street', [210.11, -281.18], [209.86, -284.28]),
  shop(
    'w147456518',
    'n847875750',
    'Bubble Pop',
    '26–27 Sidney Street',
    [199.82, -291.28],
    [202.23, -293.5],
    '26 Sidney Street',
    '27 Sidney Street'
  ),
  shop('w147456518', 'n2382441516', 'Oxfam Bookshop', '28 Sidney Street', [194.81, -301.24], [197.56, -303.12]),
  shop('w147456518', 'n2382441502', 'Premier Travel', '29 Sidney Street', [193.03, -305.59], [196.14, -306.07]),
  shop(
    'w147456518',
    'n1810137283',
    'Little Cambridge',
    '30 Sidney Street',
    [190.11, -309.58],
    [193.61, -311.28]
  ),

  // West side, from the Blue Boar row to the Green Street corner.
  shop(
    'w13864475',
    'n14431244101',
    'Cafe No33',
    '35 Sidney Street',
    [142, -388.86],
    [138.25, -386.93],
    'Cafe No 33',
    'No 33'
  ),
  shop('w13864475', 'n12394137312', 'Trespass', '36 Sidney Street', [147.93, -376.94], [144.33, -375.09]),
  shop('w13864475', 'n634995997', 'Fopp', '37 Sidney Street', [152.51, -367.71], [149.59, -364.83]),
  shop(
    'w13864475',
    'n847877424',
    'Cavani',
    '38 Sidney Street',
    [155.27, -363.9],
    [151.67, -361.21],
    'House of Cavani'
  ),
  shop('w13864475', 'n2382422539', 'Soctopus', '41 Sidney Street', [158.33, -358.35], [154.92, -356.16]),
  shop(
    'w1288648576',
    'n1937767001',
    'The Edinburgh Woollen Mill',
    '47 Sidney Street',
    [177.95, -327.06],
    [174.36, -325.06],
    'EWM'
  ),
  shop(
    'w1288648584',
    'n2382422543',
    'T4 Tea For U',
    '50 Sidney Street',
    [185.54, -312.88],
    [182.19, -311.02],
    'T4',
    'T4 Tea For You'
  ),
]
