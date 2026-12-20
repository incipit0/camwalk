import assert from 'node:assert/strict'
import { test } from 'node:test'
import { clientAddress } from '../src/clientAddress'

test('Only an explicitly trusted local Cloudflare tunnel can supply a client address', (t) => {
  const previous = process.env.CAMWALK_CLOUDFLARE
  t.after(() => {
    if (previous === undefined) delete process.env.CAMWALK_CLOUDFLARE
    else process.env.CAMWALK_CLOUDFLARE = previous
  })
  const req = {
    socket: { remoteAddress: '127.0.0.1' },
    headers: { 'cf-connecting-ip': '192.0.2.1', 'x-forwarded-for': '192.0.2.2' },
  }
  process.env.CAMWALK_CLOUDFLARE = '0'
  assert.equal(clientAddress(req), '127.0.0.1')
  process.env.CAMWALK_CLOUDFLARE = '1'
  assert.equal(clientAddress(req), '192.0.2.1')
  assert.equal(clientAddress(req, '192.0.2.3'), '192.0.2.3')
  req.headers['cf-connecting-ip'] = '2001:db8::1'
  assert.equal(clientAddress({ socket: {}, headers: req.headers }, '::1'), '2001:db8::1')
  assert.equal(clientAddress(req, '::ffff:127.0.0.1'), '2001:db8::1')
  req.headers['cf-connecting-ip'] = '192.0.2.1, 192.0.2.2'
  assert.equal(clientAddress(req), '127.0.0.1')
  assert.equal(clientAddress({ ...req, headers: {} }), '127.0.0.1')
})
