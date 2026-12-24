import assert from 'node:assert/strict'
import { test } from 'node:test'
import { city } from '../../client/src/geo'
import { streetPreview, streetViews } from '../../client/src/geo/previews'
import {
  distance,
  physicalPosition,
  publicApproach,
  resolveWaypoint,
  snapDestination,
} from '../../client/src/geo/walkingRoute'
import house from '../../client/src/three/blocks/w149032864'
import terrace from '../../client/src/three/blocks/w149032872'
import { foundationLevel, roofProfiles } from '../../client/src/three/foundations'
import { elevation, survey } from './frontageSurvey'

const cafe = 'Trockel Ulmann & Freunde'

test('Botolph Lane and Pembroke Street use opposite entrances to one outline', () => {
  for (const [name, aliases, pos] of [
    [house.name, ['Chris Adams House', 'Botolph House', '17 Botolph Lane'], house.view.slice(0, 2)],
    [terrace.name, ['14 Botolph Lane', '15 Botolph Lane', '16 Botolph Lane'], terrace.view.slice(0, 2)],
    [cafe, ['Trockel', '13 Pembroke Street'], [121.25, 187.62]],
  ] as const) {
    const views = streetViews.filter((v) => v.name === name)
    assert.equal(views.length, 1)
    assert.deepEqual(views[0].pos, pos)
    assert.equal(streetPreview(name)?.subject, name)
    for (const alias of aliases) {
      const place = resolveWaypoint(alias)!
      assert.deepEqual(place, { name, pos })
      assert.deepEqual(publicApproach(physicalPosition(place)), pos)
    }
  }
  const pin = city.pois.find((p) => p.id === 'n302384221')!
  assert.deepEqual(publicApproach(pin.point), [121.25, 187.62])
  // The map can round an entrance by a few centimetres. A custom pin
  // on the east wall must stay by that wall, away from either entrance.
  assert.deepEqual(publicApproach([117.68, 182.49]), [121.25, 187.62])
  assert.deepEqual(publicApproach([120.56, 166.5]), house.view.slice(0, 2))
  assert.deepEqual(publicApproach([111.81, 171.92]), terrace.view.slice(0, 2))
  for (const point of [
    [127.86, 172.57],
    [118, 182],
    [120.26, 167.01],
    [112, 172],
  ] as [number, number][]) {
    assert.deepEqual(publicApproach(point), point)
    assert.ok(distance(point, snapDestination(point)!) < 1.8)
  }
  assert.deepEqual(publicApproach([118.41, 163.49]), [118.41, 163.49])
})

test('All five first steps meet the street across their width and stay within the wall clearance', () => {
  for (const model of [house, terrace]) {
    const site = city.buildings.find((b) => b.id === model.id)!
    for (const scope of ['district', 'building'] as const) {
      const { k, above } = survey(foundationLevel(site), scope)
      let steps = 0
      const numbers: [number, string][] = []
      k.sign = (x, _y, _z, _w, _h, text) => {
        if (/^1[4-7]$/.test(text)) numbers.push([x, text])
      }
      k.box = (x, y, z, w, h, d, color) => {
        if (color !== 'stone:#aaa699' && color !== 'stone:#bbb8ad') return
        const lip = z + d / 2
        assert.ok(lip > 0 && lip < 0.32)
        for (const u of [x - w / 2, x, x + w / 2]) {
          const rise = above(u, y + h / 2, lip)
          assert.ok(rise >= 0.075 && rise <= 0.18, model.name + ' step ' + rise)
          assert.ok(above(u, y - h / 2, lip) <= 0)
        }
        steps++
      }
      try {
        assert.ok(model.mass(k, site))
        assert.equal(steps, model === house ? 2 : 3)
        const labels = numbers.sort(([x], [u]) => x - u).map(([, text]) => text)
        assert.deepEqual(labels, model === house ? ['17', '17'] : ['16', '15', '14'])
      } finally {
        roofProfiles.delete(site)
      }
    }
  }
})

test('Sight lines follow both high roofs and fall to the café, service gate and back addition', () => {
  for (const model of [house, terrace]) {
    const site = city.buildings.find((b) => b.id === model.id)!
    const level = foundationLevel(site)
    try {
      assert.ok(model.mass(survey(level, 'building').k, site))
      assert.equal(roofProfiles.has(site), false)
      assert.ok(model.mass(survey(level).k, site))
      const profile = roofProfiles.get(site)!
      const near = (x: number, z: number, h: number) =>
        assert.ok(Math.abs(profile(x, z)! - level - h) < 0.1, [x, z, h].join(', '))
      if (model === house) {
        near(121.4, 170.1, 15.2)
        near(123.5, 176.4, 11.5)
        near(122.3, 177.1, 2.6)
        near(118, 182, 3.8)
        near(115, 181, 3.8)
      } else {
        const { at } = elevation(terrace.id, 1, 0)
        for (const [depth, h] of [
          [0, 9.15],
          [1, 11.69],
          [2.28, 12.55],
          [4.64, 12.16],
          [5.7, 10.82],
          [6, 3.68],
        ])
          near(...at(0, -depth), h)
      }
    } finally {
      roofProfiles.delete(site)
    }
  }
})

test('Local shadows keep the glass and stock textures portable in the two export modes', () => {
  for (const model of [house, terrace]) {
    const site = city.buildings.find((b) => b.id === model.id)!
    for (const scope of ['building', 'district'] as const) {
      const { k } = survey(foundationLevel(site), scope)
      const shaded = new Set<string>()
      k.tri = (_a, _b, _c, finish, uv, values) => {
        if (!values || Math.min(...values) === Math.max(...values)) return
        assert.ok(Math.min(...values) >= 0 && Math.max(...values) <= 1)
        if (scope === 'building') {
          assert.match(finish, /^#[0-9a-f]{6}$/i)
          assert.equal(uv, undefined)
        }
        shaded.add(finish.split(':')[0].startsWith('#') ? 'paint' : finish.split(':')[0])
      }
      try {
        assert.ok(model.mass(k, site))
        assert.ok(shaded.has('paint'))
        if (scope === 'district') {
          assert.ok(shaded.has('glass'))
          assert.ok(shaded.has(model === house ? 'paintedStock' : 'stock'))
        }
      } finally {
        roofProfiles.delete(site)
      }
    }
  }
})
