import type { Feature } from '../../geo'

// The import includes both a relation and its outer way for these sites.
// Draw the named school and the complete terrace. Keep the two source IDs
// independent if a subsequent survey separates either outline or courtyard.
const pairs = [
  ['r317791', 'w44023552'],
  ['w1427203672', 'r19566059'],
]

export function duplicateOutlines(buildings: Feature[]) {
  const aliases = new Map<string, string>()
  for (const [duplicate, primary] of pairs) {
    const a = buildings.find((b) => b.id === duplicate)
    const b = buildings.find((b) => b.id === primary)
    if (a && b && JSON.stringify([a.points, a.holes]) === JSON.stringify([b.points, b.holes]))
      aliases.set(duplicate, primary)
  }
  return aliases
}
