addEventListener('load',()=>{
 try{
  const check=(ok,m)=>{if(!ok)throw Error(m)}
  const gl=renderer.getContext()
  const draw=()=>{render();check(!gl.getError()&&!renderer.info.programs.some(p=>p.diagnostics?.runnable===false),'WebGL')}
  for(let model=0;model<5;model++){
   save.model=model
   for(let style=0;style<3;style++){
    $('trim').selectedIndex=style;$('paint').value='#28b5cc';openStudio()
    for(const a of [0,1.57,3.14,4.71,6.28]){
     studio.angle=a;studio.height=a>6?1.35:.32;studio.zoom=a===0?.66:1.15;draw()
    }
   }
  }
  closeStudio();save.model=2;$('density').value=0;start()
  let n=0
  for(const rain of [4,5])for(const gamepad of [false,true])for(const speed of [4,23]){
   $('weather').selectedIndex=rain
   for(const [x,s,angle] of [[1229.999,175,.3],[105.999,100,1.57],[9.999,-150,.32],[96,717.999,0],[96,717.999,.48],[1659.999,260,1.57],[1459.999,-840,.35],[540,-969.999,Math.PI],[859.999,-240,1.57],[1229.999,875,.35],[660,1179.999,0]]){
    reset();const q=b.sp
    Object.assign(q,{x,s,yaw:angle});b.v=b.frontSpeed=b.rearSpeed=speed
    if(gamepad){
     pad=directPad
     const bytes=new Uint8Array(64);bytes.set([0,128,128,128,128,0,70,0,8])
     onInput({reportId:49,data:new DataView(bytes.buffer)})
    }else{pad=null;keys.add('KeyW')}
    for(let i=0;i<130;i++){
     const {yaw,x:px,s:ps}=q
     step(1/120)
     check(state==='play'&&noveNext(q,q.x,q.s)>=0&&Math.abs(yaw-q.yaw)<.025&&Math.hypot(q.x-px,q.s-ps)<.35,'contact '+[x,s,speed,rain,i,state,q.x,q.s,q.yaw-yaw])
    }
    check(Math.hypot(q.x-x,q.s-s)>.1,'stuck '+[x,s,speed])
    keys.clear();pad=null;n++
   }
  }
  check(pinAllowed(1550,jardins.cidade)&&!pinAllowed(1550,jardins.jk),'bridge')
  for(const [x,s,angle] of perimeterStops){
   const u=Math.sin(angle),v=Math.cos(angle)
   check(noveNext(b.sp,x,s)<0,'barrier in road '+[x,s])
   check([2,-2].some(k=>noveNext(b.sp,x+k*u,s+k*v)>=0),'unreachable barrier '+[x,s])
  }
  makeAtlas()
  for(const e of atlas.edges){
   if(Math.min(e.a.x,e.b.x)<850||Math.min(e.a.s,e.b.s)<0||Math.max(e.a.s,e.b.s)>708||e.layer!==0)continue
   for(const pair of [[e.a,e.b],[e.b,e.a]]){
    const [a,z]=routeLine(pair)
    for(let i=0;i<=Math.ceil(e.d);i++){
     const u=i/Math.ceil(e.d),x=a.x+(z.x-a.x)*u,s=a.s+(z.s-a.s)*u
     check(noveNext(b.sp,x,s)>=0&&!jardimMedian(x,s),'GPS '+[x,s])
    }
   }
  }
  for(const [x,s,yaw] of [[8.95,-370,0],[1461,jardins.cidade,Math.PI/2]]){
   reset();const q=b.sp;Object.assign(q,{x,s,yaw});walkToggle();keys.add('KeyW')
   for(let i=0;i<640;i++)step(1/120)
   check(b.walk&&(yaw?q.h>0&&q.x>1470:onPromenade(q.x,q.s)&&q.s>s+5),'walk '+[q.x,q.s,q.h])
   draw();keys.clear();walkToggle();check(!b.walk&&q.x===x&&q.s===s,'return')
  }
  const counts=[]
  for(const d of [0,30,60,100]){
   $('density').value=d;reset();counts.push(cars.length)
   for(let w=0;w<6;w++){
    $('weather').selectedIndex=w;view=w%3;step(1/120);draw()
   }
  }
  const ride=b.sp
  for(let i=0;i<4;i++){
   $('quality').selectedIndex=i;resize();draw();check(b.sp===ride,'session')
  }
  view=0;wet=1
  Object.assign(b.sp,{x:50,s:nove.s,lower:true,h:noveHeight(50)})
  draw();check(!rain.visible&&rainMix.value===0,'Nove cover')
  $('mode').selectedIndex=2
  for(let i=0;i<4;i++){$('area').selectedIndex=i;reset();wet=1;draw();check(!b.sp,'coast');if(i===2)check(!rain.visible&&rainMix.value===0,'tunnel')}
  check(!performance.getEntriesByType('resource').some(e=>e.name.startsWith('http')),'network')
  document.title='PASS '+JSON.stringify({contacts:n,cars:counts})
 }catch(e){document.title='FAIL '+e.message}
})
