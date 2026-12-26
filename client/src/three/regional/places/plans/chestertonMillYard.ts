import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// The estate (w691200739) and the school (w31095741) share this kink
// behind French's Road. The 1 m last returns rise 1.8–2.5 m along it.
export const schoolEdge: Vec2[] = [
  [-202, -1617.55],
  [-174.7, -1611.59],
  [-176.55, -1602.13],
]
export const shortReturn: Vec2[] = [
  [-186.9, -1602.46],
  [-180.64, -1601.37],
]
export const board: Vec2[] = [
  [-175.04, -1602.2],
  [-172.56, -1601.72],
]

// Environment Agency TL4055 1 m composite, P_10771, 11 Dec 2019.
// First returns above terrain on either side of the private lane. The
// peaks approximate the stems. Their precise species is uncertain.
// https://environment.data.gov.uk/dataset/df4e3ec3-315e-48aa-aaaf-b5ae74d7b2bb
// https://environment.data.gov.uk/dataset/9ba4d5ac-d596-445a-9056-dae3ddec0178
export default {
  bounds: [-235, -1680, -158, -1597],
  trees: [
    [-173.8, -1603.2, 15.7, 13.8],
    [-160.6, -1608.8, 10.8, 9.6],
  ],
  walls: [
    ['school', schoolEdge, 0.74, 1.82],
    ['return', shortReturn, 0.64, 1.18],
    ['sign', board, 0.16, 1.36],
  ],
} satisfies PlacePlan
