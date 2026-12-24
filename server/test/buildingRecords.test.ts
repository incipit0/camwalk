import assert from 'node:assert/strict'
import { test } from 'node:test'
import { city } from '../../client/src/geo'
import { blockFile, buildingFootprints } from '../../client/src/geo/buildingFootprints'
import { regionalHeight } from '../../client/src/geo/regionalHeights'
import heights from '../../client/src/geo/heights.json'
import { views } from '../../tools/blocks/views'
import { andrewFronts } from '../../client/src/geo/stAndrews'
import { frontageAddresses } from '../../client/src/geo/frontageNodes'
import { streetImage, streetViews } from '../../client/src/geo/previews'
import { loadCatalogue, parseSiteNotes, searchBuildings } from '../../tools/buildings/records'

const catalogue = loadCatalogue()

test('Shared storefronts remain discoverable by address and use the individual game camera', async () => {
  const { buildings } = await catalogue
  for (const [name, address] of Object.entries({
    ...frontageAddresses,
    'Cambridge Contemporary Art': '6 Trinity Street',
    Aesop: '35 Trinity Street',
    'Up & Running': '36 Trinity Street',
    Rohan: '37 Trinity Street',
    Lululemon: '2 Market Hill',
    Podarok: '12 Bene’t Street',
    'SmokeWorks Tap': '13 Bene’t Street',
    Smokeworks: '2 Free School Lane',
    'Espresso Lane': '1 Botolph Lane',
    'Trumpington Street Medical Practice': '56 Trumpington Street',
  })) {
    const [building] = searchBuildings(buildings, address)
    assert.ok(building, address)
    assert.equal(searchBuildings(buildings, name)[0]?.id, building.id, name)
    const site = streetViews.find((s) => s.name === name)!
    const camera =
      building.name === name && building.model
        ? building.model
        : building.approaches.find((a) => a.image === streetImage(name))
    assert.deepEqual(camera?.pos, site.pos, name)
    assert.deepEqual(camera?.view, site.view, name)
  }
})

test('St Andrew’s Street shops retain their sources and individual cameras on shared buildings', async () => {
  const { buildings } = await catalogue
  for (const { id, name, pos, view } of andrewFronts) {
    const building = buildings.find((b) => b.id === id)!
    assert.ok(
      building.frontages.some((f) => f.name === name && f.source),
      name
    )
    const camera = building.name === name ? building.model : building.approaches.find((a) => a.name === name)
    assert.deepEqual(camera?.view, view, name)
    assert.deepEqual(camera?.pos, pos, name)
  }
})

test('every mapped building has a unique source-linked record, including all courtyard rings', async () => {
  const { buildings, sources, projection } = await catalogue
  assert.equal(sources.osm.url, city.source)
  assert.deepEqual(projection, city.projection)
  const records = new Map(buildings.map((b) => [b.id, b]))
  assert.equal(buildings.filter((b) => !b.regional).length, city.buildings.length)
  assert.ok(buildings.filter((b) => b.regional).every((b) => b.model || b.frontages.length))
  assert.equal(buildings.length, records.size)
  for (const b of city.buildings) {
    const record = records.get(b.id)!
    assert.deepEqual(record.points, b.points)
    assert.deepEqual(record.holes, b.holes ?? [])
    assert.deepEqual(record.tags, b.tags)
    const kind = b.id.startsWith('r') ? 'relation' : 'way'
    assert.equal(record.osmUrl, `https://www.openstreetmap.org/${kind}/${b.id.slice(1)}`)
    assert.equal(record.references.length, new Set(record.references).size)
    for (const f of record.frontages) assert(record.references.includes(f.source))
  }
  assert(records.get('r3240')!.holes.length > 0)
  assert.equal(buildings.filter((b) => b.model).length, views.length)
})

test('Regional discovery keeps split parts separate and links to the source relation', async () => {
  const { buildings } = await loadCatalogue({ includeRegion: true })
  assert.equal(buildings.length, buildingFootprints.size)
  const [station] = searchBuildings((await catalogue).buildings, 'w5639400')
  assert.ok(station.regional && station.model?.connected)
  assert.equal(station.model.path, 'client/src/three/blocks/w5639400.ts')
  assert.ok(blockFile('r10603420.2.ts'))
  const result = searchBuildings(buildings, 'R10603420.2')
  assert.deepEqual(
    result.map((b) => b.id),
    ['r10603420.2']
  )
  assert.equal(result[0].osmUrl, 'https://www.openstreetmap.org/relation/10603420')
})

