import type { HomeOptions } from './homeTypes'

// Houses built since about 1980 in Petersfield and Romsey. Forms, colours and
// window sizes follow photographs of these very streets, heights the survey of
// 11 December 2019 where the house stood by then.
//   Fairsford Place, 2017 https://www.geograph.org.uk/photo/5512027
//   St Matthew's Gardens, 2026 https://www.geograph.org.uk/photo/8287672
//   and https://www.geograph.org.uk/photo/8287743
//   Clara Rackham Street, 2022 https://www.geograph.org.uk/photo/7281682
//   Coldham's Place, 2022 https://www.geograph.org.uk/photo/7109724
//   Ross Street, 2023 https://www.geograph.org.uk/photo/7453175
//   Janes Court, 2016 https://www.geograph.org.uk/photo/4803294
//   Cromwell Road, 2021 https://www.geograph.org.uk/photo/6960339
//   Sturton Street, 2019 https://www.geograph.org.uk/photo/6559299

const buff = 'gault:#c9b07f'
const dark = '#3b3f43'
const common: HomeOptions = {
  roof: 'gable',
  ridges: 'along',
  overhang: 0.12,
  trim: '#e9e8e1',
  gutter: '#2b2d2f',
  wall: buff,
  cover: 'slate:#5a5e63',
  crest: '#53575b',
  porch: 'none',
  doorStyle: 'panel',
  frame: '#f0efea',
  stack: 'none',
  garden: 'open',
  drive: 'none',
  paving: 'block',
}
/** Dark aluminium frames, no sills to speak of and plain edges. */
const modern: HomeOptions = {
  ...common,
  overhang: 0.06,
  trim: '#4a4d50',
  gutter: '#3a3d40',
  cover: 'slate:#5b6066',
  crest: '#55595e',
  wall: 'gault:#a8957c',
  frame: dark,
  sill: '#54585b',
  glazing: 'plain',
  paint: '#33383c',
  doorStyle: 'fan',
  heads: [2.3, 5],
}

