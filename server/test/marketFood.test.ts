import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Box3, Vector3 } from 'three'
import { marketItem, marketStalls } from '@camwalk/shared'
import { servingCue } from '../../client/src/audio/servingSound'
import { dispose, present } from '../../client/src/three/Characters'

test('Every market order fits the hand, uses the correct motion and draws as a single mesh', (t) => {
  const motions = { juice: undefined, coffee: undefined, bakery: 'pastry', grill: 'burger', wraps: 'wrap' }
  const palm = new Vector3(0.09, 0, 0)
  const seen = new Set<string>()
  for (const stall of marketStalls) {
    if (seen.has(stall.kind)) continue
    seen.add(stall.kind)
    const colours = stall.dishes.map((dish) => {
      const item = marketItem(stall.id, dish.id)!
      const { prop, bite, hot, sparkler, long } = present(item)
      t.after(() => dispose(prop))
      assert.equal(bite, motions[stall.kind], dish.itemName)
      assert.equal(servingCue(item), bite ? 'bite' : 'sip', dish.itemName)
      assert.equal(servingCue({ ...item, servings: 0 }), servingCue(item), 'Keep the final bite audible')
      assert.equal(hot, stall.kind === 'coffee', dish.itemName)
      assert.ok(!sparkler && !long)
      assert.equal(prop.children.length, 0)
      assert.ok(prop.material.vertexColors)
      assert.ok(prop.geometry.index!.count / 3 < 2000, dish.itemName)
      const box = new Box3().setFromObject(prop, true)
      assert.ok(box.distanceToPoint(palm) < 0.04, dish.itemName)
      assert.ok(box.min.y < 0 && box.max.y > 0.05 && box.max.y < 0.18, dish.itemName)
      return prop.geometry.getAttribute('color').array
    })
    assert.notDeepEqual(colours[0], colours[1], stall.name)
  }
})

test('Items without a serving count use the lifted food or cup and non-food props stay silent', () => {
  const cue = (itemName: string, emoji: string) => servingCue({ itemName, emoji, description: '' })
  assert.equal(cue('Hot chocolates and scones', '☕'), 'sip')
  assert.equal(cue('Lemonade', '🥤'), 'sip')
  assert.equal(cue('Chocolate croissant', '🥐'), 'bite')
  assert.equal(cue('Cheese sandwich', '🥪'), 'bite')
  assert.equal(cue('A book of poems', '📖'), undefined)
  assert.equal(cue('Sparkler', '🎇'), undefined)
})

test('Legacy items keep their prop and effects even when names match market foods', (t) => {
  for (const [itemName, emoji] of [
    ['Chelsea bun', '🥐'],
    ['Tea', '☕'],
    ['Sparkler', '🎇'],
    ['Umbrella', '☂'],
  ]) {
    const gift = present({ itemName, emoji, description: '' })
    t.after(() => dispose(gift.prop))
    assert.equal(gift.bite, undefined)
    assert.equal(gift.hot, itemName === 'Tea')
    assert.equal(gift.sparkler, itemName === 'Sparkler')
    assert.equal(gift.long, itemName === 'Umbrella')
  }
})
