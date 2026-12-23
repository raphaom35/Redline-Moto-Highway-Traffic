'use strict'
// A compressed fictional extension toward Ibirapuera. Metres in district coordinates.
const parque={road:'Av. 23 de Maio',edge:'Av. Ibirapuera',south:'Av. Rubem Berta',park:'Entorno do Ibirapuera'}
function maioS(x){
 const t=clamp((x-60)/1100)
 return 1000+32*Math.sin(Math.PI*t)**2
}
function maioH(x){
 const t=clamp((235-Math.abs(x-660))/175)
 return 7.4*t*t*(3-2*t)
}
function maioBend(x){return Math.atan2(maioS(x+1)-maioS(x-1),2)}
function maioGrade(x){return (maioH(x+.73)-maioH(x-.73))/1.46}
function maioRoad(x,s){return x>=-10&&x<=1230&&Math.abs(s-maioS(x))<=12.1}
function parkStreet(x,s){
 if(s>=698&&s<=1012&&Math.abs(x)<=10)return true
 if(x>=370&&x<=1230&&Math.abs(s-708)<=10)return true
 if(s>=698&&s<=1180&&(Math.abs(x-660)<=10||Math.abs(x-1220)<=10))return true
 return x>=650&&x<=1230&&Math.abs(s-1170)<=10
}
function parkName(q){
 if(q.express)return parque.road
 if(q.s>=1160)return parque.park
 if(q.s>718&&Math.abs(q.x-660)<=10)return parque.edge
 if(q.s>718&&Math.abs(q.x-1220)<=10)return parque.south
 if(q.x>380)return paulista.cross[3]
 return paulista.avenues[1]
}
function parkLayer(q,x,s){
 if(q.express&&x>40.5&&x<1176.5&&Math.abs(s-maioS(x))<.58)return -1
 if(q.express){
  if((x<=10||x>=1210)&&parkStreet(x,s))return 0
  return maioRoad(x,s)?2:-1
 }
 if(maioRoad(x,s)&&(x<30||x>1190)&&!parkStreet(x,s))return 2
 return parkStreet(x,s)?0:-1
}
function spGrade(q){
 if(!q)return 0
 if(q.s< -510)return northGrade(q.s)*Math.cos(q.yaw)
 if(inPin(q.x,q.s))return pinGrade(q.x)*Math.sin(q.yaw)
 return (q.lower?noveGrade(q.x):q.express?maioGrade(q.x):0)*Math.sin(q.yaw)
}
function districtEdge(q){
 if(!q)return Infinity
 const {x,s,yaw}=q,dx=Math.sin(yaw),ds=Math.cos(yaw)
 if(inJardins(x,s)||auroraRoad(x,s)||ds<-.48&&s>=-10&&(Math.abs(x)<10||Math.abs(x-850)<10)||ds>.48&&s< -1189&&(Math.abs(x-250)<10||Math.abs(x-850)<10))return Infinity
 if(s< -510)return Math.min(ds<-.48?s+1410:ds>.48&&x<1440?-1190-s:Infinity,dx>.48?1460-x:dx<-.48?x-240:Infinity)
 if(inPin(x,s))return Math.min(ds<-.48&&x>1460?s+510:ds>.48?510-s:Infinity,dx>.48?1660-x:Infinity)
 if(s>718||x>380)return Infinity
 return Math.min(ds<-.48?s+10:Infinity,ds>.48&&Math.abs(x)>10?718-s:Infinity,
  dx<-.48&&!([0,188,440].some(v=>Math.abs(s-v)<=10))?x+190:Infinity,dx>.48&&Math.abs(s)>10&&Math.abs(s-708)>10?380-x:Infinity)
}
function parkSurface(slab,xyz,uv,idx){
 slab(-10.5,10.5,838,1013)
 slab(527,1230.5,697.5,718.5)
 for(const x of [660,1220]){
  slab(x-10.5,x+10.5,718.5,1180.5)
 }
 slab(670.5,1209.5,1159.5,1180.5)
 for(let x=10.5;x<1209.5;x+=4){
  const y=Math.min(x+4,1209.5),n=xyz.length/3
  for(const [a,side] of [[x,-1],[y,-1],[y,1],[x,1]]){
   const s=maioS(a)+side*12.5
   xyz.push(a-95,s-354,maioH(a))
   uv.push((a-95)/16+.5,(s-354)/440+1.1)
  }
  idx.push(n,n+1,n+2,n,n+2,n+3)
 }
}
// Opposite streams share an oval route with continuous hairpins at each end.
const parkFleet=[3,6,9,12,15,18,21,24,27,30,33],parkLength=1160
function parkPose(c){
 const path=c.park,back=path.d>=path.half
 const sign=back?-1:1,t=path.d%path.half
 const a=Math.max(0,t-parkLength)/path.r
 c.at=(back?1190:30)+sign*(Math.min(t,parkLength)+path.r*Math.sin(a))
 c.track=maioS(c.at)-sign*path.r*Math.cos(a)
 c.across=true;c.dir=sign;c.level=maioH(c.at)
 c.heading=sign*Math.PI/2-a-maioBend(c.at)
 c.obj.rotation.x=Math.atan(sign*maioGrade(c.at))
 c.signal.position.x=-.83
 c.signal.visible=t>parkLength-27&&b.t%.65<.33
}
function parkTraffic(c,dt){
 const path=c.park,period=2*path.half
 const remain=parkLength-path.d%path.half
 let goal=Math.min(c.goal,Math.sqrt(16+6*Math.max(0,remain)))
 let gap=Infinity,leader=0
 for(const a of cars){
  if(!a.park||a===c||a.park.r!==path.r)continue
  const space=(a.park.d-path.d+period)%period-(c.l+a.l)/2
  if(space<gap){gap=space;leader=a.speed}
 }
 const dx=b.sp.x-c.at,ds=b.sp.s-c.track
 const f=Math.sin(c.heading),a=Math.cos(c.heading),forward=dx*f+ds*a
 if(Math.abs(c.elevation)<2&&forward>0&&Math.abs(dx*a-ds*f)<c.halfWidth+.85&&forward-c.l/2-1<gap){
  gap=forward-c.l/2-1;leader=Math.max(0,b.v*Math.cos(b.sp.yaw-c.heading))
 }
 goal=Math.min(goal,Math.sqrt(leader**2+7*Math.max(0,gap-2)))
 c.brake.visible=goal<c.speed-.2||goal<.2
 c.speed+=clamp(goal-c.speed,-7*dt,2.2*dt)
 c.speed=Math.min(c.speed,Math.max(0,leader+(gap-1)/dt))
 path.d=(path.d+c.speed*dt)%period;c.rotation+=dt*c.speed/.32
 parkPose(c)
}
function parkSpawn(c,i){
 const k=parkFleet.indexOf(i)
 if(k<0)return
 const r=c.l>6||k%3===0?10:6.15
 c.park={d:[126,1790,519,1420,687,2120,1040,368,1600,1950,892][k],r,half:parkLength+Math.PI*r}
 c.speed=16;c.goal=18+(k%4)*1.7
 parkPose(c)
}
function parkStart(q,id){
 const x=id===3?98:1070
 Object.assign(q,{express:true,x,s:maioS(x)+(id===3?-2:2),yaw:(id===3?1:-1)*Math.PI/2-maioBend(x),
  h:maioH(x),visited:new Set([parque.road])})
}
function parkMap(g,q){
 const px=x=>11+(x+190)*.115,py=s=>184-s*.128
 for(const width of [5,2]){
  g.lineWidth=width;g.strokeStyle=width===5?'#283c4d':'#849aa6'
  g.beginPath()
  for(const x of paulista.x){g.moveTo(px(x),py(0));g.lineTo(px(x),py(x===0?1000:708))}
  for(const s of paulista.s){g.moveTo(px(-180),py(s));g.lineTo(px(s===708?1220:370),py(s))}
  for(const x of [660,1220]){g.moveTo(px(x),py(708));g.lineTo(px(x),py(1170))}
  g.lineTo(px(660),py(1170));g.stroke()
 }
 g.fillStyle='#24553f';g.fillRect(px(690),py(976),57,30)
 g.fillStyle='#59a6b2';g.beginPath();g.ellipse(px(965),py(844),19,8,-.19,0,Math.PI*2);g.fill()
 g.strokeStyle='#28dcb6';g.lineWidth=4;g.beginPath()
 for(let x=0;x<=1220;x+=10)g.lineTo(px(x),py(maioS(x)))
 g.stroke()
 g.fillStyle='#c7eae8';g.font='bold 10px Arial'
 g.fillText('23 DE MAIO',46,py(1000)-7);g.fillText('PARQUE',px(761),py(876))
 g.fillText('PAULISTA',39,py(547));g.fillText('IBIRAPUERA',96,21)
 g.fillStyle='#ffb253'
 for(const c of cars)g.fillRect(px(c.across?c.at:c.track)-1,py(c.across?c.track:c.at)-1,2,2)
 g.save();g.translate(px(q.x),py(q.s));g.rotate(q.yaw)
 g.beginPath();g.moveTo(0,-8);g.lineTo(5,5);g.lineTo(0,3);g.lineTo(-5,5);g.closePath()
 g.fillStyle='white';g.fill();g.restore()
}
function parkHint(q){
 if(q.express){
  const sign=Math.sin(q.yaw)>0?1:-1
  const bridge=sign>0?600:720,approach=(bridge-q.x)*sign
  if(approach>0)return 'Viaduto • '+Math.ceil(approach)+' m'
  return (sign>0?'Rubem Berta':'Paulista')+' • '+Math.ceil(Math.abs((sign>0?1220:0)-q.x))+' m'
 }
 if(q.s<=718&&q.x>380)return 'Ibirapuera • '+Math.ceil(Math.abs(q.x-660))+' m'
 if(q.s>=1160)return 'Contorno do parque'
 return (Math.cos(q.yaw)>0?'23 de Maio':'Brigadeiro')+' • '+Math.ceil(Math.abs(q.s-(Math.cos(q.yaw)>0?maioS(q.x):708)))+' m'
}

