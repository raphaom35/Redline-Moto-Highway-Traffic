'use strict'
const $=id=>document.getElementById(id),T=THREE,scene=new T.Scene(),cam=new T.PerspectiveCamera(65,1,.035,600)
const renderer=new T.WebGLRenderer({canvas:$('view'),antialias:true})
function resize(){
 const preset=$('quality').selectedIndex
 renderer.setPixelRatio(Math.min([.72,.9,1.5,2][preset],devicePixelRatio))
 renderer.shadowMap.enabled=preset>0
 const size=[768,1024,1536,2048][preset]
 if(sun.shadow.mapSize.x!==size){
  sun.shadow.mapSize.set(size,size)
  sun.shadow.map?.dispose();sun.shadow.map=null
 }
 renderer.setSize(innerWidth,innerHeight)
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
}
onresize=resize
const hemi=new T.HemisphereLight(0xfff6ec,0x70829a,1.65),sun=new T.DirectionalLight(0xffdfbc,2)
sun.position.set(-12,16,-28);scene.add(sun,hemi)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
sun.castShadow=true
sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-21,right:21,top:21,bottom:-21,near:.1,far:95})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.normalBias=.018
sun.shadow.bias=-.0002
resize()
const loader=new T.TextureLoader()
const panorama=loader.load(texData[0])
const daylight=loader.load(dayImage)
daylight.mapping=T.EquirectangularReflectionMapping
daylight.colorSpace=T.SRGBColorSpace;daylight.wrapS=T.RepeatWrapping
panorama.mapping=T.EquirectangularReflectionMapping
panorama.colorSpace=T.SRGBColorSpace
panorama.wrapS=T.RepeatWrapping
scene.fog=new T.FogExp2(0xffc59e,.006)
const sky=new T.Mesh(new T.SphereGeometry(470,48,32),new T.ShaderMaterial({
 side:T.BackSide,uniforms:{horizon:{value:scene.fog.color},riverView:{value:0},solar:{value:new T.Vector3()},twilight:{value:0},dark:{value:0},wet:{value:0},skyMap:{value:panorama},clockTime:{value:0},cityGlow:{value:0}},
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform vec3 solar,horizon;uniform float riverView;uniform float dark,wet,clockTime,cityGlow,twilight;uniform sampler2D skyMap;
 void main(){
 vec3 v=normalize(d);
 vec2 uv=vec2(.665+atan(v.x,-v.z)/6.283185,.5+asin(v.y)/3.141593);
 uv.x+=clockTime*.00026*smoothstep(.02,.65,v.y);
 vec3 c=texture2D(skyMap,uv).rgb;
 c=mix(c,vec3(.16,.22,.28)+c*.23,wet);
 c=mix(c,c*vec3(.024,.04,.08),dark);
 float haze=exp(-max(v.y,0.)*6.);
 c=mix(c,vec3(.048,.062,.11),dark*haze*.72);
 float alignment=max(0.,dot(v,solar));
 float cloudCover=(1.-wet)*(1.-dark);
 float veil=exp(-abs(v.y)*3.8);
 c=mix(c,vec3(.97,.324,.104),twilight*veil*(.14+.54*alignment)*cloudCover);
 c+=mix(vec3(1.,.85,.64),vec3(1.,.33,.09),twilight)*cloudCover*
    (.17*pow(alignment,16.)+.47*pow(alignment,250.)+1.6*smoothstep(.99989,.99999,alignment));
 c+=cityGlow*dark*haze*vec3(.059,.024,.009)*(1.+wet*.8);
 c=mix(c,horizon,riverView*(1.-smoothstep(-.09,.13,v.y)));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`
}))
scene.add(sky)
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(.5,16,12),tube=new T.CylinderGeometry(.5,.5,1,16),cone=new T.ConeGeometry(.5,1,9)
const lit=new T.MeshStandardMaterial({roughness:.43,metalness:.16}),glow=new T.MeshBasicMaterial()
const coat=pista.preset.pintura_clear_coat
const enamel=new T.MeshPhysicalMaterial({metalness:coat.metallic,roughness:coat.roughness,clearcoat:coat.clear_coat,clearcoatRoughness:coat.clear_coat_roughness})
const black=0x151924,rubber=0x101118,steel=0x9aabb9,white=0xeeeae2
// Batch static parts in each moving object's local coordinate system.
function build(draw,paintColor=null){
 const group=new T.Group(),sets=new Map()
 function part(color,x,y,z,w,h,l,shape=cube,rx=0,ry=0,rz=0,bright=false){
  const painted=color===paintColor&&!bright
  const key=shape.id+'_'+bright+'_'+painted
  if(!sets.has(key))sets.set(key,{shape,bright,painted,items:[]})
  const o=new T.Object3D()
  o.position.set(x,y,z);o.scale.set(w,h,l);o.rotation.set(rx,ry,rz);o.updateMatrix()
  sets.get(key).items.push([o.matrix,new T.Color(color)])
 }
 draw(part)
 for(const {shape,bright,painted,items} of sets.values()){
  const mesh=new T.InstancedMesh(shape,bright?glow:painted?enamel:lit,items.length)
  items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  mesh.castShadow=!bright;mesh.receiveShadow=!bright
  group.add(mesh)
 }
 return group
}
function wheel(p,x,y,z,w,d){
 p(rubber,x,y,z,d,w,d,tube,0,0,Math.PI/2)
 p(steel,x,y,z,d*.65,w+.012,d*.65,tube,0,0,Math.PI/2)
 p(0x31383f,x,y,z,d*.56,w+.02,d*.56,tube,0,0,Math.PI/2)
}
const tire=new T.LatheGeometry([[.21,-.075],[.27,-.104],[.30,-.099],[.325,-.064],[.332,0],[.325,.064],[.30,.099],[.27,.104],[.21,.075]].map(v=>new T.Vector2(...v)),56)
// Shared shells use the Raio surface builder once per model. Local Z points rearward.
const familyPanels=new Map()
function familyBody(type){
 if(familyPanels.has(type))return familyPanels.get(type)
 const w=[.209,.26,0,.266,.232][type]
 const y=[.97,1.019,0,1.093,.946][type]
 const lift=[0,0,0,.13,-.04][type]
 const back=[.958,1.02,0,1.12,.921][type]
 const body={
  tank:sportPanel([[-.604,.661,.801,y-.139,.095],[-.481,.584,.815,y-.023,w*.84],[-.304,.557,.841,y,w],[-.139,.64,.805,y-.041,w*.91],[.052,.69,.764,.842+lift,.127]]),
  rail:sportPanel([[-.034,.627,.722,.801,.131],[.22,.565,.734,.808,.167],[.48,.696,.782,.836,.177],[.731,back-.204,back-.132,back-.076,.158],[1.04,back-.088,back-.065,back-.018,.098]]),
  saddle:sportPanel([[-.049,.759,.801,.852,.107],[.197,.769,.819,.864,.186],[.4,.783,.84,.893,.191],[.634,back-.146,back-.082,back-.032,.169],[.913,back-.094,back-.053,back-.021,.097]]),
  cap:y,lift,back
 }
 familyPanels.set(type,body)
 return body
}
function motorcycle(color,type,wing,rider=true){
 if(type===2)return buildRaio(color,wing,rider)
 const tall=type===3?.13:0,reach=type===4?.23:0
 const panels=familyBody(type)
 const root=build(p=>{
  p(carbon,0,.486,-.04,.449,.38,.536,cube,.18)
  p(color,0,0,0,1,1,1,panels.tank)
  p(steel,0,panels.cap,-.311,.102,.017,.102,tube)
  p(black,0,panels.cap+.011,-.311,.071,.011,.071,tube)
  p(color,0,panels.lift*.52,0,1,1,1,panels.rail)
  p(black,0,panels.lift*.52,0,1,1,1,panels.saddle)
  for(const k of [-1,1]){
   p(steel,k*.164,.543,.28,.066,.577,.066,tube,.78)
   p(carbon,k*.167,.622,.261,.057,.51,.057,tube,-.81)
   p(steel,k*.171,.371,.104,.085,.024,.085,tube,0,0,Math.PI/2)
   p(0xff3322,k*.066,panels.back+panels.lift*.52-.055,1.044,.133,.022,.02,cube,0,k*.09,0,true)
  }
  if(type===3){
   p(color,0,.89,-.879,.244,.054,.47,ball,-.12)
   p(0x27374b,0,1.29,-.69,.381,.34,.072,ball,.37)
  }
  if(type===4){
   p(carbon,0,.835,-.86,.239,.17,.239,tube,Math.PI/2)
   p(0xfff3cc,0,.835,-.951,.2,.018,.2,tube,Math.PI/2,0,0,true)
  }
  p(black,0,.78+tall,.89,.043,.355,.048,cube,.55)
  p(white,0,.69+tall,.98,.175,.096,.018,cube,-.25)
  for(let j=-2;j<=2;j++)p(black,j*.029,.69+tall,.995,.017,.043,.006,cube,-.25)
  p(black,0,1.02+tall,-.55,.88,.046,.05)
  if(type!==4){
   p(0x1a2231,0,1.015+tall,-.665,.418,.312,.233,ball,.48)
   p(0x27374b,0,1.107+tall,-.661,.381,.275,.098,ball,.5)
   p(0xfff3cc,0,.965+tall,-.768,.262,.068,.046,ball,.4,0,0,true)
  }
  if(wing)p(color,0,1.04+tall,.93,.68,.035,.16)
  for(const s of [-1,1]){
   p(0x36373f,s*.139,.738+tall,.936,.092,.038,.047,ball)
   if(rider){
   p(0x33343b,s*.235,1.321+tall,-.057,.206,.198,.263,ball)
   p(color,s*.246,1.356+tall,-.046,.192,.135,.246,ball)
   p(white,s*.269,1.30+tall,.008,.095,.026,.159,ball)
   p(0x383840,s*.171,1.13+tall,.15,.081,.31,.077,ball,-.46,0,-s*.28)
   p(black,s*.225,.424,.23,.139,.27,.156,ball,-.42)
   }
   p(steel,s*.162,.355,.73,.055,.069,.069,tube,0,0,Math.PI/2)
   const rise=.69+tall,run=.18+reach
   p(steel,s*.13,.334+rise/2,-.73-reach+run/2,.05,Math.hypot(rise,run)+.04,.05,tube,Math.atan2(run,rise))
   p(black,s*.14,.35,.42,.064,.085,.71)
   p(color,s*.215,.64,-.369,.187,type===1?.2:.39,type===1?.49:.78,ball,.52)
   for(let j=0;j<6;j++){
    const a=j*Math.PI/3
    p(alloy,s*.307,.45+.081*Math.cos(a),-.112+.081*Math.sin(a),.012,.01,.012,tube,0,0,Math.PI/2)
   }
   // Urban luggage rack, naked trellis, trail guards and custom footboards.
   if(type===0){
    for(const j of [-1,1])p(black,s*.129,.923,.833+j*.13,.024,.101,.024,tube,.34)
    p(steel,s*.158,.97,.84,.025,.033,.41,cube,-.15)
    for(let j=0;j<4;j++)p(black,s*.078,.958+j*.012,.8+j*.076,.16,.026,.026)
   }else if(type===1){
    for(const k of [-1,1])p(color,s*.286,.696,.012+k*.137,.047,.406,.047,tube,k*.75)
    p(carbon,s*.288,.835,.014,.053,.606,.053,tube,1.57)
    p(steel,s*.292,.556,.012,.079,.036,.079,tube,0,0,Math.PI/2)
   }else if(type===3){
    p(black,s*.336,.482,-.23,.036,.425,.036,tube,.2)
    p(steel,s*.328,.316,-.058,.042,.418,.042,tube,1.48)
    p(color,s*.363,1.154,-.641,.243,.095,.062,ball)
    p(black,s*.448,1.15,-.6,.033,.119,.033,tube,.94)
    p(alloy,s*.302,.904,.663,.217,.039,.463,cube,-.09)
   }else if(type===4){
    p(steel,s*.29,.301,-.078,.165,.039,.32)
    for(let j=0;j<6;j++)p(rubber,s*.29,.324,-.19+j*.044,.153,.014,.029)
    p(steel,s*.148,1.006,.848,.032,.33,.032,tube,.26)
    p(black,s*.083,1.13,.878,.192,.175,.088,ball)
   }
   // Family-specific side trim and hardware.
   p(0x14171b,s*.38,1.022+tall,-.55,.063,.141,.063,tube,0,0,Math.PI/2)
   p(alloy,s*.376,1.017+tall,-.609,.137,.013,.018,cube,0,s*.22)
   if(type===0){
    p(0x262b33,s*.196,.56,.468,.081,.419,.07,tube,-.23)
    for(let i=0;i<8;i++)p(0xc26b30,s*.196,.418+i*.036,.503-i*.008,.09,.014,.09,tube,-.23)
   }
   if(type===3){
    p(carbon,s*.299,.739,.687,.189,.316,.445,cube,-.09)
    p(0x68737d,s*.398,.746,.688,.017,.262,.4,cube,-.09)
    for(let k of [-1,1])p(black,s*.412,.75,.69+k*.125,.016,.299,.027,cube,-.09)
   }
   if(type===4)for(let k of [-1,1])for(let j=0;j<6;j++)p(steel,s*.199,.48+j*.034,-.186+k*(.131+j*.017),.146,.017,.19,cube,k*.38)
   if(type===1)for(let j=0;j<6;j++)p(steel,s*.264,.477+j*.021,.068,.075,.008,.157)
   if(type===3)p(black,s*.13,.526,-.68,.078,.302,.078,tube,.28)
   if(type===4)p(steel,s*.26,.279,.431,.106,.917,.106,tube,1.49)
   p(0x1e2229,s*.281,.62,-.373,.061,.24,type===1?.28:.43,ball,.51)
   for(let j=0;j<3;j++)p(type===3?steel:color,s*.311,.6+j*.043,-.363,.026,.021,type===1?.15:.26,ball,.24)
   p(color,s*.158,.296,-.16,.156,.167,.74,ball,.13)
   p(black,s*.249,.45,-.112,.091,.26,.26,tube,0,0,Math.PI/2)
   p(0x78624a,s*.295,.45,-.112,.017,.212,.212,tube,0,0,Math.PI/2)
   p(steel,s*.297,.395,.149,.053,.054,.22,ball)
   p(black,s*.399,1.091+tall,-.58,.018,.18,.018,tube,-.39,0,-s*.39)
   p(black,s*.43,1.16+tall,-.61,.19,.1,.08,ball)
   p(steel,s*.43,1.16+tall,-.581,.155,.076,.031,ball)
   p(gold,s*.129,.402,-.65-reach,.046,.102,.059,cube,.29)
   p(0x454751,s*.24,.43,.58,.128,.53,.128,tube,1.24)
   for(const j of [-1,1])p(steel,s*.24,.43+j*.075,.58+j*.217,.134,.027,.134,tube,1.24)
   p(steel,s*.24,.52,.84,.109,.05,.109,tube,1.24)
   p(rubber,s*.24,.53,.867,.087,.015,.087,tube,1.24)
   if(!rider)continue
   p(black,s*.233,.397,.09,.15,.106,.29,ball)
   p(black,s*.21,.77+tall,.09,.2,.25,.57,ball,.48)
   p(black,s*.24,.56+tall/2,.1,.16,.44+tall,.18,cube,-.74)
   p(rubber,s*.245,.39,.18,.17,.14,.33,ball)
   p(black,s*.286,1.18+tall,-.1,.176,.46,.2,ball,.29,0,s*.4)
   p(color,s*.34,1.06+tall,-.34,.15,.16,.47,ball,.2)
   p(black,s*.405,1.04+tall,-.54,.13,.13,.16,ball)
  }
  if(!rider)return
  p(black,0,1.16+tall,.017,.53,.71,.42,ball,-.48)
  p(color,0,1.285+tall,.138,.39,.25,.125,ball,-.48)
  p(white,0,1.302+tall,.195,.22,.024,.016,cube,-.48)
  for(let i=0;i<5;i++)p(0x303039,0,1.016+tall+i*.032,.282-i*.012,.29,.029,.046,ball)
  p(black,0,1.55+tall,-.235,.395,.425,.45,ball)
  p(color,0,1.625+tall,-.23,.398,.25,.456,ball)
  p(white,0,1.65+tall,-.23,.075,.217,.465,ball)
  p(0x27374b,0,1.55+tall,-.39,.38,.18,.2,ball)
 },color)
 const front=rollingWheel(true,color),rear=rollingWheel(false,color)
 front.position.set(0,axleRadius,-.73-reach);rear.position.set(0,axleRadius,.73)
 root.add(front,rear)
 root.userData.rollWheels=(f,r,bar)=>{
  front.rotation.set(-(f/axleRadius)%(2*Math.PI),-bar,0,'YXZ')
  rear.rotation.x=-(r/axleRadius)%(2*Math.PI)
 }
 return root
}
const coachwork=new Map()
const glazing=new T.MeshPhysicalMaterial({color:0x324859,roughness:.18,metalness:.27,clearcoat:1,clearcoatRoughness:.075,transparent:true,opacity:.51,depthWrite:false})
const busPane=new T.BoxGeometry()
function coachInterior(p,type,h,l){
 const end=l/2
 p(0x242630,0,1.053,-end+.345,1.71,.276,.63)
 p(0x161c24,-.43,1.249,-end+.542,1,1,1,steeringRing,-.54)
 for(const side of [-1,1]){
  p(0x222936,side*.445,1.23,-end+.963,.526,.688,.204,cube,.122)
  p(0x252830,side*.445,1.617,-end+.9,.303,.25,.16,ball)
  if(type===4){
   for(let n=0;n<9;n++){
    const z=-end+1.79+n*1.047
    p(0x2b4d62,side*.52,1.742,z,.58,.705,.16,cube,.098)
    p(0xd9c99e,side*.52,2.065,z,.564,.116,.16)
    p(gold,side*.217,2.098,z,.026,1.33,.026,tube)
   }
  }
 }
}
const steeringRing=new T.TorusGeometry(.145,.016,6,24)
const spokeGeometry=new T.BoxGeometry(.022,.17,.029)
function cabin(p,type,h,l){
 const top=h-.078,back=type===5?.09:type===0?.272:.352
 const roofEnd=l*back
 p(0x252833,0,1.014,-l*.227,1.52,.144,.343,cube,.09)
 p(0x171a20,0,1.091,-l*.197,.237,.141,.052,cube,-.18)
 p(0x578096,0,1.094,-l*.197+.029,.197,.11,.008,cube,-.18)
 p(0x12141a,0,1.001,0,.278,.129,.68)
 p(steel,0,1.107,-.262,.035,.104,.035,tube)
 p(black,0,1.177,-.262,.083,.065,.068,ball)
 for(const k of [-1,1]){
  p(0x1b1d24,-.426+k*.068,1.127,-l*.194,.13,.13,.037,tube,Math.PI/2)
  p(0xe9eff9,-.426+k*.068,1.127,-l*.194+.02,.081,.007,.007,cube,0,0,k*.52,true)
  for(let j=0;j<4;j++)p(steel,k*.247,1.059+j*.014,-l*.19,.106,.005,.019)
  p(0x793b2b,k*.621,1.087,-.059,.087,.312,.118,ball,.195)
  p(0x323642,k*.669,1.104,-.075,.042,.359,.035,cube,.12,0,k*.32)
 }
 p(0x24262e,-.426,1.109,-l*.157,1,1,1,steeringRing,-.27)
 p(black,-.426,1.11,-l*.157,.275,.067,.054)
 p(0x16181e,0,top-.087,-l*.166,.244,.066,.044)
 for(const s of [-1,1]){
  for(const row of (type===5?[0]:[0,1])){
   const x=s*.426,z=row?l*.194:-.074
   p(0x303035,x,1.026,z,.541,.348,.146,cube,.145)
   p(0x171a21,x,1.047,z+.059,.434,.267,.062,cube,.145)
   p(0x191d24,x,top-.128,z+.045,.244,.165,.142,ball)
   for(const j of [-1,1])p(steel,x+j*.067,(top+.914)/2,z+.043,.014,Math.max(.04,top-1.19),.014)
  }
  p(0x171d24,s*.759,(top+1)/2,.061,.067,top-1,.091,cube,0,0,s*.31)
  p(0x23272e,s*.777,1.02,0,.063,.057,l*.54)
  p(0x25292f,s*.609,top-.008,(roofEnd-.169*l)/2,.036,.025,roofEnd+.169*l)
 }
}
const trimArc=new T.TorusGeometry(.345,.024,7,34,Math.PI).rotateY(Math.PI/2)
function car(type,color){
 const h=[1.38,1.5,1.7,2.35,2.94,1.6,3.2][type],l=[4.4,3.8,4.6,5,11,5,8][type]
 const halfWidth=[.94,.89,.99,1.03,1.18,.99,1.18][type]
 const mass=[1460,1070,1910,2450,12400,2180,7800][type]
 const long=h>2
 const end=l/2
 if(!coachwork.has(type)){
  const back=type===5?.21:type===0?.39:.47
  coachwork.set(type,[
   shell([[-end,.39,.68,.84,.799],[-end+.23,.34,.746,.91,.939],[-l*.26,.32,.82,1.018,.945],[l*.28,.32,.79,1.04,.945],[end-.12,.34,.78,1.013,.932],[end,.406,.76,.958,.865]]),
   shell([[-.367*l,.862,.94,1.006,.865],[-.169*l,.86,1.04,h-.035,.871],[.038*l,.871,1.048,h,.876],[(back-.118)*l,.88,1.071,h-.05,.89],[back*l,.881,.97,1.035,.88]]),
   shell([[-.184*l,h-.089,h-.054,h-.022,.664],[-.129*l,h-.067,h-.031,h+.014,.691],[.028*l,h-.04,h-.018,h+.036,.698],[(back-.104)*l,h-.095,h-.05,h-.029,.687]])
  ])
 }
 const [lower,glass,roof]=coachwork.get(type)
 const obj=build(p=>{
  p(color,0,0,0,1,1,1,lower)
  p(0x17191c,0,.326,0,1.59,.181,l-.41)
  if(long){
   p(color,0,h-.09,0,1.86,.18,l-.015)
   p(color,0,1.078,0,1.842,.205,l-.035)
   p(white,0,(h+1)/2,-end,1.71,h-1.22,.035,busPane)
   if(type!==6)p(white,0,h-.62,end,1.63,.79,.046,busPane)
   else p(color,0,(h+1)/2,end-.025,1.84,h-1,.047)
   if(type===6)p(color,0,(h+1)/2,-end+1.5,1.84,h-1,.055)
   if(type===3)p(0x282e34,0,1.185,0,1.778,.28,l-.036)
   for(const s of [-1,1]){
    for(const j of [-1,1])p(color,s*.868,(h+1)/2,j*(end-.058),.13,h-1,.131)
    if(type!==4)p(color,s*.887,(h+1)/2,.623,.075,h-1,l-1.26)
    else{
     p(color,s*.891,1.355,0,.079,.47,l)
     for(let j=0;j<10;j++)p(carbon,s*.92,h-.728,-4.2+j*1.05,.071,1.24,.063)
    }
    p(white,s*.892,(h+1)/2,-end+.695,.036,h-1.19,1.264,busPane)
   }
   coachInterior(p,type,h,l)
   for(const sign of [-1,1]){
    for(let i=0;i<5;i++)p(0xff982b,sign*.927,.617,(i-2)*l*.204,.035,.055,.132,cube,0,0,0,true)
    if(type===6){
     p(steel,sign*.718,(h+1)/2,end+.041,.035,h-1.12,.034)
     for(const y of [1.4,2.6])p(carbon,sign*.747,y,end+.063,.224,.069,.036)
    }
    if(type===4)for(let i=-3;i<=3;i++)p(0xabb4ae,sign*.926,1.34,i*1.26,.023,.027,1.20)
   }
   if(type===4){
    p(0x18212a,0,2.32,end,1.78,1.09,.032)
    p(0x314451,0,2.19,end+.021,1.58,.69,.018)
    p(0x111315,0,1.39,end,1.42,.55,.054)
    for(let j=0;j<8;j++)p(steel,0,1.15+.068*j,end+.036,1.38,.028,.038)
    p(0xdde3de,0,h+.067,-.62,1.36,.15,3.4)
    // LED route number 231
    const digits=[0b111001111100111,0b111001111001111,0b010110010010111]
    for(let d=0;d<3;d++)for(let k=0;k<15;k++)if(digits[d]&(1<<(14-k)))
     p(0xffab32,(d-1)*.165+(k%3-1)*.039,2.704-Math.floor(k/3)*.038,end+.029,.032,.032,.015,cube,0,0,0,true)
   }else p(carbon,0,(h+1)/2,end+.011,.025,h-.98,.048)
   if(type===6){
    for(let i=0;i<13;i++)p(i%2?white:0xc52516,(i-6)*.139,.393,end+.053,.137,.089,.03)
    for(const y of [1.035,h-.09])p(alloy,0,y,end+.041,1.87,.075,.06)
   }
  }else{
   p(white,0,0,0,1,1,1,glass)
   cabin(p,type,h,l)
   for(const k of [-1,1]){
    if(type===2){
     p(black,k*.91,.35,.03,.121,.118,l*.59)
     for(const z of [-.42,.64])p(steel,k*.517,h+.06,z,.048,.083,.062)
     p(steel,k*.517,h+.105,.11,.048,.041,1.19)
    }
    if(type===1||type===2){
     p(color,k*.368,h-.047,end-.432,.774,.062,.334,cube,-.086)
     p(0xfc3423,k*.123,h-.075,end-.268,.246,.028,.032,cube,0,0,0,true)
    }
    if(type===0)p(steel,k*.325,.378,end-.023,.34,.05,.077)
   }
   const roofZ=(type===5?.09:type===0?.272:.352)*l
   p(color,0,0,0,1,1,1,roof)
   for(const s of [-1,1]){
    const slope=Math.atan2(h-1.04,l*.118)
    p(color,s*.71,(h+.948)/2,roofZ+.059*l,.155,.098,Math.hypot(h-1.017,l*.118)+.095,cube,slope,s*.16,s*.24)
    p(color,s*.708,(h+.958)/2,-l*.268,.094,.084,Math.hypot(h-1.012,l*.198)+.065,cube,-Math.atan2(h-1.012,l*.198),-s*.16)
    p(color,s*.646,h-.06,(roofZ-.169*l)/2,.086,.074,roofZ+.21*l)
    if(type===2||type===1)p(black,s*.514,h+.024,.28,.051,.051,l*.422)
   }
   if(type===5){
    p(carbon,0,1.016,l*.334,1.54,.019,l*.292)
    for(let j=-4;j<=4;j++)p(0x3e4145,j*.158,1.031,l*.334,.031,.015,l*.276)
   }
   p(color,0,1.005,end-.16,1.755,.096,.266,ball)
  }
  p(black,0,.405,end-.01,1.707,.146,.101)
  p(carbon,0,.647,end,.546,.184,.036)
  p(white,0,.647,end+.024,.407,.104,.016)
  for(let j=0;j<7;j++){
   const x=(j-3)*.047
   p(black,x,.647,end+.034,.022,.057,.003)
   p(white,x,.647+(j%2?.009:-.009),end+.036,.013,.008,.002)
  }
  // Recessed plate lamps, rubber seals and variant-specific reflectors.
  for(const k of [-1,1]){
   p(0xffecc7,k*.141,.733,end+.035,.084,.012,.018,cube,0,0,0,true)
   if(long){
    for(let j=0;j<6;j++)p(0xffa447,k*.929,.639,-end+.48+j*(l-.96)/5,.029,.042,.14,cube,0,0,0,true)
   }else{
    p(0x12171d,k*.899,.739,.078,.013,.423,.012,cube,.14)
    p(0x2b303a,k*.876,1.047,-.25*l,.029,.067,.212,ball)
    p(0x272e35,k*.313,.328,end-.037,.174,.119,.146,ball)
    if(type===2)for(const j of [-1,1])p(steel,k*.632,h+.051,j*.47,.051,.075,.091)
    if(type===2)p(0x31373d,k*.632,h+.1,0,.063,.051,1.24)
   }
  }
  p(carbon,0,.792,end+.012,.752,.034,.025)
  p(alloy,0,.846,end+.018,.105,.065,.023,ball)
  p(carbon,0,.845,end+.028,.064,.037,.015,ball)
  for(let k=-3;k<=3;k++)p(0x24262b,k*.104,.35,end+.014,.018,.091,.094,cube,-.23)
  p(0x272934,0,.6,-end,.91,.22,.046)
  for(const s of [-1,1]){
   for(const direction of [-1,1]){
    // Vented disc and contrasting fixed caliper behind rotating wheel spokes.
    p(0x848791,s*.964,.32,direction*l*.31,.327,.012,.327,tube,0,0,Math.PI/2)
    p(type===5?0xe54125:0x40454a,s*.974,.333,direction*l*.31+.123,.021,.162,.066,cube,.08)
    p(0x212429,s*.933,.32,direction*l*.31,1,1,1,trimArc)
    p(carbon,s*.997,.32,direction*l*.31,.101,.036,.101,tube,0,0,Math.PI/2)
   }
   p(0x570905,s*.884,.804,end-.152,.046,.119,.281,cube,0,s*-.19)
   p(0xff321a,s*.909,.847,end-.148,.018,.024,.287,cube,0,s*-.19,0,true)
   p(0xff6a38,s*.587,.826,end+.038,.347,.011,.009,cube,0,0,0,true)
   p(0xe83c1e,s*.705,.502,end+.013,.207,.024,.015,cube,0,0,0,true)
   if(type===4){
    p(0x115361,s*.937,1.29,0,.021,.257,l)
    p(0x209589,s*.941,1.48,0,.019,.066,l)
    p(carbon,s*.811,1.355,end+.022,.161,.69,.049)
    for(let j=0;j<3;j++)p(j===2?0xff9416:0xef2110,s*.811,1.16+j*.194,end+.054,.108,.13,.024,ball,0,0,0,true)
   }else if(long){
    for(let j=0;j<3;j++)p(alloy,s*.813,1.25+j*.469,end+.027,.098,.058,.055)
    p(steel,s*.32,(h+1)/2,end+.058,.039,h-1.12,.042)
    if(type===6){
     p(carbon,s*.32,(h+1)/2,end+.036,.067,h-1.12,.036)
     p(alloy,s*.213,1.42,end+.094,.269,.057,.052)
     p(alloy,s*.918,(h+1)/2,end,.054,h-1,.112)
     p(carbon,s*.936,(h+1)/2,-end+1.6,.045,h-1,.12)
     for(let j=0;j<18;j++)p(steel,s*.932,2,-end+1.87+j*.35,.016,1.9,.024)
    }
   }else{
    for(const dz of [-.11,.12]){
     p(0x101820,s*.942,.869,l*dz,.013,.045,.157,ball)
     p(alloy,s*.95,.876,l*dz,.014,.018,.136,ball)
    }
    p(carbon,s*.931,.341,0,.052,.083,l*.432)
    p(0x101720,s*.883,.977,.015,.019,.021,l*.538)
    p(steel,s*.908,.948,.015,.015,.014,l*.579)
    p(0x30353c,s*.871,1.013,-l*.266,.292,.041,.079)
    p(color,s*.999,1.102,-l*.27,.25,.123,.188,ball)
    p(steel,s*.999,1.096,-l*.27+.081,.179,.074,.034,ball)
   }
   p(steel,s*.585,.408,end+.051,.191,.064,.016)
   p(black,s*.655,.34,end-.022,.125,.092,.139,tube,Math.PI/2)
   p(carbon,s*.931,.398,.02,.066,.123,l*.421)
   if(!long){
    for(const j of [-1,1])p(alloy,s*.936,.879,j*.412,.024,.036,.152)
    p(carbon,s*.857,1.056,0,.055,.22,.078)
   }else if(type===4){
    p(white,s*.923,2.151,.59,.02,1.17,l-1.46,busPane)
   }
   wheel(p,s*.87,.32,l*.31,.21,.64);wheel(p,s*.87,.32,-l*.31,.21,.64)
   p(black,s*.99,1.08,-l*.27,.21,.13,.21)
   p(0x4c0d10,s*.628,.816,end,.473,.139,.044)
   p(0xff3926,s*.626,.847,end+.026,.439,.039,.018,cube,0,0,0,true)
   p(0xff3010,s*.792,.791,end+.026,.085,.095,.018,cube,0,0,0,true)
   p(0xfff3be,s*.65,.85,-l/2,.47,.16,.05,cube,0,0,0,true)
  }
 },color)
 for(const mesh of obj.children)if(mesh.geometry===glass||mesh.geometry===busPane)mesh.material=glazing
 const signal=new T.Mesh(cube,new T.MeshBasicMaterial({color:0xffb000}))
 signal.scale.set(.15,.14,.07);signal.position.set(0,.87,l/2+.025);obj.add(signal)
 const brake=new T.Mesh(cube,new T.MeshBasicMaterial({color:0xff1000}))
 brake.scale.set(1.55,.06,.04);brake.position.set(0,.95,l/2+.03);obj.add(brake)
 const spokes=new T.InstancedMesh(spokeGeometry,lit,32)
 spokes.frustumCulled=false
 obj.add(spokes)
 obj.scale.x=halfWidth/.945
 scene.add(obj);return {obj,signal,brake,l,h,spokes,halfWidth,mass,rotation:0}
}
const hubPart=new T.Object3D()
function positionVehicle(car){
 // Avoid traversing the wheel and body meshes of distant district traffic.
 car.obj.visible=!b.sp||state==='overlook'||car.x*car.x+car.z*car.z<460*460
 if(!car.obj.visible)return
 car.obj.position.set(car.x,b.sp?car.elevation:0,-car.z)
 if(cityCoupe(car))return
 const radius=[18,26,38,48][$('quality').selectedIndex]+(car.spokes.visible?4:0)
 car.spokes.visible=car.x*car.x+car.z*car.z<radius*radius
 if(!car.spokes.visible)return
 let i=0
 for(const side of [-1,1])for(const axle of [-1,1])for(let j=0;j<7;j++){
  if(j===0){
   hubPart.position.set(side*.996,.32,axle*car.l*.31)
   hubPart.rotation.x=-car.rotation
   hubPart.scale.set(1.3,.37,2.2);hubPart.updateMatrix()
   car.spokes.setMatrixAt(i++,hubPart.matrix)
   hubPart.scale.set(1,1,1)
  }
  const a=j*2*Math.PI/7-car.rotation
  hubPart.position.set(side*.99,.32+.109*Math.cos(a),axle*car.l*.31+.109*Math.sin(a))
  hubPart.rotation.x=a+.13
  hubPart.updateMatrix()
  car.spokes.setMatrixAt(i++,hubPart.matrix)
 }
 car.spokes.instanceMatrix.needsUpdate=true
}
const asphalt=loader.load(pista.Albedo),normal=loader.load(pista.Normal),rough=loader.load(pista.Roughness)
const grain=loader.load(texData[1])
const aggregateNormal=loader.load(texData[2]),aggregateRough=loader.load(texData[3])
for(const surface of [grain,aggregateNormal,aggregateRough]){
 surface.wrapS=surface.wrapT=T.RepeatWrapping
 surface.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
}
asphalt.colorSpace=T.SRGBColorSpace
for(const map of [asphalt,normal,rough]){
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(16/11.16,440/11.16)
 map.offset.x=.5-8/11.16
 map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
}
const road=new T.Mesh(new T.PlaneGeometry(16,440),new T.MeshStandardMaterial({map:asphalt,roughnessMap:rough,normalMap:normal,normalScale:new T.Vector2(.36,.36)}))
road.rotation.x=-Math.PI/2;road.receiveShadow=true
road.position.set(0,0,-155);scene.add(road)
const ridge=new T.SphereGeometry(.5,64,32)
const rp=ridge.attributes.position
for(let i=0;i<rp.count;i++){
 const x=rp.getX(i),z=rp.getZ(i)
 rp.setY(i,rp.getY(i)*(.85+.13*Math.sin(x*13+z*9)+.067*Math.cos(32*z)+.02*Math.sin(97*x+51*z)))
}
ridge.computeVertexNormals()
const frond=new T.SphereGeometry(.5,6,32)
const fp=frond.attributes.position
for(let i=0;i<fp.count;i++){
 const t=fp.getY(i)+.5
 fp.setXYZ(i,fp.getX(i)*(.75+.25*Math.sin(t*153)),fp.getZ(i)*.11+t*(1.57-2.75*t),t*3.65)
}
frond.computeVertexNormals()
const coast=build(p=>{
 p(0x187d9b,-165,-2,-110,314,.1,600)
 p(0x738357,65,-.3,-110,114,.45,600)
 for(let i=0;i<90;i++){
  p(0x74bfc2,-12-Math.random()*85,-1.93,45-Math.random()*340,2+Math.random()*10,.02,.3)
 }
 for(let i=0;i<22;i++){
  p(i%2?0x3d573b:0x32493a,76+Math.random()*70,0,70-i*19,110,20+Math.random()*72,98,ridge)
  if(i%4===0)p(0x3f6278,-120,-5,70-i*19,90,33,80,ridge)
 }
})
const matte=new T.MeshStandardMaterial({roughness:1,envMapIntensity:.24})
for(const mesh of coast.children){
 mesh.castShadow=false
 if(mesh.geometry===ridge)mesh.material=matte
}
scene.add(coast)
const chunks=Array.from({length:10},(_,i)=>{
 let chunk=build(p=>{
  for(const s of [-1,1]){
   p(white,s*5.65,.008,0,.14,.01,40)
   p(0xefbc55,s*7.22,.008,0,.12,.01,40)
   p(steel,s*7.68,.62,0,.12,.29,40)
   for(let j=-20;j<20;j+=5){
    p(steel,s*7.7,.34,j,.12,.68,.13)
    p(0xffb744,s*7.6,.65,j,.05,.1,.2,cube,0,0,0,true)
    if(j%10===0)p(white,s*1.86,.008,j+2,.115,.01,4)
   }
   p(black,s*7.94,4,14,.13,8,.13)
   p(black,s*6.9,8,14,2.2,.13,.13)
   p(0xffecb1,s*6.15,7.9,14,1,.12,.4,cube,0,0,0,true)
  }
  for(let j=0;j<3;j++){
   const x=j===0?-8.5:10+Math.random()*6,z=j*13-15,h=5+Math.random()*4
   p(0x75533b,x,h/2-1,z,.39,h+2,.4,tube,0,0,.09)
   for(let k=0;k<15;k++){
    const a=k*2.4
    p(k%2?0x294426:0x526130,x-h*.045,h,z,.64,.9,.64+k*.031,frond,0,a,k*.041-.25)
   }
  }
  if(i%3===0){
   const h=6+i*1.8
   p(0xe3c6a6,24,h/2,0,12,h,17)
   for(let y=2;y<h;y+=3){
    p(0x37556b,17.96,y,0,.1,1.6,16)
    p(0x324960,24,y,8.51,11,1.6,.1)
    p(0xece3d4,23.6,y-.94,.2,13.8,.2,18.2)
    for(let k=0;k<8;k++){
     p(0x655d54,17.88,y,k*2-7,.09,1.65,.105)
     p(0x655d54,19+k*1.45,y,8.58,.12,1.65,.09)
    }
   }
  }
  if(i===4||i===9){
   for(const s of [-1,1])p(steel,s*7.48,3.7,0,.22,7.4,.22)
   p(steel,0,7.3,0,15,.3,.3)
   p(0x007768,0,6.55,.23,10,2,.18)
   for(const x of [-3.72,0,3.72]){
    p(white,x,6.55,.34,.12,1.25,.05)
    for(const s of [-1,1])p(white,x+s*.19,6.92,.34,.12,.58,.05,cube,0,0,s*.78)
   }
  }
 })
 for(const mesh of chunk.children)if(mesh.geometry===frond)mesh.material=matte
 scene.add(chunk);return chunk
})
const rain=build(p=>{
 let seed=63904
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 for(let i=0;i<680;i++){
  const thickness=.005+.006*rnd()
  p(i%5?0x728898:0xb6c6d1,rnd()*28-14,rnd()*17-3,8-rnd()*44,thickness,.17+.28*rnd(),thickness,cube,-.28-rnd()*.14,.08,.028,true)
 }
})
scene.add(rain)
rain.children.forEach(m=>m.castShadow=false)
let bike
const solarAxis=new T.Vector3(0,1,0),sunsetColor=new T.Color(0xff9057)
function environment(distance,time,dark,wet){
 const noon=idx('weather')===4,cycle=idx('weather')===3
 const yaw=b.sp?.yaw||0
 // The district rotates around the player. Keep the sky and sun in district space.
 sky.material.uniforms.riverView.value=state==='overlook'&&b.sp&&(b.sp.s< -510||inPin(b.sp.x,b.sp.s))?1:0
 sky.rotation.y=yaw
 scene.environment=sky.material.uniforms.skyMap.value=noon?daylight:panorama
 sun.position.set(noon?26:-12,noon?24:16,noon?-6:-28)
 const twilight=cycle?Math.max(0,1-Math.abs(dark-.49)*2.1):0
 if(cycle){
  const phase=time*.035
  sun.position.set(28*Math.sin(phase),5+23*Math.abs(Math.cos(phase)),-18)
 }
 sky.material.uniforms.solar.value.copy(sun.position).normalize()
 sky.material.uniforms.twilight.value=twilight
 sun.position.applyAxisAngle(solarAxis,yaw)
 sun.color.set(noon?0xffedce:0xffdfbc).lerp(sunsetColor,twilight)
 chunks.forEach((c,i)=>c.position.z=(distance+i*40+300)%400-320)
 rain.visible=wet>.3;rain.position.y=-(time*23%3)
 sky.material.uniforms.dark.value=dark;sky.material.uniforms.wet.value=wet
 sky.material.uniforms.clockTime.value=time
 const cityInfluence=b.sp?(b.sp.express?.23:1):T.MathUtils.smoothstep(distance%1600,345,450)*(1-T.MathUtils.smoothstep(distance%1600,750,825))
 sky.material.uniforms.cityGlow.value=cityInfluence
 scene.fog.color.set(0xffc59e).lerp(new T.Color(0x889eaa),wet).lerp(new T.Color(0x202744),dark)
 scene.fog.density=.006+.006*wet
 if(twilight)scene.fog.color.lerp(sunsetColor,.32*twilight*(1-wet))
 scene.fog.color.lerp(new T.Color(0x52435c),cityInfluence*dark*.63)
 sun.intensity=2.55*(1-.94*dark)*(1-.72*wet);hemi.intensity=.89-dark*.52
 if(noon){
  sun.intensity=3.38;hemi.intensity=1.03
  scene.fog.color.set(0xb6c6d2);scene.fog.density=.0054
 }
 lit.envMapIntensity=1.02-dark*.96
 visorCoat.envMapIntensity=1.52-dark*1.29
 asphalt.offset.y=normal.offset.y=rough.offset.y=(distance/11.16)%1
 road.material.envMapIntensity=.65-dark*.6
 road.material.color.setScalar(1.12-wet*.58)
 road.material.normalScale.setScalar(.36-.16*wet)
 road.material.roughness=T.MathUtils.lerp(pista.preset.asfalto_seco_roughness_mult,pista.preset.asfalto_molhado_roughness_mult,wet)
}
const cockpit=build(p=>{
 p(black,0,-.267,-.688,.385,.177,.128,cube,-.25)
 for(const s of [-1,1]){
  p(steel,s*.29,-.34,-.6,.4,.035,.04,cube,0,s*.32)
  p(black,s*.39,-.32,-.55,.19,.085,.13,ball)
  p(black,s*.34,-.233,-.66,.019,.24,.03,cube,0,0,-s*.52)
  p(0x30323b,s*.232,-.319,-.622,.12,.123,.102,ball)
  p(0xb68148,s*.226,-.276,-.604,.068,.024,.068,tube,.47)
  p(steel,s*.32,-.282,-.627,.142,.013,.018,cube,.2,s*.36,-s*.19)
  p(0x2d3039,s*.37,-.292,-.563,.131,.079,.137,ball)
  p(0xd54926,s*.368,-.264,-.547,.103,.031,.081,ball)
  for(let i=0;i<4;i++)p(black,s*(.334+i*.026),-.26,-.572,.026,.032,.065,ball,.44)
 }
})
cam.add(cockpit);scene.add(cam)
