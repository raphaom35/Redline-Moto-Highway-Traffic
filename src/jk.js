'use strict'
// One interlock per intersection. No clock is held by a queue in another block.
const jkStreets=jardins.s
const jkAxes=jardins.x,jkDurations=[11,2,2,8,2,2,13,1]
function junctions(q){
 return q.signals??=jkStreets.flatMap((at,i)=>jkAxes.map((x,j)=>({
  x,at,stage:0,time:i===1&&j===1?0:(2-i)*.7+j*.35,side:1,cycles:0
 })))
}
function signalAt(q,x,s){
 return junctions(q)[nearestSP(jkStreets,s)*2+nearestSP(jkAxes,x)]
}
function jkLight(stage,across){
 const i=stage-(across?3:0)
 return i===0?2:i===1?1:0
}
function jkClear(q,g){
 const near=(x,s,r)=>Math.abs(s-g.at+13)<r+2&&Math.abs(x-g.x)<12+r
 const v=b.walk?b.walk.speed:b.v,dx=Math.sin(q.yaw)*v,ds=Math.cos(q.yaw)*v
 for(let i=0;i<=10;i++)if(near(q.x+dx*i*.2,q.s+ds*i*.2,1.4))return false
 return !cars.some(c=>c.city&&near(c.across?c.at:c.track,c.across?c.track:c.at,c.l/2))
}
function jkOccupied(g){
 return cars.some(c=>c.city&&
  Math.abs((c.across?c.at:c.track)-g.x)<(c.across?16+c.l/2:11)&&
  Math.abs((c.across?c.track:c.at)-g.at)<(c.across?11:16+c.l/2))
}
function jkStep(q,dt){
 for(const g of junctions(q)){
  g.time+=dt
  if(g.time<jkDurations[g.stage])continue
  if((g.stage===2||g.stage===5)&&jkOccupied(g)){
   // Retry only this junction. Vehicles already past their stop line can
   // drain, but no new green may be issued into an occupied crossing.
   if(g.time>7){g.retries=(g.retries||0)+1;g.time=1}
   continue
  }
  if(g.stage===5&&!jkClear(q,g)){
   if(g.time>=5){g.stage=7;g.time=0}
   continue
  }
  if(g.stage===6){g.side*=-1;g.cycles++}
  g.stage=(g.stage+1)%8;g.time=0
 }
}
function jkStop(c){
 const g=signalAt(b.sp,c.across?c.at:c.track,c.across?c.track:c.at)
 const gap=((c.across?g.x:g.at)-c.at)*c.dir-17-c.l/2
 if(gap<0||gap>86)return Infinity
 const phase=jkLight(g.stage,c.across)
 if(phase===2||phase===1&&gap<c.speed*c.speed/11)return Infinity
 return gap
}
function jkBrake(q){
 for(const g of junctions(q)){
  if(g.stage!==6)continue
  const d=(g.at-13-q.s)/Math.cos(q.yaw)
  if(d>1&&d<5+b.v*b.v/(wet?6:9)&&Math.abs(q.x+d*Math.sin(q.yaw)-g.x)<12)return true
 }
 return false
}
function jkShow(p,q){
 if(!p.junction){
  const root=p.junction=new T.Group();p.group.add(root)
  p.lamps=[];p.waiting=[]
  for(const at of jkStreets)for(const x of jkAxes){
   const id=jkStreets.indexOf(at)*2+jkAxes.indexOf(x)
   const local=new T.Group();root.add(local)
   for(const across of [false,true])for(const sign of [-1,1]){
    if(across&&at===jardins.brasil&&((x===850&&sign===1)||(x===1220&&sign===-1)))continue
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
     unit.add(bulb);p.lamps.push({bulb,j,across,id,local})
    }
    local.add(unit)
   }
   for(const k of [-1,1]){
    const walker=makeWalker(k===1?0xe89c24:0x287fc1)
    local.add(walker);p.waiting.push({walker,x,k,at,id,local})
    const box=build(part=>part(0x1b2128,x+k*10.68,2.11,14.85-at,.44,.64,.38))
    const beacon=new T.Mesh(ball,new T.MeshBasicMaterial())
    beacon.position.set(x+k*10.68,2.11,15.06-at);beacon.scale.set(.26,.35,.1)
    local.add(box,beacon);p.lamps.push({bulb:beacon,j:3,id,local})
   }
  }
 }
 const clocks=junctions(q)
 for(const lamp of p.lamps){
  const {bulb,j,across,id,local}=lamp,g=clocks[id]
  local.visible=Math.abs(q.x-g.x)<250&&Math.abs(q.s-g.at)<250
  if(!local.visible||lamp.stage===g.stage)continue
  lamp.stage=g.stage
  bulb.material.color.setHex(j===3?(g.stage===6?0x40ff93:0xff2012):jkLight(g.stage,across)===j?[0xff2111,0xffb100,0x08ff73][j]:0x21262b)
 }
 for(const {walker,x,k,at,id,local} of p.waiting){
  if(!local.visible)continue
  const g=clocks[id],walk=g.stage===6,t=walk?clamp(g.time/13):0
  const u=k*g.side*(2*t-1)*11.86
  walker.userData.pose(t*103,walk?1.83:0)
  walker.position.set(x+u,walker.position.y+(Math.abs(u)>10.45?.15:0),13-at+k*.65)
  walker.rotation.y=-k*g.side*Math.PI/2
 }
}
