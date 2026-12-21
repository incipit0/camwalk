import assert from 'node:assert/strict'
import { test, type TestContext } from 'node:test'
import { BitmapDecoder } from '../../client/src/three/bitmapDecoder'

const options: ImageBitmapOptions = { imageOrientation: 'flipY' }
const file = new Blob(['texture'])

function workers(t: TestContext) {
  const old = Object.getOwnPropertyDescriptor(globalThis, 'Worker')
  t.after(() => {
    if (old) Object.defineProperty(globalThis, 'Worker', old)
    else Reflect.deleteProperty(globalThis, 'Worker')
  })
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const started: Thread[] = []
  class Thread {
    jobs: { id: number; blob: Blob; options: ImageBitmapOptions }[] = []
    stopped = false
    onmessage!: (message: { data: { id: number; bitmap?: unknown } }) => void
    onerror!: (event: Event) => void
    constructor() {
      started.push(this)
    }
    postMessage(job: Thread['jobs'][number]) {
      this.jobs.push(job)
    }
    terminate() {
      this.stopped = true
    }
  }
  Object.defineProperty(globalThis, 'Worker', { value: Thread, configurable: true })
  return started
}

test('A single bitmap decoder matches out-of-order transfers and sleeps between walks', async (t) => {
  const threads = workers(t)
  const decoder = new BitmapDecoder()
  const a = decoder.decode(file, options)
  const b = decoder.decode(file, options)
  assert.equal(threads.length, 1)
  const worker = threads[0]
  const [first, second] = worker.jobs
  assert.equal(first.blob, file)
  assert.deepEqual(first.options, options)
  const bitmap = { close() {} }
  worker.onmessage({ data: { id: second.id, bitmap } })
  worker.onmessage({ data: { id: first.id } })
  assert.equal(await b, bitmap)
  assert.equal(await a, undefined)

  t.mock.timers.tick(14000)
  const c = decoder.decode(file, options)
  t.mock.timers.tick(1100)
  assert.equal(worker.stopped, false, 'a new job cancels idle shutdown')
  worker.onmessage({ data: { id: worker.jobs[2].id, bitmap } })
  assert.equal(await c, bitmap)
  t.mock.timers.tick(15000)
  assert.equal(worker.stopped, true)
  const d = decoder.decode(file, options)
  assert.equal(threads.length, 2)
  decoder.close()
  assert.equal(await d, undefined)
  assert.equal(threads[1].stopped, true)
  let closed = 0
  threads[1].onmessage({ data: { id: threads[1].jobs[0].id, bitmap: { close: () => closed++ } } })
  assert.equal(closed, 1)
})

for (const failure of ['blocked', 'timeout', 'transfer'] as const) {
  test('Bitmap decoder releases all queued requests on ' + failure, async (t) => {
    const threads = workers(t)
    const decoder = new BitmapDecoder()
    const a = decoder.decode(file, options)
    const worker = threads[0]
    if (failure === 'transfer')
      worker.postMessage = () => {
        throw new Error('Blob unavailable')
      }
    const b = decoder.decode(file, options)
    if (failure === 'blocked') worker.onerror(new Event('error'))
    if (failure === 'timeout') t.mock.timers.tick(5000)
    assert.deepEqual(await Promise.all([a, b]), [undefined, undefined])
    assert.equal(worker.stopped, true)
    assert.equal(await decoder.decode(file, options), undefined)
    assert.equal(threads.length, 1, 'use the browser fallback for the rest of this walk')
  })
}
