import { bridgeSection, camDeckHeight } from './bridgeDecks'
import { terrainHeight } from './terrain'

export * from './lobby'
export * from './punts'
export * from './landingTerrain'
export * from './millStation'
export * from './terrain'
export * from './market'
export * from './bridgeDecks'

export const zones = {
  court: 'Pembroke College',
  rose: 'The Little Rose',
  museum: 'Fitzwilliam Museum',
  terraces: 'Museum Terraces',
  centre: 'Cambridge city centre',
  west: 'West Cambridge',
  northwest: 'Northwest Cambridge',
  north: 'North Cambridge',
  east: 'East Cambridge',
  southeast: 'Southeast Cambridge',
  south: 'South Cambridge',
  parade: 'King’s Parade',
  market: 'Market Square',
  river: 'River Cam',
  trumpington: 'Trumpington Street',
  // Old clients may still send these zone IDs. All three now resolve to the Parade.
  pub: 'King’s Parade',
  observatory: 'King’s Parade',
  cavendish: 'King’s Parade',
} as const
export type Zone = keyof typeof zones
export const games = { punting: 'river', telescope: 'observatory', cavendish_prism: 'cavendish' } as const
export type GameType = keyof typeof games
export type Point = { x: number; y: number }
export const puntReturnMs = 60_000
// The aft pair face the bow. The forward pair face their companions.
export function puntSeat(index: number) {
  return { x: index % 2 ? 0.36 : -0.36, z: index < 2 ? 1.225 : -2.025, yaw: index < 2 ? 0 : Math.PI }
}
// The berth index stays with the hull, even when the last rider leaves.
export type PuntState = {
  id: number
  x: number
  z: number
  yaw: number
  speed: number
  driver?: string
  riders: string[]
  seats: (string | null)[]
}
// Boat centre and stroke while aboard, including when walking on deck.
export type PuntPose = {
  id: number
  seat?: number
  x: number
  z: number
  yaw: number
  phase: number
  stroke: number
  drive: number
  steer: number
  low: number
  control: boolean
  speed: number
}
// Metres with Y up, radians with zero facing -Z. yaw/pitch control the view.
// y is the height of the soles above the Cam datum, including ground or deck.
// At spawn and for older clients, the initial body heading defaults to yaw.
export type Pose = {
  x: number
  y: number
  z: number
  yaw: number
  pitch: number
  bodyYaw?: number
  seated?: boolean
  punt?: PuntPose
}
// The open instrument case sits 0.817 m in front of the musician.
export const saxCorner = { x: 207.2, z: -232.87 }
export const saxYaw = -0.48
export const saxCase = {
  x: saxCorner.x - 0.817 * Math.sin(saxYaw),
  z: saxCorner.z - 0.817 * Math.cos(saxYaw),
}
// Ready for another toss as soon as the previous coin lands.
export const tipCooldownMs = 1100
export function canTipSax(p: Pose) {
  return (
    !p.seated &&
    !p.punt &&
    (p.x - saxCase.x) ** 2 + (p.z - saxCase.z) ** 2 <= 2.85 ** 2 &&
    Math.abs(p.y - terrainHeight(p.x, p.z)) < 0.15
  )
}
export type Profile = { name: string; coat: string }
// Accounts created before coat preferences were saved may have only a name.
export type SavedProfile = { name: string; coat?: string }
export type Walker = { playerId: string; name: string }
export type FriendState = 'incoming' | 'outgoing' | 'friends'
export type TeamInvitation = { id: string; walking: boolean; members: number; exclusive?: true }
export type ConnectionEntry = Walker & {
  state: FriendState
  unread: number
  online?: boolean
  invitation?: TeamInvitation
  sentInvite?: string
}
export type DirectMessage = { id: number; sender: string; text: string; sentAt: number }
export type MessageHistory = { messages: DirectMessage[]; hasOlder: boolean; cutoff: number }
export type FriendAction = 'request' | 'accept' | 'decline' | 'cancel' | 'remove'
export const voiceRadius = 25
// A towpath and a bridge deck can share the same map coordinates.
type Position = Pick<Pose, 'x' | 'y' | 'z'>
export function poseDistance(a: Position, b: Position) {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)
}
// Keep long views within an area. Across its edges, use distance to the
// walker or hull so a punt and its whole crew enter view together.
export const streetViewDistance = 120
export function inStreetView(a: Player, b: Player) {
  if (a.zone === b.zone) return true
  const p = a.punt ?? a
  const q = b.punt ?? b
  return (p.x - q.x) ** 2 + (p.z - q.z) ** 2 <= streetViewDistance ** 2
}
// Short hops beside a teammate do not light up the street.
export const teleportDistance = 3
export type TeleportPhase = 'rise' | 'fall' | 'cancel'
export const blinkCooldownMs = 4000
export const rizzRange = { z: 2, x: 5, c: 8 } as const
export type RizzKey = keyof typeof rizzRange
export const rizzCooldownMs = 1200
export const rizzImpactMs = 550
export type VoiceScope = 'team' | 'nearby'
export type PipGaze = {
  x: number
  y: number
  z: number
  yaw: number
  pitch: number
  zoom: number
  target?: string
  nearby: string[]
}
export const pipIdleMs = 45_000
export const pipMaxMs = 180_000
export function pipGreeting(name: string) {
  return `What's up, ${name}? I'm all ears.`
}
export const pipUnavailable = 'My API is broken now. Ask your own ChatGPT:)'
export type PipInvite = { id: string; owner: string; name: string }
export type PipTurn =
  | { kind: 'story' }
  | { kind: 'view'; view?: PipGaze }
  | { kind: 'question'; text: string; view?: PipGaze }
  | { kind: 'speech'; audio: Uint8Array; view?: PipGaze }
