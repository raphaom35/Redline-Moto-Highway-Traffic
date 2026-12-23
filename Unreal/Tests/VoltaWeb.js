// Continuous control through the same gamepad report handler as a Bluetooth controller.
// No writes to position, heading, velocity, score, or job state during a ride.
function curvas(){
 const results=[]
 for(const km of [43])for(const rain of [0,1]){
  $('spStart').selectedIndex=15;$('density').value=30;$('weather').selectedIndex=4+rain;start();pad=directPad;wet=rain
  const gl=renderer.getContext(),pixel=new Uint8Array(4),samples=[]
  const stride=location.hash==='#continuo'?4:30
  let ticks=0
  render()
  const q=b.sp
  const nodes=[[1224.25,283],[853,283],[853,108],[1224.25,108],[1224.25,153]]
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
    const speed=km/3.6
    const red=i<2&&remaining>=19&&jkLight(q.jk?.stage||0,i===1)!==2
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
    if(++ticks%stride===0){
     const t=performance.now()
     hud();render();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
     samples.push(performance.now()-t)
    }
    peak=Math.max(peak,Math.abs(q.yaw-prev))
    if(state!=='play')break
   }
   if(!done)throw Error('route '+JSON.stringify([i,rain,state,q.x,q.s,q.yaw,b.v,b.t]))
   last=point
  }
  if(!q.finishedLap||q.lap||Math.hypot(q.x-1224.25,q.s-148)>4||gl.getError()!==0)throw Error('finish')
  samples.sort((a,b)=>a-b)
  results.push([rain,Math.round(b.d),Math.round(b.t),samples.length,+(samples.length*1000/samples.reduce((a,b)=>a+b,0)).toFixed(1),+samples[Math.ceil(samples.length*.95)-1].toFixed(2)])
 }
 return results
}
addEventListener('load',()=>{try{document.title='PASS '+JSON.stringify(curvas())}catch(e){document.title='FAIL '+e.message}})
