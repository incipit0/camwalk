import assert from 'node:assert/strict'
import { test } from 'node:test'
import { concierge, localConcierge } from '../src/concierge'

test('Pip keeps both parts of a shared order and recognises individual recipients', () => {
  const duo = localConcierge('/pip Two hot chocolates and scones', 'parade').action
  assert.equal(duo.kind, 'spawn_item')
  assert.equal(duo.targetPlayers, 'both')
  assert.equal(duo.itemName, 'hot chocolates and scones')
  assert.equal(duo.emoji, '☕')
  const gift = localConcierge('Give my partner an umbrella, please!', 'market').action
  assert.equal(gift.kind, 'spawn_item')
  assert.equal(gift.itemName, 'umbrella')
  assert.equal(gift.targetPlayers, 'partner')
  const prop = localConcierge('Hey Pip! Can I have a miniature punt?', 'pub').action
  assert.equal(prop.kind, 'spawn_item')
  assert.equal(prop.targetPlayers, 'me')
  assert.equal(prop.itemName, 'miniature punt')
})

test('Pip can give visitors a handheld telescope and other props', () => {
  for (const [request, itemName, emoji] of [
    ['A brass telescope', 'brass telescope', '🔭'],
    ['A book', 'book', '📕'],
    ['A sparkler', 'sparkler', '✨'],
  ]) {
    const action = localConcierge(request, 'parade').action
    assert.equal(action.kind, 'spawn_item')
    assert.equal(action.itemName, itemName)
    assert.equal(action.emoji, emoji)
  }
})

test('Pip describes real sites for places and retired activities without issuing tickets or launching games', () => {
  for (const [request, match] of [
    ['Tell me about the observatory', /Madingley Road/],
    ['some local lore', /central Cambridge/],
    ['Telescope tickets', /map/],
    ['Where is The Lantern Pub?', /The Eagle/],
    ['let’s go punting', /Mill Lane/],
    ['Tell me about the River Cam', /Queens’ College/],
    ['Tell me about the old Cavendish', /Free School Lane/],
    ['Unlock the prism', /Free School Lane/],
    ['play Cavendish prism', /1874/],
    ['Play the telescope game', /map/],
    ['Where is Sydney Street?', /Sidney Street/],
    ['Sidney Sussex', /Sainsbury/],
    ['show me the shops on King’s Parade', /east side/],
    ['history of Pembroke', /1347/],
    ['Mathematical Bridge', /1905/],
    ['stargaze', /Madingley Road/],
  ] as const) {
    const p = localConcierge(request, 'pub')
    assert.equal(p.action.kind, 'tell_cambridge_lore', request)
    assert.match(p.message, match, request)
    assert.doesNotMatch(p.message, /Lantern|Discovery Hall|Rooftop Observatory/, request)
  }
})

test('Pip answers location questions from the server position while leaving held props alone', () => {
  assert.match(localConcierge('Where am I?', 'centre', { x: 234.9, z: -191.2 }).message, /Sidney Street/)
  assert.match(localConcierge('some local lore', 'parade', { x: 31, z: 17 }).message, /The Eagle/)
  assert.match(localConcierge('hello', 'parade', { x: 10, z: 23 }).message, /Corpus Clock/)
  assert.match(localConcierge('Where am I?', 'trumpington', { x: 79, z: 60.3 }).message, /Free School Lane/)
  assert.match(localConcierge('where am I?', 'river', { x: -132, z: 232 }).message, /Mill Lane/)
})

test('Pip works offline, sends strict tool schemas and recovers from invalid tool arguments', async (t) => {
  const oldKey = process.env.OPENAI_API_KEY
  t.after(() => {
    if (oldKey === undefined) delete process.env.OPENAI_API_KEY
    else process.env.OPENAI_API_KEY = oldKey
  })
  delete process.env.OPENAI_API_KEY
  const local = localConcierge('a tea', 'pub')
  assert.deepEqual(await concierge('a tea', 'pub'), local)
  process.env.OPENAI_API_KEY = 'local-test'
  let response = { name: 'tell_cambridge_lore', arguments: JSON.stringify({ topic: 'Sidney Sussex' }) }
  const mock = t.mock.method(globalThis, 'fetch', async (_url: unknown, init: RequestInit) => {
    const payload = JSON.parse(String(init.body))
    assert.equal(payload.tool_choice, 'required')
    assert.equal(payload.parallel_tool_calls, false)
    assert.deepEqual(
      payload.tools.map((t: { function: { name: string } }) => t.function.name),
      ['spawn_item', 'tell_cambridge_lore']
    )
    for (const tool of payload.tools) {
      assert.equal(tool.function.strict, true)
      assert.equal(tool.function.parameters.additionalProperties, false)
      assert.deepEqual(tool.function.parameters.required, Object.keys(tool.function.parameters.properties))
    }
    return Response.json({
      choices: [
        {
          message: {
            tool_calls: [
              {
                type: 'function',
                function: response,
              },
            ],
          },
        },
      ],
    })
  })
  assert.match((await concierge('recommend something nearby', 'centre')).message, /Sidney/)
  for (const badCall of [
    { name: 'start_minigame', arguments: JSON.stringify({ gameType: 'punting' }) },
    { name: 'offer_ticket', arguments: JSON.stringify({ landmarkId: 'observatory' }) },
    { name: 'tell_cambridge_lore', arguments: JSON.stringify({ topic: 0 }) },
  ]) {
    response = badCall
    assert.deepEqual(await concierge('a tea', 'pub'), local)
  }
  assert.match((await concierge('where is the Eagle?', 'centre')).message, /Bene’t Street/)
  assert.equal(mock.mock.callCount(), 4)
})
