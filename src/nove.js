'use strict'
// Original scale model. The roadway under the ridge and the surface have
// different connectivity even when they share the same horizontal coordinates.
const nove={s:314,left:-169,right:359,west:-40,east:144,depth:7.6,name:'Av. Nove de Julho'}
function noveHeight(x){
 const u=clamp(Math.min((x+166)/126,(356-x)/212))
 return -nove.depth*u*u*(3-2*u)
}
function noveGrade(x){return (noveHeight(x+.73)-noveHeight(x-.73))/1.46}
// Pair of clockwise local routes, related by a half turn about (95,314).
// The round corners join straights tangentially. Distances are measured in metres.
const localRadius=8,localArc=localRadius*Math.PI/2
const localLegs=[
 [-164,306,1,0,518],[362,298,0,-1,94],
 [354,196,-1,0,518],[-172,204,0,1,94]
]
function localPose(c){
 const r=c.loop,[x,s,u,v,length]=localLegs[r.leg]
 const theta=Math.max(0,r.distance-length)/localRadius
 const forward=Math.min(r.distance,length)+localRadius*Math.sin(theta)
 const right=localRadius*(1-Math.cos(theta))
 const px=95+r.sign*(x-95+u*forward+v*right)
 const ps=314+r.sign*(s-314+v*forward-u*right)
 c.across=r.leg%2===0
 c.dir=(u||v)*r.sign
 c.track=c.across?ps:px;c.at=c.across?px:ps
 c.heading=Math.atan2(u*r.sign,v*r.sign)+theta
 c.level=r.leg===0?noveHeight(px):0
 c.obj.rotation.x=r.leg===0?Math.atan(noveGrade(px)*r.sign):0
 c.signal.position.x=.83
 c.signal.visible=length-r.distance<23&&b.t%.65<.33
}
function localStep(c,dt){
 const r=c.loop,length=localLegs[r.leg][4],remain=length-r.distance
 // The lane centre is 8 m inside the intersection. Tangency is 16 m before it.
 let gap=Infinity
 if(spPhase(c.across)!==2){
  gap=remain-c.l/2
  if(r.leg===2)for(const cross of [0,96]){
   const d=(cross-c.at)*c.dir-16-c.l/2
   if(d>=0)gap=Math.min(gap,d)
  }
  if(gap<0||spPhase(c.across)===1&&gap<c.speed*c.speed/12)gap=Infinity
 }
 // Yield on approach and within a turn, including an oblique motorcycle.
 const x=(c.across?c.at:c.track),s=(c.across?c.track:c.at)
 const f=Math.sin(c.heading),a=Math.cos(c.heading)
 const along=(b.sp.x-x)*f+(b.sp.s-s)*a
 const across=(b.sp.x-x)*a-(b.sp.s-s)*f
 if(Math.abs(c.elevation)<2&&along>0&&Math.abs(across)<c.halfWidth+.92)
  gap=Math.min(gap,along-c.l*.5-1)
 const goal=Math.min(13,Math.sqrt(20+6*Math.max(0,remain)),Math.sqrt(6*Math.max(0,gap-1.15)))
 c.brake.visible=goal<.25||goal<c.speed-.1
 c.speed+=clamp(goal-c.speed,-6*dt,1.85*dt)
 if(gap<=1.15)c.speed=0
 c.rotation+=c.speed*dt/.32;r.distance+=c.speed*dt
 if(r.distance>=length+localArc){
  r.distance-=length+localArc;r.leg=(r.leg+1)%4;r.turns++
 }
 localPose(c)
}
function noveCover(q){
 return q?.lower?clamp(Math.min(q.x+40,144-q.x)/10):0
}
function noveAccess(x,s){return x>=-190&&x<=380&&Math.abs(s-nove.s)<=9.65}
function noveNext(q,x,s){
 if(q.lower&&x<nove.left-21)return -1
 if(inJardins(x,s))return jardimMedian(x,s)?-1:6
 if(auroraRoad(x,s))return 5
 if(s< -510)return northAllowed(x,s)?4:-1
 if(inPin(x,s))return pinAllowed(x,s)?3:-1
 if(q.express||s>718||x>380)return parkLayer(q,x,s)
 if(q.lower)return noveAccess(x,s)?(x>nove.left&&x<nove.right?1:0):-1
 if(noveAccess(x,s)){
  if(q.x<=nove.left||q.x>=nove.right)return x>nove.left&&x<nove.right?1:0
 }
 return spAllowed(x,s)?0:-1
}
function noveSurface(){
 // The shared pavement material sees a cutout, two bridges and the graded insert.
 const xyz=[],uv=[],idx=[]
 function slab(x1,x2,s1,s2,h1=0,h2=0){
  const n=xyz.length/3
  for(const [x,s,h] of [[x1,s1,h1],[x2,s1,h2],[x2,s2,h2],[x1,s2,h1]]){
   xyz.push(x-95,s-354,h)
   uv.push((x-95)/16+.5,(s-354)/440+1.1)
  }
  idx.push(n,n+1,n+2,n,n+2,n+3)
 }
 slab(-337,527,-130,303.5);slab(-337,527,324.5,838)
 slab(-337,-169,303.5,324.5);slab(359,527,303.5,324.5)
 slab(-40,144,303.5,324.5)
 for(let x=-169;x<359;x+=2)slab(x,x+2,303.5,324.5,noveHeight(x),noveHeight(x+2))
 parkSurface(slab,xyz,uv,idx)
 pinSurface(slab)
 jardimSurface(slab)
 auroraSurface(slab)
 northSurface(slab,xyz,uv,idx)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
function noveBuild(draw,boards){
 const s=nove.s
 function strip(x,y,z,w,h,l,color,bright=false,angle=0){
  draw(color,x,y,z,w,h,l,cube,0,0,angle,bright)
 }
 for(let x=-168;x<359;x+=2){
  const h=noveHeight(x),angle=Math.atan(noveGrade(x))
  for(const side of [-1,1]){
   strip(x,h+.015,-s+side*.18,2.03,.018,.115,0xffb530,false,angle)
   strip(x,h+.015,-s+side*9.45,2.03,.018,.14,white,false,angle)
   if(x%8===0)strip(x,h+.015,-s+side*4.55,2.03,.018,.125,white,false,angle)
   if(x<=-40||x>=144)strip(x,h*.5+.38,-s+side*10.34,2.05,1.02-h,.43,0x868985)
   strip(x,h+.38,-s+side*10,2.03,.72,.39,0xd2c9b9,false,angle)
   strip(x,h+.61,-s+side*9.79,2.03,.13,.029,0xffa637,false,angle)
   if(x%8===0)strip(x,h+.42,-s+side*9.775,.22,.12,.04,0xffe19b,true)
   if(x< -40||x>144){
    strip(x,.87,-s+side*10.29,2.03,.22,.66,0x525657)
    strip(x,h+1.24,-s+side*10.07,2.04,.15,.08,0x475959,false,angle)
    if(x%4===0&&h<-.32){
     strip(x,h*.5+.29,-s+side*10.064,.054,.81-h,.12,0x626769)
     strip(x,h*.5+.29,-s+side*9.992,.018,.81-h,.034,0xabada8)
    }
    if(x%16===0&&h< -1.5){
     strip(x,h+2.73,-s+side*9.98,1.48,.36,.24,0x424847)
     strip(x,h+2.66,-s+side*9.835,1.27,.17,.06,0xffe5af,true)
    }
   }
  }
 }
 strip(52,-.64,-s,184,1.22,21,0x353d44)
 for(const side of [-1,1]){
  strip(52,-4.16,-s+side*10.03,184,5.99,.28,0xadb4b6)
  strip(52,-5.69,-s+side*9.862,184,.39,.055,0x17766c)
  strip(52,-5.4,-s+side*9.862,184,.066,.055,0xe1c683)
  for(let x=-38;x<144;x+=4){
   strip(x,-4.1,-s+side*9.846,.064,5.72,.069,0x626566)
   strip(x,-1.49,-s+side*5.8,3.4,.14,.4,0xffefd2,true)
   if((x+160)%16===10){
    strip(x,-4.37,-s+side*9.82,1.34,.52,.086,0x26a478,true)
    strip(x,-4.37,-s+side*9.756,.85,.082,.052,white,true)
   }
  }
 }
 for(let x=-39;x<144;x+=8)strip(x,-1.37,-s,.31,.32,20,0x59626a)
 for(const side of [-1,1]){
  const x=side>0?-40:144
  strip(x,-.1,-s,1.26,2.9,23,0x9b998e)
  strip(x,-1.54,-s,1.39,.17,20.1,0xffb02d)
  for(const lane of [2.8,7.1]){
   strip(x-side*.79,-1.14,-s+lane*side,.18,.65,1.22,0x112721)
   for(const k of [-1,1])
    draw(0x64ff97,x-side*.91,-1.16,-s+lane*side+k*.16,.056,.085,.43,cube,k*.68,0,0,true)
  }
  for(const edge of [-1,1]){
   strip(x,-.13,-s+edge*11.17,2.16,3.05,.68,0x757974)
   strip(x,1.35,-s+edge*5.8,1.87,.26,11.64,0xb5b3a9)
  }
  boards.push(['NOVE DE JULHO',side>0?'↑  JARDINS':'↑  CENTRO',x-.7*side,-s+4.8*side,-side*Math.PI/2,-.12])
  for(const z of [-10,10])strip(x,-4.25,-s+z,1.27,6.86,.78,0x94928c)
 }
 for(const x of [-180,370]){
  for(const side of [-1,1]){
   for(let k=-8;k<=8;k++)strip(x+k,.022,-s+side*12.38,.53,.022,2.67,white)
   strip(x+side*4.85,.024,-s+side*15.06,9.45,.023,.31,white)
   strip(x+side*10.9,3.68,-s+side*11,.17,7.36,.17,0x3b4347)
   strip(x+side*6,7.34,-s+side*11,10,.16,.16,0x3b4347)
   strip(x+side*2,6.48,-s+side*11,.67,1.71,.36,0x101920)
   draw(white,x+side*2,6.48,-s+side*11.25,.43,.44,.08,paulista.signals[0])
   boards.push([(x<0)===(side>0)?'Nove de Julho →':'← Nove de Julho',x<0?'JARDINS':'CENTRO',x+side*6.6,-s+side*11.1,side===1?0:Math.PI])
   if(side===(x<0?-1:1)){
    strip(x-side*15,.024,-s+side*4.8,.28,.024,9.14,white)
    strip(x-side*11,3.65,-s+side*11,.16,7.3,.16,0x353c41)
    strip(x-side*11,7.3,-s+side*6,.15,.16,10,0x353c41)
    strip(x-side*11,6.46,-s+side*2,.4,1.71,.67,0x101920)
    draw(white,x-side*11.27,6.46,-s+side*2,.1,.44,.45,paulista.signals[1])
    boards.push([x<0?'São Carlos':'Estados Unidos','← RETORNO →',x-side*11.3,-s+side*6.2,-side*Math.PI/2])
   }
  }
 }
}
function noveLighting(q){
 const cover=noveCover(q)
 if(!cover)return
 sun.intensity*=1-.97*cover;hemi.intensity*=1-.35*cover
 beam.intensity=Math.max(beam.intensity,cover*240)
 scene.fog.color.lerp(new T.Color(0x48505a),cover*.72)
 rain.visible=false
 for(let i=0;i<4;i++){
  const x=Math.floor((q.x+2)/8)*8-2+8*(i-1)
  const dx=x-q.x,ds=(i%2?4:-4)
  const light=streetPool[i]
  light.position.set(dx*Math.cos(q.yaw)-ds*Math.sin(q.yaw),5.45,-dx*Math.sin(q.yaw)-ds*Math.cos(q.yaw))
  light.intensity=cover*(x< -40||x>144?0:75)*(1-T.MathUtils.smoothstep(Math.abs(dx),7,15))
 }
}
