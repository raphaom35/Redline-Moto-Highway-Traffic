'use strict'
// Roadside rock cut. Continuous coordinates keep adjacent 40 m sections aligned.
const stone=loader.load(stoneMaps.Diffuse),stoneNormal=loader.load(stoneMaps.nor_gl)
stone.colorSpace=T.SRGBColorSpace
for(const m of [stone,stoneNormal]){
 m.wrapS=m.wrapT=T.RepeatWrapping
 m.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
}
const rockMaterial=new T.MeshStandardMaterial({map:stone,normalMap:stoneNormal,normalScale:new T.Vector2(1.25,1.25),roughness:.89,side:T.DoubleSide,vertexColors:true})
function escarpment(i,s){
 const positions=[],colors=[],uvs=[],indices=[]
 for(let j=0;j<=64;j++){
  const z=20-j*.625,t=((10-i)%10)*40+j*.625
  const a=t*Math.PI/200
  const height=(s===1?15:6)+3.5*Math.sin(4*a)+2.1*Math.cos(13*a+s)+1.4*Math.sin(a*34)+.69*Math.cos(a*97)
  for(let k=0;k<=24;k++){
   const v=k/24
   const y=-1.7+v*Math.max(4,height+1.7)
   const slope=.8*Math.sin(a*41-y*.84)+.31*Math.cos(a*119+y*2.7)+.16*Math.sin(a*183-y*7.8)
   const x=9.85+1.8*Math.sin(8*a+s)+1.2*Math.cos(3*a)+v*(s===1?3.8:7.8)+Math.pow(v,6)*4+slope
   positions.push(s*Math.max(8.3,x),y,z)
   uvs.push(t/8+.085*slope,(y+1.7)/7+.17*Math.sin(9*a))
   const l=.55+.27*v+.13*slope
   colors.push(l*.95,l,l*.98)
   if(j&&k){
    const n=j*25+k
    indices.push(n-26,n-1,n,n,n-25,n-26)
   }
  }
 }
 const g=new T.BufferGeometry()
 for(const [name,data,size] of [['position',positions,3],['color',colors,3],['uv',uvs,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,size))
 g.setIndex(indices);g.computeVertexNormals()
 const face=new T.Mesh(g,rockMaterial)
 face.castShadow=face.receiveShadow=true
 face.frustumCulled=false
 return face
}
// Seeded branch silhouettes for crossed conifers and their cutout shadows.
let firSeed=19731
function firRandom(){firSeed=(1664525*firSeed+1013904223)>>>0;return firSeed/4294967296}
const firCanvas=document.createElement('canvas')
firCanvas.width=512;firCanvas.height=1024
const pen=firCanvas.getContext('2d')
pen.fillStyle='#635443'
pen.beginPath();pen.moveTo(244,1024);pen.lineTo(255,33);pen.lineTo(269,1024);pen.fill()
for(let j=0;j<122;j++){
 const y=912-j*7.26,s=j%2?1:-1
 const length=(.28+firRandom()*.72)*(y*.24+12)
 for(let k=0;k<78;k++){
  const p=firRandom(),x=256+s*p*length
  const h=y+length*p*(.41-.48*p)-firRandom()*length*.12
  const size=(.16+firRandom()*.29)*(1.3-p)*Math.min(length,117)
  pen.strokeStyle=['#263320','#304527','#435b31','#577138','#657e44'][Math.floor(firRandom()*5)]
  pen.lineWidth=1+firRandom()*5
  pen.beginPath();pen.moveTo(x,h);pen.lineTo(x+s*size*.56,h-size);pen.stroke()
 }
}
const firTex=new T.CanvasTexture(firCanvas)
firTex.colorSpace=T.SRGBColorSpace
const firMaterial=new T.MeshLambertMaterial({map:firTex,alphaTest:.45,side:T.DoubleSide})
const firDepth=new T.MeshDepthMaterial({map:firTex,alphaTest:.45,depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
const firPlane=new T.PlaneGeometry(1,1)
// Branching silhouettes and sunlit leaf clusters, generated once for the whole pass.
function autumnAtlas(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=1024
 const g=canvas.getContext('2d'),tips=[]
 const random=firRandom
 function branch(x,y,angle,size,level){
  const X=x+size*Math.sin(angle),Y=y-size*Math.cos(angle)
  g.strokeStyle=level>3?'#463327':'#594535'
  g.lineWidth=Math.pow(1.91,level)*.48
  g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
  if(level===0){tips.push([X,Y]);return}
  for(const s of [-1,1]){
   const a=angle*.77+s*(.17+.73*random())
   branch(X,Y,a,size*(.63+.19*random()),level-1)
  }
 }
 branch(512,1030,.025,240,7)
 branch(517,884,-.81,146,6)
 branch(520,832,.88,152,6)
 tips.sort((a,b)=>b[1]-a[1])
 for(const [x,y] of tips){
  const light=random()*22+(900-y)*.024
  const hue=19+random()*23
  for(let i=0;i<145;i++){
   const a=random()*Math.PI*2,r=65*Math.sqrt(random())
   const u=x+Math.cos(a)*r,v=y+Math.sin(a)*r*.7
   const l=clampLeaf(11+light+(y-v)*.36+random()*17)
   g.fillStyle='hsl('+hue+',66%,'+l+'%)'
   g.beginPath();g.ellipse(u,v,2+random()*6,1+random()*3,a,0,Math.PI*2);g.fill()
  }
 }
 function clampLeaf(v){return Math.min(78,Math.max(12,v))}
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
 return map
}
const autumnMap=autumnAtlas(),oakPlane=new T.PlaneGeometry(1,1,3,1)
const oakMaterial=new T.MeshLambertMaterial({map:autumnMap,alphaTest:.43,side:T.DoubleSide})
const oakDepth=new T.MeshDepthMaterial({map:autumnMap,alphaTest:.43,depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
// One packed model supplies both near and distant foliage. Keep the trunk at both levels.
const woodMaterial=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
function treeLevels(){
 const raw=Uint8Array.from(atob(autumnData),c=>c.charCodeAt(0))
 const count=new DataView(raw.buffer).getUint32(0,true)
 const words=new Int16Array(raw.buffer,4)
 return [2,10].map(stride=>{
  const xyz=[],rgb=[],index=[],uv=[]
  function point(j,center,scale){
   for(let k=0;k<3;k++){
    const v=words[j*4+k]/2000
    xyz.push(center?center[k]+(v-center[k])*scale:v)
    const linear=(((words[j*4+3]>>(10-5*k))&31)/31)**2
    rgb.push(linear*(center?1.08:1))
   }
  }
  for(let j=0;j<count;j++){point(j);index.push(j);uv.push(-1,0)}
  for(let i=count;i<words.length/4;i+=4*stride){
   const c=[0,1,2].map(k=>(words[4*i+k]+words[4*i+8+k])/4000)
   const base=xyz.length/3
   for(let k=0;k<4;k++)point(i+k,c,Math.sqrt(stride)*(stride===2?1.04:1.17))
   uv.push(0,.5,.5,1,1,.5,.5,0)
   if(stride===2){
    xyz.push(c[0],c[1]+.021,c[2])
    rgb.push(...rgb.slice(-3));uv.push(.5,.5)
    for(let j=0;j<4;j++)index.push(base+j,base+(j+1)%4,base+4)
   }else index.push(base,base+1,base+2,base,base+2,base+3)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(index);geo.computeVertexNormals()
  const instances=new T.InstancedMesh(geo,woodMaterial,120)
  instances.count=0;instances.frustumCulled=false
  instances.castShadow=stride===2;instances.receiveShadow=true
  instances.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(instances)
  return instances
 })
}
const forest=treeLevels(),treePose=new T.Object3D()
function drawForest(){
 for(const batch of forest)batch.count=0
 for(const [, ,pass] of blocks)if(pass.visible){
  for(const tree of pass.userData.trees){
   const z=tree.z+pass.position.z
   if(z>56||z< -184)continue
   const batch=forest[Math.abs(z)<29?0:1]
   treePose.position.set(tree.x,-.13,z)
   treePose.rotation.y=tree.angle
   treePose.scale.set(tree.h/10,tree.h/11,tree.h/10)
   treePose.updateMatrix()
   batch.setMatrixAt(batch.count,treePose.matrix)
   batch.setColorAt(batch.count++,tree.color)
  }
 }
 for(const batch of forest){
  batch.visible=batch.count>0
  batch.instanceMatrix.needsUpdate=true
  if(batch.instanceColor)batch.instanceColor.needsUpdate=true
 }
}
// Shared low-poly clumps. The roots sit just below the gravel shoulder.
const verge=new T.BufferGeometry()
{
 const xyz=[],rgb=[]
 for(let n=0;n<36;n++){
  const a=n*2.39996,x=Math.cos(a)*.28,z=Math.sin(a)*.28
  const h=.29+.67*Math.abs(Math.sin(13*a))
  xyz.push(x,0,z,x+z*.18,0,z-x*.18,x*1.8,h,z*1.8)
  rgb.push(.17,.12,.065,.14,.11,.057,1,.87,.49)
 }
 verge.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 verge.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 verge.computeVertexNormals()
}
const litter=new T.CircleGeometry(.5,5).rotateX(-Math.PI/2)
function mountainPass(i){
 const trees=[]
 const pass=build(p=>{
  for(const s of [-1,1]){
   for(let step=-20;step<20;step+=4){
    p(white,s*5.65,.008,step+2,.14,.01,4)
    p(0xf0c87f,s*7.23,.008,step+2,.104,.01,4)
    p(0x887756,s*8.53,-.14,step+2,1.96,.26,4.03)
    p(0x656360,s*7.61,.41,step,.14,.86,.16)
    for(const y of [.53,.69])p(0x979999,s*7.5,y,step+2,.095,.172,4.03,cube,0,0,s*(y>.6?.47:-.47))
    p(0xd1d1c4,s*7.46,.78,step+2,.09,.029,4.04)
    p(0xffd48c,s*7.412,.62,step,.035,.084,.16,cube,0,0,0,true)
    if(step%8===0)p(white,s*1.86,.008,step+2,.11,.01,3.7)
   }
   for(let k=0;k<6;k++){
    const x=s*(8.42+firRandom()*.82),z=-17+k*6.7+firRandom()*2
    const h=8+firRandom()*6
    const tint=[0xffe6ba,0xdab583,0xf7e6bd,0xa7d391,0xeec17c][(k+i)%5]
    trees.push({x,z,h,angle:i*1.75+k*2.4,color:new T.Color(tint)})
    if(k%2===0)for(let n=0;n<2;n++)p(tint,x+s*4,h*.61,z+2,h*1.1,h*1.3,1,oakPlane,0,n*Math.PI/2+i+k*.25)
   }
   for(let k=0;k<13;k++){
    const near=k<5
    const x=s*(near?9.3+firRandom()*2.2:15+firRandom()*9),z=firRandom()*40-20
    const h=near?(s===1?1.35:1.8)+firRandom()**2*9:10+firRandom()*15
    const tint=[0xf2ffdc,0xcddebf,0x9fc097,0xe5efce][k%4]
    const width=.43+firRandom()*.32
    for(let n=0;n<3;n++)p(tint,x,h*.465,z,h*width,h,1,firPlane,0,n*Math.PI/3+i,.045*Math.sin(k))
   }
   for(let k=0;k<32;k++){
    const h=.18+firRandom()*.83
    p(0x797973,s*(8.8+firRandom()*1.2),.05,firRandom()*40-20,1.2,h,1.68,ball,0,k)
   }
   for(let j=0;j<156;j++){
    const z=-20+40*firRandom()
    const size=.18+.63*firRandom()**2
    p(j%3?0x98904a:0x717344,s*(7.87+firRandom()*1.27),-.026,z,.74,size,.82,verge,0,z)
    const x=7.34-1.69*firRandom()**3
    p(j%3?0xb5762f:0x88512a,s*x,.012,z,.074+firRandom()*.12,1,.054+firRandom()*.052,litter,0,z)
   }
  }
 })
 for(const mesh of pass.children)if(mesh.geometry===firPlane){
  mesh.material=firMaterial;mesh.customDepthMaterial=firDepth
 }else if(mesh.geometry===oakPlane){
  mesh.material=oakMaterial;mesh.customDepthMaterial=oakDepth
 }else if(mesh.geometry===verge||mesh.geometry===litter){
  mesh.castShadow=false
  if(mesh.geometry===verge)mesh.material=woodMaterial
 }
 pass.userData.trees=trees
 pass.add(escarpment(i,-1),escarpment(i,1))
 return pass
}

