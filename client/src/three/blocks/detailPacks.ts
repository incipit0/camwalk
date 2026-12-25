import type { BuildingDetail } from './types'

type Model = { id: string }
export type PackSource<T extends Model = BuildingDetail> = { ids: string[]; load: () => Promise<T[]> }

// Cache code, never geometry. A pack may complete after a teleport. Only
// mounted tiles that still depend on it will be told to repaint.
export class DetailPack {
  private pending?: Promise<void>
  private listeners = new Set<() => void>()
  ready = false

  constructor(
    private source: PackSource<Model>,
    private models: { set(id: string, model: Model): unknown }
  ) {}

  get key() {
    return this.source.ids[0]
  }

  load() {
    if (!this.pending) {
      this.pending = this.source
        .load()
        .then((models) => {
          const ids = this.source.ids
          if (models.length !== ids.length || ids.some((id, i) => models[i]?.id !== id))
            throw new Error('Mismatched regional detail for ' + ids.join(', '))
          for (const model of models) this.models.set(model.id, model)
          this.ready = true
          for (const notify of this.listeners) notify()
        })
        .catch((error) => {
          this.pending = undefined
          throw error
        })
    }
    return this.pending
  }

  subscribe(notify: () => void) {
    this.listeners.add(notify)
    return () => this.listeners.delete(notify)
  }
}

export function detailCatalogue(
  footprints: { has(id: string): boolean },
  eager: Record<string, BuildingDetail>,
  deferred: PackSource[],
  // Streets and homes that load with their tiles but have no detail of their own.
  others: DetailPack[] = []
) {
  const models = new Map<string, BuildingDetail>()
  const byId = new Map<string, DetailPack>()
  for (const [path, model] of Object.entries(eager)) {
    const id = path.split('/').pop()!.slice(0, -3)
    if (!footprints.has(id) || id !== model.id || models.has(id))
      throw new Error('Duplicate, unknown or mismatched building ID at ' + path)
    models.set(id, model)
  }
  const packs = deferred.map((source) => {
    const pack = new DetailPack(source, models)
    for (const id of source.ids) {
      if (!footprints.has(id) || models.has(id) || byId.has(id))
        throw new Error('Duplicate or unknown regional building ID ' + id)
      byId.set(id, pack)
    }
    return pack
  })
  return {
    // Party walls depend on catalogue membership, even before the first
    // visit. A missing model deliberately selects the existing fitted facade.
    has: (id: string) => models.has(id) || byId.has(id),
    get: (id: string) => models.get(id),
    values: () => models.values(),
    loadAll: () => Promise.all([...packs, ...others].map((p) => p.load())),
    tile(buildings: { id: string }[], more: DetailPack[] = []) {
      const needed = new Set(more)
      for (const { id } of buildings) {
        const pack = byId.get(id)
        if (pack) needed.add(pack)
      }
      if (!needed.size) return
      const packs = [...needed]
      return {
        packs,
        revision: () => packs.reduce((n, pack) => n + Number(pack.ready), 0),
        subscribe(notify: () => void) {
          const remove = packs.map((pack) => pack.subscribe(notify))
          return () => remove.forEach((off) => off())
        },
      }
    },
  }
}

// The fitted facade stays on screen during delays and network failures.
// Retry a transient failure while nearby, and try again on a future visit.
export function requestDetail(pack: DetailPack) {
  let cancelled = false
  let timer: ReturnType<typeof setTimeout> | undefined
  const attempt = (retry: boolean) => {
    pack.load().catch((error) => {
      if (cancelled) return
      if (retry) timer = setTimeout(() => attempt(false), 1500)
      else console.warn('Using fitted buildings until the next visit', error)
    })
  }
  if (!pack.ready) attempt(true)
  return () => {
    cancelled = true
    clearTimeout(timer)
  }
}
