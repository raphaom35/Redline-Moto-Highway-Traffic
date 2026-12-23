function jardinsTest(){
 const check=(ok,label)=>{if(!ok)throw Error(label)}
 start()
 check(mode===7&&b.sp.x===1224.25&&b.sp.s===148,'default')
 check(cars.filter(c=>c.city&&Math.hypot(c.x,c.z)<95).length>=2,'visible')
 const results=[]
 $('density').value=100
 for(const rain of [0,1])for(const station of [406,356,203,202]){
 reset();wet=rain
 const q=b.sp,city=cars.filter(c=>c.city)
 Object.assign(q,{x:station===406?1226:station===356?856:station===203?1214:844,s:station,yaw:0})
 let overlap=0,first='',stuck=0
 for(let i=0;i<240*30;i++){
  b.t+=1/30
  spTraffic(1/30)
  if(junctions(q).some(g=>g.stage===6&&!jkClear(q,g)))throw Error('crossing '+JSON.stringify([i,station,q.signals,city.filter(c=>Math.abs((c.across?c.track:c.at)-267)<10).map(c=>[Math.round(c.track),Math.round(c.at),c.l,c.speed,c.freight.leg])]))
  check(state==='play','bike contact')
  for(const c of city){
   c.idle=c.speed<.1?(c.idle||0)+1:0
   if(c.idle===900){stuck++;first+=JSON.stringify([station,city.indexOf(c),Math.round(c.at),Math.round(c.track),Math.round(b.t),signalAt(q,q.x,q.s).stage,Math.round(c.city.stop)])}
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
 if(station>300)check(detours>0,'no bypass')
 check(junctions(q).every(g=>g.cycles>=4)&& !overlap&&!stuck,'conflict '+[overlap,stuck,first])
 results.push([detours,overlap,stuck,first])
 }
 return results
}
addEventListener('load',()=>{try{document.title='PASS '+JSON.stringify(jardinsTest())}catch(e){document.title='FAIL '+e.message}})
