import { city, type Marker, type Vec2 } from './index'
import { streetTree } from './streetTrees'
import canopy from '../three/vegetation/canopy.json'

// Add canopy along the sparsely mapped banks near Mill Pond, Queens’ and King’s.
const riverbank: Marker[] = [
  [-181, 192],
  [-186, 184],
  [-188, 178],
  [-194, 169],
  [-202, 156],
  [-203, 148],
  [-208, 142],
  [-186, 138],
  [-196, 119],
  [-219, 116],
  [-243, 73],
  [-248, 54],
  [-248.5, 33], // t1836, keep the flared willow foot clear of the Cam
  [-244, 6],
  [-249, -4],
  [-247, -25],
  [-218, 1],
  [-222, -21],
  [-158, 230],
  [-170, 226],
  [-181, 251],
  [-188, 262],
  [-197, 275],
  [-204, 287],
  [-167, 278],
  [-179, 295],
  [-191, 312],
  [-191, 319], // t1851, western bank of Mill Pond
  [-204, 322],
  [-231.3, 316.05], // t1853, estimated under the 16 m crown north of the Silver Street bus gate
  [-150, 303],
  [-137, 305],
  [-126, 299],
  [-143, 320],
  [-132, 333],
  [-144, 346],
  [-169, 337],
  [-195, 353], // t1861, First Island
  [-210, 344],
  [-232, 334],
  [-245, 326],
  [-259, 319],
].map(([x, z], i) => ({
  id: 't' + (1824 + i),
  point: [x, z],
  tags: {
    height: String(11 + ((i * 7) % 9)),
    genus: [0, 3, 8, 12, 16, 18, 24, 25, 30, 32].includes(i) ? 'Salix' : 'Acer',
  },
}))
// Crown centres can overhang the Cam. Keep the stems on the nearest
// surveyed land, without changing the source markers or their stable IDs.
export function regionalTreePoint(point: Vec2): Vec2 {
  const [x, z] = point
  if (x === -186.8 && z === 361.6) return [-189, 362] // First Island, w143469304
  if (x === -199.2 && z === 637.5) return [-198, 638] // east bank, w431162575
  return streetTree(x, z) ?? point
}

// These five mapped stems grow beside raised paths. Their generated
// crowns met the walking surface at bridge height. Keep the full height
// and trunk lean. The closest stem can still spread east over the bank.
export function regionalBranchRadius(x: number, z: number, angle: number, radius: number) {
  if (x === 1332.8 && z === -771.5 && Math.sin(angle) <= 0.1) return Math.min(radius, 1.45) // Elizabeth Way
  if (x === 1335.8 && z === -776.4) return Math.min(radius, 3.6)
  if (x === 1311.4 && z === -737.9) return Math.min(radius, 3.5)
  if (x === 726.1 && z === -926.9) return Math.min(radius, 4.4) // Fort St George
  if (x === -110.4 && z === 959.4) return Math.min(radius, 3.5) // Sheep's Green
  return radius
}

