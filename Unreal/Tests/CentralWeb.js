function centralTest(){
 const rows=[]
 function check(ok,name){
  if(!ok)throw Error(name+' '+JSON.stringify([state,b.sp.x,b.sp.s,b.sp.yaw,b.v,b.t]))
 }
 start()
 check(b.sp.x===-635,'start')
 $('density').value=0
 pad=directPad
 const packet=new Uint8Array(64)
 function control(steer,r2=.22){
  packet.set([0,Math.round(127.5*(1+steer)),128,128,128,0,Math.round(255*r2),0,8])
  onInput({reportId:49,data:new DataView(packet.buffer)})
 }
 for(const rain of [0,1]){
  reset();wet=rain
  const q=b.sp
  function until(test,steer=0){
   control(steer)
   let n=24000
   while(!test()&&n-->0){
    b.v=b.frontSpeed=b.rearSpeed=8
    step(1/120)
    check(state==='play','impact')
   }
   check(test(),'timeout')
  }
  until(()=>q.x>=-13)
  until(()=>q.yaw>=Math.PI-.156,1)
  until(()=>q.s<=-227)
  until(()=>q.yaw<=Math.PI/2+.156,-1)
  until(()=>q.x>=527)
  until(()=>q.yaw>=Math.PI-.156,1)
  until(()=>q.s<=-427)
  until(()=>q.yaw<=Math.PI/2+.156,-1)
  until(()=>q.x>=837)
  check(q.visited.has('Pátio Aurora')&&q.visited.has('Av. Paulista'),'visits '+[...q.visited])
  until(()=>q.yaw>=Math.PI-.156,1)
  until(()=>q.s<=-1200)
  rows.push([rain,Math.round(b.d),Math.round(q.x)])
  reset();wet=rain
  Object.assign(b.sp,{x:395,s:-550,yaw:0})
  b.v=b.frontSpeed=b.rearSpeed=9
  control(.78,.18)
  for(let i=0;i<90;i++)step(1/120)
  const lean=b.lean,v=b.v
  control(0,.66)
  for(let i=0;i<180;i++)step(1/120)
  check(state==='play'&&lean>.18&&Math.abs(b.lean)<.01&&b.v>v+3,'exit')
  rows.push([+lean.toFixed(3),+(v*3.6).toFixed(1),+(b.v*3.6).toFixed(1)])
 }
 $('density').value=100;reset();wet=0
 let stops=0,walks=0,turns=0
 for(let i=0;i<180*120;i++){
  b.t+=1/120
  spTraffic(1/120)
  check(state==='play','traffic')
  if(b.sp.cross.stage==='walk'){
   walks++
   for(const c of cars)if(c.aurora&&!c.across&&c.track<270){
    const d=Math.abs(c.at-crossingS)-c.l/2
    check(d>3,'crossing')
    if(d<10&&c.speed<.2)stops++
   }
  }
  if(cars.some(c=>c.aurora?.turn))turns++
 }
 check(walks&&stops&&turns,'yield '+stops)
 rows.push([walks,stops,turns])
 Object.assign(b.sp,{x:-595,s:188})
 save.cash=0
 dealerOpen();dealerCommand(14);dealerCommand(0)
 check(state==='dealer'&&save.cash===0&&!save.owned.includes(1),'funds')
 dealerCommand(1);save.cash=1000
 dealerOpen();dealerCommand(14);render();dealerCommand(0)
 check(preview17&&preview17.userData.choice===1,'preview')
 check(state==='dealer'&&save.cash===1000,'confirm')
 dealerCommand(0)
 check(state==='play'&&save.cash===100&&JSON.parse(localStorage.redline3).model===1&&b.sp.x===-595,'purchase')
 dealerOpen();dealerCommand(0);check(save.cash===100,'double pay')
 const car=cars[0]
 Object.assign(car,{x:0,z:0,elevation:0,halfWidth:.9,l:5,h:1.5})
 car.obj.rotation.y=Math.PI/2
 const hit=carFace(car,new T.Vector3(1.6,.5,.91),.1)
 check(hit&&hit.z>.99&&Math.abs(hit.depth-.09)<.001,'oriented contact')
 const joint={pos:new T.Vector3(1.6,.5,.91),r:.1}
 const nearby=cars;cars=[car];contactJoint(joint);cars=nearby
 check(Math.abs(joint.pos.z-1)<.001,'joint')
 check(!preview17,'preview release')
 return rows
}
addEventListener('load',()=>{try{document.title='PASS '+JSON.stringify(centralTest())}catch(e){document.title='FAIL '+e.message}})
