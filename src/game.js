'use strict'
const models=['Vela 250 • Urbana','Fera 750 • Naked','Raio 600 • Esportiva','Serra 900 • Trail','Brasa 1200 • Custom']
const prices=[0,900,0,1400,2000],parts=['Pneus','Freios','Suspensão','Motor']
const actions=['Acelerar','Frear','Esquerda','Direita','Traseiro','Subir','Reduzir','Câmera','Olhar atrás','Pausa','Reiniciar']
const defaults=['KeyW','KeyS','KeyA','KeyD','Space','KeyE','KeyQ','KeyC','KeyV','KeyP','KeyR']
const save={cash:0,owned:[0,2],model:2,best:{},up:{},kb:[...defaults],buttons:[7,6,14,15,1,0,2,17,11,9,3],settings:{}}
try{Object.assign(save,JSON.parse(localStorage.redline3||'{}'))}catch{}
actions.push('Grau • peso atrás','RL • peso à frente')
defaults.push('KeyG','KeyF')
for(const i of [11,12]){
 if(!save.kb[i])save.kb[i]=defaults[i]
 if(save.buttons[i]==null)save.buttons[i]=i===11?4:5
}
function persist(){try{localStorage.redline3=JSON.stringify(save)}catch{$('device').textContent='Armazenamento indisponível'}}
const idx=id=>$(id).selectedIndex,checked=id=>$(id).checked
let state='menu',mode=0,view=0,b={},cars=[],keys=new Set(),pad,previous=[],binding=null,notice='',until=0
function rebuild(){
 if(bike)releaseBike(bike)
 bike=motorcycle($('paint').value,save.model,checked('wing'))
 bike.traverse(o=>{if(o.material===enamel)o.material=bikeFinish})
 scene.add(bike);configureDepth()
}
function garage(){
 $('startArea').hidden=idx('mode')!==2
 $('spStartRow').hidden=idx('mode')!==7
 densityLabel()
 $('model').replaceChildren(...models.map((m,i)=>new Option(m+(save.owned.includes(i)?'':' • $'+prices[i]),i)))
 $('model').selectedIndex=save.model
 $('parts').replaceChildren(...parts.map((name,i)=>{
  const button=document.createElement('button'),key=save.model+'-'+i
  button.textContent=name+(save.up[key]?' ✓':' $300')
  button.onclick=()=>{
   if(save.up[key])return
   if(save.cash<300)return $('status').textContent='Saldo insuficiente • $'+save.cash
   save.cash-=300;save.up[key]=1;persist();garage()
  }
  return button
 }))
 $('status').textContent='$'+save.cash+'　 / 　Recorde '+(save.best[idx('mode')]||0)+' pts'
 rebuild()
}
$('model').onchange=()=>{
 const i=idx('model')
 if(!save.owned.includes(i)){
  if(save.cash<prices[i]){$('model').selectedIndex=save.model;$('status').textContent='Saldo insuficiente • $'+save.cash;return}
  if(!confirm('Comprar '+models[i]+' por $'+prices[i]+'?')){$('model').selectedIndex=save.model;return}
  save.cash-=prices[i];save.owned.push(i)
 }
 save.model=i;persist();garage()
}
for(const el of document.querySelectorAll('input,select')){
 if(el.id==='model')continue
 const prop=el.type==='checkbox'?'checked':'value'
 if(el.id in save.settings)el[prop]=save.settings[el.id]
 el.onchange=()=>{if(el.id==="quality")resize();save.settings[el.id]=el[prop];persist();if(state==='menu')garage()}
}
function bindings(){
 $('bindings').replaceChildren(...actions.map((label,i)=>{
  const row=document.createElement('div');row.textContent=label+' '
  for(const kind of ['kb','buttons']){
   const button=document.createElement('button')
   button.textContent=kind==='kb'?save.kb[i]:'B'+save.buttons[i]
   button.onclick=()=>{bindings();binding={kind,i};$('bindings').children[i].querySelectorAll('button')[+(kind==='buttons')].textContent='…'}
   row.append(button)
  }
  return row
 }))
}
function assign(value){
 const {kind,i}=binding,list=save[kind],other=list.indexOf(value)
 if(other>=0)list[other]=list[i]
 list[i]=value;binding=null;persist();bindings()
}
let audio,osc,gain
function sound(){
 if(!window.AudioContext)return
 if(!audio){
  audio=new AudioContext();osc=audio.createOscillator();osc.type='sawtooth'
  gain=audio.createGain();gain.gain.value=0
  engineAudio()
 }
 audio.resume().catch(()=>{})
}
function vibrate(amount,duration){
 const a=pad?.vibrationActuator
 if(checked('rumble')&&a?.playEffect&&(!a.effects||a.effects.includes('dual-rumble')))
  a.playEffect('dual-rumble',{duration,strongMagnitude:amount,weakMagnitude:amount*.7}).catch(()=>{})
}
function flash(text){notice=text;until=b.t+2}
function screen(next,title){
 touchActions.clear()
 $('exit').hidden=next!=='pause';state=next;keys.clear();binding=null;bindings()
 $('cover').hidden=next==='play';$('hud').hidden=next!=='play'
 $('setup').hidden=next==='pause'
 $('go').textContent=next==='pause'?'CONTINUAR →':'PILOTAR →'
 if(next==='menu')garage()
 if(title)$('status').textContent=title
}
$('exit').onclick=()=>finish('Corrida encerrada')
function start(){
 if(state==='fall'||state==='studio')return
 sound()
 if(state==='pause'){screen('play');return}
 reset();screen('play')
 if(b.sp&&idx('spStart')===13){atlasOpen();deliveryToggle();return}
 if(b.sp?.lap){flash(b.sp.lap.name+' • siga o GPS');return}
 if(b.sp){flash('Tab ou ↓ • mapa    B ou L3 • descer');return}
 if(b.training){flash('Treino livre • acelere com R2');return}
 if(mode===3&&b.stage===2){flash('Pista livre • complete 5 km');return}
 flash(['Passe raspando acima de 60 km/h','1 km em 30 s • +20 s por trecho','Explore a costa','Passe 3 carros • raspe 2 vezes • chegue a 5 km','2 km em 50 s','Alcance o carro dourado em 60 s','3 km em 65 s'][mode])
}
function pause(){if(state==='play')screen('pause','Pausa • '+Math.floor(b.d)+' m • '+Math.floor(b.score)+' pts')}
function startWithLoading(){
 if(state!=='menu'){start();return}
 const screenEl=$('loading');screenEl.classList.remove('done');loadStep(8,'PREPARANDO CORRIDA')
 let p=8;const tick=setInterval(()=>loadStep(p=Math.min(p+14,90),'PREPARANDO CORRIDA'),90)
 setTimeout(()=>{
  try{start();renderer.compile(scene,cam)}finally{clearInterval(tick);loadStep(100,'PRONTO');setTimeout(()=>screenEl.classList.add('done'),350)}
 },420)
}
$('go').onclick=startWithLoading;$('pause').onclick=pause
function command(i){
 if(state==='overlook'){if(i===9||i===7)parkToggle();return}
 if(state==='fall')return
 if(i===9){if(state==='play')pause();else start();return}
 if(i===10){if(state==='play')finish('Treino encerrado');else if(state==='pause')finish('Treino encerrado');else start();return}
 if(state!=='play')return
 if(b.walk)return
 if(i===7)view=(view+1)%3
 if(checked('manual')&&(i===5||i===6))shift(i===5?1:-1)
}
const arrows=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight']
onkeydown=e=>{
 if(state==='dealer'){e.preventDefault();if(!e.repeat)dealerCommand(e.code);return}
 if(!e.repeat&&e.code==='Enter'&&state==='play'&&atDealer(b.sp)&&!save.kb.includes(e.code)){dealerOpen();return}
 if(state==='atlas'){e.preventDefault();if(!e.repeat)atlasCommand(e.code);return}
 if(e.repeat)return
 if(binding){if(e.code==='Escape'){binding=null;bindings()}else if(binding.kind==='kb')assign(e.code);e.preventDefault();return}
 if(b.sp&&state==='play'&&!save.kb.includes(e.code)){
  if(e.code==='Tab'){e.preventDefault();atlasOpen();return}
  if(e.code==='KeyB'){e.preventDefault();walkToggle();return}
 }
 if(e.code==='KeyM'&&!save.kb.includes('KeyM')&&b.sp){parkToggle();return}
 if(state==='overlook'&&['Escape','Enter'].includes(e.code)){parkToggle();return}
 if(state!=='play'&&e.code==='Enter'){e.preventDefault();start();return}
 if(state==='play')e.preventDefault()
 keys.add(e.code);command(e.code==='Escape'?9:save.kb.indexOf(e.code))
}
onkeyup=e=>keys.delete(e.code)
const touchActions=new Map()
onblur=()=>{touchActions.clear();keys.clear();pause()}
for(const el of document.querySelectorAll('[data-k]')){
 const action=defaults.indexOf(el.dataset.k)
 el.setAttribute('aria-label',actions[action])
 el.onpointerdown=e=>{
  el.setPointerCapture(e.pointerId)
  touchActions.set(e.pointerId,action)
  command(action)
 }
 el.onpointercancel=el.onpointerup=el.onlostpointercapture=e=>touchActions.delete(e.pointerId)
}
function choosePad(pads,prior){
 const pressed=p=>p.buttons.some(btn=>btn.pressed)
 const centered=p=>p.axes.length>=2&&Math.abs(p.axes[0])<.35&&Math.abs(p.axes[1])<.35
 // Unmapped peripherals can expose four axes resting at -1. Require an intentional
 // button press with neutral sticks before allowing such a device to steer.
 return pads.find(p=>/dualsense|054c.*(0ce6|0df2)/i.test(p.id))
  ||pads.find(p=>pressed(p)&&(p.mapping==='standard'||centered(p)))
  ||pads.find(p=>p.index===prior?.index&&p.id===prior?.id)
  ||pads.find(p=>p.mapping==='standard')
}
let measuring=null
function setAxisOption(name,n){
 $(name).value=n
 save.settings[name]=$(name).value
 persist()
}
$('neutral').onclick=()=>{
 if(!pad){$('measure').textContent='Conecte o controle e pressione um botão.';return}
 measuring={until:performance.now()+2000,peak:0,id:pad.id}
 $('measure').textContent='Medindo… mantenha o analógico solto.'
}
$('factory').onclick=()=>{
 measuring=null;setAxisOption('sens',100);setAxisOption('dead',10)
 $('measure').textContent='Valores padrão restaurados.'
}
function previewStick(now){
 const x=pad?.axes[0]||0,y=pad?.axes[1]||0
 if(measuring){
  measuring.peak=Math.max(measuring.peak,Math.abs(x))
  if(state!=='menu'||pad?.id!==measuring.id||measuring.peak>.32){
   measuring=null;$('measure').textContent='Medição cancelada. Verifique o controle.'
  }else if(now>=measuring.until){
   setAxisOption('dead',Math.ceil(measuring.peak*100)+3)
   measuring=null;$('measure').textContent='Zona morta salva neste navegador.'
  }
 }
 if(state!=='menu'||!$('sens').closest('details').open)return
 const dead=Math.max($('dead').value/100,.19*clamp((Math.abs(y)-.35)/.45))
 const value=Math.round(100*stickResponse(x,dead,$('sens').value/100,0))*(checked('invert')?-1:1)
 $('previewAxis').value=value
 $('feedback').textContent=Math.round(x*100)+'% → '+value+'%'
 $('sValue').textContent=$('sens').value+'%';$('dValue').textContent=$('dead').value+'%'
}
function poll(){
 const pads=Array.from(navigator.getGamepads?.()||[]).filter(Boolean)
 const native=choosePad(pads,pad)
 directPad.vibrationActuator=/dualsense|054c.*(0ce6|0df2)/i.test(native?.id||'')?native.vibrationActuator:undefined
 const active=currentHidPad()||native
 if(state!=="play"&&$("device").parentElement.open)$("axes").textContent=active?"Direção "+(active.axes[0]||0).toFixed(2)+" • Vertical "+(active.axes[1]||0).toFixed(2)+" • L2 "+Math.round(100*(active.buttons[6]?.value||0))+"% • R2 "+Math.round(100*(active.buttons[7]?.value||0))+"%":""
 if(active?.id!==pad?.id)previous=[]
 pad=active
 if(state!=='play'&&$('device').parentElement.open)$('device').textContent=pad?pad.id+' • '+(pad.vibrationActuator?.playEffect?'Vibração disponível':'Sem vibração'):'Conecte o controle e pressione um botão'
 if(!pad)return
 pad.buttons.forEach((btn,i)=>{
  if(btn.pressed&&!previous[i]){
   if(state==='studio'){
    if(i===1)closeStudio()
    else if(i===0)openStudio(!studio.car)
   }else if(binding?.kind==='buttons')assign(i)
   else if(!binding){
    if(state==='dealer')dealerCommand(i)
    else if(state==='play'&&i===0&&atDealer(b.sp)&&save.buttons[5]===0)dealerOpen()
    else if(state==='atlas')atlasCommand(i)
    else if(i===13&&b.sp&&!save.buttons.includes(13))atlasOpen()
    else if(i===10&&b.sp&&!save.buttons.includes(10))walkToggle()
    else if(i===12&&b.sp&&!save.buttons.includes(12))parkToggle()
    else if(i===0&&(state==='menu'||state==='pause'))start()
    else command(save.buttons.indexOf(i))
   }
  }
  previous[i]=btn.pressed
 })
}
function input(i){
 if(touchActions.size)for(const action of touchActions.values())if(i===action)return 1
 return keys.has(save.kb[i])||(i<4&&keys.has(arrows[i]))?1:pad?.buttons[save.buttons[i]]?.value||0
}
const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v))
const upgrades=i=>save.up[save.model+'-'+i]||0
const limits=[0,27,40,51,62,72,84]
function shift(delta){
 const g=clamp(b.g+delta,1,6)
 if(g!==b.g&&b.v<limits[g]*1.1){b.g=g;b.cut=.085;vibrate(.22,65)}
}
const palette=[0xbc2822,0xf4ecdf,0x3678a6,0xe6ac32,0x617485,0x257a77,0x545264]
const fleet=[]
let leaderCar
function densityLabel(){
 const n=+$('density').value
 $('densityLabel').textContent=n+'%'+(!n?' • Pista livre':n>=80?' • Intenso':'')
 $('densityNote').textContent=idx('mode')===5?'O líder participa mesmo com trânsito zero. ':idx('mode')===3&&!n?'Sem trânsito, a missão é completar 5 km. ':''
}
$('density').oninput=densityLabel
function populate(){
 const n=Math.ceil(35*$('density').value/100)+(mode===7?Math.ceil(12*$('density').value/100)+Math.ceil(10*$('density').value/100)+Math.ceil(20*$('density').value/100):0)
 while(fleet.length<n){
  const i=fleet.length
  fleet.push(car(i%7,palette[(i*5+Math.floor(i/7))%7]))
 }
 fleet.forEach((c,i)=>c.obj.visible=i<n)
 cars=fleet.slice(0,n)
 if(leaderCar)leaderCar.obj.visible=false
 if(mode===5){
  leaderCar??=car(2,0xf0bf37)
  leaderCar.obj.visible=true
  place(leaderCar,110,1)
  Object.assign(leaderCar,{leader:true,goal:39,speed:38})
 }
 // Stagger the three lanes. Leave the starting grid and the leader's lane clear.
 const rear=Math.floor(n/6),ahead=n-rear
 const gap=Math.min(51,325/Math.max(1,ahead-1))
 cars.forEach((c,i)=>{
  const behind=i>=ahead
  const lane=[1,-1,0][i%3]
  let z=behind?-58-(i-ahead)*14:42+gap*i
  if(mode===5&&lane===1&&z>88)z+=44
  place(c,z,lane)
  c.passed=behind
 })
 if(mode===5)cars.push(leaderCar)
 if(mode===3&&!n)b.stage=2
}
function place(c,z,lane){
 c.obj.rotation.set(0,0,0)
 c.level=c.elevation=0;c.loop=null;c.park=null;c.river=null
 c.signal.visible=c.brake.visible=false
 const heavy=c.mass>4000
 c.caution=(heavy?1.4:.8)+Math.random()*.65
 Object.assign(c,{z,lane,x:lane*3.72,target:lane,speed:12+Math.random()*(heavy?6:10),goal:(heavy?14:19)+Math.random()*8,passed:false,wait:0,leader:false,returning:false,cooldown:1.5,duration:heavy?4:3.15})
}
function reset(){
 clearWalker()
 mode=idx('mode');until=0
 b={...newDynamics(),x:0,v:0,d:0,t:0,g:1,rpm:1400,lean:0,side:0,cut:0,score:0,near:0,passes:0,combo:0,chain:0,
 time:[0,30,0,0,50,60,65,0][mode],checkpoint:1000,stage:0,pitch:0}
 b.origin=mode===2?idx('area')*400:0
 b.training=location.hash==='#treino'&&mode===2
 b.bestLift=0;b.bestStop=0
 populate()
 probeAt=-Infinity
 if(mode===7)spReset()
}
function finish(title,won=false){
 clearWalker()
 const pts=Math.floor(b.score),reward=Math.floor(b.d/20)+Math.floor(pts/30)+(won?400:0)
 save.cash+=reward;save.best[mode]=Math.max(pts,save.best[mode]||0);persist()
 screen('menu',title+' • '+Math.floor(b.d)+' m • '+pts+' pts • +$'+reward+' • R para jogar')
}
let wet=0,dark=0
// A negative result vetoes a merge. Reserve both lanes until the manoeuvre ends.
function laneSpace(c,lane,horizon){
 if(Math.abs(lane)>1)return -1
 const dx=3.72*lane-b.x
 const closing=(b.v-c.speed)*Math.sign(c.z)
 if(Math.min(Math.abs(dx),Math.abs(dx-clamp(b.side,-2,2)))<2.65&&
    Math.abs(c.z)<10+c.l/2+Math.max(0,closing)*horizon)return -1
 let free=250
 for(const a of cars){
  if(a===c||a.lane!==lane&&a.target!==lane)continue
  const ahead=a.z>c.z
  const dist=Math.abs(a.z-c.z)-(a.l+c.l)/2
  const closing=ahead?c.speed-a.speed:a.speed-c.speed
  if(dist<10+wet*4+Math.max(0,closing)*horizon)return -1
  if(ahead)free=Math.min(free,dist)
 }
 return free
}
function traffic(dt){
 for(const c of cars){
  let gap=Infinity,front
  for(const a of cars){
   if(a===c||a.z<=c.z||Math.abs(a.x-c.x)>2.2&&a.target!==c.target)continue
   const dist=a.z-c.z-(a.l+c.l)/2
   if(dist<gap){gap=dist;front=a}
  }
  if(c.z<0&&Math.abs(b.x-c.x)<c.halfWidth+.55&&-c.z-c.l/2-1<gap){
   gap=-c.z-c.l/2-1;front={speed:b.v}
  }
  // Desired gap grows with closing speed, visibility and driver caution.
  const closing=front?c.speed-front.speed:0
  const comfortable=2.6-wet*.7
  const spacing=3.5+Math.max(0,c.speed*(c.caution+wet*.51)+c.speed*closing/(2*Math.sqrt(2*comfortable)))
  const heavy=c.mass>4000
  const acceleration=clamp((heavy?1.25:2)*(1-(c.speed/c.goal)**4-(spacing/Math.max(.2,gap))**2),(heavy?-6.3:-8)+wet*2,2)
  const braking=acceleration<-.35
  c.brake.visible=braking
  c.speed=Math.max(0,c.speed+acceleration*dt)
  if(front)c.speed=Math.min(c.speed,Math.max(0,front.speed+(gap-1)/dt))
  c.cooldown-=dt
  if(c.target===c.lane&&braking&&c.cooldown<=0&&c.z>32){
   const left=laneSpace(c,c.lane-1,c.duration+1.2),right=laneSpace(c,c.lane+1,c.duration+1.2)
   if(Math.max(left,right)>gap+5){
    c.target=c.lane+(right>left?1:-1);c.wait=1.2
   }
   c.cooldown=.65
  }
  if(c.target!==c.lane){
   const remaining=c.duration+c.wait
   if(!c.returning&&remaining>c.duration*.5&&laneSpace(c,c.target,remaining)<0)c.returning=true
   c.wait+=c.returning?dt:-dt
   const u=clamp(-c.wait/c.duration)
   c.x=3.72*(c.lane+(c.target-c.lane)*u*u*(3-2*u))
   const yaw=-Math.atan2((c.returning?-1:1)*3.72*(c.target-c.lane)*6*u*(1-u)/c.duration,Math.max(6,c.speed))
   c.obj.rotation.y+=(yaw-c.obj.rotation.y)*(1-Math.exp(-12*dt))
   if(u===1||c.returning&&u===0){
    if(c.returning)c.target=c.lane
    else c.lane=c.target
    c.cooldown=4;c.returning=false;c.wait=0
   }
  }else c.obj.rotation.y*=Math.exp(-12*dt)
  c.signal.visible=c.target!==c.lane&&b.t% .65<.33
  c.signal.position.x=(c.returning?-1:1)*Math.sign(c.target-c.lane)*.83
  c.rotation=(c.rotation+c.speed*dt/.32)%(2*Math.PI)
  c.z+=(c.speed-b.v)*dt
  const clearance=Math.abs(c.x-b.x)-c.halfWidth-.38
  if(Math.abs(c.z)<c.l/2+1.8&&clearance<1.15){
   const normal=vehicleContact(c)
   if(normal){
    const sideHit=Math.abs(normal.x)>.72
    const severity=Math.hypot(b.side,b.v-c.speed)
    vibrate(clamp(severity/25,.24,1),350)
    crash(sideHit?'Contato lateral':c.z<0?'Impacto por trás':'Colisão',c,normal);return
   }
  }
  if(c.z>c.l/2+2)c.passed=false
  if(!c.passed&&c.z< -c.l/2-1){
   c.passed=true;b.passes++
   if(c.leader){finish('Líder alcançado',true);return}
   if(mode!==2){
    b.score+=50
    if(clearance<1.2&&b.v>60/3.6){
     b.near++;b.chain=4;b.combo=Math.min(10,b.combo+1)
     b.score+=200*b.combo;flash('RASPANDO  ×'+b.combo+'   +'+200*b.combo);vibrate(.32,95)
    }
   }
  }
  if(!c.leader&&(c.z< -135||c.z>420)){
   for(let attempt=0;attempt<48;attempt++){
    const behind=attempt<24?c.z>420:c.z<0
    const z=behind?-129+Math.random()*60:212+Math.random()*188,lane=Math.floor(Math.random()*3)-1
    if(cars.some(a=>a!==c&&(a.lane===lane||a.target===lane)&&Math.abs(a.z-z)<22+(a.l+c.l)/2))continue
    place(c,z,lane);c.passed=behind;break
   }
  }
 }
}
function step(dt){
 b.t+=dt;b.cut-=dt
 if(b.walk){walkStep(dt);return}
 if((b.chain-=dt)<=0)b.combo=0
 const axis=pad?.axes[0]||0,dz=$('dead').value/100
 const gas=input(0),front=input(1),rear=input(4),level=idx('level')
 const y=pad?.axes[1]||0
 b.gesture=stickTrick(axis,y,front,rear,dz)
 const steerDead=Math.max(dz,.19*clamp((Math.abs(y)-.35)/.45))
 const turn=clamp(input(3)-input(2)+stickResponse(axis,steerDead,$('sens').value/100,b.v),-1,1)*(checked('invert')?-1:1)
 integrateBike(dt,turn,gas,front,rear,level)
 if(b.training){
  b.bestLift=Math.max(b.bestLift,b.lift)
  b.bestStop=Math.max(b.bestStop,-b.lift)
 }
 if(state!=='play')return
 if(b.sp){serviceStep(dt);spTraffic(dt);if(state==='play'){deliveryStep(dt);lapStep(b.sp)}return}
 traffic(dt);if(state!=='play')return
 if(mode!==2)b.score+=Math.max(0,b.v-32)*dt
 if(b.time>0){
  b.time-=dt
  if(b.time<=0){finish('Tempo esgotado');return}
 }
 if(mode===1&&b.d>=b.checkpoint){b.checkpoint+=1000;b.time+=20;flash('CHECKPOINT  +20 s')}
 if(mode===3){
  if(!b.stage&&b.passes>=3){b.stage=1;b.near=0;flash('Etapa 2 • passe raspando duas vezes')}
  if(b.stage===1&&b.near>=2){b.stage=2;flash('Etapa final • complete 5 km')}
 }
 if(mode===3&&b.stage===2&&b.d>=5000||mode===4&&b.d>=2000||mode===6&&b.d>=3000)finish('Desafio concluído',true)
}
function render(){
 if(state==='studio'){showStudio();return}
 const menu=state==='menu',overlook=state==='overlook',back=!menu&&!overlook&&!b.walk&&input(8)>.5
 const w=idx('weather')
 wet=(w===3?clamp(Math.sin(b.t*.052-1)*2):+(w===1||w===5))*(1-noveCover(b.sp))
 dark=w===3?(1-Math.cos(b.t*.035))*.5:+(w===2||w===5)
 environment(b.d+b.origin+cameraTravel,b.t,dark,wet)
 updateRoute()
 for(const c of cars)positionVehicle(c)
 bike.position.set(menu?0:b.x,-.002+Math.abs(b.pitch)*.68-.215*(1-Math.cos(menu?.09:b.lean)),0)
 if(bike.userData.rollWheels)bike.userData.rollWheels(menu?0:b.frontTravel,menu?0:b.rearTravel,menu?0:b.bar)
 if(bike.userData.animate){bike.position.y-=Math.abs(b.pitch)*.68;bike.userData.animate(menu?0:b.d,menu?0:b.pitch,menu?0:b.lean,menu?0:b.v,menu?0:b.frontTravel,menu?0:b.rearTravel,menu?0:b.weight,menu?0:b.fork,menu?0:b.shock,menu?0:b.lift,menu?0:b.bodyLean,menu?0:Math.max(b.pressure,b.rearBrake||0),menu?0:b.bar)}
 const lift=menu?0:b.lift,pivot=lift>=0?.73:save.model===4?-.96:-.73
 bike.position.y+=pivot*Math.sin(lift)+.332*(1-Math.cos(lift))
 bike.position.z=pivot*(1-Math.cos(lift))-.332*Math.sin(lift)
 bike.rotation.set(lift+(menu||bike.userData.animate?0:-b.pitch),menu?-.72:-b.side*.027,menu?-.09:-b.lean)
 if(b.sp)bike.rotation.x+=Math.atan(spGrade(b.sp))
 updateContactLighting()
 const stunt=!menu&&!overlook&&state!=='fall'&&(b.gesture!==0||Math.abs(lift)>.008)
 const frontStunt=stunt&&(back||view===0&&$('stuntCam').value==='front')
 bike.visible=menu||view===0&&!back||!!frontStunt
 if(menu){
  cam.position.set(0,1.18,innerWidth>740?4.65:5);cam.lookAt(innerWidth>740?-.58*cam.aspect:0,.94,0)
 }else if(frontStunt){
  const rise=Math.max(0,lift),stop=Math.max(0,-lift)
  cam.position.set(b.x,1.35+1.67*rise+.34*stop,-3.46-.12*rise-.23*stop)
  cam.lookAt(b.x,.97+rise*.23+stop*.16,0)
 }else{
  const high=save.model===3?.13:0
  const station=b.d+b.origin,look=clamp(b.v*.45,8,25)
  const preview=back||stunt?0:b.sp?clamp((b.sp.look||0)*.86,-.95,.95):clamp((pathX(station+look)-trackOrigin.value.x-look*trackOrigin.value.z)*.42,-.82,.82)
  cam.position.set(b.x,back?1.65:[1.98,1.57+high,1.34+high][view],back?1:[3.98,-.35,.08][view])
  cam.lookAt(b.x+b.side*.11+preview,back?1:[.86,1.07,.54][view],back?12:-9)
  if(!back){
   if(!view){
    const reveal=clamp(Math.abs(lift)*1.35)
    cam.position.z+=reveal*.5
    cam.lookAt(b.x+(b.side*.11+preview)*(1-reveal),.86+reveal*.06,-9)
   }
   cam.position.y+=Math.sin(lift)*(view?.48:.12)-b.landing*.056
   cam.rotateX(lift*(view?.48:.012)-b.pitch*.22)
  }
  cam.rotateZ(-b.lean*(view?.35:.09))
 }
 cockpit.visible=!menu&&!overlook&&!back&&view===2
 $('dial').hidden=cockpit.visible&&cam.aspect>1
 if(cockpit.visible)refreshDashboard()
 if(state==='fall')fallView()
 const speedFov=clamp(b.v/70)
 cam.fov=menu?43:state==='fall'?62:frontStunt?56:60+14*speedFov*speedFov*(3-2*speedFov)
 if(overlook){parkOverlook();bike.visible=true}
 if(b.walk)showWalker(overlook)
 showDelivery()
 if(state==='dealer')dealerCamera()
 cam.updateProjectionMatrix()
 mirrorRig.visible=false
 // All passes use one simulation pose. Avoid retraversing the whole district
 // for each cube face and the wet reflection.
 const auto=scene.matrixWorldAutoUpdate
 scene.updateMatrixWorld()
 scene.matrixWorldAutoUpdate=false
 try{
  refreshPaint()
  drawRoadReflection()
  drawMirrors(state!=='dealer'&&!menu&&!overlook&&!back&&view!==0&&state!=='fall')
  if(mirrorRig.visible)mirrorRig.updateMatrixWorld(true)
  renderer.render(scene,cam)
 }finally{scene.matrixWorldAutoUpdate=auto}
}
function hud(){
 const goal=mode===3?['Ultrapassagens '+b.passes+'/3','Raspadas '+b.near+'/2','Destino 5 km'][b.stage]:mode===5?'Líder '+Math.round(leaderCar.z)+' m':mode===1?'Marco '+b.checkpoint/1000+' km':$('mode').value
 $('info').innerHTML='<b>REDLINE</b>　'+(b.d/1000).toFixed(2)+' km<br>'+goal+(b.time>0?' • '+Math.ceil(b.time)+' s':'')+'<br>'+Math.floor(b.score)+' pts　×'+(b.combo||1)
 $('dial').innerHTML='<strong>'+Math.round(b.v*3.6)+'</strong> km/h　<b>'+b.g+'ª</b><meter min="0" max="13500" value="'+b.rpm+'"></meter>'+Math.round(b.rpm)+' RPM　'+Math.round(b.lean*57.3)+'°'
 $('info').append(document.createElement('br'),sectors[sector(b.d+b.origin)]+(b.absActive?' • ABS':'')+(b.tcActive?' • TCS':''))
 spHUD()
 $('cityActions').hidden=!b.sp
 $('getOff').textContent=b.walk?'B　Voltar à moto':'B　Descer'
 if(b.walk)$('dial').textContent='A PÉ　•　Moto a '+Math.round(Math.hypot(b.sp.x-b.walk.x,b.sp.s-b.walk.s))+' m'
 if(b.training){
  const y=pad?.axes[1]||0
  const tip=b.descent?'Pousando':b.gesture?'Centro para pousar':b.v<=2?'Acelere acima de 7,2 km/h':y<-.48?'Aperte L2 a partir de 20%':'↓ Grau    ↑ + L2 RL'
  $('info').replaceChildren('TREINO  •  '+tip,document.createElement('br'),
   'Vertical '+(y<0?'↑':'↓')+Math.round(Math.abs(y)*100)+'%   L2 '+Math.round(input(1)*100)+'%',document.createElement('br'),
   'Máximos   Grau '+Math.round(b.bestLift*57.3)+'°   RL '+Math.round(b.bestStop*57.3)+'°')
 }
 $('msg').style.top=Math.abs(b.lift)>.035?'12%':'27%'
 $('msg').textContent=Math.abs(b.lift)>.035?(b.lift>0?'GRAU':'RL')+'  '+Math.round(Math.abs(b.lift)*180/Math.PI)+'°':b.t<until?notice:''
}
let last=performance.now(),nextHUD=0
function advanceRide(dt){
 const tick=1/120
 b.pending=(b.pending||0)+dt
 while(b.pending+1e-10>=tick&&state==='play'){
  b.pending=Math.max(0,b.pending-tick)
  step(tick)
 }
 return state==='play'?0:b.pending
}
function frame(now){
 let dt=Math.min(.1,(now-last)/1000);last=now
 poll();previewStick(now)
 if(state==='studio'&&pad){
  const x=pad.axes[0]||0,y=pad.axes[1]||0
  if(Math.abs(x)>.12)studio.angle-=x*dt*2
  if(Math.abs(y)>.12)studio.height=clamp(studio.height+y*dt,.035,1.4)
 }
 if(state==='overlook')parkOrbit(dt)
 if(state==='play')dt=advanceRide(dt)
 if(state==='fall'){
  b.remainder=(b.remainder||0)+dt*(fallTime<.56&&impact>.48?.53:1)
  while(b.remainder>=1/120&&state==='fall'){fallStep(1/120);b.remainder-=1/120}
 }
 updateDual(now)
 if(gain){
  soundStep()

 }
 if(now>nextHUD&&state==='play'){hud();nextHUD=now+60}
 if(state!=='atlas')render();requestAnimationFrame(frame)
}
const spStarts=['#sp','#nove','#centro-sp','#ibirapuera','#23-paulista','#reboucas','#pinheiros','#eusebio','#cebolao','#tiete','#remedios','#aurora','#motors','#entregas','#faria','#volta','#volta-pinheiros']
if(!location.hash){
 $('mode').selectedIndex=7
 $('spStart').selectedIndex=14
 if(!('weather' in save.settings))$('weather').selectedIndex=4
}
resize()
if(spStarts.includes(location.hash)){
 $('mode').selectedIndex=7
 $('spStart').selectedIndex=spStarts.indexOf(location.hash)
 $('weather').selectedIndex=4
}
if(location.hash==='#treino'){
 $('mode').selectedIndex=2
 $('area').selectedIndex=0
 $('weather').selectedIndex=4
 $('density').value=0
 densityLabel()
}
if(location.hash==='#sol'){
 $('mode').selectedIndex=2
 $('area').selectedIndex=3
 $('weather').selectedIndex=4
}
if(['#centro','#noturno','#garoa'].includes(location.hash)){
 $('mode').selectedIndex=2
 $('area').selectedIndex=1
 $('weather').selectedIndex=location.hash==='#garoa'?5:location.hash==='#noturno'?2:0
}
if(location.hash==='#serra'){
 $('mode').selectedIndex=2
 $('area').selectedIndex=3
 $('weather').selectedIndex=0
}
garage();reset();bindings();requestAnimationFrame(frame)
