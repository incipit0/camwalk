import { test } from 'node:test'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { direction, surroundings } from '../../client/src/audio/places'
import { nextTake, recordingBank, recordings } from '../../client/src/audio/recordings'
import { durations, synthesise, type Effect } from '../../client/src/audio/synthesis'
import { listenToStreet, reportStreetSound } from '../../client/src/three/life/sources'

test('Cam banks, the market, clock towers and the station blend at walking scale', () => {
  const at = (x: number, z: number) => surroundings({ x, z, yaw: 0 })
  const market = at(95, -149)
  assert.ok(market.market.level > 0.95 && market.mary.level > 0.7)
  assert.equal(market.ducks.level + market.water.level + market.square.level, 0)
  const backs = at(-230, 13)
  assert.ok(backs.water.level > 0.75 && backs.leaves.level > 0.3 && backs.ducks.level > 0.95)
  assert.equal(backs.market.level + backs.traffic.level, 0)
  assert.ok(at(-168, 199).water.level > 0.75)
  assert.ok(at(-49, -382).trinity.level > 0.99)
  assert.ok(at(1334, 1076).traffic.level > 0.8 && at(1334, 1076).square.level > 0.95)
  assert.ok(at(223, -990).water.level > 0.85)
  assert.ok(Math.abs(at(95.99, -149).market.level - at(96.01, -149).market.level) < 0.002)
})

test('sounds follow the camera on both axes and are centred directly overhead', () => {
  const hear = (yaw: number, x: number, z: number) => direction({ x: 0, z: 0, yaw }, x, z, 30)
  assert.ok(hear(0, 10, 0).pan > 0.5)
  assert.ok(hear(Math.PI, 10, 0).pan < -0.5)
  assert.ok(hear(Math.PI / 2, 0, -10).pan > 0.5)
  assert.equal(hear(0, 0, 0).pan, 0)
  assert.equal(hear(0, 30, 0).level, 0)
})

test('motion reports expire with the walk even if callbacks are disposed out of order', () => {
  const seen: string[] = []
  const previous = listenToStreet(() => seen.push('old room'))
  const stop = listenToStreet((kind) => seen.push(kind))
  previous()
  reportStreetSound('cycle', 1, 0, 3)
  stop()
  reportStreetSound('bus', 0, 0, 4)
  assert.deepEqual(seen, ['cycle'])
})

test('mono effects have bounded total memory, non-silent samples and click-free endpoints', () => {
  let bytes = 0
  for (const kind of Object.keys(durations) as Effect[]) {
    const pcm = synthesise(kind)
    bytes += pcm.byteLength
    assert.ok(
      pcm.every((v) => Number.isFinite(v) && Math.abs(v) <= 1),
      kind
    )
    assert.ok(
      pcm.some((v) => Math.abs(v) > 0.03),
      kind
    )
    if (kind !== 'noise') assert.ok(pcm[0] === 0 && pcm.at(-1) === 0, kind)
  }
  assert.ok(bytes < 1.1 * 1024 ** 2)
})

test('field recordings are distinct, small and never repeat a take immediately', () => {
  const files = Object.values(recordings)
  assert.equal(new Set(files.map((f) => f.href)).size, 4)
  for (const file of files) {
    const { size } = statSync(file)
    assert.ok(size > 0 && size < 128 * 1024, file.href)
  }
  let take = nextTake()
  for (let i = 0; i < 100; i++) {
    const next = nextTake(take)
    assert.ok([0, 1, 2].includes(next))
    assert.notEqual(next, take)
    take = next
  }
})

test('a location loads once on demand and failures only retry after a delay', async () => {
  const requests: URL[] = []
  const clip = { duration: 18 } as AudioBuffer
  const read = recordingBank(async (url) => {
    requests.push(url)
    if (url === recordings.ducks) throw new Error('offline')
    return clip
  })
  assert.equal(read('market', 0), undefined)
  assert.equal(read('market', 1), undefined)
  await Promise.resolve()
  assert.equal(read('market', 2), clip)
  assert.deepEqual(requests, [recordings.market])
  assert.equal(read('ducks', 3), undefined)
  await Promise.resolve()
  assert.equal(read('ducks', 32), undefined)
  assert.equal(requests.length, 2)
  assert.equal(read('ducks', 33), undefined)
  assert.equal(read('market', 34), clip)
  assert.deepEqual(requests, [recordings.market, recordings.ducks, recordings.ducks])
})
