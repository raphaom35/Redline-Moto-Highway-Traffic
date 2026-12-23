'use strict'
// Original race finishes. UVs follow the perimeter of each curved body panel.
const raceFinishes=new Map()
function raceTrim(frame,style){
 if(!style)return
 const warm=style===2
 for(const mesh of frame.children){
  const panel=mesh.geometry
  if(![cowl,tank,tail,belly,canister].includes(panel))continue
  const key=style+'-'+panel.id
  if(!raceFinishes.has(key)){
   const mat=enamel.clone()
   mat.roughness=panel===canister?.34:.23;mat.metalness=.33;mat.clearcoat=1
   mat.map=raceMap(1024,1024,(g,w,h)=>{
    // Native UVs have front at the bottom, ridge halfway across.
    g.fillStyle=warm?'#ff8208':'#f2f4f7';g.fillRect(0,0,w,h)
    const carbonFill=()=>{
     g.fillStyle='#151820';g.fillRect(0,0,w,h)
     for(let j=0;j<256;j++)for(let i=0;i<128;i++){
      g.fillStyle=(j+i)%2?'#292d35':'#1c2027'
      g.fillRect(i*8,j*4,7,3)
     }
    }
    if(panel===canister||panel===belly)carbonFill()
    if(panel===canister){
     for(const y of [138,887]){
      g.fillStyle='#737b87';g.fillRect(0,y-12,1024,27)
      g.fillStyle='#ccc7bd';g.fillRect(0,y,1024,5)
     }
     return
    }
    for(const flip of [0,1]){
     g.save()
     if(flip){g.translate(1024,0);g.scale(-1,1)}
     const decal=(color,path)=>{g.fillStyle=color;g.fill(new Path2D(path))}
     if(panel===belly){
      decal('#ef2917','M65 90 L410 535 L408 936 L74 640 Z')
      decal('#f4f5fa','M132 166 L337 402 L355 458 L132 255Z')
     }else{
      decal('#111d35','M0 0H105L270 387L266 482L122 297L206 780L24 1024H0Z')
      decal(warm?'#fffdf6':'#0061b5','M97 0H168L310 464L128 254L213 713L174 849L100 199L202 300Z')
      decal('#ed271d','M191 0H231L316 368L290 314Z')
      decal(warm?'#11243a':'#102854','M488 0H512V1024H430L472 612Z')
      decal(warm?'#eb2e13':'#1463bb','M460 0H475L449 603L405 958Z')
      if(panel===tank){
       decal('#101e32','M132 564L236 652 285 911 199 879Z')
       for(let j=0;j<6;j++)decal('#414754','M'+(164+j*11)+' '+(629+j*37)+'l65 49 2 10 -65 -49Z')
      }
      if(panel===cowl||panel===tail){
       for(let i=0;i<3;i++){
        g.fillStyle=['#ec2716','#182e52','#1279be'][i]
        g.fill(new Path2D('M231 '+(590+47*i)+' l49 -68 v34 l-49 68 Z'))
       }
      }
     }
     g.restore()
    }
   })
   raceFinishes.set(key,mat)
  }
  mesh.material=raceFinishes.get(key)
  for(let i=0;i<mesh.count;i++)mesh.setColorAt(i,new T.Color(0xffffff))
 }
}
let studio=null
function openStudio(car=false){
 if(!studio){
  const room=new T.Scene(),lens=new T.PerspectiveCamera(33,1,.05,60)
  const key=new T.DirectionalLight(0xfff6eb,3),rim=new T.DirectionalLight(0xc7e1ff,4)
  key.position.set(4,7,2);rim.position.set(-4,4,-5)
  room.add(key,rim,new T.HemisphereLight(0xf3f7ff,0x93929c,1.7))
  room.environment=daylight
  room.background=raceMap(64,512,(g,w,h)=>{
   const ramp=g.createLinearGradient(0,0,0,h)
   for(const [n,c] of [[0,'#090e15'],[.52,'#394856'],[.8,'#636b74'],[1,'#242c36']])ramp.addColorStop(n,c)
   g.fillStyle=ramp;g.fillRect(0,0,w,h)
  })
  const shade=raceMap(256,256,g=>{
   g.clearRect(0,0,256,256)
   const v=g.createRadialGradient(128,128,1,128,128,127)
   v.addColorStop(0,'#000e');v.addColorStop(.57,'#0008');v.addColorStop(1,'#0000')
   g.fillStyle=v;g.fillRect(0,0,256,256)
  })
  const shadow=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}))
  shadow.rotation.x=-Math.PI/2;room.add(shadow)
  const contact=[]
  for(let i=0;i<4;i++){
   const pad=shadow.clone();room.add(pad);contact.push(pad)
  }
  studio={room,lens,shadow,contact}
 }
 const a=studio
 if(a.model){
  a.room.remove(a.model)
  a.model.traverse(o=>{if(o.isInstancedMesh)o.dispose()})
 }
 a.car=car;a.zoom=1;a.angle=car?2.43:1.32;a.height=car?.265:.18
 a.model=car?speedster():motorcycle($('paint').value,save.model,checked('wing'),false)
 a.room.add(a.model)
 a.contact.forEach((pad,i)=>{
  const rear=i%2===1
  pad.visible=car||i<2
  pad.position.set(car?(i<2?-.815:.815):0,.001,car?(window.localElva?(rear?1.466:-1.093):(rear?1.29:-1.29)):(rear?.73:save.model===4?-.96:-.73))
  pad.scale.set(car?.56:.32,car?.92:.61,1)
 })
 a.shadow.scale.set(car?3.4:1.25,car?6.1:2.91,1)
 $('studioName').textContent=car?a.model.name:models[save.model]
 $('cover').hidden=true;$('studioBar').hidden=false;state='studio'
}
function closeStudio(){
 $('studioBar').hidden=true;$('cover').hidden=false;state='menu';keys.clear()
}
function showStudio(){
 const {room,lens,angle,height,zoom,car}=studio
 lens.aspect=innerWidth/innerHeight
 const radius=(car?5.67:3.15)*zoom*Math.max(1,1.57/lens.aspect)
 lens.position.set(radius*Math.sin(angle)*Math.cos(height),.58+radius*Math.sin(height),radius*Math.cos(angle)*Math.cos(height))
 lens.lookAt(0,.58,0);lens.updateProjectionMatrix();renderer.render(room,lens)
}
$('view').addEventListener('pointerdown',e=>{
 if(state==='studio'){studio.drag=[e.clientX,e.clientY];$('view').setPointerCapture(e.pointerId)}
})
$('view').addEventListener('lostpointercapture',()=>{if(studio)studio.drag=null})
$('view').addEventListener('pointermove',e=>{
 if(state!=='studio'||!studio.drag)return
 studio.angle-=(e.clientX-studio.drag[0])*.009
 studio.height=clamp(studio.height+(e.clientY-studio.drag[1])*.006,.035,1.4)
 studio.drag=[e.clientX,e.clientY]
})
$('view').addEventListener('wheel',e=>{
 if(state==='studio')studio.zoom=clamp(studio.zoom*Math.exp(e.deltaY*.001),.52,1.7)
})
window.addEventListener('keydown',e=>{
 if(state==='studio'){e.stopImmediatePropagation();if(e.key==='Escape')closeStudio()}
},true)