test('catalogue keeps survey profiles, block overrides and missing height data distinct', async () => {
  const { buildings } = await catalogue
  const samples = new Map(Object.entries(heights))
  assert.equal(buildings.filter((b) => !b.regional && b.survey).length, samples.size)
  assert.ok(buildings.some((b) => b.regional && b.survey && b.model))
  for (const b of buildings) {
    if (b.regional) {
      const measured = regionalHeight(b.id)
      assert.deepEqual(b.survey, measured ? { ...measured, roof: null } : null, b.id)
      if (measured) assert.equal(b.confidence.height, 'survey estimate')
      continue
    }
    const entry = samples.get(b.id)
    if (!entry) {
      assert.equal(b.survey, null)
      assert.equal(b.confidence.height, b.tags.height ? 'mapped' : 'unknown')
      continue
    }
    assert.equal(b.confidence.height, 'survey estimate')
    assert.equal(b.survey!.eaves, Number(entry[0]) / 10)
    assert.equal(b.survey!.ridge, Number(entry[1]) / 10)
    const roof = b.survey!.roof
    if (entry.length === 2) assert.equal(roof, null)
    else {
      assert(roof)
      assert.deepEqual(roof.origin, entry.slice(2, 4))
      assert.equal(roof.width, entry[4])
      assert.equal(roof.offsetsDmBase64, entry[5])
      assert.equal(roof.width * roof.height, Buffer.from(roof.offsetsDmBase64, 'base64').length)
    }
  }
  const cafe = searchBuildings(buildings, 'w149032878')[0]
  assert.equal(cafe.model?.eaves, 8.5)
  assert.equal(cafe.survey?.eaves, 11)
})

test('search resolves units and source IDs without merging adjacent sites or inferring tenants', async () => {
  const { buildings } = await catalogue
  const ids = (text: string) => searchBuildings(buildings, text).map((b) => b.id)
  assert.deepEqual(ids('W1222243455'), ['w1222243455'])
  assert.deepEqual(ids("17 King's Parade"), ['w1222243455'])
  const nero = searchBuildings(buildings, 'Caffe Nero King’s Parade')[0]
  assert.equal(nero.id, 'w1222243455')
  assert(nero.references.some((url) => url.includes('historicengland.org.uk')))
  assert(ids('Fitzbillies').length >= 2)
  for (const name of ['iMobile', 'Bens Cookies', 'Pret A Manger']) {
    assert.deepEqual(ids(name), ['w1211951046'])
  }
  assert.deepEqual(ids('KFC'), ['w274090660'])
  const postOffice = ids('Cambridge Central Post Office')
  assert.equal(ids('Grand Arcade')[0], 'w273015950')
  assert.equal(postOffice[0], 'w1039073567')
  assert.ok(postOffice.includes('w273016497')) // partial match across the exchange name and address
  assert.deepEqual(ids('TIME2VAPE'), ['w40937938'])
  assert.deepEqual(ids('King’s Dough'), ['w1037990951'])
  assert.deepEqual(ids('1 King Street'), ['w93900090'])
  assert.deepEqual(ids('20 King Street'), ['w13219655'])
  const units = searchBuildings(buildings, 'w1037990951')[0].approaches
  assert.deepEqual(
    units.map((s) => s.name),
    ['Yippee Noodle Bar', 'King Street Post Office', 'King’s Dough', 'Tindalls']
  )
  assert.equal(new Set(units.map((s) => s.image)).size, 4)
  assert.deepEqual(ids('w12222'), [])
})

test('the Malcolm Street listing is attached to the individual mapped terrace houses', async () => {
  const { buildings } = await catalogue
  const source = 'https://historicengland.org.uk/listing/the-list/list-entry/1347815'
  for (const number of [7, 8, 9, 10, 11, 16, 17, 18, 19, 20, 21, 22, 23, 24]) {
    const house = buildings.find((b) => b.address === number + ' Malcolm Street')
    assert(house)
    assert(house.frontages.some((f) => f.name === house.address && f.source === source))
  }
  assert(!buildings.find((b) => b.address === 'Malcolm Place')!.references.includes(source))
})

test('site notes require evidence, preserve source geometry and reject invalid dates', () => {
  const source = 'https://www.openstreetmap.org/node/301281538'
  const notes = { frontages: [{ name: 'KFC', source }], lastVerified: '2026-12-01' }
  assert.deepEqual(parseSiteNotes(JSON.stringify(notes)), notes)
  for (const invalid of [
    { frontages: [] },
    { frontages: [{ name: 'KFC', source: 'javascript:void(0)' }] },
    { ...notes, lastVerified: '2026-02-29' },
    { ...notes, points: [] },
    { ...notes, issues: [false] },
  ])
    assert.throws(() => parseSiteNotes(JSON.stringify(invalid)))
})
