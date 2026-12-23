// Run in an isolated copy with a clean save after the game and textures load.
function checkRaio(){
 const results=[]
 start()
 if(save.model!==2)throw Error("Requires Raio 600")
 const led=bike.getObjectByName('TailLED'),rgb=new T.Color()
 if(!led||led.count!==4||!bike.getObjectByName('Registration')?.material.map)throw Error('Missing bike details')
 function brake(front,rear){
  b.pressure=front;b.rearBrake=rear;render()
  led.getColorAt(1,rgb)
  return rgb.g
 }
 const rest=brake(0,0),light=brake(.15,0),full=brake(1,0)
 if(!(rest<light&&light<full&&brake(0,1)===full&&brake(0,0)===rest))throw Error('Brake light')
 for(let i=1;i<=1000;i++){
  const u=i/1000,last=(i-1)/1000
  if(throttleDemand(u)<throttleDemand(last))throw Error('Throttle curve')
  if((torqueFraction(u)-torqueFraction(last))*(i<=800?1:-1)<-1e-10)throw Error('Torque overshoot')
  for(const speed of [0,30,80]){
   const turn=x=>stickResponse(x,.1,1,speed)
   if(turn(u)<turn(last)||turn(u)!==-turn(-u)||turn(1)!==1||turn(.101)>.00003)throw Error('Steering response')
  }
 }
 for(let i=0;i<11;i++)if(Math.abs(torqueFraction(i/10)-torqueSamples[i])>1e-8)throw Error('Torque sample')
 const limbs=bike.getObjectByName('Limbs');let maxArm=0,maxLeg=0,combos=0,bad=0
for(const lean of [-.75,-.45,0,.45,.75])for(const lift of [-.64,0,.88])for(const speed of [5,30,60])for(const pitch of [-.06,0,.07]){
 if(lift&&Math.abs(lean)>.45)continue
 bike.userData.animate(30,pitch,lean,speed,30,30,Math.sign(lift),.03,-.02,lift)
 for(const j of limbs.userData.joints){
 maxArm=Math.max(maxArm,j.shoulder.distanceTo(j.hand));maxLeg=Math.max(maxLeg,j.hip.distanceTo(j.foot))
 if(Math.abs(j.shoulder.distanceTo(j.elbow)-.33)>.001||Math.abs(j.elbow.distanceTo(j.hand)-.35)>.001)bad++
 if(Math.abs(j.hip.distanceTo(j.knee)-.412)>.001||Math.abs(j.knee.distanceTo(j.foot)-.395)>.001)bad++
 }
 combos++
}
results.push(combos,bad,maxArm,maxLeg);
 if(bad!==0)throw Error('Link lengths')
 $('density').value=0;$('area').selectedIndex=0;pad=directPad;
for(const pressure of [0,.01,.25,.5,.75,1]){
 reset();const bytes=new Uint8Array(64);bytes.set([0,128,128,128,128,0,Math.round(pressure*255),0,8]);onInput({reportId:49,data:new DataView(bytes.buffer)});
 let time=0
 for(let i=0;i<600;i++){step(1/120);if(b.v>=100/3.6&&!time)time=b.t}
 results.push([pressure,+b.throttle.toFixed(3),+(b.v*3.6).toFixed(1),b.g,+time.toFixed(3)])
}
$('area').selectedIndex=3;reset();
 for(let i=2;i<results.length;i++){
  if(Array.isArray(results[i-1])&&results[i][2]<results[i-1][2])throw Error('Throttle order')
 }
 function run(x,y,l,r,t,v){if(v!=null){reset();b.v=b.frontSpeed=b.rearSpeed=v;b.g=3;cars.forEach(c=>c.z+=100)}
const bytes=new Uint8Array(64);bytes.set([0,Math.round(127.5*(1+x)),Math.round(127.5*(1+y)),128,128,Math.round(l*255),Math.round(r*255),0,8]);onInput({reportId:49,data:new DataView(bytes.buffer)});
for(let i=0;i<t*120;i++)step(1/120);
results.push([b.gesture,Math.round(b.lift*57.3),Math.round(b.lean*57.3),+b.x.toFixed(2),Math.round(b.v*3.6)])};
 for(let lv=0;lv<3;lv++){
  $('level').selectedIndex=lv
  run(0,1,0,0,.8,24)
  if(b.lift<.85)throw Error('Grau')
  run(0,0,0,0,.6)
  if(b.lift!==0)throw Error('Landing')
  run(0,-1,.75,0,.8,24)
  if(b.lift>-.62)throw Error('RL')
  run(0,0,0,0,.6)
  if(b.lift!==0)throw Error('Landing')
 }
 return results
}
addEventListener("load",()=>{try{document.title="PASS "+JSON.stringify(checkRaio())}catch(e){document.title="FAIL "+e.message}})
