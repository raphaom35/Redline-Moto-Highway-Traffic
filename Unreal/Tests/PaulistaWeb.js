function testSP(){
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 const progress=JSON.stringify(save)
 start()
 check(mode===7&&b.sp,'start')
 const names=new Set()
 for(const x of paulista.x)for(let s=0;s<=708;s++){
  check(spAllowed(x,s),'broken avenue')
  names.add(spStreet(x,s))
 }
 for(const s of paulista.s)for(let x=-180;x<=370;x++){
  check(spAllowed(x,s),'broken cross street')
  names.add(spStreet(x,s))
 }
 check(names.size===9&&!spAllowed(46,52),'street names or block')
 const results=[]
 $('density').value=0;pad=directPad;
for(const x of [-1,1]){
 reset();b.sp.s=175;b.v=b.frontSpeed=b.rearSpeed=8;
 for(let i=0;i<460&&state==='play';i++){
 const bytes=new Uint8Array(64);bytes.set([0,Math.abs(b.sp.yaw)<1.415?(x===1?255:0):128,128,128,128,0,40,0,8]);onInput({reportId:49,data:new DataView(bytes.buffer)});step(1/120)}
 check(state==="play"&&Math.abs(b.sp.yaw-x*Math.PI/2)<.02&&spStreet(b.sp.x,b.sp.s)==="R. Augusta","turn");results.push([b.sp.x,b.sp.s,b.sp.yaw,b.v,state])}

 hud();render()
 check(!$('spMap').hidden&&paulista.group.visible,'map')
 const bytes=new Uint8Array(64);bytes.set([0,128,128,128,128,0,0,0,8]);onInput({reportId:49,data:new DataView(bytes.buffer)})
 reset();b.sp.x=96;b.sp.s=717.9;b.v=b.frontSpeed=b.rearSpeed=3
 for(let i=0;i<8;i++)step(1/120)
 check(Math.cos(b.sp.yaw)>.98&&state==='play'&&b.sp.s<=718,'boundary')
 for(const speed of [3,26])for(const angle of [.28,Math.PI/2]){
  for(const [x,s] of [[1229.999,175],[105.999,100],[9.999,-150],[1659.999,260],[1459.999,-840]]){
   reset();Object.assign(b.sp,{x,s,yaw:angle});b.v=speed
   for(let i=0;i<150;i++){
    const q=b.sp,prev=q.yaw
    spDrive(1/120,0,2,0)
    check(state==='play'&&Math.abs(prev-q.yaw)<.016&&noveNext(q,q.x,q.s)>=0,'slide '+x)
   }
   check(b.sp.s>s&&b.v>0&&b.v<speed,'recovery '+x)
  }
 }
 for(const [x,s,express,lower,yaw=0] of [[1550,9.999,false,false],[859.999,-1290,false,false,Math.PI/2],[660,maioS(660)+12.099,true,false],[50,323.649,false,true]]){
  reset();Object.assign(b.sp,{x,s,yaw,express,lower});b.v=18
  spDrive(1/120,0,2,0)
  check(state==='fall','barrier '+x)
  state='play'
 }
 $('density').value=100;reset()
 let stops=0,overlaps=0,first='',red=0
 check(cars.length===77&&cars.filter(c=>c.river&&!c.river.north).length===12,'density')
 for(let t=0;t<120*60;t++){
  const previous=cars.map(c=>c.at)
  step(1/120)
  for(const [i,c] of cars.entries()){
   if(!c.city&&!c.freight&&!c.aurora&&!c.park&&!c.loop&&!c.river){
    const coords=c.across?paulista.x:paulista.s
    for(const side of [-1,1])if(closedGridEnd(c,side)){
     const edge=side>0?coords[3]:coords[0]
     check((c.at-edge)*side+c.l/2<11,'blocked end '+i+' '+c.at)
    }
    if(Math.abs(previous[i]-c.at)>100)check(Math.hypot(c.x,c.z)>460,'visible spawn')
   }
   // Plaza cars never cross the Paulista signal grid.
   if(c.freight&&(c.freight.path!==freightRoutes[0]||c.freight.leg!==0)||c.aurora||c.river||c.park||spPhase(c.across)!==0||Math.abs(previous[i]-c.at)>2)continue
   const crossings=c.across?(c.loop?.leg===0?[-180,370]:paulista.x):Math.abs(c.track-48)>180?[0,188,314,440,708]:paulista.s
   for(const k of crossings){
    const stop=k-c.dir*(16+c.l/2)
    if((stop-previous[i])*c.dir>0&&(stop-c.at)*c.dir<=0){red++;if(!first)first=['red',i,k,b.t,c.at]}
   }
  }
  if(state!=='play')throw Error('crash '+t)
  if(t%12)continue
  if(cars.some(c=>c.brake.visible&&c.speed<.5))stops++
  for(const [i,c] of cars.entries()){
   for(let j=0;j<i;j++){
    const a=cars[j]
    const w=v=>v.across?v.l/2:v.halfWidth
    const h=v=>v.across?v.halfWidth:v.l/2
    if(Math.abs(c.level-a.level)<3.4&&Math.abs(c.x-a.x)<w(c)+w(a)&&Math.abs(c.z-a.z)<h(c)+h(a)){
     overlaps++;if(!first)first=[i,j,t/120,c.at,a.at]
    }
   }
  }
 }
 results.push([stops,overlaps,first,red])
 check(overlaps===0&&red===0,'overlap or red '+JSON.stringify(results))
 check(stops>0,'no stops')
 for(const weather of [0,4,5]){
  $('weather').selectedIndex=weather
  for(const heading of [0,1.57,-1.57,3.14]){
   b.sp.yaw=heading;cars.forEach(spRelative);render()
   check(renderer.getContext().getError()===0,'gl '+weather)
  }
 }
 $('mode').selectedIndex=2;reset();hud();render()
 check(!b.sp&&!paulista.group.visible&&$('spMap').hidden&&road.geometry===paulista.coastPlane,'coast')
 $('mode').selectedIndex=7;reset();hud();render()
 check(b.sp&&paulista.group.visible&&road.geometry===paulista.plane,'reload')
 check(progress===JSON.stringify(save),'save')
 $('weather').selectedIndex=4
 const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info'),px=new Uint8Array(4)
 b.v=b.frontSpeed=b.rearSpeed=12
 bytes[6]=85
 onInput({reportId:49,data:new DataView(bytes.buffer)})
 const times=[]
 for(let frame=-12;frame<120;frame++){
  const begin=performance.now()
  advanceRide(1/60)
  if(frame%4===0)hud()
  render()
  gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
  if(frame>=0)times.push(performance.now()-begin)
 }
 check(state==='play'&&b.d>20,'progress')
 results.push([gl.drawingBufferWidth,gl.drawingBufferHeight,ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),120000/times.reduce((a,x)=>a+x,0),times.sort((a,b)=>a-b)[113],b.d])
 check(!renderer.info.programs.some(p=>p.diagnostics?.runnable===false),'shaders')
 return results
}
addEventListener("load",()=>{try{document.title="PASS "+JSON.stringify(testSP())}catch(e){document.title="FAIL "+e.message}})

