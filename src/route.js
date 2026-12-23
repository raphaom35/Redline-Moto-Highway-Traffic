'use strict'
// Four 400 m sectors. Bend the road in the rider's local tangent frame.
const sectors=['Orla','Centro','Túnel','Serra']
const routeD={value:0}
const freeRide={value:0}
const wearMap=new T.CanvasTexture(roadWear())
wearMap.flipY=false
wearMap.wrapT=T.RepeatWrapping
wearMap.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())

// Local reflections are captured without the bike to avoid texture feedback.
const paintTarget=new T.WebGLCubeRenderTarget(128,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
const surfaceWater={value:0}
const paintCamera=new T.CubeCamera(.18,110,paintTarget)
let probeYaw=0,probeDistrict=false
let probeAt=-Infinity,probeX=0,probeDark=-1,probeWet=-1,probeWeather=-1
function refreshPaint(){
 if(!bike.visible||state==='fall')return
 const s=b.d+b.origin,weather=idx('weather')
 const yaw=b.sp?.yaw||0
 if(probeDistrict===!!b.sp&&Math.cos(yaw-probeYaw)>.963&&Math.abs(s-probeAt)<[17,15,12,9][idx("quality")]&&Math.abs(bike.position.x-probeX)<2.4&&Math.abs(dark-probeDark)<.07&&
    Math.abs(wet-probeWet)<.1&&weather===probeWeather)return
 const shadows=renderer.shadowMap.autoUpdate
 bike.visible=false
 renderer.shadowMap.autoUpdate=false
 paintCamera.position.set(bike.position.x,1.13,0)
 try{
  paintCamera.update(renderer,scene)
  probeYaw=yaw;probeDistrict=!!b.sp
  probeAt=s;probeX=bike.position.x;probeDark=dark;probeWet=wet;probeWeather=weather
 }finally{
  renderer.shadowMap.autoUpdate=shadows
  bike.visible=true
 }
}
const contacts=Array.from({length:9},()=>new T.Vector4())
const stopLamps=Array.from({length:8},()=>new T.Vector4())
// Centres are in the same pre-bend world coordinates as the pavement shader.
// XZ are transformed into each vehicle's local frame. Y rejects the other deck.
const lampFootprints=Array.from({length:12},()=>new T.Vector4())
const lampAxes=Array.from({length:8},()=>new T.Vector4())
const tailGlow={value:new T.Vector4()},frontPatch={value:new T.Vector4()},rearPatch={value:new T.Vector4()}
const groundPoint=new T.Vector3()
function updateContactLighting(){
 const fallen=state==='fall',menu=state==='menu',lift=menu?0:b.lift
 if(fallen){
  contacts[0].set(bodyPos.x,bodyPos.z,1.9,1.25)
  frontPatch.value.w=rearPatch.value.w=tailGlow.value.w=0
  return
 }
 const model=state==='dealer'?dealerIndex:save.model
 const source=state==='dealer'?preview17:bike
 source.updateMatrix()
 const front=model===4?-.96:-.73
 function patch(v,z,clearance){
  groundPoint.set(0,.332,z).applyMatrix4(source.matrix)
  v.set(groundPoint.x,groundPoint.z,groundPoint.y-.332,Math.exp(-10*clearance))
 }
 patch(frontPatch.value,front,(.73-front)*Math.max(0,Math.sin(lift)))
 patch(rearPatch.value,.73,(.73-front)*Math.max(0,-Math.sin(lift)))
 groundPoint.set(0,.31,.015).applyMatrix4(source.matrix)
 contacts[0].set(groundPoint.x,groundPoint.z,menu?1.45:1.86,.77+.42*Math.abs(lift))
 groundPoint.set(0,model===3?1.1:.99,1.02).applyMatrix4(source.matrix)
 const brake=menu?0:Math.max(b.pressure,b.rearBrake||0)
 tailGlow.value.set(groundPoint.x,groundPoint.z,groundPoint.y,(.075+.6*Math.min(1,brake*2.4))*(dark+.57*wet))
}
function trafficContacts(){
 const nearby=cars.slice().sort((a,b)=>(a.x*a.x+a.z*a.z)-(b.x*b.x+b.z*b.z))
 for(let i=0;i<8;i++){
  const car=nearby[i]
  if(!car){
   contacts[i+1].set(0,1000,1,1)
   lampAxes[i].set(1,0,0,0)
   stopLamps[i].set(0,0,0,0)
   continue
  }
  const angle=car.obj.rotation.y
  contacts[i+1].set(car.x,-car.z,.77/car.halfWidth,1.65/car.l)
  lampAxes[i].set(Math.cos(angle),Math.sin(angle),b.sp?car.elevation:0,car.halfWidth)
  stopLamps[i].set(car.l*.5,car.l*.31,(car.brake.visible?.39:.088)*(.6*dark+.9*wet),car.l)
 }
}
// A half-resolution reflected camera for rain. The surface is locally planar.
const reflection=new T.WebGLRenderTarget(512,288,{generateMipmaps:false})
const mirrored=new T.PerspectiveCamera(),reflectionMatrix=new T.Matrix4()
const rainMix={value:0},aim=new T.Vector3()
// The blurred wet film can reuse one frame on straight sections. The
// previous projection stays paired with its texture until the next draw.
const wetCache={ride:null,position:new T.Vector3(),rotation:new T.Quaternion()}
function drawRoadReflection(){
 const covered=b.sp?noveCover(b.sp)>.35:sector(b.d+b.origin)===2
 rainMix.value=covered?0:wet
 const quality=idx('quality')
 if(!quality||rainMix.value<.04){wetCache.ride=null;rainMix.value=0;return}
 const m=wetCache,yaw=b.sp?.yaw||0
 if(quality<3&&m.ride===b&&m.q===quality&&m.view===view&&m.w===renderer.domElement.width&&m.h===renderer.domElement.height&&
    m.weather===idx('weather')&&b.t>=m.t&&b.t-m.t<.049&&b.d-m.d<.62&&Math.abs(m.yaw-yaw)<.012&&
    cam.position.distanceToSquared(m.position)<.012&&Math.abs(cam.quaternion.dot(m.rotation))>.99997&&
    Math.abs(cam.fov-m.fov)<.22&&!m.reused){
  m.reused=true;return
 }
 m.reused=false;m.ride=b;m.d=b.d;m.t=b.t;m.yaw=yaw;m.fov=cam.fov;m.q=quality;m.view=view
 m.weather=idx('weather');m.w=renderer.domElement.width;m.h=renderer.domElement.height
 m.position.copy(cam.position);m.rotation.copy(cam.quaternion)
 const scale=[.25,.29,.4,.7][$('quality').selectedIndex]
 reflection.setSize(Math.min(1440,Math.ceil(renderer.domElement.width*scale)),Math.min(810,Math.ceil(renderer.domElement.height*scale)))
 cam.updateMatrixWorld()
 mirrored.aspect=cam.aspect;mirrored.fov=cam.fov;mirrored.near=cam.near
 mirrored.far=[64,80,128,225][idx('quality')];mirrored.updateProjectionMatrix()
 mirrored.position.copy(cam.position);mirrored.position.y*=-1
 cam.getWorldDirection(aim);aim.y*=-1
 mirrored.up.set(0,1,0).applyQuaternion(cam.quaternion);mirrored.up.y*=-1
 mirrored.lookAt(aim.add(mirrored.position));mirrored.updateMatrixWorld()
 reflectionMatrix.multiplyMatrices(mirrored.projectionMatrix,mirrored.matrixWorldInverse)
 const visible=cockpit.visible
 cockpit.visible=road.visible=false
 renderer.shadowMap.autoUpdate=false
 renderer.setRenderTarget(reflection)
 renderer.render(scene,mirrored)
 renderer.setRenderTarget(null)
 renderer.shadowMap.autoUpdate=true
 road.visible=true;cockpit.visible=visible
}
function sector(d){return Math.floor((d+1600)%1600/400)}
function mountain(d,harmonic=1){
 const u=((d%1600)+1600)%1600
 return u>1200?Math.sin((u-1200)*Math.PI/400*harmonic)**2:0
}
function rise(d){return 11*mountain(d)+1.35*mountain(d,2)}
function pathX(d){return 22*mountain(d)-9*mountain(d,2)}
const trackOrigin={value:new T.Vector4()}
function bend(shader){
 if(this===woodMaterial){
  shader.vertexShader='varying vec3 limbPos;varying vec2 leafUV;\n'+shader.vertexShader.replace('#include <begin_vertex>', `
   #include <begin_vertex>
   limbPos=position;leafUV=uv;
  `)
  shader.fragmentShader='varying vec3 limbPos;varying vec2 leafUV;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   if(leafUV.x<0.){
    float t=limbPos.y;
    float ring=limbPos.x+.63*limbPos.z+.014*sin(7.*t)+.004*sin(t*26.);
    float ridges=sin(ring*98.+sin(37.*ring))+sin(ring*206.+t);
    outgoingLight*=vec3(1.46,1.65,1.85)*(.95+.19*ridges+.1*sin(460.*ring));
   }else{
    vec2 f=leafUV*2.-1.;
    float rib=1.-smoothstep(.015,.08,abs(f.y));
    float side=sin((abs(f.y)-f.x)*24.);
    float detail=1.-smoothstep(.01,.10,fwidth(f.x));
    outgoingLight*=1.+detail*(.19*rib+.085*side);
    float transmission=pow(max(0.,dot(normalize(vViewPosition),vec3(-.72,-.66,-.2))),3.);
    outgoingLight+=diffuseColor.rgb*(.19+.48*transmission);
   }
   #include <opaque_fragment>
  `)
 }
 if(this===leather){
  shader.vertexShader='varying vec3 fabric;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   fabric=(instanceMatrix*vec4(position,1.)).xyz;
  `)
  shader.fragmentShader='varying vec3 fabric;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec2 thread=vec2(fabric.x+fabric.z*.6,fabric.y+fabric.z*.7)*174.;
   float hole=1.-smoothstep(.08,.25,length(fract(thread)-.5));
   float closeUp=1.-smoothstep(.35,1.1,length(fwidth(thread)));
   diffuseColor.rgb*=1.-.43*hole*closeUp;
  `)
 }
 if(this===enamel||this===glazing||this===visorCoat||this===bikeFinish){
  shader.uniforms.cityNight=cityNight
  shader.uniforms.paintWet=surfaceWater
  shader.uniforms.localSky={value:paintTarget.texture}
  shader.vertexShader='varying vec3 carWorld;\n'+shader.vertexShader
  shader.fragmentShader='varying vec3 carWorld;uniform float cityNight,paintWet,freeRide;uniform float routeD;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 N=inverseTransformDirection(normal,viewMatrix);
   vec3 V=normalize(cameraPosition-carWorld);
   vec3 R=reflect(-V,N);
   #ifdef LOCAL_PAINT
    vec3 scenery=textureCube(localSky,R).rgb;
    float edge=pow(1.-clamp(dot(N,V),0.,1.),4.);
    float gloss=LOCAL_PAINT+edge*.44+paintWet*.064;
    outgoingLight=mix(outgoingLight,scenery,gloss);
   #endif
   float station=mod(routeD-carWorld.z,1600.);
   float urban=.44*freeRide+(1.-freeRide)*smoothstep(385.,420.,station)*(1.-smoothstep(780.,812.,station));
   if(urban>0.&&abs(R.x)>.085){
    float hit=(16.*sign(R.x)-carWorld.x)/R.x;
    vec2 q=vec2(station-R.z*hit,carWorld.y+R.y*hit);
    vec2 pane=q/vec2(2.65,3.25);
    vec2 uv=fract(pane);
    float a=fract(sin(dot(floor(pane),vec2(56.64,19.45)))*2391.7);
    float glass=step(.09,uv.x)*step(.12,uv.y)*step(uv.y,.85);
    float cover=smoothstep(.5,3.,q.y)*(1.-smoothstep(29.,45.,q.y))*step(mod(q.x+10.,40.),24.);
    vec3 glassColor=vec3(.063,.099,.145)*(.45+.55*a)*(1.-.83*cityNight);
    glassColor+=cityNight*step(.69,a)*mix(vec3(1.,.57,.24),vec3(.61,.85,1.),step(.89,a));
    float fresnel=pow(1.-clamp(dot(N,V),0.,1.),3.);
    outgoingLight=mix(outgoingLight,glassColor*glass,urban*cover*(.17+.41*fresnel));
   }
   #include <opaque_fragment>
  `)
 }
 if(this===bikeFinish||this===visorCoat)shader.fragmentShader='uniform samplerCube localSky;\n'+shader.fragmentShader
 if(this===road.material){
  shader.uniforms.freeRide=freeRide
  shader.fragmentShader='uniform float freeRide;\n'+shader.fragmentShader
  shader.uniforms.wearMap={value:wearMap}
  shader.uniforms.lampFootprints={value:lampFootprints}
  shader.uniforms.lampAxes={value:lampAxes}
  Object.assign(shader.uniforms,{tailGlow,frontPatch,rearPatch})
  shader.uniforms.contact={value:contacts}
  shader.uniforms.stopLamps={value:stopLamps}
  shader.uniforms.mirrorVP={value:reflectionMatrix}
  shader.uniforms.mirrorTex={value:reflection.texture}
  shader.uniforms.rainMix=rainMix
  shader.vertexShader='varying float deckY;varying vec2 groundXZ;varying vec4 reflected;uniform mat4 mirrorVP;\n'+shader.vertexShader
  shader.uniforms.grain={value:grain}
  shader.uniforms.aggregateNormal={value:aggregateNormal}
  shader.uniforms.aggregateRough={value:aggregateRough}
  shader.uniforms.cityNight=cityNight
  shader.fragmentShader='uniform float routeD;uniform float cityNight;uniform vec4 contact[9],lampAxes[8],frontPatch,rearPatch,tailGlow;varying float deckY;varying vec2 groundXZ;uniform sampler2D grain,wearMap,aggregateNormal,aggregateRough;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   // 11.16 m kit tile and 3 m Poly Haven detail share the same road origin.
   vec2 stoneUV=vMapUv*3.72;
   vec3 chips=texture2D(grain,stoneUV).rgb;
   float closeRoad=1.-smoothstep(12.,52.,length(vViewPosition));
   diffuseColor.rgb*=clamp(chips*3.45,.42,1.74);
   float across=abs(groundXZ.x);
   float wheelLine=abs(abs(mod(groundXZ.x+1.86,3.72)-1.86)-.79);
   float compacted=(1.-smoothstep(.09,.56,wheelLine))*(1.-smoothstep(5.,5.65,across));
   float shoulder=smoothstep(5.64,7.46,across+chips.r*.22);
   vec2 metres=freeRide>.5?vMapUv*11.16:vec2(groundXZ.x,routeD-groundXZ.y);
   if(freeRide>.5){compacted=0.;shoulder=0.;across=0.;}
   // noveSurface UV origin in metres. Keep wear locked to the avenue, even in turns.
   vec2 wearUV=metres/vec2(16.,80.)+vec2(.5,0.);
   if(freeRide>.5){
    vec2 avenue=metres-vec2(1133.,130.);
    float lane=abs(avenue.x);
    float crossLane=min(abs(avenue.y-110.),min(abs(avenue.y-280.),abs(avenue.y-500.)));
    float edge=clamp(1.-smoothstep(.5,1.5,abs(crossLane-9.6)),0.,1.);
    float sideStreet=smoothstep(-378.,-361.,avenue.x)*(1.-smoothstep(215.,225.,avenue.x))*smoothstep(11.,20.,lane);
    shoulder=edge*sideStreet;
    float transverse=sideStreet*(1.-smoothstep(.06,.54,abs(min(abs(crossLane-2.25),abs(crossLane-6.1))-.79)));
    float junction=min(abs(avenue.y-110.),min(abs(avenue.y-280.),abs(avenue.y-500.)));
    float avenueMask=(1.-smoothstep(9.,10.,lane))*smoothstep(10.,19.,junction)
                      *smoothstep(10.,24.,avenue.y)*(1.-smoothstep(684.,698.,avenue.y));
    float track=abs(min(abs(lane-4.1),abs(lane-8.))-.79);
    compacted=transverse+avenueMask*(1.-smoothstep(.08,.49,track));
    wearUV=mix(wearUV,metres.yx/vec2(16.,80.),sideStreet*(1.-smoothstep(9.,10.,crossLane)));
    wearUV.x=mix(clamp(wearUV.x,0.,1.),.5+(lane-4.1)/16.,avenueMask);
    wearUV.y+=avenueMask*(.17*sin(avenue.y*.029)+step(0.,avenue.x)*.37);
   }
   vec3 wear=texture2D(wearMap,wearUV).rgb;
   float dust=texture2D(grain,metres*vec2(.31,.048)).g;
   diffuseColor.rgb*=mix(.84,1.21,dust)*(.65+.81*wear.r)*(1.-.12*compacted);
   float patchEdge=abs(fract(metres.y*.043+metres.x*.013+.029*dust)-.5);
   float seal=(1.-smoothstep(.0005,.0026,patchEdge))*closeRoad;
   diffuseColor.rgb*=1.-.34*seal;
   diffuseColor.rgb*=vec3(1.08,1.054,1.01)*(1.-.34*wear.b);
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.26,1.12,.92)+.015,shoulder);
   diffuseColor.rgb*=1.-.31*smoothstep(6.85,7.66,across);
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor*=mix(1.,.49+.83*texture2D(aggregateRough,stoneUV).g,closeRoad);
   roughnessFactor*=clamp(.71+.61*wear.g-.17*wear.b-.085*compacted,.38,1.);
  `)
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   vec2 stoneSlope=texture2D(aggregateNormal,stoneUV).xy*2.-1.;
   normal=normalize(normal+tbn*vec3(stoneSlope*(.49-.18*rainMix)*closeRoad,0.));
  `)
  shader.fragmentShader='varying vec4 reflected;uniform sampler2D mirrorTex;uniform float rainMix;uniform vec4 stopLamps[8],lampFootprints[12];\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   if(rainMix>0.&&reflected.w>0.){
    vec2 q=reflected.xy/reflected.w*.5+.5;
    vec2 grit=texture2D(grain,vMapUv*2.).rg-.3;
    float asphaltVariation=texture2D(grain,vMapUv*.43).g;
    float wetFilm=smoothstep(.11,.39,asphaltVariation+freeRide*(.12*compacted-.08*wear.b+.075*shoulder));
    vec2 uv=clamp(q+grit*vec2(.018,.096)*(1.23-wetFilm*.76),.003,.997);
    vec3 reflectionColor=texture2D(mirrorTex,uv).rgb*.54;
    vec2 blur=vec2(.001,.004+.007*(1.-wetFilm));
    reflectionColor+=.23*(texture2D(mirrorTex,uv+blur).rgb+texture2D(mirrorTex,uv-blur).rgb);
    float grazing=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
    float film=clamp((1.-roughnessFactor)*rainMix*(.13+.42*grazing),0.,.48);
    outgoingLight=mix(outgoingLight,reflectionColor,film*(.36+.64*wetFilm));
   }
   float roadStation=mod(routeD-groundXZ.y,1600.);
   if(freeRide<.5&&roadStation>400.&&roadStation<800.){
    vec2 lightOffset=vec2(abs(groundXZ.x)-5.45,mod(roadStation-2.,20.)-10.);
    outgoingLight+=cityNight*vec3(.23,.17,.095)*exp(-.038*dot(lightOffset,lightOffset))*diffuseColor.rgb*2.5;
    outgoingLight+=cityNight*rainMix*vec3(.48,.29,.12)*exp(-pow(3.*abs(lightOffset.x+chips.r*.23),2.)-.055*lightOffset.y*lightOffset.y);
   }
   vec2 chassis=(groundXZ-contact[0].xy)*contact[0].zw;
   float occlusion=(1.-smoothstep(.12,1.44,dot(chassis,chassis)))*(1.-smoothstep(.4,1.4,abs(deckY)));
   float tyreAO=0.;
   vec3 spill=vec3(0.);
   for(int j=0;j<8;j++){
    vec4 axes=lampAxes[j],car=contact[j+1];
    vec2 delta=groundXZ-car.xy;
    if(dot(delta,delta)>520.||abs(deckY-axes.z)>1.35)continue;
    vec2 local=vec2(dot(delta,vec2(axes.x,-axes.y)),dot(delta,axes.yx));
    vec2 q=local*car.zw;
    occlusion=max(occlusion,1.-smoothstep(.16,1.32,dot(q,q)));
    vec4 stop=stopLamps[j];
    vec2 wheel=(abs(local)-vec2(axes.w*.94,stop.y))*vec2(5.2,3.3);
    tyreAO=max(tyreAO,1.-smoothstep(.02,1.48,dot(wheel,wheel)));
    if(cityNight+rainMix>.05){
     float rear=local.y-stop.x;
     float trail=abs(abs(local.x)-axes.w*.68)*3.5;
     float along=rear/(.7+rainMix*2.);
     spill+=vec3(1.,.035,.009)*stop.z*exp(-trail*trail-along*along)*smoothstep(-.3,.2,rear);
     vec2 lights=vec2((abs(local.x)-axes.w*.64)*1.4,(rear+stop.w+2.4)*.43);
     spill+=vec3(.16,.17,.19)*cityNight*exp(-dot(lights,lights))*smoothstep(stop.w,stop.w+.8,-rear);
    }
   }
   vec2 ft=(groundXZ-frontPatch.xy)*vec2(10.,5.9);
   vec2 rt=(groundXZ-rearPatch.xy)*vec2(7.7,5.3);
   float frontAO=frontPatch.w*exp(-dot(ft,ft))*step(abs(deckY-frontPatch.z),.48);
   float rearAO=rearPatch.w*exp(-dot(rt,rt))*step(abs(deckY-rearPatch.z),.48);
   tyreAO=max(tyreAO,max(frontAO,rearAO));
   if(freeRide>.5&&cityNight>.01){
    for(int k=0;k<12;k++){
     vec4 lamp=lampFootprints[k];
     float height=lamp.z-deckY;
     if(lamp.w<=0.||height<5.||height>13.)continue;
     vec2 ds=groundXZ-lamp.xy;
     float pool=1.-smoothstep(0.,235.,dot(ds,ds));
     spill+=vec3(1.,.76,.44)*lamp.w*pool*pool*diffuseColor.rgb*1.25;
     if(rainMix>.01&&cameraPosition.y>deckY){
      // Project the mirrored lamp onto the local road plane.
      vec2 reflectedPoint=mix(cameraPosition.xz,lamp.xy,(cameraPosition.y-deckY)/(height+cameraPosition.y-deckY));
      vec2 spec=(groundXZ-reflectedPoint)*vec2(2.4,.49);
      spec.x+=.78*(chips.r-.34);
      spill+=vec3(.87,.49,.19)*lamp.w*rainMix*exp(-dot(spec,spec))*(.12+chips.g*.9);
     }
    }
   }
   vec2 red=groundXZ-tailGlow.xy;
   red.x+=rainMix*.14*(chips.r-.3);
   red*=vec2(2.9+rainMix*1.1,1.95-rainMix*1.04);
   if(abs(deckY)<.6)spill+=vec3(1.,.019,.002)*tailGlow.w*(.17+.6*rainMix)
     *exp(-dot(red,red))*smoothstep(-.28,.18,red.y)/max(.71,tailGlow.z*tailGlow.z);
   outgoingLight=(outgoingLight+spill)*(1.-.59*occlusion)*(1.-.89*tyreAO);
   #include <opaque_fragment>
  `)
 }
 shader.uniforms.routeD=routeD
 shader.uniforms.trackOrigin=trackOrigin;shader.uniforms.freeRide=freeRide
 shader.vertexShader='uniform float freeRide,routeD;uniform vec4 trackOrigin;\n'+shader.vertexShader.replace('#include <project_vertex>',`
  vec4 localPoint=vec4(transformed,1.);
  #ifdef USE_INSTANCING
   localPoint=instanceMatrix*localPoint;
  #endif
  vec4 worldPoint=modelMatrix*localPoint;
  float ahead=-worldPoint.z;
  #ifdef GROUND_PASS
   groundXZ=worldPoint.xz;deckY=worldPoint.y;
  #endif
  float u=(1.-freeRide)*max(0.,mod(routeD+ahead,1600.)-1200.)*.007853981634;
  float h=sin(u);
  float h2=4.*h*h*(1.-h*h);
  worldPoint.xy+=vec2(22.,11.)*h*h+vec2(-9.,1.35)*h2-trackOrigin.xy-ahead*trackOrigin.zw;
  #ifdef CITY_REFLECTION
   carWorld=worldPoint.xyz;
  #endif
  vec4 mvPosition=viewMatrix*worldPoint;
  gl_Position=projectionMatrix*mvPosition;
 `).replace('#include <worldpos_vertex>','vec4 worldPosition=worldPoint;')
 if(this===road.material)shader.vertexShader=shader.vertexShader.replace('gl_Position=projectionMatrix*mvPosition;','reflected=mirrorVP*worldPoint;gl_Position=projectionMatrix*mvPosition;')
}
const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
// Keep distant scenery outside the track's deformation.
for(const m of coast.children)m.material=m.material.clone()
for(const m of [lit,enamel,glazing,glow,matte,road.material,depth,rockMaterial,firMaterial,firDepth])m.onBeforeCompile=bend
for(const m of [enamel,glazing,visorCoat,bikeFinish]){
 m.defines={...m.defines,CITY_REFLECTION:1}
 m.onBeforeCompile=bend
}
bikeFinish.defines.LOCAL_PAINT='0.158'
visorCoat.defines.LOCAL_PAINT='0.39'
leather.onBeforeCompile=bend
road.material.defines.GROUND_PASS=1
road.geometry.dispose()
road.geometry=new T.PlaneGeometry(16,440,1,440)
facade.onBeforeCompile=cityShader
windowGlass.onBeforeCompile=windowShader
officeGlass.onBeforeCompile=officeShader
lampBloom.onBeforeCompile=bend
leafMaterial.onBeforeCompile=leafDepth.onBeforeCompile=bend
oakMaterial.onBeforeCompile=oakDepth.onBeforeCompile=bend
woodMaterial.onBeforeCompile=bend
const blocks=chunks.map((chunk,i)=>{
 const city=avenue(i)
 const tunnel=build(p=>{
  p(0x323742,0,8.65,0,19,.8,40.2)
  for(const s of [-1,1]){
   p(0x515661,s*8.94,4,0,1,9,40.2)
   p(0x444954,s*7.4,7.6,0,3.6,.63,40.2,cube,0,0,s*-.65)
   p(0xffb943,s*8.38,1.55,0,.1,.135,40.1,cube,0,0,0,true)
   p(0x878a90,s*8.36,.79,0,.13,1.37,40)
   for(const y of [4.25,4.48,4.71])p(0x202730,s*8.19,y,0,.122,.122,40)
   for(let z=-15;z<=15;z+=10){
    p(0xffebbc,s*3.8,8.15,z,.36,.11,5,cube,0,0,0,true)
    p(0x333943,s*8.31,3.4,z,.16,6.8,.26)
    p(0x999795,s*6.79,7.32,z,4.16,.17,.19,cube,0,0,-s*.49)
    p(0x555c62,0,8.07,z,10.1,.19,.19)
    p(0xa0fbd7,s*8.13,2.8,z,.08,.46,1.1,cube,0,0,0,true)
   }
  }
 })
 const hills=mountainPass(i)
 scene.add(city,tunnel,hills)
 return [city,tunnel,hills]
})
const beam=new T.SpotLight(0xffedd4,0,68,.44,.62,1.45)
scene.add(beam,beam.target)
function updateRoute(){
 const d=b.d+b.origin+cameraTravel
 trafficContacts()
 routeD.value=d%1600
 trackOrigin.value.set(pathX(d),rise(d),(pathX(d+.1)-pathX(d-.1))*5,(rise(d+.1)-rise(d-.1))*5)
 cityNight.value=dark;surfaceWater.value=wet
 updateStreetLights(d)
 officeGlass.envMapIntensity=.61-.55*dark
 windowGlass.envMapIntensity=.54-.51*dark
 facade.envMapIntensity=.62-.48*dark
 const inside=!b.sp&&sector(d)===2
 for(let i=0;i<chunks.length;i++){
  const z=chunks[i].position.z
  const region=sector(Math.round(d-z))
  chunks[i].visible=region!==3&&region!==1
  blocks[i].forEach((o,k)=>{o.visible=region===k+1;o.position.z=z})
  chunks[i].children.forEach(m=>m.visible=region===0||m.geometry===cube)
 }
 drawForest()
 freeRide.value=b.sp?1:0
 for(const p of lampFootprints)p.w=0
 spRender()
 if(inside){
  sun.intensity=.03;hemi.intensity=.43
  road.material.envMapIntensity=.09;lit.envMapIntensity=.24
  scene.fog.color.set(0x44444b)
 }
 beam.intensity=inside||dark>.35?195:0
 enamel.envMapIntensity=lit.envMapIntensity*1.45
 bikeFinish.envMapIntensity=lit.envMapIntensity*1.23
 suitSkin.envMapIntensity=leather.envMapIntensity=lit.envMapIntensity*.82
 bikeFinish.clearcoatRoughness=.085-.045*wet
 glazing.envMapIntensity=lit.envMapIntensity*1.24
 beam.position.set(b.x,1,-1.2);beam.target.position.set(b.x,0,-19)
 rain.visible=rain.visible&&!inside&&!(b.sp&&noveCover(b.sp)>.35)
 noveLighting(b.sp)
}
function configureDepth(){
 scene.traverse(o=>{
  if(o.isMesh&&o.material.onBeforeCompile===bend){
   o.customDepthMaterial=o.material===firMaterial?firDepth:o.material===oakMaterial?oakDepth:o.material===leafMaterial?leafDepth:depth
   if(o.isInstancedMesh&&!o.boundingSphere){
    o.computeBoundingSphere()
    o.boundingSphere.radius+=Math.min(26,Math.abs(o.parent.position.z)*.25+6)
   }
  }
 })
}
