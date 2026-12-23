'use strict'
// Position based dynamics. Each joint stores its previous position for Verlet integration.
const dummy=new T.Group(),joints=[],links=[],up=new T.Vector3(0,1,0)
scene.add(dummy);dummy.visible=false
function joint(x,y,z,r=.075){
 const p=new T.Vector3(x,y,z)
 joints.push({rest:p,pos:p.clone(),prev:p.clone(),r})
 return joints.length-1
}
function link(i,j,width,color,draw=true){
 const length=joints[i].rest.distanceTo(joints[j].rest)
 const mesh=draw?new T.Mesh(ball,new T.MeshStandardMaterial({color,roughness:.44})):null
 if(mesh){mesh.scale.set(width,length+width*.6,width);mesh.castShadow=true;dummy.add(mesh)}
 links.push({i,j,length,mesh})
}
joint(0,.89,.18,.14);joint(0,1.34,-.1,.18);joint(0,1.59,-.23,.2)
link(0,1,.423,0x303440);link(1,2,.183,black);link(0,2,0,0,false)
const helmet=new T.Mesh(ball,new T.MeshStandardMaterial())
helmet.scale.set(.4,.428,.45);dummy.add(helmet)
const visor=new T.Mesh(ball,screenMat)
visor.scale.set(.99,.419,.62);visor.position.set(0,0,-.31);helmet.add(visor)
for(const s of [-1,1]){
 const k=joint(.23*s,.7,-.16)
 joint(.23*s,.38,.19);joint(.24*s,1.31,-.09)
 joint(.37*s,1.09,-.18);joint(.41*s,1.05,-.55)
 link(0,k,.207,black);link(k,k+1,.163,black)
 link(1,k+2,.198,white);link(k+2,k+3,.15,black);link(k+3,k+4,.124,white)
 link(0,k+2,0,0,false)
}
link(5,10,0,0,false)
const guards=[3,4,5,6,7,8,9,10,11,12].map((index,i)=>{
 const part=new T.Mesh(ball,new T.MeshStandardMaterial({color:i%5===1||i%5===4?rubber:0xff421e,roughness:.43}))
 part.scale.setScalar([.185,.176,.205,.146,.15][i%5]);part.castShadow=true
 dummy.add(part)
 return {index,part}
})
let fallTime=0,fallTitle,fallen,sign,impact,contact,viewSide
function crash(title,vehicle=null,n=null){
 state='fall';keys.clear();fallTime=0;fallTitle=title
 contact=vehicle
 sign=vehicle?Math.sign(b.x-vehicle.x)||1:Math.sign(b.lean||b.x)||1
 viewSide=Math.abs(b.x)>3?-Math.sign(b.x):-sign
 const yaw=b.sp&&vehicle?vehicle.obj.rotation.y:0,speed=vehicle?.speed||0
 impact=clamp(Math.hypot(b.side+speed*Math.sin(yaw),b.v-speed*Math.cos(yaw))/32,.09,1.4)
 for(const f of flecks)f.life=0
 for(const {index,part} of guards)if(![4,7,9,12].includes(index))part.material.color.set($('paint').value)
 helmet.material.color.set($('paint').value)
 const frontal=vehicle?Math.abs(n?.z??1):0
 const riderRotation=new T.Euler(b.lift,-b.side*.027,-b.lean)
 for(const j of joints){
  j.pos.copy(j.rest).applyEuler(riderRotation);j.pos.x+=b.x
  j.pos.y+=.73*Math.abs(Math.sin(b.lift))+.332*(1-Math.cos(b.lift))
  j.pos.z+=Math.sign(b.lift)*.73*(1-Math.cos(b.lift))-.332*Math.sin(b.lift)
  const launch=impact*(1+j.pos.y*.52)
  j.prev.copy(j.pos).add(new T.Vector3(-(b.side*.52+sign*launch),-launch*(.43+frontal*1.68),b.v*.87+launch).multiplyScalar(1/120))
 }
 fallen=motorcycle($('paint').value,save.model,checked('wing'),false)
 beginImpact(vehicle,n||new T.Vector3(0,0,1))
 scene.add(fallen);dummy.visible=true;bike.visible=false
 $('hud').hidden=true
}
const delta=new T.Vector3()
function contactJoint(j){
 const p=j.pos
 p.y=Math.max(p.y,j.r);if(!b.sp)p.x=clamp(p.x,-7.36+j.r,7.36-j.r)
 const wall=streetHit(p,j.r)
 if(wall){p.x+=wall.x*wall.depth;p.y+=wall.y*wall.depth;p.z+=wall.z*wall.depth}
 for(const car of cars){
  if(b.sp&&Math.abs(car.elevation)>3.4)continue
  const hit=carFace(car,p,j.r)
  if(hit){p.x+=hit.x*hit.depth;p.y+=hit.y*hit.depth;p.z+=hit.z*hit.depth}
 }
}
function fallStep(dt){
 fallTime+=dt
 b.t+=dt
 for(const c of cars){
  if(c===contact||Math.abs(c.z+joints[0].pos.z)<16){
   c.speed=Math.max(0,c.speed-7.4*dt);c.brake.visible=true
  }
  if(b.sp){
   c.x-=Math.sin(c.obj.rotation.y)*c.speed*dt
   c.z+=Math.cos(c.obj.rotation.y)*c.speed*dt
  }else c.z+=c.speed*dt
 }
 stepWreck(dt)
 for(const j of joints){
  const {pos,prev}=j
  delta.subVectors(pos,prev).multiplyScalar(.999)
  if(pos.y<=j.r+.002){
   const damping=Math.max(0,1-(6.2-2*wet)*dt*dt/Math.max(.00001,Math.hypot(delta.x,delta.z)))
   delta.x*=damping;delta.z*=damping
   if(delta.y<0)delta.y*=-.17
  }
  prev.copy(pos);pos.add(delta);pos.y-=9.81*dt*dt
 }
 for(let pass=0;pass<9;pass++){
  for(const {i,j,length} of links){
   const a=joints[i].pos,c=joints[j].pos
   delta.subVectors(a,c);delta.multiplyScalar(.5*(1-length/Math.max(.0001,delta.length())))
   a.sub(delta);c.add(delta)
  }
  for(const j of joints)contactJoint(j)
 }
 followImpact()
 if(fallTime>2.6){
  releaseBike(fallen);dummy.visible=sparks.visible=false
  cameraTravel=0
  finish(fallTitle)
 }
}
function fallView(){
 const t=fallTime
 for(const {i,j,mesh} of links)if(mesh){
  mesh.position.lerpVectors(joints[i].pos,joints[j].pos,.5)
  mesh.quaternion.setFromUnitVectors(up,delta.subVectors(joints[i].pos,joints[j].pos).normalize())
 }
 helmet.position.copy(joints[2].pos)
 helmet.quaternion.setFromUnitVectors(up,delta.subVectors(joints[2].pos,joints[1].pos).normalize())
 for(const {index,part} of guards)part.position.copy(joints[index].pos)
 renderWreck()
 const separation=Math.min(6,bodyPos.distanceTo(joints[0].pos))
 cam.position.set(clamp(joints[0].pos.x+viewSide*(2+t*.85),-6.6,6.6),2.1+t*.79+separation*.24,4.6+separation*.84)
 cam.lookAt(delta.copy(joints[0].pos).lerp(bodyPos,.22/(1+separation*.1)))
 cockpit.visible=bike.visible=false
}
