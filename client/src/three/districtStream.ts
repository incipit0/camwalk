import { Group, type Camera } from 'three'
import { beginBuild, build, disposeGroup, type Kit } from './kit'
import { SignBudget, signVisibility } from './signFaces'
import type { regionalDistricts } from './Region'

export type District = {
  paint: (kit: Kit) => void
  sections?: (kit: Kit) => Iterator<void>
  distance: (x: number, z: number) => number
  detail?: (typeof regionalDistricts)[number]['detail']
}

type Entry = {
  district: District
  priority: number
  model?: Group
  advance?: ReturnType<typeof beginBuild>
  signs?: ReturnType<typeof signVisibility>
  unsubscribe?: () => void
}

// One stream per scene. The opening and offline tools build the complete
// selection. During play, keep the street under the camera synchronous and
// spend a few milliseconds per frame on the surrounding blocks.
export class DistrictStream {
  readonly root = new Group()
  private active = new Map<District, Entry>()
  private pending = new Set<Entry>()
  private retired: Group[] = []
  private signBudget = new SignBudget()

  private detach(model: Group) {
    this.root.remove(model)
    // Three releases a linked program with its last material. Let the
    // replacement draw acquire it before disposing the outgoing street.
    if (this.retired.push(model) === 1) queueMicrotask(() => this.release())
  }

  private release() {
    for (const model of this.retired) disposeGroup(model)
    this.retired.length = 0
  }

  select(wanted: Set<District>) {
    for (const [district, entry] of this.active) {
      if (wanted.has(district)) continue
      this.active.delete(district)
      this.pending.delete(entry)
      entry.unsubscribe?.()
      if (entry.model) this.detach(entry.model)
    }
    for (const district of wanted) {
      if (this.active.has(district)) continue
      const entry: Entry = { district, priority: 0 }
      this.active.set(district, entry)
      this.pending.add(entry)
      // Read the latest revision at build time. Several packs can finish
      // before the next frame, or before we even reach this tile.
      entry.unsubscribe = district.detail?.subscribe(() => {
        // A second pack can change a building that we passed on an earlier frame.
        entry.advance = undefined
        this.pending.add(entry)
      })
    }
  }

  buildPending(budgetMs: number, x = 0, z = 0) {
    if (!this.pending.size) return
    const start = performance.now()
    const jobs = [...this.pending]
    if (Number.isFinite(budgetMs)) {
      // Re-rank only outstanding jobs. A short second teleport may stay
      // inside the 45 m selection interval but land on a different tile.
      for (const job of jobs) job.priority = Math.max(0, job.district.distance(x, z) - 25)
      jobs.sort((a, b) => a.priority - b.priority || Number(!!a.model) - Number(!!b.model))
    }
    for (const entry of jobs) {
      // Never defer first coverage beneath the player. An upgrade, even
      // nearby, can wait with the fitted building still in place.
      const urgent = !entry.model && entry.priority === 0
      if (!urgent && performance.now() - start >= budgetMs) break
      const { paint, detail, sections } = entry.district
      // Start work within the normal frame budget. An upgrade beside
      // the player can use a little longer before the next yield.
      const until = urgent ? Infinity : start + (entry.priority > 0 ? budgetMs : Math.max(budgetMs, 11))
      if (sections && Number.isFinite(until)) entry.advance ??= beginBuild(sections)
      // A short jump can promote a half-built block. Finish that same Kit.
      const model = entry.advance ? entry.advance(until) : build(paint)
      if (!model) break
      entry.advance = undefined
      if (detail && detail.revision() < detail.packs.length) model.userData.fittedAt = performance.now()
      this.pending.delete(entry)
      if (entry.model) this.detach(entry.model)
      this.root.add(model)
      entry.model = model
      entry.signs = signVisibility(model)
    }
  }

  updateSigns(camera: Camera, xr: boolean, progressive: boolean) {
    const budget = progressive && !xr ? this.signBudget : undefined
    budget?.reset(camera)
    for (const entry of this.active.values()) entry.signs?.(camera, xr, budget)
  }

  dispose() {
    this.select(new Set())
    this.release()
  }
}
