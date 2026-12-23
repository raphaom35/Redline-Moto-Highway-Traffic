'use strict'
// A junction exists only where two paths explicitly share a vertex. Thus
// neither the Nove tunnel nor the deck over Ibirapuera makes a false turn.
const atlas={nodes:[],edges:[],places:[
 ['Praça Aurora',395,-440],['Av. Paulista',0,188],['Ibirapuera',850,1170],
 ['Marginal Tietê',850,-1200],['Marginal Pinheiros',1450,0],['Ponte dos Remédios',850,-1300],
 ['Nove de Julho',-180,314],['23 de Maio',0,1000],['Rebouças',850,0],['Ponte Cidade Jardim',1550,jardins.cidade],
 ['Cebolão',1450,-1200],['Rua Augusta',96,188],['Mercado',250,-240],
 ...stops16.map(a=>[a.label,a.x,a.s]),['Estacionamento',695,-465],['Viela do Sol',125,-800],['Circuito Centro',-470,188],['Redline Motors',-595,188],['Alameda Central',-700,440],['Jardim do Oeste',-700,-640],['Galpões do Tietê',250,-1170],
 ...[[850,370],[1220,190],[1090,110],[1010,jardins.cidade],[1170,jardins.jk]].map(([x,s],i)=>[jardins.names[i],x,s])
],index:0,selection:null}
function makeAtlas(){
 if(atlas.nodes.length)return
 const points=new Map()
 function path(list,layer=0){
  let prev
  for(const [x,s] of list){
   const key=x+' '+s
   if(!points.has(key)){
    const v={x,s,links:[],id:atlas.nodes.length}
    points.set(key,v);atlas.nodes.push(v)
   }
   const v=points.get(key)
   if(prev){
    const d=Math.hypot(x-prev.x,s-prev.s)
    prev.links.push([v,d]);v.links.push([prev,d])
    atlas.edges.push({a:prev,b:v,d,layer})
   }
   prev=v
  }
 }
 const vertical=(x,s)=>path(s.map(a=>[x,a]))
 const horizontal=(s,x)=>path(x.map(a=>[a,s]))
 for(const x of paulista.x)vertical(x,x===-180||x===370?[0,188,314,440,708]:paulista.s)
 for(const s of paulista.s)horizontal(s,paulista.x)
 path([[-180,314],[370,314]],1)
 horizontal(708,[370,660,850,1220]);vertical(0,[708,1000])
 for(const x of [660,1220])vertical(x,x===660?[708,1170]:[708,1000,1170])
 horizontal(1170,[660,1220])
 path(Array.from({length:62},(_,i)=>[i*20,maioS(i*20)]),2)
 horizontal(0,[370,850,1220,1450,1650])
 for(const x of jardins.x)vertical(x,[0,...jardins.s,708])
 for(const s of jardins.s)horizontal(s,s===110?jardins.x:[850,1220,1450])
 for(const x of pin.banks)vertical(x,[-500,0,jardins.cidade,jardins.jk])
 for(const s of [-500,jardins.cidade])horizontal(s,pin.banks)
 vertical(1450,[-500,-1200,-1400])
 for(const s of tiete.banks)horizontal(s,tiete.bridges)
 for(const x of [250,850])vertical(x,[-1200,-1400])
 for(const s of aurora.s)horizontal(s,aurora.x)
 vertical(0,[0,-240,-640,-800,-960]);vertical(250,[-240,-640,-800,-960,-1170,-1200])
 vertical(540,[-240,-440,-640,-960]);vertical(850,[0,-240,-440,-640,-960,-1170,-1200])
 horizontal(-440,[540,642,695,748,850]);vertical(695,[-440,-465])
 horizontal(-800,[0,250])
 vertical(-700,[-1170,-640,0,188,440]);vertical(-470,[-640,0,188,440])
 horizontal(-640,[-700,-470,0]);horizontal(-1170,[-700,250,850])
 for(const s of [0,188,440])horizontal(s,[-700,-470])
 for(const s of [0,188,440])horizontal(s,[-470,-180])
 const square=[395,-440]
 for(const x of [250,540])for(const s of [-240,-640])path([[x,s],square])
}
function nearestLink(q){
 let best=Infinity,answer
 for(const e of atlas.edges){
  const dx=e.b.x-e.a.x,ds=e.b.s-e.a.s
  const u=clamp(((q.x-e.a.x)*dx+(q.s-e.a.s)*ds)/(e.d*e.d))
  const x=e.a.x+u*dx,s=e.a.s+u*ds
  let d=(x-q.x)**2+(s-q.s)**2
  if(q.lower!==undefined){
   if((!!q.lower)!==(e.layer===1))d+=900
   if((!!q.express)!==(e.layer===2))d+=900
  }
  if(d<best){best=d;answer={x,s,u,e}}
 }
 return answer
}
function directions(q,dest){
 makeAtlas()
 const from=nearestLink(q),to=dest.e?dest:nearestLink(dest)
 const costs=atlas.nodes.map(()=>Infinity),before=[],pending=new Set(atlas.nodes)
 costs[from.e.a.id]=from.u*from.e.d
 costs[from.e.b.id]=(1-from.u)*from.e.d
 while(pending.size){
  let v
  for(const node of pending)if(!v||costs[node.id]<costs[v.id])v=node
  pending.delete(v)
  for(const [w,len] of v.links)if(costs[w.id]>costs[v.id]+len){
   costs[w.id]=costs[v.id]+len;before[w.id]=v
  }
 }
 const left=costs[to.e.a.id]+to.u*to.e.d,right=costs[to.e.b.id]+(1-to.u)*to.e.d
 let length=Math.min(left,right),points=[to]
 if(from.e===to.e)length=Math.abs(to.u-from.u)*from.e.d
 else for(let v=left<right?to.e.a:to.e.b;v;v=before[v.id])points.push(v)
 points.push(from);points.reverse()
 return {points,length:length+Math.hypot(from.x-q.x,from.s-q.s)}
}
// Draw the selected carriageway without changing the graph or turn angles.
function routeLine(points){
 const out=[]
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i]
  if(a.x===1220&&b.x===1220&&a.s!==b.s&&Math.max(a.s,b.s)<=708&&Math.min(a.s,b.s)>=0){
   const x=1220+4.25*Math.sign(b.s-a.s)
   out.push({x,s:a.s},{x,s:b.s})
  }else if(a.x!==b.x||a.s!==b.s)out.push(a,b)
 }
 return out
}
// Na Faria Lima o canteiro impede o retorno no meio do quarteirão: indica o próximo cruzamento à frente.
function returnGap(q){
 if(Math.abs(q.x-1220)>12||q.s<=0||q.s>=708)return 0
 const ahead=Math.cos(q.yaw)>=0?1:-1
 const gaps=[0,...jardins.s,708].map(v=>(v-q.s)*ahead).filter(g=>g>15)
 return gaps.length?Math.min(...gaps):0
}
function guide(q){
 if(!q.goal)return ''
 const route=directions(q,q.goal)
 q.route=route
 if(route.length<15&&q.lap)return 'Passe pelo ponto de controle'
 if(route.length<15&&q.job)return 'Pare no ponto de entrega'
 if(route.length<15){
  flash('Chegou • '+q.goal.label);q.goal=q.route=null;return ''
 }
 let hint='Siga em frente',distance=route.length
 const pts=route.points.filter((v,i,a)=>!i||Math.hypot(v.x-a[i-1].x,v.s-a[i-1].s)>.05)
 let travelled=0
 for(let i=1;i<pts.length;i++){
  const first=pts[i-1],end=pts[i],heading=Math.atan2(end.x-first.x,end.s-first.s)
  if(i===1&&Math.cos(heading-q.yaw)<-.68&&Math.hypot(end.x-first.x,end.s-first.s)>12){hint='Faça o retorno';distance=returnGap(q);break}
  travelled+=Math.hypot(end.x-first.x,end.s-first.s)
  if(i===pts.length-1)break
  const next=pts[i+1],turn=Math.atan2(next.x-end.x,next.s-end.s)-heading
  if(Math.cos(turn)<.78){
   hint=Math.sin(turn)>0?'↱ Direita':'↰ Esquerda';distance=travelled;break
  }
 }
 return hint+(hint==='Faça o retorno'&&distance?' no cruzamento':'')+(distance?'  '+Math.ceil(distance)+' m':'')+'  •  '+q.goal.label
}
function atlasDraw(g,q,full=false){
 const w=full?620:184,h=full?730:206
 const zoom=full?.228:.36,cx=full?480:q.x,cs=full?-115:q.s
 const X=x=>w/2+(x-cx)*zoom,Y=s=>h/2+(cs-s)*zoom
 const route=full?atlas.selection&&directions(q,atlas.selection):q.route
 g.save();g.setTransform(2,0,0,2,0,0)
 g.fillStyle='#0b1c26';g.fillRect(0,0,w,h)
 function line(points,color,size){
  g.beginPath()
  for(const a of points)g.lineTo(X(a.x),Y(a.s))
  g.lineCap='round';g.lineJoin='round';g.lineWidth=size;g.strokeStyle=color;g.stroke()
 }
 line([{x:1550,s:760},{x:1550,s:-1300},{x:30,s:-1300}],'#185370',zoom*95)
 g.fillStyle='#17493e'
 g.fillRect(X(670),Y(1140),zoom*540,zoom*400)
 g.fillRect(X(250),Y(-240),zoom*290,zoom*400)
 g.fillStyle='#364955';g.fillRect(X(590),Y(-402),210*zoom,76*zoom)
 for(const e of atlas.edges)line([e.a,e.b],e.layer?'#92a8bf':'#547283',full?4:5)
 drawDistrictEnds(g,X,Y)
 if(route)line(routeLine(route.points),'#43f6cb',full?5:4)
 if(full){
  g.fillStyle='#a5c1cd';g.font='bold 12px system-ui'
  for(const [name,x,s] of [['PAULISTA',15,550],['IBIRAPUERA',780,880],['PINHEIROS',1130,-88],['JARDINS',910,425],['TIETÊ',600,-1344],['VILA AURORA',260,-350],['CENTRO',-670,295],['OESTE',-658,-384]])g.fillText(name,X(x),Y(s))
  for(const [,x,s] of atlas.places){g.beginPath();g.arc(X(x),Y(s),5,0,7);g.fillStyle='#f4b460';g.fill()}
 }else{
  g.fillStyle='#ffad50'
  for(const c of cars)g.fillRect(X(c.across?c.at:c.track)-1.5,Y(c.across?c.track:c.at)-1.5,3,3)
  g.fillStyle='#add2d9';g.font='bold 10px system-ui';g.fillText('TAB  •  MAPA',8,14)
 }
 if(b.walk){g.fillStyle='#ff7946';g.fillRect(X(b.walk.x)-4,Y(b.walk.s)-4,8,8)}
 if(route){
  const end=route.points.at(-1)
  g.beginPath();g.arc(X(end.x),Y(end.s),full?10:6,0,7)
  g.fillStyle='#fb693f';g.fill();g.strokeStyle='white';g.lineWidth=2;g.stroke()
 }
 if(full&&q.lap){
  const {index,gates}=q.lap
  g.save();g.textAlign='center';g.textBaseline='middle';g.font='bold 13px system-ui'
  for(let i=index;i<gates.length;i++){
   const [,x,s]=gates[i],px=X(x),py=Y(s)
   g.beginPath();g.arc(px,py,10,0,Math.PI*2)
   g.fillStyle=i===index?'#ffba55':'#083837';g.fill()
   g.strokeStyle='#b6ffee';g.lineWidth=1.5;g.stroke()
   g.fillStyle=i===index?'#171e24':'white';g.fillText(i+1,px,py)
  }
  g.restore()
 }
 g.translate(X(q.x),Y(q.s));g.rotate(q.yaw)
 g.beginPath();g.moveTo(0,-12);g.lineTo(8,8);g.lineTo(0,4);g.lineTo(-8,8);g.closePath()
 g.fillStyle='white';g.fill();g.strokeStyle='#122637';g.lineWidth=2;g.stroke();g.restore()
}
function atlasSelect(index,point){
 makeAtlas()
 const n=atlas.places.length
 atlas.index=(index+n)%n
 const [name,x,s]=atlas.places[atlas.index]
 atlas.selection={...nearestLink(point||{x,s}),label:point?'Ponto marcado':name}
 const route=directions(b.sp,atlas.selection)
 $('place').textContent=atlas.selection.label
 $('distance').textContent=(route.length/1000).toFixed(2).replace('.',',')+' km de rota'
 atlasDraw($('atlasMap').getContext('2d'),b.sp,true)
}
function atlasOpen(){
 if(!b.sp||state!=='play')return
 keys.clear();state='atlas';$('navigator').hidden=false;$('hud').hidden=true
 $('jobStart').textContent=b.sp.job?'Cancelar entrega':'Entregas • D / △'
 const q=b.sp,lap=q.lap
 $('lapNote').hidden=!lap
 $('clearTrip').textContent=lap?'Cancelar volta • Del / □':'Limpar rota'
 if(lap){
  $('lapNote').textContent=lap.name+' · '+(lap.index+1)+'/'+lap.gates.length+' · '+q.goal.label+'. Voltar mantém a volta. Outra rota ou entrega cancela.'
  atlas.selection=q.goal
  $('place').textContent=q.goal.label
  $('distance').textContent=Math.ceil(directions(q,q.goal).length)+' m até o ponto'
  atlasDraw($('atlasMap').getContext('2d'),q,true)
 }else atlasSelect(atlas.index)
}
function atlasClose(action){
 if(state!=='atlas')return
 if(action==='go'&&b.sp.lap&&atlas.selection===b.sp.goal)action=null
 if(action==='go'||action==='clear'){
  if(b.sp.lap)flash(b.sp.lap.name+' cancelada')
  b.sp.lap=b.sp.job=null
 }
 if(action==='go')b.sp.goal=atlas.selection
 if(action==='clear')b.sp.goal=null
 b.sp.route=null
 keys.clear();state='play';$('navigator').hidden=true;$('hud').hidden=false
 hud()
}
function atlasCommand(key){
 if(key==='KeyD'||key===3){deliveryToggle();return}
 if(['ArrowDown','ArrowRight',13,15].includes(key))atlasSelect(atlas.index+1)
 else if(['ArrowUp','ArrowLeft',12,14].includes(key))atlasSelect(atlas.index-1)
 else if(key==='Enter'||key===0)atlasClose('go')
 else if(key==='Delete'||key===2)atlasClose('clear')
 else if(['Escape','Tab',1,9].includes(key))atlasClose()
}
$('atlasMap').onclick=e=>{
 const r=e.currentTarget.getBoundingClientRect()
 atlasSelect(atlas.index,{x:480+((e.clientX-r.left)/r.width-.5)*620/.228,s:-115-((e.clientY-r.top)/r.height-.5)*730/.228})
}
$('spMap').onclick=atlasOpen
