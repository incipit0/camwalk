import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  annotations,
  hitPlace,
  physicalPosition,
  regionalSites,
  type Category,
} from '../../client/src/geo/mapLabels'
import { resolveWaypoint } from '../../client/src/geo/walkingRoute'

test('The map directory distinguishes authored entrances from their neighbours', () => {
  const directory = new Map(regionalSites.map(({ name, category }) => [name, category]))
  const expected: Record<Category, string[]> = {
    Sights: ['The Museum of Cambridge', 'Cheddars Lane chimney', 'Cambridge Junction'],
    Colleges: ['William Gates Building', 'Physics of Medicine', 'Maxwell Centre', 'High Court', 'Tribunal'],
    Streets: ['The Fen Causeway'],
    Shops: ['Al-Amin', 'Taank Optometrists', 'Sainsbury’s Eddington', 'Sainsbury’s Local · Station Square'],
    Food: [
      'The Tivoli',
      'The Boathouse',
      'Restaurant 22',
      "Fancett's",
      '3 Station Square',
      'Caffè Nero · Station Square',
      'Greggs · Station Square',
      'Wasabi · Station Square',
      'Pret A Manger · Station Square',
    ],
    Services: [
      'William Gates Building cycle park',
      'Cambridge Leisure Park car park',
      'One Station Square',
      '4 Station Square',
      '94A Mill Road',
      'Pure Living',
    ],
  }
  for (const [category, names] of Object.entries(expected))
    for (const name of names) assert.equal(directory.get(name), category, name)
})

test('Search aliases lead to clickable map pins under the matching filter', (t) => {
  // Node has no Path2D. Exercise the real label placement and hit boxes.
  if (typeof Path2D === 'undefined') {
    Object.defineProperty(globalThis, 'Path2D', { value: class {}, configurable: true })
    t.after(() => {
      Reflect.deleteProperty(globalThis, 'Path2D')
    })
  }
  const noop = () => {}
  const canvas = {
    measureText: (label: string) => ({ width: label.length * 7 }),
    save: noop,
    restore: noop,
    translate: noop,
    rotate: noop,
    fillText: noop,
    strokeText: noop,
    beginPath: noop,
    arc: noop,
    fill: noop,
    stroke: noop,
  } as unknown as CanvasRenderingContext2D
  for (const [query, filter] of [
    ['Museum of Cambridge', 'Sights'],
    ['Bridge Street Medical Centre', 'Services'],
    ['Emmanuel College Chapel', 'Sights'],
    ['Centre for Physics of Medicine', 'Colleges'],
    ['High Court', 'Colleges'],
    ['Long Court', 'Colleges'],
    ['Herschel Court', 'Colleges'],
    ['Tunwells Court', 'Colleges'],
    ['Cobble Court', 'Colleges'],
    ['West Court', 'Colleges'],
    ['Halfmoon Steps', 'Colleges'],
    ['Trinity Cloisters', 'Colleges'],
    ['Tribunal', 'Colleges'],
    ['Fen Causeway', 'Streets'],
    ['Restaurant Twenty-Two', 'Food'],
    ['Gails Station Square', 'Food'],
    ['Sainsburys Station Square', 'Shops'],
    ['Eddington Sainsburys', 'Shops'],
  ] as const) {
    const stop = resolveWaypoint(query)
    assert.ok(stop, query)
    const [x, z] = physicalPosition(stop)
    const view = { x, z, width: 973, height: 720, scale: 4.4 }
    const atPin = (category: Category) =>
      hitPlace(annotations(canvas, view, false, [], [], category), [view.width / 2, view.height / 2])
    assert.equal(atPin(filter)?.name, stop.name, query)
    assert.notEqual(atPin(filter === 'Food' ? 'Shops' : 'Food')?.name, stop.name, query)
  }
})