export const estateTypes = {
  /** Pale brick terrace of about 2000 with sash windows and a slate mansard over two floors. White dormers. */
  mansardRow: {
    ...common,
    eaves: 5.9,
    ridge: 9.2,
    knee: [2.2, 0.75],
    dormers: [
      [0.27, 0.95, 2],
      [0.73, 0.95, 2],
    ],
    dormerWall: 'board:#5f6468',
    glazing: 'sash',
    sill: '#e6e2d6',
    dentil: buff,
    tall: [1.5, 1.5],
    heads: [2.35, 4.95],
    lower: [[0.7, 1, 1]],
    upperWindows: [
      [0.27, 0.8, 1],
      [0.73, 0.95, 1],
    ],
    paint: '#22252a',
  },
  /** Hipped house of the same estates. A canted bay runs through both floors under its own metal hip. */
  gardenHip: {
    ...common,
    eaves: 5.7,
    ridge: 8.6,
    roof: 'hip',
    overhang: 0.35,
    glazing: 'sash',
    sill: '#e9e6dc',
    tall: [1.55, 1.35],
    heads: [2.35, 4.95],
    bay: { shape: 'canted', storeys: 1, wide: 2.3, out: 0.65, top: 'hip', lights: 3 },
    hood: 'slate:#74797d',
    upperWindows: [
      [0.24, 0.8, 1],
      [0.7, 1.35, 2],
    ],
    stack: 'far',
    stackWall: 'render:#d8ccb0',
    pots: 3,
  },
  /** Buff or red brick house of the 1980s. Brown frames and a deep tiled lean-to over the door. */
  leanPorch: {
    ...common,
    eaves: 5.1,
    ridge: 7.3,
    wall: 'gault:#c3a273',
    cover: 'concrete:#54463d',
    crest: '#4d4039',
    hood: 'concrete:#54463d',
    trim: '#4b382c',
    gutter: '#3a2f28',
    frame: '#53392a',
    sill: '#7d4a3a',
    glazing: 'plain',
    paint: '#4d3426',
    doorStyle: 'plank',
    porch: 'lean',
    lower: [[0.68, 1.2, 2]],
    upperWindows: [
      [0.24, 0.85, 2],
      [0.72, 1.2, 2],
    ],
    tall: [1.2, 1.1],
  },
  /** Three floors with a garage beside the door. Wide living-room window above. About 1965 to 1990. */
  garageTown: {
    ...common,
    floors: 3,
    eaves: 7.7,
    ridge: 9.2,
    wall: 'brick:#9c6a55',
    cover: 'concrete:#54473f',
    crest: '#4d4039',
    trim: '#dcdad2',
    gutter: '#dcdad2',
    glazing: 'plain',
    porch: 'canopy',
    hood: '#dddbd3',
    doorStyle: 'half',
    lower: [[0.7, 2.25, 0]],
    upperWindows: [
      [0.24, 0.9, 1],
      [0.68, 2, 3],
    ],
    tall: [1.3, 1.3],
    drive: 'front',
  },
  /** Narrow three-storey house of about 2020 under a steep gable of its own. A row makes a zigzag. */
  ownGable: {
    ...modern,
    ridges: 'each',
    eaves: 6.5,
    ridge: 9.9,
    porch: 'canopy',
    hood: '#3c4043',
    heads: [2.3, 5.05],
    tall: [1.5, 1.5],
    lower: [[0.72, 0.95, 1]],
    upperWindows: [
      [0.27, 0.75, 1, 5.05],
      [0.72, 1.25, 2, 5.05, 2.15],
    ],
    gableWindows: [[0.5, 1, 1, 8]],
  },
  /** Two floors in one brick with dark frames and tall windows. About 2015 to 2022. */
  flushRow: {
    ...modern,
    eaves: 5.5,
    ridge: 8.4,
    porch: 'recess',
    lower: [[0.68, 1.5, 2]],
    upperWindows: [
      [0.25, 0.7, 1],
      [0.7, 1.4, 2],
    ],
    tall: [1.5, 1.6],
  },
  /** Red brick of the same years, with a pale panel beside each window and copings over the party walls. */
  panelRow: {
    ...modern,
    eaves: 5.5,
    ridge: 8.5,
    wall: 'brick:#8f5742',
    upstand: '#d8c39a',
    cover: 'slate:#666c74',
    porch: 'hood',
    hood: '#cfc9bc',
    lower: [[0.7, 1.3, 2]],
    upperWindows: [
      [0.25, 0.85, 1, 5.05, 2],
      [0.72, 1.3, 2, 5.05, 2],
    ],
    patches: [[0.46, 0.55, 3.05, 5.05, 'plank:#cbbfae']],
    tall: [1.4, 1.5],
  },
  /** One sloping metal roof and a metal-clad upper floor over brick. */
  metalTop: {
    ...modern,
    eaves: 5.2,
    ridge: 6.9,
    mono: 'rear',
    wall: 'gault:#b8a180',
    upper: 'zinc:#5c4a41',
    split: 2.75,
    cover: 'zinc:#5c4a41',
    porch: 'recess',
    lower: [[0.68, 1.6, 2]],
    upperWindows: [[0.7, 1.1, 1, 4.95, 2]],
    tall: [1.4, 1.5],
  },
  /** Buff brick of about 2012 under one shallow slope. Tall windows, some with a railing. */
  slopedRow: {
    ...modern,
    eaves: 5.5,
    ridge: 6.7,
    mono: 'rear',
    wall: 'gault:#c5a373',
    cover: 'zinc:#7c8286',
    porch: 'hood',
    hood: '#4a4d50',
    lower: [[0.7, 1.2, 2]],
    upperWindows: [
      [0.26, 0.6, 1],
      [0.7, 1.2, 2, 5.05, 2.1],
    ],
    juliet: '#4a4d50',
    tall: [1.4, 1.5],
  },
  /** Flat roof behind a parapet, three floors, the lowest often with a garage. */
  cubeTown: {
    ...modern,
    floors: 3,
    eaves: 8.4,
    ridge: 8.4,
    parapet: 0.45,
    cover: 'felt:#6d706f',
    trim: '#9a9c9a',
    wall: 'brick:#95604b',
    porch: 'recess',
    heads: [2.3, 5.1],
    lower: [[0.7, 2.3, 0]],
    upperWindows: [
      [0.26, 0.8, 1],
      [0.7, 1.7, 2, 5.1, 2.1],
    ],
    juliet: 'glass',
    tall: [1.4, 1.6],
  },
} satisfies Record<string, HomeOptions>
