import { Group, PerspectiveCamera, type Camera } from 'three'
import { beginBuild, build, disposeGroup, type Kit } from './kit'
import { SignBudget, signVisibility } from './signFaces'
import type { regionalDistricts } from './Region'
import { districtBytes, DistrictReserve } from './districtReserve'

export type District = {
  paint: (kit: Kit) => void
  sections?: (kit: Kit) => Iterator<void>
  distance: (x: number, z: number) => number
  detail?: (typeof regionalDistricts)[number]['detail']
}

type Landing = { x: number; z: number; yaw: number }

type Entry = {
  district: District
  priority: number
  inFocus?: boolean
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
  private releaseQueued = false
  private recent = new DistrictReserve((model) => this.detach(model))
  private lastX?: number
  private lastZ = 0
  private ahead?: Set<District>
  private landing?: { target: Landing; jobs: Map<District, Entry>; bytes: number }
  private signBudget = new SignBudget()

  // Prepare only sectioned, static buildings beside the intended landing.
  // The eye can be a few metres behind the avatar. Include that margin
  // around the 50 m arrival area and the 38 m sightline used below.
  private nearby({ x, z, yaw }: Landing, blocks: readonly District[]) {
    const forwardX = x - Math.sin(yaw) * 40
    const forwardZ = z - Math.cos(yaw) * 40
    const candidates: Entry[] = []
    for (const district of blocks) {
      if (!district.sections || district.detail || this.active.has(district) || this.recent.has(district))
        continue
      const near = district.distance(x, z)
      const focus = district.distance(forwardX, forwardZ)
      if (near <= 55 || focus <= 43) candidates.push({ district, priority: Math.min(near, 35 + focus) })
    }
    candidates.sort((a, b) => a.priority - b.priority)
    return new Map(candidates.slice(0, 6).map((e) => [e.district, e]))
  }

  // Keep these off the current street, including its shadows and reflection.
  // Only select() can admit a model, after the actual landing is confirmed.
  prepareArrival(target: Landing | undefined, blocks: readonly District[], until: number) {
    if (target !== this.landing?.target) {
      this.clearLanding()
      if (target) this.landing = { target, jobs: this.nearby(target, blocks), bytes: 0 }
    }
    if (!this.landing) return
    for (const entry of this.landing.jobs.values()) {
      if (entry.model) continue
      if (performance.now() >= until) break
      entry.advance ??= beginBuild(entry.district.sections!)
      const model = entry.advance(until)
      if (!model) break
      entry.advance = undefined
      const bytes = districtBytes(model)
      if (this.landing.bytes + bytes > 12 * 1024 ** 2) {
        this.landing.jobs.delete(entry.district)
        disposeGroup(model)
        break
      }
      entry.model = model
      this.landing.bytes += bytes
    }
  }

  private clearLanding() {
    if (!this.landing) return
    for (const { model } of this.landing.jobs.values()) if (model) disposeGroup(model)
    this.landing = undefined
  }

  private detach(model: Group) {
    this.root.remove(model)
    this.retired.push(model)
    this.deferRelease()
  }

  private deferRelease() {
    if (this.releaseQueued || !this.retired.length) return
    this.releaseQueued = true
    // Keep shared programs through the replacement draw. A jump can drop
    // many streets together. Spread disposal over subsequent frames, but
    // cap detached groups even under back-to-back teleports.
    queueMicrotask(() => {
      this.releaseQueued = false
      this.release(this.lastX === undefined ? Infinity : performance.now() + 2)
    })
  }

  private release(until = Infinity) {
    while (this.retired.length) {
      disposeGroup(this.retired.shift()!)
      if (this.retired.length <= 64 && performance.now() >= until) break
    }
  }

  select(wanted: Set<District>, ahead?: Set<District>, retained?: Set<District>) {
    this.ahead = ahead
    // Claim returning groups before departures can displace them.
    for (const district of wanted) this.enter(district)
    if (ahead) for (const district of ahead) this.enter(district)
    if (retained) this.recent.expire(retained)
    else this.recent.clear()
    for (const [district, entry] of this.active) {
      if (wanted.has(district) || ahead?.has(district)) continue
      this.active.delete(district)
      const pending = this.pending.delete(entry)
      entry.unsubscribe?.()
      if (!entry.model) continue
      // Keep only complete geometry for a short reversal. Detached models
      // have no draw, sign traversal, shader update or pack subscription.
      const complete = !pending && entry.model.userData.fittedAt === undefined
      const arrival = this.lastX !== undefined && district.distance(this.lastX, this.lastZ) <= 25
      if (retained && complete && (arrival || retained.has(district))) {
        this.root.remove(entry.model)
        this.recent.keep(district, entry.model, arrival)
      } else this.detach(entry.model)
    }
  }

  private enter(district: District) {
    if (this.active.has(district)) return
    const entry: Entry = this.landing?.jobs.get(district) ?? { district, priority: 0 }
    this.landing?.jobs.delete(district)
    this.active.set(district, entry)
    const model = entry.model ?? this.recent.take(district)
    if (model) {
      this.root.add(model)
      entry.model = model
      entry.signs = signVisibility(model)
    } else this.pending.add(entry)
    // Read the latest revision at build time. Several packs can finish
    // before the next frame, or before we even reach this tile.
    entry.unsubscribe = district.detail?.subscribe(() => {
      // A second pack can change a building that we passed on an earlier frame.
      entry.advance = undefined
      this.pending.add(entry)
    })
  }

  buildPending(budgetMs: number, x = 0, z = 0, camera?: Camera) {
    this.lastX = Number.isFinite(budgetMs) ? x : undefined
    this.lastZ = z
    this.recent.expire()
    this.deferRelease()
    if (!this.pending.size) return
    const start = performance.now()
    const jobs = [...this.pending]
    if (Number.isFinite(budgetMs)) {
      // Re-rank only outstanding jobs. A short second teleport may stay
      // inside the 45 m selection interval but land on a different tile.
      // Recheck the current view each frame in case the player has turned.
      // Zoom pushes the focus further along the sightline. It never changes
      // the first-coverage guarantee around the player.
      const view = camera?.matrixWorld.elements
      const lead = camera instanceof PerspectiveCamera ? Math.min(100, 40 * camera.zoom) : 40
      for (const job of jobs) {
        let priority = Math.max(0, job.district.distance(x, z) - 25)
        if (view && priority > 10) {
          const focus = job.district.distance(x - lead * view[8], z - lead * view[10])
          // Include the opposite bank from either eye or shoulder height.
          job.inFocus = focus <= 38
          priority = Math.min(priority, 10 + focus)
        } else job.inFocus = false
        if (priority && this.ahead?.has(job.district)) priority += 1000
        job.priority = priority
      }
      jobs.sort((a, b) => a.priority - b.priority || Number(!!a.model) - Number(!!b.model))
    }
    for (const entry of jobs) {
      // Never defer first coverage beneath the player. An upgrade, even
      // nearby, can wait with the fitted building still in place.
      const urgent = !entry.model && entry.priority === 0
      const budget = this.ahead?.has(entry.district) ? Math.min(budgetMs, 2) : budgetMs
      if (!urgent && performance.now() - start >= budget) break
      const { paint, detail, sections } = entry.district
      // Start work within the normal frame budget. An upgrade beside
      // the player can use a little longer before the next yield.
      const until = urgent ? Infinity : start + (entry.priority > 0 ? budget : Math.max(budget, 11))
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

  // buildPending ranks the first shells along the sightline as well as
  // those beside the player. Never wait on a replacement or distant tile.
  hasArrivalCoverage() {
    for (const job of this.pending)
      if (!job.model && (job.priority <= 25 || job.inFocus) && !this.ahead?.has(job.district)) return false
    return true
  }

  updateSigns(camera: Camera, xr: boolean, progressive: boolean) {
    const budget = progressive && !xr ? this.signBudget : undefined
    budget?.reset(camera)
    for (const entry of this.active.values()) entry.signs?.(camera, xr, budget)
  }

  // Detached models are outside the scene traversed on context loss.
  clearRecent() {
    this.clearLanding()
    this.recent.clear()
    this.release()
  }

  dispose() {
    this.clearLanding()
    this.select(new Set())
    this.release()
  }
}
