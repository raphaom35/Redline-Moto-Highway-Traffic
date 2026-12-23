function testNove(){
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 const results=[]
 start()
 check(mode===7&&b.sp.lower&&b.sp.x<0,'direct launch')
 $('density').value=0
 pad=directPad
 const bytes=new Uint8Array(64)
 bytes.set([0,128,128,128,128,0,85,0,8])
 onInput({reportId:49,data:new DataView(bytes.buffer)})
 for(const sign of [1,-1]){
  reset()
  Object.assign(b.sp,{x:sign>0?-180:370,s:314-sign*3,yaw:sign*Math.PI/2,h:0,lower:false})
  b.v=b.frontSpeed=b.rearSpeed=14
  let inside=0,maxGrade=0,exit=false
  for(let i=0;i<6000;i++){
   const old=b.sp.h
   step(1/120)
   check(state==='play'&&Math.abs(b.sp.h-old)<.06,'seam '+b.sp.x)
   maxGrade=Math.max(maxGrade,Math.abs(noveGrade(b.sp.x)))
   if(noveCover(b.sp)>.98){
    if(!inside){
     $('weather').selectedIndex=5;hud();render()
     check(!rain.visible&&wet<.025&&beam.intensity>180,'roof')
     check($('info').textContent.includes('Nove de Julho'),'HUD')
     check(noveNext(b.sp,b.sp.x,326)===-1,'wall')
    }
    inside++
   }
   if(inside&&!b.sp.lower){exit=true;break}
  }
  render()
  check(inside>170&&exit&&b.sp.h===0&&wet===1&&rain.visible&&maxGrade<.091,'route '+sign)
  results.push([sign,+b.d.toFixed(1),inside,+maxGrade.toFixed(4)])
 }
 for(const rainTest of [false,true])for(const entry of [1,-1]){
  reset()
  $('weather').selectedIndex=rainTest?5:4
  Object.assign(b.sp,{x:entry>0?-174.6:375.4,s:rainTest?299:301,h:0,lower:false,yaw:0})
  render()
  b.v=b.frontSpeed=b.rearSpeed=8
  for(let i=0;i<520&&state==='play';i++){
   bytes[1]=Math.abs(b.sp.yaw)<1.415?128+entry*(rainTest?102:127):128;bytes[6]=40
   onInput({reportId:49,data:new DataView(bytes.buffer)})
   step(1/120)
  }
  check(state==='play'&&b.sp.lower&&b.sp.h<0&&Math.abs(b.sp.yaw-entry*Math.PI/2)<.01,'lateral access '+entry+' '+JSON.stringify([b.sp,state,b.v,fallTitle]))
 }
 bytes[1]=128;bytes[6]=85;onInput({reportId:49,data:new DataView(bytes.buffer)})
 for(const x of [0,96]){
  reset();Object.assign(b.sp,{x,s:289,yaw:0,h:0,lower:false})
  b.v=b.frontSpeed=b.rearSpeed=12
  for(let i=0;i<420;i++){
   step(1/120)
   check(!b.sp.lower&&!b.sp.h&&state==='play','bridge')
  }
  check(b.sp.s>328,'bridge distance')
 }
 $('density').value=100;$('spStart').selectedIndex=0;reset()
 const vehicle=cars[5]
 Object.assign(b.sp,{x:0,s:306,h:0,yaw:0})
 vehicle.loop.distance=164;localPose(vehicle);spRelative(vehicle)
 check(Math.abs(vehicle.elevation+7.6)<.01&&vehicleContact(vehicle)===null,'stacked')
 Object.assign(b.sp,{h:-7.6,lower:true})
 spRelative(vehicle);check(vehicleContact(vehicle)!==null,'same plane contact')
 bytes[6]=0;onInput({reportId:49,data:new DataView(bytes.buffer)})
 reset()
 let maxStep=0,red=0,overlap=0,first=null
 const movers=cars.filter(c=>c.loop)

 for(let i=0;i<120*180;i++){
  const before=movers.map(c=>[c.x,c.z,c.loop.leg,c.loop.distance])
  step(1/120)
  check(state==='play','idle impact '+i)
  for(const [j,c] of movers.entries()){
   const [x,z,leg,distance]=before[j]
   maxStep=Math.max(maxStep,Math.hypot(x-c.x,z-c.z))
   const line=localLegs[leg][4]-c.l/2
   if(spPhase(c.across)===0&&distance<line&&c.loop.distance>=line)red++
   if(i%6===0)for(const a of cars){
    if(a===c||Math.abs(a.elevation-c.elevation)>3.4)continue
    const w=v=>v.across?v.l/2:v.halfWidth
    const h=v=>v.across?v.halfWidth:v.l/2
    if(Math.abs(c.x-a.x)<w(c)+w(a)&&Math.abs(c.z-a.z)<h(c)+h(a)){
     overlap++;first??=[i/120,cars.indexOf(c),cars.indexOf(a),leg,distance]
    }
   }
  }
 }
 const turns=movers.map(c=>c.loop.turns)
 results.push([turns,maxStep,overlap,first,red])
 check(movers.length===2&&turns.every(t=>t>=4)&&maxStep<.111&&!overlap&&!red,JSON.stringify(results))
 $('spStart').selectedIndex=1;$('weather').selectedIndex=4
 reset()
 Object.assign(b.sp,{x:-16,h:noveHeight(-16)})
 b.v=b.frontSpeed=b.rearSpeed=17
 b.g=2
 bytes[6]=70;onInput({reportId:49,data:new DataView(bytes.buffer)})
 const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 const px=new Uint8Array(4),times=[]
 for(let frame=-12;frame<120;frame++){
  const begin=performance.now()
  advanceRide(1/60);if(frame%4===0)hud()
  render();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
  if(frame>=0)times.push(performance.now()-begin)
 }
 check(state==='play'&&b.d>32&&noveCover(b.sp)===1&&gl.getError()===0,'underpass rendering')
 results.push([gl.drawingBufferWidth,gl.drawingBufferHeight,ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),120000/times.reduce((a,x)=>a+x,0),times.sort((a,b)=>a-b)[113],b.d])
 check(!renderer.info.programs.some(p=>p.diagnostics?.runnable===false),'shader')
 return results
}
addEventListener('load',()=>{try{document.title='PASS '+JSON.stringify(testNove())}catch(e){document.title='FAIL '+e.message}})

