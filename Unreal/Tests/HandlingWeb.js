function checkHandling(){
 start()
 $('density').value=0;$('area').selectedIndex=0;$('level').selectedIndex=1
 pad=directPad
 const hz=120,out=[]
 function setup(v=24){
  reset();b.v=b.frontSpeed=b.rearSpeed=v;b.g=3
 }
 function run(x,y,l,r,n){
  const bytes=new Uint8Array(64)
  bytes.set([0,Math.round(127.5*(1+x)),Math.round(127.5*(1+y)),128,128,Math.round(l*255),Math.round(r*255),0,8])
  onInput({reportId:49,data:new DataView(bytes.buffer)})
  let peak=0,frames=0
  for(let i=0;i<n;i++){
   step(1/hz)
   if(state!=='play'||!Number.isFinite(b.x+b.lift+b.v))throw Error('unstable')
   peak=Math.max(peak,Math.abs(b.liftRate))
   if(b.lift!==0)frames++
  }
  return [peak,frames]
 }
 for(const x of [.25,.5,.85,-.5]){
  setup();run(x,0,0,.3,72)
  const start=b.x
  run(0,0,0,.3,90)
  out.push([x,start,b.x-start,b.side])
 }
 for(const l of [0,.25,.45,.75]){
  setup();run(0,l?-1:1,l,0,120)
  const angle=b.lift*180/Math.PI
  const [peak,frames]=run(0,0,0,0,72)
  out.push([l,angle,peak,frames,b.lift])
 }
 function check(ok,msg){if(!ok)throw Error(msg)}
 check(out[2][2]<.25&&Math.abs(out[1][2]+out[3][2])<.006,'release')
 check(out[5][1]>out[6][1]&&out[6][1]>out[7][1]&&out[7][1]<-36,'brake progression')
 for(const row of out.slice(4))check(row[2]<2.55&&row[4]===0,'landing')
 for(let level=0;level<3;level++)for(const rain of [0,1]){
  $('level').selectedIndex=level;wet=rain
  setup();run(.7,.53,0,.2,35);check(!b.gesture,'diagonal')
  setup();run(.05,.52,0,0,90);check(b.gesture===1&&b.lift>.36,'partial pull')
  run(0,.37,0,0,24);check(b.gesture===1,'hysteresis')
  run(0,1,0,0,94);run(0,0,0,0,25)
  check(b.lift>.4&&b.liftRate<0,'descent')
  run(0,1,0,0,100);check(b.lift>.85&&!b.descent,'resume')
  run(0,-1,.75,0,150);check(b.lift<-.60,'reverse')
  run(0,0,0,0,75);check(b.lift===0&&b.fork<=.092&&b.shock<=.078,'settle')
  setup(0);run(0,1,0,0,60);check(b.lift===0,'stationary')
  setup();run(0,-1,0,0,80);check(!b.gesture&&b.lift===0,'no brake')
 }
 wet=0;$('level').selectedIndex=1
 // Verify the actual rendered optical axis and the swivel of the fork.
 for(const which of ['front','road'])for(const direction of [1,-1]){
  $('stuntCam').value=which
  setup()
  run(0,direction,direction<0?.75:0,0,90)
  for(const x of [-3.6,0,3.6]){
   b.x=x;render()
   const look=cam.getWorldDirection(new T.Vector3())
   check(Math.abs(cam.position.x-x)<1e-6&&Math.abs(look.x)<1e-6,'off centre')
   check((which==='front'?look.z:-look.z)>.78&&bike.visible,'stunt view')
  }
  run(0,0,0,0,80);render()
  check(b.lift===0&&cam.position.z>0,'resume chase')
 }
 setup(27);run(.7,0,0,.37,6)
 check(b.bar<0&&b.lean>0,'countersteer')
 run(.7,0,0,.37,72);render()
 check(b.bar>0&&Math.abs(bike.getObjectByName('Fork').rotation.y+b.bar)<1e-6,'front axle')
 setup(3);run(.9,0,0,.32,36)
 check(b.bar>.16&&b.bar<=.455,'steering lock')
 for(const sign of [-1,1]){
  setup(27);run(sign*.72,0,0,.35,6)
  const first=b.lateral*sign
  check(first<0&&b.counterForce*sign<0&&b.lean*sign>0,'front impulse')
  run(sign*.72,0,0,.35,85)
  check(b.lateral*sign>2&&Math.abs(b.counterForce)<.15,'steady arc')
  out.push([sign,first,b.lateral,b.frontLoad])
  run(0,0,0,.25,90)
  check(Math.abs(b.lean)<.001&&Math.abs(b.side)<.01,'upright')
 }
 setup(25);run(0,0,.6,0,50)
 const braking=b.frontLoad
 setup(25);run(0,0,0,.85,50)
 check(braking>.65&&b.frontLoad<.4,'transfer')
 out.push([braking,b.frontLoad])
 setup(18);run(.1,1,0,0,98)
 check(b.frontLoad===0&&b.counterForce===0,'wheel unloaded')
 let ref
 for(const fps of [30,60,90,120,144,165,240]){
  setup()
  for(const [x,y] of [[.45,0],[0,1],[0,0]]){
   run(x,y,0,.3,0)
   for(let i=0;i<fps;i++)advanceRide(1/fps)
  }
  const sample=[b.t,b.x,b.v,b.fork,b.shock,b.bodyLean,b.lift]
  if(!ref)ref=sample
  check(sample.every((v,i)=>Math.abs(v-ref[i])<1e-8)&&Math.abs(b.t-3)<1e-8,'frame rate '+fps)
 }
 return out.map(row=>row.map(n=>+n.toFixed(4)))
}
addEventListener("load",()=>{try{document.title="PASS "+JSON.stringify(checkHandling())}catch(e){document.title="FAIL "+e.message}})
