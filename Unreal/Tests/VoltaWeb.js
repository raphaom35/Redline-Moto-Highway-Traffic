// Continuous control through the same gamepad report handler as a Bluetooth controller.
// No writes to position, heading, velocity, score, or job state during a ride.
function curvas(){
 const results=[],pinLap=location.search==='?pinheiros'
 if(pinLap){
  $('spStart').selectedIndex=16;start()
  const q=b.sp
  atlasOpen();atlasCommand('Escape')
  if(q.lap?.gates!==pinGates)throw Error('map pause')
  atlasOpen();atlasCommand('Delete')
  if(q.goal||q.lap)throw Error('cancel')
  startLap(q,true);atlasOpen();deliveryToggle()
  if(!q.job||q.lap)throw Error('job priority')
  atlasOpen();deliveryToggle()
  if(q.job||q.goal)throw Error('job cancel')
  startLap(q,true);atlasOpen();atlasCommand('ArrowRight');atlasCommand('Enter')
  if(!q.goal||q.lap)throw Error('manual GPS')
 }
 for(const km of [43])for(const rain of [0,1]){
  $('spStart').selectedIndex=pinLap?16:15;$('density').value=30;$('weather').selectedIndex=4+rain;start();pad=directPad;wet=rain
  const gl=renderer.getContext(),pixel=new Uint8Array(4),samples=[]
  const stride=location.hash==='#continuo'?4:30
  let ticks=0,worst=[0],count=0,ms=0
  render()
  const q=b.sp
  let progress=0
  const nodes=pinLap?[[1224.25,276],[1646,276],[1646,4],[1226,4],[1226,110],[1226,153]]:[[1224.25,283],[1224.25,503],[853,503],[853,283],[853,108],[1223,108],[1223,153]]
  const packet=new Uint8Array(64)
  let last=[q.x,q.s],peak=0,entry=0,corner=0
  for(const [i,point] of nodes.entries()){
   const [x,s]=point,len=Math.hypot(x-last[0],s-last[1]),u=(x-last[0])/len,v=(s-last[1])/len
   let done=false
   for(let frame=0;frame<40000;frame++){
    const dx=x-q.x,ds=s-q.s
    const remaining=dx*u+ds*v
    if(remaining<5.25){done=true;break}
    if(!i&&remaining<45&&!entry)entry=b.v*3.6
    const speed=pinLap&&i===4&&q.s<25?4.4:!pinLap&&i===6&&q.s<119?5:km/3.6
    const red=(pinLap?i===0||i===4:i<6)&&remaining>=19&&jkLight(signalAt(q,x,s).stage,i===2||i===5)!==2
    const target=red?Math.min(speed,Math.sqrt(Math.max(0,remaining-22)*6)):Math.min(speed,Math.sqrt(Math.max(0,remaining-6)*4+26))
    if(!i&&remaining<7&&!corner)corner=b.v*3.6
    const look=Math.max(5,Math.min(16,b.v*1.28))
    const desired=Math.atan2(dx-u*(remaining-look),ds-v*(remaining-look))
    const err=Math.atan2(Math.sin(desired-q.yaw),Math.cos(desired-q.yaw))
    const stick=clamp(err*1.75-b.lean*.35,-1,1)
    const gas=red&&remaining<23?0:clamp(.101+(target-b.v)*.35)
    const brake=red&&remaining<23?.68:clamp((b.v-target)*.27)
    packet.set([0,Math.round(127.5*(1+stick)),128,128,128,Math.round(255*brake),Math.round(255*gas),0,8])
    onInput({reportId:49,data:new DataView(packet.buffer)})
    const prev=q.yaw
    step(1/120)
    if(q.lap){if(q.lap.index<progress||q.lap.index>progress+1||q.goal.label!==q.lap.gates[q.lap.index][0])throw Error("gate");progress=q.lap.index}
    if(++ticks%stride===0){
     const t=performance.now()
     const prevProbe=probeAt;hud();render();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
     const cost=performance.now()-t
     samples.push(cost)
     if(probeAt!==prevProbe){count++;ms+=cost}
     if(cost>worst[0])worst=[+cost.toFixed(1),Math.round(q.x),Math.round(q.s),probeAt!==prevProbe]
    }
    peak=Math.max(peak,Math.abs(q.yaw-prev))
    if(state!=='play')break
   }
   if(!done)throw Error('route '+JSON.stringify([i,rain,state,q.x,q.s,q.yaw,b.v,b.t,cars.filter(c=>Math.hypot(c.x,c.z)<12).map(c=>[c.x,c.z,c.l,c.at,c.track])]))
   last=point
  }
  if(progress!==(pinLap?5:3)||!q.finishedLap||q.lap||Math.hypot(q.x-1224.25,q.s-148)>4||gl.getError()!==0)throw Error('finish')
  samples.sort((a,b)=>a-b)
  results.push([rain,Math.round(b.d),Math.round(b.t),samples.length,+(samples.length*1000/samples.reduce((a,b)=>a+b,0)).toFixed(1),+samples[Math.ceil(samples.length*.95)-1].toFixed(2),worst,count,+(ms/count).toFixed(1),gl.drawingBufferWidth,gl.drawingBufferHeight])
 }
 return results
}
addEventListener('load',()=>{try{document.title='PASS '+JSON.stringify(curvas())}catch(e){document.title='FAIL '+e.message}})
