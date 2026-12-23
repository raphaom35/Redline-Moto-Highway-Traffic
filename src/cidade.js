'use strict'
// Costa Sul expressway. Windows use metres on the instanced box faces.
const towerBox=new T.BoxGeometry()
const facade=new T.MeshStandardMaterial({metalness:.22,roughness:.43})
const cityNight={value:0}
const officeBox=new T.BoxGeometry(),windowBox=new T.BoxGeometry()
const officeGlass=new T.MeshStandardMaterial({roughness:.21,metalness:.54})
const windowGlass=new T.MeshStandardMaterial({roughness:.26,metalness:.31})
const urbanPalette=[0xd6c3a4,0x999999,0x355b70,0x24394b,0x454f58,0xb48254,0xdfe4eb,0xffc182,0xa2dfff]
function officeShader(shader){
 bend.call(this,shader)
 shader.uniforms.cityNight=cityNight
 shader.vertexShader='varying vec3 towerLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  towerLocal=(instanceMatrix*vec4(position,1.)).xyz;
 `)
 shader.fragmentShader='varying vec3 towerLocal;uniform float cityNight;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  float facing=abs(dot(normalize(vNormal),normalize(vViewPosition)));
  float glare=pow(1.-facing,2.);
  vec2 panel=vec2(towerLocal.z+towerLocal.x,towerLocal.y)/vec2(2.55,3.25);
  float tint=fract(sin(dot(floor(panel),vec2(13.41,4.785)))*714.22);
  float height=smoothstep(1.,30.,towerLocal.y);
  float line=1.-smoothstep(.01,.055,abs(fract(panel.y)-.45));
  // Stylized distant skyline in the glass. Parallax follows the reflected view.
  vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normalize(vNormal)),viewMatrix);
  vec2 uv=fract(panel);
  vec2 edge=min(uv,1.-uv);
  float pane=smoothstep(.008,.038,min(edge.x,edge.y));
  float block=floor(atan(ray.x,ray.z)*19.+tint*.14);
  float roof=.03+.25*fract(sin(block*72.18)*163.92);
  float sky=smoothstep(roof-.013,roof+.013,ray.y);
  float litRoom=step(.73,tint)*cityNight;
  diffuseColor.rgb*=.83+tint*.24-line*.19;
  diffuseColor.rgb*=mix(.38,1.,pane);
  totalEmissiveRadiance+=pane*(sky*vec3(.10,.18,.27)*(.29+glare)*(1.-cityNight*.94)
    +litRoom*mix(vec3(.33,.17,.059),vec3(.23,.27,.34),step(.94,tint)));
  totalEmissiveRadiance+=(vec3(.16,.26,.39)*height+vec3(.077,.095,.16)*glare)*(.62+.38*tint)*(1.-cityNight*.89);
 `)
}
const haloPlane=new T.PlaneGeometry(1,1)
const haloCanvas=document.createElement('canvas')
haloCanvas.width=haloCanvas.height=128
const haloContext=haloCanvas.getContext('2d')
const gradient=haloContext.createRadialGradient(64,64,0,64,64,64)
for(const [r,a] of [[0,1],[.08,.68],[.24,.23],[.5,.067],[1,0]])gradient.addColorStop(r,'rgba(255,255,255,'+a+')')
haloContext.fillStyle=gradient;haloContext.fillRect(0,0,128,128)
const lampBloom=new T.MeshBasicMaterial({map:new T.CanvasTexture(haloCanvas),transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
function windowShader(shader){
 bend.call(this,shader)
 shader.uniforms.cityNight=cityNight
 shader.vertexShader='varying vec3 roomUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  roomUV=vec3(dot(position.xz,abs(normal.zx)),position.y,fract(dot(instanceMatrix[3].xyz,vec3(.134,.347,.581))));
  if(max(dims.x,dims.z)>4.)roomUV.x*=max(dims.x,dims.z)*.4;
 `)
 shader.fragmentShader='varying vec3 roomUV;uniform float cityNight;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec2 q=fract(roomUV.xy+.5);
  float blind=step(q.y,.27+.68*roomUV.z);
  float mullion=1.-smoothstep(.009,.032,abs(q.x-.52));
  float interior=step(q.y,.26)*step(.45,fract(q.x+roomUV.z));
  float lit=(1.-mullion*.93)*(1.-interior*.74)*(.56+.44*blind);
  totalEmissiveRadiance+=diffuseColor.rgb*lit*cityNight*(.32+.8*roomUV.z);
  diffuseColor.rgb=mix(vec3(.041,.09,.135),diffuseColor.rgb,.12)*(.45+.46*q.y)*lit;
 `)
}
// The same four moving lights cover two pairs of lamps around the rider.
const streetPool=Array.from({length:4},()=>{
 const point=new T.PointLight(0xffdea9,0,21,2)
 scene.add(point)
 return point
})
function updateStreetLights(d){
 lampBloom.opacity=dark*.76+wet*.11
 const phase=((d-12)%20+20)%20
 for(let i=0;i<4;i++){
  const lamp=streetPool[i],z=phase-(i<2?0:20)
  const strength=sector(d-z)===1?dark*(1-T.MathUtils.smoothstep(Math.abs(z),12,20)):0
  lamp.position.set(i%2?5.45:-5.45,9.85,z)
  lamp.intensity=strength*112
 }
}
const crownPlane=new T.PlaneGeometry()
const foliage=document.createElement('canvas')
foliage.width=foliage.height=512
const brush=foliage.getContext('2d')
for(let i=0;i<96;i++){
 const angle=firRandom()*Math.PI*2,radius=Math.sqrt(firRandom())*180
 const cx=256+Math.cos(angle)*radius,cy=256+Math.sin(angle)*radius*.84
 brush.strokeStyle='#403b2a';brush.lineWidth=4
 brush.beginPath();brush.moveTo(256,474);brush.lineTo(cx,cy);brush.stroke()
}
for(let i=0;i<154;i++){
 const angle=firRandom()*Math.PI*2,radius=Math.sqrt(firRandom())*(165+28*Math.cos(angle*5))
 const cx=256+Math.cos(angle)*radius,cy=246+Math.sin(angle)*radius*.84
 for(let j=0;j<114;j++){
  const a=firRandom()*Math.PI*2,r=Math.sqrt(firRandom())*52
  const x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r
  const light=20+firRandom()*18+(cy-y)*.28+(256-y)*.056
  brush.fillStyle='hsl('+(78+firRandom()*34)+',46%,'+(light*.82)+'%)'
  brush.beginPath();brush.ellipse(x,y,3.5+firRandom()*8,2+firRandom()*3,a,0,Math.PI*2);brush.fill()
 }
}
const leafMap=new T.CanvasTexture(foliage)
leafMap.colorSpace=T.SRGBColorSpace
const leafMaterial=new T.MeshLambertMaterial({map:leafMap,side:T.DoubleSide,alphaTest:.46})
const leafDepth=new T.MeshDepthMaterial({map:leafMap,alphaTest:.46,side:T.DoubleSide,depthPacking:T.RGBADepthPacking})
function cityShader(shader){
 bend.call(this,shader)
 shader.uniforms.cityNight=cityNight
 shader.vertexShader='varying vec3 wall;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  vec3 measure=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  wall=vec3(dot(position.xz*measure.xz,abs(normal.zx)),(position.y+.5)*measure.y,instanceMatrix[3].x);
 `)
 shader.fragmentShader='varying vec3 wall;uniform float cityNight;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec2 grid=wall.xy/vec2(1.5+fract(wall.z*.17),3.2);
  vec2 cell=floor(grid);
  vec2 q=fract(grid);
  float randomRoom=fract(sin(dot(cell+floor(wall.z+.5),vec2(72.512,14.713)))*29813.64);
  float frame=step(.056,q.x)*step(.105,q.y)*step(q.y,.87);
  float vertical=step(.5,abs(vNormal.y));
  float glass=frame*(1.-vertical);
  vec3 shade=mix(vec3(.035,.054,.074),vec3(.14,.23,.31),q.y*.52+randomRoom*.48);
  // Recessed window reveals, slatted blinds and a narrow metal sill.
  float detail=1.-smoothstep(35.,135.,length(vViewPosition));
  float reveal=smoothstep(.052,.114,q.x)*smoothstep(.10,.16,q.y)*smoothstep(.0,.055,.87-q.y);
  float slats=smoothstep(.75,.95,fract(q.y*14.))*step(.63,randomRoom)*step(.38,q.y);
  shade*=mix(1.,(.46+.54*reveal)*(1.-.33*slats),detail);
  shade+=vec3(.07,.092,.12)*smoothstep(.51,.96,q.y)*detail;
  diffuseColor.rgb*=.85+.13*fract(wall.z*.147)+.04*randomRoom;
  diffuseColor.rgb+=.085*detail*step(.075,q.y)*step(q.y,.103)*(1.-vertical);
  shade+=vec3(.23,.105,.056)*smoothstep(.0,22.,wall.y)*(1.-cityNight);
  float litWindow=step(.955-cityNight*.19,randomRoom)*glass;
  float blind=step(q.y,.18+.53*fract(randomRoom*7.53));
  float silhouette=step(.78,fract(q.x*2.+randomRoom))*step(q.y,.39);
  totalEmissiveRadiance+=litWindow*mix(vec3(1.,.56,.24),vec3(.51,.78,1.),step(.78,fract(randomRoom*17.)))*(.12+.52*cityNight)*(1.-blind*.58)*(1.-silhouette*.85);
  diffuseColor.rgb=mix(diffuseColor.rgb,shade,glass);
  diffuseColor.rgb*=.68+.32*smoothstep(.04,.16,q.y);
 `)
}
const signCache=new Map()
function citySign(group,label,sub,x,y,z,width,height,color,angle=0){
 const key=label+sub
 if(!signCache.has(key)){
  const board=document.createElement('canvas')
  board.width=1024;board.height=256
  const g=board.getContext('2d')
  g.fillStyle=color;g.fillRect(0,0,1024,256)
  g.strokeStyle='#edf7ec';g.lineWidth=6;g.strokeRect(10,10,1004,236)
  g.fillStyle='#fff';g.textAlign='center'
  g.font='bold 100px Arial';g.fillText(label,512,119,935)
  g.font='bold 61px Arial';g.fillText(sub,512,204,916)
  const map=new T.CanvasTexture(board)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const material=new T.MeshBasicMaterial({map})
  material.onBeforeCompile=bend
  signCache.set(key,material)
 }
 const surface=new T.Mesh(new T.PlaneGeometry(width,height),signCache.get(key))
 surface.position.set(x,y,z);surface.rotation.y=angle;group.add(surface)
}
function avenue(i){
 const signs=i===0||i===5||i===8
 const overpass=i===3||i===9
 const group=build(p=>{
  for(const [finish,x,y,z,w,h,l] of cityBlocks[i]){
   const shape=finish===2||finish===3?officeBox:finish===7||finish===8?windowBox:cube
   p(urbanPalette[finish],x,y,z,w,h,l,shape)
  }
  for(const s of [-1,1]){
   const k=(i*7+s*3+30)%10
   const lobby=cityBlocks[i].find(([m,x,y])=>m===3&&x*s>0&&y===2.04)
   if(lobby){
    const x=lobby[1]+s*6.28,l=lobby[6]
    const front=l*.5+.56
    const high=cityBlocks[i].find(([,X,,,w,h])=>X*s>0&&w===12&&h>10)[5]-2
    const color=k%3===1?0xffb76a:k%3===2?0x8cd8ed:0xffe5bc
    p(0x272d33,x,2.12,front-.17,11.84,4.22,.36)
    for(let a=-4;a<=4;a++){
     const u=x+s*a*1.22
     p(k%2?0x9bbacc:0xc9ae89,u,2.14,front+.036,1.11,3.24,.066,windowBox)
     p(0x384243,u-.6,2.1,front+.093,.063,3.8,.17)
     p(0x343e46,u,2.93,front+.093,1.22,.074,.12)
    }
    p(0x232e39,x,4.37,front+.27,12.67,.53,1.43)
    p(color,x,4.18,front+1,12.56,.089,.082,windowBox)
    p(color,x-s*5.55,high*.5+2.21,front-.41,.092,high-4,.21,windowBox)
    for(const sign of [-1,1]){
     p(0x687076,x+sign*5.47,2.08,front+.59,.29,4.16,.32)
     p(color,x+sign*5.47,2.42,front+.76,.054,2.89,.06,windowBox)
    }
    if(k%2===1){
     p(0x2e363a,x,high+2,0,.24,5,.21)
     p(0xff381f,x,high+4.5,0,.21,.28,.21,ball,0,0,0,true)
    }
   }
   const palette=[0x60717e,0xada392,0x46586b,0x98877c,0x778b96]
   for(let j=0;j<3;j++){
    const depth=38+j*22+k*.5
    const high=3.2*(7+((k*5+7*j)%19))
    p(palette[(k+j+1)%5],s*depth,high/2-3,11-j*9,16,high,18+j*7,towerBox)
    p(0x515965,s*depth,high-2.24,11-j*9,11,1.6,12)
    if(j===1){
     p(steel,s*depth,high,2,.19,8,.19)
     p(0xff3526,s*depth,high+4,2,.35,.41,.35,ball,0,0,0,true)
    }
   }
   p(0x3d4448,s*12,-.37,0,8,.55,40)
   for(let z=-20;z<20;z+=5){
    p(white,s*5.65,.009,z+2.5,.141,.012,5)
    p(0xffbd4d,s*7.1,.01,z+2.5,.096,.012,5)
    if(z%10===0)p(white,s*1.86,.009,z+2,.127,.012,4)
    // Segmented concrete barriers with a flared base and retroreflectors.
    p(0x96948f,s*7.72,.57,z+2.5,.47,1.12,4.973)
    p(0x696b6d,s*7.61,.154,z+2.5,.517,.31,4.979,cube,0,0,-s*.24)
    p(0xc8c4b9,s*7.72,1.141,z+2.5,.493,.066,4.984)
    p(0x3b4044,s*7.47,.833,z,.045,.21,.222)
    p(0xffae41,s*7.439,.833,z,.03,.083,.16,cube,0,0,0,true)
   }
   // Cantilevered streetlights and acoustic screens.
   for(const z of [-12,8]){
    p(0x434b54,s*7.95,4.91,z,.129,9.82,.129,tube)
    p(0x434b54,s*6.82,10.07,z,2.44,.114,.116,cube,0,0,-s*.28)
    p(0x353a40,s*5.45,10.38,z,1.34,.148,.45)
    p(0xffe9ba,s*5.45,10.29,z,1.22,.057,.364,cube,0,0,0,true)
    p(0xffdc9b,s*5.45,10.18,z+.27,4.2,3.2,1,haloPlane)
    p(0xffecd6,s*5.45,10.2,z+.26,6.1,.48,1,haloPlane)
   }
   if(k%4===1){
    for(let j=0;j<10;j++){
     p(0x56636c,s*8.25,2.03,j*4-18,.09,2.21,3.97)
     p(0xb4bcc1,s*8.16,2.03,j*4-20,.13,2.44,.07)
    }
    for(let j=0;j<7;j++)p(0x859099,s*8.18,1.3+.29*j,0,.07,.033,40)
   }else for(let j=0;j<4;j++){
    const z=10*j-15,H=2.4+Math.sin(k+j)*.45
    if(overpass&&Math.abs(z)<7)continue
    p(0x474038,s*8.94,H*.57,z,.22,H*1.14,.22,tube)
    p(0x6d747c,s*8.94,.32,z,1.55,.83,2.12)
    const size=3.72+Math.sin(i+j*3.1+s)*1.1
    for(let layer=0;layer<3;layer++)p(0xf1f5e9,s*8.94,H+.32*size,z,size,size,1,crownPlane,0,j+layer*Math.PI/3)
   }
   if(signs){
    p(0x444a50,s*7.93,3.91,-5,.264,7.82,.28)
    p(0x39424c,s*3.01,6.75,-5,5.86,1.65,.18)
   }
   if(overpass){
    p(0x777b7c,s*9.37,3.68,0,1.81,7.35,5.54)
    p(0x545b60,s*9.37,6.65,0,3.86,1.21,9.5)
   }
  }
  if(signs){
   for(const y of [6.22,7.44])p(0x58616b,0,y,-5.18,16.2,.19,.21)
   for(let j=0;j<15;j++)p(steel,j-7,6.79,-5.16,.072,1.68,.066,cube,0,0,j%2?.71:-.71)
  }
  if(overpass){
   p(0x73777a,0,7.69,0,78,1,10)
   for(let j=-4;j<=4;j+=2)p(0x393f46,0,6.969,j,74,.58,.49)
   for(const z of [-5,5]){
    p(0x97999a,0,8.49,z,75,.95,.43)
    p(0x373f45,0,9.56,z,75,.08,.11)
    for(let j=-26;j<=26;j+=2)p(0x484e52,j,9.24,z,.072,.68,.088)
   }
   for(const x of [-4,0,4])p(0xffdfab,x,6.61,0,.31,.064,7,cube,0,0,0,true)
  }
 })
 for(const m of group.children){
  if(m.geometry===towerBox)m.material=facade
  if(m.geometry===officeBox)m.material=officeGlass
  if(m.geometry===windowBox){m.material=windowGlass;m.castShadow=false}
  if(m.geometry===haloPlane){m.material=lampBloom;m.receiveShadow=m.castShadow=false}
  if(m.geometry===crownPlane)m.material=leafMaterial
 }
 const names=[['COSTA','HOTEL'],['MARÉ','GALERIA'],['PÁTIO','CAFÉ'],['HORIZONTE','RESIDENCIAL']]
 for(const side of [-1,1]){
  const lobby=cityBlocks[i].find(([m,x,y])=>m===3&&x*side>0&&y===2.04)
  if(!lobby)continue
  const n=(i*3+(side>0?1:0))%4
  const [label,sub]=names[n]
  citySign(group,label,sub,lobby[1]+side*6.28,4.93,lobby[6]/2+1.61,4.7,1.17,['#254865','#663727','#193e3a','#383750'][n])
 }
 if(signs){
  citySign(group,'CENTRO','↓     VIA EXPRESSA     ↓',-3.01,6.75,-4.898,5.81,1.59,'#075846')
  citySign(group,i===8?'SERRA':'COSTA SUL',i===8?'TÚNEL    ↑':'RODOVIA 07    ↑',3.01,6.75,-4.898,5.81,1.59,'#134d76')
 }
 if(overpass)citySign(group,'VIA COSTEIRA','DISTRITO CENTRAL',0,7.93,5.24,6.38,1.58,'#2a374a')
 return group
}
