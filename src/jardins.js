'use strict'
// Stylised arterial grid. Axes in metres are shared by paving, navigation and traffic.
const jardins={
 x:[850,1220],s:[110,280,500],names:['Av. Santo Amaro','Av. Brig. Faria Lima','Av. Brasil','Av. Pres. Juscelino Kubitschek','Av. Cidade Jardim']
}
function inJardins(x,s){
 if(s<=10||s>=698||x<840||x>=1440)return false
 if(jardins.x.some(v=>Math.abs(x-v)<=10))return true
 return jardins.s.some(v=>Math.abs(s-v)<=10&&(v!==110||x<=1230))
}
function jardimMedian(x,s){
 return Math.abs(x-1220)<2.1&&s>17&&s<691&&jardins.s.every(v=>Math.abs(s-v)>17)
}
function jardimName(x,s){
 const i=nearestSP(jardins.x,x),j=nearestSP(jardins.s,s)
 return jardins.names[Math.abs(x-jardins.x[i])<=Math.abs(s-jardins.s[j])?i:2+j]
}
function jardimSurface(slab){
 for(const x of jardins.x)slab(x-10.5,x+10.5,10.5,697.5)
 for(const s of jardins.s){
  slab(860.5,1209.5,s-10.5,s+10.5)
  if(s!==110)slab(1230.5,1439.5,s-10.5,s+10.5)
 }
}
function jardimBuild(p,boards){
 p(0x84906a,1100,-.42,-510,674,.7,360,turfBox)
 avenueFurniture(p)
 const lit=(c,x,y,s,w,h,l)=>p(c,x,y,-s,w,h,l,cube,0,0,0,true)
 function segment(x,s,across,n,median=false){
  const strip=(color,off,y,w,h,l=n)=>p(color,x+(across?0:off),y,-s+(across?off:0),across?l:w,h,across?w:l)
  if(median){
   strip(0xbdb7b0,0,.06,4,.14)
   strip(0xac4538,0,.14,2.32,.03)
   strip(0xffbd53,0,.16,.06,.014,2.4)
   for(const k of [-1,1]){
    strip(0x50773c,k*1.53,.18,.66,.14)
    strip(white,k*1.13,.165,.083,.015)
   }
  }else strip(0xf5b236,0,.025,.21,.015)
  for(const side of [-1,1]){
   strip(white,side*(median?6.1:4.4),.016,.125,.018,3.12)
   strip(white,side*9.85,.016,.11,.016)
   strip(0xc3bbb0,side*12.5,.055,4.22,.18)
   strip(0x938f85,side*10.47,.085,.18,.18)
  }
 }
 function axis(fixed,points,across){
  for(let i=1;i<points.length;i++){
   const start=points[i-1]+15,end=points[i]-15,N=Math.ceil((end-start)/6),size=(end-start)/N
   for(let j=0;j<N;j++){
    const d=start+size*(j+.5),x=across?d:fixed,s=across?fixed:d
    segment(x,s,across,size+.01,!across&&fixed===1220)
    if(j%5===2)for(const side of [-1,1]){
     const X=x+(across?0:side*11.6),S=s+(across?side*11.6:0)
     p(0x394048,X,4.8,-S,.18,9.6,.18)
     p(0x646d75,(X+x)/2+side*(across?0:3.8),9.5,-(S+s)/2-side*(across?3.8:0),across?.17:4.2,.15,across?4.2:.17)
     const lx=x+(across?0:side*7.9),ls=s+(across?side*7.9:0)
     lit(0xffedc5,lx,9.37,ls,across?.48:1.25,.14,across?1.25:.48)
     paulista.parkLights.push([lx,ls,9.3])
     bankTree(p,x+(across?8:side*14.8),s+(across?side*14.8:8))
    }
   }
   if(fixed===1220&&!across)for(const side of [-1,1]){
    const near=side>0?end-15:start+15
    for(const lane of [4.1,8]){
     const X=fixed+lane*side
     p(white,X,.027,-near,.21,.016,3.6)
     for(const k of [-1,1])p(white,X+k*.32,.028,-near-side*1.25,.18,.017,1.45,cube,0,k*side*.49)
    }
   }
   for(const d of [start-2,end+2])for(let k=-9;k<=9;k++)
    p(white,across?d:fixed+k,.024,across?-fixed+k:-d,across?3.2:.54,.02,across?.54:3.2)
  }
 }
 for(const x of jardins.x)axis(x,[0,...jardins.s,708],false)
 for(const s of jardins.s)axis(s,s===110?jardins.x:[850,1220,1450],true)
 // Staggered glass towers, shop podiums, external fins, illuminated entrances.
 let seed=291
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(const x of [805,898,966,1040,1110,1174,1266,1330])for(let s=66;s<606;s+=48){
  if(jardins.s.some(d=>Math.abs(d-s)<37))continue
  const h=Math.max((x===1266&&s===210||x===1174&&s===354)?36:0,16+Math.floor(rnd()**1.5*26)*3.2)
  const tint=[0x597984,0x938779,0x466576,0x8b9698,0xb3a997][Math.floor(rnd()*5)]
  const side=x<850||x>1020&&x<1220?1:-1
  p(0x968e87,x,.06,-s,54,.17,43)
  p(0x273540,x,3.4,-s,42,6.8,39,officeBox)
  p(tint,x,6.8+h/2,-s,37,h,34,rnd()>.42?officeBox:towerBox)
  p(0x384755,x,7+h,-s,38,.8,35)
  p(0x626b6c,x,8.5+h,-s,19,3,19)
  for(let y=7;y<h+6;y+=6.4)p(0xb5b6ad,x,y,-s,38,.24,35)
  for(const k of [-1,1]){
   for(let j=-3;j<=3;j++)p(0xb0b6b9,x+k*18.7,h/2+7,-s+j*5.4,.41,h,.28)
   p(0x273238,x+k*21,4.8,-s,6,.42,34)
   lit(0xffcf88,x+k*23,4.53,s,.21,.12,28)
  }
  if(x===1174||x===1266||x===805||x===898){
   const accent=[0xb85436,0x256861,0xc59a50,0x385478][(s/48|0)%4]
   for(const k of [-1,1]){
    const S=s+k*10
    p(accent,x+side*22,3.5,-S,3,.42,11)
    for(const j of [-1,1]){
     p(0x543729,x+side*24,.48,-S+j*3,1.2,.91,3.8)
     p(0x416234,x+side*24,1.15,-S+j*3,1.09,.66,3.62)
    }
   }
   p(0x889697,x+side*22,.13,-s,5,.25,6)
   for(const k of [-1,1])lit(0xffe7c0,x+side*21.35,2.2,s+k*2,.14,4,.14)
  }
  for(let j=-3;j<=3;j++)p(0xb1a899,x+side*21,2.55,-s+j*5.5,.59,5.1,.6)
 }
 for(const x of jardins.x)for(let j=0;j<3;j++){
  const s=jardins.s[j]
  for(const side of [-1,1]){
   p(0x36434b,x+side*10.8,3.9,-s+side*19,.24,7.8,.24)
   p(0x36434b,x+side*7.1,7.65,-s+side*19,7.6,.22,.24)
   boards.push([jardins.names[j+2].toUpperCase(),x===1220?'FARIA LIMA':'SANTO AMARO',x+side*6.3,-s+side*19,side===1?0:Math.PI,6.78])
  }
 }
}
// Keep the same approach and initial distance on both paths so branching is continuous.
const cityPaths=[0,1].map(k=>[500,280].map(end=>freightLoop(k?
 [[1214,116],[856,116],[856,end-6],[1214,end-6]]:
 [[844,104],[1226,104],[1226,end+6],[844,end+6]])))
