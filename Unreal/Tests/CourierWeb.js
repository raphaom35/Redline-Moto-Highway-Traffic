// Continuous control through the same gamepad report handler as a Bluetooth controller.
// No writes to position, heading, velocity, score, or job state during a ride.
function courier(){
 const results=[]
 for(const rain of [0,1]){
  $('density').value=0;start();pad=directPad;wet=rain
  const q=b.sp,startCash=save.cash
  const nodes=[[-700,-640,1],[-470,-640],[-470,188],[-595,188,1],[-700,188],[-700,-640],[395,-640],[395,-440,1],[540,-440],[540,-960],[250,-960],[250,-1170,1]]
  const packet=new Uint8Array(64)
  let last=[q.x,q.s],stops=0
  for(const [i,point] of nodes.entries()){
   const [x,s,stop]=point,len=Math.hypot(x-last[0],s-last[1]),u=(x-last[0])/len,v=(s-last[1])/len
   let done=false
   for(let frame=0;frame<40000;frame++){
    const dx=x-q.x,ds=s-q.s
    const remaining=dx*u+ds*v
    if(!stop&&remaining<5.25){done=true;break}
    const waiting=stop&&Math.hypot(dx,ds)<5.6
    const target=waiting?0:Math.min(12,Math.sqrt(Math.max(0,remaining-3)*4+(stop?0:25)))
    const look=Math.max(5,Math.min(16,b.v*1.28))
    const desired=Math.atan2(dx-u*(remaining-look),ds-v*(remaining-look))
    const err=Math.atan2(Math.sin(desired-q.yaw),Math.cos(desired-q.yaw))
    const stick=waiting?0:clamp(err*1.75-b.lean*.35,-1,1)
    const gas=waiting?0:clamp(.17+(target-b.v)*.35)
    const brake=waiting?.65:clamp((b.v-target)*.27)
    packet.set([0,Math.round(127.5*(1+stick)),128,128,128,Math.round(255*brake),Math.round(255*gas),0,8])
    onInput({reportId:49,data:new DataView(packet.buffer)})
    step(1/120)
    if(state!=='play')break
    if(stop&&(!q.job||q.job.index>stops)){done=true;stops++;break}
   }
   if(!done)throw Error('route '+JSON.stringify([i,rain,state,q.x,q.s,q.yaw,b.v,b.t]))
   last=point
  }
  if(stops!==4||q.job||save.cash!==startCash+450)throw Error('payment')
  results.push([rain,Math.round(b.d),Math.round(b.t),stops,save.cash-startCash])
 }
 return results
}
addEventListener('load',()=>{try{document.title='PASS '+JSON.stringify(courier())}catch(e){document.title='FAIL '+e.message}})
