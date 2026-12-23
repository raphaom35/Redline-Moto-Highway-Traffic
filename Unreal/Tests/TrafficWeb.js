function testTraffic(){
 let seed=75
 Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 start()
 const dt=1/120
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 for(let n=0;n<=100;n++){
  $('density').value=n;reset()
  check(cars.length===Math.ceil(35*n/100),'density '+n)
 }
 const c=cars[0],bus=cars[4],truck=cars[6]
 b.x=1.47
 for(const a of cars.slice(0,7)){
  place(a,0,0)
  check(!!vehicleContact(a)===(a===bus||a===truck),'body width '+a.mass)
 }
 cars=[c]
 b.x=0;b.v=15
 place(c,60,0);c.speed=c.goal=15
 c.target=1;c.wait=.3
 b.x=3.72;b.v=44
 traffic(dt)
 check(c.target===0&&c.x===0,'indicator cancellation')
 b.x=0;b.v=15;c.target=1;c.wait=0
 for(let i=0;i<110;i++)traffic(dt)
 check(c.x>.6&&c.x<1,'merge start')
 b.x=1.86;b.v=48
 let maxStep=0
 for(let i=0;i<125;i++){
  const x=c.x;traffic(dt)
  maxStep=Math.max(maxStep,Math.abs(x-c.x))
  check(c.x<=x,'return direction')
 }
 check(c.lane===0&&c.target===0&&c.x===0&&maxStep<.016,'return')
 for(const speed of [0,44]){
  reset();b.x=speed?1.86:0;b.v=speed
  for(let i=0;i<120*(speed?120:60);i++){
   traffic(dt);b.t+=dt
   check(state==='play','crash '+speed+' at '+b.t)
   for(const a of cars)check(Number.isFinite(a.x+a.z+a.speed)&&a.speed>=0&&Math.abs(a.z)<440,'bounds')
  }
 }
 return {maxStep,passes:b.passes,count:cars.length}
}
addEventListener("load",()=>{try{document.title="PASS "+JSON.stringify(testTraffic())}catch(e){document.title="FAIL "+e.message}})
