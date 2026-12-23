'use strict'
// Fictional service yard and central loop. Coordinates in metres (x, s).
const stops16=[
 {x:642,s:-440,label:'Posto Aurora',action:'Abastecer',key:'tank',color:0x12d9b6},
 {x:748,s:-440,label:'Oficina 16',action:'Revisar',key:'health',color:0xff753d}
]
function marketStreet(x,s){
 if(s< -10&&oesteStreet(x,s))return oesteStreet(x,s)
 if(x< -480)return centralStreet(x,s)
 if(stops16.some(a=>Math.abs(x-a.x)<2.3&&Math.abs(Math.abs(s+440)-11)<1.6))return ''
 if(x>=540&&x<=850&&Math.abs(s+440)<=6||x>=590&&x<=800&&Math.abs(s+440)<=38)return 'Pátio Aurora'
 if(x>=0&&x<=250&&Math.abs(s+800)<=5)return 'Viela do Sol'
 if(x>=-480&&x< -190&&s>=-10&&s<=450&&(x<=-460||Math.abs(s)<=10||Math.abs(s-188)<=10||Math.abs(s-440)<=10))return 'Circuito Centro'
 return ''
}
function marketPaving(slab){
 oesteSurface(slab)
 centralSurface(slab)
 slab(550.5,590,-446,-434);slab(800,839.5,-446,-434)
 slab(590,800,-478,-402);slab(10.5,239.5,-805,-795)
 slab(-480.5,-459.5,-10.5,450.5)
 for(const s of [0,188,440])slab(-459.5,-337,s-10.5,s+10.5)
}
function marketBuild(p,boards){
 oesteBuild(p,boards)
 centralBuild(p,boards)
 const glowPart=(c,x,y,z,w,h,l)=>p(c,x,y,z,w,h,l,cube,0,0,0,true)
 for(const stop of stops16){
  const {x,color}=stop
  // Two narrow islands flank a clear central lane.
  for(const side of [-1,1]){
   const island=440+side*11
   p(0xbcb5ae,x,.12,island,4,.24,2.4)
   p(0x283744,x,3.8,island,1.34,7.4,.86)
   for(const k of [-1,1]){
    p(color,x+k*1.13,1.2,island,.94,2,.89)
    p(0x203341,x+k*1.13,1.64,island,.96,.83,.92)
    glowPart(0xb1e5df,x+k*1.13,1.72,island-side*.47,.62,.28,.04)
    p(0x101c25,x+k*1.69,1.16,island,.08,1.38,.1)
   }
   const z=440+side*40
   p(0x1d2937,x,3,z,43,6,4)
   p(0x92b8cd,x,2,z-side*2.1,40,3.5,.22,officeBox)
   glowPart(color,x,5.5,z-side*2.2,43,.64,.3)
   for(let d=-18;d<=18;d+=6)p(0x354858,x+d,2,z-side*2.3,.2,4,.37)
   for(const k of [-1,1]){
    p(0x233349,x+k*10,5.8,440+side*20,1,1,42,cube,side*.05)
    p(0x32404c,x+k*10,7,z,1,14,1)
    p(white,x+k*10,1.2,z-side*2.6,1.6,2.4,1)
    p(color,x+k*10,1.75,z-side*3.12,1.45,.9,.06)
   }
   boards.push([stop.label.toUpperCase(),'PARE NO QUADRADO',x+side*5,440+side*36,side>0?Math.PI:0,4])
   for(const k of [-1,1])boards.push([stop.label.toUpperCase(),'PARE  •  SERVIÇO',x+k*12,440+k*5,k>0?Math.PI/2:-Math.PI/2,6.2])
   p(color,x,.034,440+side*7,14,.025,.28)
   p(color,x+side*7,.034,440,.28,.025,14)
  }
  p(0x273446,x,7.55,440,25,.6,81)
  for(const k of [-1,1]){
   glowPart(color,x+k*12.55,7.45,440,.16,.52,81)
   for(let z=410;z<=470;z+=10){
    glowPart(0xfff2d6,x+k*6,7.2,z,6,.11,.48)
    paulista.parkLights.push([x+k*6,-z,7])
   }
  }
 }
 for(const sign of [-1,1]){
  for(let i=0;i<=16;i++)p(white,667+i*3.5,.023,440+sign*29,.13,.022,6)
  p(white,695,.023,440+sign*32,56,.022,.15)
  for(let i=0;i<15;i++)p(white,695+i*.01,.022,440+sign*(9+i*1.08),6,.018,.51)
  for(let x=20;x<238;x+=20){
   p(0xa49c92,x,1.2,800+sign*6,20,2.4,1)
   glowPart(0xffca75,x,2.52,800+sign*6,4,.13,.61)
  }
 }
 p(0x929597,-469,-.22,-220,104,.30,482)
 for(const s of [94,314])p(0x848882,-395,.055,-s,128,.11,s===94?166:230)
 for(let s=14;s<430;s+=8)if(Math.abs(s-188)>14)p(0xffc462,-470,.02,-s,.19,.02,5)
 for(const s of [0,188,440])for(let x=-454;x<-196;x+=8)p(0xffc462,x,.02,-s,.19+5,.02,.18)
 for(const x of [-503,-434,-396,-358])for(let s=34;s<428;s+=36){
  if(Math.abs(s-188)<30)continue
  const h=12+Math.abs(x*7+s*11)%57
  p(0xba9e86,x,h/2+5,-s,31,h,30,towerBox)
  p(0x6595aa,x,2.5,-s,31,5,30,officeBox)
  p(0x453c37,x,5,-s,33,.6,32)
  if(x===-434){
   p(0x353e47,-457,4,-s,.2,8,.2)
   glowPart(0xffe0b3,-459,8,-s,4.5,.15,.64)
   paulista.parkLights.push([-459,s,8])
  }
 }
}
function serviceStep(dt){
 const q=b.sp
 if(!q||b.walk)return
 q.tank=Math.max(0,q.tank-b.v*dt*(.000025+.000055*b.throttle))
 q.health=Math.max(0,q.health-dt*(.0002*b.v/30+.02*clamp(Math.abs(b.rearSlip)-.15)+.025*b.landing))
 const stop=stops16.find(a=>Math.abs(q.x-a.x)<7&&Math.abs(q.s-a.s)<7)
 if(!stop||b.v>.35||b.throttle>.05){q.service=0;return}
 if(q[stop.key]>=1){q.service=0;return}
 q.service+=dt
 if(q.service>=2){
  q[stop.key]=1;q.service=0
  flash(stop.key==='tank'?'Tanque cheio':'Revisão concluída')
 }
}
function serviceHint(q,hint){
 const stop=stops16.find(a=>Math.hypot(q.x-a.x,q.s-a.s)<24)
 if(!stop||b.walk)return hint
 if(q[stop.key]>=1)return stop.label+' • OK'
 return stop.action+' • '+(q.service?'aguarde '+(2-q.service).toFixed(1)+' s':'pare no quadrado por 2 s')
}
// Pedestrians stay on the raised promenade, clear of the carriageway.
function promenade(p,q){
 if(Math.abs(q.x-125)>300||Math.abs(q.s+440)>345){
  if(p.people)p.people.visible=false
  return
 }
 if(!p.people){
  p.people=new T.Group();p.group.add(p.people)
  for(let i=0;i<10;i++)p.people.add(makeWalker([0x3f8293,0xba5940,0xd69833,0x687750,0x965675][i%5]))
 }
 p.people.visible=true
 p.people.children.forEach((person,i)=>{
  const t=(b.t*(1.29)+i*71)%712
  person.position.set(i%2?237.1:12.9,0,262+(t<356?t:712-t))
  person.rotation.y=t<356?Math.PI:0
  person.userData.pose(t*3.6,1.3)
  person.position.y+=.14
 })
}
