addEventListener('load',()=>{
 try{
  const check=(ok,m)=>{if(!ok)throw Error(m)}
  const stats=[],gl=renderer.getContext()
  const before=JSON.stringify(save)
  for(let pass=0;pass<3;pass++){
   for(let model=0;model<5;model++){
    save.model=model;openStudio();render()
    if(model!==2){
     const m=studio.model,[front,rear]=m.children.slice(-2)
     m.userData.rollWheels(.332,.664,.07)
     check(Math.abs(front.rotation.x+1)<1e-6&&Math.abs(rear.rotation.x+2)<1e-6&&front.rotation.y===-.07,'wheels '+model)
    }
   }
   openStudio(true);render();closeStudio()
   stats.push([renderer.info.memory.geometries,renderer.info.memory.textures])
  }
  check(stats[2][0]<=stats[1][0]+1&&stats[2][1]===stats[1][1],'studio '+JSON.stringify(stats))
  save.model=2
  $('density').value=0;start()
  const q=b.sp,axis=signalAt(q,1220,jardins.brasil)
  const block={city:{},track:1226,at:jardins.brasil-13,l:4.5,across:false}
  cars.push(block)
  for(let t=0;t<105*30;t++){
   jkStep(q,1/30)
   check(axis.stage!==6,'unsafe crossing')
  }
  check(q.signals.every(g=>g===axis||g.cycles>=2),'global blockage')
  cars.pop()
  for(let t=0;t<50*30;t++)jkStep(q,1/30)
  check(axis.cycles>0,'recovery')
  pause();check(state==='pause','pause');start();check(state==='play'&&b.sp===q,'resume')
  const gas=document.querySelector('[data-k="KeyW"]'),old=save.kb[0]
  save.kb[0]='KeyI'
  gas.setPointerCapture=()=>{}
  gas.onpointerdown({pointerId:9});check(input(0)===1,'touch binding')
  gas.onpointercancel({pointerId:9});check(!input(0),'release')
  keys.add('KeyI');check(input(0)===1,'keyboard binding');keys.clear();save.kb[0]=old
  const buttons=Array.from({length:18},()=>({value:0,pressed:false}))
  buttons[save.buttons[0]]={value:.64,pressed:true}
  pad=choosePad([{id:'Standard',mapping:'standard',buttons,axes:[0,0]}])
  check(input(0)===.64,'gamepad');pad=null
  for(const rain of [0,1])for(const density of [0,30,60,100]){
   $('density').value=density;reset();wet=rain
   const flow=new Set(),city=cars.filter(c=>c.city)
   for(let i=0;i<135*30;i++){
    b.t+=1/30;spTraffic(1/30)
    check(state==='play','player '+[density,rain,i])
    for(const g of junctions(b.sp))if(g.stage===6)check(jkClear(b.sp,g),'walk '+[density,rain,i,g.x,g.at])
    if(i%3)continue
    for(const [j,c] of city.entries()){
     if(c.across&&Math.abs(c.track-jardins.brasil)<9&&Math.abs(c.at-1050)<4)flow.add(c.dir)
     for(let k=0;k<j;k++){
      const o=city[k],x=c.x-o.x,z=c.z-o.z
      if(x*x+z*z>144)continue
      const separates=(a,b)=>{
       const angle=a.obj.rotation.y,delta=a.heading-b.heading,t=Math.abs(Math.cos(delta)),u=Math.abs(Math.sin(delta))
       return Math.abs(x*Math.cos(angle)-z*Math.sin(angle))>=a.halfWidth+t*b.halfWidth+u*b.l/2||
        Math.abs(z*Math.cos(angle)+x*Math.sin(angle))>=a.l/2+t*b.l/2+u*b.halfWidth
      }
      check(separates(c,o)||separates(o,c),'overlap '+[rain,density,i,j,k,c.at,c.track,o.at,o.track])
     }
    }
   }
   check(flow.size===(density?2:0),'flow '+[rain,density,...flow])
   stats.push([rain,density,city.length,flow.size])
  }
  check(!gl.getError()&&before===JSON.stringify(save),'save/render')
  document.title='PASS '+JSON.stringify(stats)
 }catch(e){document.title='FAIL '+e.message}
})
