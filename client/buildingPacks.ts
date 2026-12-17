import type { Plugin } from 'vite'
import cameras from './src/geo/regionalBlockViews.json'

// Four 135 m tiles per side. Bias both axes by one camera update (45 m)
// to keep the west end of Mill Road together. An extra half-cell offset
// on Z keeps the Station Square forecourt in a single pack too.
export function packName([x, z]: number[]) {
  return 'region-' + Math.floor((x + 45) / 540) + '-' + Math.floor((z + 270 + 45) / 540)
}

export function buildingPacks(): Plugin {
  const packs = new Map<string, string[]>()
  for (const { id, view } of cameras) {
    const name = packName(view)
    if (!packs.has(name)) packs.set(name, [])
    packs.get(name)!.push(id)
  }
  const prefix = 'virtual:camwalk/'
  return {
    name: 'camwalk-building-packs',
    enforce: 'pre',
    resolveId(source) {
      if (source.startsWith(prefix)) return '\0' + source
    },
    load(id) {
      if (id.endsWith('/src/three/blocks/discovery.ts')) {
        // Let Vite still discover new, uncatalogued work during development.
        // Only exclude files for which we also generate a pack below.
        const patterns = ['./[wr]*[0-9].ts', ...cameras.map(({ id }) => '!./' + id + '.ts')]
        const lazy = Array.from(
          packs,
          ([name, ids]) => `{ids:${JSON.stringify(ids)},load:()=>import('${prefix}${name}').then(m=>m.default)}`
        )
        return `export const eager = import.meta.glob(${JSON.stringify(patterns)}, { eager: true, import: 'default' })
                export const deferred = [${lazy.join(',')}] `
      }
      if (!id.startsWith('\0' + prefix)) return
      const sites = packs.get(id.slice(prefix.length + 1))!
      const imports = sites.map((site, i) => `import site${i} from '/src/three/blocks/${site}.ts'`)
      return imports.join('\n') + '\nexport default [' + sites.map((_, i) => 'site' + i).join(',') + ']'
    },
  }
}
