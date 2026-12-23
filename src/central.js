'use strict'
// The pedestrian phase first reserves both lanes, then waits for the last bumper.
const crossingS=-355
function crossStep(q,dt){
 const gate=q.cross??={stage:'free',elapsed:0,side:1}
 gate.elapsed+=dt
 if(gate.stage==='free'&&gate.elapsed>=9){gate.stage='wait';gate.elapsed=0}
 if(gate.stage==='wait'){
  const occupied=cars.some(c=>c.aurora&&!c.across&&c.track<270&&Math.abs(c.at-crossingS)<5.1+c.l/2)
  const along=Math.cos(q.yaw),arrival=(crossingS-q.s)/(along*(b.walk?b.walk.speed:b.v))
  const approach=arrival>0&&arrival<2.6&&Math.abs(q.x+Math.sin(q.yaw)*(b.walk?b.walk.speed:b.v)*arrival-250)<13
  const near=approach||Math.abs(q.x-250)<12&&Math.abs(q.s-crossingS)<5
  if(!occupied&&!near&&gate.elapsed>1.5){gate.stage='walk';gate.elapsed=0}
 }else if(gate.stage==='walk'&&gate.elapsed>=14){
  gate.stage='free';gate.elapsed=0;gate.side*=-1
 }
}
function crossBrake(q){
 if(!q.cross||q.cross.stage==='free')return false
 const a=Math.cos(q.yaw),f=Math.sin(q.yaw)
 const d=(crossingS-q.s)/a
 if(d>3&&d<7+b.v*b.v/(wet?7:10)&&Math.abs(q.x+f*d-250)<12)return true
 if(q.cross.stage!=='walk')return false
 const dx=250+q.cross.side*(q.cross.elapsed/14-.5)*23.6-q.x,ds=crossingS-q.s
 const forward=dx*f+ds*a
 return forward>0&&forward<5+b.v*b.v/8&&Math.abs(dx*a-ds*f)<2.7
}
function showCrossing(p,q){
 if(Math.hypot(q.x-250,q.s-crossingS)>290){
  if(p.crossers)p.crossers.visible=false
  return
 }
 if(!p.crossers){
  p.crossers=new T.Group();p.group.add(p.crossers)
  for(const shirt of [0xffb32a,0x108ac1])p.crossers.add(makeWalker(shirt))
 }
 p.crossers.visible=true
 const gate=q.cross||{side:1,stage:'free'}
 const progress=gate.stage==='walk'?clamp(gate.elapsed/14):0
 p.crossers.children.forEach((person,i)=>{
  const x=gate.side*(progress-.5)*23.6
  person.position.set(250+x,0,-crossingS+i*1.2-.6)
  person.rotation.y=-gate.side*Math.PI/2
  person.userData.pose(progress*85,gate.stage==='walk'?1.68:0)
  if(x< -10.5)person.position.y+=.14
 })
}
function centralStreet(x,s){
 if(x>=-635&&x<=-555&&s>=160&&s<=213)return 'Redline Motors'
 if(x< -480&&x>=-710&&s>=-10&&s<=450&&(x<=-690||[0,188,440].some(a=>Math.abs(s-a)<=10)))return 'Alameda Central'
 return ''
}
function centralSurface(slab){
 slab(-710.5,-689.5,-10.5,450.5)
 for(const s of [0,188,440])slab(-689.5,-480.5,s-10.5,s+10.5)
 slab(-635,-555,160,177.5);slab(-635,-555,198.5,213)
}
function centralBuild(p,boards){
 const light=(c,x,y,z,w,h,d)=>p(c,x,y,z,w,h,d,cube,0,0,0,true)
 for(let i=-5;i<=5;i++)p(white,250+i*1.75,.025,-crossingS,1.06,.016,4.7)
 for(const side of [-1,1]){
  p(white,250-side*5,.026,-crossingS-side*5,9,.022,.43)
  const x=250+side*10.9
  p(0x344554,x,2,-crossingS-side*5,.15,4,.15)
  light(0xffb624,x,3.6,-crossingS-side*5,1.05,1.05,.13)
  for(const post of [-1,1])p(0x33454e,250+post*10.65,3.58,-crossingS+side*22,.18,7.16,.18)
  p(0x33454e,250,7.1,-crossingS+side*22,21.4,.22,.22)
  boards.push(['PEDESTRES','DÊ PREFERÊNCIA',250+side*5,-crossingS+side*22,side<0?Math.PI:0,6.33])
 }
 p(0x808686,-609,-.21,-213,287,.29,540)
 for(let z=16;z<439;z+=8)if(Math.abs(z-188)>14)p(0xf4b73f,-700,.021,-z,.18,.02,5.2)
 for(const s of [0,188,440])for(let x=-685;x<-485;x+=8){
  if(s===188&&Math.abs(x+595)<42)continue
  p(0xffbf38,x,.021,-s,5.2,.02,.19)
 }
 for(const x of [-738,-662,-621,-579,-538])for(let s=35;s<427;s+=38){
  if(Math.abs(s-188)<32||x>=-635&&x<=-555&&Math.abs(s-188)<76)continue
  const h=13+Math.abs(s*17+x*7)%44
  p(0xad8772,x,h*.5+4,-s,32,h,32,towerBox)
  p(0x618594,x,2,-s,32,4,32,officeBox)
  p(0xe0cbaf,x,4,-s,34,.42,34)
  if(x===-738){
   p(0x333e45,-712,4,-s,.2,8,.2)
   light(0xffdbad,-710,8,-s,4,.19,.42)
   paulista.parkLights.push([-710,s,8])
  }
 }
 // Glass-fronted dealership and an open, marked delivery bay.
 p(0x171f2b,-595,5,-227,75,10,27)
 p(0x66889c,-595,3.3,-213.4,74,6.6,.28,officeBox)
 for(let x=-631;x<=-559;x+=6)p(0x17232f,x,3.3,-213.1,.25,6.6,.4)
 p(0x13212b,-595,7,-208,76,.45,12)
 light(0xff4f26,-595,7,-201.9,76,.38,.18)
 for(let i=-3;i<=3;i++){
  const x=-595+10*i
  light(0xffeee1,x,6.75,-207,5,.08,.6)
  paulista.parkLights.push([x,207,6.6])
 }
 for(const side of [-1,1]){
  p(0x354258,-595+side*19,3,-188+side*10,.22,6,.22)
  p(0x354258,-595+side*19,6,-188+side*6,.22,.18,8)
  p(0xff5725,-595+side*12,.032,-188,.25,.025,20)
  p(0xff5725,-595,.032,-188+side*10,24,.025,.25)
  boards.push(['REDLINE MOTORS','PARE NO RETÂNGULO',-595+side*19,-188+side*5,side>0?Math.PI/2:-Math.PI/2,5.2])
 }
 cityFront(p)
}
const showroomPanel=new T.PlaneGeometry()
const showroomFinish=new T.MeshStandardMaterial({map:raceMap(1024,128,(g,w,h)=>{
 g.fillStyle='#111a24';g.fillRect(0,0,w,h)
 g.fillStyle='#ff562b';g.fillRect(0,0,19,h)
 g.fillStyle='#fff';g.font='italic 900 94px Arial';g.textAlign='center';g.fillText('REDLINE MOTORS',512,98)
})})
showroomFinish.emissiveMap=showroomFinish.map;showroomFinish.emissive.setScalar(.55)
function cityFront(p){
 p(0x0f1923,-595,8.8,-202.25,26,3.25,.52)
 p(white,-595,8.8,-201.96,24,3,1,showroomPanel)
 for(let x=-630;x<=-560;x+=5){
  p(0x112838,x,2.25,-213,4.8,4.4,.08)
  for(let line=0;line<4;line++)p(0x5b7384,x,.6+line*.95,-212.93,4.77,.055,.045)
  p(0x4a4e52,x,.13,-212.45,4.8,.26,1.2)
  p(0xff642b,x,4.55,-212.85,4.78,.14,.17,cube,0,0,0,true)
 }
}
let preview17=null
function dealerCamera(){
 bike.visible=cockpit.visible=false
 const wide=cam.aspect>1.25
 cam.fov=wide?32:44
 cam.position.set(0,1.13,wide?5.55:4.4)
 cam.lookAt(wide?-.72*cam.aspect:0,wide?.69:.10,0)
 preview17.rotation.y=-2.22+.23*Math.sin(performance.now()*.00077)
 preview17.rotation.z=-.07
 updateContactLighting()
}
function atDealer(q){
 return q&&Math.abs(q.x+595)<=12&&Math.abs(q.s-188)<=10&&!b.walk&&b.v<.35&&Math.abs(b.lift)<.01
}
function centralHint(q,hint){
 if(atDealer(q))return 'Enter ou X • abrir concessionária'
 if(Math.abs(q.x+595)<50&&Math.abs(q.s-188)<23)return 'Pare no retângulo laranja'
 if(q.cross?.stage!=='free'&&q.cross&&Math.abs(q.x-250)<16&&Math.abs(q.s-crossingS)<60)return 'Pedestres • aguarde a travessia'
 return hint
}
let dealerIndex=0,confirmDealer=false
function dealerOpen(){
 if(state!=='play'||!atDealer(b.sp))return
 dealerIndex=save.model;confirmDealer=false
 state='dealer';keys.clear();$('hud').hidden=true;$('dealer').hidden=false
 dealerDisplay()
}
function dealerDisplay(){
 if(preview17?.userData.choice!==dealerIndex){
  if(preview17)releaseBike(preview17)
  preview17=motorcycle($('paint').value,dealerIndex,checked('wing'),false)
  preview17.userData.choice=dealerIndex
  preview17.traverse(o=>{if(o.material===enamel)o.material=bikeFinish})
  scene.add(preview17);configureDepth()
 }
 const owned=save.owned.includes(dealerIndex),cost=prices[dealerIndex]
 $('offer').textContent=models[dealerIndex]
 $('wallet').textContent='Saldo $'+save.cash+'   •   '+(owned?'Na garagem':'Preço $'+cost)
 $('chooseBike').textContent=owned?'Pilotar':confirmDealer?'Confirmar compra por $'+cost:'Comprar'
 $('chooseBike').disabled=!owned&&save.cash<cost
 $('shopTip').textContent=$('chooseBike').disabled?'Saldo insuficiente. Complete passeios para ganhar créditos.':'← → escolher    •    Enter ou X confirmar    •    Esc ou ○ sair'
}
function dealerCommand(key){
 if(state!=='dealer')return
 if(['ArrowLeft','ArrowRight',14,15].includes(key)){
  dealerIndex=(dealerIndex+models.length+(['ArrowLeft',14].includes(key)?-1:1))%models.length
  confirmDealer=false;dealerDisplay();return
 }
 if(['Enter',0].includes(key)){
  if(!save.owned.includes(dealerIndex)){
   const cost=prices[dealerIndex]
   if(save.cash<cost)return
   if(!confirmDealer){confirmDealer=true;dealerDisplay();return}
   save.cash-=cost;save.owned.push(dealerIndex)
  }
  save.model=dealerIndex;persist();garage()
  b.g=1;b.rpm=1400;b.v=b.frontSpeed=b.rearSpeed=b.throttle=b.cut=0
  flash(models[dealerIndex])
 }else if(!['Escape',1,9].includes(key))return
 releaseBike(preview17);preview17=null;probeAt=-Infinity
 $('dealer').hidden=true;$('hud').hidden=false;state='play';keys.clear()
}
