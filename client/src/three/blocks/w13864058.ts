import type { BuildingDetail } from './types'
import type {Kit} from '../kit'
import {crossWindow,plinth} from '../SenateHill'
import {bicycle} from '../furniture'
import { downpipe, grille, laneFooting, vent, waterTable } from './caiusLane'

// Tree Court's Trinity Street range. The Senate House return and corner
// oriel are already surveyed separately in SenateHill.
// https://www.cai.cam.ac.uk/discover/buildings/tree-court-and-waterhouse-building
// https://www.greatercambridgeplanning.org/media/vw2pqmb1/trinity-street.pdf
const ashlar='portland:#bfa680',trim='portland:#d1baa0',pipe='metal:#363338'
const sides=[-1,1]

// Trinity Street, n311308317 (CAI-A). Howe's 2009 view shows the fanlight.
// Cmglee's uncropped upload (23:00, 3 Oct 2024) shows the gate against
// the north wall. The inscription is on a second arch inside the passage.
// https://www.geograph.org.uk/photo/1335870
// https://commons.wikimedia.org/wiki/File:Cmglee_Cambridge_Gonville_and_Caius_College_Gate_of_Humilty.jpg#filehistory
const iron = 'metal:#78818a',
  oak = '#573b2c',
  edge = '#815940'
const spring = 2.64,
  radius = 0.94
const mouldings = [
  [0.132, 0.18, 'portland:#927557'],
  [0.06, 0.238, trim],
  [0.129, 0.215, ashlar],
  [0.098, 0.266, trim],
  [0.081, 0.231, 'portland:#a48862'],
] as const
const jamb = radius + mouldings.reduce((sum, [width]) => sum + width, 0)

function arch(k: Kit, y: number, r: number, width: number, depth: number, tint: string) {
  const step = Math.PI / 24
  for (let i = 0; i < 24; i++) {
    const a = (i + 0.5) * step
    k.box(
      r * Math.cos(a),
      y + r * Math.sin(a),
      depth / 2,
      width,
      (r + width / 2) * step + 0.002,
      depth + 0.003 * (i % 2),
      tint,
      0,
      0,
      a
    )
  }
}

function tympanum(k: Kit, y: number, r: number, depth: number, tint: string) {
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 24,
      b = ((i + 1) * Math.PI) / 24
    k.tri(
      [0, y, depth],
      [r * Math.cos(a), y + r * Math.sin(a), depth],
      [r * Math.cos(b), y + r * Math.sin(b), depth],
      tint
    )
  }
}

function fanlight(k: Kit) {
  tympanum(k, spring, radius, 0.058, '#443426')
  k.box(0, spring - 0.071, 0.101, 2 * radius, 0.144, 0.064, iron)
  for (let i = -6; i <= 6; i++) k.ball(i * 0.146, spring - 0.059, 0.137, 0.033, 0.033, 0.017, iron)
  for (let i = -2; i <= 2; i++) {
    const x = (i * radius) / 3,
      h = Math.sqrt(radius ** 2 - x ** 2)
    k.box(x, spring + h / 2, 0.109, 0.026, h, 0.031, iron)
  }
  // Six curled lower lights with small return scrolls under the curve.
  for (const s of sides) {
    for (const [x, y, r] of [
      [0.15, 0.108, 0.146],
      [0.46, 0.108, 0.146],
      [0.766, 0.108, 0.146],
      [0.46, 0.445, 0.146],
      [0.686, 0.412, 0.084],
      [0.371, 0.709, 0.073],
    ]) {
      let u = x - r,
        v = y
      for (let j = 1; j <= 22; j++) {
        const a = (j * Math.PI) / 8,
          size = r * (1 - j / 25)
        const X = x - size * Math.cos(a),
          Y = y + size * Math.sin(a)
        k.rod(s * u, spring + v, 0.105, s * X, spring + Y, 0.105, 0.014, iron, 5)
        u = X
        v = Y
      }
    }
    for (const x of [0.15, 0.46])
      k.rod(s * x, spring + 0.231, 0.105, s * (x + 0.156), spring + 0.329, 0.105, 0.013, iron, 5)
    k.rod(s * 0.46, spring + 0.566, 0.105, s * 0.313, spring + 0.644, 0.105, 0.013, iron, 5)
    // Two fields of the small painted shield, tapering to a single point.
    const colour = s < 0 ? '#829899' : '#d9be70'
    k.tri([0, 3.438, 0.158], [s * 0.205, 3.46, 0.158], [s * 0.205, 3.066, 0.158], colour)
    k.tri([0, 3.438, 0.158], [s * 0.205, 3.066, 0.158], [0, 2.931, 0.158], colour)
    k.rod(0, 2.931, 0.16, s * 0.205, 3.066, 0.16, 0.019, iron)
    k.box(s * 0.205, 3.261, 0.16, 0.036, 0.419, 0.034, iron)
    for (let i = 0; i < 3; i++) k.box(s * 0.205, 3.104 + i * 0.131, 0.18, 0.03, 0.064, 0.011, '#dbd5b3')
    k.rod(0, 3.438, 0.16, s * 0.205, 3.46, 0.16, 0.019, iron)
    for (const y of [3.334, 3.217])
      k.rod(-0.103, y, 0.17, -0.103 + s * 0.084, y - 0.095, 0.17, 0.017, '#334960')
    k.ball(-0.103 + s * 0.061, 3.214, 0.179, 0.022, 0.023, 0.014, '#f0ddaa')
    k.rod(0.102, 3.116, 0.17, 0.102 + s * 0.065, 3.289, 0.17, 0.024, '#51705b')
  }
  k.ball(-0.103, 3.276, 0.179, 0.022, 0.023, 0.014, '#f0ddaa')
  k.ball(0.102, 3.334, 0.171, 0.042, 0.045, 0.017, '#51705b')
}

