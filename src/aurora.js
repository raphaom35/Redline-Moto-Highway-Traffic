'use strict'
// Vila Aurora is an original district. Geometry, map and drive limits share axes.
const aurora={x:[0,250,540,850],s:[-240,-640,-960],
 streets:['Av. União','Rua da Estação','Alameda das Artes','Av. Horizonte','Rua do Mercado','Av. das Oficinas','Via Norte','Praça Aurora']}
function inSquare(x,s){return x>=250&&x<=540&&s>=-640&&s<=-240}
function auroraRoad(x,s,margin=10){
 if(marketStreet(x,s))return true
 if(s>=-10||s<=-1190)return false
 if(inSquare(x,s))return true
 if(x>=-margin&&x<=850+margin&&aurora.s.some(a=>Math.abs(a-s)<=margin))return true
 return aurora.x.some((a,i)=>Math.abs(a-x)<=margin&&s>=([0,2].includes(i)?-960-margin:-1200)&&s<=([1,2].includes(i)?-240+margin:0))
}
function auroraName(q){
 if(marketStreet(q.x,q.s))return marketStreet(q.x,q.s)
 const {x,s}=q,i=nearestSP(aurora.x,x),j=nearestSP(aurora.s,s)
 const dx=Math.abs(x-aurora.x[i]),ds=Math.abs(s-aurora.s[j])
 return aurora.streets[inSquare(x,s)&&Math.min(dx,ds)>11?7:dx<=ds?i:4+j]
}
function auroraSurface(slab){
 marketPaving(slab)
 slab(-10.5,10.5,-229.5,-130)
 slab(839.5,860.5,-229.5,-10.5)
 for(const s of aurora.s)slab(-10.5,860.5,s-10.5,s+10.5)
 for(const x of aurora.x){
  slab(x-10.5,x+10.5,-629.5,-250.5)
  slab(x-10.5,x+10.5,-949.5,-650.5)
 }
 for(const x of [250,850])slab(x-10.5,x+10.5,-1189.5,-970.5)
 slab(260.5,529.5,-629.5,-250.5)
}
const squareRings=[52,54,93].map(r=>new T.RingGeometry(r,r+(r===54?1.1:.32),112))
const auroraSign=new T.PlaneGeometry()
const plazaArt=new T.MeshStandardMaterial({map:raceMap(1024,256,(g,w,h)=>{
 g.fillStyle='#123642';g.fillRect(0,0,w,h)
 for(let i=0;i<7;i++){
  g.fillStyle=['#ff754e','#feb648','#77edd8'][i%3]
  g.fillRect(54+i*132,214,120,9)
 }
 g.fillStyle='white';g.textAlign='center';g.font='italic 900 146px Arial';g.fillText('AURORA',512,179)
}),roughness:.59})
plazaArt.emissiveMap=plazaArt.map;plazaArt.emissive.setScalar(.42)
function auroraBuild(p,boards){
 marketBuild(p,boards)
 let seed=521
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 p(0x6f8c57,196,-.62,635,662,.98,1010,turfBox)
 const facades=[0xb77859,0x649291,0x405472,0xb8a686,0xd9ceba]
 // Keep the plaza completely traversable. Its markings are flush with the road.
 for(const [i,ring] of squareRings.entries())p(i===1?0xef7041:white,395,.025,440,1,1,1,ring,-Math.PI/2)
 for(let i=0;i<48;i++){
  const a=i*Math.PI/24
  p(0xf6ca70,395+74*Math.sin(a),.019,440+74*Math.cos(a),.3,.018,i%3?3:7,cube,0,a)
 }
 for(const [i,x] of aurora.x.entries()){
  const start=i===1||i===2?240:12,end=i===0||i===2?960:1190
  for(let z=start;z<end;z+=4){
   if(aurora.s.some(v=>Math.abs(z+v)<13))continue
   markings(x,z,false,z)
  }
 }
 for(const s of aurora.s)for(let x=12;x<841;x+=4){
  if(aurora.x.some(v=>Math.abs(x-v)<13))continue
  markings(x,-s,true,x)
 }
 function markings(x,z,across,i){
  const post=i%40===20
  for(const side of [-1,1]){
   const place=(c,off,y,w,h,l,glow=false)=>p(c,x+(across?0:off),y,z+(across?off:0),across?l:w,h,across?w:l,cube,0,0,0,glow)
   place(0xf6b843,side*.18,.015,.105,.019,4.01)
   if(i%8===4)place(white,side*3.83,.013,.11,.02,3.1)
   const X=x+(across?0:side*12),Z=z+(across?side*12:0)
   if(Math.abs(z-1170)<15||x===0&&Math.abs(z-640)<14||inSquare(X,-Z)||!across&&(Math.abs(z-440)<10&&X>=540&&X<=850||Math.abs(z-800)<9&&X>=0&&X<=250))continue
   place(0xb1aca8,side*11.9,.063,2.9,.14,4.05)
   if(post){
    place(0x39434c,side*11.6,4,.18,8,.18)
    place(0x484e56,side*9.45,8,4.5,.14,.18)
    place(0xffe5aa,side*7.55,7.91,1.04,.11,.58,true)
    paulista.parkLights.push([x+(across?0:side*7.55),-z-(across?side*7.55:0),7.75])
   }
  }
 }
 const edges=[-120,...aurora.x,1000],rows=[150,240,640,960,1095]
 for(let i=0;i<edges.length-1;i++)for(let j=0;j<rows.length-1;j++){
  if(i===2&&j===1)continue
  const x0=edges[i]+19,x1=edges[i+1]-19,z0=rows[j]+19,z1=rows[j+1]-19
  const nx=Math.floor((x1-x0)/32),nz=Math.floor((z1-z0)/29)
  for(let u=0;u<nx;u++)for(let v=0;v<nz;v++){
   if(u&&v&&u<nx-1&&v<nz-1)continue
   const x=x0+(u+.5)*(x1-x0)/nx,z=z0+(v+.5)*(z1-z0)/nz
   if(i===3&&j===1&&Math.abs(z-440)<60||i===1&&j===2&&Math.abs(z-800)<23)continue
   if(r()<.21){bankTree(p,x,z*-1);continue}
   const color=facades[Math.floor(r()*5)],h=7+Math.floor(r()**2*14)*3.2
   p(color,x,4+h/2,z,28,h,25,towerBox)
   p(0x496078,x,2,z,28,4,25,officeBox)
   p(0x8b8982,x,h+4.3,z,29,.58,26)
   p(color,x,3.83,z,30,.58,27)
   if(v===0||v===nz-1){
    const side=v===0?-1:1
    for(let k=-2;k<=2;k++)p(0xc8c6af,x+k*6.55,2,z+side*12.6,.4,4,.4)
   }
  }
 }
 for(const side of [-1,1]){
  const z=440+side*217
  p(0x122833,395,10,z,54,15,3)
  p(white,395,10,z-side*1.6,48,12,1,auroraSign,0,side===1?Math.PI:0)
  for(const dx of [-27,27])p(0xfa6334,395+dx,9,z,1.2,18,4)
 }
 for(const [x,z,angle,name] of [[0,158,Math.PI,'PRAÇA AURORA →'],[850,130,Math.PI,'← PRAÇA AURORA'],[250,1035,Math.PI,'MARGINAL TIETÊ'],[850,1035,Math.PI,'PONTE DOS REMÉDIOS'],[0,72,0,'PAULISTA'],[850,180,0,'REBOUÇAS']]){
  p(0x415565,x,7.22,z,22,.25,.27)
  for(const dx of [-10.8,10.8])p(0x415565,x+dx,3.6,z,.22,7.2,.22)
  boards.push([name,'VILA AURORA',x+Math.cos(angle)*5,z,angle,6.25])
 }
}
// Reuse the expressway fleet only across the empty band between the two circuits.
// The closest visible road is more than 500 m away at either transition.
const plazaLegs=[[266,-624,0,1,368],[266,-256,1,0,258],[524,-256,0,-1,368],[524,-624,-1,0,258]]
function districtFleet(initial){
 const q=b.sp
 const active=q.s<270||(!initial&&q.plazaFleet&&q.s<425)
 if(!initial&&active===q.plazaFleet)return
 q.plazaFleet=active
 const pool=cars.filter(c=>c.park||c.aurora)
 for(const [i,c] of pool.entries()){
  if(active){
   const sign=i%2?-1:1,radius=16-sign*5.6,arc=radius*Math.PI/2,length=1252+4*arc
   c.aurora={legs:plazaLegs,sign,radius,arc,length,d:(90+Math.floor(i/2)*length/Math.ceil((pool.length-i%2)/2))%length}
   c.park=null;c.speed=9;c.goal=11+i%4
   riverPose(c,c.aurora)
  }else if(c.aurora){
   c.aurora=null;parkSpawn(c,cars.indexOf(c))
  }
  spRelative(c)
 }
 if(!initial)return
 // Choose phase once before the first frame. Keep lane order and spacing.
 const lanes=new Map()
 for(const c of cars){
  const r=c.aurora||c.river||c.park
  if(!r)continue
  const key=c.park?'park'+r.r:(r.legs?'plaza':r.north?'north':'west')+r.sign
  if(!lanes.has(key))lanes.set(key,[])
  lanes.get(key).push({c,r,d:r.d})
 }
 for(const lane of lanes.values()){
  let best=0,score=-Infinity
  function place(offset){
   let value=0
   for(const {c,r,d} of lane){
    r.d=(d+offset)%(r.length||2*r.half)
    if(c.park)parkPose(c);else riverPose(c,r)
    spRelative(c)
    const distance=Math.hypot(c.x,c.z)
    if(distance<42)value-=100
    else if(distance<260)value+=1+(260-distance)/320+(c.z>0?.2:0)
   }
   return value
  }
  for(let i=0;i<32;i++){
   const value=place(i*23)
   if(value>score){score=value;best=i*23}
  }
  place(best)
 }
}
