function testTiete(){
 const check=(ok,msg)=>{if(!ok)throw Error(msg+' '+JSON.stringify([state,b.sp?.x,b.sp?.s,b.sp?.yaw,b.sp?.h]))}
 const progress=JSON.stringify(save),results=[]
 start()
 check(mode===7&&b.sp.s===-563,'hash')
 $('density').value=0;pad=directPad
 const bytes=new Uint8Array(64)
 function controls(x){
  bytes.set([0,Math.round(127.5*(1+x)),128,128,128,0,55,0,8])
  onInput({reportId:49,data:new DataView(bytes.buffer)})
 }
 let high=0
 function until(condition,steer=0){
  controls(steer)
  let steps=23000
  while(!condition()&&steps-->0){
   b.v=b.frontSpeed=b.rearSpeed=8
   step(1/120)
   high=Math.max(high,b.sp.h)
   check(state==='play','drive')
  }
  check(condition(),'timeout')
 }
 for(const x of [250,850]){
  reset()
  Object.assign(b.sp,{x:1446,s:-420,yaw:Math.PI,visited:new Set([pin.road])})
  until(()=>b.sp.s<=-1187)
  until(()=>b.sp.yaw>=1.5*Math.PI-.156,1)
  until(()=>b.sp.x<=x+13)
  until(()=>b.sp.yaw<=Math.PI+.156,-1)
  until(()=>b.sp.s<=-1387)
  until(()=>b.sp.yaw<=Math.PI/2+.156,-1)
  until(()=>b.sp.x>=1437)
  until(()=>b.sp.yaw<=.156,-1)
  until(()=>b.sp.s>=-430)
  check(high>5.09&&b.sp.h===0&&b.sp.visited.has(tiete.names[x===250?0:1])&&b.sp.visited.has(tiete.names[2]),'return')
  results.push([x,b.d,high])
 }
 check(!northAllowed(500,-1300)&&!northAllowed(1200,-880),'water')
 $('spStart').selectedIndex=9
 for(let percent=0;percent<=100;percent++){
  $('density').value=percent;reset()
  const count=cap=>Math.ceil(cap*percent/100)
  check(cars.length===count(35)+count(12)+count(10)+count(20),'density '+percent)
  check(cars.filter(c=>c.river?.north).length===count(10),'north density '+percent)
  check(cars.filter(c=>c.river&&!c.river.north).length===count(12),'west density '+percent)
 }
 const list=cars.filter(c=>c.river?.north)
 check(cars.length===77&&list.length===10,'fleet')
 let wraps=0,peak=0
 for(let i=0;i<120*210;i++){
  b.t+=1/120
  for(const c of list){
   const t=c.river.d,px=c.x,pz=c.z
   riverTraffic(c,1/120);spRelative(c)
   if(t>c.river.d)wraps++
   peak=Math.max(peak,Math.hypot(px-c.x,pz-c.z))
   check(northAllowed(c.across?c.at:c.track,c.across?c.track:c.at),'out of bounds')
   if(i%12===0)for(const other of list)if(other!==c)check(Math.hypot(c.x-other.x,c.z-other.z)>3.1,'traffic')
  }
 }
 check(wraps>=8&&peak<.19,'loops '+wraps+' '+peak)
 results.push([wraps,peak])
 for(const w of [4,5]){
  $('weather').selectedIndex=w
  hud();render()
  check($('info').textContent.includes('Marginal Tietê'),'hud')
  parkToggle();render();check(state==='overlook'&&$('parkNotice').textContent.includes('TIETÊ'),'overlook')
  parkToggle();render()
 }
 $('spStart').selectedIndex=10;reset()
 $('weather').selectedIndex=4
 const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info'),px=new Uint8Array(4)
 b.v=b.frontSpeed=b.rearSpeed=15;controls(0)
 const times=[]
 for(let i=-12;i<120;i++){
  const t=performance.now()
  advanceRide(1/60);if(i%4===0)hud()
  render();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
  if(i>=0)times.push(performance.now()-t)
 }
 check(state==='play'&&b.d>27&&gl.getError()===0&&!renderer.info.programs.some(p=>p.diagnostics?.runnable===false),'render')
 check(JSON.stringify(save)===progress,'save')
 results.push([gl.drawingBufferWidth,gl.drawingBufferHeight,ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),120000/times.reduce((a,x)=>a+x,0),times.sort((a,b)=>a-b)[113],b.d])
 return results
}
addEventListener('load',()=>{try{document.title='PASS '+JSON.stringify(testTiete())}catch(e){document.title='FAIL '+e.message}})

