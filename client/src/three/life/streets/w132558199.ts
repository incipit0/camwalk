import type { StreetLife } from '../districtRoster'

// The Sidgwick Site precinct. Routes follow the lanes between the
// faculties and keep clear of the stands, trees, benches and doors.
export default {
  walks: [
    // Past the oak, in from West Road and out again.
    [39, 1.75, 1.89, 37.45, 0.36, 1.32, 1],
    [39, 3.72, 36.12, 1.3, 1.18, 1.14, 2],
    // North and west of the Faculty of History.
    [37, 4.14, 12.24, 52.08, 0.81, 1.27, 1],
    [61, 5.1, 3.78, 16.81, 1.55, 1.05, 1],
    // Towards the steps of the Raised Faculty Building.
    [7, 13.5, 31.01, 73.49, 0.22, 1.22, 1],
    // Below the west front of the Alison Richard Building.
    [42, 1.37, 2.81, 22.62, 1.66, 1.09, 1],
  ],
  stops: [
    [42, 8.01, 14.19, 'chat', -52],
    [42, 7.09, 14.53, 'chat', 128],
    [61, 10.11, 5.42, 'chat', -32],
    [61, 9.44, 5.82, 'chat', 148],
    [7, 16.33, 63.65, 'photo', 57],
    [39, -0.43, 10.53, 'wait', 83],
  ],
} satisfies StreetLife
