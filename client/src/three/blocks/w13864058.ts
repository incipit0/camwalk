import type { BuildingDetail } from './types'
import type {Kit} from '../kit'
import {crossWindow,plinth} from '../SenateHill'
import {bicycle} from '../furniture'

// Tree Court's Trinity Street range. The Senate House return and corner
// oriel are already surveyed separately in SenateHill.
// https://www.cai.cam.ac.uk/discover/buildings/tree-court-and-waterhouse-building
// https://www.greatercambridgeplanning.org/media/vw2pqmb1/trinity-street.pdf
const ashlar='portland:#bfa680',trim='portland:#d1baa0',pipe='metal:#363338'
const sides=[-1,1]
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
  facade(k,{w,x,z,yaw,h}){
    if(!(Math.sin(yaw)>.9&&x>27.8&&z< -186.47&&z> -249))return false
    const n=Math.max(1,Math.round(w/3.757)),pitch=w/n
    plinth(k,-w/2,w/2)
    for(const y of [4.335,8.918,13.52,14.38,h]) k.box(0,y,.096,w+.031,.144,.295,trim)
    for(let i=0;i<n;i++){
      const centre=(i+.5)*pitch-w/2
      const bay=n>1&&(i%4===1||i===n-1)&&pitch>3
      const u=centre-pitch*.5+.122
      k.cyl(u,6.67,.234,.046,.06,13.36,pipe,9)
      k.cyl(u,.392,.234,.085,.107,.921,ashlar,9)
      for(const y of [.865,1.399,4.381,8.973,13.27]){
        k.cyl(u,y,.234,.072,.077,.084,trim,8)
        for(const s of sides)k.rod(u+s*.12,y+.098,.173,u,y,.233,.022,pipe,6)
      }
      crossWindow(k,centre,1.436,3.819,Math.min(1.59,pitch*.54),.127)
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
