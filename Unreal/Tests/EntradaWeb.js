// Continuous control through the same gamepad report handler as a Bluetooth controller.
// No writes to position, heading, velocity, score, or job state during a ride.
function curvas(){
 const results=[]
 for(const at of [jardins.cidade,jardins.jk])for(const km of [15,30,50])for(const side of [-1,1])for(const rain of [0,1]){
  $('density').value=0;start();pad=directPad;wet=rain
  const q=b.sp
  q.s+=at-jardins.cidade
  const nodes=[[1224.25,at],[1224.25+side*152,at]]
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
    const red=i===0&&remaining>=19&&jkLight(signalAt(q,1220,at).stage,false)!==2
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
    peak=Math.max(peak,Math.abs(q.yaw-prev))
    if(state!=='play')break
   }
   if(!done)throw Error('route '+JSON.stringify([i,rain,state,q.x,q.s,q.yaw,b.v,b.t]))
   last=point
  }
  if(peak>.018||Math.abs(q.s-at)>3)throw Error('curve '+peak+' '+q.s)
  if(Math.abs(entry-km)>2)throw Error('approach '+entry)
  results.push([side,rain,Math.round(entry),Math.round(corner)])
 }
 return results
}
addEventListener('load',()=>{try{document.title='PASS '+JSON.stringify(curvas())}catch(e){document.title='FAIL '+e.message}})
