import { city, type Vec2 } from './index'
import type { Viewpoint } from './walkingRoute'
import { eastCourtGates, eastCourtStops } from './eastCourtStops'
import { downingGates, downingStops } from './downingStops'
import { riverCollegeGates, riverCollegeRoomNames, riverCollegeStops } from './riverCollegeStops'
import { arcadeGates, arcadeIndoor } from './arcadeApproaches'
import { sidneyGates } from './sidneyApproaches'
import { southernGates, southernStops } from './southernApproaches'
import { southCollegeGates, southCollegeRoomNames, southCollegeStops } from './southCollegeStops'
import { artworkStops } from './artworkStops'

export type EntranceView = Viewpoint & { id: string; address: string }
export type SharedEntrance = {
  entrance: string
  address: string
  rooms: [id: string, ...aliases: string[]][]
}
export const entranceViews: EntranceView[] = [
  ...eastCourtGates,
  ...downingGates,
  ...riverCollegeGates,
  ...arcadeGates,
  ...sidneyGates,
  ...southernGates,
  ...southCollegeGates,
]

export const sharedEntrances: SharedEntrance[] = [
  ...eastCourtStops,
  ...downingStops,
  ...riverCollegeStops,
  ...arcadeIndoor,
  ...southernStops,
  ...southCollegeStops,
  ...artworkStops,
]

const roomNames: Record<string, string> = {
  ...riverCollegeRoomNames,
  ...southCollegeRoomNames,
  n14028804624: 'Photo-Me · Grand Arcade ground floor',
  w635987854: 'The Screens',
  n3625255545: 'Darwin artwork · Christ’s College',
}

export function buildingPin(points: Vec2[]): Vec2 {
  const [x, z] = points.reduce(([x, z], [u, w]) => [x + u, z + w], [0, 0])
  return [x / points.length, z / points.length]
}

