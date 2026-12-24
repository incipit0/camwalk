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

// Use the same spelling rules in the two area inventories and the offline map.
// Compare IDs before normalizing punctuation so part .2 never matches its parent.
export function featureFilter(query: string) {
  const raw = query.trim().toLowerCase()
  const byId = /^[wr]\d+(?:\.\d+)?$/.test(raw)
  const key = normalize(raw)
  return (id: string, labels: (string | undefined)[]) =>
    byId ? raw === id : !!key && labels.some((label) => !!label && normalize(label).includes(key))
}

export function searchBuildings(buildings: BuildingRecord[], query: string) {
  const id = query.trim().toLowerCase()
  if (/^[wr]\d+(?:\.\d+)?$/.test(id)) return buildings.filter((b) => b.id === id)
  const key = normalize(query)
  if (!key) return buildings
  const words = key.split(' ')
  // A partial match can span unrelated fields, e.g. Cambridge Central
  // Telephone Exchange on Post Office Terrace. Show the named shop first.
  const entrances: BuildingRecord[] = []
  const exact: BuildingRecord[] = []
  const partial: BuildingRecord[] = []
  for (const b of buildings) {
    const labels = [b.name, b.address, ...b.aliases, ...b.frontages.map((f) => f.address)]
    const text = normalize([...labels, b.tags.operator, b.tags.brand, b.tags.ref].join(' '))
    if (!words.every((word) => (/^\d/.test(word) ? text.split(' ').includes(word) : text.includes(word))))
      continue
    // Prefer the entrance with a preview over a similarly named structure,
    // such as the car park above Grand Arcade.
    if (b.approaches.some((a) => normalize(a.name) === key || normalize(a.address ?? '') === key))
      entrances.push(b)
    else if (labels.some((label) => label && normalize(label) === key)) exact.push(b)
    else partial.push(b)
  }
  return [...entrances, ...exact, ...partial]
}
