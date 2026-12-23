function testRiver(){
 const check=(ok,msg)=>{if(!ok)throw Error(msg+' '+JSON.stringify([state,b.sp?.x,b.sp?.s,b.sp?.yaw,b.sp?.h]))}
 const progress=JSON.stringify(save),results=[]
 start()
 check(mode===7&&b.sp.x===410,'hash')
 $('density').value=0;pad=directPad
 const bytes=new Uint8Array(64)
 function controls(x){
  bytes.set([0,Math.round(127.5*(1+x)),128,128,128,0,55,0,8])
  onInput({reportId:49,data:new DataView(bytes.buffer)})
 }
 let high=0
 function until(condition,steer=0){
  controls(steer)
  let steps=28000
  while(!condition()&&steps-->0){
   b.v=b.frontSpeed=b.rearSpeed=8
   step(1/120)
   high=Math.max(high,b.sp.h)
   check(state==='play','drive')
  }
  check(condition(),'timeout')
 }
 for(const sign of [1,-1]){
  reset()
  Object.assign(b.sp,{x:330,s:-4,yaw:Math.PI/2})
  until(()=>b.sp.x>=1637)
  until(()=>sign*(b.sp.yaw-Math.PI/2)<=-1.415,-sign)
  until(()=>sign*b.sp.s>=Math.abs(pin.crossings[sign+1])-13)
  until(()=>sign*(b.sp.yaw-Math.PI/2)<=-Math.PI+.156,-sign)
  until(()=>b.sp.x<=1463)
  until(()=>sign*(b.sp.yaw-Math.PI/2)<=-Math.PI*1.5+.156,-sign)
  until(()=>sign*b.sp.s<=13)
  until(()=>sign*(b.sp.yaw-Math.PI/2)>=-Math.PI-.156,sign)
  until(()=>b.sp.x<=355)
  check(high>4.19&&b.d>2430+2*Math.abs(pin.crossings[sign+1])&&b.sp.h===0&&b.sp.visited.has(pin.names[sign+1]),'return')
  results.push([sign,b.d,high])
 }
 check(!pinAllowed(1550,20)&&pinAllowed(1550,jardins.cidade)&&!pinAllowed(1550,jardins.jk)&&!pinAllowed(1600,400)&&!pinAllowed(1440,511),'water')
 for(let x=380.1;x<=1650;x+=.25)check(pinAllowed(x,0),'gap')
 $('spStart').selectedIndex=6;$('density').value=100;reset()
 const river=cars.filter(c=>c.river&&!c.river.north)
 check(cars.length===77&&river.length===12&&river.filter(c=>c.river.feeder).length===4,'fleet')
 let wraps=0,peak=0
 for(let i=0;i<120*210;i++){
  b.t+=1/120
  for(const c of river){
   const t=c.river.d,px=c.x,pz=c.z
   riverTraffic(c,1/120);spRelative(c)
   if(t>c.river.d)wraps++
   peak=Math.max(peak,Math.hypot(px-c.x,pz-c.z))
   check(pinAllowed(c.across?c.at:c.track,c.across?c.track:c.at),'out of bounds')
   if(i%12===0)for(const other of river)if(other!==c)check(Math.hypot(c.x-other.x,c.z-other.z)>3.1,'traffic')
  }
 }
 check(wraps>=10&&peak<.17,'loops '+wraps+' '+peak)
 results.push([wraps,peak])
 for(const w of [4,5]){
  $('weather').selectedIndex=w
  hud();render()
  check($('info').textContent.includes('Marginal Pinheiros'),'hud')
  parkToggle();render();check(state==='overlook'&&$('parkNotice').textContent.includes('PINHEIROS'),'overlook')
  parkToggle();render()
 }
 $('spStart').selectedIndex=7;reset()
 check(b.sp.x===1422&&b.sp.h===0,'bridge spawn')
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
addEventListener('load',()=>{try{document.title='PASS '+JSON.stringify(testRiver())}catch(e){document.title='FAIL '+e.message}})
