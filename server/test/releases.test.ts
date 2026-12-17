import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { io } from 'socket.io-client'
import { createWorld } from '../src/world'

test('switching web releases preserves sockets and supports lazy imports from the prior release', async (t) => {
  const base = mkdtempSync(join(tmpdir(), 'camwalk-web-'))
  const current = join(base, 'current')
  const previous = join(base, 'previous')
  const world = createWorld(':memory:', { current, previous })
  world.http.listen(0, '127.0.0.1')
  await once(world.http, 'listening')
  const address = world.http.address()
  assert.ok(address && typeof address !== 'string')
  const url = 'http://127.0.0.1:' + address.port
  const client = io(url, { transports: ['websocket'], reconnection: false })
  t.after(async () => {
    client.disconnect()
    await world.close()
    rmSync(base, { recursive: true, force: true })
  })
  function build(id: string) {
    mkdirSync(join(current, 'assets'), { recursive: true })
    writeFileSync(join(current, 'index.html'), id)
    writeFileSync(join(current, 'assets', id + '.js'), id)
  }
  build('v1')
  writeFileSync(join(current, 'obsolete.html'), 'old')
  await new Promise<void>((resolve, reject) => {
    client.once('connect', resolve)
    client.once('connect_error', reject)
  })
  const id = client.id
  assert.equal(await (await fetch(url)).text(), 'v1')
  renameSync(current, previous)
  build('v2')
  assert.equal(await (await fetch(url)).text(), 'v2')
  assert.equal(await (await fetch(url + '/assets/v2.js')).text(), 'v2')
  assert.equal(await (await fetch(url + '/assets/v1.js')).text(), 'v1')
  assert.equal((await fetch(url + '/obsolete.html')).status, 404)
  assert.equal(client.connected, true)
  assert.equal(client.id, id)
})
