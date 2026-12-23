'use strict'
// Deliveries use the existing GPS and credit balance. No change to the save schema.
const itinerary=[
 ['Coleta • Oeste',-700,-640],
 ['Redline Motors',-595,188],
 ['Praça Aurora',395,-440],
 ['Galpões do Tietê',250,-1170]
]
function nextStop(q){
 const [label,x,s]=itinerary[q.job.index]
 q.goal={...nearestLink({x,s}),label}
 q.route=null
 q.job.hold=0
}
function deliveryToggle(){
 if(state!=='atlas')return
 const q=b.sp
 if(q.job){
  q.job=null;atlasClose('clear');flash('Entrega cancelada');return
 }
 q.lap=null;q.job={index:0,hold:0}
 nextStop(q);atlasClose()
 flash('Coleta no Oeste • siga o GPS')
}
function deliveryHint(q,hint){
 const d=Math.hypot(q.x-q.goal.x,q.s-q.goal.s)
 if(d<10)return b.walk?'Volte à moto':q.job.hold?'Aguarde '+Math.max(0,1.5-q.job.hold).toFixed(1)+' s':'Pare no círculo e solte R2'
 return (q.job.index?'Entrega '+q.job.index+'/3':'Coleta')+' • '+hint
}
function deliveryStep(dt){
 const q=b.sp,job=q.job
 if(!job)return
 if(Math.hypot(q.x-q.goal.x,q.s-q.goal.s)>7||b.v>.32||b.throttle>.07||b.walk){job.hold=0;return}
 job.hold+=dt
 if(job.hold<1.5)return
 if(++job.index<itinerary.length){nextStop(q);flash('Próxima parada • '+q.goal.label);return}
 q.job=q.route=q.goal=null
 save.cash+=450;persist();flash('Entregas concluídas • +$450')
}
let dropRing
function showDelivery(){
 const q=b.sp
 if(!q?.job||state==='fall'||state==='menu'||state==='dealer'){
  if(dropRing)dropRing.visible=false
  return
 }
 if(!dropRing){
  dropRing=new T.Group()
  const mat=new T.MeshBasicMaterial({color:0x35ffca,transparent:true,opacity:.87,side:T.DoubleSide,depthWrite:false})
  const ring=new T.Mesh(new T.RingGeometry(6.64,7,72),mat)
  ring.rotation.x=-Math.PI/2;dropRing.add(ring)
  for(const side of [-1,1]){
   const bar=new T.Mesh(cube,mat)
   bar.position.set(side*.65,3.8,0);bar.rotation.z=side*.55;bar.scale.set(1.67,.37,.35)
   dropRing.add(bar)
  }
  scene.add(dropRing)
 }
 const dx=q.goal.x-q.x,ds=q.goal.s-q.s,a=Math.cos(q.yaw),f=Math.sin(q.yaw)
 dropRing.position.set(dx*a-ds*f,.086-q.h,cameraTravel-dx*f-ds*a)
 dropRing.visible=Math.hypot(dx,ds)<300
 for(const bar of dropRing.children.slice(1))bar.position.y=3.8+.27*Math.sin(b.t*3)
}
// Index nearby ground-level boxes before the district is tiled for rendering.
const streetCells=new Map()
function indexStreetObjects(group){
 const m=new T.Matrix4()
 for(const part of group.children){
  if(!part.isInstancedMesh||![cube,officeBox,towerBox].includes(part.geometry))continue
  for(let i=0;i<part.count;i++){
   part.getMatrixAt(i,m)
   const e=m.elements,x=e[12],s=-e[14],base=e[13]-e[5]/2,top=base+e[5]
   if(base>.42||base< -1||top<.65||Math.abs(e[2])+Math.abs(e[6])+Math.abs(e[9])>.001)continue
   const w=Math.abs(e[0])/2,l=Math.abs(e[10])/2
   if(w>60||l>60||w*l<.004)continue
   const box={x,s,w,l,base,top}
   for(let u=Math.floor((x-w-1)/32);u<=Math.floor((x+w+1)/32);u++)
    for(let v=Math.floor((s-l-1)/32);v<=Math.floor((s+l+1)/32);v++){
     const key=u*1024+v
     if(!streetCells.has(key))streetCells.set(key,[])
     streetCells.get(key).push(box)
    }
  }
 }
}
function streetHit(p,r){
 const q=b.sp
 if(!q||q.express||q.lower)return
 const a=Math.cos(q.yaw),f=Math.sin(q.yaw)
 const x=q.x+a*p.x-f*(p.z-cameraTravel),s=q.s-f*p.x-a*(p.z-cameraTravel)
 const cell=streetCells.get(Math.floor(x/32)*1024+Math.floor(s/32))
 if(!cell)return
 let best=null
 for(const box of cell){
  const dx=x-box.x,ds=s-box.s,h=box.top+r-q.h-p.y
  const ax=box.w+r-Math.abs(dx),az=box.l+r-Math.abs(ds)
  const depth=Math.min(ax,az,h)
  if(depth<=0||p.y+q.h+r<box.base||best&&best.depth>=depth)continue
  const nx=depth===ax?(Math.sign(dx)||1):0,ns=depth===az&&!nx?(Math.sign(ds)||1):0
  best={x:a*nx-f*ns,y:nx||ns?0:1,z:-f*nx-a*ns,depth}
 }
 return best
}
// Generated Web Audio layers. The combined level follows the existing sound switch.
let motorFilter,exhaust,exhaustLevel,air,airFilter,airLevel,streetTone,streetLevel
function engineAudio(){
 motorFilter=audio.createBiquadFilter();motorFilter.type='lowpass'
 osc.connect(motorFilter).connect(gain);gain.connect(audio.destination);osc.start()
 exhaust=audio.createOscillator();exhaust.type='triangle';exhaustLevel=audio.createGain()
 exhaust.connect(exhaustLevel).connect(gain);exhaust.start()
 const buffer=audio.createBuffer(1,2*audio.sampleRate,audio.sampleRate)
 const samples=buffer.getChannelData(0)
 let seed=7
 for(let i=0;i<samples.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;samples[i]=seed/2147483648-1}
 air=audio.createBufferSource();air.buffer=buffer;air.loop=true
 airFilter=audio.createBiquadFilter();airFilter.type='lowpass'
 airLevel=audio.createGain();air.connect(airFilter).connect(airLevel).connect(gain)
 streetTone=audio.createBiquadFilter();streetTone.type='bandpass';streetTone.frequency.value=360
 streetLevel=audio.createGain();air.connect(streetTone).connect(streetLevel).connect(gain);air.start()
}
function soundStep(){
 const now=audio.currentTime
 const set=(p,v)=>p.setTargetAtTime(v,now,.05)
 set(gain.gain,state==='play'&&checked('sound')?.014:0)
 if(state!=='play')return
 const gas=b.throttle||0,pace=clamp(b.v/60)
 const base=b.rpm*[.5,1.5,2,1,1][save.model]/60
 set(osc.frequency,Math.max(28,base));set(exhaust.frequency,Math.max(26,base*.5))
 set(motorFilter.frequency,b.walk?1:250+gas*1550+pace*680)
 set(exhaustLevel.gain,b.walk?0:.28+gas*.52)
 set(airFilter.frequency,520+pace*1820)
 set(airLevel.gain,pace*1.9+wet*.64)
 let near=0
 if(b.sp)for(const c of cars)near+=clamp(1-Math.hypot(c.x,c.z)/42)*clamp(c.speed/10)
 set(streetLevel.gain,b.sp?.35+Math.min(1.5,near):0)
}

