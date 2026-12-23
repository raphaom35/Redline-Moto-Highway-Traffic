'use strict'
// Four junctions share one clock. Enter the protected walk phase only after clearing the stripes.
const jkStreets=[jardins.cidade,jardins.jk]
const jkAxes=[850,1220],jkDurations=[11,2,2,8,2,2,13,1]
function jkLight(stage,across){
 const i=stage-(across?3:0)
 return i===0?2:i===1?1:0
}
function jkClear(q){
 const near=(x,s,r)=>jkStreets.some(at=>Math.abs(s-at+13)<r+2)&&jkAxes.some(a=>Math.abs(x-a)<12+r)
 if(near(q.x,q.s,1.4))return false
 const v=b.walk?b.walk.speed:b.v
 for(let t=.2;t<=2;t+=.2)if(near(q.x+Math.sin(q.yaw)*v*t,q.s+Math.cos(q.yaw)*v*t,1.4))return false
 return !cars.some(c=>c.city&&near(c.across?c.at:c.track,c.across?c.track:c.at,c.l/2))
}
function jkStep(q,dt){
 const g=q.jk??={stage:0,time:0,side:1,cycles:0}
 g.time+=dt
 if(g.time<jkDurations[g.stage])return
 if(g.stage===5){
  const leaving=cars.some(c=>{
   if(!c.city)return false
   const dx=Math.min(...jkAxes.map(x=>Math.abs((c.across?c.at:c.track)-x)))
   const station=c.across?c.track:c.at,ds=Math.min(...jkStreets.map(at=>Math.abs(station-at)))
   return dx<(c.across?16+c.l/2:11)&&ds<(c.across?11:16+c.l/2)
  })
  if(leaving){
   if(g.time>7){g.stage=7;g.time=0}
   return
  }
 }
 if(g.stage===5&&!jkClear(q)){
  // Skip this walk request if the player parks on a stripe.
  if(g.time<5)return
  g.stage=7;g.time=0;return
 }
 if(g.stage===6){g.side*=-1;g.cycles++}
 g.stage=(g.stage+1)%8;g.time=0
}
function jkStop(c){
 const phase=jkLight(b.sp.jk?.stage||0,c.across)
 if(phase===2)return Infinity
 if(c.across&&!jkStreets.some(at=>Math.abs(c.track-at)<=9)||!c.across&&!jkAxes.some(x=>Math.abs(c.track-x)<10))return Infinity
 const center=c.across?jkAxes[c.dir>0?1:0]:jkStreets[nearestSP(jkStreets,c.at)]
 const gap=(center-c.at)*c.dir-17-c.l/2
 if(gap<0||gap>86||phase===1&&gap<c.speed*c.speed/11)return Infinity
 return gap
}
function jkBrake(q){
 if(q.jk?.stage!==6)return false
 return jkStreets.some(at=>{
  const d=(at-13-q.s)/Math.cos(q.yaw)
  return d>1&&d<5+b.v*b.v/(wet?6:9)&&jkAxes.some(x=>Math.abs(q.x+d*Math.sin(q.yaw)-x)<12)
 })
}
function jkShow(p,q){
 if(!p.junction){
  const root=p.junction=new T.Group();p.group.add(root)
  p.lamps=[];p.waiting=[]
  for(const at of jkStreets)for(const x of jkAxes){
   for(const across of [false,true])for(const sign of [-1,1]){
    const unit=new T.Group()
    unit.position.set(x,0,-at);unit.rotation.y=(across?-Math.PI/2:0)+(sign<0?Math.PI:0)
    unit.add(build(part=>{
     part(0x394249,10.82,3,16.4,.175,6,.175)
     part(0x394249,7.93,5.98,16.4,5.92,.18,.18)
     part(0x10161d,5.26,5.14,16.4,.83,1.98,.42)
     part(white,5.03,.039,17.1,9.36,.018,.41)
     for(let j=0;j<3;j++)part(0x192028,5.26,5.96-j*.59,16.75,.68,.07,.51)
    }))
    for(let j=0;j<3;j++){
     const bulb=new T.Mesh(ball,new T.MeshBasicMaterial())
     bulb.position.set(5.26,5.72-j*.59,16.635);bulb.scale.set(.5,.5,.15)
     unit.add(bulb);p.lamps.push({bulb,j,across})
    }
    root.add(unit)
   }
   for(const k of [-1,1]){
    const walker=makeWalker(k===1?0xe89c24:0x287fc1)
    root.add(walker);p.waiting.push({walker,x,k,at})
    const box=build(part=>part(0x1b2128,x+k*10.68,2.11,14.85-at,.44,.64,.38))
    const beacon=new T.Mesh(ball,new T.MeshBasicMaterial())
    beacon.position.set(x+k*10.68,2.11,15.06-at);beacon.scale.set(.26,.35,.1)
    root.add(box,beacon);p.lamps.push({bulb:beacon,j:3})
   }
  }
 }
 const g=q.jk||{stage:0,side:1,time:0}
 p.junction.visible=jkStreets.some(at=>jkAxes.some(x=>Math.hypot(q.x-x,q.s-at)<250))
 if(!p.junction.visible)return
 if(p.lastPhase!==g.stage){
  p.lastPhase=g.stage
  for(const {bulb,j,across} of p.lamps)bulb.material.color.setHex(j===3?(g.stage===6?0x40ff93:0xff2012):jkLight(g.stage,across)===j?[0xff2111,0xffb100,0x08ff73][j]:0x21262b)
 }
 const walk=g.stage===6,t=walk?clamp(g.time/13):0
 for(const {walker,x,k,at} of p.waiting){
  const u=k*g.side*(2*t-1)*11.86
  walker.userData.pose(t*103,walk?1.83:0)
  walker.position.set(x+u,walker.position.y+(Math.abs(u)>10.45?.15:0),13-at+k*.65)
  walker.rotation.y=-k*g.side*Math.PI/2
 }
}
