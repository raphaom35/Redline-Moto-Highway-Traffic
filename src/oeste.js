'use strict'
// Jardim do Oeste. Street coordinates use x east and s forward.
function oesteStreet(x,s){
 if(s>=-10||s< -1180||x< -710)return ''
 if(x<=860&&Math.abs(s+1170)<=10)return 'Via dos Galpões'
 if(Math.abs(x+700)<=10)return 'Av. do Oeste'
 if(Math.abs(x+470)<=10&&s>=-650)return 'Rua das Palmeiras'
 if(x<=0&&Math.abs(s+640)<=10)return 'Rua das Fábricas'
 return ''
}
function oesteSurface(slab){
 slab(-710.5,-689.5,-1180.5,-10.5)
 slab(-480.5,-459.5,-629.5,-10.5)
 slab(-689.5,-10.5,-650.5,-629.5)
 for(const [a,b] of [[-689.5,239.5],[260.5,839.5]])slab(a,b,-1180.5,-1159.5)
}
function oesteBuild(p,boards){
 p(0x627c57,-431,-.57,656,752,.91,1130,turfBox)
 function lane(x,z,across){
  const d=across?x:z
  const section=(c,o,h,w,l,t,lit=false)=>p(c,x+(across?0:o),h,z+(across?o:0),across?l:w,t,across?w:l,cube,0,0,0,lit)
  for(const side of [1,-1]){
   section(0xffb546,side*.16,.022,.112,8,.018)
   section(white,side*3.85,.022,.12,3.65,.018)
   section(white,side*9.8,.021,.16,8,.019)
   section(0x948f88,side*11.8,.06,2.6,8,.14)
   if(d%40===0){
    section(0x333b48,side*11.25,4,.15,.15,8)
    section(0x34495b,side*9.65,8,3.45,.2,.17)
    section(0xffedc6,side*8.25,7.9,.98,.42,.08,true)
    paulista.parkLights.push([x+(across?0:side*8.25),-z-(across?side*8.25:0),7.85])
   }
  }
 }
 for(let z=16;z<1160;z+=8)if(Math.abs(z-640)>14){
  lane(-700,z,false)
  if(z<630)lane(-470,z,false)
 }
 for(let x=-680;x<840;x+=8){
  if(x< -12&&Math.abs(x+470)>14)lane(x,640,true)
  if(Math.abs(x-250)>14)lane(x,1170,true)
 }
 for(const x of [-744,-652,-515,-426,-347,-252,-159])for(let z=50;z<1140;z+=53){
  if(Math.abs(z-640)<42||x>=-310&&z<167)continue
  if((z+x)%7===0){bankTree(p,x,-z);continue}
  const h=8+Math.abs(x*13+z*3)%(z>640?11:32)
  const shade=[0xc57755,0x375467,0xdbbb98,0x65817f][Math.abs(x+z)%4]
  p(shade,x,h/2+4,z,43,h,43,z>640?officeBox:towerBox)
  p(0x344756,x,2,z,43,4,43,officeBox)
  p(0xc4bdae,x,h+4.4,z,44,.8,44)
  if(x===-744||x===-652){
   const k=x===-744?1:-1,front=x+k*21.6
   // Loading aprons, flush expansion joints, louvers and illuminated dock headers.
   p(0x716f6b,x+k*27,.008,z,12,.022,45)
   p(0x243341,front,5.3,z,.55,.82,43)
   p(shade,front+k*.3,5.3,z,.19,.45,42)
   for(let j=-2;j<=2;j++){
    const zz=z+8.5*j
    p(0x313943,front,2.4,zz,.32,4.8,7.6)
    p(0x687783,front+k*.2,2.18,zz,.19,4.06,6.9)
    for(let v=1;v<6;v++)p(0x3e4d56,front+k*.32,v*.7,zz,.1,.055,6.88)
    p(0x30343a,front+k*1.7,4.68,zz,3.5,.17,7.9)
    p(0xffdd9a,front+k*2.8,4.53,zz,.34,.08,3.55,cube,0,0,0,true)
    for(const side of [-1,1]){
     p(0xf7ac31,front+k, .65,zz+side*3.3,.24,1.3,.24)
     p(0x212227,front+k, .85,zz+side*3.3,.25,.28,.25)
    }
   }
   for(let j=-3;j<=3;j++)p(0xb3aca2,front,h*.5+4,z+j*6.8,.34,h,.33)
   for(const offset of [-13,13]){
    p(0x4b555e,x+offset,h+5,z,9,1.6,7)
    for(let j=-2;j<=2;j++)p(0x202930,x+offset+1.5*j,h+5,z-3.58,.65,1.2,.23)
   }
  }
  if(z>640){
   for(let i=-1;i<=1;i++){
    p(0x272f38,x+11*i,2.3,z+21.55,8.5,4.6,.21)
    for(let k=1;k<7;k++)p(0x667987,x+11*i,.66*k,z+21.68,8.3,.06,.09)
   }
   p(0xff9834,x,5,z+21.7,42,.42,.34)
  }
 }
 for(const k of [-1,1]){
  const x=-700+k*15
  p(0x202e37,x,5,660,1.5,10,1)
  p(0x12bc9c,x,6,659.42,1.55,6,.16,cube,0,0,0,true)
  p(0xffbe65,x,9.9,660,1.8,.34,1.4,cube,0,0,0,true)
  paulista.parkLights.push([x,-660,9.85])
  for(let t=0;t<4;t++)bankTree(p,-700+k*17,-(690+53*t))
 }
 p(0x162532,-700,9,660,31,2.7,.82)
 boards.push(['JARDIM DO OESTE','COLETA • REDLINE',-700,659.47,Math.PI,9])
 for(const [x,z,title] of [[-700,310,'JARDIM DO OESTE'],[-700,1000,'VIA DOS GALPÕES'],[-470,511,'VILA AURORA →']]){
  for(const k of [-1,1])p(0x34414a,x+10.75*k,3.6,z,.19,7.2,.19)
  p(0x34414a,x,7.1,z,21.7,.22,.22)
  boards.push([title,'DISTRITO OESTE',x-5,z,Math.PI,6.25])
 }
}
// Rounded corners with continuous tangent. Each offset lane has its own path length.
function freightLoop(points){
 const legs=[]
 let length=0
 for(let i=0;i<points.length;i++){
  const [x,s]=points[i],[a,b]=points[(i+1)%points.length],[c,d]=points[(i+2)%points.length]
  const u=Math.sign(a-x),v=Math.sign(b-s),r=a===-8.5&&b===-8.5?4.5:8
  const turn=v*Math.sign(c-a)-u*Math.sign(d-b)
  const straight=Math.abs(a-x)+Math.abs(b-s)-2*r
  legs.push({x:x+u*r,s:s+v*r,u,v,r,turn,straight,start:length})
  length+=straight+Math.PI*r/2
 }
 return {legs,length}
}
const freightRoutes=[
 freightLoop([[-695,-8.5],[-8.5,-8.5],[-8.5,-965],[845,-965],[845,-1165],[-695,-1165]]),
 freightLoop([[-705,-1175],[855,-1175],[855,-955],[5,-955],[5,-635],[-465,-635],[-465,5],[-705,5]])
]
function freightPose(c){
 const f=c.freight
 let i=f.path.legs.length-1
 while(f.path.legs[i].start>f.d)i--
 const {u,v,r,turn,x,s,start,straight}=f.path.legs[i]
 const t=f.d-start,a=Math.max(0,t-straight)/r
 const ahead=Math.min(t,straight)+r*Math.sin(a),side=turn*r*(1-Math.cos(a))
 const X=x+u*ahead+v*side,S=s+v*ahead-u*side
 c.across=!!u;c.at=u?X:S;c.track=u?S:X;c.dir=u||v
 c.heading=Math.atan2(u,v)+a*turn;c.level=0
 f.radius=r;f.remaining=Math.max(0,straight-t);f.leg=i
 c.signal.position.x=.83*turn
 c.signal.visible=f.remaining<Math.max(20,c.speed*2.4)&&b.t%.64<.32
}
function freightInit(){
 const available=cars.filter((c,i)=>[8,10,14,16,22,25,28,31].includes(i)&&!c.city&&!c.park&&!c.river&&!c.loop)
 for(const [i,c] of available.entries()){
  const path=freightRoutes[i%2]
  const count=Math.ceil((available.length-i%2)/2)
  c.freight={path,d:(120+(i%2)*240+Math.floor(i/2)*path.length/count)%path.length,laps:0}
  c.speed=9;c.goal=14+i%4
  for(let j=0;j<12;j++){
   freightPose(c);spRelative(c)
   if(Math.hypot(c.x,c.z)>38&&!cars.some(o=>o!==c&&Math.hypot(o.x-c.x,o.z-c.z)<14))break
   c.freight.d=(c.freight.d+43)%path.length
  }
 }
}
function freightStep(c,dt){
 const f=c.freight
 let gap=c.city?.stop??Infinity,lead=0
 for(const o of cars)if(o!==c&&o.freight?.path===f.path){
  const d=(o.freight.d-f.d+f.path.length)%f.path.length-(o.l+c.l)*.5
  if(d<gap){gap=d;lead=o.speed}
 }
 if(f.path===freightRoutes[0]&&f.leg===0&&spPhase(true)!==2){
  for(const at of [-180,0]){
   const d=at-c.at-16-c.l/2
   if(d>=0&&d<gap&&(spPhase(true)===0||d>c.speed*c.speed/14)){gap=d;lead=0}
  }
 }
 const dx=b.sp.x-(c.across?c.at:c.track),ds=b.sp.s-(c.across?c.track:c.at)
 const u=Math.sin(c.heading),v=Math.cos(c.heading),ahead=dx*u+ds*v
 if(ahead>0&&Math.abs(dx*v-ds*u)<c.halfWidth+.85&&ahead-1-c.l/2<gap){
  gap=ahead-1-c.l/2;lead=Math.max(0,b.v*Math.cos(b.sp.yaw-c.heading))
 }
 if(c.city){
  // Shared pavement on the alternate path and priority for vehicles leaving the junction.
  for(const o of cars){
   if(o===c||!o.city)continue
   const rx=(o.across?o.at:o.track)-(c.across?c.at:c.track),rs=(o.across?o.track:o.at)-(c.across?c.track:c.at)
   if(Math.abs(rx)>36||Math.abs(rs)>36)continue
   const along=rx*u+rs*v,side=rx*v-rs*u,angle=o.heading-c.heading
   if(along<=0)continue
   const parallel=Math.cos(angle)
   if(parallel>.7&&Math.abs(side)<c.halfWidth+o.halfWidth+.45){
    const free=along-(c.l+o.l)/2
    if(free<gap){gap=free;lead=o.speed*parallel}
   }else if(Math.abs(parallel)<.55&&c.across&&Math.abs(c.at-850)>12&&Math.abs(c.at-1220)>12){
    const eta=-side/(o.speed*Math.sin(angle))
    if(eta>0&&Math.abs(eta-along/Math.max(c.speed,3))<1.9&&along-7<gap){gap=along-7;lead=0}
   }
  }
 }
 const target=Math.min(c.goal,Math.sqrt((4.8-1.65*wet)*f.radius+6*f.remaining),Math.sqrt(lead*lead+7*Math.max(0,gap-1.6)))
 c.brake.visible=c.speed>target+.15||target<.4
 c.speed=clamp(c.speed+clamp(target-c.speed,-7*dt,2*dt),0,Math.max(0,lead+(gap-.8)/dt))
 c.rotation+=c.speed*dt/.32
 f.d+=c.speed*dt
 if(f.d>=f.path.length){f.d-=f.path.length;f.laps++}
 freightPose(c)
}
