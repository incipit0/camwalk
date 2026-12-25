import type { StreetStudy } from '../streetStudies'

// Jesus Lane, from Malcolm Street to Manor Street. Cars stand along the
// college wall in every daytime photograph. Leave gaps opposite the gate of
// Westcott House, through the signal crossing and at the service entrance.
// https://www.geograph.org.uk/photo/4360427 (24 February 2015)
// https://www.geograph.org.uk/photo/5190074 (over the wall, parked cars)
// https://www.geograph.org.uk/photo/7906505 (28 July 2023)
export default {
  parking: [
    [0, 29.4, -1.88, 6],
    [0, 35.2, -1.91, 0],
    [1, 6.7, -1.9, 3],
    [1, 12.5, -1.87, 1],
    [1, 18.4, -1.91, 5],
    [2, 17.6, -1.9, 0],
    [2, 23.5, -1.88, 4],
  ],
} satisfies StreetStudy
