addEventListener('load',()=>{
 try{
 start();$('density').value=0;pad=directPad
 const rows=[]
 for(const rain of [0,1])for(const percent of [25,50,100])for(const startSpeed of [0,40]){
  reset();wet=rain
  Object.assign(b.sp,{x:300,s:-1198,yaw:Math.PI/2})
  b.v=b.rearSpeed=b.frontSpeed=startSpeed/3.6
  const bytes=new Uint8Array(64)
  bytes.set([0,128,128,128,128,0,Math.round(percent*2.55),0,8])
  onInput({reportId:49,data:new DataView(bytes.buffer)})
  let tc=0
  const target=startSpeed?80:60
  while(b.t<40&&b.v*3.6<target){
   step(1/120)
   if(b.tcActive)tc++
   if(state!=='play'||!Number.isFinite(b.v))throw Error('invalid run '+state)
  }
  rows.push([rain,percent,startSpeed,b.v*3.6>=target?+b.t.toFixed(2):null,+(b.v*3.6).toFixed(1),tc])
 }
 if(rows.some(row=>row[3]==null)||!rows[10][5]||rows[0][3]>15||rows[1][3]>13)throw Error('traction or acceleration')
 for(const rain of [0,1]){
  const pickup=[0,.48].map(lean=>{
   reset();wet=rain;b.v=b.rearSpeed=b.frontSpeed=14;b.lean=lean
   integrateBike(1/120,0,.5,0,0,0)
   return b.throttle
  })
  if(!(pickup[0]>pickup[1]&&pickup[1]>0))throw Error('corner pickup')
 }
 document.title='PASS '+JSON.stringify(rows)
 }catch(e){document.title='FAIL '+e.message}
})