export type PipUpdate =
  | { kind: 'answer'; text: string; name?: string }
  | { kind: 'error'; text: string }
  | { kind: 'thinking' | 'ended' | 'left' | 'private' | 'offline' }
  | { kind: 'reset'; revision: number }
  | { kind: 'listening'; active: boolean }
// The two directions can differ when only one teammate has selected team voice.
export type VoiceLink = {
  id: string
  name: string
  send: boolean
  hear: 'team' | number | null
  pan: number
}
export type Item = { itemName: string; emoji: string; description: string; servings?: number }
export type Player = Profile &
  Pose & {
    id: string
    playerId?: string
    zone: Zone
    slot: number
    item?: Item
    voice: boolean
    voiceScope?: VoiceScope
    pip?: boolean
  }
export type NearbyWalker = Pick<Player, 'id' | 'name' | 'playerId' | 'coat'>
export type ChatScope = 'global' | 'team'
export type Chat = {
  id: string
  by: string
  text: string
  name: string
  scope?: ChatScope
  pipOwner?: string
  kind?: 'rizz'
}
export type GameState = {
  type: GameType
  host: string
  partner?: string
  progress: number
  lane: number
  bot: boolean
  pan: Point
  focus: number
  mirrors: [Point, Point]
}
export type GameInput = Partial<Pick<GameState, 'bot' | 'pan' | 'focus' | 'lane'>> & {
  pole?: boolean
  mirror?: Point & { index: number }
}
export type Signal = { description?: RTCSessionDescriptionInit; candidate?: RTCIceCandidateInit }
export type Lobby = { chat: Chat[] }
export type MapPing = { by: string; at: number; x: number; z: number }
export type Room = {
  code: string
  team?: 'invite'
  // Only invited teammates share this city. Presence is a separate account preference.
  exclusive?: true
  // Direct entry starts in Nearby until the first friend joins.
  startNearby?: true
  // Only waiting teams have a lobby. The first member in join order is the leader.
  lobby?: Lobby
  members: Player[]
  // Only teammates get room snapshots. Nearby players can see individual
  // avatars, so keep the team's temporary map marks off player poses.
  pings?: MapPing[]
  fire: boolean
  game: GameState | null
}
export type Join = Profile & {
  room?: string
  resume?: string
  invitation?: string
  invitePlayerId?: string
  zone?: Zone
  // The last walker can reconnect directly to the same kind of city.
  team?: 'invite' | 'solo' | 'exclusive'
}
export type Welcome = { room: Room; token: string; invitedName?: string; meet?: string } | { error: string }
export interface ClientEvents {
  fleet: () => void
  join: (options: Join, done: (reply: Welcome) => void) => void
  acceptInvite: (id: string, done: (reply: Welcome) => void) => void
  lobbyChat: (text: string) => void
  startWalk: (done: (started: boolean) => void) => void
  startExclusiveWalk: (done: (started: boolean) => void) => void
  teleport: (rising: boolean) => void
  move: (point: Pose, teleport?: boolean | 'blink', aboardWith?: string) => void
  rizz: (key: RizzKey, at: Position) => void
  clearRizzQueue: () => void
  follow: (id: string | null, done?: (leader: Pose | false) => void) => void
  mapPing: (roomCode: string, x: number, z: number) => void
  drop: () => void
  tip: () => void
  orderFood: (
    stallId: number,
    dishId: string,
    done: (result: 'served' | 'hands-full' | 'too-far' | 'unavailable') => void
  ) => void
  fire: (value: boolean) => void
  chat: (message: string | { text: string; scope: ChatScope; roomCode: string }) => void
  pipOpen: (reply: (visit: { id: string; ai: boolean } | false) => void) => void
  pipClose: (id: string) => void
  pipShare: (
    id: string,
    enabled: boolean,
    muted: string[],
    reply: (ok: boolean | { revision: number }) => void
  ) => void
  pipSpeaking: (id: string, active: boolean, revision?: number) => void
  pipTurn: (id: string, turn: PipTurn, revision?: number) => void
  sip: () => void
  play: (type: GameType) => void
  input: (event: GameInput) => void
  end: () => void
  voice: (listening: boolean, scope?: VoiceScope, microphone?: boolean) => void
  signal: (id: string, data: Signal) => void
}
export interface ServerEvents {
  pipVisit: (id: string, active: boolean, ai?: boolean) => void
  pipInvite: (invite: PipInvite, active: boolean) => void
  pipUpdate: (id: string, update: PipUpdate) => void
  fleet: (boats: PuntState[]) => void
  friendsChanged: () => void
  warp: (point: Pose) => void
  room: (room: Room) => void
  onlineCount: (count: number) => void
  nearby: (players: Player[]) => void
  walkersInRange: (players: NearbyWalker[]) => void
  nearbyListeners: (count: number) => void
  teleport: (id: string, phase: TeleportPhase, point: Pose) => void
  moved: (id: string, point: Pose, teleport?: boolean | 'blink') => void
  rizz: (at: Position, players: string[], casterId: string) => void
  voiceLinks: (scope: VoiceScope, links: VoiceLink[]) => void
  dropped: (id: string, item: Item, origin: Pose) => void
  tipped: (id: string, origin: Pose) => void
  servedFood: (stallId: number, buyer: string) => void
  chat: (message: Chat) => void
  effect: (id: string, kind: 'bell' | 'sparkle' | 'sip' | 'rizz') => void
  notice: (text: string) => void
  game: (game: GameState) => void
  signal: (id: string, data: Signal) => void
}
export const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))
export { cityBoundary, cityBounds, mapEast, withinCity, insetCityPoint } from './region'

