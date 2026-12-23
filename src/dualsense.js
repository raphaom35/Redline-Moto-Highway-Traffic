'use strict'
// WebHID output after device selection. WebHID supplies the report ID separately.
let bluetooth=false,pulsing=false,reconnect=false,opening=false,received=0,lastInput=0,reopens=0
const isDual=device=>device.vendorId===0x054c&&device.productId===0x0ce6
const directPad={id:'DualSense • HID direto',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0}))}
let validInput=false,outputEnabled=false
const peaks=[0,0,0]
let lostSignal=false,resumptions=0
function onInput({reportId,data}){
 // WebHID strips the report ID. Bluetooth full reports have an extra header byte.
 const base=reportId===49?1:0
 const compact=reportId===1&&(bluetooth||data.byteLength<12)
 if(![1,49].includes(reportId)||data.byteLength<(compact?9:base+10))return
 const byte=i=>data.getUint8(base+i)
 const set=(i,v)=>{const btn=directPad.buttons[i];btn.value=v;btn.pressed=v>.5}
 for(let i=0;i<4;i++)directPad.axes[i]=byte(i)/127.5-1
 const face=byte(compact?4:7),hat=face&15,extra=byte(compact?5:8),system=byte(compact?6:9)
 set(0,(face>>5)&1);set(1,(face>>6)&1);set(2,(face>>4)&1);set(3,face>>7)
 set(4,extra&1);set(5,(extra>>1)&1)
 set(6,byte(compact?7:4)/255);set(7,byte(compact?8:5)/255)
 for(let i=8;i<=11;i++)set(i,(extra>>(i-4))&1)
 set(12,+(hat===7||hat<=1));set(13,+(hat>=3&&hat<=5))
 set(14,+(hat>=5&&hat<=7));set(15,+(hat>=1&&hat<=3))
 set(16,system&1);set(17,(system>>1)&1)
 peaks[0]=Math.max(peaks[0],Math.abs(directPad.axes[0]))
 peaks[1]=Math.max(peaks[1],directPad.buttons[6].value)
 peaks[2]=Math.max(peaks[2],directPad.buttons[7].value)
 const time=performance.now()
 if(lostSignal||validInput&&time-lastInput>1800){
  resumptions++;lostSignal=false;previousEffect='';peaks.fill(0)
  reportStatus('Sinal recuperado • pressione X para continuar')
 }
 received++;lastInput=time;validInput=true
}
function currentHidPad(){
 return dual?.opened&&validInput&&performance.now()-lastInput<350?directPad:null
}
const probe=location.hash==='#controle'
const hidStatus=document.createElement('p')
$('pulse').after(hidStatus)
function reportStatus(text){
 hidStatus.textContent=text
 if(probe)document.title='Redline HID • '+text
}
function wireless(report){
 const packet=new Uint8Array(78)
 packet.set([49,0,16]);packet.set(report,3)
 let crc=0xffffffff
 for(let n=-1;n<74;n++){
  crc^=n<0?162:packet[n]
  for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)
 }
 new DataView(packet.buffer).setUint32(74,~crc,true)
 return packet.slice(1)
}
function output(device,data){
 return bluetooth?device.sendReport(49,wireless(data)):device.sendReport(2,data)
}
for(const key of ['r2','l2']){
 const slider=$(key+'power')
 slider.oninput=()=>$(key+'label').value=slider.value+'/8'
 addEventListener('load',slider.oninput)
}
$('testBrake').onclick=()=>testTrigger(true)
$('pulse').onclick=()=>testTrigger(false)
async function testTrigger(left){
 const device=dual
 if(!device||pulsing)return
 if(!checked('rumble')||+$(left?'l2power':'r2power').value===0){reportStatus('Ative Vibração e aumente a intensidade para testar');return}
 pulsing=true
 try{
  reportStatus(left?'Puxe L2 devagar • resistência por 4 segundos':'Segure R2 até a metade • teste de 4 segundos')
  for(let i=0;i<40&&device===dual&&!document.hidden&&state!=='play';i++){
   const data=effectReport(true,left?0:1,left?1:0)
   if(!left)data[19]=22+Math.round(20*Math.sin(i*Math.PI/40))
   await output(device,data)
   await new Promise(resolve=>setTimeout(resolve,100))
  }
  if(device===dual){
   await output(device,effectReport(false))
   reportStatus('Fim '+(bluetooth?'BT':'USB')+' • efeitos desligados')
  }
 }catch{if(device===dual){outputEnabled=false;$('pulse').disabled=true;reportStatus('Leitura ativa • falha no teste de efeitos')}}
 finally{pulsing=false;previousEffect=''}
}
let dual=null,previousEffect='',lastEffect=0
const toggle=$('adaptive')
toggle.disabled=!navigator.hid
if(!navigator.hid)toggle.textContent='WebHID indisponível'
function triggerZones(report,offset,first,strength,hz=0){
 if(!strength)return
 report[offset]=hz?0x26:0x21
 const view=new DataView(report.buffer)
 view.setUint16(offset+1,1024-(1<<first),true)
 let zones=0
 for(let i=first;i<10;i++)zones|=(strength-1)<<(3*i)
 view.setUint32(offset+3,zones,true)
 report[offset+9]=hz
}
function effectReport(active,throttle=active?input(0):0,brake=active?input(1):0){
 const report=new Uint8Array(47)
 report[0]=12;report[1]=active?4:8
 report[10]=report[21]=5
 if(active&&checked('rumble')&&throttle>.04){
  const amplitude=Math.ceil(+$('r2power').value*(.32+.68*throttle))
  triggerZones(report,10,0,amplitude,Math.round(14+b.rpm/380))
 }
 if(active&&checked('rumble')&&brake>.04){
  triggerZones(report,21,2,Math.ceil(+$('l2power').value*(.5+.5*brake)),b.absActive&&!pulsing?16:0)
 }
 if(active)report.set(b.absActive?[245,72,0]:b.rpm>11000?[255,0,0]:[0,94,210],44)
 return report
}
async function stopDual(){
 const device=dual;dual=null
 validInput=false
 device?.removeEventListener('inputreport',onInput)
 if(device?.opened){
  if(outputEnabled)try{await output(device,effectReport(false))}catch{}
  await device.close().catch(()=>{})
 }
 $('testBrake').disabled=$('pulse').disabled=true
 toggle.textContent='Conectar DualSense • Bluetooth / USB'
}
async function openDual(device,again=false){
 if(opening||dual)return
 opening=true
 try{
  const reports=nodes=>nodes.flatMap(c=>[...(c.outputReports||[]),...reports(c.children||[])])
  const ids=reports(device.collections).map(r=>r.reportId)
  const supports=id=>ids.includes(id)
  bluetooth=supports(49)
  outputEnabled=bluetooth||supports(2)
  if(!device.opened)await device.open()
  device.addEventListener('inputreport',onInput)
  lastInput=performance.now()
  if(again)reopens++
  dual=device;previousEffect='';reconnect=true
  $('testBrake').disabled=$('pulse').disabled=!outputEnabled
  toggle.textContent='Desativar DualSense '+(bluetooth?'Bluetooth':'USB')
  reportStatus((again?'Reconectado':'Autorizado')+(bluetooth?' Bluetooth':' USB'))
 }catch(e){reportStatus('Falha ao abrir • '+e.name)}
 finally{opening=false}
}
toggle.onclick=async()=>{
 if(dual){reconnect=false;await stopDual();reportStatus('Desativado');return}
 try{
  const [device]=await navigator.hid.requestDevice({filters:[{vendorId:0x054c,productId:0x0ce6}]})
  if(device)await openDual(device)
  else reportStatus('Nenhum dispositivo escolhido')
 }catch(e){reportStatus('Permissão indisponível • '+e.name)}
}
function updateDual(now,force=false){
 if(dual&&validInput&&now-lastInput>1200&&!lostSignal){
  lostSignal=true;pause();reportStatus('Sem sinal • aguardando controle')
 }
 if(!dual||!outputEnabled||pulsing||(!force&&now-lastEffect<45))return
 lastEffect=now
 const report=effectReport(state==='play'&&!document.hidden)
 const key=report.join(',')
 if(key===previousEffect)return
 previousEffect=key
 const device=dual
 output(device,report).catch(()=>{if(device===dual){outputEnabled=false;$('pulse').disabled=true;reportStatus('Leitura ativa • efeitos indisponíveis')}})
}
navigator.hid?.addEventListener('disconnect',e=>{
 if(e.device===dual){lostSignal=true;pause();stopDual();reportStatus('Desconectado • aguardando controle')}
})
navigator.hid?.addEventListener('connect',({device})=>{
 if(reconnect&&!dual&&isDual(device))openDual(device,true)
})
// Some Windows Bluetooth stacks keep the old HID interface across a power cycle.
let checking=false
if(navigator.hid)setInterval(async()=>{
 if(checking||!reconnect||opening||pulsing||document.hidden)return
 checking=true
 try{
  if(dual&&(!dual.opened||performance.now()-lastInput>4500)){
   await stopDual()
   reportStatus('Sem dados • tentando reconectar')
  }
  if(!dual&&reconnect){
   const device=(await navigator.hid.getDevices()).find(isDual)
   if(device&&reconnect)await openDual(device,true)
  }
 }catch{reportStatus('Selecione o controle novamente')}
 finally{checking=false}
},2000)
$('pulse').textContent='Testar R2 por 4 s'
if(probe){
 $('pulse').closest('details').open=true
 reportStatus(navigator.hid?'Escolha Conectar DualSense':'WebHID indisponível')
 addEventListener('load',()=>toggle.scrollIntoView({block:'center'}))
 setInterval(()=>{
  document.title='Redline HID • '+(pad===directPad?'direto':hidStatus.textContent)+' • X/L2/R2 '+peaks.map(v=>Math.round(v*100)).join('/')+' • '+state+' '+Math.round(state==='menu'?0:b.v*3.6)+' km/h • '+reopens+' reaberturas • '+resumptions+' retornos • '+received+' pacotes'
 },1000)
}
addEventListener('pagehide',stopDual)
document.addEventListener('visibilitychange',()=>updateDual(performance.now(),true))

