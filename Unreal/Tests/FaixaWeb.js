addEventListener('load',()=>{
 try{
  const check=(ok,label)=>{if(!ok)throw Error(label)}
  $('density').value=0;start()
  const q=b.sp
  let approaches=0,blocked=0
  for(const at of jkStreets)for(const axis of jkAxes){
   const stripe=at-13,g=signalAt(q,axis,at)
   Object.assign(q,{x:axis+4,s:stripe-52,yaw:0})
   const car={city:{},across:false,track:axis+6,at:stripe,l:4.6,speed:0}
   cars.push(car)
   Object.assign(g,{stage:5,side:1,time:1.98,cycles:0})
   for(let i=0;i<245;i++){
    jkStep(q,1/30)
    check(g.stage!==6,'occupied '+axis+' '+at)
   }
   check(g.stage===5&&g.retries>0,'retry')
   check(junctions(q).some(o=>o!==g&&o.stage!==g.stage),'local clock')
   cars.pop()
   for(const dir of [-1,1]){
    b.v=8
    Object.assign(q,{x:axis+4*dir,s:stripe-10*dir,yaw:dir>0?0:Math.PI})
    Object.assign(g,{stage:5,time:2.01,side:1,cycles:0})
    jkStep(q,1/30)
    check(g.stage===5,'approach')
    g.stage=6
    check(jkBrake(q),'braking')
    q.yaw+=Math.PI;check(!jkBrake(q),'departure')
    approaches++
   }
   q.s=stripe;b.v=0;g.stage=5;g.time=2
   jkStep(q,1/30);check(g.stage===5,'parked bike')
   q.s=stripe-26
   jkStep(q,1/30);check(g.stage===6,'clear')
   blocked++
  }
  $('density').value=100;reset()
  const flows=new Set(),turns=new Set()
  for(let i=0;i<180*30;i++){
   b.t+=1/30;spTraffic(1/30)
   for(const c of cars)if(c.city&&c.across){
    const at=jkStreets.find(x=>Math.abs(x-c.track)<=8)
    if(!at)continue
    if(Math.abs(c.at-1050)<6)flows.add(at+'/'+c.dir)
    if(c.signal.visible&&c.freight.remaining<16)turns.add(at+'/'+c.dir)
   }
  }
  check(flows.size===6&&turns.size===6,'flows '+[...flows]+' turns '+[...turns])
  document.title='PASS '+JSON.stringify([approaches,blocked,[...flows],[...turns]])
 }catch(error){document.title='FAIL '+error.message}
})
