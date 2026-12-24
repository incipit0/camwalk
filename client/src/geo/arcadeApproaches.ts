import type { EntranceView, SharedEntrance } from './indoorStops'
import { shop } from './shopApproach'

// The hotel extends over Lion Yard. Both mapped names lead to one lobby,
// set back from Guildhall Street. See docs/places/arcade-approaches.md.
const hotel = 'Premier Inn - Cambridge City Centre'
export const arcadeNodes = { n498627149: hotel, n12542727631: hotel }

export const arcadeApproaches = [
  // The access to Lion House (w1430545687) meets a solid upper-storey
  // outline. Stop on w137152218, looking towards the recessed entrance.
  shop(
    'w40937938',
    'n13149447005',
    'BPP',
    'Lion House · Lion Yard',
    [275.6, -123.8],
    [266.85, -123.64],
    'Lion House',
    'BPP University',
    'BPP Cambridge',
    'BPP University Cambridge'
  ),
  // Lower-ground cycle park entrance n12656779316, north of the car ramp.
  shop(
    'w5236376',
    'n10314003652',
    'Primo Cycles - Grand Arcade',
    '10 Corn Exchange Street',
    [193.76, -7.03],
    [196.68, -9],
    'Primo Cycles',
    'Primo Cycles Cambridge'
  ),
  // West side of St Andrew’s Street, beyond the main arcade entrance.
  // The café spans nos. 19 and 20. Its mapped door is on no. 20.
  shop(
    'w1212210960',
    'n2052643524',
    'Caffè Nero · St Andrew’s Street',
    '19–20 St Andrew’s Street',
    [369.15, -10.89],
    [365.75, -9.19],
    '19 St Andrew’s Street',
    '20 St Andrew’s Street',
    'Cafe Nero St Andrew’s Street',
    'Caffè Nero Grand Arcade'
  ),
  shop(
    'w1212210964',
    'n9568018493',
    'Moana Poké',
    '21 St Andrew’s Street',
    [372.92, -4],
    [369.39, -2.13],
    'Moana Poke Bowls'
  ),
  shop(
    'w1212210963',
    'n2052643523',
    'Bloom Juice Co.',
    '22 St Andrew’s Street',
    [376.05, 2.04],
    [372.79, 3.99],
    'Bloom Juice'
  ),
  shop(
    'w1212210962',
    'n2779090721',
    'Clarins Skin Spa',
    '24 St Andrew’s Street',
    [381.43, 11.71],
    [378.02, 13.38],
    'Clarins'
  ),
  // Use the arch closest to the mapped bar, east of the Hilton portico.
  shop(
    'w40939407',
    'n11417917790',
    'Bar -OH',
    '20 Downing Street · Bar entrance',
    [322.44, 80.8],
    [321.04, 77.31],
    'Bar OH Cambridge'
  ),
]

export const arcadeGates: EntranceView[] = [
  {
    id: 'w274090660',
    name: 'Post Office Terrace arch',
    address: 'Beside 4 St Andrew’s Street',
    pos: [323.02, -100.39],
    view: [318.9, -98.37],
    pitch: 0.09,
    aliases: ['Post Office Terrace entrance'],
  },
]

export const arcadeIndoor: SharedEntrance[] = [
  {
    entrance: 'Grand Arcade',
    address: 'Grand Arcade · Level 2 via St Andrew’s Street',
    rooms: [['n14028804623', 'Photo-Me Grand Arcade', 'Photo-Me level 2', 'Photo-Me Grand Arcade level 2']],
  },
  {
    entrance: 'Grand Arcade',
    address: 'Grand Arcade · Ground floor via St Andrew’s Street',
    rooms: [['n14028804624', 'Photo-Me ground floor', 'Photo-Me level 0']],
  },
  {
    entrance: 'Post Office Terrace arch',
    address: 'Post Office Terrace arch · St Andrew’s Street',
    rooms: [['w273016497', 'Cambridge Telephone Exchange', 'Central Telephone Exchange']],
  },
]