// The four sloped faces use the same base and taper toward the cap.
const memorial=new T.CylinderGeometry(.074,.68,1,4).rotateY(Math.PI/4)
const turfBox=new T.BoxGeometry()
const turfMat=new T.MeshStandardMaterial({roughness:1,metalness:0,envMapIntensity:.27})
turfMat.onBeforeCompile=function(shader){
 bend.call(this,shader)
 shader.uniforms.turfNoise={value:grain}
 shader.vertexShader='varying vec2 grassPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  grassPoint=(instanceMatrix*vec4(position,1.)).xz;
 `)
 shader.fragmentShader='varying vec2 grassPoint;uniform sampler2D turfNoise;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  float field=texture2D(turfNoise,grassPoint*.014).g;
  float localTint=texture2D(turfNoise,grassPoint*.162).g;
  diffuseColor.rgb*=vec3(.39,.52,.27)+vec3(.64,.52,.35)*field+.35*localTint;
 `)
}
const lagoShape=new T.CylinderGeometry(.5,.5,1,64)
const lagoMat=new T.MeshPhysicalMaterial({roughness:.17,metalness:.31,clearcoat:.55})
const parkClock={value:0}
lagoMat.onBeforeCompile=function(shader){
 bend.call(this,shader)
 shader.uniforms.seconds=parkClock
 shader.fragmentShader='uniform float seconds;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
 #include <normal_fragment_maps>
 float wave=sin(vViewPosition.x*.82+seconds)+sin(vViewPosition.z*2.24+seconds*1.4);
 normal=normalize(normal+vec3(wave*.039,wave*.052,0.));
 `)
}
function parkBuild(p,boards){
 let seed=17198
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const lamps=[]
 function pole(x,s,h,dx,ds){
  p(0x525d64,x,h+5,-s,.16,10,.16)
  p(0x717d82,x+dx/2,h+10,-s-ds/2,Math.abs(dx)+.17,.15,Math.abs(ds)+.17)
  p(0xffedc7,x+dx,h+9.92,-s-ds,1.17,.11,.7,cube,0,0,0,true)
  lamps.push([x+dx,s+ds,h+9.68])
 }
 function tree(x,s,h){
  p(0x5c4530,x,h*.28,-s,.3+h*.012,h*.63,.3+h*.012,tube)
  const tint=[0x74a455,0x8cb561,0x62965a,0x9aa653,0x7da36a][Math.floor(rnd()*5)]
  const a=rnd()*3
  for(let i=0;i<5;i++)p(tint,x,h*(.74+.05*(i%2)),-s,h*(1.02-.06*(i%3)),h*(.9+.05*(i%2)),1,crownPlane,(i-2)*.07,a+i*.628)
 }
 // Grass verge outside the district. Paved strips sit above this terrain.
 p(0x69804c,960,-.32,-849,866,.56,1004,turfBox)
 p(0x566b45,55,-.32,-1160,945,.56,644,turfBox)
 for(const [x,s,w,l] of [[938,842,324,147],[1084,865,141,110],[524,905,130,94]]){
  p(0x25606d,x,-.003,-s,w,.06,l,lagoShape)
 }
 for(let i=0;i<860;i++){
  const x=-135+rnd()*1510,s=726+rnd()*558
  if(Math.abs(s-maioS(x))<19||Math.abs(x)<19||Math.abs(x-660)<20||Math.abs(x-1220)<21||Math.abs(s-1170)<16)continue
  if(x<527&&s<849||x>710&&x<1178&&s<980||x<612&&s<955&&s>846||Math.abs(x-826)<29&&s<1040)continue
  tree(x,s,4+rnd()*12)
 }
 for(let i=0;i<120;i++){
  const x=716+rnd()*470,s=i%2?736+rnd()*20:937+rnd()*33
  if(Math.abs(x-826)>36)tree(x,s,4+rnd()*8)
 }
 // Riverbank grass, path edges, tree groups and park railings.
 for(let i=0;i<196;i++){
  const a=i*2*Math.PI/196
  for(const [cx,cs,w,l] of [[938,842,165,76],[524,905,67,50]]){
   const x=cx+w*Math.cos(a),s=cs+l*Math.sin(a)
   if(cx===938&&x>1026&&Math.abs(s-865)<60)continue
   p(i%3?0x758c44:0x638742,x,.08,-s,3.4,.38+rnd()*.68,3.3,verge,0,a)
   if(i%9===0)tree(x+Math.cos(a)*5,s+Math.sin(a)*5,4+rnd()*5)
  }
 }
 for(let i=0;i<550;i++){
  const x=715+rnd()*462,s=748+rnd()*223
  if(Math.abs(x-826)<32&&s>914||Math.abs(s-770)<3||Math.abs(s-921)<3)continue
  const water=((x-938)/171)**2+((s-842)/81)**2<1||((x-1084)/76)**2+((s-865)/59)**2<1
  if(water)continue
  p(i%2?0x688544:0x4e713f,x,.1,-s,4+rnd()*6,2.4,5+rnd()*6,verge,0,x)
  if(i%2===0)tree(x,s,5+rnd()*9)
 }
 for(const [x,s,w,l] of [[784,909,78,2.2],[1046,790,122,2.4],[910,935,2.8,65],[975,765,2.8,68],[1042,932,2.3,59]]){
  p(0xbfae8d,x,.053,-s,w,.074,l)
 }
 for(const [x,s,w,l] of [[939,770,458,3],[942,921,435,3],[714,846,3,155],[1166,846,3,155],[826,945,3,53]]){
  p(0xb09c78,x,.019,-s,w,.12,l)
 }
 for(let n=0;n<158;n++){
  const s=723+2*n
  if(s>1007)break
  p(0x243f38,675,.73,-s,.09,1.55,.09)
  for(const y of [.27,1.35])p(0x455a4a,675,y,-s,.089,.075,2.05)
  if(n%11===0)tree(689,s,7+rnd()*7)
  if(n%6===0)p(0x44804a,677,.65,-s,2.22,1.72,6.1,crownPlane,0,1.57)
  if(n%8===0){
   p(0x783f27,682,.54,-s,1,.18,3.2)
   p(0x864b26,682.4,.93,-s,.15,.86,3.17)
   for(const d of [-1,1])p(0x1d2824,682,.3,-s+d,.36,.61,.14)
  }
 }
 for(let i=0;i<130;i++){
  const x=445+rnd()*175,s=738+rnd()*87
  tree(x,s,4+rnd()*10)
 }
 for(let n=0;n<85;n++){
  const x=700+n*6
  p(0x4a6844,x,.2,-(maioS(x)-15),7,1.2,2.5,verge,0,n)
 }
 // Obelisk and terraced forecourt. No imported landmark geometry.
 for(let j=0;j<5;j++)p(0xb5ae99,826,.23+j*.46,-957,51-6*j,.46,53-6*j,turfBox)
 p(0xeee5ca,826,32.3,-957,14,60,14,memorial)
 for(const side of [-1,1])for(let k=-3;k<=3;k++)p(0x868479,826+k*.8,5.4,-957+side*6.45,.37,5.7,.26)
 for(const side of [-1,1])for(let n=0;n<6;n++)p(0x375d33,826+side*21,1.32,-934-9*n,4,3.5,6,ball)
 for(let i=0;i<76;i++){
  const x=40+17*i,h=19+rnd()*77
  p(urbanPalette[i%7],x,h/2,-(1224+96*rnd()),14+rnd()*17,h,23,towerBox)
  if(x>535&&jardins.x.every(v=>Math.abs(v-x)>26))p(urbanPalette[(i+2)%7],x,h/2,-(635+rnd()*38),16,h,22,towerBox)
 }
 // Elevated avenue, safety rails, expansion joints and central separation.
 for(let x=12.5;x<1209.5;x+=4){
  const s=maioS(x),h=maioH(x),angle=maioBend(x),roll=Math.atan(maioGrade(x))
  function segment(col,y,d,w,H,l){p(col,x,h+y,-s+d,w,H,l,cube,0,angle,roll)}
  if(h>.05)segment(0x696a65,-.68,0,4.09,1.31,25.2)
  if(h>4.5&&Math.abs(x-660)>22&&Math.floor(x/4)%9===0){
   for(const side of [-1,1])p(0x8c8982,x,h*.46,-s+side*7,2.1,h,2.6)
  }
  if(x<15||x>1208)continue
  if(x>=42&&x<1176){
   segment(0x666960,.35,0,4.07,.69,.47)
   segment(0xd8d3c4,.714,0,4.07,.072,.47)
  }
  for(const side of [-1,1]){
   if(x>=42&&x<1176)segment(0xf1bd41,.023,side*.67,4.07,.018,.14)
   segment(white,.024,side*11.98,4.07,.019,.13)
   if(Math.floor(x/4)%2===0)for(const lane of [4.38,8.16])segment(white,.024,side*lane,3.65,.02,.12)
   segment(0x95948f,.35,side*12.48,4.07,.86,.4)
   segment(0x505b59,1.13,side*12.48,4.07,.083,.096)
   segment(0x515655,.95,side*12.48,.083,.43,.089)
   if(Math.floor(x/4)%2===0)segment(0xffbc54,.62,side*12.25,.32,.11,.055)
   if(Math.floor(x/4)%9===0)pole(x,s+side*12.62,h,0,-side*4.2)
  }
 }
 for(const [x,dir,label,sub] of [[68,1,'23 DE MAIO','↑ IBIRAPUERA'],[435,1,'VIADUTO','↑ PARQUE'],[976,1,'RUBEM BERTA','250 m'],[1100,-1,'23 DE MAIO','↑ PAULISTA'],[486,-1,'PAULISTA','↑ CENTRO'],[1139,1,'↶ RETORNO','↑ RUBEM BERTA'],[79,-1,'↶ RETORNO','↑ PAULISTA']]){
  const s=maioS(x),h=maioH(x)
  for(const d of [-12.94,12.94])p(0x454f57,x,h+4,-s+d,.2,8,.24)
  p(0x46525a,x,h+7.88,-s,.32,.29,26.1)
  boards.push([label,sub,x-dir*.22,-s+dir*6.2,-dir*Math.PI/2,h+6.7])
 }
 // Approach roads in both directions.
 for(const [across,fixed,begin,end] of [[false,0,719,987],[true,708,381,1209],[false,660,719,1159],[false,1220,719,1159],[true,1170,671,1209]]){
  for(let d=begin+2;d<end;d+=4){
   if(across&&fixed===708&&[660,850,1220].some(v=>Math.abs(d-v)<14)||!across&&fixed===1220&&Math.abs(d-1000)<13)continue
   const x=across?d:fixed,s=across?fixed:d
   p(0xf0ae30,x,.018,-s,across?4.05:.19,.018,across?.19:4.05)
   for(const side of [-1,1]){
    const mark=(color,offset,y,w,h,l)=>p(color,x+(across?0:side*offset),y,-s+(across?side*offset:0),across?l:w,h,across?w:l)
    mark(white,9.54,.016,.13,.02,4.05)
    if((d-begin)%8===2)mark(white,4.2,.016,.12,.02,3.56)
    mark(0xa3a299,11.85,.06,2.7,.15,4.05)
    if((d-begin)%36===2&&(x!==660||Math.abs(s-maioS(x))>23))
     pole(x+(across?0:side*11),s+(across?side*11:0),0,across?0:-side*3,across?-side*3:0)
   }
  }
 }
 for(const [x,s,angle,name,sub] of [[0,971,0,'23 DE MAIO','IBIRAPUERA →'],[637,708,-Math.PI/2,'IBIRAPUERA','← PARQUE'],[1220,972,0,'23 DE MAIO','← PAULISTA'],[660,977,0,'PARQUE','↑ SOB O VIADUTO']]){
  p(0x41464c,x,7.3,-s,21,.22,.2,cube,0,angle)
  for(const sign of [-1,1])p(0x454d54,x+10.45*sign*Math.cos(angle),3.65,-s-10.45*sign*Math.sin(angle),.19,7.3,.19)
  boards.push([name,sub,x+5*Math.cos(angle),-s-5*Math.sin(angle),angle,6.39])
 }
 paulista.parkLights=lamps
}
function parkLight(q){
 parkClock.value=b.t
 currentMat.envMapIntensity=lagoMat.envMapIntensity=.68-.57*dark

 const a=Math.cos(q.yaw),f=Math.sin(q.yaw)
 if(!q.express&&Math.abs(q.x-660)<12&&Math.abs(q.s-maioS(q.x))<15){
  beam.intensity=213;rain.visible=false
 }
 if(dark<.01||noveCover(q)>.6)return
 const closest=[]
 for(const [x,s,y] of paulista.parkLights){
  const dx=x-q.x,ds=s-q.s,d=dx*dx+ds*ds
  if(d>13225)continue
  const z=-dx*f-ds*a
  closest.push({x:dx*a-ds*f,z,h:y-q.h,d,rank:d+(z>18?9000:0)})
 }
 closest.sort((u,v)=>u.rank-v.rank)
 for(let i=0;i<Math.min(lampFootprints.length,closest.length);i++){
  const o=closest[i]
  lampFootprints[i].set(o.x,o.z,o.h,dark*(1-T.MathUtils.smoothstep(o.d,7000,13225)))
  if(i<4){
   const l=streetPool[i]
   l.position.set(o.x,o.h,o.z)
   l.intensity=dark*178*(1-T.MathUtils.smoothstep(o.d,225,560))
  }
 }
}
// The scene is rider-relative, so convert both points from district coordinates.
function parkOverlook(){
 const q=b.sp
 const a=Math.cos(q.yaw),f=Math.sin(q.yaw)
 function local(x,y,s){
  const dx=x-q.x,ds=s-q.s
  return new T.Vector3(dx*a-ds*f,y-q.h,-dx*f-ds*a)
 }
 const angle=q.orbit||0
 if(auroraRoad(q.x,q.s)){
  cam.position.copy(local(395+175*Math.cos(angle),124+q.zoom,-440+160*Math.sin(angle)))
  cam.lookAt(local(395,0,-440))
 }else if(q.s< -510){
  cam.position.copy(local(850-135*Math.cos(angle),64+q.zoom,-1300+145*Math.sin(angle)))
  cam.lookAt(local(850,12,-1300))
 }else if(inPin(q.x,q.s)){
  cam.position.copy(local(1550-156*Math.cos(angle),67+q.zoom,155*Math.sin(angle)))
  cam.lookAt(local(1550,7,0))
 }else{
 cam.position.copy(local(837-107*Math.cos(angle),56+q.zoom,952+92*Math.sin(angle)))
 cam.lookAt(local(858,17,913))
 }
 cam.fov=61
 scene.fog.density*=(q.s< -510||inPin(q.x,q.s))?.76:.55
 sky.position.copy(cam.position)
}
function parkToggle(){
 if(!b.sp||state!=='play'&&state!=='overlook')return
 keys.clear()
 if(state==='overlook'){
  state='play';sky.position.set(0,0,0);$('parkNotice').hidden=true;$('hud').hidden=false
  return
 }
 $('parkNotice').textContent=(auroraRoad(b.sp.x,b.sp.s)?'AURORA':b.sp.s< -510?'TIETÊ':inPin(b.sp.x,b.sp.s)?'PINHEIROS':'IBIRAPUERA')+'  •  A/D girar  W/S altura  •  M voltar'
 state='overlook';b.sp.orbit=1.02;b.sp.zoom=0
 $('parkNotice').hidden=false;$('hud').hidden=true
}
function parkOrbit(dt){
 const q=b.sp
 const axis=i=>Math.abs(pad?.axes[i]||0)>.12?pad.axes[i]:0
 q.orbit+=dt*(Number(keys.has('KeyD'))-Number(keys.has('KeyA'))+axis(0))*.83
 q.zoom=clamp(q.zoom+dt*36*(Number(keys.has('KeyW'))-Number(keys.has('KeyS'))-axis(1)),-27,48)
}
