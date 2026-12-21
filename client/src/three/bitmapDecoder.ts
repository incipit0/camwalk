// Keep the handler self-contained. A separate script request can sit
// behind the opening photographs for seconds on a busy connection.
async function readImage({ data }: MessageEvent<{ id: number; blob: Blob; options: ImageBitmapOptions }>) {
  const { id, blob, options } = data
  let bitmap: ImageBitmap | undefined
  try {
    bitmap = await createImageBitmap(blob, options)
    self.postMessage({ id, bitmap }, { transfer: [bitmap] })
  } catch {
    bitmap?.close()
    self.postMessage({ id })
  }
}

function openDecoder() {
  const source = new Blob(['self.onmessage = ', readImage.toString()], { type: 'text/javascript' })
  const url = URL.createObjectURL(source)
  try {
    return new Worker(url)
  } finally {
    URL.revokeObjectURL(url)
  }
}

type Reply = { id: number; bitmap?: ImageBitmap }
type Pending = { resolve: (bitmap?: ImageBitmap) => void; timer: ReturnType<typeof setTimeout> }

// Even with createImageBitmap, a large WebP can tie up the main thread
// just before its promise settles. Share one decoder across the walk's
// existing bounded upload queue. The compressed file and recovery image
// stay with the caller, including when workers are unavailable.
export class BitmapDecoder {
  private worker?: Worker
  private next = 0
  private pending = new Map<number, Pending>()
  private disabled = false
  private idle?: ReturnType<typeof setTimeout>

  private start() {
    const worker = openDecoder()
    worker.onmessage = ({ data }: MessageEvent<Reply>) => {
      const call = this.pending.get(data.id)
      if (!call) return data.bitmap?.close()
      clearTimeout(call.timer)
      this.pending.delete(data.id)
      call.resolve(data.bitmap)
      if (!this.pending.size) this.idle = setTimeout(() => this.stop(), 15000)
    }
    worker.onerror = worker.onmessageerror = (event: Event) => {
      event.preventDefault()
      if (worker === this.worker) this.close()
    }
    return worker
  }

  private stop() {
    clearTimeout(this.idle)
    this.worker?.terminate()
    this.worker = undefined
  }

  close() {
    this.disabled = true
    this.stop()
    for (const { resolve, timer } of this.pending.values()) {
      clearTimeout(timer)
      resolve()
    }
    this.pending.clear()
  }

  async decode(blob: Blob, options: ImageBitmapOptions) {
    if (this.disabled || typeof Worker === 'undefined') return
    clearTimeout(this.idle)
    try {
      const worker = (this.worker ??= this.start())
      const id = this.next++
      return await new Promise<ImageBitmap | undefined>((resolve) => {
        // A suspended decoder can leave all four slots waiting. Release
        // every waiting decode and use the ordinary browser path from then on.
        const timer = setTimeout(() => this.close(), 5000)
        this.pending.set(id, { resolve, timer })
        worker.postMessage({ id, blob, options })
      })
    } catch {
      // A blocked worker or unsupported Blob transfer can fail synchronously.
      this.close()
    }
  }
}
