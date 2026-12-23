function jardinsTest(){
 const check=(ok,label)=>{if(!ok)throw Error(label)}
 start()
 check(mode===7&&b.sp.x===1224.25&&b.sp.s===148,'default')
 check(cars.filter(c=>c.city&&Math.hypot(c.x,c.z)<95).length>=2,'visible')
 const results=[]
 for(const id of [0,1,2,3]){
  $('quality').selectedIndex=id;resize();render()
  check(renderer.shadowMap.enabled===(id!==0),'shadows')
 }
 $('quality').selectedIndex=2;resize()
 for(const density of [0,50,100]){
  $('density').value=density;reset()
  check(cars.filter(c=>c.city).length===density/5,'fleet')
 }
 makeAtlas()
 for(const [name,x,s] of atlas.places.slice(-5))check(Number.isFinite(directions(b.sp,{x,s}).length),name)
 for(const list of cityPaths)for(const path of list){
  const c={freight:{path,d:0},signal:{position:{}}}
  for(;c.freight.d<path.length;c.freight.d+=.5){
   freightPose(c)
   const x=c.across?c.at:c.track,s=c.across?c.track:c.at
   check(noveNext(b.sp,x,s)>=0,'road '+x+' '+s)
  }
 }
 const q=b.sp,city=cars.filter(c=>c.city)
 Object.assign(q,{x:1226,s:406,yaw:0})
 let overlap=0,first='',stuck=0
 for(let i=0;i<240*30;i++){
  b.t+=1/30
  spTraffic(1/30)
  check(state==='play','bike contact')
  for(const c of city){
   c.idle=c.speed<.1?(c.idle||0)+1:0
   if(c.idle===900)stuck++
   if(i%3)continue
   for(const o of city)if(o!==c&&Math.hypot(o.x-c.x,o.z-c.z)<(o.l+c.l)/2+1){
    const dx=c.x-o.x,dz=c.z-o.z
    if([c,o].every(v=>{
     const a=v.obj.rotation.y,w=v===c?o:c,angle=w.heading-v.heading
     const u=Math.abs(Math.sin(angle)),t=Math.abs(Math.cos(angle))
     return Math.abs(dx*Math.cos(a)+dz*Math.sin(a))<v.halfWidth+t*w.halfWidth+u*w.l/2&&
      Math.abs(dz*Math.cos(a)-dx*Math.sin(a))<v.l/2+t*w.l/2+u*w.halfWidth
    })){
     overlap++;first||=[city.indexOf(c),city.indexOf(o),Math.round(c.at),Math.round(c.track),Math.round(b.t)].join('/')
    }
   }
  }
 }
 const detours=city.reduce((n,c)=>n+c.city.bypasses,0)
 check(detours>0,'no bypass')
 check(!overlap&&!stuck,'conflict '+[overlap,stuck,first])
 results.push([detours,overlap,stuck,first])
 const gl=renderer.getContext(),pixel=new Uint8Array(4)
 for(const w of [4,5]){
  $('weather').selectedIndex=w
  for(let run=0;run<3;run++){
   reset()
   const times=[]
   for(let i=-12;i<120;i++){
    const t=performance.now()
    advanceRide(1/60);if(i%4===0)hud()
    render();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
    if(i>=0)times.push(performance.now()-t)
   }
   check(state==='play'&&gl.getError()===0&&!renderer.info.programs.some(p=>p.diagnostics?.runnable===false),'render')
   times.sort((a,b)=>a-b)
   results.push([w,+(120000/times.reduce((a,v)=>a+v,0)).toFixed(1),+times[113].toFixed(2)])
  }
 }
 return results
}
addEventListener('load',()=>{try{document.title='PASS '+JSON.stringify(jardinsTest())}catch(e){document.title='FAIL '+e.message}})
