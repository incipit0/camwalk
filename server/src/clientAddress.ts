import type { IncomingHttpHeaders } from 'node:http'
import { isIP } from 'node:net'

type AddressRequest = { socket: { remoteAddress?: string }; headers: IncomingHttpHeaders }

// Socket.IO can supply the peer captured at handshake even after polling switches sockets.
export function clientAddress(req: AddressRequest, peer = req.socket.remoteAddress ?? '') {
  // Trust only the explicitly configured local tunnel, never arbitrary forwarded headers.
  if (process.env.CAMWALK_CLOUDFLARE !== '1' || !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(peer))
    return peer
  const forwarded = req.headers['cf-connecting-ip']
  return typeof forwarded === 'string' && isIP(forwarded) ? forwarded : peer
}
