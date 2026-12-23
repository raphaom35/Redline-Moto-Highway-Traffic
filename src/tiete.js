'use strict'
// Compressed north sector. All dimensions in metres of game space.
const tiete={banks:[-1200,-1400],bridges:[250,850,1450],
 names:['Ponte do Piqueri','Ponte dos Remédios','Travessia do Cebolão'],
 access:'Acesso ao Cebolão',road:'Marginal Tietê'}
function northAllowed(x,s){
 if(s>=-510||s< -1410||x<240||x>1460)return false
 if(s> -1190)return Math.abs(x-1450)<=10
 return tiete.banks.some(v=>Math.abs(s-v)<=10)||tiete.bridges.some(v=>Math.abs(x-v)<=10)
}
function northName(q){
 if(q.s> -1190)return tiete.access
 if(q.s>=-1210||q.s<=-1390)return tiete.road
 return tiete.names[nearestSP(tiete.bridges,q.x)]
}
function northHeight(s){
 const t=clamp((90-Math.abs(s+1300))/90)
 return 5.1*t*t*(3-2*t)
}
function northGrade(s){return (northHeight(s+.73)-northHeight(s-.73))/1.46}
function northHint(q){
 if(q.s> -1190)return Math.cos(q.yaw)>0?'Pinheiros • '+Math.round(-500-q.s)+' m':'Tietê • '+Math.round(q.s+1200)+' m'
 if(Math.abs(Math.cos(q.yaw))>.707){
  if(Math.cos(q.yaw)>0&&q.x>1439)return 'Siga para Pinheiros'
  const bank=Math.cos(q.yaw)>0?-1200:-1400
  return Math.abs(q.s-bank)<12?'Vire na marginal':'Outra margem • '+Math.round(Math.abs(q.s-bank))+' m'
 }
 const direction=Math.sign(Math.sin(q.yaw))
 const next=(direction>0?[0,1,2]:[2,1,0]).find(i=>(tiete.bridges[i]-q.x)*direction>11)
 return next==null?'Vire na ponte':tiete.names[next]+' • '+Math.round(Math.abs(q.x-tiete.bridges[next]))+' m'
}
function northStart(q,id){
 Object.assign(q,id===8?{x:1445,s:-563,yaw:Math.PI}:id===9?{x:1388,s:-1198,yaw:-Math.PI/2}:{x:848,s:-1198,yaw:Math.PI})
 q.visited=new Set([northName(q)])
}
function northSurface(slab,xyz,uv,idx){
 slab(1439.5,1460.5,-1189.5,-510.5)
 for(const s of tiete.banks)slab(239.5,1460.5,s-10.5,s+10.5)
 for(const x of tiete.bridges)for(let s=-1389.5;s< -1210.5;s+=2){
  const end=Math.min(-1210.5,s+2),n=xyz.length/3
  for(const [a,b] of [[x-10.5,s],[x+10.5,s],[x+10.5,end],[x-10.5,end]]){
   xyz.push(a-95,b-354,northHeight(b))
   uv.push((a-95)/16+.5,(b-354)/440+1.1)
  }
  idx.push(n,n+1,n+2,n,n+2,n+3)
 }
}
function northMap(g,q){
 const px=x=>14+(x-250)*.124,py=s=>17+(-s-500)*.184
 g.fillStyle='#154761';g.fillRect(0,py(-1232),184,25)
 g.fillRect(px(1510),0,12,py(-1250))
 g.strokeStyle='#66deb9';g.lineWidth=4
 g.beginPath();g.moveTo(px(1450),0);g.lineTo(px(1450),py(-1200));g.stroke()
 for(const s of tiete.banks){g.beginPath();g.moveTo(px(250),py(s));g.lineTo(px(1450),py(s));g.stroke()}
 g.strokeStyle='#c4cfde'
 for(const x of tiete.bridges){g.beginPath();g.moveTo(px(x),py(-1200));g.lineTo(px(x),py(-1400));g.stroke()}
 g.font='bold 10px Arial';g.fillStyle='#e5f2ff'
 g.fillText('PINHEIROS ↑',79,15);g.fillText('CEBOLÃO',96,96)
 g.fillText('MARGINAL TIETÊ',37,py(-1200)-10)
 g.fillText('PIQUERI',4,198);g.fillText('REMÉDIOS',61,198)
 g.fillStyle='#ffa458'
 for(const c of cars)if(c.river?.north)g.fillRect(px(c.across?c.at:c.track)-1,py(c.across?c.track:c.at)-1,2,2)
 g.save();g.translate(px(q.x),py(q.s));g.rotate(q.yaw)
 g.beginPath();g.moveTo(0,-9);g.lineTo(6,6);g.lineTo(0,3);g.lineTo(-6,6);g.closePath();g.fillStyle='#fff';g.fill();g.restore()
}
const northLegs=[[266,-1384,0,1,168],[266,-1216,1,0,1168],[1434,-1216,0,-1,168],[1434,-1384,-1,0,1168]]
function northSpawn(c,i){
 const sign=i%2?-1:1,radius=16-sign*5.6,arc=radius*Math.PI/2,length=2672+4*arc
 c.river={north:true,sign,radius,arc,length,d:(300+Math.floor(i/2)*length/5+sign*40)%length}
 c.speed=16;c.goal=19+i%4;c.loop=c.park=null
 riverPose(c)
}
// A long rippled water surface with a slow current, dark margins and glints.
const northWater=new T.BoxGeometry()
const currentMat=new T.MeshPhysicalMaterial({roughness:.23,metalness:.32,clearcoat:.45})
currentMat.onBeforeCompile=function(shader){
 bend.call(this,shader)
 shader.uniforms.seconds=parkClock
 shader.uniforms.waterNoise={value:grain}
 shader.vertexShader='varying vec2 riverXY;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  riverXY=(instanceMatrix*vec4(position,1.)).xz;
 `)
 shader.fragmentShader='varying vec2 riverXY;uniform float seconds;uniform sampler2D waterNoise;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
  #include <normal_fragment_maps>
  vec2 currentUV=riverXY*vec2(.032,.152);
  vec2 ripple=texture2D(waterNoise,currentUV+vec2(.024,.013)*seconds).rg+
              texture2D(waterNoise,currentUV.yx*.42-vec2(.03,.01)*seconds).gr-.62;
  normal=normalize(normal+vec3(.18*ripple.x,.29*ripple.y,.09*ripple.x));
 `).replace('#include <opaque_fragment>',`
  float edge=smoothstep(39.,61.,abs(riverXY.y-1300.));
  outgoingLight*=1.-.6*edge;
  #include <opaque_fragment>
 `)
}
// Each crown is a small group of off-axis leaf clusters. Reuse the existing
// alpha-tested leaf texture and depth material in every camera pass.
const riverBranch=new T.CylinderGeometry(.29,.5,1,14)
function bankTree(p,x,s){
 let seed=(Math.abs(x*6571+s*7817)*131)|0
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const height=5.3+random()*7.7,width=height*(.37+.48*random())
 const tint=[0x7fae5c,0x6f9a55,0xb8b85a,0x8fb25a,0x86a678,0x5f8f4a][Math.floor(random()*5)]
 const base=random()*Math.PI
 p(0x694d38,x,height*.326,-s,.046*height,height*.68,.046*height,riverBranch)
 for(let j=0;j<6;j++){
  const angle=base+j*2.4,reach=j===3?.025:width*(.16+random()*.21)
  const dx=reach*Math.cos(angle),dz=reach*Math.sin(angle)
  const y=height*(j===3?.94:.56+random()*.22),scale=width*(.62+random()*.43)
  const h=y-height*.32
  p(0x62503c,x+dx/2,y-h/2,-s+dz/2,.18,Math.hypot(h,reach),.18,riverBranch,
    Math.atan2(dz,h),0,-Math.atan2(dx,Math.hypot(h,dz)))
  for(const a of [angle,angle+1.047,angle+2.094])p(tint,x+dx,y,-s+dz,scale,scale*(.65+random()*.4),1,crownPlane,
    random()*.32-.16,a,random()*.4-.2)
 }
}
function northBuild(p,boards,light){
 let seed=619
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const rail=0x505966
 p(0x2a6069,850,-3.35,1300,2540,.3,124,northWater)
 p(0x58784a,850,-.45,1168,2540,.74,140,turfBox)
 p(0x516f49,850,-.45,1712,2540,.74,700,turfBox)
 p(0x65864e,1551,-.6,1165,114,.8,160,turfBox)
 for(const side of [-1,1]){
  p(0x88877d,850,-1.86,1300+side*62,2400,3.7,5)
  p(0x9b6459,850,.018,1300+side*68,2080,.06,5.6)
  p(white,850,.058,1300+side*68,2080,.012,.09)
  for(let x=-120;x<1900;x+=9){
   if(tiete.bridges.some(v=>Math.abs(v-x)<16))continue
   const z=1300-side*(76+r()*7)
   bankTree(p,x,-z)
   for(let j=-1;j<=1;j++)p(0x8f995a,x+3*j,.34,z+side*3,4.5,1.6,1,crownPlane,0,j*.46)
   if(x%3===0)p(0x889774,x,.53,z-side*2,4.9,2.6,1,crownPlane,0,.35)
  }
 }
 for(let s=-1188;s< -510;s+=4)for(const side of [-1,1]){
  p(0xffbd40,1450+side*.18,.02,-s,.13,.02,4.02)
  p(white,1450+side*9.7,.02,-s,.14,.02,4.02)
  if(s%8===0)p(white,1450+side*3.72,.02,-s,.125,.02,3.62)
  p(0xa9a7a1,1450+side*10.63,.32,-s,.55,.76,4.06)
  if(s%32===0)light(1450+side*10.88,s,0,-side*3,0)
 }
 for(const s of tiete.banks)for(let x=262;x<1440;x+=4){
  if(Math.abs(x-850)<12)continue
  for(const side of [-1,1]){
   p(0xfcb03d,x,.019,-s+side*.17,4,.02,.13)
   if(x%8===6)p(white,x,.016,-s+side*3.78,3.58,.02,.134)
   p(white,x,.019,-s+side*9.72,4,.02,.13)
   p(0x98989b,x,.35,-s+side*10.55,4.04,.72,.66)
   p(rail,x,.96,-s+side*10.58,4.04,.09,.12)
   if(x%16===14)p(0xf2c271,x,.72,-s+side*10.22,.38,.14,.056,cube,0,0,0,true)
   if(x%32===30)light(x,s+side*10.7,0,0,-side*3.8)
  }
 }
 for(const [i,x] of tiete.bridges.entries()){
  const trim=[0xb15934,0x267079,0x4d5d72][i]
  for(let s=-1388;s<=-1212;s+=4){
   const h=northHeight(s),a=Math.atan(northGrade(s))
   p(0x747477,x,h-.66,-s,21.4,1.22,4.07,cube,a)
   for(const side of [-1,1]){
    p(0xf3ac38,x+side*.19,h+.018,-s,.14,.023,4,cube,a)
    p(trim,x+side*10.32,h+.4,-s,.55,.81,4.06,cube,a)
    p(0xc3c8ce,x+side*10.32,h+.95,-s,.15,.095,4.08,cube,a)
    if(s%8===0)p(white,x+side*3.72,h+.019,-s,.13,.021,3.42,cube,a)
    if(s%32===0)light(x+side*10.8,s,h,-side*3,0)
   }
  }
  for(const side of [-1,1])for(const u of [-58,58]){
   const z=1300+u,h=northHeight(-z)
   p(0x92928c,x+side*6.2,(h-6)/2,z,3.4,h+4,4)
  }
  if(i===1)for(const side of [-1,1]){
   const bx=x+side*11.5
   p(0xd2d3cb,bx,19,1300,2.2,46,3.8)
   p(0xe3e2d1,bx,42,1300,2.38,1.1,4)
   p(0xff3824,bx,42.8,1300,.38,.53,.38,cube,0,0,0,true)
   for(const sign of [-1,1])for(let j=1;j<=9;j++){
    const dz=sign*(10+j*7),base=northHeight(-1300-dz)+.8,top=29+j*1.31
    p(0xc3c6c6,bx,(base+top)/2,1300+dz/2,.129,Math.hypot(top-base,dz),.129,tube,-Math.atan2(dz,top-base))
   }
  }
 }
 // Warehouses and a varied office skyline beyond the riparian strip.
 for(let i=0;i<102;i++){
  const x=28+i%34*51,s=i<34?-1136:-1462-Math.floor((i-34)/34)*64
  if(tiete.bridges.some(k=>Math.abs(x-k)<36))continue
  const h=i<34?7+r()*9:11+Math.pow(r(),2)*73
  p([0xb6b7b1,0x788c9b,0x908578,0xbab4af][i%4],x,h/2,-s,43,h,34,i<34?officeBox:towerBox)
  p(0x656d72,x,h+.5,-s,44,.98,35)
  if(i<34){
   const paint=[0x347074,0xb7492a,0x30648c,0xa07b3e][i%4]
   p(paint,x,h-.82,-s+17.23,43.1,1.14,.48)
   p(rail,x,5.06,-s+18.5,41,.21,3.9)
   for(const offset of [-12,0,12]){
    p(0x292f38,x+offset,2.33,-s+17.2,8.8,4.68,.56)
    p(0x818695,x+offset,2.2,-s+17.54,8,4.4,.19)
    for(let l=0;l<6;l++)p(0x5c616b,x+offset,.61+l*.61,-s+17.66,7.98,.045,.08)
    p(0xffdda0,x+offset,4.9,-s+19,2.1,.08,.26,cube,0,0,0,true)
    for(const u of [-1,1])p(0xf4ac33,x+offset+4.35*u,.67,-s+18.54,.19,1.34,.19,tube)
   }
   for(let j=0;j<4;j++)p(0x718394,x+9*j-14,h+.9,-s,4,1.1,5)
   if(i%3===0)boards.push(['GALPÃO '+(i+1),'CARGA E DESCARGA',x,h-1.2,-s+17.68,0])
  }
  else p(0x586671,x,h+2,-s,21,3,14)
 }
 for(const [x,s,a,name,sub] of [[1450,-604,Math.PI,'CEBOLÃO','↑ MARGINAL TIETÊ'],[1450,-1120,Math.PI,'MARGINAL TIETÊ','← PIQUERI'],[960,-1200,Math.PI/2,'REMÉDIOS','← PONTE'],[1340,-1200,-Math.PI/2,'MARGINAL PINHEIROS','← RETORNO'],[1450,-810,0,'PINHEIROS','↑ REBOUÇAS']]){
  const c=Math.cos(a),f=Math.sin(a)
  p(rail,x,7.4,-s,21.6,.22,.19,cube,0,a)
  for(const sign of [-1,1])p(rail,x+sign*c*10.75,3.7,-s-sign*f*10.75,.17,7.4,.17)
  boards.push([name,sub,x+c*5.1,-s-f*5.1,a,6.5])
 }
}
