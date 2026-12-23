'use strict'
// Rear cameras have independent positions. Flip U for the optical mirror view.
const mirrorRig=new T.Group()
cam.add(mirrorRig)
const mirrorShape=new T.Shape()
mirrorShape.moveTo(-.46,-.34)
mirrorShape.quadraticCurveTo(-.56,.43,-.41,.46)
mirrorShape.bezierCurveTo(-.22,.54,.29,.52,.44,.36)
mirrorShape.quadraticCurveTo(.57,.06,.4,-.31)
mirrorShape.quadraticCurveTo(.14,-.53,-.39,-.45)
mirrorShape.closePath()
const lens=new T.ShapeGeometry(mirrorShape)
const uv=lens.attributes.uv
for(let i=0;i<uv.count;i++)uv.setXY(i,.5-uv.getX(i),uv.getY(i)+.5)
const mirrors=[-1,1].map(side=>{
 const target=new T.WebGLRenderTarget(384,168)
 const camera=new T.PerspectiveCamera(36,384/168,.08,600)
 const surface=new T.Mesh(lens,new T.MeshBasicMaterial({map:target.texture,toneMapped:false}))
 const housing=new T.Mesh(lens,new T.MeshBasicMaterial({color:0x10131b}))
 housing.scale.set(1.102,1.178,1);housing.position.z=-.004
 const holder=new T.Group()
 holder.add(surface,housing)
 holder.rotation.z=side*.045
 mirrorRig.add(holder)
 return {side,camera,holder,target}
})
function drawMirrors(show){
 mirrorRig.visible=false
 if(!show)return
 const visible=cockpit.visible
 cockpit.visible=false
 const y=Math.tan(cam.fov*Math.PI/360)*.61,x=y*cam.aspect
 const width=Math.min(.285,x*.52)
 renderer.shadowMap.autoUpdate=false
 for(const {side,camera,holder,target} of mirrors){
  holder.position.set(side*Math.min(.414,x-width*.61),-y*.31,-.61)
  holder.scale.set(width,width*.438,1)
  camera.position.set(b.x+side*.42,1.26,.12)
  camera.lookAt(b.x+side*3.45+b.side*.18,.49,14)
  camera.rotateZ(b.lean*.32)
  renderer.setRenderTarget(target)
  renderer.render(scene,camera)
 }
 renderer.setRenderTarget(null)
 renderer.shadowMap.autoUpdate=true
 cockpit.visible=visible;mirrorRig.visible=true
}

const dashCanvas=document.createElement('canvas')
dashCanvas.width=640;dashCanvas.height=210
const dashCtx=dashCanvas.getContext('2d'),dashTexture=new T.CanvasTexture(dashCanvas)
dashTexture.colorSpace=T.SRGBColorSpace
const dashboard=new T.Mesh(new T.PlaneGeometry(.313,.103),new T.MeshBasicMaterial({map:dashTexture,toneMapped:false}))
dashboard.position.set(0,-.229,-.595)
dashboard.rotation.x=-.25
cockpit.add(dashboard)
let dashKey=''
function refreshDashboard(){
 const speed=Math.round(b.v*3.6),rpm=Math.round(b.rpm/100)
 const key=[speed,rpm,b.g,b.absActive,b.tcActive].join('-')
 if(key===dashKey)return
 dashKey=key
 const ctx=dashCtx
 ctx.fillStyle='#101821';ctx.fillRect(0,0,640,210)
 for(let i=0;i<45;i++){
  ctx.fillStyle=i>=rpm/3?'#324152':i<34?'#6adfe3':'#ff5427'
  ctx.fillRect(14+i*13.6,12,11,29)
 }
 ctx.fillStyle='#f6f9ff';ctx.font='italic 900 112px Arial'
 ctx.fillText(String(speed).padStart(3,'0'),24,148,205)
 ctx.font='bold 29px Arial';ctx.fillText('km/h',249,148)
 ctx.fillStyle='#ff613d';ctx.font='italic 900 108px Arial';ctx.fillText(b.g,531,148)
 ctx.font='bold 24px Arial'
 ctx.fillText('MARCHA',376,145)
 ctx.fillStyle='#99bfcd';ctx.fillText(rpm*100+' RPM',27,192)
 ctx.fillStyle=b.absActive?'#ff7033':'#688796';ctx.fillText('ABS',404,191)
 ctx.fillStyle=b.tcActive?'#ff7033':'#688796';ctx.fillText('TCS',532,191)
 dashTexture.needsUpdate=true
}
