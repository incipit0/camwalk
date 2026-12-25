import type { StreetLife } from '../districtRoster'

// Castle Street between St Giles’ and Magdalene Street. People keep to the
// raised pavements and leave the gallery door, the churchyard gate and the
// crossings at both ends clear. Numbers follow the view of 24 August 2018.
// https://www.geograph.org.uk/photo/5905322
export default {
  walks: [
    [0, 3.62, 6.2, 31.4, 0.42, 1.12, 1],
    [0, -3.42, 5.1, 30.6, 1.18, 1.21, 1],
    [0, -4.24, 29.3, 7.4, 0.63, 1.04, 1],
  ],
  stops: [[0, 4.42, 17.6, 'shop', 84]],
} satisfies StreetLife
