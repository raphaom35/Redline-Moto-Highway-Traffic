'use strict'
// Walking uses the same district coordinates and elevation layers as the bike.
let pedestrian=null,parkedBike=null
const walkingDetail=new T.SphereGeometry(.5,10,8)
function makeWalker(shirt=0){
 const root=new T.Group(),limbs=[]
 root.name='Piloto a pé'
 const variation=(shirt^(shirt>>8))&3
 if(shirt)root.scale.set(.94+.034*variation,.94+.032*variation,1)
 const body=build(p=>{
  p(black,0,.99,0,.39,.32,.307,ball)
  p(shirt||0x303944,0,1.29,0,.46,.66,.315,ball)
  if(shirt){
   if(variation%2){
    p(shirt,0,1.793,.014,.248,.125,.262,ball)
    p(shirt,0,1.766,-.119,.216,.022,.13,ball)
   }else p(0x394251,0,1.68,-.096,.209,.069,.055,ball)
   p(0xe6e3da,0,1.414,-.147,.215,.03,.024,ball)
   p(0x473830,0,1.53,0,.158,.176,.15,ball)
   p(0x302937,0,1.29,.154,.271,.384,.125,ball)
   for(const k of [-1,1]){
    p(0x343740,k*.126,1.33,-.098,.034,.352,.049,ball,-.04,0,k*.09)
    p(0x9d6145,k*.106,1.642,.01,.046,.067,.043,ball)
   }
   p(0xab7452,0,1.66,0,.225,.31,.237,ball)
   p(0x292526,0,1.765,.023,.238,.165,.257,ball)
   p(shirt,0,1.45,0,.50,.19,.314,ball)
   return
  }
  p(0xde4328,0,1.45,0,.506,.218,.334,ball)
  p(white,0,1.382,.142,.364,.037,.043,ball)
  p(carbon,0,1.30,.126,.283,.306,.097,ball)
  p(0xe25429,0,1.39,.161,.18,.072,.026,ball)
  for(let i=0;i<5;i++)p(0x525965,0,1.2+i*.032,.172,.164,.022,.022,ball)
  p(black,0,1.52,0,.18,.2,.166,ball)
  p(0xd74126,0,1.705,0,1,1,1,helmetShell)
  p(black,0,1.705,0,1,1,1,visorSeal)
  p(carbon,0,1.705,0,1,1,1,chinGuard)
  for(const stripe of helmetStripes)p(white,0,1.705,0,1,1,1,stripe)
 })
 if(!shirt){const shield=new T.Mesh(glassShield,visorCoat);shield.position.y=1.705;body.add(shield)}
 root.add(body)
 for(const side of [-1,1]){
  const arm=build(p=>{
   p(shirt||0xcd432b,0,-.09,0,.179,.265,.22,ball)
   p(black,0,-.228,0,.148,.28,.162,ball)
   p(shirt?0xab7452:white,0,-.41,-.044,.143,.344,.14,ball,.3)
   p(black,0,-.56,-.096,.127,.18,.156,ball)
  })
  arm.position.set(side*.23,1.465,0)
  const thigh=build(p=>{
   p(0x242733,0,-.177,0,.211,.52,.225,ball)
   p(white,side*.08,-.19,0,.057,.32,.111,ball)
   p(shirt?0x242733:0xd64626,0,-.383,0,.188,.174,.201,ball)
  })
  const shin=build(p=>{
   p(black,0,-.19,0,.165,.469,.17,ball)
   p(shirt?0x242733:0xd34f2f,0,-.17,0,.174,.073,.177,ball)
   p(0x222730,0,-.391,-.045,.147,.15,.299,ball)
   p(rubber,0,-.437,-.064,.158,.06,.294,ball)
  })
  thigh.position.set(side*.115,.889,0);shin.position.y=-.416
  thigh.add(shin);root.add(thigh,arm);limbs.push({side,arm,thigh,shin})
 }
 root.userData.pose=(phase,speed)=>{
  const magnitude=clamp(Math.abs(speed)/1.9)
  root.position.y=.001+Math.abs(Math.cos(phase))*.03*magnitude
  body.rotation.y=Math.sin(phase)*.105*magnitude
  body.rotation.z=.021*Math.cos(phase)*magnitude
  body.rotation.x=-.044*magnitude
  for(const {side,arm,thigh,shin} of limbs){
   const stride=side*Math.sin(phase)*magnitude
   arm.rotation.x=-stride*.49-.075
   thigh.rotation.x=.13*magnitude+stride*.45
   shin.rotation.x=-magnitude*(.12+.54*Math.max(0,-side*Math.cos(phase)))
  }
 }
 if(shirt)root.traverse(o=>{if(o.geometry===ball)o.geometry=walkingDetail})
 return root
}
function clearWalker(){
 if(parkedBike){releaseBike(parkedBike);parkedBike=null}
 if(pedestrian)pedestrian.visible=false
 b.walk=null
}
function walkToggle(){
 if(state!=='play'||!b.sp)return
 const q=b.sp
 if(b.walk){
  const {x,s,yaw,lower,express,h,view:oldView}=b.walk
  if(cars.some(c=>Math.abs(c.level-h)<2&&Math.hypot((c.across?c.at:c.track)-x,(c.across?c.track:c.at)-s)<c.l/2+1.6))return flash('Aguarde o trânsito passar')
  Object.assign(q,{x,s,yaw,lower,express,h})
  view=oldView;clearWalker()
  for(const c of cars)spRelative(c)
  flash('De volta à moto');probeAt=-Infinity;return
 }
 if(b.v>.42||Math.abs(b.lift)>.01)return flash('Pare a moto para descer')
 const side=[1,-1].find(k=>{
  const x=q.x+Math.cos(q.yaw)*k*1.12,s=q.s-Math.sin(q.yaw)*k*1.12
  return onPromenade(x,s)||noveNext(q,x,s)>=0
 })
 if(!side)return flash('Procure espaço para estacionar')
 if(!pedestrian){pedestrian=makeWalker();scene.add(pedestrian)}
 parkedBike=motorcycle($('paint').value,save.model,checked('wing'),false)
 scene.add(parkedBike);configureDepth()
 if(q.job)q.job.hold=0
 q.service=0
 b.walk={x:q.x,s:q.s,yaw:q.yaw,lower:q.lower,express:q.express,h:q.h,view,phase:0,speed:0}
 b.v=b.side=b.lean=b.rollRate=b.frontSpeed=b.rearSpeed=b.throttle=b.pressure=b.pitch=b.bar=b.steer=0
 view=0
 q.x+=Math.cos(q.yaw)*side*1.12;q.s-=Math.sin(q.yaw)*side*1.12
 flash('A pé • B ou L3 para voltar à moto')
}
function onPromenade(x,s){
 return ((x>10&&x<=13.4)||(x>=236.6&&x<240))&&s<=-250&&s>=-630
}
function walkStep(dt){
 const q=b.sp,w=b.walk
 const axis=v=>Math.abs(v||0)>.15?v:0
 q.yaw+=dt*2.34*clamp(input(3)-input(2)+axis(pad?.axes[0]),-1,1)
 const drive=clamp(input(0)-input(1)-axis(pad?.axes[1]),-1,1)
 w.speed+=(drive*(keys.has('ShiftLeft')||input(0)>.88?4.6:2.2)-w.speed)*(1-Math.exp(-dt*13))
 const travel=w.speed*dt
 const x=q.x+Math.sin(q.yaw)*travel,s=q.s+Math.cos(q.yaw)*travel
 const layer=onPromenade(x,s)?5:noveNext(q,x,s)
 const blocked=cars.some(c=>Math.abs(c.elevation)<1.8&&Math.abs(c.x)<2.8&&Math.abs(c.z)<7&&Math.abs(c.z-travel)<Math.abs(c.z)&&
   Math.abs(c.x*Math.cos(c.obj.rotation.y)+(c.z-travel)*Math.sin(c.obj.rotation.y))<c.halfWidth+.32&&
   Math.abs((c.z-travel)*Math.cos(c.obj.rotation.y)-c.x*Math.sin(c.obj.rotation.y))<c.l/2+.32)
 if(layer>=0&&!blocked&&Math.hypot(x-w.x,s-w.s)>.79){
  w.phase+=travel*3.6
  setDistrictPoint(q,x,s,layer)
 }else w.speed=0
 spTraffic(dt)
}
function showWalker(overlook){
 const w=b.walk,q=b.sp,dx=w.x-q.x,ds=w.s-q.s,a=Math.cos(q.yaw),f=Math.sin(q.yaw)
 bike.visible=false;pedestrian.visible=true
 parkedBike.position.set(dx*a-ds*f,w.h-q.h,-dx*f-ds*a)
 parkedBike.rotation.set(Math.atan(spGrade(w)),q.yaw-w.yaw,-.075,'YXZ')
 pedestrian.userData.pose(w.phase,w.speed)
 if(onPromenade(q.x,q.s))pedestrian.position.y+=.14
 contacts[0].set(0,0,3.5,3.1);frontPatch.value.w=rearPatch.value.w=tailGlow.value.w=0
 beam.intensity=0
 if(!overlook){
  cam.position.set(0,1.78,3.37)
  cam.lookAt(0,1.14,0);cam.fov=56
 }
}
