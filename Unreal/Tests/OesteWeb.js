function testOeste(){
 const report=[]
 const check=(ok,name)=>{if(!ok)throw Error(name+' '+[state,b.sp.x,b.sp.s,b.t])}
 start();$('density').value=0;reset()
 atlasOpen();atlasCommand(3);check(b.sp.job&&b.sp.goal,'accept')
 const cash=save.cash
 render();check(!dropRing.visible,"cull");Object.assign(b.sp,{x:-700,s:-575});render();check(dropRing.visible,'marker')
 for(const [label,x,s] of itinerary){
  check(b.sp.goal.label===label&&Math.hypot(b.sp.goal.x-x,b.sp.goal.s-s)<1,'GPS '+label)
  Object.assign(b.sp,{x,s});hud()
  b.v=2;deliveryStep(2);check(!b.sp.job.hold,'rolling')
  b.v=0;deliveryStep(1.6)
 }
 deliveryStep(1.6);check(!b.sp.job&&save.cash===cash+450&&JSON.parse(localStorage.redline3).cash===save.cash,'single payment')
 atlasOpen();deliveryToggle();atlasOpen();deliveryToggle();check(!b.sp.job&&!b.sp.goal,'cancel')
 Object.assign(b.sp,{x:-700,s:-240,yaw:0})
 const wall=streetHit(new T.Vector3(-22.6,1,-22),.26)
 check(wall&&wall.x>0,'wall')
 Object.assign(b.sp,{x:229,s:-376,yaw:Math.PI/4,cross:{stage:'wait',elapsed:2,side:1}})
 b.v=16;crossStep(b.sp,1/120)
 check(b.sp.cross.stage==='wait'&&crossBrake(b.sp),'diagonal approach')
 for(const path of freightRoutes){
  const c={freight:{path,d:0},signal:{position:{}}}
  for(;c.freight.d<path.length;c.freight.d+=.5){
   freightPose(c)
   const x=c.across?c.at:c.track,s=c.across?c.track:c.at
   check(noveNext(b.sp,x,s)>=0,'offroad '+[x,s])
  }
 }
 const gl=renderer.getContext(),pixel=new Uint8Array(4)
 for(const density of [0,50,100])for(const rain of [0,1]){
  $('density').value=density;$('weather').selectedIndex=rain?1:4
  reset();wet=rain
  Object.assign(b.sp,{x:-700,s:-575,yaw:Math.PI})
  const fleet=cars.filter(c=>c.freight&&!c.city)
  check(!density?!cars.length:fleet.length>=2,'density')
  let contacts=0,stuck=0,signals=0,first=''
  const times=[]
  for(let i=0;i<480*30;i++){
   b.t+=1/30;spTraffic(1/30)
   check(state==='play','crash')
   if(i<132){
    const t=performance.now()
    hud();render();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
    if(i>=12)times.push(performance.now()-t)
   }
   for(const c of fleet){
    if(c.signal.visible)signals++
    c.waitTest=c.speed<.1?(c.waitTest||0)+1:0
    if(c.waitTest===30*30)stuck++
    if(i%3)continue
    for(const o of cars)if(o!==c&&Math.abs(c.elevation-o.elevation)<2){
     const dx=c.x-o.x,dz=c.z-o.z
     if(Math.abs(dx)>10||Math.abs(dz)>10)continue
     if([c,o].every(v=>{
      const a=v.obj.rotation.y,w=v===c?o:c,angle=w.heading-v.heading
      const u=Math.abs(Math.sin(angle)),t=Math.abs(Math.cos(angle))
      return Math.abs(dx*Math.cos(a)+dz*Math.sin(a))<v.halfWidth+t*w.halfWidth+u*w.l/2&&
       Math.abs(dz*Math.cos(a)-dx*Math.sin(a))<v.l/2+t*w.l/2+u*w.halfWidth
     })){
      contacts++;first||=[cars.indexOf(c),cars.indexOf(o),Math.round(c.at),Math.round(c.track),Math.round(b.t)].join('/')
     }
    }
   }
  }
  const laps=fleet.reduce((n,c)=>n+c.freight.laps,0)
  check(!density||signals&&laps,'turns')
  times.sort((a,b)=>a-b)
  report.push([density,rain,fleet.length,laps,contacts,stuck,first,+(120000/times.reduce((a,v)=>a+v,0)).toFixed(1),+times[113].toFixed(2)])
 }
 return report
}
addEventListener('load',()=>{try{document.title='PASS '+JSON.stringify(testOeste())}catch(e){document.title='FAIL '+e.message}})