// Two distinct canopy maxima either side of Trinity's Great Gate in the 2019 survey.
export const trinityTrees: Marker[] = [
  { id: 't59127', point: [17, -356], tags: { height: '15.8', diameter_crown: '8.4' } },
  { id: 't59128', point: [18, -342], tags: { height: '13.2', diameter_crown: '7.2' } },
]
const inferred = canopy.missing.map<Marker>(({ id, point: [x, z], tags }) => ({
  id,
  // The crown overhangs Queen's Road. The trunk belongs behind the
  // boards, not between the kerb and the dashed coach bay (w12).
  point: [id === 'l1664093' ? -355.84 : x, z],
  tags,
}))
// New trunks participate in the existing route and capsule queries.
// The churchyard is enclosed. The yew, trees along Free School Lane and
// the smaller crown by the tower are positioned from the street photos.
const churchyard: Marker[] = [
  { id: 't59129', point: [59.8, 18.14], tags: { genus: 'Taxus', height: '11.6', diameter_crown: '3.65' } },
  { id: 't59130', point: [54.76, 11.92], tags: { height: '7.4', diameter_crown: '5.15' } },
  { id: 't59131', point: [41.85, 19.9], tags: { height: '7.93', diameter_crown: '5.7' } },
  { id: 't59132', point: [67.3, 25.8], tags: { height: '8.65', diameter_crown: '4.7' } },
  // Estimated positions along the churchyard side of Little St Mary’s Lane.
  // https://www.greatercambridgeplanning.org/media/0dqpyc4b/little-st-mary-s-lane.pdf
  { id: 't59136', point: [57, 295.9], tags: { height: '10.4', diameter_crown: '6.1' } },
  { id: 't59137', point: [44, 301], tags: { height: '12.4', diameter_crown: '7.5' } },
  { id: 't59138', point: [30, 307.7], tags: { height: '11.7', diameter_crown: '7.9' } },
]
const sidney: Marker[] = [
  { id: 't59133', point: [144.5, -403], tags: { height: '14.3', diameter_crown: '8.4' } },
  { id: 't59134', point: [212.8, -207.6], tags: { height: '12.1', diameter_crown: '7.8' } },
  { id: 't59135', point: [205.7, -199.9], tags: { height: '9', diameter_crown: '6.4' } },
]
// The inferred crowns at the Porters' Lodge and Silver Street obscure the
// entrance and sit in the rebuilt wall. Retain the IDs of the remaining trees.
const mapped = [
  ...city.trees,
  ...riverbank.filter((t) => t.id !== 't1844' && t.id !== 't1845'),
  ...trinityTrees,
  ...inferred,
  ...churchyard,
  ...sidney,
]
// Additional groups seen in the street photos. These are estimates of crown
// spacing, not individual surveyed tree coordinates. Keep measured trunks.
const shade: Marker[] = []
function plant(x: number, z: number, height: number, d: number, shrubs = (x < -330 && d >= 12) || z > 324) {
  if (mapped.some(({ point: [a, b] }) => Math.hypot(a - x, b - z) < 3.1)) return
  shade.push({
    id: 't' + (59140 + shade.length),
    point: [x, z],
    tags: {
      height: String(height),
      diameter_crown: String(d),
      understorey: shrubs ? 'yes' : 'no',
    },
  })
}
for (const [i, [x, z]] of [
  [40.65, -382],
  [39, -388],
  [39, -394],
  [40, -401],
  [47, -385],
  [51.8, -397.4], // Keep the inferred crown behind the All Saints' Cross steps.
  [53, -390],
  [58, -388],
].entries())
  plant(x, z, 14 + (i % 4), 9 + (i % 4) * 1.1)
plant(16.29, -398.38, 5.4, 3.42)
plant(20.53, -407.11, 4.7, 3.11)
plant(-73.8, -211, 13.96, 10.37)
plant(-74.9, -200, 16.7, 11.74)
plant(-72, -194, 13.12, 9.94)
plant(142, -410, 16, 14.03)
plant(146, -409, 15.3, 12.84)
// Granta Place and Hobson Street, behind the railings.
for (const [i, [x, z]] of [
  [-118.8, 325.1],
  [-114.9, 334],
  [-119.7, 338.74],
  [-126.45, 337],
  [-132.9, 336.6],
  [-115.5, 348.2],
  [-124.1, 350.6],
  [-118.3, 357],
  [-131.2, 349],
  [-153.3, 344.1],
  [-160.4, 341.1],
  [-149.2, 326.5],
  [-161.8, 327.4],
].entries())
  plant(x, z, 13 + ((i * 5) % 7), 10 + ((i * 7) % 5))
// The estimated trunks stand between the fence and the hire path.
// Keep a metre from the axes of w1364617547 and w1364617546.
const yardStart = shade.length
plant(-103.56, 287.19, 13.7, 9.39)
plant(-100.99, 294.2, 15.4, 10.02)
plant(-98.34, 303.07, 11.5, 8.12)
plant(-95.28, 313.32, 16.1, 10.2)
plant(-96.696, 320, 13.7, 9.11)
export const grantaTrees = shade.slice(yardStart)