const lapGates=[['JK',1120,jardins.jk],['Santo Amaro',850,198],['Brasil',1050,jardins.brasil],['Faria Lima',1224.25,148]]
const pinGates=[['Cidade Jardim',1340,jardins.cidade],['Ponte Cidade Jardim',1550,jardins.cidade],
 ['Marginal Pinheiros',1650,145],['Ponte Eusébio Matoso',1550,0],['Rebouças',1330,0],['Faria Lima',1224.25,148]]
function startLap(q,pinheiros){
 makeAtlas()
 q.job=null;q.finishedLap=null
 q.lap={index:0,gates:pinheiros?pinGates:lapGates,name:pinheiros?'Volta de Pinheiros':'Volta dos Jardins',start:b.t}
 lapTarget(q)
}
function lapTarget(q){
 const [label,x,s]=q.lap.gates[q.lap.index]
 q.goal={...nearestLink({x,s}),label};q.route=null
}
function lapStep(q){
 if(!q.lap||b.walk)return
 const [,x,s]=q.lap.gates[q.lap.index]
 if(Math.hypot(q.x-x,q.s-s)>10.5)return
 if(++q.lap.index<q.lap.gates.length){
  flash('Ponto '+q.lap.index+'/'+q.lap.gates.length+' • '+q.goal.label);lapTarget(q);return
 }
 q.finishedLap=b.t-q.lap.start
 q.lap=q.route=q.goal=null
 flash('Volta completa • '+q.finishedLap.toFixed(1)+' s')
}
