import { shop } from './shopApproach'
import { trinityApproaches } from './trinityApproaches'
import { trinityUnits } from './trinityUnits'
import { paradeApproaches } from './paradeApproaches'
import { roseApproaches } from './roseApproaches'
import { bridgeApproaches } from './bridgeApproaches'
import { marketApproaches } from './marketApproaches'
import { sidneyApproaches } from './sidneyApproaches'
import { sussexApproaches } from './sussexApproaches'
import { arcadeApproaches, arcadeNodes } from './arcadeApproaches'
import { guildhallApproaches } from './guildhallApproaches'
import { southernApproaches } from './southernApproaches'

// Central storefronts with street-level arrivals. Addresses and
// estimated sight lines are documented in docs/places/core-shop-approaches.md.
export const shopApproaches = [
  ...trinityApproaches,
  ...trinityUnits,
  ...paradeApproaches,
  ...roseApproaches,
  ...bridgeApproaches,
  ...marketApproaches,
  ...sidneyApproaches,
  ...sussexApproaches,
  ...arcadeApproaches,
  ...guildhallApproaches,
  ...southernApproaches,
  // The store and gable centre are offset on the long Sidney Street facade.
  {
    ...shop(
      'w1047150807',
      null,
      'Next',
      '13–15 Sidney Street',
      [224.12, -221.27],
      [230.96, -224.58],
      'Next Sidney Street',
      '13 Sidney Street',
      '14 Sidney Street',
      '15 Sidney Street'
    ),
    pitch: 0.22,
  },
  // The shop unit wraps the corner of the Joshua Taylor Building. Preserve
  // 59 Sidney Street for the building, and Unit B for Superdrug.
  shop(
    'w1099846442',
    'n2382422542',
    'Pizza Pilgrims',
    'Unit A, 59 Sidney Street',
    [205.69, -239.9],
    [203.97, -244.91],
    'Pizza Pilgrims Cambridge'
  ),
  shop('w1288730363', 'n2382449978', 'Scribbler', '2 Market Street', [198.81, -238.74], [197.29, -242.44]),
  // The photographed east wall in trinityShops.ts includes both 17 and 18 on w1288648574.
  shop(
    'w1288730364',
    'n2379150441',
    'Astrid & Miyu',
    '9 Trinity Street',
    [47.68, -263.08],
    [52.08, -261.93],
    'Astrid and Miyu'
  ),
  shop('w1288648582', 'n302359381', 'Hobbsons', '15 Trinity Street', [50.7, -298.92], [54.81, -298.9]),
  shop(
    'w1288648581',
    'n2379150452',
    'The Ivy',
    '16 Trinity Street',
    [49.93, -305.79],
    [54.3, -306.35],
    'Ivy Cambridge Brasserie'
  ),
  shop(
    'w1288648574',
    'n12303137621',
    'Permit Room',
    '17 Trinity Street',
    [49.28, -312.39],
    [53.37, -313.09],
    'Dishoom Permit Room'
  ),
  shop('w1288648574', 'n2379150456', 'Cubitts', '18 Trinity Street', [48.31, -317.42], [52.48, -317.95]),
  shop('w1288648573', 'n2379150434', 'Toast', '19 Trinity Street', [47.43, -324.25], [51.96, -325.14]),

  // West side of Sidney Street. NorthSidney.tsx splits 53 and 54 at 39% of the return.
  shop('w1288648567', 'n2382422540', 'Lakeland', '52 Sidney Street', [193.17, -303.47], [189.7, -300.31]),
  shop('w1288648590', 'n1196867252', 'Ryman', '53 Sidney Street', [198.96, -293.16], [195.02, -291.8]),
  shop(
    'w1288648590',
    'n847875743',
    'Blank Street',
    '54 Sidney Street',
    [201.11, -286.35],
    [197.16, -285.09],
    'Blank Street Coffee'
  ),

  // Use BenetStreet.tsx for the projecting shopfronts. The other gelato counter
  // is south-east facing on All Saints' Passage. Keep the short name on Bene't.
  shop(
    'w149032883',
    null,
    'The Bath House',
    '3 Bene’t Street',
    [72.09, -5.41],
    [70.31, -9.18],
    'Bath House pub'
  ),
  shop(
    'w134519866',
    'n301281580',
    "Jack's Gelato",
    '6 Bene’t Street',
    [49.1, 6.68],
    [48.1, 2.78],
    'Jack’s Gelato Bene’t Street'
  ),
  shop(
    'w965378226',
    'n2384369070',
    "Jack's Gelato · All Saints’ Passage",
    '7 All Saints’ Passage',
    [104.19, -418.8],
    [102.45, -421.11],
    'Jack’s Gelato All Saints'
  ),

  // The main entrance on Peas Hill is n1643402550. The building was also
  // searchable under its address, previously sending walkers to its centre.
  shop('w151527568', 'n2538127975', 'The Pint Shop', '10 Peas Hill', [104.24, -29.17], [106.19, -25.45]),
  shop(
    'w134387879',
    'n302369259',
    'The Senate',
    '1 St Mary’s Passage',
    [37.77, -121.79],
    [37.99, -117.27],
    'Senate Bistro'
  ),
  shop('w1080560696', 'n4510848038', 'Sahara', '3 St Mary’s Passage', [49.32, -123.56], [50.08, -119.22]),
  shop(
    'r2196957',
    'n4510848037',
    'Iris & Violet',
    '4 St Mary’s Passage',
    [56.39, -124.98],
    [57.2, -120.5],
    'Iris and Violet'
  ),

  // The seven bays on w137017433 follow the block renderer. Le Creuset and
  // Freckleface already have street views. Keep both names mapped to no. 17
  // searchable without putting a second pin in the enclosed courtyard.
  shop('w137017433', 'n4566835982', 'Dulcis', '12 Rose Crescent', [101.35, -208.62], [97.37, -207.52]),
  shop('w137017433', 'n2379150437', "L'Occitane", '13 Rose Crescent', [99.69, -214.38], [95.76, -213.32]),
  shop(
    'w137017433',
    'n4566835985',
    'Jo Malone',
    '14 Rose Crescent',
    [97.94, -220.14],
    [94.15, -219.13],
    'Jo Malone London'
  ),
  shop(
    'w137017433',
    'n9810950117',
    'The Department of Magical Gifts',
    '17 Rose Crescent',
    [63.97, -254.18],
    [63.36, -250.53],
    'Once Upon a Time'
  ),
  shop(
    'w137017433',
    'n2379150458',
    'The Little Gift Shop on the Corner',
    '18 Rose Crescent',
    [53, -255.3],
    [53.44, -252.1],
    'Little Gift Shop'
  ),

  // South side of King Street. The Cheesemonger operates within d'Arry's.
  shop('w1038002874', 'n1832287956', '13 Weeks', '2 King Street', [276.28, -362.71], [278.18, -358.87]),
  shop(
    'w1037990957',
    'n20922173',
    "d'Arry's",
    '2–4 King Street',
    [284.12, -367.49],
    [285.77, -363.85],
    'd’Arry’s Wine Bar',
    '4 King Street'
  ),
  shop(
    'w1037990957',
    'n12051094296',
    'The Cheesemonger',
    '2–4 King Street · d’Arry’s',
    [292.96, -369.96],
    [293.86, -365.76],
    'Cheesemonger King Street'
  ),
  shop(
    'w1476229095',
    'n13332019937',
    'The Handsome Prince',
    '6–8 King Street',
    [302.8, -372.32],
    [303.21, -367.09],
    '6 King Street',
    '8 King Street'
  ),
  shop(
    'w1476229095',
    'n13332019936',
    'Kimchili',
    '10–12 King Street',
    [312.53, -372.48],
    [312.75, -368.08],
    '10 King Street',
    '12 King Street'
  ),
  shop(
    'w1476229095',
    'n9560646352',
    'Corpus Gallery',
    '14–16 King Street',
    [320.83, -372.08],
    [320.82, -368],
    '14 King Street',
    '16 King Street'
  ),

  // The mapped stall is under the roof, with Frank's Burgers blocking its
  // south end. Use the west edge of the roof and face the counter at eye level.
  {
    ...shop(
      'w400160684',
      'n2712508021',
      "Coe's Fruit and Juice stall",
      'Market Square · East aisle',
      [119.78, -133.8],
      [121.17, -133.97],
      "Coe's Fruit"
    ),
    pitch: 0,
  },
]

export const shopNodes: Record<string, string> = {
  ...Object.fromEntries(shopApproaches.flatMap(({ node, name }) => (node ? [[node, name]] : []))),
  ...arcadeNodes,
  // The same salon at 8 Sussex Street has a second POI behind its entrance.
  n13630126403: 'Riccirizzo',
}

// Redirect arbitrary indoor pins only for these single-street footprints.
// The Blue Boar accommodation overlaps the Trinity Street shops. Other
// mixed blocks also contain unrelated addresses or open onto another street.
const singleFrontage = new Set([
  'w1047150807',
  'w1288730363',
  'w1288730364',
  'w1288648567',
  'w1288648590',
  'w149032883',
  'w151527568',
  'w134387879',
  'w1080560696',
  'w1038002874',
  'w1037990957',
  'w400160677',
  'w400160686',
  'w131662342',
  'w134519981',
  'w1095394772',
  'w136330934',
  'w136330937',
  'w1212210960',
  'w1212210962',
  'w1212210963',
  'w1212210964',
])
export const shopFootprints = shopApproaches.filter((site) => singleFrontage.has(site.id))
