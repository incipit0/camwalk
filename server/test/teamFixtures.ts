import assert from 'node:assert/strict'
import type { Page } from 'playwright-core'
import { io, type Socket } from 'socket.io-client'
import {
  coats,
  poseVersion,
  type ClientEvents,
  type ConnectionEntry,
  type Room,
  type ServerEvents,
} from '@camwalk/shared'

type Account = { token?: string; playerId?: string }

export async function mapTravel(page: Page, name: string, action: 'Teleport' | 'Walk here' = 'Teleport') {
  await page.bringToFront()
  await page.keyboard.press('m')
  const map = page.getByRole('dialog', { name: 'City map' })
  const search = map.getByRole('searchbox')
  await search.fill(name)
  await search.press('Enter')
  await map.getByRole('button', { name: action, exact: true }).click()
}

// Use only with the test world's stub credential verifier.
export async function testAccount(url: string, name: string) {
  const reply = await fetch(url + '/api/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ credential: name }),
  })
  assert.ok(reply.ok)
  const { token, playerId } = await reply.json()
  assert(typeof token === 'string' && typeof playerId === 'string')
  return { token, playerId }
}

export async function social(url: string, token?: string, playerId = '', action?: string, details?: object) {
  const response = await fetch(url + '/api/friends' + (playerId ? '/' + playerId : ''), {
    method: action ? 'POST' : 'GET',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: action && JSON.stringify({ action, ...details }),
  })
  return { status: response.status, data: await response.json() }
}

export async function makeFriends(url: string, from: Account, to: Account) {
  assert.equal((await social(url, from.token, to.playerId, 'request')).status, 200)
  assert.equal((await social(url, to.token, from.playerId, 'accept')).status, 200)
}

export async function sendInvite(url: string, from: Account, to: Account, room: string) {
  const sent = await social(url, from.token, to.playerId, 'invite', { room })
  assert.equal(sent.status, 200)
  const id = sent.data.find((friend: ConnectionEntry) => friend.playerId === to.playerId)?.sentInvite
  assert(typeof id === 'string')
  return id
}

export async function inviteFriend(url: string, from: Account, to: Account, room: string) {
  await makeFriends(url, from, to)
  return sendInvite(url, from, to, room)
}

export type WalkHost = { account?: Account; room: Room }

export async function joinWalker(url: string, name: string, team?: 'host' | WalkHost) {
  const account = team && (await testAccount(url, name))
  let invitation: string | undefined
  if (team && team !== 'host') {
    assert(team.account && account)
    invitation = await inviteFriend(url, team.account, account, team.room.code)
  }
  const socket: Socket<ServerEvents, ClientEvents> = io(url, {
    auth: { session: account?.token, poseVersion },
    transports: ['websocket'],
    reconnection: false,
    ackTimeout: 3000,
  })
  try {
    const reply = await socket.emitWithAck('join', {
      name,
      coat: coats.Honey,
      team: team ? 'invite' : undefined,
      invitation,
    })
    if ('error' in reply) assert.fail(reply.error)
    return { socket, account, room: reply.room }
  } catch (error) {
    socket.disconnect()
    throw error
  }
}