// Keep the original room pin for directions and the physical map. The walk,
// teleport and exterior preview share one entrance. See docs/places/campus-approaches.md
// and docs/places/core-shop-approaches.md for the sites and evidence.
export function indoorStops(views: Viewpoint[]) {
  const gates = new Map(views.map((v) => [v.name, v]))
  const sites = new Map([...city.pois, ...city.buildings].map((site) => [site.id, site]))
  // Restricted internal passages have no public junction. For these three
  // ways the first segment is the longest. Keep the original directory pin.
  for (const { id, tags, points } of city.roads)
    if (['w635987854', 'w680891100', 'w680923105'].includes(id))
      sites.set(id, { id, tags, point: buildingPin(points.slice(0, 2)) })
  function via(entrance: string, address: string, rooms: SharedEntrance['rooms']) {
    const gate = gates.get(entrance)
    if (!gate) return []
    return rooms.flatMap(([id, ...aliases]) => {
      const site = sites.get(id)
      if (!site?.tags.name) return []
      const pin = 'point' in site ? site.point : buildingPin(site.points)
      const name = roomNames[id] ?? site.tags.name
      return [{ id, name, pin, gate, pos: gate.pos, address: address + ' · Exterior only', aliases }]
    })
  }
  return [
    ...via('Fisher House · Guildhall Street', 'Fisher House · Guildhall Street', [
      [
        'w137152224',
        'Chapel of St John Fisher',
        'Fisher House Chapel',
        'Cambridge University Catholic Chaplaincy',
      ],
    ]),
    ...via('John Lewis & Partners', 'John Lewis · 10 Downing Street', [
      ['n13343462329', 'Tapi Cambridge', 'Tapi Carpets and Floors'],
    ]),
    ...via('Museum of Zoology', 'Museum of Zoology · Pembroke Arch', [
      ['n5694726358', 'Whale Hall Café'],
      ['n12656814305', 'Zoology Department Library'],
      ['r18902596', 'Attenborough Building'],
    ]),
    ...via('Museum of Zoology', 'New Museums Site · Pembroke Arch', [
      ['w37096341'], // Goldsmiths Laboratory
      ['w95412331', 'Cockcroft Lecture Theatre', 'Titan Teaching Rooms'],
      ['w131662309'], // Old Metallurgy
      ['w131662313'], // Phoenix Building
      ['w131662314'], // Shell Building
    ]),
    ...via('Old Cavendish Laboratory', 'New Museums Site · Free School Lane', [
      ['w131662303', 'Rayleigh Wing'],
      ['w131662305', 'Old Cavendish Laboratory East Wing'],
      ['w119578565'], // Mond Building
      ['w131662299'], // Balfour Building
      ['w780634444'], // Austin Building
      ['w665152264', 'Student Services Centre'],
      ['w1204681318', 'Student Services Centre Arts School'],
    ]),
    ...via('Downing Site', 'Downing Site · Downing Street', [
      ['w131636315', 'Haddon Library, Downing Site'],
      ['w40900612', 'Department of Plant Sciences'],
      ['w28343083', 'Department of Psychology', 'Psychology Library'],
      ['w134566783'], // Psychology Workshop
      ['w28342851'], // Craik-Marshall Building
    ]),
    ...via('Christ’s College', 'Christ’s College · Great Gate', [
      ['n13240602369', 'Christ’s Upper Hall'],
      ['w147488007', 'Christ’s Library'],
      ['w147488010', 'Christ’s College Hall'],
      ['w147488014', 'Yusuf Hamied Centre, Christ’s College'],
    ]),
    ...via('Corpus Christi College', 'Corpus Christi · Main Gate', [
      ['n1620690199', 'Parker Library, Corpus Christi'],
      ['n1620690201', 'Taylor Library, Corpus Christi'],
    ]),
    ...via('St Catharine’s College', 'St Catharine’s · Trumpington Street', [
      ['w157588858', 'Ramsden Building, St Catharine’s'],
      ['w157588859', 'Old Lodge, St Catharine’s'],
      ['w157588877', 'Johns’ Building, St Catharine’s'],
      ['w157588902', 'Shakeshaft Library, St Catharine’s'],
    ]),
    ...via('Sidney Sussex College', 'Sidney Sussex · Porters’ Lodge', [
      ['w59294560', 'Sidney Sussex College Library'],
      ['w147456496', 'Blundell Court, Sidney Sussex'],
      ['w147456503', 'Hall Court, Sidney Sussex'],
      ['w147456517', 'William Mong Hall'],
      ['w147456533', 'Sidney Sussex College Chapel'],
      ['w147456534', 'South Court, Sidney Sussex'],
    ]),
    ...via('Trinity Great Gate', 'Trinity College · Great Gate', [
      ['w635987854', 'Trinity Screens'],
      ['w680891100', 'Trinity Windy Passage'],
      ['w680923105', 'Trinity College Laundry'],
      ['w151179441'], // Great Court east
      ['w166155948', 'King’s Hostel'],
      ['w166155974'], // Great Court R and S
      ['w166155986'], // Great Court A to C
      ['w166155984'], // Nevile’s Court north range
      ['r9449787'], // Nevile’s Court south range
      ['w681114793', 'Allhusen Room, Trinity College'],
      ['w681114794', 'Trinity Old Combination Room'],
      ['w681114800', 'Trinity Old College Office'],
      ['w680923100', 'Trinity College Bar'],
    ]),
    // The east side of Trinity Street is a separate, enclosed complex.
    ...via('Whewell’s Court, Trinity College', 'Trinity College · Whewell’s Court', [
      ['w13864467'], // Blue Boar R to T
      ['w13864474'], // A to H
      ['w13864475'], // I to N
      ['w166139210'], // O to Q
      ['w166139211'], // Common room
      ['w107022566', 'Winstanley', 'Trinity College Winstanley Lecture Theatre'],
      ['w135558509', 'Wolfson Building, Trinity College'],
      ['w681094140', 'Wolfson North, Trinity College'],
      ['w681094142', 'Wolfson South, Trinity College'],
    ]),
    ...sharedEntrances.flatMap(({ entrance, address, rooms }) => via(entrance, address, rooms)),
  ]
}
