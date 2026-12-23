addEventListener('load',()=>{
 try{
  $('density').value=60;start()
  const gl=renderer.getContext(),check=(ok,label)=>{if(!ok)throw Error(label)}
  for(const w of [4,5]){
   $('weather').selectedIndex=w;state='play';reset()
   const c=cars.find(v=>v.city&&Math.abs(v.level)<.1)
   check(c,'car')
   const q=b.sp
   Object.assign(q,{x:c.across?c.at:c.track,s:c.across?c.track:c.at,yaw:c.heading})
   q.x-=Math.sin(q.yaw)*(c.l*.5+2);q.s-=Math.cos(q.yaw)*(c.l*.5+2)
   b.v=b.frontSpeed=b.rearSpeed=26
   for(let i=0;i<90&&state==='play';i++)step(1/120)
   check(state==='fall'&&contact===c,'impact '+[state,c.x,c.z])
   for(let i=0;i<120;i++){fallStep(1/120);if(i%15===0)render()}
   check(!gl.getError()&&Number.isFinite(fallTime)&&fallTime>.9,'fall')
  }
  document.title='PASS car contact and fall, dry and wet'
 }catch(e){document.title='FAIL '+e.message}
})
