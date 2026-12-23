'use strict'
// The public version uses a procedural two-seater. The optional local mesh is batched by finish.
// Cluster each material and axle separately. The distant version keeps the same silhouette.
function distantMesh(mesh){
 const src=mesh.geometry,{position,color}=src.attributes
 if(!color||position.count<900)return src
 const cells=new Map(),vertices=[],rgb=[],remap=new Uint32Array(position.count),indices=[]
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
  const id=Math.round(x*31)*65536+Math.round(y*31)*256+Math.round(z*31)
  let next=cells.get(id)
  if(next===undefined){
   next=vertices.length/3;cells.set(id,next)
   vertices.push(x,y,z);rgb.push(color.getX(i),color.getY(i),color.getZ(i))
  }
  remap[i]=next
 }
 const original=src.index.array
 for(let i=0;i<original.length;i+=3){
  const a=remap[original[i]],b=remap[original[i+1]],c=remap[original[i+2]]
  if(a!==b&&a!==c&&b!==c)indices.push(a,b,c)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(indices);geo.computeVertexNormals()
 return geo
}
const coupeCache=[]
function speedster(simple=false){
 if(simple&&window.localElva){
  if(!coupeCache[2]){
   const reduced=speedster()
   for(const mesh of reduced.children)if(mesh.isMesh)mesh.geometry=distantMesh(mesh)
   coupeCache[2]=reduced
  }
  return coupeCache[2].clone()
 }
 const key=window.localElva?1:simple?3:0
 if(coupeCache[key])return coupeCache[key].clone()
 const group=new T.Group()
 if(key===1){
  const raw=Uint8Array.from(atob(window.localElva),c=>c.charCodeAt(0)),v=new DataView(raw.buffer)
  const buckets=new Map(),colors=[0x14181d,0xabb5be,0xff1308,0x95170a,0x0d95ab,0x232630,0x23252c,0x0c9eaa,0x939ea4,0x141821,0x34353b,0xb36134,0x181a1e,0x879bab,0xe6faff,0xf2fffb,0x93abba,0x767b80,0x1c1b20,0x16181c,0x17181c]
  let pos=0
  const read=()=>{pos+=4;return v.getUint32(pos-4,true)}
  while(pos<raw.length){
   const m=read(),n=read(),count=read(),wheelPart=m>=17||n===20355||m===8&&(n===13838||n===14245)
   const axle=wheelPart?(v.getInt16(pos+4,true)>0?10:20):0
   const key=axle+([4,7].includes(m)?1:[2,14,15].includes(m)?2:[1,8,13,17].includes(m)?3:0)
   if(!buckets.has(key))buckets.set(key,{points:[],index:[],tints:[]})
   const {points,index,tints}=buckets.get(key),base=points.length/3,color=new T.Color(colors[m])
   for(let i=0;i<3*n;i++,pos+=2)points.push(v.getInt16(pos,true)*.0001)
   for(let i=0;i<n;i++)tints.push(color.r,color.g,color.b)
   for(let i=0;i<count;i++,pos+=2)index.push(base+v.getUint16(pos,true))
  }
  for(const [code,bucket] of buckets){
   const key=code%10
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(bucket.points,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(bucket.tints,3))
   geo.setIndex(bucket.index);geo.computeVertexNormals()
   const mat=(key===1?enamel:key===2?glow:lit).clone()
   mat.vertexColors=true;mat.side=T.DoubleSide
   if(key!==2){mat.roughness=[.54,.19,0,.25][key];mat.metalness=[.18,.48,0,.78][key]}
   const mesh=new T.Mesh(geo,mat)
   if(code>=10){
    mesh.name='Eixo'
    mesh.position.set(0,.313,code>=20?-1.093:1.466)
    geo.translate(0,-mesh.position.y,-mesh.position.z)
   }
   mesh.castShadow=key!==2;mesh.receiveShadow=true;group.add(mesh)
  }
  group.name='Elva local'
 }else{
  const paint=0x0099a2
  // A curved, raked screen, with a rubber seal along the top edge.
  const glass=[],faces=[],lip=[]
  for(let i=0;i<=20;i++){
   const u=i/10-1,z=-.67+.25*u*u
   glass.push(.811*u,.686,z,.765*u,1.034-.1*u*u,z+.29)
   lip.push([.765*u,1.034-.1*u*u,z+.29])
   const j=i*2
   if(i)faces.push(j-2,j-1,j,j,j-1,j+1)
  }
  const screen=new T.BufferGeometry()
  screen.setAttribute('position',new T.Float32BufferAttribute(glass,3))
  screen.setIndex(faces);screen.computeVertexNormals()
  group.add(new T.Mesh(screen,new T.MeshStandardMaterial({color:0x749eaf,transparent:true,opacity:.46,depthWrite:false,roughness:.13,metalness:.32,side:T.DoubleSide})))
  const trim=!simple&&tubePath(lip,.012,24)
  const tyre=!simple&&new T.LatheGeometry([[.201,-.12],[.285,-.122],[.315,-.107],[.324,-.085],[.324,.085],[.315,.107],[.285,.122],[.201,.12]].map(v=>new T.Vector2(...v)),36)
  const hub=!simple&&new T.CylinderGeometry(.204,.204,.247,36)
  const ring=!simple&&new T.TorusGeometry(.196,.009,6,36).rotateY(Math.PI/2)
  const ducts=[-1,1].map(k=>tubePath([[k*.328,.68,-1.418],[k*.403,.722,-1.244],[k*.47,.714,-.856],[k*.57,.706,-.699]],.014))
  const brow=[-1,1].map(k=>tubePath([[k*.31,.46,-2.08],[k*.593,.51,-2.035],[k*.803,.54,-1.947],[k*.844,.612,-1.67]],.018))
  const nose=sportPanel([[-2.17,.18,.32,.39,.73],[-1.91,.14,.42,.615,.918],[-1.26,.22,.558,.73,.94],[-.69,.18,.52,.72,.91],[-.48,.18,.42,.57,.83],[.62,.15,.416,.57,.84],[1.18,.2,.597,.795,.95],[1.94,.22,.546,.742,.918],[2.15,.27,.543,.671,.812]])
  group.add(build(p=>{
   p(paint,0,0,0,1,1,1,nose)
   if(!simple)p(black,0,0,0,1,1,1,trim)
   for(const k of [-1,1]){
    p(black,k*.788,.81,-.275,.035,.384,.036,cube,.86,0,k*.12)
    p(black,k*.785,.231,0,.265,.076,1.82)
    p(paint,k*.808,.285,0,.22,.056,1.81)
    if(!simple){
     p(0x122935,0,0,0,1,1,1,ducts[k>0?1:0])
     p(0xe5f5ff,0,0,0,1,1,1,brow[k>0?1:0],0,0,0,true)
     p(0x121e25,k*.699,.272,-2.003,.408,.15,.251,ball,0,k*.31)
     for(let i=0;i<3;i++)p(0x445564,k*.691,.227+i*.047,-2.111,.292,.013,.038,cube,0,k*.31)
     p(0x15212c,k*.594,.345,-2.107,.546,.018,.126,cube,0,k*.31)
     p(0x07141a,k*.917,.491,.64,.062,.262,.348,ball,-.4)
     for(let i=0;i<3;i++)p(0x556368,k*.946,.409+i*.06,.622+i*.018,.015,.016,.224,cube,-.26)
     p(0x1c2534,k*.948,.726,-.524,.219,.082,.129,ball)
     p(0x738593,k*.949,.732,-.467,.164,.056,.025,ball)
     p(0xde4422,k*.956,.357,-1.157,.019,.151,.065,cube,.18)
     p(black,k*.918,.641,.249,.028,.039,.17,ball)
     p(alloy,k*.932,.646,.249,.018,.017,.13,ball)
     p(black,k*.877,.739,-.52,.139,.034,.043)
     p(steel,k*.916,.75,-.451,.112,.049,.021,ball)
    }
   }
   p(black,0,.156,-1.958,1.7,.054,.55)
   p(black,0,.586,.047,1.365,.062,1.205)
   p(0x202736,0,.713,-.486,1.423,.227,.247,ball)
   p(0x505961,0,.67,.21,.237,.193,1.171,ball)
   p(0x161b22,0,.256,-2.125,1.355,.192,.211,ball)
   for(let j=-6;j<=6;j++)p(0x383d44,j*.076,.255,-2.225,.026,.121,.022)
   p(0x16191e,0,.617,2.131,1.58,.105,.07)
   for(let j=-3;j<=3;j++)p(0x191b22,j*.16,.23,2.041,.036,.19,.319)
   for(let j=0;j<6;j++)p(black,0,.764,1.35+.063*j,.337,.036,.04)
   p(black,0,.45,2.112,1.56,.22,.138)
   for(const k of [-1,1]){
    p(paint,k*.76,.615,.013,.34,.28,2,ball)
    p(black,k*.78,.51,.61,.253,.387,.75,ball,-.373)
    p(paint,k*.432,.748,1.1,.618,.433,1.47,ball,.213)
    p(0x242025,k*.41,.635,.057,.552,.125,.68,ball)
    p(0x171820,k*.425,.764,.409,.536,.684,.224,ball,.21)
    p(0xadb4bd,k*.542,.397,2.144,.192,.109,.12,tube,Math.PI/2)
    p(black,k*.542,.397,2.163,.145,.112,.096,tube,Math.PI/2)
    p(0x5c3021,k*.425,.762,.36,.47,.68,.203,ball,.23)
    p(black,k*.425,1.019,.46,.273,.242,.166,ball)
    p(0xff2410,k*.496,.622,2.143,.628,.038,.049,cube,0,0,0,true)
    p(black,k*.625,.487,-1.931,.514,.146,.245,ball,0,k*.22,k*.14)
    p(white,k*.625,.511,-2.019,.373,.028,.048,cube,0,k*.2,k*.14,true)
    p(black,k*.916,.745,-.551,.17,.081,.232,ball)

   }
  },paint))
  for(const z of [-1.29,1.29]){
   const axle=build(p=>{
    for(const k of [-1,1]){
     if(simple){
      p(0x16171b,k*.83,0,0,.648,.244,.648,tube,0,0,Math.PI/2)
      p(0x414955,k*.83,0,0,.402,.248,.402,tube,0,0,Math.PI/2)
     }else{
      p(0x16171b,k*.83,0,0,1,1,1,tyre,0,0,Math.PI/2)
      p(0x292e35,k*.83,0,0,1,1,1,hub,0,0,Math.PI/2)
      p(steel,k*.956,0,0,1,1,1,ring)
     }
     if(!simple){
      p(0x8c8d90,k*.948,0,0,.313,.008,.313,tube,0,0,Math.PI/2)
      for(let j=0;j<16;j++)p(0x34373e,k*.953,.131*Math.cos(j*.392699),.131*Math.sin(j*.392699),.012,.004,.012,tube,0,0,Math.PI/2)
     }
     p(black,k*.966,0,0,.078,.024,.078,tube,0,0,Math.PI/2)
     for(let i=0;i<5;i++){
      const a=i*Math.PI*.4
      for(const j of simple?[0]:[-1,1]){
       const t=a+j*.108
       p(alloy,k*.956,.11*Math.cos(t),.11*Math.sin(t),.019,.172,.018,cube,t+j*.14)
      }
      if(!simple)p(steel,k*.98,.027*Math.cos(a),.027*Math.sin(a),.012,.007,.012,tube,0,0,Math.PI/2)
     }
    }
   })
   for(const mesh of axle.children)if(mesh.geometry===tyre)mesh.material=roadRubber
   axle.name='Eixo';axle.position.set(0,.324,z);group.add(axle)
  }
  if(simple){
   group.name='Brisa GT'
   coupeCache[key]=group
   return group.clone()
  }
  group.add(build(p=>{
   // Double sill strip and vent fins behind each front wheel.
   for(const k of [-1,1]){
    for(let j=0;j<4;j++)p(0x202831,k*.923,.433+j*.043,-.837+j*.032,.038,.019,.172,cube,0,k*.08,-k*.12)
    p(0x162431,k*.892,.246,.05,.109,.066,1.72)
    p(alloy,k*.949,.263,.05,.009,.018,1.58)
    for(let j=0;j<3;j++)p(0xff3923,k*(.284+j*.173),.579,2.141,.152,.016,.04,cube,0,0,0,true)
   }
  }))
  const rim=new T.Mesh(new T.TorusGeometry(.149,.017,8,28),new T.MeshStandardMaterial({color:0x20232b,roughness:.64}))
  rim.position.set(-.421,.787,-.295);rim.rotation.x=-.49;group.add(rim)
  group.name='Brisa GT'
 }
 // Raised cluster, centre controls, twin shoulder harnesses and console trim.
 group.add(build(p=>{
  p(0x11151b,0,.734,-.285,.196,.193,.053,cube,-.3)
  p(0x225266,0,.739,-.254,.173,.147,.012,cube,-.3)
  for(let i=0;i<4;i++)p(i?0x6eaebd:0xed6627,0,.691+i*.029,-.224-i*.009,.125,.01,.005)
  for(const k of [-1,1]){
   p(steel,k*.088,.745,.096,.012,.012,.4)
   for(let i=0;i<3;i++)p(0x22252b,k*.049,.752,.03+i*.049,.056,.014,.034)
   if(key!==1){
    for(const j of [-1,1])p(0x292731,k*.426+j*.129,.795,.239,.049,.39,.029,cube,.21,0,j*-.19)
    p(0x282932,k*.43,.68,.025,.47,.127,.429,ball)
    p(0x292326,k*.43,.95,.353,.286,.074,.135,ball)
   }
  }
 }))
 coupeCache[key]=group
 return group.clone()
}
function cityCoupe(c){
 const active=b.sp&&c.city&&c.city.sport
 if(!active&&!c.coupe)return false
 if(!c.coupe){
  c.standard=c.obj.children.filter(m=>m!==c.brake&&m!==c.signal)
  c.coupe=new T.Group();c.coupe.scale.set(.945,1,c.l/4.4);c.obj.add(c.coupe)
 }
 c.coupe.visible=!!active
 for(const m of c.standard)m.visible=!active
 if(active){
  const detail=window.localElva?48:[22,34,48,60][$('quality').selectedIndex]
  const simple=c.x*c.x+c.z*c.z>(detail-(c.simple?9:0))**2
  if(c.simple!==simple){
   c.simple=simple
   const model=simple?(c.farGT??=speedster(true)):(c.nearGT??=speedster())
   c.coupe.clear();c.coupe.add(model)
  }
  for(const wheel of c.coupe.children[0].children)if(wheel.name==='Eixo')wheel.rotation.x=-c.rotation
 }
 c.brake.position.y=active?.682:.95
 c.signal.position.y=active?.682:.87
 return active
}
function avenueFurniture(p){
 p(0xa5a29d,1239.8,.11,-163,5.7,.22,7.4)
 for(const side of [-1,1])for(const [low,high] of [[16,94],[126,264],[296,484],[516,692]]){
  const X=d=>1220+side*d,mid=(low+high)/2,len=high-low
  p(0x6d9144,X(18),.074,-mid,6,.21,len,turfBox)
  p(0xe6d4b7,X(12.98),.158,-mid,.34,.025,len)
  p(0xe6b53b,X(12.98),.175,-mid,.25,.014,len)
  p(0x657b38,X(11),.144,-mid,1.23,.088,len)
  for(let s=low+4;s<high-2;s+=12){
   p(0x928d8a,X(13.1),.155,-s,3.25,.017,.028)
   bankTree(p,X(17.2),s)
   p(0x404f32,X(17.5),.47,-s,2.3,.82,4.1,ball)
   if((s-low)%36===4){
    for(const k of [-1,1])p(0x3b4445,X(14.02),.36,-s+k*.83,.49,.44,.099)
    for(let k=0;k<4;k++)p(0x924c28,X(13.79+k*.14),.61,-s,.118,.08,2.18)
    p(0x924c28,X(14.27),.897,-s,.089,.36,2.18)
   }
  }
  for(let s=low+1;s<low+12;s+=1.52)p(0x465153,X(10.69),.702,-s,.064,1.2,.064)
  for(const y of [.59,1.23])p(0x485760,X(10.69),y,-low-6.3,.076,.062,10.7)
  for(let s=low+7;s<high;s+=24){
   p(0xf6f6ef,X(10.43),.174,-s,.28,.19,6)
   p(0x22282b,X(10.15),.021,-s,.399,.019,.78)
   for(let k=-3;k<=3;k++)p(0x747575,X(10.15),.034,-s+k*.099,.37,.014,.03)
  }
 }
 for(const [x,s] of [[1235.6,170],[1204.4,241],[1235.6,338],[1204.4,566],[1235.6,454]]){
  p(0x273641,x,3.07,-s,3.52,.29,6.76)
  const side=x>1220?1:-1
  for(let i=-5;i<=5;i++)p(0x526272,x+side*.76,1.55,-s+i*.54,.068,2.85,.045)
  for(const h of [.57,1.02,2.65])p(0x3c525b,x+side*.76,h,-s,.075,.054,5.56)
  p(0xffbf48,x,2.94,-s,3.55,.054,6.78)
  p(0xffd399,x,2.9,-s,2.72,.058,6,cube,0,0,0,true)
  for(const j of [-1,1])p(0x394346,x,.81+ .68,-s+j*2.84,.114,3.11,.114)
  p(0x4b372b,x,.62,-s,.638,.121,4.2)
  for(const j of [-1,1])p(0x77797a,x,.34,-s+j*1.88,.44,.62,.12)
 }
 // Deep stone window reveals along the front of two office towers.
 for(const [x,s] of [[1247,210],[1193,354]]){
  for(let j=-7;j<=7;j++)p(0x756e68,x,24,-s+j*2.22,1.26,34,.72)
  for(let i=0;i<11;i++)p(0x877e72,x,8+i*3.2,-s,1.36,.94,32.5)
 }
}
function avenidaPeople(p,q){
 if(!p.jardinsLife){
  const group=p.jardinsLife=new T.Group()
  p.group.add(group)
  const sign=new T.MeshBasicMaterial({map:raceMap(512,96,(g,w,h)=>{
   g.fillStyle='#172734';g.fillRect(0,0,w,h);g.fillStyle='#ffcb48';g.fillRect(0,86,w,10)
   g.font='bold 74px Arial';g.textAlign='center';g.fillStyle='white';g.fillText('TÁXI   •   SP',256,70)
  })})
  for(const [x,s] of [[1235.6,170],[1204.4,241],[1235.6,338],[1204.4,566],[1235.6,454]]){
   for(const k of [-1,1]){
    const label=new T.Mesh(new T.PlaneGeometry(3.52,.66),sign)
    label.position.set(x,3.18,-s+k*3.395);label.rotation.y=k<0?Math.PI:0;group.add(label)
   }
  }
  const parked=speedster()
  parked.position.set(1239.85,.222,-163);parked.rotation.y=-.39;group.add(parked);p.elva=parked
  p.displayFar=speedster(true);p.displayFar.position.copy(parked.position);p.displayFar.rotation.copy(parked.rotation);group.add(p.displayFar)
  p.locals=[]
 }
 const near=Math.abs(q.x-1220)<155&&q.s>0&&q.s<790
 p.jardinsLife.visible=near
 if(!near)return
 p.elva.visible=Math.hypot(q.x-1240,q.s-163)<56
 p.displayFar.visible=!p.elva.visible
 for(const person of p.locals)if(person)person.visible=false
 const colors=[0xede8df,0xc45449,0x436580,0x33363b,0xefa631,0x268080]
 for(const [a,z] of [[18,92],[128,262],[298,482],[518,690]])for(const k of [-1,1])for(let i=0;i<6;i++){
  const len=z-a,rate=.86+.108*i,t=(b.t*rate+i*.31*len+(k===1?10:0))%(2*len)
  const s=a+Math.min(t,2*len-t),x=1220+k*(12.22+i%2*.91)
  if(Math.hypot(q.x-x,q.s-s)>(idx('quality')===0?48:92))continue
  const id=([18,128,298,518].indexOf(a)*2+(k>0?1:0))*6+i
  let person=p.locals[id]
  if(!person){person=makeWalker(colors[id%6]);p.locals[id]=person;p.jardinsLife.add(person)}
  person.visible=true;person.scale.setScalar(.88+.025*(i%5))
  person.userData.pose(t*4.6,rate)
  person.position.set(x,person.position.y+.15,-s);person.rotation.y=t<len?0:Math.PI
 }

}
