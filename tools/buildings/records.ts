/** Build the offline inventory from the same files as the game. No network or WebGL required. */
import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { city, type Feature, type Vec2 } from '../../client/src/geo'
import { blockFile, buildingFootprints, buildingUrl } from '../../client/src/geo/buildingFootprints'
import { region } from '../../client/src/geo/region'
import { regionalHeight } from '../../client/src/geo/regionalHeights'
import heights from '../../client/src/geo/heights.json'
import { views } from '../blocks/views'
import { landmarks } from '../../client/src/geo/walkingRoute'
import { streetImage } from '../../client/src/geo/previews'
import { nearest } from '../../client/src/three/streetPlan'
import { normalize } from './search'
import type { BuildingDetail } from '../../client/src/three/blocks/types'
export { normalize, searchBuildings } from './search'

const blockDir = new URL('../../client/src/three/blocks/', import.meta.url)
const sitesDir = new URL('./sites/', import.meta.url)
const sources = {
  osm: {
    url: city.source,
    regionalUrl: 'https://download.geofabrik.de/europe/united-kingdom/england/cambridgeshire.html',
    attribution: city.attribution,
    copyright: city.copyright,
    license: city.license,
  },
  lidar: {
    urls: [
      'https://environment.data.gov.uk/dataset/9ba4d5ac-d596-445a-9056-dae3ddec0178',
      'https://environment.data.gov.uk/dataset/13787b9a-26a4-4775-8523-806d13af58fc',
    ],
    attribution: '© Environment Agency copyright and/or database right 2022. All rights reserved.',
    license: 'https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/',
    flown: '2019-12-11', // Confirmed within the central profile crop only.
    regionalComposite: '2022 composite, local flight date unverified',
    method: 'tools/heights/README.md',
  },
}

export type Frontage = { name: string; source: string; windows?: string; address?: string }
type SiteNotes = { frontages: Frontage[]; issues?: string[]; lastVerified?: string }
type Block = {
  path: string
  pos: Vec2
  view: Vec2
  pitch: number
  connected: boolean
  wall: string | null
  roof: string | null
  eaves: number | null
}
type RoofGrid = { origin: Vec2; width: number; height: number; offsetsDmBase64: string }
export type BuildingRecord = Feature & {
  regional: boolean
  holes: Vec2[][]
  district: string
  name: string
  address: string | null
  aliases: string[]
  osmUrl: string
  survey: { eaves: number; ridge: number; roof: RoofGrid | null; eaveEdge?: 0 | 1 } | null
  model: Block | null
  references: string[]
  confidence: {
    footprint: 'mapped'
    address: 'mapped' | 'unknown'
    height: 'survey estimate' | 'mapped' | 'unknown'
    facade: 'documented' | 'model only' | 'unknown'
  }
  frontages: Frontage[]
  approaches: { name: string; address?: string; image: string; pos: Vec2; view: Vec2; pitch: number }[]
  issues: string[]
  lastVerified: string | null
}

function validSource(url: string) {
  const source = new URL(url)
  return ['https:', 'http:'].includes(source.protocol) && !source.username && !source.password
}

function nonempty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

// A contributor can describe a single building without replacing any map or survey fields.
export function parseSiteNotes(text: string): SiteNotes {
  const notes: SiteNotes = JSON.parse(text)
  const allowed = ['frontages', 'issues', 'lastVerified']
  assert(
    Object.keys(notes).every((field) => allowed.includes(field)),
    'Unexpected building field'
  )
  assert(Array.isArray(notes.frontages) && notes.frontages.length, 'Include at least one sourced frontage')
  for (const f of notes.frontages) {
    assert(
      Object.keys(f).every((field) => ['name', 'source', 'windows', 'address'].includes(field)),
      'Unexpected frontage field'
    )
    assert(
      nonempty(f.name) && nonempty(f.source) && validSource(f.source),
      'Invalid frontage name or source URL'
    )
    if (f.windows !== undefined) assert(nonempty(f.windows), 'Invalid window description')
    if (f.address !== undefined) assert(nonempty(f.address), 'Invalid frontage address')
  }
  if (notes.issues !== undefined)
    assert(Array.isArray(notes.issues) && notes.issues.every(nonempty), 'Invalid issues')
  if (notes.lastVerified !== undefined) {
    const date = notes.lastVerified
    assert(
      nonempty(date) &&
        /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        Number.isFinite(Date.parse(date)) &&
        new Date(date).toISOString().slice(0, 10) === date,
      'Expected a real verification date (YYYY-MM-DD)'
    )
  }
  return notes
}

// Preserve the one-metre roof profile, including its map origin. A missing profile
// is distinct from the absence of a survey and from a model's own eave override.
function survey(id: string, row?: (number | string)[]): BuildingRecord['survey'] {
  if (!row) return null
  const [low, high, x, z, width, data] = row
  assert(typeof low === 'number' && typeof high === 'number' && low > 0 && high >= low, id + ' heights')
  let roof: RoofGrid | null = null
  if (row.length !== 2) {
    assert(
      row.length === 6 &&
        typeof x === 'number' &&
        typeof z === 'number' &&
        typeof width === 'number' &&
        Number.isInteger(width) &&
        width > 1 &&
        typeof data === 'string',
      id + ' grid format'
    )
    const samples = Buffer.from(data, 'base64')
    const height = samples.length / width
    assert(
      samples.toString('base64') === data &&
        Number.isInteger(height) &&
        height > 1 &&
        samples.every((v) => v <= high - low),
      id + ' invalid roof grid'
    )
    roof = { origin: [x, z], width, height, offsetsDmBase64: data }
  }
  return { eaves: low / 10, ridge: high / 10, roof }
}

