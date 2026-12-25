import assert from 'node:assert/strict'
import { test } from 'node:test'
import { region } from '../../client/src/geo/region'
import type { Kit } from '../../client/src/three/kit'
import { paintGarden } from '../../client/src/three/regional/homeGarden'
import { planHomes } from '../../client/src/three/regional/homePlan'
import type { HomeChange } from '../../client/src/three/regional/homeTypes'

const langham = region.roads.find((f) => f.id === 'w4196885')!
/** Colours of everything drawn in front of a pair on Langham Road, in order. */
function gardens(change: HomeChange) {
  const plans = planHomes([
    {
      way: langham,
      row: {
        type: 'baySemi',
        edge: 3,
        ...change,
        homes: [
          ['w172788330', 'L'],
          ['w172927395', 'R'],
        ],
      },
    },
  ])
  return plans.map((plan) => {
    const tints: string[] = []
    const k = {
      at: (_x: number, _y: number, _z: number, _yaw: number, paint: () => void) => paint(),
      box: (...a: (number | string)[]) => tints.push(a[6] as string),
      tri: (...a: unknown[]) => tints.push(a[3] as string),
      convexGround: (_: unknown, _y: number, tint: string) => tints.push(tint),
    }
    paintGarden(k as unknown as Kit, plan)
    return tints
  })
}

test('A front wall takes the brick it is given, and every other home keeps the one picked by ID', () => {
  const plain = gardens({ garden: 'wall' })
  assert.ok(plain.every((tints) => tints.some((t) => /^(stock|brick):/.test(t))))
  const [red, pale] = (['brick:#8d6351', 'gault:#ab9e7a'] as const).map((gardenWall) =>
    gardens({ garden: 'wall', gardenWall })
  )
  for (const tints of red)
    assert.ok(tints.some((t) => t.startsWith('brick:')) && !tints.includes('stock:#fff3dc'))
  for (const tints of pale) assert.ok(tints.some((t) => t.startsWith('stock:')))
  assert.notDeepEqual(red, pale)
  // Named without a wall it changes nothing.
  assert.deepEqual(gardens({ garden: 'hedge', gardenWall: 'brick' }), gardens({ garden: 'hedge' }))
  assert.throws(() => gardens({ gardenWall: 'stone:#ffffff' as never }), /gardenWall cannot be/)
})
