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
 for(const density of [0,50,100])for(const rain of [0,1]){
  $('density').value=density
  reset();wet=rain
  const q=b.sp
  q.s=185
  function until(test,steer=0){
   control(steer)
   let n=24000
   while(!test()&&n-->0){
    b.v=b.frontSpeed=b.rearSpeed=8
    step(1/120)
    check(state==='play','impact '+density+' '+rain+' '+cars.indexOf(contact))
   }
   check(test(),'timeout')
  }
  until(()=>q.x>=-13)
  until(()=>q.yaw>=Math.PI-.156,1)
  until(()=>q.s<=-236)
  until(()=>q.yaw<=Math.PI/2+.156,-1)
  until(()=>q.x>=527)
  until(()=>q.yaw>=Math.PI-.156,1)
  until(()=>q.s<=-433)
  until(()=>q.yaw<=Math.PI/2+.156,-1)
  until(()=>q.x>=837)
  check(q.visited.has('Pátio Aurora')&&q.visited.has('Av. Paulista'),'visits '+[...q.visited])
  until(()=>q.yaw>=Math.PI-.156,1)
  until(()=>q.s<=-1200)
  rows.push([density,rain,Math.round(b.d),Math.round(q.x)])

 }
 return rows
}
addEventListener('load',()=>{try{document.title='PASS '+JSON.stringify(centralTest())}catch(e){document.title='FAIL '+e.message}})
