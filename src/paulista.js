'use strict'
// Fictional compressed São Paulo district. x points toward Jardins, s toward Paraíso.
const paulista={
 x:[-180,0,96,370],s:[0,188,440,708],
 avenues:['R. São Carlos do Pinhal','Av. Paulista','Alameda Santos','R. Estados Unidos'],
 cross:['Av. Rebouças','R. Augusta','R. Pamplona','Av. Brig. Luís Antônio'],
 signals:[new T.BoxGeometry(),new T.BoxGeometry()],
 coastPlane:road.geometry
}
function spName(i,x){return i===0&&x<0?'R. da Consolação':paulista.cross[i]}
function nearestSP(a,x){return a.reduce((k,v,i)=>Math.abs(v-x)<Math.abs(a[k]-x)?i:k,0)}
function spStreet(x,s){
 const p=paulista,i=nearestSP(p.x,x),j=nearestSP(p.s,s)
 return Math.abs(p.x[i]-x)<Math.abs(p.s[j]-s)?p.avenues[i]:spName(j,x)
}
function spAllowed(x,s){
 const p=paulista
 return x>=p.x[0]-10&&x<=p.x[3]+10&&s>=-10&&s<=718&&
  (p.x.some(a=>Math.abs(a-x)<=10)||p.s.some(a=>Math.abs(a-s)<=10))
}
function spReset(){
 if(!paulista.group)spBuild()
 const startAt=idx('spStart'),dirTo=startAt===1?1:-1
 b.sp={tank:.65,health:.85,service:0,x:5.4,s:98,yaw:0,visited:new Set(['Av. Paulista']),last:0,lower:false,h:0}
 if(startAt===14||startAt===15)Object.assign(b.sp,{x:1224.25,s:148,yaw:0,visited:new Set([jardins.names[1]])})
 else if(startAt===13)Object.assign(b.sp,{x:-704,s:-589,yaw:Math.PI,visited:new Set(['Av. do Oeste'])})
 else if(startAt===12)Object.assign(b.sp,{x:-635,s:188,yaw:Math.PI/2,visited:new Set(["Alameda Central"])})
 else if(startAt===11)Object.assign(b.sp,{x:395,s:-481,yaw:0,visited:new Set(['Praça Aurora'])})
 else if(startAt>=8)northStart(b.sp,startAt)
 else if(startAt>=5)pinStart(b.sp,startAt)
 else if(startAt>=3)parkStart(b.sp,startAt)
 else if(startAt)Object.assign(b.sp,{x:startAt===1?-152:333,s:nove.s-dirTo*3,yaw:dirTo*Math.PI/2,
  lower:true,h:noveHeight(startAt===1?-152:333),visited:new Set([nove.name])})
 if(startAt===15){
  makeAtlas();b.sp.lap={index:0};lapTarget(b.sp)
 }
 const percent=+$('density').value,westAt=Math.ceil(35*percent/100),northAt=westAt+Math.ceil(12*percent/100)
 cars.forEach((c,i)=>{
  const line=i%16,across=line%2===1,dir=line%4<2?1:-1
  const lane=Math.floor(line/4+1)%4
  const coords=across?paulista.x:paulista.s
  const span=coords[3]-coords[0]
  const start=coords[0]+((.48+line*.317+Math.floor(i/16)*.333)%1)*span
  Object.assign(c,{across,dir,indexSP:lane,at:start,track:(across?paulista.s:paulista.x)[lane]+(across?-dir:dir)*(i>=16?5.4:1.9),
   speed:7,goal:10+(i%5),heading:across?dir*Math.PI/2:dir===1?0:Math.PI})
  if(coords.some(k=>Math.abs(k-start)<24))c.at=coords[nearestSP(coords,start)]-dir*29
  if(i===32)c.at=42
  if(i===2)c.at=164
  if(i===4)c.at=216
  if(i===1)c.at=-41
  c.city=c.freight=c.aurora=c.park=c.river=c.loop=null;c.level=0;c.obj.rotation.order='YXZ';c.obj.rotation.x=0
  if(i===5||i===7){
   c.loop={leg:0,distance:i===5?89:282,sign:i===5?1:-1,turns:0}
   localPose(c)
  }
  const cityAt=northAt+Math.ceil(10*percent/100)
  if(i>=cityAt)jardimSpawn(c,i-cityAt,cars.length-cityAt)
  else if(i>=northAt)northSpawn(c,i-northAt)
  else if(i>=westAt)riverSpawn(c,i-westAt)
  else parkSpawn(c,i)
  spRelative(c)
 })
 districtFleet(true);freightInit()
}
function spRelative(c){
 const p=b.sp,a=Math.cos(p.yaw),f=Math.sin(p.yaw)
 const dx=(c.across?c.at:c.track)-p.x,ds=(c.across?c.track:c.at)-p.s
 c.x=dx*a-ds*f;c.z=dx*f+ds*a
 c.elevation=c.level-p.h
 c.obj.rotation.y=p.yaw-c.heading
}
function spPhase(across){
 const phase=(b.t+(across?12:0))%24
 return phase<8?2:phase<10?1:0
}
function spTraffic(dt){
 crossStep(b.sp,dt);jkStep(b.sp,dt)
 districtFleet(false)
 for(const c of cars){
  if(c.city)jardimTraffic(c,dt)
  else if(c.freight)freightStep(c,dt)
  else if(c.aurora)riverTraffic(c,dt,c.aurora)
  else if(c.river)riverTraffic(c,dt)
  else if(c.park)parkTraffic(c,dt)
  else if(c.loop)localStep(c,dt)
  else straightSP(c,dt)
  spRelative(c)
  if(!b.walk&&Math.abs(c.elevation)<2&&c.x*c.x+c.z*c.z<64){
   const n=vehicleContact(c)
   if(n){crash('Colisão • '+(auroraRoad(b.sp.x,b.sp.s)?auroraName(b.sp):b.sp.s< -510?northName(b.sp):inPin(b.sp.x,b.sp.s)?pinName(b.sp):b.sp.lower?nove.name:b.sp.express?parque.road:spStreet(b.sp.x,b.sp.s)),c,n);return}
  }
 }
}
const lateralStops=[0,188,314,440,708]
function straightSP(c,dt){
  const coords=c.across?paulista.x:c.indexSP===0||c.indexSP===3?lateralStops:paulista.s
  let gap=Infinity,leader=0
  if(spPhase(c.across)!==2)for(const at of coords){
   const d=(at-c.at)*c.dir-16-c.l*.5
   if(d>=-.25&&d<gap&&(d>c.speed*c.speed/15-.3||spPhase(c.across)===0))gap=d
  }
  for(const other of cars){
   if(other===c||c.across!==other.across||other.track!==c.track)continue
   const d=(other.at-c.at)*c.dir
   if(d>0&&d-(c.l+other.l)*.5<gap){gap=d-(c.l+other.l)*.5;leader=other.speed}
  }
  const dx=(c.across?b.sp.x:b.sp.s)-c.at,lat=(c.across?b.sp.s:b.sp.x)-c.track
  if(Math.abs(c.elevation)<2&&Math.abs(lat)<c.halfWidth+.7&&dx*c.dir>0&&dx*c.dir-1-c.l/2<gap){
   gap=dx*c.dir-1-c.l/2;leader=Math.max(0,b.v*Math.cos(b.sp.yaw-c.heading))
  }
  const target=Math.min(c.goal,Math.sqrt(leader**2+6*Math.max(0,gap-1.2)))
  c.brake.visible=c.speed>target+.12||target<.3
  c.speed+=clamp(target-c.speed,-6*dt,1.9*dt)
  if(gap<1.2&&leader===0&&gap>=-.25)c.speed=0
  c.rotation+=dt*c.speed/.32;c.at+=c.speed*dt*c.dir
  if(c.at>coords.at(-1)+55||c.at<coords[0]-55)c.at=c.dir>0?coords[0]-54:coords.at(-1)+54
}
function spDrive(dt,lateral,level,turn){
 const q=b.sp
 // Planar yaw integrates lateral acceleration. Settle parallel to a nearby street.
 const travel=b.v*dt/Math.hypot(1,spGrade(q))
 const walking=b.v*Math.tan(b.bar)/(save.model===4?1.69:1.46)
 const dynamic=T.MathUtils.smoothstep(b.v,2.5,6.5)
 const yawRate=clamp((1-dynamic)*walking+dynamic*lateral/Math.max(3,b.v),-1.56,1.56)
 q.look=(q.look||0)+(yawRate-(q.look||0))*(1-Math.exp(-dt*6))
 q.yaw+=yawRate*dt
 const axis=Math.round(q.yaw/(Math.PI/2))*Math.PI/2
 const follow=q.express&&Math.abs(Math.sin(axis))>.7&&level<2
 const diff=axis-q.yaw-(follow?maioBend(q.x):0)
 if(level<2&&Math.abs(turn)<.12&&Math.abs(diff)<.27){
  // Fade alignment in as the bars recenter. Avoid snapping on the open square.
  const assist=inSquare(q.x,q.s)&&!follow?0:clamp(1-Math.abs(b.steer)*3)
  const release=(1-T.MathUtils.smoothstep(Math.abs(turn),.01,.12))*(1-T.MathUtils.smoothstep(Math.abs(diff),.18,.27))
  const limit=dt*(level===0?.52:.37)
  q.yaw+=clamp(diff*(1-Math.exp(-travel*.36*assist*release)),-limit,limit)
 }
 if(follow&&Math.abs(diff)<.23)q.yaw+=maioBend(q.x)-maioBend(q.x+Math.sin(q.yaw)*travel)
 const x=q.x+Math.sin(q.yaw)*travel,s=q.s+Math.cos(q.yaw)*travel
 b.side=0;b.x=0
 const layer=noveNext(q,x,s)
 if(layer<0){
  if(jardimMedian(x,s)&&inJardins(q.x,q.s)&&Math.abs(Math.sin(q.yaw))<.36){
   q.yaw-=Math.sin(q.yaw)*Math.sign(Math.cos(q.yaw))*Math.min(1,dt*12);b.v*=Math.exp(-dt*2);q.s=s;return
  }
  if(!inJardins(q.x,q.s)&&!oesteStreet(q.x,q.s)&&(x< -190||x>1660||x>1230&&s>510||s< -1410||s< -510&&(x<240||x>1460)||s< -10&&s>=-510&&x<=380||s>1180||s>718&&s<720&&Math.abs(x)>10&&x<=380||x>380&&x<382&&s<698&&Math.abs(s)>10)){
   // Auto-return at the perimeter only. Never pass through a city block.
   q.yaw+=Math.PI
   b.v=b.frontSpeed=b.rearSpeed=0
   b.lift=b.liftRate=b.lean=b.rollRate=0
   b.gesture=0;b.descent=null;b.assisted=false
   flash('Limite do bairro • retorno')
   return
  }
  if(b.v>6){crash(q.express?'Impacto na barreira':'Impacto na calçada');return}
  if(inJardins(q.x,q.s)){
   // Project slow curb contacts onto the open axis instead of flipping the camera.
   const along=noveNext(q,q.x,s)>=0
   const target=along?(Math.cos(q.yaw)>=0?0:Math.PI):Math.sign(Math.sin(q.yaw)||1)*Math.PI/2
   const angle=target-q.yaw
   q.yaw+=clamp(Math.atan2(Math.sin(angle),Math.cos(angle)),-dt*2,dt*2)
   b.v*=Math.exp(-dt*5)
   if(along)q.s=s
   else if(noveNext(q,x,q.s)>=0)q.x=x
   return
  }
  b.v=b.frontSpeed=b.rearSpeed=0
  if(b.t>q.last){flash('Retorno assistido');q.last=b.t+1}
  q.yaw+=Math.PI
  return
 }
 setDistrictPoint(q,x,s,layer)
}
function setDistrictPoint(q,x,s,layer){
 q.x=x;q.s=s;q.lower=layer===1;q.express=layer===2;q.h=layer===4?northHeight(s):layer===3?pinHeight(x):q.lower?noveHeight(x):q.express?maioH(x):0
 if(layer===6)q.visited.add(jardimName(x,s))
 else if(layer===5)q.visited.add(auroraName(q))
 else if(layer===4)q.visited.add(northName(q))
 else if(layer===3)q.visited.add(pinName(q))
 else if(q.lower)q.visited.add(nove.name)
 else if(q.s>718||q.x>380)q.visited.add(parkName(q))
 else if(Math.min(...paulista.x.map(a=>Math.abs(x-a)))>10||Math.min(...paulista.s.map(a=>Math.abs(s-a)))>10)
  q.visited.add(spStreet(x,s))
}
// Partition the largest batches so every camera and shadow pass can cull
// individual neighbourhoods using the renderer's normal frustum tests.
function districtBatches(group){
 const matrix=new T.Matrix4(),color=new T.Color()
 let total=0,kept=0,tiles=0
 for(const mesh of [...group.children]){
  if(!mesh.isInstancedMesh||mesh.count<600||paulista.signals.includes(mesh.geometry))continue
  const cells=new Map()
  total+=mesh.count
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,matrix)
   const x=Math.floor(matrix.elements[12]/176),z=Math.floor(matrix.elements[14]/176)
   const key=x+','+z
   if(!cells.has(key))cells.set(key,[])
   cells.get(key).push(i)
  }
  for(const [key,indices] of cells){
   const tile=new T.InstancedMesh(mesh.geometry,mesh.material,indices.length)
   tile.name='SP '+key
   tile.castShadow=mesh.castShadow;tile.receiveShadow=mesh.receiveShadow
   tile.customDepthMaterial=mesh.customDepthMaterial
   indices.forEach((i,j)=>{
    mesh.getMatrixAt(i,matrix);tile.setMatrixAt(j,matrix)
    if(mesh.instanceColor){mesh.getColorAt(i,color);tile.setColorAt(j,color)}
   })
   tile.computeBoundingSphere()
   group.add(tile)
   tiles++;kept+=tile.count
  }
  group.remove(mesh)
  mesh.dispose()
 }
 group.userData.partition={total,kept,tiles}
}
function spBuild(){
 const p=paulista
 p.plane=noveSurface()
 let seed=1066
 function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 const boards=[]
 p.group=build(draw=>{
  noveBuild(draw,boards)
  parkBuild(draw,boards)
  pinBuild(draw,boards)
  auroraBuild(draw,boards)
  jardimBuild(draw,boards)
  // Draw crossing markings, stop bars and illuminated traffic signals.
  for(const [axis,roads,spans] of [[0,p.x,p.s],[1,p.s,p.x]]){
   for(const [id,fixed] of roads.entries()){
    function box(c,x,y,d,w,h,l,shape=cube,bright=false){
     if(axis)draw(c,d,y,-fixed+x,l,h,w,shape,0,0,0,bright)
     else draw(c,fixed+x,y,-d,w,h,l,shape,0,0,0,bright)
    }
    for(const side of [-1,1]){
     const end=spans[side>0?3:0]+side*11
     for(const k of [-1,1])box(0x283839,k*10.7,3.85,end,.2,7.7,.2)
     box(0x303e44,0,7.55,end,21.7,.21,.23)
     if(side<0&&axis&&id<3){boards.push(["CENTRO","CIRCUITO OESTE",end,-fixed-4.6,Math.PI/2]);continue}
     if(side<0&&!axis&&id===1){boards.push(['VILA AURORA','↑ MARGINAL TIETÊ',-4.6,-end,Math.PI]);continue}
     if(side>0&&axis&&id===0){boards.push(['REBOUÇAS','↑ PINHEIROS',end,-fixed+4.6,-Math.PI/2]);continue}
     const exit=side>0&&(axis?id===3:id===1)
     boards.push([exit?(axis?'IBIRAPUERA':'23 DE MAIO'):'↶  RETORNO',exit?'↑ SIGA EM FRENTE':'LIMITE DO BAIRRO',axis?end:fixed+side*4.6,axis?-fixed+side*4.6:-end,axis?-side*Math.PI/2:side>0?0:Math.PI])
    }
    for(const [j,k] of spans.entries()){
     if(j<3){
      const length=spans[j+1]-k-22
      for(const side of [-1,1]){
       if(axis===0&&(id===0||id===3)&&k===188){
        for(const end of [-1,1])box(0xe5ac39,side*.15,.012,nove.s+end*65.5,.125,.018,99)
       }else box(0xe5ac39,side*.15,.012,k+11+length/2,.125,.018,length)
       box(white,side*9.72,.01,k+11+length/2,.13,.015,length)
       for(let n=19;n<length-2;n+=8)if(axis||id===1||id===2||Math.abs(k+n-nove.s)>13)box(white,side*3.65,.012,k+n,.14,.018,3.3)
       for(let n=26;n<length;n+=32){
        if(!axis&&Math.abs(k+n-nove.s)<21)continue
        box(0x48515a,side*11.5,4.25,k+n,.16,8.5,.16)
        box(0x53616a,side*9.3,8.5,k+n,4.6,.13,.17)
        p.parkLights.push([axis?k+n:fixed+side*7.15,axis?fixed-side*7.15:k+n,8.29])
        box(0xffefce,side*7.15,8.37,k+n,1.06,.12,.49,cube,true)
        for(let m=0;m<2;m++){
         const tx=side*13.4,td=k+n+6
         draw(0xbfe5af,axis?td:fixed+tx,5.45,axis?-fixed+tx:-td,7.6,7.6,1,crownPlane,0,m*Math.PI/2+.25)
        }
        box(0x5c4632,side*13.4,2.4,k+n+6,.38,4.8,.38)
       }
      }
     }
     for(const side of [-1,1]){
      if(side===1&&j===0||side===-1&&j===3)continue
      for(let t=-8;t<=8;t++)box(white,t,.017,k-side*12.35,.53,.019,2.8)
      box(white,side*4.8,.016,k-side*15,9.25,.019,.28)
      box(0x444a50,side*10.93,3.65,k-side*10.7,.18,7.3,.18)
      box(0x444a50,side*6.34,7.25,k-side*10.7,9.3,.14,.14)
      box(0x141c21,side*2.56,6.46,k-side*10.7,.64,1.68,.34)
      box(white,side*2.56,6.46,k-side*10.94,.45,.44,.1,p.signals[axis])
      boards.push([axis?spName(id,k):p.avenues[id],axis?p.avenues[j]:spName(j,fixed),
       axis?k-side*10.71:fixed+side*6.72,axis?-fixed+side*6.72:-k+side*10.71,axis?-side*Math.PI/2:side>0?0:Math.PI])
     }
    }
   }
  }
  const xs=[-310,...p.x,505],ss=[-132,...p.s,855]
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
   const w=xs[i+1]-xs[i]-21,l=ss[j+1]-ss[j]-21
   const cx=xs[i]+10.5+w/2,cs=ss[j]+10.5+l/2
   if(j===2&&i>0&&i<4){
    const piece=(l-22)/2
    for(const side of [-1,1])draw(0x999791,cx,.05,-cs+side*(piece+22)/2,w,.2,piece)
   }else draw(0x999791,cx,.05,-cs,w,.2,l)
   const nx=Math.max(1,Math.floor(w/33)),nz=Math.max(1,Math.floor(l/35))
   const dx=(w-14)/nx,dz=(l-14)/nz
   for(let u=0;u<nx;u++)for(let v=0;v<nz;v++){
    if(u&&u<nx-1&&v&&v<nz-1)continue
    const x=cx+dx*(u+.5-nx/2),z=-cs+dz*(v+.5-nz/2)
    if(i>0&&i<4&&Math.abs(z+nove.s)<dz/2+11)continue
    if(i===2&&j===2&&u===0&&v===2){
     // Original elevated gallery with a clear public passage.
     draw(0x395264,x,11,z,dx-1,8,dz-1,officeBox)
     for(const k of [-1,1]){
      draw(0xc02c23,x+k*(dx/2-.8),8,z,.95,16,dz)
      draw(0xe73620,x,16,z+k*(dz*.5-1),dx,1.34,1.12)
     }
     continue
    }
    const h=13+rand()**1.45*79
    draw(urbanPalette[Math.floor(rand()*7)],x,h/2+4,z,dx-3,h,dz-3,towerBox)
    draw(0x202c36,x,2,z,dx-2,4,dz-2,officeBox)
    draw(0xc8c4b5,x,4.2,z,dx,.45,dz)
    draw(0x555861,x,h+5,z,dx*.6,2,dz*.64)
    for(const k of [-1,1]){
     for(const m of [-1,1])draw(0xc8c3b8,x+k*(dx/2-1.6),h/2+4,z+m*(dz/2-1.6),.68,h,.68)
     for(let offset=-dz/2+2;offset<dz/2-1;offset+=3.35)
      draw(0xa59d8d,x+k*(dx/2-1),2,z+offset,.24,4,.26)
     draw(urbanPalette[(i+j+u+v)%7],x+k*(dx/2-.65),3.36,z,.88,.54,dz-3)
     draw(0xb8b6af,x,2,z+k*(dz/2-1),.68,4,.68)
    }
   }
  }
  for(const side of [-1,1])for(const s of [61,134,278,552,647]){
   const x=side*13.3
   draw(0x253134,x,3.1,-s,3.7,.19,9)
   draw(0xffbc30,x,2.94,-s,3.65,.17,8.98)
   draw(0x254b58,x+side*1.3,1.65,-s,.16,2.8,8,officeBox)
   draw(0x485058,x,.69,-s,.7,.14,5.8)
   for(const sign of [-1,1]){
    draw(0x263338,x,1.55,-s+sign*3.8,.16,3,.17)
    draw(0x363d40,x,.41,-s+sign*2,.2,.68,.19)
   }
   draw(0x1e3444,side*10.9,1.6,-s-5,.093,3,.093)
   draw(0x12748e,side*10.9,2.95,-s-5,.7,.83,.09)
  }
 })
 for(const m of p.group.children){
  if(m.geometry===showroomPanel)m.material=showroomFinish
  if(m.geometry===auroraSign)m.material=plazaArt
  if(m.geometry===towerBox)m.material=facade
  if(m.geometry===northWater)m.material=currentMat
  if(m.geometry===riverWater||m.geometry===lagoShape)m.material=lagoMat
  if(m.geometry===turfBox)m.material=turfMat
  if(m.geometry===verge){m.material=woodMaterial;m.castShadow=false}
  if(m.geometry===officeBox)m.material=officeGlass
  if(m.geometry===crownPlane){m.material=leafMaterial;m.customDepthMaterial=leafDepth}
  if(p.signals.includes(m.geometry)){
   m.material=new T.MeshBasicMaterial()
   m.material.onBeforeCompile=bend
   p.signals[p.signals.indexOf(m.geometry)].userData.lamp=m
  }
 }
 indexStreetObjects(p.group)
 districtBatches(p.group)
 for(const [name,next,x,z,yaw,y=6.35] of boards)citySign(p.group,next,name,x,y,z,6.27,1.52,'#036649',yaw)
 scene.add(p.group);configureDepth()
}
function spRender(){
 const p=paulista,q=b.sp
 if(p.group)p.group.visible=!!q
 coast.visible=!q
 road.geometry=q?p.plane:p.coastPlane
 if(!q){
  road.position.set(0,0,-155);road.rotation.set(-Math.PI/2,0,0)
  return
 }
 const a=Math.cos(q.yaw),f=Math.sin(q.yaw)
 promenade(p,q)
 showCrossing(p,q)
 avenidaPeople(p,q);jkShow(p,q)
 p.group.rotation.y=q.yaw
 p.group.position.set(-q.x*a+q.s*f,-q.h,cameraTravel+q.x*f+q.s*a)
 road.rotation.set(-Math.PI/2,q.yaw,0,'YXZ')
 road.position.set((95-q.x)*a-(354-q.s)*f,-q.h,-(95-q.x)*f-(354-q.s)*a+cameraTravel)
 asphalt.offset.y=normal.offset.y=rough.offset.y=0
 for(const [i,shape] of p.signals.entries()){
  const phase=spPhase(i)
  const m=shape.userData.lamp
  m.material.color.set([0xff3025,0xffb807,0x00fa83][phase])
  m.position.y=(1-phase)*.51
 }
 for(const chunk of chunks)chunk.visible=false
 for(const block of blocks)for(const piece of block)piece.visible=false
 for(const batch of forest)batch.visible=false
 for(const light of streetPool)light.intensity=0
 parkLight(q)
 if(stops16.some(a=>Math.abs(q.x-a.x)<12.5&&Math.abs(q.s-a.s)<40))rain.visible=false
 trackOrigin.value.set(0,0,0,0);routeD.value=600
}
function spHUD(){
 const q=b.sp,p=paulista,map=$('spMap')
 map.hidden=!q
 if(!q)return
 const n=nearestSP(p.x,q.x),j=nearestSP(p.s,q.s)
 const horizontal=Math.abs(Math.sin(q.yaw))>.707
 const heading=horizontal?Math.sin(q.yaw):Math.cos(q.yaw)
 const pos=horizontal?q.x:q.s
 const targets=(horizontal?p.x:p.s).map((x,i)=>({x,label:horizontal?p.avenues[i]:spName(i,q.x)}))
 if(!horizontal&&(n===0||n===3))targets.push({x:nove.s,label:nove.name})
 const next=targets.map(t=>({...t,gap:(t.x-pos)*Math.sign(heading)})).filter(r=>r.gap>0).sort((a,b)=>a.gap-b.gap)[0]
 let name=horizontal?spName(j,q.x):p.avenues[n]
 let hint=next?next.label+'  •  '+Math.ceil(next.gap)+' m':'Faça o retorno'
 if(q.lower){
  name=nove.name
  const east=Math.sin(q.yaw)>0
  const exit=east?nove.east:nove.west
  const under=q.x>=nove.west&&q.x<=nove.east
  const target=under?exit:east?(q.x<nove.west?nove.west:370):(q.x>nove.east?nove.east:-180)
  hint=(east?'Jardins':'Centro')+' • '+(under?'Saída':target===370||target===-180?'Cruzamento':'Túnel')+' '+Math.ceil(Math.abs(target-q.x))+' m'
 }
 const west=inPin(q.x,q.s),inPark=!west&&(q.s>718||q.x>380)
 const local=auroraRoad(q.x,q.s)||onPromenade(q.x,q.s)
 if(inJardins(q.x,q.s)){name=jardimName(q.x,q.s);hint='Jardins • Tab abre o GPS'}
 else if(local){name=auroraName(q);hint=oesteStreet(q.x,q.s)?'Jardim do Oeste':q.x< -190?'Centro • exploração livre':'Vila Aurora • exploração livre'}
 else if(q.s< -510){name=northName(q);hint=northHint(q)}
 else if(west){name=pinName(q);hint=pinHint(q)}
 else if(horizontal&&heading>0&&j===0&&q.x>355)hint='Siga para Pinheiros'
 else if(inPark){name=parkName(q);hint=parkHint(q)}
 else if(!next&&!q.lower&&heading>0&&(horizontal?j===3:n===1))hint=horizontal?'Siga para o Ibirapuera':'Siga para a 23 de Maio'
 if(q.goal)hint=guide(q)||hint
 hint=centralHint(q,serviceHint(q,hint))
 if(q.job)hint=deliveryHint(q,hint)
 if(q.lap)hint='Volta '+(q.lap.index+1)+'/4 · '+Math.floor(b.t)+' s · '+hint
 $('info').replaceChildren('SÃO PAULO   /   '+name,document.createElement('br'),hint,document.createElement('br'),q.visited.size+' / 46 vias • '+(b.d/1000).toFixed(2)+' km',document.createElement('br'),'Tanque '+Math.ceil(q.tank*100)+'%  •  Mecânica '+Math.ceil(q.health*100)+'%')
 if(q.jk){
  const across=Math.abs(Math.sin(q.yaw))>.7
  const center=jkAxes[nearestSP(jkAxes,q.x)]
  const at=jkStreets[nearestSP(jkStreets,q.s)]
  const distance=across?(center-q.x)*Math.sign(Math.sin(q.yaw)):(at-q.s)*Math.sign(Math.cos(q.yaw))
  if(distance>12&&distance<85&&Math.abs(across?q.s-at:q.x-center)<11){
   const light=jkLight(q.jk.stage,across)
   const badge=document.createElement('strong')
   badge.style.cssText='font:700 13px system-ui;color:'+['#ff796f','#ffc04f','#69ffa9'][light]
   badge.textContent=(at===280?'● JK · ':'● Cidade Jardim · ')+(q.jk.stage===6?'Pedestres · '+Math.ceil(13-q.jk.time)+' s':['Pare','Atenção','Livre'][light])
   $('info').append(document.createElement('br'),badge)
  }
 }
 const g=map.getContext('2d')
 g.setTransform(2,0,0,2,0,0)
 g.fillStyle='#081724';g.fillRect(0,0,184,206)
 if(inJardins(q.x,q.s)||local||q.goal||b.walk){makeAtlas();return atlasDraw(g,q)}
 if(q.s< -510)return northMap(g,q)
 if(west)return pinMap(g,q)
 if(inPark)return parkMap(g,q)
 const px=x=>22+(x+180)*.25,py=s=>191-s*.248
 for(const line of [8,4]){
  g.strokeStyle=line===8?'#253748':'#7894a5';g.lineWidth=line;g.beginPath()
  for(const x of p.x){g.moveTo(px(x),py(0));g.lineTo(px(x),py(708))}
  for(const s of p.s){g.moveTo(px(-180),py(s));g.lineTo(px(370),py(s))}
  g.stroke()
 }
 g.strokeStyle=q.lower?'#31f7ca':'#f6aa52';g.lineWidth=3
 for(const [x,y] of [[-180,-40],[-40,144],[144,370]]){
  g.setLineDash(x===-40?[3,3]:[])
  g.beginPath();g.moveTo(px(x),py(nove.s));g.lineTo(px(y),py(nove.s));g.stroke()
 }
 g.fillStyle=q.lower?'#7290a5':'#26dfbb';g.fillRect(px(0)-2,py(708),4,176)
 g.fillStyle='#bed4dd';g.font='bold 10px Arial'
 g.fillText('PARAÍSO',62,12);g.fillText('CONSOLAÇÃO',50,204)
 g.fillText('Augusta',98,py(188)-6);g.fillText('Pamplona',98,py(440)-6)
 g.fillStyle='#ffcf81';g.fillText('9 de Julho',98,py(nove.s)-6)
 g.save();g.translate(px(0)-7,py(228));g.rotate(-Math.PI/2);g.fillText('PAULISTA',0,0);g.restore()
 g.fillStyle='#f6ab4c'
 for(const c of cars)g.fillRect(px(c.across?c.at:c.track)-1.2,py(c.across?c.track:c.at)-1.2,2.4,2.4)
 g.translate(px(q.x),py(q.s));g.rotate(q.yaw)
 g.beginPath();g.moveTo(0,-9);g.lineTo(6,6);g.lineTo(0,3);g.lineTo(-6,6);g.closePath()
 g.strokeStyle='#071221';g.lineWidth=3;g.stroke();g.fillStyle='#fff';g.fill()
}
