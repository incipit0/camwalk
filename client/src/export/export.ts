// Loaded by tools/export/buildings.mjs in its own page, outside the walk.
import { Box3, DefaultLoadingManager, type Group } from 'three'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import { city } from '../geo'
import { buildingUrl } from '../geo/buildingFootprints'
import coreViews from '../geo/blockViews.json'
import regionalViews from '../geo/regionalBlockViews.json'
import heights from '../geo/heights.json'
import { disposeGroup } from '../three/kit'
import { buildBuilding } from './building'
import { portableBuilding } from './portable'

function sources(id: string) {
  return {
    osm: {
      url: buildingUrl(id),
      attribution: city.attribution,
      copyright: city.copyright,
      license: city.license,
    },
    ...(Object.hasOwn(heights, id)
      ? {
          lidar: {
            attribution: '© Environment Agency copyright and/or database right 2022. All rights reserved.',
            license: 'https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/',
            method: 'tools/heights/README.md',
          },
        }
      : {}),
    materials: {
      attribution: 'Poly Haven',
      license: 'https://creativecommons.org/publicdomain/zero/1.0/',
      credits: 'client/public/materials/README.md',
    },
  }
}

export async function exportBuilding(id: string, splitColors = false) {
  const warnings = new Set<string>()
  const manager = DefaultLoadingManager
  const { onLoad, onError } = manager
  let source: Group | undefined
  let portable: Group | undefined
  try {
    // Hold the loading manager open across asynchronous pack imports. This
    // also resolves when every texture is already cached or none is needed.
    const ready = new Promise<void>((resolve) => {
      manager.onLoad = resolve
    })
    manager.onError = (url) => warnings.add('Could not load ' + url)
    manager.itemStart(id)
    const building = await buildBuilding(id).finally(() => manager.itemEnd(id))
    source = building.root
    await ready
    const result = await portableBuilding(source, splitColors)
    portable = result.root
    for (const warning of result.warnings) warnings.add(warning)

    const { layer, name, origin } = building
    const camera = (layer === 'core' ? coreViews : regionalViews).find((view) => view.id === id)
    const { projection } = city
    const bounds = new Box3().setFromObject(portable, true)
    const metadata = {
      id,
      layer,
      name,
      colorSource: splitColors ? 'material' : 'vertex',
      units: 'm',
      upAxis: 'Y',
      origin,
      projection,
      location: {
        lat: projection.lat - origin[2] / projection.north,
        lon: projection.lon + origin[0] / projection.east,
      },
      bounds: { min: bounds.min.toArray(), max: bounds.max.toArray() },
      camera: camera && { pos: camera.pos, view: camera.view, pitch: camera.pitch },
      sources: sources(id),
      warnings: [...warnings],
    }

    portable.userData.camwalk = { id, layer, origin }
    portable.userData.sources = metadata.sources
    const glb = await new GLTFExporter().parseAsync(portable, { binary: true, maxTextureSize: 1024 })
    if (!(glb instanceof ArrayBuffer)) throw new Error('Expected a binary glTF file')
    return { glb, metadata }
  } finally {
    manager.onLoad = onLoad
    manager.onError = onError
    if (portable) disposeGroup(portable)
    if (source) disposeGroup(source)
  }
}
