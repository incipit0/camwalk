import express from 'express'
import { createServer } from 'node:http'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { Server } from 'socket.io'
import {
  clamp,
  coats,
  zones,
  area,
  spawn,
  type ClientEvents,
  type ServerEvents,
  type Player,
  type Room,
} from '@camwalk/shared'
import { openStore } from './store'
import { concierge } from './concierge'

const clean = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '')
type Guest = { player: Player; room: Room; token: string; pending?: boolean }

export function createWorld(filename: string) {
  const db = openStore(filename)
  const app = express()
  const http = createServer(app)
  const io = new Server<ClientEvents, ServerEvents>(http, { maxHttpBufferSize: 2_000_000 })
  const rooms = new Map<string, Room>()
  const guests = new Map<string, Guest>()
  function canSee(a: Guest, b: Guest) {
    return a.room === b.room || (a.player.zone === b.player.zone && a.player.public && b.player.public)
  }
  function sync(room: Room) {
    io.to(room.code).emit('room', room)
  }
  function nearby() {
    const commons = [...guests.values()].filter((g) => g.player.public)
    for (const g of guests.values()) {
      io.to(g.player.id).emit(
        'nearby',
        commons.filter((b) => g.room !== b.room && canSee(g, b)).map((b) => b.player)
      )
    }
  }
  function audience(g: Guest) {
    const ids = [g.room.code]
    if (g.player.public)
      for (const other of guests.values()) {
        if (other.room !== g.room && canSee(g, other)) ids.push(other.player.id)
      }
    return io.to(ids)
  }

  app.use(express.json({ limit: '8kb' }))
  app.post('/api/concierge', async (req, res) => {
    const request = clean(req.body?.request, 400)
    const guest = [...guests.values()].find((g) => g.token === req.body?.token)
    if (!guest) return void res.status(401).json({ error: 'Join a room first.' })
    if (!request || guest.pending) return void res.status(400).json({ error: 'One wish at a time.' })
    const { room, player } = guest
    guest.pending = true
    try {
      const reply = await concierge(request, player.zone, player)
      if (!guests.has(player.id)) return void res.sendStatus(410)
      const action = reply.action
      if (action.kind === 'spawn_item') {
        const { itemName, emoji, description, targetPlayers } = action
        // One visit per order, with separate item effects for each recipient.
        audience(guest).emit('effect', player.id, 'bell')
        for (const member of room.members) {
          if (
            room.members.length === 2 &&
            targetPlayers !== 'both' &&
            (targetPlayers === 'me') !== (member === player)
          )
            continue
          member.item = { itemName, emoji, description }
          audience(guests.get(member.id)!).emit('effect', member.id, 'sparkle')
        }
        sync(room)
        nearby()
      }
      io.to(room.code).emit('chat', { id: randomUUID(), by: 'pip', name: 'Pip', text: reply.message })
      res.json(reply)
    } catch {
      res.status(503).json({ error: 'Pip is on a tea break. Try again.' })
    } finally {
      guest.pending = false
    }
  })
  app.use(express.static(fileURLToPath(new URL('../../client/dist', import.meta.url))))

  // Allow clients to probe for the optional Blender export without an error on a procedural install.
  app.head('/models/cambridge.glb', (_, res) => res.sendStatus(204))
  io.on('connection', (socket) => {
    socket.on('join', (options, done) => {
      if (typeof done !== 'function') return
      const name = clean(options?.name, 20)
      if (!name || guests.has(socket.id)) return done({ error: 'Please enter your name.' })
      const code = options.room ? clean(options.room, 32).toUpperCase() : db.create()
      if (!db.exists(code)) return done({ error: 'Unknown invitation. Check your link or start a new walk.' })
      const room: Room = rooms.get(code) ?? {
        code,
        members: [],
        // Legacy fields stay neutral for existing clients. Stored photos and old passes remain intact.
        unlocked: [],
        game: null,
        fire: false,
      }
      if (room.members.length >= 2) return done({ error: 'Both spaces are taken. Try a new session.' })
      const slot = room.members[0]?.slot === 0 ? 1 : 0
      const coat = Object.values(coats).includes(options.coat) ? options.coat : coats.Rose
      const wanted = options.zone ?? room.members[0]?.zone ?? 'parade'
      // Reconnections from older versions can still request an obsolete indoor zone.
      const start = spawn(
        ['court', 'market', 'river', 'trumpington'].includes(wanted) ? wanted : 'parade',
        slot
      )
      const player: Player = {
        ...start,
        id: socket.id,
        slot,
        name,
        coat,
        public: !!options.public,
        zone: area(start.x, start.z),
        voice: false,
      }
      const guest: Guest = { room, player, token: randomUUID() }
      guests.set(socket.id, guest)
      room.members.push(player)
      rooms.set(code, room)
      socket.join(code)
      done({ room, token: guest.token })
      sync(room)
      nearby()
      socket.on('move', (pos) => {
        if (!pos || ![pos.x, pos.y, pos.z, pos.yaw, pos.pitch].every(Number.isFinite)) return
        const { bodyYaw } = pos
        if (bodyYaw !== undefined && !Number.isFinite(bodyYaw)) return
        const point = {
          x: clamp(pos.x, -427, 358),
          y: clamp(pos.y, -1, 64),
          z: clamp(pos.z, -428, 316),
          yaw: Math.atan2(Math.sin(pos.yaw), Math.cos(pos.yaw)),
          bodyYaw: bodyYaw === undefined ? undefined : Math.atan2(Math.sin(bodyYaw), Math.cos(bodyYaw)),
          pitch: clamp(pos.pitch, -1.5, 1.5),
          seated: pos.seated === true,
        }
        const region = area(point.x, point.z)
        // Resolve simultaneous attempts to take the same chair in server order.
        if (
          point.seated &&
          !player.seated &&
          [...guests.values()].some(
            (other) =>
              other !== guest &&
              other.player.zone === region &&
              canSee(guest, other) &&
              other.player.seated &&
              Math.hypot(point.x - other.player.x, point.z - other.player.z) < 0.45
          )
        ) {
          socket.emit('warp', player)
          socket.emit('notice', 'Someone is sitting here. Try the other chair.')
          return
        }
        if (region !== player.zone) {
          Object.assign(player, point, { zone: region })
          sync(room)
          nearby()
        } else Object.assign(player, point)
        audience(guest).except(socket.id).emit('moved', socket.id, point)
      })
      socket.on('drop', () => {
        if (!player.item) return
        const { item, x, y, z, yaw, pitch, bodyYaw } = player
        delete player.item
        audience(guest).emit('dropped', randomUUID(), item, { x, y, z, yaw: bodyYaw ?? yaw, pitch })
        sync(room)
        nearby()
      })
      socket.on('mingle', (value) => {
        player.public = value === true
        sync(room)
        nearby()
      })
      socket.on('voice', (active) => {
        player.voice = active === true
        sync(room)
        nearby()
      })
      socket.on('signal', (id, data) => {
        const other = guests.get(id)
        if (
          !player.voice ||
          !other?.player.voice ||
          other === guest ||
          !canSee(guest, other) ||
          other.player.zone !== player.zone ||
          !data ||
          typeof data !== 'object'
        )
          return
        const { description, candidate } = data
        if (
          description &&
          (description.type === 'offer' || description.type === 'answer') &&
          typeof description.sdp === 'string'
        ) {
          io.to(id).emit('signal', player.id, { description })
        } else if (candidate && typeof candidate.candidate === 'string') {
          io.to(id).emit('signal', player.id, { candidate })
        }
      })
      socket.on('chat', (value) => {
        const text = clean(value, 280)
        if (text) audience(guest).emit('chat', { id: randomUUID(), by: player.id, text, name })
      })
      socket.on('bell', () => audience(guest).emit('effect', player.id, 'bell'))
      socket.on('sip', () => {
        if (player.item) audience(guest).emit('effect', player.id, 'sip')
      })
      socket.on('photo', (photo, done) => {
        if (typeof done !== 'function') return
        const data = photo?.data
        if (
          typeof data !== 'string' ||
          data.length > 1_800_000 ||
          !/^data:image\/(webp|jpeg|png);base64,[a-zA-Z0-9+/]+=*$/.test(data)
        )
          return done(false)
        db.save(code, clean(photo.caption, 80) || zones[player.zone], data)
        done(true)
        io.to(code).emit('saved')
      })
      socket.on('album', (page, done) => {
        if (typeof done === 'function')
          done(db.photos(code, Number.isSafeInteger(page) ? clamp(page, 0, 1e6) : 0))
      })
      socket.on('disconnect', () => {
        guests.delete(player.id)
        room.members = room.members.filter((m) => m !== player)
        if (!room.members.length) rooms.delete(code)
        else sync(room)
        nearby()
      })
    })
  })
  return {
    http,
    close: async () => {
      await io.close()
      db.close()
    },
  }
}
