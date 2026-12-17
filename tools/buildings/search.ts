import type { BuildingRecord } from './records'

export function normalize(text: string) {
  return text
    .normalize('NFD')
    .toLowerCase()
    .replace(/\p{M}|['’]/gu, '')
    .replace(/\bsaint\b/g, 'st')
    .replace(/\bsydney\b/g, 'sidney')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

export function searchBuildings(buildings: BuildingRecord[], query: string) {
  const key = normalize(query)
  if (!key) return buildings
  if (/^[wr]\d+$/.test(key)) return buildings.filter((b) => b.id === key)
  const words = key.split(' ')
  return buildings.filter((b) => {
    const text = normalize(
      [
        b.name,
        b.address,
        ...b.aliases,
        b.tags.operator,
        b.tags.brand,
        b.tags.ref,
        ...b.frontages.map((f) => f.address),
      ].join(' ')
    )
    return words.every((word) => (/^\d/.test(word) ? text.split(' ').includes(word) : text.includes(word)))
  })
}