function jardimSpawn(c,i,n){
 const pair=cityPaths[i%2],count=Math.ceil((n-i%2)/2)
 c.city={pair,sport:c.l<=4.6&&(i<2||i%5===0),choice:false,bypasses:0,short:i%4<2}
 c.freight={path:pair[0],d:(Math.floor(i/2)+.24)*pair[0].length/count,laps:0}
 // Seed a few cars in sight of the start while retaining a clear approach.
 const rank=Math.floor(i/2),near=Math.min(3,Math.ceil(count*.42))
 if(rank===count-1&&count>=4){
  // Seed both directions on JK, including light traffic without a blockage.
  c.freight.path=pair[1]
  const leg=pair[1].legs[2]
  c.freight.d=leg.start+(1050-leg.x)*leg.u
 }else if(rank<near){
  const leg=pair[0].legs[i%2?3:1],station=(i%2?185:201)+rank*48
  c.freight.d=leg.start+(station-leg.s)*leg.v
 }else{
  const other=(rank-near+.36)/(count-near)
  c.freight.d=i%2?other*pair[0].legs[3].start:pair[0].legs[2].start+other*(pair[0].length-pair[0].legs[2].start)
 }
 c.speed=10;c.goal=12+i%4
 for(let j=0;j<8;j++){
  freightPose(c);spRelative(c)
  if(Math.hypot(c.x,c.z)>24)break
  c.freight.d=(c.freight.d+29)%pair[0].length
 }
}
function jardimTraffic(c,dt){
 const r=c.freight,city=c.city,main=city.pair[0],bypass=city.pair[1]
 if(r.leg===0)city.choice=false
 if(r.leg===1&&!city.choice&&c.at>188&&c.at<225){
  const obstructed=Math.abs(b.sp.x-c.track)<2.7&&b.sp.s>296&&b.sp.s<500&&b.v<3||
   cars.some(o=>o!==c&&o.city?.pair===city.pair&&o.freight.leg===1&&o.at>296&&o.at<440&&o.speed<3)
  city.choice=true
  if(obstructed||city.short){r.path=bypass;if(obstructed)city.bypasses++}
  else r.path=main
  city.short=!city.short
 }
 // Before a left turn, wait outside the arc for a clear crossing window.
 city.stop=jkStop(c)
 const outer=city.pair===cityPaths[0]
 if(outer&&r.path===bypass){
  const approach=r.leg===1&&r.remaining>1
  const exit=r.leg===2&&r.remaining>10
  if(approach||exit){
   const distance=r.remaining-(approach?1:10)
   if(distance<48&&cars.some(o=>{
    if(!o.city||o.city.pair===city.pair||o.freight.leg!==(approach?3:1))return false
    const d=(286-o.at)*o.dir
    if(d>10&&jkStop(o)<Infinity)return false
    return d> -10&&d<Math.max(35,5.6*o.speed)
   }))city.stop=Math.min(city.stop,distance)
  }
 }
 freightStep(c,dt)
 // Vehicles already past the diversion use the empty adjacent lane.
 const q=b.sp,leg=r.path.legs[r.leg]
 const sideRoom=!c.across&&r.remaining>18&&r.d-leg.start>14&&b.v<1&&Math.abs(c.track-q.x)<2.5
 const delta=(q.s-c.at)*c.dir
 const offset=sideRoom&&delta<48&&delta> -18?(q.x>=c.track?-2.95:2.95):0
 city.offset=(city.offset||0)+clamp(offset-(city.offset||0),-dt*2.35,dt*2.35)
 if(!c.across){
  c.track+=city.offset
  if(Math.abs(city.offset)>.05){c.signal.visible=b.t%.64<.32;c.signal.position.x=.83*Math.sign(city.offset)*c.dir}
 }
}
