import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type PointerEvent,
  type RefObject,
} from 'react'
import type { Pad } from './three/Pilot'
import type { GamepadLayout } from './three/gamepad'
import { ControllerButton, controllerButtonLabel } from './ControllerButton'
import {
  ArrowRight,
  Map as MapIcon,
  Layers,
  Utensils,
  ShoppingBag,
  ExternalLink,
  ScanSearch,
  Compass,
  Info,
  Store,
  Beer,
  Church,
  Footprints,
  GraduationCap,
  Landmark,
  LocateFixed,
  MapPin,
  Maximize,
  Minus,
  Plus,
  Radio,
  Sailboat,
  Search,
  ShipWheel,
  ShoppingBasket,
  Square,
  University,
  Users,
  X,
  Waves,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { clamp, hireBerths, type Pose, type Player, type Room } from '@camwalk/shared'
import type { Connection } from './App'
import { LeaveWalkLink } from './ProjectLinks'
import type { Vec2 } from './geo'
import { onPinLevel, pinGap, sameMapPose } from './geo/arrival'
import { regionalFloor } from './three/walkHeight'
import {
  coords,
  ink,
  loadMapContext,
  locator,
  mapContextReady,
  mapPoint,
  paper,
  radar,
  worldPoint,
  type View,
} from './geo/atlas'
import { centreView, constrainView as bounds, regionView } from './geo/mapView'
import {
  destinations,
  distance,
  exteriorEntrances,
  hireApproaches,
  inCity,
  resolveWaypoint,
  searchWaypoints,
  walkingOptions,
  type Waypoint,
} from './geo/walkingRoute'
import { streetViews, streetPreview } from './geo/previews'
import { regionalCourtNames } from './geo/regionalApproaches'
import {
  addressLabels,
  annotations,
  categories,
  regionalSites,
  sites,
  kind,
  hitPlace,
  nearestMapHit,
  mapLink,
  physicalPosition,
  type Category,
  type Hit,
} from './geo/mapLabels'
import './city.css'
import './regionMap.css'

type Place = Waypoint & { Icon: LucideIcon; color: string }
const gold = '#a95810',
  mint = '#217762',
  blue = '#146db4',
  purple = '#8348b9'
const places: Place[] = [
  { name: 'Sidney Street', pos: resolveWaypoint('Sidney Street')!.pos, Icon: Store, color: blue },
  { name: 'King’s Parade', pos: destinations.parade, Icon: Landmark, color: gold },
  { name: 'Pembroke College Old Court', pos: destinations.court, Icon: GraduationCap, color: mint },
  { name: 'Market Square', pos: destinations.market, Icon: ShoppingBasket, color: gold },
  { name: 'King’s College Chapel', pos: destinations.chapel, Icon: Church, color: gold },
  { name: 'Scudamore’s Mill Lane Punting Station', pos: destinations.dock, Icon: Sailboat, color: blue },
  ...hireApproaches.map(({ name, pos }) => ({ name, pos, Icon: ShipWheel, color: mint })),
  { name: 'King’s College Bridge', pos: destinations.bridge, Icon: Waves, color: blue },
  { name: 'The Eagle', pos: resolveWaypoint('The Eagle')!.pos, Icon: Beer, color: mint },
  {
    name: 'Old Cavendish Laboratory',
    pos: resolveWaypoint('Old Cavendish Laboratory')!.pos,
    Icon: University,
    color: purple,
  },
]

const categoryIcons: Record<Category, LucideIcon> = {
  Shops: ShoppingBag,
  Food: Utensils,
  Colleges: GraduationCap,
  Sights: Landmark,
  Services: Info,
  Streets: MapIcon,
}
const filters: Category[] = ['Food', 'Shops', 'Colleges', 'Sights']
function pin(place: Waypoint): Place {
  const category = kind(place.name)
  return (
    places.find((p) => p.name === place.name) ?? {
      ...place,
      color: categories[category].color,
      Icon: categoryIcons[category],
    }
  )
}
const featured = [
  ...places,
  ...regionalSites.filter((site) => !streetViews.some((s) => s.name === site.name)).map(pin),
  ...streetViews.filter((site) => !places.some((p) => p.name === site.name)).map(pin),
]
type Travel = {
  following?: string
  onFollow?: (player: Player, mirror: boolean) => void
  walking: boolean
  onSelect: (waypoint?: Waypoint) => void
  onWalk: (waypoint: Waypoint) => void
  onTeleport: (waypoint: Waypoint) => void
  onStop: () => void
}
export type CityMapProps = Travel & {
  pad: MutableRefObject<Pad>
  gamepadLayout?: GamepadLayout
  pose: RefObject<Pose>
  waypoint?: Waypoint
  team?: Pick<Room, 'code' | 'members' | 'pings'>
  socket: Connection
  open: boolean
  hidden?: boolean
  onOpen: () => void
  onClose: () => void
}
type MapState = {
  me: Pose
  friends: Player[]
  pings: { by: string; at: number; name: string; color: string; pos: Vec2; mine: boolean }[]
  waypoint?: Waypoint
  gate?: Waypoint
  path: Vec2[]
  metres: number
}

const metres = (n: number) => (n >= 1000 ? (n / 1000).toFixed(1) + ' km' : Math.round(n) + ' m')
const status = ({ metres: m, path, waypoint, me }: MapState) => {
  if (me.punt && waypoint) return metres(distance(coords(me), waypoint.pos)) + ' from pin'
  if (!path.length && (!waypoint || pinGap(coords(me), waypoint.pos))) return 'No walking route'
  if (m >= 4) return metres(m)
  const gap = waypoint && pinGap(coords(me), waypoint.pos)
  if (gap) return metres(gap) + ' from pin'
  if (waypoint && !onPinLevel(me.y, waypoint.pos)) return m > 0 ? metres(m) : 'No walking route'
  if (waypoint && regionalCourtNames.has(waypoint.name)) return 'At exterior stop'
  return waypoint && exteriorEntrances.has(waypoint.name) ? 'At entrance' : 'Arrived'
}
const teamColors = ['#a42d60', '#106b61', '#8850be', '#a3510a', '#423cb6', '#8e3731']
const playerColor = (p: Player) => teamColors[p.slot] ?? '#a42d60'

// Sharing a 3D pose with the simulation by ref avoids rerendering the entire
// walk whenever the HUD needs a new heading or partner position.
export function CityMap({
  pose,
  team,
  socket,
  open,
  onOpen,
  onClose,
  hidden,
  waypoint,
  pad,
  gamepadLayout,
  ...travel
}: CityMapProps) {
  const [tracked, setTracked] = useState(() => ({ ...pose.current! }))
  // The hidden minimap stops polling. Atlas sets its projection on mount,
  // before the next animation frame can report a walk or a teleport.
  const me = useMemo(() => (open && pose.current ? { ...pose.current } : tracked), [open, pose, tracked])
  const teammates = useMemo(
    () => team?.members.filter((p) => p.id !== socket.id) ?? [],
    [team?.members, socket.id]
  )
  const pings = useMemo<MapState['pings']>(() => {
    if (!team?.pings) return []
    return team.pings.flatMap(({ by, at, x, z }) => {
      const sender = team.members.find((p) => p.id === by)
      if (!sender) return []
      const mine = by === socket.id
      return [{ by, at, name: mine ? 'You' : sender.name, color: playerColor(sender), pos: [x, z], mine }]
    })
  }, [team?.pings, team?.members, socket.id])
  const [friends, setFriends] = useState(teammates)
  useEffect(() => {
    const live = new Map(teammates.map((p) => [p.id, p]))
    setFriends(teammates)
    let timer: number | undefined
    function track(id: string, p: Pose) {
      const old = live.get(id)
      if (!old || (p.x === old.x && p.z === old.z)) return
      live.set(id, { ...old, ...p })
      if (timer === undefined)
        timer = window.setTimeout(() => {
          timer = undefined
          setFriends([...live.values()])
        }, 100)
    }
    socket.on('moved', track)
    return () => {
      clearTimeout(timer)
      socket.off('moved', track)
    }
  }, [teammates, socket])
  useEffect(() => {
    if (hidden) return
    let last = 0,
      frame = 0
    function update(now: number) {
      const p = pose.current
      if (p && now - last > 32) {
        setTracked((old) => (sameMapPose(old, p) ? old : { ...p }))
        last = now
      }
      frame = requestAnimationFrame(update)
    }
    frame = requestAnimationFrame(update)
    return () => cancelAnimationFrame(frame)
  }, [pose, hidden])

  // Replan at street scale or when switching between the deck and
  // the path beneath it. Use the same floor test as the route grid
  // so climbing a hill doesn't trigger extra route searches.
  const onDeck = !!waypoint && !me.punt && regionalFloor(me.x, me.z, me.y) !== undefined
  const { path: route, gate } = useMemo(
    () => (waypoint && !me.punt ? walkingOptions(coords(me), waypoint, me.y) : { path: [] }),
    [waypoint, !!me.punt, Math.floor(me.x / 4), Math.floor(me.z / 4), onDeck]
  )
  // Trim the part behind the avatar between replans. Turning in place or
  // receiving a teammate update doesn't change the remaining distance.
  const remaining = useMemo(() => {
    if (!route.length) return { path: [], metres: 0 }
    const here: Vec2 = [me.x, me.z]
    let first = 1
    for (let i = 1; i < route.length - 1; i++) {
      const [x, z] = route[i],
        [u, w] = route[i + 1]
      if (distance(here, route[i]) > 6) break
      if ((me.x - x) * (u - x) + (me.z - z) * (w - z) >= 0) first = i + 1
    }
    const path = route.slice(first - 1)
    path[0] = here
    let metres = 0
    for (let i = 1; i < path.length; i++) metres += distance(path[i], path[i - 1])
    return { path, metres }
  }, [route, me.x, me.z])
  const state: MapState = { me, friends, pings, waypoint, gate, ...remaining }
  if (hidden) return null
  return open ? (
    <Atlas
      state={state}
      {...travel}
      close={onClose}
      pad={pad}
      gamepadLayout={gamepadLayout}
      onPing={team && teammates.length ? ([x, z]) => socket.emit('mapPing', team.code, x, z) : undefined}
    />
  ) : (
    <>
      <Minimap state={state} open={onOpen} />
      {travel.walking && (
        <button className="city-stop" onClick={travel.onStop}>
          <Square size={11} fill="currentColor" />
          {travel.following ? 'Stop following ' + travel.following : 'Stop walking'}
        </button>
      )}
    </>
  )
}

function setup(canvas: HTMLCanvasElement, width: number, height: number) {
  const scale = Math.max(1.5, Math.min(2, window.devicePixelRatio))
  const w = Math.round(width * scale),
    h = Math.round(height * scale)
  if (canvas.width !== w) canvas.width = w
  if (canvas.height !== h) canvas.height = h
  const p = canvas.getContext('2d')!
  p.setTransform(scale, 0, 0, scale, 0, 0)
  return p
}

function Minimap({ state, open }: { state: MapState; open: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const { me, path, friends, waypoint } = state
  const berth = me.punt && hireBerths[me.punt.id]
  useLayoutEffect(() => {
    const p = setup(canvas.current!, 168, 168)
    const view = { x: me.x, z: me.z, scale: 1.38, width: 168, height: 168 }
    p.save()
    radar(p, view, me.yaw)
    ink(p, view, path, true)
    function dot(pos: Vec2, color: string, r: number, edge = false) {
      let [x, y] = mapPoint(view, pos)
      const d = Math.hypot(x - 84, y - 84)
      if (d > 70) {
        if (!edge) return
        x = 84 + ((x - 84) * 70) / d
        y = 84 + ((y - 84) * 70) / d
      }
      p.beginPath()
      p.arc(x, y, r, 0, 2 * Math.PI)
      p.lineWidth = 2.3
      p.strokeStyle = '#fff'
      p.stroke()
      p.fillStyle = color
      p.fill()
    }
    for (const place of places) dot(place.pos, place.color, 4)
    if (berth) dot([berth.x, berth.z], '#106b61', 6.4, true)
    else if (waypoint) dot(waypoint.pos, '#e3382a', 6.4, true)
    for (const player of friends) {
      const friend = coords(player)
      const d = distance(coords(me), friend)
      const angle = Math.atan2(friend[1] - me.z, friend[0] - me.x)
      dot(
        d < 12 ? [me.x + 12 * Math.cos(angle), me.z + 12 * Math.sin(angle)] : friend,
        playerColor(player),
        5.8,
        true
      )
    }
    p.restore()
    locator(p, 84, 84, 0, true)
  }, [me, path, friends, waypoint])
  return (
    <button className="city-radar" aria-label="Open city map" title="City map (M)" onClick={open}>
      <canvas ref={canvas} />
      <span
        className="city-north"
        style={{ left: 50 + 42 * Math.sin(me.yaw) + '%', top: 50 - 42 * Math.cos(me.yaw) + '%' }}
      >
        N
      </span>
      <kbd>M</kbd>
      {state.pings.some((ping) => !ping.mine) && (
        <span className="city-ping-alert" title="Team ping on the map">
          <Radio size={17} />
        </span>
      )}
      {me.punt && berth && (
        <span className="city-direction">
          <ShipWheel size={16} />
          <span>Home berth</span>
          <b>{metres(Math.hypot(me.punt.x - berth.x, me.punt.z - berth.z))}</b>
        </span>
      )}
    </button>
  )
}

// Spread out nearby map symbols in screen space. Fine leader lines point
// back to the georeferenced entrance regardless of zoom level.
function symbolPositions(v: View, me: Pose, team: Vec2[], selected?: string) {
  const occupied = [mapPoint(v, coords(me)), ...team]
  return places.map(({ pos, name }, index) => {
    const [x, y] = mapPoint(v, pos)
    // Keep the central marker and any selected stop at district scale.
    // Fanning icons out over the neighbouring districts hides them.
    if (v.scale < 0.44 && name !== 'Market Square' && name !== selected)
      return { x, y, left: x, top: y, visible: false }
    let best: Vec2 = [x, y]
    const left = index === 1 || index === 4
    for (let i = 0; i < 90; i++) {
      const a = ((i % 12) * Math.PI) / 6 + (left ? Math.PI : 0)
      const r = i === 0 ? 0 : 34 + Math.floor((i - 1) / 12) * 14
      const pt: Vec2 = [x + Math.cos(a) * r, y + Math.sin(a) * r]
      if (occupied.every((q) => distance(pt, q) > 33)) {
        best = pt
        break
      }
    }
    occupied.push(best)
    return { x, y, left: best[0], top: best[1], visible: true }
  })
}

type AtlasProps = Travel & {
  state: MapState
  close: () => void
  onPing?: (pos: Vec2) => void
  pad: MutableRefObject<Pad>
  gamepadLayout?: GamepadLayout
}

// Preserve an in-view selection. For an off-screen entrance fit the player
// and the pin together before optionally zooming to the search result.
function fitSelection(v: View, me: Pose, place: Waypoint) {
  const [x, y] = mapPoint(v, place.pos)
  if (x >= 40 && x <= v.width - 62 && y >= 44 && y <= v.height - 52) return v
  const [u, w] = place.pos
  const scale = Math.min(
    v.scale,
    (v.width - 120) / Math.max(1, Math.abs(me.x - u)),
    (v.height - 110) / Math.max(1, Math.abs(me.z - w))
  )
  const full = regionView(v.width, v.height)
  return scale <= full.scale ? full : bounds({ ...v, x: (u + me.x) / 2, z: (w + me.z) / 2, scale })
}

function focusPlace(v: View, { pos: [x, z] }: Waypoint) {
  return bounds({ ...v, x, z, scale: Math.max(v.scale, 4.4) })
}

function Atlas({
  state,
  following,
  onFollow,
  onPing,
  onSelect,
  close,
  walking,
  onWalk,
  onTeleport,
  onStop,
  pad,
  gamepadLayout,
}: AtlasProps) {
  const { me, path, friends, pings, waypoint, gate } = state
  const controllerActive = !!gamepadLayout
  const shortfall = waypoint && path.length ? pinGap(path[path.length - 1], waypoint.pos) : 0
  const dialog = useRef<HTMLDialogElement>(null)
  const background = useRef<HTMLCanvasElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const teleportButton = useRef<HTMLButtonElement>(null)
  const lastPlaceButton = useRef<HTMLButtonElement>()
  const [travelFocus, requestTravelFocus] = useState(0)
  const [aiming, setAiming] = useState(false)
  const aimedHit = useRef<Hit>()
  const [targetName, setTargetName] = useState<string>()
  const [v, setView] = useState<View>({ x: -48, z: 30, width: 0, height: 0, scale: 1 })
  const [hover, setHover] = useState<Place>()
  const [query, setQuery] = useState('')

  const [category, setCategory] = useState<Category>()
  const [tool, setTool] = useState<'pin' | 'ping'>()
  const placing = tool === 'ping' && !onPing ? undefined : tool
  const [outsideTap, setOutsideTap] = useState(false)
  useEffect(() => {
    if (!outsideTap) return
    const timeout = window.setTimeout(() => setOutsideTap(false), 2200)
    return () => window.clearTimeout(timeout)
  }, [outsideTap])
  const [aerial, setAerial] = useState(false)
  const [expanded, expand] = useState(false)
  const shot = waypoint && streetPreview(waypoint.name)
  const [tiles, setTiles] = useState<(HTMLImageElement | undefined)[]>([])
  const [contextReady, setContextReady] = useState(mapContextReady)
  useEffect(() => {
    if (contextReady) return
    loadMapContext()
      .then(() => setContextReady(true))
      .catch((error) => {
        console.warn('Showing the playable map without its surroundings.', error)
      })
  }, [contextReady])
  const hits = useRef<Hit[]>([])
  useEffect(() => {
    if (!aerial || tiles.filter(Boolean).length === 16) return
    // Several survey tiles often complete together. Paint at most one
    // streetscape per frame, keeping partial imagery visible as it arrives.
    const loaded = tiles.slice()
    let frame: number | undefined
    const images = Array.from({ length: 16 }, (_, i) => {
      if (loaded[i]) return
      const img = new Image()
      img.onload = () => {
        loaded[i] = img
        frame ??= requestAnimationFrame(() => {
          frame = undefined
          setTiles(loaded.slice())
        })
      }
      img.src = '/atlas/' + i + '.webp'
      return img
    })
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame)
      for (const img of images) if (img) img.onload = null
    }
  }, [aerial])
  const results: Place[] = useMemo(() => {
    if (query.trim()) return searchWaypoints(query).map(pin)
    if (category) return sites.filter((site) => site.category === category).map(pin)
    return featured
  }, [query, category])
  const cursors = useRef(new Map<number, Vec2>())
  const origin = useRef<Vec2>()
  const [dragging, setDragging] = useState(false)
  const fullMap = () => setView(regionView(v.width, v.height))
  const wide = v.scale <= regionView(v.width, v.height).scale * 1.45
  const zoom = (factor: number, focus?: Vec2) =>
    setView((old) => {
      const scale = clamp(old.scale * factor, regionView(old.width, old.height).scale * 0.9, 12)
      const [x, z] = focus ? worldPoint(old, focus) : [old.x, old.z]
      return bounds({
        ...old,
        x: x + ((old.x - x) * old.scale) / scale,
        z: z + ((old.z - z) * old.scale) / scale,
        scale,
      })
    })
  const recenter = () => setView((old) => ({ ...old, x: me.x, z: me.z, scale: Math.max(old.scale, 2.8) }))
  useLayoutEffect(() => {
    const el = dialog.current!,
      surface = canvas.current!
    el.showModal()
    const first = controllerActive && el.querySelector<HTMLButtonElement>('.city-key nav button:enabled')
    const initialFocus = first || el.querySelector<HTMLButtonElement>('.city-close')
    initialFocus?.focus({ preventScroll: !first })
    const resize = () => {
      const { width, height } = surface.getBoundingClientRect()
      setView((old) => {
        if (old.width) {
          if (old.width === width && old.height === height) return old
          if (old.scale <= regionView(old.width, old.height).scale * 1.01) return regionView(width, height)
          return bounds({ ...old, width, height })
        }
        const initial = centreView(width, height)
        if (waypoint && !path.length) return focusPlace(initial, waypoint)
        const [x, y] = mapPoint(initial, coords(me))
        return x < 40 || x > width - 40 || y < 42 || y > height - 42
          ? bounds({ ...initial, x: me.x, z: me.z })
          : initial
      })
    }
    // Establish the projection before accepting the first map click.
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(surface)
    // Canvas gestures finish on pointerup. A synthetic touch click can
    // otherwise activate a newly uncovered marker and replace the pin.
    const suppressClick = (event: TouchEvent) => {
      if (event.cancelable) event.preventDefault()
    }
    surface.addEventListener('touchend', suppressClick, { passive: false })
    return () => {
      surface.removeEventListener('touchend', suppressClick)
      observer.disconnect()
      el.close()
    }
  }, [])
  const [roster, setRoster] = useState(!!following)
  const [selected, select] = useState<string>()
  const active = friends.find((p) => p.id === selected)
  function pickPlayer(p: Player) {
    dialog.current?.focus({ preventScroll: true })
    setTool(undefined)
    setRoster(true)
    setQuery('')
    select(p.id)
    setView((old) => bounds({ ...old, x: p.x, z: p.z, scale: Math.max(old.scale, 3) }))
  }
  const occupied = [mapPoint(v, coords(me))]
  const team = friends.map((p) => {
    const [x, y] = mapPoint(v, coords(p))
    let pt: Vec2 = [x, y]
    for (let i = 0; i < 48 && occupied.some((q) => distance(pt, q) < 34); i++) {
      const a = ((p.slot + i) * Math.PI) / 3
      const r = 37 * (1 + Math.floor(i / 6))
      pt = [x + Math.cos(a) * r, y + Math.sin(a) * r]
    }
    occupied.push(pt)
    return pt
  })
  const markers = symbolPositions(v, me, team, waypoint?.name)
  // The road and footprint layer changes only when the camera changes.
  // Repositioning a teammate should not redraw an entire city.
  useLayoutEffect(() => {
    if (v.width) paper(setup(background.current!, v.width, v.height), v, aerial ? tiles : undefined)
  }, [v, aerial, tiles, contextReady])
  useLayoutEffect(() => {
    if (!v.width) return
    const p = setup(canvas.current!, v.width, v.height)
    p.clearRect(0, 0, v.width, v.height)
    ink(p, v, path)
    const pointers = [mapPoint(v, coords(me))]
    pointers.push(...team)
    if (waypoint) pointers.push(mapPoint(v, waypoint.pos))
    // Leave the pin where it was selected. A distinct blue endpoint
    // identifies the last walkable point without drawing a path through walls.
    if (shortfall > 0) {
      const end = mapPoint(v, path[path.length - 1])
      pointers.push(end)
      p.beginPath()
      p.arc(...end, 5, 0, 2 * Math.PI)
      p.fillStyle = '#174aaf'
      p.fill()
      p.strokeStyle = '#fff'
      p.lineWidth = 2
      p.stroke()
    }
    hits.current = annotations(
      p,
      v,
      aerial,
      markers.flatMap((marker, i) => (marker.visible ? [{ ...marker, ...places[i] }] : [])),
      pointers,
      category
    )
    for (const { x, y, left, top } of markers) {
      if (x === left && y === top) continue
      p.strokeStyle = aerial ? '#ece8d4' : '#6b7888'
      p.lineWidth = 1.2
      p.beginPath()
      p.moveTo(x, y)
      p.lineTo(left, top)
      p.stroke()
    }
    friends.forEach((player, i) => {
      p.beginPath()
      p.moveTo(...mapPoint(v, coords(player)))
      p.lineTo(...team[i])
      p.strokeStyle = playerColor(player)
      p.stroke()
    })
    locator(p, ...mapPoint(v, coords(me)), me.yaw, v.scale < 0.38)
    const target =
      controllerActive && aiming && !expanded
        ? nearestMapHit(hits.current, [v.width / 2, v.height / 2])
        : undefined
    aimedHit.current = target
    setTargetName(target?.place.name)
    if (target) {
      const [left, top, right, bottom] = target.box
      p.lineWidth = 5
      p.strokeStyle = '#fff7df'
      p.strokeRect(left - 3, top - 3, right - left + 6, bottom - top + 6)
      p.lineWidth = 2
      p.strokeStyle = '#a44d0a'
      p.strokeRect(left - 3, top - 3, right - left + 6, bottom - top + 6)
    }
  }, [v, me, waypoint, friends, category, aerial, controllerActive, aiming, expanded])
  const choose = useCallback(
    (place: Waypoint, focus = false) => {
      // A selected search result can disappear. Keep map shortcuts available.
      dialog.current?.focus({ preventScroll: true })
      setOutsideTap(false)
      setTool(undefined)
      setRoster(false)
      select(undefined)
      expand(false)
      onSelect(place)
      setHover(undefined)
      setAiming(false)
      setQuery('')
      setView((old) => {
        const view = fitSelection(old, me, place)
        return focus ? focusPlace(view, place) : view
      })
    },
    [onSelect, me]
  )
  useLayoutEffect(() => {
    if (travelFocus) dialog.current?.querySelector<HTMLButtonElement>('.city-travel button:enabled')?.focus()
  }, [travelFocus])
  useLayoutEffect(() => {
    const el = dialog.current!
    const controls = pad.current
    controls.onMapInput = ({ navigation, panX, panZ, zoom, dropPin, topFacePressed }, elapsed) => {
      if (expanded) {
        if (navigation === 'select') expand(false)
        return
      }
      if (dropPin) {
        const pos: Vec2 = [v.x, v.z]
        if (inCity(pos)) {
          choose({ name: 'Dropped pin', pos })
          requestTravelFocus((n) => n + 1)
        } else setOutsideTap(true)
        return
      }
      if (topFacePressed && teleportButton.current) {
        teleportButton.current.click()
        return
      }
      const movingMap = topFacePressed || !!(panX || panZ || zoom)
      if (movingMap && !aiming) {
        setAiming(true)
        el.focus({ preventScroll: true })
      }
      if (topFacePressed) recenter()
      else if (panX || panZ || zoom) {
        const dt = Math.min(0.06, elapsed)
        setView((old) => {
          const scale = clamp(
            old.scale * Math.exp(zoom * dt * 1.8),
            regionView(old.width, old.height).scale * 0.9,
            12
          )
          return bounds({
            ...old,
            x: old.x + (panX * 420 * dt) / scale,
            z: old.z + (panZ * 420 * dt) / scale,
            scale,
          })
        })
      }
      if (!navigation) return
      if ((aiming || movingMap) && navigation === 'select') {
        if (aimedHit.current) {
          choose(aimedHit.current.place)
          requestTravelFocus((n) => n + 1)
        }
        return
      }
      if (aiming || movingMap) setAiming(false)
      const buttons = Array.from(el.querySelectorAll<HTMLButtonElement>('.city-key nav button:enabled'))
      const actions = Array.from(el.querySelectorAll<HTMLButtonElement>('.city-travel button:enabled'))
      const teamToggle = el.querySelector<HTMLButtonElement>('.team-toggle')
      const active = document.activeElement
      const placeIndex = buttons.findIndex((button) => button === active)
      const actionIndex = actions.findIndex((button) => button === active)
      const lastPlace = buttons.find((button) => button === lastPlaceButton.current) ?? buttons[0]
      if (navigation === 'select') {
        if (placeIndex >= 0) {
          lastPlaceButton.current = buttons[placeIndex]
          lastPlaceButton.current.click()
          requestTravelFocus((n) => n + 1)
        } else if (actionIndex >= 0) actions[actionIndex].click()
        else if (teamToggle && active === teamToggle) teamToggle.click()
        else (lastPlace ?? teamToggle ?? actions[0])?.focus()
      } else if (actionIndex >= 0) {
        if (navigation === 'down') lastPlace?.focus()
        else if (navigation === 'left' || navigation === 'right')
          actions[clamp(actionIndex + (navigation === 'right' ? 1 : -1), 0, actions.length - 1)]?.focus()
      } else if (placeIndex >= 0) {
        const change = navigation === 'up' || navigation === 'left' ? -1 : 1
        if (placeIndex === 0 && navigation === 'up') (actions[0] ?? teamToggle ?? buttons[0])?.focus()
        else if (placeIndex === 0 && navigation === 'left' && teamToggle) teamToggle.focus()
        else buttons[clamp(placeIndex + change, 0, buttons.length - 1)]?.focus()
      } else {
        const fallback = lastPlace ?? teamToggle ?? actions[0]
        fallback?.focus()
      }
    }
    return () => {
      delete controls.onMapInput
    }
  })
  // Broad searches can show over a thousand buttons. Keep the whole list
  // accessible but independent of pan, zoom, tile loads and teammate motion.
  const placeList = useMemo(() => {
    if (roster) return null
    const origin = coords(me)
    const focus = !!category || !!query.trim()
    return (
      <nav aria-label="Places">
        {!results.length && (
          <span className="city-empty" role="status">
            No match. Try another name or tap the map to drop a pin.
          </span>
        )}
        {results.map((place) => {
          const { name, Icon, color } = place
          return (
            <button
              key={name}
              aria-label={'Route to ' + name}
              aria-pressed={waypoint?.name === name}
              onMouseMove={() => setHover(places.includes(place) ? place : undefined)}
              onMouseLeave={() => setHover(undefined)}
              onClick={() => choose(place, focus)}
            >
              <i style={{ color, background: color + '15' }}>
                <Icon size={18} />
              </i>
              <span>{name}</span>
              <small title="Direct distance">{metres(distance(origin, place.pos))}</small>
            </button>
          )
        })}
      </nav>
    )
  }, [results, roster, me, category, query, waypoint?.name, choose])
  const at = (e: PointerEvent<HTMLCanvasElement>): Vec2 => {
    const { left, top } = e.currentTarget.getBoundingClientRect()
    return [e.clientX - left, e.clientY - top]
  }
  function down(e: PointerEvent<HTMLCanvasElement>) {
    if (e.button !== 0) return
    setOutsideTap(false)
    e.currentTarget.setPointerCapture(e.pointerId)
    cursors.current.set(e.pointerId, at(e))
    origin.current = cursors.current.size === 1 ? at(e) : undefined
    setDragging(true)
  }
  function move(e: PointerEvent<HTMLCanvasElement>) {
    const from = cursors.current.get(e.pointerId)
    if (!from) {
      const point = at(e)
      const inside = inCity(worldPoint(v, point))
      e.currentTarget.style.cursor = inside && hitPlace(hits.current, point) ? 'pointer' : 'grab'
      e.currentTarget.style.setProperty('--pin-cursor', inside ? 'crosshair' : 'not-allowed')
      return
    }
    const to = at(e)
    cursors.current.set(e.pointerId, to)
    if (origin.current && distance(origin.current, to) > 5) origin.current = undefined
    const other = [...cursors.current].find(([id]) => id !== e.pointerId)?.[1]
    if (other) zoom(distance(other, to) / Math.max(1, distance(other, from)), other)
    else
      setView((old) =>
        bounds({ ...old, x: old.x - (to[0] - from[0]) / old.scale, z: old.z - (to[1] - from[1]) / old.scale })
      )
  }
  function up(e: PointerEvent<HTMLCanvasElement>) {
    if (!cursors.current.delete(e.pointerId)) return
    if (!cursors.current.size) setDragging(false)
    if (e.type === 'pointerup' && origin.current && distance(origin.current, at(e)) <= 5) {
      const pos = worldPoint(v, at(e))
      // At low zoom a label can cover a street several blocks away.
      // Pin mode uses the actual pointer position, even over a label.
      if (!inCity(pos)) setOutsideTap(true)
      else if (onPing && (e.altKey || placing === 'ping')) {
        onPing(pos)
        setTool(undefined)
      } else {
        const site = placing ? undefined : hitPlace(hits.current, at(e))
        choose(site ?? { name: 'Dropped pin', pos })
      }
    }
    origin.current = undefined
  }
  const ruler = [3000, 2000, 1000, 500, 250, 100, 50, 25, 10, 5].find((n) => n * v.scale < 106) ?? 5
  const freePin =
    waypoint && !places.some((place) => place.name === waypoint.name) ? mapPoint(v, waypoint.pos) : undefined
  return (
    <dialog
      aria-label="City map"
      className="city-atlas"
      data-controller={controllerActive || undefined}
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault()
        if (expanded) expand(false)
        else if (placing) setTool(undefined)
        else close()
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && (expanded || placing)) {
          e.preventDefault()
          e.stopPropagation()
          if (expanded) expand(false)
          else setTool(undefined)
          return
        }
        if (e.target instanceof HTMLInputElement) return
        if (e.code === 'KeyT' && !expanded && !placing && !query.trim()) {
          if (e.repeat || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented)
            return
          if (roster && active && onFollow) {
            e.preventDefault()
            onFollow(active, true)
          } else if (!roster && waypoint) {
            e.preventDefault()
            onTeleport(waypoint)
          }
          return
        }
        if (e.key === '+' || e.key === '=') zoom(1.35)
        if (e.key === '-') zoom(1 / 1.35)
        if (e.key === 'Home') recenter()
        const dx = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft')
        const dz = Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp')
        if (dx || dz) {
          e.preventDefault()
          setView((old) =>
            bounds({ ...old, x: old.x + (dx * 50) / old.scale, z: old.z + (dz * 50) / old.scale })
          )
        }
      }}
    >
      <div className="city-stage" data-placing-pin={!!placing}>
        <canvas aria-hidden="true" ref={background} style={{ pointerEvents: 'none' }} />
        <canvas
          ref={canvas}
          className={dragging ? 'dragging' : ''}
          aria-label="Map of central Cambridge and surrounding districts"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onLostPointerCapture={up}
          onWheel={(e) => zoom(Math.exp(-e.deltaY * 0.002), [e.nativeEvent.offsetX, e.nativeEvent.offsetY])}
        />
        {controllerActive && aiming && !expanded && (
          <Plus aria-hidden="true" className="city-controller-centre" data-target={targetName} size={24} />
        )}
        {places.map(({ Icon, color, name }, i) => {
          const { left, top } = markers[i]
          if (!markers[i].visible) return null
          return (
            <button
              key={name}
              className="city-symbol"
              aria-label={'Set waypoint at ' + name}
              aria-pressed={waypoint?.name === name}
              style={{ left, top, background: color }}
              onClick={(e) => (e.altKey && onPing ? onPing(places[i].pos) : choose(places[i]))}
              onMouseEnter={() => setHover(places[i])}
              onMouseLeave={() => setHover(undefined)}
              onFocus={() => setHover(places[i])}
              onBlur={() => setHover(undefined)}
            >
              <Icon size={17} />
            </button>
          )
        })}
        {friends.map((player, i) => (
          <button
            key={player.id}
            title={player.name}
            aria-label={'Locate ' + player.name}
            className="city-friend"
            aria-pressed={roster && active?.id === player.id}
            style={{ left: team[i][0], top: team[i][1], background: playerColor(player) }}
            onClick={(e) => (e.altKey && onPing ? onPing(coords(player)) : pickPlayer(player))}
          >
            {player.name.charAt(0).toUpperCase()}
          </button>
        ))}
        {freePin && <MapPin size={32} style={{ left: freePin[0], top: freePin[1] }} className="city-pin" />}
        {pings.map(({ by, at, name, pos, color }) => {
          const [left, top] = mapPoint(v, pos)
          return (
            <div key={by + at} className="city-ping" style={{ left, top, color }} aria-hidden="true">
              <b style={{ background: color }}>{name}</b>
            </div>
          )
        })}
        {!controllerActive && hover && (
          <div
            className="city-tooltip"
            style={{
              left: clamp(markers[places.indexOf(hover)].left, 112, v.width - 112),
              top: Math.max(48, markers[places.indexOf(hover)].top - 24),
            }}
          >
            {hover.name}
          </div>
        )}
        <button autoFocus type="button" className="city-close" aria-label="Close city map" onClick={close}>
          <X size={20} />
          <kbd>Esc</kbd>
        </button>

        <div className="city-filters" role="group" aria-label="Map tools and categories">
          <button
            className="city-region"
            onClick={wide ? () => setView(centreView(v.width, v.height)) : fullMap}
          >
            {wide ? <Landmark size={16} /> : <MapIcon size={16} />}
            {wide ? 'City centre' : 'Full map'}
          </button>
          <button
            className="city-drop"
            aria-pressed={placing === 'pin'}
            title="Place a pin inside the dashed line, including under a label"
            onClick={() => {
              setTool(placing === 'pin' ? undefined : 'pin')
              setHover(undefined)
            }}
          >
            <MapPin size={16} />
            Drop pin
          </button>
          {onPing && (
            <button
              className="city-ping-tool"
              aria-pressed={placing === 'ping'}
              title="Ping your team here for one minute (Alt + click)"
              onClick={() => {
                setTool(placing === 'ping' ? undefined : 'ping')
                setHover(undefined)
              }}
            >
              <Radio size={16} />
              Ping
            </button>
          )}
          {filters.map((key) => {
            const Icon = categoryIcons[key]
            return (
              <button
                key={key}
                className="city-category"
                aria-label={key}
                title={key}
                aria-pressed={category === key}
                onClick={() => {
                  setQuery('')
                  setTool(undefined)
                  setRoster(false)
                  setCategory(key === category ? undefined : key)
                }}
              >
                <Icon size={16} />
                {key}
              </button>
            )
          })}
        </div>
        <button
          className="city-layer"
          aria-label={aerial ? 'Show street map' : 'Show aerial map'}
          onClick={() => setAerial(!aerial)}
        >
          {aerial ? (
            <>
              <MapIcon size={20} />
              Map
            </>
          ) : (
            <>
              <Layers size={20} />
              Aerial
            </>
          )}
        </button>
        <div className="city-controls">
          <span aria-label="North" className="city-compass">
            <Compass size={24} />
          </span>
          <button title="Zoom in" aria-label="Zoom in" onClick={() => zoom(1.4)}>
            <Plus />
          </button>
          <button title="Zoom out" aria-label="Zoom out" onClick={() => zoom(1 / 1.4)}>
            <Minus />
          </button>
          <button title="Centre on me" aria-label="Centre on me" onClick={recenter}>
            <LocateFixed />
          </button>
          <button title="Map overview" aria-label="Map overview" onClick={fullMap}>
            <Maximize />
          </button>
        </div>
        {(outsideTap || placing) && (
          <strong className="city-hint" role="status">
            {outsideTap
              ? 'Outside the walking area'
              : placing === 'ping'
                ? 'Tap the map to ping your team'
                : 'Tap the map to drop a pin'}
          </strong>
        )}
        {expanded && shot && (
          <button
            className="city-street-lightbox"
            aria-label="Close street preview"
            onClick={() => expand(false)}
          >
            <span>
              <img src={shot.src} alt={shot.subject} />
              <b>
                {shot.subject} · {shot.label}
              </b>
              <X size={24} />
            </span>
          </button>
        )}
        <div className="city-scale">
          <span style={{ width: ruler * v.scale }}>{ruler >= 1000 ? ruler / 1000 + ' km' : ruler + ' m'}</span>
          {aerial && <small>3D reconstruction · centre</small>}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
            © OpenStreetMap contributors
          </a>
        </div>
      </div>
      <aside className="city-key">
        <header>
          <MapPin size={22} />
          <h2>Cambridge</h2>
          {onFollow && (
            <button
              className="team-toggle"
              aria-pressed={roster}
              onClick={() => {
                setRoster(!roster)
                setQuery('')
              }}
            >
              {roster ? <MapIcon size={15} /> : <Users size={15} />}{' '}
              {roster ? 'Places' : 'Team · ' + (friends.length + 1)}
            </button>
          )}
        </header>
        <form
          className="city-find"
          role="search"
          onSubmit={(e) => {
            e.preventDefault()
            if (query.trim() && results.length) choose(results[0], true)
          }}
        >
          <Search size={19} />
          <input
            type="search"
            placeholder="Search streets or places"
            aria-label="Search Cambridge"
            value={query}
            autoComplete="off"
            enterKeyHint="search"
            onChange={(e) => {
              expand(false)
              setCategory(undefined)
              setRoster(false)
              setQuery(e.target.value)
            }}
          />
          {query.trim() && (
            <button aria-label="Go to search result" disabled={!results.length}>
              <ArrowRight size={17} />
            </button>
          )}
        </form>
        {pings.length > 0 && (
          <div className="city-ping-list" role="group" aria-label="Team pings" aria-live="polite">
            <strong>Pings</strong>
            {pings.map(({ by, name, color, pos: [x, z], mine }) => (
              <button
                key={by}
                aria-label={mine ? 'Show your ping' : 'Show ping from ' + name}
                style={{ color }}
                onClick={() => {
                  setTool(undefined)
                  setView((old) => bounds({ ...old, x, z, scale: Math.max(3, old.scale) }))
                }}
              >
                <Radio size={16} />
                <span>{name}</span>
              </button>
            ))}
          </div>
        )}
        {roster ? (
          <>
            <div className="team-heading">
              <strong>{active?.name ?? (following ? 'Following ' + following : 'Walking together')}</strong>
              <small>
                {active
                  ? 'Walk after them or teleport now and mirror their next teleports.'
                  : 'Select a walker on the map or below.'}
              </small>
            </div>
            {active && onFollow && (
              <div className="city-travel team-actions">
                <button onClick={() => onFollow(active, false)}>Follow on foot</button>
                <button aria-keyshortcuts="T" onClick={() => onFollow(active, true)}>
                  Teleport &amp; follow <kbd aria-hidden="true">T</kbd>
                </button>
              </div>
            )}
            {following && (
              <button className="team-stop" onClick={onStop}>
                Stop following {following}
              </button>
            )}
            <nav className="team-roster" aria-label="Walking group">
              {friends.map((player) => (
                <button
                  key={player.id}
                  aria-pressed={active?.id === player.id}
                  onClick={() => pickPlayer(player)}
                >
                  <i style={{ background: playerColor(player), color: 'white' }}>
                    {player.name.charAt(0).toUpperCase()}
                  </i>
                  <span>{player.name}</span>
                  <small>{metres(distance(coords(me), coords(player)))}</small>
                </button>
              ))}
              {!friends.length && (
                <span className="city-empty">You’re first here. Other walkers will appear as they join.</span>
              )}
            </nav>
          </>
        ) : (
          <>
            {(!query.trim() || walking) && (
              <>
                {shot && (
                  <button
                    aria-label="Toggle street preview"
                    aria-pressed={expanded}
                    className="city-image"
                    onClick={() => expand(!expanded)}
                  >
                    <img src={shot.src} alt="" />
                    <span>
                      <Maximize size={15} />
                      {shot.label}
                    </span>
                  </button>
                )}
                <div className="city-selection" aria-live="polite">
                  {following ? (
                    <button onClick={() => setRoster(true)}>Following {following} · Open team</button>
                  ) : waypoint ? (
                    <>
                      <Footprints size={21} />
                      <div>
                        <b>{waypoint.name}</b>
                        {addressLabels[waypoint.name] && <small>{addressLabels[waypoint.name]}</small>}
                        <small>
                          {walking
                            ? 'Walking · '
                            : path.length && state.metres >= 4
                              ? 'Walking distance · '
                              : ''}
                          {status(state)}
                          {gate && ' here · Walk to ' + gate.name + ' instead'}
                          {shortfall > 0 && state.metres >= 4 && ' · Ends ' + metres(shortfall) + ' from pin'}
                        </small>
                      </div>
                      <button
                        aria-label="Clear waypoint"
                        title="Clear waypoint"
                        onClick={() => {
                          expand(false)
                          onSelect()
                        }}
                      >
                        <X size={19} />
                      </button>
                    </>
                  ) : (
                    <>
                      <MapPin size={22} />
                      <div>
                        <b>Set a waypoint</b>
                        <small>Choose a place or tap the map.</small>
                      </div>
                    </>
                  )}
                </div>
                {waypoint && (
                  <div className="city-travel">
                    {walking ? (
                      <button onClick={onStop}>
                        <Square size={12} fill="currentColor" />
                        Stop walking
                      </button>
                    ) : (
                      <button onClick={() => onWalk(gate ?? waypoint)} disabled={!path.length && !gate}>
                        <Footprints size={16} />
                        {gate ? 'Walk to gate' : 'Walk here'}
                      </button>
                    )}
                    <button
                      ref={teleportButton}
                      aria-keyshortcuts="T"
                      aria-description={
                        gamepadLayout && `Press ${controllerButtonLabel(gamepadLayout, 'top')} to teleport`
                      }
                      onClick={() => onTeleport(waypoint)}
                    >
                      <Zap size={15} />
                      Teleport{' '}
                      {gamepadLayout ? (
                        <ControllerButton layout={gamepadLayout} face="top" />
                      ) : (
                        <kbd aria-hidden="true">T</kbd>
                      )}
                    </button>
                  </div>
                )}
                {waypoint && (
                  <div className="city-links">
                    <button onClick={() => setView((old) => focusPlace(old, waypoint))}>
                      <ScanSearch size={15} />
                      Zoom to place
                    </button>
                    <a href={mapLink(physicalPosition(waypoint))} target="_blank" rel="noreferrer">
                      <ExternalLink size={14} />
                      Google Maps
                    </a>
                  </div>
                )}
              </>
            )}
            <div className="city-title">
              {query.trim() ? 'Search results' : (category ?? 'Explore Cambridge')}
              {category && <button onClick={() => setCategory(undefined)}>Clear</button>}
            </div>
            {placeList}
          </>
        )}
        <LeaveWalkLink className="city-leave" />
      </aside>
    </dialog>
  )
}