function lodgeGate(k: Kit) {
  // One broad panelled gate with a smaller round-headed wicket.
  k.box(0, 1.26, 0.031, 2 * radius, 2.52, 0.058, oak)
  for (const s of sides) {
    for (const [x, w] of [
      [0.218, 0.344],
      [0.681, 0.345],
    ]) {
      for (const [y, h] of [
        [0.484, 0.624],
        [1.288, 0.792],
        [2.127, 0.544],
      ]) {
        if (x < 0.4 && y > 2) continue
        k.box(s * x, y, 0.068, w + 0.035, h + 0.035, 0.025, edge)
        k.box(s * x, y, 0.082, w, h, 0.016, '#35251f')
        k.box(s * x, y, 0.093, w - 0.056, h - 0.065, 0.023, x < 0.4 ? '#614330' : '#694931')
      }
    }
    k.box(s * 0.451, 0.876, 0.097, 0.042, 1.752, 0.047, '#2b201a')
  }
  tympanum(k, 1.75, 0.427, 0.084, '#38271e')
  k.box(0, 1.948, 0.107, 0.069, 0.427, 0.04, oak)
  arch(k, 1.75, 0.45, 0.062, 0.128, '#36241b')
  arch(k, 1.75, 0.501, 0.04, 0.135, edge)
  for (const y of [0.136, 1.749]) {
    k.box(0, y, 0.127, 0.911, 0.069, 0.031, pipe)
    for (let i = -2; i <= 2; i++) k.cyl(i * 0.196, y, 0.149, 0.017, 0.017, 0.016, iron, 8, Math.PI / 2)
  }
  k.cyl(0.351, 0.863, 0.125, 0.063, 0.063, 0.046, pipe, 10, Math.PI / 2)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6,
      b = a + Math.PI / 6
    k.rod(
      0.351 + 0.058 * Math.cos(a),
      0.814 + 0.058 * Math.sin(a),
      0.176,
      0.351 + 0.058 * Math.cos(b),
      0.814 + 0.058 * Math.sin(b),
      0.176,
      0.011,
      iron,
      6
    )
  }
  k.box(0.542, 0.869, 0.129, 0.075, 0.129, 0.044, pipe)
  fanlight(k)

  // Return the stone mouldings down each jamb to the cut ends of the plinth.
  let inner = radius
  for (const [width, depth, tint] of mouldings) {
    const r = inner + width / 2
    for (const s of sides) k.box(s * r, spring / 2, depth / 2, width, spring, depth, tint)
    arch(k, spring, r, width, depth, tint)
    inner += width
  }
  for (const s of sides) {
    k.box(s * 1.26, 0.622, 0.166, 0.422, 1.274, 0.338, ashlar)
    k.box(s * 1.26, 1.318, 0.191, 0.456, 0.141, 0.406, trim)
  }
}

