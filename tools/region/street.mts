import type { Vec2 } from '../../client/src/geo'
import { regionalHeight } from '../../client/src/geo/regionalHeights'
import { foundationLevel } from '../../client/src/three/foundations'
import { length, nearest } from '../../client/src/three/streetPlan'
import { streetFrontage } from '../../client/src/three/regional/frontage'
import { sharedBuildingWalls } from '../../client/src/three/regional/housing'
import { studies } from '../../client/src/three/regional/streetStudies'
import { views } from '../blocks/views'
import type { Entry } from './batches.mjs'

// The same ring indices as the renderer. Evaluate just this way, including
// corner returns which might lose a nearest-road search against a side street.
// The result is a list for inspection, never a reassignment or a door survey.
export function streetSheet(entries: Entry[], id: string) {
  const source = entries.find((e) => e.kind === 'roads' && e.feature.id === id)
  if (!source || !/^[wr]\d+(\.\d+)?$/.test(id)) throw Error('Expected a full regional way ID')
  const { feature: way, owner } = source
  let distance = 0
  const spans = way.points.slice(1).flatMap((b, index) => {
    const a = way.points[index],
      d = length(a, b)
    if (d < 0.01) return []
    const span = { f: way, index, a, b, d, start: distance }
    distance += d
    return [span]
  })
  if (!spans.length) throw Error('The selected way has no usable segments')
  const buildings = entries.filter((e) => e.kind === 'buildings')
  const party = sharedBuildingWalls(buildings.map((e) => e.feature))
  const models = new Map(views.filter((m) => m.regional).map((m) => [m.id, m.name]))
  const claimed = new Map<string, { way: string; edge?: number; treatment: string }>()
  for (const [way, study] of studies) {
    for (const id of study.joinery ?? []) claimed.set(id, { way, treatment: 'Joinery' })
    for (const row of study.terraces?.rows ?? [])
      for (const id of row.ids) claimed.set(id, { way, edge: row.edge, treatment: 'Terrace' })
    for (const [id, row] of study.parade ?? []) claimed.set(id, { way, edge: row.edge, treatment: 'Shop row' })
  }
  const fronts = buildings
    .flatMap(({ feature: b, owner: batch }) => {
      const site = claimed.get(b.id)
      const fixed = site?.way === id ? site.edge : undefined
      const nominated = fixed !== undefined
      const front = nominated ? b.points[fixed] : streetFrontage(b, spans, party, () => true).front
      if (!front) return []
      const edge = b.points.indexOf(front)
      const a = b.points[edge],
        c = b.points[(edge + 1) % b.points.length]
      const x = (a[0] + c[0]) / 2,
        z = (a[1] + c[1]) / 2
      let s = spans[0]
      for (const segment of spans)
        if (nearest(x, z, segment.a, segment.b) < nearest(x, z, s.a, s.b)) s = segment
      const dx = (s.b[0] - s.a[0]) / s.d,
        dz = (s.b[1] - s.a[1]) / s.d
      const u = x - s.a[0],
        v = z - s.a[1]
      const along = u * dx + v * dz,
        offset = v * dx - u * dz
      // Include corners crossing a way end but exclude the following row.
      const half = Math.abs((c[0] - a[0]) * dx + (c[1] - a[1]) * dz) / 2
      if (!nominated && (along < -half - 0.25 || along > s.d + half + 0.25)) return []
      const roof = regionalHeight(b.id)
      const foundation = foundationLevel(b)
      return [
        {
          id: b.id,
          owner: batch,
          name: models.get(b.id) ?? b.tags.name ?? '',
          type: b.tags.building ?? '',
          points: b.points,
          holes: b.holes,
          treatment: models.has(b.id) ? 'Block' : (site?.treatment ?? ''),
          study: site?.way,
          nominated,
          segment: s.index,
          along,
          offset,
          station: s.start + along,
          edge,
          width: length(a, c),
          foundation,
          roof,
        },
      ]
    })
    .sort((a, b) => a.station - b.station || a.offset - b.offset)
  return {
    id,
    owner,
    name: way.tags.name ?? way.tags.highway,
    distance,
    segments: spans.map(({ index, a, b, d, start }) => ({ index, a, b, d, start })),
    fronts,
  }
}

export function streetRows(sheet: ReturnType<typeof streetSheet>) {
  const m = (n?: number) => (n === undefined ? '' : n.toFixed(2))
  return [
    [
      'Owner',
      'Building ID',
      'Type',
      'Name',
      'Treatment',
      'Study way',
      'Way',
      'Segment',
      'Along m',
      'Offset m (+ right)',
      'Side',
      'Edge (0-based)',
      'Edge origin',
      'Width m',
      'Foundation above Cam m',
      'Local eaves m',
      'Local ridge m',
      'Eaves above Cam m',
      'Ridge above Cam m',
      'Gable eave edges (0-based)',
    ],
    ...sheet.fronts.map((s) => {
      const { roof, foundation } = s
      return [
        s.owner,
        s.id,
        s.type,
        s.name,
        s.treatment,
        s.study ?? '',
        sheet.id,
        s.segment,
        m(s.along),
        m(s.offset),
        s.offset < 0 ? 'left' : 'right',
        s.edge,
        s.nominated ? 'study' : 'candidate',
        m(s.width),
        m(foundation),
        m(roof?.eaves),
        m(roof?.ridge),
        roof ? m(foundation + roof.eaves) : '',
        roof ? m(foundation + roof.ridge) : '',
        roof?.eaveEdge === undefined ? '' : roof.eaveEdge + ' and ' + (roof.eaveEdge + 2),
      ]
    }),
  ]
}