async function readModel(site: (typeof views)[number]) {
  const path = site.id + '.ts'
  const url = new URL(path, blockDir)
  const { default: m }: { default: BuildingDetail } = await import(url.href)
  const [x, z, u, v, y] = m.view
  const pitch = +Math.atan2(y - 1.68, Math.hypot(x - u, z - v)).toFixed(4)
  const stale = 'Stale block view ' + path + ' — run npm run blocks -- --write'
  assert.deepEqual(
    [m.id, m.name, [x, z], [u, v], pitch],
    [site.id, site.name, site.pos, site.view, site.pitch],
    stale
  )
  assert.equal(m.partOf, 'partOf' in site ? site.partOf : undefined, stale)
  const aliases: string[] = site.aliases
  for (const alias of m.aliases ?? []) assert(aliases.includes(alias), stale)
  const model: Block = {
    path: 'client/src/three/blocks/' + path,
    pos: [x, z],
    view: [u, v],
    pitch,
    connected: site.connected,
    wall: m.wall ?? null,
    roof: m.roof ?? null,
    eaves: m.eaves ?? null,
  }
  // Only the building's own comments count as references. A shared helper
  // can refer to different streets, and a reference isn't a verification.
  const comments = (await readFile(url, 'utf8'))
    .split(/\r?\n/)
    .filter((line) => line.trimStart().startsWith('//'))
  const references = comments
    .flatMap((line) => line.match(/https?:\/\/[^\s<>"`]+/g) ?? [])
    .map((s) => s.replace(/[.,;]$/, ''))
  assert(references.every(validSource), 'Invalid model reference ' + path)
  return { model, references, name: m.name, aliases }
}

export async function loadCatalogue({ includeRegion = false } = {}) {
  const surveys = new Map(Object.entries(heights))
  const files = (await readdir(blockDir)).filter(blockFile)
  assert.deepEqual(files.sort(), views.map((v) => v.id + '.ts').sort(), 'Run npm run blocks -- --write')
  const notes = new Map<string, SiteNotes>()
  for (const filename of await readdir(sitesDir)) {
    if (!filename.endsWith('.json')) continue
    const id = filename.slice(0, -5)
    assert(buildingFootprints.has(id), 'Unmapped building ' + filename)
    try {
      notes.set(id, parseSiteNotes(await readFile(new URL(filename, sitesDir), 'utf8')))
    } catch (error) {
      throw new Error(filename + ': ' + error)
    }
  }
  for (const id of [...surveys.keys(), ...views.map((v) => v.id)])
    assert(buildingFootprints.has(id), 'Unmapped ID ' + id)
  const blocks = new Map(await Promise.all(views.map(async (v) => [v.id, await readModel(v)] as const)))
  // Keep the offline review small. A new model or evidence file automatically
  // promotes a regional building into the default catalogue.
  const outer = region.buildings.filter(({ id }) => includeRegion || blocks.has(id) || notes.has(id))
  const buildings = [...city.buildings, ...outer].map((b, index): BuildingRecord => {
    const { id, tags, points, holes = [] } = b
    assert(
      [points, ...holes].every(
        (ring) => ring.length >= 3 && ring.every((p) => p.length === 2 && p.every(Number.isFinite))
      ),
      id + ' invalid footprint'
    )
    const [x, z] = points[0]
    const block = blocks.get(id)
    const evidence = notes.get(id)
    const frontages = evidence?.frontages ?? []
    // A trading name can occur more than once. Only attach an individual
    // approach when the camera actually targets this footprint.
    const approaches = frontages.flatMap(({ name, address }) => {
      const shot = landmarks.find(
        (v) =>
          v.name !== block?.name &&
          [v.name, ...v.aliases].some((a) => normalize(a) === normalize(name)) &&
          points.some((a, i) => nearest(v.view[0], v.view[1], a, points[(i + 1) % points.length]) < 1.5)
      )
      if (!shot) return []
      const { pos, view, pitch } = shot
      return [{ name, address, image: streetImage(shot.name), pos, view, pitch }]
    })
    const references = [...new Set([...(block?.references ?? []), ...frontages.map((f) => f.source)])]
    const address =
      [tags['addr:housename'], tags['addr:housenumber'], tags['addr:street']].filter(Boolean).join(' ') || null
    const name = block?.name ?? tags.name ?? (frontages.map((f) => f.name).join(' · ') || address || id)
    const aliases = [
      ...new Set(
        [tags.name, ...(block?.aliases ?? []), ...frontages.map((f) => f.name)].filter((a) => a && a !== name)
      ),
    ]
    const local = index >= city.buildings.length ? regionalHeight(id) : undefined
    const measured = local ? { ...local, roof: null } : survey(id, surveys.get(id))
    return {
      id,
      name,
      address,
      aliases,
      tags,
      points,
      holes,
      district: Math.floor(x / 100) + ',' + Math.floor(z / 100),
      regional: index >= city.buildings.length,
      osmUrl: buildingUrl(id),
      survey: measured,
      model: block?.model ?? null,
      references,
      frontages,
      approaches,
      confidence: {
        footprint: 'mapped',
        address: address ? 'mapped' : 'unknown',
        height: measured ? 'survey estimate' : tags.height ? 'mapped' : 'unknown',
        facade: references.length ? 'documented' : block ? 'model only' : 'unknown',
      },
      lastVerified: evidence?.lastVerified ?? null,
      issues: evidence?.issues ?? [],
    }
  })
  return { version: 1, projection: city.projection, sources, buildings }
}
