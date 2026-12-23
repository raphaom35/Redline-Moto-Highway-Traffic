function testParque(){
 const assert=(ok,msg)=>{if(!ok)throw Error(msg+' '+JSON.stringify([state,b.sp?.x,b.sp?.s,b.sp?.yaw,fallTitle]))}
 const out=[],hz=120
 start()
 assert(mode===7&&b.sp.express,'start')
 const old=JSON.stringify(save)
 $('density').value=0;$('level').selectedIndex=1
 pad=directPad
 const bytes=new Uint8Array(64)
 function controls(steer=0,gas=.2){
  bytes.set([0,Math.round(127.5*(1+steer)),128,128,128,0,Math.round(255*gas),0,8])
  onInput({reportId:49,data:new DataView(bytes.buffer)})
 }
 for(const dir of [1,-1]){
  $('spStart').selectedIndex=dir===1?3:4
  reset();controls()
  let highest=0,drift=0
  for(let i=0;i<hz*75&&b.sp.express;i++){
   b.v=b.frontSpeed=b.rearSpeed=21
   step(1/hz)
   assert(state==='play','deck')
   highest=Math.max(highest,b.sp.h)
   drift=Math.max(drift,Math.abs(b.sp.s-maioS(b.sp.x)+dir*2))
  }
  assert(highest===7.4&&drift<.36&&!b.sp.express&&b.d>1050,'deck length '+drift)
  out.push([dir,b.d,highest,drift])
 }
 $('spStart').selectedIndex=0
 function set(x,s,yaw){
  reset();Object.assign(b.sp,{x,s,yaw});controls()
 }
 function fixed(steer){
  controls(steer)
  b.v=b.frontSpeed=b.rearSpeed=8
  step(1/hz)
  assert(state==='play','path')
 }
 function until(condition,axis=0,limit=6000){
  while(!condition()&&limit-->0)fixed(axis)
  assert(condition(),'timeout')
 }
 // Reach the elevated road from Paulista, turn right, come off at Rubem Berta,
 // turn right again and travel back along Brigadeiro to the old district.
 set(4,679,0)
 until(()=>b.sp.s>=987)
 until(()=>b.sp.yaw>=1.415,1)
 until(()=>b.sp.x>=1207,0,20000)
 until(()=>b.sp.yaw>=Math.PI-.156,1)
 until(()=>b.sp.s<=721)
 until(()=>b.sp.yaw>=Math.PI*1.5-.156,1)
 until(()=>b.sp.x<359,0,16000)
 assert(b.d>2450&&!b.sp.express,'return')
 out.push(['lap',b.d,b.sp.s])
 set(665,708,0)
 until(()=>b.sp.s>1090)
 assert(!b.sp.express&&b.sp.h===0,'under bridge')
 assert(parkLayer({express:true},660,maioS(660))===-1,'divider')
 assert(!parkStreet(826,957),'closed green space')
 $('density').value=100;$('spStart').selectedIndex=3;reset()
 const fleetSP=cars.filter(c=>c.park)
 assert(fleetSP.length===11,'vehicles')
 const c=fleetSP[0]
 c.park.d=630;parkPose(c)
 Object.assign(b.sp,{x:660,s:c.track,yaw:0,h:0,express:false})
 spRelative(c)
 assert(c.level===7.4&&!vehicleContact(c),'stacked')
 Object.assign(b.sp,{express:true,h:7.4})
 spRelative(c)
 assert(vehicleContact(c),'same height')
 reset();controls(0,0)
 let maxMove=0,loops=0
 for(let i=0;i<120*180;i++){
  b.t+=1/hz
  for(const car of cars)if(car.park){
   const x=car.at,y=car.track,old=car.park.d
   parkTraffic(car,1/hz);spRelative(car)
   maxMove=Math.max(maxMove,Math.hypot(car.at-x,car.track-y))
   if(car.park.d<old)loops++
   assert(Math.abs(car.track-maioS(car.at))<11,'lane')
   assert(parkLayer({express:true},car.at,car.track)===2,'AI median')
   if(i%12===0)for(const other of cars)if(other.park&&car!==other&&car.park.r===other.park.r){
    const space=Math.abs(car.park.d-other.park.d)
    assert(Math.min(space,2*car.park.half-space)>(car.l+other.l)/2,'traffic overlap')
   }
  }
 }
 assert(maxMove<.21&&loops>=9,'loop count '+loops)
 out.push([loops,maxMove])
 for(const w of [0,4,5]){
  $('weather').selectedIndex=w;reset()
  b.sp.x=640;b.sp.s=maioS(640)-2;b.sp.h=maioH(640)
  cars.forEach(spRelative)
  hud();render()
  assert($('info').textContent.includes('23 de Maio')&&renderer.getContext().getError()===0,'scene')
 }
 $('weather').selectedIndex=4;reset();controls(0,.35)
 const before=[b.t,b.sp.x,b.sp.s,b.v]
 parkToggle();render()
 assert(state==='overlook'&&!$('parkNotice').hidden,'panorama')
 keys.add('KeyD');keys.add('KeyW');parkOrbit(.5);render()
 assert(b.sp.orbit>1.4&&b.sp.zoom===18,'orbit')
 parkToggle();render()
 assert(state==='play'&&sky.position.length()===0&&[b.t,b.sp.x,b.sp.s,b.v].every((n,i)=>n===before[i]),'resume')
 b.v=b.frontSpeed=b.rearSpeed=18
 const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info'),px=new Uint8Array(4),times=[]
 for(let i=-12;i<120;i++){
  const t=performance.now()
  advanceRide(1/60)
  if(i%4===0)hud()
  render();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
  if(i>=0)times.push(performance.now()-t)
 }
 assert(state==='play'&&b.d>36&&old===JSON.stringify(save),'performance')
 assert(!renderer.info.programs.some(p=>p.diagnostics?.runnable===false),'shaders')
 out.push([gl.drawingBufferWidth,gl.drawingBufferHeight,ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),120000/times.reduce((a,x)=>a+x,0),times.sort((a,b)=>a-b)[113],b.d])
 return out
}
addEventListener("load",()=>{try{document.title="PASS "+JSON.stringify(testParque())}catch(e){document.title="FAIL "+e.message}})