function oriel(k:Kit,x:number){
  // Cut back the underside to paired scroll brackets over the ground floor.
  for(const s of sides)for(const d of [.991,1.299]){
    const u=x+s*d
    k.box(u,2.949,.202,.264,.323,.4,ashlar)
    for(let j=0;j<5;j++){
      const depth=.305+.403*Math.sin(j*.361)
      k.box(u,3.181+j*.174,depth/2,.264,.188,depth,trim)
      for(const t of sides)k.box(u+t*.07,3.18+j*.174,depth,.028,.185,.033,ashlar)
    }
    k.ball(u,2.918,.407,.105,.117,.063,trim)
  }
  k.box(x,6.71,.269,3.08,5.71,.548,ashlar)
  for(const y of [3.98,4.25,4.927,8.41,9.29,9.57])
    k.box(x,y,.34,3.23,.124,.787,trim)
  k.at(x,0,.542,0,()=>{
    for(const s of sides)crossWindow(k,s*.655,5.16,8.232,1.112,.088)
    for(let i=-4;i<=4;i++){
      for(const s of sides)k.rod(i*.31-.155,8.848+s*.297,.091,i*.31+.155,8.848-s*.297,.091,.033,trim,6)
      k.ball(.31*i,8.86,.106,.087,.087,.074,'stone:#886f58')
    }
  })
  for(let i=-3;i<=3;i++)k.box(x+i*.225,2.532,.319,.021,2.24,.029,pipe)
  for(const y of [1.54,2.137,2.642,3.51])k.box(x,y,.322,1.493,.023,.025,pipe)
  k.box(x,9.822,.31,3.194,.117,.925,'slate:#988f85',.61)
}
export default {
  id:'w13864058',name:'Waterhouse Building · Tree Court',aliases:['Caius Tree Court'],
  view:[41.04,-220.43,33.91,-216.18,5.39],eaves:14.56,wall:'portland:#c0a785',
  facade(k,face){
    const {w,x,z,yaw,h}=face
    if(Math.cos(yaw)<-.93 && z< -251 && z> -253 && w>24){
      // Trinity Lane is the darker northern return. Keep the tall
      // basement, guards and the narrow openings distinct from the lodge.
      const base = laneFooting(k, 'w13864058', face)
      waterTable(k,w,h,base)
      const pitch=w/7
      for(let i=-3;i<=3;i++){
        const u=pitch*i
        if(i%2)downpipe(k,u-pitch/2+.181,h,base)
        if(i!==1)grille(k,u,1.389,2.394)
        if(i%2===0)vent(k,u)
        for(const y of [5.181,9.949])crossWindow(k,u,y,y+2.739,1.639,.127,1)
      }
      for(const y of [4.624,8.913,13.582]){
        k.box(0,y,.072,w,.244,.218,trim)
        k.box(0,y+.156,.093,w,.098,.269,ashlar)
      }
      return true
    }
    if(!(Math.sin(yaw)>.9&&x>27.8&&z< -186.47&&z> -249))return false
    const n=Math.max(1,Math.round(w/3.757)),pitch=w/n
    // The bay layout uses a straight chord. Project the mapped entrance
    // onto it and retain the 17 cm setback to the actual wall at the lodge.
    const dx = 32.95 - x, dz = -210.91 - z
    const gate = dx * Math.cos(yaw) - dz * Math.sin(yaw)
    const gateBay = Math.floor((gate + w / 2) / pitch), lodgePitch = 3.45
    plinth(k, -w / 2, gate - jamb)
    plinth(k, gate + jamb, w / 2)
    k.at(gate, 0, dx * Math.sin(yaw) + dz * Math.cos(yaw), 0, () => lodgeGate(k))
    for(const y of [4.335,8.918,13.52,14.38,h]) k.box(0,y,.096,w+.031,.144,.295,trim)
    for(let i=0;i<n;i++){
      // Pair the oriels around the gate and keep the pipes on their piers.
      const offset = i - gateBay, nearGate = Math.abs(offset) <= 1
      const centre = nearGate ? gate + offset * lodgePitch : (i + 0.5) * pitch - w / 2
      const bay = nearGate ? offset !== 0 : n > 1 && (i % 4 === 1 || i === n - 1) && pitch > 3
      const u = offset >= 0 && offset <= 2 ? gate + (offset - 0.5) * lodgePitch : centre - pitch * 0.5 + 0.122
      k.cyl(u,6.67,.234,.046,.06,13.36,pipe,9)
      k.cyl(u,.392,.234,.085,.107,.921,ashlar,9)
      for(const y of [.865,1.399,4.381,8.973,13.27]){
        k.cyl(u,y,.234,.072,.077,.084,trim,8)
        for(const s of sides)k.rod(u+s*.12,y+.098,.173,u,y,.233,.022,pipe,6)
      }
      if (offset !== 0) crossWindow(k, centre, 1.436, 3.819, Math.min(1.59, pitch * 0.54), 0.127)
      if(bay) oriel(k,centre)
      else crossWindow(k,centre,5.086,8.232,Math.min(1.931,pitch*.58),.132)
      crossWindow(k,centre,10.12,12.982,Math.min(1.73,pitch*.51),.129)
      if(n>3&&(i===1||i===3))k.at(u,.03,.48,1.602,()=>bicycle(k,i===1?'#254259':'#67533c',i===1))
      if(i%2===0){
        k.box(centre,14.91,-.45,2.29,2.34,1.08,ashlar)
        k.tri([centre-1.14,16.07,.093],[centre+1.14,16.07,.093],[centre,17.32,.093],trim)
        crossWindow(k,centre,14.746,15.95,1.42,.114)
        for(const s of sides)k.box(centre+s*.615,16.7,-.46,1.865,.083,1.29,'slate:#988f85',0,0,-s*.829)
      }
    }
    return true
  }
} satisfies BuildingDetail
