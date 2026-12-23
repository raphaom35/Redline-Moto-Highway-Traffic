function testExplore(){
 const check=(ok,msg)=>{if(!ok)throw Error(msg+' '+JSON.stringify([state,b.sp?.x,b.sp?.s]))}
 const progress=JSON.stringify(save),results=[]
 start()
 check(mode===7&&b.sp.s===-481,'hash')
 $('density').value=0;reset()
 atlasOpen()
 check(state==='atlas','map')
 for(let i=0;i<atlas.places.length;i++){
  atlasSelect(i)
  check(Number.isFinite(directions(b.sp,atlas.selection).length),'route '+i)
 }
 atlasSelect(3);atlasCommand(0)
 check(b.sp.goal&&guide(b.sp)&&b.sp.route.length>900,'goal')
 atlasOpen();atlasCommand(2);check(!b.sp.goal,'clear')
 walkToggle();keys.add(save.kb[0])
 for(let i=0;i<1200;i++)step(1/120)
 render();keys.clear()
 check(b.walk&&b.sp.s>-445&&b.d===0&&pedestrian.visible,'walk')
 walkToggle();check(!b.walk&&b.sp.s===-481&&!parkedBike,'return')
 check(noveNext(b.sp,90,-390)<0,'block')
 check(atlas.places.length===27,'places')
 for(const stop of stops16){
  reset();Object.assign(b.sp,{x:stop.x,s:stop.s})
  for(let i=0;i<120;i++)step(1/120)
  check(b.sp[stop.key]<1,'early')
  for(let i=0;i<125;i++)step(1/120)
  check(b.sp[stop.key]===1,'service')
  check(noveNext(b.sp,stop.x,-451)<0,'island')
 }
 for(const [s,x0,x1] of [[-440,540,850],[-800,0,250],[188,-470,-180],[0,-470,-180],[440,-470,-180]]){
  for(let x=x0;x<=x1;x++)check(noveNext(b.sp,x,s)>=0,'street '+x+' '+s)
 }
 for(let s=0;s<=440;s++)check(noveNext(b.sp,-470,s)>=0,'centro')
 reset();Object.assign(b.sp,{x:9,s:-290,yaw:0})
 walkToggle();b.sp.x=12;render()
 check(paulista.people.children.length===10&&onPromenade(b.sp.x,b.sp.s),'walkway')
 walkToggle()
 pad=directPad
 const bytes=new Uint8Array([0,128,128,128,128,0,55,0,8,...Array(55).fill(0)])
 onInput({reportId:49,data:new DataView(bytes.buffer)})
 for(const [x,s,end] of [[0,50,-960],[850,5,-1215],[250,-240,-1215],[850,-1215,0],[250,-1215,-245]]){
  reset();Object.assign(b.sp,{x,s,yaw:s>end?Math.PI:0})
  for(let i=0;i<22000&&(b.sp.s-end)*Math.sign(s-end)>0;i++){
   b.v=b.frontSpeed=b.rearSpeed=8;step(1/120)
   check(state==='play','drive')
  }
  check(Math.abs(b.sp.s-end)<.2,'blocked '+x)
 }
 const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info'),px=new Uint8Array(4)
 results.push([gl.drawingBufferWidth,gl.drawingBufferHeight,ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)])
 $('weather').selectedIndex=4
 for(const id of [0,3,6,9,11]){
  $('spStart').selectedIndex=id
  const counts=[]
  for(const density of [0,50,100]){
   $('density').value=density;reset()
   counts.push(cars.filter(c=>Math.hypot(c.x,c.z)<260).length)
   check(density||!cars.length,'zero')
   check(cars.every(c=>Math.hypot(c.x,c.z)>6),'spawn')
  }
  const times=[]
  b.v=b.frontSpeed=b.rearSpeed=12
  for(let i=-12;i<120;i++){
   const t=performance.now()
   advanceRide(1/60);if(i%4===0)hud()
   render();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
   if(i>=0)times.push(performance.now()-t)
  }
  check(state==='play'&&b.d>18&&gl.getError()===0,'render '+id)
  times.sort((a,b)=>a-b)
  results.push([id,counts,+(120000/times.reduce((a,x)=>a+x,0)).toFixed(1),+((times[59]+times[60])/2).toFixed(2),+times[113].toFixed(2)])
 }
 const pool=cars.filter(c=>c.aurora)
 check(pool.length===11,'pool')
 for(const s of [426,269]){
  b.sp.s=s
  for(const c of pool){spRelative(c);check(Math.hypot(c.x,c.z)>500,'before transfer')}
  districtFleet(false)
  for(const c of pool)check(Math.hypot(c.x,c.z)>500&&(s>400?c.park:c.aurora),'after transfer')
 }
 check(JSON.stringify(save)===progress,'save')
 return results
}
addEventListener('load',()=>{try{document.title='PASS '+JSON.stringify(testExplore())}catch(e){document.title='FAIL '+e.message}})