plant(298.79, -198, 14.3, 9.7)
plant(294.35, -215.4, 14.5, 10.4)
plant(294.07, -170.92, 15.1, 11.6)
// The western limit of the map cuts through the tree belt beside the Backs.
// Include the trees outside the play boundary that frame the street view.
for (let i = 0; i < 52; i++) {
  const z = -300 + 11.6 * i,
    x =
      z < -194
        ? -425.57 + (z + 194.92) * 0.105
        : z < -90
          ? -425.57 + (z + 194.92) * 0.063
          : -397.9 + (z - 1.8) * 0.23
  if (Math.abs(z + 195) < 6 || Math.abs(z - 111) < 10) continue
  const gap = z > 117 ? 9 : 12
  plant(x - gap + Math.sin(i * 4) * 1.34, z, 13 + (i % 7), 13 + (i % 4))
  plant(x - gap - 5, z + 3.3, 6 + (i % 5), 9 + (i % 3))
  // The view opens over the lawn opposite West Road.
  if (z > -190 && z < 98 && Math.abs(z + 99) > 7)
    plant(x + 6.65, z + 1, 13 + (i % 6), 11 + (i % 6), Math.abs(z) <= 83 ? false : undefined)
}
// On the other side three trees rise through the rail-side grass strip.
plant(-389.17, 61.9, 17.4, 12.9, false)
plant(-387.19, 71.45, 14.2, 9.7, false)
plant(-385.32, 80.33, 16.4, 11.9, false)
for (let i = 0; i < 10; i++) plant(-380 - 10 * i, 133 + 1.2 * i, 12 + (i % 6), 12 + (i % 3))
// Tall evergreen screen on the Clare side, deciduous trees standing
// farther back from the channel on the Trinity meadow side.
for (let i = 0; i < 25; i++) {
  const x = -381 + i * 4.98
  shade.push({
    id: 't' + (59140 + shade.length),
    point: [x, -186.61 - 0.009 * i],
    tags: {
      height: String(6.1 + 1.36 * Math.cos(3 * i)),
      diameter_crown: '6.6',
      genus: 'Taxus',
      understorey: 'clare',
    },
  })
  if (i % 2 === 0) plant(x, -204.31 + 0.048 * i, 12.4 + (i % 5), 8.7)
}
// Smaller crowns beside the rail in All Saints’ Garden. The June 2018
// passage panorama shows the white birches in front of the larger canopy.
plant(66.42, -390.24, 10.8, 7.3)
plant(65.31, -391.16, 9.2, 6.7)
plant(61.43, -385.11, 14.3, 9.1)
// Three groups of canopy returns in the 2022 EA TL4555 composite,
// beyond the cycle court at the end of Hobson's Passage.
plant(286.1, -291.4, 10.2, 7.6)
plant(285.8, -285, 11.1, 6.8)
plant(288.35, -278.4, 10.3, 7.5)
// Approximate the crowns over the Hopkins railings in the April 2026 view.
plant(254.35, 229.9, 11.8, 7.3)
plant(256.78, 238.2, 13.4, 8.6)
// Low, overhanging trees along the south side of St Botolph's churchyard.
plant(69.35, 177.78, 4.94, 5.36)
plant(57.51, 181.05, 5.61, 6.49)
plant(45.45, 184.32, 6.36, 6.11)
// St Edward's Passage, within the north-west turn of the railings.
plant(55.38, -79.09, 7.23, 5.49)
// Shading the footway and the park edge at the Queens' Green coach stop.
for (let i = 0; i < 14; i++) {
  const z = 126 + i * 11.3
  const x = -373.28 + (z - 109.5) * 0.245
  plant(x - 9.47, z, 8 + (i % 4), 8.76, true)
  if (Math.abs(z - 237) > 6) plant(x + 10.51, z, 14.2 + (i % 5), 14.8, false)
}
// The high evergreen hedge behind the Queen's Road shared path in the
// October 2024 northbound views. End the foliage before the Clare drive
// and the open southern verge. Reuse the existing instanced yew sprays.
for (let i = 0; i < 31; i++) {
  const z = -74.21 + 3.54 * i + 0.29 * Math.sin(i * 2.4)
  const path = -397.87 + (z - 29.33) * 0.225
  shade.push({
    id: 't' + (59140 + shade.length),
    point: [path - 5.92 + 0.21 * Math.cos(i * 3.7), z],
    tags: {
      height: String(4.58 + 0.32 * Math.cos(i * 1.44)),
      diameter_crown: String(4.87 + 0.36 * Math.sin(i * 2.18)),
      genus: 'Taxus',
      understorey: i % 2 ? 'no' : 'yes',
    },
  })
}
// The Grove encloses the Xu Zhimo garden on three sides. Estimated infill
// behind the planting beds, clear of the walking loop and both approaches.
// https://howardguest.co.uk/xu-zhimo-garden/
plant(-253.8, 42.2, 12.3, 8.6, false)
plant(-259.3, 44.8, 14.8, 10.1, false)
plant(-264.1, 46.2, 11.2, 8.7, false)
plant(-268.9, 42.5, 13.6, 10.4, false)
plant(-271.6, 38.1, 10.7, 8.5, true)
plant(-258.9, 34.2, 8.6, 5.9, false)
// Leave the Queen’s Road crossing w910639178 clear. The estimated
// eastern verge tree sits in the path without a crown in the TL4055
// first-return survey. Filter after planting to keep the other seeds.
export const centreTrees = [...mapped, ...shade.filter((tree) => tree.id !== 't59261')]
export const canopySizes: Record<string, number[] | undefined> = canopy.measured
