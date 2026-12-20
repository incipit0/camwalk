import type { Feature, Vec2 } from '../../geo'
import { type Kit, terrain } from '../kit'

// Sections from west to east. Follow the front wall, asphalt footway w1416242908
// and the back of the arterial pavement on w3992968 and w27421490. Both roads
// meet opposite the Tivoli. The two buildings share the whole joint, including
// the turn of the pavement. The last 0.4 m lies under the estimated sidewalk.
type Section = [Vec2, Vec2, Vec2]
const party: Section = [
  [423, -1088.1],
  [422.49, -1089.35],
  [421.55, -1091.67],
]
const sections: Record<string, Section[]> = {
  w110256317: [
    [
      [397.5, -1077.7],
      [396.72, -1079.62],
      [395.86, -1081.72],
    ],
    [
      [407.56, -1081.8],
      [406.83, -1083.61],
      [406.37, -1084.73],
    ],
    [
      [414.1, -1084.47],
      [413.4, -1086.2],
      [412.8, -1087.67],
    ],
    party,
  ],
  w110256311: [
    party,
    [
      [427.79, -1090.04],
      [427.38, -1091.05],
      [426.26, -1093.82],
    ],
    [
      [434.6, -1092.8],
      [434.33, -1093.46],
      [433.03, -1096.67],
    ],
  ],
  w175094997: [
    [
      [464.3, -1102.2],
      [463.41, -1104.64],
      [461.89, -1108.79],
    ],
    [
      [467.02, -1103.19],
      [466.1, -1105.7],
      [464.56, -1109.91],
    ],
    [
      [469.5, -1104.1],
      [468.52, -1106.77],
      [467, -1110.93],
    ],
  ],
}

// The September 2023 CAMRA photo shows rectangular paving against the pub.
// No. 22 has a wider parking strip in front, beside the Riverside Court lane.
// https://camra.org.uk/pubs/boathouse-cambridge-131389
// https://www.restaurant22.co.uk/contact/
export function chestertonApron(k: Kit, { id }: Feature) {
  // Below the sidewalk, so the kerb, cycle crossing w49062881 and
  // service road w1068307406 retain their surfaces and original widths.
  const point = ([x, z]: Vec2): [number, number, number] => [x, -0.041, z]
  const rows = sections[id]
  terrain(k, () => {
    for (let i = 1; i < rows.length; i++) {
      const a = rows[i - 1].map(point),
        b = rows[i].map(point)
      for (let j = 0; j < 2; j++) {
        const finish = j === 0 ? 'flags:#ccc6ba' : id === 'w175094997' ? 'asphalt:#bdb8af' : 'pavement:#cbc5b9'
        k.tri(a[j], b[j], b[j + 1], finish)
        k.tri(a[j], b[j + 1], a[j + 1], finish)
      }
    }
  })
}
