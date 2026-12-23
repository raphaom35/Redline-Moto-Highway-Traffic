'use strict'
// Motorcycle contact samples in bike coordinates, independent of the rider.
const contactPoints=[
 [0,.332,-.73,.317],[0,.332,.73,.317],[0,.51,0,.25],
 [-.31,1.02,-.55,.095],[.31,1.02,-.55,.095],
 [-.215,.59,-.25,.105],[.215,.59,-.25,.105],
 [0,.947,.88,.132],[0,.95,-.22,.16]
]
const hub=new T.Vector3(0,.56,0),bodyPos=new T.Vector3(),velocity=new T.Vector3(),spin=new T.Vector3()
const offset=new T.Vector3(),point=new T.Vector3(),normalHit=new T.Vector3(),relative=new T.Vector3(),lever=new T.Vector3()
const impulse=new T.Vector3(),axisHit=new T.Vector3(),rotationStep=new T.Quaternion()
let cameraTravel=0,rolling=0
// Resolve the shallowest face in the car's frame, then rotate back to camera space.
function carFace(c,p,r){
 const yaw=b.sp?c.obj.rotation.y:0,co=Math.cos(yaw),si=Math.sin(yaw)
 const dx=p.x-c.x,dz=p.z+c.z,u=co*dx-si*dz,v=si*dx+co*dz
 const w=c.halfWidth+r-Math.abs(u),l=c.l*.5+r-Math.abs(v),h=c.h+r+(b.sp?c.elevation:0)-p.y
 const depth=Math.min(w,l,h)
 if(depth<=0)return null
 const nx=depth===w?(Math.sign(u)||1):0,nz=depth===l&&!nx?(Math.sign(v)||1):0
 return {x:co*nx+si*nz,y:nx||nz?0:1,z:co*nz-si*nx,depth}
}
function vehicleContact(c){
 if(b.sp&&Math.abs(c.elevation)>3.4)return null
 // Test tyre, fairing and handlebar against the nearest point of the vehicle.
 const cos=Math.cos(c.obj.rotation.y),sin=Math.sin(c.obj.rotation.y)
 for(const [x,y,z,r] of contactPoints){
  const dx=b.x-c.x+x*Math.cos(b.lean)+y*Math.sin(b.lean)
  const dz=c.z+z*Math.cos(b.lift)+y*Math.sin(b.lift)
  const u=cos*dx-sin*dz,v=sin*dx+cos*dz
  const height=y*Math.cos(b.lift)-z*Math.sin(b.lift)+.73*Math.abs(Math.sin(b.lift))
  const ax=u-clamp(u,-c.halfWidth,c.halfWidth),az=v-clamp(v,-c.l/2,c.l/2)
  const ay=Math.max(0,height-c.h-(b.sp?c.elevation:0))
  if(ax*ax+az*az+ay*ay>=r*r)continue
  const n=new T.Vector3(ax*cos+az*sin,ay,az*cos-ax*sin)
  if(n.lengthSq()<1e-8)n.set(Math.sign(dx)||1,0,0)
  return n.normalize()
 }
 return null
}
function beginImpact(vehicle,n){
 cameraTravel=rolling=0
 const q=fallen.quaternion
 fallen.rotation.set(b.lift,-b.side*.027,-b.lean)
 bodyPos.copy(hub).applyQuaternion(q)
 bodyPos.x+=b.x
 bodyPos.y+=.73*Math.abs(Math.sin(b.lift))+.332*(1-Math.cos(b.lift))
 bodyPos.z+=Math.sign(b.lift)*.73*(1-Math.cos(b.lift))-.332*Math.sin(b.lift)
 velocity.set(b.side,0,-b.v)
 const yaw=b.sp&&vehicle?vehicle.obj.rotation.y:0
 const along=n.z*Math.cos(yaw)+n.x*Math.sin(yaw)
 const closing=vehicle?Math.max(0,-(velocity.x*n.x+velocity.z*n.z+vehicle.speed*along)):0
 if(vehicle){
  const transfer=closing*1.09*265/(265+vehicle.mass)
  velocity.addScaledVector(n,closing*1.09-transfer)
  velocity.y=Math.min(4.7,closing*.16)
  vehicle.speed=Math.max(0,vehicle.speed+transfer*along)
 }
 spin.set(clamp(b.liftRate-closing*.146,-7,6),sign*(.55+impact*2.6),-sign*(1.96+impact*2.61))
}
const sparks=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:0xffba52}),64)
sparks.visible=false;sparks.frustumCulled=false;scene.add(sparks)
const flecks=Array.from({length:64},()=>({p:new T.Vector3(),v:new T.Vector3(),life:0}))
const sparkShape=new T.Object3D()
let nextSpark=0
function emitSpark(p){
 const f=flecks[nextSpark++%flecks.length]
 f.life=.12+Math.random()*.26;f.p.copy(p);f.p.y=Math.max(.04,p.y-.08)
 f.v.set(velocity.x*.4+Math.random()*6-3,1+Math.random()*3,velocity.z*.72+Math.random()*4)
}
function solveHit(nx,ny,nz,penetration,otherSpeed=0,yaw=0){
 if(penetration<=0)return
 normalHit.set(nx,ny,nz)
 bodyPos.addScaledVector(normalHit,Math.min(.25,penetration)*.72)
 relative.crossVectors(spin,offset).add(velocity);relative.x+=otherSpeed*Math.sin(yaw);relative.z+=otherSpeed*Math.cos(yaw)
 const into=relative.dot(normalHit)
 if(into>=0)return
 lever.crossVectors(offset,normalHit)
 const j=-1.14*into/(1+lever.lengthSq()*3.7)
 impulse.copy(normalHit).multiplyScalar(j)
 relative.addScaledVector(normalHit,-into)
 const speed=relative.length()
 if(speed>0)impulse.addScaledVector(relative,-Math.min(.24,(.48-.21*wet)*j/speed))
 velocity.add(impulse)
 spin.addScaledVector(lever.crossVectors(offset,impulse),3.7)
 if(speed>8&&into<-.23&&wet<.6&&point.y<.25)emitSpark(point)
}
function stepWreck(dt){
 velocity.y-=9.81*dt
 bodyPos.addScaledVector(velocity,dt)
 spin.clampLength(0,12).multiplyScalar(1-.33*dt)
 const rate=spin.length()
 if(rate>.0001){
  rotationStep.setFromAxisAngle(axisHit.copy(spin).normalize(),rate*dt)
  fallen.quaternion.premultiply(rotationStep).normalize()
 }
 for(const [x,y,z,r] of contactPoints){
  offset.set(x,y,z).sub(hub).applyQuaternion(fallen.quaternion)
  point.copy(bodyPos).add(offset)
  solveHit(0,1,0,r-point.y)
  const wall=streetHit(point,r)
  if(wall)solveHit(wall.x,wall.y,wall.z,wall.depth)
  if(!b.sp)solveHit(-Math.sign(point.x),0,0,Math.abs(point.x)+r-7.4)
  for(const c of cars){
   if(b.sp&&Math.abs(c.elevation)>3.4)continue
   const hit=carFace(c,point,r)
   if(hit)solveHit(hit.x,hit.y,hit.z,hit.depth,c.speed,b.sp?c.obj.rotation.y:0)
  }
 }
 rolling+=Math.max(0,-velocity.z)*dt*Math.exp(-fallTime*2)
 fallen.userData.animate?.(rolling,0,0,0)
 for(const f of flecks)if(f.life>0){
  f.v.y-=9.81*dt;f.p.addScaledVector(f.v,dt);f.life-=dt
  if(f.p.y<.01)f.life=0
 }
}
function followImpact(){
 // Rebase both position samples together so camera tracking adds no Verlet velocity.
 const shift=-joints[0].pos.z
 cameraTravel+=shift
 for(const j of joints){j.pos.z+=shift;j.prev.z+=shift}
 for(const c of cars)c.z-=shift
 bodyPos.z+=shift
 for(const f of flecks)if(f.life>0)f.p.z+=shift
}
function renderWreck(){
 fallen.position.copy(bodyPos).sub(offset.copy(hub).applyQuaternion(fallen.quaternion))
 sparks.count=0
 for(const f of flecks)if(f.life>0){
  sparkShape.position.copy(f.p)
  sparkShape.scale.set(.011,.011,Math.min(.22,.026*f.v.length()))
  sparkShape.lookAt(point.copy(f.p).add(f.v));sparkShape.updateMatrix()
  sparks.setMatrixAt(sparks.count++,sparkShape.matrix)
 }
 sparks.visible=sparks.count>0;sparks.instanceMatrix.needsUpdate=true
}
