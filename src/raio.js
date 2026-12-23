'use strict'
// Raio 600. X across the axles, Y up, forward toward -Z. Dimensions in metres.
const axleRadius=.332,span=.73,gold=0xca9044,carbon=0x191c24,alloy=0xafb6c1
const rimHoop=new T.TorusGeometry(.209,.013,8,56).rotateY(Math.PI/2)
const rimLine=new T.TorusGeometry(.218,.004,6,56).rotateY(Math.PI/2)
function drilledRotor(){
 const shape=new T.Shape()
 shape.absarc(0,0,.151,0,2*Math.PI,false)
 function hole(x,y,r){
  const axis=new T.Path()
  axis.absarc(x,y,r,0,Math.PI*2,true);shape.holes.push(axis)
 }
 hole(0,0,.095)
 for(let j=0;j<24;j++)for(const r of [.123,.14]){
  const a=j*Math.PI/12+(r-.123)*5
  hole(r*Math.sin(a),r*Math.cos(a),.0046)
 }
 return new T.ShapeGeometry(shape,12).rotateY(Math.PI/2)
}
const discRing=drilledRotor()
const brushed=new T.MeshStandardMaterial({metalness:.77,roughness:.33,side:T.DoubleSide})
const visorCoat=new T.MeshPhysicalMaterial({color:0x2a4962,metalness:.75,roughness:.105,clearcoat:1,clearcoatRoughness:.065,envMapIntensity:1.52,side:T.DoubleSide})
const bikeFinish=enamel.clone()
bikeFinish.clearcoat=1;bikeFinish.clearcoatRoughness=.085
const leather=new T.MeshPhysicalMaterial({roughness:.61,metalness:0,sheen:.38,sheenColor:0x9199a6,sheenRoughness:.8})
const screenMat=new T.MeshStandardMaterial({color:0x1c3043,roughness:.14,metalness:.6,side:T.DoubleSide})
// Shell sections are [longitudinal station, lower edge, shoulder, crown, half width].
function shell(sections){
 const vertices=[],faces=[]
 sections.forEach(([z,low,mid,top,w],i)=>{
  const n=vertices.length/3
  for(const [x,y] of [[-.68,low],[-1,mid],[-.72,top-.025],[0,top],[.72,top-.025],[1,mid],[.68,low],[0,low-.012]])vertices.push(x*w,y,z)
  if(i)for(let k=0;k<8;k++){
   const a=n+k,b=n+(k+1)%8
   faces.push(a-8,a,b,b,b-8,a-8)
  }
 })
 const end=vertices.length/3-8
 for(let i=1;i<7;i++)faces.push(0,i,i+1,end,end+i+1,end+i)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setIndex(faces);geo.computeVertexNormals()
 return geo
}
// Smooth longitudinal sections, retaining the creases along the flanks.
// Keep the traffic car meshes separate from this higher resolution surface.
function sportPanel(stations){
 const rows=[],indices=[],coords=[],n=40
 const curves=[1,2,3,4].map(j=>new T.CatmullRomCurve3(stations.map(v=>new T.Vector3(v[0],v[j],0)),false,'catmullrom',.38))
 const count=(stations.length-1)*6,stride=n+1
 for(let i=0;i<=count;i++){
  const [a,b,c,d]=curves.map(q=>q.getPoint(i/count))
  const low=a.y,mid=b.y,top=c.y,w=d.y
  const profile=new T.CatmullRomCurve3([[-.68,low],[-.957,mid-.03],[-1,mid],[-.924,mid+(top-mid)*.65],[-.68,top-.013],[0,top],[.68,top-.013],[.924,mid+(top-mid)*.65],[1,mid],[.957,mid-.03],[.68,low],[0,low-.008]].map(([x,y])=>new T.Vector3(x*w,y,a.x)),true,'catmullrom',.37)
  // Duplicate the wrap vertex so the last face reaches U=1.
  for(let j=0;j<=n;j++){
   const p=profile.getPoint(j/n),u=i*stride+j,v=u+1
   rows.push(...p.toArray());coords.push(j/n,i/count)
   if(i&&j<n)indices.push(u-stride,u,v,v,v-stride,u-stride)
  }
 }
 for(const end of [0,count]){
  const base=rows.length/3,z=stations[end?stations.length-1:0][0]
  rows.push(0,stations[end?stations.length-1:0][2],z);coords.push(.5,.5)
  for(let j=0;j<n;j++){
   const k=3*(end*stride+j)
   rows.push(...rows.slice(k,k+3));coords.push(j/n,end/count)
   const u=base+j+1,v=base+1+(j+1)%n
   indices.push(base,end?v:u,end?u:v)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(rows,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
 geo.setIndex(indices);geo.computeVertexNormals()
 const normals=geo.attributes.normal,avg=new T.Vector3(),other=new T.Vector3()
 for(let i=0;i<=count;i++){
  const j=i*stride
  avg.fromBufferAttribute(normals,j).add(other.fromBufferAttribute(normals,j+n)).normalize()
  for(const k of [j,j+n])normals.setXYZ(k,avg.x,avg.y,avg.z)
 }
 return geo
}
// Artwork generated locally. No network resources or texture files.
function raceMap(w,h,draw){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='white';ctx.fillRect(0,0,w,h)
 draw(ctx,w,h)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}
const registration=new T.MeshStandardMaterial({roughness:.33,map:raceMap(512,288,(g,w,h)=>{
 g.fillStyle='#164589';g.fillRect(0,0,w,58)
 g.fillStyle='white';g.textAlign='center';g.font='bold 39px Arial';g.fillText('REDLINE   •   SP',256,44)
 g.fillStyle='#111521';g.font='900 124px Arial';g.fillText('RL6 00',256,176,468)
 g.font='bold 46px Arial';g.fillText('SÃO PAULO',256,252)
 for(const x of [26,486]){g.beginPath();g.arc(x,27,9,0,Math.PI*2);g.fill()}
})})
const plateFace=new T.PlaneGeometry(.193,.109)
const suitSkin=leather.clone()
suitSkin.map=raceMap(1024,512,(g,w,h)=>{
 for(let i=0;i<2;i++){
  g.save()
  if(i){g.translate(w,0);g.scale(-1,1)}
  const outline=new Path2D('M 0 0 L 289 0 L 217 103 L 155 163 Q 88 245 109 303 L 177 478 L 0 512 Z')
  g.fillStyle='#171d29';g.fill(outline);g.lineWidth=7;g.strokeStyle='#838894';g.stroke(outline)
  g.setLineDash([4,4]);g.strokeStyle='#f3f5fb';g.lineWidth=1.6;g.stroke(outline);g.setLineDash([])
  g.fillStyle='#333849';g.fill(new Path2D('M 210 0 L 326 0 L 206 168 L 158 202 Z'))
  for(let j=0;j<10;j++){
   g.fillStyle='#545964';g.fillRect(0,353+j*11,103+j*3,4)
  }
  g.restore()
 }
 for(let y=0;y<h;y+=7)for(let x=(y%2)*4;x<w;x+=8){
  g.fillStyle='rgba(0,0,0,.24)';g.fillRect(x,y,2,2)
 }
})
const backPatch=new T.MeshStandardMaterial({roughness:.58,map:raceMap(512,256,(g,w,h)=>{
 g.fillStyle='#141924';g.fillRect(0,0,w,h)
 g.fillStyle='#fafbff';g.textAlign='center';g.font='italic 900 86px Arial';g.fillText('REDLINE',256,96,466)
 g.fillStyle='#ff592f';g.fillRect(34,120,444,12)
 g.fillStyle='#e2e6ee';g.font='italic bold 74px Arial';g.fillText('6 0 0',256,218)
})})
const patchGeo=new T.CylinderGeometry(.145,.145,.103,28,1,true,-.855,1.71)
const canister=new T.LatheGeometry([[.042,-.242],[.06,-.221],[.069,-.185],[.071,.147],[.068,.183],[.055,.22],[.052,.229],[.041,.231],[.04,.168]].map(v=>new T.Vector2(...v)),40)
const saddle=sportPanel([[.032,.819,.85,.87,.117],[.15,.813,.865,.894,.17],[.307,.844,.88,.902,.182],[.438,.87,.932,.957,.168],[.569,.889,.961,.978,.146]])
const rearHugger=new T.CylinderGeometry(.359,.359,.222,36,1,true,-1.2,1.57).rotateZ(Math.PI/2).rotateX(-Math.PI/2)
const cowl=sportPanel([[-1.02,.82,.865,.9,.078],[-.9,.725,.862,.962,.237],[-.69,.63,.84,1,.31],[-.5,.57,.76,.94,.298],[-.29,.49,.635,.78,.233]])
const tank=sportPanel([[-.57,.74,.89,.95,.16],[-.39,.69,.93,1.067,.243],[-.13,.695,.917,1.036,.221],[.09,.709,.826,.867,.14]])
const tail=sportPanel([[.08,.69,.75,.811,.14],[.47,.752,.868,.923,.201],[.78,.866,.96,1.011,.177],[1.016,.976,1.024,1.04,.095]])
const belly=sportPanel([[-.46,.206,.33,.62,.198],[-.3,.163,.375,.636,.24],[.035,.166,.255,.365,.221],[.276,.216,.253,.29,.158]])
const windscreen=sportPanel([[-.88,.92,.953,.987,.165],[-.65,.954,1.044,1.115,.21],[-.48,1.05,1.133,1.194,.183]])
const mudguard=new T.CylinderGeometry(.374,.374,.168,32,1,true,-1.2,2.4).rotateZ(Math.PI/2).rotateX(-Math.PI/2)
function tubePath(points,r,steps=18){
 return new T.TubeGeometry(new T.CatmullRomCurve3(points.map(pt=>new T.Vector3(...pt))),steps,r,8,false)
}
const coil=tubePath(Array.from({length:121},(_,i)=>[.039*Math.cos(i*.42),.24*i/120,.039*Math.sin(i*.42)]),.007,180)
const intakes=[-1,1].map(s=>tubePath([[s*.054,.865,-1.024],[s*.135,.878,-.983],[s*.204,.903,-.918],[s*.233,.927,-.85]],.008))
const accents=[-1,1].map(s=>tubePath([[s*.255,.493,-.345],[s*.305,.701,-.486],[s*.319,.81,-.61],[s*.317,.84,-.701]],.009))
const gripPipes=[-1,1].map(s=>tubePath([[s*.115,.405,-.763],[s*.135,.667,-.68],[s*.132,.967,-.57],[s*.29,1.033,-.51]],.006))
const treadGroove=tubePath([[.008,.332,-.024],[.037,.331,.006],[.068,.325,.019],[.089,.312,.032]],.0022,6)
const roadRubber=new T.MeshStandardMaterial({roughness:.87,metalness:0})
const bead=new T.TorusGeometry(.265,.0024,5,56).rotateY(Math.PI/2)
const brakeHoses=[-1,1].map(k=>tubePath([[k*.11,.099,.137],[k*.131,.164,.149],[k*.14,.289,.115],[k*.118,.411,.096]],.0046))
const caseRing=new T.TorusGeometry(.077,.006,8,36).rotateY(Math.PI/2)
const brakeTrack=new T.TorusGeometry(.149,.0021,6,52).rotateY(Math.PI/2)
const casePlates=[-1,1].map(k=>tubePath([[k*.228,.329,.122],[k*.27,.509,.149],[k*.245,.648,.019],[k*.22,.71,-.124]],.016))
function rollingWheel(front,paint){
 const w=front?.71:1
 const wheel=build(p=>{
  p(0x131418,0,0,0,1,w,1,tire,0,0,Math.PI/2)
  p(0x353840,0,0,0,.088,.26,.088,tube,0,0,Math.PI/2)
  for(const s of [-1,1]){
   p(0x25262a,s*.103*w,0,0,1,1,1,bead)
   p(carbon,s*.072*w,0,0,1,1,1,rimHoop)
   p(paint,s*.083*w,0,0,1,1,1,rimLine)
   const x=s*(front?.08:.099)
   if(front||s<0){
    p(0x868582,x,0,0,1,1,1,brakeTrack)
    p(alloy,x,0,0,1,1,1,discRing,0,s<0?Math.PI:0)
   }
   for(let i=0;i<6;i++){
    const a=i*Math.PI/3
    p(0x30333c,s*.035*w,.115*Math.cos(a),.115*Math.sin(a),.063,.197,.026,cube,a+.2)
    p(0x5c5041,x*.87,.073*Math.cos(a),.073*Math.sin(a),.029,.089,.026,cube,a-.23)
    p(gold,x,.106*Math.cos(a),.106*Math.sin(a),.018,.016,.016,tube,0,0,Math.PI/2)
   }
   for(let i=0;i<32;i++){
    const a=i*Math.PI/16
    p(0x08090a,0,0,0,w,1,1,treadGroove,a,s<0?Math.PI:0)
   }
  }
  if(!front){
   p(0x635442,.121,0,0,.184,.023,.184,tube,0,0,Math.PI/2)
   for(let i=0;i<8;i++){
    const a=i*Math.PI/4
    p(black,.134,.059*Math.cos(a),.059*Math.sin(a),.035,.006,.035,tube,0,0,Math.PI/2)
   }
  }
 },paint)
 wheel.position.set(0,axleRadius,front?-span:span)
 for(const mesh of wheel.children){
  if(mesh.geometry===discRing)mesh.material=brushed
  if(mesh.geometry===tire||mesh.geometry===bead||mesh.geometry===treadGroove)mesh.material=roadRubber
 }
 return wheel
}
// Four swept tubes meet the twin collector under the sump.
const headerPipes=[-3,-1,1,3].map(k=>tubePath([
 [k*.045,.529,-.319],[k*.05,.392,-.424],[k*.046,.24,-.46],
 [k*.036,.15,-.362],[k*.029,.133,-.213],[k*.024,.138,.012],
 [Math.sign(k)*.116,.188,.225],[Math.sign(k)*.134,.239,.325]
],.022,28))
function bodywork(paint,wing){
 const frame=build(p=>{
  for(const panel of [cowl,tank,tail,belly])p(paint,0,0,0,1,1,1,panel)
  p(0x171720,0,0,0,1,1,1,saddle)
  p(black,0,.828,.92,.043,.289,.034,cube,-.45)
  p(black,0,.688,1.002,.202,.117,.014,cube,-.185)
  p(0xe2e0d6,0,.688,1.011,.184,.101,.004,cube,-.185)
  p(0x255497,0,.727,1.006,.184,.019,.004,cube,-.185)
  for(let j=-3;j<=3;j++){
   p(0x212630,j*.022,.684,1.016,.008,.041,.003,cube,-.185)
   p(0x212630,j*.022+.004,.7,1.013,.015,.005,.004)
   if(j%2)p(0x212630,j*.022+.004,.666,1.019,.015,.005,.004)
  }
  for(const s of [-1,1]){
   p(steel,s*.052,.815,.965,.011,.18,.013,cube,-.22)
   p(black,s*.091,.756,.993,.065,.023,.022,ball)
   p(0xff8821,s*.096,.756,1.004,.045,.014,.009,ball)
  }
  for(const pipe of headerPipes)p(0x93765c,0,0,0,1,1,1,pipe)
  p(carbon,0,.127,-.016,.279,.037,.278,ball,-.09)
  for(let j=0;j<5;j++)p(0x51535b,0,.108,-.097+j*.041,.219,.008,.014,ball)
  for(const s of [-1,1]){
   p(0x514f49,s*.126,.197,.224,.081,.238,.087,tube,1.19)
   p(0x77777c,s*.124,.174,.16,.09,.019,.094,tube,1.19)
   p(0x161c27,s*.169,.443,-.449,.119,.194,.031,cube,.1,s*.22)
   for(let j=0;j<11;j++)p(0x59616b,s*.169,.364+.016*j,-.47+.0016*j,.115,.006,.008,cube,0,s*.22)
  }
  p(black,0,.517,-.057,.485,.505,.523,ball)
  p(black,0,1.019,-.512,.836,.037,.04)
  // Master cylinder, translucent reservoir cap and braided hose clamps.
  p(0x88593a,.257,1.085,-.56,.059,.067,.059,tube)
  p(0x22272c,.257,1.123,-.56,.068,.012,.068,tube)
  p(steel,.257,1.045,-.535,.018,.071,.018,tube,-.51)
  for(const side of [-1,1]){
   p(0x192029,side*.24,1.019,-.512,.076,.078,.078,ball)
   p(side>0?0xe83318:0x8796aa,side*.242,1.036,-.482,.037,.02,.017)
   p(gold,side*.428,1.019,-.515,.044,.019,.044,tube,0,0,Math.PI/2)
   for(let j=0;j<4;j++)p(steel,side*.124,.792+j*.024,-.57,.009,.01,.011,tube)
  }
  p(carbon,0,.817,-.987,.153,.066,.082,ball,-.22)
  p(0x05070b,0,.816,-1.014,.105,.045,.039,ball)
  for(let j=-3;j<=3;j++)p(0x363944,j*.012,.816,-1.035,.003,.034,.004)
  p(carbon,0,1.066,-.32,.112,.012,.112,tube)
  p(steel,0,1.072,-.32,.099,.006,.099,tube)
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3
   p(carbon,.041*Math.sin(a),1.075,-.32+.041*Math.cos(a),.006,.002,.006,tube)
  }
  p(black,0,1.076,-.32,.062,.007,.062,tube)
  p(alloy,0,1.08,-.32,.025,.003,.039)
  p(0x333842,0,.403,.345,.044,.31,.044,tube,-.62)
  p(0xf9ae22,0,.438,.37,1,1,1,coil,-.62)
  if(wing)p(carbon,0,1.069,.895,.57,.022,.12)
  for(const s of [-1,1]){
   p(gold,s*.111,.847,-.597,.059,.465,.059,tube,.244)
   p(black,s*.319,1.064,-.686,.034,.236,.034,tube,-.29,0,-s*.85)
   p(carbon,s*.407,1.146,-.703,.206,.096,.088,ball)
   p(alloy,s*.412,1.149,-.678,.164,.064,.044,ball)
   p(0xee2508,s*.075,.991,1.013,.16,.031,.033,cube,0,s*.31,s*.155,true)
   p(0xffab64,s*.075,.997,1.029,.142,.007,.009,cube,0,s*.31,s*.155,true)
   p(black,s*.158,.916,.745,.051,.049,.371,cube,-.206)
   p(white,s*.179,.95,.712,.009,.02,.309,cube,-.21,s*.068)
   const side=s>0?1:0
   p(0x101522,s*.147,.855,-.956,.215,.057,.046,ball,0,-s*.658,s*.15)
   p(0xc3dcf9,s*.146,.854,-.98,.034,.025,.018,ball,0,-s*.65,0,true)
   p(0xf3fcff,0,0,0,1,1,1,intakes[side],0,0,0,true)
   p(white,0,0,0,1,1,1,accents[side])
   p(0x292b31,0,0,0,1,1,1,gripPipes[side])
   p(0x141924,s*.293,.693,-.541,.064,.22,.332,ball,.57)
   for(let fin=0;fin<4;fin++){
    p(carbon,s*.318,.636+.027*fin,-.554-.013*fin,.014,.014,.133,cube,-.22,s*.078)
    p(0x717783,s*.325,.639+.027*fin,-.554-.013*fin,.004,.003,.132,cube,-.22,s*.078)
   }
   for(let pin=0;pin<3;pin++)
    p(alloy,s*.181,.938,.62+.091*pin,.009,.008,.009,tube,0,0,Math.PI/2)
   p(0x232635,s*.283,.602,-.419,.044,.164,.305,cube,.41,s*.23)
   p(paint,s*.281,.541,-.378,.054,.097,.39,ball,.72,s*.24)
   p(carbon,s*.274,.84,-.787,.058,.107,.241,ball,.17,-s*.47)
   p(0x343741,s*.346,.726,-.746,.132,.019,.151,cube,-.125,0,-s*.17)
   p(black,s*.418,.745,-.759,.012,.073,.155,cube,-.12,0,-s*.2)
   p(0x101116,s*.356,1.019,-.514,.139,.039,.039,cube)
   p(alloy,s*.349,1.015,-.565,.135,.012,.017,cube,0,s*.15)
   for(let j=0;j<5;j++)p(0x272831,s*(.309+j*.022),1.019,-.515,.045,.008,.045,tube,0,0,Math.PI/2)
   for(let j=0;j<3;j++)p(0x737983,s*.317,.656+.05*j,-.568,.018,.014,.175,cube,.43)
   p(carbon,s*.326,.753,-.753,.207,.024,.178,cube,-.18,0,-s*.24)
   p(white,s*.293,.851,-.619,.025,.024,.317,cube,.265,s*.062)
   // Tubular cradle, machined crankcase cover and adjustable footrest.
   p(0x555664,0,0,0,1,1,1,casePlates[s>0?1:0])
   p(0xb75828,s*.292,.439,-.042,1,1,1,caseRing)
   p(0x533931,s*.291,.439,-.042,.107,.014,.107,tube,0,0,Math.PI/2)
   p(0x202126,s*.299,.439,-.042,.074,.01,.074,tube,0,0,Math.PI/2)
   for(let i=-1;i<=1;i++)p(alloy,s*.307,.439+i*.012,-.042,.004,.004,.048,cube,-.24)
   p(alloy,s*.225,.487,.234,.028,.21,.045,cube,.62)
   p(steel,s*.225,.517,.294,.028,.26,.042,cube,.91)
   p(0x43454a,s*.25,.399,.167,.041,.112,.041,tube,0,0,Math.PI/2)
   for(let j=0;j<5;j++)p(alloy,s*(.24+j*.013),.4,.167,.044,.005,.044,tube,0,0,Math.PI/2)
   p(0x55545c,s*.221,.564,.069,.05,.526,.074,cube,-.638)
   p(gold,s*.253,.439,-.042,.199,.052,.199,tube,0,0,Math.PI/2)
   p(carbon,s*.281,.439,-.042,.173,.014,.173,tube,0,0,Math.PI/2)
   for(let j=0;j<8;j++){
    const a=j*Math.PI/4
    p(alloy,s*.294,.439+.074*Math.cos(a),-.042+.074*Math.sin(a),.013,.009,.013,tube,0,0,Math.PI/2)
   }
   for(let j=0;j<6;j++)p(0x61616a,s*.234,.524+j*.023,-.212,.041,.009,.149,cube,.19)
   p(0x161922,s*.206,.634,.395,.064,.045,.422,cube,.51)
   p(alloy,s*.212,.646,.406,.021,.017,.422,cube,.51)
   p(black,s*.148,.905,.845,.13,.05,.162,ball)
   p(0xff961b,s*.174,.902,.901,.076,.018,.052,ball)
   // Shoulder vents under the pillion and brushed silencer guards.
   for(let k=0;k<4;k++)p(black,s*(.177-.006*k),.921+k*.007,.68+k*.039,.024,.027,.018,cube,-.27,s*.15,.25*s)
   for(let k=0;k<3;k++)p(steel,s*.278,.407+k*.025,.612+k*.05,.006,.008,.044,cube,-.472,0,.15*s)
   p(0x1f2331,s*.129,.958,.822,.034,.019,.215,cube,-.2,s*.21)
   p(carbon,s*.232,.266,-.148,.024,.062,.313,cube,.134)
   p(white,s*.246,.271,-.148,.011,.016,.306,cube,.134)
   for(let j=0;j<4;j++)p(0x484954,s*.205,.48+.009*j,.75+.018*j,.145,.006,.145,tube,1.099)
   p(steel,s*.236,.364,.146,.187,.037,.046)
   p(0x584e43,s*.128,.247,.354,.078,.449,.078,tube,1.14)
   p(0x393d48,s*.205,.438,.669,1,1,1,canister,1.099)
   for(const j of [-1,1]){
    p(alloy,s*.205,.438+j*.079,.669+j*.155,.144,.017,.144,tube,1.099)
    p(steel,s*.276,.438+j*.079,.669+j*.155,.012,.009,.012,tube,0,0,Math.PI/2)
   }
   p(0x716c69,s*.205,.541,.871,.106,.014,.106,tube,1.099)
   p(0x070709,s*.205,.546,.88,.084,.014,.084,tube,1.099)
   p(carbon,s*.275,.436,.666,.007,.053,.194,cube,-.472)
   for(let j=0;j<3;j++)p(j===0?paint:white,s*.28,.433+.01*j,.656+.02*j,.004,.039,.011,cube,-.15)
  }
 },paint)
 raceTrim(frame,$('trim').selectedIndex)
 const leds=frame.children.find(m=>m.geometry===cube&&m.material===glow)
 leds.name='TailLED'
 const warm=new T.Color(),core=new T.Color()
 let last=-1
 frame.userData.brake=value=>{
  const k=Math.round(32*T.MathUtils.clamp(value*2.4,0,1))
  if(k===last)return
  last=k
  warm.setRGB(.48+.52*k/32,.004+.045*k/32,.001+.015*k/32)
  core.setRGB(1,.034+.57*k/32,.012+.24*k/32)
  for(let i=0;i<leds.count;i++)leds.setColorAt(i,i%2?core:warm)
  leds.instanceColor.needsUpdate=true
 }
 const shield=new T.Mesh(windscreen,screenMat)
 const plate=new T.Mesh(plateFace,registration)
 plate.name='Registration';plate.position.set(0,.689,1.011);plate.rotation.x=-.185
 frame.add(shield,plate)
 return frame
}

// Two-link inverse kinematics with a bend direction projected onto the joint plane.
function jointBetween(a,b,pole,upper,lower){
 const line=b.clone().sub(a),d=Math.max(.001,line.length())
 line.divideScalar(d)
 const along=(upper*upper-lower*lower+d*d)/(2*d)
 pole.addScaledVector(line,-pole.dot(line)).normalize()
 return a.clone().addScaledVector(line,along).addScaledVector(pole,Math.sqrt(Math.max(0,upper*upper-along*along)))
}
const jacket=new T.LatheGeometry([[.129,.01],[.163,.048],[.15,.134],[.168,.23],[.201,.322],[.214,.387],[.19,.433],[.107,.486]].map(v=>new T.Vector2(...v)),32)
const gaiter=new T.LatheGeometry([[0,-.51],[.26,-.5],[.407,-.41],[.47,-.16],[.5,.18],[.416,.43],[.22,.5],[0,.51]].map(v=>new T.Vector2(...v)),20)
// Horizontal sections of the helmet. Front lip projects past the rider's chin.
function helmetSurface(profile,extent=Math.PI){
 const xyz=[],tri=[]
 for(const [y,w,d,z] of profile){
  for(let j=0;j<=48;j++){
   const a=(j/24-1)*extent,i=xyz.length/3
   xyz.push(w*Math.sin(a),y,z-d*Math.cos(a))
   if(j&&i>=49)tri.push(i-50,i-1,i,i-50,i,i-49)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setIndex(tri);geo.computeVertexNormals()
 return geo
}
const helmetShell=helmetSurface([[-.154,.106,.154,-.043],[-.131,.133,.184,-.034],[-.078,.155,.203,-.022],[-.045,.164,.196,-.009],[.024,.171,.196,0],[.078,.167,.188,.004],[.117,.153,.169,.01],[.154,.115,.133,.011],[.174,.064,.08,.012],[.18,.001,.001,.012]])
const glassShield=helmetSurface([[-.057,.168,.217,-.008],[-.03,.175,.22,-.006],[.019,.18,.217,-.004],[.064,.177,.204,0],[.078,.172,.198,0]],1.54)
const visorSeal=helmetSurface([[-.066,.168,.217,-.007],[-.053,.172,.221,-.006],[.07,.174,.198,0],[.088,.166,.194,0]],1.65)
const chinGuard=helmetSurface([[-.16,.11,.162,-.043],[-.152,.123,.166,-.044],[-.13,.139,.186,-.036]],2.1)
const helmetBadge=helmetSurface([[-.04,.168,.194,.002],[-.016,.174,.198,0],[.018,.173,.202,0]],.49).rotateY(Math.PI)
const badgeUV=[]
for(let row=0;row<3;row++)for(let i=0;i<=48;i++)badgeUV.push(1-i/48,row/2)
helmetBadge.setAttribute('uv',new T.Float32BufferAttribute(badgeUV,2))
const badgeMat=new T.MeshPhysicalMaterial({clearcoat:1,roughness:.23,map:raceMap(512,192,(g,w,h)=>{
 g.fillStyle='#111520';g.fillRect(0,0,w,h)
 g.fillStyle='#f4f5ff';g.font='900 italic 104px Arial';g.textAlign='center';g.fillText('RAIO',256,127)
 g.fillStyle='#ff5421';g.fillRect(89,149,334,9)
})})
const helmetStripes=[-1,1].map(s=>tubePath([[s*.064,.097,-.167],[s*.045,.162,-.087],[s*.047,.177,.018],[s*.062,.147,.129],[s*.096,.082,.161],[s*.105,.011,.155]],.011))
// Articulated rider. The pelvis follows the seat. Hands and boots stay on their controls.
function riderRig(frame,paint){
 const suit=build(p=>{
  p(black,0,.024,0,.395,.229,.343,ball)
  p(0xdadbd6,0,0,0,1.17,1,.82,jacket)
  p(0x222531,0,.063,.018,.379,.071,.294,ball)
  p(0x252834,0,.278,.146,.284,.173,.089,ball)
  p(black,0,.391,-.009,.494,.198,.304,ball)
  p(carbon,0,.345,.139,.304,.397,.136,ball,-.106)
  p(paint,0,.431,.161,.265,.122,.076,ball)
  for(let i=0;i<6;i++)p(0x353844,0,.154+i*.022,.158+i*.005,.216,.022,.056,ball)
  for(const s of [-1,1]){
   for(let j=0;j<5;j++)p(0x46484f,s*.175,.228+.022*j,.128,.051,.01,.032,ball,.05,0,-s*.23)
   p(0x11131b,s*.222,.413,.042,.15,.163,.208,ball)
   for(let i=0;i<3;i++)p(0x16181d,s*.201,.377+i*.021,.127,.074,.01,.053,ball,.15,0,s*.24)
   p(0xa7a9aa,s*.275,.426,.039,.059,.119,.157,ball,0,0,s*.4)
   p(paint,s*.204,.402,.007,.193,.187,.236,ball)
   p(white,s*.222,.427,.035,.173,.108,.203,ball)
   p(black,s*.204,.307,.096,.049,.141,.061,ball,0,0,-s*.22)
   p(white,s*.177,.351,.111,.102,.042,.09,ball,0,0,s*.45)
   p(paint,s*.177,.23,.106,.039,.209,.045,ball,0,0,-s*.191)
   p(white,s*.096,.451,.179,.013,.05,.009,ball,0,0,-.366)
   p(0x191c22,s*.103,.382,.171,.044,.13,.044,ball,0,s*.43,s*.22)
   p(0xd6dde1,s*.151,.294,.132,.028,.115,.037,ball,0,0,-s*.45)
   for(let k=0;k<4;k++)p(0x373945,s*.124,.08+k*.016,.098,.091,.011,.053,ball)
  }
  p(black,0,.516,-.012,.195,.199,.182,ball)
 },paint)
 suit.children.forEach(mesh=>mesh.material=mesh.geometry===jacket?suitSkin:leather)
 const patch=new T.Mesh(patchGeo,backPatch)
 patch.position.set(0,.351,.073);patch.rotation.x=.025
 suit.add(patch)
 const head=build(p=>{
  p(paint,0,0,0,1,1,1,helmetShell)
  p(carbon,0,0,0,1,1,1,visorSeal)
  p(black,0,0,0,1,1,1,chinGuard)
  p(rubber,0,-.096,-.22,.133,.058,.024,ball)
  for(let j=-2;j<=2;j++)p(0x525668,j*.018,-.096,-.231,.009,.031,.008,cube,0,0,-j*.15)
  p(carbon,0,.048,.162,.296,.04,.118,ball)
  p(black,0,-.064,.165,.18,.052,.051,ball)
  for(let i=-2;i<=2;i++)p(0x555765,i*.024,-.062,.19,.012,.021,.009,cube,-.1)
  p(0x141821,0,.08,.17,.222,.03,.061,ball)
  p(white,0,.026,.203,.114,.008,.008,ball)
  for(const s of [-1,1]){
   p(white,0,0,0,1,1,1,helmetStripes[s>0?1:0])
   p(black,s*.177,.008,-.018,.066,.014,.066,tube,0,0,Math.PI/2)
   p(steel,s*.186,.008,-.018,.037,.007,.037,tube,0,0,Math.PI/2)
   p(white,s*.143,-.089,-.087,.017,.023,.137,ball,.16,-s*.34)
   p(black,s*.077,.131,-.102,.04,.026,.105,ball,-.57)
   p(black,s*.082,.156,.044,.038,.023,.126,ball,.26,0,-s*.36)
   p(carbon,s*.12,.032,.144,.094,.041,.028,ball,0,s*.59,s*.19)
   p(white,s*.116,-.032,.117,.09,.018,.035,ball,0,s*.65,-s*.14)
   p(white,s*.103,.075,.133,.037,.052,.082,ball,0,s*.49)
  }
 },paint)
 head.add(new T.Mesh(glassShield,visorCoat),new T.Mesh(helmetBadge,badgeMat))
 suit.add(head);frame.add(suit)
 suit.name='Rider';head.name='Helmet'
 const limbs=new T.InstancedMesh(gaiter,leather,88)
 limbs.name='Limbs'
 limbs.userData.joints=[]
 limbs.frustumCulled=false;limbs.castShadow=limbs.receiveShadow=true
 frame.add(limbs)
 const pose=new T.Object3D(),axis=new T.Vector3(0,1,0),vec=new T.Vector3()
 let count=0
 function segment(a,b,width,color){
  vec.subVectors(b,a)
  pose.position.lerpVectors(a,b,.5)
  pose.scale.set(width,vec.length()+width*.69,width)
  pose.quaternion.setFromUnitVectors(axis,vec.normalize())
  pose.updateMatrix()
  limbs.setMatrixAt(count,pose.matrix)
  limbs.setColorAt(count++,new T.Color(color))
 }
 const v=(...args)=>new T.Vector3(...args)
 return (lean,tuck,weight,lift,dive,bar)=>{
  count=0
  const stunt=Math.min(1,Math.abs(lift)*1.45)
  const hang=.128*Math.tanh(.91*lean)
  suit.position.set(hang,.929+.023*Math.abs(weight)-.035*hang*lean,.225+.084*weight-.045*tuck)
  suit.rotation.set(-.62-.28*tuck*(1-stunt)-.12*stunt-lift*.14+dive*.53,-lean*.17,-.26*lean)
  suit.updateMatrix()
  head.position.set(0,.64,-.066)
  head.rotation.set(-suit.rotation.x-.86*lift-.055,-.43*lean-.34*bar,.28*lean)
  for(const s of [-1,1]){
   const shoulder=v(s*.215,.401,0).applyMatrix4(suit.matrix)
   const hand=v(s*.357,1.019,-.514)
   const elbow=jointBetween(shoulder,hand,v(s*.55+.32*lean,-1,.34),.33,.35)
   segment(shoulder,elbow,.158,black)
   segment(elbow,hand,.137,white)
   segment(elbow,elbow.clone().lerp(hand,.41),.141,paint)
   segment(hand,hand.clone().lerp(elbow,.17),.145,black)
   segment(elbow,elbow.clone().lerp(shoulder,.12),.161,0x43444c)
   segment(hand.clone().lerp(elbow,.2),hand.clone().lerp(elbow,.23),.14,white)
   segment(hand,hand.clone().add(v(s*.034,-.032,-.057)),.103,rubber)
   for(let finger=0;finger<4;finger++){
    const x=s*(.321+.022*finger)
    segment(v(x,1.051,-.532),v(x,1.003,-.55),.023,0x252633)
    segment(v(x,1.05,-.53),v(x,1.055,-.509),.025,finger===0?paint:0x535563)
   }
   segment(elbow.clone().add(v(s*.052,.017,0)),elbow.clone().add(v(s*.069,-.039,.014)),.088,carbon)
   segment(shoulder.clone().lerp(elbow,.36),shoulder.clone().lerp(elbow,.48),.149,paint)
   const hip=v(s*.126,.005,0).applyMatrix4(suit.matrix)
   const foot=v(s*.259,.41,.151)
   const knee=jointBetween(hip,foot,v(s*(.33+.79*Math.max(0,lean*s)),.1,-1),.412,.395)
   limbs.userData.joints[s>0?1:0]={shoulder,elbow,hand,hip,knee,foot}
   segment(hip,knee,.217,0x30343f)
   segment(hip.clone().lerp(knee,.18),hip.clone().lerp(knee,.57),.211,black)
   segment(knee,foot,.152,carbon)
   segment(knee,knee.clone().lerp(foot,.154),.183,paint)
   segment(knee,knee.clone().add(v(s*.086,0,0)),.117,0x444957)
   segment(foot.clone().lerp(knee,.39),foot.clone().lerp(knee,.5),.176,paint)
   segment(foot.clone().add(v(0,-.053,.053)),foot.clone().add(v(0,-.056,-.147)),.068,rubber)
   segment(foot,foot.clone().lerp(knee,.44),.17,rubber)
   segment(foot.clone().add(v(0,.035,.036)),foot.clone().add(v(0,-.012,-.133)),.122,black)
   segment(foot.clone().add(v(s*.047,.04,-.013)),foot.clone().add(v(s*.052,.095,0)),.063,white)
   segment(knee.clone().add(v(s*.073,0,-.012)),knee.clone().add(v(s*.095,0,-.013)),.104,alloy)
   // Longitudinal panels stay on the outer side as the joint bends.
   function panel(a,b,x,y,from,to,width,color){
    const at=t=>a.clone().lerp(b,t).add(v(s*x,y,0))
    segment(at(from),at(to),width,color)
   }
   panel(hip,knee,.081,.009,.08,.82,.075,white)
   panel(hip,knee,.099,.018,.31,.74,.047,paint)
   panel(hip,knee,.109,.021,.45,.65,.031,black)
   panel(hip,knee,.083,-.033,.18,.68,.021,paint)
   panel(shoulder,elbow,.066,0,.15,.87,.048,white)
   panel(shoulder,elbow,.079,0,.33,.78,.031,paint)
   panel(elbow,hand,.061,.006,.16,.77,.04,carbon)
   panel(knee,foot,.066,.015,.27,.83,.055,white)
   panel(knee,foot,.083,.011,.33,.7,.034,paint)
   for(let j=0;j<3;j++)panel(knee,foot,.094,0,.45+.075*j,.47+.075*j,.028,carbon)
  }
  limbs.count=count;limbs.instanceMatrix.needsUpdate=true
 }
}
function buildRaio(paint,wing,rider){
 const root=new T.Group(),frame=bodywork(paint,wing)
 const front=rollingWheel(true,paint),rear=rollingWheel(false,paint)
 const pose=rider?riderRig(frame,paint):null
 const fork=build(p=>{
  p(paint,0,0,0,1,1,1,mudguard)
  for(const s of [-1,1]){
   p(0x151820,0,0,0,1,1,1,brakeHoses[s>0?1:0])
   p(alloy,s*.111,.189,.047,.039,.43,.039,tube,.244)
   p(carbon,s*.111,.077,.019,.066,.214,.066,tube,.244)
   p(0x363942,s*.09,.055,.126,.056,.121,.063,cube,.26)
   p(gold,s*.109,.056,.126,.028,.113,.056,cube,.26)
   for(const k of [-1,1]){
    p(steel,s*.124,.056+k*.035,.126+k*.009,.014,.005,.014,tube,0,0,Math.PI/2)
    p(alloy,s*.111,.163+k*.012,.041+k*.003,.069,.007,.069,tube,.244)
   }
   p(steel,s*.146,0,0,.041,.013,.041,tube,0,0,Math.PI/2)
  }
 },paint)
 fork.position.copy(front.position)
 const swing=build(p=>{
  p(carbon,0,0,0,1,1,1,rearHugger,1.02)
  for(const s of [-1,1]){
   p(steel,s*.184,.003,-.073,.009,.046,.174,cube,.05)
   for(let j=1;j<7;j++)p(carbon,s*.19,.006,-.038-j*.015,.004,.019,.003)
   p(0x3c414b,s*.154,0,-.316,.055,.081,.644,cube,.06)
   p(carbon,s*.154,.042,-.372,.048,.046,.466,cube,.196)
   p(steel,s*.154,0,0,.074,.05,.05,tube,0,0,Math.PI/2)
  }
  p(gold,-.107,.063,-.108,.046,.106,.053,cube,-.43)
 })
 swing.position.copy(rear.position)
 const chain=new T.InstancedMesh(cube,lit,84),link=new T.Object3D()
 chain.frustumCulled=false
 for(let i=0;i<chain.count;i++)chain.setColorAt(i,new T.Color(i%2?0xd8b47e:0x474341))
 swing.add(chain)
 root.add(frame,front,rear,fork,swing)
 frame.name='Chassis';front.name='Front';rear.name='Rear';fork.name='Fork';swing.name='Swing'
 // The two straight chain runs join semicircles at the hub and drive sprocket.
 const length=.619,r=.092,arc=Math.PI*r,loop=2*(length+arc)
 root.userData.animate=(distance,pitch,lean,speed,frontTravel=distance,rearTravel=distance,weight=0,forkStroke=0,shockStroke=0,lift=0,bodyLean=lean,braking=0,bar=0)=>{
  front.rotation.order='YXZ'
  front.rotation.y=fork.rotation.y=-bar
  frame.userData.brake(braking)
  front.rotation.x=-(frontTravel/axleRadius)%(Math.PI*2)
  rear.rotation.x=-(rearTravel/axleRadius)%(Math.PI*2)
  const dive=T.MathUtils.clamp(pitch,-.069,.073)
  frame.rotation.x=-dive
  frame.position.y=-(forkStroke+shockStroke)*.5
  swing.rotation.x=.104-shockStroke/.63
  for(let i=0;i<chain.count;i++){
   const t=(i*loop/chain.count+rearTravel*r/axleRadius)%loop
   const back=t>=length+arc
   const u=back?t-length-arc:t
   const a=back?Math.PI:0
   const theta=a+Math.max(0,u-length)/r
   link.position.set(.123,r*Math.cos(theta),(back?-length+Math.min(u,length):-Math.min(u,length))-r*Math.sin(theta))
   link.rotation.x=-theta;link.scale.set(.017,.011,loop/chain.count*.91)
   link.updateMatrix();chain.setMatrixAt(i,link.matrix)
  }
  chain.instanceMatrix.needsUpdate=true
  if(pose)pose(bodyLean/.84,Math.min(1,speed/58),weight,lift,dive,bar)
 }
 root.userData.animate(0,0,0,0)
 return root
}
function releaseBike(obj){
 scene.remove(obj)
 obj.traverse(node=>{if(node.isInstancedMesh)node.dispose()})
}
