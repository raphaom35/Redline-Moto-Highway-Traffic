'use strict'
// Fictional compressed western district, metres. The river is the gap between
// the two bank meshes. Nothing in this corridor is a real-world navigation aid.
const pin={banks:[1450,1650],crossings:[-500,0,280],names:['Ponte Cidade Universitária','Ponte Eusébio Matoso','Ponte Cidade Jardim'],avenue:'Av. Eusébio Matoso',road:'Marginal Pinheiros'}
function inPin(x,s){return x>380&&s<=510&&s>=-510}
function pinAllowed(x,s){
 if(x<=380||x>1660||Math.abs(s)>510)return false
 if(Math.abs(s)<=10)return true
 return pin.banks.some(k=>Math.abs(k-x)<=10)||x>=1440&&pin.crossings.some(at=>Math.abs(s-at)<=10)
}
function pinHeight(x){
 const t=clamp((90-Math.abs(x-1550))/90)
 return 4.2*t*t*(3-2*t)
}
function pinGrade(x){return (pinHeight(x+.73)-pinHeight(x-.73))/1.46}
function pinName(q){
 if(q.x<900)return paulista.cross[0]
 if(q.x<1440)return pin.avenue
 if(q.x<=1460||q.x>=1640)return pin.road
 return pin.names[nearestSP(pin.crossings,q.s)]
}
function pinHint(q){
 if(q.x>1460&&q.x<1640)return (Math.sin(q.yaw)>0?'Butantã':'Pinheiros')+' • '+Math.ceil(Math.abs(q.x-(Math.sin(q.yaw)>0?1650:1450)))+' m'
 const vertical=Math.abs(Math.cos(q.yaw))>.71
 if(vertical&&q.x>1439){
  const sign=Math.sign(Math.cos(q.yaw))
  const i=(sign>0?[0,1,2]:[2,1,0]).find(j=>(pin.crossings[j]-q.s)*sign>11)??-1
  if(i<0&&q.x<1461&&sign<0)return 'Siga para o Tietê'
  return i<0?'Vire na ponte':pin.names[i]+' • '+Math.round(Math.abs(pin.crossings[i]-q.s))+' m'
 }
 if(Math.sin(q.yaw)<0)return q.x>1460?'Pinheiros • '+Math.round(q.x-1450)+' m':'Paulista • '+Math.round(q.x)+' m'
 return q.x<1440?'Marginal • '+Math.round(1450-q.x)+' m':'Vire na marginal'
}
function pinStart(q,id){
 Object.assign(q,id===5?{x:410,s:-5.4,yaw:Math.PI/2}:id===6?{x:1452,s:-358,yaw:0}:{x:1422,s:-5.4,yaw:Math.PI/2})
 q.visited=new Set([pinName(q)])
}
function pinSurface(slab){
 slab(527,1439.5,-10.5,10.5)
 for(const x of pin.banks)slab(x-10.5,x+10.5,-510.5,510.5)
 for(const s of pin.crossings)for(let x=1460.5;x<1639.5;x+=2){
  const end=Math.min(1639.5,x+2)
  slab(x,end,s-10.5,s+10.5,pinHeight(x),pinHeight(end))
 }
}
function pinMap(g,q){
 const px=x=>12+(x-370)*.12,py=s=>103-s*.164
 g.fillStyle='#245969';g.fillRect(px(1495),0,13,206)
 g.lineWidth=4;g.strokeStyle='#58ddc2'
 for(const x of pin.banks){g.beginPath();g.moveTo(px(x),py(-500));g.lineTo(px(x),py(500));g.stroke()}
 g.strokeStyle='#acbfce'
 for(const s of pin.crossings){g.beginPath();g.moveTo(px(s?1450:370),py(s));g.lineTo(px(1650),py(s));g.stroke()}
 g.fillStyle='#e5f1f5';g.font='bold 10px Arial'
 g.fillText('CIDADE JARDIM',48,py(pin.crossings[2]));g.fillText('UNIVERSITÁRIA',46,189)
 g.fillText('PINHEIROS',48,66);g.fillText('REBOUÇAS',12,96);g.fillText('EUSÉBIO',79,116)
 g.fillText('← PAULISTA',9,128)
 g.fillStyle='#f6b344'
 for(const c of cars)if(c.river)g.fillRect(px(c.across?c.at:c.track)-1,py(c.across?c.track:c.at)-1,2,2)
 g.save();g.translate(px(q.x),py(q.s));g.rotate(q.yaw)
 g.fillStyle='white';g.beginPath();g.moveTo(0,-9);g.lineTo(6,6);g.lineTo(0,3);g.lineTo(-6,6);g.fill();g.restore()
}
// Two concentric rounded rectangular routes, with reversed travel on the outer ring.
const pinTop=pin.crossings[2]-16,pinSpan=pinTop+484
const pinLegs=[[1466,-484,0,1,pinSpan],[1466,pinTop,1,0,168],[1634,pinTop,0,-1,pinSpan],[1634,-484,-1,0,168]]
function riverPose(c,r=c.river){
 if(r.feeder){
  const half=r.length/2,t=r.d%half,sign=r.d<half?1:-1
  const theta=Math.max(0,t-910)/r.radius
  c.at=(sign>0?480:1390)+sign*(Math.min(t,910)+r.radius*Math.sin(theta))
  c.track=-sign*r.radius*Math.cos(theta)
  c.across=true;c.dir=sign;c.level=0
  c.heading=sign*Math.PI/2-theta
  r.remaining=Math.max(0,910-t)
  c.signal.visible=r.remaining<22&&b.t%.64<.32;c.signal.position.x=-.83
  return
 }
 let t=r.sign>0?r.d:(r.length-r.d)%r.length
 const legs=r.legs|| (r.north?northLegs:pinLegs)
 let leg=0
 while(leg<3&&t>=legs[leg][4]+r.arc)t-=legs[leg++][4]+r.arc
 const [x,s,u,v,n]=legs[leg],a=Math.max(0,t-n)/r.radius
 const forward=Math.min(n,t)+r.radius*Math.sin(a),side=-r.radius*Math.cos(a)
 const px=x+u*forward+v*side,ps=s+v*forward-u*side
 c.across=leg%2===1;c.at=c.across?px:ps;c.track=c.across?ps:px
 c.dir=r.sign*(u||v);c.heading=Math.atan2(u,v)+a+(r.sign<0?Math.PI:0)
 c.level=r.north?northHeight(ps):pinHeight(px)
 c.obj.rotation.x=Math.atan(r.north?northGrade(ps)*Math.cos(c.heading):pinGrade(px)*Math.sin(c.heading))
 r.turn=t>=n;r.remaining=r.turn?0:r.sign>0?n-t:t
 c.signal.visible=r.remaining<24&&b.t%.64<.32;c.signal.position.x=.83*r.sign
}
function riverSpawn(c,i){
 if(i%3===2){
  const radius=7,length=1820+Math.PI*2*radius
  c.river={sign:0,feeder:true,radius,length,d:118+Math.floor(i/3)*length/4}
 }else{
  const sign=i%3?-1:1,radius=16-sign*5.6,arc=radius*Math.PI/2,length=2*(168+pinSpan)+4*arc
  c.river={sign,radius,arc,length,d:(210+Math.floor(i/3)*length/4+85*(sign<0))%length}
 }
 c.speed=12;c.goal=16+i%4;c.loop=c.park=null
 riverPose(c)
}
function riverTraffic(c,dt,r=c.river){
 let gap=Infinity,leader=0
 for(const other of cars)if(other!==c&&(r.legs?other.aurora?.sign===r.sign:other.river?.sign===r.sign&&other.river.north===r.north)){
  const d=((other.aurora||other.river).d-r.d+r.length)%r.length-(c.l+other.l)*.5
  if(d<gap){gap=d;leader=other.speed}
 }
 if(r.legs&&!c.across&&c.track<270&&b.sp.cross&&b.sp.cross.stage!=='free'){
  const space=(crossingS-c.at)*c.dir-c.l/2-5
  if(space>=0&&space<gap){gap=space;leader=0}
 }
 const dx=b.sp.x-(c.across?c.at:c.track),ds=b.sp.s-(c.across?c.track:c.at)
 const f=Math.sin(c.heading),a=Math.cos(c.heading),forward=dx*f+ds*a
 if(Math.abs(c.elevation)<2&&forward>0&&Math.abs(dx*a-ds*f)<c.halfWidth+.78&&forward-1-c.l/2<gap){
  gap=forward-1-c.l/2;leader=Math.max(0,b.v*Math.cos(b.sp.yaw-c.heading))
 }
 // Anticipate turns with a lower lateral demand on wet pavement.
 const cornerLimit=r.legs?(4.7-1.6*wet):4
 const target=Math.min(c.goal,Math.sqrt(cornerLimit*r.radius+6*r.remaining),Math.sqrt(leader*leader+7*Math.max(0,gap-2)))
 c.brake.visible=target<c.speed-.15||target<.3
 c.speed+=clamp(target-c.speed,-7*dt,2.2*dt)
 c.speed=Math.min(c.speed,Math.max(0,leader+(gap-1)/dt))
 r.d=(r.d+c.speed*dt)%r.length;c.rotation+=dt*c.speed/.32
 riverPose(c,r)
}
const riverWater=new T.BoxGeometry()
function pinBuild(p,boards){
 let seed=63
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const rail=0x586270
 function light(x,s,h,dx,ds){
  p(rail,x,h+4.7,-s,.16,9.4,.16)
  p(rail,x+dx/2,h+9.4,-s-ds/2,Math.abs(dx)+.17,.14,Math.abs(ds)+.17)
  p(0xffedcb,x+dx,h+9.29,-s-ds,.9,.12,.75,cube,0,0,0,true)
  paulista.parkLights.push([x+dx,s+ds,h+9.16])
 }
 function tree(x,s){
  const h=5+rand()*7
  p(0x5d4330,x,h*.31,-s,.33,h*.62,.33,tube)
  const angle=rand()*3
  for(let j=0;j<3;j++)p(0xabc29a,x,h*.8,-s,h*.9,h*.89,1,crownPlane,0,angle+j*1.047)
 }
 northBuild(p,boards,light)
 // River, embankments, cycle paths and planted shoulders.
 p(0x276370,1550,-3.67,0,118,.24,2240,riverWater)
 p(0x59764b,1011,-.42,377,968,.72,1440,turfBox)
 p(0x59764b,2055,-.42,0,900,.72,2100,turfBox)
 p(0x59764b,1455,-.42,-690,80,.72,700,turfBox)
 for(const side of [-1,1]){
  p(0x9a988a,1550+side*57,-2,0,6,4,2170)
  p(0xac4b3d,1550+side*64,.02,0,4,.08,2060)
  p(white,1550+side*64,.068,0,.08,.01,2060)
  for(let s=-800;s<800;s+=9){
   if(Math.abs(s-pin.crossings[nearestSP(pin.crossings,s)])<17)continue
   bankTree(p,1550+side*(70+rand()*12),s)
  }
 }
 // Graded decks and piers, each bridge has a distinct truss colour.
 for(const [i,s] of pin.crossings.entries()){
  const tint=[0x547c92,0xb45537,0x436b62][i]
  for(let x=1462;x<1640;x+=4){
   const h=pinHeight(x),a=Math.atan(pinGrade(x))
   p(0x737273,x,h-.64,-s,4.09,1.21,21.3,cube,0,0,a)
   for(const side of [-1,1]){
    p(0xada89e,x,h+.36,-s+side*10.35,4.07,.76,.43,cube,0,0,a)
    p(tint,x,h+1.06,-s+side*10.35,4.1,.14,.14,cube,0,0,a)
    p(0xebb03e,x,h+.017,-s+side*.17,4.06,.02,.12,cube,0,0,a)
    if((x-1462)%8===0)p(white,x,h+.019,-s+side*3.74,3.5,.02,.14,cube,0,0,a)
    if((x-1462)%32===0)light(x,s+side*10.44,h,0,-side*3)
   }
  }
  for(const x of [1490,1520,1580,1610])for(const side of [-1,1]){
   p(0x888987,x,(pinHeight(x)-7)/2,-s+side*6,2.1,pinHeight(x)+5,2.8)
   p(0x9f9b94,x,pinHeight(x)-1.68,-s+side*5.1,3.6,1.3,10)
  }
  for(const side of [-1,1])for(let j=0;j<28;j++){
   const arch=t=>pinHeight(1480+t*5)+1+Math.sin(Math.PI*t/28)*(i===1?13:7)
   const a=arch(j),b=arch(j+1),z=-s+side*10.7
   p(tint,1482.5+5*j,(a+b)/2,z,Math.hypot(5,b-a)+.12,.65,.66,cube,0,0,Math.atan2(b-a,5))
   const floor=pinHeight(1480+j*5)
   p(rail,1480+j*5,(floor+a)/2,z,.105,a-floor,.105)
   if(i===1&&j%5===4&&j<24&&side>0)p(tint,1480+j*5,a,-s,.34,.34,21.5)
  }
 }
 for(const x of pin.banks)for(let s=-488;s<490;s+=4){
  if(Math.abs(s)<12||Math.abs(s-pin.crossings[2])<14||x===1450&&s>486)continue
  for(const side of [-1,1]){
   p(0xfab635,x+side*.18,.018,-s,.13,.02,4)
   p(white,x+side*9.73,.018,-s,.14,.022,4)
   if(s%8===0)p(white,x+side*3.74,.018,-s,.13,.021,3.42)
   if(s%32===0)light(x+side*10.8,s,0,-side*3,0)
   p(0xbdb6a8,x+side*11.54,.09,-s,2.1,.2,4.03)
  }
 }
 for(let x=382;x<1440;x+=4)for(const side of [-1,1]){
  p(0xe8a23d,x,.018,side*.18,4,.022,.13)
  if(x%8===6)p(white,x,.018,side*3.71,3.4,.022,.14)
  if(side<0&&jardins.x.some(k=>Math.abs(x-k)<15))continue
  if(side>0&&Math.abs(x-850)<12)continue
  p(0xb5b1ac,x,.09,side*13.1,4.01,.2,5.4)
  if(side>0&&Math.abs(x-850)<16)continue
  if(x%32===30)light(x,side*11,0,0,-side*4)
  if(x%16===14&&x>526)tree(x,side*14)
 }
 // Mixed-use frontage, glazed shops, projecting awnings and rooftop plant rooms.
 const colors=[0xbda995,0x707f86,0xcdc8b8,0x977568,0x6f8386]
 for(const side of [-1,1])for(let x=548;x<1420;x+=36){
  if(side<0&&jardins.x.some(k=>Math.abs(x-k)<31))continue
  if(side>0&&Math.abs(x-850)<28)continue
  const h=13+rand()**2*63,z=side*32,tint=colors[Math.floor(rand()*colors.length)]
  p(tint,x,h/2+4,z,31,h,27,towerBox)
  p(0x375367,x,2.25,z,31,4.5,27,officeBox)
  p(0xc6c4bb,x,h+4.2,z,32,.5,28)
  p(rail,x,h+5.9,z,13,3,9)
  p(tint,x,4.1,side*17.6,31,.62,3.8)
  for(let j=-3;j<=3;j++)p(0xa6a295,x+j*4.7,2.1,side*18.4,.23,4.2,.33)
  for(let j=0;j<h-5;j+=6)p(0xd7d1c5,x,j+5,side*18.24,31,.32,1.15)
 }
 for(const x of [1380,1712])for(let s=-600;s<670;s+=46){
  if(Math.abs(s)<45||x<1400&&(s>338||Math.abs(s-280)<33))continue
  const h=23+rand()**2*98
  p(colors[Math.floor(rand()*colors.length)],x,h/2,-s,38,h,36,towerBox)
  p(0x51687a,x,h+.5,-s,32,1,30)
  p(0x435965,x,h+2,-s,18,3,16)
 }
 // Fill out the inland skyline and give the far shore a second row of trees.
 for(let i=0;i<150;i++){
  const s=-790+Math.floor(i/5)*54+(i%2)*10,x=1790+(i%5)*66+rand()*12
  const h=13+rand()**1.8*92,w=24+rand()*18
  p(colors[i%5],x,h/2,-s,w,h,33,towerBox)
  p(rail,x,h+1,-s,w*.5,2,15)
 }
 for(let s=-720;s<720;s+=16){
  tree(1674+rand()*8,s)
  if(s<262)tree(1425-rand()*9,s)
 }
 for(let x=568;x<1390;x+=72){
  for(const k of [-1,1]){
   if(k<0&&jardins.x.some(v=>Math.abs(v-x)<26))continue
   const tint=[0x2d5154,0xac7146,0x793a34,0x53724a][Math.floor(rand()*4)]
   p(tint,x,3.36,k*17.31,16,.48,1.86,cube,-k*.17)
   for(let j=-3;j<=3;j++)p(0xffe7b8,x+j*2.35,3.13,k*17.5,.68,.036,.12,cube,0,0,0,true)
   for(let j=0;j<4;j++)p(0xa9a494,x+9,1+j*.54,k*18.33,3,.12,.54)
  }
 }
 for(const [x,s,yaw,title,next] of [[796,0,-Math.PI/2,'EUSÉBIO MATOSO','↑ PINHEIROS'],[1382,0,-Math.PI/2,'MARGINAL  ↔','↑ BUTANTÃ'],[635,0,Math.PI/2,'REBOUÇAS','↑ PAULISTA'],[1450,-65,0,'EUSÉBIO MATOSO','← PAULISTA'],[1650,72,Math.PI,'PONTE EUSÉBIO','PINHEIROS →']]){
  const a=Math.cos(yaw),f=Math.sin(yaw)
  p(rail,x,7.3,-s,21,.22,.2,cube,0,yaw)
  for(const k of [-1,1])p(rail,x+k*10.45*a,3.65,-s-k*10.45*f,.17,7.3,.17)
  boards.push([title,next,x+5*a,-s-5*f,yaw,6.41])
 }
}
