import type { Vec2 } from './index'
import blocks from './blockViews.json'

// The catalogue gives each building a primary camera. Four Green Street
// footprints have several distinct doors and need independent approaches.
function shop(
  id: string,
  name: string,
  number: number,
  pos: Vec2,
  view: Vec2,
  pitch: number,
  ...aliases: string[]
) {
  return { id, name, pos, view, pitch, aliases: [number + ' Green Street', ...aliases] }
}
export const greenShops = [
  shop('w1288644219', 'Laird Hatters', 4, [146.3, -315.64], [144.13, -319.35], 0.18, 'Laird'),
  shop('w1288644219', 'Oliver Brown', 5, [142.14, -313.21], [139.97, -316.92], 0.18),
  shop(
    'w1288644223',
    'Cambridge Gin Laboratory',
    10,
    [123.34, -302.2],
    [121.13, -305.89],
    0.166,
    'Gin Lab',
    'Cambridge Gin Lab'
  ),
  shop('w1288644221', 'Wex Photo Video', 11, [117.83, -298.85], [115.58, -302.52], 0.185, 'Wex', 'Wex Photo'),
  shop('w1288648570', 'Goldrush Vintage', 15, [100.1, -288.1], [97.88, -291.87], 0.169, 'Goldrush'),
  shop(
    'w1288648570',
    'Cloud & Co Hairdressers',
    14,
    [104.8, -290.7],
    [102.77, -294.46],
    0.181,
    'Cloud and Co',
    'Cloud & Co'
  ),
]
export const greenFronts = [
  ...blocks.filter(
    (b) =>
      b.id.startsWith('w128864') &&
      [b.name, ...b.aliases].some((label) => /^\d.* (?:Green|Trinity) Street$/.test(label))
  ),
  ...greenShops,
]
export const greenAddresses = Object.fromEntries(
  greenFronts.flatMap(({ name, aliases }) => {
    if (/^\d/.test(name)) return []
    const address = aliases
      .filter((a) => /^\d.* (?:Green|Trinity) Street$/.test(a))
      .sort((a, b) => b.length - a.length)[0]
    return address ? [[name, address]] : []
  })
)
