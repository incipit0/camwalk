import type { EntranceView, SharedEntrance } from './indoorStops'

// See docs/places/downing-stops.md for the entrance nodes, site plans and the
// limits of the shared approaches below.
export const downingGates: EntranceView[] = [
  {
    id: 'w131636839',
    name: 'Language Centre - Old Music School',
    address: 'Downing Place · Old Music School',
    pos: [368.3, 133.2],
    view: [374.12, 128.77], // n1448543178, beyond the church
    pitch: 0.18,
    aliases: ['Language Centre', 'Old Music School'],
  },
  {
    id: 'w28364196',
    name: 'Pathology Building',
    address: 'Downing Site · Tennis Court Road',
    pos: [277.2, 310.8],
    view: [283.74, 306.01], // n1448452948, D017-A
    pitch: 0.22,
    aliases: ['Department of Pathology', 'Pathology Tennis Court Road'],
  },
  {
    id: 'w112683013',
    name: 'Sidgwick Site · Sidgwick Avenue entrance',
    address: 'Sidgwick Avenue · East pedestrian entrance',
    // Stay on the pavement. The path between the Classics buildings is private.
    pos: [-464.4, 394.6],
    view: [-463.35, 386.98],
    pitch: 0.1,
    aliases: ['Sidgwick Site east entrance', 'Sidgwick Avenue pedestrian entrance'],
  },
]

export const downingStops: SharedEntrance[] = [
  {
    entrance: 'Downing Site',
    address: 'Downing Site · Downing Street',
    rooms: [
      ['w28342985', 'McDonald Institute', 'McDonald Institute for Archaeological Research'],
      ['w131636314', 'West Building, Downing Site'],
      ['w131636312', 'Mineralogy Building, Downing Site'],
      ['w131625060'], // First of the two same-name Botany outlines in the directory
      ['w131625061'], // Custodian's Hut
      ['w28342943', 'Department of Genetics', 'Biffen Lecture Theatre'],
      ['w28364543', 'Physiology Lecture Theatre', 'PDN Library'],
      ['w28342897', 'Anatomy Building, Downing Site'],
      ['w131636313', 'Veterinary Anatomy Building'],
      ['w28364204', 'William Hardy Building'],
    ],
  },
  {
    entrance: 'Sedgwick Museum of Earth Sciences',
    address: 'Downing Site · Sedgwick Museum steps',
    rooms: [['w131625063', 'Department of Earth Sciences']],
  },
  {
    entrance: 'Pathology Building',
    address: 'Pathology · Tennis Court Road',
    rooms: [
      ['w131636311', 'Link Building, Pathology'],
      ['w28364358', 'Microbiology Building, Pathology'],
      ['w28364251', 'Molteno Building, Pathology'],
    ],
  },
  {
    entrance: 'Old Cavendish Laboratory',
    address: 'New Museums Site · Free School Lane',
    rooms: [['n3625138264', 'Kapitsa’s Crocodile', 'Mond Laboratory Crocodile']],
  },
  {
    entrance: 'Museum of Zoology',
    address: 'New Museums Site · Pembroke Arch',
    rooms: [['n12716044074', 'Slate Work South']],
  },
  {
    entrance: 'Sidgwick Site · Sidgwick Avenue entrance',
    address: 'Sidgwick Site · Sidgwick Avenue',
    rooms: [['w26987093', 'FAMES', 'Faculty of Asian and Middle Eastern Studies', 'FAMES Library']],
  },
  {
    entrance: "Little St Mary's Church",
    address: 'Little St Mary’s · Trumpington Street',
    rooms: [['w1202822405', 'Little St Mary’s Parish Centre', 'Little St Mary’s Parish Hall']],
  },
]
