import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Vec2 } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { Kit } from '../../client/src/three/kit'
import chapel from '../../client/src/three/blocks/w112682557'
import life from '../../client/src/three/life/streets/w3997769'
import { streetCast } from '../../client/src/three/life/districtRoster'
import { motion } from '../../client/src/three/life/pedestrians'
import {
  conifer,
  courtPoint,
  lawn,
  lawnSpan,
  oldCourt,
  paved,
  shrubs,
  spreading,
  tubs,
  walks,
  york,
} from '../../client/src/three/regional/selwynCourt'
import { westWalls } from '../../client/src/three/regional/selwynScreen'

const site = (id: string) => region.buildings.find((b) => b.id === id)!
const way = (id: string) => region.roads.find((f) => f.id === id)!
const segments = region.roads
  .filter((f) => f.points.some(([x, z]) => x > -840 && x < -680 && z > 260 && z < 410))
  .flatMap((f) => f.points.slice(1).map((b, i) => [f, f.points[i], b] as const))

function gap(p: Vec2, a: Vec2, b: Vec2) {
  const u = b[0] - a[0],
    v = b[1] - a[1]
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * u + (p[1] - a[1]) * v) / (u * u + v * v || 1)))
  return Math.hypot(p[0] - a[0] - t * u, p[1] - a[1] - t * v)
}
function inside(points: Vec2[], [x, z]: Vec2) {
  let hit = false
  points.forEach(([a, b], i) => {
    const [c, d] = points[(i + 1) % points.length]
    if (b > z !== d > z && x < a + ((c - a) * (z - b)) / (d - b)) hit = !hit
  })
  return hit
}

test('York stone carries every walk round Selwyn Old Court and keeps off the lawn', () => {
  const corner = ([w, e, n, s]: (typeof walks)[number]) =>
    [courtPoint(w, n), courtPoint(e, n), courtPoint(e, s), courtPoint(w, s)] as Vec2[]
  const slabs = walks.map(corner)
  for (const id of ['w138996716.2', 'w138996692', 'w112685871']) {
    const { points } = way(id)
    for (let i = 1; i < points.length; i++)
      for (let t = 0; t <= 1; t += 0.05) {
        const p: Vec2 = [
          points[i - 1][0] + t * (points[i][0] - points[i - 1][0]),
          points[i - 1][1] + t * (points[i][1] - points[i - 1][1]),
        ]
        assert.ok(
          slabs.some((s) => inside(s, p)),
          `${id} at ${p}`
        )
      }
  }
  // The map cuts each corner with a chord. The drawn curve bows out from it
  // by up to 0.6 m and the long sides stay on the mapped line.
  const mapped = region.grass.find((f) => f.id === 'w138996751')!.points
  for (const q of lawn) {
    const p = courtPoint(...q)
    const edge = Math.min(...mapped.map((a, i) => gap(p, a, mapped[(i + 1) % mapped.length])))
    assert.ok(edge < 0.65, `${p}`)
  }
  for (let u = -22; u < 24; u += 0.7) {
    const [n, s] = lawnSpan(u)!
    assert.ok(n < -23 && s > 24, `${u}`)
    for (const id of ['w138996716.2'])
      way(id)
        .points.slice(1)
        .forEach((b, i) => {
          for (const v of [n, s]) assert.ok(gap(courtPoint(u, v), way(id).points[i], b) > 1)
        })
  }
})

test('Selwyn planting, tubs and garden walls leave every mapped way clear', () => {
  const clear = (p: Vec2, room: number, label: string) => {
    for (const [f, a, b] of segments) assert.ok(gap(p, a, b) > room, `${label} by ${f.id}`)
    for (const id of ['w112682547', 'w112682552', 'w112682557', 'w112682566', 'w138996685'])
      assert.ok(!inside(site(id).points, p), `${label} inside ${id}`)
  }
  clear(conifer, 2.2, 'conifer')
  clear(spreading, 2.2, 'tree')
  for (const [x, z, h] of shrubs) clear([x, z], h > 2.5 ? 2.4 : 1.4, `shrub ${x}`)
  for (const t of tubs) clear(courtPoint(...t), 1.5, `tub ${t}`)
  for (const [a, b] of [westWalls.low, westWalls.link])
    for (let t = 0; t <= 1; t += 0.05)
      clear([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])], 1.2, 'west wall')
})

test('The court is drawn once, with the Chapel, and only in the district', () => {
  const tints = (paint: (k: Kit) => void, scope: 'district' | 'building') => {
    const k = new Kit(scope)
    const found: [string, number][] = []
    k.convexGround = (_, y, tint) => void found.push([tint, y])
    k.tri = () => {}
    k.box = k.cyl = k.rod = k.ball = () => {}
    paint(k)
    return found
  }
  assert.deepEqual(tints(oldCourt, 'building'), [])
  const chapelSite = site('w112682557')
  assert.ok(!tints((k) => chapel.mass!(k, chapelSite), 'building').some(([t]) => t === york))
  const drawn = tints((k) => chapel.mass!(k, chapelSite), 'district')
  assert.ok(drawn.filter(([t]) => t === york).length >= walks.length)
  assert.ok(drawn.filter(([t]) => t === york).every(([, y]) => y === paved))
  // Two alternating bands of mown grass.
  assert.equal(new Set(drawn.map(([t]) => t).filter((t) => t.startsWith('grass:'))).size, 3)
})

test('People on Sidgwick Avenue keep clear of each other', () => {
  const cast = streetCast(way('w3997769'), life)
  const paths = cast.map(motion)
  assert.equal(cast.length, 8)
  for (let j = 0; j < 1500; j++) {
    const at = paths.map((fn) => fn(j / 5))
    for (let i = 0; i < at.length; i++)
      for (let n = 0; n < i; n++)
        assert.ok((at[i].x - at[n].x) ** 2 + (at[i].z - at[n].z) ** 2 > 0.7 ** 2, `${i} and ${n} at ${j / 5}`)
  }
})
