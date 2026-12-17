import type { Vec2 } from './index'
import blocks from './blockViews.json'

// An OSM business node can sit deep inside a shopping centre and several
// addresses can share a wall. Bind each node to the actual street entrance.
export const andrewNodes: Record<string, string> = {
  n301281540: 'The Cambridge Building Society',
  n301281538: 'KFC',
  n2052661952: 'Rudy’s Pizza Napoletana',
  n2052661953: 'Clamp Optometrists',
  n2052661951: 'Xing Fu Tang',
  n2052661950: 'Barclays',
  n301281533: 'Cambridge Magistrates’ Court',
  n301281529: 'UNIQLO',
  n301281537: 'Metro Bank',
  n301281536: 'H&M',
  n301281535: 'Zara',
  n1618950641: 'HSBC UK',
  n1618950672: 'Milano',
  n301281531: 'Santander',
  n20922150: 'Cambridge Central Post Office',
}
function front(
  id: string,
  name: string,
  num: string,
  pos: Vec2,
  view: Vec2,
  pitch: number,
  ...other: string[]
) {
  const address = /^\d+(–\d+)?$/.test(num) ? num + ' St Andrew’s Street' : num
  return { id, name, pos, view, pitch, aliases: [address, ...other] }
}
export const andrewShops = [
  front(
    'w274090660',
    'The Cambridge Building Society',
    '4',
    [327.01, -96.79],
    [321.67, -94.11],
    0.2142,
    'Cambridge Building Society'
  ),
  front('w1039074774', 'Clamp Optometrists', '7', [336.54, -76.74], [331.48, -74.27], 0.1895, 'Clamp'),
  front('w4273290', 'H&M', '68', [337.03, -86.22], [343.93, -89.34], 0.2321, 'H and M'),
  front(
    'w4273290',
    'Metro Bank',
    '1 Christ’s Lane',
    [334.1, -97.64],
    [340.85, -101.09],
    0.2042,
    'Metro Bank St Andrew’s Street'
  ),
  front('w1039073567', 'Milano', '62', [353.81, -53.35], [358.93, -56.19], 0.3014),
  front('w1039073567', 'Santander', '60', [356.1, -45.14], [362.95, -48.95], 0.2136),
  front('w1039073567', 'St Andrew’s House', '59', [362.54, -39.24], [366.96, -41.71], 0.2716),
  front(
    'w1039073567',
    'Cambridge Central Post Office',
    '57–58',
    [364.71, -30.97],
    [370.98, -34.47],
    0.2126,
    'Central Post Office',
    '57 St Andrew’s Street',
    '58 St Andrew’s Street'
  ),
  front('w1039073567', 'Wendy’s', '56', [371.46, -19.33], [380.7, -24.15], 0.1495),
  front(
    'w273015950',
    'UNIQLO',
    'Grand Arcade · SU31–33',
    [362.23, -40.67],
    [351.59, -35.96],
    0.254,
    'UNIQLO Grand Arcade',
    'UNIQLO Cambridge'
  ),
  front(
    'w273015950',
    'Grand Arcade',
    'St Andrew’s Street entrance',
    [366.45, -28.58],
    [358.36, -24.06],
    0.203,
    'Grand Arcade entrance',
    'Grand Arcade St Andrew’s Street'
  ),
]
export const andrewFronts = [
  ...blocks.filter((b) => b.aliases.some((a) => /^\d.* St Andrew’s Street$/.test(a))),
  ...andrewShops,
]
export const andrewAddresses = Object.fromEntries(andrewFronts.map((s) => [s.name, s.aliases[0]]))