export const cityStops = {
  parade: { name: "King's Parade", x: 5.45, z: -10, yaw: 0.16, pitch: -0.025 },
  chapel: { name: "King's College Chapel", x: 10, z: -97, yaw: Math.atan2(40, 4), pitch: 0.32 },
  senate: { name: 'Senate House Hill', x: 21, z: -127.7, yaw: -0.72, pitch: 0.36 },
  square: { name: 'Market Square', x: 88.6, z: -133.5, yaw: -0.86, pitch: 0.02 },
  bridge: { name: 'Silver Street', x: -144.85, z: 229.1, yaw: 0.67, pitch: -0.055 },
  backs: { name: 'The Backs', x: -231, z: 23.8, yaw: -1.05, pitch: 0.12 },
} as const
export type CityStop = keyof typeof cityStops
export function spawn(zone: Zone, slot: number, stop: CityStop = 'parade'): Pose {
  // Sample the actual slot, including the deck over the bare-earth survey.
  function start(x: number, z: number, yaw: number, pitch: number): Pose {
    const y = camDeckHeight(x, z) ?? terrainHeight(x, z)
    return { x, z, y, yaw, pitch, seated: false }
  }
  // Old venue IDs fall through to a street spawn when reconnecting.
  if (zone === 'court') return start(61 + slot, 236, -2, 0)
  if (zone === 'trumpington') return start(4 + slot, 70, 0, 0)
  if (zone === 'river') {
    // Keep the first pair on the approach. Larger teams continue along
    // the footway, clear of The Anchor and the stairs to the landing.
    const [x, z] =
      slot < 2 ? [-134.5 + slot * 1.5, 229.6] : bridgeSection({ id: 'w13488289' }).point((slot - 1) / 10, -3.4)
    return start(x, z, Math.atan2(x + 131.8, z - 234.4), -0.16)
  }
  if (zone === 'market') stop = 'square'
  const { x, z, yaw, pitch } = cityStops[stop]
  if (slot === 1 && stop === 'parade') return start(7.15, -13.55, 2.72, 0)
  if (slot >= 2 && stop === 'parade')
    return start(4.6 + (slot % 2) * 2, -11.8 + (slot >= 4 ? 3.4 : 0), yaw, pitch)
  if (slot >= 2 && stop === 'backs') {
    // A single row of six would extend past the parapet of King's Bridge.
    const [bx, bz] = bridgeSection({ id: 'w12727892' }).point(0.59, slot - 3.5)
    return start(bx, bz, yaw, pitch)
  }
  return start(x + slot * Math.cos(yaw), z - slot * Math.sin(yaw), yaw, pitch)
}
// Area names drive Pip and nearby visibility. Walking never swaps scenes.
export function area(x: number, z: number): Zone {
  // Coarse social areas beyond the historic centre. The HUD uses the
  // nearest named street or landmark when a more specific label is known.
  if (Math.hypot(x - 164, z - 401) < 50) return 'museum'
  if (x < -450) return z < -1100 ? 'northwest' : 'west'
  if (z < -450 && x < 1100) return 'north'
  if (x > 390 || z > 335) {
    if (z > 150 && x > 1860 - z * 0.42) return 'southeast'
    if (z > 335) return 'south'
    return 'east'
  }
  if (x > 49 && x < 125 && z > 198 && z < 284 && x > 0.52 * (z - 243) + 50) return 'court'
  if (x > 77 && x < 138 && z < -113 && z > -195) return 'market'
  // Keep walkers on the Mill Lane and Granta Place approaches in sight of
  // the crews they are about to join, including the upper side of the weir.
  if (x < -92 && z > 235) return 'river'
  if (x < -110 && (z > 183 || x < -193)) return 'river'
  if (z > 24 && z < 315 && x > -8 && x < 82) return 'trumpington'
  if (x > -23 && x < 33 && z >= -126 && z <= 24) return 'parade'
  return 'centre'
}
